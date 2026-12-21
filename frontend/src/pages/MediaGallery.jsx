import { useEffect, useState } from "react";
import api from "../services/api";
import { formatDate } from "../utils/format";
import ConfirmModal from "../components/ConfirmModal";

export default function MediaGallery({ showToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await api.get("/media", { params: { per_page: 100 } });
      setItems(res.data.data?.items || res.data.data || []);
    } catch {
      showToast("Gagal memuat galeri struk.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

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
      {loading ? (
        <p className="text-sm text-slate-500">Memuat media...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-slate-500">Belum ada foto struk yang diunggah.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((m) => (
            <figure key={m.id} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow">
              <img
                src={m.url || m.file_path}
                alt={`Foto struk ${m.file_name}`}
                loading="lazy"
                className="w-full h-48 object-cover bg-slate-200 dark:bg-slate-700"
              />
              <figcaption className="p-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold truncate max-w-[180px]">{m.file_name}</p>
                  <p className="text-slate-500">{formatDate(m.created_at)}</p>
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