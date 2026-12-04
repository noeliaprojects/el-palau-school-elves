const CACHE = "palau-elves-v24";
const CORE = ["./", "./index.html", "./qrcode.js", "./wardrobe.js", "./elves.js", "./readings.js", "./exercises.js", "./postcards.js", "./games.js", "./fonts/nunito-latin-500-normal.woff2", "./fonts/nunito-latin-700-normal.woff2", "./fonts/nunito-latin-800-normal.woff2", "./fonts/bricolage-grotesque-latin-500-normal.woff2", "./fonts/bricolage-grotesque-latin-800-normal.woff2", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}));
});
self.addEventListener("activate", e=>{
  e.waitUntil(
    caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener("fetch", e=>{
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.endsWith(".mp4")) return;
  e.respondWith(
    fetch(url.href, {cache:"no-cache"}).then(res=>{
      if (res.ok){ const copy = res.clone(); caches.open(CACHE).then(c=>c.put(req, copy)); }
      return res;
    }).catch(()=>caches.match(req, {ignoreSearch:true}).then(r=>r || (req.mode==="navigate" ? caches.match("./index.html") : Response.error())))
  );
});
