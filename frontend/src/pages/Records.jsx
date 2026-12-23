import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { formatDate, formatRupiah, validateReceiptFile } from "../utils/format";
import { queueOfflineTransaction } from "../services/offlineDb";
import ConfirmModal from "../components/ConfirmModal";

export default function Records({ showToast }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const highlightId = searchParams.get("highlight");

  const [records, setRecords] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [receiptFile, setReceiptFile] = useState(null);

  const [filters, setFilters] = useState({
    wallet_id: searchParams.get("wallet_id") || "",
    category_id: searchParams.get("category_id") || "",
    type: searchParams.get("type") || "",
    start_date: searchParams.get("start_date") || "",
    end_date: searchParams.get("end_date") || "",
    min_amount: "",
    max_amount: "",
    sort: "newest",
    search: "",
  });

  const [form, setForm] = useState({
    type: "expense",
    adjustment_direction: "increase",
    amount: "",
    wallet_id: "",
    category_id: "",
    transaction_date: new Date().toISOString().slice(0, 10),
    description: "",
  });

  const fetchMeta = async () => {
    try {
      const [wRes, cRes] = await Promise.all([
        api.get("/wallets", { params: { per_page: 100 } }),
        api.get("/categories", { params: { per_page: 100 } }),
      ]);
      setWallets(wRes.data.data?.items || []);
      setCategories(cRes.data.data?.items || []);
    } catch {
      /* ditangani saat offline */
    }
  };

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== ""),
      );
      const res = await api.get("/transactions", {
        params: { ...params, per_page: 100 },
      });
      setRecords(res.data.data?.items || []);
    } catch {
      showToast("Gagal memuat transaksi.", "error");
    } finally {
      setLoading(false);
    }
  };

  const [defaultWallet, setDefaultWallet] = useState("");
  useEffect(() => {
    api
      .get("/settings")
      .then((r) => setDefaultWallet(r.data.data?.default_wallet_id || ""))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (defaultWallet && !form.wallet_id)
      setForm((f) => ({ ...f, wallet_id: String(defaultWallet) }));
  }, [defaultWallet, form.wallet_id]);

  useEffect(() => {
    fetchMeta();
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchRecords, filters.search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [
    filters.wallet_id,
    filters.category_id,
    filters.type,
    filters.start_date,
    filters.end_date,
    filters.min_amount,
    filters.max_amount,
    filters.sort,
    filters.search,
  ]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return setReceiptFile(null);
    const err = validateReceiptFile(file);
    if (err) {
      showToast(err, "error");
      e.target.value = "";
      return;
    }
    setReceiptFile(file);
  };

  const resetForm = () => {
    setEditingId(null);
    setReceiptFile(null);
    setForm((prev) => ({
      ...prev,
      amount: "",
      description: "",
    }));
  };

  const resetFilters = () => {
    setFilters({
      wallet_id: "",
      category_id: "",
      type: "",
      start_date: "",
      end_date: "",
      min_amount: "",
      max_amount: "",
      sort: "newest",
      search: "",
    });
    setSearchParams({}, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isAdjustment = form.type === "adjustment";
    const payload = {
      type: form.type,
      amount: Number(form.amount),
      wallet_id: Number(form.wallet_id),
      category_id: isAdjustment ? null : Number(form.category_id),
      ...(isAdjustment
        ? { adjustment_direction: form.adjustment_direction }
        : {}),
      transaction_date: `${form.transaction_date} 12:00:00`,
      description: form.description || null,
    };

    if (!navigator.onLine) {
      await queueOfflineTransaction(payload);
      showToast(
        "Offline: Transaksi disimpan ke IndexedDB untuk disinkronkan.",
        "success",
      );
      resetForm();
      return;
    }

    try {
      let txId = editingId;
      if (editingId) {
        await api.put(`/transactions/${editingId}`, payload);
        showToast("Transaksi diperbarui.", "success");
      } else {
        const res = await api.post("/transactions", payload);
        txId = res.data.data?.id || res.data.id;
        showToast("Transaksi berhasil dicatat.", "success");
      }

      if (receiptFile && txId) {
        const fd = new FormData();
        fd.append("file", receiptFile);
        fd.append("transaction_id", txId);
        await api.post("/media", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      window.dispatchEvent(new CustomEvent("notifications-updated"));
      resetForm();
      fetchRecords();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Gagal menyimpan transaksi.",
        "error",
      );
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/transactions/${deleteTarget.id}`);
      showToast("Transaksi dihapus.", "success");
      setDeleteTarget(null);
      fetchRecords();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Gagal menghapus transaksi.",
        "error",
      );
    }
  };

  const getWalletName = (tx) =>
    tx.wallet?.name ||
    wallets.find((w) => w.id === tx.wallet_id)?.name ||
    `Wallet #${tx.wallet_id}`;

  const filteredCategories = categories.filter((c) => c.type === form.type);

  // Group records by date
  const grouped = records.reduce((acc, tx) => {
    const key = (tx.transaction_date || "").slice(0, 10) || "Tanpa Tanggal";
    if (!acc[key]) acc[key] = [];
    acc[key].push(tx);
    return acc;
  }, {});
  const hasActiveFilter = Object.entries(filters).some(
    ([k, v]) => k !== "sort" && v !== "",
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Catatan Transaksi (Records)</h1>

      {/* Form Tambah/Edit Transaksi */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow space-y-4"
      >
        <h2 className="font-bold text-lg">
          {editingId ? "Edit Transaksi" : "Tambah Transaksi"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label htmlFor="tx-type" className="block text-xs font-medium mb-1">
              Jenis
            </label>
            <select
              id="tx-type"
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value, category_id: "" })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
            >
              <option value="expense">Pengeluaran (Expense)</option>
              <option value="income">Pemasukan (Income)</option>
              <option value="adjustment">Penyesuaian Saldo (Adjustment)</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="tx-amount"
              className="block text-xs font-medium mb-1"
            >
              Nominal (IDR)
            </label>
            <input
              id="tx-amount"
              type="number"
              min="1"
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="tx-wallet"
              className="block text-xs font-medium mb-1"
            >
              Dompet
            </label>
            <select
              id="tx-wallet"
              required
              value={form.wallet_id}
              onChange={(e) => setForm({ ...form, wallet_id: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
            >
              <option value="">Pilih dompet...</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          {form.type === "adjustment" ? (
            <div>
              <label
                htmlFor="tx-adj-dir"
                className="block text-xs font-medium mb-1"
              >
                Arah Penyesuaian
              </label>
              <select
                id="tx-adj-dir"
                value={form.adjustment_direction}
                onChange={(e) =>
                  setForm({ ...form, adjustment_direction: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
              >
                <option value="increase">Tambah Saldo (+)</option>
                <option value="decrease">Kurangi Saldo (-)</option>
              </select>
            </div>
          ) : (
            <div>
              <label
                htmlFor="tx-category"
                className="block text-xs font-medium mb-1"
              >
                Kategori
              </label>
              <select
                id="tx-category"
                required
                value={form.category_id}
                onChange={(e) =>
                  setForm({ ...form, category_id: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
              >
                <option value="">Pilih kategori...</option>
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="tx-date" className="block text-xs font-medium mb-1">
              Tanggal
            </label>
            <input
              id="tx-date"
              type="date"
              required
              value={form.transaction_date}
              onChange={(e) =>
                setForm({ ...form, transaction_date: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="tx-receipt"
              className="block text-xs font-medium mb-1"
            >
              Foto Struk (Opsional, maks 5MB)
            </label>
            <input
              id="tx-receipt"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700"
            />
          </div>
        </div>

        <div>
          <label htmlFor="tx-desc" className="block text-xs font-medium mb-1">
            Keterangan
          </label>
          <input
            id="tx-desc"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Contoh: Makan siang di kantin"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2 rounded-lg text-sm font-semibold"
          >
            {editingId ? "Simpan Perubahan" : "Catat Transaksi"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm"
            >
              Batal
            </button>
          )}
        </div>
      </form>

      {/* Filter lengkap */}
      <section
        aria-label="Filter transaksi"
        className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="search"
            aria-label="Cari keterangan"
            placeholder="Cari keterangan, kategori, dompet..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
          />
          <select
            aria-label="Filter dompet"
            value={filters.wallet_id}
            onChange={(e) =>
              setFilters({ ...filters, wallet_id: e.target.value })
            }
            className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
          >
            <option value="">Semua Dompet</option>
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter kategori"
            value={filters.category_id}
            onChange={(e) =>
              setFilters({ ...filters, category_id: e.target.value })
            }
            className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
          >
            <option value="">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter jenis transaksi"
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
          >
            <option value="">Semua Jenis</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
            <option value="transfer">Transfer</option>
            <option value="adjustment">Adjustment</option>
          </select>
          <input
            type="date"
            aria-label="Tanggal mulai"
            value={filters.start_date}
            onChange={(e) =>
              setFilters({ ...filters, start_date: e.target.value })
            }
            className="rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
          />
          <input
            type="date"
            aria-label="Tanggal akhir"
            value={filters.end_date}
            onChange={(e) =>
              setFilters({ ...filters, end_date: e.target.value })
            }
            className="rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              aria-label="Nominal minimum"
              placeholder="Min Rp"
              value={filters.min_amount}
              onChange={(e) =>
                setFilters({ ...filters, min_amount: e.target.value })
              }
              className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-2 py-2 text-sm"
            />
            <input
              type="number"
              min="0"
              aria-label="Nominal maksimum"
              placeholder="Max Rp"
              value={filters.max_amount}
              onChange={(e) =>
                setFilters({ ...filters, max_amount: e.target.value })
              }
              className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-2 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <select
              aria-label="Urutkan"
              value={filters.sort}
              onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="largest">Nominal Terbesar</option>
              <option value="smallest">Nominal Terkecil</option>
            </select>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-xs"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Daftar Transaksi (dikelompokkan per tanggal) */}
      {loading ? (
        <p className="text-sm text-slate-500">Memuat riwayat transaksi...</p>
      ) : records.length === 0 ? (
        <p className="text-sm text-slate-500">
          Belum ada transaksi yang sesuai filter.
        </p>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([dateKey, items]) => (
            <section key={dateKey} className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {formatDate(dateKey)} ({items.length})
              </h3>
              {items.map((tx) => {
                const isPos =
                  tx.type === "income" ||
                  (tx.type === "adjustment" &&
                    tx.adjustment_direction === "increase");
                const isHighlighted = String(tx.id) === String(highlightId);
                return (
                  <article
                    key={tx.id}
                    className={`bg-white dark:bg-slate-800 rounded-xl p-4 shadow flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      isHighlighted ? "ring-2 ring-emerald-500" : ""
                    }`}
                  >
                    <div>
                      <p className="font-semibold flex items-center gap-2 flex-wrap">
                        <span>
                          {tx.description || tx.category?.name || "Transaksi"}
                        </span>
                        {tx.media?.length > 0 && (
                          <Link
                            to={`/media?transaction_id=${tx.id}`}
                            className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:underline"
                          >
                            {tx.media.length} Struk
                          </Link>
                        )}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {getWalletName(tx)} •{" "}
                        {tx.category?.name ||
                          (tx.type === "adjustment"
                            ? `Adjustment (${tx.adjustment_direction})`
                            : tx.type)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className={`font-bold ${
                          isPos
                            ? "text-emerald-700 dark:text-emerald-400"
                            : tx.type === "transfer"
                              ? "text-blue-700 dark:text-blue-400"
                              : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {isPos ? "+" : tx.type === "transfer" ? "" : "-"}
                        {formatRupiah(tx.amount)}
                      </span>
                      {tx.type !== "transfer" && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(tx.id);
                            setForm({
                              type: tx.type,
                              adjustment_direction:
                                tx.adjustment_direction || "increase",
                              amount: tx.amount,
                              wallet_id: String(tx.wallet_id),
                              category_id: tx.category_id
                                ? String(tx.category_id)
                                : "",
                              transaction_date: (
                                tx.transaction_date || ""
                              ).slice(0, 10),
                              description: tx.description || "",
                            });
                          }}
                          className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(tx)}
                        className="text-xs text-red-600 dark:text-red-400 hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          ))}
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Hapus Transaksi"
        message="Saldo dompet akan disesuaikan ulang. Yakin hapus transaksi ini?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
