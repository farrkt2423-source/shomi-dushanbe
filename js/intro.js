/* ================= заставка: огонь рисует логотип, он улетает в шапку =================
   Встраивается в страницу сборкой tools/first.js вместе с boot.js. Сайт в это время грузится под ней.
   Показываем на главной не чаще раза в 12 часов. По QR со стола, по ссылке на раздел, при медленной связи и «уменьшении движения» её нет.
   Не успела загрузиться за полторы секунды, не ждём: сразу сайт. Проверить в любой момент: адрес сайта и ?intro=1 */
(()=>{const R=document.documentElement,K='shomi_intro',S=window.START,LEN=2400,q=s=>document.querySelector(s),n=navigator,c=n.connection||{},hs=history.state;
let last=0;try{last=+localStorage.getItem(K)||0;localStorage.setItem(K,last)}catch(e){last=Date.now()}
if(S.preview||S.table||document.hidden||!R.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
if(!S.intro&&(S.cat||hs&&(hs.sh||hs.v&&hs.v!=='home')||Date.now()-last<432e5||n.webdriver||c.saveData||/2g/.test(c.effectiveType||'')))return;
R.classList.add('intro');let st=0,box,bg,v,lg,tc=q('#tcol'),tv=tc&&tc.content;if(tc)tc.content='#000000';/* 0 ждём, 1 играет, 2 летит, 3 всё */
const seen=()=>{st=1;R.classList.add('ion');try{localStorage.setItem(K,Date.now())}catch(e){}};
const end=()=>{if(st===4)return;st=4;R.classList.remove('intro','ion');if(tc&&tc.content==='#000000')tc.content=tv;if(box)box.remove()};
/* коснулись экрана или что-то не загрузилось: быстро растворяемся. Слой ещё треть секунды ловит палец, чтобы не нажалось то, что под ним */
const quit=()=>{if(st>2)return;st=3;R.classList.remove('intro');R.classList.add('iout');if(v&&v.pause)v.pause();box.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});setTimeout(()=>{R.classList.remove('iout');end()},340)};
const fly=()=>{if(st!==1)return;const t=q('.logo img');if(!t||!lg.naturalWidth)return quit();st=2;const a=lg.getBoundingClientRect(),b=t.getBoundingClientRect();if(!a.width||!b.width)return quit();lg.style.opacity=1;const pv=q('#intro .ivd');if(pv)pv.style.opacity=0;/* логотип из видео уступает место настоящему в том же кадре, иначе он двоится */
  bg.animate([{opacity:1},{opacity:0}],{duration:620,delay:70,easing:'cubic-bezier(.4,0,.5,1)',fill:'both'});
  lg.animate([{transform:'none'},{transform:`translate3d(${b.left-a.left}px,${b.top-a.top}px,0) scale(${b.width/a.width})`}],{duration:720,easing:'cubic-bezier(.62,.02,.18,1)',fill:'forwards'}).finished.catch(()=>{}).then(()=>{if(st!==2)return;R.classList.remove('intro');lg.animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'}).finished.catch(()=>{}).then(end)})};
/* энергосбережение на iPhone не пускает видео само: тогда та же заставка анимированной картинкой */
const pic=()=>{if(st)return;v.remove();const i=new Image();i.alt='';i.onload=()=>{if(st)return;i.className='ivd';bg.append(i);seen();setTimeout(fly,LEN)};i.onerror=()=>st||quit();i.src='img/intro.webp?v=1';setTimeout(()=>st||quit(),1800)};
const go=()=>{box=q('#intro');bg=q('#intro .ibg');lg=q('#intro .ilg');lg.src='img/logo-l.webp?v=1';v=document.createElement('video');v.className='ivd';v.muted=v.defaultMuted=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.src='img/intro.mp4?v=1';bg.append(v);
  ['pointerdown','touchstart','wheel'].forEach(t=>box.addEventListener(t,quit,{passive:true}));addEventListener('keydown',quit,{once:true});v.addEventListener('ended',fly);
  const p=v.play(),w=setTimeout(()=>st||quit(),1500);p&&p.then(()=>{clearTimeout(w);if(st)return;seen();setTimeout(fly,LEN+500)},e=>{clearTimeout(w);if(e&&e.name==='NotAllowedError')pic();else if(!st)quit()});
  document.addEventListener('visibilitychange',()=>document.hidden&&end());setTimeout(()=>st<4&&end(),7000)};
if(q('#intro .ilg'))go();else{const o=new MutationObserver(()=>{if(q('#intro .ilg')){o.disconnect();go()}});o.observe(R,{childList:true,subtree:true})}})();
