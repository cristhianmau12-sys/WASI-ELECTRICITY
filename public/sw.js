// Service worker de WASI: guarda las páginas y recursos ya visitados para que la página
// abra rápido con señal débil y se pueda ver sin conexión. Los pedidos siguen yendo por WhatsApp.
//
// Estrategias:
// - Páginas (navegación): red primero; sin conexión, la copia guardada de ESA página
//   (y, si no hay, el inicio).
// - Datos de navegación interna de Next (RSC, cabecera "RSC" o parámetro _rsc): nunca se guardan,
//   porque cambian con cada publicación y una copia vieja rompería la navegación.
// - Archivos con huella en el nombre (/_next/static/) e imágenes: caché primero.
// - Todo lo demás: red primero, con copia de respaldo.
// - /panel (ElectroFlow) y /api/: nunca pasan por la caché.
// Subir VERSION al cambiar este archivo para descartar las cachés anteriores.
const VERSION = "v3";
const PAGES = `wasi-pages-${VERSION}`;
const ASSETS = `wasi-assets-${VERSION}`;
const CORE = ["/", "/catalogo", "/herramientas", "/energia-solar", "/contacto"];
const MAX_PAGES = 40;
const MAX_ASSETS = 150;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(PAGES).then((c) =>
      // Una a una, para que una página que falle no impida guardar las demás.
      Promise.all(CORE.map((url) => fetch(url).then((res) => cacheable(res) && c.put(url, res)).catch(() => {}))),
    ),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== PAGES && k !== ASSETS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** Solo respuestas completas y sin redirección: una redirección guardada no sirve para navegar. */
function cacheable(res) {
  return res && res.ok && res.status === 200 && !res.redirected && res.type === "basic";
}

function isRsc(req, url) {
  return req.headers.get("RSC") === "1" || url.searchParams.has("_rsc") || req.headers.has("Next-Router-Prefetch");
}

/** Mantiene la caché acotada: borra las entradas más antiguas. */
async function trim(name, max) {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

async function put(name, req, res, max) {
  const c = await caches.open(name);
  await c.put(req, res);
  await trim(name, max);
}

/** Quita la barra final para que "/catalogo/" y "/catalogo" usen la misma copia. */
function pageKey(url) {
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  return path + url.search;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (isRsc(req, url)) return;
  // El panel privado y las API nunca se guardan: datos personales y siempre al día.
  if (url.pathname.startsWith("/panel") || url.pathname.startsWith("/api/")) return;

  if (req.mode === "navigate") {
    const key = pageKey(url);
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (cacheable(res)) {
            const copy = res.clone();
            e.waitUntil(put(PAGES, key, copy, MAX_PAGES));
          }
          return res;
        })
        .catch(async () => (await caches.match(key, { cacheName: PAGES })) || (await caches.match("/", { cacheName: PAGES })) || Response.error()),
    );
    return;
  }

  const immutable = url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/img/");
  if (immutable) {
    e.respondWith(
      caches.match(req, { cacheName: ASSETS }).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (cacheable(res)) {
              const copy = res.clone();
              e.waitUntil(put(ASSETS, req, copy, MAX_ASSETS));
            }
            return res;
          }),
      ),
    );
    return;
  }

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (cacheable(res)) {
          const copy = res.clone();
          e.waitUntil(put(ASSETS, req, copy, MAX_ASSETS));
        }
        return res;
      })
      .catch(async () => (await caches.match(req, { cacheName: ASSETS })) || Response.error()),
  );
});
