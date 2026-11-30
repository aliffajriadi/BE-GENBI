import { Router } from "express";
import os from "node:os";
import fs from "node:fs/promises";
import { prisma } from "../../lib/prisma.js";
import { auth, requirePermission } from "../../middlewares/auth.js";
import { ok } from "../../utils/response.js";
import { validate } from "../../middlewares/validate.js";
import { AppError } from "../../utils/app-error.js";
import { audit } from "../audit/audit.service.js";
import { z } from "zod";
import { BLOCK_SLUG, blocklist, normIp, setBlocklist, type Blocked } from "./blocklist.js";
import { onlineSockets, socketUserIds } from "../chat/chat.service.js";
import { byIp, byRoute, byUser, lastSeen, minutes, ONLINE_MS, startedAt, top, totals, userDay } from "./stats.js";

export const systemRoutes = Router();

const admin = [auth, requirePermission("settings.manage")];
const STORAGE = process.env.STORAGE_DIR ?? "storage";

// Ambil sampel CPU 200 ms: os.cpus() hanya memberi total sejak boot.
async function cpuPercent() {
  const snap = () => os.cpus().reduce((a, c) => { const t = Object.values(c.times); a.idle += c.times.idle; a.total += t.reduce((x, y) => x + y, 0); return a; }, { idle: 0, total: 0 });
  const a = snap();
  await new Promise((r) => setTimeout(r, 200));
  const b = snap();
  return Math.round((1 - (b.idle - a.idle) / (b.total - a.total || 1)) * 100);
}

// Ukuran file upload di folder storage, dihitung dari disk (bukan tabel uploads) supaya sesuai kenyataan.
// Hasil disimpan 60 detik: halaman monitor refresh tiap 5 detik, menelusuri ribuan file sesering itu boros.
const KIND: Record<string, string> = { jpg: "Gambar", jpeg: "Gambar", png: "Gambar", webp: "Gambar", gif: "Gambar", mp4: "Video", mov: "Video", webm: "Video", pdf: "Dokumen", doc: "Dokumen", docx: "Dokumen", xls: "Dokumen", xlsx: "Dokumen", ppt: "Dokumen", pptx: "Dokumen" };
let usage: { at: number; data: Promise<{ total: number; files: number; kinds: { kind: string; size: number; files: number }[] }> } | null = null;
async function storageUsage() {
  const kinds = new Map<string, { size: number; files: number }>();
  const entries = await fs.readdir(STORAGE, { recursive: true, withFileTypes: true }).catch(() => []);
  for (const e of entries) {
    if (!e.isFile()) continue;
    const { size } = await fs.stat(`${e.parentPath}/${e.name}`).catch(() => ({ size: 0 }));
    const k = KIND[e.name.split(".").pop()?.toLowerCase() ?? ""] ?? "Lainnya";
    const cur = kinds.get(k) ?? { size: 0, files: 0 };
    kinds.set(k, { size: cur.size + size, files: cur.files + 1 });
  }
  const list = [...kinds].map(([kind, v]) => ({ kind, ...v })).sort((a, b) => b.size - a.size);
  return { total: list.reduce((s, x) => s + x.size, 0), files: list.reduce((s, x) => s + x.files, 0), kinds: list };
}

systemRoutes.get("/system/monitor", ...admin, async (_req, res) => {
  if (!usage || Date.now() - usage.at > 60_000) usage = { at: Date.now(), data: storageUsage() };
  const [cpu, disk, db, files] = await Promise.all([
    cpuPercent(),
    fs.statfs(STORAGE).catch(() => fs.statfs(".")),
    prisma.$queryRaw<{ size: bigint | number | null }[]>`SELECT SUM(data_length + index_length) AS size FROM information_schema.tables WHERE table_schema = DATABASE()`.catch(() => [{ size: null }]),
    usage.data,
  ]);
  const topUsers = top(byUser, 20);
  // Online = ada request dalam 5 menit terakhir atau sedang tersambung realtime (chat/planning).
  const sockets = await socketUserIds().catch(() => new Set<string>());
  const now = Date.now();
  const onlineIds = new Set([...sockets, ...[...lastSeen].filter(([, v]) => now - v.at < ONLINE_MS).map(([k]) => k)]);
  const names = await prisma.user.findMany({
    where: { id: { in: [...new Set([...topUsers.map((u) => u.key), ...onlineIds])] } },
    select: { id: true, name: true, email: true, nim: true, memberships: { where: { period: { isActive: true } }, select: { role: { select: { name: true } }, division: { select: { name: true } } }, take: 1 } },
  });
  const person = (id: string) => {
    const n = names.find((x) => x.id === id);
    return n ? { name: n.name, email: n.email, nim: n.nim, role: n.memberships[0]?.role.name ?? null, division: n.memberships[0]?.division?.name ?? null } : null;
  };
  const mem = process.memoryUsage();

  ok(res, {
    host: { hostname: os.hostname(), platform: `${os.type()} ${os.release()}`, node: process.version, uptime: os.uptime(), cpus: os.cpus().length, loadavg: os.loadavg() },
    cpu,
    memory: { total: os.totalmem(), free: os.freemem(), processRss: mem.rss, heapUsed: mem.heapUsed, heapTotal: mem.heapTotal },
    disk: { total: disk.blocks * disk.bsize, free: disk.bavail * disk.bsize },
    files,
    dbSize: db[0]?.size == null ? null : Number(db[0].size),
    process: { uptime: (Date.now() - startedAt) / 1000, pid: process.pid },
    online: onlineSockets(),
    traffic: { ...totals, minutes },
    userDay,
    topUsers: topUsers.map((u) => ({ ...u, user: person(u.key) })),
    onlineUsers: [...onlineIds].map((id) => ({ id, user: person(id), lastSeen: lastSeen.get(id) ?? null, realtime: sockets.has(id) })).sort((a, b) => (b.lastSeen?.at ?? 0) - (a.lastSeen?.at ?? 0)),
    topIps: top(byIp),
    topRoutes: top(byRoute, 15),
  });
});

// ───── Blokir IP ─────

async function saveBlocklist(rows: Blocked[]) {
  await prisma.page.upsert({ where: { slug: BLOCK_SLUG }, update: { contentJson: rows }, create: { slug: BLOCK_SLUG, title: "IP diblokir", contentJson: rows } });
  setBlocklist(rows);
}

systemRoutes.get("/system/blocked-ips", ...admin, async (_req, res) => ok(res, await blocklist()));

const blockSchema = z.object({ ip: z.union([z.ipv4(), z.ipv6()], { error: "Alamat IP tidak valid" }), note: z.string().trim().max(200).default("") });

systemRoutes.post("/system/blocked-ips", ...admin, validate(blockSchema), async (req, res) => {
  const { ip: raw, note } = req.body as z.infer<typeof blockSchema>;
  const ip = normIp(raw);
  // Cegah admin mengunci dirinya sendiri (atau semua orang, kalau req.ip ternyata IP proxy).
  if (ip === normIp(req.ip ?? "")) throw new AppError("VALIDATION", 400, "Tidak bisa memblokir IP yang sedang kamu pakai");
  const rows = await blocklist();
  if (rows.some((r) => normIp(r.ip) === ip)) throw new AppError("CONFLICT", 409, "IP ini sudah diblokir");
  const row = { ip, note, createdAt: new Date().toISOString() };
  await saveBlocklist([row, ...rows]);
  await audit(req, "ip.block", "IP", ip, null, row);
  ok(res, row);
});

systemRoutes.delete("/system/blocked-ips/:ip", ...admin, async (req, res) => {
  const ip = normIp(String(req.params.ip));
  const rows = await blocklist();
  const before = rows.find((r) => normIp(r.ip) === ip);
  if (!before) throw new AppError("NOT_FOUND", 404, "IP tidak ada di daftar blokir");
  await saveBlocklist(rows.filter((r) => r !== before));
  await audit(req, "ip.unblock", "IP", ip, before, null);
  ok(res, null);
});
