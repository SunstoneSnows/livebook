'use strict'
const Atlas=(()=>{
 const frame=$('#canvas'),world=$('#world'),land=$('#land'),marks=$('#marks'),bar=$('#ruler'),ov=$('#overview'),cv=$('#air')
 const smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x))
 const segment=(v,a,b)=>smooth((v-a)/(b-a))
 const home=()=>({i:4,q:0,u:0,v:0,sweep:0,places:false})
 const cam=home(),fars=[],fingers=new Map()
 let open=true,ready=false,queued=false,air,artist,anim=0,activeWalk=false,aim=0
 let rects=[],center=[0,0],mouse=[0,0],airID=0,lastPaint=0,stage=-1,era=-1,clock=0
 let portrait=null
 let chapter,phrase,detail,steps,continueBtn,closeBtn,extra,browse,routePin
 const snap=()=>({...cam,z:cam.q===0?.14:cam.q})
 const work=()=>WALKS[cam.i]
 const coarse=matchMedia('(pointer:coarse)').matches
 const skinny=()=>innerWidth/innerHeight<.95
 const portraitFold=()=>segment(cam.q,3.055,3.97)
 function framing(k){
    if(!k)return skinny()?.425:.5
    const start=work().crop[k-1]
    return k===3?lerp(start,[.421,.417,.631,.526,.395,.436,.559][cam.i],1-segment(innerWidth/innerHeight,.55,.95)):start
 }
 const keyByLocation=id=>WALKS.findIndex(o=>o.id===id)
 const arm=()=>{
   if(queued||!open)return
   queued=true
   requestAnimationFrame(()=>{queued=false;if(open)render()})
 }
 let cinema
 function preload(i){
   const {keys,id}=WALKS[i]
   keys.forEach(k=>cinema.load(k))
   if(DB[id].kind==='画'){
     if(!WALKS[i].original){const img=new Image();WALKS[i].original=img;img.src='art/'+id+'.jpg'}
   }
 }
 // Use an actual camera over the sampled geometry, with a common target for
 // the outgoing eye and incoming aperture. Large drags explore beyond it.
 function view(k){
   const w=innerWidth,h=innerHeight,{q,u,v}=cam,walk=work(),focus=walk.focus[k]
   const progress=q-k,t=clamp(progress,0,1),prior=1+Math.min(progress,0)
   const arrival=segment(prior,.11,1),toward=segment(t,0,1)
   const panStrength=1-segment(Math.abs(progress),.16,.56)
   const pushIn=segment(t,0,.77)
   const zoom=1.033+(k===0?cam.sweep*(1-pushIn):.096*arrival)+(k===0?2.54:k===3?.138:k===1?1.12:.89)*pushIn
   const distant=k===0&&!skinny()&&w/h>1.18
   const pw=(distant?w:Math.max(w,h*1672/941))*zoom
   const ph= Math.max(pw*941/1672,h*zoom)
   const pad=.009*Math.min(pw,ph)
   // On portrait displays it is still possible to pan out to all seven dates.
   const tx=framing(k),ty=k===3&&skinny()?.45:.49
   const centered=segment(t,.01,.61)
   let x=w*.5-pw*(lerp(tx,focus[0],centered)+u*panStrength)
   let y=h*.5-ph*(lerp(ty,focus[1],centered)+v*panStrength)
   x=clamp(x,w-pw+pad,-pad);y=clamp(y,h-ph+pad,-pad)
   const push=(k===0?.036:.043)*pushIn-(k?.012:0)*(1-arrival)
   const turnX=((cam.i%2===0?1:-1)*(k===1?.009:.005))
   const drift=[clamp((u*panStrength)*.036,-.011,.011)+mouse[0]*.007+turnX*toward,
                clamp(v*panStrength*.034,-.006,.006)+mouse[1]*.005+.003*toward]
   if(k===3&&DB[walk.id].kind!=='画'&&progress>0){
     // Meet the reader's final crop exactly. Paper rises on a narrow screen.
     const slim=w<=820,band=Math.min(h*.32,w*.52)
     const leaf=slim?portraitFold():segment(progress,.035,.96)
     const wide=slim?w:Math.max(w,h*1672/941),tall=wide*941/1672
     return {x:lerp(x,slim?0:.748*w-.5*wide,leaf),y:lerp(y,slim?.32*(band-tall):.5*(h-tall),leaf),
       w:lerp(pw,wide,leaf),h:lerp(ph,tall,leaf),focus,push:push*(1-leaf),
       drift:drift.map(f=>f*(1-leaf)),seed:[.5,.5]}
   }
   return {x,y,w:pw,h:ph,focus,push,drift,seed:[.5,.5]}
 }
 const mapPoint=(r,[a,b])=>[r.x+a*r.w,r.y+b*r.h]
 function render(){
   if(!ready||!open)return
   const {i,q}=cam,w=innerWidth,h=innerHeight,walk=work()
   if(q<2.90||i!==portrait?.i)portrait=null
   if(Math.abs(q-3)<.0001||(!anim&&Math.abs(q-3)<.1))portrait={i,q:3,u:cam.u,v:cam.v}
   rects=[0,1,2,3].map(view)
   const k=Math.min(3,Math.floor(q)),t=q-k
   const change=k===3?0:clamp((t-.338)/.368,0,1)
   const layers=[]
   const old=rects[k]
   if(change<1){
     old.blur=change>0?segment(change,.03,.73):0
     layers.push([walk.keys[k],old,1])
   }
   if(change>0){
     const next=rects[k+1];next.blur=.7*(1-segment(change,.14,.57))
     const point=mapPoint(old,old.focus)
     next.seed=[clamp(point[0]/w,.24,.76),clamp(point[1]/h,.31,.69)]
     layers.push([walk.keys[k+1],next,change])
   }
   cinema.draw(layers)
   if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
   const n=Math.min(3,Math.round(q))
   if(era!==i||n!==stage){era=i;stage=n;captions(i,n)}
   const opacity=1-segment(q,.015,.33),near=segment(q,.58,.95)
   world.classList.toggle('distant',q<.5)
   const strip=$('.atlas-dates')
   if(strip.inert!==(q>=.5))strip.inert=q>=.5
   if(steps.inert!==(q<.5))steps.inert=q<.5
   world.classList.toggle('in-street',q>1.3)
   world.style.setProperty('--paper-far',opacity)
   world.style.setProperty('--travel',near)
   world.style.setProperty('--lost',segment(q,3.08,3.68))
   if(cam.q>3.74)world.classList.add('finishing')
   else world.classList.remove('finishing')
   ov.style.opacity=opacity*(1-segment(cam.sweep,.03,.23))
   const far=rects[0]
   for(const [j,el] of fars.entries()){
      const [x,y]=mapPoint(far,WALKS[j].focus[0])
      el.hidden=!opacity||x<-4||x>w+4||y<h*.19||y>h*.88
      if(el.hidden)continue
      Object.assign(el.style,{left:clamp(x,23,w-23)+'px',top:y+'px',opacity})
   }
   if(!anim)controls()
   const local=(1-segment(Math.abs(q-n),.13,.43))*near
   chapter.style.opacity=local
   const X=rects[n]
   center=mapPoint(X,X.focus)
   const px=clamp(center[0],42,w-42),py=clamp(center[1],88,h-145)
   const beyond=px!==center[0]||py!==center[1]
   routePin.hidden=n===0||q>3.28||local<.025||(beyond&&!(n===3&&skinny()))||cam.places||h<438||activeWalk
   if(!routePin.hidden){
      // Put the invitation below faces, never across the eyes.
      routePin.style.left=clamp(px,66,w-66)+'px'
      routePin.style.top=clamp(beyond?h*.59:py+(n===1?0:n===2?X.h*.17:X.h*.1),90,h-(w<690?310:193))+'px'
      routePin.style.opacity=local
   }
   world.classList.toggle('charted',!!cam.places)
   if(cam.places&&n===1){
     for(const b of detail.children){
       const [x,y]=mapPoint(rects[1],b.place)
       b.hidden=x<0||x>w||y<105||y>h-111
       b.style.left=clamp(x,65,w-65)+'px';b.style.top=y+'px'
     }
   }
   bar.style.setProperty('--distance',q*25+'%')
   browse.hidden=n!==1
   if(q>0.01)cinema.load(walk.keys[Math.min(3,k+1)])
   if(q>1.56&&DB[walk.id].kind==='画')preload(i)
   if(q>3||window.Shore?.preview)window.Shore?.expose(i,segment(q,3.035,3.99),portraitFold())
   if(!open)return
   const aimPoint=clamp((center[0]/w-.5)*2,-1,1)
   window.passSound?.(i,q,aimPoint)
 }
 function captions(i,n){
   const walk=work()
   chapter.hidden=!n
   if(n){
     const title=n===1?walk.name:n===2?walk.lane:walk.person
     const small=n===1?walk.period:n===2?walk.name:walk.work
     phrase.innerHTML='<small>'+small+'</small><strong>'+title+'</strong><p>'+walk.lines[n-1]+'</p>'
   }
   const river=i===4&&n>0
   extra.hidden=!river&&(!walk.extra||n!==3)
   if(!extra.hidden){
     extra.innerHTML=river?icon('boat',18)+'走进虹桥现场':icon('eye',17)+walk.extra[1]
     extra.onclick=river?()=>city(n):()=>openWork(walk.extra[0])
   }
   steps.innerHTML=walk.names.map((name,j)=>'<button data-depth="'+j+'" '+(n===j?'aria-current="step"':'')+'><i></i><span>'+name+'</span></button>').join('')
   for(const [j,b] of [...steps.children].entries())b.onclick=()=>toDepth(j)
   const desc=n===1?'走进'+walk.lane:n===2?'走到身旁':n===3?(DB[walk.id].kind==='画'?'展开原画':DB[walk.id].kind==='文'?'读原文':'看史料'):'走进'+walk.name
   routePin.title=routePin.ariaLabel=desc;routePin.querySelector('span').textContent=desc
   for(const [j,tick] of $$('.tick').entries()){
     tick.classList.toggle('current',j===i&&n>0)
     tick.setAttribute('aria-pressed',String(j===i&&n>0))
   }
   detail.replaceChildren()
   if(n===1)for(const [id,x,y] of SHORES[i]){
     const b=make('button','site',icon(kindIcon[DB[id].kind],15)+DB[id].name)
     b.dataset.do='enter:'+id;b.place=[x,y];detail.append(b)
   }
   controls()
 }
 function controls(){
   const q=cam.q
   const word=activeWalk?'停驻':cam.i===4&&q<.12?'走进汴京':q<.5?'入卷漫游':q>3.27?'进入作品':'循路而行'
   if(continueBtn?.title!==word){
     continueBtn.title=continueBtn.ariaLabel=word
     continueBtn.innerHTML=icon(activeWalk?'pause':'play',19)+'<span>'+word+'</span>'
   }
   closeBtn.disabled=q<=.001
 }
 function breathe(now){
   if(!open||reduce)return
   airID=requestAnimationFrame(breathe)
   if(document.hidden||frame.closest('[inert]')||now-lastPaint<38||!rects.length)return
   clock+=Math.min(.085,(now-lastPaint)*.001);lastPaint=now
   if(!artist&&window.PassAir)artist=window.PassAir(cv)
   if(artist)artist.frame(cam.i,cam.q,clock,rects,mouse[0]*innerWidth*.5+innerWidth*.5,mouse[1]*innerHeight*.5+innerHeight*.5)
   else air.clearRect(0,0,cv.width,cv.height)
   if(cam.q<.22){
     const {x:px,y:py,w:pw,h:ph}=rects[0]
     inkFlight(air,clock,{px,py,pw,ph,w:innerWidth,h:innerHeight,low:cam.q*2.3})
   }
 }
 let settle,gliding=false
 function freeze(){
   clearTimeout(settle)
   cancelAnimationFrame(anim);anim=0;gliding=false;aim=cam.q
   if(activeWalk){activeWalk=false;controls();arm()}
 }
 function complete(){
   if(cam.q<3.99999||!open)return
   freeze()
   window.Shore?.arrive(cam.i,portrait)
 }
 function travel(sequence,flow=false){
   freeze();activeWalk=flow;controls()
   function start(){
     if(!sequence.length){freeze();complete();return}
     const {to,ms,i=cam.i,u=0,v=0,places=false}=sequence.shift()
     cam.i=i;cam.places=places
     const old={...cam},then=performance.now()
     function step(now){
       if(!open)return
       const f=ms&&!reduce?clamp((now-then)/ms,0,1):1
       const g=flow?.195*f+.805*smooth(f):smooth(f)
       cam.q=lerp(old.q,to,g);cam.sweep=lerp(old.sweep,0,g);cam.u=lerp(old.u,u,g);cam.v=lerp(old.v,v,g)
       render()
       if(f<1)anim=requestAnimationFrame(step);else start()
     }
     step(then)
   }
   start()
 }
 function toDepth(j,place={}){
   const to=clamp(j,0,4)
   preload(cam.i)
   travel([{to,u:place.u,v:place.v,ms:Math.min(3800,700+Math.abs(cam.q-to)*745)}])
 }
 function city(n){
   const hash=['tour','walk','street','bridge'][n]||'tour'
   location.assign('city/index.html'+(silent?'':'?sound=1')+'#'+hash)
 }
 function flow(){
   if(activeWalk){freeze();settleAtRest();return}
   if(cam.i===4&&cam.q<.12&&location.hash!=='#walk/4/0')return city(0)
   const route=[]
   preload(cam.i)
   // Each segment retains a little velocity at its endpoints. Lengthen the
   // moment at eye level; do not cut or hold on any of the four places.
   for(let to=Math.floor(cam.q)+1;to<=4;to++){
     const part=Math.min(1,to-cam.q)
     route.push({to,ms:part*[0,3330,3850,4490,3440][to]})
   }
   if(!route.length)route.push({to:4,ms:350})
   travel(route,true)
 }
 function goto(j,point){
   const i=clamp(j,0,6),list=[]
   preload(i)
   if(i!==cam.i&&cam.q>.01)list.push({to:0,ms:Math.min(1750,700*cam.q)})
   list.push({i,to:1,ms:cam.q<=.01?1570:1240,places:!!point,u:point?point[0]-WALKS[i].crop[0]:0,v:point?point[1]-.49:0})
   travel(list)
 }
 function wide(){cam.q<.02?goto(cam.i):toDepth(0)}
 function nearest(x,y){
   const r=rects[0]
   return WALKS.map(w=>mapPoint(r,w.focus[0])).reduce((best,[u,v],i)=>{
     const dist=Math.hypot(x-u,(y-v)*.65)
     return dist<best.dist?{i,dist}:best
   },{dist:Infinity}).i
 }
 function nudge(d,x,y,eraHint){
   if(!d)return
   if(!gliding)freeze()
   if(cam.q===0&&d<0&&cam.sweep){toDepth(0);return}
   if(cam.q===0&&aim<.01&&d>0){
     cam.i=eraHint??nearest(x,y);preload(cam.i)
   }
   cam.places=false
   if(Math.sign(d)!==Math.sign(aim-cam.q))aim=cam.q
   aim=clamp(aim+d,0,4)
   settleAtRest()
   // Keep one frame loop across a whole trackpad gesture. New events
   // update its destination without resetting the elapsed time.
   if(gliding)return
   gliding=true
   let last=performance.now()
   function follow(t){
     // The timestamp shared by a frame can precede this event.
     const k=reduce?1:1-Math.exp(-clamp(t-last,0,72)/79)
     last=t;cam.q=lerp(cam.q,aim,k)
     cam.u*=1-.18*k;cam.v*=1-.18*k;cam.sweep*=1-.19*k
     if(Math.abs(aim-cam.q)<.0025)cam.q=aim
     render()
     if(aim===cam.q){anim=0;gliding=false;controls();complete()}else anim=requestAnimationFrame(follow)
   }
   follow(last)
 }
 function settleAtRest(){
   clearTimeout(settle)
   settle=setTimeout(()=>{
     if(!open||activeWalk||fingers.size||world.inert)return
     const f=aim%1,m=Math.floor(aim)
     // Do not make people rest on a double exposure. Preserve the shallow
     // part of a dolly move so a quiet single wheel notch still has a result.
     if(m===3&&f>.32){
       // The last transition exposes real content. Finish opening it or
       // draw the sheet back so the reader never looks active while inert.
       travel([{to:f>=.5?4:3,ms:490}])
     }else if(f>.329&&f<.719){
       const mark=m+(f>=.476?.85:.295)
       travel([{to:mark,ms:reduce?0:425}])
     }
   },270)
 }
 const zoom=(factor,x=innerWidth/2,y=innerHeight*.5,click=false)=>click?toDepth(factor>1?Math.floor(cam.q+.15)+1:Math.ceil(cam.q-.15)-1):nudge(Math.log(factor),x,y)
 function move(dx,dy){
   freeze()
   if(cam.q===0&&innerWidth>1.18*innerHeight){
     cam.sweep=clamp(cam.sweep+Math.abs(dx)/innerWidth*1.74,0,.79)
     rects[0]=view(0)
   }
   const r=rects[stage]
   if(!r)return
   const tx=framing(stage)
   const side=innerWidth/r.w*.5+.009,edge=innerHeight/r.h*.5+.009
   cam.u=clamp(cam.u-dx/r.w,side-tx,1-tx-side)
   const ty=stage===3&&skinny()?.45:.49
   cam.v=clamp(cam.v-dy/r.h,edge-ty,1-edge-ty)
   if(cam.q===0){rects[0]=view(0);cam.i=nearest(innerWidth/2,innerHeight*.52)}
   render()
 }


 let lastPointer,drag=false,lock=false
 const gesture=()=>{
   if(!fingers.size)return null
   const [a,b=a]=fingers.values()
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 function wire(){
   frame.onpointerdown=e=>{
     if(e.button!==0)return
     const stop=activeWalk
     freeze()
     if(stop)settleAtRest()
     if(!fingers.size){drag=false;lock=stop}
     fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
     if(fingers.size>1)drag=true
     lastPointer=gesture()
   }
   window.addEventListener('pointermove',e=>{
     if(!open||world.inert)return
     if(!fingers.has(e.pointerId)){
       if(!reduce&&e.pointerType==='mouse'&&!anim){
          mouse=[e.clientX*2/innerWidth-1,e.clientY*2/innerHeight-1]
          arm()
       }
       return
     }
     fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
     const pt=gesture(),dx=pt.x-lastPointer.x,dy=pt.y-lastPointer.y
     if(!drag&&Math.hypot(dx,dy)<5)return
     drag=true
     try{frame.setPointerCapture(e.pointerId)}catch{}
     if(pt.d&&lastPointer.d)nudge(Math.log(pt.d/lastPointer.d)*1.45,pt.x,pt.y)
     else if(e.pointerType!=='mouse'&&Math.abs(dy)>Math.abs(dx)*1.28)nudge(-dy*2.65/innerHeight,pt.x,pt.y)
     else move(dx,dy)
     lastPointer=pt
   })
   const up=e=>{if(fingers.delete(e.pointerId)){lastPointer=gesture();if(!lastPointer&&drag)settleAtRest()}}
   for(const ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,up)
   frame.addEventListener('click',e=>{
     if(e.detail&&(drag||lock)){e.stopImmediatePropagation();drag=lock=false;return}
     if(e.target.closest('button'))return
     if(cam.places){cam.places=false;render();return}
     if(cam.q<.13)goto(nearest(e.clientX,e.clientY))
     else toDepth(Math.min(4,Math.floor(cam.q+.15)+1))
   },true)
   frame.addEventListener('wheel',e=>{
     e.preventDefault()
     if(!e.ctrlKey&&(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)))move(-(e.deltaX||e.deltaY),0)
     else {
       const marker=e.target.closest('.far')
       nudge(clamp(-e.deltaY*(e.ctrlKey?.009:e.deltaMode?.056:.0021),-.41,.41),e.clientX,e.clientY,marker?fars.indexOf(marker):undefined)
     }
   },{passive:false})
   window.addEventListener('resize',arm)
   window.addEventListener('keydown',e=>{
     if(!open||world.inert||e.metaKey||e.altKey||e.ctrlKey||e.target.closest('input,textarea'))return
     if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();flow()}
     if(e.key==='ArrowUp'||e.key==='ArrowDown'){
       e.preventDefault()
       const sign=e.key==='ArrowUp'?1:-1
       toDepth(sign>0?Math.floor(cam.q+.16)+1:Math.ceil(cam.q-.16)-1)
     }
   })
   // The distance bar can be scrubbed in either direction.
   const track=bar.querySelector('.trackpad')
   const seek=e=>{
     const r=track.getBoundingClientRect()
     cam.q=4*clamp((e.clientX-r.left)/r.width,0,1)
     cam.places=false;cam.u=cam.v=0;render()
   }
   track.onpointerdown=e=>{freeze();track.setPointerCapture(e.pointerId);seek(e)}
   track.onpointermove=e=>{if(track.hasPointerCapture(e.pointerId))seek(e)}
   track.onpointerup=e=>{seek(e);toDepth(Math.round(cam.q))}
 }
 function init(){
    cinema=PassageRenderer(land,arm)
    air=cv.getContext('2d')
    for(const a of AGES){
      const el=make('button','far','<span>'+['先秦','秦汉','魏晋','隋唐','两宋','元代','明清'][a.i]+'</span><i></i><em></em>')
      el.title=a.name+' · '+WALKS[a.i].name;el.dataset.do='era:'+a.i
      el.onpointerenter=el.onfocus=()=>{cinema.load(WALKS[a.i].keys[1])}
      fars.push(el);marks.append(el)
    }
    detail=make('div','anchorage');marks.append(detail)
    routePin=make('button','route-point','<i></i><span></span>');routePin.onclick=()=>toDepth(Math.min(4,Math.round(cam.q)+1));marks.append(routePin)
    chapter=make('div','eyeline hud','<div></div><button class="step-aside"></button>')
    phrase=chapter.firstChild;extra=chapter.lastChild;world.append(chapter)
    const dx=make('div','atlas-dates',AGES.map(a=>'<button class="tick" data-do="era:'+a.i+'" title="'+a.date+' · '+WALKS[a.i].lane+'"><b></b>'+a.name+'</button>').join(''))
    bar.replaceChildren()
    const controls=make('div','walk-controls hud',
      '<button class="follow-path"></button><div class="voyage-rail"><div class="trackpad"></div><div class="footprints"></div></div><div class="walk-buttons"><button class="ports" title="同代作品">'+icon('atlas')+'<span>沿岸</span></button>'+btn('minus','minus','退一步','',true)+btn('plus','add','近一步','',true)+'</div>')
    bar.append(dx,controls)
    const hint=make('div','footnote hud',(coarse?'上滑走近　·　左右环顾':'滚轮走近　·　拖动环顾'))
    world.append(hint)
    steps=$('.footprints');continueBtn=$('.follow-path');closeBtn=$('#ruler [data-do=minus]');browse=$('.ports')
    continueBtn.onclick=flow
    browse.onclick=()=>{freeze();cam.places=!cam.places;render()}
    world.append(make('div','top-matte'))
    ready=true;cinema.load('scroll');wire();render();breathe(performance.now())
    setTimeout(()=>{if(open&&cam.q===0)preload(cam.i)},690)
 }
 function restore(c){
    freeze()
    Object.assign(cam,home(),c?.q!=null?c:home())
    if(cam.q>0)preload(cam.i)
    aim=cam.q;stage=-1;render()
 }
 function locate(id){
   let i=keyByLocation(id),point
   if(i===-1){
     i=SHORES.findIndex((row,i)=>i===DB[id].era&&row.some(s=>s[0]===id))
     if(i===-1)i=SHORES.findIndex(row=>row.some(s=>s[0]===id))
     if(i===-1)return goto(DB[id].era)
     point=SHORES[i].find(e=>e[0]===id).slice(1)
   }
   goto(i,point)
 }
 return {
   init,goto,wide,freeze,zoom,locate,flow,toDepth,snapshot:snap,overview:home,restore,
   get current(){return cam.i},
   get depth(){return cam.q},
   get running(){return activeWalk},
   back(){
     if(activeWalk){freeze();settleAtRest();return true}
     if(cam.places){cam.places=false;render();return true}
     if(cam.q>.001){toDepth(Math.ceil(cam.q-.01)-1);return true}
     if(cam.sweep||cam.u||cam.v){toDepth(0);return true}
     return false
   },
   fly(c){if(c?.q!=null)restore(c);else toDepth(0)},
   pause(paused){
     if(open===!paused)return
     open=!paused;cancelAnimationFrame(airID);fingers.clear()
     if(open){breathe(performance.now());arm()}
   },
   enter(id,done){freeze();done()}
 }
})()

