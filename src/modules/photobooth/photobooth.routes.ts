import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { auth, type AuthUser } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { photoboothTemplateSchema } from "../../shared/index.js";
import { AppError } from "../../utils/app-error.js";
import { ok } from "../../utils/response.js";
import { audit } from "../audit/audit.service.js";

// Semua anggota bisa membuat template (draft); yang punya article.publish menampilkannya ke publik.
export const photoboothRoutes = Router();

const isManager = (u: AuthUser) => u.permissions.has("article.publish");
const canEdit = (u: AuthUser, t: { createdById: string }) => t.createdById === u.id || isManager(u);
const author = { createdBy: { select: { id: true, name: true } } } as const;

async function editable(u: AuthUser, id: string) {
  const t = await prisma.photoboothTemplate.findUnique({ where: { id } });
  if (!t) throw new AppError("NOT_FOUND", 404, "Template tidak ditemukan");
  if (!canEdit(u, t)) throw new AppError("FORBIDDEN", 403, "Hanya pembuat template atau pengurus yang bisa mengubah");
  return t;
}

photoboothRoutes.get("/public/photobooth", async (_req, res) => {
  ok(res, await prisma.photoboothTemplate.findMany({ where: { published: true }, select: { id: true, name: true, design: true }, orderBy: { updatedAt: "desc" } }));
});

// Pengurus melihat semua (untuk review); anggota lain hanya miliknya + yang sudah tampil.
photoboothRoutes.get("/photobooth", auth, async (req, res) => {
  const u = req.user!;
  const rows = await prisma.photoboothTemplate.findMany({
    where: isManager(u) ? {} : { OR: [{ createdById: u.id }, { published: true }] },
    include: author,
    orderBy: { updatedAt: "desc" },
  });
  ok(res, { canPublish: isManager(u), rows: rows.map((t) => ({ ...t, canEdit: canEdit(u, t) })) });
});

photoboothRoutes.get("/photobooth/:id", auth, async (req, res) => {
  const t = await prisma.photoboothTemplate.findUnique({ where: { id: String(req.params.id) }, include: author });
  if (!t || (!t.published && !canEdit(req.user!, t))) throw new AppError("NOT_FOUND", 404, "Template tidak ditemukan");
  ok(res, { ...t, canEdit: canEdit(req.user!, t), canPublish: isManager(req.user!) });
});

photoboothRoutes.post("/photobooth", auth, validate(photoboothTemplateSchema), async (req, res) => {
  const t = await prisma.photoboothTemplate.create({ data: { ...req.body, createdById: req.user!.id } });
  await audit(req, "photobooth.create", "PhotoboothTemplate", t.id, null, { name: t.name });
  ok(res, t, undefined, 201);
});

photoboothRoutes.put("/photobooth/:id", auth, validate(photoboothTemplateSchema), async (req, res) => {
  const before = await editable(req.user!, String(req.params.id));
  // Perubahan oleh non-pengurus menurunkan template ke draft supaya isi publik selalu sudah direview.
  const published = before.published && isManager(req.user!);
  const t = await prisma.photoboothTemplate.update({ where: { id: before.id }, data: { ...req.body, published } });
  await audit(req, "photobooth.update", "PhotoboothTemplate", t.id, { name: before.name, published: before.published }, { name: t.name, published });
  ok(res, t);
});

photoboothRoutes.post("/photobooth/:id/publish", auth, validate(z.object({ published: z.boolean() })), async (req, res) => {
  if (!isManager(req.user!)) throw new AppError("FORBIDDEN", 403, "Hanya pengurus yang bisa menampilkan template");
  const t = await prisma.photoboothTemplate.update({ where: { id: String(req.params.id) }, data: { published: req.body.published } });
  await audit(req, req.body.published ? "photobooth.publish" : "photobooth.unpublish", "PhotoboothTemplate", t.id);
  ok(res, t);
});

photoboothRoutes.delete("/photobooth/:id", auth, async (req, res) => {
  const t = await editable(req.user!, String(req.params.id));
  await prisma.photoboothTemplate.delete({ where: { id: t.id } });
  await audit(req, "photobooth.delete", "PhotoboothTemplate", t.id, { name: t.name }, null);
  ok(res, null);
});
