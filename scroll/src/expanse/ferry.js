// 江渚小驿 · a small working boat on the quiet side of the river.
// The backwater, landing and boatman belong to the imagined landscape.
window.ShanFerry=function ShanFerry(T,scene,land,landing){
 'use strict'
 const {sin,cos,PI,atan2,hypot,min,max,acos}=Math,{ramp}=land
 const tau=2*PI,vec=()=>new T.Vector3(),both=[-1,1]
 const {batch,group}=ShanBrush(T,scene,883)
 const root=group(scene,'小驿 · 归渡'),boat=group(root,'苇篷舟'),hull=group(boat,'舷板')
 const dark=0x38261f,wood=0x654330,oak=0x99613b,hemp=0xc49559,mat=0xc59e66,red=0x933620
 const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 // The short, bare jetty is the eastern landing in ShanHabitat. Follow
 // its actual triangle survey. The moored sampan lies on the other side.
 const berth=landing.z+5.54,bow=landing.x+2.57
 // A complete circuit leaves room for both the stern sweep and the shoal
 // at the foot of the Fuchun ridge. Move in arc length; the boat coasts to
 // a halt at the pier, then turns away while the first strokes take hold.
 const reach=new T.CatmullRomCurve3([
   [bow,berth],[bow-1.2,berth+.45],[880.4,berth+1.8],[876,75.9],[869,80.94],
   [859.7,80.12],[856.83,75.53],[862.4,71.72],[876,73.4],[883.5,74.32],
   [bow+4.032,73.7],[bow+5.6,71.6],[bow+4.032,berth+.2],[bow+1.36,berth-.13]
 ].map(([x,z])=>new T.Vector3(x,0,z)),true)
 reach.arcLengthDivisions=440
 const count=512
 let route
 const travel=55,wait=5,coast=5,period=travel+wait
 function run(s){return s<coast?s*s*(s/coast-0.5*(s/coast)**2)/coast:s-coast*.5}
 function course(t,out){
   const time=(t+period-3)%period,s=max(0,time-wait)
   const u=(s<travel*.5?run(s)/(travel-coast):1-run(travel-s)/(travel-coast))*count
   const i=Math.floor(u)%count,a=route[i],b=route[i+1],k=u-Math.floor(u)
   out.x=a.x+(b.x-a.x)*k;out.z=a.z+(b.z-a.z)*k
   out.yaw=atan2(-((1-k)*a.dz+k*b.dz),(1-k)*a.dx+k*b.dx)
   out.speed=ramp(0,coast,min(s,travel-s))
 }
 const pinX=-2.66,pinY=.934,pinZ=-.36
 function makeBoat(){
   // Take the chord through the bow and stern, not the tangent at a
   // single point. This keeps the stern clear of the pier on departure.
   route=reach.getSpacedPoints(count)
   for(let i=0;i<=count;i++){
     const from=route[(i+count-13)%count],to=route[(i+13)%count]
     route[i].dx=to.x-from.x;route[i].dz=to.z-from.z
   }
   const f=batch()
   function chine(u,s,v){
     const x=u*2-1
     return [x*(2.89+.38*v),-.27+.719*v+.3*x**4+.114*x**5,s*(.534+.24*v)*(1-.78*x**4-.094*x**5)]
   }
   for(const s of both){
     for(let j=0;j<5;j++)f.cloth(30,1,(u,v)=>chine(u,s,(j+v)/5),[dark,wood,0x774830,wood,0x815132][j])
     f.cord(seq(28,u=>chine(u,s,1)),.049,dark)
     f.cord(seq(28,u=>chine(u,s,.876)),.017,hemp)
   }
   for(const u of [0,1])f.plane(chine(u,1,0),chine(u,-1,0),chine(u,-1,1),chine(u,1,1),wood)
   f.cloth(30,1,(u,v)=>chine(u,2*v-1,0),dark)
   for(let j=0;j<7;j++)f.cloth(26,1,(u,v)=>chine(u,2*(j+v)/7-1,.792),j%2?0x855736:oak)
   // An arched reed mat, dark stitched edge and exposed bamboo ribs.
   const arch=(u,v,r=0)=>[-.95+2.36*u,.421+(1.09+r-.044*sin(PI*u))*sin(v*PI),(.734+r)*cos(v*PI)]
   f.cloth(18,18,(u,v)=>arch(u,v),mat,(u,v,i,j)=>.75+.17*(i%3===0)+.085*sin(j*1.8))
   for(let i=0;i<=4;i++){
     f.cord(seq(18,v=>arch(i/4,v,.006)),.024,i%4?wood:dark)
     f.cord(seq(14,v=>arch(i/4,v,-.024)),.025,hemp)
   }
   for(let i=1;i<25;i++)f.cord(seq(6,u=>arch(u,i/25,.006)),.006,i%3?0x9a703f:0xe0c58e,.006,3)
   for(const s of both)f.box(.23,.449,s*.723,2.49,.112,.078,dark)
   f.box(.41,.45,0,.32,.072,1.42,wood)
   f.box(pinX,.513,0,.169,.08,1.07,dark)
   f.branch([pinX,.515,pinZ],[pinX,pinY,pinZ],.057,wood,.043,8)
   for(let i=0;i<5;i++)f.oval(pinX,.743+.026*i,pinZ,.072,.018,.072,hemp,7)
   // A pair of covered baskets under the front lip of the awning.
   for(const s of both){
     const x=1.61+.11*s,z=s*.308
     f.rings([[x,.31,z,.21],[x,.643,z,.277],[x,.687,z,.248],[x,.694,z,0]],mat,14)
     for(let j=0;j<3;j++)f.rings([[x,.36+.14*j,z,.229+.024*j],[x,.384+.14*j,z,.232+.024*j]],wood,14)
     f.oval(x,.68,z,.238,.058,.23,s>0?red:hemp)
     f.cord(seq(11,u=>[x,.675+.205*sin(u*PI),z+.244*cos(u*PI)]),.013,dark)
   }
   f.finish('竹骨、舷板与行囊',hull)
   const scull=group(hull,'橹枕',pinX,pinY,pinZ),o=batch()
   o.branch([1.342,.671,0],[-2.39,-1.195,0],.027,oak,.049,9)
   o.oval(1.34,.67,0,.036,.036,.034,dark)
   o.cloth(10,10,(u,v)=>{
     const d=1.38+v*1.27
     return [-d,-d*.5+.027*cos(u*tau),min(1,.29+3*v)*.138*sin(u*tau)]
   },wood)
   o.finish('橹叶',scull)
   const man=cityActor({T,era:3},{name:'船家',role:'sailor',seed:8437,detail:2,hat:'straw',
     pole:true,beard:true,color:0x855036,skirt:0x364441,trim:0x3b2721,sash:red,skin:0xb78058})
   hull.add(man.root)
   man.root.position.set(-1.69,.31,.048)
   man.root.rotation.y=PI
   const joints=man.mesh.skeleton.bones,chest=joints[1],head=joints[2],point=vec()
   // The wrists follow two points on the very same moving shaft. Solve
   // in chest space, so a shift of the shoulders never detaches a hand.
   function grip(s){
     const i=s===1?12:6,arm=joints[i],d=.981-.208*s
     point.set(d,d*.5,0).applyMatrix4(scull.matrixWorld)
     chest.worldToLocal(point).sub(arm.position)
     const a=.285,b=.328,bend=acos(min(.999,max(-.999,(point.lengthSq()-a*a-b*b)/(2*a*b))))
     const lift=atan2(hypot(point.x,point.z),-point.y)-atan2(b*sin(bend),a+b*cos(bend))
     arm.rotation.set(-lift,atan2(point.x,point.z),0,'YXZ')
     joints[i+1].rotation.set(-bend,0,0)
     joints[i+2].rotation.set(0,0,0)
   }
   const trail=makeWake()
   return (t,p,near)=>{
     const arc=stroke(t,p.speed)
     scull.rotation.set(.21*cos(2.27*t)*p.speed,arc,-.103*(1-p.speed),'YXZ')
     man.pose(t)
     // Brace on the boards. A flexed knee lowers the pelvis, not the foot.
     const knee=.155+.094*p.speed*(1+cos(2.27*t))
     joints[0].position.y=.075+.823*cos(knee)*cos(.129)
     for(const s of both){
       const leg=s===1?9:3
       joints[leg].rotation.set(-knee,0,s*.129,'ZXY')
       joints[leg+1].rotation.x=knee*2
       joints[leg+2].rotation.set(-knee,0,-s*.129,'XYZ')
     }
     chest.rotation.set(.185+.59*arc,.129*cos(t*2.27),-.017)
     head.rotation.set(.11+.054*cos(.7*t),-.49-.69*(1-p.speed)+.107*sin(t),.02)
     scull.updateWorldMatrix(true,false)
     grip(-1);grip(1)
     trail(t,near)
   }
 }
 const stroke=(t,speed)=>.165*sin(2.27*t)*speed
 function makeWake(){
   // Reconstruct the wake from earlier positions on the route. Ripples
   // stay where the blade touched the water, even as the stern turns.
   const b=batch(),q={},segments=28
   for(let j=0;j<7;j++)b.cloth(segments,1,(u,v)=>[0,0,0],j%2?0x334940:0xffefc4)
   const wash=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.52,
     side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
   const trace=b.finish('分水与橹痕',root,wash),points=trace.geometry.attributes.position
   trace.layers.set(3);trace.renderOrder=3;trace.frustumCulled=false
   points.setUsage(T.DynamicDrawUsage)
   return (t,near)=>{
     trace.visible=near
     if(!near)return
     const stride=segments+1
     for(let j=0;j<=segments;j++){
       const u=j/segments
       course(t-3.05*u,q)
       const a=cos(q.yaw),c=sin(q.yaw),thin=.09*sin(PI*u)*q.speed
       for(const s of both)for(let v=0;v<2;v++){
         const w=s*(.65+.95*u+thin*v)
         points.setXYZ(j+(s+1+v)*stride,q.x+1.88*a+c*w,.016,q.z-1.88*c+a*w)
       }
     }
     let k=4*stride
     for(let j=0;j<5;j++){
       const age=(t+.39*j)%1.95
       course(t-age,q)
       const a=cos(q.yaw),c=sin(q.yaw),turn=stroke(t-age,q.speed)
       const d=pinX-1.88*cos(turn),z=pinZ+1.88*sin(turn)
       const x=q.x+d*a+z*c,y=q.z-d*c+z*a
       for(let v=0;v<2;v++)for(let i=0;i<=segments;i++){
         const w=tau*i/segments+j,r=.151+.453*age+.041*v*sin(PI*age/1.95)*q.speed*(.65+.35*sin(3*w))
         points.setXYZ(k++,x+r*cos(w),.016,y+.8*r*sin(w))
       }
     }
     points.needsUpdate=true
   }
 }
 let row
 const pose={}
 function update(t,{x,z,span}){
   root.visible=span<424&&hypot(x-883,z-73)<max(165,min(340,1.29*span))
   if(!root.visible)return
   row??=makeBoat()
   course(t,pose)
   boat.position.set(pose.x,0,pose.z)
   boat.rotation.y=pose.yaw
   hull.position.y=.024*sin(1.62*t)
   hull.rotation.set(.027*cos(1.33*t),0,.011*sin(1.53*t))
   row(t,pose,span<112&&hypot(x-pose.x,z-pose.z)<93)
 }
 return {update}
}
