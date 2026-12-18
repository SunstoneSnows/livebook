// Pin an era with one hand and draw a second one beside it. Until release
// the lower river is still a usable map. Above it two real sightlines share
// time, lighting and the rendering pass used by a single visit.
window.ShanGather=function(container,world,signal,arrive){
 'use strict'
 const {abs,hypot,min,max,round}=Math
 const {eras}=ShanPlaces
 const clamp=x=>max(0,min(1,x)),soft=x=>clamp(x)**2*(3-2*clamp(x))
 const ribbon=document.createElement('div')
 ribbon.className='shan-ribbon shan-ink'
 ribbon.innerHTML='<svg aria-hidden="true"><path/><circle r="3.2"/><circle r="3.2"/></svg><span></span><span></span>'
 ribbon.hidden=true;container.append(ribbon)
 const [arc,start,end]=ribbon.firstChild.children
 const captions=ribbon.querySelectorAll('span')
 const fine=matchMedia('(pointer:fine)').matches
 const hint=document.createElement('small')
 hint.className='shan-fold-note shan-ink'
 hint.textContent='点一处入境　·　拖向另一朝代，折卷并看'
 hint.hidden=true
 container.append(hint)
 let pending=null,pair=null,ignore=0,shown=false
 function suggest(show,when){
   if(!shown&&show)shown=when
   hint.hidden=!!(!show||pending||pair||shown&&when-shown>(fine?9800:11800))
 }
 function reset(){
   if(pair){
     for(const b of pair.p.date.children)b.classList.remove('gathering')
     pair.p.fan=null
   }
   pending=pair=null
   ribbon.hidden=true
   container.classList.remove('dipping','joining')
 }
 function begin(e,p,available){
   if(pair?.joining)return true
   if(pending){reset();return false}
   if(!available||!p.entire||p.flight||e.button!==0)return false
   const b=e.target.closest('button[data-shan^="era:"]')
   const upper=e.target.closest('[data-shan="glance"]')
   const echo=e.target.closest('button[data-shan^="echo:"]')
   if(!b&&!upper&&!echo)return false
   const seen=upper&&(p.incline>.5?(p.inEcho&&ShanResonance.find(p.weft,p.period)||ShanCourse.scene(p.period,p.bank)):p.glimpse)
   const i=b?+b.dataset.shan.slice(4):echo?+echo.dataset.shan.slice(5):seen?.index
   if(!eras[i])return false
   const mark=seen||ShanResonance.find(p.weft,i)
   const source=(upper||echo)&&mark?{...mark}:ShanCourse.scene(i,1)
   pending={id:e.pointerId,x:e.clientX,y:e.clientY,i,p,source,echo:!!echo,fromName:!!b}
   return false
 }
 function centres(p){
   const box=container.getBoundingClientRect()
   return [...p.date.children].map(b=>{
     const r=b.getBoundingClientRect()
     return [r.x+r.width*.5-box.left,r.y-box.top]
   })
 }
 function aim(p,origin,target,bank,source,to){
   const tall=container.clientWidth/container.clientHeight<.98
   const a=source,b=to||ShanCourse.scene(target,bank)
   if(!pair){
     pair={start:performance.now(),p,origin,targets:[a,b],joined:0,opacity:0,last:-1e6}
     ribbon.hidden=false
     container.classList.add('dipping')
   }
   const hit=pair.targets[1]
   if(hit.site.id!==b.site.id||hit.index!==b.index){
     pair.targets[1]=b;pair.last=-1e6;pair.swap=performance.now()
   }
   layout(tall)
 }
 function layout(tall){
   const {p,origin,targets}=pair,target=targets[1].index
   const places=centres(p),[x,y]=places[origin],[u]=places[target]
   const h=y-min(41,abs(u-x)*.085+9)-6
   arc.setAttribute('d','M'+x+' '+(y-5)+' Q'+(.5*(x+u))+' '+h+' '+u+' '+(y-5))
   for(const [c,px] of [[start,x],[end,u]]){
     c.setAttribute('cx',px);c.setAttribute('cy',y-5)
   }
   for(const [j,b] of [...p.date.children].entries())b.classList.toggle('gathering',j===origin||j===target)
   ribbon.classList.toggle('vertical',tall)
   for(let j=0;j<2;j++){
     const s=pair.targets[j]
     captions[j].textContent=eras[s.index][1]+'　'+s.title
   }
 }
 function move(e){
   const q=pending
   if(!q||q.id!==e.pointerId)return false
   if(!q.moving){
     if(hypot(e.clientX-q.x,e.clientY-q.y)<9)return false
     q.moving=true
     container.setPointerCapture(q.id)
   }
   const box=container.getBoundingClientRect(),v=(e.clientY-box.y)/box.height
   const x=e.clientX-box.x,places=centres(q.p)
   let best=Infinity,k=0
   for(const [i,[u]] of places.entries())if(abs(u-x)<best){best=abs(u-x);k=i}
   // Stay on the names to compare central views. Reach up into the
   // landscape to pick the mountain, the street, or the water instead.
   // As the first lens opens the lettering can move under the hand.
   // A horizontal drag stays on its original row even during reflow.
   const onRow=q.fromName&&abs(e.clientY-q.y)<12
   const bank=onRow||v>=(places[k][1]-23)/box.height?1:ShanCourse.bankAt(q.p,v,pair?.targets[1].bank)
   const trace=q.echo&&v>=places[k][1]/box.height&&ShanResonance.find(q.p.weft,k)
   if(k===q.i&&(trace||q.source.bank===bank)||x<0||x>box.width||v<.04||v>1){
     if(pair){reset();pending=q}
   }else aim(q.p,q.i,k,bank,q.source,trace)
   return true
 }
 function drop(e){
   const q=pending
   if(!q||q.id!==e.pointerId)return false
   pending=null
   if(!q.moving)return false
   ignore=performance.now()+215
   if(e.type==='pointerup'&&pair){
     pair.joining=performance.now()
     container.classList.add('joining')
   }else reset()
   return true
 }
 function draw(now,dpr,t){
   const {p,targets,joining}=pair
   const tall=p.width/p.height<.98
   const progress=joining?(reduce?1:soft((now-joining)/970)):0
   const opacity=reduce?1:soft((now-pair.start)/397)
   // Both eyes use the final pane aspect. During the unfurling match
   // the wider upper spread by widening the horizontal field of view.
   const fraction=(tall?.53:.48)+(tall?.47:.52)*progress
   p.fan={fraction,tall,opacity,progress}
   const density=min(1,1430/max(p.width,p.height))
   const w=round(density*p.width/(tall?1:2))
   const h=round(density*p.height/(tall?2:1))
   if(pair.w!==w||pair.h!==h||joining||now-pair.last>=83){
     if(pair.w!==w||pair.h!==h)layout(tall)
     pair.w=w;pair.h=h;pair.last=now
     for(const [i,sight] of targets.entries()){
       const {eye}=arrive(sight,p)
       if(i)pair.ear=eye
       const view=world.pose(eye,tall?0:i*w,w,h,dpr*density)
       view.frameFraction=fraction
       if(tall)view.bottom=i?0:h
       const lens=world.vision.camera
       lens.projectionMatrix.elements[0]*=fraction
       lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert()
       world.render(t,0,view,{ridge:true,diptych:tall?'rows':'columns',force:true,moving:true,hush:0})
     }
   }
   return tall?1:0
 }
 function settle(now){
   if(!pair?.joining||(!reduce&&now-pair.joining<970))return
   const targets=pair.targets
   reset()
   return targets
 }
 function hush(e){
   if(e.detail&&performance.now()<ignore&&e.target.closest('[data-shan^="era:"],[data-shan^="echo:"],[data-shan="glance"]')){e.stopImmediatePropagation();e.preventDefault()}
 }
 container.addEventListener('click',hush,{capture:true,signal})
 return {begin,move,drop,draw,reset,settle,suggest,get active(){return !!pair},get busy(){return !!pair?.joining},get ear(){return pair?.ear}}
}
