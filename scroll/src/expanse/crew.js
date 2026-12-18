// On the trading boats one observer may be among the crew while another
// fold shows the same boat as a single stroke. Only build a deck on approach.
window.ShanCrew=(()=>{
'use strict'
const racks=new WeakMap()
return function(T,parent,kind,seed,silhouettes){
 const scale=parent.scale.x
 let deck
 return function update(t,span,distance){
   const near=span<73*scale&&distance<42*scale
   if(!near&&!deck)return
   deck??=build()
   for(const mark of silhouettes)mark.visible=!near
   deck.root.visible=near
   if(near)deck.update(t)
 }
 function build(){
   const {sin,cos,hypot,PI,min,max,atan2,acos}=Math,tau=PI*2
   const {group,batch,rand}=ShanBrush(T,parent,3918)
   if(!racks.has(T))racks.set(T,new Map())
   const gear=racks.get(T)
   const root=group(parent,'舟上人家'),tools=batch(),shade=batch()
   const iron=0x2e2822,oak=0x6e4028,wood=0xa56538,straw=0xd5a354,hemp=0xac783b,
     brass=0xd19147,dark=0x38291d,linen=0xf2d299,red=0xb54226
   const sides=[-1,1],large=kind==='junk',sail=kind==='sail'
   const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
   const V=(...a)=>new T.Vector3(...a)
   if(!large)root.add(TradeShip(T,sail?1:kind==='fishing'?2:0,seed,false))
   let personCount=0
   function actor(x,y,z,angle,spec){
     const person=cityActor({T,era:3},{role:'sailor',detail:2,seed:317+seed*21+personCount++,...spec})
     person.root.position.set(x,y-.006,z);person.root.rotation.y=angle
     root.add(person.root)
     person.bones=person.mesh.skeleton.bones
     return person
   }
   // The two bone lengths and the shoulder sockets are those of cityActor.
   // Work in chest space so the sleeves follow a pull all the way through.
   function grip(person,s,x,y,z){
     const arm=s===1?12:6,b=person.bones
     const dx=x-b[arm].position.x,dy=1.343-y,d=hypot(dx,z)
     const a=.285,l=.328
     const bend=acos(max(-.995,min(.999,(dy*dy+d*d-a*a-l*l)/(2*a*l))))
     const raise=atan2(d,dy)-atan2(l*sin(bend),a+l*cos(bend))
     b[arm].rotation.set(-raise,atan2(dx,z),0,'YXZ')
     b[arm+1].rotation.set(-bend,0,0)
     b[arm+2].rotation.set(0,0,0)
   }
   // A bent knee shortens the leg. Set the hip height from both feet
   // and keep the soles flat on the boards as the sailor shifts weight.
   function brace(person,pull){
     const bones=person.bones,flex=.31+.17*pull
     const spread=person.root.rotation.y<0?-.208:.208
     const drop=.411*(2-cos(spread-flex*.5)-cos(spread+flex*.5))
     bones[0].position.y-=drop
     for(const s of sides){
       const leg=s===1?9:3,angle=spread*s-flex*.5
       bones[leg].rotation.x=angle
       bones[leg+1].rotation.x=flex
       bones[leg+2].rotation.x=-angle-flex
     }
   }
   // The three lengths meet in the actual gripping hands. The only
   // per-frame change to the line is the transform of each length.
   function line(count,radius,color){
     const mesh=new T.InstancedMesh(new T.CylinderGeometry(radius,radius,1,9),
       new T.MeshLambertMaterial({color}),count)
     mesh.name=count===1?'竹篙':'帆索';mesh.castShadow=mesh.receiveShadow=true
     mesh.userData.noTouch=true;mesh.frustumCulled=false;root.add(mesh)
     const pivot=new T.Object3D(),up=V(0,1,0),delta=V()
     return function stretch(i,a,b){
       delta.subVectors(b,a)
       pivot.position.lerpVectors(a,b,.5)
       pivot.scale.y=delta.length()+.012
       pivot.quaternion.setFromUnitVectors(up,delta.normalize())
       pivot.updateMatrix()
       mesh.setMatrixAt(i,pivot.matrix);mesh.instanceMatrix.needsUpdate=true
     }
   }
   function shadow(x,y,z,w,d){
     for(let j=0;j<5;j++)shade.cloth(18,1,(u,v)=>{
       const r=(.58+.14*j)*v
       return [x+w*r*cos(tau*u),y+.004+.0003*j,z+d*r*sin(tau*u)]
     },0x23150f)
   }
   function ring(x,y,z,w,h,ink){
     tools.cloth(18,5,(u,v)=>{
       const r=w+h*cos(tau*v)
       return [x+r*cos(tau*u),y+h*sin(tau*v),z+r*sin(tau*u)]
     },ink)
   }
   function coil(x,y,z,n){
     shadow(x,y,z,.276,.225)
     tools.cord(points(n*26,u=>{
       const a=u*n*tau,r=.08+.198*u
       return [x+r*cos(a),y+.017+.003*sin(a*7),z+.81*r*sin(a)]
     }),.016,hemp,.015,6)
     tools.cord([[x+.267,y+.017,z],[x+.31,y+.019,z+.109],[x+.283,y+.026,z+.21],
       [x+.186,y+.018,z+.251],[x+.064,y+.018,z+.267]],.016,hemp)
   }
   function bucket(x,y,z){
     shadow(x,y,z,.191,.177)
     for(let i=0;i<15;i++){
       tools.cloth(2,1,(u,v)=>{
         const a=tau*(i+.98*u)/15,r=.128+v*.039
         return [x+r*cos(a),y+.282*v,z+r*sin(a)]
       },i%3?wood:oak)
     }
     for(const v of [.056,.237])ring(x,y+v,z,.13+.134*v,.009,iron)
     tools.rings([[x,y+.168,z,0],[x,y+.168,z,.15]],0x3b4541)
     tools.cord(points(16,u=>[x+.165*cos(PI*u),y+.24+.242*sin(PI*u),z+.061*sin(PI*u)]),.009,hemp)
   }
   function basket(x,y,z){
     shadow(x,y,z,.297,.236)
     const widths=[[0,.174],[.052,.236],[.243,.247],[.306,.204],[.356,.106],[.41,.102]]
     tools.rings(widths.map(([h,r])=>[x,y+h,z,r]),0xb98036,24)
     for(let j=0;j<widths.length-1;j++){
       const [h,r]=widths[j],[h2,r2]=widths[j+1]
       for(let k=0;k<h2-h;k+=.021)ring(x,y+h+k,z,r+(r2-r)*k/(h2-h),.007,straw)
     }
     for(let j=0;j<16;j++){
       const a=tau*j/16
       tools.cord(widths.map(([h,r])=>[x+r*cos(a),y+h,z+r*sin(a)]),.009,hemp,.006)
     }
     tools.rings([[x,y+.38,z,.102],[x,y+.38,z,0]],dark)
     ring(x,y+.413,z,.108,.014,hemp)
     tools.cord(points(17,u=>[x+.207*cos(u*PI),y+.293+.28*sin(u*PI),z+.083*sin(u*PI)]),.012,oak)
   }
   // Match the curve of the existing low hull. Thin seams stay attached
   // to the original planks rather than covering them with a second deck.
   function floor(x){
     const u=x/(large?12.22:7.6)
     return large?1.401+1.97*(.69+.14*u)*u**6:.962+.973*(.65+.18*u)*u**6
   }
   function deckBoards(){
     const half=large?2.38:1.94,to=large?9:5.65,start=large?-3.1:-4.7
     const width=u=>half*(1-.025*u*u-.73*u**4-.08*u**6)
     for(let j=-10;j<=10;j++){
       const p=points(20,u=>{
         const x=start+(to-start)*u
         return [x,floor(x)+.003,j*.096*width(x/(large?12.22:7.6))]
       })
       tools.cord(p,.004,oak,.004,3)
       const x=rand(.5,to-.5)
       for(const k of [x,x+.029])tools.oval(k,floor(k)+.006,j*.096*width(k/(large?12.22:7.6))+.08,.007,.003,.007,dark,5)
     }
     if(sail)for(let j=-1;j<=1;j++){
       const z=.802*j-.019
       for(const s of sides){
         const x=-.924+.383*s
         tools.box(x,1.229,z,.087,.48,.751,oak)
         tools.box(x,1.47,z,.043,.018,.78,hemp)
         tools.box(-.924,1.465,z+.27*s,1.226,.016,.032,wood)
       }
     }
   }
   function cabin(){
     tools.box(-3.437,1.672,0,.18,.562,4.612,oak)
     tools.box(-3.384,3.763,0,.124,.108,4.718,dark)
     for(const s of sides){
       const z=s*1.411
       tools.box(-3.409,2.686,z,.07,1.375,1.381,linen)
       for(let k=0;k<7;k++)tools.box(-3.354,2.733,z+(k-3)*.238,.068,1.541,.043,dark)
       for(const y of [2.04,2.218,3.174,3.374])tools.box(-3.35,y,z,.073,.053,1.501,oak)
       for(const a of [.616,2.209])tools.box(-3.351,2.814,s*a,.153,1.834,.116,red)
       tools.box(-3.369,2.791,s*.282,.159,1.814,.543,wood)
       for(let j=1;j<5;j++)tools.box(-3.283,2.797,s*j*.11,.024,1.839,.016,oak)
       tools.oval(-3.238,2.79,s*.134,.051,.043,.051,brass,7)
       const a=s*2.083
       tools.branch([-3.154,3.844,a],[-3.154,3.4,a],.013,dark)
       tools.rings([[0,.089],[.087,.143],[.251,.143],[.324,.089]].map(([y,r])=>[-3.154,3.163+y,a,r]),red,12)
       for(const h of [3.163,3.487])ring(-3.154,h,a,.091,.015,brass)
       tools.branch([-3.154,3.159,a],[-3.154,3.027,a],.014,brass,.036)
     }
   }
   function rig(x,y,z,sign,bx,bz,block){
     const mast=large?[6.69,4.37,0]:[4.61,4.07,0]
     const end=[block.x+.12*sign,block.y+.277,block.z+.065]
     tools.branch(mast,end,.065,oak,.043,9)
     tools.branch([mast[0],mast[1]+1.87,0],end,.012,dark)
     tools.branch(end,block.toArray(),.018,hemp)
     for(const s of sides)tools.oval(block.x+.028*s,block.y+.037,block.z,.021,.082,.056,oak,9)
     tools.branch([block.x-.061,block.y+.037,bz],[block.x+.061,block.y+.037,bz],.018,brass)
     tools.box(bx,y+.192,bz,.095,.39,.104,oak)
     tools.box(bx,y+.352,bz,.27,.073,.106,wood)
     for(let j=0;j<4;j++)ring(bx,y+.206+j*.027,bz,.078,.014,hemp)
     deckBoards()
     shadow(x,y,z,.316,.266)
     coil(bx+sign*.387,y+.002,bz-.187,6)
     basket(x+sign*.998,y+.003,z-.53)
     bucket(x-sign*1.08,floor(x-sign*1.08),z+.225)
     if(large){cabin();basket(.836,1.4,1.083);bucket(1.345,1.406,.77)}
   }
   function hoist(){
     const sign=large?1:-1
     const x=large?4:2.21,z=large?1.59:1.12,y=floor(x)
     const lead=actor(x,y,z,sign*.98,{name:'收帆的舟子',hat:'straw',color:large?0xb9502f:0x245667,
       sash:0x803a25,skirt:0x263840,trim:0xac874b,beard:true,pole:true,scale:.985})
     const aft=actor(large?-2.93:-2.067,large?1.4:.962,large?1.55:1.002,large?-.98:1.04,
       {name:'船尾的篙师',hat:'scarf',color:large?0xc89d6f:0x9c432e,trim:0x352d24,grey:true,scale:.951})
     const bx=x+sign*.53,bz=z+.592
     const block=V(bx-.125*sign,y+2.69,bz),pin=V(bx,y+.375,bz)
     const rope=line(3,.013,hemp)
     if(!gear.has(kind))rig(x,y,z,sign,bx,bz,block)
     return t=>{
       const tm=1.63*t+seed*.81
       const pull=.5-.5*cos(tm),task=.5+.5*cos(tm*.32)
       lead.gaze(sign*(.05+.327*task),.115+.224*task-.21*(1-pull))
       lead.pose(t);brace(lead,pull)
       lead.bones[1].rotation.x=.111-.205*pull
       lead.bones[1].rotation.y+=sign*.092*sin(tm)
       grip(lead,-sign,-sign*.112,1.47-.274*pull,.366-.046*pull)
       grip(lead,sign,sign*.022,1.15-.165*(.5-.5*cos(tm-.623)),.321)
       const hands=lead.hands().map(h=>root.worldToLocal(h))
       const [upper,lower]=large?[hands[1],hands[0]]:hands
       rope(0,block,upper);rope(1,upper,lower);rope(2,lower,pin)
       aft.gaze(.45*sin(.56*t+seed),.077*cos(tm*.43))
       aft.pose(t);brace(aft,.25)
       grip(aft,-1,-.131,1.021,.231)
       grip(aft,1,.205,1.16+.059*sin(tm),.41)
     }
   }
   function steer(){
     const fishing=kind==='fishing'
     const x=fishing?-1.317:2.16,y=fishing?.342:.514,z=fishing?.097:.486
     const man=actor(x,y,z,fishing?.84:-.67,{name:'执篙人',hat:'straw',color:[0x86412b,0x245769,0x7a5435][seed%3],
       trim:0xc79961,pole:true,scale:fishing?.974:.929,beard:!fishing})
     const pole=line(1,.023,wood),u=V(),v=V(),dir=V()
     if(!gear.has(kind)){
       shadow(x,y,z,.253,.19)
       if(fishing){basket(.16,.339,-.071);bucket(.81,.34,.132)}
       else{coil(.047,.496,.516,5);basket(.621,.498,-.637)}
     }
     return t=>{
       const tm=t*1.16+seed,q=.5+.5*sin(tm)
       man.gaze(.266*sin(.5*tm),.133*q)
       man.pose(t);brace(man,q)
       man.bones[1].rotation.x=.175*sin(tm)
       const reach=.37+.037*cos(tm)
       grip(man,1,fishing?-.026:-.068,1.45,reach)
       grip(man,-1,fishing?-.224:.203,1.08,reach)
       const [a,b]=man.hands().map(h=>root.worldToLocal(h))
       dir.subVectors(a,b).normalize()
       pole(0,u.copy(a).addScaledVector(dir,.91),v.copy(b).addScaledVector(dir,-2.58))
     }
   }
   const update=large||sail?hoist():steer()
   // Static details share buffers across the whole fleet. Only hands,
   // limbs and the line linking them need a separate pose on every deck.
   if(!gear.has(kind)){
     const equipment=new T.Group()
     tools.finish('辘轳、绳圈与鱼篓',equipment)
     const shadowMesh=shade.finish('脚下的影子',equipment,new T.MeshBasicMaterial({
       vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.102,depthWrite:false
     }))
     shadowMesh.userData.noTouch=true
     gear.set(kind,equipment)
   }
   root.add(gear.get(kind).clone())
   return {root,update}
 }
}
})()
