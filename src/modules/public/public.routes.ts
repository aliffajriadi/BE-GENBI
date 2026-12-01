import { Router } from "express";
import { prisma } from "../../lib/prisma.js";
import { auth, requirePermission } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { aboutSchema, appVersionSchema, contactsSchema, loginPageSchema, maintenanceSchema, photoboothPageSchema, siteSchema, type About, type AppVersion, type Contacts, type LoginPage, type Maintenance, type PhotoboothPage, type SiteContent } from "../../shared/index.js";
import { AppError } from "../../utils/app-error.js";
import { ok } from "../../utils/response.js";
import { audit } from "../audit/audit.service.js";
import { tagFilters, tagSelect, withTags } from "../users/tags.js";
import { getIndicators } from "./bi-indicators.js";

// Data untuk landing page publik (tanpa login). Hanya data yang aman dipublikasikan.
export const publicRoutes = Router();

publicRoutes.get("/public/bi-indicators", async (_req, res) => {
  ok(res, await getIndicators());
});

publicRoutes.get("/public/stats", async (_req, res) => {
  const period = await prisma.period.findFirst({ where: { isActive: true } });
  const [members, divisions, events] = await Promise.all([
    prisma.membership.count({ where: { periodId: period?.id, user: { status: "ACTIVE", deletedAt: null }, role: { key: { not: "SYS_ADMIN" } } } }),
    prisma.division.count({ where: { periodId: period?.id } }),
    prisma.event.count({ where: { deletedAt: null, type: "KEGIATAN" } }),
  ]);
  ok(res, { period: period?.name ?? null, members, divisions, events });
});

publicRoutes.get("/public/events", async (_req, res) => {
  ok(
    res,
    await prisma.event.findMany({
      where: { deletedAt: null, type: { in: ["KEGIATAN", "KEPANITIAAN"] }, endAt: { gte: new Date() } },
      orderBy: { startAt: "asc" },
      take: 6,
      select: { id: true, title: true, type: true, startAt: true, endAt: true, location: true },
    }),
  );
});

publicRoutes.get("/public/divisions", async (_req, res) => {
  const period = await prisma.period.findFirst({ where: { isActive: true } });
  ok(res, await prisma.division.findMany({ where: { periodId: period?.id }, orderBy: { name: "asc" }, select: { id: true, name: true, description: true } }));
});

// Konten hero beranda disimpan di tabel Page (slug "beranda"), tanpa tabel baru.
const SITE_SLUG = "beranda";
const DEFAULT_SITE: SiteContent = {
  heroImage: null,
  heroAlt: "",
  headline: "Generasi Baru Indonesia",
  subheadline: "Komunitas mahasiswa penerima beasiswa Bank Indonesia. Kabar kegiatan, agenda, dan tulisan anggota ada di sini.",
};

publicRoutes.get("/public/site", async (_req, res) => {
  const page = await prisma.page.findUnique({ where: { slug: SITE_SLUG } });
  ok(res, { ...DEFAULT_SITE, ...((page?.contentJson as Partial<SiteContent> | null) ?? {}) });
});

// Pengurus inti (pemegang article.publish: Ketum, Sekretaris, admin) mengganti foto & teks hero.
publicRoutes.patch("/site", auth, requirePermission("article.publish"), validate(siteSchema), async (req, res) => {
  const body = req.body as SiteContent;
  await assertPublicImage(body.heroImage);
  const before = await prisma.page.findUnique({ where: { slug: SITE_SLUG } });
  await prisma.page.upsert({ where: { slug: SITE_SLUG }, update: { contentJson: body }, create: { slug: SITE_SLUG, title: "Beranda", contentJson: body } });
  await audit(req, "site.update", "Page", SITE_SLUG, before?.contentJson ?? null, body);
  ok(res, body);
});

// Foto harus upload publik bergambar milik sistem, bukan URL luar sembarang.
async function assertPublicImage(url: string | null) {
  if (!url) return;
  const up = await prisma.upload.findUnique({ where: { key: url.replace(/^\/storage\//, "") } });
  if (!up || up.isPrivate || !up.mime.startsWith("image/")) throw new AppError("VALIDATION", 400, "Foto harus gambar yang diupload lewat panel");
}

// ───── Foto halaman login ─────
const LOGIN_SLUG = "login";
const DEFAULT_LOGIN: LoginPage = {
  image: null,
  alt: "",
  title: "Tumbuh bersama, berkontribusi untuk negeri.",
  caption: "Satu tempat untuk absen kegiatan, poin keaktifan, kas, dan tulisan anggota GenBI.",
};

publicRoutes.get("/public/login-page", async (_req, res) => {
  const page = await prisma.page.findUnique({ where: { slug: LOGIN_SLUG } });
  ok(res, { ...DEFAULT_LOGIN, ...((page?.contentJson as Partial<LoginPage> | null) ?? {}) });
});

publicRoutes.put("/login-page", auth, requirePermission("settings.manage"), validate(loginPageSchema), async (req, res) => {
  const body = req.body as LoginPage;
  await assertPublicImage(body.image);
  const before = await prisma.page.findUnique({ where: { slug: LOGIN_SLUG } });
  await prisma.page.upsert({ where: { slug: LOGIN_SLUG }, update: { contentJson: body }, create: { slug: LOGIN_SLUG, title: "Halaman login", contentJson: body } });
  await audit(req, "login_page.update", "Page", LOGIN_SLUG, before?.contentJson ?? null, body);
  ok(res, body);
});

// ───── Gambar halaman depan photobooth ─────
const BOOTH_SLUG = "photobooth-page";

publicRoutes.get("/public/photobooth-page", async (_req, res) => {
  const page = await prisma.page.findUnique({ where: { slug: BOOTH_SLUG } });
  ok(res, { image: null, alt: "", ...((page?.contentJson as Partial<PhotoboothPage> | null) ?? {}) });
});

publicRoutes.put("/photobooth-page", auth, requirePermission("settings.manage"), validate(photoboothPageSchema), async (req, res) => {
  const body = req.body as PhotoboothPage;
  await assertPublicImage(body.image);
  const before = await prisma.page.findUnique({ where: { slug: BOOTH_SLUG } });
  await prisma.page.upsert({ where: { slug: BOOTH_SLUG }, update: { contentJson: body }, create: { slug: BOOTH_SLUG, title: "Halaman photobooth", contentJson: body } });
  await audit(req, "photobooth_page.update", "Page", BOOTH_SLUG, before?.contentJson ?? null, body);
  ok(res, body);
});

// ───── Kontak organisasi (footer) ─────
const ABOUT_SLUG = "tentang";
const DEFAULT_ABOUT: About = { title: "Tentang GenBI", intro: "", image: null, imageAlt: "", body: "" };

publicRoutes.get("/public/about", async (_req, res) => {
  const page = await prisma.page.findUnique({ where: { slug: ABOUT_SLUG } });
  ok(res, { ...DEFAULT_ABOUT, ...((page?.contentJson as Partial<About> | null) ?? {}) });
});

publicRoutes.put("/about", auth, requirePermission("article.publish"), validate(aboutSchema), async (req, res) => {
  const body = req.body as About;
  await assertPublicImage(body.image);
  const before = await prisma.page.findUnique({ where: { slug: ABOUT_SLUG } });
  await prisma.page.upsert({ where: { slug: ABOUT_SLUG }, update: { title: body.title, contentJson: body }, create: { slug: ABOUT_SLUG, title: body.title, contentJson: body } });
  await audit(req, "about.update", "Page", ABOUT_SLUG, before?.contentJson ?? null, body);
  ok(res, body);
});

const CONTACTS_SLUG = "kontak";
const DEFAULT_CONTACTS: Contacts = { email: "", whatsapp: "", instagram: "", youtube: "", tiktok: "", linkedin: "", address: "" };

publicRoutes.get("/public/contacts", async (_req, res) => {
  const page = await prisma.page.findUnique({ where: { slug: CONTACTS_SLUG } });
  ok(res, { ...DEFAULT_CONTACTS, ...((page?.contentJson as Partial<Contacts> | null) ?? {}) });
});

publicRoutes.put("/contacts", auth, requirePermission("article.publish"), validate(contactsSchema), async (req, res) => {
  const body = req.body as Contacts;
  const before = await prisma.page.findUnique({ where: { slug: CONTACTS_SLUG } });
  await prisma.page.upsert({ where: { slug: CONTACTS_SLUG }, update: { contentJson: body }, create: { slug: CONTACTS_SLUG, title: "Kontak", contentJson: body } });
  await audit(req, "contacts.update", "Page", CONTACTS_SLUG, before?.contentJson ?? null, body);
  ok(res, body);
});

// ───── Versi aplikasi mobile (force update) ─────
// Publik karena dicek app sebelum login. Diatur System Administrator (settings.manage).
const APP_SLUG = "app-version";
const DEFAULT_APP: AppVersion = { minVersion: "0.0.0", latestVersion: "0.0.0", url: "", message: "" };

publicRoutes.get("/public/app-version", async (_req, res) => {
  const page = await prisma.page.findUnique({ where: { slug: APP_SLUG } });
  ok(res, { ...DEFAULT_APP, ...((page?.contentJson as Partial<AppVersion> | null) ?? {}) });
});

publicRoutes.put("/app-version", auth, requirePermission("settings.manage"), validate(appVersionSchema), async (req, res) => {
  const body = req.body as AppVersion;
  const before = await prisma.page.findUnique({ where: { slug: APP_SLUG } });
  await prisma.page.upsert({ where: { slug: APP_SLUG }, update: { contentJson: body }, create: { slug: APP_SLUG, title: "Versi aplikasi", contentJson: body } });
  await audit(req, "app_version.update", "Page", APP_SLUG, before?.contentJson ?? null, body);
  ok(res, body);
});

// ───── Menu maintenance ─────
// Publik (seperti app-version) supaya web & mobile bisa cek tanpa beban; isinya hanya daftar menu + pesan.
const MAINT_SLUG = "maintenance";

publicRoutes.get("/public/maintenance", async (_req, res) => {
  const page = await prisma.page.findUnique({ where: { slug: MAINT_SLUG } });
  ok(res, (page?.contentJson as Maintenance | null) ?? { menus: [] });
});

publicRoutes.put("/maintenance", auth, requirePermission("settings.manage"), validate(maintenanceSchema), async (req, res) => {
  const body = req.body as Maintenance;
  const before = await prisma.page.findUnique({ where: { slug: MAINT_SLUG } });
  await prisma.page.upsert({ where: { slug: MAINT_SLUG }, update: { contentJson: body }, create: { slug: MAINT_SLUG, title: "Maintenance menu", contentJson: body } });
  await audit(req, "maintenance.update", "Page", MAINT_SLUG, before?.contentJson ?? null, body);
  ok(res, body);
});

// ───── Halaman Anggota publik ─────
// Hanya data yang dipilih anggota untuk ditampilkan (foto, bio, medsos) + jabatan. Tanpa kontak, NIM, kampus, poin, atau absensi.
const publicProfile = { id: true, name: true, avatarUrl: true, tags: tagSelect } as const;
const visible = { deletedAt: null, status: "ACTIVE", profilePublic: true } as const;

publicRoutes.get("/public/members", async (req, res) => {
  const period = await prisma.period.findFirst({ where: { isActive: true } });
  if (!period) return ok(res, []);
  const rows = await prisma.membership.findMany({
    where: { periodId: period.id, role: { key: { not: "SYS_ADMIN" } }, user: { ...visible, AND: tagFilters(req.query) } },
    select: { position: true, role: { select: { key: true, name: true } }, division: { select: { id: true, name: true } }, user: { select: publicProfile } },
    orderBy: { user: { name: "asc" } },
  });
  ok(res, rows.map((m) => ({ ...withTags(m.user), role: m.role.key, position: m.position ?? m.role.name, division: m.division })));
});

// Pilihan filter: hanya bidang & skill yang dipakai profil publik di periode berjalan.
publicRoutes.get("/public/profile-tags", async (_req, res) => {
  const inPeriod = { some: { period: { isActive: true }, role: { key: { not: "SYS_ADMIN" } } } };
  ok(res, await prisma.profileTag.findMany({ where: { users: { some: { ...visible, memberships: inPeriod } } }, orderBy: { name: "asc" }, select: { kind: true, name: true } }));
});

publicRoutes.get("/public/members/:id", async (req, res) => {
  const u = await prisma.user.findFirst({
    where: { id: String(req.params.id), ...visible },
    select: {
      ...publicProfile, coverUrl: true, bio: true, instagram: true, tiktok: true, linkedin: true, website: true,
      memberships: { orderBy: { createdAt: "desc" }, select: { position: true, role: { select: { key: true, name: true } }, division: { select: { name: true } }, period: { select: { name: true, isActive: true } } } },
      articles: {
        where: { status: "PUBLISHED", deletedAt: null }, orderBy: { publishedAt: "desc" }, take: 20,
        select: { id: true, title: true, slug: true, kind: true, excerpt: true, coverUrl: true, coverAlt: true, publishedAt: true },
      },
    },
  });
  if (!u || u.memberships.some((m) => m.role.key === "SYS_ADMIN" && m.period.isActive)) throw new AppError("NOT_FOUND", 404, "Profil tidak ditemukan");
  ok(res, withTags(u));
});
