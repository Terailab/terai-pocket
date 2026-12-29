const CACHE_PREFIX = "terai-pocket-";
const SHELL_CACHE = `${CACHE_PREFIX}shell-v1`;
const ASSET_CACHE = `${CACHE_PREFIX}assets-v1`;

function extractAssetUrls(html) {
  const urls = new Set();
  const pattern = /(?:src|href)="([^"]+)"/g;
  for (const match of html.matchAll(pattern)) {
    const raw = match[1];
    if (!raw.startsWith("/") || raw.startsWith("//")) continue;
    const url = new URL(raw, self.location.origin);
    if (url.origin !== self.location.origin) continue;
    if (url.pathname.startsWith("/api/")) continue;
    const isAsset =
      url.pathname.startsWith("/_next/") ||
      url.pathname.startsWith("/icons/") ||
      /\.(?:css|js|png|svg|ico|webmanifest|woff2?)$/.test(url.pathname);
    if (isAsset) urls.add(url.pathname + url.search);
  }
  return [...urls];
}

function extractCssAssetUrls(css, cssUrl) {
  const urls = new Set();
  const pattern = /url\(\s*(["']?)([^"')]+)\1\s*\)/g;
  for (const match of css.matchAll(pattern)) {
    const raw = match[2].trim();
    if (!raw || raw.startsWith("data:") || raw.startsWith("#")) continue;
    const resolved = new URL(raw, new URL(cssUrl, self.location.origin));
    if (resolved.origin !== self.location.origin) continue;
    if (resolved.pathname.startsWith("/api/")) continue;
    urls.add(resolved.pathname + resolved.search);
  }
  return [...urls];
}

async function cacheShellAndAssets() {
  const shellCache = await caches.open(SHELL_CACHE);
  const response = await fetch("/", { cache: "reload" });
  if (!response.ok) throw new Error(`Shell request failed: ${response.status}`);
  const html = await response.clone().text();
  await shellCache.put("/", response);
  const assetCache = await caches.open(ASSET_CACHE);
  const pendingUrls = [
    ...new Set([...extractAssetUrls(html), "/pockets-logo-v2.svg"]),
  ];
  const seenUrls = new Set();
  while (pendingUrls.length > 0) {
    const url = pendingUrls.shift();
    if (!url || seenUrls.has(url)) continue;
    seenUrls.add(url);
    try {
      const assetResponse = await fetch(url, { cache: "reload" });
      if (!assetResponse.ok) continue;
      await assetCache.put(url, assetResponse.clone());
      const contentType = assetResponse.headers.get("content-type") || "";
      if (url.endsWith(".css") || contentType.includes("text/css")) {
        const css = await assetResponse.text();
        for (const cssUrl of extractCssAssetUrls(css, url)) {
          if (!seenUrls.has(cssUrl)) pendingUrls.push(cssUrl);
        }
      }
    } catch {
      continue;
    }
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(cacheShellAndAssets().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      const activeCaches = new Set([SHELL_CACHE, ASSET_CACHE]);
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && !activeCaches.has(key))
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

async function networkFirstNavigation(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok && new URL(request.url).pathname === "/") {
      await cache.put("/", response.clone());
    }
    return response;
  } catch {
    const cached =
      (await cache.match(request, { ignoreVary: true })) ||
      (await cache.match("/", { ignoreVary: true }));
    if (cached) return cached;
    return new Response("Offline", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

async function cacheFirstAsset(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  const networkResponse = fetch(request)
    .then((response) => {
      if (response.ok) {
        void cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);
  if (cached) return cached;
  const response = await networkResponse;
  if (response) return response;
  return new Response("Offline", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/")
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (request.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) return;
  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }
  if (isStaticAsset(url)) {
    event.respondWith(cacheFirstAsset(request));
    return;
  }
  event.respondWith(staleWhileRevalidate(request));
});
