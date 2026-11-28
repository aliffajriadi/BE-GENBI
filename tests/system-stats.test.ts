import { test } from "node:test";
import assert from "node:assert/strict";
import { byRoute, byUser, minutes, record, top, totals } from "../src/modules/system/stats.js";

test("record menghitung total, per user/route, dan per menit", () => {
  const t0 = 1_700_000_000_000;
  record("GET", "/api/v1/users", 200, "1.1.1.1", "u1", 0, 100, 10, t0);
  record("GET", "/api/v1/users", 500, "1.1.1.1", "u1", 0, 50, 30, t0 + 1000);
  record("POST", "/api/v1/login", 401, "2.2.2.2", undefined, 20, 10, 5, t0 + 61_000);
  assert.equal(totals.count, 3);
  assert.equal(totals.errors, 1);
  assert.deepEqual(totals.status, { "2xx": 1, "5xx": 1, "4xx": 1 });
  assert.equal(minutes.length, 2);
  assert.equal(minutes[0]!.count, 2);
  assert.equal(byUser.get("u1")!.count, 2);
  assert.equal(byUser.size, 1);
  const [first] = top(byRoute);
  assert.deepEqual([first!.key, first!.count, first!.avgMs, first!.errors], ["GET /api/v1/users", 2, 20, 1]);
});

test("normIp menyamakan IPv4 yang dibungkus IPv6", async () => {
  const { normIp } = await import("../src/modules/system/blocklist.js");
  assert.equal(normIp("::ffff:10.0.0.1"), "10.0.0.1");
  assert.equal(normIp(" 2001:DB8::1 "), "2001:db8::1");
  assert.equal(normIp("::ffff:abcd::1"), "::ffff:abcd::1");
});
