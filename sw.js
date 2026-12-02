const V='sand-v5';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.add('./').catch(()=>{})))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 // navigations: network first, cache fallback (fresh pages after deploys, instant offline shell from precache)
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(h=>h||caches.match('./'))));return}
 // static assets: stale-while-revalidate
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r);const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>hit);return hit||net}))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){d={title:'سند',body:e.data?e.data.text():''}}
 var tag=d.tag||('sand-'+Date.now());
 var important=/order|chat|ticket|return|payment|deliver|withdraw|affiliate|human/i.test(String(d.tag||''))||d.sticky===true;
 e.waitUntil(self.registration.showNotification(d.title||'سند',{body:d.body||'',icon:'icon-192.png',badge:'favicon.png',tag:tag,renotify:true,dir:'rtl',lang:'ar',vibrate:[140,70,140,70,240],requireInteraction:important,actions:[{action:'open',title:'فتح'},{action:'dismiss',title:'إغلاق'}],data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();if(e.action==='dismiss')return;
 const url=new URL(e.notification.data&&e.notification.data.url||'./',self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.split('#')[0]===url.split('#')[0]&&'focus' in c){c.navigate&&c.navigate(url);return c.focus()}}return self.clients.openWindow(url)}))});
