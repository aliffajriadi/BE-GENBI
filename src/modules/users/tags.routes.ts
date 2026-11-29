import { Router, type RequestHandler } from "express";
import { prisma } from "../../lib/prisma.js";
import { auth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { GLOBAL_ROLES, mergeProfileTagSchema, profileTagSchema, updateProfileTagSchema } from "../../shared/index.js";
import { AppError } from "../../utils/app-error.js";
import { ok } from "../../utils/response.js";
import { audit } from "../audit/audit.service.js";

// Bidang & skill anggota. Baca: semua anggota. Kelola kategori: admin & pengurus inti.
export const tagsRoutes = Router();

const coreOnly: RequestHandler = (req, _res, next) => {
  const { role } = req.user!;
  if (!GLOBAL_ROLES.includes(role) && role !== "BENDAHARA") throw new AppError("FORBIDDEN", 403, "Hanya admin dan pengurus inti yang bisa mengelola bidang");
  next();
};
const nameTaken = (e: unknown): never => {
  if ((e as { code?: string }).code === "P2002") throw new AppError("CONFLICT", 409, "Nama itu sudah ada");
  throw e;
};

async function find(id: string) {
  const t = await prisma.profileTag.findUnique({ where: { id } });
  if (!t) throw new AppError("NOT_FOUND", 404, "Bidang/skill tidak ditemukan");
  return t;
}

// Kategori resmi + yang sedang dipakai anggota aktif periode ini.
tagsRoutes.get("/profile-tags", auth, async (req, res) => {
  const active = { deletedAt: null, status: "ACTIVE" as const, memberships: { some: { periodId: req.user!.periodId, role: { key: { not: "SYS_ADMIN" } } } } };
  const rows = await prisma.profileTag.findMany({
    where: { OR: [{ official: true }, { users: { some: active } }] },
    orderBy: { name: "asc" },
    select: { id: true, kind: true, name: true, official: true, _count: { select: { users: { where: active } } } },
  });
  ok(res, rows.map(({ _count, ...t }) => ({ ...t, count: _count.users })));
});

// Bidang yang sudah pernah diketik anggota langsung dijadikan kategori resmi.
tagsRoutes.post("/profile-tags", auth, coreOnly, validate(profileTagSchema), async (req, res) => {
  const { name } = req.body as { name: string };
  const t = await prisma.profileTag.upsert({ where: { kind_name: { kind: "FIELD", name } }, create: { kind: "FIELD", name, official: true }, update: { name, official: true } });
  await audit(req, "profile_tag.create", "ProfileTag", t.id, null, t);
  ok(res, t, undefined, 201);
});

tagsRoutes.patch("/profile-tags/:id", auth, coreOnly, validate(updateProfileTagSchema), async (req, res) => {
  const before = await find(String(req.params.id));
  if (req.body.official && before.kind !== "FIELD") throw new AppError("VALIDATION", 400, "Hanya bidang yang bisa dijadikan kategori");
  const t = await prisma.profileTag.update({ where: { id: before.id }, data: req.body }).catch(nameTaken);
  await audit(req, "profile_tag.update", "ProfileTag", t.id, before, t);
  ok(res, t);
});

// Gabungkan ke tag lain: anggotanya dipindah, lalu tag asal dihapus. Status kategori resmi ikut terbawa.
tagsRoutes.post("/profile-tags/:id/merge", auth, coreOnly, validate(mergeProfileTagSchema), async (req, res) => {
  const id = String(req.params.id);
  const { targetId } = req.body as { targetId: string };
  if (id === targetId) throw new AppError("VALIDATION", 400, "Pilih tujuan yang berbeda");
  const { from, to } = await prisma.$transaction(async (tx) => {
    // Kunci kedua baris (urut id) supaya profil yang disimpan bersamaan tidak hilang dan gabung silang tidak bentrok.
    await tx.$queryRaw`SELECT id FROM \`profile_tags\` WHERE id IN (${id}, ${targetId}) ORDER BY id FOR UPDATE`;
    const [from, to] = [await tx.profileTag.findUnique({ where: { id } }), await tx.profileTag.findUnique({ where: { id: targetId } })];
    if (!from || !to) throw new AppError("NOT_FOUND", 404, "Bidang/skill tidak ditemukan");
    if (from.kind !== to.kind) throw new AppError("VALIDATION", 400, "Bidang dan skill tidak bisa digabung");
    await tx.$executeRaw`INSERT IGNORE INTO \`_UserTags\` (A, B) SELECT ${to.id}, B FROM \`_UserTags\` WHERE A = ${from.id}`;
    await tx.profileTag.delete({ where: { id: from.id } });
    if (from.official && !to.official) await tx.profileTag.update({ where: { id: to.id }, data: { official: true } });
    return { from, to };
  });
  await audit(req, "profile_tag.merge", "ProfileTag", to.id, from, to);
  ok(res, { id: to.id });
});

tagsRoutes.delete("/profile-tags/:id", auth, coreOnly, async (req, res) => {
  const t = await find(String(req.params.id));
  await prisma.profileTag.delete({ where: { id: t.id } });
  await audit(req, "profile_tag.delete", "ProfileTag", t.id, t, null);
  ok(res, null);
});
