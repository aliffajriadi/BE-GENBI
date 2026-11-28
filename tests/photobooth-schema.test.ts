import { test } from "node:test";
import assert from "node:assert/strict";
import { photoboothTemplateSchema } from "../src/shared/index.js";

const photo = { id: "p1", type: "photo", x: 10, y: 10, w: 100, h: 100 };
const design = (elements: unknown[]) => ({ name: "Strip", design: { width: 600, height: 1800, background: "#ffffff", elements } });

test("template photobooth wajib punya slot foto", () => {
  assert.equal(photoboothTemplateSchema.safeParse(design([photo])).success, true);
  assert.equal(photoboothTemplateSchema.safeParse(design([])).success, false);
});

test("gambar hanya dari upload publik sendiri", () => {
  const img = (url: string) => ({ id: "i1", type: "image", x: 0, y: 0, w: 50, h: 50, url });
  assert.equal(photoboothTemplateSchema.safeParse(design([photo, img("/storage/public/abc-123.webp")])).success, true);
  assert.equal(photoboothTemplateSchema.safeParse(design([photo, img("https://evil.example/x.png")])).success, false);
  assert.equal(photoboothTemplateSchema.safeParse(design([photo, img("/storage/private/abc.webp")])).success, false);
});
