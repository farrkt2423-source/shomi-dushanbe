/* Единственная горизонтальная лента сайта: круглые медальоны разделов.
   Один и тот же элемент живёт под первым экраном главной, а в меню переезжает наверх.
   В покое едет сама (только transform, 60 кадров). Первое касание ленты или прокрутка меню останавливает её навсегда,
   дальше листает только палец. При «уменьшить движение» в настройках телефона стоит с самого начала. */
'use strict';
const Ribbon=(()=>{
  const rb=$('#rb'),tr=$('#rbT');let W=0,loop=false,auto=false,manual=false,down=false,anim=null,on='',seen=false,ready=false,idle=0,w0=0,sx=0,swiped=false,first=true;const D=88;/* запас слева: иначе в начале круга край пустой и виден шов */
  const all=()=>[...tr.children],paint=()=>all().forEach(b=>{const x=b.dataset.cat===on;b.classList.toggle('on',x);x?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')});
  function build(){if(!rb.clientWidth||!CATS.length)return;if(anim){anim.cancel();anim=null}/* круги уже стоят в готовой странице: не перерисовываем, только добавляем копии по краям */
    all().forEach(b=>{if(b.hasAttribute('aria-hidden'))b.remove()});fill(tr,ribSet(1));loop=false;rb.classList.remove('loop','pre');
    if(tr.scrollWidth>rb.clientWidth+2){tr.insertAdjacentHTML('afterbegin',ribSet(0));tr.insertAdjacentHTML('beforeend',ribSet(2));loop=true;rb.classList.add('loop');W=tr.children[ribList().length].offsetLeft-tr.children[0].offsetLeft}
    paint();if(!loop){auto=false;rb.scrollLeft=0;return}
    if(manual||RM.matches||!C.look.move||!tr.animate||PREVIEW){auto=false;rb.scrollLeft=W;on?center(false):align(false)}
    else{auto=true;rb.scrollLeft=0;const T=W/Math.min(80,Math.max(8,+C.look.speed||26))*1000;anim=tr.animate([{transform:`translate3d(${-D}px,0,0)`},{transform:`translate3d(${-W-D}px,0,0)`}],{duration:T,iterations:Infinity});
      const b=on&&all().find(b=>b.dataset.cat===on);anim.currentTime=first?(1-D/W)*T:0;first=false;if(b)anim.currentTime=(((b.offsetLeft+b.offsetWidth/2-rb.clientWidth/2-D)/W+2)%1)*T;play()}}
  const play=()=>{if(anim)seen&&ready?anim.play():anim.pause()};
  /* встаёт ровно там, где была, без скачка */
  function stop(){if(manual)return;manual=true;if(!auto)return;auto=false;const p=anim.effect.getComputedTiming().progress||0;anim.cancel();anim=null;const x=D+p*W;rb.scrollLeft=x<W*.5?x+W:x;sx=rb.scrollLeft}
  /* бесшовность в ручном режиме: пока лента стоит, незаметно возвращаемся в среднюю копию */
  const wrap=()=>{const x=rb.scrollLeft;if(x<W*.5)rb.scrollLeft=x+W;else if(x>=W*1.5)rb.scrollLeft=x-W};
  function norm(){if(!loop||auto||down)return;wrap();if(swiped){swiped=false;align(true)}}
  /* после первого свайпа круг мягко встаёт по центру, дальше за это отвечает scroll-snap */
  function align(smooth){if(!loop||auto||down)return;const m=rb.scrollLeft+rb.clientWidth/2,t=all().reduce((a,b)=>{const x=b.offsetLeft+b.offsetWidth/2-m;return Math.abs(x)<Math.abs(a)?x:a},1e9);if(Math.abs(t)<1){rb.classList.add('snap');return}rb.scrollTo({left:rb.scrollLeft+t,behavior:smooth&&!RM.matches?'smooth':'instant'});if(!smooth||RM.matches)rb.classList.add('snap');else swiped=true}
  function center(smooth=true){if(!loop||auto||down||!on)return;const mid=rb.scrollLeft+rb.clientWidth/2,b=all().filter(b=>b.dataset.cat===on).sort((a,b)=>Math.abs(a.offsetLeft+a.offsetWidth/2-mid)-Math.abs(b.offsetLeft+b.offsetWidth/2-mid))[0];if(b)rb.scrollTo({left:b.offsetLeft+b.offsetWidth/2-rb.clientWidth/2,behavior:smooth&&!RM.matches?'smooth':'instant'})}
  ['pointerdown','touchstart','wheel','focusin'].forEach(t=>rb.addEventListener(t,stop,{passive:true,capture:true}));
  rb.addEventListener('touchmove',()=>{swiped=true},{passive:true});/* быстрые свайпы подряд: возвращаемся в середину прямо под пальцем, поэтому до края не долистать */
  rb.addEventListener('touchstart',()=>{if(loop&&!auto)wrap();down=true},{passive:true});const later=()=>{clearTimeout(idle);idle=setTimeout(norm,160)};
  ['touchend','touchcancel'].forEach(t=>rb.addEventListener(t,()=>{down=false;later()},{passive:true}));rb.addEventListener('scroll',()=>{if(auto||!rb.clientWidth)return;sx=rb.scrollLeft;later()},{passive:true});
  const lift=()=>all().forEach(b=>b.classList.remove('press'));rb.addEventListener('pointerdown',e=>{const b=e.target.closest('.rb-i');if(b)b.classList.add('press')},{passive:true});
  ['pointerup','pointercancel','pointerleave'].forEach(t=>rb.addEventListener(t,()=>setTimeout(lift,90),{passive:true}));
  rb.addEventListener('click',()=>{stop();down=false},true);
  new IntersectionObserver(a=>{seen=a[0].isIntersecting;play()}).observe(rb);setTimeout(()=>{ready=true;play()},1200);RM.addEventListener('change',build);
  new ResizeObserver(()=>{if(rb.clientWidth&&rb.clientWidth!==w0){w0=rb.clientWidth;build()}}).observe(rb);
  /* экран сменился: переезжаем и отмечаем раздел */
  function move(v,c){const host=$(v==='menu'&&!WIDE.matches?'#rail':'#secs'),same=rb.parentNode===host;on=v==='menu'?c:'';if(!same){host.appendChild(rb);if(!auto&&w0===rb.clientWidth){rb.scrollLeft=sx;norm();paint();center(false)}else if(rb.clientWidth){w0=rb.clientWidth;build()}}else{paint();center()}}
  return {move,stop,center,refresh:()=>{w0=rb.clientWidth;build()},state:()=>({auto,manual,loop,W,on})};
})();
window.ShomiRibbon=Ribbon;
