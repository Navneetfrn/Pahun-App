/**
 * Data layer for the admin panel.
 *
 * Live mode talks to the Pahun API (server/src/admin.ts, mounted at /admin/api).
 * Demo mode runs entirely in this browser (IndexedDB), seeded with the real catalogue, so the
 * panel can be tried before the server is deployed. Nothing in demo mode reaches the app.
 */
import { DEMO_DRAFTS, DEMO_CLEAN, demoSubmissions } from './demo.js';

const LS_API = 'pahun-admin-api';
const LS_TOKEN = 'pahun-admin-token';
const ls = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} },
};

/* ---------- tiny IndexedDB key-value store (demo mode) ---------- */
const memory = new Map();
let dbp = null;
function idb() {
  if (!dbp) {
    dbp = new Promise((resolve) => {
      try {
        const r = indexedDB.open('pahun-admin-demo', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => resolve(null);
      } catch { resolve(null); }
    });
  }
  return dbp;
}
async function kvGet(key) {
  const db = await idb();
  if (!db) return memory.get(key);
  return new Promise((res) => {
    const q = db.transaction('kv').objectStore('kv').get(key);
    q.onsuccess = () => res(q.result);
    q.onerror = () => res(memory.get(key));
  });
}
async function kvSet(key, val) {
  memory.set(key, val);
  const db = await idb();
  if (!db) return;
  await new Promise((res) => {
    const t = db.transaction('kv', 'readwrite');
    t.objectStore('kv').put(val, key);
    t.oncomplete = res;
    t.onerror = res;
  });
}

const STATUS_SC = { 'Widely practised': 'g', Practised: 'g', Declining: 'm', Endangered: 'r' };
export const slug = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '').slice(0, 40);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(paths) {
  for (const p of paths) {
    try {
      const r = await fetch(p);
      if (r.ok) return await r.json();
    } catch {}
  }
  return null;
}

/* ---------- live ---------- */
function liveApi(base) {
  const root = base.replace(/\/$/, '');
  let token = ls.get(LS_TOKEN);
  async function call(path, body, method) {
    const r = await fetch(`${root}/admin/api${path}`, {
      method: method || (body ? 'POST' : 'GET'),
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await r.json().catch(() => ({}));
    if (r.status === 401 && path !== '/login') { token = null; ls.set(LS_TOKEN, null); throw Object.assign(new Error('Please sign in again'), { auth: true }); }
    if (!r.ok) throw new Error(data.error || r.statusText);
    return data;
  }
  return {
    mode: 'live',
    base: root,
    signedIn: () => !!token,
    async login(email, password) {
      const d = await call('/login', { email, password });
      token = d.token;
      ls.set(LS_TOKEN, token);
      return d;
    },
    logout() { token = null; ls.set(LS_TOKEN, null); },
    me: () => call('/me'),
    crafts: async () => (await call('/crafts')).crafts,
    craft: (id) => call(`/crafts/${encodeURIComponent(id)}`),
    saveCraft: (craft, publish, isNew) => call(`/crafts/${encodeURIComponent(craft.id || 'new')}`, { craft, publish, isNew }, 'PUT'),
    setVisibility: (id, visibility) => call(`/crafts/${encodeURIComponent(id)}/visibility`, { visibility }),
    uploadPhoto: async (dataUrl, name) => (await call('/photos', { dataUrl, name })).src,
    craftPhotoUrl: (src) => `${root}/content/crafts/${src}`,
    bundledUrl: (key) => `demo/${key}.jpg`,
    draftCraft: (q) => call('/ai/draft-craft', q),
    cleanSubmission: (id) => call('/ai/clean-submission', { id }),
    submissions: async () => (await call('/submissions')).submissions.map((s) => ({ ...s, urls: { original: s.urls.original.map((u) => root + u), clean: s.urls.clean.map((u) => root + u) } })),
    saveSubmission: (id, clean) => call(`/submissions/${encodeURIComponent(id)}`, { clean }, 'PUT').then((s) => ({ ...s, urls: { original: s.urls.original.map((u) => root + u), clean: s.urls.clean.map((u) => root + u) } })),
    publishSubmission: (id) => call(`/submissions/${encodeURIComponent(id)}/publish`, {}),
    askChanges: (id, note) => call(`/submissions/${encodeURIComponent(id)}/changes`, { note }),
    rejectSubmission: (id, note) => call(`/submissions/${encodeURIComponent(id)}/reject`, { note }),
  };
}

/* ---------- demo ---------- */
function demoApi() {
  let state = null;
  const who = 'You (demo)';
  async function load() {
    if (state) return state;
    state = await kvGet('state');
    if (!state) {
      const index = await fetchJson(['content/crafts/index.json', '../content/crafts/index.json', '/content/crafts/index.json']);
      const all = (await fetchJson(['content/crafts/all-details.json', '../content/crafts/all-details.json', '/content/crafts/all-details.json'])) || {};
      const crafts = {};
      for (const row of index?.crafts || []) {
        const d = all[row.id] || {};
        crafts[row.id] = { ...row, story: d.story || '', steps: d.steps || [], materials: d.materials || [], wiki: d.wiki || '', sources: d.sources || [], photos: d.photos || [], visibility: 'published', rev: 1, updatedAt: Date.now() - 86400000 * 3, updatedBy: 'import' };
      }
      state = { crafts, subs: demoSubmissions(), photos: {} };
      await kvSet('state', state);
    }
    return state;
  }
  const persist = () => kvSet('state', state);
  const resolve = (p) => (p && p.startsWith('demo:') ? state.photos[p] : p);
  const withUrls = (s) => ({ ...s, urls: { original: s.original.photos.map(resolve), clean: s.clean.photos.map(resolve) } });

  return {
    mode: 'demo',
    base: '',
    signedIn: () => true,
    login: async () => ({ name: who }),
    logout() {},
    me: async () => ({ name: who, email: 'demo', ai: false }),
    async reset() { state = null; await kvSet('state', null); },
    crafts: async () => Object.values((await load()).crafts),
    craft: async (id) => (await load()).crafts[id] || null,
    async saveCraft(input, publish, isNew) {
      await load();
      const id = slug(input.id || input.name);
      if (!id) throw new Error('Give the craft a name');
      if (isNew && state.crafts[id]) throw new Error('A craft with this name is already in the catalogue. Search for it and edit that one.');
      if (!input.name || !input.state) throw new Error('Name and state are needed');
      const prev = state.crafts[id];
      const visibility = publish ? 'published' : prev?.visibility || 'draft';
      if (visibility === 'published') {
        if (!input.summary || !input.story) throw new Error('Add a summary and the story before publishing');
        if (input.giNo && !input.giChecked) throw new Error('Tick “I checked this on the GI Registry” before publishing a GI number');
      }
      const c = { ...prev, ...input, img: 'img' in input && !input.img ? undefined : prev?.img, id, sc: STATUS_SC[input.status] || 'g', visibility, rev: (prev?.rev || 0) + 1, updatedAt: Date.now(), updatedBy: who };
      state.crafts[id] = c;
      await persist();
      return c;
    },
    async setVisibility(id, visibility) {
      await load();
      const c = state.crafts[id];
      Object.assign(c, { visibility, rev: c.rev + 1, updatedAt: Date.now(), updatedBy: who });
      await persist();
      return c;
    },
    async uploadPhoto(dataUrl, name) {
      await load();
      const key = `demo:img/${slug(name) || 'photo'}-${Date.now().toString(36)}.jpg`;
      state.photos[key] = dataUrl;
      await persist();
      return key;
    },
    craftPhotoUrl: (src) => (src?.startsWith('demo:') ? state?.photos[src] : `content/crafts/${src}`),
    bundledUrl: (key) => `demo/${key}.jpg`,
    async draftCraft({ name }) {
      await wait(2200);
      const d = DEMO_DRAFTS[slug(name)];
      if (!d) throw new Error('In this demo, AI research works for “Kinnauri shawl”. Once the server is set up it works for any craft.');
      return structuredClone(d);
    },
    async cleanSubmission(id) {
      await wait(1600);
      const r = DEMO_CLEAN[id];
      if (!r) throw new Error('No sample clean-up for this one in the demo');
      return structuredClone(r);
    },
    submissions: async () => Object.values((await load()).subs).sort((a, b) => b.at - a.at).map(withUrls),
    async saveSubmission(id, clean) {
      await load();
      const s = state.subs[id];
      const photos = [];
      for (const p of clean.photos) {
        if (String(p).startsWith('data:')) {
          const key = `demo:works/${id}-${Date.now().toString(36)}${photos.length}.jpg`;
          state.photos[key] = p;
          photos.push(key);
        } else photos.push(p);
      }
      s.clean = { ...clean, photos };
      await persist();
      return withUrls(s);
    },
    async publishSubmission(id) {
      await load();
      const s = state.subs[id];
      if (!s.clean.title || !s.clean.photos.length) throw new Error('Add a title and at least one photo');
      Object.assign(s, { status: 'published', reviewedBy: who, reviewedAt: Date.now() });
      await persist();
      return { ok: true, told: s.tell ? 1240 : 0 };
    },
    async askChanges(id, note) {
      await load();
      Object.assign(state.subs[id], { status: 'changes', note, reviewedBy: who, reviewedAt: Date.now() });
      await persist();
    },
    async rejectSubmission(id, note) {
      await load();
      Object.assign(state.subs[id], { status: 'rejected', note, reviewedBy: who, reviewedAt: Date.now() });
      await persist();
    },
  };
}

/**
 * Picks the mode. An API address saved in Settings wins; otherwise, if this page is served by
 * the Pahun server (at /admin), use it; otherwise run the demo.
 */
export async function connect() {
  const saved = ls.get(LS_API);
  const candidates = saved ? [saved] : [location.origin.startsWith('http') ? location.origin : null].filter(Boolean);
  for (const base of candidates) {
    try {
      const r = await fetch(`${base.replace(/\/$/, '')}/admin/api/me`, { headers: ls.get(LS_TOKEN) ? { Authorization: `Bearer ${ls.get(LS_TOKEN)}` } : {} });
      if (r.status === 200 || r.status === 401) return liveApi(base);
    } catch {}
  }
  return demoApi();
}
export const setApiBase = (v) => ls.set(LS_API, v || null);
export const getApiBase = () => ls.get(LS_API) || '';
