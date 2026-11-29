import { Router } from "express";
import { prisma } from "../../lib/prisma.js";
import { auth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { billFineSchema, cashPaymentSchema, remindSchema } from "../../shared/index.js";
import { AppError } from "../../utils/app-error.js";
import { ok } from "../../utils/response.js";
import { audit } from "../audit/audit.service.js";
import { notify } from "../notifications/notifications.service.js";
import { billTotal, settlePayment } from "./finance.service.js";
import { billInclude, id, kasOf, OPEN_BILL, rupiah, withLabel } from "./helpers.js";
import { assertTreasury } from "./treasury.js";

// Aksi pengelola kas atas tagihan anggota: rekap per anggota, denda, bayar tunai, pengingat.
export const billsRoutes = Router();

billsRoutes.get("/bills/members", auth, async (req, res) => {
  const t = kasOf(req.query);
  assertTreasury(req.user!, t, "read");
  const q = req.query.q ? String(req.query.q) : "";
  const bills = await prisma.duesBill.findMany({
    where: { plan: { treasuryDivisionId: t, deletedAt: null }, ...(q ? { user: { name: { contains: q } } } : {}) },
    include: { ...billInclude, user: { select: { id: true, name: true } } },
    orderBy: { dueDate: "asc" },
    take: 5000, // shortcut: semua tagihan kas sekaligus; cukup untuk ratusan anggota, beri paging bila lebih
  });
  const byUser = new Map<string, { user: { id: string; name: string }; bills: ReturnType<typeof withLabel<(typeof bills)[number]>>[]; owed: number; overdue: number }>();
  for (const b of bills) {
    const row = byUser.get(b.userId) ?? { user: b.user, bills: [], owed: 0, overdue: 0 };
    row.bills.push(withLabel(b));
    if ((OPEN_BILL as readonly string[]).includes(b.status)) row.owed += billTotal(b);
    if (b.status === "OVERDUE") row.overdue++;
    byUser.set(b.userId, row);
  }
  ok(res, [...byUser.values()].sort((a, b) => b.owed - a.owed || a.user.name.localeCompare(b.user.name)));
});

// Ubah/putihkan denda satu tagihan yang belum lunas.
billsRoutes.patch("/bills/:id/fine", auth, validate(billFineSchema), async (req, res) => {
  const b = await prisma.duesBill.findUniqueOrThrow({ where: { id: id(req.params.id) }, include: { plan: { select: { treasuryDivisionId: true } } } });
  assertTreasury(req.user!, b.plan.treasuryDivisionId, "manage");
  if (!(OPEN_BILL as readonly string[]).includes(b.status)) throw new AppError("INVALID_STATE", 409, "Denda hanya bisa diubah pada tagihan yang belum dibayar");
  const after = await prisma.duesBill.update({ where: { id: b.id }, data: { fine: req.body.fine } });
  await audit(req, "bill.fine", "DuesBill", b.id, { fine: b.fine }, { fine: after.fine });
  ok(res, after);
});

// Anggota bayar tunai ke pengelola kas: langsung lunas & masuk buku kas, tanpa bukti transfer.
billsRoutes.post("/payments/cash", auth, validate(cashPaymentSchema), async (req, res) => {
  const bills = await prisma.duesBill.findMany({ where: { id: { in: req.body.billIds } }, include: { ...billInclude, user: { select: { name: true } } } });
  if (bills.length !== req.body.billIds.length) throw new AppError("VALIDATION", 400, "Tagihan tidak ditemukan");
  const users = new Set(bills.map((b) => b.userId));
  const kas = new Set(bills.map((b) => b.plan.treasuryDivisionId));
  if (users.size > 1 || kas.size > 1) throw new AppError("VALIDATION", 400, "Catat pembayaran tunai per anggota dan per kas");
  const t = bills[0].plan.treasuryDivisionId;
  assertTreasury(req.user!, t, "manage");
  if (bills.some((b) => !(OPEN_BILL as readonly string[]).includes(b.status))) throw new AppError("VALIDATION", 400, "Ada tagihan yang sudah dibayar atau sedang diverifikasi");
  const userId = bills[0].userId;
  const amount = bills.reduce((s, b) => s + billTotal(b), 0);

  const p = await prisma.$transaction(async (tx) => {
    const n = await tx.duesBill.updateMany({ where: { id: { in: bills.map((b) => b.id) }, status: { in: [...OPEN_BILL] } }, data: { status: "PENDING" } });
    if (n.count !== bills.length) throw new AppError("CONFLICT", 409, "Tagihan sedang diproses, muat ulang halaman");
    const p = await tx.payment.create({
      data: { userId, amount, transferDate: req.body.date, proofUrl: null, treasuryDivisionId: t, status: "VERIFIED", verifiedById: req.user!.id, bills: { create: bills.map((b) => ({ billId: b.id })) } },
    });
    await settlePayment(tx, p, bills, bills[0].user.name, req.user!.id);
    await audit(req, "payment.cash", "Payment", p.id, null, { amount, billIds: bills.map((b) => b.id) }, tx);
    return p;
  });
  await notify([userId], { type: "PAYMENT_VERIFIED", title: "Pembayaran tunai dicatat", body: `${rupiah(amount)} sudah tercatat lunas.`, link: `/dashboard/finance/receipt/${p.id}` });
  ok(res, p, undefined, 201);
});

// Pengingat ke anggota yang masih punya tagihan terbuka di kas ini.
billsRoutes.post("/bills/remind", auth, validate(remindSchema), async (req, res) => {
  const t = kasOf(req.query);
  assertTreasury(req.user!, t, "manage");
  const bills = await prisma.duesBill.findMany({
    where: { plan: { treasuryDivisionId: t, deletedAt: null }, status: { in: [...OPEN_BILL] }, ...(req.body.userIds ? { userId: { in: req.body.userIds } } : {}) },
    select: { userId: true, amount: true, fine: true },
  });
  const owed = new Map<string, { n: number; sum: number }>();
  for (const b of bills) {
    const o = owed.get(b.userId) ?? { n: 0, sum: 0 };
    owed.set(b.userId, { n: o.n + 1, sum: o.sum + billTotal(b) });
  }
  for (const [userId, o] of owed) {
    await notify([userId], { type: "BILL_REMINDER", title: `Pengingat: ${o.n} tagihan kas belum dibayar`, body: `Total ${rupiah(o.sum)}. Yuk dilunasi 🙏`, link: "/dashboard/finance" });
  }
  ok(res, { sent: owed.size });
});
