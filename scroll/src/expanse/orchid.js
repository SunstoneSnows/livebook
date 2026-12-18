// 兰亭 · 暮春。依据序文设景，不作遗址复原。杯的形制与水面见 art/流觞.md。
window.ShanOrchid=function(T,root,land){
 const steps=ShanOrchid.prepare(T,root,land)
 let next
 do{next=steps.next()}while(!next.done)
 return next.value
}
ShanOrchid.prepare=function*(T,root,land){
 'use strict'
 const {batch,group,rand,any,mix,tween,paint,light}=ShanBrush(T,root,353)
 const {sin,cos,min,max,abs,hypot,PI,atan2}=Math,tau=2*PI,{ramp}=land
 const sides=[-1,1],blocks=[]
 const axis=z=>1.38*sin(.54*z)-.53*sin(.95*z)+.36*sin(.23*z)-9.2*ramp(19,42,z)
 const radius=z=>.87+.14*cos(z*.63)+.085*sin(z*1.73)+.05*sin(z*3.7)+1.86*ramp(18,34,z)
 const bank=(side,z,d)=>axis(z)+side*(radius(z)+d)
 function ground(d,z,s){
   const rise=ramp(-.12,.44,d),foothill=ramp(1.4,13,d)
   const channel=-.085+.267*rise+.04*sin(z*3.24+.85*d)*(1-rise)+.026*cos(1.3*z-.63*d)
   if(d<1.4&&abs(z)<20)return channel
   // Vary the two banks independently. The east shoulder runs into
   // the land mesh. The low western bank has a short stony foreshore.
   const x=bank(s,z,d)
   const swell=land.n(x/7,z/8),stones=land.n(x/2.3,z/2.8)
   const tip=hypot(d*(s<0?1.04:.91),max(0,abs(z)-12)*.95)
   const grade=2.36+1.51*swell+.71*stones+.105*max(0,d-12)
   const y=channel+foothill*grade
   return mix(y,-1.26,ramp(13,23,tip+2.4*swell+.76*stones))
 }
 const yAt=(x,z)=>ground(abs(x-axis(z))-radius(z),z,x<axis(z)?-1:1)
 const planted=(s,x,z,d)=>d<7&&abs(z)<18?ground(d,z,s):
   max(ground(d,z,s),land.height(x+root.position.x,z+root.position.z))
 const stone=[0x695f4c,0x797b69,0x384943,0x455049,0x938874,0x6e735f]
 const moss=[0x728548,0x889046,0x6a753d,0x5c703a,0x435931,0x8f984e]
 const leaves=[0x1c4938,0x487335,0x5b7b37,0x2e6037,0x3b6941,0x416d30]
 const young=[0x96ae42,0x9bbd50,0xc7c85b,0xa1b846]
 // Short brush marks follow the stone face and the contours of the earth.
 const washStone=paint.clone()
 washStone.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 bankP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bankP=position;')
   shader.fragmentShader=`
     varying vec3 bankP;
     float pulp(vec2 uv){return fract(sin(dot(uv,vec2(27.51,6.174)))*3356.711);}
     float grain(vec2 a){
       vec2 v=floor(a),s=smoothstep(0.,1.,fract(a));
       return mix(mix(pulp(v),pulp(v+vec2(1.,0.)),s.x),
                  mix(pulp(v+vec2(0.,1.)),pulp(v+1.),s.x),s.y);
     }
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 p=bankP.xz+bankP.y*vec2(.61,.88);
     float ink=.55*grain(p*3.7)+.35*grain(p*10.-bankP.y)+.21*grain(p*37.);
     float moss=smoothstep(.51,.84,ink+.06*normal.y);
     float close=1.-smoothstep(.004,.041,length(fwidth(p)));
     float brush=grain(p*vec2(129.,224.)+bankP.y*43.);
     outgoingLight*=(.72+.43*ink+.15*moss+close*(brush-.5)*.41);
     outgoingLight+=moss*vec3(.056,.078,.022);
     #include <opaque_fragment>
   `)
 }
 const soil=batch()
 // A flat lip for the mats, with irregular banks running out into the
 // shoulder. Resolve the narrow edge much more finely than the slope.
 for(const s of sides){
   const d=u=>-.19+.99*u+28*u**2.72
   soil.cloth(58,233,(u,v)=>{
     const z=v*74-37,q=d(u)
     return [bank(s,z,q),ground(q,z,s),z]
   },u=>d(u)<.18?any(stone):d(u)<.38||d(u)>3.6?any(moss):any([0xb4a368,0x9e9756,0x939052,0xb3a66e,0x798046]),
   (u,v)=>{
     const z=v*74-37,a=d(u)
     return .86+.25*sin(a*2+sin(z*3)-z*.5)+.16*sin(3*z+a*6)+.16*cos(7*a-z*11)
   },s<0)
 }
 soil.finish('溪岸',root,washStone)
 yield
 const seats=[
   [-1,-.53,.92,0x557981,.44],[1,-1.61,1,0xb3956a,-.43],[1,-2.66,1.43,0x5f6850,.55],
   [-1,-4.62,.99,0xd5c9ab,-.6],[-1,-6.31,1.17,0x724433,.24],
   [1,-7,1.08,0xb9afa0,.32],[1,-8.17,1.21,0x5e7885,.28],
   [-1,-10.2,1.4,0x687466,.2],[1,-11.4,1,0x915a3b,-.63],[-1,-12.8,.92,0xb08a67,.66],
   [-1,3.3,1.08,0x865a43,-.33],[1,4.74,1,0x78665c,.17],[1,6.25,1.1,0xc9baa0,-.26]
 ].map(([s,z,d,color,a])=>({s,z,x:bank(s,z,d),color,a}))
 const closeToMat=(x,z,margin=0)=>seats.some(o=>(x-o.x)**2+(z-o.z)**2<(.71+margin)**2)
 const boundary=batch()
 function rock(x,y,z,w,h,l,c){
   const a=rand(0,tau),shift=rand(-.3,.3)
   boundary.cloth(7,3,(u,v,i,j)=>{
     const t=u*tau+a,k=(1+.18*sin(3*t+z))*[.64,1,.86,.022][j]
     return [x+w*(cos(t)*k+v*shift),y+h*([-.62,.1,.73,.98][j]+.19*cos(t)),z+l*k*sin(t)]
   },(u,v)=>v===1&&w>.27?any(moss):c,(u,v)=>.53+.54*v,true)
 }
 for(const s of sides){
   for(let z=-24;z<25;){
     const w=rand(.09,.37)*(.77+.35*cos(z*.61)),d=rand(-.11,.22),x=bank(s,z,d)
     if(!closeToMat(x,z,-.19))rock(x,-.04,z,w,rand(.73,1.45)*w,w*rand(.67,1.23),any(stone))
     z+=w*rand(.84,2.8)
   }
   for(let i=0;i<155;i++){
     const z=rand(-18,19),d=rand(1.65,14),x=bank(s,z,d),w=rand(.18,.89)*(d>4?1.45:1)
     if(!closeToMat(x,z,w))rock(x,planted(s,x,z,d)-.13,z,w,w*rand(.54,1.65),w*.76,any(stone))
   }
   for(let i=0;i<175;i++){
     const z=rand(-9,8),x=bank(s,z,rand(-.31,.03)),w=rand(.014,.084)
     rock(x,rand(-.033,.012),z,w,w*.67,w*.85,any(stone))
   }
 }
 boundary.finish('错落山石',root,washStone)
 yield
 const bamboo=group(root,'修竹')
 // Folded leaf blades catch different facets of light. Each spray tapers
 // from an articulated culm, with the oldest nodes close to the ground.
 function spray(b,base,a,rise,l,youngShoot){
   const tip=[base[0]+cos(a)*l,base[1]+rise,base[2]+sin(a)*l]
   b.branch(base,tip,.008,0x677533,.002,3)
   for(let j=0;j<10;j++){
     const u=.21+.078*j,mid=tween(base,tip,u)
     const theta=a+(j%2?1:-1)*rand(.18,1.2)*(1.5-u)
     const k=rand(.23,.58)*l,dx=k*cos(theta),dz=k*sin(theta),h=k*rand(-.68,.39)
     const c=any(youngShoot?young:leaves),w=k*rand(.045,.093)
     const p=(f,i)=>[mid[0]+dx*f+i*w*sin(theta),mid[1]+h*f+.063*sin(f*PI)+i*.009,mid[2]+dz*f-i*w*cos(theta)]
     b.plane(mid,p(.36,1),p(1,0),p(.47,-1),c)
   }
 }
 const clusters=[],distant=[]
 for(let j=0;j<4;j++){
   const b=batch(),crown=batch(),h=rand(6.3,10.3),r=rand(.036,.065),a=rand(0,tau),bend=rand(.76,1.78)
   const at=u=>[bend*cos(a)*u*u,h*u-.2,bend*sin(a)*u*u]
   const c=any([0x60803f,0x829249,0x697c38,0x456638])
   crown.cord([at(0),at(.63),at(1)],r,c,r*.14,4)
   b.cord([at(0),at(.39),at(.71),at(1)],r,c,r*.14,6)
   for(let i=1;i<19;i++){
     const u=i/19,p=at(u),q=r*(1.27-u)
     b.branch(p,at(u+.0019),q,0xa7a75a,q*.98,5)
     if(i<6+j)continue
     const theta=i*2.41,rise=rand(.37,1.06),l=rand(.57,1.38)*(1.36-u*.76)
     const end=[p[0]+cos(theta)*l,p[1]+rise,p[2]+sin(theta)*l]
     // The outer belts on the hillside keep their outline. Do not draw
     // individual nodes and midribs there, even in the reflection.
     const dx=.47*l*cos(theta+PI*.5),dz=.47*l*sin(theta+PI*.5)
     const joint=tween(p,end,.73)
     const tint=u>.72?0x769546:0x3f692f
     crown.branch(p,end,.017,0x566637,.01,3)
     for(let n=-2;n<=2;n++){
       const k=n*.58
       crown.plane(joint,[end[0]+dx*(k-.3),end[1]+.21,end[2]+dz*(k-.3)],
         [end[0]+.46*cos(theta)+k*dx,end[1]-.18,end[2]+.46*sin(theta)+k*dz],
         [end[0]+dx*(k+.3),end[1]-.04,end[2]+dz*(k+.3)],tint)
     }
     b.branch(p,end,.015,0x576730,.006,4)
     for(let k=-1;k<=1;k++)spray(b,tween(p,end,k===0?1:.57),theta+k*.86,rand(-.12,.42),rand(.48,.96),u>.75&&rand()<.45)
   }
   const mesh=b.finish('竹干与叶',bamboo)
   const stems=new T.InstancedMesh(mesh.geometry,paint,103)
   bamboo.remove(mesh);bamboo.add(stems);stems.count=0;stems.name='竹林'
   stems.castShadow=stems.receiveShadow=true
   clusters.push(stems)
   const stand=crown.finish('竹梢',bamboo)
   const far=new T.InstancedMesh(stand.geometry,paint,103)
   bamboo.remove(stand);bamboo.add(far);far.count=0;far.name='远处竹林'
   far.castShadow=far.receiveShadow=true
   distant.push(far)
   yield
 }
 const transform=new T.Object3D()
 for(const side of sides)for(let k=0;k<42;k++){
   const baseZ=rand(-22,22),edge=rand(3.55,16),n=rand(2,6)
   for(let i=0;i<n;i++){
     const z=baseZ+rand(-1.34,1.34),d=edge+rand(-.77,.77),x=bank(side,z,d)
     if(closeToMat(x,z,.8))continue
     const m=(d<8.1&&abs(z)<12?clusters:distant)[(k+i)%4]
     if(m.count===103)continue
     transform.position.set(x,planted(side,x,z,d)-.05,z)
     transform.rotation.set(rand(-.077,.077),rand(0,tau),rand(-.073,.073))
     transform.scale.setScalar(rand(.68,1.22));transform.updateMatrix()
     m.setMatrixAt(m.count++,transform.matrix)
     if(d<6)blocks.push([x-.05,x+.05,z-.05,z+.05])
   }
 }
 const floor=batch()
 for(const s of sides)for(let i=0;i<1750;i++){
   const z=rand(-17,16),d=i<620?rand(.09,.54):rand(.63,6.42),x=bank(s,z,d),y=ground(d,z,s)-.033
   if(closeToMat(x,z))continue
   const a=rand(0,tau),r=rand(.045,.143)*(d<.6?1:1.22)
   for(let j=0;j<7;j++){
     const t=a+j*2.3999,h=r*rand(.39,1.71),dx=h*cos(t),dz=h*sin(t),w=.0035
     const c=any(j<2?young:leaves)
     const l=[x+.34*dx-w,y+.88*h,z+dz*.41-w],q=[x+.34*dx+w,y+.88*h,z+dz*.41+w]
     floor.plane([x-w,y,z-w],l,q,[x+w,y,z+w],c)
     floor.plane(l,[x+.72*dx-.7*w,y+h,z+.71*dz-.7*w],[x+dx,y+.87*h,z+dz],q,c)
   }
   if(i%6===2){
     const h=r*1.63
     floor.branch([x,y,z],[x+.027,y+h,z],.003,0x799249,.002,3)
     for(let j=0;j<5;j++){
       const dx=cos(tau*j/5)*.021,dz=sin(tau*j/5)*.021
       floor.plane([x+.027,y+h,z],[x+.027-dz*.6,y+h+.009,z+dx*.6],[x+.027+dx,y+h+.018,z+dz],[x+.027+dz*.6,y+h+.007,z-dx*.6],i%4?0xfff5cd:0xbf9ed1)
     }
   }
 }
 floor.finish('岸草与花')
 yield
 const people=[]
 for(const [i,o] of seats.entries()){
   const {x,z,color,s,a}=o
   const y=yAt(x,z),place=group(root,'列坐其次',x,y+.03,z)
   place.rotation.y=-s*PI/2+a
   const b=batch()
   const mat=any([0xaf8c54,0x886943,0xccaa6d])
   b.box(0,-.016,.05,1.09,.063,.91,mat)
   for(const k of sides)b.box(0,.018,.05+k*.425,1.09,.006,.043,0x5f4934)
   for(let k=-18;k<=18;k++)b.box(.028*k,.016,.05,.004,.004,.81,0x785832)
   // Seat the figures on the ground with their hems spread over the
   // crossed legs. Sleeves meet in front, away from the moving cup.
   const scale=rand(.94,1.07)
   const actor=cityActor({T,era:3},{role:'scholar',sitter:i%3===0?'guest':i%2?'wang':'yuan',seated:true,detail:2,
     seed:3140+311*i,beard:i%4!==0,grey:i%5===2,girth:rand(.91,1.12),scale,color,hatColor:any([0x39342a,0x2d2f2b,0x1f2727]),trim:i%2?0x343f36:0xf8e0b7})
   actor.root.position.set(0,-.39*scale,-.135)
   place.add(actor.root)
   b.cloth(40,8,(u,v)=>{
     const a=u*tau,f=1-v*v,k=1+.037*sin(a*8-v)
     return [cos(a)*k*(.176+.214*f)*scale,.024+.197*v*scale+.012*sin(a*7+v),-.039+sin(a)*(.15+.174*f)*k+.11*f]
   },(u,v)=>v<.1?0x454033:color,(u,v)=>.71+.22*v+.16*sin(56.55*u+2*v),true)
   b.finish('席与衣摆',place)
   blocks.push([x-.32,x+.32,z-.32,z+.32])
   people.push({actor,x,z,a})
   if(i%2===0)yield
 }
 // One old tree leans out from the eastern bank. Follow the grain of its
 // changing sections from the exposed roots to each of the forked tips.
 const wood=batch(),leaf=batch(),treeBase=[3.88,yAt(3.88,2.87)-.08,2.87]
 const bark=[0x41372d,0x6b5940,0x58422b,0x443a2d,0x4a4530]
 for(let j=0;j<10;j++){
   const a=tau*j/10,dx=cos(a),dz=sin(a)
   const tip=(l,h)=>[treeBase[0]+dx*l,h-.14+yAt(treeBase[0]+dx*l,treeBase[2]+dz*l),treeBase[2]+dz*l]
   wood.cord([tip(0,.66),tip(.36,.23),tip(.87,.068),tip(1.32,-.11)],.188,any(bark),.016,8)
 }
 function fork(p,q,r,depth){
   const a=tween(p,q,.38),b=tween(p,q,.83)
   a[0]+=rand(-.15,.17);a[2]+=rand(-.14,.14)
   b[0]+=rand(-.16,.16);b[1]+=rand(-.11,.14)
   if(depth<3)wood.cord([p,a,b,q],r,any(bark),r*.44,7)
   else{
     const levels=[p,a,b,q]
     wood.cloth(24,3,(u,v,i,j)=>{
       const k=[1,.82,.67,.43][j]*(1+.133*sin(6*tau*u+2*v)+.087*cos(11*tau*u-v))*r
       const [x,y,z]=levels[j]
       return [x+cos(u*tau)*k,y+.245*k*cos(u*tau),z+sin(u*tau)*k]
     },(u,v)=>sin(u*tau*11+v)>.42?0x4a3928:0x6d5639,(u,v)=>.83+.28*sin(10*u*tau+v),true)
   }
   if(depth===0){
     const hue=any(leaves)
     for(let i=0;i<41;i++){
       const x=q[0]+rand(-.47,.47),y=q[1]+rand(-.18,.17),z=q[2]+rand(-.46,.46)
       const t=rand(0,tau),h=rand(-.061,.057),dx=cos(t)*.114,dz=sin(t)*.114
       leaf.plane([x-dx,y-h,z-dz],[x-dz*.55,y+.058,z+dx*.55],[x+dx,y+h,z+dz],[x+dz*.55,y,z-dx*.55],i%7?hue:any(young))
     }
     return
   }
   for(let j=0;j<3;j++){
     const theta=rand(-.22,.22)+2.14*j+depth*.81,k=rand(.67,1.11)*(.37+.32*depth)
     const end=[q[0]+cos(theta)*k+(q[0]-p[0])*.31,q[1]+k*rand(-.16,.73),q[2]+sin(theta)*k]
     fork(j===1?b:q,end,r*rand(.38,.58),depth-1)
   }
 }
 fork(treeBase,[3.02,3.08,2.42],.32,3)
 fork([3.58,1.33,2.59],[2.24,2.82,.37],.195,2)
 fork([3.92,1.12,2.81],[4.82,3.82,3.17],.231,3)
 for(const s of sides)for(let i=0;i<6;i++){
   const z=rand(-21,-12),x=bank(s,z,rand(1.72,5.34)),y=yAt(x,z)
   fork([x,y-.26,z],[x+rand(-.96,.96),y+rand(2.6,5.84),z+rand(-1,1)],rand(.122,.29),2)
 }
 wood.finish('虬枝',root,washStone)
 leaf.finish('树梢')
 yield
 const fern=batch()
 for(const side of sides)for(let i=0;i<150;i++){
   const z=rand(-9,9),d=rand(.23,4.52),x=bank(side,z,d),y=ground(d,z,side)-.047
   if(closeToMat(x,z,.19))continue
   const size=rand(.093,.39)*(d<.76?.63:1)
   for(let j=0;j<12;j++){
     const a=tau*j/12+rand(-.31,.31),dx=cos(a)*size,dz=sin(a)*size,h=size*rand(.48,1.42)
     const width=rand(.005,.017)
     fern.cloth(1,4,(u,v)=>{
       const w=width*(u-.5)*(1-v**3)*2
       return [x+dx*v*v+sin(a)*w,y+h*v*(1.91-1.25*v),z+dz*v*v-cos(a)*w]
     },any(j%3?leaves:young),(u,v)=>.57+.59*v)
   }
 }
 fern.finish('菖蒲')
 yield
 // The moving highlights and a double wake remain on the common water
 // plane. All visitors, including the other fold, see the same current.
 const cup=ShanCup(T,root),wake=batch()
 for(const side of sides)for(let j=0;j<3;j++){
   wake.cloth(16,1,(u,v)=>{
     const w=.045+u*(.18+j*.024)+.0035*v*sin(PI*u)
     return [side*w,.0016,-.012-.37*u*u-.054*j+.037*sin(u*4.1)]
   },0xd5e0be)
 }
 const wash=light.clone();wash.opacity=.6;wash.transparent=true;wash.depthWrite=false
 const ripple=wake.finish('细波',root,wash)
 const cups=[{cup,ripple,z:-.24}]
 for(let j=0;j<2;j++){
   const other={cup:cup.clone(),ripple:ripple.clone(),z:3+j*2}
   root.add(other.cup,other.ripple);cups.push(other)
 }
 const litter=batch()
 for(let i=0;i<99;i++){
   const z=rand(-8,8),x=axis(z)+rand(-.65,.65),b=rand(.008,.026)
   litter.plane([x,.001,z],[x-b*.46,.002,z+b*.65],[x+.51*b,.003,z+b*2],[x+b*.44,.001,z+b*.75],i%3?0xe6cc8a:0xf8e2ab)
 }
 const flecks=litter.finish('浮英',root)
 // Carry a few sprays up the uneven rock folds. The distant stems share
 // the four existing bamboo meshes and follow the hillside, not the creek.
 for(const [x0,z0,w] of [[17,18,6],[20,1,5],[22,3,3],[17,-19,6],[8,-26,3],
   [-7,-27,5],[-19,-22,5],[-20,-10,3],[-20,8,4],[-17,19,3],[6,28,3]]){
   for(let j=0;j<9;j++){
     const x=x0+w*rand(-.72,.72),z=z0+w*rand(-1.2,1.2)
     const y=max(yAt(x,z),land.height(x+root.position.x,z+root.position.z))
     if(y<.24||y>17)continue
     const m=distant[j%4]
     if(m.count===m.instanceMatrix.count)continue
     transform.position.set(x,y-.37,z)
     transform.rotation.set(rand(-.12,.12),rand(0,tau),rand(-.1,.1))
     transform.scale.setScalar(rand(.46,.86));transform.updateMatrix()
     m.setMatrixAt(m.count++,transform.matrix)
   }
 }
 let last,clock=0,held=false,hold=null,lean=0
 function release(){
   held=!held
   hold=held?cups.reduce((a,b)=>abs(a.z)<abs(b.z)?a:b):null
 }
 function update(t,dt,near,camera,hush,ride,view){
   const attention=near&&view.span<45
   for(const o of people)o.actor.root.visible=attention
   if(!near)return
   const step=last===t?0:min(.1,dt)
   last=t;clock+=step
   lean=max(0,min(1,lean+(held?step:-step)*1.17))
   if(attention)for(const [i,{actor,x,z,a}] of people.entries()){
     actor.gaze(-a*.77+.29*sin(clock*.31+i*4),.19+.152*sin(clock*.57+i))
     actor.pose(clock+i*2.7)
     actor.attend?.(hypot(camera.position.x-root.position.x-x,camera.position.z-root.position.z-z)<3.16,0,0,0)
   }
   if(!held&&cups.every(o=>o.z>.19)){
     const prev=cups.reduce((a,b)=>a.z>b.z?a:b)
     if(prev.z>1.31)prev.z=-2.34
   }
   for(const [i,item] of cups.entries()){
     const {cup,ripple}=item
     if(item===hold)item.z*=Math.exp(-step*3.1)
     else item.z+=step*(.046+.81*ramp(.135,1.34,abs(item.z)))
     const z=item.z
     cup.visible=ripple.visible=z<13
     if(!cup.visible)continue
     const x=axis(z)+.061*sin(z*2.16+i)*(1-ramp(0,1,lean)),a=clock*.89+i
     cup.position.set(x,.0004*sin(2*a),z)
     item.turn=(item.turn??.51*i)+step*((item===hold?.14:.49)+.11*cos(a))
     cup.rotation.set(.006*cos(1.41*a),item.turn,.009*sin(a),'YXZ')
     ripple.position.set(x,0,z)
     ripple.rotation.y=atan2(axis(z)-axis(z-.1),.1)
     ripple.scale.x=.91+.093*sin(a)
     ripple.scale.z=1-.68*lean
   }
   flecks.position.z=.31*sin(clock*.19)
 }
 return {update,blocks,release,held:()=>held,close:()=>ramp(.15,1,lean),floor(x,z){
   if(abs(x)<24&&abs(z)<26)return max(0,yAt(x,z),land.height(root.position.x+x,root.position.z+z))
 }}
}
