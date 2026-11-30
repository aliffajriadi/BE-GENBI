import { Router } from "express";
import { prisma } from "../../lib/prisma.js";
import bcrypt from "bcryptjs";
import { changeEmailSchema, changePasswordSchema, loginSchema, refreshSchema, updateMeSchema } from "../../shared/index.js";
import { AppError } from "../../utils/app-error.js";
import { audit } from "../audit/audit.service.js";
import { auth } from "../../middlewares/auth.js";
import { loginLimiter } from "../../middlewares/rate-limit.js";
import { validate } from "../../middlewares/validate.js";
import { ok } from "../../utils/response.js";
import { memberToken } from "../events/qr.js";
import * as svc from "./auth.service.js";
import { ensureTags, setTags, tagSelect, withTags } from "../users/tags.js";

export const authRoutes = Router();

authRoutes.post("/auth/login", loginLimiter, validate(loginSchema), async (req, res) => {
  ok(res, await svc.login(req.body.login, req.body.password, req.body.device));
});

authRoutes.post("/auth/refresh", validate(refreshSchema), async (req, res) => {
  ok(res, await svc.refresh(req.body.refreshToken));
});

authRoutes.post("/auth/logout", validate(refreshSchema), async (req, res) => {
  await svc.logout(req.body.refreshToken);
  ok(res, null);
});

authRoutes.get("/me", auth, async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: req.user!.id },
    omit: { passwordHash: true },
    include: { tags: tagSelect },
  });
  const m = await svc.activeMembership(user.id);
  ok(res, {
    ...withTags(user),
    role: m?.role.key,
    roleName: m?.role.name,
    position: m?.position,
    division: m?.division ? { id: m.division.id, name: m.division.name } : null,
    period: m?.period ? { id: m.period.id, name: m.period.name } : null,
    permissions: [...req.user!.permissions],
    divisionGrants: [...req.user!.divisionGrants],
    memberQr: memberToken(user.id), // QR personal untuk mode scan balik
  });
});

// Anggota hanya boleh ubah data diri terbatas (PRD bagian 11); NIM & jabatan lewat Sekretaris, email lewat /auth/change-email.
authRoutes.patch("/me", auth, validate(updateMeSchema), async (req, res) => {
  // Foto profil & latar harus gambar publik yang diupload user ini sendiri, bukan URL sembarang.
  for (const field of ["avatarUrl", "coverUrl"] as const) {
    if (!req.body[field]) continue;
    const up = await prisma.upload.findUnique({ where: { key: String(req.body[field]).replace(/^\/storage\//, "") } });
    if (!up || up.ownerId !== req.user!.id || up.isPrivate) throw new AppError("VALIDATION", 400, field === "avatarUrl" ? "Foto profil tidak valid" : "Foto latar tidak valid");
  }
  const { fields, skills, ...data } = req.body;
  const [fieldTags, skillTags] = [await ensureTags("FIELD", fields), await ensureTags("SKILL", skills)];
  const user = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM \`users\` WHERE id = ${req.user!.id} FOR UPDATE`;
    await setTags(tx, req.user!.id, "FIELD", fieldTags);
    await setTags(tx, req.user!.id, "SKILL", skillTags);
    return tx.user.update({ where: { id: req.user!.id }, data, omit: { passwordHash: true }, include: { tags: tagSelect } });
  });
  ok(res, withTags(user));
});

authRoutes.post("/auth/change-email", auth, validate(changeEmailSchema), async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
  if (!(await bcrypt.compare(req.body.currentPassword, user.passwordHash))) throw new AppError("INVALID_CREDENTIALS", 400, "Password salah");
  if (!req.body.email && !user.nim) throw new AppError("VALIDATION", 400, "Akun tanpa NIM wajib punya email untuk login");
  const updated = await prisma.user.update({ where: { id: user.id }, data: { email: req.body.email }, select: { id: true, email: true } }); // email dobel → 409 "Email sudah terdaftar"
  await audit(req, "user.email", "User", user.id, { email: user.email }, { email: updated.email });
  ok(res, updated);
});

authRoutes.post("/auth/change-password", auth, validate(changePasswordSchema), async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
  if (!(await bcrypt.compare(req.body.currentPassword, user.passwordHash))) throw new AppError("INVALID_CREDENTIALS", 400, "Password lama salah");
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(req.body.newPassword, 10) } }),
    // Cabut semua sesi; perangkat ini langsung dapat token baru.
    prisma.refreshToken.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
  await audit(req, "user.change_password", "User", user.id);
  ok(res, await svc.issueTokens(user.id, "web"));
});
