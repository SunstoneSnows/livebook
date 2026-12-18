// A verse, a street name or a passage in a source can be drawn out over
// the living country. Keep its original context and lend it another eye.
// Tapping retains the normal action. Vertical motion in a book still reads.
window.ShanBeside=function(container,world,signal,placePose){
 'use strict'
 const {max,min,abs,hypot,round}=Math
 const step=t=>{const u=max(0,min(1,t));return u*u*(3-2*u)}
 const selector='[data-cue][data-shan^="look:"],button[data-shan^="spot:"],button[data-shan^="witness:"]'
 const seal=document.createElement('span')
 seal.className='shan-lent-name'
 seal.setAttribute('aria-hidden','true')
 seal.hidden=true
 container.append(seal)
 let hand=null,ignore=null,aborted=null
 function cancel(){
   if(hand?.eye&&!hand.joining){
     aborted={pointer:hand.pointer,button:hand.button}
   }
   reset()
 }
 function reset(){
   if(hand){
     hand.button.classList.remove('lifted-line')
     hand.p.el.classList.remove('offering')
     hand=null
   }
   seal.hidden=true
 }
 function identify(node,p){
   if(!node||!p||p.entire||p.flight||!p.el.contains(node)||p.leaf)return
   const [kind,id]=node.dataset.shan.split(':')
   const place=ShanPlaces.lookup[id]
   if(!place)return
   const cue=kind==='look'?ShanRead.cues[p.reading]?.find(c=>c.key===node.dataset.cue):null
   if(kind==='look'&&!cue)return
   return {id,cue,place}
 }
 function begin(e,p,allowed){
   // Suppress only the click belonging to a completed drag. A fresh
   // contact must never inherit the previous contact's suppression.
   ignore=null
   if(e.pointerId===aborted?.pointer)aborted=null
   if(hand?.joining)return true
   if(hand){reset();return false}
   if(e.button!==0||!e.isPrimary||!allowed||e.defaultPrevented)return false
   const button=e.target.closest(selector)
   const subject=identify(button,p)
   if(!subject)return false
   const {clientX:x,clientY:y}=e
   hand={...subject,p,button,pointer:e.pointerId,x,y,startX:x,startY:y,reading:!!button.closest('.shan-scroll')}
   return false
 }
 function take(h){
   if(h.eye)return
   h.eye=placePose(h.place,h.cue,h.p)
   h.ride=ShanMotion.begin(h.id)
   h.begin=performance.now()
   seal.textContent=h.place.name
   seal.hidden=false
   h.button.classList.add('lifted-line')
   h.p.el.classList.add('offering')
   container.setPointerCapture(h.pointer)
 }
 function move(e){
   if(e.pointerId===aborted?.pointer)return true
   const h=hand
   if(!h||h.joining||h.pointer!==e.pointerId)return false
   if(!h.button.isConnected||h.p.flight){reset();return false}
   h.x=e.clientX;h.y=e.clientY
   const dx=h.x-h.startX,dy=h.y-h.startY
   if(!h.eye){
     // The browser owns a scrolling paragraph. Do not steal a slow
     // vertical swipe, or a second contact that is about to pinch.
     if(h.reading&&abs(dy)>7&&abs(dy)>.79*abs(dx)){reset();return false}
     if(hypot(dx,dy)<(e.pointerType==='touch'?15:10))return false
     take(h)
   }
   const {left,top,width,height}=container.getBoundingClientRect()
   const threshold=max(43,min(98,width*.115))
   h.xp=max(.03,min(.97,(h.x-left)/width))
   h.yp=max(.035,min(.965,1-(h.y-top)/height))
   const distance=h.reading?abs(dx):hypot(dx,dy)
   h.amount=step(distance/threshold)
   h.open=distance>=threshold&&h.x>=left&&h.y>=top&&h.x<=left+width&&h.y<=top+height
   if(h.reading){
     // On a tall sheet the paper covers the lower half. Float the eye
     // above the type, clear of the travelling thumb and its shadow.
     if(width/height<.98){
       h.xp=.5+.32*(h.xp-.5);h.yp=.728+.051*(h.yp-.5)
     }else if(h.xp<.55)h.xp=.55
   }
   seal.style.left=max(46,min(width-46,h.xp*width))+'px'
   seal.style.top=max(39,min(height-19,(1-h.yp)*height-34))+'px'
   seal.classList.toggle('land',h.open)
   e.preventDefault()
   return true
 }
 function drop(e){
   if(e.pointerId===aborted?.pointer){
     ignore={until:performance.now()+475,button:aborted.button}
     aborted=null
     return true
   }
   if(!hand||hand.joining||hand.pointer!==e.pointerId)return false
   if(!hand.eye){reset();return false}
   ignore={until:performance.now()+475,button:hand.button}
   if(e.type==='pointerup'&&hand.open){
     hand.joining=performance.now()
     seal.hidden=true
   }else reset()
   return true
 }
 function draw(p,time,dpr,t){
   const h=hand
   if(!h?.eye||p!==h.p)return
   const opening=h.joining?(reduce?1:step((time-h.joining)/622)):0
   const opacity=h.amount*(reduce?1:step((time-h.begin)/225))
   const tall=p.width/p.height<.98
   const scale=min(1,1540/max(p.width,p.height))
   const w=round(p.width*scale/(tall?1:2)),height=round(p.height*scale/(tall?2:1))
   if(h.ride)ShanMotion.attach(h.ride,h.eye,t)
   if(h.w!==w||h.h!==height||opening>0||time-h.last>65){
     h.w=w;h.h=height;h.last=time
     const view=world.pose(h.eye,0,w,height,dpr*scale)
     world.render(t,0,view,{ridge:true,ride:h.ride,force:true,moving:true,hush:h.cue?.hush?1:0})
   }
   return {x:h.xp,y:h.yp,opacity,opening}
 }
 // Crop the original eye continuously into its exact final half. The
 // centre of the original scene stays on the left (top in portrait)
 // while the borrowed viewpoint spreads across the opposite half.
 function narrow(p,view,dpr){
   const u=view.beside?.opening
   if(!u)return
   const tall=p.width/p.height<.98
   const camera=world.vision.camera
   const from=camera.projectionMatrix.clone()
   world.pose(p.at,0,tall?p.width:round(p.width/2),tall?round(p.height/2):p.height,dpr)
   const to=camera.projectionMatrix.elements
   if(tall){to[5]*=.5;to[9]=to[9]*.5-.5}
   else {to[0]*=.5;to[8]=to[8]*.5+.5}
   for(const k of [0,5,8,9])to[k]=from.elements[k]+(to[k]-from.elements[k])*u
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 }
 function settle(now){
   if(!hand?.joining||(!reduce&&now-hand.joining<622))return
   const {p,eye,id,cue,ride,button}=hand
   reset()
   return {p,eye,id,cue,ride,button}
 }
 function hush(e){
   if(!ignore||performance.now()>ignore.until||!e.detail)return
   if(ignore.button.contains(e.target)||e.target===container){
     e.stopImmediatePropagation();e.preventDefault();ignore=null
   }
 }
 function alternative(e,p){
   const subject=identify(e.target.closest(selector),p)
   if(!subject)return
   const {id,cue,place}=subject
   return {p,id,cue,button:e.target.closest(selector),eye:placePose(place,cue,p),ride:ShanMotion.begin(id)}
 }
 container.addEventListener('click',hush,{capture:true,signal})
 return {begin,move,drop,draw,narrow,settle,alternative,cancel,reset,get active(){return !!hand?.eye},get busy(){return !!hand?.joining}}
}
