import { Router } from "express";
import multer from "multer";
import { prisma } from "../../lib/prisma.js";
import { fullPath, MAX_UPLOAD, MAX_VIDEO, optimizeImage, save, sniff, sniffVideo } from "../../lib/storage.js";
import { auth } from "../../middlewares/auth.js";
import { AppError } from "../../utils/app-error.js";
import { ok } from "../../utils/response.js";
import { canReadTreasury } from "../finance/treasury.js";

export const uploadsRoutes = Router();

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_UPLOAD, files: 1 } });

// File publik (cover artikel) disajikan statis di /storage/public; selain itu privat lewat GET /files/:id.
export const fileUrl = (u: { id: string; key: string; isPrivate: boolean }) => (u.isPrivate ? `/files/${u.id}` : `/storage/${u.key}`);

uploadsRoutes.post("/uploads", auth, (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    if (err) return next(new AppError("UPLOAD_INVALID", 400, err.code === "LIMIT_FILE_SIZE" ? "Ukuran file maksimal 2 MB" : "Upload gagal"));
    next();
  });
}, async (req, res) => {
  if (!req.file) throw new AppError("UPLOAD_INVALID", 400, "File wajib diisi");
  const kind = sniff(req.file.buffer);
  if (!kind) throw new AppError("UPLOAD_INVALID", 400, "Format harus JPG, PNG, WEBP, atau PDF");
  const isPublic = req.body?.public === "true";
  // Publik (gambar artikel, foto profil) hanya untuk gambar; dokumen selalu privat.
  if (isPublic && kind.mime === "application/pdf") throw new AppError("FORBIDDEN", 403, "Upload publik hanya untuk gambar");
  const file = kind.mime.startsWith("image/")
    ? await optimizeImage(req.file.buffer, kind.mime).catch(() => { throw new AppError("UPLOAD_INVALID", 400, "Gambar rusak atau tidak bisa dibaca"); })
    : { buf: req.file.buffer, ext: kind.ext, mime: kind.mime };
  const key = await save(file.buf, file.ext, isPublic);
  const u = await prisma.upload.create({ data: { key, mime: file.mime, size: file.buf.length, isPrivate: !isPublic, ownerId: req.user!.id } });
  ok(res, { id: u.id, url: fileUrl(u), mime: u.mime, size: u.size }, undefined, 201);
});

const videoUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_VIDEO, files: 1 } });

// Video selalu privat (video note izin).
uploadsRoutes.post("/uploads/video", auth, (req, res, next) => {
  videoUpload.single("file")(req, res, (err) => {
    if (err) return next(new AppError("UPLOAD_INVALID", 400, err.code === "LIMIT_FILE_SIZE" ? "Ukuran video maksimal 15 MB" : "Upload gagal"));
    next();
  });
}, async (req, res) => {
  if (!req.file) throw new AppError("UPLOAD_INVALID", 400, "File wajib diisi");
  const kind = sniffVideo(req.file.buffer);
  if (!kind) throw new AppError("UPLOAD_INVALID", 400, "Format video harus MP4, MOV, atau WEBM");
  const key = await save(req.file.buffer, kind.ext, false);
  const u = await prisma.upload.create({ data: { key, mime: kind.mime, size: req.file.size, isPrivate: true, ownerId: req.user!.id } });
  ok(res, { id: u.id, url: fileUrl(u), mime: u.mime, size: u.size }, undefined, 201);
});

// Siapa boleh unduh file privat: pemilik, atau peran yang mengelola modul pemilik file itu.
uploadsRoutes.get("/files/:id", auth, async (req, res) => {
  const u = await prisma.upload.findUnique({ where: { id: String(req.params.id) } });
  if (!u) throw new AppError("NOT_FOUND", 404, "File tidak ditemukan");
  const me = req.user!;
  const allowed =
    !u.isPrivate ||
    u.ownerId === me.id ||
    (await prisma.bankAccount.count({ where: { qrisImageUrl: `/files/${u.id}` } })) > 0 ||
    // Bukti bayar & nota: siapa pun yang boleh membaca kas pemiliknya (organisasi atau divisi).
    (await prisma.payment.findMany({ where: { proofUrl: `/files/${u.id}` }, select: { treasuryDivisionId: true } })).some((x) => canReadTreasury(me, x.treasuryDivisionId)) ||
    // Nota kas organisasi terbuka untuk semua anggota (transparansi); nota kas divisi hanya untuk yang boleh membaca kas itu.
    (await prisma.cashTransaction.findMany({ where: { attachmentUrl: `/files/${u.id}` }, select: { treasuryDivisionId: true } })).some((x) => x.treasuryDivisionId === null || canReadTreasury(me, x.treasuryDivisionId)) ||
    (me.permissions.has("leave.decide") && (await prisma.leaveRequest.count({ where: { OR: [{ attachmentUrl: `/files/${u.id}` }, { videoUrl: `/files/${u.id}` }] } })) > 0) ||
    (await canSeeAdminFile(me, u.id));
  if (!allowed) throw new AppError("FORBIDDEN", 403, "Tidak punya akses ke file ini");
  res.setHeader("Content-Type", u.mime);
  res.setHeader("Cache-Control", "private, max-age=3600");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.sendFile(fullPath(u.key));
});

async function canSeeAdminFile(me: { permissions: Set<string> }, id: string) {
  const url = `/files/${id}`;
  if ((await prisma.document.count({ where: { fileUrl: url, deletedAt: null, visibility: "SEMUA" } })) > 0) return true;
  if (!me.permissions.has("admin.read")) return false;
  return (await prisma.document.count({ where: { fileUrl: url } })) + (await prisma.letter.count({ where: { fileUrl: url } })) > 0;
}
