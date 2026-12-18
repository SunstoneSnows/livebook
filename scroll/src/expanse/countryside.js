// 阡陌与行旅 · Follow the local slope, rather than laying out more places
// along the water. The turn of a field or a trail is visible at any scale.
window.ShanCountryside=function ShanCountryside(T,scene,land){
'use strict'
const {PI,sin,cos,min,max,abs,floor,ceil,hypot}=Math
const {n,ramp}=land
const tau=PI*2,step=3.125,ground=land.ground
const pigment=new Map(),points=[],rgb=[],indices=[]
function ink(x,y,z,c,s=1){
 let a=pigment.get(c)
 if(!a)pigment.set(c,a=new T.Color(c))
 points.push(x,y,z);rgb.push(s*a.r,s*a.g,s*a.b)
}
function face(shape,c,s){
 const k=points.length/3
 for(const [x,y,z] of shape)ink(x,y,z,c,s)
 for(let j=2;j<shape.length;j++)indices.push(k,k+j-1,k+j)
}
function finish(name,material=land.terrain.children[0].material){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(indices);g.computeVertexNormals()
 const mesh=new T.Mesh(g,material)
 mesh.name=name;mesh.receiveShadow=true;scene.add(mesh)
 points.length=rgb.length=indices.length=0
 return mesh
}

// Cut the survey twice. Contours turn into level shelves on the foothill.
// In the earlier settlement a different coordinate follows the tilt of a
// valley, leaving the strips unlevelled and the tree cover intact.
function cut(poly,k,b,dir){
 const out=[]
 let a=poly.at(-1)
 for(const v of poly){
   const i=(a[k]-b)*dir,j=(v[k]-b)*dir
   if(i*j<0)out.push(a.map((p,l)=>p+(v[l]-p)*i/(i-j)))
   if(j>=0)out.push(v)
   a=v
 }
 return out
}
const dry=[0x9c7b36,0xb88b37,0xcc9b49,0xd0ac58,0xb19041,0xad963c,0x8c8c44]
const green=[0x759667,0x95a35d,0xb2ab65,0x899d56,0x6b925d,0x91a568,0xd1ad54]
const terraces=[]
const shelf=(y,b,upper)=>y+.115+(upper-y)*.78*ramp(1,.34,b)
function plots(cx,cz,w,d,start,rise,count,seed,level){
 const colors=level?green:dry
 const boundary=(x,z)=>{
   const a=(x-cx)/w,b=(z-cz)/d
   return a*a+b*b+.52*a*b+.23*n(x/13,z/12)
 }
 const knot=(x,z)=>{
   const y=ground(x,z)
   return [x,y,z,boundary(x,z),level?y:z-cz+.17*(x-cx)+3.1*n(x/24,z/27)]
 }
 if(level)terraces.push({cx,cz,w,d,boundary,start,rise,count})
 function sow(vertices){
   const poly=cut(vertices,3,1,-1)
   if(poly.length<3)return
   const h=poly.map(v=>v[4])
   const lo=max(0,floor((min(...h)-start)/rise))
   const hi=min(count-1,floor((max(...h)-start)/rise))
   for(let i=lo;i<=hi;i++){
     const lower=start+i*rise,upper=lower+rise
     const patch=cut(cut(poly,4,lower,1),4,upper-(level?0:.65),-1)
     if(patch.length<3)continue
     const crop=colors[(3*i+seed)%colors.length]
     const top=patch.map(([x,y,z,b])=>[x,level?shelf(y,b,upper):y+.13,z])
     face(top,crop,.97+.125*n(top[0][0]*.175,top[0][2]*.13))
     for(let j=0;j<patch.length;j++){
       const k=(j+1)%patch.length,a=patch[j],b=patch[k]
       if(abs(a[4]-lower)+abs(b[4]-lower)>.00001&&a[3]+b[3]<1.99999)continue
       const A=top[j],B=top[k]
       face([[a[0],a[1]-.06,a[2]],[b[0],b[1]-.06,b[2]],B,A],0xae9158,1.08+.27*n(a[0]/3,a[1]))
       const l=hypot(A[0]-B[0],A[2]-B[2])
       if(!level||l<.04||a[3]+b[3]>1.7)continue
       const p=.125*(A[2]-B[2])/l,q=.125*(B[0]-A[0])/l
       face([[A[0]-p,A[1]+.035,A[2]-q],[A[0]+p,A[1]+.045,A[2]+q],
         [B[0]+p,B[1]+.045,B[2]+q],[B[0]-p,B[1]+.035,B[2]-q]],0xc6a563)
     }
   }
 }
 for(let x=floor((cx-w*1.21)/step)*step;x<cx+w*1.21;x+=step)
 for(let z=floor((cz-d*1.21)/step)*step;z<cz+d*1.21;z+=step){
   const a=knot(x,z),b=knot(x,z+step),c=knot(x+step,z)
   sow([a,b,c]);sow([b,knot(x+step,z+step),c])
 }
}
plots(-1262,-106,44,17,-17,8.9,4,1,false)
plots(-1180,-105,38,18,-19,7.1,6,2,false)
plots(-1235,-83,23,9,-11,6.2,4,4,false)
finish('山间旱作')
plots(854,-63,33,18,4.3,1.42,8,3,true)
plots(894,-52,14,8,9,1.7,5,4,true)
finish('山田')
function floorAt(x,z){
 for(const p of terraces){
   if(abs(x-p.cx)>p.w*1.21||abs(z-p.cz)>p.d*1.21||p.boundary(x,z)>1)continue
   const y=ground(x,z),j=floor((y-p.start)/p.rise)
   if(j>=0&&j<p.count)return shelf(y,p.boundary(x,z),p.start+p.rise*(j+1))
 }
 return null
}

// A worn path starts behind the gate. It climbs diagonally around two
// shoulders before it disappears into a saddle, well inside this valley.
const route=new T.CatmullRomCurve3([
 [-735,-99],[-735,-115],[-735,-121],[-741,-137],[-765,-146],[-807,-152],[-824,-164],
 [-846,-188],[-874,-193],[-896,-192],[-912,-200],[-929,-221],[-950,-230]
].map(([x,z])=>new T.Vector3(x,0,z)))
const length=route.getLength(),segments=ceil(length/1.14)
const earth=[],lane=[-1.21,-.76,-.37,.19,.72,1.31]
for(let j=0;j<=segments;j++){
 const f=j/segments,{x,z}=route.getPointAt(f),v=route.getTangentAt(f)
 const w=(2.62+.47*sin(f*24)+.48*n(x/12,z/8))*ramp(0,.049,f)*ramp(1,.8,f)
 lane.forEach((k,i)=>{
   const u=k*w*(1+.19*n(x/4,z/3+i))+.21*n(x/7,z/8-i)
   const a=x+v.z*u,b=z-v.x*u,h=ground(a,b,earth)
   const id=points.length/3,last=id-lane.length
   const wear=ramp(1.24,.26,abs(k)+.16*n(a*.67,b*.49))*ramp(0,.07,f)*ramp(1,.8,f)
   ink(a,h+.042+.058*wear,b,0xeabd7d,.94+.13*n(a/3,b/2)+.12*n(a,b))
   for(let l=0;l<3;l++)rgb[3*id+l]=earth[l]*(1-wear)+rgb[3*id+l]*wear
   if(j&&i)indices.push(last-1,id-1,id,last-1,id,last)
 })
}
finish('关外古道')

// The caravan in the courtyard has its own guide and camels. On the
// outer road two riders flank a few laden horses. One streamed mesh
// carries the whole party. A ring follows a hoof, knee, tail, or trunk.
const joint=[],party=[]
function loft(c,rings,sides=6){
 let row=0
 for(const [x,y,z,w,d,bone=0] of rings){
   const k=points.length/3
   for(let j=0;j<sides;j++){
     const a=tau*(j+.5)/sides
     ink(x+w*cos(a),y,z+d*sin(a),c,.84+.2*row/rings.length)
     joint.push(bone)
     if(j>1){
       if(row===0)indices.push(k,k+j-1,k+j)
       if(row===rings.length-1)indices.push(k,k+j,k+j-1)
     }
     if(row){
       const a=k+j,b=k+(j+1)%sides
       indices.push(a-sides,a,b,b,b-sides,a-sides)
     }
   }
   row++
 }
}
const mane=0x37251f,leather=0x503324
function horse(coat,cloth,scale,gap){
 const first=joint.length
 loft(coat,[[0,.72,0,.07,.17],[0,.88,0,.29,.64],[0,1.17,-.035,.38,.89],
   [0,1.4,-.025,.33,.81],[0,1.49,-.02,.06,.65]],10)
 const neck=joint.length
 // Cross sections in the local frame of a curved neck. The second
 // narrow ribbon runs along the crest, independent of the reins.
 const rings=Array.from({length:7},(_,j)=>[0,1.2+j*.115,.49+j*.069,.294-j*.027,.3-j*.029,11])
 loft(coat,rings,10)
 loft(mane,rings.map(([x,y,z,w,d,b])=>[x,y,z-d,.063,.051,b]),6)
 loft(coat,[[0,1.49,1.32,.067,.069,1],[0,1.56,1.31,.117,.138,1],[0,1.65,1.22,.119,.145,1],[0,1.81,1.04,.176,.228,1],[0,2,.96,.135,.16,1],[0,2.034,.92,.03,.03,1]],8)
 loft(mane,[[0,.42,-1.07,.01,.04,2],[0,.65,-1.04,.115,.12,2],[0,1.05,-.964,.067,.085,2],[0,1.36,-.73,.11,.16]])
 for(const s of [-1,1]){
   loft(coat,[[.09*s,1.97,.94,.056,.067,1],[.12*s,2.17,.94,.01,.01,1]],4)
   loft(mane,[[s*.154,1.823,1.097,.019,.028,1],[s*.153,1.858,1.086,.019,.041,1]],5)
   loft(mane,[[s*.082,1.551,1.397,.018,.02,1],[s*.085,1.588,1.388,.017,.026,1]],5)
 }
 for(let k=0;k<4;k++){
   const x=k%2?.177:-.177,front=k<2,z=front?.56:-.58,b=3+k*2
   loft(coat,[[x,.13,z,.052,.062,b],[x,.49,z+(front?.045:-.115),.074,.1,b+1],
     [x,.83,z+(front?0:.14),.128,.187],[x,1.2,z,.173,.25],[x,1.43,z,.082,.12]])
   loft(mane,[[x,0,z+.026,.087,.103,b],[x,.15,z,.058,.065,b]],5)
 }
 if(cloth){
   // Folded saddle blanket, a narrow border and the dark line of the girth.
   for(const side of [-1,1]){
     loft(0x684127,[[side*.272,.91,-.12,.044,.051],[side*.363,1.19,-.12,.024,.05],[side*.27,1.43,-.12,.05,.045]],5)
     loft(0x853c25,[[side*.38,1.1,-.135,.017,.46],[side*.374,1.31,-.135,.028,.47],[side*.16,1.51,-.13,.06,.43]])
     loft(0xc79855,[[side*.388,1.122,-.13,.021,.451],[side*.388,1.16,-.13,.021,.451]])
     loft(leather,[[side*.098,1.565,1.25,.023,.045,1],[side*.18,1.8,1.061,.022,.034,1],[side*.13,1.996,.92,.022,.028,1]],5)
   }
   loft(cloth,[[0,1.31,-.055,.36,.331],[0,1.7,-.06,.18,.135],[0,1.98,.021,.256,.14],
     [0,2.078,.03,.095,.09]])
   loft(0x432f26,[[0,1.657,-.064,.21,.159],[0,1.717,-.059,.195,.15]],9)
   const headStart=joint.length
   loft(0xc68349,[[0,2,.06,.068,.067],[0,2.082,.127,.069,.065],[0,2.16,.089,.112,.127],[0,2.263,.056,.093,.117]],9)
   loft(0xbc7346,[[0,2.141,.211,.021,.023],[0,2.185,.193,.014,.017]],5)
   loft(mane,[[0,2.092,.014,.098,.092],[0,2.24,.06,.124,.138],[0,2.294,.044,.108,.113],[0,2.32,.015,.049,.059],[0,2.352,-.011,.069,.067],[0,2.398,-.018,.035,.04]],9)
   loft(0x77432b,[[0,2.218,.062,.126,.144],[0,2.251,.062,.124,.142]],9)
   for(const s of [-1,1]){
     loft(mane,[[s*.048,2.167,.199,.03,.013],[s*.049,2.179,.199,.032,.011]],5)
     loft(0xb96c39,[[s*.103,2.13,.061,.021,.025],[s*.105,2.182,.066,.024,.027]],5)
   }
   joint.fill(12,headStart)
   for(const s of [-1,1]){
     loft(cloth,[[s*.38,1,.07,.075,.149],[s*.36,1.21,.21,.11,.168],[s*.172,1.56,-.069,.145,.22]])
     loft(leather,[[s*.387,.81,.133,.077,.146],[s*.38,.92,.092,.07,.107],[s*.38,1.091,.084,.094,.123]],5)
     loft(cloth,[[s*.138,1.631,.358,.076,.11],[s*.181,1.68,.254,.107,.173],
       [s*.244,1.767,.083,.107,.132],[s*.218,1.965,.015,.11,.134],[s*.187,2.016,.012,.057,.099]],8)
     loft(0xc68349,[[s*.14,1.637,.422,.042,.066],[s*.137,1.708,.407,.038,.049]])
     loft(leather,[[s*.115,1.58,1.27,.015,.025,1],[s*.135,1.67,.426,.014,.021]],4)
   }
 }else{
   loft(0x986031,[[0,1.37,0,.374,.42],[0,1.59,-.06,.291,.41],[0,1.71,-.05,.22,.306]])
   for(const s of [-1,1]){
     loft(0xb57d44,[[s*.378,.97,0,.14,.34],[s*.36,1.13,0,.225,.42],[s*.33,1.54,0,.185,.39],[s*.32,1.58,0,.153,.34]])
     loft(leather,[[s*.385,.983,-.08,.184,.04],[s*.365,1.18,-.08,.25,.046],[s*.306,1.59,-.07,.225,.032]],5)
   }
 }
 party.push({first,last:joint.length,scale,gap,neck})
}
horse(0x713f28,0xa6361c,1,0)
horse(0x46322b,0,.965,4.79)
horse(0xb57644,0,.924,8.93)
horse(0x734731,0,.989,14.1)
horse(0x4e3227,0x30464a,1.012,20.77)
// A single rider reaches the gate at a different hour from the pack train.
horse(0xb36e3d,0x365858,.986,0)
const riders=finish('关外行旅',new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}))
const geometry=riders.geometry,position=geometry.attributes.position,bind=position.array.slice()
position.setUsage(T.DynamicDrawUsage)
geometry.boundingSphere=new T.Sphere(new T.Vector3(-841,13,-164),158)
const dy=new Float32Array(13),dz=new Float32Array(13)
const path=new T.Vector3(),tangent=new T.Vector3()
const hooves={x:0,z:0,pace:1,single:{x:0,z:0,pace:1}}

// Two tracks share the worn centre of the road. Bring the outward track
// back through the other side of the arch. The turn lies by the bales in
// the yard, clear of both the shop steps and the crossing camel train.
const yard=(x,z)=>new T.Vector3(-735+x,0,-88+z)
const out=[],back=[]
const steps=ceil((length-17)/4)
for(let j=0;j<=steps;j++){
 const u=(6+(length-22)*j/steps)/length
 const p=route.getPointAt(u),v=route.getTangentAt(u)
 const w=1.21+.37*ramp(-114,-131,p.z)+.66*ramp(.82,1,u)
 const lane=new T.Vector3(-v.z*w,0,v.x*w)
 out.push(p.clone().add(lane));back.push(p.clone().sub(lane))
}
const loop=new T.CatmullRomCurve3([
 yard(-14.1,2.62),yard(-15.64,3.22),yard(-16.18,4.69),yard(-15.51,6.12),
 yard(-14,6.63),yard(-9,6.53),yard(-2.68,6.31),yard(.22,5.21),
 yard(1.25,2.36),yard(1.22,-2),yard(1.21,-9),...out,
 out.at(-1).clone().lerp(back.at(-1),.5).addScaledVector(route.getTangentAt(1-16/length),2.12),
 ...back.reverse(),yard(-1.21,-9),yard(-1.22,-2),yard(-1.67,.91),
 yard(-3.61,2.46),yard(-8.8,2.72)
],true)
loop.arcLengthDivisions=loop.points.length*14
const circuit=loop.getLength(),speed=1.53,brake=3.1,rest=5.6,duration=circuit/speed+brake+rest
// The gate cuts off the sun. A soft contact under each planted hoof still
// locates the horse on the level yard. Batch all five washes in one draw.
const soft=new T.BufferGeometry(),sectors=10,faces=[]
const capacity=party.length*5*(sectors+1)
const shade=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage)
const alpha=new T.BufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage)
const circle=Array.from({length:sectors},(_,i)=>[cos(i*tau/sectors),sin(i*tau/sectors)])
for(let j=0;j<capacity;j+=sectors+1){
 for(let i=0;i<sectors;i++)faces.push(j,j+1+i,j+1+(i+1)%sectors)
}
soft.setIndex(faces);soft.setAttribute('position',shade);soft.setAttribute('color',alpha)
const contact=new T.Mesh(soft,new T.MeshBasicMaterial({
 vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true
}))
contact.name='门洞蹄影';contact.frustumCulled=false;scene.add(contact)
let marks=0
function press(x,z,vx,vz,w,r,strength){
 const k=marks++*(sectors+1)
 shade.setXYZ(k,x,4.012,z);alpha.setXYZW(k,.041,.018,.007,strength)
 for(let j=0;j<sectors;j++){
   const [u,v]=circle[j]
   shade.setXYZ(k+j+1,x+u*w*vz+v*r*vx,4.012,z-u*w*vx+v*r*vz)
 }
}
// Integral of a smoothstep speed curve. Stride and hoofbeat follow the
// distance actually travelled, including the moments before the halt.
function travel(t,i,size){
 const {first,last,gap,scale}=party[i],alone=i===party.length-1
 const clock=(t+(alone?duration-rest-14:116)+duration)%duration
 const moving=duration-rest,left=max(0,min(clock,moving-clock))
 const pace=ramp(0,brake,left),q=min(1,left/brake)
 const run=speed*(left<brake?brake*q*q*q*(1-.5*q):left-brake*.5)
 const distance=clock<moving*.5?run:circuit-run
 const d=(distance-gap*1.37+circuit)%circuit
 loop.getPointAt(d/circuit,path);loop.getTangentAt(d/circuit,tangent)
 const {x,z}=path,{x:vx,z:vz}=tangent
 const outside=ramp(-104,-135,z),s=scale*(1+(size-1)*outside)
 const hoof=alone?hooves.single:i===2?hooves:null
 if(hoof){hoof.x=x;hoof.z=z;hoof.pace=pace}
 const cycle=d/circuit*Math.round(circuit/(1.77*scale))+.267*i
 const y=ground(x,z)+.088*ramp(-99,-117,z),bob=.041*pace*sin(2*tau*cycle)
 const tilt=.5*(ground(x+vx,z+vz)-ground(x-vx,z-vz))
 // Let the leader settle first. Swing the neck from the withers before
 // dipping the muzzle over the rim. Lift clear before the first step.
 const sip=(alone||i===0)?ramp(-.16,1.49,clock-moving)*ramp(0,1.37,duration-clock):0
 const bend=sip*(.746+.016*cos(t*4.2)),turn=-1.019*ramp(0,.74,sip)
 const cb=cos(bend),sb=sin(bend),ct=cos(turn),st=sin(turn)
 dy[0]=bob;dy[1]=bob+.063*pace*sin(tau*cycle)-(1-sip)*(1-pace)*(.065+.032*sin(t*1.83+i));dy[2]=bob+.072*cos(t*3.1+i)
 dz[1]=.04*pace*cos(tau*cycle);dz[2]=.099*sin(t*2.81+i)
 dy[12]=bob
 // Transport the two axes of each ring along the centreline. Directly
 // blending the standing and lowered poses pinches the neck as it turns.
 const tip=sb*(.54+dy[1])+cb*(.568+dz[1])+.21*sip
 const dx=st*tip,dh=1.35+cb*(.54+dy[1])-sb*(.568+dz[1]),dv=.34+ct*tip
 const mx=dx*.31,mh=1.65+bob-.108*sip,mv=.705+.148*sip
 const start=party[i].neck
 for(let j=0;j<=6;j++){
   const f=j/6,g=1-f
   const u=2*f*g*mx+f*f*dx,h=g*g*(1.2+bob)+2*f*g*mh+f*f*dh,v=g*g*.49+2*f*g*mv+f*f*dv
   const a=g*mx+f*(dx-mx),b=g*(mh-1.2-bob)+f*(dh-mh),c=g*(mv-.49)+f*(dv-mv)
   const across=hypot(a,c),len=hypot(across,b),ax=a/across,az=c/across
   for(let k=0;k<16;k++){
     const index=3*(start+(k<10?10*j+k:70+6*j+k-10))
     const side=bind[index],depth=bind[index+2]-(.49+j*.069)
     position.array[index]=x+s*((u+side*az+depth*b/len*ax)*vz+(v-side*ax+depth*b/len*az)*vx)
     position.array[index+1]=y+s*(h-depth*across/len+tilt*v)
     position.array[index+2]=z+s*((v-side*ax+depth*b/len*az)*vz-(u+side*az+depth*b/len*ax)*vx)
   }
 }
 const look=.41*sip+.042*sin(t*.85+i),nod=.34*sip+.029*cos(t*1.11+i)
 const shadeGain=contact.visible?ramp(-99,-96,z):0
 if(shadeGain)press(x,z,vx,vz,.74,1.58,.35*shadeGain)
 // A walking horse has four successive footfalls. Keep the hoof grounded
 // through the support phase and swing it forward on a short rising arc.
 for(let k=0;k<4;k++){
   const front=k<2,b=3+2*k,p=(cycle+(front?.25:0)+.5*(k%2))%1
   const lift=p<=.61?0:pace*sin(PI*(p-.61)/.39)
   const v=(.61*1.77*pace)*(.5-(p<=.61?p/.61:1-ramp(.61,1,p)))
   const w=(front?.56:-.58)+v,o=k%2?.177:-.177
   const fx=x+s*(vx*w+vz*o),fz=z+s*(vz*w-vx*o)
   const foot=ground(fx,fz)+.088*ramp(-99,-117,fz)
   if(shadeGain)press(fx,fz,vx,vz,.157,.211,.61*shadeGain*(1-.88*lift))
   dz[b]=v;dy[b]=(foot-y)/s-tilt*w+.172*lift
   dz[b+1]=v*.43+(front?.187:-.084)*lift;dy[b+1]=.54*dy[b]+.46*bob
 }
 const a3=position.array
 for(let j=first;j<last;j++){
   const k=j*3,b=joint[j]
   if(b===11)continue
   let u=bind[k],h=bind[k+1]+dy[b],v=bind[k+2]+dz[b]
   if(b===2)u+=.119*sin(3.7*t+i)
   if(b===12){
     const front=sin(nod)*(h-2.048)+cos(nod)*(v-.048)
     h=2.048+cos(nod)*(h-2.048)-sin(nod)*(v-.048)
     v=.048+cos(look)*front+sin(look)*u
     u=cos(look)*u-sin(look)*front
   }else if(sip&&b===1){
     const z1=sb*(h-1.35)+cb*(v-.34)+.21*sip
     h=1.35+cb*(h-1.35)-sb*(v-.34)
     v=.34+ct*z1-st*u
     u=ct*u+st*z1
   }
   a3[k]=x+s*(u*vz+v*vx)
   a3[k+1]=y+s*(h+tilt*v)
   a3[k+2]=z+s*(v*vz-u*vx)
 }
}
function update(t,view,camera){
 const {x,z,span}=view,distance=hypot(x+841,z+173)
 riders.visible=distance<max(405,span*2)+139
 contact.visible=span<132&&hypot(x+741,z+88)<span+87
 if(!riders.visible)return
 riders.castShadow=span<350&&distance<span+153
 const size=1+1.12*ramp(158,856,span)
 marks=0
 for(let i=0;i<party.length;i++)travel(t,i,size)
 contact.visible=marks>0
 if(marks){
   soft.setDrawRange(0,marks*sectors*3)
   shade.needsUpdate=alpha.needsUpdate=true
 }
 position.needsUpdate=true
}
return {update,floor:floorAt,hooves}
}
