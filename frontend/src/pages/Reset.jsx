import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";

export default function Reset({ showToast }) {
  const [q] = useSearchParams();
  const token = q.get("token");
  const [form, setForm] = useState({ email: q.get("email") || "" });
  const input = (name, type, label) => (
    <input
      type={type}
      required
      placeholder={label}
      aria-label={label}
      className="border rounded p-2 w-full text-slate-900"
      value={form[name] || ""}
      onChange={(e) => setForm({ ...form, [name]: e.target.value })}
    />
  );
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post(token ? "/reset-password" : "/forgot-password", {
        ...form,
        token,
      });
      showToast(
        token
          ? "Password diganti, silakan masuk."
          : "Link reset sudah dikirim ke email.",
      );
    } catch (err) {
      showToast(err.response?.data?.message || "Gagal", "error");
    }
  };
  return (
    <form onSubmit={submit} className="max-w-sm mx-auto p-6 space-y-3">
      <h1 className="text-xl font-bold">
        {token ? "Password baru" : "Lupa password"}
      </h1>
      {input("email", "email", "Email")}
      {token && input("password", "password", "Password baru")}
      {token && input("password_confirmation", "password", "Ulangi password")}
      <button className="rounded bg-emerald-700 text-white px-3 py-2">
        Kirim
      </button>
      <Link to="/login" className="block underline">
        Kembali ke login
      </Link>
    </form>
  );
}
