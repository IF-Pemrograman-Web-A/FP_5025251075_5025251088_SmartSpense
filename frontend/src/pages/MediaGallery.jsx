import { useEffect, useState } from "react";
import api from "../services/api";
import { formatDate } from "../utils/format";
import ConfirmModal from "../components/ConfirmModal";

export default function MediaGallery({ showToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({});
  const [opts, setOpts] = useState({ wallet_id: [], category_id: [] });
  const [deleteTarget, setDeleteTarget] = useState(null);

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
    Promise.all(
      ["/wallets", "/categories"].map((u) =>
        api
          .get(u, { params: { per_page: 100 } })
          .then((r) => r.data.data?.items || r.data.data || []),
      ),
    )
      .then(([wallet_id, category_id]) => setOpts({ wallet_id, category_id }))
      .catch(() => {});
  }, []);

  const pick = (k, v) => setFilter({ ...filter, [k]: v || undefined });

  const confirmDelete = async () => {
    try {
      await api.delete(`/media/${deleteTarget.id}`);
      showToast("Foto struk dihapus.", "success");
      setDeleteTarget(null);
      fetchMedia();
    } catch {
      showToast("Gagal menghapus media.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Galeri Struk & Media</h1>
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow grid grid-cols-1 sm:grid-cols-4 gap-3">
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
              className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow"
            >
              <img
                src={m.url || m.file_path}
                alt={`Foto struk ${m.file_name}`}
                loading="lazy"
                className="w-full h-48 object-cover bg-slate-200 dark:bg-slate-700"
              />
              <figcaption className="p-3 flex items-center justify-between text-xs">
                <div>
                  <p
                    className="font-semibold truncate max-w-[180px]"
                    title={m.file_name}
                  >
                    {m.transaction?.description || "Foto struk"}
                  </p>
                  <p className="text-slate-500">{formatDate(m.created_at)}</p>
                  {m.transaction && (
                    <>
                      <p className="text-slate-500">
                        {m.transaction.wallet} · {m.transaction.category}
                      </p>
                      <p className="font-bold text-emerald-700 dark:text-emerald-400">
                        Rp{" "}
                        {Number(m.transaction.amount).toLocaleString("id-ID")}
                      </p>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(m)}
                  className="text-red-600 hover:underline"
                >
                  Hapus
                </button>
              </figcaption>
            </figure>
          ))}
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
