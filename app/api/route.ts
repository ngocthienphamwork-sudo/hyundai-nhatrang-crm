import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { pool, tx, hash } from "../../db";
import { user, check } from "../../core";
import { view, action, input } from "../../actions";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
const key = (v: string) => createHash("sha256").update(v).digest("hex");
const uploads = path.resolve(process.env.CRM_HOME || "..", "uploads");
const err = (error: string, status = 403) =>
  NextResponse.json({ error }, { status });
export async function POST(req: NextRequest) {
  try {
    if (
      !["localhost", "127.0.0.1"].includes(
        (req.headers.get("host") || "").split(":")[0],
      ) ||
      req.headers.get("origin") !== "http://" + req.headers.get("host") ||
      !req.headers.get("content-type")?.startsWith("application/json")
    )
      return err("Địa chỉ không hợp lệ");
    if (Number(req.headers.get("content-length")) > 3000000)
      return err("Tệp tối đa 2 MB.");
    const raw = await req.json(),
      a = input.parse(raw),
      token = key(req.cookies.get("crm")?.value || "");
    if (a.op === "login") {
      const uid = z.string().max(40).parse(a.to);
      if (
        (
          await pool.query(
            "select 1 from attempts where uid=$1 and at_time>now()-interval '10 minutes'",
            [uid],
          )
        ).rows.length >= 6
      )
        return err("Thử lại sau 10 phút.");
      await pool.query("insert into attempts(uid) values($1)", [uid]);
      const h = (
        await pool.query("select hash from accounts where id=$1", [uid])
      ).rows[0]?.hash;
      if (
        !h ||
        !timingSafeEqual(
          Buffer.from(h),
          Buffer.from(hash(a.text, h.split(":")[0])),
        ) ||
        !(await tx((s) => user(s, uid)?.active, "NT", true))
      )
        return err("Sai tài khoản hoặc mật khẩu.");
      const value = randomBytes(32).toString("hex");
      await pool.query(
        "insert into sessions values ($1,$2,now()+interval '12 hours')",
        [key(value), uid],
      );
      await pool.query("delete from attempts where uid=$1", [uid]);
      const res = NextResponse.json({ ok: true });
      res.cookies.set("crm", value, {
        httpOnly: true,
        sameSite: "strict",
        maxAge: 43200,
      });
      return res;
    }
    if (a.op === "logout") {
      await pool.query("delete from sessions where token=$1", [token]);
      const r = NextResponse.json({});
      r.cookies.delete("crm");
      return r;
    }
    const uid = (
      await pool.query(
        "select uid from sessions where token=$1 and expires>now()",
        [token],
      )
    ).rows[0]?.uid;
    if (!uid) return err("Đăng nhập để tiếp tục.", 401);
    return await tx(
      async (s, db) => {
        const u = user(s, uid);
        check(u?.active);
        if (a.op === "state") return NextResponse.json(view(s, u));
        if (a.op === "upload") {
          check(process.env.NODE_ENV === "development" && u.role === 6);
          const file = randomBytes(16).toString("hex"),
            data = Buffer.from(z.string().parse(a.data), "base64");
          check(data.length <= 2000000, "Tệp tối đa 2 MB.");
          await mkdir(uploads, { recursive: true });
          await writeFile(path.join(uploads, file), data);
          return NextResponse.json({ file });
        }
        if (a.op === "file") {
          check(
            /^[a-f0-9]{32}$/.test(a.to) &&
              view(s, u).customers.some(
                (c) =>
                  c.messages.some((m) => m.file === a.to) || c.avatar === a.to,
              ),
          );
          return NextResponse.json({
            data: (await readFile(path.join(uploads, a.to))).toString("base64"),
          });
        }
        const msg = action(s, u, a);
        await db.query(
          "insert into audit(actor,action,subject) values($1,$2,$3)",
          [uid, a.op, a.id || ""],
        );
        return NextResponse.json({ msg });
      },
      "NT",
      a.op === "state" || a.op === "file",
    );
  } catch (e) {
    return err(
      e instanceof z.ZodError
        ? "Kiểm tra dữ liệu nhập."
        : e instanceof Error && /[À-ỹ]/.test(e.message)
          ? e.message
          : "Không thể xử lý. Kiểm tra dữ liệu và thử lại.",
    );
  }
}
