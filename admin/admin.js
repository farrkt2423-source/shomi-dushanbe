/* Шоми · управление сайтом */
(()=>{'use strict';
if(top!==self){document.documentElement.textContent='';return} // чужой сайт не может встроить админку к себе
const FB=window.SHOMI_FB||{},DEMO=!FB.key||!FB.pid,DEF=window.CONTENT,PH=window.PHOTO,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const copy=x=>JSON.parse(JSON.stringify(x)),esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>(+n||0).toLocaleString('ru-RU'),pl=(n,a,b,c)=>{const x=n%100,y=n%10;return `${num(n)} ${x>10&&x<20?c:y===1?a:y>1&&y<5?b:c}`};
const I={home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',dish:'M3 17h18M5 17a7 7 0 0 1 14 0M12 10V7M9 20h6',promo:'M4 12V5h7l9 9-7 7zM8 9h.01',rib:'M4 7h4v4H4zM10 7h4v4h-4zM16 7h4v4h-4zM4 16h16',hero:'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4',lunch:'M6 3v8M4 3v4a2 2 0 0 0 4 0V3M6 11v10M17 3c-2 2-3 5-3 8h4v10',page:'M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4',gal:'M4 7h12v12H4zM8 7V4h12v12h-4',look:'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',hist:'M4 12a8 8 0 1 1 2.500 5.800M4 18v-4h4M12 8v4l3 2',key:'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5zM12 15v2',more:'M4 7h16M4 12h16M4 17h16',up:'M12 19V5M6 11l6-6 6 6',down:'M12 5v14M6 13l6 6 6-6',del:'M6 6l12 12M18 6L6 18',dup:'M8 8h11v11H8zM5 15V5h10',eye:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',undo:'M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2',redo:'M15 7l5 5-5 5M20 12H10a5 5 0 0 0 0 10h2',plus:'M12 5v14M5 12h14',ph:'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;

/* ================= сообщения и окна ================= */
let tt;const toast=(t,act,fn)=>{const e=$('#toast');e.innerHTML=`<span>${esc(t)}</span>${act?`<button type="button">${esc(act)}</button>`:''}`;if(act)$('button',e).onclick=()=>{e.className='';fn()};e.className='on';clearTimeout(tt);tt=setTimeout(()=>e.className='',act?7000:3600)};
function dlg(html,cls=''){const d=document.createElement('dialog');d.className=cls;d.innerHTML=html;document.body.appendChild(d);d.addEventListener('close',()=>d.remove());d.addEventListener('click',e=>{if(e.target.closest('[data-x]'))d.close()});d.showModal();return d}
const ask=(t,p,ok='Да',bad)=>new Promise(r=>{const d=dlg(`<h2>${esc(t)}</h2>${p?`<p>${esc(p)}</p>`:''}<div class="row end"><button type="button" class="b" data-x>Отмена</button><button type="button" class="b ${bad?'bad':'gold'}" id="ok">${esc(ok)}</button></div>`,'small');let v=false;$('#ok',d).onclick=()=>{v=true;d.close()};d.addEventListener('close',()=>r(v))});

/* ================= вход (Firebase Auth) и база (Firestore) ================= */
const DOC=`projects/${FB.pid}/databases/(default)/documents`,FS='https://firestore.googleapis.com/v1/';
let S=null; // сессия живёт только в этой вкладке
const ERR={INVALID_LOGIN_CREDENTIALS:'Почта или пароль не подошли',INVALID_PASSWORD:'Почта или пароль не подошли',EMAIL_NOT_FOUND:'Почта или пароль не подошли',INVALID_EMAIL:'Проверь, как написана почта',USER_DISABLED:'Этот вход отключён',TOO_MANY_ATTEMPTS_TRY_LATER:'Слишком много попыток. Google закрыл вход на время, попробуй позже',WEAK_PASSWORD:'Пароль слишком простой',PASSWORD_DOES_NOT_MEET_REQUIREMENTS:'Пароль слишком простой',RESET_PASSWORD_EXCEED_LIMIT:'Слишком много писем подряд. Подожди немного',TOKEN_EXPIRED:'Сессия закончилась, войди снова',CREDENTIAL_TOO_OLD_LOGIN_AGAIN:'Для этого нужно выйти и войти заново',OPERATION_NOT_ALLOWED:'В Firebase не включён вход по почте и паролю'};
class Bad extends Error{constructor(c,m){super(m);this.code=c}}
const net=async(u,o)=>{let r;try{r=await fetch(u,{cache:'no-store',referrerPolicy:'no-referrer',...o})}catch(e){throw new Bad('NET','Нет связи с базой. Проверь интернет')}const j=await r.json().catch(()=>({}));if(!r.ok){const m=(j.error&&j.error.message||'').split(' ')[0],st=j.error&&j.error.status;throw new Bad(ERR[m]?m:st||m,ERR[m]||(r.status===403?'База не разрешила. Проверь, что вошёл с почты владельца и она подтверждена':r.status===401?'Сессия закончилась, войди снова':'Ошибка базы: '+(m||r.status)))}return j};
const auth=(m,b)=>net(`https://identitytoolkit.googleapis.com/v1/accounts:${m}?key=${FB.key}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
const keep=()=>{try{S?sessionStorage.setItem('shomi_s',JSON.stringify(S)):sessionStorage.removeItem('shomi_s')}catch(e){}};
async function login(email,password){const r=await auth('signInWithPassword',{email,password,returnSecureToken:true});const u=(await auth('lookup',{idToken:r.idToken})).users[0];
  if(!u.emailVerified){await auth('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:r.idToken});throw new Bad('VERIFY','Почта ещё не подтверждена. Отправил письмо: открой ссылку в нём и войди снова')}
  S={t:r.idToken,r:r.refreshToken,exp:Date.now()+r.expiresIn*1000,email:r.email};keep()}
async function token(){if(!S)throw new Bad('AUTH','Войди снова');if(S.exp-Date.now()<90000){const j=await net(`https://securetoken.googleapis.com/v1/token?key=${FB.key}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:`grant_type=refresh_token&refresh_token=${encodeURIComponent(S.r)}`});S.t=j.id_token;S.r=j.refresh_token;S.exp=Date.now()+j.expires_in*1000;keep()}return S.t}
const fs=async(p,o={})=>net(FS+DOC+p,{...o,headers:{Authorization:'Bearer '+await token(),'Content-Type':'application/json'}});
function out(msg){S=null;keep();boot(msg)}

/* ================= данные: P опубликовано, D черновик ================= */
let P,D,ver=null,U=[],R=[],lastK='',lastT=0,view='home';
const LS={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('В браузере закончилось место, черновик не сохранился');return false}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const KD=DEMO?'shomi_demo_draft':'shomi_draft';
const full=r=>{const o=copy(DEF);for(const k in r)o[k]=r[k]&&typeof r[k]==='object'&&!Array.isArray(r[k])&&k!=='subico'?{...o[k],...r[k]}:r[k];const x=copy(o),id=a=>(Array.isArray(a)?a:[]).filter(v=>v&&/^[\w-]{1,40}$/.test(v.id));x.items=id(x.items);x.cats=id(x.cats);x.promos=id(x.promos);x.order=id(x.order).filter(v=>DEF.order.some(d=>d.id===v.id));x.items.forEach(m=>{m.v=(Array.isArray(m.v)?m.v:[]).map(a=>[String(a&&a[0]||''),+(a&&a[1])||''])});x.promos.forEach(p=>{p.days=(Array.isArray(p.days)?p.days:[]).map(Number)});x.look.speed=+x.look.speed||26;return x};
const good=c=>c&&Array.isArray(c.items)&&Array.isArray(c.cats)&&Array.isArray(c.promos)&&c.hero&&c.look;
async function load(){
  if(DEMO){const p=LS.get('shomi_demo_pub');P=good(p)?full(p):copy(DEF)}
  else{await fs('/versions?pageSize=1&mask.fieldPaths=at').catch(e=>{throw e.code==='PERMISSION_DENIED'?new Bad(e.code,'У этой почты нет доступа к сайту'):e});try{const j=await fs('/site/content');ver={t:j.updateTime,rev:j.fields.rev.stringValue};P=full(JSON.parse(j.fields.json.stringValue))}catch(e){if(e.code!=='NOT_FOUND')throw e;ver=null;P=copy(DEF)}}
  const d=LS.get(KD);D=d&&good(d.c)?full(d.c):copy(P);U=[];R=[]}
let sd,sp;
function touch(){clearTimeout(sd);sd=setTimeout(saveDraft,350);clearTimeout(sp);sp=setTimeout(()=>pv(),220);bar()}
function saveDraft(){clearTimeout(sd);if(!D)return;JSON.stringify(D)===JSON.stringify(P)?LS.del(KD):LS.set(KD,{c:D,rev:ver&&ver.rev,at:Date.now()})}
function snap(k){const t=Date.now();if(k&&k===lastK&&t-lastT<1500){lastT=t;return}lastK=k||'';lastT=t;U.push(JSON.stringify(D));if(U.length>60)U.shift();R=[]}
const step=(a,b)=>{if(!a.length)return;b.push(JSON.stringify(D));D=JSON.parse(a.pop());lastK='';touch();draw()};
/* путь вида items.a12.n: в списках ищем по id или номеру */
const child=(o,k)=>o==null?o:Array.isArray(o)&&!/^\d+$/.test(k)?o.find(x=>x.id===k):o[k];
const get=p=>p.split('.').reduce(child,D);
function set(p,v){const a=p.split('.'),k=a.pop(),o=a.reduce((o,k)=>{let c=child(o,k);if(c==null)c=o[k]={};return c},D);if(v===undefined||v==='')Array.isArray(o)?o[k]='':(k in o&&(o[k]=''));else o[k]=v;if(v===false&&['hide','stop','big','hl'].includes(k)||(v===''||v==null)&&!Array.isArray(o)&&['w','i','l','t','p','ic','img'].includes(k)&&o.id&&o.v)delete o[k]}
const item=id=>D.items.find(m=>m.id===id),cat=id=>D.cats.find(c=>c.id===id),groups=c=>[...new Set(D.items.filter(m=>m.c===c).map(m=>m.g||''))];
/* что изменилось, словами */
const NAMES={hero:'Главный экран',phone:'Телефон',look:'Оформление',order:'Порядок блоков',promoTitle:'Заголовок акций',lunch:'Бизнес-ланч',atmos:'Атмосфера и фото зала',newyear:'Новогодние банкеты',events:'Банкеты и залы',kids:'Детские праздники',delivery:'Доставка',contacts:'Контакты',foot:'Подвал сайта',all:'Кнопка «Все» в ленте',cats:'Лента и разделы',subico:'Иконки подразделов'};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function priceT(m){return m.v&&m.v.length?m.v.map(x=>(m.v.length>1&&x[0]?x[0]+' ':'')+num(x[1])).join(' / '):'без цены'}
function diff(A=P,B=D){const r=[],a=Object.fromEntries(A.items.map(m=>[m.id,m])),b=Object.fromEntries(B.items.map(m=>[m.id,m]));
  for(const m of B.items){const o=a[m.id];if(!o){r.push(`Новое блюдо: ${m.n||'без названия'}`);continue}if(same(o,m))continue;const w=[];if(!same(o.v,m.v))w.push(`цена ${priceT(o)} → ${priceT(m)}`);if(o.n!==m.n)w.push(`название «${o.n}» → «${m.n}»`);if((o.d||'')!==(m.d||''))w.push('описание');if(o.i!==m.i||o.l!==m.l)w.push('фото');if(!o.stop!==!m.stop)w.push(m.stop?'сегодня нет':'снова есть');if(!o.hide!==!m.hide)w.push(m.hide?'скрыто':'показано');if(o.c!==m.c||o.g!==m.g)w.push('раздел');if((o.t||'')!==(m.t||''))w.push('метка');r.push(`${m.n}: ${w.join(', ')||'настройки'}`)}
  for(const m of A.items)if(!b[m.id])r.push(`Удалено: ${m.n}`);
  if(!r.length&&!same(A.items.map(m=>m.id),B.items.map(m=>m.id)))r.push('Порядок блюд');
  const pa=Object.fromEntries(A.promos.map(p=>[p.id,p]));for(const p of B.promos)if(!same(pa[p.id],p))r.push(`${pa[p.id]?'Акция':'Новая акция'}: ${p.t||'без названия'}`);for(const p of A.promos)if(!B.promos.some(x=>x.id===p.id))r.push(`Удалена акция: ${p.t}`);
  for(const k in NAMES)if(!same(A[k],B[k]))r.push(NAMES[k]);return r}

/* ================= публикация ================= */
const refs=c=>new Set(JSON.stringify(c).match(/ph:[\w-]+/g)||[]);
async function publish(note,say){const json=JSON.stringify(D),rev=Date.now().toString(36);
  if(DEMO){if(!LS.set('shomi_demo_pub',D))throw new Error('Нет места в браузере');await PH.DB.put('ver',rev,{at:Date.now(),by:'пробный режим',note,json})}
  else{if(new Blob([json]).size>9e5)throw new Error('Данных слишком много для одной записи. Напиши мне, разделим');
    const old=refs(P),add=[...refs(D)].filter(x=>!old.has(x));let i=0;
    for(const x of add){say(`Загружаю фото ${++i} из ${add.length}`);const id=x.slice(3),u=await PH.DB.get('ph',id);if(!u){try{await fs('/photos/'+id+'?mask.fieldPaths=t');continue}catch(e){throw new Error('Одно фото потерялось в этом браузере. Загрузи его заново')}}
      const m=u.match(/^data:([\w/]+);base64,(.*)$/s);try{await fs('/photos?documentId='+id,{method:'POST',body:JSON.stringify({fields:{t:{stringValue:m[1]},b:{bytesValue:m[2]}}})})}catch(e){if(e.code!=='ALREADY_EXISTS')throw e}}
    say('Сохраняю на сайт');const f={json:{stringValue:json},rev:{stringValue:rev},by:{stringValue:S.email},at:{integerValue:String(Date.now())}};
    const r=await fs(':commit',{method:'POST',body:JSON.stringify({writes:[{update:{name:DOC+'/site/content',fields:f},currentDocument:ver?{updateTime:ver.t}:{exists:false}},{update:{name:DOC+'/versions/'+rev,fields:{...f,note:{stringValue:note}}},currentDocument:{exists:false}}]})});
    ver={t:r.writeResults[0].updateTime||r.commitTime,rev}}
  P=copy(D);LS.del(KD);clearTimeout(sd);bar();trim()}
async function versions(){if(DEMO){const k=(await PH.DB.keys('ver')).reverse();return Promise.all(k.map(async id=>({id,...await PH.DB.get('ver',id)})))}
  const j=await fs('/versions?pageSize=60&orderBy=at%20desc&mask.fieldPaths=at&mask.fieldPaths=by&mask.fieldPaths=note');return (j.documents||[]).map(d=>({id:d.name.split('/').pop(),at:+d.fields.at.integerValue,by:d.fields.by.stringValue,note:(d.fields.note||{}).stringValue||''}))}
const verJson=async id=>JSON.parse(DEMO?(await PH.DB.get('ver',id)).json:(await fs('/versions/'+id)).fields.json.stringValue);
async function trim(){try{for(const v of (await versions()).slice(40))DEMO?await PH.DB.del('ver',v.id):await fs('/versions/'+v.id,{method:'DELETE'})}catch(e){}}
async function goLive(){const L=diff();if(!L.length)return toast('Менять нечего: на сайте уже всё это');saveDraft();
  const d=dlg(`<h2>${DEMO?'Сохранить (пробный режим)':'Опубликовать на сайт'}</h2><p>${pl(L.length,'изменение','изменения','изменений')}${DEMO?'. Гости этого не увидят, пока не подключён Firebase.':'. Гости увидят сразу при следующем открытии сайта.'}</p><ul class="chg">${L.slice(0,60).map(x=>`<li>${esc(x)}</li>`).join('')}${L.length>60?`<li>и ещё ${L.length-60}</li>`:''}</ul><p class="er" id="er" hidden></p><div class="row end"><button type="button" class="b" data-x>Ещё поправлю</button><button type="button" class="b gold" id="ok">${DEMO?'Сохранить':'Опубликовать'}</button></div>`);
  $('#ok',d).onclick=async e=>{const b=e.currentTarget;b.disabled=true;const er=$('#er',d);er.hidden=true;try{await publish(L.slice(0,4).join('; ')+(L.length>4?` и ещё ${L.length-4}`:''),t=>b.textContent=t);d.close();draw();toast(DEMO?'Сохранено в пробном режиме':'Готово, уже на сайте')}
    catch(x){b.disabled=false;b.textContent='Попробовать ещё раз';er.hidden=false;er.textContent=x.message;if(x.code==='FAILED_PRECONDITION'||x.code==='ABORTED'){er.textContent='Пока ты правил, кто-то опубликовал другую версию. Твои правки целы. Нажми ещё раз, чтобы поставить свои, или закрой и посмотри «Историю».';try{const j=await fs('/site/content');ver={t:j.updateTime,rev:j.fields.rev.stringValue}}catch(_){}}}}}

/* ================= картинки ================= */
const mem={};
async function url(ref){if(!ref)return '';if(!ref.startsWith('ph:'))return '../'+ref;const id=ref.slice(3);if(mem[id])return mem[id];let u=await PH.DB.get('ph',id).catch(()=>0);if(!u&&!DEMO){const f=(await fs('/photos/'+id)).fields;u=`data:${f.t.stringValue};base64,${f.b.bytesValue}`;PH.DB.put('ph',id,u).catch(()=>{})}return mem[id]=u||''}
const im=(ref,a='')=>ref?ref.startsWith('ph:')?`<img data-r="${esc(ref)}" alt="" ${a}>`:`<img src="../${esc(ref)}" alt="" loading="lazy" ${a}>`:'';
const icon=x=>/^ph:/.test(x||'')?x:`icons/${x||'all'}.webp`;
const fill=(r=document)=>$$('img[data-r]',r).forEach(i=>{const x=i.dataset.r;i.removeAttribute('data-r');url(x).then(u=>{if(u)i.src=u}).catch(()=>{})});
new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&fill(n)))).observe(document.body,{childList:true,subtree:true});

/* редактор фото. kind: dish, icon, hero, gal */
const KIND={dish:{t:'Фото блюда',big:860,small:300,cut:true},hero:{t:'Главное фото',big:1000,cut:true},gal:{t:'Фото зала',big:1000},icon:{t:'Иконка',big:176}};
const PROMPT={dish:m=>`Фотореалистичная премиальная съёмка блюда для меню ресторана: «${m.n||'название блюда'}»${m.d?`. Состав: ${m.d}`:''}. Блюдо целиком в кадре, на красивой ресторанной посуде, вид под углом 45 градусов, мягкий боковой свет, сочные натуральные цвета, резкость по всему блюду. Фон ровный почти чёрный, без стола, рук, текста и логотипов. Вокруг блюда есть свободное место. Квадрат 1:1.`,
  icon:m=>`Одна иконка для меню ресторана: ${m.n||'что нарисовать'}. Тонкий золотой контур одинаковой толщины, цвет #D8B47E, фон чистый чёрный. Без текста, рамки, тени и заливки. Рисунок по центру, крупно, простые понятные линии. Квадрат 1:1.`,
  hero:()=>'Фотореалистичный стейк на деревянной доске с овощами гриль, премиальная ресторанная съёмка, лёгкий дым, тёплый боковой свет. Блюдо целиком в кадре, фон ровный чёрный, без текста и рук. Квадрат 1:1.'};
function photo(kind,ref,info,done){const K=KIND[kind];let src=null,base=null,cutOn=false,round=false,goldOn=kind==='icon',shadow=false,tol=50,s=1,cx=.5,cy=.5,light=false,opaque=true,edited=false,busy=0;
  const d=dlg(`<div class="dh"><h2>${K.t}</h2><button type="button" class="ib" data-x aria-label="Закрыть">${ic('del')}</button></div>
  <div class="ed"><div class="stage ${kind}" id="st"><canvas width="720" height="720" id="cv"></canvas><p id="emp">Выбери фото с телефона или компьютера, можно перетащить сюда</p></div>
  <div class="edr"><label class="b gold file">${ic('ph')}<span>Выбрать фото</span><input type="file" accept="image/*" id="fi"></label>
  <label class="f"><span>Размер <b id="sv">100%</b></span><input type="range" id="sc" min="30" max="300" value="100"></label>
  ${K.cut?`<div class="f"><span>Фон на фото</span><div class="seg" role="group" aria-label="Фон на фото" id="cu"><button type="button" data-c="">Оставить</button><button type="button" data-c="auto">Убрать</button><button type="button" data-c="round">Круглая тарелка</button></div></div><label class="f" id="tw" hidden><span>Сколько убирать</span><input type="range" id="to" min="5" max="100" value="50"></label>`:''}
  ${kind==='icon'?`<label class="sw"><input type="checkbox" id="go" checked><i></i><span>Перекрасить в золото</span></label>`:''}
  ${kind==='dish'?`<div class="seg" role="group" aria-label="Фон для проверки"><button type="button" data-bg="0" class="on">Тёмная скатерть</button><button type="button" data-bg="1">Светлая</button></div>`:''}
  <div class="row"><button type="button" class="b sm" id="fit">По центру</button>${PROMPT[kind]?'<button type="button" class="b sm" id="pr">Промт для Gemini</button>':''}</div>
  <p class="hint">Двигай фото пальцем или мышкой, размер меняй ползунком или двумя пальцами.</p><p class="er" id="er" hidden></p></div></div>
  <div class="row end"><button type="button" class="b" data-x>Отмена</button><button type="button" class="b gold" id="ok" disabled>Поставить фото</button></div>`,'wide');
  const c=$('#cv',d),g=c.getContext('2d'),er=t=>{const e=$('#er',d);e.hidden=!t;e.textContent=t||''};
  const mark=()=>{if(!K.cut)return;const v=round?'round':cutOn?'auto':'';$$('#cu button',d).forEach(b=>b.classList.toggle('on',b.dataset.c===v));$('#tw',d).hidden=!cutOn};
  const paint=(g,S)=>{if(!src)return;if(round){const t=PH.cv(S),q=t.getContext('2d');q.beginPath();q.arc(S/2,S*.49,S*.465,0,7);q.clip();draw1(q,S);g.save();g.shadowColor='rgba(30,18,10,.6)';g.shadowBlur=S*.032;g.shadowOffsetX=S*.008;g.shadowOffsetY=S*.018;g.drawImage(t,0,0);g.restore()}else draw1(g,S)};
  const draw1=(g,S)=>{const k=s*S/Math.max(src.width,src.height),w=src.width*k,h=src.height*k;g.save();g.imageSmoothingQuality='high';if(shadow&&cutOn&&!round){g.shadowColor='rgba(30,18,10,.6)';g.shadowBlur=S*.032;g.shadowOffsetX=S*.012;g.shadowOffsetY=S*.022}g.drawImage(src,cx*S-w/2,cy*S-h/2,w,h);g.restore()};
  let raf=0;const re=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;g.clearRect(0,0,720,720);paint(g,720);$('#sv',d).textContent=Math.round(s*100)+'%';$('#sc',d).value=s*100;$('#ok',d).disabled=!src||!edited;$('#emp',d).hidden=!!src})};
  const place=r=>{if(r&&r.box){const [a,b,x,y]=r.box,M=Math.max(src.width,src.height),bw=(x-a)*src.width/M,bh=(y-b)*src.height/M;s=(kind==='icon'?.9:.95)/Math.max(bw,bh);cx=.5-((a+x)/2-.5)*src.width/M*s;cy=.5-((b+y)/2-.5)*src.height/M*s}else{s=opaque&&kind!=='icon'?Math.max(src.width,src.height)/Math.min(src.width,src.height):1;cx=cy=.5}re()};
  function work(re0=true){if(!base)return;er('');let r=null;src=base;
    if(kind==='icon'&&goldOn){r=PH.gold(base);if(r)src=r.c;else er('Рисунок не нашёлся, попробуй картинку контрастнее')}
    if(cutOn){r=PH.cutout(base,tol);if(!r||r.share<.02){src=base;er('Фон не отделился. Подвигай «Сколько убирать» или выключи');r=null}else{src=r.c;shadow=true}}
    if(re0)place(r);else re()}
  async function take(x,isRef){const n=++busy;er('');try{const cc=await PH.toCanvas(x);if(n!==busy)return;base=cc;const cl=PH.clearEdge(base);opaque=!cl;edited=!isRef;round=false;cutOn=shadow=!!(K.cut&&!isRef&&!cl);mark();if(isRef&&kind==='icon'){goldOn=false;$('#go',d).checked=false}work()}catch(e){er('Этот файл не открылся. Нужна картинка: JPG, PNG или WebP')}}
  $('#fi',d).onchange=e=>{if(e.target.files[0])take(e.target.files[0])};
  const st=$('#st',d);st.ondragover=e=>{e.preventDefault()};st.ondrop=e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)take(f)};
  $('#sc',d).oninput=e=>{edited=true;s=e.target.value/100;re()};$('#fit',d).onclick=()=>{edited=true;work()};
  if(K.cut){let t;$$('#cu button',d).forEach(b=>b.onclick=()=>{if(!base)return;edited=true;round=b.dataset.c==='round';cutOn=shadow=b.dataset.c==='auto';mark();work()});$('#to',d).oninput=e=>{edited=true;tol=+e.target.value;clearTimeout(t);t=setTimeout(()=>work(false),160)}}
  if(kind==='icon')$('#go',d).onchange=e=>{edited=true;goldOn=e.target.checked;work()};
  $$('[data-bg]',d).forEach(b=>b.onclick=()=>{light=b.dataset.bg==='1';$$('[data-bg]',d).forEach(x=>x.classList.toggle('on',x===b));st.classList.toggle('light',light)});
  const pr=$('#pr',d);if(pr)pr.onclick=async()=>{const t=PROMPT[kind](info||{});try{await navigator.clipboard.writeText(t);toast('Промт скопирован, вставь его в Gemini')}catch(e){pr.replaceWith(Object.assign(document.createElement('textarea'),{value:t,rows:6}))}};
  const pt=new Map();c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY])};c.onpointermove=e=>{const a=pt.get(e.pointerId);if(!a||!src)return;const W=c.clientWidth,o=[...pt.entries()].find(([k])=>k!==e.pointerId);edited=true;if(o){const q=Math.hypot(a[0]-o[1][0],a[1]-o[1][1]),z=Math.hypot(e.clientX-o[1][0],e.clientY-o[1][1]);if(q>5)s=Math.min(3,Math.max(.3,s*z/q))}else{cx+=(e.clientX-a[0])/W;cy+=(e.clientY-a[1])/W}pt.set(e.pointerId,[e.clientX,e.clientY]);re()};c.onpointerup=c.onpointercancel=e=>pt.delete(e.pointerId);
  c.addEventListener('wheel',e=>{e.preventDefault();if(!src)return;edited=true;s=Math.min(3,Math.max(.3,s*(e.deltaY<0?1.06:.94)));re()},{passive:false});
  $('#ok',d).onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='Готовлю…';try{const id=PH.uid(),op=opaque&&!cutOn&&!round&&kind!=='icon',save=async(n,S)=>{const u=await PH.encode(paint,S,680000,op);await PH.DB.put('ph',n,u);mem[n]=u;return 'ph:'+n};const l=await save(id+'l',K.big),i=K.small?await save(id,K.small):l;d.close();done(i,l)}catch(x){b.disabled=false;b.textContent='Поставить фото';er(x.message||'Не получилось сохранить фото')}};
  if(ref)url(ref).then(u=>u&&take(u,true)).catch(()=>{});mark();re();return d}

/* ================= поля ================= */
const f=(l,p,o={})=>{const v=get(p),t=o.t||'text',val=t==='lines'?(v||[]).join('\n'):v;return `<label class="f ${o.c||''}"><span>${l}</span>${t==='area'||t==='lines'?`<textarea data-p="${p}" data-k="${t}" rows="${o.r||3}" placeholder="${esc(o.ph||'')}">${esc(val)}</textarea>`:t==='sel'?`<select data-p="${p}" ${o.re?'data-re':''}>${o.o.map(([a,b])=>`<option value="${esc(a)}"${String(v||'')===String(a)?' selected':''}>${esc(b)}</option>`).join('')}</select>`:`<input data-p="${p}" data-k="${t}" type="${t==='num'?'text':t}" ${t==='num'?'inputmode="decimal"':''} value="${esc(val)}" placeholder="${esc(o.ph||'')}" ${o.list?`list="${o.list}"`:''} autocomplete="off">`}${o.h?`<small>${o.h}</small>`:''}</label>`};
const sw=(l,p,o={})=>{const v=!!get(p);return `<label class="sw"><input type="checkbox" data-p="${p}" data-k="${o.inv?'inv':'bool'}" ${(o.inv?!v:v)?'checked':''} ${o.re?'data-re':''}><i></i><span>${l}</span></label>`};
const mv=(l,i,n,o={})=>`<span class="mv"><button type="button" class="ib" data-a="up" data-l="${l}" data-i="${i}" aria-label="Выше" ${i?'':'disabled'}>${ic('up')}</button><button type="button" class="ib" data-a="down" data-l="${l}" data-i="${i}" aria-label="Ниже" ${i<n-1?'':'disabled'}>${ic('down')}</button>${o.nodel?'':`<button type="button" class="ib bad" data-a="del" data-l="${l}" data-i="${i}" aria-label="Удалить">${ic('del')}</button>`}</span>`;
const phf=(l,p,kind,o={})=>{const v=get(p);return `<div class="phf"><span class="lb">${l}</span><button type="button" class="phb ${kind}" data-a="photo" data-pp="${p}" data-kind="${kind}" aria-label="${esc(l)}: заменить">${v?im(v):ic('ph')}</button><div class="row"><button type="button" class="b sm" data-a="photo" data-pp="${p}" data-kind="${kind}">${v?'Заменить или подвинуть':'Загрузить'}</button>${o.del&&v?`<button type="button" class="b sm" data-a="clr" data-pp="${p}">Убрать</button>`:''}</div></div>`};
const head=(t,s,r='')=>`<header class="vh"><div><h1>${t}</h1>${s?`<p>${s}</p>`:''}</div>${r}</header>`;
const box=(t,b,o='')=>`<section class="bx" ${o}>${t?`<h2>${t}</h2>`:''}${b}</section>`;

/* ================= экраны ================= */
const V={};
const TABS=[['home','Обзор','home'],['dishes','Блюда','dish'],['promos','Акции','promo'],['ribbon','Лента и разделы','rib'],['hero','Главный экран','hero'],['lunch','Бизнес-ланч','lunch'],['page','Блоки страницы','page'],['gal','Фото зала','gal'],['look','Оформление','look'],['hist','История и копии','hist'],['access','Вход и доступ','key']];
const FL={noprice:['Без цены',m=>!m.v.length||m.v.every(x=>!(+x[1]>0))],nophoto:['Без фото',m=>!m.i],stop:['Сегодня нет',m=>m.stop],hide:['Скрытые',m=>m.hide],hit:['Хиты',m=>m.t==='h'],neu:['Новинки',m=>m.t==='n']};
let Q={s:'',c:'',f:''},sel=null,ordM=false;
const cnt=k=>D.items.filter(FL[k][1]).length;
V.home=()=>head('Обзор',DEMO?'Пробный режим: крути что угодно, гости ничего не увидят.':'Правки видны гостям после кнопки «Опубликовать».')
 +`<div class="big4"><button type="button" class="act" data-go="dishes">${ic('dish')}<b>Изменить цены</b><span>${pl(D.items.length,'блюдо','блюда','блюд')}</span></button><button type="button" class="act" data-a="newdish">${ic('plus')}<b>Добавить блюдо</b><span>с фото и порциями</span></button><button type="button" class="act" data-a="newpromo">${ic('promo')}<b>Новая акция</b><span>даты, дни, скидка</span></button><button type="button" class="act" data-go="hero">${ic('hero')}<b>Главный экран</b><span>фото, тексты, часы</span></button></div>`
 +box('Что требует внимания',`<ul class="ls">${['noprice','nophoto','stop','hide'].map(k=>`<li><button type="button" data-fl="${k}"><span>${{noprice:'Без цены: на сайте «цену уточняйте»',nophoto:'Без фото: на сайте золотая иконка',stop:'Отмечены «Сегодня нет»',hide:'Скрыты с сайта'}[k]}</span><b>${cnt(k)}</b></button></li>`).join('')}<li><button type="button" data-go="promos"><span>Акции, которые сейчас видят гости</span><b>${D.promos.filter(p=>pst(p)[0]==='on').length}</b></button></li></ul>`)
 +(diff().length?box('Ещё не опубликовано',`<ul class="chg">${diff().slice(0,8).map(x=>`<li>${esc(x)}</li>`).join('')}${diff().length>8?`<li>и ещё ${diff().length-8}</li>`:''}</ul><div class="row"><button type="button" class="b sm" data-a="reset">Отменить все правки</button></div>`):'');

/* --- блюда --- */
const found=()=>{const q=Q.s.trim().toLowerCase().replace(/ё/g,'е');return D.items.filter(m=>(!Q.c||m.c===Q.c)&&(!Q.f||FL[Q.f][1](m))&&(!q||(m.n+' '+(m.d||'')+' '+m.g).toLowerCase().replace(/ё/g,'е').includes(q)))};
const prices=m=>`<div class="prs">${(m.v.length?m.v:[['','']]).map((x,i)=>`<label class="pi">${m.v.length>1?`<span>${esc(x[0]||'порция')}</span>`:''}<input inputmode="decimal" data-pr="${m.id}:${i}" value="${x[1]||''}" placeholder="цена" aria-label="Цена: ${esc(m.n)} ${esc(x[0])}"></label>`).join('')}</div>`;
const row=(m,i,n)=>`<li class="dr${m.hide?' hid':''}${m.stop?' st':''}" data-id="${m.id}">${sel?`<label class="ck"><input type="checkbox" data-sel="${m.id}" ${sel.has(m.id)?'checked':''} aria-label="Выбрать ${esc(m.n)}"></label>`:''}<button type="button" class="dp" data-a="open" data-id="${m.id}" aria-label="Открыть ${esc(m.n)}">${m.i?im(m.i):`<i class="gi">${im(icon((cat(m.c)||{}).ico))}</i>`}</button><button type="button" class="dn" data-a="open" data-id="${m.id}"><b>${esc(m.n||'Без названия')}</b><span>${esc(m.g||(cat(m.c)||{}).t||'')}${m.w?' · '+esc(m.w):''}${m.t?` · <em>${m.t==='h'?'Хит':'Новинка'}</em>`:''}${m.hide?' · <em>скрыто</em>':''}</span></button>${prices(m)}<button type="button" class="stp" data-a="stop" data-id="${m.id}" aria-pressed="${!!m.stop}">${m.stop?'Сегодня нет':'Есть'}</button>${ordM?`<span class="mv"><button type="button" class="ib" data-a="mvd" data-id="${m.id}" data-d="-1" aria-label="Выше">${ic('up')}</button><button type="button" class="ib" data-a="mvd" data-id="${m.id}" data-d="1" aria-label="Ниже">${ic('down')}</button></span>`:''}</li>`;
const dlist=()=>{const xs=found();let g=null;return `<p class="cnt">${pl(xs.length,'блюдо','блюда','блюд')}</p>`+(xs.length?`<ul class="dl${sel?' s':''}${ordM?' o':''}">${xs.map(m=>{const k=m.c+'/'+m.g,h=k!==g&&!Q.s?`<li class="gh">${esc((cat(m.c)||{}).t||'')}${m.g?' · '+esc(m.g):''}</li>`:'';g=k;return h+row(m)}).join('')}</ul>`:'<p class="em">Ничего не нашлось. Измени поиск или сними фильтр.</p>')};
V.dishes=()=>head('Блюда','Цену меняй прямо в списке. Нажми на блюдо, чтобы открыть всё остальное.',`<button type="button" class="b gold" data-a="newdish">${ic('plus')}Блюдо</button>`)
 +`<div class="tools"><input type="search" id="q" placeholder="Найти блюдо" value="${esc(Q.s)}" aria-label="Найти блюдо"><select id="qc" aria-label="Раздел"><option value="">Все разделы</option>${D.cats.map(c=>`<option value="${c.id}"${Q.c===c.id?' selected':''}>${esc(c.t)}</option>`).join('')}</select></div>
 <div class="chips">${Object.entries(FL).map(([k,[t]])=>`<button type="button" class="ch" data-fl="${k}" aria-pressed="${Q.f===k}">${t} <b>${cnt(k)}</b></button>`).join('')}</div>
 <div class="row wrap"><button type="button" class="b sm" data-a="bulk">Поднять или снизить цены</button><button type="button" class="b sm" data-a="selm" aria-pressed="${!!sel}">${sel?'Закончить выбор':'Выбрать несколько'}</button><button type="button" class="b sm" data-a="ordm" aria-pressed="${ordM}">${ordM?'Порядок готов':'Менять порядок'}</button></div>
 ${sel?`<div class="selbar"><span id="sn">Выбрано: ${sel.size}</span><button type="button" class="b sm" data-a="selall">Выбрать все в списке</button><button type="button" class="b sm" data-a="bulk">Цены</button><button type="button" class="b sm" data-b="stop">Сегодня нет</button><button type="button" class="b sm" data-b="go">Снова есть</button><button type="button" class="b sm" data-b="hide">Скрыть</button><button type="button" class="b sm" data-b="show">Показать</button></div>`:''}
 <div id="dl">${dlist()}</div>`;

let openD=null;
function dishBody(m){const p='items.'+m.id+'.',c=cat(m.c)||{},one=m.v.length<2;
 return `<div class="dh"><h2>${esc(m.n||'Новое блюдо')}</h2><button type="button" class="ib" data-x aria-label="Закрыть">${ic('del')}</button></div>
 <div class="dph"><button type="button" class="cloth" data-a="dphoto" aria-label="Заменить фото">${m.l||m.i?im(m.l||m.i):`<i class="gi">${im(icon(m.ic||c.ico))}</i>`}</button><button type="button" class="cloth light" data-a="dphoto" aria-label="Заменить фото">${m.l||m.i?im(m.l||m.i):`<i class="gi">${im(icon(m.ic||c.ico))}</i>`}</button></div>
 <div class="row wrap"><button type="button" class="b sm" data-a="dphoto">${m.i?'Заменить фото или размер':'Загрузить фото'}</button>${m.i?'<button type="button" class="b sm" data-a="dnoph">Убрать фото</button>':''}</div>
 ${f('Название',p+'n')}${f('Состав или описание',p+'d',{t:'area'})}
 <fieldset><legend>Порции и цены, сомони</legend>${one?`<div class="vr"><input data-p="${p}w" data-k="text" value="${esc(m.w||(m.v[0]&&m.v[0][0])||'')}" placeholder="Вес или порция: 300 г" aria-label="Вес или порция"><input inputmode="decimal" data-pr="${m.id}:0" value="${m.v[0]&&m.v[0][1]||''}" placeholder="Цена" aria-label="Цена"></div>`:m.v.map((x,i)=>`<div class="vr"><input data-p="${p}v.${i}.0" data-k="text" value="${esc(x[0])}" placeholder="Порция: 300 г" aria-label="Порция"><input inputmode="decimal" data-pr="${m.id}:${i}" value="${x[1]||''}" placeholder="Цена" aria-label="Цена"><button type="button" class="ib bad" data-a="vdel" data-i="${i}" aria-label="Удалить порцию">${ic('del')}</button></div>`).join('')}
 <button type="button" class="b sm" data-a="vadd">${ic('plus')}Ещё порция</button><small>Если цену не писать, на сайте будет «цену уточняйте».</small></fieldset>
 <div class="g2">${f('Раздел',p+'c',{t:'sel',re:1,o:D.cats.map(c=>[c.id,c.t])})}${f('Подраздел',p+'g',{list:'gl',h:'Можно вписать новый'})}<datalist id="gl">${groups(m.c).map(g=>`<option value="${esc(g)}">`).join('')}</datalist>
 ${f('Метка',p+'t',{t:'sel',o:[['','Нет'],['h','Хит'],['n','Новинка']]})}${f('Пара к блюду',p+'p',{t:'sel',o:[['','Нет'],...D.items.filter(x=>x.id!==m.id).map(x=>[x.id,x.n]).sort((a,b)=>a[1].localeCompare(b[1],'ru'))]})}</div>
 <div class="sws">${sw('Показывать на сайте',p+'hide',{inv:1})}${sw('Сегодня нет',p+'stop')}${sw('Большая карточка',p+'big')}</div>
 <div class="row wrap"><button type="button" class="b sm" data-a="dtop">Поставить первым в разделе</button><button type="button" class="b sm" data-a="ddup">Сделать копию</button><button type="button" class="b sm bad" data-a="ddel">Удалить блюдо</button></div>
 <div class="row end stick"><button type="button" class="b gold" data-x>Готово</button></div>`}
function openDish(id){const m=item(id);if(!m)return;openD=dlg(dishBody(m),'drawer');openD.dataset.id=id;openD.addEventListener('close',()=>{openD=null;if(view==='dishes')redraw()});pv('dish:'+id)}
const reDish=()=>{if(!openD)return;const m=item(openD.dataset.id);if(!m)return openD.close();const y=openD.scrollTop;openD.innerHTML=dishBody(m);openD.scrollTop=y};
function newDish(){Q.s=Q.f='';const c=Q.c||D.cats[0].id,g=groups(c)[0]||'',id='n'+Date.now().toString(36);snap();const i=D.items.findIndex(m=>m.c===c);D.items.splice(i<0?D.items.length:i,0,{id,n:'',c,g,d:'',v:[]});touch();if(view!=='dishes')go('dishes');openDish(id);const n=$('input[data-p$=".n"]',openD);if(n)n.focus();openD.addEventListener('close',()=>{const m=item(id);if(m&&!m.n&&!m.i&&!m.v.length){D.items=D.items.filter(x=>x!==m);touch();redraw()}})}
/* массовая цена */
function bulk(){let base=sel&&sel.size?D.items.filter(m=>sel.has(m.id)):null;
 const d=dlg(`<h2>Поднять или снизить цены</h2><label class="f"><span>Каким блюдам</span><select id="bw">${base?`<option value="s">Выбранным (${base.length})</option>`:''}<option value="f">Тем, что сейчас в списке (${found().length})</option><option value="">Всему меню</option>${D.cats.map(c=>`<option value="${c.id}">${esc(c.t)}</option>`).join('')}</select></label>
 <div class="seg"><button type="button" data-s="1" class="on">Поднять</button><button type="button" data-s="-1">Снизить</button></div><div class="g2"><label class="f"><span>На сколько</span><input id="bn" inputmode="decimal" placeholder="10"></label><label class="f"><span>В чём</span><select id="bu"><option value="p">Проценты</option><option value="s">Сомони</option></select></label></div>
 <label class="f"><span>Округлять до</span><select id="br"><option value="1">1 сомони</option><option value="5">5 сомони</option><option value="10">10 сомони</option></select></label><div id="bp" class="bp"></div><div class="row end"><button type="button" class="b" data-x>Отмена</button><button type="button" class="b gold" id="ok" disabled>Применить</button></div>`);
 let sg=1;const val=x=>parseFloat(String(x).replace(',','.')),calc=()=>{const w=$('#bw',d).value,n=val($('#bn',d).value)||0,u=$('#bu',d).value,r=+$('#br',d).value,xs=(w==='s'?base:w==='f'?found():D.items.filter(m=>!w||m.c===w)).filter(m=>m.v.some(x=>+x[1]>0)),k=p=>p>0?Math.max(r,Math.round((u==='p'?p*(1+sg*n/100):p+sg*n)/r)*r):p;return {xs,k,n}};
 const show=()=>{const {xs,k,n}=calc();$('#ok',d).disabled=!n||!xs.length;$('#bp',d).innerHTML=n?`<p>Изменится ${pl(xs.length,'блюдо','блюда','блюд')} с ценой. Например:</p><ul class="chg">${xs.slice(0,5).map(m=>`<li>${esc(m.n)}: ${num(m.v[0][1])} → <b>${num(k(+m.v[0][1]))}</b></li>`).join('')}</ul>`:''};
 d.addEventListener('input',show);$$('[data-s]',d).forEach(b=>b.onclick=()=>{sg=+b.dataset.s;$$('[data-s]',d).forEach(x=>x.classList.toggle('on',x===b));show()});
 $('#ok',d).onclick=()=>{const {xs,k}=calc();snap();xs.forEach(m=>m.v.forEach(x=>x[1]=k(+x[1])));d.close();touch();redraw();toast(`Цены изменены: ${xs.length}`,'Вернуть',()=>step(U,R))}}

/* --- акции --- */
const dNow=()=>{const x=new Date(Date.now()+18e6);return {iso:x.toISOString().slice(0,10),wd:x.getUTCDay()||7}},WD=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const pst=p=>{const t=dNow().iso;return !p.on?['off','Выключена']:p.from&&p.from>t?['wait','Начнётся '+p.from.split('-').reverse().slice(0,2).join('.')]:p.to&&p.to<t?['off','Закончилась']:['on','Видна на сайте']};
const inP=(p,m)=>{const [k,...r]=(p.scope||'').split(':'),v=r.join(':');return k==='all'||k==='c'&&m.c===v||k==='g'&&m.c+'/'+m.g===v||k==='i'&&v.split(',').includes(m.id)};
const scopes=()=>[['','Ни на что, просто объявление'],['all','Всё меню'],...D.cats.flatMap(c=>[['c:'+c.id,c.t],...(groups(c.id).length>1?groups(c.id).map(g=>[`g:${c.id}/${g}`,'   '+c.t+' · '+g]):[])])];
const links=()=>[['','Без кнопки'],['tel','Позвонить в ресторан'],...D.cats.flatMap(c=>[['menu:'+c.id,'Меню: '+c.t],...(groups(c.id).length>1?groups(c.id).map(g=>[`menu:${c.id}/${g}`,'Меню: '+c.t+' · '+g]):[])])];
let oP=null;
const pOpen=p=>{const k='promos.'+p.id+'.',ds=D.items.filter(m=>inP(p,m)&&m.v.length),pick=(p.scope||'').startsWith('i:'),ids=pick?p.scope.slice(2).split(',').filter(Boolean):[],ln=links(),own=p.href&&!ln.some(x=>x[0]===p.href);
 return `${sw('Включена',k+'on',{re:1})}<div class="g2">${f('Заголовок',k+'t',{ph:'Стейки по пятницам'})}${f('Метка на карточке',k+'badge',{ph:'−15%'})}</div>${f('Текст',k+'d',{t:'area'})}
 ${phf('Картинка',k+'img','dish',{del:1})}<label class="f"><span>Или взять фото блюда</span><select data-pimg="${p.id}"><option value="">Выбрать блюдо</option>${D.items.filter(m=>m.i).map(m=>`<option value="${m.id}">${esc(m.n)}</option>`).join('')}</select></label>
 <div class="g2">${f('Начало',k+'from',{t:'date'})}${f('Конец',k+'to',{t:'date'})}</div>
 <div class="f"><span>По каким дням</span><div class="chips wd">${WD.map((w,i)=>`<button type="button" class="ch" data-wd="${p.id}:${i+1}" aria-pressed="${(p.days||[]).includes(i+1)}">${w}</button>`).join('')}</div><small>Ничего не выбрано: каждый день.</small></div>
 <fieldset><legend>Скидка сама меняет цены в меню</legend><div class="g2">${f('На что',k+'scope',{t:'sel',re:1,o:[...scopes(),['i:'+ids.join(','),'Выбранные блюда'+(ids.length?` (${ids.length})`:'')]]})}${f('Скидка, %',k+'pct',{t:'num',ph:'15'})}</div>
 ${pick?`<label class="f"><span>Добавить блюдо</span><select data-padd="${p.id}"><option value="">Выбрать</option>${D.items.filter(m=>!ids.includes(m.id)).map(m=>`<option value="${m.id}">${esc(m.n)}</option>`).join('')}</select></label><div class="chips">${ids.map(i=>`<button type="button" class="ch" data-prm="${p.id}:${i}">${esc((item(i)||{n:i}).n)} ×</button>`).join('')}</div>`:''}
 <small id="ex-${p.id}">${pEx(p,ds)}</small></fieldset>
 <div class="g2"><label class="f"><span>Кнопка ведёт</span><select data-p="${k}href" data-re>${[...ln,...D.promos.flatMap(()=>[]),...(own&&!p.href.startsWith('dish:')?[]:own?[[p.href,'Блюдо: '+((item(p.href.slice(5))||{}).n||'')]]:[]),['https://','На другой сайт (ссылка)']].map(([a,b])=>`<option value="${esc(a)}"${(p.href||'')===a||own&&a==='https://'&&p.href.startsWith('https://')?' selected':''}>${esc(b)}</option>`).join('')}</select></label>${p.href?f('Надпись на кнопке',k+'btn',{ph:'Смотреть'}):''}</div>${own&&p.href.startsWith('https://')||p.href==='https://'?f('Адрес ссылки',k+'href',{ph:'https://…'}):''}`};
const pEx=(p,ds)=>+p.pct>0&&p.scope?ds.length?`Скидку получат: ${pl(ds.length,'блюдо','блюда','блюд')}. Например, ${esc(ds[0].n)}: ${num(ds[0].v[0][1])} → ${num(Math.max(1,Math.round(ds[0].v[0][1]*(1-p.pct/100))))} сомони. Старая цена будет зачёркнута, корзина посчитает новую.`:'Сюда не попало ни одного блюда с ценой.':'Чтобы цены менялись сами, выбери «На что» и впиши процент.';
V.promos=()=>head('Акции','Карточки стоят сразу под главным экраном. По датам и дням включаются сами, по времени Душанбе.',`<button type="button" class="b gold" data-a="newpromo">${ic('plus')}Акция</button>`)+box('',f('Заголовок блока','promoTitle'))
 +(D.promos.length?D.promos.map((p,i)=>`<section class="bx ac${oP===p.id?' op':''}"><div class="ah"><button type="button" class="at" data-a="ptog" data-id="${p.id}" aria-expanded="${oP===p.id}">${p.img?`<span class="mini">${im(p.img)}</span>`:''}<span><b>${esc(p.t||'Без названия')}</b><i class="s-${pst(p)[0]}">${pst(p)[1]}</i></span></button>${mv('promos',i,D.promos.length)}</div>${oP===p.id?`<div class="ab">${pOpen(p)}</div>`:''}</section>`).join(''):'<p class="em">Акций пока нет. Добавь первую: название, даты, и она появится на сайте.</p>');
function newPromo(){snap();const id='p'+Date.now().toString(36);D.promos.unshift({id,on:false,badge:'',t:'',d:'',img:'',from:dNow().iso,to:'',days:[],btn:'',href:'',pct:0,scope:''});oP=id;touch();view==='promos'?redraw():go('promos')}

/* --- лента и разделы --- */
let oC=null;const ICONS=['all','salad','soup','hot','grill','steak','lamb','feast','stew','chicken','fish','sushi','rolls','baked','pizza','burger','pasta','khinkali','cheese','bread','side','dessert','icecream','shake','drinks','tea','coffee'];
const icoB=(l,p)=>`<div class="ico"><span class="lb">${l}</span><button type="button" class="cir" data-a="ico" data-pp="${p}" aria-label="Сменить иконку: ${esc(l)}">${im(icon(get(p)))}</button></div>`;
V.ribbon=()=>head('Лента и разделы','Круглые иконки в меню. Порядок здесь такой же, как на сайте.',`<button type="button" class="b gold" data-a="newcat">${ic('plus')}Раздел</button>`)
 +`<div class="rbp">${[D.all,...D.cats.filter(c=>!c.hide)].map((c,i)=>`<span class="rbi"><i class="cir${i?'':' on'}">${im(icon(c.ico))}</i><small>${esc(c.l)}</small></span>`).join('')}</div>`
 +box('Первая кнопка',`<div class="cr">${icoB('Иконка','all.ico')}<div class="g2">${f('Под иконкой','all.l')}${f('Полное название','all.t')}</div></div>`)
 +D.cats.map((c,i)=>{const n=D.items.filter(m=>m.c===c.id).length,gs=groups(c.id);return `<section class="bx ac${oC===c.id?' op':''}${c.hide?' hid':''}"><div class="ah"><button type="button" class="cir" data-a="ico" data-pp="cats.${c.id}.ico" aria-label="Сменить иконку: ${esc(c.t)}">${im(icon(c.ico))}</button><button type="button" class="at" data-a="ctog" data-id="${c.id}" aria-expanded="${oC===c.id}"><span><b>${esc(c.t)}</b><i>${pl(n,'блюдо','блюда','блюд')}${c.hide?' · скрыт':n?'':' · пустой, на сайте не виден'}</i></span></button>${mv('cats',i,D.cats.length,{nodel:n>0})}</div>${oC===c.id?`<div class="ab"><div class="g2">${f('Под иконкой, коротко',`cats.${c.id}.l`)}${f('Заголовок в меню',`cats.${c.id}.t`)}</div>${sw('Показывать на сайте',`cats.${c.id}.hide`,{inv:1,re:1})}
 ${gs.length&&!(gs.length===1&&!gs[0])?`<div class="f"><span>Подразделы</span><ul class="sg">${gs.map((g,j)=>`<li><button type="button" class="cir sm" data-a="ico" data-sub="${esc(g)}" aria-label="Иконка: ${esc(g)}">${im(icon(D.subico[g]||c.ico))}</button><input value="${esc(g)}" data-grp="${c.id}" data-old="${esc(g)}" aria-label="Название подраздела"><small>${D.items.filter(m=>m.c===c.id&&m.g===g).length}</small><span class="mv"><button type="button" class="ib" data-a="gmv" data-c="${c.id}" data-g="${j}" data-d="-1" ${j?'':'disabled'} aria-label="Выше">${ic('up')}</button><button type="button" class="ib" data-a="gmv" data-c="${c.id}" data-g="${j}" data-d="1" ${j<gs.length-1?'':'disabled'} aria-label="Ниже">${ic('down')}</button></span></li>`).join('')}</ul><small>Новый подраздел появится сам, когда впишешь его в карточке блюда.</small></div>`:''}</div>`:''}</section>`}).join('');
function pickIco(cur,name,done){const own=[...new Set([...D.cats.map(c=>c.ico),...Object.values(D.subico),D.all.ico].filter(x=>/^ph:/.test(x||'')))];
 const d=dlg(`<div class="dh"><h2>Иконка</h2><button type="button" class="ib" data-x aria-label="Закрыть">${ic('del')}</button></div><div class="igr">${[...own,...ICONS].map(x=>`<button type="button" class="cir${x===cur?' on':''}" data-ii="${esc(x)}" aria-label="${esc(x)}">${im(icon(x))}</button>`).join('')}</div><div class="row end"><button type="button" class="b gold" id="up">${ic('ph')}Загрузить свою</button></div>`);
 d.addEventListener('click',e=>{const b=e.target.closest('[data-ii]');if(b){d.close();done(b.dataset.ii)}});$('#up',d).onclick=()=>{d.close();photo('icon','',{n:name},i=>done(i))}}

/* --- главный экран --- */
V.hero=()=>head('Главный экран','Первое, что видит гость.')
 +box('Название',`<div class="g2">${f('Первое слово','hero.t1')}${f('Второе слово','hero.t2')}</div><div class="g2">${f('Строка под названием, начало','hero.lead1')}${f('Продолжение','hero.lead2')}</div>`)
 +box('Главное фото',`<div class="g2">${phf('Тёмная тема','hero.night','hero')}${phf('Светлая тема','hero.day','hero')}</div>`)
 +box('Два блока под фото',`<div class="g2">${f('Слева крупно','hero.fact1')}${f('Слева мелко','hero.fact2')}${f('Часы работы','hero.time1')}${f('Под часами','hero.time2')}</div>${f('Строка внизу','hero.tag')}`)
 +box('Кнопки и телефон',`${f('Телефон для всех кнопок и корзины','phone',{t:'tel'})}<div class="g2">${f('Главная кнопка','hero.btn1')}${f('Вторая кнопка','hero.btn2')}${f('Кнопка в шапке','hero.call')}</div>`);

/* --- бизнес-ланч --- */
V.lunch=()=>head('Бизнес-ланч','Сайт сам открывает сегодняшний день.')+box('Заголовок и цена',`${f('Мелкая строка сверху','lunch.kick')}${f('Заголовок','lunch.title')}${f('Текст','lunch.lead',{t:'area'})}<div class="g2">${f('Цена','lunch.price')}${f('Подпись к цене','lunch.note')}</div>${f('Идёт к обеду каждый день','lunch.always',{t:'lines',r:2,h:'Каждое с новой строки'})}`)
 +box('По дням',`<div class="days">${D.lunch.days.map((d,i)=>`<div class="dy">${f('День',`lunch.days.${i}.n`)}${f('Блюда',`lunch.days.${i}.x`,{t:'lines',r:4})}${mv('lunch.days',i,D.lunch.days.length)}</div>`).join('')}</div><button type="button" class="b sm" data-a="add" data-l="lunch.days">${ic('plus')}Ещё день</button>`)+box('',sw('Показывать блок на сайте','order.lunch.on'));

/* --- блоки страницы --- */
let oB=null;const BN={atmos:'Атмосфера',lunch:'Бизнес-ланч',newyear:'Новогодние банкеты',events:'Банкеты и залы',kids:'Детские праздники',delivery:'Доставка',contacts:'Контакты'};
const cardF=(l,c,i,n)=>{const k=`${l}.${i}.`;return `<div class="cd"><div class="ch2"><b>${esc(c.m||c.h||c.b||'Карточка '+(i+1))}</b>${mv(l,i,n)}</div><div class="g2">${f('Мелко сверху',k+'m')}${f('Крупно',k+'b')}${f('Заголовок',k+'h')}${f('Телефон',k+'tel')}</div>${f('Текст',k+'p',{t:'area',r:2})}${f('Список',k+'li',{t:'lines',r:Math.max(2,(c.li||[]).length),h:'Каждый пункт с новой строки'})}${c.url!=null?f('Ссылка',k+'url'):''}${sw('Выделить рамкой',k+'hl')}</div>`};
const secF=id=>{const s=D[id];return `${f('Мелкая строка сверху',id+'.kick')}${f('Заголовок',id+'.title')}${s.lead!=null?f('Текст',id+'.lead',{t:'area'}):''}${s.btn!=null?f('Кнопка «позвонить»',id+'.btn'):''}`
 +(id==='atmos'?`${f('Награда',id+'.award',{h:'Пусто: строки не будет'})}${f('Откуда награда',id+'.awardNote')}<button type="button" class="b sm" data-go="gal">Фото зала</button>`:'')
 +(id==='lunch'?'<button type="button" class="b sm" data-go="lunch">Меню обедов по дням</button>':'')
 +(s.cards?`<div class="f"><span>Карточки</span>${s.cards.map((c,i)=>cardF(id+'.cards',c,i,s.cards.length)).join('')}<button type="button" class="b sm" data-a="add" data-l="${id}.cards">${ic('plus')}Карточка</button></div>`:'')
 +(s.points?`<div class="f"><span>Пункты</span>${s.points.map((c,i)=>`<div class="cd"><div class="ch2"><b>${esc(c.b)}</b>${mv(id+'.points',i,s.points.length)}</div>${f('Заголовок',`${id}.points.${i}.b`)}${f('Текст',`${id}.points.${i}.t`)}</div>`).join('')}<button type="button" class="b sm" data-a="add" data-l="${id}.points">${ic('plus')}Пункт</button></div>`:'')};
V.page=()=>head('Блоки страницы','Всё, что идёт под меню. Можно переставить, скрыть и переписать.')
 +D.order.map((o,i)=>`<section class="bx ac${oB===o.id?' op':''}${o.on?'':' hid'}"><div class="ah"><button type="button" class="at" data-a="btog" data-id="${o.id}" aria-expanded="${oB===o.id}"><span><b>${BN[o.id]||o.id}</b><i>${o.on?esc(D[o.id].title):'скрыт'}</i></span></button>${sw('',`order.${o.id}.on`,{re:1}).replace('<input','<input aria-label="Показывать блок"')}${mv('order',i,D.order.length,{nodel:1})}</div>${oB===o.id?`<div class="ab">${secF(o.id)}</div>`:''}</section>`).join('')+box('Самый низ сайта',f('Строка в подвале','foot'));

V.gal=()=>head('Фото зала','Не ставь фото гостей без их согласия.',`<button type="button" class="b gold" data-a="galadd">${ic('plus')}Фото</button>`)
 +`<div class="gl">${D.atmos.gal.map((g,i)=>`<div class="gi2${g.hide?' hid':''}"><button type="button" class="phb gal" data-a="photo" data-pp="atmos.gal.${i}.i" data-kind="gal" aria-label="Заменить фото">${im(g.i)}</button><input data-p="atmos.gal.${i}.c" data-k="text" value="${esc(g.c)}" placeholder="Подпись" aria-label="Подпись">${mv('atmos.gal',i,D.atmos.gal.length)}</div>`).join('')}</div>`;

V.look=()=>head('Оформление','')
 +box('Лента с иконками',`${sw('Лента едет сама','look.move')}<label class="f"><span>Скорость</span><input type="range" min="10" max="60" data-p="look.speed" data-k="num" value="${D.look.speed}"><small>Как только гость коснётся ленты, она остановится.</small></label>`)
 +box('Меню',f('Сколько блюд видно в разделе до кнопки «Показать ещё»','look.prev',{t:'sel',o:[2,3,4,5,6,8,10,12].map(x=>[x,x])}))
 +box('Тема для новых гостей',f('Открывать сайт','look.theme',{t:'sel',o:[['dark','В тёмной теме'],['light','В светлой теме']],h:'Гость всё равно может переключить сам, и сайт это запомнит.'}))
 +box('Заставка',`${sw('Показывать заставку с подписью','look.intro')}${f('Строка под подписью','look.introText')}`);

let hv=null;V.hist=()=>head('История и копии','Любую прошлую версию можно вернуть.')+box('Опубликованные версии',`<div id="hv">${hv?hv.length?`<ul class="hs">${hv.map((v,i)=>`<li><div><b>${new Date(v.at).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}</b>${i?'':' <em>сейчас на сайте</em>'}<span>${esc(v.note||'')}</span></div><button type="button" class="b sm" data-a="rest" data-id="${esc(v.id)}">${i?'Вернуть':'Открыть'}</button></li>`).join('')}</ul>`:'<p class="em">Публикаций ещё не было.</p>':'<p class="em">Загружаю…</p>'}</div>`)
 +box('Копия файлом',`<p>Сохрани копию на телефон или компьютер. В файле все тексты, цены и настройки, свои фото остаются в базе.</p><div class="row wrap"><button type="button" class="b sm" data-a="exp">Скачать копию</button><label class="b sm file"><span>Загрузить копию</span><input type="file" accept="application/json,.json" id="imp"></label><button type="button" class="b sm" data-a="csv">Скачать цены таблицей</button></div>`)
 +box('Начать заново',`<p>Вернуть меню, тексты и фото, какими сайт был при сдаче. Это тоже черновик, пока не опубликуешь.</p><button type="button" class="b sm bad" data-a="fact">Вернуть исходный сайт</button>`);

let ad=null;V.access=()=>DEMO?head('Вход и доступ','')+box('Сейчас пробный режим','<p>Вход с паролем включится, когда к сайту подключат Firebase. До этого админка ничего не меняет на сайте: правки живут только в этом браузере, поэтому открывать её может кто угодно и это не опасно.</p>')
 :head('Вход и доступ',esc(S.email))+box('Сменить пароль',`<label class="f"><span>Новый пароль</span><input type="password" id="n1" autocomplete="new-password"></label><label class="f"><span>Ещё раз</span><input type="password" id="n2" autocomplete="new-password"></label><small>От 12 символов, не такой, как на других сайтах. После смены другие устройства выйдут сами в течение часа.</small><p class="er" id="ner" hidden></p><button type="button" class="b gold" data-a="npw">Сменить пароль</button>`)
 +box('Кто ещё может войти',`<p>Добавлять людей может только владелец. Пароль каждый ставит себе сам: «Первый вход» на странице входа.</p><div id="adl">${ad?ad.err?`<p class="em">${esc(ad.err)}</p>`:ad.length?`<ul class="hs">${ad.map(e=>`<li><div><b>${esc(e)}</b></div><button type="button" class="b sm bad" data-a="adel" data-id="${esc(e)}">Убрать</button></li>`).join('')}</ul>`:'<p class="em">Больше никто.</p>':'<p class="em">Загружаю…</p>'}</div><div class="row"><input type="email" id="ae" placeholder="Почта" aria-label="Почта нового человека"><button type="button" class="b sm" data-a="aadd">Добавить</button></div>`)
 +box('Как это защищено','<ul class="pl"><li>Пароль проверяет Google. В коде сайта его нет, разработчик его не видит.</li><li>Писать в базу могут только подтверждённые почты из списка. Это проверяет сама база, обойти через страницу нельзя.</li><li>После нескольких неверных попыток Google временно закрывает вход.</li><li>Вход забывается, когда закроешь вкладку, через 30 минут без дела и через 12 часов в любом случае.</li><li>Самое слабое место это твоя почта. Включи в Gmail двухэтапную проверку.</li></ul>')+`<button type="button" class="b" data-a="exit">Выйти</button>`;

/* ================= каркас ================= */
let ready=false,pvTheme='dark';
const pvw=()=>{const i=$('#pvf');return i&&i.contentWindow};
const ANCH={hero:'hero',promos:'promo',ribbon:'menu:all',dishes:'menu:all',lunch:'lunch',gal:'atmos',home:'hero'};
function pv(to){const w=pvw();if(!w||!ready)return;w.postMessage({k:'shomi',c:to?undefined:D,to,theme:pvTheme},location.origin)}
addEventListener('message',e=>{if(e.origin===location.origin&&e.source===pvw()&&e.data&&e.data.k==='shomi-ready'){ready=true;pv();setTimeout(()=>pv(openD?'dish:'+openD.dataset.id:ANCH[view]||oB),250)}});
const wide=()=>innerWidth>=1240;
function preview(on){const b=$('#pv');if(!b)return;document.body.classList.toggle('pvon',on);if(on&&!$('#pvf')){ready=false;const i=document.createElement('iframe');i.id='pvf';i.title='Как видят гости';i.src='../index.html?preview=1';$('.ph',b).appendChild(i)}else if(!on){const i=$('#pvf');if(i){i.remove();ready=false}}if(on)pvSize()}
function pvSize(){const b=$('#pv'),p=$('.ph',b),i=$('#pvf');if(!i)return;const pc=b.classList.contains('pc'),w=pc?1280:390,W=p.clientWidth,k=Math.min(1,W/w);i.style.width=w+'px';i.style.height=p.clientHeight/k+'px';i.style.transform=`scale(${k})`;i.style.marginLeft=Math.max(0,(W-w*k)/2)+'px'}
addEventListener('resize',pvSize);
function bar(){const n=diff().length,b=$('#bar');if(!b)return;b.classList.toggle('dirty',n>0);$('#bt').textContent=n?`${pl(n,'правка','правки','правок')} не ${DEMO?'сохранено':'опубликовано'}`:DEMO?'Всё сохранено':'На сайте всё свежее';$('#go').disabled=!n;$('#un').disabled=!U.length;$('#re').disabled=!R.length}
function shell(){$('#app').innerHTML=`<aside class="side"><div class="lg"><img src="logo.webp" alt="Шоми Душанбе" width="380" height="230"></div><nav aria-label="Разделы админки">${TABS.map(([k,t,i])=>`<button type="button" data-go="${k}">${ic(i)}<span>${t}</span></button>`).join('')}</nav></aside>
 <div class="mid"><div class="bar" id="bar"><span id="bt"></span><span class="bb"><button type="button" class="ib" id="un" aria-label="Отменить шаг">${ic('undo')}</button><button type="button" class="ib" id="re" aria-label="Вернуть шаг">${ic('redo')}</button><button type="button" class="b sm" id="see">${ic('eye')}<span>Как на сайте</span></button><button type="button" class="b gold" id="go">${DEMO?'Сохранить':'Опубликовать'}</button></span></div>${DEMO?'<div class="demo">Пробный режим: на сайт пока ничего не уходит, пароля ещё нет.</div>':''}<main id="main" tabindex="-1"></main></div>
 <aside id="pv" aria-label="Предпросмотр"><div class="pvh"><div class="seg"><button type="button" data-pv="m" class="on">Телефон</button><button type="button" data-pv="pc">Компьютер</button></div><button type="button" class="b sm" id="pvt">Светлая тема</button><button type="button" class="ib" id="pvx" aria-label="Закрыть предпросмотр">${ic('del')}</button></div><div class="ph"></div></aside>
 <nav class="tabs" aria-label="Разделы">${[TABS[0],TABS[1],TABS[2],['ribbon','Лента','rib'],['more','Ещё','more']].map(([k,t,i])=>`<button type="button" data-go="${k}">${ic(i)}<span>${t}</span></button>`).join('')}</nav>`;
 $('#un').onclick=()=>step(U,R);$('#re').onclick=()=>step(R,U);$('#go').onclick=goLive;$('#see').onclick=()=>preview(!document.body.classList.contains('pvon'));$('#pvx').onclick=()=>preview(false);
 $('#pvt').onclick=e=>{pvTheme=pvTheme==='dark'?'light':'dark';e.currentTarget.textContent=pvTheme==='dark'?'Светлая тема':'Тёмная тема';const w=pvw();if(w)w.postMessage({k:'shomi',theme:pvTheme},location.origin)};
 $$('[data-pv]').forEach(b=>b.onclick=()=>{$('#pv').classList.toggle('pc',b.dataset.pv==='pc');$$('[data-pv]').forEach(x=>x.classList.toggle('on',x===b));pvSize()});
 if(wide())preview(true)}
V.more=()=>head('Ещё','')+`<div class="mr">${TABS.slice(4).map(([k,t,i])=>`<button type="button" class="act" data-go="${k}">${ic(i)}<b>${t}</b></button>`).join('')}</div>`;
function redraw(){const m=$('#main');if(!m||!V[view])return;const y=scrollY,a=document.activeElement,id=a&&a.id,ps=a&&a.dataset&&a.dataset.p;m.innerHTML=V[view]();scrollTo(0,y);if(id&&m.contains($('#'+CSS.escape(id))))$('#'+id).focus({preventScroll:true});else if(ps){const e=$(`[data-p="${ps}"]`,m);if(e)e.focus({preventScroll:true})}bar()}
function draw(){redraw();reDish()}
function go(v,o){view=V[v]?v:'home';try{history.replaceState(null,'','#'+view)}catch(e){}if(view==='hist')hv=null;$$('[data-go]').forEach(b=>{const k=b.dataset.go,on=k===view||k==='more'&&b.closest('.tabs')&&!['home','dishes','promos','ribbon'].includes(view);if(b.closest('nav'))on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});redraw();scrollTo(0,0);
  if(view==='hist')versions().then(x=>{hv=x;if(view==='hist')redraw()}).catch(e=>{$('#hv').innerHTML=`<p class="er">${esc(e.message)}</p>`});
  if(view==='access'&&!DEMO&&!ad)loadAdm();if(!openD&&ANCH[view])pv(ANCH[view])}
const loadAdm=()=>fs('/access?pageSize=50').then(j=>{ad=(j.documents||[]).map(d=>decodeURIComponent(d.name.split('/').pop()))}).catch(()=>{ad=Object.assign([],{err:'Список видит только владелец.'})}).then(()=>view==='access'&&redraw());
const file=(n,t,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};

/* ================= действия ================= */
const TPL={'lunch.days':()=>({n:'Суббота',x:[]}),cards:()=>({h:'Новая карточка',p:''}),points:()=>({b:'Новый пункт',t:''})};
const A={
 open:b=>openDish(b.dataset.id),newdish:newDish,newpromo:newPromo,bulk,
 stop:b=>{const m=item(b.dataset.id);snap();m.stop?delete m.stop:m.stop=true;touch();b.closest('li').outerHTML=row(m)},
 selm:()=>{sel=sel?null:new Set();redraw()},selall:()=>{found().forEach(m=>sel.add(m.id));redraw()},ordm:()=>{ordM=!ordM;if(ordM&&!Q.c)Q.c=D.cats[0].id;if(ordM){Q.s='';Q.f=''}redraw()},
 mvd:b=>{const m=item(b.dataset.id),g=D.items.filter(x=>x.c===m.c&&x.g===m.g),j=g[g.indexOf(m)+ +b.dataset.d];if(!j)return;snap();const a=D.items.indexOf(m),c=D.items.indexOf(j);D.items[a]=j;D.items[c]=m;touch();redraw()},
 dphoto:()=>{const m=item(openD.dataset.id);photo('dish',m.l||m.i||'',m,(i,l)=>{snap();m.i=i;m.l=l;touch();reDish();pv('dish:'+m.id)})},
 dnoph:()=>{const m=item(openD.dataset.id);snap();delete m.i;delete m.l;delete m.big;touch();reDish()},
 vadd:()=>{const m=item(openD.dataset.id);snap();if(!m.v.length)m.v=[[m.w||'','']];else if(m.v.length===1&&m.w)m.v[0][0]=m.w;m.v.push(['','']);delete m.w;touch();reDish()},
 vdel:b=>{const m=item(openD.dataset.id);snap();m.v.splice(+b.dataset.i,1);if(m.v.length===1){if(m.v[0][0])m.w=m.v[0][0];m.v[0][0]=''}touch();reDish()},
 dtop:()=>{const m=item(openD.dataset.id);snap();D.items=D.items.filter(x=>x!==m);const i=D.items.findIndex(x=>x.c===m.c),gs=D.items.filter(x=>x.c===m.c&&x.g===m.g);if(gs.length){const o=D.items.filter(x=>x.c===m.c&&x.g!==m.g);D.items=D.items.filter(x=>x.c!==m.c);D.items.splice(i,0,m,...gs,...o)}else D.items.splice(Math.max(0,i),0,m);touch();toast('Теперь первое в разделе')},
 ddup:()=>{const m=item(openD.dataset.id);snap();const n={...copy(m),id:'n'+Date.now().toString(36),n:m.n+' (копия)'};D.items.splice(D.items.indexOf(m)+1,0,n);touch();openD.close();openDish(n.id)},
 ddel:async()=>{const m=item(openD.dataset.id);if(!await ask('Удалить блюдо?',`«${m.n}» пропадёт с сайта после публикации. Если его просто временно нет, лучше отметить «Сегодня нет».`,'Удалить',1))return;snap();D.items=D.items.filter(x=>x!==m);D.items.forEach(x=>{if(x.p===m.id)delete x.p});touch();openD.close();toast('Блюдо удалено','Вернуть',()=>step(U,R))},
 ptog:b=>{oP=oP===b.dataset.id?null:b.dataset.id;redraw()},ctog:b=>{oC=oC===b.dataset.id?null:b.dataset.id;redraw();if(oC)pv('menu:'+oC)},btog:b=>{oB=oB===b.dataset.id?null:b.dataset.id;redraw();if(oB)pv(oB)},
 up:b=>swap(b,-1),down:b=>swap(b,1),
 del:async b=>{const l=get(b.dataset.l),x=l[+b.dataset.i];if(!await ask('Удалить?',x.t||x.h||x.b||x.c||x.n||x.m||'','Удалить',1))return;snap();l.splice(+b.dataset.i,1);touch();redraw();toast('Удалено','Вернуть',()=>step(U,R))},
 add:b=>{const p=b.dataset.l;snap();get(p).push((TPL[p]||TPL[p.split('.').pop()])());touch();redraw()},
 photo:b=>{const p=b.dataset.pp;photo(b.dataset.kind,get(p)||'',p.startsWith('promos')?{n:get(p.replace(/\.img$/,'.t'))}:{},(i,l)=>{snap();set(p,l);touch();redraw()})},
 clr:b=>{snap();set(b.dataset.pp,'');touch();redraw()},
 galadd:()=>photo('gal','',{},i=>{snap();D.atmos.gal.unshift({i,c:''});touch();redraw()}),
 ico:b=>{const s=b.dataset.sub,p=b.dataset.pp,c=p&&get(p.replace(/\.ico$/,''));pickIco(s?D.subico[s]:get(p),s||c.t,x=>{snap();if(s)D.subico[s]=x;else set(p,x);touch();redraw()})},
 newcat:()=>{snap();const id='c'+Date.now().toString(36);D.cats.push({id,t:'Новый раздел',l:'Новый',ico:'all'});oC=id;touch();redraw();const e=$(`[data-p="cats.${id}.t"]`);e.scrollIntoView({block:'center'});e.focus();e.select()},
 gmv:b=>{const c=b.dataset.c,g=groups(c),i=+b.dataset.g,j=i+ +b.dataset.d;snap();[g[i],g[j]]=[g[j],g[i]];const xs=g.flatMap(n=>D.items.filter(m=>m.c===c&&(m.g||'')===n)),at=D.items.findIndex(m=>m.c===c);D.items=D.items.filter(m=>m.c!==c);D.items.splice(at,0,...xs);touch();redraw()},
 reset:async()=>{if(await ask('Отменить все правки?','Вернётся то, что сейчас опубликовано.','Отменить правки',1)){snap();D=copy(P);touch();redraw();toast('Правки отменены','Вернуть',()=>step(U,R))}},
 rest:async b=>{b.disabled=true;try{const c=await verJson(b.dataset.id);if(!good(c))throw new Error('Эта версия повреждена');snap();D=full(c);touch();redraw();toast('Версия открыта как черновик. Проверь и опубликуй','Не надо',()=>step(U,R))}catch(e){toast(e.message)}b.disabled=false},
 exp:()=>file(`shomi-${dNow().iso}.json`,JSON.stringify(D),'application/json'),
 csv:()=>file(`shomi-prices-${dNow().iso}.csv`,'\ufeff'+[['Раздел','Подраздел','Блюдо','Порция','Цена'],...D.items.flatMap(m=>(m.v.length?m.v:[[m.w||'','']]).map(x=>[(cat(m.c)||{}).t,m.g,m.n,x[0]||m.w||'',x[1]]))].map(r=>r.map(x=>{x=String(x==null?'':x);if(/^[=+\-@]/.test(x))x="'"+x;return `"${x.replace(/"/g,'""')}"`}).join(';')).join('\r\n'),'text/csv'),
 fact:async()=>{if(await ask('Вернуть исходный сайт?','Все твои тексты, цены и фото заменятся исходными в черновике.','Вернуть',1)){snap();D=copy(DEF);touch();redraw();toast('Исходный сайт в черновике','Не надо',()=>step(U,R))}},
 npw:async b=>{const a=$('#n1').value,c=$('#n2').value,e=$('#ner'),say=t=>{e.hidden=false;e.textContent=t};if(a.length<12)return say('Нужно от 12 символов');if(a!==c)return say('Пароли не совпали');b.disabled=true;try{const r=await auth('update',{idToken:await token(),password:a,returnSecureToken:true});S.t=r.idToken;S.r=r.refreshToken;S.exp=Date.now()+r.expiresIn*1000;keep();$('#n1').value=$('#n2').value='';e.hidden=true;toast('Пароль сменён')}catch(x){say(x.message)}b.disabled=false},
 aadd:async()=>{const v=$('#ae').value.trim().toLowerCase();if(!/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(v))return toast('Проверь почту');if(!await ask('Дать доступ?',`${v} сможет менять всё на сайте.`,'Дать доступ'))return;try{await fs('/access/'+encodeURIComponent(v),{method:'PATCH',body:JSON.stringify({fields:{at:{integerValue:String(Date.now())}}})});ad=null;loadAdm()}catch(e){toast(e.message)}},
 adel:async b=>{if(!await ask('Забрать доступ?',b.dataset.id,'Забрать',1))return;try{await fs('/access/'+encodeURIComponent(b.dataset.id),{method:'DELETE'});ad=null;loadAdm()}catch(e){toast(e.message)}},
 exit:()=>{saveDraft();out()}
};
function swap(b,d){const l=get(b.dataset.l),i=+b.dataset.i,j=i+d;if(!l[j])return;snap();[l[i],l[j]]=[l[j],l[i]];touch();redraw()}
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;if(!D)return;
 if(b=q('[data-a]')){const f=A[b.dataset.a];if(f){Promise.resolve(f(b)).catch(x=>toast(x.message))}return}
 if(b=q('[data-go]'))return go(b.dataset.go);
 if(b=q('[data-fl]')){Q.f=Q.f===b.dataset.fl&&view==='dishes'?'':b.dataset.fl;if(view!=='dishes'){Q.s=Q.c='';return go('dishes')}return redraw()}
 if((b=q('[data-b]'))&&sel){const k=b.dataset.b;if(!sel.size)return toast('Сначала отметь блюда');snap();D.items.forEach(m=>{if(!sel.has(m.id))return;if(k==='stop')m.stop=true;if(k==='go')delete m.stop;if(k==='hide')m.hide=true;if(k==='show')delete m.hide});touch();redraw();return toast(`Готово: ${sel.size}`,'Вернуть',()=>step(U,R))}
 if(b=q('[data-wd]')){const [id,w]=b.dataset.wd.split(':'),p=D.promos.find(x=>x.id===id);snap();p.days=(p.days||[]).includes(+w)?p.days.filter(x=>x!==+w):[...(p.days||[]),+w].sort();touch();return redraw()}
 if(b=q('[data-prm]')){const [id,i]=b.dataset.prm.split(':'),p=D.promos.find(x=>x.id===id);snap();p.scope='i:'+p.scope.slice(2).split(',').filter(x=>x!==i).join(',');touch();return redraw()}});
const numIn=v=>{const n=parseFloat(String(v).replace(/\s/g,'').replace(',','.'));return n>0?Math.min(n,1e6):''};
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;if(!D)return;
 if(t.id==='q'){Q.s=t.value;$('#dl').innerHTML=dlist();return}
 if(d.pr){const [id,i]=d.pr.split(':'),m=item(id),n=numIn(t.value);snap('pr'+d.pr);t.classList.toggle('bad',!!t.value.trim()&&n==='');if(!m.v.length){if(n!=='')m.v=[['',n]]}else if(m.v.length===1&&n==='')m.v=[];else if(m.v[i])m.v[i][1]=n;return touch()}
 if(d.p&&t.type!=='checkbox'&&t.tagName!=='SELECT'){snap(d.p);const k=d.k;set(d.p,k==='num'?(numIn(t.value)||0):k==='lines'?t.value.split('\n').map(x=>x.trim()).filter(Boolean):t.value);touch();const m=d.p.match(/^promos\.(\w+)\.pct$/);if(m){const p=D.promos.find(x=>x.id===m[1]);$('#ex-'+p.id).innerHTML=pEx(p,D.items.filter(x=>inP(p,x)&&x.v.length))}}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(!D)return;
 if(t.id==='qc'){Q.c=t.value;return redraw()}
 if(d.sel){t.checked?sel.add(d.sel):sel.delete(d.sel);$('#sn').textContent='Выбрано: '+sel.size;return}
 if(t.id==='imp'&&t.files[0])return t.files[0].text().then(x=>{const c=JSON.parse(x);if(!good(c))throw 0;snap();D=full(c);touch();redraw();toast('Копия открыта как черновик','Не надо',()=>step(U,R))}).catch(()=>toast('Это не копия сайта Шоми'));
 if(d.pimg&&t.value){snap();const m=item(t.value);D.promos.find(x=>x.id===d.pimg).img=m.l||m.i;touch();return redraw()}
 if(d.padd&&t.value){snap();const p=D.promos.find(x=>x.id===d.padd);p.scope='i:'+[...p.scope.slice(2).split(',').filter(Boolean),t.value].join(',');touch();return redraw()}
 if(d.grp){const n=t.value.trim(),o=d.old;if(!n||n===o){t.value=o;return}snap();D.items.forEach(m=>{if(m.c===d.grp&&m.g===o)m.g=n});if(D.subico[o]){D.subico[n]=D.subico[n]||D.subico[o];if(!D.items.some(m=>m.g===o))delete D.subico[o]}D.promos.forEach(p=>{['scope','href'].forEach(k=>{if((p[k]||'').endsWith(`:${d.grp}/${o}`))p[k]=p[k].replace(/\/.*$/,'/'+n)})});touch();return redraw()}
 if(d.p&&(t.type==='checkbox'||t.tagName==='SELECT')){snap();let v=t.type==='checkbox'?(d.k==='inv'?!t.checked:t.checked):t.value;if(d.p==='look.prev')v=+v;const m=/^items\.([\w-]+)\.c$/.exec(d.p);if(m){const x=item(m[1]);x.g=groups(v)[0]||''}set(d.p,v);touch();if('re' in d){if(openD&&openD.contains(t))reDish();else redraw()}}
});
document.addEventListener('focusout',e=>{if(e.target.dataset&&e.target.dataset.pr){const n=numIn(e.target.value);e.target.value=n}});
document.addEventListener('keydown',e=>{if(!D)return;const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();if(c&&(k==='s'||k==='ы')){e.preventDefault();if(!$('dialog'))goLive()}if(c&&(k==='z'||k==='я')&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();e.shiftKey?step(R,U):step(U,R)}if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.pr&&!openD){const a=$$('#dl [data-pr]'),n=a[a.indexOf(e.target)+1];if(n){n.focus();n.select()}}});
addEventListener('beforeunload',saveDraft);addEventListener('pagehide',saveDraft);document.addEventListener('visibilitychange',()=>document.hidden&&saveDraft());

/* ================= вход ================= */
let last=Date.now();['pointerdown','keydown','scroll','touchstart'].forEach(t=>addEventListener(t,()=>last=Date.now(),{passive:true}));
setInterval(()=>{if(S&&Date.now()-last>18e5){saveDraft();$$('dialog').forEach(d=>d.close());out('Прошло 30 минут без дела, вход закрыт. Правки сохранены в черновике.')}},2e4);
async function start(){$('#app').innerHTML='<p class="boot">Открываю…</p>';try{await load()}catch(e){if(['UNAUTHENTICATED','PERMISSION_DENIED','AUTH','TOKEN_EXPIRED','INVALID_REFRESH_TOKEN','USER_NOT_FOUND'].includes(e.code))return out(e.message);$('#app').innerHTML=`<div class="lgn"><p class="er">${esc(e.message)}</p><button type="button" class="b gold" id="again">Попробовать ещё раз</button></div>`;$('#again').onclick=start;return}
 shell();go(location.hash.slice(1)||'home');const L=diff();if(L.length)toast(`Есть черновик: ${pl(L.length,'правка','правки','правок')}`)}
let fails=0;
function boot(msg){D=null;document.body.classList.remove('pvon');if(DEMO)return start();if(S)return start();
 $('#app').innerHTML=`<form class="lgn" id="lf"><img src="logo.webp" alt="Шоми Душанбе" width="380" height="230"><h1>Управление сайтом</h1>${msg?`<p class="note">${esc(msg)}</p>`:''}<label class="f"><span>Почта</span><input type="email" id="le" autocomplete="username" required></label><label class="f"><span>Пароль</span><input type="password" id="lp" autocomplete="current-password" required></label><p class="er" id="lx" role="alert" hidden></p><button class="b gold" id="lb">Войти</button><button type="button" class="b" id="lr">Первый вход или забыл пароль</button></form>`;
 const say=(t,ok)=>{const e=$('#lx');e.hidden=!t;e.textContent=t||'';e.classList.toggle('ok',!!ok)},em=()=>$('#le').value.trim().toLowerCase();
 $('#lf').onsubmit=async e=>{e.preventDefault();const b=$('#lb');b.disabled=true;say('');if(fails)await new Promise(r=>setTimeout(r,Math.min(15e3,600*2**fails)));try{await login(em(),$('#lp').value);fails=0;last=Date.now();start()}catch(x){fails++;$('#lp').value='';say(x.message);b.disabled=false}};
 $('#lr').onclick=async e=>{const b=e.currentTarget,m=em();if(!$('#le').checkValidity()||!m)return say('Сначала впиши почту');b.disabled=true;say('');
  // у нового человека заводим вход со случайным паролем, свой он ставит по ссылке из письма
  const rnd=[...crypto.getRandomValues(new Uint8Array(30))].map(x=>x.toString(36)).join('')+'aA1!';
  try{await auth('signUp',{email:m,password:rnd,returnSecureToken:false}).catch(x=>{if(x.code==='NET'||x.code==='OPERATION_NOT_ALLOWED')throw x});await auth('sendOobCode',{requestType:'PASSWORD_RESET',email:m}).catch(x=>{if(!/EMAIL_NOT_FOUND|NOT_FOUND/.test(x.code)&&x.message!==ERR.EMAIL_NOT_FOUND)throw x});say('Отправил письмо. Открой его, поставь свой пароль и вернись сюда. Если письма нет, посмотри в «Спаме».',1)}catch(x){say(x.message)}b.disabled=false}}
try{S=DEMO?null:JSON.parse(sessionStorage.getItem('shomi_s'))}catch(e){}
boot();
})();
