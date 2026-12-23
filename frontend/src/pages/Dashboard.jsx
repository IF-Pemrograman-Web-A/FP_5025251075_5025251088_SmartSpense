import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  ArrowRight,
  PiggyBank,
} from "lucide-react";
import api from "../services/api";
import { formatDate, formatRupiah } from "../utils/format";
import AppIcon from "../components/AppIcon";

const PIE_COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];

const PERIOD_PRESETS = [
  { key: "this_month", label: "Bulan Ini" },
  { key: "last_7", label: "7 Hari" },
  { key: "last_14", label: "14 Hari" },
  { key: "last_30", label: "30 Hari" },
  { key: "last_month", label: "Bulan Lalu" },
  { key: "this_year", label: "Tahun Ini" },
  { key: "all", label: "Semua" },
];

function computeRange(key) {
  const today = new Date();
  const fmt = (d) => d.toISOString().slice(0, 10);
  const y = today.getFullYear();
  const m = today.getMonth();
  switch (key) {
    case "last_7": {
      const s = new Date(today);
      s.setDate(s.getDate() - 6);
      return { start_date: fmt(s), end_date: fmt(today) };
    }
    case "last_14": {
      const s = new Date(today);
      s.setDate(s.getDate() - 13);
      return { start_date: fmt(s), end_date: fmt(today) };
    }
    case "last_30": {
      const s = new Date(today);
      s.setDate(s.getDate() - 29);
      return { start_date: fmt(s), end_date: fmt(today) };
    }
    case "this_month":
      return {
        start_date: fmt(new Date(y, m, 1)),
        end_date: fmt(new Date(y, m + 1, 0)),
      };
    case "last_month":
      return {
        start_date: fmt(new Date(y, m - 1, 1)),
        end_date: fmt(new Date(y, m, 0)),
      };
    case "this_year":
      return { start_date: `${y}-01-01`, end_date: `${y}-12-31` };
    default:
      return {};
  }
}

function formatCompactRupiah(value) {
  const num = Number(value) || 0;
  if (num >= 1_000_000) {
    const jt = num / 1_000_000;
    return `Rp ${Number.isInteger(jt) ? jt : jt.toFixed(1)} jt`;
  }
  if (num >= 1_000) {
    return `Rp ${Math.round(num / 1_000)} rb`;
  }
  return `Rp ${num}`;
}

function getTransactionMeta(tx) {
  const isPositive =
    tx.type === "income" ||
    (tx.type === "adjustment" && tx.adjustment_direction === "increase");

  if (isPositive) {
    return {
      colorClass: "text-emerald-700 dark:text-emerald-400",
      badgeClass:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
      sign: "+",
      label: tx.type === "adjustment" ? "Penyesuaian (+)" : "Pemasukan",
    };
  }

  if (tx.type === "transfer") {
    return {
      colorClass: "text-blue-700 dark:text-blue-400",
      badgeClass:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
      sign: "",
      label: "Transfer",
    };
  }

  return {
    colorClass: "text-red-600 dark:text-red-400",
    badgeClass: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
    sign: "-",
    label: tx.type === "adjustment" ? "Penyesuaian (-)" : "Pengeluaran",
  };
}

export default function Dashboard({ showToast }) {
  const navigate = useNavigate();
  const [periodKey, setPeriodKey] = useState("this_month");
  const [overview, setOverview] = useState({
    total_balance: 0,
    total_income: 0,
    total_expense: 0,
    net_cash_flow: 0,
    savings_rate: 0,
    changes: {},
  });
  const [wallets, setWallets] = useState([]);
  const [breakdown, setBreakdown] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [recent, setRecent] = useState([]);
  const [budgetSummary, setBudgetSummary] = useState(null);
  const [recurringList, setRecurringList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      const params = computeRange(periodKey);
      try {
        const [ovRes, wRes, brkRes, monRes, recRes, bdgRes, rcgRes] =
          await Promise.all([
            api
              .get("/dashboard/financial-overview", { params })
              .catch(() => api.get("/dashboard/summary", { params })),
            api
              .get("/dashboard/wallets")
              .catch(() => api.get("/wallets", { params: { per_page: 100 } })),
            api.get("/dashboard/expense-breakdown", { params }),
            api.get("/dashboard/income-expense", { params }),
            api.get("/dashboard/recent-transactions", {
              params: { ...params, limit: 5 },
            }),
            api.get("/budgets/summary").catch(() => null),
            api
              .get("/recurring-transactions", {
                params: { is_active: 1, per_page: 5 },
              })
              .catch(() => null),
          ]);

        const ovData = ovRes.data.data || {};
        setOverview({
          total_balance: ovData.total_balance || 0,
          total_income: ovData.total_income || 0,
          total_expense: ovData.total_expense || 0,
          net_cash_flow:
            ovData.net_cash_flow ??
            (Number(ovData.total_income) || 0) -
              (Number(ovData.total_expense) || 0),
          savings_rate: ovData.savings_rate ?? 0,
          changes: ovData.changes || {},
        });
        const wData = wRes.data.data;
        setWallets(Array.isArray(wData) ? wData : wData?.items || []);
        setBreakdown(brkRes.data.data || []);
        setMonthly(monRes.data.data || []);
        setRecent(recRes.data.data || []);
        setBudgetSummary(bdgRes?.data?.data || null);
        const rcgData = rcgRes?.data?.data;
        setRecurringList(
          Array.isArray(rcgData) ? rcgData : rcgData?.items || [],
        );
      } catch {
        showToast("Gagal memuat data dashboard.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [periodKey]);

  const changeBadge = (val) => {
    if (val === null || val === undefined) return null;
    const positive = val >= 0;
    return (
      <span
        className={`text-[11px] font-semibold ${
          positive
            ? "text-emerald-700 dark:text-emerald-400"
            : "text-red-600 dark:text-red-400"
        }`}
      >
        {positive ? "+" : ""}
        {val}% vs periode lalu
      </span>
    );
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Period Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Dashboard SmartSpense
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Ringkasan saldo, arus kas, budget, dan jadwal berulang Anda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1">
            {PERIOD_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setPeriodKey(p.key)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium ${
                  periodKey === p.key
                    ? "bg-emerald-700 text-white"
                    : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Link
            to="/records"
            className="inline-flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm"
          >
            <Plus size={15} aria-hidden="true" />
            <span>Tambah Transaksi</span>
          </Link>
        </div>
      </div>

      {/* Kartu Ringkasan Angka (Financial Overview) */}
      <section
        aria-label="Ringkasan keuangan"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <article className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Total Saldo
            </span>
            <span className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
              <Wallet size={18} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
            {formatRupiah(overview.total_balance)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {wallets.length} dompet aktif
          </p>
        </article>

        <article className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Pemasukan
            </span>
            <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
              <TrendingUp size={18} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatRupiah(overview.total_income)}
          </p>
          <div className="mt-1">
            {changeBadge(overview.changes?.income_pct)}
          </div>
        </article>

        <article className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Pengeluaran
            </span>
            <span className="p-2 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400">
              <TrendingDown size={18} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-xl font-bold text-red-600 dark:text-red-400">
            {formatRupiah(overview.total_expense)}
          </p>
          <div className="mt-1">
            {changeBadge(overview.changes?.expense_pct)}
          </div>
        </article>

        <article className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Arus Kas Bersih
            </span>
            <span className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
              <PiggyBank size={18} aria-hidden="true" />
            </span>
          </div>
          <p
            className={`mt-3 text-xl font-bold ${
              Number(overview.net_cash_flow) < 0
                ? "text-red-600 dark:text-red-400"
                : "text-blue-700 dark:text-blue-400"
            }`}
          >
            {formatRupiah(overview.net_cash_flow)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Rasio tabungan: {overview.savings_rate}%
          </p>
        </article>
      </section>

      {/* Wallet Overview (Clickable) */}
      {wallets.length > 0 && (
        <section aria-label="Daftar dompet" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Dompet Anda
            </h2>
            <Link
              to="/wallets"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <span>Kelola Dompet</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {wallets.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => navigate(`/wallets?detail=${w.id}`)}
                className="text-left bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow border-l-4"
                style={{ borderLeftColor: w.color || "#10b981" }}
              >
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase">
                  {w.type}
                </p>
                <p className="font-semibold text-sm flex items-center gap-1.5 mt-0.5 truncate">
                  <AppIcon name={w.icon || "wallet"} size={15} />
                  <span className="truncate">{w.name}</span>
                </p>
                <p className="mt-2 font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                  {formatRupiah(w.current_balance)}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Grafik Pengeluaran per Kategori & Pemasukan vs Pengeluaran */}
      <section
        aria-label="Grafik keuangan"
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Pengeluaran per Kategori
            </h2>
            <span className="text-[11px] text-slate-500">
              Klik irisan untuk detail
            </span>
          </div>
          {breakdown.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Belum ada data pengeluaran.
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="45%"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={3}
                    onClick={(entry) => {
                      if (entry?.category_id) {
                        navigate(`/records?category_id=${entry.category_id}`);
                      }
                    }}
                    className="cursor-pointer"
                    label={({ category, percent }) =>
                      `${category} (${Math.round((percent || 0) * 100)}%)`
                    }
                  >
                    {breakdown.map((entry, idx) => (
                      <Cell
                        key={entry.category}
                        fill={
                          entry.color || PIE_COLORS[idx % PIE_COLORS.length]
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatRupiah(value)} />
                  <Legend verticalAlign="bottom" height={32} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Pemasukan vs Pengeluaran
          </h2>
          {monthly.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Belum ada data arus kas bulanan.
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthly}
                  margin={{ top: 10, right: 16, left: 10, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    vertical={false}
                  />
                  <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                  <YAxis
                    tickFormatter={formatCompactRupiah}
                    tick={{ fontSize: 12 }}
                    width={82}
                  />
                  <Tooltip formatter={(value) => formatRupiah(value)} />
                  <Legend />
                  <Bar
                    dataKey="income"
                    name="Pemasukan"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={56}
                  />
                  <Bar
                    dataKey="expense"
                    name="Pengeluaran"
                    fill="#ef4444"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Ringkasan Budget & Transaksi Berulang Mendatang */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Ringkasan Budget
            </h2>
            <Link
              to="/budgets"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <span>Kelola</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          {!budgetSummary || !budgetSummary.budgets?.length ? (
            <p className="text-sm text-slate-500">
              Belum ada budget. Buat budget agar pengeluaran lebih terkontrol.
            </p>
          ) : (
            <div className="space-y-3">
              {budgetSummary.budgets.slice(0, 4).map(({ budget, progress }) => (
                <div key={budget.id} className="space-y-1 text-xs">
                  <div className="flex justify-between font-medium">
                    <span>
                      {budget.name} ({budget.category?.name})
                    </span>
                    <span
                      className={
                        progress.percentage >= 100
                          ? "text-red-600 font-semibold"
                          : progress.percentage >= 80
                            ? "text-amber-600 font-semibold"
                            : ""
                      }
                    >
                      {formatRupiah(progress.spent)} /{" "}
                      {formatRupiah(budget.amount)} ({progress.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={`h-2 rounded-full ${
                        progress.percentage >= 100
                          ? "bg-red-500"
                          : progress.percentage >= 80
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.max(0, progress.percentage))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Transaksi Berulang Aktif
            </h2>
            <Link
              to="/recurring"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <span>Kelola</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          {!recurringList.length ? (
            <p className="text-sm text-slate-500">
              Belum ada jadwal transaksi berulang aktif.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-700">
              {recurringList.map((r) => (
                <li
                  key={r.id}
                  className="py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {r.description || r.category?.name}
                    </p>
                    <p className="text-slate-500">
                      {r.wallet?.name} · {r.frequency} · Berikutnya{" "}
                      {formatDate(r.next_execution_date)}
                    </p>
                  </div>
                  <span
                    className={`font-bold ${
                      r.type === "income"
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {r.type === "income" ? "+" : "-"}
                    {formatRupiah(r.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Daftar Transaksi Terbaru */}
      <section
        aria-label="Transaksi terbaru"
        className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Transaksi Terbaru
          </h2>
          <Link
            to="/records"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            <span>Lihat Semua</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Belum ada transaksi tercatat.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-700">
            {recent.map((tx) => {
              const meta = getTransactionMeta(tx);
              return (
                <li
                  key={tx.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">
                        {tx.description || tx.category?.name || "Transaksi"}
                      </p>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${meta.badgeClass}`}
                      >
                        {tx.category?.name || meta.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {formatDate(tx.transaction_date)}
                      {tx.wallet?.name ? ` • ${tx.wallet.name}` : ""}
                    </p>
                  </div>
                  <span className={`font-bold text-sm ${meta.colorClass}`}>
                    {meta.sign}
                    {formatRupiah(tx.amount)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
