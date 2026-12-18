// A grain stall above the caravan road. Dimensions in metres. The scene
// closes in on the *same* measure; no separate stage, sprite or video.
window.ShanQinMarket=function(T,root){
 'use strict'
 const {sin,cos,abs,PI,max,min,exp,sqrt,atan2,hypot}=Math,tau=2*PI,sides=[-1,1]
 const {batch,group,rand,any,mix,paint}=ShanBrush(T,root,344221)
 const clamp=t=>max(0,min(1,t)),sm=t=>(t=clamp(t),t*t*(3-2*t))
 const V=(...a)=>new T.Vector3(...a)
 const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 const wood=0x804223,dark=0x4e2e21,red=0xa64122,straw=0xd9a45f,rope=0xb78954,soot=0x282021
 const shells=batch(),arcade=group(root,'市廛'),stall=group(root,'粟铺'),table=group(stall,'量粟的长案')
 const close=group(table,'方升与木概'),distant=group(table,'方升远观')
 table.userData.access='grainMeasure'
 const blocks=[[-1.41,1.46,-.55,.37],[-3.08,-1.36,-1.91,.79],[1.4,2.23,-1.93,.83],[-2.86,2.05,-3.98,-2.093],
   [-2.56,-2.38,.33,.52],[2.24,2.42,.34,.52],[-1.1,-.672,-1.1,-.79],[.375,.89,-1.25,-.77]]
 const houses=[
   // x, z, length, depth, wall height, rise, plaster
   [-.67,-5.66,7.85,4.42,2.97,1.45,0xdca96b],
   [-8.61,-4.28,6.18,5.33,3.59,1.79,0xc69762],
   [8.29,-4.64,6.8,5.88,3.18,1.88,0xd2aa76],
   [-4.89,-11,10.46,4.63,4.59,2.09,0xd0af7d],
   [6.67,-11.1,6.85,5.13,4.12,1.64,0xe6bc7d]]
 function roof(b,[x,z,w,d,h,rise,c],near){
   const W=w*.5,D=d*.5,slate=0x454346,edge=0x343238,eaves=0x635858
   const at=(t,s,u)=>[x+t*(W+.55),h+rise+.05-rise*(1.23*u-.23*u*u),z+s*u*(D+.84)]
   if(!near){
     blocks.push([x-W,x+W,z-D,z+D])
     b.box(x,h/2-.1,z,w,h+.20,d,c)
     b.box(x,.128,z,w+.41,.32,d+.41,0x846242)
     b.box(x,h+rise+.07,z,w+1.27,.24,.29,edge)
   }
   for(const s of sides){
     if(!near){
       b.plane([x+s*W,h-.02,z-D],[x+s*W,h+rise,z],[x+s*W,h-.02,z+D],[x+s*W,h-.02,z],c)
       b.cloth(1,4,(t,u)=>at(2*t-1,s,u),slate)
       b.box(x,h-.043,z+s*(D+.81),w+1.09,.165,.142,dark)
     }else{
       const n=Math.ceil((w+1.1)/.225)
       for(let i=0;i<=n;i++){
         const t=i*2/n-1
         b.cord(points(4,u=>at(t,s,u)),.054,any([edge,slate,eaves]),.072,5)
         b.branch(at(t,s,.993),at(t,s,1.021),.089,edge,.086,7)
         if(s>0)b.oval(...at(t,s,1.021),.081,.081,.022,eaves,6)
       }
     }
   }
   if(!near)return
   const face=z+D,beams=Math.max(3,Math.round(w/1.96))
   b.box(x,h-.26,face+.108,w+.34,.284,.231,dark)
   b.box(x,h-.42,face+.212,w+.36,.054,.081,red)
   for(let i=0;i<=beams;i++){
     const X=x+w*(i/beams-.5),col=i%2?wood:dark
     b.box(X,h*.5,face+.09,.203,h,.182,col)
     b.box(X,h-.387,face+.26,.34,.187,.51,dark)
     b.box(X,h-.188,face+.39,.73,.223,.7,col)
     b.box(X,.29,face+.09,.264,.285,.254,0x56453a)
     if(i===beams)continue
     const wid=w/beams,m=X+wid*.5
     if(!i&&x<2.7||i===1&&x>0){
       b.box(m,1.27,face+.03,wid-.16,2.23,.091,soot)
       for(let j=0;j<4;j++)b.box(m+wid*(j-1.5)*.218,1.27,face+.102,wid*.206,2.21,.055,j<3?wood:dark)
       for(const s of sides)b.box(m,1.25+s*.77,face+.156,wid-.2,.129,.067,dark)
     }else{
       b.box(m,1.62,face+.024,wid*.74,1.19,.074,soot)
       for(const s of sides)b.box(m,1.62+s*.604,face+.104,wid*.81,.098,.174,dark)
       for(let j=0;j<11;j++)b.box(m+wid*.073*(j-5),1.62,face+.088,.051,1.16,.069,wood)
     }
   }
 }
 houses.forEach(h=>roof(shells,h,false))
 // An aisle opens between the stalls. The hillside and other roofs are
 // seen through it, rather than against a backdrop behind the counter.
 function canopy(b,x1,x2,z,h,c,opening=0){
   const point=(u,v)=>[mix(x1,x2,u),h+.73*(1-v)-.26*sin(PI*v)-.133*sin(PI*u)+.022*sin(49*u+v*2),z-3.59*(1-v)]
   const drape=(u,v)=>point(mix(opening*(1-v*.68),1,u),v)
   const edge=(u,v)=>{
     const p=drape(u,1)
     return [p[0],p[1]-v*(.217+.035*cos(8*u)),p[2]+v*(.056+.034*sin(49*u))]
   }
   b.cloth(32,7,drape,c,(u,v)=>.94+.074*cos(49*u+v*2))
   b.cloth(32,5,edge,c,(u,v)=>.91+.144*cos(51*u+v))
   b.cord(points(32,u=>edge(u,.826)),.0092,dark,.0092,4)
   b.cord(points(32,u=>edge(u,.938)),.0059,straw,.0059,4)
   if(opening){
     b.cord(points(12,v=>drape(0,v)),.021,straw,.017,5)
     b.branch([x1,h,z],drape(0,1),.011,wood)
     b.branch([x1,h+.7,z-3.59],drape(0,0),.018,wood)
   }
   for(const u of [0,1]){
     const [x,y]=point(u,1)
     b.box(x,y*.5,z-.093,.098,y+.18,.092,dark)
     b.branch([x,y-.44,z-.09],[x,y+.15,z-.72],.046,wood)
   }
   b.branch([x1-.22,h-.18,z-.077],[x2+.22,h-.18,z-.077],.068,wood)
 }
 canopy(shells,-2.47,2.33,.51,2.588,0xb9572b,.448)
 canopy(shells,5,10.27,1.88,2.32,0x933921)
 canopy(shells,-11.77,-5.29,1.8,2.68,0xb99459)
 shells.finish('市口 · 木廊与瓦脊')
 const top=.717,bed=top+.0135
 const people=[],sheaves=[],umbrae=[]
 let sieve,smallCup,smallGrain,smallHeap
 function shadow(x,y,z,w,d){
   umbrae.push({x,y:y+.0017,z,w,d})
 }
 function contacts(){
   const n=64,bytes=new Uint8Array(n*n*4)
   for(let i=0;i<n*n;i++){
     const r=hypot((i%n+.5)/n-.5,(Math.floor(i/n)+.5)/n-.5)
     bytes.set([255,255,255,Math.round(190*sm((.5-r)/.34))],i*4)
   }
   const map=new T.DataTexture(bytes,n,n)
   map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter;map.needsUpdate=true
   const mask=new T.MeshBasicMaterial({color:0x311b13,map,transparent:true,depthWrite:false,
     polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
   const marks=new T.InstancedMesh(new T.PlaneGeometry(),mask,umbrae.length)
   marks.name='陶罐、竹筐和人脚下的阴影';marks.userData.noTouch=true
   const m=new T.Object3D()
   m.rotation.x=-PI/2
   umbrae.forEach((v,i)=>{
     m.position.set(v.x,v.y,v.z);m.scale.set(v.w,v.d,1)
     m.updateMatrix();marks.setMatrixAt(i,m.matrix)
   })
   marks.instanceMatrix.needsUpdate=true
   arcade.add(marks)
 }
 function jar(b,x,y,z,s,c){
   const ring=shape=>shape.map(([r,h])=>[x,y+s*h,z,s*r])
   shadow(x,y,z,.529*s,.511*s)
   b.rings(ring([[.122,0],[.156,.064],[.216,.214],[.234,.327],[.23,.393],[.184,.452],[.133,.492],[.128,.528],[.151,.545],[.147,.568],[.112,.565],[.109,.514],[.009,.489]]),c,18)
   b.rings(ring([[.143,.539],[.158,.544],[.157,.556],[.145,.562]]),dark,15)
   b.rings(ring([[.228,.296],[.238,.327],[.238,.346],[.231,.353]]),0x47302a,15)
   b.rings(ring([[.111,.521],[0,.49]]),0x1a1517,15)
   if(z>-.8&&abs(x)<4){
     for(const d of [.264,.278,.351,.373])b.rings(ring([[.235,d],[.236,d+.006]]),dark,21)
     for(const k of sides)b.cord(points(9,u=>[x+k*s*(.163+.092*sin(PI*u)),y+s*(.494-.174*u),z]),.017*s,c,.014*s)
   }
 }
 function hamper(b,x,y,z,r,h,c,full,loose=false){
   if(!loose)shadow(x,y,z,2.87*r,2.79*r)
   const f=t=>r*(.785+.215*t+.084*sin(PI*t))
   const ring=(rad,v,d,tone)=>b.rings([[x,v-d,z,rad],[x,v,z,rad+d],[x,v+d,z,rad]],tone,22)
   b.cloth(24,15,(u,v,i,j)=>{
     const radius=f(v)+.004*((i+j)%2)
     return [x+radius*cos(tau*u),y+h*v,z+radius*sin(tau*u)]
   },c,(u,v,i,j)=>.84+.103*((i+j)%2)+.065*sin(7*j))
   for(let j=1;j<8;j++)ring(f(j/8)+.005,y+h*j/8,.0042,rope)
   for(let i=0;i<12;i++){
     const a=tau*i/12
     b.cord(points(3,t=>[x+(f(t)+.006)*cos(a),y+t*h,z+(f(t)+.006)*sin(a)]),.0084,rope,.009,4)
   }
   for(const v of [.047,.876,.97])ring(f(v)+.009,y+h*v,.012,dark)
   ring(r,y+h,.017,straw)
   if(!full)return b.rings([[x,y+.38*h,z,f(.38)],[x,y+.35*h,z,0]],dark,17)
   const grainAt=(a,v)=>[x+r*v*cos(a),y+h+.456*r*(1-v)+.006*sin(9*a+v)*v,z+r*v*sin(a)]
   b.cloth(32,11,(u,v)=>{
     const a=tau*u
     return grainAt(a,v)
   },full,()=>rand(.63,1.27),false)
   if(abs(x)<3&&z>-1.3){
     const N=loose?175:425
     for(let j=0;j<N;j++){
       const [x1,y1,z1]=grainAt(j*2.39996,sqrt(rand()))
       const q=rand(.0016,.0058)
       b.plane([x1-q,y1,z1],[x1,y1+q,z1+q],[x1+q,y1,z1],[x1,y1,z1-q],full,rand(.59,1.47))
     }
   }
 }
 function millet(b,x,y,z,s,lean=0){
   // Curving panicles with compact side lobes.
   const head=t=>[x+s*(.09*t*(1-t)+lean*t),y-s*t*.52,z+s*.062*sin(t*2)]
   const c=any([0xe5ae48,0xc18b35,0xe8c67b,0xdf9432])
   b.cord(points(4,head),.0038*s,straw,.0022*s)
   for(let j=0;j<13;j++){
     const t=j/14,r=s*(.010+.013*sin(t*PI))
     const [a,h,d]=head(.3+t*.69)
     b.oval(a+r*.33*sin(4*j),h,d+r*.32*cos(4*j),r,r*1.34,r,c,5)
   }
 }
 function trough(b){
   // A long plaited pannier sits behind the tray. Its curved shoulder
   // closes the top of the tabletop study, even in a narrow fold.
   const pow=x=>Math.sign(x)*sqrt(abs(x))
   const point=(u,v,bump=0)=>{
     const a=tau*u,r=.89+.107*sqrt(v)+bump
     return [.434*r*pow(cos(a)),top+v*(.241+.019*cos(2*a)),.136*r*pow(sin(a))-.405]
   }
   b.cloth(88,31,(u,v,i,j)=>point(u,v,.006*((i+j)%2)),
     0x9c663b,(u,v,i,j)=>.79+.184*((i+j)%2)+.114*sin(3*j))
   for(let j=1;j<26;j++){
     const v=j/26
     b.cord(points(44,u=>point(u,v,.006)),.00325,j%5?0x955d32:0x552f21,.00325,3)
   }
   for(let i=0;i<64;i++){
     const u=i/64
     b.cord(points(4,v=>point(u,v,.011)),.0037,rope,.0037,4)
   }
   for(const j of [.046,.965,1])b.cord(points(52,u=>point(u,j,.014)),.0061,dark,.0061,5)
   b.cloth(72,12,(u,v)=>{
     const [x,y,z]=point(u,1)
     return [v*x,y+.084*(1-v)+rand(-.005,.005),-.405+v*(z+.405)]
   },0xd29243,()=>rand(.57,1.24))
 }
 function market(){
   const b=batch()
   houses.forEach(h=>roof(b,h,true))
   // Traces of traffic wear the rammed earth lighter in the aisle.
   for(let i=0;i<426;i++){
     const x=rand(-10,10),z=rand(-2.96,5.45),r=rand(.009,.047)
     b.oval(x,.002,z,r,r*.37,r*.73,any([0x94633a,0x776049,0xd6a15d]),4)
   }
   for(const [x,z] of [[-7.75,.16],[7.05,.53]]){
     b.box(x,.427,z,3.94,.156,1,dark)
     blocks.push([x-1.97,x+1.97,z-.5,z+.5])
     for(const i of sides)for(const j of sides)b.box(x+1.71*i,.173,z+.31*j,.173,.39,.169,wood)
     for(let i=0;i<7;i++)jar(b,x+i*.513-1.55,.505,z+rand(-.12,.11),rand(.6,1.13),any([0x42362f,0x976045,0xbe7956]))
     for(let i=0;i<3;i++)hamper(b,x+i*.76-.78,0,z+1,.305,.389,straw,i===1?0x9f4126:0xe2ad4e)
   }
   b.box(-.33,.882,-2.95,4.47,.137,.85,wood)
   for(const s of [-1,0,1])b.box(-.33+2.011*s,.44,-2.95,.155,.87,.74,dark)
   for(const [x,z,h] of [[-2.17,-2.88,.72],[-1.77,-2.91,.82],[-1.33,-2.85,1.11],
     [.92,-3,.53],[1.26,-2.77,.47],[1.6,-2.83,.8]]){
     jar(b,x,.95,z,h,any([0x5e3926,0xba794e,0x856244]))
   }
   for(let i=0;i<7;i++)jar(b,-2.31+i*.58,.001,-2.263+rand(-.1,.121),rand(.62,1.16),any([0x593229,0x715442,0x8e604b]))
   for(let i=0;i<3;i++)hamper(b,-.77+i*.597,.95,-2.95,.281,.206,rope,[0xcc8a3e,0xe0b878,0x7b4632][i])
   for(const side of sides){
     const l=side===1?1.8:-1.92
     for(let i=0;i<3;i++)hamper(b,l,0,.36-i*.733,.335,.60+.12*i,0xaf7542,i===2?0xbb8c4d:i===1?0xd5823d:0xf3bc61)
     jar(b,l-.03,0,1,.67,0x634237)
     const x=side===1?2.33:-2.47
     for(let i=0;i<11;i++)b.branch([x-.08,2.1+i*.018,.433],[x+.078,2.1+i*.018,.433],.012,rope)
     for(let i=0;i<3;i++)jar(b,side*(1.93+i*.575),0,-1.67,1.15-i*.132,i%2?0x593a2d:0xa66242)
     shadow(x,0,.42,.377,.324)
   }
   shadow(0,0,0,3.82,1.56)
   b.finish('廊下 · 陶瓮和盛粮的竹筐',arcade)
   const t=batch()
   for(let j=-1;j<4;j++)t.box(0,top-.047,(j-1.5)*.1815,2.801,.094,.18,j%2?0x814124:0x834626)
   trough(t)
   for(const i of sides){
     t.box(i*1.411,top-.052,0,.047,.114,.754,dark)
     t.box(0,top-.043,i*.367,2.813,.042,.013,0x603a27)
   }
   t.box(0,top-.112,.234,2.66,.182,.11,dark)
   t.box(0,top-.076,.307,2.735,.022,.031,red)
   for(const i of sides)for(const j of sides){
     t.box(i*1.167,.328,j*.253,.112,.656,.119,dark)
     t.branch([i*1.167,.37,j*.253],[i*.858,.62,j*.253],.053,wood,.051,5)
     shadow(i*1.167,0,j*.253,.438,.405)
   }
   for(let i=0;i<2;i++)hamper(t,.59+i*.512,top,-.008,.225,.23,0xb47c49,i?0x633b2b:0xf6c055)
   jar(t,-1.123,top,-.083,.77,0x8a4a2e)
   jar(t,-.789,top,.041,.561,0x4a3127)
   hamper(t,-.488,top,-.124,.144,.19,straw,0xe2b265)
   const timber=material()
   const stand=t.finish('铺案',table,timber)
   stand.castShadow=true;stand.receiveShadow=true
   const tray=batch(),profile=batch(),milletBed=batch(),poured=batch()
   tray.box(0,top+.002,.016,.524,.004,.608,0xbe8453,.12)
   tray.rings([[0,top,0,.18,.15],[0,bed+.013,0,.2,.18],[0,bed,0,0]],0x552219,24)
   tray.finish('漆盘远观',distant)
   smallCup=group(distant,'案上方升')
   profile.box(0,-Y+.0016,0,2*X,.0032,2*Z,0x956b3d)
   profile.box(-X-.027,0,0,.055,2*Y,.029,0x98713b)
   for(const i of sides){
     profile.box((X+A)*i*.5,0,0,X-A,2*Y,2*Z,0x98713b)
     profile.box(0,0,(B+Z)*i*.5,2*A,2*Y,Z-B,0x936436)
   }
   profile.finish('方槽和短柄',smallCup)
   milletBed.box(0,-.0055,0,2*A,.012,2*B,0xe5ad4b)
   milletBed.rings([[0,.001,0,A,B],[0,.024,0,0]],0xe5ad4b,12)
   smallGrain=milletBed.finish('粟',smallCup)
   smallGrain.position.y=Y
   poured.rings([[0,0,0,.079,.049],[0,.036,0,0]],0xd59841,18)
   smallHeap=poured.finish('盘中粟',distant)
   smallHeap.position.set(-.032,bed,-.102)
   for(const [i,x] of [-2.44,-1.96,-1.47,1.97,2.28].entries()){
     const wheat=batch()
     for(let j=0;j<10;j++)millet(wheat,rand(-.032,.032),-.06,rand(-.047,.047),rand(.74,1.19),rand(-.132,.126))
     wheat.branch([0,.048,0],[0,-.089,0],.032,rope,.028,6)
     for(let j=0;j<5;j++)wheat.branch([0,-.073+.011*j,0],[0,-.068+.011*j,0],.043,wood,.043,8)
     const item=wheat.finish('檐下晾粟',arcade)
     item.position.set(x,2.34,.432);item.rotation.y=i*.82
     sheaves.push(item)
   }
   if(!window.cityActor){contacts();return}
   const cast=[
     [-.872,-.93,.937,0x92482b,'hand','问价者'],
     [.608,-1.068,-.94,0x2d5154,'hand','守铺人'],
     [-7.43,-.672,1.035,0xac6e40,'hand','看护陶器的人'],
     [5.86,-.64,-.49,0x99451e,'hand','看摊人'],
     [6.18,2.24,2.483,0x445560,'lady','挑选新粮的人']]
   for(const [i,[x,z,yaw,color,role,name]] of cast.entries()){
     const a=cityActor({T,era:2},{name,color,role,hat:i===4||i===1?'bun':'scarf',beard:i===1||i===3,
       trim:i===1?0xc29c6a:0x563621,skirt:i===4?0x994827:0x4e3a2d,hatColor:0x3d3331,
       seed:3387+i*145,detail:i<2?2:1,scale:i===0?.95:1})
     a.root.rotation.y=yaw;a.root.position.set(x,0,z)
     if(i===1){
       const b=batch(),chest=a.mesh.skeleton.bones[1]
       sieve=group(chest,'竹匾',0,-.078,.3)
       hamper(b,0,0,0,.214,.072,straw,0xe5ae42,true)
       b.finish('待量的粟',sieve)
     }
     shadow(x,0,z,.84,.63)
     arcade.add(a.root);people.push(a)
   }
   contacts()
 }
 function winnow(person,t){
   const a=sin(t*1.93),swing=.061*a,reach=.327+.042*cos(t*1.93)
   const y=1.036+.017*sin(t*3.86)
   sieve.position.set(swing,y-1.015,reach)
   sieve.rotation.z=-.046*a
   // Target the underside of the basket in chest coordinates. The wrist
   // offsets match the shared figure's forearm and hand lengths.
   const bones=person.mesh.skeleton.bones
   for(const s of sides){
     const j=s>0?12:6
     const dx=.151*s+swing-bones[j].position.x,drop=1.343-y+.025+.007*a*s
     const lateral=hypot(dx,reach),upper=.285,lower=.328
     const bend=Math.acos(max(-.99,min(.999,(drop*drop+lateral*lateral-upper*upper-lower*lower)/(2*upper*lower))))
     const raise=atan2(lateral,drop)-atan2(lower*sin(bend),upper+lower*cos(bend))
     bones[j].rotation.set(-raise,atan2(dx,reach),0,'YXZ')
     bones[j+1].rotation.x=-bend;bones[j+2].rotation.set(0,0,0)
   }
 }
 // The Shanghai Museum gives the internal dimensions, capacity and
 // overall length. Wall, rounding and socket profile follow the photos.
 const A=.124774/2,B=.069742/2,H=.02323,X=A+.0034,Z=B+.0034,Y=(H+.00315)*.5
 const grip=.187-X,offset=.0935-X,lip=bed+Y*2
 // Draw only strokes discernible on the photographs/rubbing. The exposed
 // face turns with the vessel. Its upper edge is the end opposite the grip.
 function inscriptions(parent){
   const side=[
     // 十八年 and adjoining strokes on the outer wall.
     'M379 53L400 53M389 32L388 80 M386 133Q390 153 368 159M400 129L401 155',
     'M367 228L395 216Q390 243 366 245M367 239L404 227M368 261L401 239M393 241Q400 244 386 262L393 284M373 267L403 262',
     'M364 346L397 324M397 315L395 358M374 331L396 352L408 349M376 351L377 384M377 365L408 364L408 350',
     'M367 434L388 423L384 436L367 441M365 452Q378 439 403 448M374 446L373 463L386 463L386 453M380 446L380 466M391 445L395 467M397 446L402 463',
     'M374 507L372 518L383 518L384 506L375 506M368 527L380 528L381 541M374 520L374 552M390 544L394 505Q409 519 393 528L400 556M408 506L420 504L418 518L410 518L408 506M413 518L412 543M405 530L417 530',
     'M375 602L415 598M395 585L398 627M394 601L382 625M396 600L417 617M397 637L418 636M397 646L419 644',
     'M378 713Q384 691 416 707Q428 712 412 718L380 719M380 731L368 751M382 727L383 754Q382 781 387 785M393 729L387 753M400 727Q393 765 405 785M411 725L403 757M420 725L418 767',
     'M375 839L413 840M397 825L398 898M396 836L376 866M398 839L422 864M391 850L405 855M391 856L381 894M406 854L413 895',
     'M370 931L367 981M370 944L385 940M368 957L378 954M375 968L373 984M399 929L395 952L421 950M402 927L415 934M391 948L392 970L419 969L421 954M407 955L407 971M388 981L423 979M404 982Q405 998 393 1009',
     // Second and third columns.
     'M294 47L348 42M309 30L308 62M326 29L322 101M342 48L340 62L327 65M319 61L304 75M326 62L341 77',
     'M308 151L333 148M321 131L322 171M297 179L345 177M293 194L356 192',
     'M311 234Q338 213 343 246Q344 251 300 264M307 268L328 253',
     'M303 322Q334 298 324 322Q307 340 315 356',
     'M292 418L348 417M317 417L316 441M332 417L333 441M302 440L341 442M301 439L305 464Q320 478 341 465L346 439M303 456L340 454',
     'M289 518L316 507L345 515M318 490L326 549M316 509L305 542',
     'M299 601L321 596L324 617L295 628M321 598L338 602L337 614L311 620M321 623Q327 644 299 650L338 644M299 659L337 654',
     'M297 723L329 710L330 728L339 721M317 716L319 757M288 744L339 736M306 752L304 766M292 761L306 753M324 738L324 757L338 757L340 744M312 767L346 770',
     'M293 845L319 841M300 839L305 850L312 849L313 836M293 856L316 854L314 872L291 873L294 855M304 852L302 894L294 905M289 882L311 881M324 840L345 875M333 838L314 864M337 854L320 902M346 845L341 900',
     'M307 942L343 942M320 944L319 976M289 968Q305 946 347 965M293 979Q329 956 341 973Q338 991 328 995M300 982L312 968M310 993L324 974M336 985L345 1020',
     'M254 39L271 30M258 28L263 57M249 43L274 36M249 52L271 48M255 57L271 56Q282 67 271 74L255 75ZM253 67L274 65M247 48L238 68M246 54L247 86M237 53L241 85M264 77L256 87',
     'M243 154L264 153M256 134L254 176M234 244L255 231L274 232M256 222Q259 253 238 259',
     'M234 328L279 326M251 316L253 343M268 326L268 343M234 335L271 336M235 347L271 348L269 361L239 363ZM237 355L267 354M241 372L273 370M262 371L262 397M235 382L269 381',
     'M235 427L275 424M239 429L254 452M264 426L245 461L273 460M250 511Q252 530 236 533M262 511L267 531M240 543L263 532',
     'M237 604L278 602M255 594L251 614M237 610L274 613M239 621L278 619L269 639L236 640M251 620L250 634M264 620L263 636M240 630L273 629',
     'M236 730L256 720M236 738L256 728M251 732L250 760M244 766L270 762M236 749L269 745',
     'M236 851L271 842M238 859L264 852M232 868L269 859M240 877L273 871M252 876L256 912M246 883L239 902M265 882L273 905',
     'M236 969L260 951M236 981L265 959M236 994L272 961M239 1009L276 974M255 981L273 1018'
   ]
   const base=[
     // Traces of the second inscription, especially 廿六年 and 皆明壹之.
     'M487 53L531 52M496 28L497 60Q507 75 517 59L518 27M482 110L504 99L520 103M507 90L512 138M500 109Q499 137 486 144',
     'M485 171L501 167L499 190M516 159L513 180L491 192M495 196L507 185L516 194L508 201L508 225M484 211L525 206',
     'M489 274L519 273L521 298L493 300L492 276M497 284L519 284M486 310L522 310M505 307L505 345M493 328L518 325M485 350L523 348',
     'M481 416L524 412M503 399L503 457M482 436L490 415M494 421L526 423L526 459M505 431L523 434M493 428L492 456L511 458L510 442',
     'M478 492L519 484M469 506L523 503M474 518L522 511M504 477L502 540L492 558M500 524L476 546M501 532L515 557',
     'M478 565L474 600L506 601L505 567M482 570L481 595M492 569L491 597M499 624L517 662M487 644L496 638',
     'M482 766L528 754M480 780L526 778L520 765M507 779L501 810M492 793L492 807M526 795L524 812M479 854L513 847L533 854M510 847L496 883M511 851L524 877',
     'M431 43L448 72M444 136L451 132M453 235L462 229L464 272M417 318L435 290M429 281L443 285M432 290L445 307',
     'M400 347L400 368L435 369L434 345L414 340M421 352L420 366M440 366L451 346L461 365L464 403M450 365L455 365M451 382L456 382M402 396Q408 367 435 392M419 379L417 429M406 401L431 420M430 400L403 427',
     'M411 447Q419 456 410 470M422 446Q431 452 421 476M433 449Q441 457 435 476M407 484L428 482M422 477L421 491M411 499L433 500L431 520M417 510L432 509',
     'M416 562L435 585M395 640L443 639M417 616L419 672M405 651L396 683M432 644L443 673M391 669L430 663M407 669L399 703M417 665L420 701M432 665L444 695',
     'M342 34L373 31L382 38L378 49L353 49L344 39M351 35L351 43M366 33L365 46M340 56L375 55L368 68L347 68M352 85L378 86L377 104M362 86L359 113',
     'M329 171L373 173M339 158L340 195L382 193M349 175L370 185M329 225L364 222M354 204L354 256M338 264L376 259',
     'M333 300L365 297L360 310L345 310M348 296L352 353M335 324L359 323M338 337L331 344M359 335L366 353M321 486L345 485M327 538L341 535',
     'M306 611L365 605M335 594L335 633M327 618L301 633M346 611L366 641M312 638L354 640L348 668L310 669ZM326 641L329 664M343 642L340 659',
     'M306 702L319 697L321 716M307 707L302 752L317 756L323 716M334 697L351 696L351 735L330 731M337 692L330 738M317 724L339 721M346 717L349 702',
     'M303 776L301 804L283 841M296 800L307 818L298 845M326 778L348 812M341 779L319 818M342 821L340 851',
     'M244 48L256 30L270 47L244 48L263 65M242 65L255 80M280 39L314 42L309 65L282 61M277 80L305 86L300 99L277 92Z',
     'M262 159L306 164M279 136L271 153M297 138L305 154M267 143L309 144L325 152M269 170L312 177L310 190L266 182L282 171M278 180L274 201M293 183L290 196M305 183L314 207M249 239L271 207L302 228M270 219L286 239L261 241M239 161L225 211M255 167L236 221',
     'M241 293L282 297M242 284Q247 347 232 379M266 308L266 344M241 316L289 316M257 326L260 339L279 339L279 321M243 349L288 348M239 359L282 363L293 350M273 361L246 383M260 363L290 383',
     'M241 448L283 447L283 468L244 471M251 440L252 467M273 432L267 468M241 473L290 478M264 478L267 506M249 485L277 489L268 506M245 531L271 524M237 550L258 551L269 575L264 590L236 580L239 561L257 560M250 596L244 633M275 594L293 603L287 621M248 606L278 636',
     'M224 685L251 676L277 683M248 686L247 739M237 707L225 739M250 703L266 736M220 789L242 775L268 788M244 770L238 801M214 809L261 794M220 817L268 807M218 800L220 867L251 861L257 792M222 823L249 823L245 840L226 838L226 854L247 851M228 862L222 883M207 887L255 885',
     'M129 70L178 54M127 80L181 64M134 85L175 73M150 53L147 116M142 84L134 116M150 79L159 114M179 39L178 113M172 50L192 38L209 66M167 71L194 63L193 116M168 74L169 111',
     'M136 148L166 148L165 157L138 157ZM151 149L150 215M131 176Q150 162 165 174M130 185L148 176L164 185M146 190L139 211M150 189L162 210M172 150L206 147L196 162M174 175L201 174M191 155L193 210L184 219M170 185L168 209L181 208',
     'M152 357L176 346M157 364L179 353M166 345L165 396M181 356L198 345M130 403L182 393L181 429L131 430L131 403M151 400L151 428M132 417L182 414',
     'M119 455L116 510Q130 520 152 512L160 461L122 455M133 455Q139 479 124 504M146 456L144 481L153 492M122 484L139 482M162 457L184 446L192 459L188 514Q176 525 166 515M167 461L168 506M178 453L178 508M163 492L186 493',
     'M113 579Q148 548 190 578M153 549L152 573M115 587L186 586M113 599L182 596M129 570L135 642L175 637L175 566M141 610L165 606L164 617L144 619L146 630L166 629M147 642L144 654M158 641L165 656M131 663L187 655',
     'M141 713L140 733L155 734M152 704L154 754M158 728L169 728L169 703M123 759L154 755L181 758'
   ]
   function etch(paths,bottom){
     const sheet=document.createElement('canvas')
     sheet.height=1536;sheet.width=bottom?896:320
     const ctx=sheet.getContext('2d')
     const w=bottom?534:198,h=bottom?917:1027
     ctx.scale(sheet.width/w,sheet.height/h)
     ctx.translate(bottom?-10:-227,bottom?-16:-16)
     ctx.lineCap=ctx.lineJoin='round'
     const draw=(path,col,width,dx,dy)=>{
       ctx.save();ctx.translate(dx,dy);ctx.strokeStyle=col;ctx.lineWidth=width
       ctx.stroke(path);ctx.restore()
     }
     for(const [i,d] of paths.entries()){
       const stroke=new Path2D(d),k=bottom?1.2:1
       const early=i<3||bottom&&i>=paths.length-4
       ctx.globalAlpha=early?.98:rand(.49,.83)
       draw(stroke,'rgba(252,221,146,.92)',3.95*k,-.82*k,-1.26*k)
       draw(stroke,'rgba(84,48,22,.94)',3.45*k,.27*k,.23*k)
       draw(stroke,'#211710',2.25*k,.62*k,.79*k)
     }
     const texture=new T.CanvasTexture(sheet)
     texture.anisotropy=4;texture.colorSpace=T.SRGBColorSpace
     const mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
     const plate=new T.Mesh(new T.PlaneGeometry((bottom?Z:Y)*2-.0018,2*X-.00165),mat)
     plate.name=bottom?'底部 · 廿六年诏文节摹':'器壁 · 秦孝公十八年节摹'
     plate.rotation.set(bottom?PI/2:0,0,-PI/2)
     plate.position.set(0,bottom?-Y-.00008:0,bottom?0:Z+.00008)
     plate.renderOrder=2;plate.receiveShadow=false
     parent.add(plate)
   }
   etch(side,false);etch(base,true)
 }
 // All surface marks follow object coordinates. A worn casting reflects
 // light at the lip, in contrast with the much quieter wood of the tray.
 function material(metal=false){
   const mat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,
     specular:metal?0xb5b18c:0x4b3422,shininess:29})
   mat.customProgramCacheKey=()=>metal?'qinBronze':'qinTray'
   mat.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 localMark;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nlocalMark=position*1000.;')
     s.fragmentShader=`
       varying vec3 localMark;
       float grit(vec2 v){
         vec3 p=fract(v.xyx*vec3(.1317,.1031,.1493));
         p+=dot(p,p.yzx+27.97);
         return fract((p.x+p.y)*p.z);
       }
       float grainNoise(vec2 v){
         vec2 p=floor(v),t=fract(v);
         t=t*t*(3.-2.*t);
         return mix(mix(grit(p),grit(p+vec2(1.,0.)),t.x),
           mix(grit(p+vec2(0.,1.)),grit(p+vec2(1.)),t.x),t.y);
       }
     `+s.fragmentShader.replace('#include <color_fragment>',
       '#include <color_fragment>\n'+(metal?`
         vec2 v=localMark.xz+vec2(.27,.936)*localMark.y;
         float g=grainNoise(v*.23)*.49+grainNoise(v*.63)*.28+grainNoise(v*2.61)*.23;
         float b=grainNoise(v*4.81);
         float oxide=smoothstep(.33,.67,grainNoise(v*.11)*.43+g*.57);
         float fleck=smoothstep(.39,.84,.56*oxide+.22*g+.22*b);
         vec3 dye=diffuseColor.rgb*vec3(.77,.88,1.07);
         dye=mix(dye,dye*vec3(.61,.48,.416),.86*oxide);
         dye=mix(dye,vec3(.060,.170,.135),fleck*.84);
         diffuseColor.rgb=dye*(.55+.38*g+.54*b+.46*step(.84,b));
       `:`
         vec2 v=localMark.xz+vec2(.55,.78)*localMark.y;
         v.y+=3.7*sin(v.x*.036+v.y*.012)+1.2*sin(v.x*.095+v.y*.09);
         float rings=grainNoise(v*vec2(.025,.36))*.68+grainNoise(v*vec2(.027,1.2))*.32;
         float flecks=grainNoise(v*vec2(.136,5.77));
         diffuseColor.rgb*=.63+.51*rings+.23*flecks;
         diffuseColor.rgb*=.98+.12*sin(v.y*.94+3.43*rings);
       `))
     if(metal)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',
       '#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(b-.5,.5-g,0.)*.33);')
   }
   return mat
 }
 function casting(parent){
   const c=batch(),n=6,cols=4*(n+1)
   // Continuous folded profile. Floor, inner wall, rounded lip, outer
   // wall and base are the two sides of one closed bronze casting.
   const outline=(i,a,b,r)=>{
     i%=cols
     const corner=Math.floor(i/(n+1)),phi=(corner+i%(n+1)/n)*PI*.5
     return [(corner===0||corner===3?1:-1)*(a-r)+r*cos(phi),(corner<2?1:-1)*(b-r)+r*sin(phi)]
   }
   const layers=[
     [0,0,-Y,0,0x977146],[X-.0012,Z-.0012,-Y,.00164,0x977146],
     [X-.00045,Z-.00045,-Y+.00026,.00212,0xe0b977],
     [X,Z,-Y+.00093,.00235,0xbf8a4a],
     [X,Z,Y-.00078,.00215,0xb98649],
     [X-.0003,Z-.0003,Y-.00015,.00191,0xe3bf7a],
     [X-.00064,Z-.00064,Y,.00162,0xf8d694],
     [A+.00053,B+.00053,Y,.00122,0xc69d59],
     [A,B,Y-.00038,.00103,0xe9bd6e],
     [A,B,Y-H+.0008,.00104,0x714c2b],
     [A-.00063,B-.00063,Y-H,.00108,0x825430],
     [0,0,Y-H,0,0xb18e54]]
   c.cloth(cols,layers.length-1,(u,v,i,j)=>{
     const [a,b,y,r]=layers[j],[x,z]=outline(i,a,b,r)
     return [x,y,z]
   },(u,v,i,j)=>layers[j][4],1,true)
   // Rounded, hollow short handle and the small hole near its midpoint.
   const L=(grip-X)*.5,cx=-(grip+X)*.5,w=.0151,h=Y-.00018,r=.0041,t=.0023
   for(const s of sides){
     for(const inside of [0,t]){
       c.cloth(32,1,(u,v,i)=>{
         const a=tau*u,mag=inside?.00149:.00181
         const x=L*(-1+2*clamp(i/8)-2*clamp((i-16)/8)),z=(w-r)*(-1+2*clamp((i-8)/8)-2*clamp((i-24)/8))
         return [cx+mix(mag*cos(a-PI*.75),x,v),s*(h-inside),mix(mag*sin(a-PI*.75),z,v)]
       },inside?0x442a18:0xb48853)
     }
     c.cloth(24,1,(u,v)=>{
       const a=tau*u
       return [cx+(.00181-v*.00032)*cos(a),s*(h-v*t),(.00181-v*.00032)*sin(a)]
     },0x4d3119)
   }
   const profile=[[0,w,h,r],[.0006,w,h,r],[2*L-.00065,w,h,r],[2*L,w-.0006,h-.00065,r-.001],
     [2*L,w-t+.00032,h-t+.00055,r-.0012],[2*L-.00049,w-t,h-t,r-.0012],[0,w-t,h-t,r-.0012]]
   for(let j=0;j<4;j++)c.cloth(j%2?n:n+1,profile.length-1,(u,v,i,p)=>{
     const [l,b,a,d]=profile[p],[y,z]=outline(j*(n+1)+i,a,b,d)
     return [-X-l,y,z]
   },(u,v,i,p)=>p>4?0x3f2b1e:p>=2?0xe0b671:0xb7864c)
   c.finish('商鞅方升 · 方槽与空心短柄',parent,material(true))
   inscriptions(parent)
 }
 function utensils(parent){
   const timber=material(),tray=batch()
   tray.rings([[0,top,0,.182,.151],[0,bed-.005,.0,.192,.172],[0,bed+.009,0,.203,.185],
     [0,bed+.012,0,.203,.185],[0,bed+.013,0,.196,.178],[0,bed+.002,0,.183,.167],
     [0,bed,0,.174,.156],[0,bed,0,0,0]],0x572919,90)
   for(const [r,z,y,h,c] of [[.199,.181,.01294,.0025,red],[.183,.166,.00196,.001,0xad4725],[.151,.138,.00011,.0007,0x8c391c]]){
     tray.rings([[0,bed+y,0,r,z],[0,bed+y+.00023,0,r-h,z-h]],c,90)
   }
   const lace=(u,t)=>[.1927*cos(u*tau)*(1+.018*t),bed+.0108+.00257*t,.1761*sin(u*tau)*(1+.018*t)]
   for(let j=0;j<72;j++)tray.cord([lace(j/72,-.99),lace((j+.52)/72,.98),lace((j+1)/72,-.99)],.00036,red,.00046,3)
   tray.finish('漆木盘',parent,timber)
   const mat=batch()
   mat.box(0,top+.002,.016,.524,.0038,.608,0xaf7445,.12)
   for(let j=0;j<=130;j++){
     const i=j-65
     mat.box(.00051*i,top+.0043,.015+i*.00425,.496,.00092,.00136,j%2?0xc9915c:0x895128,.12)
   }
   for(const s of sides)for(let j=0;j<7;j++)
     mat.box(s*(.211+j*.0041),top+.0051,.015-.025*s,.0024,.00058,.576,j<2?soot:red,.12)
   mat.finish('案上织席',parent,timber)
   const tool=group(parent,'木片 · 沿口刮粟')
   const edge=batch()
   edge.box(0,.0047,0,.0056,.0094,.111,0xd7954f)
   for(const s of sides){
     edge.branch([s*.00137,.00934,-.0553],[s*.00137,.00934,.0553],.00138,0xeda656,.00138,7)
     edge.box(0,.005,s*.0554,.00572,.0094,.00051,0xa46636)
     for(const n of [.043,.0448,.0484])
       edge.box(0,.0053,s*n,.00586,.01062,.00086,0x76401e)
   }
   edge.finish('木概',tool,timber)
   // Feather both outlines directly in tray coordinates. Canvas blur
   // on some WebKit versions leaves two hard rectangles under the vessel.
   const w=.229,d=.115,n=128,m=64,bytes=new Uint8Array(n*m*4)
   for(let i=0;i<n*m;i++){
     const x=((i%n+.5)/n-.5)*w-.014,z=((Math.floor(i/n)+.5)/m-.5)*d
     const body=max(abs(x)-X,abs(z)-Z)
     const stem=max(-grip-x,x+X,abs(z)-.0149)
     bytes.set([255,255,255,Math.round(255*sm(.5-min(body,stem)/.018))],4*i)
   }
   const map=new T.DataTexture(bytes,n,m)
   map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
   const shade=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
     map,color:0x190c09,transparent:true,opacity:.66,depthWrite:false}))
   shade.position.set(-.011,bed+.00023,.004)
   shade.rotation.x=-PI/2;shade.userData.noTouch=true;parent.add(shade)
   return {shade,tool}
 }
 let phase='heaped',swept=0,dragging=false,automatic=false,cursor=0,elapsed=0
 let inspected=0,bottom=0,empty=0,heaped=1,tip=0,returnFrom=0,resting=0,dropped=0
 let reading=false,oldBottom=0,clock=-1,up=false
 const phi=.479
 const bearing=()=>inspected*mix(1.10,1.28,bottom)
 const tilt=ratio=>mix(phi-.047*sm((1.026-ratio)/.61),1.074,inspected)
 function status(){
   const flow=elapsed-returnFrom*.8
   const flowing=phase==='pour'&&!returnFrom&&elapsed>=.16&&elapsed<.83?'pour':
     phase==='fill'&&flow>=0&&flow<.89?'fill':''
   return {phase,swept,flowing}
 }
 const busy=()=>phase==='fill'||phase==='pour'
 function press(cmd){
   if(busy())return
   if(cmd==='level'&&swept<1&&phase!=='side'&&phase!=='base'){
     automatic=true;phase='sweeping';dragging=false
   }
   if(cmd==='side'||cmd==='base'){
     if(cmd===phase)return
     dragging=automatic=false
     reading=cmd==='base';elapsed=0;oldBottom=bottom
     returnFrom=inspected;phase='pour'
   }
   if(cmd==='fill'&&(swept>0||inspected)){
     dragging=automatic=false
     returnFrom=inspected;oldBottom=bottom;elapsed=0;phase='fill'
   }
 }
 function advance(dt){
   if(phase==='sweeping'){
     if(automatic)swept=min(1,swept+dt*.83)
     else swept=min(cursor,swept+dt*3.84)
     if(swept>=1){automatic=false;dragging=false;phase='level'}
   }
   if(phase==='pour'){
     elapsed+=dt
     if(!returnFrom){
       // Tip the mouths away from the viewer over the far end of
       // the tray. Only when empty can the underside face the eye.
       tip=sm(elapsed/.51)
       empty=sm((elapsed-.17)/.61)
       inspected=sm((elapsed-.64)/.73)
       resting=sm(elapsed/.32)
     }
     const t=returnFrom?sm(elapsed/.81):inspected
     bottom=mix(oldBottom,reading?1:0,t)
     if(t>=1)phase=reading?'base':'side'
   }
   if(phase==='fill'){
     elapsed+=dt
     const lower=returnFrom?sm(elapsed/.86):1
     inspected=returnFrom*(1-lower);bottom=oldBottom*(1-lower);tip=0
     const t=clamp((elapsed-returnFrom*.8)/.92)
     empty=returnFrom*(1-sm(t/.62))
     heaped=sm((t-.36)/.64)
     resting=1-sm((t-.51)/.49)
     if(!returnFrom)resting*=sm(t/.19)
     if(t>.27){swept=0;cursor=0}
     if(t>=1){phase='heaped';dropped=0}
   }
   if(phase==='level')resting=min(1,resting+dt*2.8)
   dropped=min(1,dropped+min(dt*1.74,max(swept-dropped,0)))
 }
 const scraperX=()=>mix(-X-.0031,X+.0031,swept)
 function heightAt(x,z){
   const dx=x-scraperX()-.00255
   const mound=max(0,1-hypot((x-.005)/A,(z+.0014)/B))
   const crest=sm(swept/.22)*(1-sm((swept-.84)/.16))
   const ridge=.0108*crest*max(0,1-abs(z/B)**2)*exp(-abs(dx-.003)*86)
   const value=heaped*sm(dx/.002)*(.024*mound+ridge)
   const fall=empty*(1.64-1.29*empty)*(1+z/B)*H*1.37+H*empty**2
   return Y+max(-H,value-fall*(1+value/H))
 }
 function seeds(parent,cup){
   // Mesh only the moving skin of the grain. A continuous bed fills
   // the gaps beneath separate kernels. Fixed seeds never redraw while idle.
   const geometry=new T.IcosahedronGeometry(1,0)
   const attr=geometry.attributes.position,body=[]
   for(let i=0;i<attr.count;i++){
     const a=attr.getY(i),b=attr.getX(i),k=.828+.358*a
     body.push(k,k*(.985-.167*b),k*(.913-.102*b))
   }
   geometry.setAttribute('color',new T.Float32BufferAttribute(body,3))
   const mat=new T.MeshLambertMaterial({vertexColors:true}),shape=new T.Object3D()
   const hues=[0xf6bc60,0xdda038,0xf8cd72,0xedb451,0xd68631,0xf0c063,0xffda7a]
   function scatter(name,n,g,point){
     const mesh=new T.InstancedMesh(geometry,mat,n)
     mesh.name=name;mesh.userData.noTouch=true
     g.add(mesh)
     mesh.frustumCulled=false
     for(let i=0;i<n;i++){
       shape.position.set(...point(i))
       shape.rotation.set(rand(-.38,.41),rand(-PI,PI),rand(-.43,.38))
       const r=rand(.00085,.00130)
       shape.scale.set(r*1.29,r*.79,r*.91)
       shape.updateMatrix()
       mesh.setMatrixAt(i,shape.matrix);mesh.setColorAt(i,new T.Color(any(hues)).multiplyScalar(rand(.8,1.06)))
     }
     return mesh
   }
   const n=77,m=46
   const bedMesh=batch()
   bedMesh.cloth(n,m,(u,v)=>[(u*2-1)*A,0,(v*2-1)*B],0xd68c39,()=>rand(.58,.98),true)
   const skin=bedMesh.finish('粟粒下的粟层',cup)
   // A few best-candidate samples avoid both a lattice and conspicuous
   // gaps, without having to integrate thousands of resting particles.
   const occupied=new Map(),cell=.0021
   const kernels=scatter('粟粒',n*m,cup,()=>{
     let x,z,k,best=-1
     for(let i=0;i<5;i++){
       const u=rand(-A+.001,A-.001),v=rand(-B+.001,B-.001)
       const slot=Math.floor(u/cell)*93+Math.floor(v/cell)
       let score=cell*cell
       for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
         const near=occupied.get(slot+a*93+b)
         if(near)score=min(score,(u-near[0])**2+(v-near[1])**2)
       }
       if(score>best){best=score;x=u;z=v;k=slot}
       if(score>=cell*cell)break
     }
     occupied.set(k,[x,z]);return [x,0,z]
   })
   const yNoise=Array.from({length:n*m},()=>rand(-.00118,-.00049))
   const spilled=scatter('沿盘散落的粟',157,parent,()=>{
     const a=rand(0,tau),r=rand(.63,1)
     return [.158*cos(a)*r,bed+.00101,.134*r*sin(a)]
   })
   // No loose grain inside the footprint of the handle.
   const data=spilled.instanceMatrix.array
   for(let i=0;i<data.length;i+=16)if(data[i+12]<0&&abs(data[i+14])<.024)data[i+14]+=.059
   const rolls=Array.from({length:384},()=>[rand(.06,.97),rand(-1,1),rand(.009,.046),rand(.7,1.24)])
   const extra=scatter('刮下的余粟',rolls.length,parent,()=>[0,0,0])
   const heap=group(parent,'倒出的粟',-.032,bed,-.102)
   const cone=batch()
   function slope(a,r){
     const u=r*(1+.035*sin(7*a+2*r)+.04*cos(3*a))
     return [.079*u*cos(a),.036*(1-r),.049*u*sin(a)]
   }
   cone.cloth(66,28,(u,v)=>slope(u*tau,v),0xcf8b3d,()=>rand(.63,1.24))
   const cap=cone.finish('盘中粟层',heap)
   cap.castShadow=cap.receiveShadow=false
   scatter('盘中粟粒',3800,heap,i=>{
     // Jitter in physical space so no spiral is visible at the peak.
     const r=sqrt((i+.5)/3800)
     const p=slope(i*2.39996+rand(-.015,.015)/(r+.03),min(1,r+rand(-.01,.01)))
     p[1]+=rand(.000031,.00062)
     return p
   })
   const free=Array.from({length:342},()=>[rand(),rand(-1,1),rand(-1,1)])
   const stream=scatter('流动的粟',free.length,parent,()=>[0,0,0])
   skin.frustumCulled=false;skin.castShadow=skin.receiveShadow=false
   function updatePile(){
     const attr=skin.geometry.attributes.position,a=kernels.instanceMatrix.array
     skin.visible=kernels.visible=empty<.954
     if(!skin.visible)return
     for(let i=0;i<attr.count;i++)
       attr.setY(i,heightAt(attr.getX(i),attr.getZ(i))-.0011)
     attr.needsUpdate=true
     skin.geometry.computeVertexNormals()
     for(let i=0;i<n*m;i++){
       const j=i*16
       a[j+13]=heightAt(a[j+12],a[j+14])+yNoise[i]
     }
     kernels.instanceMatrix.needsUpdate=true
   }
   function sweep(){
     const attr=extra.instanceMatrix,a=attr.array
     extra.visible=swept>.035
     if(!extra.visible)return
     rolls.forEach(([at,w,travel,speed],i)=>{
       const j=i*16,side=i%6===0
       if(swept<at*.19){a[j+13]=bed-.06;return}
       const t=clamp((dropped-.16-at*.47)*2.76*speed)
       const front=side?(swept-at+.05)*7:(swept-.862-.082*at)*14
       const x=side?min(X,scraperX()+.004,mix(-A,A,at)):min(X,max(-A,scraperX()+.0045+.006*w))
       const z=side?Z*(i%2?1:-1):w*B
       const f=clamp(t*clamp(front))
       const h=bed+Y+heightAt(x,z)
       a[j+12]=x+f*travel*(side?.18:max(.13,.91-w*w*.64))
       a[j+13]=mix(h,bed+.00092,f*f)+.002*sin(f*PI)
       a[j+14]=z+(side?Math.sign(z):w*.224)*travel*f
     })
     attr.needsUpdate=true
   }
   function falling(){
     const pouring=phase==='pour'&&!returnFrom
     const t=elapsed-(pouring?.16:returnFrom*.8),length=pouring?.67:.89
     const size=pouring?sm((t-.066)/.55):empty
     heap.visible=size>.002
     if(heap.visible)heap.scale.setScalar(Math.cbrt(size))
     stream.visible=(phase==='fill'||pouring)&&t>0&&t<length
     if(!stream.visible)return
     const attr=stream.instanceMatrix,a=attr.array
     // The falling kernels begin at the tipped rear lip, or enter
     // the field of view diagonally from above to refill the measure.
     const lipY=cup.position.y+Y*cos(cup.rotation.x)+B*sin(cup.rotation.x)
     const lipZ=cup.position.z+Y*sin(cup.rotation.x)-B*cos(cup.rotation.x)
     free.forEach(([start,x,z],i)=>{
       const j=i*16
       const k=(t*5+start)%1,dt=k*.21
       if(dt>t||length-t<.21-dt){a[j+13]=bed-.04;return}
       if(pouring){
         const target=.026*size*max(0,1-hypot(.72*x,.6*z))
         a[j+12]=x*A*.94-.032*k
         a[j+13]=mix(lipY,bed+.0008+target,k*k)
         a[j+14]=mix(lipZ,-.102+.027*z,k)
       }else{
         const ex=.042*x,ez=.024*z
         a[j+12]=ex*(.35+.65*k)+.100*(1-k)
         a[j+13]=mix(lip+.235,bed+Y+heightAt(ex,ez),k*k)
         a[j+14]=ez*(.47+.53*k)-.123*(1-k)
       }
     })
     attr.needsUpdate=true
   }
   return ()=>{updatePile();sweep();falling()}
 }
 // The handover between scales never fills or rights the measure again.
 const q=new T.Quaternion(),across=V(1,0,0),vertical=V(0,1,0)
 function positionVessel(vessel){
   const angle=-(1.41*tip*(1-inspected)+PI*.5*(inspected+bottom))
   const lift=.024*tip*(1-inspected)+sin(inspected*PI)*.032+sin(bottom*PI)*.021
   const seat=Y*abs(cos(angle))+Z*abs(sin(angle))
   vessel.position.set(0,bed+seat+lift,0)
   vessel.quaternion.setFromAxisAngle(vertical,bearing()).multiply(q.setFromAxisAngle(across,angle))
   return lift
 }
 function compose(){
   const vessel=group(close,'方升')
   const {shade,tool}=utensils(close)
   casting(vessel)
   const updateGrains=seeds(close,vessel)
   let cache=''
   return ()=>{
     const key=[swept,empty,inspected,resting,bottom,tip,dropped,phase].join()
     if(cache===key&&!busy())return
     cache=key
     const lift=positionVessel(vessel)
     shade.material.opacity=mix(.74,.156,clamp(lift*27))
     shade.rotation.order='YXZ';shade.rotation.y=bearing()
     shade.position.set(-.014*cos(bearing())+.003,bed+.00023,.014*sin(bearing())+.003)
     shade.scale.y=1-.59*inspected*(1-bottom)
     const slide=sm(resting)
     tool.position.set(mix(scraperX(),.132,slide),mix(lip+.00017,bed+.00298,slide)+sin(slide*PI)*.034,-.021*slide)
     tool.rotation.set(0,slide*.31,slide*PI*.5)
     updateGrains()
   }
 }
 // Gesture coordinates are ray intersections with the actual rim.
 const ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),-root.position.y-lip),hit=V()
 function onRim(camera,u,v){
   ray.setFromCamera({x:2*u-1,y:1-2*v},camera)
   return ray.ray.intersectPlane(plane,hit)?.sub(root.position)
 }
 function drag(camera,u,v,kind){
   if(kind==='cancel'||kind==='end'){
     const held=dragging
     dragging=false
     if(held&&cursor>.942)cursor=1
     return held
   }
   if(busy()||inspected||swept>=1||!camera)return false
   const point=onRim(camera,u,v)
   if(!point)return false
   if(kind==='start'){
     dragging=abs(point.x)<X+.023&&abs(point.z)<.077
     if(dragging){automatic=false;cursor=swept}
   }
   if(!dragging)return false
   cursor=max(cursor,clamp((point.x+X+.0031)/(2*X+.0062)))
   if(cursor>0)phase='sweeping'
   return true
 }
 function tap(camera,u,v){
   if(busy()||!camera)return
   if(inspected){
     if(abs(v-.5)<.32)press(phase==='side'?'base':'side')
     return
   }
   const point=onRim(camera,u,v)
   if(point&&point.x>-grip-.014&&point.x<X+.017&&abs(point.z)<.061)
     press(swept===1?'side':'level')
 }
 const extent=(ratio,zoom)=>max(.142+.134*inspected,mix(.252,.165,inspected)/ratio)/zoom
 function pan(state,dx,dy,width,height,scale=1,u=.5,v=.5){
   if(!(width>0&&height>0))return
   dragging=false
   const ratio=width/height,old=state.pressZoom||1,zoom=max(1,min(2.85,old*scale))
   const before=extent(ratio,old),after=extent(ratio,zoom)
   const limit=(1-1/zoom)*extent(ratio,1)*.5
   const bound=(a,b)=>max(-b,min(b,a))
   state.pressX=bound((state.pressX||0)+(u-.5)*ratio*(before-after)-dx*before/height,limit*ratio)
   state.pressZ=bound((state.pressZ||0)+(v-.5)*(before-after)-dy*before/height,limit)
   state.pressZoom=zoom
 }
 function lens(state,camera,width,height,amount=1){
   const k=sm(amount),ratio=width/height,down=state.pressZ||0
   const s=sin(tilt(ratio)),c=cos(tilt(ratio))
   const heading=mix(-.124-.052*sm((1.026-ratio)/.61),0,inspected)
   const d=.316+.251*sm((1.058-ratio)/.64),right=state.pressX||0
   const target=V(root.position.x-offset*.63*cos(bearing())+right*cos(heading)+s*down*sin(heading),
     root.position.y+lip-.003+inspected*mix(.02,0,bottom)-c*down,
     root.position.z+.002+offset*sin(bearing())-right*sin(heading)+s*down*cos(heading))
   const end=target.clone().add(V(d*c*sin(heading),d*s,d*c*cos(heading)))
   const q=camera.quaternion.clone(),m=camera.projectionMatrix.elements
   const dx=m[8]*(1-k),dy=mix(m[9],.018,k)
   camera.position.lerp(end,k)
   camera.lookAt(target);camera.quaternion.slerp(q,(1-k)**3)
   camera.near=mix(camera.near,.027,k)
   const size=extent(ratio,state.pressZoom||1)
   camera.fov=mix(camera.fov,min(131,atan2(size*.5,d)*360/PI),k)
   camera.zoom=mix(camera.zoom,1,k)
   camera.updateProjectionMatrix()
   m[8]=dx;m[9]=dy
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   camera.updateMatrixWorld()
 }
 function sync(p,on){
   p.el.classList.toggle('measuring',on)
   if(!on){
     if(p.grainNote)p.grainNote.hidden=true
     p.grainKey=''
     return
   }
   if(!p.grainNote){
     p.grainNote=document.createElement('div')
     p.grainNote.className='shan-typecase grain-note'
     p.grainNote.setAttribute('aria-live','polite')
     p.el.append(p.grainNote)
   }
   p.grainNote.hidden=!!p.reading
   const key=phase+'.'+automatic
   if(p.grainKey===key&&p.works.querySelector('[data-shan^="grain:"]'))return
   p.grainKey=key
   const [title,line]={
     heaped:['沿器口向右，刮去多出的粟','商鞅方升 · 据实物拟制'],
     sweeping:[automatic?'木片沿口，余粟落盘':'把木片推到右边','商鞅方升 · 据实物拟制'],
     level:['粟齐器口，正好一升','这件方升的实测容积为 202.15 毫升'],
     pour:[returnFrom?'两道刻铭，相隔一百二十三年':'倾出粟粒，转看器壁','商鞅方升 · 铭文节摹'],
     side:['器壁上的「十八年」','前 344 年 · 秦孝公十八年制器 · 铭文节摹'],
     base:['器底的「廿六年」','前 221 年 · 秦统一后加刻诏书 · 铭文节摹'],
     fill:['再盛一把粟','商鞅方升 · 据实物拟制']
   }[phase]
   p.grainNote.textContent=title
   const small=document.createElement('small')
   small.textContent=line;p.grainNote.append(small)
   const opts=phase==='base'||phase==='side'||phase==='pour'?
     [[phase==='base'?'grain:side':'grain:base',phase==='base'?'转看器壁':'翻看器底'],['grain:fill','再盛']]:
     phase==='level'||phase==='fill'?[['grain:side','看铭文'],['grain:fill','再盛']]:
     [['grain:level','刮平'],['grain:side','看铭文']]
   opts.push(['work:fangsheng','读方升'],['spot:qinMarket','回市口'])
   p.works.innerHTML=opts.map(([cmd,label])=>'<button data-shan="'+cmd+'"'+
     ((busy()||automatic)&&cmd.startsWith('grain:')?' disabled':'')+'>'+label+'</button>').join('')
 }
 let animate
 function update(t,dt,near,camera){
   const distance=camera.position.distanceTo(root.position)
   // The back of the tray masks the street for the close lens. Avoid
   // submitting every roof tile and all five skeletons in that view.
   arcade.visible=near&&distance<57&&distance>1.39
   stall.visible=near&&distance<31
   close.visible=stall.visible&&distance<2.52
   distant.visible=!close.visible
   if(!arcade.visible&&!stall.visible)return
   if(!up){market();up=true}
   if(distance>2){
     sheaves.forEach((m,i)=>m.rotation.z=.026*sin(t*1.18+i*.5)+.012*sin(t*3.1))
     people.forEach((a,i)=>{
       a.gaze(.22*sin(.52*t+i)+.04,.201+.157*cos(.89*t+i))
       a.pose(t+i)
       if(i===1)winnow(a,t)
     })
   }
   if(t!==clock){
     clock=t
     advance(min(.088,dt))
   }
   if(!close.visible){
     if(stall.visible){
       positionVessel(smallCup)
       smallGrain.visible=empty<.9
       smallGrain.scale.y=max(.018,heaped*(1-swept)*(1-empty))
       smallHeap.visible=empty>.02
       smallHeap.scale.setScalar(Math.cbrt(empty))
     }
     return
   }
   animate??=compose()
   animate()
 }
 return {lens,update,blocks,sync,pan,tap,drag,press,status}
}
