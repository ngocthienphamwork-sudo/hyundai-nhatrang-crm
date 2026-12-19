export const roles = [
  "TVBH",
  "Trưởng nhóm",
  "Marketing",
  "BO",
  "Dịch vụ",
  "Giám đốc",
  "Quản trị",
];
export const stages = [
  "Bắt đầu",
  "Báo giá chi tiết",
  "Tới showroom",
  "Lái thử",
  "Hồ sơ vay",
  "Ký hợp đồng",
  "Giao xe",
  "Không mua",
];
export const required = [
  [],
  ["Dòng xe", "Phiên bản", "Giá báo"],
  ["Đã đến"],
  ["Xe", "Giờ", "Người đi cùng"],
  ["Hình thức", "Ngân hàng"],
  ["Số hợp đồng", "Ngày ký", "Tiền cọc"],
  ["Ngày giao"],
  ["Lý do"],
];
export type User = {
  id: string;
  name: string;
  role: number;
  team: number;
  active: boolean;
};
type Pair = [string, string];
type Msg = {
  at: number;
  kind: string;
  text: string;
  actor: string;
  id: string;
  post?: string;
  file?: string;
  hidden?: boolean;
};
export type Deal = {
  stage: number;
  heat: string;
  fields: Record<string, string>;
};
export type Customer = {
  id: string;
  name: string;
  owner: string;
  created: number;
  phones: string[];
  pending: string[];
  messages: Msg[];
  deals: Deal[];
  service: boolean;
  stop: boolean;
  call: boolean;
  wait?: number;
  limit?: number;
  warn?: number;
  visit?: number;
  arrived?: boolean;
  sub?: string;
  until?: number;
  history?: boolean;
  duplicate?: boolean;
  avatar?: string;
  consent?: string;
  privateIds: string[];
  sources: Record<string, string>;
  last?: number;
  proposal?: string;
  alias: string[];
  serviceVisit?: number;
};
export const config = {
  start: "06:30",
  end: "21:00",
  shift: "00:00",
  chat: 3,
  chatLead: 10,
  comment: 10,
  commentLead: 30,
  off: 3,
  offLead: 15,
  hotline: "",
  hide: false,
  listen: false,
  human: false,
  reclaim: false,
  models: "Grand i10,Accent,Venue,Creta,Tucson,Santa Fe,Palisade,Stargazer",
  areas: "Nha Trang,Cam Ranh,Diên Khánh,Ninh Hòa",
  payments: "Trả góp,Trả thẳng",
  templates:
    "Anh/chị cho em xin số điện thoại để tư vấn nhé!|Em đã nhận được thông tin, cảm ơn anh/chị.",
  away: "Cảm ơn anh/chị. Chúng tôi sẽ phản hồi trong giờ làm việc.",
};
export const day = (ms: number) =>
  new Date(ms + 7 * 3600000).toISOString().slice(0, 10);
export const time = (d: string, h = "00:00") =>
  Date.parse(d + "T" + h + "+07:00");
export const minutes = (h: string) =>
  Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
export const D = 86400000;
export function empty() {
  return {
    branch: "Nha Trang",
    clock: 0,
    users: Array.from({ length: 17 }, (_, i) => {
      const role = i < 10 ? 0 : i < 12 ? 1 : i - 10;
      return {
        id:
          i < 10
            ? "tv" + (i + 1)
            : ["lead1", "lead2", "mkt", "bo", "dv", "gd", "admin"][i - 10],
        role,
        name:
          roles[role] +
          " Mẫu " +
          String(i < 10 ? i + 1 : i === 11 ? 2 : 1).padStart(2, "0"),
        team: i < 5 || i === 10 ? 1 : 2,
        active: true,
      };
    }),
    cfg: { ...config },
    schedule: {} as Record<string, Pair>,
    changes: [] as { date: string; at: number; pair: Pair }[],
    counts: {} as Record<string, number[]>,
    customers: [] as Customer[],
    assign: [] as {
      id: string;
      from: string;
      to: string;
      slot: number;
      date: string;
      at: number;
      actor: string;
      why: string;
    }[],
    alerts: [] as {
      id: string;
      to: string;
      text: string;
      key: string;
      at: number;
    }[],
    swaps: [] as { date: string; from: string; to: string; status: number }[],
    seen: [] as string[],
    last: 0,
    failed: [] as Record<string, string>[],
    filters: {} as Record<string, string[]>,
    forecast: {} as Record<string, number[]>,
  };
}
export type State = ReturnType<typeof empty>;
export const now = (s: State) => s.clock || Date.now();
export const duty = (s: State, t: number) =>
  day(t - minutes(s.cfg.shift) * 60000);
export function check(
  ok: unknown,
  msg = "Bạn không có quyền thao tác mục này.",
): asserts ok {
  if (!ok) throw Error(msg);
}
export const user = (s: State, id: string) => s.users.find((u) => u.id === id);
export function allowed(s: State, u: User, c: Customer) {
  return (
    u.active &&
    ([2, 5, 6].includes(u.role) ||
      (u.role === 4 && c.service) ||
      (u.role === 1 && (!c.owner || user(s, c.owner)?.team === u.team)) ||
      (u.role === 0 &&
        (c.owner === u.id || (c.sub === u.id && (c.until || 0) > now(s)))))
  );
}
function notice(s: State, to: string, text: string, key: string, id = "") {
  if (!s.alerts.some((a) => a.key === key && a.to === to))
    s.alerts.unshift({ to, text, key, id, at: now(s) });
}
export function lead(s: State, c: Customer, text: string, key: string) {
  for (const u of s.users.filter(
    (u) => u.role === 1 && (!c.owner || u.team === user(s, c.owner)?.team),
  ))
    notice(s, u.id, text, key, c.id);
}
export function log(
  s: State,
  c: Customer,
  text: string,
  actor = "Hệ thống",
  kind = "Nhật ký",
) {
  c.messages.push({ at: now(s), actor, text, kind, id: crypto.randomUUID() });
}
export function assign(
  s: State,
  c: Customer,
  to: string,
  why: string,
  actor = "Hệ thống",
  slot = 0,
  date = duty(s, now(s)),
) {
  s.assign.push({
    id: c.id,
    from: c.owner,
    to,
    slot,
    date,
    at: now(s),
    actor,
    why,
  });
  c.owner = to;
  c.sub = "";
  log(s, c, why + " → " + (user(s, to)?.name || "Chờ trưởng nhóm"), actor);
}
export function pairAt(s: State, date: string, at: number) {
  return (
    s.changes
      .filter((v) => v.date === date && v.at <= at)
      .sort((a, b) => b.at - a.at)[0]?.pair ||
    s.schedule[date] ||
    (["", ""] as Pair)
  );
}
function route(s: State, c: Customer, t: number, queued = false) {
  const date = duty(s, t),
    p = pairAt(s, date, queued ? now(s) : t),
    n = ((s.cfg.listen ? s.forecast : s.counts)[date] ??= [0, 0]);
  const slots = [0, 1]
    .filter((i) => user(s, p[i])?.active)
    .sort((a, b) => n[a] - n[b]);
  if (!slots.length) {
    lead(s, c, "Thiếu lịch trực • Khách đang chờ", c.id + date);
    return;
  }
  const i = slots[0];
  n[i]++;
  if (s.cfg.listen) c.proposal = p[i];
  else
    assign(
      s,
      c,
      p[i],
      queued ? "Chia từ hàng chờ" : "Khách mới • Suất " + (i + 1),
      "Hệ thống",
      i + 1,
      date,
    );
}
export function schedule(
  s: State,
  rows: { date: string; pair: Pair }[],
  preview = false,
) {
  const errors: string[] = [];
  for (const { date, pair } of rows) {
    if (
      !Number.isFinite(time(date)) ||
      day(time(date)) !== date ||
      rows.filter((r) => r.date === date).length > 1
    )
      errors.push(date + " • Ngày sai hoặc trùng");
    if (!pair[0] || !pair[1] || pair[0] === pair[1])
      errors.push(date + " • Thiếu hai người khác nhau");
    for (const id of pair)
      if (!s.users.some((u) => u.id === id && u.active && !u.role))
        errors.push(date + " • Tên không khớp " + id);
  }
  check(!errors.length, errors.join(" / "));
  if (preview) return;
  for (const { date, pair } of rows) {
    if (s.schedule[date] && date === duty(s, now(s)))
      s.changes.push({ date, pair, at: now(s) });
    else s.schedule[date] = pair;
    for (const c of s.customers
      .filter(
        (c) =>
          !c.owner && !c.history && !c.proposal && duty(s, c.created) === date,
      )
      .sort((a, b) => a.created - b.created))
      route(s, c, c.created, true);
  }
}
export function phones(text: string) {
  return [
    ...text.matchAll(
      /(?<!\d)(?:\+?84|0)[ .-]*(?:[35789]|0(?=00))(?:[ .-]*\d){8}(?!\d)/g,
    ),
  ].map((m) => "+84" + m[0].replace(/\D/g, "").slice(-9));
}
export function savePhone(
  s: State,
  c: Customer,
  p: string,
  m: Msg,
  manual = false,
) {
  const other = s.customers.find((x) => x !== c && x.phones.includes(p));
  if (other) {
    for (const x of [c, other]) {
      x.duplicate = true;
      notice(s, x.owner, "Trùng số • Đề nghị kiểm tra gộp", m.id + x.id, x.id);
      lead(s, x, "Trùng số • Chờ xác minh", m.id + x.id);
    }
    return;
  }
  if (c.phones.includes(p) && !manual) {
    log(s, c, "Khách nhắc lại số đã có");
    return;
  }
  if (manual) {
    c.phones = [p, ...c.phones.filter((x) => x !== p)];
    c.pending = c.pending.filter((x) => x !== p);
  } else {
    if (c.phones.length) c.pending.push(p);
    c.phones.push(p);
  }
  c.sources[p] = m.id;
  c.call = !c.stop;
  log(
    s,
    c,
    (manual
      ? "Sửa thủ công"
      : c.pending.includes(p)
        ? "Số phụ cần xác nhận"
        : "Đã nhận số") +
      " • " +
      new Date(m.at).toISOString(),
    m.actor,
  );
  notice(
    s,
    c.owner,
    c.pending.includes(p) ? "Xác nhận số phụ" : "Đã có số • Gọi khách",
    m.id + p,
    c.id,
  );
}
export type EventIn = {
  id: string;
  customer: string;
  text: string;
  kind: string;
  at: number;
  name?: string;
  source?: string;
  ad?: string;
  post?: string;
  file?: string;
  avatar?: string;
  target?: string;
  app?: string;
};
export interface Channel {
  receive: (s: State, e: EventIn) => void;
}
const inbound = [
  "Tin nhắn",
  "Bình luận",
  "Form",
  "Nút gửi số",
  "Sửa bình luận",
];
export function receive(s: State, e: EventIn) {
  if (s.seen.includes(e.id)) return;
  s.seen.push(e.id);
  s.last = now(s);
  const t = e.at,
    h = e.kind === "Lịch sử",
    echo = e.kind === "Tin từ ứng dụng",
    cfg = s.cfg;
  let c = s.customers.find(
    (c) => c.id === e.customer || c.alias.includes(e.customer),
  );
  if (e.kind === "Xóa bình luận" || e.kind === "Sửa bình luận") {
    const m = c?.messages.find(
      (m) => m.id === e.target && m.kind === "Bình luận",
    );
    check(m, "Chưa tìm thấy bình luận gốc. Thử lại sau.");
    m.text = e.kind === "Xóa bình luận" ? "[Đã xóa]" : e.text;
    if (e.kind === "Xóa bình luận") return;
  }
  if (!c) {
    c = {
      id: e.customer,
      name: e.name || "Khách " + e.customer,
      alias: [],
      owner: "",
      created: t,
      phones: [],
      pending: [],
      messages: [],
      deals: [
        { stage: 0, heat: "Warm", fields: { "Nguồn đầu": e.source || e.kind } },
      ],
      service: false,
      stop: false,
      call: false,
      history: h || echo,
      privateIds: [],
      sources: {},
    };
    s.customers.push(c);
  }
  if (
    !h &&
    !echo &&
    !user(s, c.owner)?.active &&
    (!c.proposal || !cfg.listen)
  ) {
    if (c.history) c.created = t;
    c.history = false;
    c.created = Math.min(t, c.created);
    route(s, c, c.created);
  }
  const m = {
    kind: e.kind,
    at: t,
    text: e.text,
    id: e.id,
    actor: echo ? e.app || "Ngoài hệ thống" : "Khách",
    post: e.post,
    file: e.file,
    hidden: false,
  };
  c.messages.push(m);
  if (h || echo) return;
  if (e.name) c.name = e.name;
  if (e.avatar) c.avatar = e.avatar;
  const f = c.deals.at(-1)!.fields;
  if (!c.last || t >= c.last) {
    c.last = t;
    f["Nguồn cuối"] = e.source || e.kind;
    if (e.ad) f["Chiến dịch"] = e.ad;
  }
  for (const [k, list] of [
    ["Dòng xe", cfg.models],
    ["Khu vực", cfg.areas],
    ["Hình thức", cfg.payments],
  ]) {
    const hits = list
      .split(",")
      .map((x) => x.trim())
      .filter((x) => x && e.text.toLowerCase().includes(x.toLowerCase()));
    if (!f[k] && hits.length === 1) {
      f[k] = hits[0];
      c.sources[k] = m.id;
    }
  }
  const incoming = c.messages
    .filter((x) => inbound.includes(x.kind))
    .sort((a, b) => a.at - b.at);
  const idx = incoming.indexOf(m);
  const parts = [m.text];
  for (const [a, b] of [
    [incoming[idx - 1], m],
    [m, incoming[idx + 1]],
  ]) {
    if (
      a &&
      b &&
      b.at - a.at <= 300000 &&
      /[\d.-]$/.test(a.text) &&
      /^\d/.test(b.text) &&
      phones(a.text + b.text).length > 0 &&
      !phones(a.text).length &&
      !phones(b.text).length
    )
      parts.push(a.text + b.text);
  }
  for (const text of parts)
    for (const p of phones(text)) {
      if (phones(cfg.hotline).includes(p)) continue;
      if (/giá|triệu|tỷ|đồng|vnd|biển|hợp đồng|mã đơn|VNĐ|[₫đ]$/i.test(text)) {
        notice(
          s,
          c.owner,
          "Kiểm tra số nghi vấn trước khi nhập tay",
          m.id,
          c.id,
        );
        continue;
      }
      savePhone(s, c, p, m);
      if (e.kind.includes("bình luận") || e.kind === "Bình luận") {
        if (cfg.hide && !cfg.listen) m.hidden = true;
        else notice(s, c.owner, "Nên ẩn bình luận có số", m.id + "hide", c.id);
      }
    }
  const start = time(day(t), cfg.start),
    end = time(day(t), cfg.end),
    base = t < start ? start : t >= end ? start + D : t;
  if (base !== t && !c.stop && !cfg.listen && e.kind === "Tin nhắn")
    log(s, c, cfg.away, "Bot", "Tự động");
  if (
    (!c.wait || c.wait > t) &&
    !c.messages.some(
      (m) => ["Đã gửi", "Cuộc gọi"].includes(m.kind) && m.at >= t,
    )
  ) {
    const off = !!c.owner && !pairAt(s, duty(s, t), t).includes(c.owner),
      comment = e.kind === "Bình luận";
    c.wait = t;
    c.warn = base + 60000 * (off ? cfg.off : comment ? cfg.comment : cfg.chat);
    c.limit =
      base +
      60000 * (off ? cfg.offLead : comment ? cfg.commentLead : cfg.chatLead);
  }
}
export const simulator: Channel = { receive };
export function tick(s: State) {
  const t = now(s);
  for (const c of s.customers)
    if (c.wait && c.owner && !c.stop) {
      if (t >= c.warn!)
        notice(s, c.owner, "Chưa phản hồi", c.id + c.wait, c.id);
      if (t >= c.limit!) lead(s, c, "Quá hạn phản hồi", c.id + c.wait + "late");
    }
  for (const date of [day(t), day(t + D)]) {
    const p = pairAt(s, date, t);
    for (const [when, label] of [
      [time(date, "17:00") - D, "Nhắc trực"],
      [time(date, s.cfg.shift), "Bắt đầu ca"],
    ] as const) {
      if (t >= when && t < time(date, s.cfg.shift) + D) {
        for (const id of p)
          if (id) notice(s, id, label + " " + date, date + label);
        if (p.filter(Boolean).length < 2)
          for (const u of s.users.filter((u) => u.role === 1))
            notice(s, u.id, "Thiếu người trực " + date, date + label);
      }
    }
  }
}
