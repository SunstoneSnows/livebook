// 百坭村 · 那用屯，2020 年 1 月。The visit recorded a paved road,
// growers carrying the fruit and dealers reaching the orchard by truck.
// The shape of the bend and the position of each tree are imagined.
window.ShanOrchard=function(T,root,land){
 const steps=ShanOrchard.prepare(T,root,land)
 let model
 do{model=steps.next()}while(!model.done)
 return model.value
}
// The two ends turn into different folds of the slope. The same centre
// line is used for the truck and the cement pigment in the land material.
ShanOrchard.lane=x=>-8+1.42*Math.sin((x+2)*.13)+4.45*Math.sin((x+3)*.09)**2+
 .02*Math.max(0,-x-23)**2-.009*Math.max(0,x-24)**2
// The hamlet follows the bends, leaving the lane open for the truck.
// x, z, width, depth, storeys, bearing, roof rise, wall colour
ShanOrchard.homes=[
   [-23.6,-12.3,6.8,5.1,1,.11,1.33,0xd8c49e],
   [-16.9,-11.7,4.8,4.35,1,.15,.62,0xb68a63],
   [-20,-18.9,6.3,4.34,2,-.19,.19,0xd5cdb9],
   [-11.2,-17.1,7.39,4.66,1,-.23,1.21,0xd7ceaa],
   [13.2,-11.55,6.3,5.12,2,.23,.34,0xe2d4b8],
   [20.19,-13.5,6.07,4.95,1,.27,1.18,0xbfa87e],
   [26.79,-16.77,5.62,4.28,2,.39,1.05,0xc8bf9d]
]
ShanOrchard.inYard=(x,z,gap=1.2)=>ShanOrchard.homes.some(([a,b,w,d])=>Math.abs(a-x)<w*.5+gap&&Math.abs(b-z)<d*.5+gap)
// The wooded shoulders use the scroll's forest brushes at all scales.
// A private seed keeps the outline independent of the moving characters.
ShanOrchard.woodland=function(plant){
 const {lane,inYard}=ShanOrchard
 const {sin,cos,abs}=Math,tau=2*Math.PI
 let seed=31709
 const rand=(a=0,b=1)=>a+(b-a)*(seed=seed*48271%2147483647)/2147483647
 function grove(x,z,h,sun){
   const kind=sun?1:rand()<.42?0:5
   const k=h/(kind===1?8:6.15)
   plant(kind,x,z,k,rand(0,tau),rand(.79,1.18),rand(-.13,.13))
   if(rand()<.57)plant(7,x+.72,z-.49,k*.78,rand(0,tau),rand(.79,1.22),0)
 }
 for(const [a,b,r,d,h,count] of [
   [-48,-15,17,14,6,47],[-26,-29,19,10,5.1,41],[-10,-28,13,9,5.4,23],
   [14,-29,18,10,5.6,39],[42,-25,17,11,5.3,37],
   [-51,6,13,13,7.8,32],[51,-12,13,12,7.3,40],
   [-37,20,15,12,4.67,25],[39,13,11,15,5.5,28],
   [-29,38,23,13,5.1,24],[15,39,11,8,4.7,13],[45,41,18,21,5.8,26]
 ]){
   for(let j=0;j<count;j++){
     const t=rand(0,tau),s=Math.sqrt(rand()),x=a+r*s*cos(t),z=b+d*s*sin(t)
     if(abs(z-lane(x))<2.83||inYard(x,z,1.98)||z< -40)continue
     grove(x,z,h*rand(.58,1.32),rand()<.25)
   }
 }
 for(const [x,z,h] of [[-28,-9,6.3],[-7.5,-13.2,6.37],[6,-16,7.6],[24,-12.2,5.7],[-38,-.51,7.7],[34,-4,7.6]])
   grove(x,z,h,true)
 // Carry the shorter ink marks down the other face of the ridge.
 for(let j=0;j<136;j++){
   const x=rand(-36,41),z=rand(-55,-33)
   if(z< -42&&Math.abs(x)>31)continue
   grove(x,z,rand(1.9,5.1),rand()<.23)
 }
 for(const side of [-1,1]){
   for(let j=0;j<28;j++){
     const x=side*rand(44,56),z=lane(x)+(j%2?1:-1)*rand(2.9,5.8)
     grove(x,z,rand(3.5,7.7),rand()<.18)
   }
 }
}
ShanOrchard.prepare=function*(T,root,land){
 'use strict'
 const {sin,cos,atan,atan2,PI,abs,max,min,hypot}=Math,tau=PI*2
 const {batch,group,rand,any,mix,tween,paint}=ShanBrush(T,root,20200106)
 const {lane,homes,inYard}=ShanOrchard
 const Y=(x,z)=>land.ground(root.position.x+x,root.position.z+z)-root.position.y
 const sides=[-1,1],ramp=land.ramp
 const blocks=[],leaf=[0x1d4934,0x456030,0x314e27,0x476638,0x2f592e,0x54743f,0x697731],sun=[0x83a544,0x94af51,0x8f9c39,0x7e9e5e]
 const fruit=[0xff8228,0xf26811,0xfba52a,0xff8724,0xffaa2c,0xea5b17],bark=0x523926
 const trees=group(root,'枝上')
 // The stone chips, stems and footprints rest directly on the world
 // mesh. They need no horizontal board under them, at any scale.
 const soil=batch()
 const path=z=>-.35+.17*sin(z*.8)-max(z-3.4,0)**2*.47-max(0,-2.35-z)**2*1.6
 for(let j=0;j<1600;j++){
   const x=rand(-16,16),z=rand(-8,14)
   if(abs(z-lane(x))<2.43||abs(x-path(z))<rand(.6,1.03))continue
   const y=Y(x,z)-.02,h=rand(.053,.28)
   for(let k=0;k<3;k++){
     const w=rand(.01,.039),u=x+rand(-.1,.1),v=z+rand(-.09,.09)
     const tip=[u+rand(-.09,.13),y+rand(.6,1.16)*h,v+rand(-.12,.12)]
     soil.plane([u-w,y,v],[u+w,y,v],tip,[tip[0]-.004,tip[1],tip[2]],any([0xc4ad64,0x9da44a,0x7d7e39]))
   }
 }
 for(let j=0;j<215;j++){
   const z=rand(-4,8),x=path(z)+any(sides)*rand(.22,1.35)
   const r=rand(.008,.034)
   soil.oval(x,Y(x,z),z,r,r*.52,r*1.35,any([0x7d603e,0xcba777,0x816336]),4)
 }
 const ground=soil.finish('草丛与石子')
 ground.castShadow=false
 yield
 function mandarin(b,x,y,z,r){
   const shade=any(fruit)
   b.cloth(10,6,(u,v)=>{
     const s=sin(PI*v)*r
     return [x+s*cos(u*tau),y-r*.89*cos(PI*v),z+s*sin(u*tau)]
   },shade,(u,v)=>.69+v*.87,true)
   b.oval(x,y+r*.866,z,r*.24,r*.082,r*.22,0x5d6e2f,4)
 }
 function leafPair(b,x,y,z,a,h,up){
   for(const side of sides){
     const angle=a+side*rand(.42,1.22),w=h*rand(.14,.25)
     const e=[x+cos(angle)*h,y+rand(-.07,.068),z+sin(angle)*h]
     const m=tween([x,y,z],e,.54),ox=sin(angle)*w,oz=-cos(angle)*w
     const color=any(up?sun:leaf)
     const gain=rand(.81,1.23)
     const mid=[m[0],m[1]+.013,m[2]]
     for(const sign of sides){
       const f=tween([x,y,z],e,.28),t=tween([x,y,z],e,.7),c=sign>0?gain:gain*.77
       const edge=(p,u,h)=>[p[0]+sign*ox*u,p[1]+h,p[2]+sign*oz*u]
       b.plane([x,y,z],edge(f,.79,.013),edge(m,1,.017),mid,color,c)
       b.plane(mid,edge(m,1,.017),edge(t,.68,.009),e,color,c*.92)
     }
   }
 }
 // Reuse five independently grown crowns. Close trees have actual fruit
 // and stems underneath the leaves. Far rows retain only the large masses.
 function crown(detail){
   const b=batch()
   b.branch([0,-.18,0],[.035,.51,.017],.092,bark,.069)
   for(let i=0;i<(detail?7:5);i++){
     const a=i*2.4+rand(-.33,.33),r=i===6?.19:rand(.48,.86)
     const base=[.035,rand(.31,.44),.017],h=i===6?1.88:rand(1.03,1.68)
     const top=[r*cos(a),h,r*sin(a)],knee=[top[0]*.6,.78,top[2]*.59]
     b.cord([base,knee,top],.058,bark,.017,5)
     for(let j=0;j<(detail?4:3);j++){
       const angle=a+rand(-1.99,1.99),length=rand(.22,.5)
       const x=top[0]+length*cos(angle),y=h+rand(-.32,.17),z=top[2]+length*sin(angle)
       const fork=tween(knee,top,.68)
       if(detail)b.branch(fork,[x,y,z],.017,0x605330,.006,4)
       if(!detail){
         // In the middle distance break the silhouette into drooping,
         // uneven sprays. Put fruit at the tips, outside the shadow core.
         const w=rand(.34,.47),h=rand(.29,.46),tint=any(leaf)
         b.cloth(6,3,(u,v)=>{
           const a=u*tau,t=sin(v*PI)
           const r=w*t*(1+.23*sin(3*a+angle+4*v)+.12*cos(2*a-4*v))
           return [x+r*cos(a),y-h*cos(v*PI)+.086*t*sin(2*a+angle),z+r*sin(a)]
         },tint,(u,v)=>.61+.56*v+.17*cos(2*tau*u+angle),true)
         for(let k=0;k<11;k++){
           const a=k*2.39996+angle,t=.51+sin(k*1.2)*.37,r=w*sin(t*PI),c=cos(a),s=sin(a)
           const px=x+r*c,py=y-h*cos(t*PI),pz=z+r*s
           const size=rand(.074,.128),l=rand(.13,.26)
           b.plane([px-.13*c,py-.07,pz-.13*s],[px+size*s,py+.03,pz-size*c],
             [px+l*c,py+rand(-.13,.13),pz+l*s],[px-size*s,py+.07,pz+size*c],any(t>.61?sun:leaf))
           if(k===3||k===7&&j===0)b.oval(px+.09*c,py-.098,pz+.09*s,.044,.039,.045,any(fruit),4)
         }
         continue
       }
       for(let k=0;k<6;k++){
         const az=k*2.39+angle,s=rand(.21,.43)
         const tip=[x+s*cos(az),y+rand(-.24,.34),z+s*sin(az)]
         b.branch([x,y,z],tip,.008,0x575c26,.002,3)
         for(let l=0;l<5;l++){
           const p=tween([x,y,z],tip,.2+.2*l)
           leafPair(b,...p,az+rand(-.5,.5),rand(.09,.179),tip[1]>1.59&&l>2&&rand()<.52)
         }
         if(rand()>.43)continue
         const r=rand(.03,.043)
         const end=[tip[0],tip[1]-rand(.05,.076),tip[2]]
         b.branch(tip,end,.0051,0x556931,.003,3)
         mandarin(b,...end,r)
         if(rand()<.36)mandarin(b,end[0]+.077*cos(az),end[1]+.023,end[2]+.077*sin(az),r*.86)
       }
     }
   }
   return b.finish(detail?'橘叶与熟果':'橘林远树',new T.Group()).geometry
 }
 const locations=[[-2.22,4.1,1.22],[2.14,4.3,1.27],[-2.61,1.3,.92],[3.16,1.28,1.06],[-4.64,3.54,1.22],[5.36,3.52,1.04],[2.87,7.34,1.07]]
 // Plant on contours. The rows break where the footpath turns back,
 // following the rising ground on the west and the hollow to the east.
 for(let j=0;j<10;j++)for(let i=-11;i<=11;i++){
   const x=i*3.42+1.67*(j%2)+rand(-.64,.64)
   const z=lane(x)+4.7+j*3.26+1.45*sin(x*.148+j*.28)+rand(-.6,.6)
   const edge=hypot((x+.18*z)/36,(z-6)/23)
   if(edge>1+.16*sin(.28*x+.22*z)+.19*land.n(x/7,z/10)||abs(x)<6.45&&z<8.7||
      abs(z-lane(x))<3.65||abs(x-path(z))<1.55||abs(x)<5&&z<14||
      abs(x+9.4+.63*sin(.51*z))<1.19&&z<8.9||abs(x-18-.32*z)<.89)continue
   locations.push([x,z,rand(.79,1.32)])
 }
 for(let i=0;i<44;i++){
   const x=rand(-36,37),z=lane(x)-rand(4.6,13)
   if(inYard(x,z)||abs(x)<6.7||locations.some(([u,v])=>hypot(u-x,v-z)<3.05))continue
   locations.push([x,z,rand(.86,1.22)])
 }
 const near=[],far=[]
 for(const p of locations){
   const [x,z]=p
   if(hypot(x,z-4)<6.1)near.push(p)
   else far.push(p)
   if(abs(x)<15&&abs(z)<16)blocks.push([x-.13,x+.13,z-.13,z+.13])
 }
 for(let j=0;j<5;j++){
   const detail=j<3,set=detail?near.filter((_,i)=>i%3===j):far.filter((_,i)=>i%2===j-3)
   const mesh=new T.InstancedMesh(crown(detail),paint,set.length)
   mesh.name=detail?'枝叶与砂糖橘':'山间橘林'
   mesh.castShadow=mesh.receiveShadow=true
   const m=new T.Object3D()
   set.forEach(([x,z,s],i)=>{
     m.position.set(x,Y(x,z),z);m.rotation.y=rand(0,tau);m.scale.setScalar(s);m.updateMatrix()
     mesh.setMatrixAt(i,m.matrix)
   })
   trees.add(mesh)
   yield
 }
 const stall=batch()
 function crate(x,z,level,loaded){
   const y=Y(x,z)+.014+.29*level,c=any([0xdea834,0xd68218,0xe3aa26])
   stall.box(x,y+.023,z,.58,.046,.412,c)
   for(const s of sides){
     for(let j=0;j<4;j++){
       stall.box(x,y+.061+j*.071,z+.205*s,.59,j===3?.052:.023,.018,c)
       stall.box(x+.287*s,y+.061+j*.071,z,.018,.024,.39,c)
     }
     for(let j=-5;j<=5;j++)stall.box(x+j*.056,y+.136,z+.204*s,.016,.262,.016,c)
     for(let j=-3;j<=3;j++)stall.box(x+.285*s,y+.145,z+j*.061,.017,.27,.015,c)
   }
   if(loaded)for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)
     stall.oval(x+i*.073,y+.245+rand(-.023,.027),z+j*.072,.039,.036,.037,any(fruit),6)
 }
 for(const [x,z,k] of [[1.7,-2.44,2],[2.31,-2.41,1],[1.2,-1.95,1],[-3.18,-3.08,2],[-3.85,-3.08,2],[-3.04,-2.56,1]]){
   for(let j=0;j<k;j++)crate(x,z,j,true)
   blocks.push([x-.3,x+.3,z-.21,z+.21])
 }
 const village=batch()
 for(const [x,z,w,d,n,angle,pitch,wash] of homes){
   const c=cos(angle),s=sin(angle),front=d/2,half=w/2
   const point=(u,v)=>[x+c*u+s*v,z+c*v-s*u]
   const ground=(u,v)=>Y(...point(u,v))
   const sill=max(ground(-half,front),ground(half,front),ground(0,front))+.27
   const foot=min(ground(-half,front),ground(half,front),ground(half,-front),ground(-half,-front))-.39
   const at=(u,y,v)=>{const [a,b]=point(u,v);return [a,y+sill,b]}
   const box=(u,y,v,w,h,d,t)=>village.box(...at(u,y,v),w,h,d,t,angle)
   const eave=n*2.93,slate=any([0x495555,0x535758,0x374950,0x55585a]),oak=0x71503a
   const glass=0x293d41,trim=0xc2b99e,cream=0xe0d7bd
   box(0,(foot-sill)/2,0,w+.16,sill-foot,d+.13,0x7d7562)
   box(0,eave/2,0,w,eave,d,wash)
   box(0,.14,0,w+.06,.28,d+.045,0x948c76)
   box(0,eave-.21,0,w+.14,.17,d+.15,trim)
   // A shaded porch with an open railing, a threshold and three steps.
   const porch=n===2?.93:.54
   for(let j=0;j<n;j++){
     const floor=2.93*j
     box(0,floor+.043,front+porch*.48,w+.14,.142,porch+.08,trim)
     for(const side of sides){
       box(side*(half-.18),floor+1.48,front+porch-.13,.16,2.94,.16,cream)
       if(j&&side===1){
         box(0,floor+.92,front+porch-.12,w-.35,.07,.065,oak)
         box(0,floor+.34,front+porch-.12,w-.35,.32,.08,wash)
         for(let t=-half+.53;t<half-.25;t+=.39)
           box(t,floor+.69,front+porch-.12,.04,.53,.05,oak)
       }
       box(side*(half+.02),floor+1.54,.13,.09,1.26,1.11,glass)
       box(side*(half+.046),floor+1.54,.13,.09,1.26,.062,trim)
     }
     for(let k=-1;k<=1;k++){
       const door=k===0,wx=k*w*.322,wy=floor+(door?1.12:1.56),h=door?2.16:1.38
       box(wx,wy,front+.031,1.16,h+.12,.076,door?oak:cream)
       box(wx,wy,front+.086,1.04,h,.048,door?0x47352a:glass)
       box(wx,wy,front+.121,.047,h,.041,door?0x7c4936:trim)
       box(wx,wy+h*.29,front+.124,1.04,.045,.036,door?oak:trim)
       if(!door)box(wx,wy-h*.49,front+.098,1.26,.093,.238,0xaaa48e)
     }
     if(!j&&n===2){
       for(const k of sides)box(.74*k,1.43,front+.088,.115,1.53,.07,0x953023)
       box(0,2.38,front+.088,1.33,.175,.08,0x953023)
     }
   }
   for(let j=0;j<3;j++){
     const v=front+porch+.15+j*.28,y=ground(0,v)-sill
     const top=(j+1)/4*y
     box(0,(top+y-.3)*.5,v,1.88,top-y+.3,.31,0x938871)
   }
   const deep=front+porch+.29
   box(0,eave,porch*.35,w+.61,.17,d+.65+porch,0x736d5e)
   for(const side of sides){
     const edge=side>0?deep:-front-.43
     village.plane(at(-half-.38,eave,edge),at(half+.38,eave,edge),
       at(half+.38,eave+pitch,0),at(-half-.38,eave+pitch,0),slate,side>0?1:.75)
     village.plane(at(side*half,eave,-front),at(side*half,eave,front),
       at(side*half,eave+pitch,.03),at(side*half,eave+pitch,-.03),wash)
     box(0,eave-.043,edge,w+.77,.15,.12,0x424944)
     for(let j=-half-.27;j<half+.3;j+=.27)
       village.branch(at(j,eave+.02,edge),at(j,eave+pitch+.014,0),.028,0x657171,.028,3)
   }
   box(0,eave+pitch,0,w+.89,.17,.17,0x354448)
   blocks.push([x-half-.4,x+half+.4,z-front-.3,z+front+porch])
 }
 // The retaining stones follow the road, with gaps for the house steps
 // and the carry path. Low clumps interrupt the stone courses.
 for(const [from,to,side] of [[-41,-29,1],[-25,-11,1],[8,19,1],[26,39,1],[-12,5,-1]]){
   for(let x=from;x<to;x+=.83){
     const z=lane(x)+side*2.71
     const yaw=-atan((lane(x+.4)-lane(x-.4))/.8),y=Y(x,z)
     village.box(x,y+.123,z,.9,.45,.39,any([0x988e73,0x837f68,0x938975]),yaw)
     if(rand()<.44)village.oval(x,y+.19,z+.334*side,.55,rand(.22,.57),.42,any(leaf),5)
   }
 }
 // Small hedges take the place of the hard line at the edge of each plot.
 for(let i=0;i<440;i++){
   const x=rand(-41,43),z=lane(x)+any(sides)*rand(3,19)
   if(inYard(x,z,.58)||abs(x)<5||abs(x)<11&&z> -10||land.n(x/5,z/4)<.08)continue
   for(let k=0;k<3;k++){
     const u=x+rand(-.55,.55),v=z+rand(-.44,.44),y=Y(u,v)
     const r=rand(.18,.66)
     village.oval(u,y+r*.29,v,r,r*rand(.54,1.2),r*.82,any(leaf),5)
   }
 }
 village.finish('路弯里的两组村屋')
 yield
 stall.finish('路旁空筐与收果点')
 yield
 const truck=group(root,'收果车')
 const body=batch(),ink=0x222a2b,tire=0x232321,tray=0x325869,red=0xc7482f
 body.box(0,.706,0,6.45,.26,1.58,ink)
 body.box(-.88,.935,0,4.98,.178,2.17,0x424644)
 body.box(-.88,1.17,0,4.94,.43,2.14,tray)
 for(const s of sides){
   for(let i=0;i<=7;i++)body.box(-3.293+i*.69,1.441,s*1.085,.055,.91,.056,tray)
   for(const y of [1.178,1.422,1.64,1.85])body.box(-.86,y,s*1.081,4.97,.066,.032,0x517577)
   for(let k=0;k<6;k++)body.box(-2.91+.83*k,1.1,s*1.112,.31,.079,.022,k%2?0xf0d9a5:0xb2482b)
 }
 for(let i=0;i<6;i++)for(const z of [-.74,-.246,.246,.74]){
   const x=-2.92+i*.808,h=rand(.32,.77)
   body.box(x,1+h*.5,z,.778,h,.46,any([0x354635,0x806629,0xbe8f44]))
   body.box(x,1+h,z,.794,.06,.48,0xafa256)
 }
 body.box(2.45,1.33,0,1.81,.94,2.18,red)
 body.box(2.38,1.967,0,1.66,1.12,2.06,0x223d47)
 body.box(2.36,2.576,0,1.84,.16,2.197,0xd6d1b5)
 body.box(2.36,2.65,0,1.67,.123,1.97,0xccc9b6)
 body.box(2.338,1.66,0,1.82,.09,2.203,0xdfb26f)
 body.box(2.45,.912,0,1.86,.087,2.202,0x455055)
 body.box(2.34,.78,0,1.84,.16,1.66,ink)
 body.box(3.397,.98,0,.094,.072,2.142,0xd7cead)
 body.box(1.615,2.054,0,.209,1.08,2.155,red)
 body.box(3.375,.794,0,.151,.355,2.18,0x535959)
 for(let i=0;i<4;i++)body.box(3.373,1.125+i*.13,0,.08,.058,1.2,ink)
 body.box(3.477,.849,0,.04,.18,.46,0xd8a232)
 for(const s of sides){
   const z=s*1.07
   body.branch([3.314,1.784,z],[3.182,2.557,z],.071,red)
   body.box(2.15,2.15,z,.075,.83,.073,red)
   body.box(3.024,1.934,z,.105,.44,.133,ink)
   body.plane([2.214,1.814,z],[2.833,1.814,z],[3.11,2.414,z],[2.626,2.414,z],0x49606c)
   body.box(2.654,1.803,z,.982,.046,.036,0xcc9076)
   body.box(2.157,1.404,z,.59,.46,.063,red)
   body.box(1.77,1.625,z,.03,1.71,.086,ink)
   body.branch([2.88,1.89,z],[3.16,2.1,z*1.17],.026,ink)
   body.box(3.16,2.15,z*1.17,.082,.313,.137,ink)
   body.box(2.006,1.536,z*1.028,.196,.069,.053,ink)
   body.box(3.399,1.106,.858*s,.075,.242,.374,0xffedc3)
   body.box(3.409,1.282,.937*s,.073,.11,.222,0xd87822)
   body.box(-3.297,.832,.984*s,.22,.17,.19,red)
   for(const x of [-1.88,2.27]){
     const hub=[x,.471,z*.925]
     body.branch([x,.471,z*.728],hub,.44,tire,.447,18)
     body.branch(hub,[x,.471,z*.955],.457,tire,.449,18)
     const rim=(r,w,c)=>body.oval(x,.47,z*.96,r,r,w,c,14)
     rim(.45,.055,tire);rim(.265,.09,0x8d8a76);rim(.168,.12,ink);rim(.071,.141,0x99947b)
   }
 }
 body.finish('收果 · 车厢和空周转箱',truck)
 const underside=new T.Mesh(new T.PlaneGeometry(6.88,2.21),new T.MeshBasicMaterial({
   color:0x25251d,transparent:true,opacity:.38,depthWrite:false
 }))
 underside.rotation.x=-PI/2;underside.position.y=.045
 truck.add(underside)
 const carrier=group(root,'背一篓橘子'),person=ShanCarrier(T,carrier)
 // Progress is parametrised by metres travelled. A bend in the path
 // must not change the distance between two consecutive contacts.
 const curve=new T.CatmullRomCurve3([
   [-8.7,9.1],[-4,7.09],[-.54,4.23],[-.24,2.34],[-.5,-1.2],[-.74,-2.58],
   [-2.37,-3.98],[-6.63,-4.46],[-9.15,-3],[-10,1.88],[-9.49,7.14]
 ].map(([x,z])=>new T.Vector3(x,Y(x,z),z)),true)
 const length=curve.getLength(),p=new T.Vector3(),dir=new T.Vector3()
 let clock=0,last=-1
 function update(t,dt,near,camera,hush,ride,view){
   if(!near){
     carrier.visible=false;truck.visible=false
     return
   }
   if(t!==last){clock+=min(.09,dt);last=t}
   const u=(clock*.8+10.68)%length/length
   curve.getPointAt(u,p);curve.getTangentAt(u,dir)
   carrier.visible=true
   carrier.position.set(p.x,Y(p.x,p.z),p.z)
   const pitch=atan((Y(p.x-.14*dir.x,p.z-.14*dir.z)-Y(p.x+.14*dir.x,p.z+.14*dir.z))/.28)
   carrier.rotation.set(pitch,atan2(dir.x,dir.z),0,'YXZ')
   person.update(clock,1)
   // Come into the bend, stop beside the crates, continue past the trees.
   const travel=(clock+8.6)%36
   const x=travel<13.5?.38-44.8*(1-travel/13.5)**1.54:
     .38+44*ramp(20.5,36,travel)**.83
   truck.visible=true
   const heading=atan((lane(x+2.27)-lane(x-1.88))/4.15)
   const z=mix(lane(x-1.88),lane(x+2.27),1.88/4.15)
   const axle=d=>Y(x+d*cos(heading),z+d*sin(heading))
   const rear=axle(-1.88),front=axle(2.27)
   truck.position.set(x,mix(rear,front,1.88/4.15)-.013,z)
   truck.rotation.set(0,-heading,atan((front-rear)/4.15),'YXZ')
 }
 return {blocks,update,floor(x,z){
   if(abs(x)>30||abs(z-lane(x))>24)return
   return Y(x,z)
 },status(){return {clock,carrier:carrier.position,truck:truck.position,x:root.position.x,z:root.position.z}}}
}
