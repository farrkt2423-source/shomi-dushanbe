/* Экраны, навигация, меню, поиск, главная */
'use strict';
/* ================= навигация: экран + шторка, кнопка «назад» телефона работает как в приложении ================= */
const VW={home:$('#home'),menu:$('#menu'),find:$('#find')};
let cur={v:'home',c:''},sheet=null,back0=null;const pos={},key=s=>s.v+':'+(s.v==='menu'?s.c:'');
const put=(st,rep)=>{if(PREVIEW)return;try{history[rep?'replaceState':'pushState'](st,'')}catch(e){}};
put(cur,true);
/* Куда бы ни прыгали, садимся одинаково: лента видна, цель ровно под ней (отступ берём из scroll-margin-top).
   Высота карточек за экраном примерная и уточняется по дороге, поэтому после остановки сверяемся с целью. Коснулся пальцем, прыжок отменён */
let jmp=0,hold=false,lastY=0,acc=0;const HM=()=>WIDE.matches?80:$('#rail').offsetHeight;
function land(t,{smooth=false,off=null}={}){if(!t)return;const id=++jmp,sm=smooth&&!RM.matches&&!PREVIEW,o=()=>off!=null?off:parseFloat(getComputedStyle(t).scrollMarginTop)||0,end=()=>{if(id===jmp){hold=false;anchor()}['touchstart','wheel'].forEach(k=>removeEventListener(k,stop))},stop=()=>{if(id===jmp){hold=false;jmp++}end()},go=b=>scrollTo({top:Math.max(0,t.getBoundingClientRect().top+scrollY-o()),behavior:b});
  hold=true;acc=0;root.classList.remove('dn');['touchstart','wheel'].forEach(k=>addEventListener(k,stop,{passive:true}));go(sm?'smooth':'instant');let y=-1,same=0,n=0;
  const f=()=>{if(id!==jmp)return;if(!t.isConnected||++n>300)return end();same=scrollY===y?same+1:0;y=scrollY;if(same<4)return requestAnimationFrame(f);const d=t.getBoundingClientRect().top-o(),fin=d>0?innerHeight+scrollY>=root.scrollHeight-2:scrollY<=0;if(Math.abs(d)>1.5&&!fin){go('instant');same=0;y=-1;return requestAnimationFrame(f)}end()};requestAnimationFrame(f)}
/* место гостя это блюдо на экране, а не число пикселей: так «назад» и поворот телефона возвращают к тому же блюду */
function mark(){const top=cur.v==='menu'?HM():0,L=cur.v==='home'?$$('#home>section,#blocks>section'):$$('.it',VW[cur.v]),e=L.find(e=>e.offsetParent&&e.getBoundingClientRect().bottom>top+40);return {y:scrollY,e,d:e&&e.dataset.d,top:e?e.getBoundingClientRect().top:0}}
const save=()=>{pos[key(cur)]=mark()};
function restore(){const p=pos[key(cur)];if(!p||p.y<2)return scrollTo({top:0,behavior:'instant'});scrollTo({top:p.y,behavior:'instant'});const e=p.d&&cur.v!=='home'?$$('.it',VW[cur.v]).find(e=>e.dataset.d===p.d):null;if(e)land(e,{off:p.top})}
let AN=null,anT=0,vw0=innerWidth;const anchor=()=>{clearTimeout(anT);anT=setTimeout(()=>{if(!hold)AN=scrollY>90?mark():null},120)};
addEventListener('resize',()=>{if(innerWidth===vw0)return;vw0=innerWidth;const p=AN;clearTimeout(anT);if(!p||!p.e||!p.e.isConnected||!p.e.offsetParent)return;requestAnimationFrame(()=>land(p.e,{off:Math.max(-p.e.offsetHeight*.8,Math.min(p.top,innerHeight*.45))}))});
function show(st,dir=0,keep=false){const same=key(st)===key(cur),was=cur;cur={v:st.v,c:st.c||''};
  if(!same||dir===2){for(const k in VW)VW[k].hidden=k!==cur.v;root.dataset.v=cur.v;Ribbon.move(cur.v,cur.c);if(cur.v==='menu')drawMenu(cur.c);
    jmp++;hold=false;root.classList.remove('dn');if(!keep&&(dir===1||dir===2))scrollTo({top:0,behavior:'instant'});else restore();lastY=scrollY;edge(scrollY);
    const el=cur.v==='menu'?$('#list'):VW[cur.v],a=CATS.findIndex(c=>c.id===was.c),b=CATS.findIndex(c=>c.id===cur.c),d=was.v==='menu'&&cur.v==='menu'?(b>=a?1:-1):cur.v==='home'?-1:1;
    if(!RM.matches&&el.animate&&!PREVIEW)el.animate([{opacity:0,transform:`translate3d(${d*28}px,0,0)`},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})}
  dock()}
/* переход вперёд. Если открыта шторка, новый экран занимает её место в истории */
function nav(v,c='',keep=false){if(v==='menu'&&!c)c=lastCat&&CATS.some(x=>x.id===lastCat)?lastCat:CATS[0].id;const st={v,c},re=!!sheet;save();if(sheet)hide();
  if(key(st)===key(cur)){if(re)put(st,true);scrollTo({top:0,behavior:RM.matches?'instant':'smooth'});return dock()}put(st,re);show(st,1,keep)}
/* пока открыта шторка, всё под ней недоступно ни пальцу, ни клавиатуре, ни голосовому помощнику. Под «Разделами» нижняя панель остаётся живой */
const behind=id=>{[$('#top'),...Object.values(VW)].forEach(e=>{e.inert=!!id});$('#dock').inert=!!id&&(id!=='sec'||WIDE.matches);const r=$('#rsv');if(r)r.setAttribute('aria-expanded',id==='book')};
/* ссылки «Зал, Банкеты, Контакты» в одном экземпляре: на компьютере стоят в шапке, на телефоне в шторке «Разделы» */
const place=()=>{const n=$('#tnav');WIDE.matches?$('#top .logo').after(n):$('#abt').append(n)};place();WIDE.addEventListener('change',()=>{place();drawSide();Ribbon.move(cur.v,cur.c)});
function openS(id,o={}){const st={...cur,sh:id};if(sheet&&sheet.id==='s-'+id)return;if(sheet){hide(true);put(st,true)}else put(st);if(!sheet)back0=document.activeElement;const el=$('#s-'+id);sheet=el;root.dataset.sh=id;el.hidden=false;$('#ov').hidden=false;el.style.transform='';const b=$('.shb',el);if(b)b.scrollTop=0;behind(id);
  root.classList.add('lock');void el.offsetWidth;el.classList.add('on');$('#ov').classList.add('on');dock();el.tabIndex=-1;if(!o.keep)el.focus({preventScroll:true})}
function hide(swap){const el=sheet;if(!el)return;sheet=null;el.classList.remove('on');el.style.transform='';if(!swap){behind('');$('#ov').classList.remove('on');root.classList.remove('lock');if(el.id==='s-sec')setTimeout(()=>{if(!sheet)delete root.dataset.sh},RM.matches?0:320);else delete root.dataset.sh}
  setTimeout(()=>{if(!el.classList.contains('on'))el.hidden=true;if(!sheet)$('#ov').hidden=true},RM.matches?0:340);if(!swap&&back0&&back0.isConnected)back0.focus({preventScroll:true});dispatchEvent(new CustomEvent('shomi:closed',{detail:el.id}));dock()}
function closeS(){if(!sheet)return;if(history.state&&history.state.sh)history.back();hide()}
addEventListener('popstate',e=>{const st=e.state||{v:'home',c:''};if(sheet&&!st.sh)hide();if(st.sh&&!sheet)put({v:st.v,c:st.c},true);if(key(st)!==key(cur)){save();show(st,0)}});
$('#ov').addEventListener('click',closeS);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet)closeS();if(e.key==='Tab'&&sheet){const f=[...$$('button,a[href],input,textarea',sheet),...(sheet.id==='s-sec'?$$('#dock button'):[])].filter(x=>x.offsetParent&&!x.disabled),i=f.indexOf(document.activeElement);if(f.length&&(e.shiftKey?i<=0:i===f.length-1)){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}});
/* шторку тянут вниз пальцем: за ручку всегда, за содержимое только когда оно докручено до верха */
$$('.sh').forEach(sh=>{let y0=null,t0=0,dy=0,x0=0,ok=false;const b=$('.shb',sh);
  sh.addEventListener('touchstart',e=>{const inB=b&&b.contains(e.target);if(sh.classList.contains('full')||e.target.closest('input,textarea')||inB&&b.scrollTop>0||WIDE.matches){y0=null;return}y0=e.touches[0].clientY;x0=e.touches[0].clientX;t0=e.timeStamp;dy=0;ok=!inB},{passive:true});
  sh.addEventListener('touchmove',e=>{if(y0===null)return;const d=e.touches[0].clientY-y0;if(!ok){if(d<-6||Math.abs(e.touches[0].clientX-x0)>Math.abs(d)+4){y0=null;return}if(d<8)return;ok=true}dy=Math.max(0,d);if(dy>0&&e.cancelable)e.preventDefault();sh.classList.add('drag');sh.style.transform=`translate3d(0,${dy}px,0)`;$('#ov').style.opacity=Math.max(.15,1-dy/520)},{passive:false});
  const end=e=>{if(y0===null)return;y0=null;sh.classList.remove('drag');$('#ov').style.opacity='';const v=dy/Math.max(1,e.timeStamp-t0);if(dy>110||dy>28&&v>.55)closeS();else sh.style.transform=''};sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end)});

/* без этого Safari на iPhone не показывает нажатие кнопок */
document.addEventListener('touchstart',()=>{},{passive:true});
(()=>{const d=$('#dock'),off=()=>$$('.press',d).forEach(b=>b.classList.remove('press'));d.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b)b.classList.add('press')},{passive:true});['pointerup','pointercancel','pointerleave'].forEach(k=>d.addEventListener(k,()=>setTimeout(off,90),{passive:true}))})();
/* нижняя панель: метка на открытом экране или шторке, на главной ни одна кнопка не горит */
function dock(){const o=sheet&&{'s-cart':'cart','s-sec':'secs'}[sheet.id],a=o||cur.v,B=$$('#dock button');let i=-1;B.forEach((b,n)=>{const k=b.dataset.dock,on=k===a;if(on)i=n;b.classList.toggle('on',on);k===cur.v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');if(b.hasAttribute('aria-expanded'))b.setAttribute('aria-expanded',k===o)});const d=$('#dock');if(i>=0)d.style.setProperty('--i',i);d.classList.toggle('act',i>=0)}
/* верх прячется при движении вниз и возвращается при движении вверх */
addEventListener('scroll',()=>{const y=Math.max(0,scrollY),d=y-lastY;lastY=y;if(root.classList.contains('lock'))return;anchor();if(hold){edge(y);return}acc=d>0===acc>0?acc+d:d;if(y<90)root.classList.remove('dn');else if(acc>14)root.classList.add('dn');else if(acc<-26)root.classList.remove('dn');edge(y);if(cur.v==='menu'&&Ribbon.state().auto){Ribbon.stop();Ribbon.center()}},{passive:true});
/* пока видно большое название, логотип в шапке не повторяем */
function edge(y){root.classList.toggle('sc',y>8);BAR()}
/* полоска вокруг часов телефона одного цвета с тем, что под ней */
function BAR(){const c=root.dataset.theme==='light'?'#f3efe8':cur.v==='home'&&scrollY<=8&&!WIDE.matches?'#030202':'#1d1a19',m=$('#tcol');if(m.content!==c)m.content=c}
/* клавиатура: нижняя панель уходит, шторка с полем поднимается над клавиатурой */
if(window.visualViewport){const vv=visualViewport,H={},fld=()=>{const t=document.activeElement;return t&&t.matches('input:not([type=checkbox]),textarea')};let pre=0;
  const kb=()=>{const w=Math.round(vv.width*vv.scale),h=vv.height*vv.scale;H[w]=Math.max(H[w]||0,h);const up=H[w]-h>120&&vv.scale<1.05&&fld();root.classList.toggle('kb',!!(up||fld()&&Date.now()<pre));root.style.setProperty('--kb',up?Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop))+'px':'0px')};kb();vv.addEventListener('resize',kb);vv.addEventListener('scroll',kb);
  document.addEventListener('focusin',()=>{if(fld()&&matchMedia('(pointer:coarse)').matches){pre=Date.now()+700;kb();setTimeout(kb,720)}});document.addEventListener('focusout',()=>{pre=0;setTimeout(kb,60)})}
document.addEventListener('focusin',e=>{if(sheet&&e.target.matches('.fd input'))setTimeout(()=>e.target.isConnected&&e.target.scrollIntoView({block:'center',behavior:RM.matches?'instant':'smooth'}),320)});
/* фото проявляется, когда загрузилось; до этого видна скатерть */
document.addEventListener('load',e=>{if(e.target.tagName==='IMG'&&!e.target.dataset.ph)e.target.classList.add('in')},true);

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
/* список слева только на компьютере, лента только на телефоне: в коде страницы второго списка нет */
const drawSide=()=>{$('#mside').innerHTML=!WIDE.matches?'':CATS.map(c=>`<button type="button" data-cat="${c.id}"><img ${src(ico(c.ico))} alt="" width="34" height="34"><span>${c.t}</span><small>${c.n}</small></button>`).join('');$$('#mside [data-cat]').forEach(x=>x.classList.toggle('on',cur.v==='menu'&&x.dataset.cat===cur.c))};
/* длинные подразделы свёрнуты; что гость раскрыл, помним, чтобы «назад» вернул на то же место */
const EXP=new Set();let G=[];
function groups(c){const xs=M.filter(m=>m.c===c),lead=xs.find(m=>m.big&&m.l&&!m.stop)||xs.find(m=>m.t==='h'&&m.l&&m.v.length&&!m.stop)||null,n=Math.max(3,Math.min(20,C.look.prev|0||6)),gs=[...new Set(xs.map(m=>m.g))];return gs.map((g,j)=>{const ys=xs.filter(m=>m.g===g),L=ys.includes(lead)?lead:null,r=ys.filter(m=>m!==L);return {g,j,L,r,n:ys.length,cut:r.length>n+2?n:r.length,k:c+'/'+g}})}
/* конец раскрытого списка: выйти, подняться или идти дальше, не листая обратно */
const endP=g=>{const i=CATS.findIndex(c=>c.id===cur.c),x=G[g.j+1]&&CATS[(i+1)%CATS.length];return `<div class="endp" data-end="${g.j}"><button type="button" data-less="${g.j}"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>Свернуть</button><button type="button" data-top><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>К началу раздела</button>${x?`<button type="button" class="w" data-cat="${x.id}"><span>Следующий раздел: ${x.l}</span><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>`:''}</div>`};
/* самый низ раздела: отсюда тоже можно свернуть и подняться */
const nxr=()=>{const e=$('#nxr');if(!e)return;const l=G[G.length-1],own=l&&EXP.has(l.k)&&l.cut<l.r.length,any=G.some(g=>EXP.has(g.k)&&g.cut<g.r.length);e.hidden=own;e.innerHTML=(any?'<button type="button" data-less="all"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>Свернуть</button>':'')+'<button type="button" data-top><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>К началу раздела</button>'};
const moreB=g=>`<button type="button" class="more" data-more="${g.j}"><span>Показать ещё ${pl(g.r.length-g.cut,'блюдо','блюда','блюд')}</span><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>`;
const tailP=g=>g.cut<g.r.length?EXP.has(g.k)?endP(g):moreB(g):'';
function drawMenu(c){if(!CATS.some(x=>x.id===c))c=CATS[0].id;lastCat=cur.c=c;const i=CATS.findIndex(x=>x.id===c),k=CATS[i],nx=CATS[(i+1)%CATS.length];G=groups(c);
  $('#list').innerHTML=`<header class="lh"><h1>${k.t}</h1><p>${pl(k.n,'блюдо','блюда','блюд')}</p></header>${G.length>1?`<div class="chips jmp">${G.map(g=>`<button type="button" data-j="${g.j}">${g.g||'Другое'} <small>${g.n}</small></button>`).join('')}</div>`:''}
   ${G.map(g=>`<section class="gr" id="g-${g.j}">${G.length>1?`<h2>${g.g||'Другое'}</h2>`:''}${g.L?feat(g.L,1):''}<div class="rows">${g.r.slice(0,EXP.has(g.k)?undefined:g.cut).map(m=>row(m,1)).join('')}</div>${tailP(g)}</section>`).join('')}
   <div class="nx"><div class="endp" id="nxr"></div><button type="button" class="nxb" data-cat="${nx.id}"><i class="mdi"><img ${src(ico(nx.ico))} alt="" width="40" height="40"></i><span><small>Следующий раздел</small>${nx.t}</span><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>`;
  nxr();$$('#mside [data-cat]').forEach(x=>x.classList.toggle('on',x.dataset.cat===c));dispatchEvent(new Event('shomi:draw'))}
function expand(j,anim=true){const g=G[j];if(!g||EXP.has(g.k)||g.cut>=g.r.length)return;EXP.add(g.k);const s=$('#g-'+j),rows=$('.rows',s),n=rows.children.length;$('.more',s)?.remove();rows.insertAdjacentHTML('beforeend',g.r.slice(g.cut).map(m=>row(m,1)).join(''));s.insertAdjacentHTML('beforeend',endP(g));nxr();if(anim)Ribbon.stop();
  if(anim&&!RM.matches)[...rows.children].slice(n,n+6).forEach((e,i)=>e.animate([{opacity:0,transform:'translate3d(0,18px,0)'},{opacity:1,transform:'none'}],{duration:300,delay:i*35,fill:'backwards',easing:'cubic-bezier(.2,.85,.25,1)'}));dispatchEvent(new Event('shomi:draw'));if(anim)rows.children[n]?.querySelector('h3 button').focus({preventScroll:true})}
/* сворачиваем и встаём на заголовок. Первый список начинается сразу под названием раздела, поэтому для него это само название */
function fold(j){const g=G[j],s=$('#g-'+j);if(!g||!EXP.delete(g.k)||g.cut>=g.r.length)return;const rows=$('.rows',s);while(rows.children.length>g.cut)rows.lastChild.remove();$(':scope>.endp',s)?.remove();s.insertAdjacentHTML('beforeend',moreB(g))}
function collapse(j){const all=j==='all';all?G.forEach(g=>fold(g.j)):fold(+j);nxr();const t=!all&&+j?$('#g-'+j+' h2'):$('.lh h1');land(t);if(!RM.matches)$('#list').animate([{opacity:.25},{opacity:1}],{duration:260});t.tabIndex=-1;t.focus({preventScroll:true})}
const toG=(j,now)=>{const s=$('#g-'+j);land(s&&($('h2',s)||s),{smooth:!now})};
$('#list').addEventListener('click',e=>{let b;if(b=e.target.closest('[data-more]')){buzz();return expand(+b.dataset.more)}if(b=e.target.closest('[data-less]')){buzz();return collapse(b.dataset.less)}if(e.target.closest('[data-top]')){buzz();land($('.lh h1'),{smooth:true})}});
/* перейти к блюду и подсветить его */
function toDish(id,open){const m=BYID[id];if(!m)return;if(cur.v!=='menu'||cur.c!==m.c)nav('menu',m.c);else if(sheet)closeS();requestAnimationFrame(()=>{const g=G.find(g=>g.r.includes(m));if(g&&!document.getElementById(id))expand(g.j,false);const e=document.getElementById(id);if(!e)return;land(e,{off:innerHeight*.3});e.classList.remove('fl');void e.offsetWidth;e.classList.add('fl');if(open)dispatchEvent(new CustomEvent('shomi:dish',{detail:{id}}))})}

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
$('#fch').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fil=fil===b.dataset.k?'':b.dataset.k;viaK=false;drawFind()});
/* запрос и фильтр помним: ушёл в карточку, корзину или меню, вернулся, всё на месте */
/* пустой поиск сразу открывает клавиатуру. Если запрос уже был, показываем его результат на том же месте, второе нажатие ставит курсор */
let viaK=false;/* «Хиты» из ленты это не фильтр гостя: обычный поиск начинается без него */
function goFind(k){if(k){fil=k;$('#q').value=''}else if(viaK)fil='';viaK=!!k;const q=$('#q'),had=!k&&(q.value||fil);if(!had){nav('find');drawFind();if(!k)q.focus();return}nav('find','',true);drawFind();restore()}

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
function openNow(){const h=hours(),t=C.hero.time2||'',d=new Date(Date.now()+18e6),n=d.getUTCHours()*60+d.getUTCMinutes(),e=$('[data-open]');if(!h){e.textContent=t;return}const b=h.b<=h.a?h.b+1440:h.b,on=n>=h.a&&n<b||n+1440<b;e.classList.toggle('on',on);e.innerHTML=on?`<i></i>Открыто${t?(/^ежедневно$/i.test(t)?' ':', ')+t:''}`:`<i></i>Закрыто до ${h.s}`}
function lunchDay(i){const d=C.lunch.days[i];$$('#days button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('#lunchList').innerHTML=d?[...d.x,...C.lunch.always].filter(Boolean).map(x=>`<li>${nb(x)}</li>`).join(''):''}
const D2={понедельник:'Пн',вторник:'Вт',среда:'Ср',четверг:'Чт',пятница:'Пт',суббота:'Сб',воскресенье:'Вс'};
function starters(){const h=hit().filter(m=>m.l&&m.v.length&&!m.stop),big=h.find(m=>m.big)||h[0],s=new Set([big&&big.c]),r=[];for(const m of h)if(m!==big&&!s.has(m.c)){s.add(m.c);r.push(m)}for(const m of h)if(r.length<4&&m!==big&&!r.includes(m))r.push(m);return [big,r.slice(0,4)]}
/* плашка с выгодой ведёт туда же, куда акция с тем же значком */
function factGo(){const h=C.hero,b=$('#pqA'),p=C.promos.find(p=>h.fact1&&p.badge===h.fact1),s=p&&(/^g:/.test(p.scope||'')?'menu:'+p.scope.slice(2):p.href),c=/^menu:([\w-]+)/.exec(s||'');if(c&&CATS.some(x=>x.id===c[1])||/^dish:/.test(s||'')&&BYID[s.slice(5)]){b.dataset.pgo=s;b.disabled=false}else{delete b.dataset.pgo;b.disabled=true}}
/* фото на первом экране: сразу грузим только то, что нужно для темы, второе потом, в тишине */
function heroPic(){const N=C.hero.night,D=C.hero.day||N,base=window.CONTENT.hero;[['#hN',N,base.night],['#hD',D,base.day]].forEach(([q,u,b])=>{const im=$(q);if(u!==b)$$('source',im.parentNode).forEach(s=>s.remove());PH.set(im,u);const got=()=>im.naturalWidth>1&&im.offsetParent&&root.classList.add('got');im.complete?got():im.addEventListener('load',got)})}
setTimeout(()=>{const im=$(root.dataset.theme==='light'?'#hN':'#hD');im.loading='eager'},5000);
new IntersectionObserver(a=>$('#hero').classList.toggle('rest',!a[0].isIntersecting)).observe($('.htx'));
function home(){
  $$('[data-t]').forEach(e=>{const v=at(e.dataset.t);e.textContent=v==null?'':nb(v);if(e.matches('.btn,.mut'))e.hidden=!v});$$('[data-tel]').forEach(e=>{e.href='tel:'+dig(C.phone)});$('.hcall').setAttribute('aria-label',(C.hero.call||'Позвонить')+': '+C.phone);$('.hcall').hidden=!C.hero.call;
  $('.lead i').hidden=!C.hero.lead2;$('#pqA').hidden=!C.hero.fact1;$('#pqB').hidden=!C.hero.time1;factGo();$('.award').hidden=!C.atmos.award;$$('.foot p').forEach(p=>p.hidden=!p.textContent);
  heroPic();openNow();
  $('#secn').textContent=`${pl(M.length,'блюдо','блюда','блюд')} в ${CATS.length} разделах`;
  const [b,r]=starters();$('#hits').hidden=!b;if(b)$('#hl').innerHTML=feat(b)+`<div class="tls">${r.map(tile).join('')}</div><button type="button" class="btn wide" data-cat="*h">Все хиты</button>`;
  promos();
  const g=(C.atmos.gal||[]).filter(x=>!x.hide&&okImg(x.i));$('#gal').innerHTML=g.slice(0,3).map((x,i)=>`<button type="button" data-g="${i}" aria-label="${x.c||'Фото зала'}"><img ${src(x.i)} alt="" loading="lazy" decoding="async">${i===2&&g.length>3?`<span>Ещё ${g.length-3}</span>`:''}</button>`).join('');$('#g-body').innerHTML=g.map((x,i)=>`<figure id="gf-${i}"><img ${src(x.i)} alt="${x.c||'Зал ресторана'}" loading="lazy" decoding="async">${x.c?`<figcaption>${x.c}</figcaption>`:''}</figure>`).join('');
  $$('[data-cards]').forEach(e=>{const k=e.dataset.cards,xs=(C[k].cards||[]).filter(c=>!c.hide);e.innerHTML=xs.map(k==='contacts'?plC:accC).join('')});$('#points').innerHTML=(C.events.points||[]).filter(c=>!c.hide).map(ptC).join('');
  $('#days').innerHTML=C.lunch.days.map((d,i)=>`<button type="button" aria-pressed="false" aria-label="${d.n}">${D2[low(d.n)]||d.n.slice(0,3)}</button>`).join('');const w=dush().wd-1;lunchDay(w<C.lunch.days.length?w:0);
  const bl=$('#blocks');C.order.forEach(o=>{const s=okId(o.id)&&document.getElementById(o.id);if(s&&s.matches('.blk')){s.hidden=!o.on;bl.appendChild(s);$$(`#tnav [data-sec="${o.id}"]`).forEach(a=>a.hidden=!o.on)}});}
$('#days').addEventListener('click',e=>{const b=e.target.closest('button');if(b)lunchDay([...b.parentNode.children].indexOf(b))});
$('#gal').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;openS('gal');const f=$('#gf-'+b.dataset.g);$('#g-body').scrollTop=f.offsetTop-60});
const toSec=id=>{if(sheet&&cur.v==='home')closeS();const go=()=>{const e=document.getElementById(id);if(e&&!e.hidden)scrollTo({top:Math.max(0,e.getBoundingClientRect().top+scrollY-(id==='hero'?0:70)),behavior:PREVIEW||RM.matches?'instant':'smooth'})};if(cur.v!=='home'){nav('home');requestAnimationFrame(go)}else go()};

/* ================= нажатия ================= */
function pick(c){Ribbon.stop();if(c==='*h')return sheet?(put({...cur},true),hide(),goFind('h')):goFind('h');nav('menu',c)}
const ACT={find:()=>goFind(),back:()=>!PREVIEW&&cur.v!=='home'?history.back():nav('home'),close:closeS,secs:()=>{Ribbon.stop();const st={id:'*h',l:'Хиты',ico:'feast'};$('#med2').innerHTML=[...CATS,...(hit().length?[st]:[])].map(c=>medal(c,cur.v==='menu'&&c.id===cur.c)).join('');openS('sec')}};
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
  if(b=q('[data-cat]')){buzz();return pick(b.dataset.cat)}
  if(b=q('[data-act]')){const f=ACT[b.dataset.act];if(f)f(b);return}
  if(b=q('[data-go]'))return nav(b.dataset.go);if(b=q('[data-sec]'))return toSec(b.dataset.sec);
  if(b=q('[data-j]')){buzz();Ribbon.stop();return toG(+b.dataset.j)}
  if(b=q('[data-pgo]')){const [k,v]=b.dataset.pgo.split(':');if(k==='dish')return toDish(v,1);const [c,g]=v.split('/');nav('menu',c);if(g)requestAnimationFrame(()=>{const x=G.find(x=>x.g===g);if(x&&x.j)toG(x.j,1)});return}
  if(b=q('#dock button')){buzz();const k=b.dataset.dock;if(k==='secs')return sheet&&sheet.id==='s-sec'?closeS():ACT.secs();if(k==='cart')return ACT.cart();
    if(k==='find'){if(cur.v!=='find')return goFind();if(sheet)closeS();const f=$('#q');f.focus();f.select();return scrollTo({top:0,behavior:'instant'})}
    /* «Меню»: открыть там, где остановился; ещё раз, к началу раздела */
    if(cur.v==='menu')return sheet?closeS():(root.classList.remove('dn'),scrollTo({top:0,behavior:RM.matches?'instant':'smooth'}));nav('menu','',true)}});

/* ================= тема ================= */
(()=>{const b=$('#tg'),isL=()=>root.dataset.theme==='light',paint=()=>{b.setAttribute('aria-pressed',isL());b.setAttribute('aria-label',isL()?'Тёмная тема':'Светлая тема');BAR()},set=l=>{if(l)root.dataset.theme='light';else delete root.dataset.theme;paint();try{localStorage.setItem('shomi_theme',l?'light':'dark')}catch(e){}};paint();let busy=false;window.THEME=paint;
b.addEventListener('click',()=>{if(busy)return;const l=!isL(),r0=b.getBoundingClientRect(),x=r0.left+r0.width/2,y=r0.top+r0.height/2;if(RM.matches||!document.startViewTransition)return set(l);busy=true;root.classList.add('vt');const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)),t=document.startViewTransition(()=>set(l));t.ready.then(()=>root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:620,easing:'cubic-bezier(.45,0,.25,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});t.finished.finally(()=>{busy=false;root.classList.remove('vt')})})})();

/* ================= запуск и свежие данные ================= */
function use(raw){data(tidy(raw));drawSide();Ribbon.refresh();home();if(cur.v==='menu')drawMenu(cur.c);if(cur.v==='find')drawFind();dispatchEvent(new Event('shomi:content'))}
const full=r=>{r=heroFix(r);const D=window.CONTENT,o={...D};for(const k in r)o[k]=r[k]&&typeof r[k]==='object'&&!Array.isArray(r[k])&&k!=='subico'?{...D[k],...r[k]}:r[k];return o},okC=c=>c&&Array.isArray(c.items)&&Array.isArray(c.cats)&&Array.isArray(c.promos)&&c.hero;
function boot(){root.dataset.v='home';let saved=FB.pid?ls.get(LSC):null;try{use(saved&&okC(saved.c)?full(saved.c):window.CONTENT)}catch(e){use(window.CONTENT)}
  try{if(!localStorage.getItem('shomi_theme')&&C.look.theme==='light'){root.dataset.theme='light';THEME()}}catch(e){}
  root.classList.add('ok');dock();edge(0);
  if(FB.pid&&!PREVIEW)fetch(`https://firestore.googleapis.com/v1/projects/${FB.pid}/databases/(default)/documents/site/content?key=${FB.key}`,{cache:'no-store'}).then(async r=>{if(!r.ok)return;const f=(await r.json()).fields,rev=f.rev.stringValue;if(saved&&saved.rev===rev)return;const c=JSON.parse(f.json.stringValue);if(!okC(c))return;ls.set(LSC,{rev,c});if(!sheet){const y=scrollY;use(full(c));scrollTo({top:y,behavior:'instant'})}}).catch(()=>{});

  if(START.cat)nav('menu',START.cat);if(START.tap){const b=START.tap;b.classList.remove('wait');if(b.isConnected)setTimeout(()=>b.click())}setInterval(openNow,6e4);
  /* предпросмотр в админке: данные даёт только родительское окно этого же сайта */
  if(PREVIEW){addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||!e.data||e.data.k!=='shomi')return;const d=e.data;if(okC(d.c)){const y=scrollY;use(full(d.c));scrollTo({top:y,behavior:'instant'})}if(d.theme!=null){if(d.theme==='light')root.dataset.theme='light';else delete root.dataset.theme;THEME()}
    if(d.to){if(d.to.startsWith('dish:'))toDish(d.to.slice(5));else if(d.to==='menu:all')toSec('secs');else if(d.to.startsWith('menu:'))nav('menu',d.to.slice(5));else toSec(d.to)}});parent.postMessage({k:'shomi-ready'},location.origin)}
  if('serviceWorker'in navigator&&!PREVIEW&&(location.protocol==='https:'||/[?&]sw\b/.test(START.sw||'')))navigator.serviceWorker.register('sw.js').catch(()=>{})}
