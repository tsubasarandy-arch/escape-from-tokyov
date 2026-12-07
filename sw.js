const PREFIX='tokyov-offline::'+self.registration.scope+'::';
const CURRENT=PREFIX+'stage19-1-v1';
const base=self.registration.scope;
const names=['index.html','game-1.bin','game-2.bin','game-3.bin','game-4.bin','manifest.webmanifest','icon-192.png','icon-512.png'];
const urls=names.map(n=>new URL(n,base).href);
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);const key=u.origin+u.pathname;const target=key===base?urls[0]:key;if(!urls.includes(target))return;e.respondWith((async()=>{const c=await caches.open(CURRENT);if(u.searchParams.has('repair')){const r=await fetch(new Request(target,{cache:'reload'}));if(r.ok)await c.put(target,r.clone());return r;}const hit=await c.match(target);if(e.request.mode==='navigate'){try{const fresh=await fetch(new Request(target,{cache:'reload'}));if(fresh.ok){await c.put(target,fresh.clone());return fresh;}}catch(err){}if(hit)return hit;}if(hit)return hit;const r=await fetch(new Request(target,{cache:'reload'}));if(r.ok)await c.put(target,r.clone());return r;})());});
async function clean(){const c=await caches.open(CURRENT);for(const u of urls.slice(0,5))if(!await c.match(u))throw Error('現行キャッシュ未完成');let n=0;for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CURRENT&&await caches.delete(k))n++;return n;}
self.addEventListener('message',e=>{if(e.data?.type==='TOK_STORAGE_CLEAN'&&e.ports[0])e.waitUntil((async()=>{try{e.ports[0].postMessage({ok:true,removed:await clean()});}catch(err){e.ports[0].postMessage({ok:false,error:String(err)});}})());});
