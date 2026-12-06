/* EPF 2 – Service Worker: App offline verfügbar machen.
   Bei jeder Änderung an der App VERSION hochzählen, damit Handys die neue Fassung übernehmen. */
var VERSION = 'epf2-v30';
/* drohne.js mit Versionsnummer – muss zur Angabe im <script>-Tag in index.html passen */
var CORE = [
  './',
  './index.html',
  './drohne.js?v=20',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];
var EXTRA = [
  'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap',
  'https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;700&display=swap',
  'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js',
  'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css',
  'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js',
  'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'
];
/* Fremde Adressen, die zwischengespeichert werden dürfen (Schriften, QR-Leser) */
var CACHE_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    /* cache: 'reload' – immer frisch vom Server, nicht aus dem Browser-Zwischenspeicher (sonst passen Dateien nicht zusammen) */
    return c.addAll(CORE.map(function (u) { return new Request(u, { cache: 'reload' }); })).then(function () {
      /* Zusatzdateien: Fehler hier dürfen die Installation nicht verhindern */
      return Promise.all(EXTRA.map(function (u) { return c.add(u).catch(function () {}); }));
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  /* Fremde Dateien aus älteren Speichern übernehmen (z. B. Texterkennung, die erst beim ersten Gebrauch geladen wurde),
     damit sie nach einem Update offline weiter da sind. Eigene Dateien kommen immer frisch aus CORE. */
  e.waitUntil(caches.keys().then(function (keys) {
    var old = keys.filter(function (k) { return k.indexOf('epf2-') === 0 && k !== VERSION; });
    return caches.open(VERSION).then(function (neu) {
      return Promise.all(old.map(function (k) {
        return caches.open(k).then(function (c) {
          return c.keys().then(function (reqs) {
            return Promise.all(reqs.map(function (r) {
              if (new URL(r.url).origin === self.location.origin) return null;
              return neu.match(r).then(function (have) { if (have) return null; return c.match(r).then(function (res) { if (res) return neu.put(r, res); }); });
            }));
          });
        }).catch(function () {});
      }));
    }).then(function () { return Promise.all(old.map(function (k) { return caches.delete(k); })); });
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var same = url.origin === self.location.origin;

  /* Seitenaufruf: sofort aus dem Speicher starten, im Hintergrund neue Fassung holen */
  if (req.mode === 'navigate' && same) {
    e.respondWith(caches.open(VERSION).then(function (c) {
      return c.match('./index.html').then(function (hit) {
        var net = fetch(req).then(function (res) {
          /* Neue index.html nur übernehmen, wenn die dazu passende drohne.js schon im Speicher liegt –
             sonst fehlt offline das Drohnenmodul. Neue Fassungen kommen dann mit dem nächsten Service Worker. */
          if (res && res.ok) {
            var copy = res.clone();
            copy.text().then(function (t) {
              var m = t.match(/drohne\.js\?v=(\d+)/);
              return (m ? c.match('./drohne.js?v=' + m[1]) : Promise.resolve(true)).then(function (ok) {
                if (ok) return c.put('./index.html', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
              });
            }).catch(function () {});
          }
          return res;
        }).catch(function () { return hit; });
        if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
        return net;
      });
    }));
    return;
  }

  /* Eigene Dateien und erlaubte fremde Dateien: erst Speicher, sonst Netz (und merken) */
  if (same || CACHE_HOSTS.indexOf(url.hostname) !== -1) {
    e.respondWith(caches.open(VERSION).then(function (c) {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
          return res;
        });
      });
    }));
  }
  /* Alles andere (Wetter, Karten, Links) geht normal ins Netz */
});
