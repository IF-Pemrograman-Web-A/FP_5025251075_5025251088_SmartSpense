export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const styles =
    toast.type === "error"
      ? "bg-red-600 text-white"
      : "bg-emerald-700 text-white";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg ${styles}`}
    >
      <span className="text-sm font-medium">{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="text-white/90 hover:text-white font-bold"
      >
        ×
      </button>
    </div>
  );
}