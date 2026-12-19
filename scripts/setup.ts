import { pool, hash } from "../db";
import { day, D, empty, receive, duty } from "../core";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
await pool.query(readFileSync("001.sql", "utf8"));
const s = empty(),
  t = Date.now();
if (!(await pool.query("select 1 from branches where id='NT'")).rowCount) {
  for (let i = -5; i < 25; i++)
    s.schedule[day(t + i * D)] = [
      "tv" + (((i + 5) % 5) * 2 + 1),
      "tv" + (((i + 5) % 5) * 2 + 2),
    ];
  for (let i = 1; i <= 60; i++) {
    const at = t - i * 60000 * (i < 11 ? 1 : 100);
    receive(s, {
      id: "m" + i,
      customer: "kh" + i,
      name: "Khách Mẫu " + String(i).padStart(2, "0"),
      at,
      kind: i % 3 ? "Tin nhắn" : "Bình luận",
      text:
        "Mình muốn xem " +
        s.cfg.models.split(",")[i % 8] +
        " tại Nha Trang, có thể tư vấn giúp mình không?",
      source: i % 2 ? "Fanpage" : "Quảng cáo",
    });
    const c = s.customers.at(-1)!;
    c.deals[0].stage = i % 7;
    c.deals[0].heat = ["Hot", "Warm", "Cold"][i % 3];
    if (i % 2) {
      c.phones = ["+84000000" + String(i).padStart(3, "0")];
      c.call = true;
    }
    if (i % 4 === 0) c.visit = t + i * 60000;
    if (i % 5 === 0) c.service = true;
    if (i > 10) {
      delete c.wait;
      c.messages.push({
        id: "r" + i,
        kind: "Đã gửi",
        actor: c.owner,
        text: "Em sẵn sàng hỗ trợ anh chị.",
        at: at + 45000,
      });
    }
  }
  const db = await pool.connect();
  try {
    await db.query("begin");
    const lines = [];
    for (const u of s.users) {
      const p = randomBytes(12).toString("base64url");
      lines.push(u.id + " " + p);
      await db.query("insert into accounts values ($1,$2)", [u.id, hash(p)]);
    }
    await db.query("insert into branches values ('NT',$1)", [s]);
    const path = process.env.CRM_HOME
      ? process.env.CRM_HOME + "/Tai-khoan.txt"
      : "../Tai-khoan.txt";
    if (existsSync(path))
      throw Error("Tệp tài khoản đã có. Đặt CRM_HOME khác.");
    writeFileSync(path, lines.join("\n"), { flag: "wx", mode: 0o600 });
    await db.query("commit");
    console.log("Tài khoản dùng thử tại " + path);
  } finally {
    db.release();
  }
}
await pool.end();
