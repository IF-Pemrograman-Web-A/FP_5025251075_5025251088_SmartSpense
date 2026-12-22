import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login({ showToast }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    initial_balance: "0",
  });
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isRegister && form.password !== form.confirm) {
      showToast("Konfirmasi password tidak cocok.", "error");
      return;
    }
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(
          form.name,
          form.email,
          form.password,
          form.confirm,
          form.initial_balance,
        );
        showToast("Registrasi berhasil!", "success");
      } else {
        await login(form.email, form.password);
        showToast("Login berhasil!", "success");
      }
      navigate("/");
    } catch (err) {
      const errors = err.response?.data?.errors;
      const firstError = errors ? Object.values(errors).flat()[0] : null;
      showToast(
        firstError || err.response?.data?.message || "Autentikasi gagal.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900 p-4">
      <section className="w-full max-w-md bg-white dark:bg-slate-800 rounded-xl shadow p-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
          SmartSpense
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
          {isRegister
            ? "Buat akun baru untuk mulai mencatat keuangan."
            : "Masuk ke akun Anda."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Nama Lengkap
              </label>
              <input
                id="name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-slate-900 dark:text-white"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Password (minimal 8 karakter)
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-slate-900 dark:text-white"
            />
          </div>

          {isRegister && (
            <>
              <div>
                <label
                  htmlFor="confirm"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Konfirmasi Password
                </label>
                <input
                  id="confirm"
                  type="password"
                  required
                  minLength={8}
                  value={form.confirm}
                  onChange={(e) =>
                    setForm({ ...form, confirm: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="initial_balance"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Saldo Awal Dompet Cash (IDR)
                </label>
                <input
                  id="initial_balance"
                  type="number"
                  min="0"
                  value={form.initial_balance}
                  onChange={(e) =>
                    setForm({ ...form, initial_balance: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg disabled:opacity-50"
          >
            {submitting ? "Memproses..." : isRegister ? "Daftar" : "Masuk"}
          </button>
        </form>
        <a
          href="/forgot-password"
          className="block text-center text-sm underline my-2"
        >
          Lupa password?
        </a>

        <button
          type="button"
          onClick={() => setIsRegister(!isRegister)}
          className="mt-4 w-full text-sm text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          {isRegister
            ? "Sudah punya akun? Masuk di sini"
            : "Belum punya akun? Daftar di sini"}
        </button>
      </section>
    </main>
  );
}
