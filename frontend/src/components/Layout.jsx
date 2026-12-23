import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Wallet,
  Receipt,
  Tags,
  Image,
  Moon,
  Sun,
  LogOut,
  WifiOff,
  Settings as SettingsIcon,
  ChartColumn,
  PiggyBank,
  Repeat,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/wallets", label: "Wallets", icon: Wallet },
  { to: "/records", label: "Records", icon: Receipt },
  { to: "/categories", label: "Kategori", icon: Tags },
  { to: "/media", label: "Media", icon: Image },
  { to: "/statistics", label: "Statistik", icon: ChartColumn },
  { to: "/budgets", label: "Budget", icon: PiggyBank },
  { to: "/recurring", label: "Berulang", icon: Repeat },
  { to: "/settings", label: "Setelan", icon: SettingsIcon },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [dark, setDark] = useState(
    () => localStorage.getItem("theme") === "dark",
  );
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = () => {
      if (!user) return;
      api
        .get("/notifications", { params: { is_read: 0, per_page: 1 } })
        .then((r) => {
          const total =
            r.data?.data?.pagination?.total ??
            r.data?.data?.unread_count ??
            (Array.isArray(r.data?.data?.items) ? r.data.data.items.length : 0);
          setUnreadCount(Number(total) || 0);
        })
        .catch(() => {});
    };
    fetchUnread();
    window.addEventListener("notifications-updated", fetchUnread);
    return () =>
      window.removeEventListener("notifications-updated", fetchUnread);
  }, [user]);

  useEffect(() => {
    const onTheme = (e) => setDark(e.detail);
    window.addEventListener("theme", onTheme);
    return () => window.removeEventListener("theme", onTheme);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {/* Sidebar untuk Tablet & Desktop */}
      <aside className="hidden md:flex md:sticky md:top-0 md:h-screen md:w-60 flex-col bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 p-4">
        <div className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mb-6">
          SmartSpense
        </div>
        <nav
          aria-label="Navigasi utama"
          className="flex-1 overflow-y-auto space-y-1"
        >
          {navItems
            .filter((n) => n.to !== "/settings")
            .map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? "bg-emerald-700 text-white"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`
                }
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
        </nav>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${isActive ? "bg-emerald-700 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-700"}`
            }
          >
            <SettingsIcon className="w-4 h-4" aria-hidden="true" />
            <span className="flex-1">Setelan</span>
            {unreadCount > 0 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-600 text-white font-semibold">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </NavLink>
          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {user?.email}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDark(!dark)}
              aria-label="Ubah tema gelap atau terang"
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-xs"
            >
              {dark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
              {dark ? "Light" : "Dark"}
            </button>
            <button
              type="button"
              onClick={logout}
              aria-label="Keluar dari akun"
              className="flex items-center justify-center px-3 py-2 rounded-lg bg-red-600 text-white text-xs"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Konten Utama */}
      <div className="flex-1 flex flex-col pb-20 md:pb-0">
        {!isOnline && (
          <div
            role="alert"
            className="bg-amber-500 text-slate-950 text-xs font-semibold px-4 py-2 flex items-center gap-2"
          >
            <WifiOff className="w-4 h-4" />
            Mode Offline: Transaksi baru akan disimpan di IndexedDB dan
            disinkronkan saat online.
          </div>
        )}
        <header className="md:hidden flex items-center justify-between bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-3">
          <span className="font-bold text-emerald-700 dark:text-emerald-400">
            SmartSpense
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDark(!dark)}
              aria-label="Ganti tema"
              className="p-2"
            >
              {dark ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
            <button
              type="button"
              onClick={logout}
              aria-label="Logout"
              className="p-2 text-red-600"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Bottom Navigation untuk Mobile */}
      <nav
        aria-label="Navigasi mobile"
        className="md:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-between gap-4 overflow-x-auto py-2 z-40"
      >
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center text-xs ${
                isActive
                  ? "text-emerald-700 dark:text-emerald-400 font-semibold"
                  : "text-slate-600 dark:text-slate-400"
              }`
            }
          >
            <Icon className="w-5 h-5 mb-0.5" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
