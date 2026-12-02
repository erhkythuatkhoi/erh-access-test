/* QLDA V8 activation: only this directory; no other cache/registration modifications. */
const SCOPE='/erh-access-test/cai-app-qlda/';
const CACHE='erh-qlda-installer-v8-icons';
const ICONS=['./icon-192.png?v=4','./icon-512.png?v=4','./icon-maskable-512.png?v=4','./apple-touch-icon.png?v=4','./favicon.png?v=4'];
const allowed=new URL(self.registration.scope).pathname===SCOPE;
self.addEventListener('install',e=>{if(!allowed){e.waitUntil(Promise.reject(new Error('QLDA_WRONG_SCOPE')));return;}e.waitUntil(self.skipWaiting());});
self.addEventListener('activate',e=>{if(allowed)e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(!allowed||e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(SCOPE))return;
 // QLDA MASTER: always revalidate startup/UI/adapter; never cache application HTML, RPC or session data.
 const live=['','index.html','pwa-start.html','qlda-ui-v8.html','launcher-config.js','installer.js','ql-da-bridge-v8.js','version.json'];
 if(live.includes(u.pathname.slice(SCOPE.length))){e.respondWith(fetch(e.request,{cache:'no-store'}));return;}
 if(!ICONS.some(f=>new URL(f,self.registration.scope).href===u.href))return;
 e.respondWith((async()=>{try{const r=await fetch(e.request);if(r.ok){try{const c=await caches.open(CACHE);await c.put(e.request,r.clone());}catch(_){} }return r;}catch(_){const c=await caches.open(CACHE);return (await c.match(e.request))||Response.error();}})());
});

/* TB01 QLDA V2 — only this scope */
self.addEventListener('push',e=>{if(!allowed)return;e.waitUntil((async()=>{let p;try{p=e.data.json();}catch(_){return;}if(p?.app!=='qlda'||typeof p.id!=='string'||typeof p.title!=='string')return;await self.registration.showNotification(p.title,{body:p.body,icon:new URL('./icon-192.png?v=4',self.registration.scope).href,tag:'tb01-'+p.id,renotify:!!p.repeat,data:{id:p.id}});try{if(p.count>0&&self.navigator.setAppBadge)await self.navigator.setAppBadge(p.count);else if(p.count===0&&self.navigator.clearAppBadge)await self.navigator.clearAppBadge();}catch(_){}for(const c of await self.clients.matchAll({type:'window',includeUncontrolled:true}))if(c.url.startsWith(self.registration.scope))c.postMessage({type:'TB01_REFRESH'});})());});
self.addEventListener('notificationclick',e=>{if(!allowed||!e.notification.tag.startsWith('tb01-'))return;e.notification.close();e.waitUntil((async()=>{const u=new URL('./qlda-ui-v8.html',self.registration.scope);u.searchParams.set('tb01',e.notification.data.id);for(const c of await self.clients.matchAll({type:'window',includeUncontrolled:true})){if(c.url.startsWith(self.registration.scope)&&new URL(c.url).pathname.endsWith('/qlda-ui-v8.html')){c.postMessage({type:'TB01_REFRESH',id:e.notification.data.id});return c.focus();}}return self.clients.openWindow(u.href);})());});
