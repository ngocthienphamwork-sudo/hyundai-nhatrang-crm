import { z } from "zod";
import {
  type State,
  type User,
  allowed,
  check,
  now,
  user,
  duty,
  day,
  time,
  D,
  phones,
  schedule,
  simulator,
  required,
  config,
  assign,
  log,
  savePhone,
  lead,
} from "./core";
const id = z
  .string()
  .regex(/^[a-zA-Z0-9_-]{1,80}$/)
  .refine((v) => !(v in Object.prototype));
const event = z.object({
  id,
  customer: id,
  name: z.string().max(80).optional(),
  text: z.string().max(5000),
  kind: z.enum([
    "Tin nhắn",
    "Bình luận",
    "Lịch sử",
    "Tin từ ứng dụng",
    "Nút gửi số",
    "Form",
    "Sửa bình luận",
    "Xóa bình luận",
  ]),
  at: z.number().int().positive().max(4102444800000),
  source: z.string().optional(),
  ad: z.string().optional(),
  post: z.string().optional(),
  target: id.optional(),
  app: z.string().optional(),
  file: id.optional(),
  avatar: id.optional(),
});
const rows = z
  .array(
    z.object({ date: z.string(), pair: z.tuple([z.string(), z.string()]) }),
  )
  .min(1)
  .max(366);
export const input = z.object({
  op: z.string().max(40),
  id: id.optional(),
  text: z.string().max(5000).default(""),
  to: z.string().default(""),
  at: z.number().min(0).max(4102444800000).default(0),
  index: z.number().int().nonnegative().default(0),
  data: z.unknown().optional(),
});
type Args = z.infer<typeof input>;
export function view(s: State, u: User) {
  const admin = u.role === 6,
    manager = u.role === 1 || admin;
  const customers = s.customers
    .filter((c) => allowed(s, u, c))
    .map((c) => {
      if (manager || u.id === c.owner) return c;
      const masked = JSON.parse(
        JSON.stringify(c, (_, v) =>
          typeof v === "string"
            ? v.replace(/(?:\+?84|0)(?:[ .-]*\d){9}/g, "••••••••••")
            : v,
        ),
      ) as typeof c;
      masked.id = c.id;
      masked.phones = c.phones.map(() => "••••••••••");
      masked.messages.forEach((m) => {
        m.text = m.text.replace(/\d/g, "•");
        delete m.file;
      });
      masked.sources = {};
      masked.pending = [];
      return masked;
    });
  return {
    ...s,
    customers,
    users: s.users,
    assign: s.assign.filter((a) => customers.some((c) => c.id === a.id)),
    seen: [],
    failed: admin ? s.failed : [],
    alerts: s.alerts.filter((a) => a.to === u.id || admin).slice(0, 100),
    swaps: s.swaps,
    filters: { [u.id]: s.filters[u.id] || [] },
    clock: process.env.NODE_ENV === "development" ? s.clock : 0,
    me: u,
    dev: process.env.NODE_ENV === "development",
  };
}
export function action(s: State, u: User, a: Args) {
  const admin = u.role === 6,
    manager = u.role === 1 || admin,
    t = now(s),
    { op, text, to, index, at } = a;
  const sale = user(s, to),
    valid = sale?.active && sale.role === 0;
  if (op === "simulate" || op === "clock" || op === "retry") {
    check(admin && process.env.NODE_ENV === "development");
    if (op === "clock") {
      s.clock = at;
      return;
    }
    const e = event.parse(op === "retry" ? s.failed[index] : a.data);
    try {
      simulator.receive(s, e);
      if (op === "retry") s.failed.splice(index, 1);
    } catch {
      s.seen = s.seen.filter((x) => x !== e.id);
      s.failed.push(JSON.parse(JSON.stringify(e)));
    }
    return;
  }
  if (op === "config") {
    check(admin);
    const v = z
      .object({
        start: z.string(),
        end: z.string(),
        shift: z.string(),
        chat: z.number(),
        chatLead: z.number(),
        comment: z.number(),
        commentLead: z.number(),
        off: z.number(),
        offLead: z.number(),
        hotline: z.string(),
        hide: z.boolean(),
        listen: z.boolean(),
        human: z.boolean(),
        reclaim: z.boolean(),
        models: z.string(),
        areas: z.string(),
        payments: z.string(),
        templates: z.string(),
        away: z.string(),
      })
      .parse(a.data);
    check(
      [v.start, v.end, v.shift].every((x) =>
        /^([01]\d|2[0-3]):[0-5]\d$/.test(x),
      ) &&
        v.start < v.end &&
        Object.values(v).every(
          (n) => typeof n !== "number" || (n >= 1 && n <= 1440),
        ),
      "Kiểm tra khung giờ và số phút.",
    );
    s.cfg = v;
    return;
  }
  if (op === "disable" || op === "role") {
    check(admin && sale && sale.id !== u.id);
    if (op === "role") {
      check(
        index < 7 && (!index || !s.customers.some((c) => c.owner === to)),
        "Chuyển hết khách trước khi đổi vai trò.",
      );
      sale.role = index;
      return;
    }
    check(text !== to && user(s, text)?.role === 0 && user(s, text)?.active);
    sale.active = false;
    for (const c of s.customers.filter((c) => c.owner === to))
      assign(s, c, text, "Thay nhân sự", u.id);
    return;
  }
  if (op === "filter") {
    check(/^\[/.test(text));
    z.tuple([z.string(), z.string()]).parse(JSON.parse(text));
    (s.filters[u.id] ??= []).push(text);
    return;
  }
  if (op === "schedule" || op === "preview") {
    check(manager);
    schedule(s, rows.parse(a.data), op === "preview");
    return;
  }
  if (op === "vacancy") {
    check(manager && index < 2 && s.schedule[text]);
    const pair: [string, string] = [
      ...(s.changes.filter((x) => x.date === text).at(-1)?.pair ||
        s.schedule[text]),
    ];
    pair[index] = "";
    s.changes.push({ date: text, at: t, pair });
    return;
  }
  if (op === "swap") {
    check(
      !u.role &&
        valid &&
        to !== u.id &&
        s.schedule[text]?.includes(u.id) &&
        !s.schedule[text].includes(to),
    );
    s.swaps.push({ date: text, from: u.id, to, status: 0 });
    return;
  }
  if (op === "accept" || op === "approve") {
    const x = s.swaps[index];
    check(x);
    if (op === "accept") {
      check(x.to === u.id && !x.status);
      x.status = 1;
      return;
    }
    check(manager && x.status === 1);
    const p =
      s.changes.filter((r) => r.date === x.date).at(-1)?.pair ||
      s.schedule[x.date];
    check(p.includes(x.from), "Ca đã thay đổi.");
    schedule(s, [
      {
        date: x.date,
        pair: [p[0] === x.from ? x.to : p[0], p[1] === x.from ? x.to : p[1]],
      },
    ]);
    x.status = 2;
    return;
  }
  if (op === "create") {
    check(
      (!u.role || manager) && text.trim() && phones(to).length === 1,
      "Nhập tên và số hợp lệ.",
    );
    const p = phones(to)[0],
      dup = s.customers.find((c) => c.phones.includes(p));
    if (dup) {
      dup.duplicate = true;
      lead(s, dup, "Trùng số khi " + u.id + " nhập khách", crypto.randomUUID());
      return "Trùng số • Đã báo trưởng nhóm";
    }
    const c: State["customers"][number] = {
      name: text,
      id: crypto.randomUUID(),
      created: t,
      owner: "",
      phones: [p],
      pending: [],
      messages: [],
      deals: [{ stage: 0, heat: "Warm", fields: { "Nguồn đầu": "Nhập tay" } }],
      stop: false,
      service: false,
      call: true,
      alias: [],
      privateIds: [],
      sources: {},
    };
    s.customers.push(c);
    check(!u.role || user(s, z.string().parse(a.data))?.role === 0);
    assign(s, c, !u.role ? u.id : String(a.data), "Nhập tay", u.id);
    return;
  }
  const c = s.customers.find((x) => x.id === a.id);
  check(c && allowed(s, u, c));
  if (op === "get") return;
  if (op === "anonymize") {
    check(admin);
    c.alias = [];
    c.wait = undefined;
    c.name = "Đã ẩn danh";
    c.phones = [];
    c.pending = [];
    c.messages = [];
    c.sources = {};
    c.stop = true;
    c.deals = [{ stage: 0, heat: "Cold", fields: {} }];
    delete c.avatar;
    delete c.consent;
    c.call = false;
    return;
  }
  if (op === "link") {
    check(
      manager &&
        to &&
        !s.customers.some((x) => x.id === to || x.alias.includes(to)),
    );
    c.alias.push(id.parse(to));
    log(s, c, "Liên kết mã kênh " + to, u.id);
    return;
  }
  if (op === "transfer" || op === "delegate") {
    check(manager && valid);
    if (op === "transfer") {
      assign(s, c, to, text || "Chuyển thủ công", u.id);
      c.history = false;
    } else {
      check(at > t, "Chọn giờ kết thúc sau hiện tại");
      c.sub = to;
      c.until = at;
      log(s, c, "Trả lời thay • " + to, u.id);
    }
    return;
  }
  const d = c.deals.at(-1)!;
  if (op === "classify") {
    check(u.role === 2 || admin);
    d.fields["Chiến dịch"] = text;
    check(["Hot", "Warm", "Cold"].includes(to));
    d.heat = to;
    return;
  }
  check(
    manager ||
      !u.role ||
      (u.role === 4 && ["reply", "visit", "note"].includes(op)),
  );
  if (op === "details") {
    const fields = z
      .object({
        "Dòng xe": z.string(),
        "Phiên bản": z.string(),
        "Động cơ": z.string(),
        Màu: z.string(),
        "Khu vực": z.string(),
        "Hình thức": z.string(),
      })
      .parse(a.data);
    check(
      !fields["Dòng xe"] || s.cfg.models.split(",").includes(fields["Dòng xe"]),
      "Chọn xe trong danh mục.",
    );
    for (const [k, v] of Object.entries(fields))
      if (v !== d.fields[k]) {
        d.fields[k] = v;
        delete c.sources[k];
      }
    log(s, c, "Cập nhật thông tin xe", u.id);
    return;
  }
  if (op === "reply" || op === "private") {
    check(
      !s.cfg.listen && !c.stop,
      "Chế độ chỉ nghe hoặc khách đã yêu cầu ngừng liên hệ.",
    );
    check(text.trim(), "Nhập nội dung.");
    if (op === "private") {
      const m = c.messages.find((x) => x.kind === "Bình luận" && x.id === to);
      check(
        m && t >= m.at && t - m.at <= 7 * D && !c.privateIds.includes(to),
        "Bình luận đã nhắn riêng hoặc hết hạn.",
      );
      c.privateIds.push(to);
    } else {
      const last = c.messages
        .filter(
          (x) =>
            ["Tin nhắn", "Nút gửi số", "Bình luận"].includes(x.kind) &&
            x.at <= t,
        )
        .sort((a, b) => b.at - a.at)[0];
      check(
        last &&
          t - last.at <= (last.kind === "Bình luận" || s.cfg.human ? 7 : 1) * D,
        "Đã hết thời hạn hoặc chưa có tin đến.",
      );
    }
    log(s, c, text, u.id, "Đã gửi");
    delete c.wait;
    return;
  }
  if (op === "note" || op === "call") {
    check(text.trim(), "Nhập nội dung hoặc kết quả cuộc gọi.");
    if (op === "call") {
      check(!c.stop);
      c.call = false;
      delete c.wait;
    }
    log(s, c, text, u.id, op === "call" ? "Cuộc gọi" : "Ghi chú");
    return;
  }
  if (op === "visit") {
    check(at, "Chọn ngày giờ.");
    if (u.role === 4) c.serviceVisit = at;
    else {
      c.visit = at;
      c.arrived = false;
    }
    log(
      s,
      c,
      "Hẹn " +
        new Date(at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }),
      u.id,
    );
    return;
  }
  if (op === "phone") {
    check(
      (manager || c.owner === u.id) && phones(text).length === 1,
      "Kiểm tra số và quyền sửa.",
    );
    savePhone(
      s,
      c,
      phones(text)[0],
      { at: t, id: crypto.randomUUID(), actor: u.id, text, kind: "Thủ công" },
      true,
    );
    return;
  }
  if (op === "confirm") {
    check(manager || u.id === c.owner);
    c.pending = c.pending.filter((x) => x !== text);
    log(s, c, "Xác nhận số phụ", u.id);
    return;
  }
  if (op === "stage") {
    check(
      index < 8 && index > d.stage && d.stage < 6,
      "Chỉ chuyển tới bước tiếp theo hoặc đóng.",
    );
    const fields = z.record(z.string(), z.string().max(500)).parse(a.data);
    if (index > d.stage + 1 && index !== 7)
      check(text.trim(), "Ghi lý do bỏ qua bước.");
    for (const k of required[index])
      check(k === "Đã đến" ? c.arrived : fields[k]?.trim(), "Cần " + k);
    if (index === 1)
      check(
        s.cfg.models.split(",").includes(fields["Dòng xe"]) &&
          +fields["Giá báo"] > 0,
        "Kiểm tra xe và giá.",
      );
    if (index === 5) check(+fields["Tiền cọc"] >= 0, "Kiểm tra tiền cọc.");
    for (const k of Object.keys(fields)) check(required[index].includes(k));
    if (index === 5 || index === 6)
      check(
        Number.isFinite(
          Date.parse(fields[index === 5 ? "Ngày ký" : "Ngày giao"]),
        ),
        "Ngày không hợp lệ.",
      );
    d.stage = index;
    Object.assign(d.fields, fields);
    log(s, c, "Chuyển bước " + (index + 1) + " " + text, u.id);
    return;
  }
  if (op === "deal") c.deals.push({ stage: 0, heat: "Warm", fields: {} });
  else if (op === "heat") {
    check(["Hot", "Warm", "Cold"].includes(text));
    d.heat = text;
  } else if (op === "service") c.service = true;
  else if (op === "arrived") {
    check(c.visit, "Cần đặt lịch trước.");
    c.arrived = true;
  } else if (op === "stop") {
    c.stop = true;
    c.call = false;
    delete c.wait;
  } else if (op === "consent") {
    check(text.trim());
    c.consent = text;
  } else if (op === "hide") {
    check(!s.cfg.listen);
    const m = c.messages.find((x) => x.id === to && x.kind === "Bình luận");
    check(m);
    m.hidden = true;
  } else check(false);
  log(
    s,
    c,
    (
      {
        deal: "Cơ hội mới",
        service: "Chuyển dịch vụ",
        arrived: "Đã đến",
        stop: "Ngừng liên hệ",
        consent: "Đồng ý liên hệ",
        hide: "Ẩn bình luận",
        heat: "Mức quan tâm",
      } as Record<string, string>
    )[op] +
      " " +
      text,
    u.id,
  );
}
