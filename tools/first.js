/* Сборка index.html: первый экран и блюда рисуются с первого ответа сервера, до скриптов.
   1) встраивает css/first.css, js/boot.js и js/intro.js  2) вписывает готовые карточки, тексты и ленту из content.js теми же функциями, что работают на сайте (js/cards.js).
   Запускать после правки content.js, css/first.css, js/boot.js, js/intro.js, js/cards.js: node tools/first.js     Проверка: node tools/first.js --check */
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const css=rd('css/first.css').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n\s*/g,'').trim(),js=(rd('js/boot.js')+'\n'+rd('js/intro.js')).replace(/\/\*[\s\S]*?\*\/\n?/g,'').trim();
if(/<\/(style|script)/i.test(css+js))throw Error('внутри не должно быть закрывающих тегов');
const hash='sha256-'+require('crypto').createHash('sha256').update(js,'utf8').digest('base64'),old=rd('index.html');
/* данные и карточки выполняем без браузера: нужны только функции, которые возвращают строки */
class Nop{observe(){}unobserve(){}}
const el={style:{},classList:{},dataset:{}},w={START:{},document:{documentElement:el,querySelector:()=>null,querySelectorAll:()=>[]},MutationObserver:Nop,IntersectionObserver:Nop,matchMedia:()=>({matches:false}),navigator:{},localStorage:{},indexedDB:{},console};w.window=w;vm.createContext(w);
for(const f of ['content.js','js/data.js','js/cards.js'])vm.runInContext(rd(f),w,{filename:f});
const X=s=>vm.runInContext(s,w);/* скидки по дням в готовую страницу не вшиваем: цену со скидкой ставит сайт в нужный день */
X('data(tidy({...window.CONTENT,promos:window.CONTENT.promos.map(p=>({...p,pct:0}))}))');
/* вставить HTML внутрь элемента, найденного по началу его тега */
function inner(s,re,html,h){const m=re.exec(s);if(!m)throw Error('нет элемента '+re);const tag=m[1],a=m.index,o=s.indexOf('>',a)+1,t=new RegExp('<(/?)'+tag+'\\b','g');t.lastIndex=o;let n=1,k;while((k=t.exec(s))&&(n+=k[1]?-1:1));let open=s.slice(a,o).replace(/ data-h="[^"]*"/,'');if(h)open=open.slice(0,-1)+` data-h="${h}">`;return s.slice(0,a)+open+html+s.slice(k.index)}
const put=(s,a,b,x)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('нет метки '+a);return s.slice(0,i+a.length)+x+s.slice(j)};
let s=put(old,'<style id="first">','</style>',css);s=put(s,'<script id="boot">','</script>',js);s=s.replace(/script-src 'self'(?: 'sha256-[^']+')?/,`script-src 'self' '${hash}'`);
const V=X('VIEW');for(const k of Object.keys(V)){const html=V[k](),re=k[0]==='#'?new RegExp(`<(\\w+)[^>]*\\sid="${k.slice(1)}"`):new RegExp(`<(\\w+)[^>]*\\sdata-cards="${k.slice(12,-1)}"`);s=inner(s,re,html,X('hash')(html))}
let h=X('lunchL(0)');s=inner(s,/<(ul)[^>]*\sid="lunchList"/,h,X('hash')(h));h=X('ribSet(1)');s=inner(s,/<(div)[^>]*\sid="rbT"/,h,X('hash')(h));
/* блок акций сразу виден, если они есть: иначе он появится после скриптов и сдвинет страницу */
s=s.replace(/(<section class="sec" id="promo")(?: hidden)?>/,`$1${X("VIEW['#plist']()")?'':' hidden'}>`);
/* тексты с data-t */
s=s.replace(/(<(\w+)[^>]*\sdata-t="([\w.]+)"[^>]*>)([^<]*)(<\/\2>)/g,(m,a,t,k,b,z)=>{const v=X(`at(${JSON.stringify(k)})`);return a+(v==null?'':X('nb')(v))+z});
/* каркасы разделов */
X(`var SK=Object.fromEntries(CATS.map(c=>[c.id,skel(c.id)]))`);
s=put(s,'<script type="application/json" id="sk">','</script>',JSON.stringify(X('SK')).replace(/</g,'\\u003c'));
if(process.argv[2]==='--check'){console.log(s===old?'index.html собран верно':'index.html устарел, запусти node tools/first.js');process.exit(s===old?0:1)}
fs.writeFileSync(path.join(R,'index.html'),s);const z=x=>Math.round(require('zlib').gzipSync(x).length/1024);console.log('index.html:',Math.round(s.length/1024),'КБ, сжатым',z(s),'КБ, до конца первого экрана',z(s.slice(0,s.indexOf('<link rel="stylesheet"'))),'КБ');
