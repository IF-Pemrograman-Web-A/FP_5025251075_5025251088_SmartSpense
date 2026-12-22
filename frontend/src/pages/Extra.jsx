import { useEffect, useState } from "react";
import api from "../services/api";
import ConfirmModal from "../components/ConfirmModal";
import { formatRupiah, formatDate } from "../utils/format";
import { useAuth } from "../context/AuthContext";

const list = (r) => {
  const d = r.data.data;
  return Array.isArray(d) ? d : d?.items || d?.data || [];
};
const errMsg = (e) =>
  Object.values(e.response?.data?.errors || {})[0]?.[0] ||
  e.response?.data?.message ||
  "Gagal terhubung ke server";
const box = "bg-white dark:bg-slate-800 rounded-xl p-4 shadow space-y-3";
const inp =
  "w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm";
const btn =
  "bg-emerald-700 hover:bg-emerald-800 text-white py-2 px-4 rounded-lg text-sm font-medium";
const grid = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3";
const names = {
  total_income: "Total pemasukan",
  total_expense: "Total pengeluaran",
  net_cash_flow: "Arus kas bersih",
  transaction_count: "Jumlah transaksi",
  opening_balance: "Saldo awal",
  closing_balance: "Saldo akhir",
  highest_balance: "Saldo tertinggi",
  lowest_balance: "Saldo terendah",
  trend: "Tren",
  categories: "Per kategori",
  sources: "Sumber pemasukan",
  monthly_trend: "Tren bulanan",
  daily_breakdown: "Rincian harian",
  monthly_breakdown: "Rincian bulanan",
  current_period: "Periode ini",
  previous_period: "Periode sebelumnya",
  changes: "Perubahan (%)",
  largest_category: "Kategori terbesar",
  largest_expense_category: "Pengeluaran terbesar",
  largest_income_category: "Pemasukan terbesar",
  balance: "Saldo",
  income: "Pemasukan",
  expense: "Pengeluaran",
  weekly: "Mingguan",
  monthly: "Bulanan",
  yearly: "Tahunan",
  daily: "Harian",
  name: "Nama",
  email: "Email",
  currency: "Mata uang",
  timezone: "Zona waktu",
  theme: "Tema",
  date_format: "Format tanggal",
  current_password: "Password lama",
  password: "Password baru",
  password_confirmation: "Ulangi password baru",
  "balance-trend": "Tren saldo",
  spending: "Analisis pengeluaran",
  "cash-flow": "Arus kas",
  "category-breakdown": "Per kategori",
  compare: "Perbandingan",
  system: "Ikuti sistem",
  light: "Terang",
  dark: "Gelap",
};
const label = (k) => names[k] || k.replaceAll("_", " ");
const Field = ({ title, children }) => (
  <label className="block">
    <span className="block text-xs font-medium mb-1">{title}</span>
    {children}
  </label>
);
const Bar = ({ pct, color = "bg-emerald-500" }) => (
  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700">
    <div
      className={`h-2 rounded-full ${color}`}
      style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
    />
  </div>
);

function Report({ data }) {
  if (!data || typeof data !== "object")
    return (
      <p className="text-sm text-slate-500">{data || "Belum ada data."}</p>
    );
  const all = Object.entries(data);
  const stats = all.filter(
    ([k, v]) =>
      !["month", "year"].includes(k) && (typeof v === "number" || v === null),
  );
  return (
    <>
      {stats.length > 0 && (
        <div className={grid}>
          {stats.map(([k, v]) => (
            <div key={k} className={box}>
              <p className="text-xs text-slate-500">{label(k)}</p>
              <p className="text-xl font-bold">
                {v === null ? "-" : k.includes("count") ? v : formatRupiah(v)}
              </p>
            </div>
          ))}
        </div>
      )}
      {all
        .filter(([, v]) => v && typeof v === "object")
        .map(([k, v]) => (
          <section key={k} className={box}>
            <h2 className="font-semibold">{label(k)}</h2>
            {Array.isArray(v) ? (
              <Rows rows={v} />
            ) : v.category_name ? (
              <Rows rows={[v]} />
            ) : k === "changes" ? (
              Object.entries(v).map(([c, x]) => (
                <p key={c} className="text-sm">
                  {label(c)}: {x === null ? "belum ada pembanding" : `${x}%`}
                </p>
              ))
            ) : k === "period" ? (
              <p className="text-sm">
                {formatDate(v.start_date)} – {formatDate(v.end_date)}
              </p>
            ) : (
              <Report data={v} />
            )}
          </section>
        ))}
    </>
  );
}

function Rows({ rows }) {
  if (!rows.length)
    return <p className="text-sm text-slate-500">Belum ada data.</p>;
  const keys = [
    "balance",
    "total_amount",
    "total_income",
    "income",
    "expense",
  ].filter((k) => rows[0][k] !== undefined);
  const max = Math.max(
    1,
    ...rows.flatMap((r) => keys.map((k) => Math.abs(r[k]))),
  );
  return (
    <div className="max-h-96 overflow-y-auto space-y-3">
      {rows.map((r, i) => (
        <div key={i} className="text-sm space-y-1">
          <p className="font-medium">
            {r.category_name || (r.date ? formatDate(r.date) : r.period)}
            {r.percentage !== undefined && ` · ${r.percentage}%`}
          </p>
          {keys.map((k) => (
            <div key={k}>
              <div className="flex justify-between text-xs text-slate-500">
                <span>{k === "total_amount" ? "Total" : label(k)}</span>
                <span>{formatRupiah(r[k])}</span>
              </div>
              <Bar
                pct={(Math.abs(r[k]) / max) * 100}
                color={k === "expense" ? "bg-red-500" : "bg-emerald-500"}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

async function exportCsv(range) {
  const rows = [];
  for (let page = 1; ; page++) {
    const batch = list(
      await api.get("/transactions", {
        params: { ...range, page, per_page: 100 },
      }),
    );
    rows.push(...batch);
    if (batch.length < 100) break;
  }
  const cell = (x) =>
    `"${String(x ?? "")
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""')}"`;
  const csv = [
    ["Tanggal", "Jenis", "Nominal", "Wallet", "Kategori", "Keterangan"],
    ...rows.map((t) => [
      t.transaction_date,
      t.type,
      t.amount,
      t.wallet?.name,
      t.category?.name,
      t.description,
    ]),
  ]
    .map((r) => r.map(cell).join(","))
    .join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + csv], { type: "text/csv" }),
  );
  a.download = "laporan-smartspense.csv";
  a.click();
}

export function Statistics({ showToast }) {
  const [type, setType] = useState("cash-flow");
  const [range, setRange] = useState({});
  const [data, setData] = useState("Memuat...");
  useEffect(() => {
    api
      .get(`/statistics/${type}`, { params: range })
      .then((r) => setData(r.data.data))
      .catch((e) => setData(errMsg(e)));
  }, [type, range]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Statistik</h1>
      <div className={`${box} print:hidden`}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Field title="Laporan">
            <select
              className={inp}
              value={type}
              onChange={(e) => {
                setData("Memuat...");
                setType(e.target.value);
              }}
            >
              {[
                "cash-flow",
                "balance-trend",
                "spending",
                "income",
                "category-breakdown",
                "monthly",
                "yearly",
                "compare",
              ].map((t) => (
                <option key={t} value={t}>
                  {label(t)}
                </option>
              ))}
            </select>
          </Field>
          {["start_date", "end_date"].map((k, i) => (
            <Field key={k} title={i ? "Sampai" : "Dari"}>
              <input
                type="date"
                className={inp}
                onChange={(e) =>
                  setRange({ ...range, [k]: e.target.value || undefined })
                }
              />
            </Field>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            className={btn}
            onClick={() =>
              exportCsv(range).catch((e) => showToast(errMsg(e), "error"))
            }
          >
            Export CSV
          </button>
          <button className={btn} onClick={() => window.print()}>
            Export PDF
          </button>
        </div>
      </div>
      <Report data={data} />
    </div>
  );
}

function Crud({ path, title, fields, showToast, toggle }) {
  const [rows, setRows] = useState([]);
  const [opts, setOpts] = useState({});
  const [form, setForm] = useState({});
  const [target, setTarget] = useState(null);
  const load = () =>
    api
      .get(path, { params: { per_page: 100 } })
      .then((r) => setRows(list(r)))
      .catch((e) => showToast(errMsg(e), "error"));
  useEffect(() => {
    setForm({});
    load();
    Promise.all(
      ["/wallets", "/categories"].map((u) =>
        api.get(u, { params: { per_page: 100 } }),
      ),
    )
      .then(([w, c]) => setOpts({ wallet_id: list(w), category_id: list(c) }))
      .catch(() => {});
  }, [path]);
  const run = async (p) => {
    try {
      await p;
      showToast("Berhasil");
      load();
      return true;
    } catch (e) {
      showToast(errMsg(e), "error");
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(
      Object.entries(form).filter(([, v]) => v !== ""),
    );
    if (
      await run(
        form.id ? api.put(`${path}/${form.id}`, body) : api.post(path, body),
      )
    )
      setForm({});
  };
  const edit = (r) =>
    setForm(
      Object.fromEntries([
        ["id", r.id],
        ...fields.map(([k]) => [
          k,
          (k === "wallet_id"
            ? r.wallet?.id
            : k === "category_id"
              ? r.category?.id
              : r[k]) ?? "",
        ]),
      ]),
    );
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      <form
        onSubmit={submit}
        className={`${box} !space-y-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-end`}
      >
        {fields.map(([k, text, kind]) => {
          const props = {
            className: inp,
            required: k !== "end_date" && k !== "description",
            value: form[k] ?? "",
            onChange: (e) => setForm({ ...form, [k]: e.target.value }),
          };
          const choices = Array.isArray(kind)
            ? kind.map((x) => ({ id: x, name: label(x) }))
            : (opts[k] || []).filter(
                (o) =>
                  k !== "category_id" || o.type === (form.type || "expense"),
              );
          return (
            <Field key={k} title={text}>
              {kind === "select" || Array.isArray(kind) ? (
                <select {...props}>
                  <option value="">Pilih...</option>
                  {choices.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input type={kind} {...props} />
              )}
            </Field>
          );
        })}
        <div className="flex gap-2">
          <button className={`${btn} flex-1`}>
            {form.id ? "Update" : "Tambah"}
          </button>
          {form.id && (
            <button
              type="button"
              className="text-sm px-3"
              onClick={() => setForm({})}
            >
              Batal
            </button>
          )}
        </div>
      </form>
      {!rows.length && (
        <p className="text-sm text-slate-500">Belum ada data.</p>
      )}
      <div className={grid}>
        {rows.map((r) => (
          <div key={r.id} className={box}>
            <div className="flex justify-between gap-2">
              <div>
                <p className="font-semibold">
                  {r.name || r.description || r.category?.name}
                </p>
                <p className="text-xs text-slate-500">
                  {r.category?.name} · {label(r.period || r.frequency)}
                </p>
              </div>
              <p className="font-bold text-emerald-700 dark:text-emerald-400">
                {formatRupiah(r.amount)}
              </p>
            </div>
            {toggle ? (
              <p className="text-xs">
                {r.is_active
                  ? `Aktif · berikutnya ${formatDate(r.next_execution_date)}`
                  : "Nonaktif"}
              </p>
            ) : (
              <Progress id={r.id} stamp={r.updated_at} />
            )}
            <div className="flex gap-3 text-xs">
              <button
                className="text-blue-600 dark:text-blue-400 hover:underline"
                onClick={() => edit(r)}
              >
                Edit
              </button>
              {toggle && (
                <button
                  className="hover:underline"
                  onClick={() => run(api.patch(`${path}/${r.id}/toggle`))}
                >
                  {r.is_active ? "Jeda" : "Aktifkan"}
                </button>
              )}
              <button
                className="text-red-600 dark:text-red-400 hover:underline"
                onClick={() => setTarget(r)}
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
      <ConfirmModal
        open={!!target}
        title={`Hapus ${title}`}
        message="Data ini akan dihapus."
        onCancel={() => setTarget(null)}
        onConfirm={() => {
          run(api.delete(`${path}/${target.id}`));
          setTarget(null);
        }}
      />
    </div>
  );
}

function Progress({ id, stamp }) {
  const [d, setD] = useState(null);
  useEffect(() => {
    api
      .get(`/budgets/${id}/progress`)
      .then((r) => setD(r.data.data))
      .catch(() => {});
  }, [id, stamp]);
  if (!d) return null;
  return (
    <div className="space-y-1 text-xs">
      <Bar
        pct={d.percentage}
        color={
          d.percentage >= 100
            ? "bg-red-500"
            : d.percentage >= 80
              ? "bg-amber-500"
              : "bg-emerald-500"
        }
      />
      <p className="flex justify-between">
        <span>
          Terpakai {formatRupiah(d.spent)} ({d.percentage}%)
        </span>
        <span>Sisa {formatRupiah(d.remaining)}</span>
      </p>
    </div>
  );
}

const common = [
  ["category_id", "Kategori", "select"],
  ["amount", "Nominal", "number"],
  ["start_date", "Tanggal mulai", "date"],
  ["end_date", "Tanggal berakhir", "date"],
];
export const Budgets = (p) => (
  <Crud
    {...p}
    path="/budgets"
    title="Budget"
    fields={[
      ["name", "Nama", "text"],
      ["period", "Periode", ["weekly", "monthly", "yearly"]],
      ...common,
    ]}
  />
);
export const Recurring = (p) => (
  <Crud
    {...p}
    toggle
    path="/recurring-transactions"
    title="Transaksi Berulang"
    fields={[
      ["type", "Jenis", ["income", "expense"]],
      ["wallet_id", "Wallet", "select"],
      ["frequency", "Frekuensi", ["daily", "weekly", "monthly", "yearly"]],
      ["description", "Keterangan", "text"],
      ...common,
    ]}
  />
);

export const applyTheme = (t) => {
  const dark =
    t === "dark" ||
    (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  window.dispatchEvent(new CustomEvent("theme", { detail: dark }));
};

export function Settings({ showToast }) {
  const { user, logout } = useAuth();
  const [s, setS] = useState({ theme: "system" });
  const [p, setP] = useState({ name: user?.name, email: user?.email });
  const [pw, setPw] = useState({});
  const [notes, setNotes] = useState([]);
  const [wallets, setWallets] = useState([]);
  useEffect(() => {
    api
      .get("/wallets", { params: { per_page: 100 } })
      .then((r) => setWallets(list(r)))
      .catch(() => {});
  }, []);
  const loadNotes = () =>
    api
      .get("/notifications")
      .then((r) => setNotes(list(r)))
      .catch(() => {});
  useEffect(() => {
    api
      .get("/settings")
      .then((r) => setS(r.data.data))
      .catch(() => {});
    loadNotes();
  }, []);
  const run = async (req, then) => {
    try {
      await req;
      showToast("Tersimpan");
      then?.();
    } catch (e) {
      showToast(errMsg(e), "error");
    }
  };
  const [delPw, setDelPw] = useState("");
  const [confirm, setConfirm] = useState(false);
  const field = (obj, set, k, type = "text") => (
    <Field key={k} title={label(k)}>
      <input
        type={type}
        className={inp}
        value={obj[k] || ""}
        onChange={(e) => set({ ...obj, [k]: e.target.value })}
      />
    </Field>
  );
  const pick = (k, a) => (
    <Field title={label(k)}>
      <select
        className={inp}
        value={s[k] ?? ""}
        onChange={(e) => setS({ ...s, [k]: e.target.value })}
      >
        {a.map((x) => (
          <option key={x} value={x}>
            {label(x)}
          </option>
        ))}
      </select>
    </Field>
  );
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Pengaturan</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className={box}>
          <h2 className="font-semibold">Profil</h2>
          {field(p, setP, "name")}
          {field(p, setP, "email", "email")}
          <button
            className={btn}
            onClick={() => run(api.put("/user/profile", p))}
          >
            Simpan profil
          </button>
        </div>
        <div className={box}>
          <h2 className="font-semibold">Preferensi</h2>
          {pick("theme", ["system", "light", "dark"])}
          {pick("date_format", ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"])}
          <Field title="Wallet default">
            <select
              className={inp}
              value={s.default_wallet_id || ""}
              onChange={(e) =>
                setS({ ...s, default_wallet_id: e.target.value })
              }
            >
              <option value="">Tidak ada</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </Field>
          {field(s, setS, "currency")}
          {field(s, setS, "timezone")}
          <button
            className={btn}
            onClick={() =>
              run(
                api.put("/settings", {
                  default_wallet_id: s.default_wallet_id || null,
                  theme: s.theme,
                  date_format: s.date_format,
                  currency: s.currency,
                  timezone: s.timezone,
                }),
                () => applyTheme(s.theme),
              )
            }
          >
            Simpan preferensi
          </button>
        </div>
        <div className={box}>
          <h2 className="font-semibold">Ganti password</h2>
          {["current_password", "password", "password_confirmation"].map((k) =>
            field(pw, setPw, k, "password"),
          )}
          <button
            className={btn}
            onClick={() => run(api.put("/user/password", pw))}
          >
            Ganti password
          </button>
        </div>
        <div className={box}>
          <div className="flex justify-between">
            <h2 className="font-semibold">Notifikasi</h2>
            <button
              className="text-xs text-blue-600 hover:underline"
              onClick={() =>
                run(api.patch("/notifications/read-all"), loadNotes)
              }
            >
              Tandai dibaca
            </button>
          </div>
          {!notes.length && (
            <p className="text-sm text-slate-500">Belum ada notifikasi.</p>
          )}
          {notes.map((n) => (
            <div
              key={n.id}
              className={`text-sm ${n.is_read ? "opacity-50" : ""}`}
            >
              <p className="font-medium">{n.title}</p>
              <p>{n.message}</p>
            </div>
          ))}
        </div>
        <div className={box}>
          <h2 className="font-semibold">Akun</h2>
          <button className={btn} onClick={logout}>
            Logout
          </button>
          <Field title="Password (untuk hapus akun)">
            <input
              type="password"
              className={inp}
              value={delPw}
              onChange={(e) => setDelPw(e.target.value)}
            />
          </Field>
          <button
            disabled={!delPw}
            className="text-sm text-red-600 disabled:opacity-40"
            onClick={() => setConfirm(true)}
          >
            Hapus akun permanen
          </button>
        </div>
      </div>
      <ConfirmModal
        open={confirm}
        title="Hapus akun"
        message="Semua data akan hilang permanen."
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          run(api.delete("/user", { data: { password: delPw } }), () => {
            localStorage.clear();
            location.href = "/login";
          });
        }}
      />
    </div>
  );
}
