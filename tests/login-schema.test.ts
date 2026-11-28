import { test } from "node:test";
import assert from "node:assert/strict";
import { createUserSchema, loginSchema } from "../src/shared/index.js";

test("login menerima NIM/email di field login, dan field lama email", () => {
  assert.equal(loginSchema.parse({ login: " 3312401103 ", password: "x" }).login, "3312401103");
  assert.equal(loginSchema.parse({ email: "a@b.id", password: "x" }).login, "a@b.id");
  assert.equal(loginSchema.safeParse({ password: "x" }).success, false);
});

test("akun baru wajib NIM, email opsional", () => {
  const base = { name: "Budi", password: "password123", roleKey: "ANGGOTA" };
  assert.equal(createUserSchema.safeParse({ ...base, nim: "2201001" }).success, true);
  assert.equal(createUserSchema.safeParse({ ...base, email: "b@x.id" }).success, false);
  assert.equal(createUserSchema.safeParse({ ...base, nim: "  " }).success, false);
});
