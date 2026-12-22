import { useEffect, useState } from "react";
import api from "../services/api";
import ConfirmModal from "../components/ConfirmModal";
import AppIcon, { ICONS } from "../components/AppIcon";

export default function Categories({ showToast }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    name: "",
    type: "expense",
    icon: "utensils",
    color: "#ef4444",
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get("/categories", { params: { per_page: 100 } });
      setCategories(res.data.data?.items || []);
    } catch {
      showToast("Gagal memuat kategori.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: "", type: "expense", icon: "utensils", color: "#ef4444" });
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
      setDeleteTarget(null);
      fetchCategories();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Gagal menghapus kategori.",
        "error",
      );
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Kategori Pemasukan & Pengeluaran</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
      >
        <div className="sm:col-span-2">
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
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div>
          <label htmlFor="c-icon" className="block text-xs font-medium mb-1">
            Ikon
          </label>
          <select
            id="c-icon"
            value={form.icon}
            onChange={(e) => setForm({ ...form, icon: e.target.value })}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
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
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white py-2 px-4 rounded-lg text-sm font-medium"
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
      </form>

      {loading ? (
        <p className="text-sm text-slate-500">Memuat kategori...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((c) => (
            <div
              key={c.id}
              className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">
                  <AppIcon name={c.icon} color={c.color} />
                </span>
                <div>
                  <p className="font-semibold">{c.name}</p>
                  <span
                    className={`text-xs font-medium ${c.type === "income" ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
                  >
                    {c.type}
                  </span>
                </div>
              </div>
              {c.is_system ? (
                <span className="text-xs px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                  Sistem
                </span>
              ) : (
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(c.id);
                      setForm({
                        name: c.name,
                        type: c.type,
                        icon: c.icon || "",
                        color: c.color || "#10b981",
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
          ))}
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
