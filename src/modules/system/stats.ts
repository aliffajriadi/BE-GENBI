import type { RequestHandler } from "express";
import { normIp } from "./blocklist.js";

// shortcut: statistik di memori proses, hilang saat server restart; pindah ke tabel/Prometheus kalau perlu riwayat panjang.
const MAX_KEYS = 5000; // batas kunci per tabel supaya IP/route acak tidak menghabiskan RAM

type Row = { count: number; bytes: number; ms: number; errors: number };
type Minute = { t: number; count: number; bytesIn: number; bytesOut: number; errors: number };

export const startedAt = Date.now();
export const totals = { count: 0, bytesIn: 0, bytesOut: 0, errors: 0, status: {} as Record<string, number> };
export const byUser = new Map<string, Row>(); // hanya hari ini (WIB); direset saat ganti hari
export let userDay = "";
// Aktivitas terakhir tiap user, untuk daftar "sedang online".
export const lastSeen = new Map<string, { at: number; ip: string; agent: string }>();
const wibDay = (t: number) => new Date(t + 7 * 3_600_000).toISOString().slice(0, 10);
export const byIp = new Map<string, Row>();
export const byRoute = new Map<string, Row>();
export const minutes: Minute[] = []; // 60 menit terakhir

function bump(map: Map<string, Row>, key: string, bytes: number, ms: number, err: boolean) {
  let r = map.get(key);
  if (!r) {
    if (map.size >= MAX_KEYS) return;
    map.set(key, (r = { count: 0, bytes: 0, ms: 0, errors: 0 }));
  }
  r.count++; r.bytes += bytes; r.ms += ms; if (err) r.errors++;
}

function minute(now: number) {
  const t = Math.floor(now / 60_000) * 60_000;
  let m = minutes.at(-1);
  if (m?.t !== t) {
    minutes.push((m = { t, count: 0, bytesIn: 0, bytesOut: 0, errors: 0 }));
    if (minutes.length > 60) minutes.shift();
  }
  return m;
}

export const record = (method: string, route: string, status: number, ip: string, userId: string | undefined, bytesIn: number, bytesOut: number, ms: number, now = Date.now(), agent = "") => {
  const err = status >= 500;
  totals.count++; totals.bytesIn += bytesIn; totals.bytesOut += bytesOut; if (err) totals.errors++;
  const s = `${Math.floor(status / 100)}xx`;
  totals.status[s] = (totals.status[s] ?? 0) + 1;
  const m = minute(now);
  m.count++; m.bytesIn += bytesIn; m.bytesOut += bytesOut; if (err) m.errors++;
  bump(byIp, normIp(ip), bytesOut, ms, err);
  bump(byRoute, `${method} ${route}`, bytesOut, ms, err);
  if (!userId) return;
  const day = wibDay(now);
  if (day !== userDay) { byUser.clear(); userDay = day; }
  bump(byUser, userId, bytesOut, ms, err);
  if (lastSeen.size >= MAX_KEYS) for (const [k, v] of lastSeen) if (now - v.at > ONLINE_MS) lastSeen.delete(k);
  lastSeen.set(userId, { at: now, ip: normIp(ip), agent });
};

export const ONLINE_MS = 5 * 60_000; // dianggap online bila ada request dalam 5 menit terakhir
// Aplikasi Flutter mengirim User-Agent "Dart/…"; selain itu dari browser.
const clientOf = (ua?: string) => (!ua ? "" : ua.startsWith("Dart/") ? "Aplikasi" : /Mobile|Android|iPhone/.test(ua) ? "Web (HP)" : "Web");

export const trackRequests: RequestHandler = (req, res, next) => {
  const start = performance.now();
  res.on("finish", () => {
    // Pola route ("/users/:id"), bukan URL mentah, supaya ID tidak memecah statistik.
    const route = req.route ? `${req.baseUrl}${req.route.path}` : req.path.startsWith("/storage/") ? "/storage/*" : "(tidak dikenal)";
    record(req.method, route, res.statusCode, req.ip ?? "?", req.user?.id, Number(req.headers["content-length"] ?? 0), Number(res.getHeader("content-length") ?? 0), performance.now() - start, Date.now(), clientOf(req.headers["user-agent"]));
  });
  next();
};

export const top = (map: Map<string, Row>, n = 10) =>
  [...map].sort((a, b) => b[1].count - a[1].count).slice(0, n).map(([key, r]) => ({ key, ...r, avgMs: Math.round(r.ms / r.count) }));
