// A compressed view south over Victoria Harbour. The same windows, wheel,
// pier, crossing and coast go into both the camera and the water mirror.
window.ShanHarbour=(()=>{
'use strict'
const {sin,cos,abs,max,min,PI}=Math,tau=2*PI
const quay=x=>-52+5*sin(x*.041)+3*sin(x*.075)
function crossing(t){
 const u=.046*t-.29
 // Give the railway headland room at the western turn. Sound and wake
 // consume this same position and tangent rather than their own paths.
 return {x:13+82*sin(u),z:26+20*cos(u),yaw:Math.atan2(20*sin(u),82*cos(u))}
}
function build(T,scene,land,uniforms){
 const X=ShanPlaces.scroll.bay,{ramp}=land
 const root=new T.Group()
 root.position.x=X;root.name='维港 · 两岸灯火';scene.add(root)
 const lights=uniforms.blueHour
 const fronts=[],blocks=[],cars=[],pivot=new T.Object3D()
 let seed=877
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{twilight:lights},
  vertexShader:`
    attribute vec3 tint;attribute vec3 grid;
    varying vec3 pane,col,point;
    void main(){
      pane=grid;col=tint;
      vec4 local=vec4(position,1.);
      #ifdef USE_INSTANCING
        local=instanceMatrix*local;
      #endif
      vec4 p=modelViewMatrix*local;
      point=(modelMatrix*local).xyz;
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`
    varying vec3 pane,col,point;
    uniform float twilight;
    float rand(vec2 p){return fract(sin(dot(p,vec2(125.31,78.233)))*7412.44);}
    void main(){
      vec3 body=col;
      float dusk=smoothstep(.02,.91,twilight);
      float on=0.;
      vec3 lamp=vec3(0.);
      if(pane.z>0.){
        // Quantise the building key before hashing. Tiny perspective errors
        // must not switch the blinds when a viewer moves past a window.
        float key=floor(pane.z*8.+.5)*.125;
        vec2 f=fract(pane.xy),cell=floor(pane.xy);
        vec2 pix=fwidth(pane.xy),aa=min(vec2(.46),pix*.42);
        float remote=smoothstep(.55,1.75,max(pix.x,pix.y));
        float blinds=rand(vec2(key,cell.y));
        float room=rand(cell+key*.042);
        float pattern=rand(vec2(key,3.));
        float group=rand(vec2(key+floor(cell.x*.27),cell.y));
        float unit=step(.65,pattern);
        vec2 edge=.5-abs(f-.5);
        vec2 bars=smoothstep(vec2(.035,.067)-aa,vec2(.075,.12)+aa,edge);
        float opening=bars.x*bars.y;
        vec3 warm=mix(vec3(1.,.30,.089),vec3(1.,.69,.32),blinds);
        vec3 cool=mix(vec3(.127,.52,.76),vec3(.69,.91,1.),room);
        lamp=mix(warm,cool,smoothstep(.55,.73,pattern+.38*(group-.5)));
        float lit=smoothstep(.485,.655,.37*blinds+.28*group+.35*room+.018*dusk);
        // Deep spandrels, blinds and a warmer light near the ceiling.
        float blind=mix(.81,.29,room*step(.6,blinds));
        float curtain=smoothstep(blind-aa.y,blind+.032+aa.y,f.y);
        float side=1.-.48*step(.79,room)*smoothstep(.04,.29,f.x);
        float tube=1.-smoothstep(.008,.042+aa.y,abs(f.y-.723));
        float level=.54+.47*curtain+.45*tube;
        on=mix(opening*(.29+.72*room*room)*lit*level*side,.087,remote);
        vec3 eye=cameraPosition-point;
        vec3 N=cross(dFdx(point),dFdy(point));
        N*=inversesqrt(max(1.e-12,dot(N,N)));
        vec3 reflection=reflect(-normalize(eye),N);
        float scatter=.5+.5*sin(reflection.x*17.+key*.3)+.17*room;
        float glass=.54+.24*scatter+.17*blinds;
        float beam=smoothstep(.082,.115+aa.y,f.y)*(1.-smoothstep(.151,.183+aa.y,f.y));
        body*=mix(.37+.29*unit+.42*beam,glass+.26*unit,opening);
        float rim=1.-smoothstep(.31,.87,abs(reflection.y+.1));
        body+=opening*rim*(vec3(.018,.056,.096)+vec3(.39,.13,.029)*pow(max(reflection.x,0.),4.)*scatter);
        body*=.52+.48*smoothstep(1.1,9.,point.y);
      }else if(pane.z< -10.){
        // Follow the two lines of lamps above the actual curved carriageway.
        float x=point.x-2160.;
        float bank=-52.+5.*sin(x*.041)+3.*sin(x*.075);
        float z=point.z-bank;
        vec2 a=vec2(mod(x+2.,4.)-2.,z+6.36);
        vec2 b=vec2(mod(x+4.,8.)-4.,z-.95);
        float pool=.86*exp(-dot(a,a)*.44)+1.16*exp(-dot(b,b)*.38);
        float grit=rand(floor(point.xz*93.));
        body*=.88+.15*grit;
        if(pane.z< -12.5){
          vec2 stone=fract(vec2(x*.99,z*1.7));
          vec2 joint=abs(stone-.5);
          body*=.96-.22*smoothstep(.454,.5,max(joint.x,joint.y));
        }else{
          body*=.92+.08*sin(z*7.6);
          float spec=exp(-12.*a.x*a.x-abs(a.y)*.46);
          pool+=.31*spec;
        }
        lamp=vec3(.177,.086,.036);on=pool;
      }else if(pane.z<0.){
        on=-pane.z;lamp=col;
      }
      vec3 day=body*vec3(.78,.89,.79)+vec3(.08,.085,.071);
      vec3 blue=body*vec3(.151,.268,.374)+vec3(.001,.003,.009);
      vec3 finalTint=mix(day,blue,dusk)+lamp*on*dusk*(pane.z<0.?.73:1.12);
      gl_FragColor=vec4(finalTint,1.);
    }`
 })
 // One indexed mesh per articulated part. Lines are solid rods, all
 // apertures are measured in the face's local horizontal/vertical axes.
 function batch(){
  const xyz=[],ink=[],uv=[],indices=[]
  function quad(a,b,c,d,hex,k=0,w=0,h=0,shade=1){
   const n=xyz.length/3
   xyz.push(...a,...b,...c,...d)
   for(let i=0;i<4;i++){
    ink.push(((hex>>16)/255)**2*shade,((hex>>8&255)/255)**2*shade,((hex&255)/255)**2*shade)
    uv.push(i===1||i===2?w:0,i>=2?h:0,k)
   }
   indices.push(n,n+1,n+2)
   if(c!==d)indices.push(n,n+2,n+3)
  }
  function block(x,y,z,w,h,d,c,k=0){
   const a=x-w*.5,b=x+w*.5,l=z-d*.5,r=z+d*.5,t=y+h
   for(const [i,j,m,n,s] of [[a,r,b,r,1],[b,r,b,l,.63],[b,l,a,l,.79],[a,l,a,r,.57]]){
    quad([i,y,j],[m,y,n],[m,t,n],[i,t,j],c,k,Math.max(1,Math.round((abs(i-m)+abs(j-n))/.52)),Math.max(1,Math.round(h/.71)),s)
   }
   quad([a,t,r],[b,t,r],[b,t,l],[a,t,l],c,min(k,0),0,0,1.36)
   quad([a,y,l],[b,y,l],[b,y,r],[a,y,r],c,min(k,0),0,0,.46)
  }
  function spar(a,b,r,c,k=0){
   const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   const u=new T.Vector3(0,abs(d.y)>.95?0:1,abs(d.y)>.95?1:0).cross(d).normalize()
   const v=new T.Vector3().crossVectors(u,d)
   const ends=[a,b].map(p=>[1,2,3,4].map(i=>p.map((s,j)=>s+r*(u.getComponent(j)*cos(i*PI*.5)+v.getComponent(j)*sin(i*PI*.5)))))
   for(let i=0;i<4;i++)quad(ends[0][i],ends[1][i],ends[1][(i+1)%4],ends[0][(i+1)%4],c,k)
  }
  function mesh(name,access){
   const geo=new T.BufferGeometry()
   for(const [key,data] of [['position',xyz],['tint',ink],['grid',uv]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
   geo.setIndex(indices)
   const m=new T.Mesh(geo,material)
   m.name=name;m.userData.access=access;root.add(m);return m
  }
  return {block,spar,quad,mesh}
 }
 const town=batch(),{block,spar}=town
 const blues=[0x4d69a4,0x3a6087,0x63708c,0x567897,0x3b5474,0x8598b0,0x57669b,0x7f7780]
 // Follow the mountain in distinct setbacks. Preserve two long sightlines
 // past the lower terraces, the tapered IFC crown and the trussed tower.
 for(let row=0;row<5;row++){
   for(let x=-131;x<143;){
    const w=3.2+rand()*5.4
    x+=w*.5+rand()*1.21+.48
    const z=quay(x)-12.4-row*9.6-rand()*1.4
    const height=land.ground(X+x,z)
    const c=blues[Math.floor(rand()*blues.length)],key=5+100*rand()
    const d=4.8+rand()*3.3
    const h=(4+rand()**1.73*24)*(.4+.235*row)*(1-.32*Math.pow(abs(x)/150,2))
    const crowded=[[37,-84,11],[-31,-82,10],[-94,-87,9]].some(([u,v,m])=>abs(x-u)<m+w*.4&&abs(z-v)<9)
    if(!crowded&&(abs(x+1)>4||row>2)){
     const y=max(1.15,height)+h
     // Align the bases facing the road with its bend. A full shop bay
     // and a clear walkway must fit between the wall and the kerb.
     const face=Math.min(z+d*.5,quay(x-w*.5)-8.06,quay(x+w*.5)-8.06)
     const depth=row===0?d+face-(z+d*.5):d
     const centre=z+(depth-d)*.5
     if(row===0)fronts.push([x,y,centre,w,depth,key])
     block(x,-.2,centre,w,y+.2,depth,c,key)
     block(x,y,centre,.76*w,.54+rand()*1.4,depth*.72,c)
     if(rand()<.62)block(x,y+1,centre,.35*w,1.54,depth*.35,c)
     if(rand()<.46)block(x-.23*w,y-.14,centre+depth*.5,.51*w,.13,.11,rand()>.4?0xff995b:0x86d8fe,-.65)
     blocks.push([x,centre,w*.5,depth*.5])
    }
    x+=w*.5
   }
 }
 landmarks(town,blocks)
 town.mesh('港岛 · 山脚与天际线','harbour')
 // The embankment follows the same sampled coastline. Multiple lamps
 // share one geometry, as do both carriageways and the landing stages.
 const wall=batch()
 for(let x=-134;x<137;x+=2){
  const a=quay(x),b=quay(x+2)
  wall.quad([x,-1,a+2],[x+2,-1,b+2],[x+2,1.32,b+2],[x,1.32,a+2],0x475368)
  for(const [l,w,c] of [[-16,9,0x5c6478],[-7,5.1,0x343956],[-1.9,3.9,0x7e8491]])wall.quad([x,1.32,a+l],[x+2,1.32,b+l],[x+2,1.32,b+l+w],[x,1.32,a+l+w],c,l===-7?-11:-13)
  const dash=0x9394a8
  
  wall.spar([x,1.343,a-4.31],[x+.85,1.343,a+.425*(b-a)-4.31],.03,dash)
  for(const j of [-1.75,-.58,.59,1.76])wall.spar([x,1.329,a+j],[x+2,1.329,b+j],.012,0x424668)
  wall.spar([x,1.33,a-1.9],[x,1.33,a+1.95],.013,0x333944)
  if(x%4===0){
    wall.block(x,1.32,a-7.52,.24,.21,.24,0x25272a)
    wall.spar([x,1.4,a-7.52],[x,3.14,a-7.52],.075,0x253342)
    wall.spar([x,3.14,a-7.52],[x,3.44,a-6.6],.063,0x253342)
    wall.block(x,3.38,a-6.49,.151,.059,.34,0xffc779,-1.)
  }
  if(x%8===0){
    const z=a+1.48
    wall.block(x,1.32,z,.16,.21,.16,0x172034)
    wall.spar([x,1.32,z],[x,3.38,z],.051,0x283646)
    wall.spar([x,3.19,z],[x,3.42,z-.52],.056,0x182035)
    wall.block(x,3.3,z-.53,.14,.065,.37,0xffbf70,-1.1)
    wall.block(x,3.365,z-.53,.16,.073,.45,0x142337)
  }
  if(!(x>=-6&&x<4||x>=10&&x<26||x>=-110&&x< -80)){
    for(const h of [1.65,1.96])wall.spar([x,h,a+1.92],[x+2,h,b+1.92],.027,0xceb383,-.32)
    wall.block(x,1.32,a+1.92,.075,.65,.086,0x435b70)
  }
 }
 for(const x of [48,61,79,109]){
   const z=quay(x)+6
   wall.block(x,-.65,z,5.6,2.32,13,0x263347)
   wall.block(x,1.69,z,5,1.64,12,0x494551)
   for(let j=0;j<9;j++)for(const side of [-1,1]){
     wall.block(x+side*2.5,2.17,z-5.35+1.26*j,.14,.81,.94,0xffba67,-(j%3?.66:.28))
     wall.block(x+side*2.78,-.25,z-5.35+1.26*j,.24,2,.24,0x151f21)
   }
   for(let j=0;j<6;j++)wall.block(x-2.5+j,1.69,z+6.08,.29,1.7,.23,0x6c727d)
   wall.block(x,3.32,z,5.71,.28,12.6,0x7299a8)
   for(let k=0;k<4;k++)wall.block(x,3.6+.17*k,z,5.5-1.21*k,.17,12.3-1.07*k,0x345062)
   for(let j=0;j<5;j++)wall.block(x-2+j,2.13,z+6.05,.55,.78,.13,0xffbc7b,-.72)
 }
 wall.mesh('海滨长廊','promenade')
 // Leave the large silhouettes at full-roll distance and reserve close
 // architecture for the last stretch of the approach.
 const coast=batch()
 coast.block(-95,-.76,-44,31,2.08,17.6,0x384450)
 coast.block(-95,1.32,-44,26,5.77,13,0x63869c)
 coast.block(-95,7,-44,26,.7,14.7,0xbdc5d2)
 coast.block(17.5,-.7,quay(18)+6,14,4.6,14,0x485868)
 const silhouette=coast.mesh('湾岸远影','promenade')
 // Never build a full street of shop interiors in the opening view.
 const lengths=Array.from({length:6},(_,i)=>({mid:i*46-115,mesh:null}))
 const frontage=batch()
 for(const [x,y,z,w,d,key] of fronts){
   // The distant ground floor catches continuous warm light through the
   // glazing, behind the piers and awnings added at close range.
   const f=z+d*.5+.012
   frontage.quad([x-w*.5,1.49,f],[x+w*.5,1.49,f],[x+w*.5,2.55,f],[x-w*.5,2.55,f],0xfcb469,-.26-.15*cos(key))
 }
 frontage.mesh('海滨底商','promenade')
 let shore
 let detail
 function move(t,view){
   const {span,x,z}=view
   root.visible=span>670||abs(x-X)<max(463,span*1.92)
   if(!root.visible)return
   const entering=span<550&&abs(x-X)<415&&abs(z)<379
   if(entering&&!shore){
     const edge=batch()
     waterfront(edge,blocks)
     shore=edge.mesh('中环码头与湾仔海旁','promenade')
   }
   silhouette.visible=!entering
   if(shore)shore.visible=entering
   for(const length of lengths){
     const close=span<114&&Math.hypot(x-X-length.mid,z+52)<101
     if(close&&!length.mesh){
       const trim=batch()
       street(trim,fronts,length.mid)
       length.mesh=trim.mesh('沿岸 · 门廊、树影与栏杆','promenade')
     }
     if(length.mesh)length.mesh.visible=close
   }
   const near=span<314&&abs(x-X)<285&&abs(z)<270
   if(near&&!detail)detail=life()
   if(!detail)return
   detail.parts.forEach(m=>m.visible=near)
   if(!near)return
   const boat=crossing(t)
   detail.ship.position.set(boat.x,.012+.055*sin(t*2.03),boat.z)
   detail.ship.rotation.set(.016*sin(2.01*t),boat.yaw,.009*sin(t*1.43),'YXZ')
   detail.turn(t)
   for(const [m,slot,dir,phase] of cars){
    const u=dir*((t*(dir===1?6:7.4)+phase)%270-135)
    pivot.position.set(u,1.34,quay(u)-(dir===1?5.48:3.15))
    pivot.rotation.y=(dir===1?0:PI)-Math.atan((quay(u+1)-quay(u-1))*.5)
    pivot.updateMatrix()
    m.setMatrixAt(slot,pivot.matrix)
    if(slot===m.count-1)m.instanceMatrix.needsUpdate=true
   }
 }
 function life(){
  const parts=[]
  const ship=ferry(T,batch);parts.push(ship)
  // The rim turns, the forty-two suspended cabins stay plumb.
  const rim=batch(),pylon=batch(),g=batch(),R=4.55,N=42
  const point=(a,r,z=0)=>[r*cos(a),r*sin(a),z]
  const carrier=new T.Group()
  carrier.position.set(-1,6.49,quay(-1)+2.83)
  carrier.rotation.y=.39
  root.add(carrier)
  for(let i=0;i<N;i++){
    const a=i*tau/N,b=(i+1)*tau/N
    for(const side of [-1,1]){
      rim.spar(point(a,R,.17*side),point(b,R,.17*side),.054,0xf84a4e,-.88)
      rim.spar(point(a,R-.24,.17*side),point(b,R-.24,.17*side),.033,0xe65746,-.58)
      rim.spar(point(a,R,.17*side),point(b,R-.24,.17*side),.024,0xe24851,-.75)
      if(i%2===0)rim.spar([0,0,.32*side],point(a,R-.24,.17*side),.016,0xfd7161,-.75)
    }
  }
  for(const side of [-1,1])for(const s of [-1,1]){
    pylon.spar([2.1*s,-5.17,1.23*side],[0,0,.63*side],.181,0xacc8ec,-.58)
    pylon.block(2.1*s,-5.18,1.23*side,.69,.38,.62,0x536881)
  }
  pylon.spar([0,0,-.91],[0,0,.91],.39,0xe2eaff,-.92)
  const wheel=rim.mesh('海滨摩天轮','promenade'),frame=pylon.mesh('轮架','promenade')
  g.block(0,-.305,0,.385,.095,.48,0xb22133)
  g.block(0,-.21,0,.363,.265,.45,0x7996c6,-.63)
  g.block(0,.052,0,.421,.068,.496,0xff6341,-.69)
  for(const a of [-1,1])g.block(a*.16,-.24,0,.044,.314,.467,0x4d3e4e)
  const shape=g.mesh('吊舱','promenade')
  root.remove(shape)
  const cabins=new T.InstancedMesh(shape.geometry,material,N)
  cabins.name='海滨摩天轮 · 车厢';cabins.userData.access='promenade'
  // Bound the complete turn rather than the initial set of translations.
  cabins.boundingSphere=new T.Sphere(new T.Vector3(),R+.56)
  carrier.add(wheel,frame,cabins)
  parts.push(wheel,frame,cabins)
  const transform=new T.Matrix4()
  function turn(t){
    const theta=wheel.rotation.z=-t*.013
    for(let i=0;i<N;i++){
      const a=i*tau/N+theta
      cabins.setMatrixAt(i,transform.makeTranslation(R*cos(a),R*sin(a)-.08,0))
    }
    cabins.instanceMatrix.needsUpdate=true
  }
  // Vehicle coordinates: +x towards the headlamps, -z on the kerb side.
  function sidePanel(car,z,x,y,width,height,color,k=0){
   const a=x-width*.5,b=x+width*.5
   car.quad([a,y,z],[b,y,z],[b,y+height,z],[a,y+height,z],color,k)
  }
  function endPanel(car,x,z,y,width,height,color,k=0){
   const a=z-width*.5,b=z+width*.5
   car.quad([x,y,a],[x,y,b],[x,y+height,b],[x,y+height,a],color,k)
  }
  // Cut the side panels around the tyres; the recessed dark core is visible
  // between the tyre tread and the lip of the arch.
  function chassis(car,l,w,h,paint,axles,r){
   const {quad,block}=car,cut=l-.074,nose=w-.054,y=r-.02,arch=r+.019
   quad([-l,-.012,-w],[l,-.012,-w],[l,-.012,w],[-l,-.012,w],0x0c0e1c)
   block(0,.061,0,2*cut,h-.065,2*w-.086,0x111930)
   quad([-cut,-.016,-w],[cut,-.016,-w],[cut,-.016,w],[-cut,-.016,w],0x11162a)
   for(const s of [-1,1]){
    const z=s*w
    let start=-cut
    for(const x of axles){
     const at=(i,radius,d)=>[x+radius*cos(i*tau/12),y+radius*sin(i*tau/12),z+s*d]
     const rim=i=>at(i,.59*r,.007)
     quad([start,.069,z],[x-arch,.069,z],[x-arch,h,z],[start,h,z],paint)
     start=x+arch
     for(let i=0;i<12;i++){
      if(i<6){
       const a=at(i,arch,0),b=at(i+1,arch,0)
       quad(a,b,[b[0],h,z],[a[0],h,z],paint)
       quad(a,b,at(i+1,arch,-.045),at(i,arch,-.045),0x202539)
      }
      const a=at(i,r,.004),b=at(i+1,r,.004)
      quad(a,b,at(i+1,r,-.075),at(i,r,-.075),0x171b28)
      quad(a,b,rim(i+1),rim(i),0x191e2f)
     }
     // A faceted alloy hub with a recessed centre.
     for(let i=1;i<11;i+=2)quad(rim(0),rim(i),rim(i+1),rim(i+2),i<5?0xc3d1e0:0x8993b2)
     quad(...[0,3,6,9].map(i=>at(i,.29*r,.009)),0x485571)
    }
    quad([start,.069,z],[cut,.069,z],[cut,h,z],[start,h,z],paint)
    // Bumper corners, wraparound lamps, grille and blank plate.
    const end=l*s,front=s===1,glow=front?0xffe5ad:0xff3e26
    quad([end,.069,-nose],[end,.069,nose],[end,h,nose],[end,h,-nose],paint,0,0,0,.74)
    for(const side of [-1,1]){
     const p=(t,y)=>[s*(cut+.074*t),y,side*(w-.054*t)]
     quad(p(0,.069),p(1,.069),p(1,h),p(0,h),paint)
     const lamp=(t,y)=>[s*(cut+.074*t+.003),y,side*(w-.054*t+.002)]
     quad(lamp(.29,h-.099),lamp(1,h-.099),lamp(1,h-.04),lamp(.29,h-.04),glow,-.79)
     endPanel(car,end+s*.003,side*nose*.76,h-.099,nose*.48,.059,glow,-1)
    }
    if(front)endPanel(car,end+.003,0,h-.118,nose*.96,.081,0x1f2738)
    block(end,.088,0,.016,.041,w*1.84,0x263148)
    endPanel(car,end+s*.01,0,.133,.16,.042,front?0xc4d3ec:0xffb431)
   }
  }
  function saloon(paint,l,h,top,rear,back,front,taxi=false){
   const car=batch(),{quad,block}=car,w=.32,trim=taxi?0xd2dbe5:paint
   chassis(car,l,w,h,paint,[-l*.625,l*.625],.119)
   const glass=h+.038,base=w-.026,cap=w-.067,roof=cap-.034,hood=l*.53
   for(const s of [-1,1]){
    const z=s*w
    // Fold the shoulders into the bonnet and boot.
    quad([rear,glass,s*base],[hood,glass,s*base],[hood,h,z],[rear,h,z],paint,0,0,0,1.25)
    const x=s>0?hood:rear,a=s*(l-.074),b=s*l
    quad([x,h,w],[x,glass,base],[b,h,w-.054],[a,h,w],paint)
    quad([x,h,-w],[x,glass,-base],[b,h,-w+.054],[a,h,-w],paint)
    quad([x,glass,base],[x,glass,-base],[b,h,-w+.054],[b,h,w-.054],paint,0,0,0,1.45)
    const pane=(u,v)=>[rear+(hood-rear)*u+v*(back-rear+(front-back-hood+rear)*u),glass+(top-glass)*v,s*(base+(cap-base)*v)]
    for(const [u,v,c] of [[0,.103,trim],[.103,.47,0x334864],[.47,.514,trim],[.514,.94,0x425d7a],[.94,1,trim]]){
     quad(pane(u,0),pane(v,0),pane(v,1),pane(u,1),c)
    }
    const peak=s>0?front:back
    const wind=(side,v)=>[x+(peak-x)*v,glass+(top-glass)*v,side*(base+(cap-base)*v)]
    quad(wind(-1,0),wind(1,0),wind(1,.66),wind(-1,.66),s===1?0x476187:0x344567)
    quad(wind(-1,.66),wind(1,.66),wind(1,1),wind(-1,1),s===1?0x6f91b6:0x557399)
    quad([back,top,s*cap],[front,top,s*cap],[front,top+.025,s*roof],[back,top+.025,s*roof],trim)
    quad(wind(-1,1),wind(1,1),[peak,top+.025,roof],[peak,top+.025,-roof],trim)
    for(const u of [.2,.56])sidePanel(car,z+s*.006,pane(u,0)[0],h-.042,.071,.014,0xb3becf)
    sidePanel(car,z+s*.003,pane(.49,0)[0],.081,.008,h-.081,0x354156)
    block(hood-.097,glass-.011,s*(base+.035),.067,.041,.092,trim)
   }
   quad([back,top+.025,-roof],[front,top+.025,-roof],[front,top+.025,roof],[back,top+.025,roof],trim,0,0,0,1.36)
   if(taxi)block(-.035,top+.025,0,.096,.058,.19,0xffefce,-.69)
   return car.mesh(taxi?'市区的士':'沿岸小汽车','promenade')
  }
  function doubleDecker(){
   const car=batch(),{quad,block}=car,l=1.92,w=.433,paint=0xdcb36c
   chassis(car,l,w,.4,paint,[-1.14,-.63,1.06],.17)
   block(0,.4,0,3.7,1.04,2*w,paint)
   block(0,1.44,0,3.62,.039,.785,0xf4dbab)
   block(-.96,1.479,0,1.27,.061,.64,0x919cb3)
   for(const s of [-1,1]){
    const z=w*s,end=l*s
    endPanel(car,end,0,.4,.758,1.04,paint)
    quad([end,1.44,-.379],[end,1.44,.379],[s*1.85,1.44,w],[s*1.85,1.44,-w],paint,0,0,0,1.36)
    for(const j of [-1,1]){
     quad([end,.4,j*.379],[s*1.85,.4,j*w],[s*1.85,1.44,j*w],[end,1.44,j*.379],0x34425c)
    }
    sidePanel(car,z+s*.003,0,.403,3.7,.052,0xa53833)
    for(const y of [.465,1.043]){
     endPanel(car,end+s*.004,0,y,.744,.348,0x26374f)
     endPanel(car,end+s*.007,0,y+.225,.738,.101,0x486585)
     endPanel(car,end+s*.01,0,y+.019,.02,.31,0x1c283d)
     sidePanel(car,z+s*.004,0,y,3.7,.355,0x1f2c42)
     for(let j=0;j<10;j++){
      const x=-1.665+.37*j
      const door=s===-1&&y<1&&(j===5||j===9)
      const bottom=door?.098:y
      if(door)sidePanel(car,z+s*.004,x,bottom,.365,y-bottom,0x1f2c42)
      sidePanel(car,z+s*.007,x,bottom+.024,.336,y+.32-bottom,0x3d5673)
      sidePanel(car,z+s*.01,x,y+.292,.33,.039,0xffd38d,-(j%3?.3:.14))
      if(door)sidePanel(car,z+s*.013,x,bottom,.021,.714,0x1f2834)
     }
    }
   }
   endPanel(car,l+.005,0,.839,.724,.118,0x1d293f)
   for(let i=0;i<4;i++)endPanel(car,-l-.005,0,.842+i*.044,.67,.023,0x38445d)
   return car.mesh('沿岸双层巴士','promenade')
  }
  // One draw per silhouette and livery. Keep 36 distinct positions per
  // direction around the 270-unit loop, including across the wrap.
  const fleet=[
   saloon(0xea3d39,.817,.295,.508,-.556,-.393,.227,true),
   saloon(0xafc2dc,.862,.291,.491,-.65,-.331,.183),
   saloon(0x6178a2,.786,.323,.572,-.692,-.603,.26),
   saloon(0x434f72,.731,.302,.502,-.589,-.463,.156),
   doubleDecker()
  ]
  const traffic=Array.from({length:72},(_,i)=>i%17===7?4:(i+Math.floor(i/6))%4)
  fleet.forEach((model,type)=>{
    const count=traffic.filter(id=>id===type).length
    const set=new T.InstancedMesh(model.geometry,material,count)
    root.remove(model)
    set.name=model.name;set.frustumCulled=false;set.userData.access='promenade'
    root.add(set);parts.push(set)
    let slot=0
    traffic.forEach((id,i)=>{
     if(type===id)cars.push([set,slot++,i%2===0?1:-1,i*3.75+1.58*sin(12*i)])
    })
  })
  return {turn,ship,parts}
 }
 return {root,update:move,light:(x,z,h)=>ramp(1944,2100,x)*ramp(420,118,h)*ramp(323,162,abs(z)),
   floor(x,z){
     const u=x-X,q=z-quay(u)
     if(u> -134&&u<138&&q> -16&&q<2)return 1.32
     if(abs(u+1)<4.9&&abs(z+50)<3.8||abs(u+95)<15.5&&abs(z+44)<8.8)return 1.32
     const v=z-quay(18)
     if(abs(u-17.5)<7.8&&abs(v-.95)<2.325||
        (abs(u-13.8)<2.93||abs(u-21.2)<2.93)&&abs(v-8.55)<6.3)return 1.32
   },
   blocks:(x,z)=>x>1990&&z<-28&&blocks.some(([a,b,w,d])=>abs(x-X-a)<w+.2&&abs(z-b)<d+.2)}
}
// Seen from across the water, the higher levels must still read from the
// east and west. Each tower is closed in plan, including its sloping roof.
function landmarks(town,blocks){
 const {quad,block,spar}=town
 const pearl=0xb2d9ed,stone=0x596e8a
 const roof=(ring,o,c)=>{
   for(let i=0;i<ring.length;i++){
     const p=ring[i],q=ring[(i+1)%ring.length]
     quad(p,q,o,o,c)
   }
 }
 const interpolate=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const lift=(p,h)=>[p[0],h,p[2]]
 function face(a,b,c,d,hue,k,n,m,shade=1){
   quad(a,b,c,d,hue,k,n,m,shade)
 }
 // Two IFC. A rounded section with wider flutes on the paired ends.
 // The luminous ribs continue through the recessed mechanical floors.
 const ring=(y,r)=>Array.from({length:24},(_,i)=>{
   const u=(i+.5)*tau/24,s=x=>Math.sign(x)*abs(x)**.63
   return [37+r*s(cos(u)),y,-84+.89*r*s(sin(u))]
 })
 const levels=[[0,6.2],[21,6.2],[32,5.99],[46,5.54],[56,5.05],[61,4.57]]
 for(let j=1;j<levels.length;j++){
   const [y,r]=levels[j-1],[h,b]=levels[j],lo=ring(y,r),hi=ring(h,b)
   for(let i=0;i<24;i++){
     const n=(i+1)%24,a=lo[i],p=lo[n],q=hi[n],d=hi[i]
     const light=.72+.34*cos(i*.262-1.94)
     const w=Math.hypot(p[0]-a[0],p[2]-a[2])
     const u=interpolate(a,d,1-.42/(h-y)),v=interpolate(p,q,1-.42/(h-y))
     face(a,p,v,u,0x5384a2,370+(i%3)*.125+j,Math.round(w/.42),Math.round((h-y)/.72),light)
     quad(u,v,q,d,0x243956)
     spar(u,v,.058,0x88b6e0,-.41)
     spar(a,d,i%3===1?.105:.052,i%3===1?0x94ccff:0x719cca,i%3===1?-.56:-.12)
   }
 }
 const hi=ring(61,4.57)
 roof(hi,[37,61,-84],0x395066)
 block(37,61,-84,5.5,1.2,5.5,stone)
 for(let i=0;i<24;i++){
   const a=hi[i],b=hi[(i+1)%24],h=62.6+3.8*(abs(a[0]-37)/4.57)**2
   const v=[37+(a[0]-37)*.89,h,-84+(a[2]+84)*.89]
   const u=[37+(b[0]-37)*.89,h,-84+(b[2]+84)*.89]
   quad(a,b,u,v,0x5d85b2,-.24)
   spar(a,v,.14,pearl,-.9);spar(v,u,.064,pearl,-.47)
 }
 blocks.push([37,-84,6.2,5.6])

 // Four triangular shafts share a centre axis. With each setback a
 // diagonal interior wall becomes an exterior glass elevation.
 const A=.365
 const loc=(x,z)=>[-31+x*cos(A)-z*sin(A),0,-82+z*cos(A)+x*sin(A)]
 const heart=loc(0,0),corners=[loc(-5.25,5.25),loc(5.25,5.25),loc(5.25,-5.25),loc(-5.25,-5.25)]
 const shoulder=[19,28.5,41,35],rise=9.3
 function truss(a,b,y,h,bright){
   if(h<=y)return
   const n=Math.max(1,Math.round((h-y)/9.3)),w=Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/.51)
   for(let i=0;i<n;i++){
     const y0=y+(h-y)*i/n,y1=y+(h-y)*(i+1)/n
     const p=lift(a,y0),q=lift(b,y0),r=lift(b,y1),s=lift(a,y1)
     face(p,q,r,s,bright?0x335582:0x244063,295+i,w,Math.round((y1-y0)/.77))
     spar(p,r,.094,pearl,-.84);spar(q,s,.094,pearl,-.84)
     spar(p,q,.036,0x6b9cc2,-.34)
   }
   for(const p of [a,b])spar(lift(p,y),lift(p,h),.115,pearl,-.81)
 }
 for(let i=0;i<4;i++){
   const j=(i+1)%4,k=(i+3)%4,a=corners[i],b=corners[j],y=shoulder[i]
   const high=lift(heart,y+rise),p=lift(a,y),q=lift(b,y)
   truss(a,b,0,y,i%2===0)
   quad(p,q,high,high,i%2?0x3d608f:0x698db5)
   spar(p,q,.1,pearl,-.72);spar(high,p,.14,pearl,-.94);spar(high,q,.14,pearl,-.94)
   for(const [edge,l] of [[a,k],[b,j]])if(shoulder[l]<y){
     const low=shoulder[l],top=lift(edge,y)
     truss(edge,heart,low,y,true)
     quad(top,lift(heart,y),high,high,0x416ba0)
     // The lower sloping roof conceals the foot of this diagonal.
     spar(lift(heart,y),high,.105,pearl,-.67)
   }
 }
 for(const s of [-1,1]){
   const x=-31+s*.53
   spar([x,48,-82],[x,58.7,-82],.108,0xc6d9e4,-.63)
   spar([x,57.2,-82],[x,59,-82],.051,pearl,-.93)
   block(x-.06,58.97,-82,.14,.13,.14,0xff5638,-1)
 }
 blocks.push([-31,-82,6.6,6.6])

 // Central Plaza in Wan Chai. Clip the three corners, then carry
 // the golden lines up to the pyramidal cap and slender light mast.
 const ring3=[]
 for(let i=0;i<3;i++){
   const u=tau*i/3+.14
   for(const s of [-1,1])ring3.push([-94+6.12*cos(u+s*.167),0,-87+6.12*sin(u+s*.167)])
 }
 for(let i=0;i<6;i++){
   const a=ring3[i],b=ring3[(i+1)%6],p=lift(a,45),q=lift(b,45),spire=[-94,51.9,-87]
   for(let j=0;j<3;j++){
     const l=15*j,h=l+14.65
     face(lift(a,l),lift(b,l),lift(b,h),lift(a,h),0x52858b,181+j,i%2?17:4,21,i%2?.93:.65)
     quad(lift(a,h),lift(b,h),lift(b,h+.35),lift(a,h+.35),stone)
     spar(lift(a,h),lift(b,h),.087,0xf8c781,-.7)
   }
   spar(a,p,.094,0xffd891,-.7)
   quad(p,q,spire,spire,0x896650,-.6)
   spar(p,spire,.091,0xffdb96,-1)
   for(let k=1;k<6;k++)spar(interpolate(p,spire,k/6),interpolate(q,spire,k/6),.055,0xffbc72,-.62)
 }
 for(const [i,c] of [0xff9378,0xffc570,0x9bdcff,0xd3e7ff].entries())spar([-94,51.8+i*1.95,-87],[-94,53.75+i*1.95,-87],.13,c,-.91)
 blocks.push([-94,-87,6.1,6.1])
}

// The low apron at the base of the wheel and the ferry piers share the
// same tide line. Break the long masonry face with piles, glass and arches.
function waterfront(wall,blocks){
 const {block,spar,quad}=wall,base=1.32
 const ledge=0xb9ac91,moss=0x416361,brick=0x914b38,slate=0x24354b
 const north=quay(18)
 function wharf(x,z,width,length){
   block(x,-.78,z,width,1.93,length,0x29364a)
   block(x,1.15,z,width+.18,.17,length+.18,0x817977)
   for(const s of [-1,1])for(let i=0;i<length;i+=1.72){
     block(x+s*width*.5,-.38,z+length*.5-i-.16,.22,1.77,.25,0x15212c)
   }
 }
 wharf(-1,-50,9.8,7.6)
 wharf(17.5,north+.95,15.6,4.65)
 // Twin landing sheds: open below the eaves. Downturned corners and a
 // continuous ridge catch the last of the evening light.
 for(const x of [13.8,21.2]){
   const z=north+8.55
   wharf(x,z,5.86,12.6)
   block(x,2.56,z,6,.19,12.55,ledge)
   block(x,1.32,z,.84,2.48,12.3,brick)
   for(let i=0;i<=10;i++){
     const v=z-6.06+1.21*i
     for(const side of [-1,1]){
       block(x+side*2.61,base,v,.15,2.66,.16,moss)
       if(i===10)continue
       for(const y of [1.79,3.21]){
         spar([x+side*2.61,y,v],[x+side*2.61,y,v+1.21],.032,ledge)
         if(i%2===0)block(x+side*1.22,y+.63,v+.54,.125,.047,.73,0xffbd76,-.91)
       }
       if(i%2===1)spar([x+side*2.61,3.46,v],[x+side*2.56,3.88,v+.46],.056,ledge)
     }
   }
   for(const s of [-1,1]){
     const f=z+6.38,r=z-6.38
     quad([x,4.89,f],[x+s*3.34,3.89,f],[x+s*3.34,3.89,r],[x,4.89,r],moss,0,0,0,s===1?.88:1.17)
     quad([x,4.89,f],[x+s*3.34,3.89,f],[x,3.89,f],[x,3.89,f],brick)
     spar([x,4.89,f],[x+s*3.34,3.89,f],.095,ledge)
     for(let j=0;j<=10;j++)spar([x,4.89,f-1.251*j],[x+s*3.34,3.89,f-1.251*j],.026,0x799186)
   }
   // Terminal screens, ventilated timber gables, open mooring gaps
   // and the narrow timber rubbing strakes on the two landing stages.
   const end=z+6.29
   for(const s of [-1,1]){
     for(let i=0;i<7;i++){
       const u=x+s*(.17+.317*i)
       block(u,4.036,end+.117,.056,.667-.092*i,.044,ledge)
     }
     for(let j=0;j<3;j++){
       const u=x+s*(.57+.86*j)
       block(u,1.32,end,.098,2.5,.099,moss)
       block(u,1.55,end+.05,.052,1.99,.046,ledge)
       if(j!==2)for(const y of [1.54,1.81,2.86,3.11])spar([u,y,end],[u+s*.86,y,end],.023,ledge)
     }
     for(const y of [.37,.79,1.16])block(x+s*1.55,y,end+.097,2.74,.138,.113,0x453336)
     for(const u of [.64,2.6]){
       block(x+s*u,.09,end+.231,.21,1.45,.29,0x271e1d)
       block(x+s*u,1.516,end+.231,.239,.12,.32,0xffddb0,-.6)
     }
     block(x+s*1.42,3.422,end,1.62,.107,.104,0xffc774,-.72)
   }
   block(x,3.84,z,6.76,.107,12.92,ledge)
   block(x,4.87,z,.15,.105,12.94,moss)
   blocks.push([x,z,.46,6.3])
 }
 block(17.5,base,north+1.38,14.42,3,2.75,brick)
 block(17.5,4.32,north+1.38,14.81,.14,3.11,ledge)
 for(const s of [-1,1]){
   for(let j=-5;j<=5;j++){
     const x=17.5+j*1.21,z=north+1.38+s*1.4
     block(x,1.36,z,.98,2.16,.048,0x43332a)
     block(x,1.84,z+s*.04,.73,1.38,.045,0xfeac5c,-.37)
     block(x,1.37,z+s*.066,.047,2,.053,moss)
     for(let a=0;a<10;a++){
       const p=k=>[x+.494*cos(PI*k/10),3.52+.494*sin(PI*k/10),z+s*.031]
       quad([x,3.5,z+s*.031],p(a),p(a+1),p(a+1),0x4e5860)
       spar(p(a),p(a+1),.065,ledge)
     }
     block(x+.6,base,z,.139,2.95,.215,ledge)
   }
 }
 // Recessed dials on all four sides of the tower. Fixed decorative
 // clock hands refer to dusk; this is not the visitor's device clock.
 const cx=17.5,cz=north+1.38
 block(cx,base,cz,2.44,6.04,2.44,brick)
 for(const h of [4.39,5.57,7.27,7.6])block(cx,h,cz,2.77,.16,2.77,ledge)
 for(const a of [-1,1])for(const b of [-1,1]){
   block(cx+a*1.14,4.4,cz+b*1.14,.25,3.31,.25,ledge)
 }
 for(let j=0;j<4;j++){
   const a=j*PI/2
   const p=(x,y,d)=>[cx+x*cos(a)+d*sin(a),y,cz-x*sin(a)+d*cos(a)]
   quad(p(-1.24,7.7,1.23),p(1.24,7.7,1.23),p(0,8.93,0),p(0,8.93,0),moss)
   spar(p(-1.24,7.7,1.23),p(0,8.93,0),.069,0x907c59)
   const tip=(k,r,d)=>p(r*sin(k),6.48+r*cos(k),d)
   for(let i=0;i<24;i++){
     const v=tip(i*tau/24,.654,1.248),w=tip((i+1)*tau/24,.654,1.248)
     const mid=p(0,6.48,1.248)
     quad(mid,v,w,w,0xffde9e,-.89)
     spar(v,w,.058,ledge)
     if(i%2===0)spar(tip(i*tau/24,.49,1.258),tip(i*tau/24,.558,1.258),.022,slate)
   }
   spar(tip(0,0,1.27),tip(PI*1.05,.36,1.27),.041,slate)
   spar(tip(0,0,1.27),tip(PI*.65,.52,1.27),.029,slate)
   for(let j=0;j<4;j++)spar(p(-.75,4.72+.189*j,1.25),p(.75,4.72+.189*j,1.25),.067,moss)
 }
 blocks.push([cx,cz,7.28,1.44])
 // A sheltered walk across the road connects the tower to the podium.
 for(const x of [16.59,18.41]){
   for(let j=0;j<=7;j++){
     const z=north-9.24+j*1.37
     block(x,3.6,z,.067,1.04,.072,moss)
     if(j<7)spar([x,4,z],[x,4,z+1.37],.045,ledge)
   }
   for(const z of [north-8,north-.56])block(x,1.32,z,.22,2.36,.36,slate)
 }
 block(cx,3.59,north-4.5,2.09,.17,10.28,ledge)
 block(cx,4.62,north-4.5,2.21,.134,10.28,moss)

 // Wan Chai: the two spreading eaves over a glazed hall sit low in
 // the water, keeping the triangular profile behind it legible.
 const c=-95,z=-44
 wharf(c,z,31,17.6)
 block(c,base,z,25.7,3.38,13.67,0x486584,384)
 blocks.push([c,z,13,7])
 function canopy(t,l){
   const t2=t*t
   return [c+15.34*t,5.74+3.76*(1-t2)+l*l*(2.88*t2-1.22)-l*1.18,z+8.6*l-5.7*t2]
 }
 for(let i=-18;i<18;i++){
   const u=i/18,v=(i+1)/18,p=canopy(u,1),q=canopy(v,1)
   for(let j=-6;j<6;j++){
     const a=canopy(u,j/6),b=canopy(v,j/6),e=canopy(u,(j+1)/6),f=canopy(v,(j+1)/6)
     quad(a,b,f,e,0xcddfe9,0,0,0,.91+.23*cos(i*.13+j*.21))
     if(i%2===0)spar(a,e,.036,0x6888aa)
   }
   spar(p,q,.111,0xffdfad,-.7)
   const glass=(v,h)=>[c+v*13.25,h,z+7.67-4.77*v*v]
   const t=glass(u,canopy(u,.88)[1]),w=glass(v,canopy(v,.88)[1])
   quad(glass(u,1.32),glass(v,1.32),w,t,0x296287,382,2,5)
   spar(glass(u,1.32),t,.082,0x87adbe)
   spar(t,p,.056,0x87adbe)
   if(i%2===0)spar(glass(u,1.46),glass(u,4.62),.081,0xffcd87,-.55)
 }
}

// Foreground details live at walking scale only. Window bays share the
// same podium, parapets and building footprints as the distant towers.
function street(streetMesh,fronts,centre){
 const inside=x=>x>=centre-23&&x<centre+23
 const {block,quad,spar}=streetMesh
 const silver=0x91a4ac,coal=0x202e3f,stone=0x858381
 const shades=[0x54838a,0x8c473c,0x386666,0x37475f]
 const inner=[0xfbc581,0xffba7e,0xf6b974,0xffdda8]
 for(const [x,y,z,w,d,key] of fronts){
   if(!inside(x))continue
   const type=Math.floor(key)%4,c=shades[type],warm=inner[type]
   const f=z+d*.5,h=Math.min(y-.13,type===3?3.6:2.93),col=type===1?0xbe8d70:0x627183
   const bays=Math.max(2,Math.round(w/1.38)),l=w/bays
   // A transparent reading of the base, with the entrance recessed
   // between retail bays and a continuous, deep cantilever.
   block(x,1.32,f+.068,w,h-1.32,.11,coal)
   block(x,1.32,f+.172,w,.109,.29,stone)
   const door=Math.floor(bays*.5)
   for(let i=0;i<bays;i++){
     const a=x-w*.5+l*(i+.5),middle=i===door,deep=middle?.114:.165
     block(a,1.414,f+deep,l-.127,h-1.7,.037,middle?0x426787:0x915838)
     const nx=middle?2:3
     for(let j=0;j<nx;j++){
       const u=a+(j-(nx-1)*.5)*(l-.12)/nx
       const pane=(l-.14)/nx-.025
       const m=h-.63
       quad([u-pane*.5,1.472,f+deep+.022],[u+pane*.5,1.472,f+deep+.022],[u+pane*.5,m,f+deep+.022],[u-pane*.5,m,f+deep+.022],
         middle?0x537991:warm,middle?-.21:-.28-.14*sin(i*9+j))
       if(middle)block(u,1.729,f+deep+.064,.024,.206,.032,0xd8c296)
       else{
         const b=1.49+.205*(1+cos(j*7+i))
         block(u,b,f+.213,.72*pane,.111,.056,0x523d37)
         block(u,1.447,f+.221,pane*.24,b-1.41,.035,0x303340)
       }
       block(u,m+.11,f+.182,pane+.01,.115,.039,warm,-.64)
     }
     block(a,h-.33,f+.207,l,.222,.151,c)
     block(a,h-.342,f+.3,l*.6,.024,.036,0xffd893,-.49)
     block(a-l*.5,1.32,f+.194,.12,h-1.32,.37,col)
     if(h+.4<y)block(a-l*.5,h+.2,f+.04,.072,y-h-.21,.182,col)
   }
   block(x+w*.5,1.32,f+.194,.12,h-1.32,.37,col)
   block(x,h-.134,f+.23,w+.23,.144,.84,c)
   block(x,h-.17,f+.54,w-.16,.034,.065,0xffd790,-.74)
   for(const s of [-1,1])block(x+s*(w*.5-.037),1.32,z,.125,h-1.29,d+.11,0x475970)
   for(let j=1;j<6;j++){
     const roof=h+.42+j*(type===1?1.43:2.86)
     if(roof>y)break
     if(type===1||type===0)block(x,roof,f,w+.06,.087,.293,type===0?0x739595:0xa18d8a)
     if(type===0)block(x,roof+.093,f+.144,w,.025,.03,0x76bcc9,-.47)
   }
 }
 // Salt-stained curb, a skinny pair of yellow no-stopping lines and
 // granite coping at the water. The rods bend at every road segment.
 for(let x=-134;x<137;x+=2){
   if(!inside(x))continue
   const a=quay(x),b=quay(x+2)
   for(const z of [-6.854,-2.002]){
     const s=z< -4?1:-1
     for(const v of [.058,.137])spar([x,1.345,a+z+s*v],[x+2,1.345,b+z+s*v],.016,0xedbb57)
     spar([x,1.399,a+z-.11*s],[x+2,1.399,b+z-.11*s],.097,stone)
   }
   spar([x,1.32,a+1.95],[x+2,1.32,b+1.95],.115,0xa09b89)
   spar([x,.36,a+2.03],[x+2,.36,b+2.03],.13,0x172330)
   if(x%4===0)block(x,-.12,a+2.106,.2,1.35,.172,0x202837)
 }
 let state=2917
 const rand=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296
 function leaves(x,y,z,r,h,c){
   const p=(i,k)=>[x+r*cos(tau*i/7)*(k===0?.75:k===1?1:.61),y+h*[0,.39,.82][k],z+r*sin(tau*i/7)*(k===0?.68:k===1?.94:.57)]
   for(let j=0;j<7;j++){
     const top=[x,y+h,z]
     for(let k=0;k<2;k++)quad(p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1),c,0,0,0,(.46+.43*k)*(.68+rand()*.51))
     quad(p(j,2),p(j+1,2),top,top,c,0,0,0,1.28+rand()*.39)
     // Stagger the sprays so that the crown has a broken outline in
     // silhouette. Each spray catches light on a different plane.
     for(let k=0;k<7;k++){
       const a=(j+rand())*tau/7,v=rand(),d=r*(.83+.39*rand())*sin(.25+v*2.66)
       const ux=cos(a),uz=sin(a),l=.071+.12*rand()
       const cx=x+d*ux,cy=y+v*h,cz=z+d*uz
       const start=[cx-l*ux,cy-.52*l,cz-l*uz],end=[cx+l*ux,cy+.64*l,cz+l*uz]
       quad(start,[cx-.66*l*uz,cy+.282*l,cz+.66*l*ux],end,[cx+.63*l*uz,cy-.163*l,cz-.63*l*ux],c,0,0,0,.26+v*.72+1.11*rand())
     }
   }
 }
 for(let i=-123;i<132;i+=9){
   if(abs(i)<8||abs(i-17)<8)continue
   if(i===-42||!inside(i))continue
   const x=i+rand()*.56,z=quay(x)-1.19
   const height=1.13+.41*rand()
   block(x,1.32,z,.93,.227,.72,0x4d515c)
   block(x,1.55,z,.986,.083,.774,stone)
   block(x,1.628,z,.76,.01,.607,0x1d2724)
   spar([x,1.61,z],[x+.09,1.72+height,z],.069,0x593e38)
   for(let j=0;j<5;j++){
     const a=j*tau/5,sx=x+.437*cos(a),sz=z+.391*sin(a)
     const sy=1.55+height+.37*rand()
     spar([x+.07,1.28+height,z],[sx,sy+.23,sz],.05,0x594130)
     leaves(sx,sy,sz,.29+rand()*.27,.34+rand()*.39,j%2?0x307462:0x3f695b)
   }
   leaves(x,2.08+height,z,.61,.57,0x50866c)
   if(i%2===0)continue
   const bx=x+1.91,bz=quay(bx)-1.29
   // Slatted bench with cast supports.
   for(const s of [-1,1])block(bx+.441*s,1.32,bz,.082,.24,.346,coal)
   for(let j=0;j<5;j++){
     block(bx,1.541,bz-.172+.085*j,1.31,.053,.065,0xb4754c)
     if(j<3)block(bx,1.65+j*.097,bz-.18-.021*j,1.31,.078,.047,0x9c5c3d)
   }
   for(const s of [-1,1])spar([bx+s*.441,1.491,bz-.18],[bx+s*.441,1.87,bz-.24],.031,coal)
   const u=x-2.2,v=quay(u)+1.779
   const ring=k=>[u+.226*cos(k*tau/20),1.796+.226*sin(k*tau/20),v]
   block(u,1.33,v+.094,.055,.773,.056,silver)
   for(let k=0;k<20;k++)spar(ring(k),ring(k+1),.047,k%5===0?0xffead4:0xff5728)
 }
}

function ferry(T,batch){
 // The 36.3 × 8.6 m class, scaled to the existing crossing. Both ends
 // have a wheelhouse below the passenger saloon. No painted-on windows.
 const {block,spar,quad,mesh}=batch(),both=[-1,1]
 const green=0x15986d,deep=0x0b4a43,cream=0xf4edd5,steel=0x263346,teak=0x995736
 const hull=[[0,1.895],[3.2,1.895],[4.24,1.89],[5.2,1.81],[6.06,1.62],[6.8,1.32],[7.36,.94],[7.78,.53],[8,.145]]
 const ledge=[[0,1.88],[4.24,1.88],[5.36,1.77],[6.1,1.59],[6.56,1.24],[6.96,.71],[7.04,.34]]
 const roof=[[0,1.64],[5.4,1.64],[5.94,1.5],[6.32,1.13],[6.5,.66]]
 // Loft horizontal sections. Each band has its own paint and the stems
 // narrow and fall back towards the waterline.
 function skin(outline,layers,under,top){
   for(const e of both){
     const p=(i,s,[y,w,l])=>[e*outline[i][0]*l,y,s*outline[i][1]*w]
     const last=outline.length-1,base=layers[0],cap=layers[layers.length-1]
     for(let i=0;i<last;i++){
       quad(p(i,-1,base),p(i+1,-1,base),p(i+1,1,base),p(i,1,base),under)
       quad(p(i,-1,cap),p(i+1,-1,cap),p(i+1,1,cap),p(i,1,cap),top)
       for(let j=1;j<layers.length;j++){
         const a=layers[j-1],b=layers[j],shade=1-.39*(i/last)**3
         for(const s of both)quad(p(i,s,a),p(i+1,s,a),p(i+1,s,b),p(i,s,b),b[3],0,0,0,shade)
         if(i===last-1)quad(p(last,-1,a),p(last,1,a),p(last,1,b),p(last,-1,b),b[3],0,0,0,.58)
       }
     }
   }
 }
 skin(hull,[[-.54,.74,.92],[-.06,.94,.976,0x192836],[.25,.985,.992,deep],[.425,1,1,green],
   [.46,1.018,1.004,steel],[.545,1.018,1.004,0x16202a],[.58,1,1,0x5a6262]],steel,0x84573e)
 skin(ledge,[[1.65,1,1],[1.71,1,1,deep],[1.795,1,1,cream]],0xbe9874,0x996647)
 skin(roof,[[2.83,1,1],[2.89,1,1,green],[2.955,1,1,cream],[3.025,.87,.985,0xc3cdd1]],0xdcbb88,0xe0dfcc)

 // Narrow stanchions leave a clear line through both decks. The lamps
 // sit inside the eaves and the seats face along the direction of travel.
 for(const upper of [false,true]){
   const y=upper?1.795:.58,h=upper?2.83:1.65,z=upper?1.48:1.83
   for(const s of both){
     block(0,y,s*z,6.4,.394,.073,upper?cream:green)
     block(0,y+.394,s*z,6.48,.046,.099,upper?teak:deep)
     block(0,h-.085,s*z,8.58,.085,.076,upper?cream:green)
     for(let i=-5;i<=5;i++){
       block(i*.64,y+.44,s*z,.051,h-y-.525,.062,upper?cream:0x68a28e)
       if(i%2===0)block(i*.64,h-.135,s*(z-.075),.124,.05,.223,upper?cream:green)
     }
     block(0,h-.131,s*(z-.12),8.374,.044,.042,0xffbd70,-.55)
     for(let i=-4;i<=4;i++){
       const x=i*.69,b=s*(upper?.868:.64)
       block(x,y+.164,b,.265,.045,.988,teak,-.24)
       block(x-.108,y+.209,b,.055,.225,.988,upper?0xcd8b53:0xad7149,-.23)
       block(x,y,b,.098,.164,.75,0x513c37)
     }
     for(let i=-3;i<=3;i++){
       const x=i*1.165
       block(x,h-.052,s*(z-.37),.634,.048,.061,0xffdc95,i%3===0?-.61:-.94)
     }
     // Stowed boarding boards in the gaps between the rails, never
     // projecting out above the water while the boat is underway.
     for(const e of both){
       const x=3.72*e
       block(x,y,s*z,.98,.709,.07,0xa1744b)
       for(const a of both){
         block(x+a*.52,y,s*z,.065,h-y,.09,cream)
         block(x+a*.392,y,s*(z+.043),.046,.703,.024,steel)
       }
       for(const v of [.038,.35,.68])block(x,y+v,s*(z+.06),.974,.028,.025,0xc6a47d)
     }
   }
 }
 // A warm core behind the lower seats, with clear side passages.
 block(0,.58,0,2.75,1.07,.186,0x93614b,-.27)
 for(const s of both)block(0,1.125,s*.099,2.59,.408,.024,0xffb66b,-.49)

 // Wrap a band of glass around the angled wheelhouse faces
 // and the enclosed ends of the upper deck. Split at every mullion.
 function cabin(path,y,h,c){
   for(const e of both){
     const p=(i,v)=>[e*path[i][0],v,path[i][1]]
     for(let i=0;i<path.length-1;i++){
       const band=(a,b,ink,light=0)=>quad(p(i,a),p(i+1,a),p(i+1,b),p(i,b),ink,light)
       const pane=min(i,path.length-2-i)
       band(y,y+.445,c)
       if(c===cream){
         band(y+.445,h-.152,0xffb969,pane===1||pane===4?-.23:-.53)
         band(h-.152,h-.082,0xffdd98,-.74)
       }else{
         band(y+.445,h-.152,pane%2?0x617e92:0x485971)
         band(h-.152,h-.082,0x889fb3)
       }
       band(h-.082,h,cream)
       spar(p(i,y+.445),p(i+1,y+.445),.029,teak)
       spar(p(i,y+.445),p(i,h-.072),.033,cream)
     }
     const n=path.length-1
     spar(p(n,y+.445),p(n,h-.072),.033,cream)
     quad(p(0,y),p(n,y),p(n,h),p(0,h),0xaa784d,-.36)
   }
 }
 cabin([[4.24,-1.48],[4.87,-1.48],[5.46,-1.48],[5.87,-1.31],[6.18,-.99],[6.32,-.53],
        [6.32,0],[6.32,.53],[6.18,.99],[5.87,1.31],[5.46,1.48],[4.87,1.48],[4.24,1.48]],1.795,2.83,cream)
 cabin([[4.91,-1],[5.6,-1],[6.12,-.94],[6.53,-.7],[6.72,-.304],[6.72,.304],
        [6.53,.7],[6.12,.94],[5.6,1],[4.91,1]],.58,1.65,green)
 // Keep the rail and the dark rubbing strip continuous round each stem.
 for(const e of both){
   for(const s of both){
     const p=(i,v)=>[e*hull[i][0],v,s*(hull[i][1]-.045)]
     for(let i=2;i<hull.length;i++){
       spar(p(i,.58),p(i,1.075),.021,cream)
       if(i>2)for(const h of [.8,1.075])spar(p(i-1,h),p(i,h),.021,cream)
     }
     block(e*7.21,.58,s*.41,.166,.241,.158,steel)
     block(e*7.21,.821,s*.41,.231,.034,.197,0x50575b)
   }
   for(const h of [.8,1.075])spar([e*8,h,-.1],[e*8,h,.1],.021,cream)
 }

 // Hollow fenders and striped lifebuoys, with a bevel to pick up the sky.
 function ring(x,y,z,r,s,buoy){
   const pt=(i,a,v)=>[x+r*a*cos(i*PI/8),y+r*a*sin(i*PI/8),s*(z+r*v)]
   for(let i=0;i<16;i++){
     const c=buoy?(i%4===0?cream:0xff562c):0x17212c
     quad(pt(i,1,0),pt(i+1,1,0),pt(i+1,.884,.32),pt(i,.884,.32),c,buoy?-.28:0)
     quad(pt(i,.884,.32),pt(i+1,.884,.32),pt(i+1,.548,.32),pt(i,.548,.32),c,buoy?-.46:0)
     quad(pt(i,.548,.32),pt(i+1,.548,.32),pt(i+1,.55,0),pt(i,.55,0),buoy?0x9d5130:steel)
   }
 }
 for(const s of both){
   for(const x of [-4.71,-2.08,0,2.08,4.71])ring(x,.397,abs(x)>4.3?1.859:1.916,.219,s,false)
   for(const e of both)ring(e*2.56,2.112,1.509,.193,s,true)
 }

 // Four stars on the ornamental black funnel. The facets have distinct
 // values because this pass has no directional lighting.
 const stack=(i,v,r)=>[r*cos(i*tau/20),v,r*sin(i*tau/20)]
 for(let i=0;i<20;i++){
   const band=(a,b,l,r,ink)=>quad(stack(i,a,l),stack(i+1,a,l),stack(i+1,b,r),stack(i,b,r),ink,0,0,0,.89+.5*cos(i*tau/20))
   band(3.025,3.18,.68,.527,steel)
   band(3.18,3.93,.527,.527,0x162132)
   band(3.93,3.93,.527,.563,steel)
   band(3.93,4.01,.563,.563,0x364353)
   band(4.01,4.01,.563,.438,0x4d5b67)
   band(4.01,3.89,.438,.438,0x151d28)
 }
 for(let i=1;i<19;i+=2)quad(stack(0,3.89,.438),stack(i,3.89,.438),stack(i+1,3.89,.438),stack(i+2,3.89,.438),0x131b25)
 for(let i=0;i<4;i++){
   const point=(j,r)=>stack(5*i+6*r*sin(j*PI/5),3.565+r*cos(j*PI/5),.541)
   for(let j=0;j<10;j+=2)quad(point(0,0),point(j-1,.103),point(j,.243),point(j+1,.103),cream,-.37)
 }
 for(const e of both){
   const x=e*4.69
   block(x,3.025,0,.16,.217,.16,green)
   spar([x,3.242,0],[x,4.714,0],.044,cream)
   spar([x,4.266,-.42],[x,4.266,.42],.027,steel)
   for(const s of both)spar([x,4.457,0],[x-.91*e,3.025,s*1.14],.011,steel)
   spar([x,4.457,0],[e*.5,3.96,0],.012,steel)
   block(x,4.71,0,.118,.119,.118,0xffdf95,-1)
 }
 return mesh('海上双层客轮','starPier')
}
return {build,crossing}
})()
