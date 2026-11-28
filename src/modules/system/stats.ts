import type { RequestHandler } from "express";
import { normIp } from "./blocklist.js";

// shortcut: statistik di memori proses, hilang saat server restart; pindah ke tabel/Prometheus kalau perlu riwayat panjang.
const MAX_KEYS = 5000; // batas kunci per tabel supaya IP/route acak tidak menghabiskan RAM

type Row = { count: number; bytes: number; ms: number; errors: number };
type Minute = { t: number; count: number; bytesIn: number; bytesOut: number; errors: number };

export const startedAt = Date.now();
export const totals = { count: 0, bytesIn: 0, bytesOut: 0, errors: 0, status: {} as Record<string, number> };
export const byUser = new Map<string, Row>();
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

export const record = (method: string, route: string, status: number, ip: string, userId: string | undefined, bytesIn: number, bytesOut: number, ms: number, now = Date.now()) => {
  const err = status >= 500;
  totals.count++; totals.bytesIn += bytesIn; totals.bytesOut += bytesOut; if (err) totals.errors++;
  const s = `${Math.floor(status / 100)}xx`;
  totals.status[s] = (totals.status[s] ?? 0) + 1;
  const m = minute(now);
  m.count++; m.bytesIn += bytesIn; m.bytesOut += bytesOut; if (err) m.errors++;
  bump(byIp, normIp(ip), bytesOut, ms, err);
  bump(byRoute, `${method} ${route}`, bytesOut, ms, err);
  if (userId) bump(byUser, userId, bytesOut, ms, err);
};

export const trackRequests: RequestHandler = (req, res, next) => {
  const start = performance.now();
  res.on("finish", () => {
    // Pola route ("/users/:id"), bukan URL mentah, supaya ID tidak memecah statistik.
    const route = req.route ? `${req.baseUrl}${req.route.path}` : req.path.startsWith("/storage/") ? "/storage/*" : "(tidak dikenal)";
    record(req.method, route, res.statusCode, req.ip ?? "?", req.user?.id, Number(req.headers["content-length"] ?? 0), Number(res.getHeader("content-length") ?? 0), performance.now() - start);
  });
  next();
};

export const top = (map: Map<string, Row>, n = 10) =>
  [...map].sort((a, b) => b[1].count - a[1].count).slice(0, n).map(([key, r]) => ({ key, ...r, avgMs: Math.round(r.ms / r.count) }));
