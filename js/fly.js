/* ================= полёт блюда в корзину =================
   Fly.go({m, from, img, hold}) : m блюдо, from кнопка «+», img фото блюда (если есть), hold {q,s} сколько штук и сомони ещё «в воздухе».
   Заказ в корзину попадает сразу, до анимации. Цифра на вкладке меняется, когда блюдо долетело: поэтому клики не теряются никогда.
   Двигаются только transform и opacity заранее посчитанными кадрами: их ведёт видеочип, занятый поток полёт не тормозит. */
const Fly=(()=>{
  const S=108,MAX=6,live=new Set(),holds=new Set();let k=0,wv=innerWidth;
  const held=f=>[...holds].reduce((a,h)=>a+h[f],0),ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
  /* куда лететь: настоящая вкладка «Корзина». Её прячет клавиатура поиска, тогда цель у верхнего края клавиатуры, там, где вкладка была бы */
  function target(){const b=$('#cartbar'),i=$('svg',b).getClientRects().length?$('svg',b):b,r=i.getBoundingClientRect(),v=window.visualViewport,seen=r.width&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(b).visibility!=='hidden';
    return seen?{x:r.left+r.width/2,y:r.top+r.height/2,seen}:{x:innerWidth*(WIDE.matches?.85:.875),y:WIDE.matches?28:(v?v.offsetTop+v.height:innerHeight)-30,seen:false}}
  /* отклик корзины в момент касания */
  function bump(){if(navigator.vibrate)try{navigator.vibrate(12)}catch(e){}const b=$('#cartbar'),i=$('svg',b);if(!b.animate)return;const glow=[{opacity:1,transform:'none'},{opacity:.9,transform:'none',offset:.35},{opacity:0,transform:RM.matches?'none':'scale(1.12)'}];
    try{b.animate(glow,{duration:520,easing:'ease-out',pseudoElement:'::before'})}catch(e){}if(!RM.matches)i.animate([{transform:'none'},{transform:'translateY(3px) scale(1.18,.84)',offset:.18},{transform:'translateY(-4px) scale(.94,1.12)',offset:.45},{transform:'translateY(1px) scale(1.04,.97)',offset:.72},{transform:'none'}],{duration:520,easing:'ease-out'})}
  /* откуда: центр видимой картинки. Уехала под шапку или не загрузилась, стартуем от кнопки */
  function origin(img,from){const q=from.getBoundingClientRect(),b={x:q.left+q.width/2,y:q.top+q.height/2,d:44};if(!img||!img.complete||img.naturalWidth<2||!img.getClientRects().length)return b;const r=img.getBoundingClientRect(),f=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight),d=Math.max(img.naturalWidth,img.naturalHeight)*f,x=r.left+r.width/2,y=r.top+r.height/2;return y<40||y>innerHeight-40||x<0||x>innerWidth||d<20?b:{x,y,d,ph:1}}
  function path(a,z,n){const dx=z.x-a.x,dy=z.y-a.y,D=Math.hypot(dx,dy),up=cl(D*.42,120,190)+n%3*18,sx=(n%2?1:-1)*(n%3)*14-Math.max(0,120-Math.abs(dx))*.9,/* цель почти под блюдом: уводим дугу вбок, иначе это просто падение */c1=dy>0?[a.x+dx*.1+sx,a.y-up]:[a.x+dx*.05+sx,a.y+dy*.5],c2=dy>0?[z.x+sx*.35,z.y-Math.max(150,D*.55)]:[z.x-dx*.35,z.y-6];
    return {D,at:u=>{const w=1-u;return [w*w*w*a.x+3*w*w*u*c1[0]+3*w*u*u*c2[0]+u*u*u*z.x,w*w*w*a.y+3*w*w*u*c1[1]+3*w*u*u*c2[1]+u*u*u*z.y]}}}
  function ring(q){const r=Math.min(q.width,q.height)-8,e=document.createElement('div');e.className='rip';e.style.cssText=`left:${q.left+q.width/2-r/2}px;top:${q.top+q.height/2-r/2}px;width:${r}px;height:${r}px`;document.body.append(e);e.animate([{transform:'scale(.9)',opacity:.9},{transform:'scale(1.75)',opacity:0}],{duration:460,easing:'cubic-bezier(.2,.7,.3,1)'}).finished.catch(()=>{}).finally(()=>e.remove())}
  function go({m,from,img,hold,after}){
    let landed=false,gone=false;const land=()=>{if(landed)return;landed=true;holds.delete(hold);after(true);bump()};
    if(RM.matches||!document.body.animate||document.hidden){land();return}
    if(from.matches('.pl,.stp button'))ring(from.getBoundingClientRect());
    if(live.size>=MAX){land();return}/* в воздухе уже шесть: корзина просто откликается */
    const a=origin(img,from),z=target(),n=k++,P=path(a,z,n),T=cl(560+P.D*.4,640,860),flat=a.ph&&(SOFT.has(m.l)||SOFT.has(m.i)||/^ph:/.test(m.i||m.l||''));
    const e=document.createElement('div');e.className='fly-m'+(flat?' fly-flat':'');e.setAttribute('aria-hidden','true');e.innerHTML='<i class="fly-g"></i><i class="fly-d"></i>';
    let im;if(a.ph){im=new Image();im.decoding='sync';im.src=img.currentSrc||img.src}else{const c=CATS.find(c=>c.id===m.c)||CATS[0];const t=document.createElement('span');t.innerHTML=`<img ${src(m.i&&okImg(m.i)&&img&&img.complete&&img.naturalWidth>1?m.i:ico(c.ico))}>`;im=t.firstChild;if(!img||img.naturalWidth<2)e.classList.add('fly-ico')}
    im.alt='';im.draggable=false;e.append(im);document.body.append(e);
    const d0=Math.min(a.d,360),s0=d0/S,F=[],N=26;for(let i=0;i<=N;i++){const t=i/N,[x,y]=P.at(ease(t)*.55+t*t*.45),s=t<.32?mix(s0,1,1-(1-t/.32)**3):t<.58?mix(1,.88,(t-.32)/.26):mix(.88,.17,((t-.58)/.42)**1.3);
      F.push({offset:t,opacity:t<.86?1:Math.max(0,1-(t-.86)/.14),transform:`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(Math.sin(Math.PI*t)*(z.x>a.x?9:-9)).toFixed(1)}deg) scale(${s.toFixed(3)})`})}
    const o={duration:T,fill:'both'},A=[e.animate(F,o)],kid=(x,f)=>A.push(x.animate(f,o));
    /* вырезанное блюдо сначала летит само, потом под ним собирается графитовый диск с золотым ободком */
    if(!flat&&a.ph){kid(e.children[1],[{opacity:0,transform:'scale(.55)'},{opacity:0,transform:'scale(.55)',offset:.06},{opacity:1,transform:'none',offset:.3},{opacity:1,transform:'none'}]);kid(im,[{transform:'none'},{transform:'scale(.88)',offset:.3},{transform:'scale(.88)'}])}
    else if(!flat)im.style.transform='scale(.88)';
    kid(e.children[0],[{opacity:0},{opacity:.7,offset:.35},{opacity:.35,offset:.75},{opacity:0}]);
    let tr=null;if(live.size<3){tr=document.createElement('div');tr.className='fly-t';document.body.append(tr);A.push(tr.animate(F.map(f=>({offset:f.offset,opacity:f.opacity*Math.sin(Math.PI*f.offset)*.6,transform:f.transform})),{...o,delay:75}))}
    /* оригинал «снят» с карточки и мягко возвращается: двух одинаковых блюд рядом нет. При частых нажатиях не мигает */
    const cd=a.ph&&!from.closest('.sh')&&img.closest('.cl');if(cd&&!cd._up){cd._up=true;cd.animate([{transform:'scale(.9)',opacity:.1},{transform:'scale(.9)',opacity:.1,offset:.42,easing:'cubic-bezier(.2,.8,.3,1)'},{transform:'none',opacity:1}],{duration:T}).finished.catch(()=>{}).finally(()=>cd._up=false)}
    const it={stop(){if(gone)return;gone=true;clearTimeout(t1);clearTimeout(t2);live.delete(it);A.forEach(x=>x.cancel());e.remove();if(tr)tr.remove();land()}},t1=setTimeout(land,T*.8),t2=setTimeout(()=>it.stop(),T+300);live.add(it);
    A[0].finished.catch(()=>{}).finally(()=>tr?setTimeout(()=>it.stop(),80):it.stop())}
  const clear=()=>[...live].forEach(x=>x.stop());
  /* ушёл из вкладки, повернул экран: на экране ничего не висит, цифра сразу верная. Адресная строка Safari меняет только высоту, это не поворот */
  document.addEventListener('visibilitychange',()=>document.hidden&&clear());addEventListener('pagehide',clear);addEventListener('resize',()=>{if(innerWidth!==wv){wv=innerWidth;clear()}});
  return {go,clear,held,hold:h=>(holds.add(h),h),state:()=>({live:live.size,held:held('q')})}})();
