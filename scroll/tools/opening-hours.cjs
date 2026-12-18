// Regenerate the three light studies, ink and skyline for index.html,
// then produce an offline preview using the reader's actual light function.
// All paper, ink edges and mountain profiles are prepared here, once.
'use strict'
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync}=require('node:child_process')
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8')
const url=(buf,type='image/webp')=>'data:'+type+';base64,'+buf.toString('base64')
const dir=process.argv[2]||fs.mkdtempSync(path.join(os.tmpdir(),'shan-hours-'))
const save=(name,buf)=>fs.writeFileSync(path.join(root,'assets/expanse/dawn-'+name+'.webp'),buf)
for(const [name,flag] of [['day',[]],['warm',['--ivory']],['night',['--night']]]){
 const file=path.join(dir,name+'.webp')
 if(!process.argv[2])execFileSync(process.execPath,[path.join(__dirname,'dawn.cjs'),file,'--moving',...flag])
 save(name,fs.readFileSync(file))
}
const skyline=fs.readFileSync(path.join(dir,'day.webp.sky'),'utf8')
if(!process.argv[2])fs.rmSync(dir,{recursive:true,force:true})
let seed=15741
function rnd(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}

// Sample the two original silhouettes on fibrous paper. The tiny flecks
// move with the ink. No live noise, displacement map or canvas in the page.
function skiff(paths){
 const w=368,h=168,c=createCanvas(w,h),g=c.getContext('2d')
 g.scale(4,4);g.translate(-438,-253)
 for(const d of paths)g.fill(new Path2D(d))
 const marks=g.getImageData(0,0,w,h),dst=marks.data,src=dst.slice()
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const f=Math.sin(x*.24+y*.32)+Math.sin(x*.081-y*.64)*.7
   const d=Math.round(f+(rnd()-.5)*3),i=4*(y*w+x)
   const density=(src[i+3]*2+src[i+d*4+3]+src[i+4*(d*w+1)+3])/4
   const ink=14*(rnd()-.5)+4*f
   dst.set([24+ink,54+ink,61+ink],i)
   dst[i+3]=Math.max(0,density*(.85+.16*rnd()-.04*f)*(rnd()<.047?.4:1))
 }
 g.putImageData(marks,0,0)
 return c.toBuffer('image/webp',81)
}
// A few broken strokes share the position of the light. No extra animation.
const glints=Array.from({length:66},()=>{
 const v=rnd()**1.4,x=50+(rnd()+rnd()-1)*(12+26*v),w=2+rnd()*(18-9*v)
 return 'M'+Math.round(x-w/2)+' '+(2+v*91).toFixed(1)+'l'+Math.round(w)+' -.3 -3 .9z'
}).join('')
let entry=read('index.html')
const strokes=[...entry.split('<div class="ink-boat"')[1].split('<g class="wake">')[0].matchAll(/<path d="([^"]+)"/g)].map(m=>m[1])
if(strokes.length!==2)throw Error('Check opening silhouette')
save('skiff',skiff(strokes))
// Only the central saddle can intersect a disc.
const edge=skyline.slice(8,-1).split(',').filter(p=>parseFloat(p)>=40&&parseFloat(p)<=69)
entry=entry.replace(/\/\*skyline\*\/[^}\n]+/,'/*skyline*/polygon(40% 0,'+edge.join(',')+',69% 0)')
 .replace(/<path class="threads" d="[^"]*"/,'<path class="threads" d="'+glints+'"')
fs.writeFileSync(path.join(root,'index.html'),entry)
const light=entry.slice(entry.indexOf(' function placeLight('),entry.indexOf(' function localLight('))
let html=entry.slice(0,entry.indexOf('<title>'))+'<title>山河人间 · 朝暮试色</title><link rel="icon" href="data:,">\n'+entry.slice(entry.indexOf('<style>'),entry.indexOf('<script>'))
html=html.replace('<style>','<style>@font-face{font-family:ShanTitle;src:url('+url(fs.readFileSync(path.join(root,'assets/expanse/free.woff2')),'font/woff2')+') format("woff2");font-display:swap}\n')
 .replace(/expanse\/dawn-[a-z]+\.webp/g,file=>url(fs.readFileSync(path.join(root,'assets',file))))
 .replace('class="unveil-paper"','class="unveil-paper ready"')
 .replace('class="ink-skiff"','class="ink-skiff ready"')
 .replace('<div class="unveil-stream"', '<div class="drizzle" aria-hidden="true"></div><div class="unveil-stream"')
 .replace('</style>',read('tools/opening-hours.css')+'</style>')
 .replace(/<p hidden>.*<\/p>/,'')
const choices=[['auto','此刻'],['dawn','清晨'],['noon','日中'],['dusk','薄暮'],['night','月夜']]
html+='<nav aria-label="试看开卷时辰">'+choices.map(([key,title])=>'<button data-at="'+key+'">'+title+'</button>').join('')+'<button data-rain aria-pressed="false" aria-label="试一场细雨">试雨</button></nav>'

// This is an artistic arc within the pass, not astronomical positioning.
// Sample the device clock on opening. Only the proof has manual overrides.
function show(placeLight){
 const sheet=document.querySelector('#shan-opening')
 const times={dawn:6.7,noon:12,dusk:17.25,night:22}
 function set(which){
   const now=new Date(),h=times[which]??(now.getHours()+now.getMinutes()/60)
   sheet.dataset.time=which
   placeLight(sheet,h)
   for(const b of document.querySelectorAll('[data-at]'))b.setAttribute('aria-pressed',String(b.dataset.at===which))
   document.querySelector('meta[name=theme-color]').content={day:'#e5eef0',warm:'#fbf5e6',night:'#617d9f'}[sheet.dataset.tone]
 }
 const buttons=[...document.querySelectorAll('[data-at]')]
 for(const b of buttons)b.onclick=()=>set(b.dataset.at)
 const rain=document.querySelector('[data-rain]')
 rain.onclick=()=>rain.setAttribute('aria-pressed',String(sheet.classList.toggle('raining')))
 addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault()
     const i=buttons.findIndex(b=>b.dataset.at===sheet.dataset.time)
     buttons[(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length].click()
   }
 })
 set('auto')
}
html+='<script>('+show.toString()+')('+light+')</script></body></html>'
fs.writeFileSync(path.join(__dirname,'previews','山河人间·朝暮.html'),html)
