'use strict'
paths.boat='M2 15q9 3 20-1l-4 5H6z M8 16V9q1-5 5-3l4 2v7M10 9l7-1M10 9v7M16 5V2M2 10l5 5'
const Voyage=(()=>{
// The boat travels in the margin of the handscroll. Its banks are changes in
// the story, independent of the geography and scale of any particular image.
const crossings=[
 ['jianjia','先秦 · 《诗经》','在水一方','蒹葭苍苍，白露为霜。','一个人在水边寻找。逆流走，顺流走，隔着水望见的那个人，究竟离他多远？','沿水读《蒹葭》'],
 ['silk','西汉 · 前 138 年','出关万里','从长安出发，穿过河西。','张骞走了十几年。课本里那幅画着汉使远行的壁画，却是几百年后的人画的。','看张骞的来路'],
 ['tao','东晋 · 陶渊明','缘溪而行','林尽水源，便得一山。','渔人进村时忘了路有多远。出来时他一路做下标记，后来反倒找不回去了。','随渔人入桃源'],
 ['bower','唐 · 816 年秋','江上逢人','忽闻水上琵琶声，主人忘归客不发。','一人将归，一人将去。还没有看见弹奏的人，两个人都停了下来。','入浔阳江夜'],
 ['qingming','北宋 · 张择端','一船过桥','桥上的人，为什么向下看？','沿着目光望过去。一艘大船正驶近桥洞，岸边、桥上和船头的人忽然有了牵连。','走近汴河虹桥'],
 ['fuchun','元 · 黄公望','山居岁月','一段江山，画了几年。','从密林一直看到远处的沙洲，再往卷尾走。画家把作画时断时续的那些年，写在了纸上。','展看富春山居'],
 ['lake','明末清初 · 张岱','独往看雪','大雪三日，湖中人鸟声俱绝。','一个说自己“独往”的人，划着船去看雪。到了亭上，偏偏有人先到了。','去湖心亭赴约']
]
const paperBoat=`<svg class="vessel" viewBox="0 0 262 116" fill="none" aria-hidden="true">
<defs><linearGradient id="hull" x2="0" y2="1"><stop stop-color="#935539"/><stop offset="1" stop-color="#392c24"/></linearGradient>
<linearGradient id="reed" x2=".4" y2="1"><stop stop-color="#e9bf73"/><stop offset=".5" stop-color="#b98043"/><stop offset="1" stop-color="#61391e"/></linearGradient>
<radialGradient id="goldlight"><stop stop-color="#fff7a5"/><stop offset="1" stop-color="#ffc142" stop-opacity="0"/></radialGradient></defs>
<g stroke-linejoin="round" stroke-linecap="round" stroke="#392d21">
<path fill="#6c452b" d="M32 85 Q139 92 249 73L222 88 63 101Z"/>
<path stroke-width="2" d="M106 81V59M209 80V36l-20 2M207 43l-5-6"/>
<path d="M81 90q-3-59 36-58l45 1q26-2 29 51" fill="url(#reed)" stroke-width="2"/>
<path d="M144 85q-6-50 20-52 29 2 27 50Z" fill="#382f23"/>
<path d="M152 83q-6-43 14-48 20 4 21 45" fill="#211f1a"/>
<path fill="#d09750" d="M82 82q2-45 30-50l54 1q-24 2-22 47z"/>
<path stroke-width="1.3" opacity=".68" d="M83 73l61-3M85 66l60-3M86 60l59-2M89 54l57-1M92 49l56-1M95 44l56-1M99 40l54-1M104 36l54-1M91 83q2-45 29-51M115 83q3-49 31-50M137 81q-3-40 22-48"/>
<path stroke="#efbd68" stroke-width="1.4" d="M81 84q1-49 31-52l52 1q-24 1-21 51"/>
<path d="M178 80v-13l-6-10q-11-7-14 9l-2 11-8 6" fill="#c3432b"/>
<path d="M166 56q-3-12 6-11l4 9-5 6" fill="#f2ca90"/><path d="M164 52q-5-10 4-10 1-7 4-4l1 5 5 5-7-1-5 9Z" fill="#21201a"/>
<path fill="#e1c389" d="M168 69q-2-7 5-5l6 9 13-5 1 5-15 7-7-4-9 6h-5z"/>
<path d="M194 37v9"/><path d="M190 46q-6 5 0 12l7-1q6-5 0-11z" fill="#d23717"/><path d="M194 57v7" stroke="#a63113" stroke-width="2"/>
<circle cx="194" cy="52" r="24" fill="url(#goldlight)" stroke="none" opacity=".71" class="voy-light"/>
<g class="rower">
 <path d="M51 89l6-26 3-18 10 8-2 37" fill="#2d3d36"/><path d="M63 50l-3 29-10 13" stroke="#d4ac6e"/>
 <path d="M63 34q-5-14 8-12l-1 10-4 6" fill="#bd8650"/><path d="M57 30l8-11 16 7-9 1-9 4z" fill="#bf8841"/>
 <path d="M57 38l6-6q5-2 8 9l-1 20 4 9-24-3 6-16z" fill="#46615a"/>
 <path d="M62 37l-3 17 14 3" stroke="#d4ae77" stroke-width="2"/>
 <path class="voy-pole" stroke-width="3" d="M7 112L83 35"/>
 <path d="M68 39l5 13 3-3 3 4-10 8-6-15" fill="#385a53"/>
 <path d="M58 39q-10 13-8 23l10-2 1-5-3-1 4-8" fill="#547265"/>
</g>
<path d="M23 83Q140 99 255 70Q242 91 205 96L67 103Q39 97 23 83" fill="url(#hull)" stroke-width="2"/>
<path stroke="#e3bc81" stroke-width="1.4" d="M36 88Q142 102 244 77"/>
<path d="M43 93Q145 106 235 85M53 96Q155 108 229 88"/>
</g></svg>`
// A single soft deckle, sampled at successively finer scales, reveals the
// next bank. At rest neither image is filtered or partially transparent.
let wash
function inkEdge(){
 if(wash)return wash
 const c=document.createElement('canvas')
 c.width=920;c.height=310
 const g=c.getContext('2d'),a=g.createImageData(c.width,c.height)
 const noise=(x,y)=>{
   const h=(i,j)=>{let u=Math.sin(i*348.77+j*93.27)*7973;return u-Math.floor(u)}
   const i=Math.floor(x),j=Math.floor(y),s=t=>t*t*(3-2*t)
   return lerp(lerp(h(i,j),h(i+1,j),s(x-i)),lerp(h(i,j+1),h(i+1,j+1),s(x-i)),s(y-j))
 }
 for(let y=0,k=3;y<c.height;y++)for(let x=0;x<c.width;x++,k+=4){
   let u=x/c.width-.5
   if(Math.abs(u)<.21){
     for(let f=1;f<=64;f*=2)u+=(noise(x*f/115,y*f/87)-.5)*.174/f
   }
   const d=clamp(.5+u*10,0,1)
   a.data[k]=255*d*d*(3-2*d)
 }
 g.putImageData(a,0,0)
 return wash='url('+c.toDataURL()+')'
}
function mount(host,{index=-1,pos=0,play=false}){
 const tour=index<0,stops=tour?crossings:nights[index][2],last=stops.length-1
 const sea=make('div','river-tour')
 host.replaceChildren(sea)
 const cname=tour?'一叶千年':nights[index][0]
 let t=clamp(pos,0,last),here=-1,raf,playing=play,flight=null,pan=null,lastFrame=0,waterTime=0
 const calms=new AbortController()
 const listen=(el,name,fn,opts)=>track(calms,el,name,fn,opts)
 const sky=stops.map(([id,when,name,info,focus],i)=>{
   const o=DB[id],source=tour?'assets/'+AGES[i].img+'.jpg':id==='lake'?'assets/oarsman.jpg':o.kind==='画'?'art/'+id+'.jpg':asset(o)
   const position=tour?[.84,.67,.65,.66,.68,.67,.7][i]:Array.isArray(focus)?focus[0]:id==='banquet'?.595:o.scene==='night'?.825:.64
   return '<div class="voy-mural" style="--pos:'+100*position+'%;background-image:url('+source+')"></div>'
 }).join('')
 const ticks=stops.map((s,i)=>'<button data-stop="'+i+'" style="left:'+i/last*100+'%"><i></i><span>'+(tour?['先秦','秦汉','魏晋','隋唐','两宋','元','明清'][i]:s[1])+'</span></button>').join('')
 sea.innerHTML='<div class="voy-land">'+sky+'</div><div class="voy-haze"></div><canvas class="voy-water"></canvas><div class="voy-verse hud"></div><div class="voy-keel">'+paperBoat+'</div><div class="voy-control hud"><button class="voy-play"></button><div class="voy-time">'+ticks+'</div><button class="voy-shore">'+icon('locate')+'<span>在此靠岸</span></button></div>'
 const q=s=>sea.querySelector(s)
 const panels=[...sea.querySelectorAll('.voy-mural')],ticksEl=[...sea.querySelectorAll('[data-stop]')]
 sea.style.setProperty('--wash',inkEdge())
 const source=make('span','voy-credit hud')
 sea.append(source)
 const water=q('.voy-water'),ctx=water.getContext('2d'),skiff=q('.voy-keel'),bar=q('.voy-time'),pause=q('.voy-play'),poem=q('.voy-verse')
 let w,h,L,R,pier,hull,scale
 function layout(){
   w=sea.clientWidth;h=sea.clientHeight
   const ratio=Math.min(devicePixelRatio,1.6)
   water.width=Math.round(w*ratio);water.height=Math.round(h*ratio)
   ctx.setTransform(ratio,0,0,ratio,0,0)
   const area=bar.getBoundingClientRect()
   L=area.left;R=area.right;pier=area.top-sea.getBoundingClientRect().top
   scale=clamp(Math.min(w/1130,h/670),.57,1.39)
   hull=pier-15*scale
   skiff.style.width=172*scale+'px'
   skiff.style.top=(hull-67*scale)+'px'
   draw()
 }
 function moor(number){
   const [id,when,name,verse,reason,enter]=stops[number],o=DB[id]
   source.textContent=!tour&&id==='lake'?'意境演绎 · 三维场景':!tour&&o.kind==='画'?'古画局部 · '+o.tag:'意境演绎 · AI 插画'
   poem.classList.toggle('long-sign',name.length>5)
   const sub=tour?when:when+'　·　'+o.name
   const info=tour?reason:verse
   const label=tour?enter:({文:'读',画:'看',境:'走进',音:'听',史:'探访'}[o.kind]||'走近')+'《'+o.name+'》'
   poem.innerHTML='<div class="voy-year">'+sub+'</div><h1>'+name+'</h1>'+(tour?'<h3>'+verse+'</h3>':'')+'<p>'+info+'</p><button class="voy-open">'+icon(kindIcon[o.kind])+'<span>'+label+'</span>'+icon('right',16)+'</button>'
   q('.voy-open').onclick=()=>{
     setPlay(false);visit(tour?{type:'object',id}:atStop(stops[number]))
   }
   ticksEl.forEach((el,i)=>el.setAttribute('aria-current',number===i?'step':'false'))
   if(!reduce&&!pan)poem.animate([{opacity:.08,transform:'translateY(13px)'},{opacity:1,transform:'translateY(0)'}],{duration:570,easing:'ease-out'})
 }
 function setPlay(val){
   playing=val;flight=null
   if(playing&&t>=last)t=0
   sea.classList.toggle('voy-sailing',playing)
   const command=playing?'停舟':t>=last?'重游':'启程'
   pause.innerHTML=icon(val?'pause':'play')+'<span>'+command+'</span>'
   pause.title=command;pause.setAttribute('aria-label',command)
   tick()
 }
 function sailTo(where){
   setPlay(false)
   if(reduce){t=where;draw();return}
   flight={from:t,to:where,then:performance.now(),ms:clamp(Math.abs(t-where)*720,510,3200)}
   tick()
 }
 const waterlines=Array.from({length:290},(_,i)=>[Math.random(),Math.random(),Math.random(),i%2===0])
 function draw(){
   if(!w)return
   const n=Math.round(t)
   if(here!==n){here=n;moor(n)}
   const mid=lerp(L,R,t/last)
   skiff.style.left=mid+'px'
   bar.style.setProperty('--flow',100*t/last+'%')
   for(let i=0;i<=last;i++){
     const d=t-i,ad=Math.abs(d),p=panels[i]
     p.hidden=ad>=1
     if(p.hidden)continue
     const edge=clamp((d+.69)/.38,0,1)
     p.style.opacity=edge===0?'0':'1'
     p.style.maskImage=edge===1?'none':'var(--wash)'
     p.style.maskPosition=100*(edge*edge*(3-2*edge))+'% 50%'
     p.style.transform='translate3d('+(-5*d)+'%,0,0) scale(1.108)'
   }
   ripple(mid)
 }
 function ripple(mid){
   const f=waterTime,s=scale,dx=playing||pan||flight?1:.25
   ctx.clearRect(0,0,w,h)
   const top=hull-41*s
   for(const [x,v,r,bright] of waterlines){
     const px=x*w+s*8*Math.sin(r*6+f*.52),py=top+v*57*s
     const span=(4+r*r*58)*s*(.89+Math.sin(f*1.23+x*50)*.2)
     ctx.globalAlpha=(.09+.055*Math.cos(x*37+f*1.56))*Math.sin(v*Math.PI)
     ctx.fillStyle=bright?'#ffffff':'#7f5b32';ctx.fillRect(px,py,span,s*(.4+r*1.3))
   }
   ctx.save();ctx.translate(mid,hull);ctx.scale(s,s)
   for(let i=0;i<10;i++){
     ctx.globalAlpha=.29-i*.026;ctx.fillStyle='#6d5638'
     ctx.fillRect(-49+7*Math.sin(i*7+f*2)+i*2,i*1.6,112-i*7,1)
   }
   ctx.lineWidth=.9
   for(let i=0;i<12;i++){
     const k=(i/12+f*.26)%1
     ctx.globalAlpha=(1-k)*.53*dx
     ctx.strokeStyle=i%2?'#fffdf0':'#966135'
     ctx.beginPath();ctx.ellipse(-48-64*k,4,13+k*82,2+5*k,-.015,.2,5.94);ctx.stroke()
   }
   for(let i=0;i<2;i++){
     const k=(i/2+f*.45)%1
     ctx.globalAlpha=(1-k)*.69
     ctx.strokeStyle='#916c45';ctx.beginPath();ctx.ellipse(-75,4,28*k,5*k,0,0,Math.PI*2);ctx.stroke()
   }
   ctx.restore();ctx.globalAlpha=1
 }
 function tick(){if(!raf)raf=requestAnimationFrame(frame)}
 function frame(time){
   raf=0
   const dt=lastFrame?Math.min(.08,(time-lastFrame)/1000):0
   if(!reduce&&dt<1/45&&lastFrame){tick();return}
   lastFrame=time
   if(!document.hidden&&!host.inert){
     if(!reduce)waterTime+=dt
     if(flight){
       const r=clamp((time-flight.then)/flight.ms,0,1)
       t=lerp(flight.from,flight.to,r*r*(3-2*r));if(r>=1)flight=null
     }else if(playing){
       t=Math.min(last,t+dt/(tour?9.8:13))
       if(t>=last)setPlay(false)
     }
     draw()
   }
   if(!reduce||playing||flight)tick()
 }
 const reflow=new ResizeObserver(layout);reflow.observe(sea)
 pause.onclick=()=>setPlay(!playing)
 q('.voy-shore').onclick=()=>{
   setPlay(false)
   const id=stops[here][0]
   visit({type:'world'});if(tour)Atlas.goto(here);else Atlas.locate(id)
 }
 for(const [i,b] of ticksEl.entries())b.onclick=()=>sailTo(i)
 let dragged=false
 sea.onpointerdown=e=>{
   if(e.button||e.target.closest('.voy-open,.voy-play,.voy-shore'))return
   const a=e.target.closest('.voy-time,.voy-keel')
   pan={id:e.pointerId,x:e.clientX,t,track:!!a};dragged=false
   if(!e.target.closest('button'))sea.setPointerCapture(e.pointerId)
 }
 sea.onpointermove=e=>{
   if(pan?.id!==e.pointerId)return
   const dist=e.clientX-pan.x
   if(!dragged&&Math.abs(dist)<4)return
   if(!dragged){setPlay(false);dragged=true;sea.setPointerCapture(e.pointerId)}
   t=clamp(pan.track?(e.clientX-L)/(R-L)*last:pan.t-dist/(w*.67),0,last);draw()
 }
 const release=e=>{
   if(pan?.id!==e.pointerId)return
   const point=pan;pan=null
   if(!dragged&&e.type==='pointerup'&&!e.target.closest('button')){
     if(point.track)sailTo(Math.round(clamp((e.clientX-L)/(R-L),0,1)*last))
     else setPlay(!playing)
   }
 }
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])listen(window,ev,release)
 sea.addEventListener('wheel',e=>{
   e.preventDefault();if(playing||flight)setPlay(false)
   const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
   t=clamp(t+delta*(e.deltaMode?.027:.0013),0,last);draw()
 },{passive:false})
 listen(window,'keydown',e=>{
   if(host.inert||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();sailTo(clamp(here+(e.key==='ArrowRight'?1:-1),0,last))}
   if(e.key===' '&&!e.target.closest('button')){e.preventDefault();setPlay(!playing)}
 })
 layout();setPlay(play&&t<last)
 return {snapshot:()=>({index,pos:t,play:false}),destroy(){reflow.disconnect();cancelAnimationFrame(raf);calms.abort();sea.remove()}}
}
return{mount}
})()
