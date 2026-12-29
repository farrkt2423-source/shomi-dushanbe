/* Меню открывается и при плохой связи: страница и данные сначала из сети, при обрыве из памяти; фото из памяти сразу */
const V='shomi-2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),base=new URL('./',self.location).pathname;if(r.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(base))return;const p=u.pathname.slice(base.length);if(p.startsWith('admin')||p.endsWith('.mp4')||r.headers.has('range'))return;/* видео iPhone просит кусками, это отдаём сети напрямую */
  const save=x=>{if(x&&x.ok&&x.status===200){const c=x.clone();e.waitUntil(caches.open(V).then(k=>k.put(r.mode==='navigate'?base:r,c)))}return x};
  if(/^(dish|plates|icons|gal|cloth|fonts|img)\//.test(p)){e.respondWith(caches.match(r).then(h=>{const n=fetch(r).then(save);if(h){n.catch(()=>{});return h}return n}));return}
  e.respondWith(new Promise((ok,no)=>{let done=false;const old=()=>caches.match(r.mode==='navigate'?base:r),t=setTimeout(()=>old().then(h=>{if(h&&!done){done=true;ok(h)}}),3500);
    fetch(r).then(save).then(x=>{clearTimeout(t);if(!done){done=true;ok(x)}}).catch(x=>{clearTimeout(t);if(!done)old().then(h=>{done=true;h?ok(h):no(x)})})}))});
