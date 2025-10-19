// sw.js — Service Worker para Digimon Explorer
const CACHE_NAME = "digimon-explorer-v2";

const FILES_TO_CACHE = [
  "/",
  "/index.html",
  "/css/styles.css",
  "/js/api.js",
  "/js/banner.js",
  "/js/lista.js",
  "/js/aleatorio.js",
  "/js/mios.js",
  "/js/datos.js",
  "/js/favoritos.js",
  "/js/detalle.js",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png"
];

// Instalación: precache de recursos base
self.addEventListener("install", (event) => {
  console.log("[SW] Instalando y cacheando recursos...");
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activación: limpieza de cachés viejas
self.addEventListener("activate", (event) => {
  console.log("[SW] Activando...");
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log("[SW] Eliminando caché antigua:", cache);
            return caches.delete(cache);
          }
        })
      )
    )
  );
  self.clients.claim();
});

// Fetch: responder con caché primero, luego red
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      if (response) {
        return response;
      }
      return fetch(event.request)
        .then((networkResponse) => {
          // guarda dinámicamente en cache
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          });
        })
        .catch(() => {
          // fallback básico en modo offline
          if (event.request.destination === "document") {
            return caches.match("/index.html");
          }
        });
    })
  );
});

// OneSignal support (debe ir al final)
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

