/* Разметка карточек и блоков главной. Чистые функции «данные → HTML»: ими же tools/first.js заранее рисует страницу,
   поэтому гость видит блюда до загрузки скриптов, а готовое потом не перерисовывается */
'use strict';
/* главное блюдо раздела, оно открывает список крупным фото */
const leadOf=xs=>xs.find(m=>m.big&&m.l&&!m.stop)||xs.find(m=>m.t==='h'&&m.l&&m.v.length&&!m.stop)||null;
/* каркас раздела до скриптов: тексты и цены настоящие, на месте фото силуэт точно такого же размера */
const headL=k=>`<header class="lh"><h1>${nb(k.t)}</h1><small>${pl(M.filter(m=>m.c===k.id).length,.../^(drinks|coffee)$/.test(k.id)?['напиток','напитка','напитков']:['блюдо','блюда','блюд'])}</small></header>`;
const skel=c=>{const k=CATS.find(x=>x.id===c),xs=M.filter(m=>m.c===c),gs=[...new Set(xs.map(m=>m.g))],lead=leadOf(xs),g=xs.filter(m=>m.g===gs[0]),L=lead&&lead.g===gs[0]?lead:null,r=[...(L?[L]:[]),...g.filter(m=>m!==L)].slice(0,6),no=h=>h.replace(/<img [^>]*>/g,'');return `${headL(k)}${gs.length>1?`<div class="chips jmp">${gs.map(g=>`<button type="button">${g||'Другое'} <small>${xs.filter(m=>m.g===g).length}</small></button>`).join('')}</div>`:''}<section class="gr">${gs.length>1?`<h2>${gs[0]||'Другое'}</h2>`:''}<div class="rows">${r.map(m=>no(row(m))).join('')}</div></section>`};
const hit=()=>M.filter(m=>m.t==='h');
const price=m=>!m.v.length?'<span class="ask">цену уточняйте</span>':`<span class="pr">${m.v.length>1?'<i>от</i> ':''}${m.old?`<s>${num(m.old[0])}</s> `:''}<b>${num(m.v[0][1])}</b> TJS</span>`;
const portion=m=>m.v.length>1?m.v.map(x=>x[0]).filter(Boolean).join(' / '):m.w||(m.v[0]&&m.v[0][0])||'';
/* на карточке сразу видно, где можно выбрать размер */
const many=m=>m.v.length>1?`<span class="vz">${pl(m.v.length,'размер','размера','размеров')}</span>`:portion(m)?`<span>${portion(m)}</span>`:'';
const tag=m=>{const t=tagT(m);return t?'\u2060'+t:''},tagT=m=>m.stop?'<em class="tg no">Сегодня нет</em>':m.old?`<em class="tg">−${m.pct}%</em>`:m.t==='h'?'<em class="tg">Хит</em>':m.t==='n'?'<em class="tg">Новинка</em>':'';
/* широкие снимки держат свою форму, у обрезанных кадром края уходят в тень */
const RT={'dish/096-w.webp':'860/447','dish/f04.webp':'4/3','dish/f05.webp':'4/3','dish/f08.webp':'4/3','dish/f09.webp':'4/3'},SOFT=new Set(['t02','t01','t41','114','114-l','t14'].map(x=>`dish/${x}.webp`)),ratio=u=>RT[u]?` style="aspect-ratio:${RT[u]};--r:calc(${RT[u]})"`:'',soft=u=>SOFT.has(u)?' class="soft"':'';
const pic=u=>`<span class="cl"${ratio(u)}><img${soft(u)} ${src(u)} alt="" loading="lazy" decoding="async"></span>`;
/* лицо раздела: тарелка с этим блюдом. Загрузили свой значок в админке, покажем его. Выключили тарелки, вернутся золотые значки */
const PLT=new Set(['salad','soup','hot','grill','fish','pizza','rolls','side','dessert','drinks','coffee','*h']);
const face=(c,big)=>{if(/^ph:/.test(c.ico||''))return {u:c.ico};const m=leadOf(M.filter(m=>c.id==='*h'?m.t==='h':m.c===c.id))||M.find(m=>m.c===c.id&&m.i);if(big&&m)return {u:m.l||m.i};if(C.look.plates===false)return {u:ico(c.ico),lin:1};if(PLT.has(c.id))return {u:`plates/${c.id==='*h'?'hits':c.id}.webp`};return m?{u:m.i||m.l}:{u:ico(c.ico),lin:1}};
/* все блюда в разделе одинаковые: рамка, текст слева, фото в окошке справа. Свои фото из админки заполняют окошко целиком */
const row=(m,id)=>`<article class="it${m.i?'':' np'}${m.stop?' off':''}" data-d="${m.id}"${id?` id="${m.id}"`:''}><div class="tx"><h3><button type="button">${nb(m.n)}${tag(m)}</button></h3>${m.d?`<p>${nb(m.d)}</p>`:''}<div class="mt">${price(m)}${many(m)}</div></div>${m.i?`<div class="ph${/^ph:/.test(m.i)||RT[m.i]||SOFT.has(m.i)?' fu':m.i==='dish/096.webp'?' lg':''}">${pic(m.i)}</div>`:''}<div class="qa" data-qa="${m.id}"></div></article>`;
const feat=(m,id)=>`<article class="it ft${m.stop?' off':''}" data-d="${m.id}"${id?` id="${m.id}"`:''}><div class="ph">${pic(m.l,m)}</div><div class="tx"><h3><button type="button">${nb(m.n)}${tag(m)}</button></h3>${m.d?`<p>${nb(m.d)}</p>`:''}<div class="mt">${price(m)}${many(m)}</div></div><div class="qa" data-qa="${m.id}"></div></article>`;
/* маленькая карточка: сначала лёгкое фото из списка, чёткое подставляется позже, когда всё нужное уже загружено */
const tile=m=>`<article class="it tl${m.stop?' off':''}" data-d="${m.id}"><div class="ph">${m.i&&m.l&&m.l!==m.i&&!/^ph:/.test(m.l)?pic(m.i).replace('<img ',`<img data-l="${m.l}" `):pic(m.l||m.i)}</div><div class="tx"><h3><button type="button">${nb(m.n)}</button></h3><div class="mt">${price(m)}</div></div><div class="qa" data-qa="${m.id}"></div></article>`;
const medal=(c,on)=>{const f=face(c);return `<button type="button" class="md${on?' on':''}" data-cat="${c.id}"><i${f.lin?' class="lin"':''}><img ${src(f.u)} alt="" width="74" height="74" loading="lazy"></i><span>${c.l}</span></button>`};
const at=p=>p.split('.').reduce((o,k)=>o==null?o:o[k],C),telA=t=>`<a href="tel:${dig(t)}">${t}</a>`,okUrl=u=>/^https:\/\/[^\s"']+$/.test(u||'')?u:'';
const para=t=>String(t||'').split('\n').filter(x=>x.trim()).map(x=>`<p>${nb(x).replace(/\+992[\d \u00a0]{9,}\d/g,telA)}</p>`).join('');
const chev='<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
/* пакет со списком раскрывается, остальное показываем сразу */
const accC=c=>c.li&&c.li.length?`<details class="${c.hl?'hl':''}"><summary><span><b>${c.b||c.h||''}</b><small>${c.m||''}</small></span>${chev}</summary><div><ul>${c.li.map(x=>`<li>${nb(x)}</li>`).join('')}</ul>${para(c.p)}</div></details>`:ptC(c);
const ptC=c=>`<div class="pt${c.hl?' hl':''}">${c.m?`<small>${c.m}</small>`:''}${c.b?`<b>${c.b}</b>`:''}${c.h?`<b>${okUrl(c.url)?`<a href="${c.url}" target="_blank" rel="noopener">${c.h}</a>`:c.h}</b>`:''}${para(c.t||c.p)}${c.tel?`<a class="tl2" href="tel:${dig(c.tel)}">${c.tel}</a>`:''}</div>`;
const plC=c=>{const ad=/(^|\s)(ул|пр|просп|улица|проспект)[.\s]/i.test(c.h||'');return `<div class="place"><small>${c.m||''}</small><b>${c.h||''}</b>${para(c.p)}<div class="pb">${c.tel?`<a class="btn sm" href="tel:${dig(c.tel)}">${c.tel}</a>`:''}${ad?`<a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Душанбе, '+c.h.replace(/\u00a0/g,' '))}">Маршрут</a>`:''}${okUrl(c.url)?`<a class="btn sm" target="_blank" rel="noopener" href="${c.url}">Открыть</a>`:''}</div></div>`};
const DN=['','по понедельникам','по вторникам','по средам','по четвергам','по пятницам','по субботам','по воскресеньям'],MN=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const when=p=>{const a=[];if(p.days&&p.days.length&&p.days.length<7)a.push(p.days.slice().sort().map((d,i)=>i?DN[d].slice(3):DN[d]).join(', ').replace(/, ([^,]*)$/,' и $1'));if(p.to){const [,m,d]=p.to.split('-');a.push(`до ${+d} ${MN[m-1]}`)}return a.join(', ')};
const D2={понедельник:'Пн',вторник:'Вт',среда:'Ср',четверг:'Чт',пятница:'Пт',суббота:'Сб',воскресенье:'Вс'};
function starters(){const h=hit().filter(m=>m.l&&m.v.length&&!m.stop),big=h.find(m=>m.big)||h[0],s=new Set([big&&big.c]),r=[];for(const m of h)if(m!==big&&!s.has(m.c)){s.add(m.c);r.push(m)}for(const m of h)if(r.length<4&&m!==big&&!r.includes(m))r.push(m);return [big,r.slice(0,4)]}
/* лента разделов: k=1 настоящие кнопки, остальное копии для бесшовного круга */
const ribList=()=>[...CATS,...(hit().length?[{id:'*h',l:'Хиты',t:'Хиты',ico:'feast'}]:[])];
const ribSet=k=>ribList().map((c,i)=>{const f=face(c);return `<button type="button" class="rb-i${f.lin?' lin':''}" data-cat="${c.id}"${k===1?` aria-label="${c.t}"`:' tabindex="-1" aria-hidden="true"'}><span class="rb-c"><img ${src(f.u)} alt="" width="68" height="68"${i>5?' loading="lazy"':''} draggable="false"></span><span class="rb-l">${c.l}</span></button>`}).join('');
const promoC=p=>{const h=p.href||'',a=/^(menu|dish):/.test(h)?`<button type="button" class="btn sm" data-pgo="${h}">${p.btn||'Смотреть'}</button>`:h==='tel'?`<a class="btn sm" href="tel:${dig(C.phone)}">${p.btn||'Позвонить'}</a>`:okUrl(h)?`<a class="btn sm" href="${h}" target="_blank" rel="noopener">${p.btn||'Подробнее'}</a>`:'',w=when(p);return `<article class="pc">${p.img?`<div class="ph">${pic(p.img)}</div>`:''}<div class="tx">${p.badge?`<em class="tg">${p.badge}</em>`:''}<h3>${nb(p.t||'')}</h3>${para(p.d)}${w?`<small>${w}</small>`:''}${a}</div></article>`};
const gal=()=>(C.atmos.gal||[]).filter(x=>!x.hide&&okImg(x.i)),lunchL=i=>{const d=C.lunch.days[i];return d?[...d.x,...C.lunch.always].filter(Boolean).map(x=>`<li>${nb(x)}</li>`).join(''):''};
/* что лежит в каком блоке главной */
const VIEW={
  '#hl':()=>{const [b,r]=starters();return b?feat(b)+`<div class="tls">${r.map(tile).join('')}</div><button type="button" class="btn wide" data-cat="*h">Все хиты</button>`:''},
  '#plist':()=>C.promos.filter(inDates).map(promoC).join(''),
  '#gal':()=>{const g=gal();return g.slice(0,3).map((x,i)=>`<button type="button" data-g="${i}" aria-label="${x.c||'Фото зала'}"><img ${src(x.i)} alt="" loading="lazy" decoding="async">${i===2&&g.length>3?`<span>Ещё ${g.length-3}</span>`:''}</button>`).join('')},
  '#points':()=>(C.events.points||[]).filter(c=>!c.hide).map(ptC).join(''),
  '#days':()=>C.lunch.days.map((d,i)=>`<button type="button" aria-pressed="false" aria-label="${d.n}">${D2[low(d.n)]||d.n.slice(0,3)}</button>`).join('')
};
for(const k of ['newyear','kids','delivery','contacts'])VIEW[`[data-cards=${k}]`]=()=>(C[k].cards||[]).filter(c=>!c.hide).map(k==='contacts'?plC:accC).join('');
/* меняем блок, только если в нём правда что-то изменилось */
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const fill=(e,html)=>{const h=hash(html);if(e.dataset.h===h)return false;e.innerHTML=html;e.dataset.h=h;return true};
