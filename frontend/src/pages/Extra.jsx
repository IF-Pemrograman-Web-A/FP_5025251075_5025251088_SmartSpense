import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
    <div
      className={`h-2 rounded-full ${color}`}
      style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
    />
  </div>
);

const monthRange = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const start = new Date(y, m, 1).toISOString().slice(0, 10);
  const end = new Date(y, m + 1, 0).toISOString().slice(0, 10);
  return { start, end };
};

const emitNotifUpdate = () =>
  window.dispatchEvent(new CustomEvent("notifications-updated"));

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
      t.wallet?.name || `Wallet #${t.wallet_id}`,
      t.category?.name || "-",
      t.description || "",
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
  const [wallets, setWallets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState("Memuat...");
  useEffect(() => {
    Promise.all([
      api.get("/wallets", { params: { per_page: 100 } }),
      api.get("/categories", { params: { per_page: 100 } }),
    ])
      .then(([w, c]) => {
        setWallets(list(w));
        setCategories(list(c));
      })
      .catch(() => {});
  }, []);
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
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
          <Field title="Wallet">
            <select
              className={inp}
              value={range.wallet_id || ""}
              onChange={(e) =>
                setRange({ ...range, wallet_id: e.target.value || undefined })
              }
            >
              <option value="">Semua wallet</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </Field>
          <Field title="Kategori">
            <select
              className={inp}
              value={range.category_id || ""}
              onChange={(e) =>
                setRange({ ...range, category_id: e.target.value || undefined })
              }
            >
              <option value="">Semua kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          {["start_date", "end_date"].map((k, i) => (
            <Field key={k} title={i ? "Sampai" : "Dari"}>
              <input
                type="date"
                className={inp}
                value={range[k] || ""}
                onChange={(e) =>
                  setRange({ ...range, [k]: e.target.value || undefined })
                }
              />
            </Field>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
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
          {Object.values(range).some(Boolean) && (
            <button
              type="button"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm"
              onClick={() => setRange({})}
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>
      <Report data={data} />
    </div>
  );
}

const budgetBadge = (pct, isExceeded) => {
  if (isExceeded || pct > 100)
    return {
      text: "Melebihi Budget!",
      cls: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
      bar: "bg-red-500",
    };
  if (pct >= 100)
    return {
      text: "Batas 100%",
      cls: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
      bar: "bg-red-500",
    };
  if (pct >= 80)
    return {
      text: "Peringatan 80%+",
      cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
      bar: "bg-amber-500",
    };
  if (pct >= 50)
    return {
      text: "Perhatian 50%+",
      cls: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
      bar: "bg-yellow-500",
    };
  return {
    text: "Aman",
    cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    bar: "bg-emerald-500",
  };
};

export function Budgets({ showToast }) {
  const [searchParams] = useSearchParams();
  const { start, end } = monthRange();
  const emptyForm = {
    name: "",
    period: "monthly",
    category_id: searchParams.get("category_id") || "",
    amount: "",
    start_date: start,
    end_date: end,
  };

  const [summary, setSummary] = useState({
    total_budgets: 0,
    total_budget_amount: 0,
    total_spent: 0,
    total_remaining: 0,
    usage_percentage: 0,
    budgets: [],
  });
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [target, setTarget] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/budgets/summary");
      setSummary(
        res.data.data || {
          total_budgets: 0,
          total_budget_amount: 0,
          total_spent: 0,
          total_remaining: 0,
          usage_percentage: 0,
          budgets: [],
        },
      );
      emitNotifUpdate();
    } catch (e) {
      showToast(errMsg(e), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    api
      .get("/categories", { params: { per_page: 100, type: "expense" } })
      .then((r) => setCategories(list(r)))
      .catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const body = {
      name: form.name,
      period: form.period,
      category_id: Number(form.category_id),
      amount: Number(form.amount),
      start_date: form.start_date,
      ...(form.end_date ? { end_date: form.end_date } : {}),
    };
    try {
      if (form.id) {
        await api.put(`/budgets/${form.id}`, body);
        showToast("Budget diperbarui.");
      } else {
        await api.post("/budgets", body);
        showToast("Budget ditambahkan.");
      }
      setForm({ ...emptyForm, category_id: "" });
      load();
    } catch (err) {
      showToast(errMsg(err), "error");
    }
  };

  const edit = (budget) => {
    setForm({
      id: budget.id,
      name: budget.name || "",
      period: budget.period || "monthly",
      category_id: String(budget.category?.id ?? budget.category_id ?? ""),
      amount: budget.amount || "",
      start_date: (budget.start_date || "").slice(0, 10),
      end_date: (budget.end_date || "").slice(0, 10),
    });
  };

  const overallBadge = budgetBadge(
    summary.usage_percentage || 0,
    Number(summary.total_spent) > Number(summary.total_budget_amount),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Budget & Batas Pengeluaran</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Otomatis terhubung ke transaksi pengeluaran per kategori dengan
          peringatan di 50%, 80%, 100%, dan saat terlampaui.
        </p>
      </div>

      {/* Ringkasan Overview Budget */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className={box}>
          <p className="text-xs text-slate-500">Total Budget</p>
          <p className="text-xl font-bold">
            {formatRupiah(summary.total_budget_amount)}
          </p>
          <p className="text-xs text-slate-500">
            {summary.total_budgets} budget aktif
          </p>
        </div>
        <div className={box}>
          <p className="text-xs text-slate-500">Total Terpakai</p>
          <p className="text-xl font-bold text-red-600 dark:text-red-400">
            {formatRupiah(summary.total_spent)}
          </p>
        </div>
        <div className={box}>
          <p className="text-xs text-slate-500">Sisa Budget</p>
          <p
            className={`text-xl font-bold ${
              Number(summary.total_remaining) < 0
                ? "text-red-600 dark:text-red-400"
                : "text-emerald-700 dark:text-emerald-400"
            }`}
          >
            {formatRupiah(summary.total_remaining)}
          </p>
        </div>
        <div className={box}>
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-500">Pemakaian</p>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${overallBadge.cls}`}
            >
              {overallBadge.text}
            </span>
          </div>
          <p className="text-xl font-bold">{summary.usage_percentage || 0}%</p>
          <Bar pct={summary.usage_percentage || 0} color={overallBadge.bar} />
        </div>
      </div>

      {/* Form Tambah / Edit Budget */}
      <form
        onSubmit={submit}
        className={`${box} !space-y-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-end`}
      >
        <Field title="Nama Budget">
          <input
            type="text"
            required
            placeholder="Misal: Makan Bulan Ini"
            className={inp}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field title="Kategori Pengeluaran">
          <select
            required
            className={inp}
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
          >
            <option value="">Pilih kategori...</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field title="Nominal (IDR)">
          <input
            type="number"
            min="1"
            required
            className={inp}
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />
        </Field>
        <Field title="Periode">
          <select
            className={inp}
            value={form.period}
            onChange={(e) => setForm({ ...form, period: e.target.value })}
          >
            <option value="weekly">Mingguan</option>
            <option value="monthly">Bulanan</option>
            <option value="yearly">Tahunan</option>
          </select>
        </Field>
        <Field title="Tanggal Mulai">
          <input
            type="date"
            required
            className={inp}
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
          />
        </Field>
        <Field title="Tanggal Berakhir (Opsional)">
          <input
            type="date"
            className={inp}
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
          />
        </Field>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
          <button type="submit" className={btn}>
            {form.id ? "Simpan Perubahan Budget" : "Tambah Budget"}
          </button>
          {form.id && (
            <button
              type="button"
              className="text-sm px-3 rounded-lg border border-slate-300 dark:border-slate-600"
              onClick={() => setForm({ ...emptyForm, category_id: "" })}
            >
              Batal
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-slate-500">Memuat budget...</p>
      ) : !summary.budgets.length ? (
        <p className="text-sm text-slate-500">Belum ada budget dibuat.</p>
      ) : (
        <div className={grid}>
          {summary.budgets.map(({ budget, progress }) => {
            const b = budgetBadge(progress.percentage, progress.is_exceeded);
            const catId = budget.category?.id ?? budget.category_id;
            return (
              <div key={budget.id} className={box}>
                <div className="flex justify-between gap-2 items-start">
                  <div>
                    <p className="font-semibold">{budget.name}</p>
                    <p className="text-xs text-slate-500">
                      {budget.category?.name || "Kategori"} ·{" "}
                      {label(budget.period)}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${b.cls}`}
                  >
                    {b.text}
                  </span>
                </div>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                  {formatRupiah(budget.amount)}
                </p>
                <div className="space-y-1 text-xs">
                  <Bar pct={progress.percentage} color={b.bar} />
                  <p className="flex justify-between">
                    <span>
                      Terpakai {formatRupiah(progress.spent)} (
                      {progress.percentage}%)
                    </span>
                    <span
                      className={
                        Number(progress.remaining) < 0
                          ? "text-red-600 font-semibold"
                          : ""
                      }
                    >
                      Sisa {formatRupiah(progress.remaining)}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Periode: {formatDate(progress.period_start)} –{" "}
                    {formatDate(progress.period_end)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-xs pt-1 border-t border-slate-100 dark:border-slate-700">
                  <Link
                    to={`/records?category_id=${catId}&type=expense&start_date=${progress.period_start}&end_date=${progress.period_end}`}
                    className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline"
                  >
                    Lihat Transaksi
                  </Link>
                  <button
                    type="button"
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                    onClick={() => edit(budget)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="text-red-600 dark:text-red-400 hover:underline"
                    onClick={() => setTarget(budget)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={!!target}
        title="Hapus Budget"
        message={`Hapus budget "${target?.name}"?`}
        onCancel={() => setTarget(null)}
        onConfirm={async () => {
          try {
            await api.delete(`/budgets/${target.id}`);
            showToast("Budget dihapus.");
            setTarget(null);
            load();
          } catch (err) {
            showToast(errMsg(err), "error");
          }
        }}
      />
    </div>
  );
}

export function Recurring({ showToast }) {
  const [searchParams] = useSearchParams();
  const todayStr = new Date().toISOString().slice(0, 10);
  const emptyForm = {
    type: searchParams.get("type") || "expense",
    wallet_id: "",
    category_id: searchParams.get("category_id") || "",
    frequency: "monthly",
    amount: "",
    description: "",
    start_date: todayStr,
    end_date: "",
  };

  const [rows, setRows] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [target, setTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get("/recurring-transactions", {
        params: { per_page: 100 },
      });
      setRows(list(r));
    } catch (e) {
      showToast(errMsg(e), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    Promise.all([
      api.get("/wallets", { params: { per_page: 100 } }),
      api.get("/categories", { params: { per_page: 100 } }),
    ])
      .then(([w, c]) => {
        setWallets(list(w));
        setCategories(list(c));
      })
      .catch(() => {});
  }, []);

  const filteredCategories = categories.filter((c) => c.type === form.type);

  const submit = async (e) => {
    e.preventDefault();
    const body = {
      type: form.type,
      wallet_id: Number(form.wallet_id),
      category_id: Number(form.category_id),
      frequency: form.frequency,
      amount: Number(form.amount),
      description: form.description || null,
      start_date: form.start_date,
      end_date: form.end_date || null,
    };
    try {
      if (form.id) {
        await api.put(`/recurring-transactions/${form.id}`, body);
        showToast("Transaksi berulang diperbarui.");
      } else {
        await api.post("/recurring-transactions", body);
        showToast("Transaksi berulang ditambahkan.");
      }
      setForm({ ...emptyForm, category_id: "", wallet_id: "" });
      load();
    } catch (err) {
      showToast(errMsg(err), "error");
    }
  };

  const runDue = async () => {
    setRunning(true);
    try {
      const res = await api.post("/recurring-transactions/run-due");
      showToast(res.data?.message || "Selesai memeriksa jadwal.");
      emitNotifUpdate();
      load();
    } catch (err) {
      showToast(errMsg(err), "error");
    } finally {
      setRunning(false);
    }
  };

  const executeOne = async (id) => {
    try {
      const res = await api.post(`/recurring-transactions/${id}/execute`);
      showToast(res.data?.message || "Transaksi berhasil dibuat!");
      emitNotifUpdate();
      load();
    } catch (err) {
      showToast(errMsg(err), "error");
    }
  };

  const edit = (r) =>
    setForm({
      id: r.id,
      type: r.type || "expense",
      wallet_id: String(r.wallet?.id ?? ""),
      category_id: String(r.category?.id ?? ""),
      frequency: r.frequency || "monthly",
      amount: r.amount || "",
      description: r.description || "",
      start_date: (r.start_date || "").slice(0, 10),
      end_date: (r.end_date || "").slice(0, 10),
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Transaksi Berulang</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Jadwalkan pemasukan/pengeluaran otomatis ke wallet dan kategori
            pilihan Anda.
          </p>
        </div>
        <button
          type="button"
          disabled={running}
          onClick={runDue}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2 px-4 rounded-lg text-sm font-medium"
        >
          {running ? "Memproses..." : "Jalankan yang Jatuh Tempo"}
        </button>
      </div>

      <form
        onSubmit={submit}
        className={`${box} !space-y-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end`}
      >
        <Field title="Jenis">
          <select
            className={inp}
            value={form.type}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value, category_id: "" })
            }
          >
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan</option>
          </select>
        </Field>
        <Field title="Wallet">
          <select
            required
            className={inp}
            value={form.wallet_id}
            onChange={(e) => setForm({ ...form, wallet_id: e.target.value })}
          >
            <option value="">Pilih wallet...</option>
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </Field>
        <Field title="Kategori">
          <select
            required
            className={inp}
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
          >
            <option value="">Pilih kategori...</option>
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field title="Nominal (IDR)">
          <input
            type="number"
            min="1"
            required
            className={inp}
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />
        </Field>
        <Field title="Frekuensi">
          <select
            className={inp}
            value={form.frequency}
            onChange={(e) => setForm({ ...form, frequency: e.target.value })}
          >
            <option value="daily">Harian</option>
            <option value="weekly">Mingguan</option>
            <option value="monthly">Bulanan</option>
            <option value="yearly">Tahunan</option>
          </select>
        </Field>
        <Field title="Tanggal Mulai">
          <input
            type="date"
            required
            className={inp}
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
          />
        </Field>
        <Field title="Tanggal Berakhir (Opsional)">
          <input
            type="date"
            className={inp}
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
          />
        </Field>
        <Field title="Keterangan (Opsional)">
          <input
            type="text"
            placeholder="Misal: Sewa kos, Netflix, Gaji"
            className={inp}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </Field>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <button type="submit" className={btn}>
            {form.id ? "Simpan Perubahan" : "Tambah Jadwal Berulang"}
          </button>
          {form.id && (
            <button
              type="button"
              className="text-sm px-3 rounded-lg border border-slate-300 dark:border-slate-600"
              onClick={() =>
                setForm({ ...emptyForm, category_id: "", wallet_id: "" })
              }
            >
              Batal
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-slate-500">Memuat jadwal...</p>
      ) : !rows.length ? (
        <p className="text-sm text-slate-500">Belum ada transaksi berulang.</p>
      ) : (
        <div className={grid}>
          {rows.map((r) => (
            <div key={r.id} className={box}>
              <div className="flex justify-between gap-2 items-start">
                <div>
                  <p className="font-semibold">
                    {r.description || r.category?.name || "Transaksi Berulang"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {r.wallet?.name || "Wallet"} ·{" "}
                    {r.category?.name || "Kategori"} · {label(r.frequency)}
                  </p>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                    r.type === "income"
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                      : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                  }`}
                >
                  {r.type === "income" ? "Pemasukan" : "Pengeluaran"}
                </span>
              </div>
              <p
                className={`text-lg font-bold ${
                  r.type === "income"
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {r.type === "income" ? "+" : "-"}
                {formatRupiah(r.amount)}
              </p>
              <div className="text-xs space-y-0.5 text-slate-600 dark:text-slate-300">
                <p>
                  Status:{" "}
                  <span className="font-semibold">
                    {r.is_active ? "Aktif" : "Dijeda"}
                  </span>
                </p>
                {r.is_active && r.next_execution_date && (
                  <p>Jadwal berikutnya: {formatDate(r.next_execution_date)}</p>
                )}
                {r.end_date && <p>Berakhir: {formatDate(r.end_date)}</p>}
                {r.last_executed_at && (
                  <p className="text-slate-500">
                    Terakhir jalan: {formatDate(r.last_executed_at)}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-3 text-xs pt-1 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline"
                  onClick={() => executeOne(r.id)}
                >
                  Jalankan Sekarang
                </button>
                <button
                  type="button"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                  onClick={() => edit(r)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="hover:underline"
                  onClick={async () => {
                    try {
                      await api.patch(`/recurring-transactions/${r.id}/toggle`);
                      showToast("Status diperbarui.");
                      load();
                    } catch (err) {
                      showToast(errMsg(err), "error");
                    }
                  }}
                >
                  {r.is_active ? "Jeda" : "Aktifkan"}
                </button>
                {r.wallet?.id && r.category?.id && (
                  <Link
                    to={`/records?wallet_id=${r.wallet.id}&category_id=${r.category.id}`}
                    className="text-slate-600 dark:text-slate-300 hover:underline"
                  >
                    Riwayat
                  </Link>
                )}
                <button
                  type="button"
                  className="text-red-600 dark:text-red-400 hover:underline"
                  onClick={() => setTarget(r)}
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={!!target}
        title="Hapus Transaksi Berulang"
        message="Jadwal transaksi berulang ini akan dihapus."
        onCancel={() => setTarget(null)}
        onConfirm={async () => {
          try {
            await api.delete(`/recurring-transactions/${target.id}`);
            showToast("Transaksi berulang dihapus.");
            setTarget(null);
            load();
          } catch (err) {
            showToast(errMsg(err), "error");
          }
        }}
      />
    </div>
  );
}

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
      .get("/notifications", { params: { per_page: 50 } })
      .then((r) => {
        setNotes(list(r));
        emitNotifUpdate();
      })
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
  const unreadCount = notes.filter((n) => !n.is_read).length;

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
            onClick={() => run(api.put("/user/password", pw), () => setPw({}))}
          >
            Ganti password
          </button>
        </div>
        <div className={box}>
          <div className="flex justify-between items-center">
            <h2 className="font-semibold">
              Notifikasi{" "}
              {unreadCount > 0 && (
                <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-red-600 text-white">
                  {unreadCount}
                </span>
              )}
            </h2>
            {notes.length > 0 && (
              <button
                className="text-xs text-blue-600 hover:underline"
                onClick={() =>
                  run(api.patch("/notifications/read-all"), loadNotes)
                }
              >
                Tandai semua dibaca
              </button>
            )}
          </div>
          {!notes.length && (
            <p className="text-sm text-slate-500">Belum ada notifikasi.</p>
          )}
          <div className="max-h-72 overflow-y-auto space-y-2">
            {notes.map((n) => (
              <div
                key={n.id}
                className={`p-3 rounded-lg text-sm border ${
                  n.is_read
                    ? "opacity-60 border-slate-200 dark:border-slate-700"
                    : n.type === "budget_exceeded"
                      ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                      : "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800"
                }`}
              >
                <div className="flex justify-between gap-2">
                  <p className="font-medium">{n.title}</p>
                  <div className="flex gap-2 text-xs shrink-0">
                    {!n.is_read && (
                      <button
                        type="button"
                        className="text-blue-600 hover:underline"
                        onClick={() =>
                          run(
                            api.patch(`/notifications/${n.id}/read`),
                            loadNotes,
                          )
                        }
                      >
                        Baca
                      </button>
                    )}
                    <button
                      type="button"
                      className="text-red-600 hover:underline"
                      onClick={() =>
                        run(api.delete(`/notifications/${n.id}`), loadNotes)
                      }
                    >
                      Hapus
                    </button>
                  </div>
                </div>
                <p className="text-xs mt-0.5">{n.message}</p>
                {n.budget_id && (
                  <Link
                    to="/budgets"
                    className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline inline-block mt-1"
                  >
                    Lihat Budget
                  </Link>
                )}
              </div>
            ))}
          </div>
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
