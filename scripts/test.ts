import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { empty, schedule, receive, time, tick, D, type State } from "../core";
import { action, input, view } from "../actions";
import { pool, tx } from "../db";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const a = "2026-12-14",
  b = "2026-12-15",
  t = time(a, "10:00"),
  key = crypto.randomUUID();
function setup() {
  const s = empty();
  s.clock = t;
  s.schedule[a] = ["tv1", "tv2"];
  s.schedule[b] = ["tv3", "tv4"];
  return s;
}
function send(
  s: State,
  customer = "x",
  text = "Xin chào",
  at = t,
  kind = "Tin nhắn",
  id: string = crypto.randomUUID(),
) {
  receive(s, { customer, text, at, kind, id });
  return s.customers.find((c) => c.id === customer)!;
}
const run = (s: State, op: string, text = "", idx = 0) =>
  action(s, s.users[idx], input.parse({ op, id: "x", text }));
before(async () => {
  await pool.query(readFileSync("001.sql", "utf8"));
  await pool.query("insert into branches values($1,$2)", [key, setup()]);
});
after(async () => {
  await pool.query("delete from branches where id=$1", [key]);
  await pool.end();
});
test("01 Thứ Hai và Thứ Ba", () => {
  const s = setup();
  assert.deepEqual(
    [
      send(s).owner,
      send(s, "y", "a", t, "Bình luận").owner,
      send(s, "z").owner,
      send(s, "x", "b", t + D).owner,
      send(s, "w", "c", t + D).owner,
    ],
    ["tv1", "tv2", "tv1", "tv1", "tv3"],
  );
  assert.deepEqual(s.counts[b], [1, 0]);
});
test("02 Đồng thời 50", async () => {
  await Promise.all(
    Array.from({ length: 50 }, (_, i) => tx((s) => send(s, String(i)), key)),
  );
  await tx((s) => {
    assert.deepEqual(s.counts[a], [25, 25]);
    assert.equal(s.assign.length, 50);
    assert.equal(new Set(s.assign.map((x) => x.id)).size, 50);
  }, key);
});
test("03 Lặp 5 lần", () => {
  const s = setup();
  for (let i = 0; i < 5; i++) send(s, "x", "a", t, "Tin nhắn", "evt");
  assert.equal(s.assign.length, 1);
  assert.equal(
    s.customers[0].messages.filter((m) => m.actor === "Khách").length,
    1,
  );
});
test("04 Qua nửa đêm", () => {
  const s = setup();
  s.clock = t + D;
  assert.equal(send(s, "x", "a", time(b) - 1000).owner, "tv1");
  assert.equal(send(s, "y", "b", time(b)).owner, "tv3");
});
test("05 Quay lại", () => {
  const s = setup();
  send(s);
  assert.equal(send(s, "x", "a", t + D).owner, "tv1");
  assert.equal(s.counts[b], undefined);
});
test("06 Thay ca", () => {
  const s = setup();
  const c = send(s);
  s.clock += 100;
  schedule(s, [{ date: a, pair: ["tv5", "tv2"] }]);
  assert.equal(send(s, "b", "a", t + 200).owner, "tv2");
  assert.equal(send(s, "c", "a", t + 300).owner, "tv5");
  assert.equal(c.owner, "tv1");
  assert.deepEqual(s.counts[a], [2, 1]);
});
test("07 Hàng chờ", () => {
  const s = setup();
  delete s.schedule[a];
  const y = send(s, "y", "a", t + 1),
    x = send(s);
  assert.ok(!x.owner && s.alerts.length);
  schedule(s, [{ date: a, pair: ["tv1", "tv2"] }]);
  assert.deepEqual([x.owner, y.owner], ["tv1", "tv2"]);
});
test("08 Có số sau gán", () => {
  const s = setup();
  send(s);
  assert.equal(send(s, "x", "0900000000").owner, "tv1");
  assert.equal(s.assign.length, 1);
});
test("09 Chặn truy cập chéo", () => {
  const s = setup();
  send(s);
  assert.throws(() => run(s, "get", "", 1));
  assert.throws(() => run(s, "reply", "a", 1));
  assert.equal(view(s, s.users[1]).customers.length, 0);
});
test("10 Khởi động lại tiến trình", async () => {
  await tx((s) => {
    s.clock = t + 180000;
  }, key);
  for (let i = 0; i < 2; i++)
    execFileSync(process.execPath, [
      "--import",
      "tsx",
      "--input-type=module",
      "-e",
      "import {tx,pool} from './db.ts';import {tick} from './core.ts';await tx(tick,'" +
        key +
        "');await pool.end()",
    ]);
  await tx(
    (s) =>
      assert.equal(
        s.alerts.filter((x) => x.text === "Chưa phản hồi").length,
        50,
      ),
    key,
  );
});
test("11 Mở xem", () => {
  const s = setup(),
    c = send(s);
  run(s, "get");
  view(s, s.users[0]);
  assert.equal(c.wait, t);
  s.clock += 600000;
  tick(s);
  assert.ok(s.alerts.some((a) => a.text === "Quá hạn phản hồi"));
  run(s, "call", "Đã tư vấn");
  assert.equal(c.wait, undefined);
});
test("12 Nhập nguyên khối", () => {
  const s = setup();
  for (const name of ["sai", ""])
    assert.throws(() =>
      schedule(s, [
        { date: b, pair: ["tv5", "tv6"] },
        { date: a, pair: [name, "tv1"] },
      ]),
    );
  assert.equal(s.schedule[b][0], "tv3");
});
test("13 Chuẩn hóa và một việc gọi", () => {
  for (const input of [
    "0900 000 000",
    "0900.000.000",
    "0900-000-000",
    "+84900000000",
    "84900000000",
    "0900|000000",
  ]) {
    const s = setup();
    for (const x of input.split("|")) send(s, "x", x);
    assert.deepEqual(s.customers[0].phones, ["+84900000000"]);
    send(s, "x", "0900000000");
    assert.equal(s.customers.filter((c) => c.call).length, 1);
    assert.equal(s.customers[0].phones.length, 1);
  }
});
test("14 Loại nhiễu", () => {
  const s = setup();
  s.cfg.hotline = "0900000000";
  const c = send(s, "x", "Giá 900.000.000 năm 2026 79A-555.55");
  send(s, "x", s.cfg.hotline);
  run(s, "reply", "0900000001");
  send(s, "x", "Hợp đồng 0900000001");
  assert.equal(c.phones.length, 0);
});
test("15 Số phụ", () => {
  const s = setup();
  const c = send(s, "x", "0900000000");
  send(s, "x", "0900000001");
  assert.equal(c.phones[0], "+84900000000");
  assert.deepEqual(c.pending, ["+84900000001"]);
});
test("16 Trùng hai chủ", () => {
  const s = setup();
  const c = send(s, "x", "0900000000"),
    y = send(s, "y", "0900000000");
  assert.ok(c.duplicate && y.duplicate);
  assert.equal(y.phones.length, 0);
  assert.equal(y.owner, "tv2");
  for (const to of ["tv1", "tv2", "lead1"])
    assert.ok(s.alerts.some((x) => x.to === to && x.text.includes("Trùng")));
});
