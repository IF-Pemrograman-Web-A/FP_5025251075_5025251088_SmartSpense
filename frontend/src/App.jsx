import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Toast from "./components/Toast";
import Login from "./pages/Login";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Wallets from "./pages/Wallets";
import Records from "./pages/Records";
import Categories from "./pages/Categories";
import MediaGallery from "./pages/MediaGallery";
import { syncOfflineTransactions } from "./services/offlineDb";

function AppRoutes({ showToast }) {
  const { user, hasWallet, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Memuat aplikasi...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login showToast={showToast} /> : <Navigate to="/" />} />
      <Route
        path="/onboarding"
        element={user && !hasWallet ? <Onboarding showToast={showToast} /> : <Navigate to="/" />}
      />
      <Route
        element={
          !user ? <Navigate to="/login" /> : !hasWallet ? <Navigate to="/onboarding" /> : <Layout />
        }
      >
        <Route path="/" element={<Dashboard showToast={showToast} />} />
        <Route path="/wallets" element={<Wallets showToast={showToast} />} />
        <Route path="/records" element={<Records showToast={showToast} />} />
        <Route path="/categories" element={<Categories showToast={showToast} />} />
        <Route path="/media" element={<MediaGallery showToast={showToast} />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const handleOnline = async () => {
      const synced = await syncOfflineTransactions();
      if (synced > 0) {
        showToast(`${synced} transaksi offline berhasil disinkronkan!`, "success");
      }
    };
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <Toast toast={toast} onClose={() => setToast(null)} />
        <AppRoutes showToast={showToast} />
      </AuthProvider>
    </BrowserRouter>
  );
}