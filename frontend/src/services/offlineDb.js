import api from "./api";

const DB_NAME = "smartspense_offline";
const STORE_NAME = "pending_transactions";

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME, {
          keyPath: "local_id",
          autoIncrement: true,
        });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function queueOfflineTransaction(payload) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).add(payload);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

let syncing = null;

// satu sinkronisasi dalam satu waktu agar transaksi tidak dobel
export function syncOfflineTransactions() {
  syncing ||= runSync().finally(() => {
    syncing = null;
  });
  return syncing;
}

async function runSync() {
  const db = await openDb();
  const items = await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  let syncedCount = 0;
  for (const item of items) {
    const { local_id, ...payload } = item;
    try {
      await api.post("/transactions", payload);
      await new Promise((resolve) => {
        const delTx = db.transaction(STORE_NAME, "readwrite");
        delTx.objectStore(STORE_NAME).delete(local_id);
        delTx.oncomplete = () => resolve();
      });
      syncedCount++;
    } catch {
      /* tetap simpan di IndexedDB jika server belum siap */
    }
  }
  return syncedCount;
}
