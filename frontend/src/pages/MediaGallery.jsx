import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { formatDate, formatRupiah, validateReceiptFile } from "../utils/format";
import ConfirmModal from "../components/ConfirmModal";

export default function MediaGallery({ showToast }) {
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    transaction_id: searchParams.get("transaction_id") || undefined,
  });
  const [opts, setOpts] = useState({ wallet_id: [], category_id: [] });
  const [transactions, setTransactions] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selected, setSelected] = useState(null);

  // Upload standalone state
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTxId, setUploadTxId] = useState("");
  const [uploading, setUploading] = useState(false);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await api.get("/media", {
        params: { per_page: 100, ...filter },
      });
      setItems(res.data.data?.items || res.data.data || []);
    } catch {
      showToast("Gagal memuat galeri struk.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, [filter]);

  useEffect(() => {
    Promise.all([
      api
        .get("/wallets", { params: { per_page: 100 } })
        .then((r) => r.data.data?.items || r.data.data || []),
      api
        .get("/categories", { params: { per_page: 100 } })
        .then((r) => r.data.data?.items || r.data.data || []),
      api
        .get("/transactions", { params: { per_page: 50 } })
        .then((r) => r.data.data?.items || r.data.data || []),
    ])
      .then(([wallet_id, category_id, txs]) => {
        setOpts({ wallet_id, category_id });
        setTransactions(txs);
      })
      .catch(() => {});
  }, []);

  const pick = (k, v) => setFilter({ ...filter, [k]: v || undefined });

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      if (uploadTxId) fd.append("transaction_id", uploadTxId);
      await api.post("/media", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      showToast("Foto struk berhasil diunggah.", "success");
      setUploadFile(null);
      setUploadTxId("");
      e.target.reset();
      fetchMedia();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Gagal mengunggah media.",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleReplace = async (mediaId, file) => {
    if (!file) return;
    const err = validateReceiptFile(file);
    if (err) return showToast(err, "error");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post(`/media/${mediaId}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      showToast("File struk berhasil diganti.", "success");
      setSelected(res.data.data || null);
      fetchMedia();
    } catch (e) {
      showToast(e.response?.data?.message || "Gagal mengganti file.", "error");
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/media/${deleteTarget.id}`);
      showToast("Foto struk dihapus.", "success");
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      fetchMedia();
    } catch {
      showToast("Gagal menghapus media.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Galeri Struk & Media</h1>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
      >
        <div>
          <label htmlFor="m-file" className="block text-xs font-medium mb-1">
            Unggah Foto Struk (maks 5MB)
          </label>
          <input
            id="m-file"
            type="file"
            required
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return setUploadFile(null);
              const err = validateReceiptFile(f);
              if (err) {
                showToast(err, "error");
                e.target.value = "";
                return;
              }
              setUploadFile(f);
            }}
            className="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700"
          />
        </div>
        <div>
          <label htmlFor="m-tx" className="block text-xs font-medium mb-1">
            Tautkan ke Transaksi (Opsional)
          </label>
          <select
            id="m-tx"
            value={uploadTxId}
            onChange={(e) => setUploadTxId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
          >
            <option value="">Tanpa tautan transaksi</option>
            {transactions.map((t) => (
              <option key={t.id} value={t.id}>
                {formatDate(t.transaction_date)} ·{" "}
                {t.description || t.category?.name || t.type} (
                {formatRupiah(t.amount)})
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white py-2 px-4 rounded-lg text-sm font-medium"
        >
          {uploading ? "Mengunggah..." : "Unggah Struk"}
        </button>
      </form>

      {/* Filter */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow grid grid-cols-1 sm:grid-cols-5 gap-3">
        {Object.entries(opts).map(([k, a]) => (
          <select
            key={k}
            aria-label={k}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
            onChange={(e) => pick(k, e.target.value)}
          >
            <option value="">
              {k === "wallet_id" ? "Semua wallet" : "Semua kategori"}
            </option>
            {a.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        ))}
        <select
          aria-label="Filter jenis transaksi"
          className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
          onChange={(e) => pick("type", e.target.value)}
        >
          <option value="">Semua jenis</option>
          <option value="expense">Pengeluaran</option>
          <option value="income">Pemasukan</option>
          <option value="transfer">Transfer</option>
          <option value="adjustment">Penyesuaian</option>
        </select>
        {["start_date", "end_date"].map((k) => (
          <input
            key={k}
            type="date"
            aria-label={k}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
            onChange={(e) => pick(k, e.target.value)}
          />
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Memuat media...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-slate-500">
          Belum ada foto struk yang diunggah.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((m) => (
            <figure
              key={m.id}
              className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow hover:shadow-md transition-shadow"
            >
              <button
                type="button"
                className="block w-full"
                onClick={() => setSelected(m)}
              >
                <img
                  src={m.url || m.file_path}
                  alt={`Foto struk ${m.file_name}`}
                  loading="lazy"
                  className="w-full h-48 object-cover bg-slate-200 dark:bg-slate-700"
                />
              </button>
              <figcaption className="p-3 flex items-center justify-between text-xs">
                <div className="min-w-0">
                  <p
                    className="font-semibold truncate max-w-[180px]"
                    title={m.file_name}
                  >
                    {m.transaction?.description || m.file_name || "Foto struk"}
                  </p>
                  <p className="text-slate-500">{formatDate(m.created_at)}</p>
                  {m.transaction && (
                    <>
                      <p className="text-slate-500 truncate">
                        {m.transaction.wallet} · {m.transaction.category}
                      </p>
                      <p className="font-bold text-emerald-700 dark:text-emerald-400">
                        {formatRupiah(m.transaction.amount)}
                      </p>
                    </>
                  )}
                </div>
                <div className="flex flex-col gap-1 items-end shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelected(m)}
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Detail
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(m)}
                    className="text-red-600 hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {/* Media Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-lg truncate pr-4">
                {selected.file_name}
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-sm px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-600"
              >
                Tutup
              </button>
            </div>
            <img
              src={selected.url || selected.file_path}
              alt={selected.file_name}
              className="w-full max-h-96 object-contain rounded-lg bg-slate-100 dark:bg-slate-900"
            />
            <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
              <p>Diunggah: {formatDate(selected.created_at)}</p>
              {selected.transaction && (
                <>
                  <p>
                    Transaksi:{" "}
                    <strong>
                      {selected.transaction.description ||
                        selected.transaction.category}
                    </strong>
                  </p>
                  <p>
                    Nominal: {formatRupiah(selected.transaction.amount)} ·{" "}
                    {selected.transaction.wallet} ·{" "}
                    {selected.transaction.category}
                  </p>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
              {selected.transaction?.id && (
                <Link
                  to={`/records?highlight=${selected.transaction.id}`}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-2 rounded-lg text-xs font-medium"
                >
                  Lihat Transaksi Terkait
                </Link>
              )}
              <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-medium">
                Ganti File
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    handleReplace(selected.id, e.target.files?.[0])
                  }
                />
              </label>
              <button
                type="button"
                onClick={() => setDeleteTarget(selected)}
                className="text-xs text-red-600 hover:underline ml-auto"
              >
                Hapus Foto
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Hapus Foto Struk"
        message={`Hapus file "${deleteTarget?.file_name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
