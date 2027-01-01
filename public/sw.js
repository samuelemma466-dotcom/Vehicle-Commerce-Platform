const DB_NAME = "autari-smart-import";
const DB_VERSION = 2;
const STORE = "incoming-shares";

function openImportDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
      if (!db.objectStoreNames.contains("vehicle-drafts")) db.createObjectStore("vehicle-drafts", { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveIncomingShare(payload) {
  const db = await openImportDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(payload);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname !== "/share-target/" || event.request.method !== "POST") return;

  event.respondWith((async () => {
    try {
      const form = await event.request.formData();
      const photos = form.getAll("photos").filter((item) => item instanceof File && item.size > 0 && item.type.startsWith("image/"));
      const payload = {
        id: `share-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: String(form.get("title") || ""),
        text: String(form.get("text") || ""),
        url: String(form.get("url") || ""),
        photos: photos.slice(0, 20),
        receivedAt: Date.now(),
      };
      await saveIncomingShare(payload);
      return Response.redirect(new URL("/seller/import?shared=1", self.location.origin), 303);
    } catch (error) {
      return Response.redirect(new URL("/seller/import?shareError=1", self.location.origin), 303);
    }
  })());
});
