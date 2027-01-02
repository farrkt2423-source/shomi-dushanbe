/* Режим «Только меню»: плюсов, корзины и брони нет, цены на месте, выключается без следов.
   node tests/menu.js [адрес]   База подменяется, настоящие данные не трогаем */
const {chromium}=require('playwright');const U=process.argv[2]||'https://farrkt2423-source.github.io/shomi-dushanbe/',SHOT=process.env.SHOT,R=[];const ok=(n,v,x='')=>{R.push(!!v);console.log((v?'  ok   ':' СБОЙ  ')+n+(v?'':'   '+JSON.stringify(x)))};
(async()=>{const b=await chromium.launch(),er=[];
for(const [w,h] of [[320,640],[390,844],[820,1180],[1280,800]]){const k=w+': ',c=await b.newContext({viewport:{width:w,height:h},isMobile:w<960,hasTouch:w<960,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>er.push(e.message));let mode=true,rev='r1',hits=0,delay=250;
 await p.route(/firestore\.googleapis\.com/,async r=>{if(r.request().method()!=='GET'){hits++;return r.abort()}if(!/site\/content/.test(r.request().url()))return r.abort();await new Promise(f=>setTimeout(f,delay));await p.waitForFunction(()=>window.CONTENT);const json=await p.evaluate(m=>{const x=JSON.parse(JSON.stringify(window.CONTENT));x.look.menu=m;x.look.orders=true;return JSON.stringify(x)},mode);r.fulfill({json:{fields:{rev:{stringValue:rev},json:{stringValue:json}}}}).catch(()=>{})});
 const vis=()=>p.evaluate(()=>{const v=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length&&getComputedStyle(e).opacity!=='0'&&getComputedStyle(e).visibility!=='hidden').length;return {plus:v('.pl,.stp button'),cart:v('#cartbar'),book:v('#rsv'),price:v('.it .pr'),dock:v('#dock button')}});
 const ready=()=>p.waitForFunction(()=>document.documentElement.classList.contains('ok'));
 /* первый визит: плюсы не мелькают */
 await p.addInitScript(()=>{window.__f=0;const t=()=>{if(document.querySelector('.pl')&&[...document.querySelectorAll('.pl,#cartbar')].some(e=>e.getClientRects().length&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})))window.__f++;requestAnimationFrame(t)};t()});
 await p.goto(U);await ready();await p.waitForTimeout(900);let s=await vis();ok(k+'первый визит: нет плюсов, корзины, брони',!s.plus&&!s.cart&&!s.book&&s.price>0,s);ok(k+'плюсы не мелькнули',await p.evaluate(()=>window.__f)===0,await p.evaluate(()=>window.__f));if(SHOT)await p.screenshot({path:SHOT+w+'_home.png'});
 await p.evaluate(()=>nav('menu','salad'));await p.waitForTimeout(700);s=await vis();ok(k+'меню: цены есть, плюсов нет',!s.plus&&!s.cart&&s.price>3,s);if(SHOT)await p.screenshot({path:SHOT+w+'_menu.png'});ok(k+'страница не шире экрана',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(w<960)ok(k+'подсветка точно под «Меню»',await p.evaluate(()=>{const a=document.querySelector('.dk').getBoundingClientRect(),b=document.querySelector('[data-dock=menu]').getBoundingClientRect();return Math.abs(a.left+a.width/2-b.left-b.width/2)<2})); 
 const one=await p.evaluate(()=>Object.values(BYID).find(m=>m.v.length===1&&!m.stop&&m.c==='salad').id),two=await p.evaluate(()=>(Object.values(BYID).find(m=>m.v.length>1&&!m.stop)||{}).id);
 await p.evaluate(i=>openDish(i),one);await p.waitForTimeout(600);ok(k+'карточка: цена видна, кнопки заказа нет',await p.evaluate(()=>/\d+ TJS/.test(document.querySelector('#d-p').innerText.replace(/\u00a0/g,' '))&&!document.querySelector('#d-add').getClientRects().length&&!document.querySelector('#d-qty').getClientRects().length));if(SHOT)await p.screenshot({path:SHOT+w+'_dish.png'});await p.evaluate(()=>closeS());await p.waitForTimeout(450);
 if(two){await p.evaluate(i=>openDish(i),two);await p.waitForTimeout(500);ok(k+'блюдо с размерами: все цены',await p.evaluate(()=>!document.querySelector('#d-v').hidden&&document.querySelectorAll('#d-v b').length>1&&!document.querySelector('#d-v .on')));await p.evaluate(()=>closeS());await p.waitForTimeout(450)}
 await p.evaluate(()=>{ACT.cart();ACT.book()});await p.waitForTimeout(200);ok(k+'корзину и бронь не открыть и в обход',await p.evaluate(()=>!sheet));
 await p.evaluate(()=>{const m=document.querySelector('[data-qa]'),x=document.createElement('button');x.dataset.add='1';m.append(x);x.click()});ok(k+'добавить в обход нельзя',await p.evaluate(()=>count())===0);
 /* второй визит: сразу меню */
 await p.reload();await ready();s=await vis();ok(k+'второй визит сразу меню',!s.plus&&!s.cart,s);
 /* выключили */
 mode=false;rev='r2';await p.reload();await ready();await p.waitForTimeout(1000);s=await vis();ok(k+'выключили: всё вернулось',s.plus>0&&s.cart===1&&s.book===1,s);
 await p.evaluate(()=>{const m=Object.values(BYID).find(m=>m.v.length===1&&!m.stop);addTo(m,0,2)});ok(k+'заказ снова собирается',await p.evaluate(()=>count())===2);
 await p.evaluate(()=>ACT.cart());await p.waitForTimeout(400);/* включили, пока у гостя открыта корзина */
 mode=true;rev='r3';delay=900;await p.reload();await ready();await p.evaluate(()=>ACT.cart());await p.waitForTimeout(1900);s=await vis();ok(k+'корзина была открыта: закрылась сама',await p.evaluate(()=>!sheet)&&!s.cart&&!s.plus,s);ok(k+'в базу ничего не отправлено',hits===0);
 await c.close()}
ok('ошибок в коде нет',!er.length,er);await b.close();const f=R.filter(x=>!x).length;console.log(`\nВсего ${R.length}, прошло ${R.length-f}, сбоев ${f}`);process.exit(f?1:0)})().catch(e=>{console.error(e);process.exit(1)});
