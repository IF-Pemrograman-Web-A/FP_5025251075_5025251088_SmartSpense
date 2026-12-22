import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Onboarding({ showToast }) {
  const [balance, setBalance] = useState("0");
  const [saving, setSaving] = useState(false);
  const { setHasWallet } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/wallets", {
        name: "Cash / Tunai",
        type: "cash",
        initial_balance: Number(balance) || 0,
        color: "#10b981",
        icon: "💵",
        is_default: true,
      });
      setHasWallet(true);
      showToast("Dompet Tunai awal berhasil dibuat!", "success");
      navigate("/");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Gagal membuat dompet awal.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900 p-4">
      <section className="w-full max-w-md bg-white dark:bg-slate-800 rounded-xl shadow p-6">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          Atur Dompet Tunai Pertama
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
          Masukkan saldo uang tunai (Cash) yang Anda pegang saat ini untuk mulai
          mencatat transaksi.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="initial_balance"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Saldo Awal Cash (IDR)
            </label>
            <input
              id="initial_balance"
              type="number"
              min="0"
              required
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Mulai Gunakan SmartSpense"}
          </button>
        </form>
      </section>
    </main>
  );
}
