import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";
import api from "../services/api";
import { formatDate, formatRupiah } from "../utils/format";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function Dashboard({ showToast }) {
  const [summary, setSummary] = useState({ total_balance: 0, total_income: 0, total_expense: 0 });
  const [expenseByCat, setExpenseByCat] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [sumRes, expRes, barRes, recRes] = await Promise.all([
          api.get("/dashboard/summary"),
          api.get("/dashboard/expense-breakdown"),
          api.get("/dashboard/income-expense"),
          api.get("/dashboard/recent-transactions"),
        ]);
        setSummary(sumRes.data.data || sumRes.data || {});
        setExpenseByCat(expRes.data.data || expRes.data || []);
        setMonthly(barRes.data.data || barRes.data || []);
        setRecent(recRes.data.data || recRes.data || []);
      } catch {
        showToast("Sebagian data dashboard gagal dimuat.", "error");
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Memuat ringkasan keuangan...</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard SmartSpense</h1>
        <Link
          to="/records"
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          + Tambah Transaksi
        </Link>
      </div>

      {/* 3 Kartu Angka Utama */}
      <section aria-label="Ringkasan saldo" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Saldo</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {formatRupiah(summary.total_balance)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Pemasukan</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {formatRupiah(summary.total_income)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Pengeluaran</p>
          <p className="mt-1 text-2xl font-bold text-red-500">
            {formatRupiah(summary.total_expense)}
          </p>
        </div>
      </section>

      {/* Grafik Pengeluaran per Kategori & Perbandingan Bulanan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow">
          <h2 className="font-bold mb-4">Pengeluaran per Kategori</h2>
          {expenseByCat.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada data pengeluaran.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={expenseByCat} dataKey="total" nameKey="category" outerRadius={90} label>
                    {expenseByCat.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatRupiah(val)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow">
          <h2 className="font-bold mb-4">Pemasukan vs Pengeluaran</h2>
          {monthly.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada data bulanan.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip formatter={(val) => formatRupiah(val)} />
                  <Legend />
                  <Bar dataKey="income" name="Pemasukan" fill="#10b981" />
                  <Bar dataKey="expense" name="Pengeluaran" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Transaksi Terbaru */}
      <section className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow">
        <h2 className="font-bold mb-3">Transaksi Terbaru</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada transaksi tercatat.</p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {recent.map((tx) => (
              <li key={tx.id} className="py-3 flex justify-between items-center text-sm">
                <div>
                  <p className="font-medium">{tx.description || tx.category?.name}</p>
                  <p className="text-xs text-slate-500">{formatDate(tx.transaction_date)}</p>
                </div>
                <span className={`font-semibold ${tx.type === "income" ? "text-emerald-600" : "text-red-500"}`}>
                  {tx.type === "income" ? "+" : "-"}{formatRupiah(tx.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}