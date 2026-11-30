import { Router } from "express";
import { prisma, type Prisma } from "../../lib/prisma.js";
import { auth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { cashTransactionSchema, updateCashTransactionSchema } from "../../shared/index.js";
import { AppError } from "../../utils/app-error.js";
import { paging } from "../../utils/paging.js";
import { ok } from "../../utils/response.js";
import { audit } from "../audit/audit.service.js";
import { assertReadable, assertTreasury } from "./treasury.js";
import { anonDesc, id, kasOf, OPEN_BILL, ownUpload } from "./helpers.js";
import { buildReport, reportRange } from "./report.js";
import { reportWorkbook } from "./report-excel.js";
import { simpleWorkbook } from "./report-simple.js";

export const cashRoutes = Router();

// ───── Buku kas ─────

// Dipakai aplikasi mobile (berhalaman). Web memakai /cash-book.
cashRoutes.get("/cash-transactions", auth, async (req, res) => {
  const t = kasOf(req.query);
  assertTreasury(req.user!, t, "read");
  const { skip, take, page } = paging(req.query);
  const where: Prisma.CashTransactionWhereInput = { deletedAt: null, treasuryDivisionId: t };
  if (req.query.type) where.type = String(req.query.type) as "IN" | "OUT";
  if (req.query.from || req.query.to) where.date = { ...(req.query.from ? { gte: new Date(String(req.query.from)) } : {}), ...(req.query.to ? { lt: new Date(String(req.query.to)) } : {}) };
  const [rows, total] = await Promise.all([prisma.cashTransaction.findMany({ where, skip, take, orderBy: [{ date: "desc" }, { createdAt: "desc" }] }), prisma.cashTransaction.count({ where })]);
  ok(res, rows, { page, total });
});

// Buku kas satu periode: saldo awal & tiap transaksi dengan saldo berjalan (terbaru dulu). Penyaringan dilakukan di browser.
cashRoutes.get("/cash-book", auth, async (req, res) => {
  const t = kasOf(req.query);
  const pub = assertReadable(req.user!, t);
  const { from, to } = reportRange(req.query);
  const kas = { deletedAt: null, treasuryDivisionId: t };
  const [before, all, cats] = await Promise.all([
    prisma.cashTransaction.groupBy({ by: ["type"], where: { ...kas, date: { lt: from } }, _sum: { amount: true } }),
    prisma.cashTransaction.findMany({ where: { ...kas, date: { gte: from, lte: to } }, orderBy: [{ date: "asc" }, { createdAt: "asc" }], take: 5000 }), // shortcut: satu periode dimuat utuh; cukup untuk ribuan transaksi
    prisma.cashTransaction.findMany({ where: kas, distinct: ["category"], select: { category: true } }),
  ]);
  const sum = (type: "IN" | "OUT") => before.find((r) => r.type === type)?._sum.amount ?? 0;
  const opening = sum("IN") - sum("OUT");
  let bal = opening;
  const rows = all.map((c) => ({ ...c, description: pub ? anonDesc(c) : c.description, balance: (bal += c.type === "IN" ? c.amount : -c.amount) }));
  ok(res, { opening, closing: bal, rows: rows.reverse(), categories: cats.map((c) => c.category).sort() });
});

cashRoutes.post("/cash-transactions", auth, validate(cashTransactionSchema), async (req, res) => {
  const kas = kasOf(req.query);
  assertTreasury(req.user!, kas, "manage");
  const { attachmentId, ...data } = req.body;
  const t = await prisma.cashTransaction.create({ data: { ...data, treasuryDivisionId: kas, attachmentUrl: attachmentId ? await ownUpload(attachmentId, req.user!.id) : undefined } });
  await audit(req, "cash.create", "CashTransaction", t.id, null, t);
  ok(res, t, undefined, 201);
});

// Hanya transaksi manual; transaksi dari pembayaran anggota terkunci supaya cocok dengan bukti bayarnya.
cashRoutes.patch("/cash-transactions/:id", auth, validate(updateCashTransactionSchema), async (req, res) => {
  const before = await prisma.cashTransaction.findUniqueOrThrow({ where: { id: id(req.params.id) } });
  assertTreasury(req.user!, before.treasuryDivisionId, "manage");
  if (before.deletedAt) throw new AppError("NOT_FOUND", 404, "Transaksi tidak ditemukan");
  if (before.refType === "Payment") throw new AppError("VALIDATION", 400, "Transaksi dari pembayaran kas tidak bisa diubah");
  const { attachmentId, ...data } = req.body;
  const attachmentUrl = attachmentId === undefined ? undefined : attachmentId === null ? null : await ownUpload(attachmentId, req.user!.id);
  const t = await prisma.cashTransaction.update({ where: { id: before.id }, data: { ...data, attachmentUrl } });
  await audit(req, "cash.update", "CashTransaction", t.id, before, t);
  ok(res, t);
});

cashRoutes.delete("/cash-transactions/:id", auth, async (req, res) => {
  const t = await prisma.cashTransaction.findUniqueOrThrow({ where: { id: id(req.params.id) } });
  assertTreasury(req.user!, t.treasuryDivisionId, "manage");
  if (t.refType === "Payment") throw new AppError("VALIDATION", 400, "Transaksi dari pembayaran kas tidak bisa dihapus");
  await prisma.cashTransaction.update({ where: { id: t.id }, data: { deletedAt: new Date() } });
  await audit(req, "cash.delete", "CashTransaction", t.id, t, null);
  ok(res, null);
});

cashRoutes.get("/finance/summary", auth, async (req, res) => {
  const t = kasOf(req.query);
  const pub = assertReadable(req.user!, t);
  const cashT = { deletedAt: null, treasuryDivisionId: t };
  const billT = { plan: { treasuryDivisionId: t } };
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const sixAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const [sums, month, pending, overdue, unpaid, recent, latest] = await Promise.all([
    prisma.cashTransaction.groupBy({ by: ["type"], where: cashT, _sum: { amount: true } }),
    prisma.cashTransaction.groupBy({ by: ["type"], where: { ...cashT, date: { gte: monthStart } }, _sum: { amount: true } }),
    prisma.payment.count({ where: { status: "PENDING", treasuryDivisionId: t } }),
    prisma.duesBill.aggregate({ where: { ...billT, status: "OVERDUE" }, _count: true, _sum: { amount: true, fine: true } }),
    prisma.duesBill.aggregate({ where: { ...billT, status: { in: [...OPEN_BILL] } }, _count: true, _sum: { amount: true, fine: true } }),
    prisma.cashTransaction.findMany({ where: { ...cashT, date: { gte: sixAgo } }, select: { type: true, amount: true, date: true, category: true } }),
    prisma.cashTransaction.findMany({ where: cashT, orderBy: [{ date: "desc" }, { createdAt: "desc" }], take: 5, select: { id: true, type: true, amount: true, date: true, category: true, description: true, refType: true } }),
  ]);
  const sum = (rows: typeof sums, t: "IN" | "OUT") => rows.find((r) => r.type === t)?._sum.amount ?? 0;
  const balance = sum(sums, "IN") - sum(sums, "OUT");
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const inMonth = (x: { date: Date }) => x.date.getFullYear() === d.getFullYear() && x.date.getMonth() === d.getMonth();
    return {
      month: d.toLocaleDateString("id-ID", { month: "short" }),
      in: recent.filter((x) => x.type === "IN" && inMonth(x)).reduce((s, x) => s + x.amount, 0),
      out: recent.filter((x) => x.type === "OUT" && inMonth(x)).reduce((s, x) => s + x.amount, 0),
      balance: 0,
    };
  });
  // Saldo akhir tiap bulan, dihitung mundur dari saldo sekarang.
  let close = balance;
  for (let i = months.length - 1; i >= 0; i--) { months[i].balance = close; close -= months[i].in - months[i].out; }
  const spend = new Map<string, number>();
  for (const x of recent) if (x.type === "OUT") spend.set(x.category, (spend.get(x.category) ?? 0) + x.amount);
  ok(res, {
    balance,
    monthIn: sum(month, "IN"),
    monthOut: sum(month, "OUT"),
    pendingPayments: pending,
    overdue: { count: overdue._count, amount: (overdue._sum.amount ?? 0) + (overdue._sum.fine ?? 0) },
    outstanding: (unpaid._sum.amount ?? 0) + (unpaid._sum.fine ?? 0),
    outstandingCount: unpaid._count,
    months,
    topSpend: [...spend].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount).slice(0, 5),
    latest: latest.map((c) => ({ ...c, description: pub ? anonDesc(c) : c.description })),
  });
});

// Pantauan semua kas divisi (Bendahara umum & pengurus ber-finance.read): saldo, arus bulan ini, tunggakan.
cashRoutes.get("/finance/divisions-overview", auth, async (req, res) => {
  if (!req.user!.permissions.has("finance.read")) throw new AppError("FORBIDDEN", 403, "Tidak punya akses");
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const notOrg = { treasuryDivisionId: { not: null } };
  const [divisions, total, month, open] = await Promise.all([
    prisma.division.findMany({ where: { periodId: req.user!.periodId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.cashTransaction.groupBy({ by: ["treasuryDivisionId", "type"], where: { deletedAt: null, ...notOrg }, _sum: { amount: true } }),
    prisma.cashTransaction.groupBy({ by: ["treasuryDivisionId", "type"], where: { deletedAt: null, ...notOrg, date: { gte: monthStart } }, _sum: { amount: true } }),
    prisma.duesBill.findMany({ where: { status: { in: [...OPEN_BILL] }, plan: notOrg }, select: { amount: true, fine: true, status: true, plan: { select: { treasuryDivisionId: true } } } }),
  ]);
  const pick = (rows: typeof total, d: string, t: "IN" | "OUT") => rows.find((r) => r.treasuryDivisionId === d && r.type === t)?._sum.amount ?? 0;
  ok(res, divisions.map((d) => {
    const bills = open.filter((b) => b.plan.treasuryDivisionId === d.id);
    return {
      id: d.id,
      name: d.name,
      balance: pick(total, d.id, "IN") - pick(total, d.id, "OUT"),
      monthIn: pick(month, d.id, "IN"),
      monthOut: pick(month, d.id, "OUT"),
      outstanding: bills.reduce((s, b) => s + b.amount + (b.fine ?? 0), 0),
      overdue: bills.filter((b) => b.status === "OVERDUE").length,
    };
  }));
});

// ───── Laporan (JSON untuk halaman cetak/PDF, XLSX untuk Excel) ─────

cashRoutes.get("/finance/report", auth, async (req, res) => {
  const t = kasOf(req.query);
  const pub = assertReadable(req.user!, t);
  const { from, to } = reportRange(req.query);
  ok(res, await buildReport(t, from, to, pub));
});

cashRoutes.get("/finance/report/export", auth, async (req, res) => {
  const t = kasOf(req.query);
  const pub = assertReadable(req.user!, t);
  const { from, to } = reportRange(req.query);
  const report = await buildReport(t, from, to, pub);
  const simple = req.query.format === "simple";
  const wb = simple ? await simpleWorkbook(t, from, to, report.opening, pub) : await reportWorkbook(report);
  const day = (d: Date) => new Date(d.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="laporan-keuangan${simple ? "-sederhana" : ""}-${day(from)}_${day(to)}.xlsx"`);
  await wb.xlsx.write(res);
  res.end();
});
