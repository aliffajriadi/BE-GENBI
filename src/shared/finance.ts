import { z } from "zod";

// ───────────── Keuangan ─────────────

export const bankAccountSchema = z.object({
  bankName: z.string().min(2),
  accountNumber: z.string().min(3).max(40),
  accountName: z.string().min(2),
  qrisImageUrl: z.string().nullish(),
  isActive: z.boolean().optional(),
});

export const duesPlanSchema = z
  .object({
    name: z.string().min(2),
    amount: z.number().int().positive(),
    frequency: z.enum(["MONTHLY", "SEMESTER", "ONCE"]),
    dueDay: z.number().int().min(1).max(28).optional(),
    dueDate: z.coerce.date().optional(),
    scope: z.enum(["ALL", "DIVISION", "MANUAL"]).default("ALL"),
    divisionId: z.string().nullish(),
    userIds: z.array(z.string()).max(500).optional(), // scope MANUAL: orang yang ditagih
    lateFee: z.number().int().min(0).max(100_000_000).default(0),
  })
  .refine((p) => p.frequency !== "ONCE" || !!p.dueDate, { message: "Iuran sekali bayar butuh tanggal jatuh tempo", path: ["dueDate"] })
  .refine((p) => p.scope !== "DIVISION" || !!p.divisionId, { message: "Pilih divisi", path: ["divisionId"] })
  .refine((p) => p.scope !== "MANUAL" || !!p.userIds?.length, { message: "Pilih minimal satu orang", path: ["userIds"] });
export type DuesPlanInput = z.infer<typeof duesPlanSchema>;

export const updateDuesPlanSchema = z.object({
  name: z.string().min(2).optional(),
  amount: z.number().int().positive().optional(),
  lateFee: z.number().int().min(0).max(100_000_000).optional(),
  dueDay: z.number().int().min(1).max(28).optional(),
  dueDate: z.coerce.date().optional(),
  isActive: z.boolean().optional(),
});

export const billFineSchema = z.object({ fine: z.number().int().min(0).max(100_000_000) });
export const cashPaymentSchema = z.object({ billIds: z.array(z.string()).min(1, "Pilih minimal satu tagihan").max(100), date: z.coerce.date() });
export const remindSchema = z.object({ userIds: z.array(z.string()).max(500).optional() }); // kosong = semua yang belum lunas

export const paymentSchema = z.object({
  billIds: z.array(z.string()).min(1, "Pilih minimal satu tagihan"),
  amount: z.number().int().positive(),
  transferDate: z.coerce.date(),
  proofId: z.string().min(1, "Upload bukti transfer"),
});

export const rejectSchema = z.object({ reason: z.string().min(3, "Isi alasan penolakan") });

export const cashTransactionSchema = z.object({
  type: z.enum(["IN", "OUT"]),
  category: z.string().min(2),
  amount: z.number().int().positive(),
  date: z.coerce.date(),
  description: z.string().optional(),
  attachmentId: z.string().optional(),
});
export const updateCashTransactionSchema = cashTransactionSchema.extend({ attachmentId: z.string().nullish() }).partial(); // attachmentId null = hapus nota
