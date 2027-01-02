/* Данные: content.js, поверх него опубликованное из админки. Здесь же проверка всего, что пришло из базы */
'use strict';
/* ===== данные: content.js, поверх него то, что опубликовано в админке ===== */
const FB=window.SHOMI_FB||{},LSC='shomi_content',PREVIEW=START.preview;
// тексты из базы никогда не становятся разметкой, ссылки и картинки только разрешённых видов
const tidy=v=>typeof v==='string'?v.replace(/[<>`]/g,'').replace(/"([^"]*)"/g,'«$1»').replace(/"/g,''):Array.isArray(v)?v.map(tidy):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k])=>/^[^<>"'`]+$/.test(k)).map(([k,x])=>[k,tidy(x)])):v;
const okImg=u=>/^(ph:[\w-]+|(dish|gal|cloth|icons|plates)\/[\w-]+\.(webp|png|jpg))$/.test(u||'')?u:'';
const okId=x=>/^[\w-]{1,40}$/.test(x||'');
const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const src=u=>(u=okImg(u))?u.startsWith('ph:')?`src="${BLANK}" data-ph="${u.slice(3)}"`:`src="${u}"`:`src="${BLANK}"`;
const ico=x=>/^ph:/.test(x||'')?x:`icons/${/^[\w-]+$/.test(x||'')?x:'all'}.webp`;

/* загруженные через админку фото: сначала память браузера, потом база */
const PH=(()=>{let db;const mem={},open=()=>db=db||new Promise((ok,no)=>{const r=indexedDB.open('shomi',1);r.onupgradeneeded=()=>['ph','ver'].forEach(n=>r.result.createObjectStore(n));r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  const st=(m,f)=>open().then(d=>new Promise((ok,no)=>{const q=f(d.transaction('ph',m).objectStore('ph'));q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}));
  const get=id=>mem[id]=mem[id]||(async()=>{let u=await st('readonly',s=>s.get(id)).catch(()=>0);if(u)return u;if(!FB.pid)throw 0;
    const r=await fetch(`https://firestore.googleapis.com/v1/projects/${FB.pid}/databases/(default)/documents/photos/${id}?key=${FB.key}`);if(!r.ok){delete mem[id];throw r.status}
    const f=(await r.json()).fields;u=`data:${/^image\/(webp|png|jpeg)$/.test(f.t.stringValue)?f.t.stringValue:'image/webp'};base64,${f.b.bytesValue}`;st('readwrite',s=>s.put(u,id)).catch(()=>{});return u})();
  const load=im=>{const id=im.dataset.ph;if(!okId(id))return;get(id).then(u=>{if(im.dataset.ph===id){im.src=u;im.removeAttribute('data-ph')}}).catch(()=>{delete mem[id]})};
  const io=new IntersectionObserver(a=>a.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);load(e.target)}}),{rootMargin:'700px'});
  new MutationObserver(l=>l.forEach(m=>{if(m.type==='attributes')return m.target.dataset.ph&&load(m.target);m.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches('img[data-ph]'))io.observe(n);n.querySelectorAll('img[data-ph]').forEach(i=>io.observe(i))}})})).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-ph']});
  return {set:(im,u)=>{u=okImg(u);if(im.dataset.u===u)return;im.dataset.u=u;if(u.startsWith('ph:')){im.src=BLANK;im.dataset.ph=u.slice(3)}else{im.removeAttribute('data-ph');im.src=u||BLANK}}}})();

/* название на сайте одно, как на логотипе. Раньше опубликованная версия могла хранить старое латинское */
/* в ленте разделов теперь значки-кнопки. Опубликованные раньше настройки переводим один раз, дальше решает переключатель в «Оформлении» */
const lookFix=r=>r&&r.look&&!r.look.v?{...r,look:{...r.look,plates:false,v:2}}:r;
/* старые блюда без подтверждения ресторана (b1…b68) убраны из меню, в том числе из уже опубликованного. Новые блюда из админки получают id на n… */
const oldB=/^b([1-9]|[1-5]\d|6[0-8])$/,dropFix=r=>!r||!Array.isArray(r.items)?r:{...r,items:r.items.filter(m=>!(m&&oldB.test(m.id))).map(m=>{if(!m||!oldB.test(m.p))return m;const o={...m};delete o.p;return o})};
/* фото и объёмы покупных напитков: один раз подставляем в уже опубликованное меню. Своё фото и свои цены не трогаем, дальше решает админка */
const drinkFix=r=>{if(!r||!r.look||r.look.p>1||!Array.isArray(r.items))return r;return {...r,look:{...r.look,p:2},items:r.items.map(m=>{const d=m&&/^a10(6[6-9]|7[0-4])$/.test(m.id)&&window.CONTENT.items.find(x=>x.id===m.id);if(!d)return m;const o={...m},v=m.v;if(!m.i){o.i=d.i;o.l=d.l}
  if(d.v.length>1&&Array.isArray(v)&&v.length===1&&v[0]&&!v[0][0]&&+v[0][1]===(m.id==='a1067'?18:9))o.v=d.v.map(a=>[...a]);return o})}};
/* акции и число гостей сверены с Instagram ресторана: один раз правим в уже опубликованном, если там остался наш старый текст */
const infoFix=r=>{if(!r||!r.look||r.look.p>2)return r;const D=window.CONTENT,o={...r,look:{...r.look,p:3}},sw=(t,a,b)=>typeof t==='string'?t.replace(a,b):t;
  if(Array.isArray(r.promos)){const d=k=>D.promos.find(p=>p.id===k);o.promos=r.promos.map(p=>p&&p.id==='p1'&&!p.on&&!+p.pct&&p.t===d('p1').t?{...p,on:true,pct:15,img:p.img==='dish/096-w.webp'?d('p1').img:p.img}:p);if(!o.promos.some(p=>p&&p.id==='p2'))o.promos.push({...d('p2')})}
  if(r.hero)o.hero={...r.hero,tag:sw(r.hero.tag,'Банкеты до 40 гостей','Банкеты до 220 гостей')};
  if(r.events&&Array.isArray(r.events.points))o.events={...r.events,points:r.events.points.map(x=>x&&x.b==='Банкетные зоны на 15–40 гостей'?{...D.events.points[0]}:x&&x.b==='Ресторан целиком'?{...x,b:'Ресторан целиком до 220 гостей'}:x)};return o};
const heroFix=r=>{const h=r&&r.hero;if(!h||h.v>=3)return r;const o={...h,v:3};if(h.t1==='Шоми'&&h.t2==='Душанбе'){o.t1='Shomi';o.t2='Dushanbe'}if(h.btn1==='Забронировать стол'||h.btn1==='Забронировать')o.btn1='Бронь';return {...r,hero:o}};
let C,M=[],CATS=[],SUBI={},BYID={};
/* время Душанбе (UTC+5): по нему включаются акции и день обеда */
const dush=()=>{const d=new Date(Date.now()+18e6);return {iso:d.toISOString().slice(0,10),wd:d.getUTCDay()||7}};
const inDates=p=>{const t=dush().iso;return p.on&&(!p.from||p.from<=t)&&(!p.to||t<=p.to)};
const inDay=p=>!(p.days&&p.days.length)||p.days.includes(dush().wd);
const hits=(p,m)=>{const [k,...r]=(p.scope||'').split(':'),v=r.join(':');return k==='all'||k==='c'&&m.c===v||k==='g'&&m.c+'/'+m.g===v||k==='i'&&v.split(',').includes(m.id)};
function data(raw){
  C=raw;SUBI=C.subico||{};BYID={};
  const cs=C.cats.filter(c=>!c.hide&&okId(c.id)),vis=new Set(cs.map(c=>c.id)),sale=C.promos.filter(p=>+p.pct>0&&inDates(p)&&inDay(p));
  M=C.items.filter(m=>!m.hide&&okId(m.id)&&vis.has(m.c)).map(m=>{
    const x={...m,d:m.d||'',g:m.g||'',i:okImg(m.i),l:okImg(m.l)||okImg(m.i),v:(m.v||[]).filter(a=>+a[1]>0).map(a=>[String(a[0]||''),+a[1]])};
    const pct=Math.min(90,Math.max(0,...sale.filter(p=>hits(p,m)).map(p=>+p.pct)));
    if(pct&&x.v.length){x.pct=pct;x.old=x.v.map(a=>a[1]);x.v=x.v.map(a=>[a[0],Math.max(1,Math.round(a[1]*(1-pct/100)))])}
    return BYID[x.id]=x});
CATS=cs.filter(c=>M.some(m=>m.c===c.id)).map(c=>({id:c.id,t:c.t,l:c.l||c.t,ico:c.ico,n:M.filter(m=>m.c===c.id).length}));
  window.DISHES=BYID;window.SHOMI={phone:C.phone,src,menu:!!C.look.menu,orders:!!(C.look.orders&&!C.look.menu&&FB.pid&&!PREVIEW),fb:FB}}

/* ===== мелочи, нужные всем ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const RM=matchMedia('(prefers-reduced-motion: reduce)'),WIDE=matchMedia('(min-width:960px)');
const nb=t=>String(t).replace(/(^|[\s«(])([а-яё]{1,2}|\d+) (?=\S)/gi,'$1$2\u00a0');
const pl=(n,a,b,c)=>{const x=n%100,y=n%10;return n+' '+(x>10&&x<20?c:y===1?a:y>1&&y<5?b:c)};
const num=n=>(Math.round(n*100)/100).toLocaleString('ru-RU').replace(/\s/g,'\u00a0'),money=n=>num(n)+'\u00a0TJS';
const dig=t=>String(t).replace(/[^+\d]/g,''),low=t=>String(t).toLowerCase().replace(/ё/g,'е');
const buzz=(n=8)=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const ls={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* цифры меняются прокруткой, а не скачком */
function roll(el,t){const o=el.dataset.v||'';if(o===t)return;el.dataset.v=t;const up=parseFloat(dig(t))>=parseFloat(dig(o)||0);if(!o||RM.matches||!el.animate){el.textContent=t;return}
  el.innerHTML=[...t].map((c,i)=>`<span class="rd">${c===' '?'\u00a0':c}</span>`).join('');const a=[...t].reverse(),b=[...o].reverse();[...el.children].reverse().forEach((s,i)=>{if(a[i]!==b[i])s.animate([{transform:`translateY(${up?70:-70}%)`,opacity:0},{transform:'none',opacity:1}],{duration:320,delay:i*22,fill:'backwards',easing:'cubic-bezier(.2,.9,.3,1)'})})}
