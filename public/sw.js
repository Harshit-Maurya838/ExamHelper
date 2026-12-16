// ExamHelper offline support. Bump VERSION whenever this file changes.
const VERSION = "v1";
const CACHE = `examhelper-${VERSION}`;
const PAGES = ["/", "/practice"];

// On install, save both pages plus every script, stylesheet and font they reference,
// so the app opens with no signal after a single visit.
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const assets = new Set();
      for (const page of PAGES) {
        const res = await fetch(page, { cache: "no-cache" });
        if (!res.ok) continue;
        await cache.put(page, res.clone());
        for (const m of (await res.text()).matchAll(/\/_next\/static\/[^"'\s)\\]+/g)) assets.add(m[0]);
      }
      // Stylesheets point at the self-hosted font files.
      for (const url of [...assets].filter((u) => u.endsWith(".css"))) {
        const css = await (await fetch(url)).text();
        for (const m of css.matchAll(/\/_next\/static\/media\/[^"'\s)]+/g)) assets.add(m[0]);
      }
      await cache.addAll([...assets, "/icon.svg", "/manifest.webmanifest"]);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // Built files have content hashes in their names and never change: cache first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) => hit || fetch(req).then((res) => (res.ok && caches.open(CACHE).then((c) => c.put(req, res.clone())), res))
      )
    );
    return;
  }

  // Pages and everything else: network first so updates show up, cache when offline.
  event.respondWith(
    (async () => {
      try {
        const res = await fetch(req);
        if (res.ok && (req.mode === "navigate" || PAGES.includes(url.pathname))) {
          const cache = await caches.open(CACHE);
          await cache.put(req.mode === "navigate" ? url.pathname : req, res.clone());
        }
        return res;
      } catch (err) {
        const hit = (await caches.match(req)) || (req.mode === "navigate" && (await caches.match(url.pathname)));
        if (hit) return hit;
        if (req.mode === "navigate") return (await caches.match("/practice")) || Response.error();
        throw err;
      }
    })()
  );
});
