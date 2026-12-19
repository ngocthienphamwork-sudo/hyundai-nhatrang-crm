"use client";
import { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  MessagesSquare,
  Users,
  Columns3,
  CalendarDays,
  Settings,
  Radio,
  LogOut,
  ArrowLeft,
  Clock3,
  ChevronRight,
  Bell,
  Send,
  CarFront,
  Menu,
} from "lucide-react";
import {
  roles,
  day,
  time,
  D,
  now,
  duty,
  pairAt,
  user,
  required,
  stages,
  type Customer,
  type State,
  type User,
} from "../core";
type Data = State & { me: User; dev: boolean };
const pages = [
  "Việc hôm nay",
  "Hội thoại",
  "Khách hàng",
  "Tiến trình",
  "Lịch trực",
  "Giả lập",
  "Cài đặt",
];
const icons = [
  LayoutDashboard,
  MessagesSquare,
  Users,
  Columns3,
  CalendarDays,
  Radio,
  Settings,
];
const stamp = (t?: number) =>
  t
    ? new Date(t).toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Ho_Chi_Minh",
      })
    : "—";
const local = (t: number) => new Date(t + 25200000).toISOString().slice(0, 16);
const parse = (s: string) => (s ? Date.parse(s + ":00+07:00") : 0);
const options = (list: string[]) =>
  list.map((x) => <option key={x}>{x}</option>);
const fileData = (file: File) =>
  new Promise<string>((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1]);
    r.onerror = no;
    r.readAsDataURL(file);
  });
async function api(op: string, args: object = {}) {
  const r = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, ...args }),
  });
  const x = await r.json();
  if (!r.ok) throw Error(r.status === 401 ? "401" : x.error);
  return x;
}
export default function Page() {
  const [s, set] = useState<Data | null>(),
    [page, go] = useState(0),
    [id, select] = useState(""),
    [msg, say] = useState(""),
    [q, search] = useState(""),
    [filter, choose] = useState("Tất cả"),
    [menu, toggle] = useState(false),
    [stage, move] = useState(-1),
    [panel, show] = useState(false),
    [draft, write] = useState(""),
    [sim, code] = useState("demo01"),
    [kind, kindOf] = useState("Tin nhắn"),
    [preview, setPreview] = useState<{ date: string; pair: string[] }[]>([]),
    [month, setMonth] = useState(day(Date.now()).slice(0, 7)),
    [pasted, paste] = useState("Ngày\tTrực 1\tTrực 2\n"),
    [mapping, map] = useState([0, 1, 2]),
    [active, activate] = useState(""),
    [online, network] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function toast(v: string) {
    say(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => say(""), 2600);
  }
  async function refresh() {
    try {
      set(await api("state"));
      network(true);
    } catch (e) {
      if ((e as Error).message === "401") set(null);
      else network(false);
    }
  }
  useEffect(() => {
    void refresh();
    const i = setInterval(refresh, 2200);
    return () => clearInterval(i);
  }, []);
  function nav(n: number) {
    go(n);
    select("");
    toggle(false);
    choose("Tất cả");
    search("");
    show(false);
    move(-1);
    write("");
    window.scrollTo(0, 0);
  }
  function open(i: string, k = -1) {
    nav(1);
    select(i);
    move(k);
    show(k >= 0);
  }
  async function run(op: string, args: object = {}) {
    try {
      const x = await api(op, { ...(id ? { id } : {}), ...args });
      await refresh();
      toast(x.msg || "Đã cập nhật");
      return true;
    } catch (e) {
      toast((e as Error).message || "Kiểm tra kết nối.");
      return false;
    }
  }
  function form(
    fn: (d: Record<string, string>, f: HTMLFormElement) => unknown,
  ) {
    return (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const f = e.currentTarget;
      void Promise.resolve(
        fn(Object.fromEntries(new FormData(f)) as Record<string, string>, f),
      ).catch((e) => toast(e.message));
    };
  }
  const stream = useRef<HTMLDivElement>(null);
  const length = s?.customers.find((x) => x.id === id)?.messages.length;
  useEffect(() => {
    if (stream.current) stream.current.scrollTop = stream.current.scrollHeight;
  }, [length, id, panel]);
  const [question, ask] = useState<{
    title: string;
    entry: boolean;
    done: (text: string) => unknown;
  } | null>(null);
  function request(
    title: string,
    entry: boolean,
    done: (text: string) => unknown,
  ) {
    ask({ title, entry, done });
  }
  const dialog = question && (
    <dialog
      open
      aria-label={question.title}
      className="crm-dialog"
      onKeyDown={(e) => {
        if (e.key === "Escape") ask(null);
      }}
    >
      <form
        onSubmit={form((d) => {
          ask(null);
          return question.done(d.value || "OK");
        })}
      >
        <h3>{question.title}</h3>
        {question.entry && <textarea autoFocus name="value" required />}
        <div className="row">
          <button type="button" className="pale" onClick={() => ask(null)}>
            Hủy
          </button>
          <button>Xác nhận</button>
        </div>
      </form>
    </dialog>
  );
  const status = (
    <>
      {dialog}
      {!online && (
        <div className="toast">
          Mất kết nối • Kiểm tra máy chủ, đang thử lại…
        </div>
      )}
      {msg && (
        <div className="toast" role="status" onClick={() => say("")}>
          {msg}
        </div>
      )}
    </>
  );
  if (!s)
    return (
      <main className="login">
        {status}
        {s === undefined ? (
          "Đang tải…"
        ) : (
          <form className="card" onSubmit={form((d) => run("login", d))}>
            <CarFront size={40} />
            <small>HYUNDAI • NHA TRANG</small>
            <h1>Chào bạn trở lại</h1>
            <p>Đăng nhập để tiếp tục công việc.</p>
            <label>
              Tài khoản
              <input
                name="to"
                autoComplete="username"
                defaultValue="admin"
                required
              />
            </label>
            <label>
              Mật khẩu
              <input
                name="text"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            <button>Đăng nhập</button>
            <small>Dùng thử nội bộ • Chỉ dùng dữ liệu mẫu</small>
          </form>
        )}
      </main>
    );
  const { me, cfg, customers } = s,
    t = now(s),
    date = duty(s, t),
    pair = pairAt(s, date, t),
    counts = s.counts[date] || [0, 0],
    admin = me.role === 6,
    manager = admin || me.role === 1,
    sales = manager || !me.role,
    chat = sales || me.role === 4;
  const staff = s.users.filter((x) => x.active && !x.role),
    name = (i: string) => user(s, i)?.name || i || "Chưa phân công";
  const staffList = (key: string, v = "") => (
    <select name={key} defaultValue={v}>
      <option value="">Chọn TVBH</option>
      {staff.map((x) => (
        <option key={x.id} value={x.id}>
          {x.name}
        </option>
      ))}
    </select>
  );
  const c = customers.find((x) => x.id === id),
    d = c?.deals.at(-1),
    sample = customers.find((x) => x.id === sim);
  const filters = [
    "Tất cả",
    "Của tôi",
    "Chưa trả lời",
    "Sắp quá hạn",
    "Chưa có số",
    "Bình luận",
    "Gọi khách",
    "Lịch hẹn",
    "Sắp nguội",
    "Chờ chia",
    "Trùng số",
    "Lịch sử",
  ];
  const matches = (x: Customer, k: string) =>
    [
      true,
      x.owner === me.id,
      x.wait,
      !!x.wait && x.limit! <= t + 180000,
      !x.phones.length,
      x.messages.some((m) => m.kind === "Bình luận"),
      x.call && !x.stop,
      day((me.role === 4 ? x.serviceVisit : x.visit) || 0) === day(t) &&
        !x.arrived,
      x.deals.at(-1)!.stage < 6 && t - (x.last || x.created) > 2 * D,
      !x.owner,
      x.duplicate,
      x.history,
    ][filters.indexOf(k)];
  const list = customers
    .filter(
      (x) =>
        matches(x, filter) &&
        [
          x.name,
          x.id,
          name(x.owner),
          ...x.phones,
          ...Object.values(x.deals.at(-1)!.fields),
          x.deals.at(-1)!.heat,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort((a, b) => (b.last || b.created) - (a.last || a.created));
  const card = (x: Customer) => (
    <button
      className={"person " + (id === x.id ? "chosen" : "")}
      key={x.id}
      onClick={() => open(x.id)}
    >
      <span className="avatar">{x.name.slice(-2)}</span>
      <div>
        <b>{x.name}</b>
        <small>
          {x.deals.at(-1)?.fields["Dòng xe"] || "Chưa chọn xe"} ·{" "}
          {name(x.owner)}
        </small>
        {x.duplicate && <em>Trùng số</em>}
      </div>
      <aside>
        {x.wait ? (
          <em className={t > x.limit! ? "late" : ""}>
            {t > x.limit! ? "Quá hạn" : "Hạn " + stamp(x.limit).slice(0, 5)}
          </em>
        ) : (
          <small>{stamp(x.last)}</small>
        )}
        <small>{x.phones[0] || "Chưa có số"}</small>
      </aside>
    </button>
  );
  const empty = <p className="empty">Chưa có dữ liệu phù hợp.</p>;
  const roster = (
    <section className="card">
      <small>TRỰC SHOWROOM · {date}</small>
      {pair.map((v, i) => (
        <div className="row" key={i}>
          <span className="avatar">{i + 1}</span>
          <b>{name(v)}</b>
          <strong>{counts[i]} khách</strong>
        </div>
      ))}
    </section>
  );
  const navs = pages.map((x, i) => {
    const Icon = icons[i];
    return (
      (i < 5 || (admin && (i === 6 || s.dev))) && (
        <button
          key={i}
          className={page === i ? "on" : ""}
          onClick={() => nav(i)}
        >
          <Icon size={19} />
          {x}
        </button>
      )
    );
  });
  const searchBar = (
    <section className="row">
      <input
        placeholder="Tìm tên, xe, số, nguồn, người phụ trách…"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <select value={filter} onChange={(e) => choose(e.target.value)}>
        {options(filters)}
      </select>
      <button
        onClick={() => run("filter", { text: JSON.stringify([q, filter]) })}
      >
        Lưu lọc
      </button>
      {s.filters[me.id].map((f, i) => {
        const [a, b] = JSON.parse(f);
        return (
          <button
            key={i}
            className="pale"
            onClick={() => {
              search(a);
              choose(b);
            }}
          >
            {a} · {b}
          </button>
        );
      })}
    </section>
  );
  return (
    <>
      {status}
      <nav className={menu ? "visible" : ""}>
        <h2>
          <CarFront /> Nha Trang
        </h2>
        <small>HYUNDAI &nbsp; / &nbsp; CRM</small>
        {navs}
        <footer>
          <b>{me.name}</b>
          <small>
            {roles[me.role]} • {me.id}
          </small>
          <button
            onClick={() => {
              nav(0);
              void run("logout");
            }}
          >
            <LogOut size={18} />
            Đăng xuất
          </button>
        </footer>
      </nav>
      <header>
        <button
          className="mobile"
          aria-label="Menu"
          onClick={() => toggle(!menu)}
        >
          <Menu />
        </button>
        <h2>{pages[page]}</h2>
        <small>
          <Clock3 size={15} /> {stamp(t)} {s.clock ? "• Giả lập" : ""}
        </small>
        <button className="pale" onClick={() => nav(0)}>
          <Bell size={17} />
          {s.alerts.length}
        </button>
      </header>
      <main onClick={() => menu && toggle(false)}>
        {cfg.listen && <em>Chỉ nghe • Chia dự kiến</em>}
        {page === 0 && (
          <>
            <div className="hero">
              <div>
                <small>CHI NHÁNH NHA TRANG &nbsp; / &nbsp; {day(t)}</small>
                <h1>Xin chào, {me.name}</h1>
                <p>Ưu tiên phản hồi khách đang chờ và xác nhận lịch hẹn.</p>
              </div>
              {admin && s.dev && (
                <button onClick={() => nav(5)}>
                  <Radio size={18} />
                  Thử kênh chat
                </button>
              )}
            </div>
            <div className="metrics">
              {[2, 6, 7, 8].map((i, k) => {
                const Icon = [MessagesSquare, Users, CalendarDays, Clock3][k];
                return (
                  <button
                    key={i}
                    onClick={() => {
                      nav(1);
                      choose(filters[i]);
                    }}
                  >
                    <Icon />
                    <small>{filters[i]}</small>
                    <b>
                      {customers.filter((x) => matches(x, filters[i])).length}
                    </b>
                    <ChevronRight />
                  </button>
                );
              })}
            </div>
            <div className="grid">
              <section className="card">
                <h3>Ưu tiên phản hồi</h3>
                {customers.some((x) => x.wait)
                  ? customers
                      .filter((x) => x.wait)
                      .sort((a, b) => a.limit! - b.limit!)
                      .slice(0, 12)
                      .map(card)
                  : empty}
              </section>
              <div>
                {roster}
                <section className="card">
                  <h3>Thông báo</h3>
                  {s.alerts.length
                    ? s.alerts.slice(0, 15).map((a) => (
                        <button
                          className="person"
                          key={a.key + a.to}
                          onClick={() => (a.id ? open(a.id) : nav(4))}
                        >
                          <div>
                            {a.text}
                            <small>
                              {customers.find((x) => x.id === a.id)?.name} ·{" "}
                              {stamp(a.at)}
                            </small>
                          </div>
                        </button>
                      ))
                    : empty}
                </section>
              </div>
            </div>
          </>
        )}
        {page === 2 && (
          <>
            {searchBar}
            {sales && (
              <details className="card">
                <summary>+ Thêm khách</summary>
                <form onSubmit={form((d) => run("create", d))}>
                  <input name="text" placeholder="Tên khách" />
                  <input name="to" placeholder="Số điện thoại" />
                  {manager && staffList("data")}
                  <button>Lưu khách</button>
                </form>
              </details>
            )}
            {manager && (
              <form
                className="row"
                onSubmit={form(async (v) => {
                  for (const x of list.filter((x) => x.history))
                    await run("transfer", {
                      id: x.id,
                      to: v.to,
                      text: "Phân lịch sử",
                    });
                })}
              >
                {staffList("to")}
                <button>Gán khách lịch sử trong bộ lọc</button>
              </form>
            )}
            <section className="card">
              <h3>{list.length} khách hàng</h3>
              {list.map(card)}
              {!list.length && empty}
            </section>
          </>
        )}
        {page === 1 && (
          <div
            className={
              "inbox " + (c ? "selected " : "") + (panel ? "details" : "")
            }
          >
            <div className="card contacts">
              {searchBar}
              {list.map(card)}
              {!list.length && empty}
            </div>
            {c && d ? (
              <>
                <section className="card thread" key={id}>
                  <div className="row">
                    <button className="mobile" onClick={() => nav(1)}>
                      <ArrowLeft />
                    </button>
                    <div>
                      <b>{c.name}</b>
                      <small>
                        {name(c.owner)} · {c.phones[0] || "Chưa có số"}
                      </small>
                    </div>
                    <button
                      className="pale"
                      onClick={() => show(true)}
                      onDoubleClick={() => show(false)}
                    >
                      Hồ sơ
                    </button>
                  </div>
                  {c.wait && <em>Hạn phản hồi {stamp(c.limit)}</em>}
                  <div className="stream" ref={stream}>
                    {[...c.messages]
                      .sort((a, b) => a.at - b.at)
                      .map((m) => (
                        <article
                          key={m.id}
                          className={
                            m.kind === "Ghi chú"
                              ? "note"
                              : m.kind === "Nhật ký"
                                ? "log"
                                : m.actor === "Khách"
                                  ? ""
                                  : "out"
                          }
                        >
                          <small>
                            {name(m.actor)} · {m.kind} · {stamp(m.at)} {m.post}{" "}
                            {m.hidden ? "• Đã ẩn" : ""}
                          </small>
                          {m.text}
                          {m.file && (
                            <button
                              onClick={async () => {
                                const a = document.createElement("a");
                                a.href =
                                  "data:application/octet-stream;base64," +
                                  (await api("file", { to: m.file })).data;
                                a.download = "tep";
                                a.click();
                              }}
                            >
                              Tải tệp
                            </button>
                          )}
                          {m.kind === "Bình luận" && sales && (
                            <div className="row">
                              {!m.hidden && (
                                <button
                                  onClick={() => run("hide", { to: m.id })}
                                >
                                  Ẩn bình luận
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  request("Tin riêng duy nhất", true, (text) =>
                                    run("private", { text, to: m.id }),
                                  );
                                }}
                              >
                                Nhắn riêng
                              </button>
                            </div>
                          )}
                        </article>
                      ))}
                  </div>
                  {chat && (
                    <>
                      <select
                        aria-label="Mẫu tin"
                        value=""
                        onChange={(e) => write(e.target.value)}
                      >
                        <option value="">Chọn mẫu tin</option>
                        {options(cfg.templates.split("|"))}
                      </select>
                      <textarea
                        value={draft}
                        onChange={(e) => write(e.target.value)}
                        placeholder="Nhập phản hồi hoặc ghi chú…"
                      />
                      <div className="row">
                        {["note", "call", "reply"].map(
                          (op, i) =>
                            (i !== 1 || sales) && (
                              <button
                                key={op}
                                className={["yellow", "pale", ""][i]}
                                onClick={async () => {
                                  if (await run(op, { text: draft })) write("");
                                }}
                              >
                                {i === 2 && <Send size={15} />}
                                {["Ghi chú nội bộ", "Ghi cuộc gọi", "Gửi"][i]}
                              </button>
                            ),
                        )}
                      </div>
                    </>
                  )}
                </section>
                <div className="card profile" key={id + "p"}>
                  <button className="mobile" onClick={() => show(false)}>
                    ← Hội thoại
                  </button>
                  <h3>{c.name}</h3>
                  <p>
                    {name(c.owner)} · {d.heat}
                  </p>
                  <b>{c.phones.join(" / ") || "Chưa có số"}</b>
                  {c.duplicate && <em>Trùng số • Chờ trưởng nhóm</em>}
                  {c.pending.map((p) => (
                    <button key={p} onClick={() => run("confirm", { text: p })}>
                      Xác nhận số phụ {p}
                    </button>
                  ))}
                  <p>
                    {stages[d.stage]} · Cơ hội {c.deals.length}
                  </p>
                  <small>
                    Gợi ý mức quan tâm •{" "}
                    {d.stage >= 3 && d.stage < 6
                      ? "Hot"
                      : t - (c.last || c.created) > 2 * D
                        ? "Cold"
                        : "Warm"}
                  </small>
                  {Object.entries(d.fields).map(([k, v]) => (
                    <small key={k}>
                      {k} • {v} {c.sources[k] ? "· Tự nhận diện" : ""}
                    </small>
                  ))}
                  {c.deals.slice(0, -1).map((deal, i) => (
                    <details key={i}>
                      <summary>
                        Cơ hội {i + 1} · {stages[deal.stage]}
                      </summary>
                      {Object.entries(deal.fields).map(([k, v]) => (
                        <small key={k}>
                          {k} • {v}
                        </small>
                      ))}
                    </details>
                  ))}
                  {c.visit && (
                    <p>
                      Hẹn {stamp(c.visit)} {c.arrived ? "• Đã đến" : ""}
                    </p>
                  )}
                  {c.serviceVisit && <p>Dịch vụ {stamp(c.serviceVisit)}</p>}
                  {chat && (
                    <form
                      onSubmit={form((v) =>
                        run("visit", { at: parse(v.date) }),
                      )}
                    >
                      <input type="datetime-local" name="date" required />
                      <button>Đặt lịch</button>
                    </form>
                  )}
                  {sales && (
                    <>
                      <details>
                        <summary>Thông tin xe và khu vực</summary>
                        <form
                          onSubmit={form((data) => run("details", { data }))}
                        >
                          {[
                            "Dòng xe",
                            "Phiên bản",
                            "Động cơ",
                            "Màu",
                            "Khu vực",
                            "Hình thức",
                          ].map((k) => (
                            <label key={k}>
                              {k}
                              {k === "Dòng xe" ? (
                                <select name={k} defaultValue={d.fields[k]}>
                                  <option value="">Chọn xe</option>
                                  {options(cfg.models.split(","))}
                                </select>
                              ) : (
                                <input name={k} defaultValue={d.fields[k]} />
                              )}
                            </label>
                          ))}
                          <button>Lưu thông tin</button>
                        </form>
                      </details>
                      {c.visit && !c.arrived && (
                        <button onClick={() => run("arrived")}>
                          Đánh dấu đã đến
                        </button>
                      )}
                      <select
                        value={d.heat}
                        onChange={(e) => run("heat", { text: e.target.value })}
                      >
                        {options(["Hot", "Warm", "Cold"])}
                      </select>
                      {d.stage < 6 && (
                        <>
                          <select
                            aria-label="Chuyển bước"
                            value={stage}
                            onChange={(e) => move(+e.target.value)}
                          >
                            <option value={-1}>Chuyển bước…</option>
                            {stages.map(
                              (x, i) =>
                                i > d.stage && (
                                  <option key={i} value={i}>
                                    {x}
                                  </option>
                                ),
                            )}
                          </select>
                          {stage >= 0 && (
                            <form
                              key={stage}
                              onSubmit={form(async ({ reason, ...data }) => {
                                if (
                                  await run("stage", {
                                    index: stage,
                                    data,
                                    text: reason,
                                  })
                                )
                                  move(-1);
                              })}
                            >
                              {required[stage].map((k) =>
                                k === "Đã đến" ? (
                                  <small key={k}>Cần đánh dấu đã đến</small>
                                ) : (
                                  <label key={k}>
                                    {k}
                                    {k === "Dòng xe" ? (
                                      <select
                                        name={k}
                                        defaultValue={d.fields[k]}
                                      >
                                        {options(cfg.models.split(","))}
                                      </select>
                                    ) : (
                                      <input
                                        required
                                        name={k}
                                        defaultValue={d.fields[k]}
                                        type={
                                          k.includes("Ngày")
                                            ? "date"
                                            : k === "Giờ"
                                              ? "datetime-local"
                                              : "text"
                                        }
                                      />
                                    )}
                                  </label>
                                ),
                              )}
                              {stage > d.stage + 1 && stage !== 7 && (
                                <input
                                  name="reason"
                                  placeholder="Lý do bỏ bước"
                                  required
                                />
                              )}
                              <button>Lưu bước</button>
                            </form>
                          )}
                        </>
                      )}
                      <button className="pale" onClick={() => run("deal")}>
                        + Cơ hội mới
                      </button>
                      {["phone", "consent", "service", "stop"].map((op, i) => (
                        <button
                          className="pale"
                          key={op}
                          onClick={() => {
                            request(
                              [
                                "Số chính",
                                "Mục đích và nguồn đồng ý",
                                "Chuyển dịch vụ?",
                                "Ngừng liên hệ?",
                              ][i],
                              i < 2,
                              (text) => run(op, { text }),
                            );
                          }}
                        >
                          {
                            [
                              "Sửa số",
                              "Ghi đồng ý",
                              "Chuyển dịch vụ",
                              c.stop ? "Đã ngừng liên hệ" : "Ngừng liên hệ",
                            ][i]
                          }
                        </button>
                      ))}
                    </>
                  )}
                  {manager && (
                    <>
                      <form
                        onSubmit={form((v) =>
                          run(v.op, { to: v.to, at: parse(v.end) }),
                        )}
                      >
                        {staffList("to")}
                        <select name="op">
                          <option value="transfer">Chuyển khách</option>
                          <option value="delegate">Trả lời thay đến</option>
                        </select>
                        <input type="datetime-local" name="end" />
                        <button>Xác nhận phân công</button>
                      </form>
                      <button
                        className="pale"
                        onClick={() => {
                          request("Mã kênh khác của cùng khách", true, (to) =>
                            run("link", { to }),
                          );
                        }}
                      >
                        Liên kết mã
                      </button>
                    </>
                  )}
                  {(me.role === 2 || admin) && (
                    <form onSubmit={form((v) => run("classify", v))}>
                      <input name="text" placeholder="Chiến dịch" />
                      <select name="to">
                        {options(["Hot", "Warm", "Cold"])}
                      </select>
                      <button>Phân loại</button>
                    </form>
                  )}
                  {admin && (
                    <button
                      className="yellow"
                      onClick={() =>
                        request("Ẩn danh hồ sơ mẫu này?", false, () =>
                          run("anonymize"),
                        )
                      }
                    >
                      Ẩn danh
                    </button>
                  )}
                </div>
              </>
            ) : (
              empty
            )}
          </div>
        )}
        {page === 3 && (
          <>
            <div className="board">
              {stages.map((x, i) => (
                <section
                  key={i}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => open(e.dataTransfer.getData("text"), i)}
                >
                  <h3>{x}</h3>
                  {customers
                    .filter((c) => c.deals.at(-1)?.stage === i)
                    .map((c) => (
                      <button
                        className="card"
                        key={c.id}
                        draggable={sales}
                        onDragStart={(e) =>
                          e.dataTransfer.setData("text", c.id)
                        }
                        onClick={() => open(c.id, sales && i < 6 ? i + 1 : -1)}
                      >
                        {c.name}
                        <small>
                          {c.deals.at(-1)?.fields["Dòng xe"]} · {name(c.owner)}
                        </small>
                      </button>
                    ))}
                </section>
              ))}
            </div>
          </>
        )}
        {page === 4 && (
          <div className="grid">
            <section className="card">
              <div className="row">
                <h3>Phân ca theo tháng</h3>
                <input
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                />
              </div>
              {Array.from(
                { length: 31 },
                (_, i) => month + "-" + String(i + 1).padStart(2, "0"),
              )
                .filter((x) => day(time(x)) === x)
                .map((x) => (
                  <button
                    key={x}
                    className={"person " + (x === date ? "chosen" : "")}
                    onClick={() => activate(x)}
                  >
                    <b>{x.slice(-2)}</b>
                    {pairAt(s, x, t).map((v, i) => (
                      <span key={i}>{name(v)}</span>
                    ))}
                  </button>
                ))}
            </section>
            <div>
              {roster}
              {active && (
                <form
                  className="card"
                  key={active}
                  onSubmit={form((v) => {
                    if (manager) {
                      paste(
                        "Ngày\tTrực 1\tTrực 2\n" +
                          active +
                          "\t" +
                          v.a +
                          "\t" +
                          v.b,
                      );
                      map([0, 1, 2]);
                      setPreview([]);
                      toast("Kiểm tra bảng bên dưới rồi bấm Xem trước");
                    } else void run("swap", { text: active, to: v.a });
                  })}
                >
                  <b>{active}</b>
                  {staffList("a", manager ? pairAt(s, active, t)[0] : "")}
                  {manager && staffList("b", pairAt(s, active, t)[1])}
                  {sales && (
                    <button>
                      {manager ? "Đưa vào bảng nhập" : "Xin đổi ca"}
                    </button>
                  )}
                </form>
              )}
              {manager && (
                <section className="card">
                  <h3>Nhập lịch</h3>
                  <form
                    onSubmit={form((v) => {
                      const pairs = v.pairs.split("\n").filter(Boolean);
                      if (!pairs.length) return;
                      paste(
                        [
                          "Ngày\tTrực 1\tTrực 2",
                          ...Array.from(
                            { length: 31 },
                            (_, i) =>
                              month + "-" + String(i + 1).padStart(2, "0"),
                          )
                            .filter((x) => day(time(x)) === x)
                            .map(
                              (x, i) =>
                                x +
                                "\t" +
                                pairs[i % pairs.length].replace(",", "\t"),
                            ),
                        ].join("\n"),
                      );
                      setPreview([]);
                      map([0, 1, 2]);
                    })}
                  >
                    <textarea
                      name="pairs"
                      defaultValue={
                        "tv1,tv2\ntv3,tv4\ntv5,tv6\ntv7,tv8\ntv9,tv10"
                      }
                    />
                    <button className="pale">Tạo vòng trực tháng</button>
                  </form>
                  <input
                    type="file"
                    accept=".xlsx"
                    onChange={async (e) => {
                      try {
                        const file = e.target.files![0];
                        const { readSheet } =
                          await import("read-excel-file/browser");
                        const lines = (await readSheet(file)).map((r) =>
                          r
                            .map((x) =>
                              x instanceof Date ? day(+x) : String(x ?? ""),
                            )
                            .join("\t"),
                        );
                        paste(lines.join("\n"));
                        setPreview([]);
                      } catch {
                        toast("Chọn tệp Excel .xlsx hợp lệ");
                      }
                    }}
                  />
                  <textarea
                    value={pasted}
                    onChange={(e) => {
                      paste(e.target.value);
                      setPreview([]);
                    }}
                  />
                  {mapping.map((k, i) => (
                    <label key={i}>
                      {["Ngày", "Trực 1", "Trực 2"][i]}
                      <select
                        value={k}
                        onChange={(e) => {
                          map(
                            mapping.map((n, j) =>
                              i === j ? +e.target.value : n,
                            ),
                          );
                          setPreview([]);
                        }}
                      >
                        {pasted
                          .split("\n")[0]
                          .split("\t")
                          .map((x, j) => (
                            <option value={j} key={j}>
                              {x}
                            </option>
                          ))}
                      </select>
                    </label>
                  ))}
                  <button
                    onClick={async () => {
                      const data = pasted
                        .split("\n")
                        .slice(1)
                        .filter((x) => x.trim())
                        .map((x) => {
                          const v = x.split("\t"),
                            [date, ...names] = mapping.map(
                              (k) => v[k]?.trim() || "",
                            );
                          return {
                            date: date.includes("/")
                              ? date
                                  .split("/")
                                  .reverse()
                                  .map((x) => x.padStart(2, "0"))
                                  .join("-")
                              : date,
                            pair: names.map(
                              (n) => staff.find((y) => y.name === n)?.id || n,
                            ),
                          };
                        });
                      if (await run("preview", { data })) setPreview(data);
                    }}
                  >
                    Xem trước
                  </button>
                  {preview.map((r) => (
                    <p key={r.date}>
                      {r.date} • {r.pair.map(name).join(" / ")}{" "}
                      {s.schedule[r.date] ? "(thay lịch)" : ""}
                    </p>
                  ))}
                  {!!preview.length && (
                    <button
                      onClick={async () => {
                        if (await run("schedule", { data: preview }))
                          setPreview([]);
                      }}
                    >
                      Lưu lịch
                    </button>
                  )}
                  {[0, 1].map((i) => (
                    <button
                      className="yellow"
                      key={i}
                      onClick={() =>
                        request("Báo nghỉ hôm nay?", false, () =>
                          run("vacancy", { text: date, index: i }),
                        )
                      }
                    >
                      Nghỉ suất {i + 1}
                    </button>
                  ))}
                </section>
              )}
              <section className="card">
                <h3>Đổi ca</h3>
                {!s.swaps.length && empty}
                {s.swaps.map((x, i) => (
                  <p key={i}>
                    {x.date} • {x.from} → {x.to} ·{" "}
                    {["Chờ đồng ý", "Chờ duyệt", "Đã duyệt"][x.status]}
                    {((x.status === 0 && me.id === x.to) ||
                      (x.status === 1 && manager)) && (
                      <button
                        onClick={() =>
                          run(x.status ? "approve" : "accept", { index: i })
                        }
                      >
                        Đồng ý
                      </button>
                    )}
                  </p>
                ))}
              </section>
            </div>
          </div>
        )}
        {page === 5 && admin && s.dev && (
          <div className="grid">
            <form
              className="card"
              onSubmit={form(async (v, f) => {
                const file = v.file as unknown as File;
                const attachment = file?.size
                  ? (await api("upload", { data: await fileData(file) })).file
                  : undefined;
                const data = {
                  ...v,
                  file: attachment,
                  customer: sim,
                  kind,
                  id: v.id || crypto.randomUUID(),
                  at: parse(v.when) || now(s),
                  target: v.target || undefined,
                };
                if (await run("simulate", { data })) {
                  (f.elements.namedItem("text") as HTMLTextAreaElement).value =
                    "";
                }
              })}
            >
              <h3>Đóng vai khách</h3>
              <p>Chỉ gửi trong máy • Không dùng thông tin thật</p>
              <label>
                Mã khách
                <input
                  value={sim}
                  required
                  onChange={(e) => code(e.target.value)}
                />
              </label>
              <label>
                Loại sự kiện
                <select value={kind} onChange={(e) => kindOf(e.target.value)}>
                  {options([
                    "Tin nhắn",
                    "Bình luận",
                    "Form",
                    "Nút gửi số",
                    "Tin từ ứng dụng",
                    "Lịch sử",
                    "Sửa bình luận",
                    "Xóa bình luận",
                  ])}
                </select>
              </label>
              <textarea placeholder="Nội dung khách gửi…" name="text" />
              <details>
                <summary>Nguồn, tệp và thời điểm</summary>
                {[
                  "name",
                  "source",
                  "post",
                  "ad",
                  "app",
                  "target",
                  "id",
                  "when",
                  "file",
                ].map((n, i) => (
                  <label key={n}>
                    {
                      [
                        "Tên",
                        "Nguồn",
                        "Bài viết",
                        "Mã và tiêu đề quảng cáo",
                        "Ứng dụng gửi",
                        "Mã bình luận gốc",
                        "Mã sự kiện",
                        "Thời gian gửi",
                        "Tệp mẫu",
                      ][i]
                    }
                    <input
                      name={n}
                      type={
                        i === 7 ? "datetime-local" : i === 8 ? "file" : "text"
                      }
                    />
                  </label>
                ))}
              </details>
              <button>Gửi sự kiện</button>
              {sample && (
                <div className="result">
                  <b>
                    {sample.name} → {name(sample.owner)}
                  </b>
                  <p>
                    {sample.phones.join(" / ") || "Chưa có số"}{" "}
                    {sample.proposal && "Dự kiến " + sample.proposal}
                  </p>
                  <button type="button" onClick={() => open(sim)}>
                    Mở hội thoại
                  </button>
                </div>
              )}
            </form>
            <div>
              {roster}
              <form
                className="card"
                onSubmit={form((v) => run("clock", { at: parse(v.clock) }))}
              >
                <h3>Đồng hồ thử nghiệm</h3>
                <small>Giờ Việt Nam • Áp dụng chung cho mọi tài khoản</small>
                <input
                  type="datetime-local"
                  name="clock"
                  defaultValue={local(t)}
                />
                <button>Đặt giờ</button>
                <button
                  className="pale"
                  type="button"
                  onClick={() => run("clock", { at: 0 })}
                >
                  Về giờ thật
                </button>
              </form>
              <section className="card">
                <h3>Tình trạng kết nối</h3>
                <p>Giả lập • Không cần token</p>Lần nhận cuối {stamp(s.last)}
                {t - s.last > D && (
                  <em>Lâu chưa nhận tin • Có thể thiếu dữ liệu</em>
                )}
                <p>{s.failed.length} sự kiện lỗi</p>
                {s.failed.map((x, i) => (
                  <button key={i} onClick={() => run("retry", { index: i })}>
                    Thử lại {x.id}
                  </button>
                ))}
              </section>
            </div>
          </div>
        )}
        {page === 6 && admin && (
          <div className="grid">
            <form
              className="card"
              onSubmit={form((v) =>
                run("config", {
                  data: Object.fromEntries(
                    Object.entries(cfg).map(([k, x]) => [
                      k,
                      typeof x === "boolean"
                        ? !!v[k]
                        : typeof x === "number"
                          ? +v[k]
                          : v[k],
                    ]),
                  ),
                }),
              )}
            >
              <h3>Quy tắc và danh mục</h3>
              {Object.entries(cfg).map(([k, v]) => (
                <label key={k}>
                  {
                    (
                      {
                        start: "Mở cửa",
                        end: "Đóng cửa",
                        shift: "Giờ đổi ca",
                        chat: "Tin nhắn • Nhắc sau (phút)",
                        chatLead: "Tin nhắn • Báo nhóm",
                        comment: "Bình luận • Nhắc",
                        commentLead: "Bình luận • Báo nhóm",
                        off: "Ngoài ca • Nhắc",
                        offLead: "Ngoài ca • Báo nhóm",
                        hotline: "Hotline bỏ qua",
                        hide: "Tự ẩn bình luận có số",
                        listen: "Chỉ nghe",
                        human: "Cho phép người thật trả lời trong 7 ngày",
                        reclaim: "Tự thu hồi (chưa kích hoạt)",
                        models: "Dòng xe",
                        areas: "Khu vực",
                        payments: "Hình thức",
                        templates: "Mẫu tin • phân tách bằng |",
                        away: "Trả lời ngoài giờ",
                      } as Record<string, string>
                    )[k]
                  }
                  {typeof v === "boolean" ? (
                    <input
                      type="checkbox"
                      disabled={k === "reclaim"}
                      defaultChecked={v}
                      name={k}
                    />
                  ) : (
                    <input
                      name={k}
                      type={
                        typeof v === "number"
                          ? "number"
                          : ["start", "end", "shift"].includes(k)
                            ? "time"
                            : "text"
                      }
                      defaultValue={v}
                    />
                  )}
                </label>
              ))}
              <button>Lưu cài đặt</button>
            </form>
            <div className="card">
              <h3>Nhân sự</h3>
              {s.users.map((x) => (
                <details key={x.id}>
                  <summary>
                    {x.name} • {x.id} {!x.active && "Đã khóa"}
                  </summary>
                  <form
                    onSubmit={form((v) =>
                      run("role", { to: x.id, index: +v.role }),
                    )}
                  >
                    <select name="role" defaultValue={x.role}>
                      {roles.map((r, i) => (
                        <option key={i} value={i}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <button>Lưu quyền</button>
                  </form>
                  <form
                    onSubmit={form((v) =>
                      request("Khóa và chuyển hết khách?", false, () =>
                        run("disable", { to: x.id, text: v.dest }),
                      ),
                    )}
                  >
                    {staffList("dest")}
                    <button className="yellow">Khóa và chuyển khách</button>
                  </form>
                </details>
              ))}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
