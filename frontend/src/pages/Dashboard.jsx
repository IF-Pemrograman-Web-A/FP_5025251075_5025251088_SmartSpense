import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
} from "lucide-react";
import api from "../services/api";
import { formatDate, formatRupiah } from "../utils/format";

const PIE_COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];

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
  const [summary, setSummary] = useState({
    total_balance: 0,
    total_income: 0,
    total_expense: 0,
  });
  const [breakdown, setBreakdown] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const [sumRes, brkRes, monRes, recRes] = await Promise.all([
          api.get("/dashboard/summary"),
          api.get("/dashboard/expense-breakdown"),
          api.get("/dashboard/income-expense"),
          api.get("/dashboard/recent-transactions", { params: { limit: 5 } }),
        ]);

        setSummary(
          sumRes.data.data || {
            total_balance: 0,
            total_income: 0,
            total_expense: 0,
          },
        );
        setBreakdown(brkRes.data.data || []);
        setMonthly(monRes.data.data || []);
        setRecent(recRes.data.data || []);
      } catch {
        showToast("Gagal memuat data dashboard.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Dashboard SmartSpense
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Ringkasan saldo, arus kas, dan aktivitas transaksi terbaru Anda.
          </p>
        </div>
        <Link
          to="/records"
          className="inline-flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus size={16} aria-hidden="true" />
          <span>Tambah Transaksi</span>
        </Link>
      </div>

      {/* Kartu Ringkasan Angka */}
      <section
        aria-label="Ringkasan keuangan"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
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
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {formatRupiah(summary.total_balance)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Gabungan seluruh dompet aktif
          </p>
        </article>

        <article className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Total Pemasukan
            </span>
            <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
              <TrendingUp size={18} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatRupiah(summary.total_income)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Akumulasi seluruh pemasukan
          </p>
        </article>

        <article className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Total Pengeluaran
            </span>
            <span className="p-2 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400">
              <TrendingDown size={18} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-red-600 dark:text-red-400">
            {formatRupiah(summary.total_expense)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Akumulasi seluruh pengeluaran
          </p>
        </article>
      </section>

      {/* Grafik Pengeluaran per Kategori & Pemasukan vs Pengeluaran */}
      <section
        aria-label="Grafik keuangan"
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Pengeluaran per Kategori
          </h2>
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
                    label={({ category, percent }) =>
                      `${category} (${Math.round((percent || 0) * 100)}%)`
                    }
                  >
                    {breakdown.map((entry, idx) => (
                      <Cell
                        key={entry.category}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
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
