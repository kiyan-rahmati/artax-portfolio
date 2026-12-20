/* ==========================================================================
   ARTAX DEV — Service Worker (PWA)
   Precache app shell + pages · offline navigation fallback
   · stale-while-revalidate for static assets
   Bump VERSION whenever the static files change so clients update their cache.
   ========================================================================== */
const VERSION = "artax-pwa-v1";
const CACHE = VERSION;
const OFFLINE_URL = "offline.html";

/* Paths are resolved against the SW scope, so the app works both on a domain
   root and in a sub-path (e.g. https://user.github.io/artax-portfolio-/). */
const PRECACHE = [
  "./",
  "index.html",
  "projects/index.html",
  "pricing/index.html",
  "kiyan/index.html",
  "sepanta/index.html",
  OFFLINE_URL,
  "404.html",
  "css/style.css",
  "js/app.js",
  "manifest.webmanifest",
  "assets/logo.png",
  "assets/logo.svg",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/icon-maskable-192.png",
  "assets/icons/icon-maskable-512.png",
  "assets/icons/apple-touch-icon.png",
  "assets/team/kiyan.jpg",
  "assets/team/sepanta.jpg",
  "downloads/artax-dev-app.zip"
];

function scopeUrl(path) {
  return new URL(path, self.registration.scope).href;
}

/* ---------------- Install: precache everything (resilient) ---------------- */
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(PRECACHE.map(async (path) => {
      try {
        const req = new Request(scopeUrl(path), { cache: "reload" });
        const res = await fetch(req);
        if (res && res.ok) await cache.put(req, res);
      } catch (e) { /* ignore individual failures (e.g. optional download) */ }
    }));
    await self.skipWaiting();
  })());
});

/* ---------------- Activate: clean old caches ---------------- */
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith("artax-pwa-") && key !== CACHE)
        .map((key) => caches.delete(key))
    );
    if (self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.disable(); } catch (e) { /* ignore */ }
    }
    await self.clients.claim();
  })());
});

/* ---------------- Helpers ---------------- */
function pageCandidates(url) {
  const scope = new URL(self.registration.scope);
  const u = new URL(url);
  if (u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return [];
  const rel = u.pathname.slice(scope.pathname.length);
  const candidates = [];
  if (!rel) {
    candidates.push("index.html");
  } else if (rel.endsWith("/")) {
    candidates.push(rel + "index.html");
  } else if (rel.endsWith("/index.html")) {
    candidates.push(rel);
  } else if (!/\.[a-z0-9]+$/i.test(rel)) {
    candidates.push(rel, rel + "/index.html", rel + ".html");
  } else {
    candidates.push(rel);
  }
  return candidates.map(scopeUrl);
}

async function matchCachedPage(cache, requestUrl) {
  const direct = await cache.match(requestUrl, { ignoreSearch: true });
  if (direct) return direct;
  for (const candidate of pageCandidates(requestUrl)) {
    const hit = await cache.match(candidate, { ignoreSearch: true });
    if (hit) return hit;
  }
  return null;
}

async function handleNavigate(event) {
  const req = event.request;
  const cache = await caches.open(CACHE);
  try {
    const preloaded = event.preloadResponse ? await event.preloadResponse : null;
    const fresh = preloaded || await fetch(req);
    if (fresh && fresh.ok) {
      // Store under the requested URL (query included is fine; matching ignores search)
      cache.put(req, fresh.clone()).catch(() => {});
    }
    return fresh;
  } catch (err) {
    const cached = await matchCachedPage(cache, req.url);
    if (cached) return cached;
    const home = await cache.match(scopeUrl("index.html"));
    if (home) return home;
    const offline = await cache.match(scopeUrl(OFFLINE_URL));
    if (offline) return offline;
    return new Response("<!DOCTYPE html><html lang=\"fa\" dir=\"rtl\"><meta charset=\"utf-8\"><title>آفلاین | ARTAX DEV</title><body style=\"font-family:sans-serif;background:#08080a;color:#f5f1e8;display:grid;place-items:center;min-height:100vh;margin:0\"><p>اتصال اینترنت قطع است و این صفحه در حافظه وب‌اپ ذخیره نشده بود.</p></body></html>", {
      status: 503,
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
}

async function staleWhileRevalidate(event) {
  const req = event.request;
  const cache = await caches.open(CACHE);
  const cached = await cache.match(req, { ignoreSearch: false });
  const network = fetch(req).then((res) => {
    if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
    return res;
  }).catch(() => null);

  if (cached) {
    event.waitUntil(network.then(() => undefined).catch(() => undefined));
    return cached;
  }
  const fresh = await network;
  if (fresh) return fresh;
  return new Response("", { status: 504, statusText: "Offline" });
}

/* ---------------- Fetch routing ---------------- */
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // GitHub API, fonts → browser handles
  if (url.pathname.endsWith("/sw.js")) return;      // never cache the SW script itself
  if (url.pathname.indexOf("/php/") !== -1) return; // let backend endpoints stay live

  if (req.mode === "navigate") {
    event.respondWith(handleNavigate(event));
    return;
  }

  event.respondWith(staleWhileRevalidate(event));
});
