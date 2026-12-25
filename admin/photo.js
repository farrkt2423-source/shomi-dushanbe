/* Фото: хранение в браузере, кадрирование, удаление фона, золотые иконки */
(()=>{'use strict';
let db;const open=()=>db=db||new Promise((ok,no)=>{const r=indexedDB.open('shomi',1);r.onupgradeneeded=()=>['ph','ver'].forEach(n=>r.result.createObjectStore(n));r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const st=(n,m,f)=>open().then(d=>new Promise((ok,no)=>{const q=f(d.transaction(n,m).objectStore(n));q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}));
const DB={get:(n,k)=>st(n,'readonly',s=>s.get(k)),put:(n,k,v)=>st(n,'readwrite',s=>s.put(v,k)),del:(n,k)=>st(n,'readwrite',s=>s.delete(k)),keys:n=>st(n,'readonly',s=>s.getAllKeys())};
const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Не удалось открыть картинку'));i.src=u});
async function toCanvas(x,max=1600){let u=x;if(x instanceof Blob)u=URL.createObjectURL(x);
  try{const i=await loadImg(u),k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=cv(i.naturalWidth*k,i.naturalHeight*k),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c}finally{if(x instanceof Blob)URL.revokeObjectURL(u)}}
/* прозрачен ли фон у исходника: смотрим рамку */
function clearEdge(c){const {width:w,height:h}=c,d=c.getContext('2d').getImageData(0,0,w,h).data;let a=0,n=0;for(let x=0;x<w;x+=3)for(const y of [0,h-1]){a+=d[(y*w+x)*4+3]<40;n++}for(let y=0;y<h;y+=3)for(const x of [0,w-1]){a+=d[(y*w+x)*4+3]<40;n++}return a/n>.5}
function border(d,w,h){const R=[],G=[],B=[];const p=(x,y)=>{const i=(y*w+x)*4;R.push(d[i]);G.push(d[i+1]);B.push(d[i+2])};for(let x=0;x<w;x+=2){p(x,1);p(x,h-2)}for(let y=0;y<h;y+=2){p(1,y);p(w-2,y)}const m=a=>a.sort((x,y)=>x-y)[a.length>>1];return [m(R),m(G),m(B)]}
/* убираем фон: заливка от краёв по похожему цвету, край сглаживаем */
function cutout(src,tol=50){const k=Math.min(1,760/Math.max(src.width,src.height)),s=cv(src.width*k,src.height*k),g=s.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,s.width,s.height);
  const w=s.width,h=s.height,D=g.getImageData(0,0,w,h),d=D.data,m=border(d,w,h),T=8+tol*.75,T2=T*2.1,near=3+tol*.09;
  const dm=i=>Math.hypot(d[i]-m[0],d[i+1]-m[1],d[i+2]-m[2]),bg=new Uint8Array(w*h),q=[];
  const add=(p)=>{if(!bg[p]){bg[p]=1;q.push(p)}};
  for(let x=0;x<w;x++)for(const p of [x,(h-1)*w+x])if(dm(p*4)<T2)add(p);for(let y=0;y<h;y++)for(const p of [y*w,y*w+w-1])if(dm(p*4)<T2)add(p);
  while(q.length){const p=q.pop(),x=p%w,i=p*4;for(const n of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w]){if(n<0||n>=w*h||bg[n])continue;const j=n*4,dd=dm(j);if(dd<T||dd<T2&&Math.hypot(d[j]-d[i],d[j+1]-d[i+1],d[j+2]-d[i+2])<near)add(n)}}
  // оставляем крупные куски, мелкий сор выкидываем
  const lab=new Int32Array(w*h),sz=[0];for(let p0=0;p0<w*h;p0++){if(bg[p0]||lab[p0])continue;const id=sz.length;let c=0;lab[p0]=id;q.push(p0);while(q.length){const p=q.pop(),x=p%w;c++;for(const n of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w])if(n>=0&&n<w*h&&!bg[n]&&!lab[n]){lab[n]=id;q.push(n)}}sz.push(c)}
  const big=Math.max(...sz)*.02;let a=new Float32Array(w*h);for(let p=0;p<w*h;p++)a[p]=lab[p]&&sz[lab[p]]>=big?1:0;
  for(let t=0;t<2;t++){const b=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=0,n=0;for(let yy=Math.max(0,y-1);yy<=Math.min(h-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(w-1,x+1);xx++){v+=a[yy*w+xx];n++}b[y*w+x]=v/n}a=b}
  let x0=w,y0=h,x1=0,y1=0;const o=g.createImageData(w,h);for(let p=0;p<w*h;p++){const v=Math.max(0,Math.min(1,(a[p]-.5)*2.4+.1));o.data[p*4+3]=v*255;if(v>.5){const x=p%w,y=p/w|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  const mk=cv(w,h);mk.getContext('2d').putImageData(o,0,0);const c=cv(src.width,src.height),cg=c.getContext('2d');cg.drawImage(src,0,0);cg.globalCompositeOperation='destination-in';cg.imageSmoothingQuality='high';cg.drawImage(mk,0,0,c.width,c.height);
  if(x1<=x0||y1<=y0)return null;return {c,box:[x0/w,y0/h,(x1+1)/w,(y1+1)/h],share:((x1-x0)*(y1-y0))/(w*h)}}
/* золотая линия из любого рисунка: светлое на тёмном, тёмное на светлом или прозрачный фон */
function gold(src){const k=Math.min(1,600/Math.max(src.width,src.height)),c=cv(src.width*k,src.height*k),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,c.width,c.height);const w=c.width,h=c.height,D=g.getImageData(0,0,w,h),d=D.data,al=clearEdge(c),L=i=>(.3*d[i]+.59*d[i+1]+.11*d[i+2])/255,m=border(d,w,h),b=(.3*m[0]+.59*m[1]+.11*m[2])/255;
  const v=new Float32Array(w*h);let mx=0;for(let p=0;p<w*h;p++){const i=p*4;v[p]=al?d[i+3]/255:Math.max(0,(b>.5?b-L(i):L(i)-b)-.07);if(v[p]>mx)mx=v[p]}
  let x0=w,y0=h,x1=0,y1=0;for(let p=0;p<w*h;p++){const a=Math.min(1,v[p]/(mx*.72||1));d[p*4]=216;d[p*4+1]=180;d[p*4+2]=126;d[p*4+3]=a*255;if(a>.25){const x=p%w,y=p/w|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  g.putImageData(D,0,0);if(x1<=x0)return null;return {c,box:[x0/w,y0/h,(x1+1)/w,(y1+1)/h]}}
const blob=(c,t,q)=>new Promise(r=>c.toBlob(r,t,q));
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
/* сохраняем в webp; где браузер его не умеет (старый iPhone), берём png или jpeg и уменьшаем, чтобы влезло в базу */
async function encode(draw,size,limit,opaque){for(let s=size;s>=160;s*=.82){const c=cv(s);draw(c.getContext('2d'),c.width);let b=await blob(c,'image/webp',.86);if(!b||b.type!=='image/webp')b=await blob(c,opaque?'image/jpeg':'image/png',.88);if(b&&b.size<limit)return b64(b)}throw new Error('Фото слишком тяжёлое')}
const uid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
window.PHOTO={DB,toCanvas,clearEdge,cutout,gold,encode,uid,cv,loadImg};
})();
