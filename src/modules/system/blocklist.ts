import type { RequestHandler } from "express";
import { prisma } from "../../lib/prisma.js";

// Daftar IP diblokir disimpan di tabel Page (seperti maintenance), di-cache di memori proses.
// shortcut: cache per proses, cukup selama backend satu instance; kalau di-scale ke banyak instance, muat ulang berkala.
export const BLOCK_SLUG = "ip-blocklist";
export type Blocked = { ip: string; note: string; createdAt: string };

// "::ffff:1.2.3.4" (IPv4 lewat socket IPv6) disamakan dengan "1.2.3.4".
export const normIp = (ip: string) => ip.trim().toLowerCase().replace(/^::ffff:(?=\d+\.)/, "");

let list: Blocked[] | null = null;
let set = new Set<string>();

export async function loadBlocklist() {
  const page = await prisma.page.findUnique({ where: { slug: BLOCK_SLUG } });
  return setBlocklist((page?.contentJson as Blocked[] | null) ?? []);
}

export function setBlocklist(rows: Blocked[]) {
  list = rows;
  set = new Set(rows.map((r) => normIp(r.ip)));
  return rows;
}

export const blocklist = async () => list ?? loadBlocklist();

export const blockIps: RequestHandler = async (req, res, next) => {
  if (!list) await loadBlocklist().catch(() => setBlocklist([])); // DB mati: jangan ikut mematikan semua request
  if (set.has(normIp(req.ip ?? ""))) {
    res.status(403).json({ success: false, error: { code: "IP_BLOCKED", message: "Akses dari alamat IP ini diblokir" } });
    return;
  }
  next();
};
