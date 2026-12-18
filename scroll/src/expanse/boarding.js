// The far flotilla and the smaller boats between the banks share the
// landscape clock. An observer follows one hull, independently in each fold.
window.ShanBoarding=function(world){
 'use strict'
 const {sin,cos,atan2,hypot,min,max,PI}=Math
 const {ramp}=world.land,{camera}=world.vision
 const fleet=[...world.vessels.fleet,...(world.decor?.fleet||[])]
 const ray=new THREE.Raycaster(),sphere=new THREE.Sphere()
 const index=new WeakMap()
 fleet.forEach((a,i)=>index.set(a.hull,i))
 const wrap=a=>atan2(sin(a),cos(a))
 const mix=(a,b,t)=>a+(b-a)*t
 function name(p){return fleet[p.at.craft]?.root.name}
 function landing(p){return fleet[p.at.craft]?.landing?.root.userData.access}
 function embark(p,id,t){
   const i=fleet.findIndex(a=>a.landing?.root.userData.access===id)
   if(i>=0)return pose(p,i,t,2.6)
 }
 function pick(p,u,v,t,dpr){
   if(p.at.hand||p.at.piece||p.incline>.75&&v<.477)return
   world.pose(p.at,p.left,p.width,p.height,dpr,p.incline)
   // A previous draw may have been for the other half of a fold, with
   // a different scale. Restore just the vessels, including each oar.
   world.vessels.update(t,0,p.at,camera)
   world.decor?.vessels(t,p.at)
   const h=p.height/dpr,w=p.width/dpr,far=p.at.span>440
   const x=2*u-1,y=1-2*v,margin=far?1.6:3
   const surfaces=[]
   ray.setFromCamera({x,y},camera)
   for(const a of fleet){
     if(!a.root.visible)continue
     const length=a.L*a.root.scale.x/(a.base||1)
     const pixels=2*camera.position.distanceTo(a.root.position)/(h*camera.projectionMatrix.elements[5])
     sphere.center.copy(a.root.position);sphere.radius=length+pixels*margin
     if(!ray.ray.intersectsSphere(sphere))continue
     a.hull.updateWorldMatrix(true,true)
     a.hull.traverseVisible(m=>{
       if(!m.isMesh||m.material.visible===false||m.userData.noTouch)return
       surfaces.push(m)
     })
   }
   if(!surfaces.length)return
   // A broad box around the rigging also encloses banks and inscriptions.
   // Require a real triangle. Neither the wake nor the reflection counts.
   function hit(x,y){
     ray.setFromCamera({x,y},camera)
     const near=ray.intersectObjects(surfaces,false).find(h=>h.point.y>-.025)
     if(!near)return
     const stop=world.pick(x,y)
     if(stop&&stop.craft==null&&camera.position.distanceTo(stop)<near.distance-.025)return
     // Close-range crew members and their rigging are only built when
     // approached. Their parent hull is the stable point of reference.
     for(let o=near.object;o;o=o.parent)if(index.has(o))return index.get(o)
   }
   return hit(x,y)??hit(x,y-2*margin/h)??hit(x,y+2*margin/h)??hit(x-2*margin/w,y)??hit(x+2*margin/w,y)
 }
 // x and z as fractions of the length, eye height, heading relative to
 // the hull, pitch, then the height to centre in the broadside view.
 // Heights on scaled merchant models use their native model units.
 const seats={
   canoe:[.064,.005,1.48,-1.56,-.14,.54],
   raft:[-.26,.038,1.67,-1.5,-.19,.31],
   oars:[-.30,.046,1.95,-1.46,-.27,1.04],
   reed:[-.13,.034,1.77,-1.48,-.16,.72],
   ferry:[.245,.06,2.42,1.5,-.19,2.52],
   junk:[.296,.056,3.05,1.62,-.16,7.67],
   sail:[-.05,.085,2.36,-1.51,-.16,4.52],
   canopy:[-.15,0,1.73,-1.66,-.08,1],
   fishing:[.276,-.034,1.62,1.66,-.13,.8]
 }
 function scale(boat){return boat.kind==='sail'?boat.L/15.2:boat.base||1}
 function broad(p,boat){
   const tall=boat.kind==='sail'||boat.kind==='junk'
   return max(6.5,boat.L*max(tall?1.025:.92,1.22/max(.56,p.width/p.height)))
 }
 function board(boat,span){return ramp(max(6,boat.L*.78),2.75,span)}
 function attach(a,pos){
   const boat=fleet[a.craft],[u,v,h]=seats[boat.kind]
   if(a.keel!=null)a.yaw+=wrap(pos.yaw-a.keel)
   a.keel=pos.yaw
   const f=board(boat,a.span)
   a.x=pos.x;a.z=pos.z;a.onDeck=f
   if(f){
     const reach=world.frame(a).reach
     a.x+=f*(boat.L*(u*cos(pos.yaw)+v*sin(pos.yaw))-reach*sin(a.yaw))
     a.z+=f*(boat.L*(v*cos(pos.yaw)-u*sin(pos.yaw))-reach*cos(a.yaw))
     a.deckY=pos.y+h*scale(boat)
   }else delete a.deckY
 }
 function pose(p,i,t,span){
   const boat=fleet[i],pos=boat.course(t)
   const [,,,direction,angle,height]=seats[boat.kind]
   const angleOff=direction>0?.21:-.21
   const beam=p.goal.craft===i&&Number.isFinite(p.goal.beam)?p.goal.beam:angleOff+(cos(pos.yaw+angleOff-p.at.yaw)<0?PI:0)
   const side=pos.yaw+beam
   const a={craft:i,beam,span,x:pos.x,z:pos.z,yaw:side,pitch:0,seat:0}
   const {reach,tilt,eyeY}=world.frame(a),f=board(boat,span)
   a.pitch=mix(tilt-atan2(eyeY-height*scale(boat),reach)-.025,angle,f)
   a.yaw+=wrap(pos.yaw+direction-side)*f
   attach(a,pos)
   return a
 }
 function approach(p,i,t){
   const boat=fleet[i],wide=broad(p,boat)
   boat.embark?.(t)
   const pos=boat.course(t)
   const near=p.at.span<=wide*1.16&&hypot(pos.x-p.at.x,pos.z-p.at.z)<wide&&!(p.at.craft===i&&p.at.onDeck>.9)
   return pose(p,i,t,near?2.6:wide)
 }
 function closing(p,a,from,i,t,span,wide){
   // Translating in proportion to log zoom loses the outermost boats
   // beyond the edge of the painting. Tie the gap to visible metres.
   const to=pose(p,i,t,span)
   const f=1-max(0,min(1,(span-wide)/(from.span-wide)))**1.48
   a.x=mix(from.x,to.x,f);a.z=mix(from.z,to.z,f)
   a.yaw=from.yaw+wrap(to.yaw-from.yaw)*f
   a.pitch=mix(from.pitch,to.pitch,f);a.span=span
 }
 function release(p){
   if(p.latch?.ship!=null)p.latch=null
   if(p.goal.craft==null)return
   for(const a of [p.goal,p.at]){delete a.craft;delete a.keel;delete a.beam}
   delete p.goal.onDeck;delete p.goal.deckY
 }
 function zoom(p,k,aim,t,dpr){
   const a=p.goal,next=max(1.18,a.span*k)
   let i=a.craft
   if(i!=null&&k>1&&next>broad(p,fleet[i])*1.09){release(p);return false}
   if(i==null){
     if(!aim||k>=1||p.at.span<2.72)return false
     const [u,v]=aim,now=performance.now(),l=p.latch
     const same=l&&now-l.time<(l.ship!=null?1800:460)&&hypot((u-l.u)*p.width,(v-l.v)*p.height)<31*dpr
     if(same)i=l.ship
     else i=pick(p,u,v,t,dpr)
     if(i==null)return false
     if(!same){
       fleet[i].embark?.(t)
       p.latch={ship:i,from:{...a},time:now,u,v}
     }
     p.latch.time=now
     p.chosen='';p.choice=null
     const wide=broad(p,fleet[i])
     if(next>wide){
       closing(p,a,p.latch.from,i,t,next,wide)
       return true
     }
   }
   const to=pose(p,i,t,next)
   if(a.craft===i){
     // Keep a turn of the head when changing distance in either direction.
     const previous=pose(p,i,t,a.span)
     to.yaw+=wrap(a.yaw-previous.yaw)
     to.pitch+=a.pitch-previous.pitch
     attach(to,fleet[i].course(t))
   }
   p.latch=null;Object.assign(a,to)
   return true
 }
 function follow(p,t){
   const a=p.goal
   if(a.craft!=null)attach(a,fleet[a.craft].course(t))
 }
 function restore(p,t){
   const i=p.at.craft
   if(i==null)return
   const boat=Number.isInteger(i)&&fleet[i]
   if(p.ride){
     for(const a of [p.at,p.goal]){delete a.craft;delete a.keel;delete a.beam}
     return
   }
   if(!boat||boat.embark?.(t,p.at.x)===false){
     release(p)
     delete p.at.onDeck;delete p.at.deckY
     return
   }
   const pos=boat.course(t)
   for(const a of [p.at,p.goal]){
     if(!Number.isFinite(a.keel))a.keel=pos.yaw
     if(!Number.isFinite(a.beam))a.beam=pose(p,i,t,a.span).beam
     attach(a,pos)
   }
 }
 function sync(p,t){
   const a=p.at,b=p.goal
   if(p.flight||b.craft==null){
     if(a.craft!=null){delete a.craft;delete a.keel;delete a.beam}
     const from=p.flight?.from
     if(from&&b.craft!=null&&!b.onDeck&&from.span>1.3*b.span&&p.flight.peak<=from.span){
       closing(p,a,from,b.craft,t,a.span,b.span)
     }
     return
   }
   if(a.craft!==b.craft){
     if(hypot(a.x-b.x,a.z-b.z,a.span-b.span)>.18+.08*b.span)return
     a.craft=b.craft
   }
   a.keel=b.keel;a.beam=b.beam
   attach(a,fleet[b.craft].course(t))
 }
 return {name,landing,embark,pick,approach,zoom,follow,sync,release,restore}
}
