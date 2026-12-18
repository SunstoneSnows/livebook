// Motion in metres. The eyes turn independently of the feet. A street is
// a continuous ground feature, with no mandatory entrance, exit or stops.
window.ShanFoot=function(world){
 'use strict'
 const {sin,cos,atan2,hypot,max,min,abs,exp,PI}=Math
 const clamp=(a,l,h)=>max(l,min(a,h)),wrap=a=>atan2(sin(a),cos(a))
 const streets=[]
 function street(points){
   const parts=[]
   let length=0
   for(let j=1;j<points.length;j++){
     const [x,z]=points[j-1],[a,b]=points[j]
     const size=hypot(a-x,b-z)
     parts.push({x,z,size,ux:(a-x)/size,uz:(b-z)/size,from:length})
     length+=size
   }
   function point(d){
     d=clamp(d,0,length)
     const s=parts.find(s=>s.from+s.size>=d)||parts.at(-1)
     return {x:s.x+s.ux*(d-s.from),z:s.z+s.uz*(d-s.from)}
   }
   streets.push({parts,length,point})
 }
 street([[1336,42],[1336,18],[1336,8],[1336,-4.1]])
 street([[-141,243.75],[-77.7,243.75]])
 street([[318,-1],[376,27],[400,27],[400,4.12],[397.1,4.12],[397.1,0],
   [422.9,0],[422.9,4.12],[420,4.12],[420,15.28],[451,13],[471.9,13],[471.9,-1]])
 function nearby(pos){
   const {eyeX:x,eyeZ:z}=world.frame(pos)
   let closest=null,d=1.85
   for(const way of streets)for(const s of way.parts){
     const f=clamp((x-s.x)*s.ux+(z-s.z)*s.uz,0,s.size)
     const dist=hypot(x-s.x-s.ux*f,z-s.z-s.uz*f)
     const dot=-s.ux*sin(pos.yaw)-s.uz*cos(pos.yaw)
     const cost=dist+(1-abs(dot))*.55
     if(cost>d||abs(dot)<.61)continue
     d=cost
     closest={way,d:s.from+f,sign:Math.sign(dot)}
   }
   return closest
 }
 function can(a){
   if(a.hand||a.onDeck||a.span>6.5||a.span<2.43||a.seat)return false
   const {eyeX,eyeZ}=world.frame(a)
   return world.ground(eyeX,eyeZ)>.18
 }
 function start(a){
   if(!can(a))return null
   return {course:nearby(a),steps:0,age:0,pace:0,lean:0,look:0,travel:0}
 }
 function aim(a,x,z,r){
   a.x=x-sin(a.yaw)*r;a.z=z-cos(a.yaw)*r
 }
 // Substeps keep a fast swipe or long tap from going through a shop wall.
 // Resolve each axis independently so a traveller brushes past a corner.
 function move(a,x,z){
   const {eyeX,eyeZ,reach}=world.frame(a)
   const [dx,dz]=[x-eyeX,z-eyeZ]
   let ex=eyeX,ez=eyeZ
   const count=max(1,Math.ceil(hypot(dx,dz)/.145))
   let h=world.ground(ex,ez)
   function free(u,v){
     if(world.blocks(u,v)&&!world.blocks(ex,ez))return false
     const g=world.ground(u,v)
     if(h>.42&&g<.06||abs(g-h)>.48)return false
     h=g;return true
   }
   for(let i=0;i<count;i++){
     const u=ex+dx/count,v=ez+dz/count
     if(free(u,v)){ex=u;ez=v}
     else if(free(u,ez))ex=u
     else if(free(ex,v))ez=v
     else break
   }
   aim(a,ex,ez,reach)
   return hypot(ex-eyeX,ez-eyeZ)
 }
 function tick(s,a,dt){
   s.age+=dt
   s.pace+=(1.97-s.pace)*(1-exp(-dt*6))
   const stride=s.pace*dt
   const {eyeX:x,eyeZ:z,reach}=world.frame(a)
   let u=x-stride*sin(a.yaw),v=z-stride*cos(a.yaw)
   if(s.course){
     const c=s.course,{way,sign}=c
     const q=way.point(c.d)
     const off=hypot(q.x-x,q.z-z)
     const next=clamp(c.d+sign*stride/(1+off*2.8),0,way.length)
     const point=way.point(next)
     const k=min(1,stride/max(.04,hypot(point.x-x,point.z-z)))
     u=x+(point.x-x)*k;v=z+(point.z-z)*k
     const back=way.point(next-sign*.98),before=way.point(next+sign*1.38)
     const heading=atan2(back.x-before.x,back.z-before.z)
     a.yaw+=wrap(heading+s.look-a.yaw)*(1-exp(-dt*5.4))
     const slope=atan2(world.ground(before.x,before.z)-world.ground(back.x,back.z),2.36)
     a.pitch+=(.047+s.lean+slope*.64-a.pitch)*(1-exp(-dt*3.5))
     aim(a,x,z,reach)
     c.d=next
   }
   const travelled=move(a,u,v)
   s.travel+=travelled
   if(s.course&&travelled<stride*.04&&s.age>.35)s.course=null
   return cadence(s,x,z)
 }
 function cadence(s,x,z){
   const steps=Math.floor(s.travel/.81)
   if(steps!==s.steps){
     s.steps=steps
     return [steps%2?-.18:.18,abs(z)<2.32&&abs(x-410)<12.4]
   }
 }
 function steer(s,a,dx,dy){
   if(!s.course)return false
   const {eyeX,eyeZ,reach}=world.frame(a)
   const look=clamp(s.look+dx,-PI,PI),lean=clamp(s.lean+dy,-.7,.77)
   a.yaw+=look-s.look;a.pitch+=lean-s.lean
   aim(a,eyeX,eyeZ,reach)
   s.look=look;s.lean=lean
   return true
 }

 // The ink follows the thumb; it never takes a hit.
 // The landscape still owns taps and two-finger zoom. Hold elsewhere to follow a path.
 function stepPad(container){
  const ink=document.createElement('div')
  ink.className='step-pad shan-ink'
  ink.setAttribute('aria-hidden','true')
  ink.innerHTML=`<svg viewBox="-56 -56 112 112" fill="currentColor">
    <g class="step-orbit">
      <path d="M-8-44C-27-42-41-29-44-10C-41-32-27-44-8-44Z
        M-44 8C-42 27-29 41-10 44C-32 41-44 27-44 8Z
        M8 44C27 42 41 29 44 10C41 32 27 44 8 44Z
        M44-8C42-27 29-41 10-44C32-41 44-27 44-8Z"/>
      <path d="M-5-39Q-1-44 0-51Q1-44 5-39L0-41Z"/>
      <path d="M-3 41L0 49 3 41 0 42ZM41-3L49 0 41 3 42 0ZM-41-3L-49 0-41 3-42 0Z"/>
    </g>
    <circle r="3"/>
    <g class="step-bearing"><path d="M-17-44 Q0-53 17-44 Q0-49-17-44M-4-47 0-55 4-47Z"/></g>
    <g class="step-tip"><circle r="12" fill="#173331" fill-opacity=".38" stroke="currentColor" stroke-width="1.3"/><circle r="6"/></g>
  </svg><span>轻推移步</span>`
  container.append(ink)
  const tip=ink.querySelector('.step-tip'),bearing=ink.querySelector('.step-bearing')
  let taught=false
  ink.addEventListener('animationend',()=>ink.classList.remove('step-guide'),{once:true})
  function hint(ready){
    if(!ready){ink.classList.remove('step-guide');return}
    if(taught)return
    taught=true
    ink.classList.add('step-guide')
  }
  function offer(c,e,rect){
    const x=e.clientX-rect.left,y=e.clientY-rect.top
    // Keep the system back edge, bottom controls and the central view clear.
    if(x<19||x>Math.min(rect.width*.42,195)||y<rect.height*.54||y>rect.height-69)return
    c.step={id:e.pointerId,x,y,dx:0,dz:0,steps:0,travel:0,moving:false}
  }
  // Resting a thumb before pushing must not start an automatic walk.
  function rest(c){
    const s=c.step
    if(s.ready)return
    s.ready=true;c.move=true;taught=true
    ink.style.left=s.x+'px';ink.style.top=s.y+'px'
    ink.classList.remove('step-guide')
    ink.classList.add('step-active')
    tip.removeAttribute('transform')
    bearing.style.opacity=0
  }
  function push(c,e){
    const s=c.step,x=e.clientX-c.startX,y=e.clientY-c.startY,d=Math.hypot(x,y)
    if(!s.moving){
      if(d<7)return false
      rest(c)
      s.moving=true
    }
    // A radial dead zone keeps the centre still. Diagonals share the same
    // speed limit as a straight step; the first few pixels are for edging.
    const k=Math.min(1,Math.max(0,(d-6)/35)),gain=k*(.42+.58*k)/(d||1)
    s.dx=x*gain;s.dz=y*gain
    const radius=Math.min(34,d)/(d||1)
    tip.setAttribute('transform','translate('+x*radius+' '+y*radius+')')
    bearing.setAttribute('transform','rotate('+Math.atan2(x,-y)*180/Math.PI+')')
    bearing.style.opacity=String(Math.min(1,k*3))
    return true
  }
  function stop(c){
    if(!c.step)return
    if(c.step.ready){
      ink.classList.remove('step-active')
      c.p.el.classList.remove('strolling')
    }
    c.step=null
  }
  return {hint,offer,rest,push,stop,get needsHint(){return !taught||ink.classList.contains('step-guide')}}
 }
 return {start,tick,move,can,steer,nearby,cadence,stepPad}
}
