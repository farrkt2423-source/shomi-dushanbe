/* Единственная горизонтальная лента сайта: круглые медальоны разделов.
   Один и тот же элемент живёт под первым экраном главной, а в меню переезжает наверх.
   На главной сначала едет сама по кругу и показывает, что разделов много. Первое касание останавливает её навсегда:
   круг размыкается, остаётся обычный ряд с началом и концом. В меню она всегда стоит. При «уменьшить движение» в настройках телефона стоит с самого начала. */
'use strict';
const Ribbon=(()=>{
  const rb=$('#rb'),tr=$('#rbT');let W=0,loop=false,auto=false,manual=false,down=false,anim=null,on='',seen=false,ready=false,idle=0,w0=0,sx=0,first=true,tw=0;const D=88,PAD=14;/* D запас слева: иначе в начале круга край пустой и виден шов */
  const all=()=>[...tr.children],paint=()=>all().forEach(b=>{const x=b.dataset.cat===on;b.classList.toggle('on',x);x?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')});
  const max=()=>Math.max(0,rb.scrollWidth-rb.clientWidth);
  /* с какой стороны есть ещё разделы, там край растворяется. Дошёл до конца, край чёткий */
  const edges=()=>{if(loop)return;const x=rb.scrollLeft,m=max();rb.classList.toggle('ml',x>6);rb.classList.toggle('mr',x<m-6)};
  const clones=()=>all().filter(b=>b.hasAttribute('aria-hidden'));
  function build(){if(!rb.clientWidth||!CATS.length)return;if(anim){anim.cancel();anim=null}cancelAnimationFrame(tw);tw=0;/* круги уже стоят в готовой странице: не перерисовываем, только добавляем копии по краям */
    clones().forEach(b=>b.remove());fill(tr,ribSet(1));loop=false;auto=false;rb.classList.remove('loop','pre');const long=tr.scrollWidth>rb.clientWidth+2;rb.classList.toggle('long',long);paint();
    if(!long||manual||RM.matches||!C.look.move||!tr.animate||PREVIEW||root.dataset.v==='menu'){on?center(false):rb.scrollLeft=Math.min(sx,max());edges();return}
    tr.insertAdjacentHTML('afterbegin',ribSet(0));tr.insertAdjacentHTML('beforeend',ribSet(2));loop=auto=true;rb.classList.remove('ml','mr');rb.classList.add('loop');W=tr.children[ribList().length].offsetLeft-tr.children[0].offsetLeft;paint();
    rb.scrollLeft=0;const T=W/Math.min(80,Math.max(8,+C.look.speed||26))*1000;anim=tr.animate([{transform:`translate3d(${-D}px,0,0)`},{transform:`translate3d(${-W-D}px,0,0)`}],{duration:T,iterations:Infinity});anim.currentTime=first?(1-D/W)*T:0;first=false;play()}
  const play=()=>{if(anim)seen&&ready?anim.play():anim.pause()};
  /* встаёт ровно там, где была, без скачка. Копии уберём, когда палец отпустит: под ним может быть как раз копия */
  function stop(){if(manual)return;manual=true;if(!auto)return;auto=false;const p=anim.effect.getComputedTiming().progress||0;anim.cancel();anim=null;const x=D+p*W;rb.scrollLeft=x<W*.5?x+W:x;later()}
  /* круг размыкается: копии растворяются, остаётся один ряд с началом и концом */
  function open(now){if(!loop||auto||tw&&!now)return;cancelAnimationFrame(tw);tw=0;const m=W-rb.clientWidth+2*PAD,fin=x=>{clones().forEach(b=>b.remove());loop=false;tw=0;rb.classList.remove('loop');rb.scrollLeft=Math.min(max(),Math.max(0,x));sx=rb.scrollLeft;edges();if(on)center()};
    const y=((rb.scrollLeft-W)%W+W)%W;if(y<=m||now||RM.matches||!rb.clientWidth)return fin(y>m?(y-m<W-y?m:0):y);
    const back=y-m<W-y,a=back?W+y:y,z=back?W+m:W,n=ribList().length;rb.scrollLeft=a;all().forEach((b,i)=>b.classList.toggle('bye',i<n||i>=2*n));const t0=performance.now(),step=t=>{const k=Math.min(1,(t-t0)/420),e=1-(1-k)**3;rb.scrollLeft=a+(z-a)*e;if(k<1)tw=requestAnimationFrame(step);else fin(z-W)};tw=requestAnimationFrame(step)}
  function center(smooth=true){if(loop||down||!on)return;const b=all().find(b=>b.dataset.cat===on);if(b)rb.scrollTo({left:Math.min(max(),Math.max(0,b.offsetLeft+b.offsetWidth/2-rb.clientWidth/2)),behavior:smooth&&!RM.matches?'smooth':'instant'})}
  ['pointerdown','touchstart','wheel','focusin'].forEach(t=>rb.addEventListener(t,stop,{passive:true,capture:true}));
  const later=()=>{clearTimeout(idle);idle=setTimeout(()=>{if(!down)open()},220)};
  rb.addEventListener('touchstart',()=>{down=true;if(tw)open(true)},{passive:true});
  ['touchend','touchcancel'].forEach(t=>rb.addEventListener(t,()=>{down=false;if(loop)later()},{passive:true}));
  rb.addEventListener('scroll',()=>{if(auto||!rb.clientWidth)return;if(loop){if(!tw)later();return}sx=rb.scrollLeft;edges()},{passive:true});
  const lift=()=>all().forEach(b=>b.classList.remove('press'));rb.addEventListener('pointerdown',e=>{const b=e.target.closest('.rb-i');if(b)b.classList.add('press')},{passive:true});
  ['pointerup','pointercancel','pointerleave'].forEach(t=>rb.addEventListener(t,()=>setTimeout(lift,90),{passive:true}));
  rb.addEventListener('click',()=>{stop();down=false},true);
  new IntersectionObserver(a=>{seen=a[0].isIntersecting;play()}).observe(rb);setTimeout(()=>{ready=true;play()},1200);RM.addEventListener('change',build);
  new ResizeObserver(()=>{if(rb.clientWidth&&rb.clientWidth!==w0){w0=rb.clientWidth;build()}}).observe(rb);
  /* экран сменился: переезжаем и отмечаем раздел */
  function move(v,c){const host=$(v==='menu'&&!WIDE.matches?'#rail':'#secs'),same=rb.parentNode===host;on=v==='menu'?c:'';if(v==='menu')stop();if(loop&&!auto)open(true);if(!same){host.appendChild(rb);if(!rb.clientWidth)return;w0=rb.clientWidth;if(auto||loop)build();else{rb.scrollLeft=sx;paint();center(false);edges()}}else{paint();center()}}
  return {move,stop,center,refresh:()=>{w0=rb.clientWidth;build()},state:()=>({auto,manual,loop,W:W||tr.scrollWidth,on})};
})();
window.ShomiRibbon=Ribbon;
