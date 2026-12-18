// A contemporary, imaginary mountain observatory. The drive pivots on a
// horizontal trunnion and turns as one unit with the fork. No named facility
// is depicted. Every reflector is a paraboloid with a prime-focus receiver.
window.ShanObservatory=function(T,root,land){
 const steps=window.ShanObservatory.prepare(T,root,land)
 let next
 do{next=steps.next()}while(!next.done)
 return next.value
}
window.ShanObservatory.prepare=function*(T,root,land){
 'use strict'
 const {PI,cos,sin,hypot,max}=Math,tau=PI*2
 const {batch,group,rand}=ShanBrush(T,root,1953)
 const ivory=0xf4eee0,frost=0xc4d4cf,steel=0x657c80,navy=0x283d41,coal=0x15292e,
       rust=0xad4129,orange=0xc95128,brass=0xb28c55,rock=0x827c65
 const decks=[],blocks=[],pivots=[]
 const near=group(root,'山巅值守')
 const terrain=(x,z)=>land.ground(x+root.position.x,z+root.position.z)-root.position.y
 const pier=batch(),trim=batch()
 const circle=(r,y,a)=>[r*cos(a),y,r*sin(a)]
 const tube=(b,x,y,z,w,h,c,n=16)=>b.rings([[x,y,z,w],[x,y+h,z,w],[x,y+h,z,.0001]],c,n)
 function pad(x,z,k){
   const y=x===0?0:terrain(x,z)+.5,radius=(x===0?13.7:6.8)*k
   decks.push({x,z,y,r:radius})
   blocks.push([x-3.8*k,x+3.8*k,z-3.8*k,z+3.8*k])
   // A tapered retaining wall follows the natural slope down below the
   // walking surface. Its bottom is sampled in terrain coordinates.
   pier.cloth(36,3,(a,t)=>{
     const r=radius+t*(x===0?2:3.3+1.4*cos(a*tau*5))
     const u=x+r*cos(a*tau),w=z+r*sin(a*tau)
     return [u,(y-.18)*(1-t)+t*(terrain(u,w)-.75),w]
   },rock,(a,t)=>.7+.21*(1-t)+.09*cos(a*tau*16))
   tube(pier,x,y-.24,z,radius+.075,.24,0xb6ab8c,36)
   const scale=(h,w)=>[x,y+h*k,z,w*k]
   pier.rings([scale(0,4.1),scale(.62,4.1),scale(.62,3.6),scale(3.96,2.91),
     scale(4.16,3.14),scale(4.5,3.14),scale(4.53,.02)],frost,24)
   tube(pier,x,y+4.49*k,z,3.05*k,.41*k,navy,24)
   if(x===0){
     // Concentric seams in the apron and a low perimeter rail. The open
     // section to the south is the start of a short walk down the ridge.
     for(const r of [6.2,9.8,13.22]){
       trim.cloth(72,1,(u,v)=>circle(r+.026*v,.006,u*tau),0x84785f)
     }
     for(let j=0;j<44;j++){
       const a=j*tau/44,b=(j+1)*tau/44
       if(j>=9&&j<12)continue
       trim.branch(circle(13.36,.02,a),circle(13.36,.96,a),.042,steel)
       if(j===8)trim.branch(circle(13.36,.02,b),circle(13.36,.96,b),.042,steel)
       for(const h of [.54,.97])trim.branch(circle(13.36,h,a),circle(13.36,h,b),.036,steel)
     }
     for(let i=0;i<22;i++){
       const a=tau*i/22
       trim.branch(circle(3.6,.62,a),circle(2.91,3.96,a),.027,steel)
     }
     trim.box(0,1.68,3.51,1.57,2.35,.34,navy)
     trim.box(0,1.68,3.695,1.41,2.18,.06,steel)
     trim.box(0,2.92,3.55,2.17,.107,1.02,ivory)
     trim.box(-.43,1.47,3.75,.071,.34,.06,coal)
     for(let j=0;j<3;j++)trim.box(0,.09+j*.18,4.48-j*.31,1.7,.18,.32,0x837b6c)
   }
   const az=group(root,'方位轴',x,y,z)
   az.scale.setScalar(k)
   const fork=batch()
   tube(fork,0,4.91,0,3.1,.48,ivory,20)
   for(const s of [-1,1]){
     const a=[s*3,11,0]
     for(const z of [-1.7,1.7]){
       fork.branch([s*1.75,5.21,z],a,.51,frost,.33,8)
       fork.branch([s*1.75,5.21,z],[s*2.63,8.7,-z*.42],.11,steel,.1)
     }
     fork.branch([0,11,0],[s*3.7,11,0],.52,navy,.52,12)
     fork.branch([s*3.71,11,0],[s*3.72,11,0],.4,rust,.01,12)
   }
   fork.finish('回转座',az)
   const elevation=group(az,'俯仰轴',0,11,0)
   pivots.push({az,elevation})
   const dish=batch(),ribs=batch()
   const r=10.6,f=9.62,base=1.87
   const surface=(u,v,d=0)=>circle(u,base+u*u/(4*f)+d,v)
   // Fine radial variation reads as fitted panels when the sun crosses
   // the rim. The opposite face is carried on two rings of triangulation.
   dish.cloth(48,7,(u,v)=>surface(.01+r*v,u*tau),ivory,
      (u,v,i,j)=>.84+.1*v+.04*cos(i*PI)+.019*sin(j*4))
   dish.rings([[0,base+r*r/(4*f)-.18,0,r],[0,base+r*r/(4*f),0,r+.03]],frost,48)
   tube(dish,0,.11,0,2.05,base-.08,steel)
   for(let j=0;j<4;j++){
     const a=PI*.25+j*PI/2
     dish.branch(surface(r*.909,a),circle(.41,base+f+.14,a),.088,navy,.057,7)
     dish.branch(surface(r*.926,a),surface(r*.926,a,.17),.166,frost)
   }
   tube(dish,0,base+f-.17,0,.49,.88,steel)
   tube(dish,0,base+f+.69,0,.51,.18,ivory)
   tube(dish,0,base+f+.88,0,.282,.27,brass)
   for(let j=0;j<12;j++)dish.branch(circle(1.74,.4,j*tau/12),surface(r,j*tau/12,-.11),.103,frost,.061)
   dish.finish('主反射面与接收机',elevation)
   if(x===0){
     for(let i=0;i<24;i++){
       const a=i*tau/24,b=(i+1)*tau/24
       for(const rho of [3.97,7.29,9.6]){
         const low=surface(rho,a,-.45),next=surface(rho,b,-.45)
         ribs.branch(low,next,.06,steel,.06,4)
         ribs.branch(low,surface(rho,a),.05,steel,.05,4)
         ribs.branch(low,surface(rho,b),.04,steel,.04,4)
       }
       for(let j=0;j<7;j++)ribs.branch(surface(r*j/7,a,.009),surface(r*(j+1)/7,a,.009),.013,0xb5b5a7,.013,4)
     }
     for(const r0 of [r*3/7,r*5/7])
       ribs.cloth(48,1,(u,v)=>surface(r0+.021*v,u*tau,.012),0xa4ada4)
     ribs.finish('环梁与面板接缝',elevation)
   }
 }
 pad(0,0,1);yield
 pad(-36,-3,.64);pad(27,-29,.55);yield
 pier.finish('山脊上的三座基台')
 // Leave the apron through its south gate. Two flights take up the
 // difference in height, then a narrow path follows the contour all
 // the way to the smaller western instrument.
 const trail=batch(),stairs=[],walk=[],tread=0xa8a28d
 function step(x,z,w,d,y){
   const low=terrain(x,z)-.78
   trail.box(x,(low+y-.1)*.5,z,w,y-.1-low,d,rock)
   trail.box(x,y-.057,z,w+.026,.114,d+.018,tread)
   stairs.push({x,z,w:w*.5,d:d*.5,y})
 }
 step(.9,13.6,1.8,.4,-.005)
 for(let i=0;i<15;i++)step(.9,13.8+(i+.5)*.31,1.8,.31,-.165*(i+1))
 step(.9,19.35,1.8,1.8,-2.475)
 for(let i=0;i<8;i++)step(-.32*(i+.5),19.35,.32,1.8,-2.475-.15*(i+1))
 function handrail(posts){
   for(const [x,h,z] of posts)trim.branch([x,h-.16,z],[x,h+.97,z],.035,steel)
   for(const y of [.54,.97])trim.cord(posts.map(([x,h,z])=>[x,h+y,z]),.031,steel)
 }
 for(const s of [-1,1]){
   const x=.9+s*.81,z=19.35+s*.81
   const flight=[circle(13.36,0,(s>0?9:12)*tau/44),...Array.from({length:6},(_,j)=>[x,-j*.495,13.8+j*.93])]
   if(s>0)flight.push([x,-2.475,z],[.09,-2.475,z])
   handrail([...flight,[-1.26,-3.075,z],[-2.51,-3.675,z]])
 }
 const ridge=new T.CatmullRomCurve3([
   [-2.56,19.35],[-4.1,19.35],[-10,20.8],[-15,21],[-22,19.6],
   [-28,16.3],[-35,12.5],[-39.4,6],[-39.78,2.7],[-38.54,.36]
 ].map(([x,z])=>new T.Vector3(x,0,z)))
 const points=ridge.getSpacedPoints(84)
 for(let i=0;i<points.length;i++){
   const {x,z}=points[i],prev=points[max(0,i-1)],next=points[Math.min(i+1,points.length-1)]
   const angle=Math.atan2(next.z-prev.z,next.x-prev.x)
   const dx=.79*sin(angle),dz=-.79*cos(angle)
   const base=max(terrain(x+dx,z+dz),terrain(x-dx,z-dz))+.076
   const y=i===0?-3.675:base+(decks[1].y-.02-base)*land.ramp(76,84,i)
   const left=[x-dx,y,z-dz],right=[x+dx,y,z+dz]
   const last=walk[i-1]
   const verge=s=>{
     const u=x+dx*1.38*s,v=z+dz*1.38*s
     return [u,terrain(u,v)-.31,v]
   }
   const inner=verge(-1),outer=verge(1)
   if(last){
     trail.plane(last.left,left,right,last.right,0x8e8873,.73+.04*cos(i*.95))
     // A battered stone verge tapers into the hillside.
     trail.plane(last.left,last.inner,inner,left,rock,.84)
     trail.plane(right,outer,last.outer,last.right,rock,.84)
   }
   walk.push({x,z,y,left,right,inner,outer})
 }
 // Broken groups of wind-pruned shrubs leave the antenna silhouettes clear.
 for(const [x,z,r,count] of [[3.4,20,1.1,8],[-5,22.2,1,6],[-11,17.8,1.6,11],
   [-16,24,2,13],[-19,26,1.6,7],[-24,14,2,9],[-29,19,1.3,7],[-31,12,1,6],
   [-36,18,2.1,10],[-39,15,1.8,8],[-42,5,1,4]]){
   for(let j=0;j<count;j++){
     const u=x+rand(-r,r),v=z+rand(-r,r)
     if(walk.some(p=>hypot(u-p.x,v-p.z)<1.65))continue
     const h=terrain(u,v),size=rand(.41,1.13)
     trail.oval(u,h,v,.73*size,.34*size,size*.49,0x556054,5,rand(-.44,.22))
     if(j%3===1)continue
     const stem=[u-.26*size,h+.97*size,v]
     trail.branch([u,h-.38,v],stem,.072,0x423f2d,.038,4)
     for(let k=0;k<4;k++){
       const a=k*2.4+j,q=size*(.27+.092*k)
       const tip=[stem[0]+q*cos(a),stem[1]+size*(.29-k*.194),v+q*sin(a)]
       trail.branch([u-.19*size,h+.42*size,v],tip,.036,0x403f28,.02,3)
       // Thin, offset fans break the contour rather than outlining balls.
       const [tx,ty,tz]=tip,tone=[0x708547,0x3a6244,0x365649,0x24463a][k]
       for(let l=0;l<17;l++){
         const dir=a+2.4*l,c=cos(dir),s=sin(dir)
         const w=rand(.07,.18)*size,r=rand(.25,.64)*size
         const top=ty+rand(-.07,.39)*size,mx=tx+.57*r*c,mz=tz+.57*r*s
         trail.plane([tx,ty-w,tz],[mx-s*w,(ty+top)*.5,mz+c*w],
           [tx+r*c,top,tz+r*s],[mx+s*w,ty+w*.37,mz-c*w],tone,rand(.48,1.33))
       }
     }
   }
 }
 yield
 const path=trail.finish('绕山西行 · 台阶与巡检道')
 for(let i=0;i<415;i++){
   const a=rand(0,tau),r=rand(14.6,21.2),x=r*cos(a),z=r*sin(a)
   if(z>10&&x> -3&&x<2.3||walk.some(p=>hypot(x-p.x,z-p.z)<1.21))continue
   const y=terrain(x,z),h=rand(.2,.84)
   const tint=[0x72814c,0x87965f,0xc6a667,0xcaaa56][i%4]
   for(const d of [-1,1]){
     const dx=rand(-.26,.22)
     trim.plane([x-.09,y-.12,z],[x+.09,y-.12,z],[x+dx+d*.12,y+h*.78,z+d*.1],[x+dx+d*.126,y+h,z+d*.16],tint)
   }
 }
 trim.finish('山径与栏杆',near)
 const heads=[]
 let gesture
 function worker(x,z,angle,jacket,point){
   const person=group(near,'观测员',x,0,z)
   person.rotation.y=angle
   const b=batch(),skin=0xbe7e58,boot=0x48382c
   for(const s of [-1,1]){
     const off=s===1?.125:0
     b.oval(.157*s,.064,.04+off,.081,.065,.167,boot,10)
     b.branch([.15*s,.1,off],[.128*s,.51,.053+off],.075,navy,.088,10)
     b.branch([.128*s,.51,.053+off],[.092*s,.91,.035],.092,navy,.113,10)
   }
   b.rings([[0,.797,0,.227,.155],[0,.895,0,.252,.176],[0,1.16,.017,.205,.16],
     [0,1.351,.024,.237,.142],[0,1.414,.03,.144,.117],[0,1.418,.03,.013]],jacket)
   b.oval(0,1.335,-.088,.216,.102,.157,jacket,12)
   b.branch([0,1.35,.043],[0,1.56,.063],.084,skin)
   const head=group(person,'循镜仰望',0,1.475,.046)
   heads.push(head)
   const face=batch()
   face.oval(0,.119,.026,.135,.167,.14,skin,16)
   face.oval(0,.162,-.013,.145,.148,.144,0x201e1a,16)
   face.oval(0,.103,.162,.022,.03,.023,skin,10)
   for(const s of [-1,1]){
     face.oval(s*.13,.101,.026,.022,.041,.027,skin,10)
     face.oval(s*.051,.122,.153,.013,.009,.009,coal,8)
   }
   face.oval(0,.249,.006,.171,.116,.177,ivory,16)
   face.oval(0,.204,.073,.174,.017,.206,ivory,14)
   face.oval(0,.205,.064,.177,.013,.214,brass,12)
   face.finish('仰首',head)
   for(const s of [-1,1]){
     const shoulder=[s*.211,1.321,.029],arm=point&&s>0
     const elbow=arm?[.32,1.53,.28]:[s*.283,1.036,.121]
     const hand=arm?[.41,1.755,.461]:point?[-.294,.824,.185]:[s*.157,1.182,.34]
     const sleeve=arm?batch():b
     sleeve.oval(...shoulder,.084,.102,.091,jacket,12)
     sleeve.branch(shoulder,elbow,.09,jacket,.078,10)
     sleeve.branch(elbow,hand,.078,jacket,.051,10)
     sleeve.oval(...elbow,.079,.076,.077,jacket,10)
     sleeve.oval(...hand,.052,.074,.056,skin,10)
     if(arm){
       sleeve.branch(hand,[.438,1.86,.538],.018,skin,.012,7)
       sleeve.oval(.38,1.774,.483,.028,.047,.029,skin,8)
       gesture=group(person,'指向天空',...shoulder)
       sleeve.finish('手臂',gesture).position.copy(gesture.position).negate()
     }
   }
   if(!point)b.box(0,1.188,.351,.351,.031,.214,coal)
   b.finish('防风衣',person)
   blocks.push([x-.17,x+.17,z-.15,z+.15])
 }
 worker(-4.6,7.1,2.57,orange,true)
 worker(-3.42,7.5,2.98,0x377375,false)
 // The exhibition model is built only as a visitor approaches the terrace.
 const cx=5.85,cz=6.5,edge=ShanObservatory.radius/ShanObservatory.scale
 const basin=group(near,'山巅展台')
 blocks.push([cx-edge,cx+edge,cz-edge,cz+edge])
 let relief
 function update(time,dt,close,camera,hush,ride,view){
   path.visible=!view||view.span<305
   basin.visible=!!(close&&view&&view.span<55)
   if(basin.visible){
     relief??=ShanObservatory.relief(T,basin,cx,cz)
     relief(time)
   }
   near.visible=close
   const bearing=-.69+.267*sin(time*.098),angle=.844+.107*sin(time*.14+.2)
   for(const {az,elevation} of pivots){
     az.rotation.y=bearing
     elevation.rotation.x=angle
     if(elevation.children[1])elevation.children[1].visible=close
   }
   if(close){
     const point=sin(time*.42)
     gesture.rotation.x=.099*point-.063
     gesture.rotation.y=.14*sin(time*.31)
     heads[0].rotation.x=-.412+.062*point
     heads[0].rotation.y=gesture.rotation.y*.7
     heads[1].rotation.x=-.113+.42*sin(time*.533)
     heads[1].rotation.y=.108*sin(time*.327+1)
   }
 }
 function floor(x,z){
   for(const p of decks)if(hypot(x-p.x,z-p.z)<p.r+.07)return p.y
   if(x>2||x< -41||z<-.5||z>23)return
   for(const p of stairs)if(Math.abs(x-p.x)<=p.w+.001&&Math.abs(z-p.z)<=p.d+.001)return p.y
   for(let i=1;i<walk.length;i++){
     const a=walk[i-1],b=walk[i],dx=b.x-a.x,dz=b.z-a.z
     const t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)
     if(t<-.14||t>1.14)continue
     if(hypot(x-a.x-dx*t,z-a.z-dz*t)<=.79)return a.y+(b.y-a.y)*Math.min(1,max(0,t))
   }
 }
 update(0,0,true)
 // Hold the following eye above the edge of the high terrace while
 // approaching the model. The actual ground falls away very quickly
 // beyond the retaining wall. Neither floor nor walking height changes.
 function clearance(x,z,margin){
   const d=hypot(x-cx,z-cz)
   if(d>=32||margin<=.484)return
   const ramp=t=>{const k=Math.min(1,max(0,t));return k*k*(3-2*k)}
   const approach=ramp((margin-1.48)/.58)*ramp((32-d)/9)
   // Only extend the virtual shelf out along the approach from the
   // south. The path on the far side leads to the observers on foot.
   const flank=ramp((z-cz)/max(.1,d*.85))*ramp((.74*d-Math.abs(x-cx))/(.36*d+.1))
   const cover=max(ramp((9-d)/3),approach*flank)*ramp((margin-.484)/.55)
   if(!cover)return
   const lip=1.72+1.16*ramp((d-4)/6)+3.1*ramp((d-13)/12)
   const y=floor(x,z)??terrain(x,z)
   return y+cover*max(0,lip-y)
 }
 return {update,floor,blocks,clearance}
}

// A physical relief on the terrace. The observer can get close to the
// suspension, or pull back far enough to see the depression around it.
// Coordinates inside the relief are metres before the common 1:208 scale.
// See art/观星.md for the references and the scope of the reconstruction.
ShanObservatory.radius=598
ShanObservatory.scale=208
ShanObservatory.relief=function(T,stage,x,z){
 'use strict'
 const {PI,sin,cos,sqrt,asin,hypot,max,min}=Math,tau=PI*2
 const {batch,group,rand,any,light}=ShanBrush(T,stage,20160925)
 const display=group(stage,'中国天眼 · 山地沙盘',x,.456,z)
 display.scale.setScalar(1/ShanObservatory.scale)
 const stone=batch(),frame=batch(),woods=batch(),hull=batch(),ridges=batch()
 const moon=0xe9eade,silver=0xbcc9cc,ink=0x163741,steel=0x66828d,red=0xc14625
 const ring=300-sqrt(300**2-250**2)
 const radial=(a,r,h)=>[r*cos(a),h,r*sin(a)]
 const ease=t=>{const k=min(1,max(0,t));return k*k*(3-2*k)}
 function disk(r,y,h,c){
   stone.rings([[0,y,0,r],[0,y+h,0,r],[0,y+h,0,.01]],c,84)
 }
 // A low slate plinth set well back from the edge of the footpath.
 disk(522,-95,20,ink)
 disk(507,-75,45,0x486064)
 disk(563,-31,19,0x233c40)
 disk(ShanObservatory.radius,-12,8,0x566768)
 // Tangencies are given in the paper’s local Cartesian frame (east,
 // north, height). Map the second axis to -z. Each of the three pairs
 // of cabin attachments takes cables from two *different* towers.
 const outlets=[
   [214.651,207.286,2.078,6.159],[286.840,-82.250,4.726,-4.462],
   [72.189,-289.536,4.295,-4.879],[-214.651,-207.286,-6.228,-1.862],
   [-286.840,82.250,-6.373,-1.280],[-72.189,289.536,1.501,6.324]
 ]
 const edge=ShanObservatory.radius,theta0=Math.atan2(-outlets[0][1],outlets[0][0])
 function hollow(a,r){
   const base=110+8*sin(4*a)+5*cos(7*a)
   const fold=12*sin(18*a+r*.011)+6*cos(43*a-r*.037)+5*cos(7*a+r*.15)
   const far=ease((.25-sin(a))*.96)
   const peak=36+far*81+(22+28*far)*sin(a*8-2)+24*cos(a*11+9)+21*sin(a*3+3)
   return base+ease((r-272)/99)*(peak+fold)+
     15*ease((r-305)/40)*cos(r*.06+a*5)-42*ease((r-387)/38)+
     ease((r-423)/75)*(57+38*cos(a*9+2)+26*sin(a*5+r*.03)+32*far)-24*ease((r-515)/51)
 }
 // Cut the inner lip just below the panels, so no patch of terrain
 // pokes through the spherical cap. A little path follows the contour.
 const slope=(u,v)=>{
   const r=246+(edge-246)*v,a=u*tau
   return radial(a,r,hollow(a,r))
 }
 const tone=(u,v)=>{
   const y=slope(u,v)[1]
   const n=hollow(u*tau-.014,246+v*(edge-246))-y
   const q=hollow(u*tau,246+v*(edge-246)-5)-y
   const slopeLight=(1+(n*sin(u*tau)-q*cos(u*tau))*.14)/sqrt(1+(n*n+q*q)/36)
   return (.92+.0035*(y-111)+.34*slopeLight)*rand(.83,1.12)
 }
 ridges.cloth(226,43,slope,(u,v)=>{
   if(v<.056)return 0x948971
   const a=u*tau
   const forest=sin(a*4+v*9)+.44*sin(a*18-v*19)+.37*sin(a*57+v*14)
   return forest>.7?0x8a9567:forest<-.41?0x395a54:0x61795b
 },tone)
 stone.cloth(226,1,(u,v)=>radial(u*tau,edge,v?hollow(u*tau,edge):-5),0x374c45,u=>.88+.07*sin(u*39))
 const track=a=>274+6*cos(a*5)
 ridges.cloth(144,1,(u,v)=>{
   const a=u*tau,r=track(a)+v*5.4
   return radial(a,r,hollow(a,r)+1)
 },0xb7b19a,(u,v)=>.74+v*.18+.21*cos(u*tau*4))
 // A handful of crowns catch light above the sculpted forest. Do not
 // plant on a tower footing, path, or at the cut edge of the model.
 for(let i=0;i<1130;i++){
   const a=rand(0,tau),r=rand(292,edge-8)
   if(r<325&&cos(6*(a-theta0))>.83)continue
   const [xx,y,zz]=radial(a,r,hollow(a,r))
   const w=rand(2.8,5.4),h=rand(4.2,7)
   const c=any([0x44705d,0x587961,0x6e8353,0x86965b,0x436357])
   woods.cloth(5,2,(u,v)=>[xx+w*sin(u*tau)*(v===.5?1:.15),y+h*(1.66*v-.92),zz+w*cos(u*tau)*(v===.5?.95:.16)],
     c,(u,v)=>(.56+.68*v)*(1+.14*cos(u*tau+2))*rand(.88,1.2))
 }
 stone.finish('洼地 · 地台',display)
 // A single mipmapped canopy texture can carry dappled sunlight over
 // the relief at any distance, without instancing a tree per metre.
 const size=128,bark=new Uint8Array(size*size*4)
 for(let i=0;i<bark.length;i+=4){
   const n=rand(.42,1)
   bark.set([255*n,228*n+27,209*n+46,255],i)
 }
 const grain=new T.DataTexture(bark,size,size)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.generateMipmaps=true
 grain.minFilter=T.LinearMipmapLinearFilter
 grain.magFilter=T.LinearFilter
 grain.needsUpdate=true
 const bank=ridges.finish('山势示意',display,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:grain}))
 const pos=bank.geometry.attributes.position,uv=new Float32Array(2*pos.count)
 for(let j=0;j<pos.count;j++){
   uv[2*j]=(pos.getX(j)+.27*pos.getY(j))/340
   uv[2*j+1]=(pos.getZ(j)-.17*pos.getY(j))/340
 }
 bank.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
 woods.finish('青山',display,light)
 // Keep the beam round and level. The fifty support bents follow the
 // irregular ground instead of flattening the terrain to fit the ring.
 for(let i=0;i<50;i++){
   const a=tau*i/50
   for(const d of [-.008,.008]){
     const high=radial(a+d,255,ring-3)
     frame.branch(radial(a+d,255,hollow(a+d,255)-2),high,.71,steel,.71,5)
   }
   frame.branch(radial(a-.008,255,hollow(a,255)),radial(a+.008,255,ring-3),.45,silver,.45,4)
 }
 for(const [r,h,w,c] of [[250,ring,4,moon],[250,ring-6,11,steel],[259,ring,1.8,silver]]){
   frame.cloth(150,1,(u,v)=>radial(u*tau,r+v*w,h),c)
 }
 for(let i=0;i<150;i++){
   const a=tau*i/150,b=tau*(i+1)/150
   for(const r of [253.6,260]){
     frame.branch(radial(a,r,ring),radial(b,r,ring-6),.35,silver,.35,4)
     frame.branch(radial(a,r,ring-6),radial(a,r,ring),.46,silver,.46,4)
   }
   frame.branch(radial(a,253.6,ring),radial(a,260,ring),.27,silver,.27,4)
   frame.branch(radial(a,250,ring+.1),radial(a,250,ring+1.2),.09,steel,.09,3)
   frame.branch(radial(a,250,ring+1.2),radial(b,250,ring+1.2),.09,steel,.09,3)
 }
 // The four feet sit at different elevations on the hillside. The top
 // platforms, unlike the footings, stay on one level. Cable outlets lie
 // just inside each platform's centre on the 600 metre pitch circle.
 const tips=[],spires=batch()
 for(const [x0,y0] of outlets){
   const a=Math.atan2(-y0,x0),top=270
   const [tx,,tz]=radial(a,300,top)
   const foot=k=>{
     const b=a+PI*(k/2+.25)
     const px=tx+14.4*cos(b),pz=tz+14.4*sin(b)
     const py=hollow(Math.atan2(pz,px),hypot(px,pz))
     return [px,py,pz]
   }
   const y=max(...[0,1,2,3].map(k=>foot(k)[1]))+.8
   const arm=(k,t)=>{
     const b=a+PI*(k/2+.25),r=3.2+11.2*(1-t)**1.7
     return [tx+r*cos(b),y+t*(top-y),tz+r*sin(b)]
   }
   for(let k=0;k<4;k++){
     const [xx,h,zz]=foot(k)
     spires.box(xx,(y+h)/2-1,zz,4.1,y-h+3,4.1,0x777e77)
     for(let j=0;j<10;j++){
       const p=arm(k,j/10),q=arm(k,(j+1)/10),r=arm(k+1,j/10)
       spires.branch(p,q,.67,(k%2?0x647e85:0x9bafb5),.64,5)
       spires.branch(p,r,.47,0x829ba1,.47,4)
       spires.branch(q,r,.45,0xa5b2ab,.45,4)
     }
   }
   spires.box(tx,top,tz,5.2,1.2,5.2,steel)
   spires.box(x0,top+1.55,-y0,2.42,1.85,2.42,moon)
   tips.push(new T.Vector3(x0,272,-y0))
 }
 spires.finish('六座支撑塔',display,light)
 frame.finish('圈梁和支柱',display)
 // A quasi-uniform spherical tessellation. The counts match the instrument
 // (4300 triangles plus 150 outer quadrilaterals); engineering node
 // coordinates and panel fittings are not represented.
 const rings=[6,13,19,25,32,38,44,50,56,62,68,74,80,85,91,96,102,107,112,117,122,126,131,135,140,144,150]
 const points=[],edges=[],shades=[]
 function panel(a,b,c,mask=1,tint=rand(.93,1.04)){
   points.push(...a,...b,...c)
   edges.push(1,0,0,0,1,0,0,0,1)
   for(let i=0;i<3;i++)shades.push(tint,mask)
 }
 let row=[[0,0,0]]
 for(let j=0;j<rings.length;j++){
   const n=rings[j],m=row.length,t=(j+1)/rings.length*asin(244/300)
   const next=Array.from({length:n},(_,i)=>radial(i*tau/n,300*sin(t),300*(1-cos(t))))
   let l=0,r=0
   if(!j)for(let i=0;i<n;i++)panel(row[0],next[(i+1)%n],next[i])
   else while(l<m||r<n){
     if((l+.5)*n<(r+.5)*m){
       panel(row[l%m],row[(l+1)%m],next[r%n]);l++
     }else {
       panel(row[l%m],next[(r+1)%n],next[r%n]);r++
     }
   }
   row=next
 }
 for(let i=0;i<150;i++){
   const a=row[i],b=row[(i+1)%150],c=radial(i*tau/150,250,ring),d=radial((i+1)*tau/150,250,ring)
   const shade=rand(.93,1.04)
   panel(a,b,c,0,shade);panel(d,c,b,0,shade)
 }
 const shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(points,3))
 shell.setAttribute('edge',new T.Float32BufferAttribute(edges,3))
 shell.setAttribute('panelTone',new T.Float32BufferAttribute(shades,2))
 // The working patch is the 300 m aperture. Project each node radially
 // onto the working paraboloid, with f chosen to meet the spherical rim.
 // A warm wash identifies this nearly imperceptible shape change in the
 // study model. It is not light being emitted by the real telescope.
 const direction=new T.Vector3(0,1,0)
 const parabola=75*(1+sqrt(.75))
 const mirror=new T.ShaderMaterial({
   uniforms:{axis:{value:direction},focus:{value:parabola}},
   side:T.DoubleSide,
   vertexShader:`
     attribute vec3 edge;
     attribute vec2 panelTone;
     varying vec3 vBary;
     varying vec3 vPaint;
     varying float vRim;
     uniform vec3 axis;
     uniform float focus;
     void main(){
       vec3 n=normalize(vec3(0.,300.,0.)-position);
       float q=clamp(dot(n,axis),0.,1.);
       float rad=300.;
       if(q>.8660254)rad=600./(q+sqrt(q*q+(300./focus)*(1.-q*q)));
       vec3 p=vec3(0.,300.,0.)-n*rad;
       vBary=edge;
       vRim=panelTone.y;
       float activeArea=smoothstep(.859,.874,q);
       vec3 sun=normalize(vec3(-.68,.92,-.7));
       float light=.68+.34*dot(n,sun);
       vec3 incident=normalize((modelViewMatrix*vec4(p,1.)).xyz);
       vec3 spec=reflect(incident,normalize(normalMatrix*n));
       vec3 lightDir=normalize(normalMatrix*sun);
       float silver=.095*pow(max(0.,dot(spec,lightDir)),6.)+.31*pow(max(0.,dot(spec,lightDir)),70.);
       vec3 tint=mix(vec3(.39,.55,.64),vec3(.89,.75,.49),activeArea*.72);
       vPaint=(tint*light+silver*vec3(1.,.92,.78))*panelTone.x;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`
     varying vec3 vBary;
     varying vec3 vPaint;
     varying float vRim;
     void main(){
       vec3 f=max(fwidth(vBary),vec3(.0001));
       vec3 e=smoothstep(vec3(.0),f*.82,vBary);
       float seam=1.-min(mix(1.,e.x,vRim),min(e.y,e.z));
       float fade=1.-smoothstep(.20,.61,max(f.x,max(f.y,f.z)));
       gl_FragColor=vec4(vPaint*(1.-.31*seam*fade),1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 const surface=new T.Mesh(shell,mirror)
 surface.name='球冠 · 跟踪时局部调形'
 display.add(surface)
 const cabin=group(display,'馈源舱')
 hull.rings([[0,-3.5,0,3.8],[0,-2.3,0,5.9],[0,-1.8,0,6.5],[0,1.5,0,6.5],[0,2.6,0,5.1],[0,3.5,0,1.4],[0,3.5,0,.02]],moon,24)
 hull.rings([[0,.37,0,6.54],[0,1.41,0,6.54]],red,24)
 hull.rings([[0,3.51,0,1.58],[0,3.59,0,1.44],[0,3.59,0,.01]],silver,12)
 for(let i=0;i<12;i++){
   const a=tau*i/12
   hull.cord([radial(a,1.46,3.51),radial(a,5.06,2.63),radial(a,6.49,1.56)],.066,steel)
 }
 hull.rings([[0,-3.53,0,3.91],[0,-3.53,0,.01]],ink,16)
 // Draw the six catenaries in one call. A shallow parabolic
 // approximation is sufficient here; no load is inferred from it.
 const N=16,shaft=new T.BufferGeometry(),cables=[],triangles=[]
 const xyz=new T.BufferAttribute(new Float32Array(6*(N+1)*4*3),3).setUsage(T.DynamicDrawUsage)
 for(let k=0;k<6;k++){
   const [,,u,v]=outlets[k]
   const hook=new T.Vector3(u,.246,-v)
   hull.branch(radial(Math.atan2(-v,u),4,3.19),hook.toArray(),.21,red)
   hull.oval(...hook.toArray(),.32,.32,.32,steel,6)
   cables.push(hook)
   const start=k*(N+1)*4
   for(let i=0;i<N;i++)for(let j=0;j<4;j++){
     const a=start+i*4+j,b=start+i*4+(j+1)%4
     triangles.push(a,b,b+4,a,b+4,a+4)
   }
 }
 shaft.setAttribute('position',xyz)
 shaft.setIndex(triangles)
 shaft.boundingSphere=new T.Sphere(new T.Vector3(0,206,0),320)
 const suspension=new T.Mesh(shaft,new T.MeshBasicMaterial({color:0x324955,side:T.DoubleSide}))
 suspension.name='六根驱动索'
 display.add(suspension)
 hull.finish('舱罩',cabin)
 const up=new T.Vector3(0,1,0),end=new T.Vector3(),along=new T.Vector3()
 const radius=.32,angle=PI/9
 return time=>{
   // Constant zenith distance, modelled on the circular traverse in
   // Zhao & Wang (2023) §5.1. The motion is sped up for viewing.
   const a=time*.143-1.07
   direction.set(-sin(angle)*cos(a),cos(angle),sin(angle)*sin(a))
   cabin.position.copy(direction).multiplyScalar(parabola-300)
   cabin.position.y+=300
   cabin.quaternion.setFromUnitVectors(up,direction)
   for(let k=0;k<6;k++){
     const tip=tips[k]
     end.copy(cables[k]).applyQuaternion(cabin.quaternion).add(cabin.position)
     along.subVectors(tip,end)
     const horizontal=hypot(along.x,along.z)
     const sag=horizontal*horizontal*11.72*9.81/(8*150000)
     const ux=radius*along.z/horizontal,uz=-radius*along.x/horizontal
     for(let j=0;j<=N;j++){
       const t=j/N,u=end.x+t*along.x,v=end.z+t*along.z
       const h=end.y+t*along.y-4*t*(1-t)*sag,index=4*(k*(N+1)+j)
       xyz.setXYZ(index,u+ux,h,v+uz)
       xyz.setXYZ(index+1,u,h+radius,v)
       xyz.setXYZ(index+2,u-ux,h,v-uz)
       xyz.setXYZ(index+3,u,h-radius,v)
     }
   }
   xyz.needsUpdate=true
 }
}
