/*
 * EMSA pass-through service worker (scope /EMSA/).
 *
 * Why: the main site https://cgmsc.gov.in/ runs an Angular service worker (/ngsw-worker.js, scope "/")
 * whose navigationUrls match every path, so it answered /EMSA/login with the MAIN site's index.html.
 * That page asked for /EMSA/styles-XXXX.css and /EMSA/scripts-XXXX.js (main-site file names) → 404 →
 * "MIME type text/html" errors until a hard refresh.
 *
 * A browser always uses the registration with the longest matching scope, so registering this worker
 * for /EMSA/ takes EMSA pages away from the main-site worker. It has no fetch handler: every request
 * goes straight to the network, nothing is cached.
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
