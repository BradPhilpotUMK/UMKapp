// Keeps the app opening without a signal. Newest version first, saved copy if offline.
const N='channel-money-v11',F=['./','index.html','app.js','scan.js','manifest.webmanifest','icon-180.png','icon-192.png'];
const L=['lib/exceljs.min.js','lib/ort.wasm.min.js','lib/ort-wasm-simd-threaded.mjs','lib/ort-wasm-simd-threaded.wasm','lib/paper.onnx',...['400','500','600','700'].map(w=>`fonts/figtree-latin-${w}-normal.woff2`),...['600','700'].map(w=>`fonts/unbounded-latin-${w}-normal.woff2`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F)).then(()=>caches.open('channel-money-lib1')).then(c=>c.addAll(L)).then(()=>self.skipWaiting())));
// Other apps on this address have caches too, so only this app's old ones are removed
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('channel-money-')&&x!=N&&x!='channel-money-lib1').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;
 // libraries, fonts and the receipt finder never change under the same name, so they are only fetched once
 if(/\/(lib|fonts)\//.test(e.request.url)){e.respondWith(caches.open('channel-money-lib1').then(async c=>{const h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}));return}
 e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(N).then(x=>x.put(e.request,c)))}return r}).catch(()=>caches.open(N).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||Response.error())))});
