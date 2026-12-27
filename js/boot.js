/* до первой отрисовки: тема, прокрутка сверху, номер стола и раздел из ссылки */
(()=>{const R=document.documentElement;try{history.scrollRestoration='manual'}catch(e){}
try{if(localStorage.getItem('shomi_theme')==='light')R.dataset.theme='light'}catch(e){}
const q=new URLSearchParams(location.search),t=(q.get('stol')||'').replace(/[^\dA-Za-zА-Яа-я-]/g,'').slice(0,6),m=(q.get('razdel')||'').replace(/[^\w-]/g,'');window.START={table:t,cat:m,preview:self!==top&&q.has('preview')};
try{let s=sessionStorage.getItem('shomi_seen');if(self===top&&!s&&!t&&!m&&!matchMedia('(prefers-reduced-motion: reduce)').matches)R.classList.add('intro');sessionStorage.setItem('shomi_seen','1')}catch(e){}
if(!START.preview&&(location.search||location.hash))try{history.replaceState(null,'',location.pathname)}catch(e){}})();
