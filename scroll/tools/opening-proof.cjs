// Local, self-contained opening studies. The reader itself loads only one wash.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..'),out=path.join(__dirname,'previews')
const name='山河人间·'
const bytes=file=>fs.readFileSync(file).toString('base64')
const entry=fs.readFileSync(path.join(root,'index.html'),'utf8')
const start=entry.indexOf('<style>'),end=entry.indexOf('<script>',start)
if(start<0||end<0)throw Error('Missing opening markup')
let page=entry.slice(0,entry.indexOf('<title>'))+
 '<title>山河人间 · 开卷</title><link rel="icon" href="data:,">\n'+
 entry.slice(start,end).replace('<style>','<style>\n @font-face{font-family:ShanTitle;src:url(expanse/free.woff2) format("woff2");font-display:swap}')
 // The earlier two-colour study compares fixed light, with the plain ink boat.
 .replace(/<img class="unveil-paper"[^>]*>/,'<img class="unveil-paper ready" src="expanse/dawn-water.webp" alt="">')
 .replace(/<img class="ink-skiff"[^>]*>/,'')
 .replace('</style>','#shan-opening{--light-x:58.6%;--light-y:38%;--sun-size:5.3%}.sun-air,.threads{display:none}</style>')
 .replace('aria-live="polite"','data-palette="moon"')
for(const file of ['expanse/free.woff2','expanse/dawn-water.webp','expanse/dawn-paper.webp']){
 const type=file.endsWith('.webp')?'image/webp':'font/woff2'
 page=page.replace(file,'data:'+type+';base64,'+bytes(path.join(root,'assets',file)))
}
fs.writeFileSync(path.join(out,name+'轻舟动效.html'),page+'</body></html>')
const ivory=process.argv[2]||path.join(out,name+'暖宣底色.webp')
if(!process.argv[2])require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'dawn.cjs'),ivory,'--ivory'])
const warm='data:image/webp;base64,'+bytes(ivory)
const css=[
 '#shan-opening[data-palette=ivory]{background:radial-gradient(ellipse at 53% 47%,#fffdf4 1%,#f8f5e9 61%,#eeeddf)}',
 '[data-palette=ivory] .unveil-disc{background:linear-gradient(179deg,#cf603e,#ee996bd9 44%,#f4ba8a26)}',
 '[data-palette=ivory] .unveil-title{color:#193837}',
 '[data-palette=ivory] .unveil-sky{color:#314c49}',
 '[data-palette=ivory] .unveil-stream{color:#1f4141}',
 '[data-palette=ivory] .unveil-state{color:#375853}',
 '.unveil-field .alternate,.unveil-distance{display:none}',
 '[data-palette=ivory] .unveil-paper:not(.alternate){display:none}',
 '[data-palette=ivory] .alternate{display:block}',
 'nav{position:fixed;z-index:510;bottom:max(4vh,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:1.3em;white-space:nowrap}',
 'nav button{position:relative;cursor:pointer;font:16px/1.5 "Songti SC","STSong",serif;letter-spacing:.23em;text-indent:.23em;color:#526263;border:none;padding:10px;background:none}',
 'nav button[aria-pressed=true]{color:#182f34}',
 'nav button[aria-pressed=true]:after{content:"";position:absolute;bottom:5px;left:18%;width:64%;height:2px;background:#994b37;clip-path:polygon(0 52%,31% 10%,65% 25%,100% 72%,35% 99%)}',
 'nav button:focus-visible{outline:1px dotted currentColor}',
 '@media(max-height:550px){nav{bottom:max(3px,env(safe-area-inset-bottom))}nav button{font-size:14px}}'
].join('\n')
page=page.replace('</style>',css+'\n</style>').replace('<svg class="unveil-distance"','<img class="unveil-paper alternate ready" alt="" src="'+warm+'"><svg class="unveil-distance"')
page+='<nav aria-label="切换开卷配色"><button data-tone="moon">月白</button><button data-tone="ivory">暖宣</button></nav>\n'
function compare(){
 const sheet=document.getElementById('shan-opening'),choices=document.querySelectorAll('[data-tone]')
 function set(tone){
   sheet.dataset.palette=tone
   for(const btn of choices)btn.setAttribute('aria-pressed',String(btn.dataset.tone===tone))
   document.querySelector('meta[name=theme-color]').content=tone==='ivory'?'#f8f5e9':'#e5eef0'
 }
 for(const btn of choices)btn.onclick=()=>set(btn.dataset.tone)
 addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault()
     set(e.key==='ArrowLeft'?'moon':'ivory')
   }
 })
 function initial(){set(location.hash==='#ivory'?'ivory':'moon')}
 addEventListener('hashchange',initial)
 initial()
}
fs.writeFileSync(path.join(out,name+'开卷双色.html'),page+'<script>('+compare.toString()+')()</script></body></html>')
