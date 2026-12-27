/* Встраивает css/first.css и js/boot.js в index.html, чтобы первый экран рисовался с первого же ответа сервера.
   Запуск после правки любого из этих файлов: node tools/first.js   Проверка без записи: node tools/first.js --check */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const css=rd('css/first.css').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n\s*/g,'').trim(),js=rd('js/boot.js').replace(/^\/\*.*?\*\/\n/,'').trim();
if(/<\//.test(css+js))throw Error('внутри не должно быть закрывающих тегов');
const hash='sha256-'+require('crypto').createHash('sha256').update(js,'utf8').digest('base64'),old=rd('index.html');
const put=(s,a,b,x)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('нет метки '+a);return s.slice(0,i+a.length)+x+s.slice(j)};
let s=put(old,'<style id="first">','</style>',css);s=put(s,'<script id="boot">','</script>',js);s=s.replace(/script-src 'self'(?: 'sha256-[^']+')?/,`script-src 'self' '${hash}'`);
if(process.argv[2]==='--check'){console.log(s===old?'index.html собран верно':'index.html устарел, запусти node tools/first.js');process.exit(s===old?0:1)}
fs.writeFileSync(path.join(R,'index.html'),s);console.log('первый экран встроен,',Math.round(s.length/1024),'КБ, сжатым',Math.round(require('zlib').gzipSync(s).length/1024),'КБ');
