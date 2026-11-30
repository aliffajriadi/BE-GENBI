import { z } from "zod";

// Desain photobooth = JSON kanvas. Koordinat dalam piksel kanvas (bukan layar).
const MAX_SIDE = 3000;
const num = z.number().finite();
const box = {
  id: z.string().min(1).max(40),
  x: num.min(-MAX_SIDE).max(MAX_SIDE * 2),
  y: num.min(-MAX_SIDE).max(MAX_SIDE * 2),
  w: num.min(4).max(MAX_SIDE * 2),
  h: num.min(4).max(MAX_SIDE * 2),
  rotation: num.min(-360).max(360).default(0),
  opacity: num.min(0).max(1).default(1),
  locked: z.boolean().default(false), // dikunci di editor (tidak bisa digeser), tidak berpengaruh ke hasil
};
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Warna harus format #RRGGBB");
// Hanya gambar hasil POST /uploads publik: kanvas tidak "tercemar" CORS dan tidak memuat URL luar (pelacak).
const uploaded = z.string().regex(/^\/storage\/public\/[\w-]+\.(webp|png|jpg|jpeg)$/, "Gambar harus diunggah lewat editor");

export const PHOTOBOOTH_FONTS = ["Inter", "Newsreader", "Arial", "Georgia", "Courier New", "Impact"] as const;

export const photoboothElementSchema = z.discriminatedUnion("type", [
  z.object({ ...box, type: z.literal("photo"), radius: num.min(0).max(1000).default(0) }),
  z.object({ ...box, type: z.literal("image"), url: uploaded }),
  // Bentuk bawaan: kotak, lingkaran/elips, garis. fill/stroke null = tanpa isi/garis.
  z.object({
    ...box,
    type: z.literal("shape"),
    shape: z.enum(["rect", "ellipse", "line"]),
    fill: color.nullable().default(null),
    stroke: color.nullable().default(null),
    strokeWidth: num.min(0).max(200).default(0),
    radius: num.min(0).max(1000).default(0),
    dash: z.boolean().default(false),
  }),
  z.object({
    ...box,
    type: z.literal("text"),
    text: z.string().max(300),
    fontSize: num.min(6).max(600),
    fontFamily: z.enum(PHOTOBOOTH_FONTS),
    fontStyle: z.enum(["normal", "bold", "italic", "italic bold"]).default("normal"),
    color,
    align: z.enum(["left", "center", "right"]).default("center"),
  }),
]);

export const photoboothDesignSchema = z.object({
  width: z.number().int().min(200).max(MAX_SIDE),
  height: z.number().int().min(200).max(MAX_SIDE),
  background: color,
  elements: z.array(photoboothElementSchema).max(60, "Maksimal 60 elemen")
    .refine((els) => els.some((e) => e.type === "photo"), "Tambahkan minimal 1 slot foto")
    .refine((els) => els.filter((e) => e.type === "photo").length <= 8, "Maksimal 8 slot foto"),
});

export const photoboothTemplateSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  design: photoboothDesignSchema,
});

// Gambar di samping judul halaman depan /photobooth, diatur System Administrator. null = pakai contoh template.
export const photoboothPageSchema = z.object({ image: z.string().max(300).nullable(), alt: z.string().trim().max(200).default("") });
export type PhotoboothPage = z.infer<typeof photoboothPageSchema>;

export type PhotoboothDesign = z.infer<typeof photoboothDesignSchema>;
