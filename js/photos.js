// Photos of a workout: the machine's screen at the end, a watch summary, a mirror selfie. They are made smaller
// (longest side 1600 px, JPEG) and kept in IndexedDB on this phone; the workout keeps only their ids, in s.photos.
const NAME = 'gym-atlas-photos', STORE = 'photos', MAX = 1600, Q = 0.82;
let conn = null;
const open = () => conn || (conn = new Promise((ok, no) => {
  const r = indexedDB.open(NAME, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => ok(r.result);
  r.onerror = () => { conn = null; no(r.error); };
}));
async function run(mode, fn) {
  const d = await open();
  return new Promise((ok, no) => {
    const t = d.transaction(STORE, mode), r = fn(t.objectStore(STORE));
    t.oncomplete = () => ok(r?.result);
    t.onerror = t.onabort = () => no(t.error || new Error('Could not save the photo'));
  });
}
const get = id => run('readonly', s => s.get(id));
const put = (id, blob) => run('readwrite', s => s.put(blob, id));
const del = id => run('readwrite', s => s.delete(id));

// The picture turned upright (browsers apply the camera's rotation when drawing an image) and made smaller
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('That file is not a picture this phone can read')); i.src = url; });
    const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('Could not read that picture'))), 'image/jpeg', Q));
  } finally { URL.revokeObjectURL(url); }
}
const newId = () => `ph-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
// Saves the picture and returns its entry for s.photos
export async function addPhoto(file) {
  const blob = await shrink(file), id = newId();
  await put(id, blob);
  navigator.storage?.persist?.().catch(() => {});   // ask the browser not to clear it when space runs low
  return { id, at: new Date().toISOString() };
}
export const removePhoto = id => { forget(id); return del(id).catch(() => {}); };

// Object URLs, made once per photo
const URLS = new Map();
const forget = id => { const u = URLS.get(id); if (u) { URL.revokeObjectURL(u); URLS.delete(id); } };
export async function photoURL(id) {
  if (URLS.has(id)) return URLS.get(id);
  const b = await get(id).catch(() => null);
  if (!b) return null;
  const u = URL.createObjectURL(b);
  URLS.set(id, u);
  return u;
}
// Fills in every <img data-photo="id"> under root
export function showPhotos(root) {
  root.querySelectorAll('img[data-photo]:not([src])').forEach(async img => {
    const u = await photoURL(img.dataset.photo);
    if (u) img.src = u; else img.closest('.ph')?.classList.add('gone');
  });
}

// Backups: the photos go in the file as data URLs
const toData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });
export async function photoBackup(ids) {
  const out = {};
  for (const id of ids) { const b = await get(id).catch(() => null); if (b) out[id] = await toData(b); }
  return out;
}
export async function restorePhotos(map = {}) {
  for (const [id, data] of Object.entries(map)) {
    if (!/^data:image\//.test(data)) continue;
    forget(id);
    await put(id, await (await fetch(data)).blob()).catch(() => {});
  }
}
