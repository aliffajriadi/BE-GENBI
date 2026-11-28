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
import { onlineSockets } from "../chat/chat.service.js";
import { byIp, byRoute, byUser, minutes, startedAt, top, totals } from "./stats.js";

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

systemRoutes.get("/system/monitor", ...admin, async (_req, res) => {
  const [cpu, disk, db] = await Promise.all([
    cpuPercent(),
    fs.statfs(STORAGE).catch(() => fs.statfs(".")),
    prisma.$queryRaw<{ size: bigint | number | null }[]>`SELECT SUM(data_length + index_length) AS size FROM information_schema.tables WHERE table_schema = DATABASE()`.catch(() => [{ size: null }]),
  ]);
  const topUsers = top(byUser);
  const names = await prisma.user.findMany({ where: { id: { in: topUsers.map((u) => u.key) } }, select: { id: true, name: true, email: true, nim: true } });
  const mem = process.memoryUsage();

  ok(res, {
    host: { hostname: os.hostname(), platform: `${os.type()} ${os.release()}`, node: process.version, uptime: os.uptime(), cpus: os.cpus().length, loadavg: os.loadavg() },
    cpu,
    memory: { total: os.totalmem(), free: os.freemem(), processRss: mem.rss, heapUsed: mem.heapUsed, heapTotal: mem.heapTotal },
    disk: { total: disk.blocks * disk.bsize, free: disk.bavail * disk.bsize },
    dbSize: db[0]?.size == null ? null : Number(db[0].size),
    process: { uptime: (Date.now() - startedAt) / 1000, pid: process.pid },
    online: onlineSockets(),
    traffic: { ...totals, minutes },
    topUsers: topUsers.map((u) => ({ ...u, user: names.find((n) => n.id === u.key) ?? null })),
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
