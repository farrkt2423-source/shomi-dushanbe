/* до первой отрисовки: тема, прокрутка сверху, номер стола и раздел из ссылки */
(()=>{const R=document.documentElement;try{history.scrollRestoration='manual'}catch(e){}
try{if(localStorage.getItem('shomi_theme')==='light')R.dataset.theme='light'}catch(e){}
const q=new URLSearchParams(location.search),t=(q.get('stol')||'').replace(/[^\dA-Za-zА-Яа-я-]/g,'').slice(0,6),m=(q.get('razdel')||'').replace(/[^\w-]/g,'');window.START={table:t,cat:m,preview:self!==top&&q.has('preview')};
if(!START.preview&&(location.search||location.hash))try{history.replaceState(null,'',location.pathname)}catch(e){}
/* нажал, пока сайт ещё загружается: запоминаем и выполняем, как только он готов */
addEventListener('click',e=>{if(R.classList.contains('ok'))return;const b=e.target.closest&&e.target.closest('button');if(!b)return;e.stopPropagation();if(START.tap)START.tap.classList.remove('wait');START.tap=b;b.classList.add('wait')},true)})();
