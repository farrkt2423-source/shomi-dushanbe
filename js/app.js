/* Экраны, навигация, меню, поиск, главная */
'use strict';
/* ================= навигация: экран + шторка, кнопка «назад» телефона работает как в приложении ================= */
const VW={home:$('#home'),menu:$('#menu'),find:$('#find')};
let cur={v:'home',c:''},sheet=null,back0=null;const pos={},key=s=>s.v+':'+(s.v==='menu'?s.c:'');
const put=(st,rep)=>{if(PREVIEW)return;try{history[rep?'replaceState':'pushState'](st,'')}catch(e){}};
put(cur,true);
function show(st,dir=0){const same=key(st)===key(cur),was=cur;cur={v:st.v,c:st.c||''};
  if(!same||dir===2){for(const k in VW)VW[k].hidden=k!==cur.v;root.dataset.v=cur.v;if(cur.v==='menu')drawMenu(cur.c);
    const y=dir===1||dir===2?0:pos[key(cur)]||0;scrollTo({top:y,behavior:'instant'});lastY=y;root.classList.remove('dn');
    const el=cur.v==='menu'?$('#list'):VW[cur.v],a=CATS.findIndex(c=>c.id===was.c),b=CATS.findIndex(c=>c.id===cur.c),d=was.v==='menu'&&cur.v==='menu'?(b>=a?1:-1):cur.v==='home'?-1:1;
    if(!RM.matches&&el.animate&&!PREVIEW)el.animate([{opacity:0,transform:`translate3d(${d*28}px,0,0)`},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})}
  dock()}
/* переход вперёд. Если открыта шторка, новый экран занимает её место в истории */
function nav(v,c=''){if(v==='menu'&&!c)c=lastCat&&CATS.some(x=>x.id===lastCat)?lastCat:CATS[0].id;const st={v,c},re=!!sheet;pos[key(cur)]=scrollY;if(sheet)hide();
  if(key(st)===key(cur)){if(re)put(st,true);scrollTo({top:0,behavior:RM.matches?'instant':'smooth'});return dock()}put(st,re);show(st,1)}
let closing=false;
function openS(id,o={}){const st={...cur,sh:id};if(sheet&&sheet.id==='s-'+id)return;if(sheet){hide(true);put(st,true)}else put(st);back0=document.activeElement;const el=$('#s-'+id);sheet=el;el.hidden=false;$('#ov').hidden=false;el.style.transform='';const b=$('.shb',el);if(b)b.scrollTop=0;
  root.classList.add('lock');void el.offsetWidth;el.classList.add('on');$('#ov').classList.add('on');dock();el.tabIndex=-1;if(!o.keep)el.focus({preventScroll:true})}
function hide(swap){const el=sheet;if(!el)return;sheet=null;el.classList.remove('on');el.style.transform='';if(!swap){$('#ov').classList.remove('on');root.classList.remove('lock')}
  setTimeout(()=>{if(!el.classList.contains('on'))el.hidden=true;if(!sheet)$('#ov').hidden=true},RM.matches?0:340);if(!swap&&back0&&back0.isConnected)back0.focus({preventScroll:true});dispatchEvent(new CustomEvent('shomi:closed',{detail:el.id}));dock()}
function closeS(){if(!sheet)return;if(history.state&&history.state.sh)history.back();hide()}
addEventListener('popstate',e=>{const st=e.state||{v:'home',c:''};if(sheet&&!st.sh)hide();if(st.sh&&!sheet)put({v:st.v,c:st.c},true);if(key(st)!==key(cur)){pos[key(cur)]=scrollY;show(st,0)}});
$('#ov').addEventListener('click',closeS);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet)closeS();if(e.key==='Tab'&&sheet){const f=$$('button,a[href],input,textarea',sheet).filter(x=>x.offsetParent&&!x.disabled),i=f.indexOf(document.activeElement);if(f.length&&(e.shiftKey?i<=0:i===f.length-1)){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}});
/* шторку тянут вниз пальцем: за ручку всегда, за содержимое только когда оно докручено до верха */
$$('.sh').forEach(sh=>{let y0=null,t0=0,dy=0,x0=0,ok=false;const b=$('.shb',sh);
  sh.addEventListener('touchstart',e=>{const inB=b&&b.contains(e.target);if(sh.classList.contains('full')||e.target.closest('input,textarea')||inB&&b.scrollTop>0||WIDE.matches){y0=null;return}y0=e.touches[0].clientY;x0=e.touches[0].clientX;t0=e.timeStamp;dy=0;ok=!inB},{passive:true});
  sh.addEventListener('touchmove',e=>{if(y0===null)return;const d=e.touches[0].clientY-y0;if(!ok){if(d<-6||Math.abs(e.touches[0].clientX-x0)>Math.abs(d)+4){y0=null;return}if(d<8)return;ok=true}dy=Math.max(0,d);if(dy>0&&e.cancelable)e.preventDefault();sh.classList.add('drag');sh.style.transform=`translate3d(0,${dy}px,0)`;$('#ov').style.opacity=Math.max(.15,1-dy/520)},{passive:false});
  const end=e=>{if(y0===null)return;y0=null;sh.classList.remove('drag');$('#ov').style.opacity='';const v=dy/Math.max(1,e.timeStamp-t0);if(dy>110||dy>28&&v>.55)closeS();else sh.style.transform=''};sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end)});

/* нижняя панель: на экране меню кнопка «Меню» превращается в «Разделы» */
function dock(){const a=sheet&&{'s-cart':'cart','s-book':'book'}[sheet.id]||cur.v;$$('#dock button').forEach(b=>{const on=b.dataset.dock===a;on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});$('#dock').classList.toggle('inm',cur.v==='menu')}
/* верх прячется при движении вниз и возвращается при движении вверх */
let lastY=0,acc=0;addEventListener('scroll',()=>{const y=Math.max(0,scrollY),d=y-lastY;lastY=y;if(root.classList.contains('lock'))return;acc=d>0===acc>0?acc+d:d;if(y<90)root.classList.remove('dn');else if(acc>14)root.classList.add('dn');else if(acc<-26)root.classList.remove('dn');root.classList.toggle('sc',y>8)},{passive:true});

/* ================= карточка блюда ================= */
const price=m=>!m.v.length?'<span class="ask">цену уточняйте</span>':`<span class="pr">${m.v.length>1?'<i>от</i> ':''}${m.old?`<s>${num(m.old[0])}</s> `:''}<b>${num(m.v[0][1])}</b> TJS</span>`;
const portion=m=>m.v.length>1?m.v.map(x=>x[0]).filter(Boolean).join(' / '):m.w||(m.v[0]&&m.v[0][0])||'';
const tag=m=>m.stop?'<em class="tg no">Сегодня нет</em>':m.old?`<em class="tg">−${m.pct}%</em>`:m.t==='h'?'<em class="tg">Хит</em>':m.t==='n'?'<em class="tg">Новинка</em>':'';
const pic=(u,m)=>`<span class="cl"><img ${src(u)} alt="" loading="lazy" decoding="async"></span>`;
const row=(m,id)=>`<article class="it${m.i?'':' np'}${m.stop?' off':''}" data-d="${m.id}"${id?` id="${m.id}"`:''}><div class="tx"><h3><button type="button">${nb(m.n)}</button></h3>${tag(m)}${m.d?`<p>${nb(m.d)}</p>`:''}<div class="mt">${price(m)}${portion(m)?`<span>${portion(m)}</span>`:''}</div></div>${m.i?`<div class="ph">${pic(m.i,m)}</div>`:''}<div class="qa" data-qa="${m.id}"></div></article>`;
const feat=(m,id)=>`<article class="it ft${m.stop?' off':''}" data-d="${m.id}"${id?` id="${m.id}"`:''}><div class="ph">${pic(m.l,m)}</div><div class="tx"><h3><button type="button">${nb(m.n)}</button></h3>${tag(m)}${m.d?`<p>${nb(m.d)}</p>`:''}<div class="mt">${price(m)}${portion(m)?`<span>${portion(m)}</span>`:''}</div></div><div class="qa" data-qa="${m.id}"></div></article>`;
const tile=m=>`<article class="it tl${m.stop?' off':''}" data-d="${m.id}"><div class="ph">${pic(m.l||m.i,m)}</div><div class="tx"><h3><button type="button">${nb(m.n)}</button></h3><div class="mt">${price(m)}</div></div><div class="qa" data-qa="${m.id}"></div></article>`;
const medal=(c,on)=>`<button type="button" class="md${on?' on':''}" data-cat="${c.id}"><i><img ${src(ico(c.ico))} alt="" width="44" height="44" loading="lazy"></i><span>${c.l}</span></button>`;

/* ================= меню: один раздел на экран ================= */
let lastCat='';const hit=()=>M.filter(m=>m.t==='h');
function drawRail(){$('#tr').innerHTML='<i class="ln"></i>'+CATS.map(c=>`<button type="button" role="tab" data-cat="${c.id}">${c.l}</button>`).join('');$('#mside').innerHTML=CATS.map(c=>`<button type="button" data-cat="${c.id}"><img ${src(ico(c.ico))} alt="" width="34" height="34"><span>${c.t}</span><small>${c.n}</small></button>`).join('')}
function rail(c){const tr=$('#tr'),rl=$('#rail'),b=$(`[data-cat="${c}"]`,tr);$$('#tr [data-cat],#mside [data-cat]').forEach(x=>{const on=x.dataset.cat===c;x.setAttribute('aria-selected',on);x.classList.toggle('on',on)});if(!b)return;const ln=$('.ln',tr);ln.style.transform=`translate3d(${b.offsetLeft+14}px,0,0) scaleX(${(b.offsetWidth-28)/100})`;
  const x=b.offsetLeft-(rl.clientWidth-b.offsetWidth)/2;rl.scrollTo({left:x,behavior:RM.matches||!ln.dataset.r?'instant':'smooth'});ln.dataset.r=1}
function drawMenu(c){if(!CATS.some(x=>x.id===c))c=CATS[0].id;lastCat=cur.c=c;const i=CATS.findIndex(x=>x.id===c),k=CATS[i],xs=M.filter(m=>m.c===c),gs=[...new Set(xs.map(m=>m.g))],nx=CATS[(i+1)%CATS.length],
    lead=xs.find(m=>m.big&&m.l&&!m.stop)||xs.find(m=>m.t==='h'&&m.l&&m.v.length&&!m.stop)||null;
  $('#list').innerHTML=`<header class="lh"><h1>${k.t}</h1><p>${pl(xs.length,'блюдо','блюда','блюд')}</p></header>${gs.length>1?`<div class="chips jmp">${gs.map((g,j)=>`<button type="button" data-j="${j}">${g||'Другое'} <small>${xs.filter(m=>m.g===g).length}</small></button>`).join('')}</div>`:''}
   ${gs.map((g,j)=>{const ys=xs.filter(m=>m.g===g),L=ys.includes(lead)?lead:null;return `<section class="gr" id="g-${j}">${gs.length>1?`<h2>${g||'Другое'}</h2>`:''}${L?feat(L,1):''}<div class="rows">${ys.filter(m=>m!==L).map(m=>row(m,1)).join('')}</div></section>`}).join('')}
   <div class="nx"><button type="button" class="nxb" data-cat="${nx.id}"><i class="mdi"><img ${src(ico(nx.ico))} alt="" width="40" height="40"></i><span><small>Дальше</small>${nx.t}</span><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><button type="button" class="btn" data-act="secs">Все разделы</button></div>`;
  rail(c);dispatchEvent(new Event('shomi:draw'))}
/* перейти к блюду и подсветить его */
function toDish(id,open){const m=BYID[id];if(!m)return;if(cur.v!=='menu'||cur.c!==m.c)nav('menu',m.c);else if(sheet)closeS();requestAnimationFrame(()=>{const e=document.getElementById(id);if(!e)return;scrollTo({top:e.getBoundingClientRect().top+scrollY-innerHeight*.3,behavior:'instant'});e.classList.remove('fl');void e.offsetWidth;e.classList.add('fl');if(open)dispatchEvent(new CustomEvent('shomi:dish',{detail:{id}}))})}

/* ================= поиск ================= */
let fil='';const FI=[['h','Хиты',m=>m.t==='h'],['n','Новинки',m=>m.t==='n'],['30','До 30 TJS',m=>m.v.length&&m.v[0][1]<=30],['60','До 60 TJS',m=>m.v.length&&m.v[0][1]<=60],['co','На компанию',m=>/компан|сет/i.test(m.g)]].map(([k,t,f])=>({k,t,f}));
/* прощаем окончания и одну опечатку: «шашлыки» найдёт «шашлык», «цезар» найдёт «цезарь» */
const near=(a,b)=>{if(b.includes(a))return true;if(a.length<5)return false;const s=a.slice(0,-1);if(b.includes(s))return true;for(let i=0;i+a.length-1<=b.length;i++){let d=0;for(let j=0;j<a.length&&d<2;j++)if(a[j]!==b[i+j])d++;if(d<2)return true}return false};
function found(){const w=low($('#q').value).split(/[^a-zа-я\d]+/).filter(Boolean),f=FI.find(x=>x.k===fil);if(!w.length&&!f)return null;return M.filter(m=>!f||f.f(m)).map(m=>{const n=low(m.n),d=low(m.d+' '+m.g+' '+(CATS.find(c=>c.id===m.c)||{}).t);let s=0;for(const x of w){const a=n.startsWith(x)?4:n.includes(x)?3:x.length>5&&n.includes(x.slice(0,-1))?2.7:d.includes(x)?2:near(x,n)?1.5:near(x,d)?1:0;if(!a)return null;s+=a}return [s+(m.i?.3:0)-(m.stop?1:0),m]}).filter(Boolean).sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
function drawFind(){const r=found();$('#qx').hidden=!$('#q').value;$$('#fch button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===fil));
  $('#fl').innerHTML=!r?`<p class="mut">Начните писать, например «плов», «креветки» или «лимонад».</p><div class="med">${CATS.map(c=>medal(c)).join('')}</div>`:r.length?`<p class="mut">${pl(r.length,'блюдо','блюда','блюд')}</p><div class="rows">${r.slice(0,60).map(m=>row(m)).join('')}</div>`:'<p class="mut">Такого блюда нет. Попробуйте короче или другим словом.</p>';dispatchEvent(new Event('shomi:draw'))}
$('#q').addEventListener('input',()=>{drawFind();scrollTo({top:0,behavior:'instant'})});$('#q').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
$('#qx').addEventListener('click',()=>{$('#q').value='';drawFind();$('#q').focus()});
$('#fch').innerHTML=FI.map(f=>`<button type="button" data-k="${f.k}" aria-pressed="false">${f.t}</button>`).join('');
$('#fch').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fil=fil===b.dataset.k?'':b.dataset.k;drawFind()});
function goFind(k){fil=k||'';if(k)$('#q').value='';nav('find');drawFind();if(!k)$('#q').focus()}

/* ================= главная ================= */
const at=p=>p.split('.').reduce((o,k)=>o==null?o:o[k],C),telA=t=>`<a href="tel:${dig(t)}">${t}</a>`,okUrl=u=>/^https:\/\/[^\s"']+$/.test(u||'')?u:'';
const para=t=>String(t||'').split('\n').filter(x=>x.trim()).map(x=>`<p>${nb(x).replace(/\+992[\d \u00a0]{9,}\d/g,telA)}</p>`).join('');
const chev='<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
/* пакет со списком раскрывается, остальное показываем сразу */
const accC=c=>c.li&&c.li.length?`<details class="${c.hl?'hl':''}"><summary><span><b>${c.b||c.h||''}</b><small>${c.m||''}</small></span>${chev}</summary><div><ul>${c.li.map(x=>`<li>${nb(x)}</li>`).join('')}</ul>${para(c.p)}</div></details>`:ptC(c);
const ptC=c=>`<div class="pt${c.hl?' hl':''}">${c.m?`<small>${c.m}</small>`:''}${c.b?`<b>${c.b}</b>`:''}${c.h?`<b>${okUrl(c.url)?`<a href="${c.url}" target="_blank" rel="noopener">${c.h}</a>`:c.h}</b>`:''}${para(c.t||c.p)}${c.tel?`<a class="tl2" href="tel:${dig(c.tel)}">${c.tel}</a>`:''}</div>`;
const plC=c=>{const ad=/(^|\s)(ул|пр|просп|улица|проспект)[.\s]/i.test(c.h||'');return `<div class="place"><small>${c.m||''}</small><b>${c.h||''}</b>${para(c.p)}<div class="pb">${c.tel?`<a class="btn sm" href="tel:${dig(c.tel)}">${c.tel}</a>`:''}${ad?`<a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Душанбе, '+c.h.replace(/\u00a0/g,' '))}">Маршрут</a>`:''}${okUrl(c.url)?`<a class="btn sm" target="_blank" rel="noopener" href="${c.url}">Открыть</a>`:''}</div></div>`};
const DN=['','по понедельникам','по вторникам','по средам','по четвергам','по пятницам','по субботам','по воскресеньям'],MN=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const when=p=>{const a=[];if(p.days&&p.days.length&&p.days.length<7)a.push(p.days.slice().sort().map((d,i)=>i?DN[d].slice(3):DN[d]).join(', ').replace(/, ([^,]*)$/,' и $1'));if(p.to){const [,m,d]=p.to.split('-');a.push(`до ${+d} ${MN[m-1]}`)}return a.join(', ')};
function promos(){const xs=C.promos.filter(inDates);$('#promo').hidden=!xs.length;$('#plist').innerHTML=xs.map(p=>{const h=p.href||'',a=/^(menu|dish):/.test(h)?`<button type="button" class="btn sm" data-pgo="${h}">${p.btn||'Смотреть'}</button>`:h==='tel'?`<a class="btn sm" href="tel:${dig(C.phone)}">${p.btn||'Позвонить'}</a>`:okUrl(h)?`<a class="btn sm" href="${h}" target="_blank" rel="noopener">${p.btn||'Подробнее'}</a>`:'',w=when(p);return `<article class="pc">${p.img?`<div class="ph">${pic(p.img)}</div>`:''}<div class="tx">${p.badge?`<em class="tg">${p.badge}</em>`:''}<h3>${nb(p.t||'')}</h3>${para(p.d)}${w?`<small>${w}</small>`:''}${a}</div></article>`}).join('')}
/* часы работы понимаем из текста «11:00–23:00» и говорим гостю, открыто ли сейчас */
function hours(){const m=/(\d{1,2}):(\d\d)\D+(\d{1,2}):(\d\d)/.exec(C.hero.time1||'');return m?{a:+m[1]*60+ +m[2],b:(+m[3]*60+ +m[4])||1440,s:m[1]+':'+m[2],e:m[3]+':'+m[4]}:null}
function openNow(){const h=hours(),d=new Date(Date.now()+18e6),n=d.getUTCHours()*60+d.getUTCMinutes(),e=$('#open');if(!h){e.innerHTML=`<span>${C.hero.time1||''} ${C.hero.time2||''}</span>`;return}const b=h.b<=h.a?h.b+1440:h.b,on=n>=h.a&&n<b||n+1440<b;e.className='open'+(on?' on':'');e.innerHTML=on?`<i></i>Открыто до ${h.e}`:`<i></i>Закрыто, откроемся в ${h.s}`}
function lunchDay(i){const d=C.lunch.days[i];$$('#days button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('#lunchList').innerHTML=d?[...d.x,...C.lunch.always].filter(Boolean).map(x=>`<li>${nb(x)}</li>`).join(''):''}
const D2={понедельник:'Пн',вторник:'Вт',среда:'Ср',четверг:'Чт',пятница:'Пт',суббота:'Сб',воскресенье:'Вс'};
function starters(){const h=hit().filter(m=>m.l&&m.v.length&&!m.stop),big=h.find(m=>m.big)||h[0],s=new Set([big&&big.c]),r=[];for(const m of h)if(m!==big&&!s.has(m.c)){s.add(m.c);r.push(m)}for(const m of h)if(r.length<4&&m!==big&&!r.includes(m))r.push(m);return [big,r.slice(0,4)]}
function home(){
  $$('[data-t]').forEach(e=>{const v=at(e.dataset.t);e.textContent=v==null?'':nb(v);if(e.matches('.btn,.mut'))e.hidden=!v});$$('[data-tel]').forEach(e=>{e.href='tel:'+dig(C.phone)});$('.call').setAttribute('aria-label','Позвонить в ресторан: '+C.phone);
  $('.lead i').hidden=!C.hero.lead2;$('#strip').hidden=!C.hero.fact1;$('.award').hidden=!C.atmos.award;$$('.foot p').forEach(p=>p.hidden=!p.textContent);
  PH.set($('#hN'),C.hero.night);PH.set($('#hD'),C.hero.day||C.hero.night);openNow();
  $('#secn').textContent=`${pl(M.length,'блюдо','блюда','блюд')} в ${CATS.length} разделах`;$('.find span').textContent='Найти блюдо или продукт';
  const st={id:'*h',l:'Хиты',ico:'feast'};$('#med').innerHTML=[...CATS.map(c=>medal(c)),...(hit().length?[medal(st)]:[])].join('');
  const [b,r]=starters();$('#hits').hidden=!b;if(b)$('#hl').innerHTML=feat(b)+`<div class="tls">${r.map(tile).join('')}</div><button type="button" class="btn wide" data-cat="*h">Все хиты</button>`;
  promos();
  const g=(C.atmos.gal||[]).filter(x=>!x.hide&&okImg(x.i));$('#gal').innerHTML=g.slice(0,3).map((x,i)=>`<button type="button" data-g="${i}" aria-label="${x.c||'Фото зала'}"><img ${src(x.i)} alt="" loading="lazy" decoding="async">${i===2&&g.length>3?`<span>Ещё ${g.length-3}</span>`:''}</button>`).join('');$('#g-body').innerHTML=g.map((x,i)=>`<figure id="gf-${i}"><img ${src(x.i)} alt="${x.c||'Зал ресторана'}" loading="lazy" decoding="async">${x.c?`<figcaption>${x.c}</figcaption>`:''}</figure>`).join('');
  $$('[data-cards]').forEach(e=>{const k=e.dataset.cards,xs=(C[k].cards||[]).filter(c=>!c.hide);e.innerHTML=xs.map(k==='contacts'?plC:accC).join('')});$('#points').innerHTML=(C.events.points||[]).filter(c=>!c.hide).map(ptC).join('');
  $('#days').innerHTML=C.lunch.days.map((d,i)=>`<button type="button" aria-pressed="false" aria-label="${d.n}">${D2[low(d.n)]||d.n.slice(0,3)}</button>`).join('');const w=dush().wd-1;lunchDay(w<C.lunch.days.length?w:0);
  const bl=$('#blocks');C.order.forEach(o=>{const s=okId(o.id)&&document.getElementById(o.id);if(s&&s.matches('.blk')){s.hidden=!o.on;bl.appendChild(s);$$(`.tnav [data-sec="${o.id}"]`).forEach(a=>a.hidden=!o.on)}});
  $('#med2').innerHTML=$('#med').innerHTML.replace(/loading="lazy"/g,'')}
$('#days').addEventListener('click',e=>{const b=e.target.closest('button');if(b)lunchDay([...b.parentNode.children].indexOf(b))});
$('#gal').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;openS('gal');const f=$('#gf-'+b.dataset.g);$('#g-body').scrollTop=f.offsetTop-60});
const toSec=id=>{const go=()=>{const e=document.getElementById(id);if(e&&!e.hidden)scrollTo({top:Math.max(0,e.getBoundingClientRect().top+scrollY-(id==='hero'?0:70)),behavior:PREVIEW||RM.matches?'instant':'smooth'})};if(cur.v!=='home'){nav('home');requestAnimationFrame(go)}else go()};

/* ================= нажатия ================= */
function pick(c){if(c==='*h')return sheet?(put({...cur},true),hide(),goFind('h')):goFind('h');nav('menu',c)}
const ACT={find:()=>goFind(),back:()=>!PREVIEW&&cur.v!=='home'?history.back():nav('home'),close:closeS,secs:()=>{$$('#med2 .md').forEach(b=>b.classList.toggle('on',cur.v==='menu'&&b.dataset.cat===cur.c));openS('sec')}};
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
  if(b=q('[data-cat]')){buzz();return pick(b.dataset.cat)}
  if(b=q('[data-act]')){const f=ACT[b.dataset.act];if(f)f(b);return}
  if(b=q('[data-go]'))return nav(b.dataset.go);if(b=q('[data-sec]'))return toSec(b.dataset.sec);
  if(b=q('[data-j]')){const t=$('#g-'+b.dataset.j);scrollTo({top:t.getBoundingClientRect().top+scrollY-64,behavior:RM.matches?'instant':'smooth'});return}
  if(b=q('[data-pgo]')){const [k,v]=b.dataset.pgo.split(':');if(k==='dish')return toDish(v,1);const [c,g]=v.split('/');nav('menu',c);if(g)requestAnimationFrame(()=>{const i=[...new Set(M.filter(m=>m.c===c).map(m=>m.g))].indexOf(g),t=$('#g-'+i);if(i>0&&t)scrollTo({top:t.getBoundingClientRect().top+scrollY-64,behavior:'instant'})});return}
  if(b=q('#dock button')){buzz();const k=b.dataset.dock;if(k==='menu'&&cur.v==='menu'&&!sheet)return ACT.secs();if(k==='find'){if(cur.v!=='find')return goFind();if(sheet)closeS();$('#q').focus();return scrollTo({top:0})}if(k==='book'||k==='cart')return ACT[k]();if(k===cur.v&&sheet)return closeS();nav(k)}});

/* ================= тема ================= */
(()=>{const b=$('#tg'),isL=()=>root.dataset.theme==='light',paint=()=>{b.setAttribute('aria-pressed',isL());b.setAttribute('aria-label',isL()?'Тёмная тема':'Светлая тема');$('#tcol').content=isL()?'#f3efe8':'#151312'},set=l=>{if(l)root.dataset.theme='light';else delete root.dataset.theme;paint();try{localStorage.setItem('shomi_theme',l?'light':'dark')}catch(e){}};paint();let busy=false;window.THEME=paint;
b.addEventListener('click',()=>{if(busy)return;const l=!isL(),r0=b.getBoundingClientRect(),x=r0.left+r0.width/2,y=r0.top+r0.height/2;if(RM.matches||!document.startViewTransition)return set(l);busy=true;root.classList.add('vt');const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)),t=document.startViewTransition(()=>set(l));t.ready.then(()=>root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:620,easing:'cubic-bezier(.45,0,.25,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});t.finished.finally(()=>{busy=false;root.classList.remove('vt')})})})();

/* ================= запуск и свежие данные ================= */
function use(raw){data(tidy(raw));drawRail();home();if(cur.v==='menu')drawMenu(cur.c);if(cur.v==='find')drawFind();dispatchEvent(new Event('shomi:content'))}
const full=r=>{const D=window.CONTENT,o={...D};for(const k in r)o[k]=r[k]&&typeof r[k]==='object'&&!Array.isArray(r[k])&&k!=='subico'?{...D[k],...r[k]}:r[k];return o},okC=c=>c&&Array.isArray(c.items)&&Array.isArray(c.cats)&&Array.isArray(c.promos)&&c.hero;
function boot(){root.dataset.v='home';let saved=FB.pid?ls.get(LSC):null;try{use(saved&&okC(saved.c)?full(saved.c):window.CONTENT)}catch(e){use(window.CONTENT)}
  try{if(!localStorage.getItem('shomi_theme')&&C.look.theme==='light'){root.dataset.theme='light';THEME()}}catch(e){}
  if(C.look.intro===false)root.classList.remove('intro');dock();
  const live=FB.pid&&!PREVIEW?fetch(`https://firestore.googleapis.com/v1/projects/${FB.pid}/databases/(default)/documents/site/content?key=${FB.key}`,{cache:'no-store'}).then(async r=>{if(!r.ok)return;const f=(await r.json()).fields,rev=f.rev.stringValue;if(saved&&saved.rev===rev)return;const c=JSON.parse(f.json.stringValue);if(!okC(c))return;ls.set(LSC,{rev,c});if(!sheet){const y=scrollY;use(full(c));scrollTo({top:y,behavior:'instant'})}}).catch(()=>{}):Promise.resolve();
  const wait=t=>new Promise(r=>setTimeout(r,t));if(root.classList.contains('intro')){const im=$('#hN');Promise.race([Promise.all([wait(900),live,im.decode?im.decode().catch(()=>{}):0]),wait(1900)]).then(()=>{root.classList.add('out');setTimeout(()=>root.classList.remove('intro','out'),420)});addEventListener('pointerdown',()=>root.classList.remove('intro'),{once:true})}
  if(START.cat)nav('menu',START.cat);setInterval(openNow,6e4);
  /* предпросмотр в админке: данные даёт только родительское окно этого же сайта */
  if(PREVIEW){addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||!e.data||e.data.k!=='shomi')return;const d=e.data;if(okC(d.c)){const y=scrollY;use(full(d.c));scrollTo({top:y,behavior:'instant'})}if(d.theme!=null){if(d.theme==='light')root.dataset.theme='light';else delete root.dataset.theme;THEME()}
    if(d.to){if(d.to.startsWith('dish:'))toDish(d.to.slice(5));else if(d.to==='menu:all')toSec('secs');else if(d.to.startsWith('menu:'))nav('menu',d.to.slice(5));else toSec(d.to)}});parent.postMessage({k:'shomi-ready'},location.origin)}
  if('serviceWorker'in navigator&&!PREVIEW&&(location.protocol==='https:'||/[?&]sw\b/.test(START.sw||'')))navigator.serviceWorker.register('sw.js').catch(()=>{})}
