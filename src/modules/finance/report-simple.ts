import ExcelJS from "exceljs";
import { prisma } from "../../lib/prisma.js";
import { BILL_LABEL } from "./billing.js";
import { anonDesc } from "./helpers.js";
import type { Treasury } from "./treasury.js";

// Format lama (sederhana): sheet "Buku kas" + "Tagihan anggota" (semua tagihan), tanpa kop/tanda tangan. Enak untuk diolah ulang.
const STATUS: Record<string, string> = { UNPAID: "Belum bayar", PENDING: "Menunggu", PAID: "Lunas", REJECTED: "Ditolak", OVERDUE: "Menunggak" };

export async function simpleWorkbook(t: Treasury, from: Date, to: Date, opening: number, pub = false) {
  const [cash, bills] = await Promise.all([
    prisma.cashTransaction.findMany({ where: { deletedAt: null, treasuryDivisionId: t, date: { gte: from, lte: to } }, orderBy: [{ date: "asc" }, { createdAt: "asc" }] }),
    pub ? [] : prisma.duesBill.findMany({ where: { plan: { treasuryDivisionId: t } }, include: { user: { select: { name: true } }, plan: { select: { name: true } } }, orderBy: [{ user: { name: "asc" } }, { dueDate: "asc" }] }),
  ]);
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Buku kas");
  ws.columns = [
    { header: "Tanggal", key: "date", width: 14 },
    { header: "Jenis", key: "type", width: 10 },
    { header: "Kategori", key: "category", width: 20 },
    { header: "Keterangan", key: "description", width: 50 },
    { header: "Masuk", key: "in", width: 14 },
    { header: "Keluar", key: "out", width: 14 },
    { header: "Saldo", key: "balance", width: 14 },
  ];
  let bal = opening;
  if (opening) ws.addRow({ date: from, description: "Saldo awal", balance: bal });
  for (const c of cash) {
    bal += c.type === "IN" ? c.amount : -c.amount;
    ws.addRow({ date: c.date, type: c.type === "IN" ? "Masuk" : "Keluar", category: c.category, description: pub ? anonDesc(c) : c.description, in: c.type === "IN" ? c.amount : null, out: c.type === "OUT" ? c.amount : null, balance: bal });
  }
  ws.getRow(1).font = { bold: true };
  if (pub) return wb;
  const ws2 = wb.addWorksheet("Tagihan anggota");
  ws2.columns = [
    { header: "Anggota", key: "name", width: 28 },
    { header: "Iuran", key: "plan", width: 22 },
    { header: "Periode", key: "period", width: 18 },
    { header: "Nominal", key: "amount", width: 12 },
    { header: "Denda", key: "fine", width: 12 },
    { header: "Jatuh tempo", key: "due", width: 14 },
    { header: "Status", key: "status", width: 12 },
  ];
  for (const b of bills) ws2.addRow({ name: b.user.name, plan: b.plan.name, period: BILL_LABEL(b.periodLabel), amount: b.amount, fine: b.fine || null, due: b.dueDate, status: STATUS[b.status] });
  ws2.getRow(1).font = { bold: true };
  return wb;
}
