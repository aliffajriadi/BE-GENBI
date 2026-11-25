import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { optimizeImage } from "../src/lib/storage.js";

test("optimizeImage: JPEG/PNG besar jadi WebP ≤2400px tanpa metadata", async () => {
  const jpg = await sharp({ create: { width: 4000, height: 3000, channels: 3, background: "#3366aa" } }).jpeg().withMetadata({ exif: { IFD0: { Make: "Kamera" } } }).toBuffer();
  const r = await optimizeImage(jpg, "image/jpeg");
  const meta = await sharp(r.buf).metadata();
  assert.equal(r.mime, "image/webp");
  assert.equal(meta.format, "webp");
  assert.equal(meta.width, 2400);
  assert.equal(meta.exif, undefined);

  const png = await sharp({ create: { width: 300, height: 300, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
  const p = await optimizeImage(png, "image/png");
  assert.equal(p.ext, "webp");
  assert.equal((await sharp(p.buf).metadata()).hasAlpha, true);
});
