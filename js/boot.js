/* до первой отрисовки: тема, прокрутка сверху, номер стола и раздел из ссылки */
(()=>{const R=document.documentElement;try{history.scrollRestoration='manual'}catch(e){}
try{if(localStorage.getItem('shomi_theme')==='light'){R.dataset.theme='light';document.getElementById('tcol').content='#f3efe8'}
/* ресторан поставил своё главное фото: запасной силуэт стейка не показываем */
const c=localStorage.getItem('shomi_content');if(c&&!(c.includes('"night":"cloth/hero-night.webp"')&&c.includes('"day":"cloth/hero-day.webp"')))R.classList.add('own');
/* режим «Только меню»: заказ прячем до первой отрисовки. Самый первый визит: ждём ответ базы, чтобы плюсы не мелькнули */
R.classList.toggle('mo',/"look":\{[^}]*"menu":true/.test(c||''));if(!c)R.classList.add('fst')}catch(e){}
const q=new URLSearchParams(location.search),t=(q.get('stol')||'').replace(/[^\dA-Za-zА-Яа-я-]/g,'').slice(0,6),m=(q.get('razdel')||'').replace(/[^\w-]/g,'');window.START={table:t,cat:m,intro:q.has('intro'),preview:self!==top&&q.has('preview')};
if(!START.preview&&(location.search||location.hash))try{history.replaceState(null,'',location.pathname)}catch(e){}
/* в памяти телефона есть опубликованная версия: цены из готовой страницы могли устареть, до скриптов их прячем */
try{if(localStorage.getItem('shomi_content'))R.classList.add('stale');const l=localStorage.getItem('shomi_last'),k=localStorage.getItem('shomi_cart_v2');if(l&&l.length>4&&(!k||k==='{}'))R.classList.add('agn')}catch(e){}
/* предупреждение с телефоном: только если скрипт не загрузился или упал, если гость нажал и ждёт 4 секунды, или прошло 15 секунд */
const ok=()=>R.classList.contains('ok'),slow=()=>{if(!ok())R.classList.add('slow')},own=u=>!u||u.startsWith(location.origin);
addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='SCRIPT'?own(t.src):!(t&&t.tagName)&&own(e.filename))slow()},true);setTimeout(slow,15000);
/* сначала фото стейка и скрипты, потом фото блюд ниже экрана. Начал листать, грузим сразу */
R.classList.add('hold');const free=()=>R.classList.remove('hold');document.addEventListener('load',e=>{if(e.target.id==='hN'||e.target.id==='hD')free()},true);addEventListener('scroll',()=>{if(!ok()){free();R.classList.toggle('sc',scrollY>8)}},{passive:true});
/* нажал, пока сайт ещё загружается: меню открываем сразу каркасом, остальное запоминаем и выполняем, как только сайт готов */
const $=s=>document.querySelector(s);
const sk=c=>{let D;try{D=JSON.parse($('#sk').textContent)}catch(e){return}c=D[c]?c:Object.keys(D)[0];$('#list').innerHTML=D[c];$('#home').hidden=true;$('#menu').hidden=false;R.dataset.v='menu';R.classList.remove('sc');scrollTo(0,0);START.sk=c;START.tap=null};
addEventListener('click',e=>{if(ok())return;const b=e.target.closest&&e.target.closest('button');if(!b)return;e.stopPropagation();if('reload'in b.dataset)return location.reload();if(START.tap)START.tap.classList.remove('wait');START.tap=b;b.classList.add('wait');setTimeout(slow,4000);const c=b.dataset.cat;if(b.dataset.go==='menu'||b.dataset.dock==='menu'||c&&c!=='*h')sk(c)},true)})();
