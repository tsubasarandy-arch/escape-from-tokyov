const PREFIX='tokyov-offline::'+self.registration.scope+'::';
const CURRENT=PREFIX+'update-fef7d75357021477';
const files=['index.html','game-1.bin','game-2.bin','game-3.bin','game-4.bin'];
const urls=files.map(f=>new URL(f,self.registration.scope).href);
async function complete(){const c=await caches.open(CURRENT);for(const u of urls)if(!await c.match(u))return false;return true;}
async function clean(){if(!await complete())throw Error('現行キャッシュ未完成');let n=0;for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CURRENT&&await caches.delete(k))n++;return n;}
self.addEventListener('install',e=>e.waitUntil((async()=>{try{const c=await caches.open(CURRENT);for(const u of urls)await c.add(new Request(u,{cache:'reload'}));if(!await complete())throw Error('incomplete');await self.skipWaiting();}catch(err){await caches.delete(CURRENT);throw err;}})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await clean();await self.clients.claim();})()));
self.addEventListener('message',e=>{if(e.data?.type==='TOK_STORAGE_CLEAN'&&e.ports[0])e.waitUntil((async()=>{try{e.ports[0].postMessage({ok:true,removed:await clean()});}catch(err){e.ports[0].postMessage({ok:false,error:String(err)});}})());});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);const key=u.origin+u.pathname;const target=key===self.registration.scope?urls[0]:key;if(!urls.includes(target))return;e.respondWith((async()=>{const c=await caches.open(CURRENT);return await c.match(target)||fetch(e.request);})());});
