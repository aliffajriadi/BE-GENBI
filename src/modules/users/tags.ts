import type { Prisma, TagKind } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";

export const tagSelect = { orderBy: { name: "asc" }, select: { kind: true, name: true } } as const;

// tags (relasi) -> fields & skills (nama saja) untuk respons API.
export function withTags<T extends { tags: { kind: TagKind; name: string }[] }>({ tags, ...u }: T) {
  const of = (k: TagKind) => tags.filter((t) => t.kind === k).map((t) => t.name);
  return { ...u, fields: of("FIELD"), skills: of("SKILL") };
}

// Filter direktori: q = nama/bidang/skill, field & skill = nama persis. Digabung dengan AND.
export function tagFilters(query: { q?: unknown; field?: unknown; skill?: unknown }): Prisma.UserWhereInput[] {
  const has = (kind: TagKind, name: unknown) => ({ tags: { some: { kind, name: String(name) } } });
  return [
    ...(query.q ? [{ OR: [{ name: { contains: String(query.q) } }, { tags: { some: { name: { contains: String(query.q) } } } }] }] : []),
    ...(query.field ? [has("FIELD", query.field)] : []),
    ...(query.skill ? [has("SKILL", query.skill)] : []),
  ];
}

// Cari tag berdasarkan nama; yang belum ada dibuat. Dijalankan di luar transaksi supaya simpan bersamaan tidak deadlock.
export async function ensureTags(kind: TagKind, names?: string[]) {
  if (!names) return undefined;
  const where = { kind, name: { in: names } };
  const found = await prisma.profileTag.findMany({ where, select: { id: true, name: true } });
  const missing = names.filter((n) => !found.some((t) => t.name.toLowerCase() === n.toLowerCase()));
  if (!missing.length) return found;
  await prisma.profileTag.createMany({ data: missing.map((name) => ({ kind, name })), skipDuplicates: true });
  return prisma.profileTag.findMany({ where, select: { id: true, name: true } });
}

// Ganti semua bidang/skill milik user. undefined = tidak diubah. Baris user harus sudah dikunci pemanggil.
export async function setTags(tx: Prisma.TransactionClient, userId: string, kind: TagKind, tags?: { id: string }[]) {
  if (!tags) return;
  const old = await tx.profileTag.findMany({ where: { kind, users: { some: { id: userId } } }, select: { id: true } });
  const keep = new Set(tags.map((t) => t.id));
  const had = new Set(old.map((t) => t.id));
  await tx.user.update({
    where: { id: userId },
    data: { tags: { disconnect: old.filter((t) => !keep.has(t.id)), connect: tags.filter((t) => !had.has(t.id)).map(({ id }) => ({ id })) } },
  });
}
