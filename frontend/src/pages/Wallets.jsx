import { useEffect, useState } from "react";
import api from "../services/api";
import { formatRupiah } from "../utils/format";
import ConfirmModal from "../components/ConfirmModal";
import AppIcon from "../components/AppIcon";

const WALLET_TABS = [
  { value: "all", label: "Semua" },
  { value: "cash", label: "Tunai" },
  { value: "bank", label: "Bank" },
  { value: "e_wallet", label: "E-Wallet" },
  { value: "savings", label: "Tabungan" },
  { value: "payment", label: "Pembayaran" },
  { value: "investment", label: "Investasi" },
  { value: "other", label: "Lainnya" },
];

export default function Wallets({ showToast }) {
  const [wallets, setWallets] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    name: "",
    type: "cash",
    initial_balance: "",
    color: "#10b981",
    icon: "💳",
  });

  const [transfer, setTransfer] = useState({
    source_wallet_id: "",
    destination_wallet_id: "",
    amount: "",
    description: "",
  });

  const fetchWallets = async () => {
    setLoading(true);
    try {
      const res = await api.get("/wallets", { params: { per_page: 100 } });
      setWallets(res.data.data?.items || []);
    } catch {
      showToast("Gagal memuat daftar dompet.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallets();
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (!editingId) {
      setForm((prev) => ({ ...prev, type: tab === "all" ? "cash" : tab }));
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      type: activeTab === "all" ? "cash" : activeTab,
      initial_balance: "",
      color: "#10b981",
      icon: "💳",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/wallets/${editingId}`, {
          ...form,
          initial_balance: Number(form.initial_balance),
        });
        showToast("Dompet berhasil diperbarui.", "success");
      } else {
        await api.post("/wallets", {
          ...form,
          initial_balance: Number(form.initial_balance) || 0,
        });
        showToast("Dompet berhasil ditambahkan.", "success");
      }
      resetForm();
      fetchWallets();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Gagal menyimpan dompet.",
        "error",
      );
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (transfer.source_wallet_id === transfer.destination_wallet_id) {
      showToast("Dompet asal dan tujuan tidak boleh sama.", "error");
      return;
    }
    try {
      await api.post("/transfers", {
        source_wallet_id: Number(transfer.source_wallet_id),
        destination_wallet_id: Number(transfer.destination_wallet_id),
        amount: Number(transfer.amount),
        description: transfer.description,
        transfer_date: new Date().toISOString().slice(0, 19).replace("T", " "),
      });
      showToast("Transfer antar dompet berhasil.", "success");
      setTransfer({
        source_wallet_id: "",
        destination_wallet_id: "",
        amount: "",
        description: "",
      });
      fetchWallets();
    } catch (err) {
      showToast(err.response?.data?.message || "Transfer gagal.", "error");
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/wallets/${deleteTarget.id}`);
      showToast("Dompet berhasil dihapus/diarsipkan.", "success");
      setDeleteTarget(null);
      fetchWallets();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Gagal menghapus dompet.",
        "error",
      );
    }
  };

  const filtered = wallets.filter((w) => {
    const matchTab = activeTab === "all" || w.type === activeTab;
    const matchSearch = w.name.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Manajemen Dompet (Wallets)</h1>

      {/* Tabs & Search */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter tipe dompet"
        >
          {WALLET_TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={activeTab === t.value}
              onClick={() => handleTabChange(t.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                activeTab === t.value
                  ? "bg-emerald-700 text-white"
                  : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label="Cari dompet"
          placeholder="Cari nama dompet..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm"
        />
      </div>

      {/* Daftar Dompet */}
      {loading ? (
        <p className="text-sm text-slate-500">Memuat dompet...</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-slate-500">
          Belum ada dompet pada kategori ini.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((w) => (
            <article
              key={w.id}
              className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow border-l-4"
              style={{ borderLeftColor: w.color || "#10b981" }}
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs uppercase text-slate-500 dark:text-slate-400">
                    {w.type}
                  </span>
                  <h2 className="text-lg font-semibold">
                    <AppIcon name={w.icon || "wallet"} size={18} /> {w.name}
                  </h2>
                </div>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(w.id);
                      setForm({
                        name: w.name,
                        type: w.type,
                        initial_balance: w.initial_balance,
                        color: w.color || "#10b981",
                        icon: w.icon || "💳",
                      });
                    }}
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(w)}
                    className="text-red-600 dark:text-red-400 hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              </div>
              <p className="mt-3 text-xl font-bold text-emerald-700 dark:text-emerald-400 dark:text-emerald-400">
                {formatRupiah(w.current_balance ?? w.initial_balance)}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Form Tambah/Edit Dompet & Transfer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow space-y-3"
        >
          <h2 className="font-bold text-lg">
            {editingId ? "Edit Dompet" : "Tambah Dompet Baru"}
          </h2>
          <div>
            <label htmlFor="w-name" className="block text-xs font-medium mb-1">
              Nama Dompet
            </label>
            <input
              id="w-name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="w-type"
                className="block text-xs font-medium mb-1"
              >
                Tipe
              </label>
              <select
                id="w-type"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
              >
                {WALLET_TABS.filter((t) => t.value !== "all").map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="w-balance"
                className="block text-xs font-medium mb-1"
              >
                Saldo Awal (IDR)
              </label>
              <input
                id="w-balance"
                type="number"
                min="0"
                required
                value={form.initial_balance}
                onChange={(e) =>
                  setForm({ ...form, initial_balance: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="w-icon"
                className="block text-xs font-medium mb-1"
              >
                Ikon / Emoji
              </label>
              <input
                id="w-icon"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="w-color"
                className="block text-xs font-medium mb-1"
              >
                Warna
              </label>
              <input
                id="w-color"
                type="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-600"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              {editingId ? "Simpan Perubahan" : "Tambah Dompet"}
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

        {/* Form Transfer Antar Dompet */}
        <form
          onSubmit={handleTransfer}
          className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow space-y-3"
        >
          <h2 className="font-bold text-lg">Transfer Antar Dompet</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="t-src" className="block text-xs font-medium mb-1">
                Dompet Asal
              </label>
              <select
                id="t-src"
                required
                value={transfer.source_wallet_id}
                onChange={(e) =>
                  setTransfer({ ...transfer, source_wallet_id: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
              >
                <option value="">Pilih asal...</option>
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="t-dst" className="block text-xs font-medium mb-1">
                Dompet Tujuan
              </label>
              <select
                id="t-dst"
                required
                value={transfer.destination_wallet_id}
                onChange={(e) =>
                  setTransfer({
                    ...transfer,
                    destination_wallet_id: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm"
              >
                <option value="">Pilih tujuan...</option>
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label
              htmlFor="t-amount"
              className="block text-xs font-medium mb-1"
            >
              Nominal (IDR)
            </label>
            <input
              id="t-amount"
              type="number"
              min="1"
              required
              value={transfer.amount}
              onChange={(e) =>
                setTransfer({ ...transfer, amount: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="t-desc" className="block text-xs font-medium mb-1">
              Keterangan
            </label>
            <input
              id="t-desc"
              value={transfer.description}
              onChange={(e) =>
                setTransfer({ ...transfer, description: e.target.value })
              }
              placeholder="Misal: Top up e-wallet"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            Transfer Sekarang
          </button>
        </form>
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Hapus Dompet"
        message={`Yakin ingin menghapus/mengarsipkan dompet "${deleteTarget?.name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
