import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import ConfirmModal from "../components/ConfirmModal";
import AppIcon, { ICONS } from "../components/AppIcon";
import { formatDate, formatRupiah } from "../utils/format";

const EMPTY_FORM = {
  name: "",
  type: "expense",
  icon: "utensils",
  color: "#ef4444",
  description: "",
};

const listOf = (res) => {
  const d = res?.data?.data;
  return Array.isArray(d) ? d : d?.items || d?.data || [];
};

export default function Categories({ showToast }) {
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // Category Detail Modal state
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailTx, setDetailTx] = useState([]);
  const [detailBudgets, setDetailBudgets] = useState([]);
  const [detailRecurring, setDetailRecurring] = useState([]);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const [catRes, bdgRes] = await Promise.all([
        api.get("/categories", { params: { per_page: 100 } }),
        api.get("/budgets/summary").catch(() => null),
      ]);
      setCategories(listOf(catRes));
      setBudgets(bdgRes?.data?.data?.budgets || []);
    } catch {
      showToast("Gagal memuat kategori.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openDetail = async (category) => {
    setSelected(category);
    setDetailLoading(true);
    setDetailTx([]);
    setDetailBudgets([]);
    setDetailRecurring([]);
    try {
      const [txRes, recRes, bdgRes] = await Promise.all([
        api.get("/transactions", {
          params: { category_id: category.id, per_page: 10 },
        }),
        api.get("/recurring-transactions", { params: { per_page: 100 } }),
        api.get("/budgets/summary").catch(() => null),
      ]);
      setDetailTx(listOf(txRes));
      setDetailRecurring(
        listOf(recRes).filter(
          (r) => Number(r.category?.id) === Number(category.id),
        ),
      );
      const bdgItems = bdgRes?.data?.data?.budgets || budgets;
      setDetailBudgets(
        bdgItems.filter(
          (item) =>
            Number(item.budget?.category?.id ?? item.budget?.category_id) ===
            Number(category.id),
        ),
      );
    } catch {
      showToast("Gagal memuat detail kategori.", "error");
    } finally {
      setDetailLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        showToast("Kategori diperbarui.", "success");
      } else {
        await api.post("/categories", form);
        showToast("Kategori ditambahkan.", "success");
      }
      resetForm();
      fetchCategories();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Gagal menyimpan kategori.",
        "error",
      );
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/categories/${deleteTarget.id}`);
      showToast("Kategori dihapus.", "success");
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      fetchCategories();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Gagal menghapus kategori.",
        "error",
      );
    }
  };

  const visibleCategories = categories.filter(
    (c) => filterType === "all" || c.type === filterType,
  );

  const getCategoryBudget = (catId) =>
    budgets.find(
      (b) =>
        Number(b.budget?.category?.id ?? b.budget?.category_id) ===
        Number(catId),
    );

  const detailTotal = detailTx.reduce(
    (sum, t) => sum + (Number(t.amount) || 0),
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            Kategori Pemasukan & Pengeluaran
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Klik kartu kategori untuk melihat transaksi, budget, dan transaksi
            berulang yang terkait.
          </p>
        </div>
        <div
          className="flex gap-2"
          role="tablist"
          aria-label="Filter jenis kategori"
        >
          {[
            { value: "all", label: "Semua" },
            { value: "expense", label: "Pengeluaran" },
            { value: "income", label: "Pemasukan" },
          ].map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={filterType === t.value}
              onClick={() => setFilterType(t.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                filterType === t.value
                  ? "bg-emerald-700 text-white"
                  : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div className="lg:col-span-2">
            <label htmlFor="c-name" className="block text-xs font-medium mb-1">
              Nama Kategori
            </label>
            <input
              id="c-name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Makan, Transport, Gaji..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="c-type" className="block text-xs font-medium mb-1">
              Jenis
            </label>
            <select
              id="c-type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
            >
              <option value="expense">Pengeluaran (Expense)</option>
              <option value="income">Pemasukan (Income)</option>
            </select>
          </div>
          <div>
            <label htmlFor="c-icon" className="block text-xs font-medium mb-1">
              Ikon
            </label>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700">
                <AppIcon name={form.icon} color={form.color} size={18} />
              </span>
              <select
                id="c-icon"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-2 py-2 text-sm"
              >
                {!ICONS[form.icon] && (
                  <option value={form.icon}>{form.icon || "Tanpa ikon"}</option>
                )}
                {Object.keys(ICONS).map((key) => (
                  <option key={key} value={key}>
                    {key}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="c-color" className="block text-xs font-medium mb-1">
              Warna
            </label>
            <input
              id="c-color"
              type="color"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent"
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label htmlFor="c-desc" className="block text-xs font-medium mb-1">
              Deskripsi (Opsional)
            </label>
            <input
              id="c-desc"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Catatan singkat tentang kategori ini..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              type="submit"
              className="flex-1 sm:flex-none bg-emerald-700 hover:bg-emerald-800 text-white py-2 px-5 rounded-lg text-sm font-medium"
            >
              {editingId ? "Update" : "Tambah"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-600 text-sm"
              >
                Batal
              </button>
            )}
          </div>
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-slate-500">Memuat kategori...</p>
      ) : visibleCategories.length === 0 ? (
        <p className="text-sm text-slate-500">
          Belum ada kategori pada filter ini.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleCategories.map((c) => {
            const bdg = getCategoryBudget(c.id);
            const pct = bdg?.progress?.percentage ?? null;
            return (
              <article
                key={c.id}
                role="button"
                tabIndex={0}
                onClick={() => openDetail(c)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openDetail(c);
                  }
                }}
                className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow hover:shadow-md transition-shadow cursor-pointer border-l-4 space-y-2"
                style={{ borderLeftColor: c.color || "#10b981" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 shrink-0">
                      <AppIcon name={c.icon} color={c.color} size={20} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{c.name}</p>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-medium ${
                            c.type === "income"
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {c.type === "income" ? "Pemasukan" : "Pengeluaran"}
                        </span>
                        {c.is_system && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                            Sistem
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {!c.is_system && (
                    <div
                      className="flex gap-2 text-xs shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(c.id);
                          setForm({
                            name: c.name,
                            type: c.type,
                            icon: c.icon || "utensils",
                            color: c.color || "#10b981",
                            description: c.description || "",
                          });
                        }}
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        className="text-red-600 dark:text-red-400 hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  )}
                </div>

                {c.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {c.description}
                  </p>
                )}

                {pct !== null && (
                  <div className="pt-1 space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Budget aktif</span>
                      <span
                        className={
                          pct >= 100
                            ? "text-red-600 font-semibold"
                            : pct >= 80
                              ? "text-amber-600 font-semibold"
                              : "text-emerald-700 dark:text-emerald-400"
                        }
                      >
                        {pct}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className={`h-1.5 rounded-full ${
                          pct >= 100
                            ? "bg-red-500"
                            : pct >= 80
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                      />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Detail Kategori */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="p-3 rounded-xl bg-slate-100 dark:bg-slate-700">
                  <AppIcon
                    name={selected.icon}
                    color={selected.color}
                    size={28}
                  />
                </span>
                <div>
                  <h2 className="text-xl font-bold">{selected.name}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selected.type === "income"
                      ? "Kategori Pemasukan"
                      : "Kategori Pengeluaran"}{" "}
                    {selected.is_system ? "· Sistem" : "· Kustom"}
                  </p>
                  {selected.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {selected.description}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-sm px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                Tutup
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to={`/records?category_id=${selected.id}`}
                className="bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-2 rounded-lg text-xs font-medium"
              >
                Lihat Semua Transaksi
              </Link>
              {selected.type === "expense" && (
                <Link
                  to={`/budgets?category_id=${selected.id}`}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-medium"
                >
                  Atur Budget Kategori
                </Link>
              )}
              <Link
                to={`/recurring?category_id=${selected.id}&type=${selected.type}`}
                className="bg-slate-700 hover:bg-slate-800 text-white px-3 py-2 rounded-lg text-xs font-medium"
              >
                Buat Transaksi Berulang
              </Link>
            </div>

            {detailLoading ? (
              <p className="text-sm text-slate-500">Memuat data terkait...</p>
            ) : (
              <>
                {detailBudgets.length > 0 && (
                  <section className="space-y-2">
                    <h3 className="font-semibold text-sm">Budget Terkait</h3>
                    {detailBudgets.map(({ budget, progress }) => (
                      <div
                        key={budget.id}
                        className="p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 space-y-1 text-xs"
                      >
                        <div className="flex justify-between font-medium">
                          <span>{budget.name}</span>
                          <span>
                            {formatRupiah(progress.spent)} /{" "}
                            {formatRupiah(budget.amount)} ({progress.percentage}
                            %)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-600">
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
                  </section>
                )}

                {detailRecurring.length > 0 && (
                  <section className="space-y-2">
                    <h3 className="font-semibold text-sm">
                      Transaksi Berulang Terkait ({detailRecurring.length})
                    </h3>
                    <div className="space-y-1.5">
                      {detailRecurring.map((r) => (
                        <div
                          key={r.id}
                          className="p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 flex justify-between items-center text-xs"
                        >
                          <div>
                            <p className="font-medium">
                              {r.description || selected.name}
                            </p>
                            <p className="text-slate-500">
                              {r.wallet?.name} · {r.frequency} ·{" "}
                              {r.is_active
                                ? `Berikutnya ${formatDate(r.next_execution_date)}`
                                : "Dijeda"}
                            </p>
                          </div>
                          <span className="font-bold">
                            {formatRupiah(r.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <section className="space-y-2">
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-sm">
                      Transaksi Terbaru ({detailTx.length})
                    </h3>
                    {detailTx.length > 0 && (
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Total 10 terbaru: {formatRupiah(detailTotal)}
                      </span>
                    )}
                  </div>
                  {detailTx.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Belum ada transaksi di kategori ini.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                      {detailTx.map((tx) => (
                        <li
                          key={tx.id}
                          className="py-2 flex justify-between items-center text-xs"
                        >
                          <div>
                            <p className="font-medium">
                              {tx.description || selected.name}
                            </p>
                            <p className="text-slate-500">
                              {formatDate(tx.transaction_date)} ·{" "}
                              {tx.wallet?.name || `Wallet #${tx.wallet_id}`}
                            </p>
                          </div>
                          <span
                            className={`font-bold ${
                              tx.type === "income"
                                ? "text-emerald-700 dark:text-emerald-400"
                                : "text-red-600 dark:text-red-400"
                            }`}
                          >
                            {tx.type === "income" ? "+" : "-"}
                            {formatRupiah(tx.amount)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Hapus Kategori"
        message={`Hapus kategori "${deleteTarget?.name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
