// The Three Gorges are compressed into a single reach for two readers.
// Every distance below is a distance in the model, never a map scale.
window.ShanChannel=(()=>{
 'use strict'
 const {sin,cos,atan,abs,hypot,min,max}=Math
 function axis(z){return -112+12*sin((z+139)*.043)+4.3*sin(z*.079+.38)}
 function width(z){return 10.7+1.78*cos(z*.057-.83)+1.13*sin(.115*z)}
 function slope(z){return .516*cos((z+139)*.043)+.3397*cos(z*.079+.38)}
 function heading(z){return atan(slope(z))}
 const normal=n=>Math.atan2(sin(n),cos(n))
 const start=-235,end=-6
 function platform(z,t){
   const yaw=heading(z)
   return {x:axis(z),y:.023*sin(1.74*t+z*.02)+.009*sin(3.67*t),z,yaw,roll:.013*sin(t*.99+.4),pitch:.008*sin(t*1.54)}
 }
 function cruise(z){
   const u=(z-start)/(end-start)
   return 5.8+2.13*sin(Math.PI*u)**2+.51*sin(.074*z)
 }
 function along(m,distance){
   // Trapezoid rule along arc length. Time advances in metres on the
   // curved reach rather than in the arbitrary downstream coordinate.
   const a=hypot(1,slope(m)),b=hypot(1,slope(m+distance/a))
   return min(end,max(start,m+2*distance/(a+b)))
 }
 const ride={
   start,end,zone:'轻舟',speed:6.2,platform,offset:[.44,1.66,-1.14],
   // Lateral and longitudinal coordinates, relative to the keel, of
   // the companion's shoulders and the tip of the bow.
   sight:[[-.213,1.214],[0,3.43]],
   advance(ride,dt){return along(ride.m,dt*cruise(ride.m))},
   attach(ride,state,t){
     const b=platform(ride.m,t)
     // Keep the observer's angle relative to the deck. Looking a few
     // metres downstream instead would move a nearby face off a narrow
     // screen as the boat starts turning around a headland.
     const turn=b.yaw
     // A renewed crossing can start at a bend. Anchor its initial
     // bearing in the gunwale's frame too, including a direct bookmark.
     const was=Number.isFinite(state.channelYaw)?state.channelYaw:heading(start)
     state.yaw=normal(state.yaw+normal(turn-was))
     state.channelYaw=turn
     const [u,h,v]=this.offset,c=cos(b.yaw),s=sin(b.yaw),r=state.span*.959
     state.x=b.x+c*u+s*v-r*sin(state.yaw)
     state.z=b.z-s*u+c*v-r*cos(state.yaw)
     state.onDeck=1;state.deckY=b.y+h
   }
 }
 const sites=['kuimen','tarn','baidi','skiff','balcony']
 // A straight interpolation of the look-at point can put the visitor
 // through a headland during a turn. Carry the actual eye down the river,
 // retaining lateral offsets only near the two viewpoints.
 function transit(world,flight,a,b){
   const left=world.frame(a),right=world.frame(b)
   const {eyeZ:z0,eyeX:x0,eyeY:y0}=left,{eyeZ:z1,eyeX:x1,eyeY:y1}=right
   const dist=hypot(z1-z0,x1-x0,y1-y0)
   const offsetA=x0-axis(z0),offsetB=x1-axis(z1)
   const bend=max(0,min(1,(dist-11)/22))
   const turn=normal(b.yaw-a.yaw)
   const arc=Math.min(25,.128*dist)+.52*abs(turn)
   flight.peak=max(a.span,b.span,min(27,.33*dist))
   flight.duration=min(5490,1230+dist*17+abs(turn)*368+abs(Math.log(b.span/a.span))*201)
   flight.channel=(v,t)=>{
     const z=z0+(z1-z0)*t
     const hump=sin(Math.PI*t)
     const decay=1-bend*min(1,hump*1.62)**2
     const through=axis(z)+(offsetA*(1-t)+offsetB*t)*decay
     const x=through*bend+(x0+(x1-x0)*t)*(1-bend)
     // At the crest look just past the headland, then find the subject.
     const course=heading(z)+((z1-z0)>=0?Math.PI:0)
     const middle=a.yaw+turn*.5
     const tilt=normal(course-middle)*min(1,abs(z1-z0)/58)
     v.yaw=normal(v.yaw+tilt*hump*hump)
     v.pitch-=min(.318,arc*.029)*hump
     v.lift=0
     const {reach}=world.frame(v)
     v.x=x-reach*sin(v.yaw)
     v.z=z-reach*cos(v.yaw)
     const clear=world.frame(v).eyeY
     const target=y0+(y1-y0)*t+arc*hump
     // The true floor at the terrace is discontinuous at the parapet.
     // Keep that edge for walking. Fly over it in a single smooth arc.
     v.lift=target-clear
   }
 }
 function setLevel(state,key){
   const level=key?.startsWith('至于夏水')?2:key?.startsWith('空谷')?3:
     key?.startsWith('素湍')||key?.startsWith('悬泉')?1:0
   state.gorgeSeason=level
   state.rise=Number(level===2)
   state.chill=Number(level===3)
   state.clearStream=Number(level===1)
 }
 function stage(T,root,land){
   const hull=new T.Group()
   root.add(hull)
   hull.name='轻舟过峡'
   hull.userData.access='skiff'
   let model
   return {update(t,dt,near,camera,hush,riding,view){
     const boarded=riding?.id==='skiff'
     const m=boarded?riding.m:start
     const pos=platform(m,t)
     const d=hypot(view.x-pos.x,view.z-pos.z)
     hull.visible=d<130+view.span*.7&&view.span<285&&view.rise<.03
     if(!hull.visible)return
     if(!model&&window.ShanSkiff)model=ShanSkiff(T,hull,land)
     hull.position.set(pos.x-root.position.x,pos.y,pos.z-root.position.z)
     hull.rotation.set(pos.pitch,pos.yaw,pos.roll,'YXZ')
     model?.update(t,dt,boarded&&!riding.still?cruise(m):0,view,m,boarded?riding:null)
   }}
 }
 return {sites,transit,axis,width,slope,heading,ride,cruise,along,platform,setLevel,stage}
})()
