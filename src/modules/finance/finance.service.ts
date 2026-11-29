import { prisma, type DuesPlan, type Prisma } from "../../lib/prisma.js";
import { notify } from "../notifications/notifications.service.js";
import { award } from "../points/points.service.js";
import { billPeriod, BILL_LABEL } from "./billing.js";

const rupiah = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

// Buat tagihan periode berjalan untuk semua peserta rencana iuran. Idempoten (unique planId+userId+periodLabel).
export async function generateBills(plan: DuesPlan, now = new Date()) {
  if (!plan.isActive || plan.deletedAt) return 0;
  const { label, dueDate } = billPeriod(plan, now);
  const members = await prisma.membership.findMany({
    where: {
      period: { isActive: true },
      user: { status: "ACTIVE", deletedAt: null },
      role: { key: { not: "SYS_ADMIN" } },
      ...(plan.scope === "DIVISION" ? { divisionId: plan.divisionId } : {}),
      ...(plan.scope === "MANUAL" ? { user: { status: "ACTIVE", deletedAt: null, duesPlanMembers: { some: { planId: plan.id } } } } : {}),
    },
    select: { userId: true },
  });
  const existing = new Set(
    (await prisma.duesBill.findMany({ where: { planId: plan.id, periodLabel: label }, select: { userId: true } })).map((b) => b.userId),
  );
  const fresh = members.map((m) => m.userId).filter((id) => !existing.has(id));
  if (!fresh.length) return 0;
  await prisma.duesBill.createMany({
    data: fresh.map((userId) => ({ planId: plan.id, userId, periodLabel: label, amount: plan.amount, dueDate })),
    skipDuplicates: true,
  });
  await notify(fresh, {
    type: "BILL_NEW",
    title: `Tagihan ${plan.name} ${BILL_LABEL(label)}`,
    body: `${rupiah(plan.amount)}, jatuh tempo ${dueDate.toLocaleDateString("id-ID", { day: "numeric", month: "long", timeZone: "Asia/Jakarta" })}`,
    link: "/dashboard/finance",
  });
  return fresh.length;
}

// Job harian: tagihan periode baru, tandai menunggak, pengingat H-3.
export async function dailyBilling(now = new Date()) {
  const plans = await prisma.duesPlan.findMany({ where: { isActive: true, deletedAt: null, frequency: { in: ["MONTHLY", "SEMESTER"] } } });
  for (const p of plans) await generateBills(p, now);

  const overdue = await prisma.duesBill.findMany({ where: { status: { in: ["UNPAID", "REJECTED"] }, dueDate: { lt: now } }, include: { plan: true } });
  if (overdue.length) await prisma.duesBill.updateMany({ where: { id: { in: overdue.map((b) => b.id) } }, data: { status: "OVERDUE" } });
  await applyFines();
  for (const b of overdue) {
    const fine = b.fine ?? b.plan.lateFee;
    await notify([b.userId], { type: "BILL_OVERDUE", title: `Tagihan ${b.plan.name} menunggak`, body: `${rupiah(b.amount + fine)}${fine ? ` (termasuk denda ${rupiah(fine)})` : ""} · ${BILL_LABEL(b.periodLabel)}`, link: "/dashboard/finance" });
  }

  // Tepat sekali: tagihan yang jatuh tempo antara 2 dan 3 hari lagi.
  const soon = await prisma.duesBill.findMany({
    where: { status: "UNPAID", dueDate: { gte: new Date(now.getTime() + 2 * 864e5), lt: new Date(now.getTime() + 3 * 864e5) } },
    include: { plan: true },
  });
  for (const b of soon) {
    await notify([b.userId], { type: "BILL_REMINDER", title: `Pengingat: ${b.plan.name} jatuh tempo 3 hari lagi`, body: rupiah(b.amount), link: "/dashboard/finance" });
  }
}

// Denda keterlambatan: sekali per tagihan menunggak yang belum pernah didenda (fine null). Denda yang diputihkan (0) tidak dikenakan lagi.
export async function applyFines(planIds?: string[]) {
  const plans = await prisma.duesPlan.findMany({ where: { lateFee: { gt: 0 }, deletedAt: null, ...(planIds ? { id: { in: planIds } } : {}) }, select: { id: true, lateFee: true } });
  for (const p of plans) await prisma.duesBill.updateMany({ where: { planId: p.id, status: "OVERDUE", fine: null }, data: { fine: p.lateFee } });
}

export const billTotal = (b: { amount: number; fine: number | null }) => b.amount + (b.fine ?? 0);

type SettleBill = { id: string; amount: number; fine: number | null; dueDate: Date; periodLabel: string; plan: { name: string } };

// Pembayaran sah (transfer diverifikasi atau tunai): tagihan lunas, masuk buku kas (iuran & denda dipisah), poin tepat waktu.
export async function settlePayment(
  tx: Prisma.TransactionClient,
  p: { id: string; userId: string; amount: number; transferDate: Date; treasuryDivisionId: string | null },
  bills: SettleBill[],
  payer: string,
  actorId: string,
) {
  const periodId = (await tx.period.findFirstOrThrow({ where: { isActive: true } })).id;
  await tx.duesBill.updateMany({ where: { id: { in: bills.map((b) => b.id) } }, data: { status: "PAID" } });
  const fines = Math.min(p.amount, bills.reduce((s, b) => s + (b.fine ?? 0), 0));
  const label = (list: SettleBill[]) => list.map((b) => `${b.plan.name} ${BILL_LABEL(b.periodLabel)}`).join(", ");
  const base = { treasuryDivisionId: p.treasuryDivisionId, type: "IN" as const, date: p.transferDate, refType: "Payment", refId: p.id };
  if (p.amount - fines > 0) await tx.cashTransaction.create({ data: { ...base, category: "Kas anggota", amount: p.amount - fines, description: `${payer}: ${label(bills)}` } });
  if (fines > 0) await tx.cashTransaction.create({ data: { ...base, category: "Denda", amount: fines, description: `${payer}: denda ${label(bills.filter((b) => b.fine))}` } });
  for (const bill of bills) {
    if (p.transferDate <= bill.dueDate) await award(tx, { userId: p.userId, periodId, ruleKey: "KAS_ON_TIME", sourceType: "KAS", sourceId: bill.id, createdById: actorId, note: `Bayar kas tepat waktu: ${BILL_LABEL(bill.periodLabel)}` });
  }
}
