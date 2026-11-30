import { prisma } from "../../lib/prisma.js";
import type { RoleKey } from "../../shared/index.js";
import { BILL_LABEL } from "./billing.js";
import { billTotal } from "./finance.service.js";
import { anonDesc } from "./helpers.js";
import type { Treasury } from "./treasury.js";

// Data laporan keuangan (dipakai halaman PDF & file Excel): buku kas umum, ringkasan per kategori, rekap tagihan.
export type ReportRow = { no: string; date: Date; description: string; category: string; in: number; out: number; balance: number };
export type Report = Awaited<ReturnType<typeof buildReport>>;

const PAID_MARK = { PAID: "Lunas", PENDING: "Menunggu", UNPAID: "Belum", REJECTED: "Belum", OVERDUE: "Menunggak" } as const;

// pub = tampilan transparansi anggota: tanpa nama pembayar & tanpa rekap tagihan per orang.
export async function buildReport(t: Treasury, from: Date, to: Date, pub = false) {
  const kas = { deletedAt: null, treasuryDivisionId: t };
  const [division, before, cash, bills] = await Promise.all([
    t ? prisma.division.findUnique({ where: { id: t }, select: { name: true } }) : null,
    prisma.cashTransaction.groupBy({ by: ["type"], where: { ...kas, date: { lt: from } }, _sum: { amount: true } }),
    prisma.cashTransaction.findMany({ where: { ...kas, date: { gte: from, lte: to } }, orderBy: [{ date: "asc" }, { createdAt: "asc" }] }),
    pub ? [] : prisma.duesBill.findMany({
      where: { plan: { treasuryDivisionId: t, deletedAt: null }, dueDate: { gte: from, lte: to } },
      include: { user: { select: { name: true } }, plan: { select: { name: true } } },
      orderBy: [{ user: { name: "asc" } }, { dueDate: "asc" }],
    }),
  ]);
  const sumOf = (type: "IN" | "OUT") => before.find((r) => r.type === type)?._sum.amount ?? 0;
  const opening = sumOf("IN") - sumOf("OUT");

  // Nomor bukti: BKM (bukti kas masuk) / BKK (bukti kas keluar), urut dalam periode laporan.
  const seq = { IN: 0, OUT: 0 };
  let balance = opening;
  const rows: ReportRow[] = cash.map((c) => {
    balance += c.type === "IN" ? c.amount : -c.amount;
    const n = ++seq[c.type];
    return { no: `${c.type === "IN" ? "BKM" : "BKK"}-${String(n).padStart(3, "0")}`, date: c.date, description: (pub ? anonDesc(c) : c.description) ?? c.category, category: c.category, in: c.type === "IN" ? c.amount : 0, out: c.type === "OUT" ? c.amount : 0, balance };
  });
  const byCategory = (type: "IN" | "OUT") => {
    const m = new Map<string, number>();
    for (const c of cash) if (c.type === type) m.set(c.category, (m.get(c.category) ?? 0) + c.amount);
    return [...m].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
  };
  const totalIn = rows.reduce((s, r) => s + r.in, 0);
  const totalOut = rows.reduce((s, r) => s + r.out, 0);

  // Rekap tagihan: anggota × (iuran + periode).
  const columns = [...new Map(bills.map((b) => [`${b.planId}|${b.periodLabel}`, { key: `${b.planId}|${b.periodLabel}`, label: `${b.plan.name} ${BILL_LABEL(b.periodLabel)}`, due: b.dueDate }])).values()].sort((a, b) => +a.due - +b.due);
  const members = new Map<string, { name: string; cells: Record<string, string>; fine: number; owed: number }>();
  for (const b of bills) {
    const m = members.get(b.userId) ?? { name: b.user.name, cells: {}, fine: 0, owed: 0 };
    m.cells[`${b.planId}|${b.periodLabel}`] = PAID_MARK[b.status];
    m.fine += b.fine ?? 0;
    if (b.status !== "PAID" && b.status !== "PENDING") m.owed += billTotal(b);
    members.set(b.userId, m);
  }

  return {
    org: "Generasi Baru Indonesia (GenBI)",
    kasName: t ? `Kas Divisi ${division?.name ?? ""}`.trim() : "Kas Organisasi",
    from,
    to,
    printedAt: new Date(),
    opening,
    totalIn,
    totalOut,
    closing: opening + totalIn - totalOut,
    inByCategory: byCategory("IN"),
    outByCategory: byCategory("OUT"),
    rows,
    bills: pub ? null : { columns: columns.map(({ key, label }) => ({ key, label })), members: [...members.values()] },
    signers: await signers(t, division?.name),
  };
}

// Penanda tangan: pengurus aktif periode berjalan. Kas organisasi: Bendahara & Ketua Umum; kas divisi: Kepala Divisi & Bendahara.
async function signers(t: Treasury, divisionName?: string) {
  const who = async (role: RoleKey, divisionId?: string) =>
    (await prisma.membership.findFirst({ where: { period: { isActive: true }, role: { key: role }, user: { status: "ACTIVE", deletedAt: null }, ...(divisionId ? { divisionId } : {}) }, select: { user: { select: { name: true } } } }))?.user.name ?? null;
  return t
    ? [{ title: `Kepala Divisi ${divisionName ?? ""}`.trim(), name: await who("KADIV", t) }, { title: "Mengetahui, Bendahara", name: await who("BENDAHARA") }]
    : [{ title: "Bendahara", name: await who("BENDAHARA") }, { title: "Mengetahui, Ketua Umum", name: await who("KETUM") }];
}

// Rentang laporan dari query (?from=YYYY-MM-DD&to=YYYY-MM-DD, tanggal WIB). Default: awal tahun s.d. hari ini.
export function reportRange(q: { from?: unknown; to?: unknown }) {
  const wib = (s: string, end: boolean) => new Date(`${s}T${end ? "23:59:59.999" : "00:00:00"}+07:00`);
  const valid = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const today = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
  return { from: wib(valid(q.from) ? String(q.from) : `${today.slice(0, 4)}-01-01`, false), to: wib(valid(q.to) ? String(q.to) : today, true) };
}
