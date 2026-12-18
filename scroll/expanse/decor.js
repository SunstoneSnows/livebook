// Living marks on the scroll. The trees in the mountains, along the water
// and beside the paths share the same roots at every viewing distance.
window.ShanDecor=function ShanDecor(T,scene,land,zones){
 const steps=ShanDecor.steps(T,scene,land,zones)
 let item
 do{item=steps.next()}while(!item.done)
 return item.value
}
window.ShanDecor.steps=function*(T,scene,land,zones){
'use strict'
const {min,max,cos,sin,sqrt,PI,abs,hypot,floor}=Math,{random:r,height,river,width,n,ramp}=land
const V=(...a)=>new T.Vector3(...a),R=(a,b)=>a+r()*(b-a),choose=a=>a[floor(r()*a.length)],tau=2*PI
const models=new Map(),batches=new Map(),box=new T.BoxGeometry(),bark=0x483228
const pivot=new T.Object3D()
let name,points,colors,indices,normals
function start(id){name=id;points=[];colors=[];indices=[];normals=[]}
function end(){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 models.set(name,geo);return geo
}
function piece(g,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
 const C=new T.Color(color),a=g.attributes,off=points.length/3,p=V(),q=V()
 pivot.position.set(x,y,z);pivot.scale.set(w,h,d)
 if(rx?.isQuaternion)pivot.quaternion.copy(rx)
 else pivot.rotation.set(rx,ry,rz,'YXZ')
 pivot.updateMatrix()
 const nm=new T.Matrix3().getNormalMatrix(pivot.matrix)
 for(let i=0;i<a.position.count;i++){
   p.fromBufferAttribute(a.position,i).applyMatrix4(pivot.matrix);q.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm)
   points.push(p.x,p.y,p.z);normals.push(q.x,q.y,q.z);colors.push(C.r,C.g,C.b)
 }
 if(g.index)for(let i of g.index.array)indices.push(off+i)
 else for(let i=0;i<a.position.count;i++)indices.push(off+i)
}
const mat=new T.MeshLambertMaterial({vertexColors:true})
function plant(key,x,y,z,scale=1,yaw=r()*tau,shade=1,tilt=0){
 const tree=key.startsWith('tree')
 if(ShanPlaces.reserved(x,z,tree?6*scale:0))return
 addMark(key,x,y,z,scale,yaw,shade,tilt)
}
function addMark(key,x,y,z,scale,yaw,shade,tilt){
 const id=key.startsWith('tree')?key:key+':'+floor(x/155)+','+floor(z/170)
 if(!batches.has(id))batches.set(id,{key,list:[]})
 batches.get(id).list.push({x,y,z,scale,yaw,shade,tilt})
}
// A brush of needles, a twig of lobed leaves and hanging willow tips.
// Each originates at the foot of its square. Fold the brush along the
// midrib in space; there are no camera-facing planes or transparent passes.
function brushes(){
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=512
 const p=sheet.getContext('2d')
 let seed=104
 function run(a,b){return a+(b-a)*(seed=seed*48271%2147483647)/2147483647}
 function mark(v){return 'rgb('+floor(v)+','+floor(v*.99)+','+floor(v*.92)+')'}
 function stroke(x,y,u,v,w,c){
   p.lineWidth=w;p.strokeStyle=mark(c)
   p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
 }
 p.lineCap='round'
 for(let k=0;k<2;k++){
   p.save();p.translate(k*256,0)
   for(let j=0;j<(k?23:19);j++){
     const a=j*2.4,d=sqrt(run(0,1)),x=128+cos(a)*d*89,y=113+sin(a)*d*74
     const u=(x-128)*.39+run(116,141),v=(y-245)*.48+248
     stroke(128,248,u,v,run(1.5,4.1),86)
     stroke(u,v,x,y,2,110)
     const shine=run(142,212)
     for(let i=0;i<(k?7:5);i++){
       const dx=run(-17,17),dy=run(-21,13)
       const cx=x+dx,cy=y+dy
       stroke(x,y,cx,cy,1.25,86)
       const c=shine+run(-49,45)-dy
       if(k===0){
         for(let t=0;t<12;t++){
           const q=(t/11-.5)*3.84+.36*cos(a),r=run(7,17)
           stroke(cx,cy,cx+sin(q)*r,cy-cos(q)*r,run(.89,2.34),c+run(-39,38))
         }
       }else{
         p.save();p.translate(cx,cy);p.rotate(a+run(-1.8,1.8))
         p.beginPath();p.moveTo(0,0)
         for(let m=0;m<9;m++){
           const q=(m-4)*.57,r=m%2?run(3,6):run(7,12)
           p.lineTo(sin(q)*r,-6-cos(q)*r)
         }
         p.fillStyle=mark(c);p.fill()
         stroke(0,0,0,-11,.92,c-62);p.restore()
       }
     }
   }
   p.restore()
 }
 // Long tapering streamers. Unlike the upright sprays, a willow divides
 // just below the limb, leaving slivers of air between hanging shoots.
 p.save();p.translate(0,256)
 for(let j=0;j<11;j++){
   const length=floor(run(13,24)),sway=(j-5)*17
   let x=128,y=248
   for(let i=1;i<=length;i++){
     const u=128+sway*min(i*.16,1)+8*sin(i*.47+j),v=246-9*i
     stroke(x,y,u,v,2.4-i*.062,104)
     x=u;y=v
     if(i<3)continue
     p.save();p.translate(x,y);p.rotate((i%2?1:-1)*run(.46,1.2))
     p.beginPath();p.moveTo(0,0)
     p.quadraticCurveTo(-7,-12,0,-23);p.quadraticCurveTo(5,-11,0,0)
     p.fillStyle=mark(run(121,257));p.fill();p.restore()
   }
 }
 p.restore()
 // Clip bark strokes to the last cell so the branches above stay open.
 p.translate(256,256);p.beginPath();p.rect(0,0,256,256);p.clip()
 p.fillStyle=mark(190);p.fillRect(0,0,256,256)
 for(let j=0;j<1500;j++){
   const a=run(0,256),b=run(-64,256),h=run(6,65),w=run(.46,4.4)
   p.beginPath();p.moveTo(a,b);p.quadraticCurveTo(a+run(-12,12),b+h*.51,a+run(-6,6),b+h)
   p.lineWidth=w;p.strokeStyle=mark(run(58,254));p.stroke()
 }
 // Small whorls at old branch scars interrupt the grain.
 for(let j=0;j<15;j++){
   const x=run(6,251),y=run(16,240),w=run(2,7)
   for(let r=1;r<4;r++){
     p.beginPath();p.ellipse(x,y,w*r*.42,w*r*.88,.17,0,tau)
     p.lineWidth=2.2-r*.4;p.strokeStyle=mark(r===2?218:82);p.stroke()
   }
 }
 return new T.CanvasTexture(sheet)
}
const leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:brushes(),alphaTest:.27})

// A cluster of dark crowns shares one middle tone when seen from across
// a valley. Keep the silhouette open and the stroke fixed to the branch.
const spanInk={value:0},distant=leaf.clone()
distant.onBeforeCompile=shader=>{
 shader.uniforms.spanInk=spanInk
 shader.vertexShader='uniform float spanInk; varying float wash;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   wash=smoothstep(399.,1370.,spanInk);
   float size=instanceMatrix[1][1];
   float breadth=smoothstep(.48,1.22,size);
   float uphill=smoothstep(9.,65.,instanceMatrix[3].y);
   transformed.xz*=1.+wash*(1.34*breadth-.11+.55*uphill);
   transformed.y*=1.+wash*(.62*breadth-.03+.51*uphill);
 `)
 shader.fragmentShader='varying float wash;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 soft=vec3(.012,.022,.017)+min(vColor.rgb*.52,vec3(.50,.36,.22));
   outgoingLight=mix(outgoingLight,soft,wash*.86);
   #include <opaque_fragment>
 `)
}

const breeze={value:0},closeLeaf=leaf.clone()
const depth=new T.MeshDepthMaterial({map:leaf.map,alphaTest:leaf.alphaTest,side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
// Each shoot starts on the preceding model's branch and unfolds over
// a range of visual angles. Carry the same shape into the depth pass.
const middleDepth=depth.clone()
function unfold(shader){
 shader.vertexShader='attribute vec3 twig;attribute float opening;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n transformed=mix(twig,transformed,opening);')
}
middleDepth.onBeforeCompile=leaf.onBeforeCompile=unfold
// Fit the roots to the bank and stir only the tips of each shoot.
depth.onBeforeCompile=closeLeaf.onBeforeCompile=shader=>{
 shader.uniforms.breeze=breeze
 shader.vertexShader='attribute vec2 slope;uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float base=1.-smoothstep(.18,1.09,position.y);
   if(uv.x>.5&&uv.y>.5&&position.y<.84&&twig.y>-.24){
     base=1.;
     transformed.xz*=1.-.55*smoothstep(.34,.98,length(slope));
   }
   transformed.y+=base*dot(transformed.xz,slope);
   if(uv.x<.5||uv.y>.5){
     float lift=(fract(uv.y*2.)-.03)*opening;
     float sway=breeze*1.41+instanceMatrix[3].x*.82+instanceMatrix[3].z*.41+position.x*1.4+position.y;
     transformed.x+=lift*(uv.y<.5?.089:.034)*(sin(sway)+.22*cos(2.51*sway+position.z));
     transformed.z+=lift*.016*cos(sway*.79);
   }
 `)
 unfold(shader)
}

// Grow three resolutions from one branch pattern so each tier shares
// the lean, crown heights and direction of its predecessor.
function grow(kind,level,previous=[]){
 let seed=48515+kind*721
 function vary(a,b){return a+(b-a)*(seed=seed*48271%2147483647)/2147483647}
 const pine=kind<2||kind===5,bush=kind===7,willow=kind===6,close=level===2,far=level===0
 const ink=new T.Color([0x266855,0x71945a,0xd95129,0xe89d45,0xda7658,0x2f6256,0x889f4d,0x6b813f][kind])
 const oak=new T.Color(0x65462e)
 const uv=[],rest=[],crowns=[]
 let bud
 const cursor=(p,normal,c,k,s,t,stamp=3,start=bud||p)=>{
   if(!far)rest.push(start.x,start.y,start.z)
   points.push(p.x,p.y,p.z);normals.push(normal.x,normal.y,normal.z)
   // Warm touches on the last few needles catch the sun through colder ink.
   const glint=stamp===0?ramp(.4,1,t)*ramp(1.8,6,p.y)*k:0
   colors.push(c.r*k+.066*glint,c.g*k+.053*glint,c.b*k+.003*glint)
   uv.push((stamp%2+.03+s*.94)/2,1-(floor(stamp/2)+.97-t*.94)/2)
 }
 const reach=(p,a,w,y)=>V(p.x+cos(a)*w,p.y+y,p.z+sin(a)*w)
 const axis=(curve,sides)=>{
   const forward=curve.at(-1).clone().sub(curve[0]).normalize()
   const side=V(0,abs(forward.y)>.92?0:1,abs(forward.y)>.92?1:0).cross(forward).normalize()
   const up=forward.clone().cross(side)
   for(let j=0;j<curve.length;j++){
     const p=curve[j]
     // Two joined faces keep a fine stem legible from any bearing.
     // The closed rings return while approaching.
     for(let i=0;i<=sides;i++){
       const q=tau*i/(far?3:sides)
       const n=side.clone().multiplyScalar(cos(q)).addScaledVector(up,sin(q))
       const h=points.length/3
       cursor(p.clone().addScaledVector(n,p.r*(1+.085*sin(q*3+j))),n,oak,1+.17*cos(q*3-j),i/sides,j/(curve.length-1))
       if(i&&j)indices.push(h-sides-2,h-sides-1,h,h-sides-2,h,h-1)
     }
   }
 }
 const knot=(p,r)=>Object.assign(p,{r})
 function brush(p,a,size,pitch,k,fold,crown=false,id){
   const hanging=willow&&!crown
   const w=size*(pine?1.24:hanging?.39:.89)
   const len=size*(pine?1.13:hanging?2.24:1.43)
   const bend=size*(pine?.16:.28)
   const stamp=pine?0:hanging?2:1
   const sx=sin(a),sz=-cos(a)
   const end=reach(p,a,len*cos(pitch),len*sin(pitch))
   // Match the two edges of a coarser leaf, interpolating its midrib
   // if the next resolution introduces a fold. New shoots start at bud.
   const m=fold?2:1,past=previous[id],row=[]
   if(id!=null)crowns[id]=row
   function stroke(tip,u,v,normal,c){
     let root=bud||p
     if(past){
       const edge=(past.length-2)*u
       root=edge%2?past[v].clone().lerp(past[v+2],.5):past[edge+v]
     }
     row.push(tip);cursor(tip,normal,ink,c,u,v,stamp,root)
   }
   for(let i=0;i<=m;i++){
     const h=points.length/3,u=i*2/m-1
     const tip=V(w*sx*u,-abs(u)*bend,w*sz*u)
     const norm=V(cos(a)*.21+sx*u*.42,1,sin(a)*.21+sz*u*.42).normalize()
     stroke(V(p.x+tip.x*.56,p.y,p.z+tip.z*.56),i/m,0,norm,k*.58)
     stroke(end.clone().add(tip),i/m,1,norm,k*(1.45+.16*u))
     if(i)indices.push(h-2,h-1,h,h,h-1,h+1)
   }
 }
 start('tree'+kind+':'+level)
 const sway=[.98,-.14,.51,.25,-.56,.83,-.48,.08][kind]
 const A=knot(V(0,-1.21,0),.24),B=knot(V(0,.067,0),.206),C=knot(V(-sway*.38,.95,.046),.157)
 const D=knot(V(-sway,2.36,-.13),.136),E=knot(V(sway*.35,4.3,-.32),.087),F=knot(V(-sway*.91,5.43,.13),.039)
 const count=kind===5?7:pine?9:8
 const bough=f=>f<.64?D.clone().lerp(E,f/.64):E.clone().lerp(F,(f-.64)/.36)
 const top=Array.from({length:count},(_,i)=>{
   const f=i/(count-1),p=bough(f)
   if(close&&i>0){
     p.x+=.084*sin(kind+i*2.5)
     p.z+=.11*cos(kind+i*1.7)
   }
   return knot(p,.134-.095*f)
 })
 if(!bush){
   const tall=[A,B,knot(V(-.12*sway,.43,.018),.179),C,knot(V(-sway*.74,1.83,-.11),.15),...top]
   // Below the crown a single taper suffices at valley scale.
   axis(far?[A,D,E,F]:close?tall:[A,B,C,D,E,F],far?2:close?9:4)
 }
 if(close&&!bush){
   bud=B
   for(let i=0;i<6;i++){
     const q=i*2.41,r=.49+.17*sin(i+kind)
     axis([knot(V(-.05,.24+.17*cos(i),0),.092),knot(reach(B,q,r*.57,-.045),.059),
       knot(reach(B,q-.15,r*.83,-.136),.036),knot(reach(B,q+.24,r,-.71),.003)],4)
   }
 }
 if(!far&&!bush){
   // The first sprays persist from the middle tier. Wider fronds open
   // out of the roots and follow the local slope, even along a steep bank.
   const fern=new T.Color(0x74814b)
   const ochre=new T.Color(pine?0xa39353:willow?0x87964a:0xac783e)
   for(let i=0;i<(close?24:4);i++){
     bud=close&&i<4?null:B
     const q=i*2.42+sin(kind+2*i),w=i<7?.56+.24*sin(i+kind):1.18+.48*sin(i*17.3+kind)
     const h=(i<7?.3:.427)+.115*cos(i*1.43),a=.347/w
     const u=V(cos(q)*.45,1,sin(q)*.45).normalize(),k=points.length/3,c=i>5&&i%5===0?ochre:fern
     cursor(reach(B,q-.61,.16,-.18),u,c,.42,.26,0,1)
     cursor(reach(B,q+.61,.16,-.18),u,c,.54,.74,0,1)
     cursor(reach(B,q-a,w,h),u,c,1.35,0,1,1)
     cursor(reach(B,q+a,w,h*.73),u,c,1.56,1,1,1)
     indices.push(k,k+1,k+3,k,k+3,k+2)
   }
 }
 for(let i=0;i<count;i++){
   bud=null
   // Each bough has a main spray, up to five twigs and a willow crown.
   const slot=i*8
   const f=i/(count-1),q=i*2.38+vary(-.41,.41)+phase[(kind*9+i)%phase.length]*.27,r=1-f
   const L=(pine?.45+2.13*r:1.02+1.15*r)*vary(.77,1.18)
   const S=(pine?.74+.48*r:1.05+.22*r)*vary(.88,1.14)
   const k=(.65+1.61*f)*vary(.77,1.31)
   const from=bush?V(0,-.41,0):top[i].clone()
   const end=reach(from,q,L,(pine?.19-r*.42:willow?.56:1.06)+vary(-.19,.16))
   const tip=reach(end,q+.15,S*.23,pine?.31:willow?.42:.56)
   const turn=reach(from,q+.36,L*.41,(pine?-.24:willow?.83:bush?.27:.37)*r)
   const twig=reach(turn,q-.52,L*.32,pine?.13:.36)
   const angle=pine?vary(.06,.63):willow?vary(-1.63,-1.16):vary(.29,1.31)
   if(far){
     const pitch=pine?.305+.194*sin(q+i*.67):willow?.461:.76
     brush(from,q,S*(pine?2.18:1.87),pitch,k,false,willow,slot+(willow?6:0))
     if(willow)brush(reach(from,q,L*.55,.486),q,S*1.18,-1.34,k,true,false,slot)
     else if(i%2)brush(from,q+1.53,S*(pine?1.83:1.58),pine?.45:.48,k,false,false,slot+1)
     continue
   }
   if(!close)bud=from
   const limb=[knot(from,.05+.046*r),knot(turn,.067),knot(twig,.045),knot(end,.026),knot(tip,.013)]
   axis(close?limb:[from,turn,tip],close?5:3)
   const joint=j=>close?limb[1+j]:turn.clone().lerp(tip,j/3)
   brush(joint(2),q,S,angle,k,true,false,slot)
   if(willow)brush(tip,q,S*.91,.33+sin(i)*.19,k,true,true,slot+6)
   for(let j=0;j<(pine?4:5);j++){
     const b=joint(min(j,3)),a=q+(j%2?1:-1)*(1.02+.59*sin(i*1.3-j*.79))
     const sh=reach(b,a,S*(.34+.09*cos(i-j)),willow?.23:.15)
     if(close){bud=b;axis([knot(b.clone(),.031),knot(sh,.009)],3)}
     brush(close?sh:b,a,S*(close?.71:1.12),angle+.38*cos(i*.68+j),k*(.91+.23*sin(j)),close,false,slot+j+1)
     if(close){
       brush(sh,a+1.14,S*.57,willow?-.76:angle+.53,k*1.51,true)
       brush(sh,a-1.39,S*.42,willow?-1.27:angle-.46,k*.91,true)
       if(pine){
         // Short, splayed needles beyond the edge of each larger spray.
         const twig=reach(sh,a,.21*S,.14),shade=k*(1.23+.53*cos(j))
         axis([knot(sh.clone(),.014),knot(twig,.006)],3)
         for(let m=0;m<9;m++){
           const d=m*2.4,u=.18+.06*sin(i+m)
           const p=reach(twig,d,u,.07+.1*cos(m)),normal=V(cos(d),1,sin(d)).normalize(),off=points.length/3
           cursor(twig,normal,ink,k,.5,.13)
           cursor(reach(twig,d+.23,u*.63,.081),normal,ink,shade,.49,.54)
           cursor(p,normal,ink,shade*1.8,.56,.63)
           indices.push(off,off+1,off+2)
         }
       }
     }
   }
 }
 const geo=end()
 const proportions=bush?[.73,.74,.73]:kind===1?[.73,1.34,.73]:
   kind===5?[1,.86,.94]:kind===4?[1,.84,1]:null
 if(proportions){
   geo.scale(...proportions)
   for(let i=0;i<rest.length;i++)rest[i]*=proportions[i%3]
 }
 if(!far)geo.setAttribute('twig',new T.Float32BufferAttribute(rest,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return crowns
}
// Reuse the 44 original crown angles so the village and shipping routes
// down the same random stream keep their positions.
const phase=Array.from({length:44},r)
for(let kind=0;kind<8;kind++){
 yield
 let crowns
 for(let level=0;level<3;level++)crowns=grow(kind,level,crowns)
}

const {ground,tiles}=land
// Keep the cape in the same forest as the valley. Small windward groups
// follow rocky ledges and break the silhouette, with gaps over the arch.
// Independent phase: no new draws from the shared village/boat stream.
if(land.extra){
 const origin=ShanPlaces.scroll.bridge+260
 for(const [dx,dz,count,size] of [
   [-39,62,11,.47],[-25,52,8,.36],[-23,36,7,.35],[-12,33,13,.51],
   [1,29,9,.42],[8,19,6,.37],[15,16,5,.45],[23,5,7,.33],[33,2,6,.35],
   [32,-8,5,.41],[44,4,5,.31],[44,22,8,.33],[29,30,7,.39],
   [18,43,9,.33],[7,55,11,.3],[-12,71,7,.34]
 ]){
   for(let i=0;i<count;i++){
     const a=i*2.4+dx*.31+dz*.73,r=1.38*sqrt(i)
     const x=origin+dx+cos(a)*r*1.56,z=12+dz+sin(a)*r
     const y=ground(x,z)
     if(y<1.22||abs(ground(x+1,z)-ground(x-1,z))>2.54)continue
     const k=size*(.92+.32*cos(1.36*a))
     addMark(i%3?'tree5':'tree0',x,y-.156,z,k,a,.61+.13*sin(a),.097)
   }
 }
}
// The authored planting inside this clearing belongs to the same forest
// as the mountain behind it, including its distant relief and shadows.
if(land.extra&&window.ShanOrchard?.woodland){
 const [cx,,cz]=ShanPlaces.lookup.baini.pin
 ShanOrchard.woodland((kind,u,v,k,yaw,shade,lean)=>{
   const x=cx+u,z=cz+v,y=ground(x,z)
   if(y>4)addMark('tree'+kind,x,y,z,k,yaw,shade,lean)
 })
}
if(land.extra&&window.ShanShadow?.woodland){
 const [cx,,cz]=ShanPlaces.lookup.fair.pin
 ShanShadow.woodland((kind,u,v,k,yaw,shade,lean)=>{
   const x=cx+u,z=cz+v
   addMark('tree'+kind,x,ground(x,z),z,k,yaw,shade,lean)
 })
}
// Carry the same strokes from the foothills across the city wall. These
// are the openings between the actual houses, measured from Hongqiao.
// Leave the grain wharves, the bridgeheads and the two axes of travel open.
if(window.ShanPortscape){
 const centre=ShanPlaces.lookup.arch.pin[0]
 function stroke(x,z,kind,k){
   const u=centre+x,h=ground(u,z),a=x*7.74+z*8.63
   if(h>.23&&!ShanPlaces.reserved(u,z,k*3.2))
     addMark('tree'+kind,u,h,z,k,a,(kind===6?.66:1)+.12*sin(3.29*a),.068*cos(a))
 }
 for(const [x,z,kind,k] of [
   [-38,-62,1,1.44],[-38,-58,5,1.39],[-40,-55,0,1.89],
   [-34,-32,5,1.65],[-33,-37,1,1.27],[-36,-35,0,1.51],[-27,-33,3,1.18],[-21,-38,6,.91],
   [35.5,-42,0,1.49],[30,-37.5,6,1.21],[33.5,-39,1,1.33],[36,-12,5,1.35],
   [36,-8,5,1.86],[36,7.5,0,1.49],[32.5,8,3,1.12],
   [-39.5,-18,0,1.42],[-42,-10,5,1.18],[-37,16,2,1.14],[-46,32,1,1.18],
   [-40,45,5,1.25],[-35,45,3,1.46],[-31.5,47,6,1.58],[-29,49.5,6,1.21],
   [38,30,0,1.17],[34,36,1,1.47],[31,38,0,1.5],[32,58,5,1.88],
   [28,58,0,1.73],[39,54,3,1.03],[37,58,5,1.1],
   [-69,66,5,1.89],[-72,63,5,2.1],[-66,60,0,1.48],[-57,57,6,1.32],
   [-54,59,6,1.64],[-50.5,58,1,1.25],[-32,60,3,1.12],[-28,59,6,1.41],
   [-21,61.5,6,1.47],[-17,65.5,6,1.02],[-86,80,0,1.82],
   [-75,86,5,1.65],[-76,89.5,0,1.41],[-68,91,2,1.18],[-65,89,0,1.2],
   [-49,86,6,1.32],[-42,87.5,6,1.55],[-38.5,87.5,6,1.38],[-30,93,6,1.36],[-32,89,6,1.65],
   [24,72,6,1.51],[29,74,6,1.28],[34,69.5,3,1.37],[44,71,5,1.65],[52,73,5,1.54],
   [65,71,3,1.2],[61.5,71.5,0,1.81],[71,71,0,1.56],[89.5,78,0,1.45],
   [35,85,6,1.08],[39,82.5,6,1.51],[68,84.5,0,1.41],[72.5,88,1,1.55],
   [76,90,5,1.52],[81,91,0,1.78],[58,97,6,1.39],[62,96,6,1.29],[75,96,6,1.39],
   [-73,69,0,1.41],[-85,42,2,1.58],[-91,38,0,1.37],[-93,35,1,1.61],
   [89,19.5,5,1.62],[93.5,28,5,1.48],[94,58,1,1.58],[89,65.5,0,1.67],[86.5,68,0,2.07],[81,67,1,1.49],
   [24.5,-67,6,1.23],[-16,-38.5,6,1.05],[-16,56.5,6,1.07],[14,66,6,1.2],
   [-12,68,6,1.29],[-10,-67,6,.98],[10,-67,6,1.07],[-68,-34,1,1.58],[-77,-31,2,1.37],[-92.5,-47,5,1.61]
 ])stroke(x,z,kind,k)
 // Thick on the projecting spits, sparse behind the moorings. Break
 // the contour before it reaches the barren cliff on the eastern bank.
 let seed=44319
 const jitter=()=>((seed=seed*48271%2147483647)/2147483647)
 for(const [x,z,w,d,count] of [[-108,86,15,13,30],[-79,97,9,6,12],[-52,100,14,2,8],
   [-117,16,8,28,22],[59,101,14,6,9],[99,101,21,7,27],[115,66,10,24,31],[114,8,12,31,26]]){
   for(let i=0;i<count;i++){
     const a=i*2.4,k=sqrt(jitter()),u=x+cos(a)*k*w,v=z+sin(a)*k*d
     const edge=land.seaward(u)-v
     if(edge<.85||u> -107&&u< -83&&v<79||u>81&&u<104&&v>66&&v<98)continue
     const kind=edge<5?6:jitter()<.16?3:jitter()<.58?5:0
     stroke(u,v,kind,.72+jitter()*1.27)
   }
 }
}

// Run long, broken groups across the contour. Their edges turn with the
// shoulder of a hill and a few short ribbons of growth follow the water.
function lee(x,z,h){
 const bend=z+37*n(x/121,73+z/103)+.132*h
 const line=n(x/96+140,bend/36)
 const front=.37*n(x/33+17,z/17)+.13*n(x/13,z/7+63)
 let grove=line+front
 if(h<8&&z>5&&z<225){
   const hem=abs(z-river(x))-width(x)
   grove=max(grove,ramp(25,1,hem)*(.54+.67*n(x/45,z/94+110))+.48*front)
 }
 return grove
}
function clearing(x,z,bridge=ShanPlaces.scroll.bridge){
 return abs(x-410)<111&&abs(z)<131||abs(x+385)<68&&abs(z)<45||abs(x-60)<54&&abs(z+5)<32||
   abs(x+1080)<44&&abs(z)<28||abs(x-bridge)<68&&abs(z+18.5)<30||abs(x+735)<195&&abs(z+98)<111||
   abs(x+1455)<51&&abs(z-12)<32||abs(x-803)<58&&abs(z)<40
}
let seed=823781
const dart=()=>(seed=seed*48271%2147483647)/2147483647
for(let j=0;j<66500;j++){
 if(!(j&1023))yield
 let x=R(-1880,1900),z=R(-440,440)
 if(j<18240){x=R(-298,288);z=R(-233,301)}
 if(j<7400){x=R(-170,174);z=R(-78,99)}
 const v=n(x*.057,z*.061),a=n(x*.033,z*.02)
 if(v+a<-.32||clearing(x,z,ShanPlaces.scroll.oldBridge))continue
 const y=land.treeSeedHeight?.(x,z)??height(x,z)
 if(y<.4||y>108)continue
 // Keep the shared random stream independent of where a seed takes root.
 // Boats and buildings further down this stream retain their addresses.
 const species=y>30?0:r(),size=R(.42,1.54),yaw=r()*tau,shade=R(.77,1.23),tilt=R(-.123,.123)
 // Relocate only the trees of the shifted bank after drawing their seeds.
 if(x>ShanPlaces.scroll.oldBank)x+=ShanPlaces.scroll.extra
 let h=ground(x,z)
 if(h<.22||ShanPlaces.reserved(x,z,6*size*(y>30?.69:1)))continue
 // Near the city the orchards stay close to their courtyards. The outer
 // valleys have room for broad open stretches between stands.
 const outer=ramp(119,442,abs(x-73)+.64*abs(z-16))
 let value=lee(x,z,h)
 if(value<.48&&dart()<.51+.47*outer){
   const homeX=x,homeZ=z
   for(let k=0;k<8;k++){
     const u=homeX+(dart()-.5)*(39+149*outer),w=homeZ+(dart()-.5)*(24+112*outer)
     if(clearing(u,w))continue
     const soil=ground(u,w)
     if(soil<.45||soil>103)continue
     const score=lee(u,w,soil)
     if(score<value+dart()*.07||ShanPlaces.reserved(u,w,6*size))continue
     x=u;z=w;h=soil;value=score
   }
 }
 const thick=ramp(.07,.77,value)
 const k=size*(h>30?.94:1)*(.89-.51*outer+(.22+.87*outer)*thick)
 const heat=n(x*.033+33,z*.023)+.36*n(x*.056,z*.091)
 const stand=n(x*.037,z*.019+74)
 // The palest peach blossoms are at Wuling; otherwise reserve autumn
 // colour for an occasional group at low elevations among the pines.
 const kind=k<.56?7:h>30?(stand<-.32?0:5):h<1.63&&x>-1030?6:
   heat>.54&&species>.19&&x<1340?(abs(x+385)<124?4:stand>.08?2:3):
   stand>.23?0:stand<-.43?1:5
 plant('tree'+kind,x,h,z,k,yaw,shade*(1.27-.23*thick),tilt)
}
// The added ridge has its own seeds. Extending a valley must not shuffle
// the trees and boats already painted further west.
let sapling=9383
const scatter=()=>(sapling=sapling*48271%2147483647)/2147483647
for(let j=0;j<ShanPlaces.scroll.extra*9;j++){
 const x=ShanPlaces.scroll.oldBank+ShanPlaces.scroll.extra*scatter(),z=740*scatter()-398
 const h=ground(x,z),grove=n(x/22,z/19)+.46*n(x/6,z/9)
 if(h<.6||h>98||grove<-.18||clearing(x,z)||ShanPlaces.reserved(x,z,5))continue
 if(z>-64&&z<4&&grove<.52)continue
 const k=(.56+.92*scatter())*(.78+.27*grove)
 plant(h>22?'tree5':scatter()<.37?'tree1':'tree0',x,h,z,k,tau*scatter(),.91+.24*scatter())
}
// Broken strings of windward pines describe a ridge with smaller marks
// than the valley forests. Follow a contour with a slight uphill drift.
// Cliffs and the saddle between two slopes interrupt the line.
for(let i=0,planted=0;i<4600&&planted<2860;i++){
 let x=3380*dart()-1690,z=531*dart()-338
 const h=ground(x,z)
 if(h<28||h>159||clearing(x,z)||land.pasture(x,z)>.25)continue
 const count=3+floor(9*dart()),side=dart()<.5?-1:1
 const size=.27+.51*dart(),tint=.79+.52*dart()
 for(let j=0;j<count&&planted<2860;j++){
   const y=ground(x,z)
   if(y<24||y>169||clearing(x,z)||ShanPlaces.reserved(x,z,6))break
   const dx=ground(x+2,z)-ground(x-2,z),dz=ground(x,z+2)-ground(x,z-2)
   const slope=hypot(dx,dz)
   if(slope<.51||slope>8.8)break
   const k=size*(.65+.62*dart())*(1-.19*j/count)
   plant(dart()>.83?'tree1':'tree5',x,y,z,k,tau*dart(),tint*(.92+.42*dart()),.16*side)
   planted++
   const along=side*(1.46+4*dart())/slope,up=(3.1*dart()-1.23)/slope
   x+=dx*up-dz*along
   z+=dz*up+dx*along
 }
}
// A break in the willows behind the lotus pickers leaves room for the sun.
// Follow the rendered waterline even where the inlet curves away.
for(let x=-681;x<-569;x+=.91){
 let z=90
 while(z>28&&ground(x,z)<.32)z-=.48
 if(z<=28)continue
 const a=n(x*.19,4),j=n(x*1.21,2)
 if(a>-.45){
   const u=z-.26-abs(j)*1.95
   plant('tree7',x,ground(x,u),u,.24+.39*abs(a),17*x,.9+.41*j)
 }
 if(a>-.15&&j>-.22){
   const u=z-4.1-2.8*j
   plant('tree7',x,ground(x,u),u,.51+.43*abs(j),17*x,.91+.3*j)
 }
}
for(const [x,z,s] of [[-664,59,1.01],[-662,62,.72],[-645,58,.72],[-643,58,1.09],[-638,53,.78],[-611,62,.93],[-608,61,1.28],[-594,68,.69]]){
 if(ground(x,z)>.3)plant('tree6',x,ground(x,z),z,s,x,.94,.076*sin(z))
}
for(const x of [44,76])plant('tree0',x,9,-7,R(1.29,1.97))
// Small distances between dwellings are deliberately irregular. The stilt
// base, wall openings, eaves, ceramic ridges and ridge finials each cast shade.
function dwelling(k){
 start('hut'+k)
 const roof=[0xb68c4f,0x494542,0x354444,0x364748][k],wall=[0xaf6e45,0xc0814f,0xd9ad77,0xe6d2a6][k]
 piece(box,0,-.72,0,5.91,2,4.6,0x726053)
 piece(box,0,1.55,0,5.24,2.71,3.85,wall)
 for(const side of [-1,1]){
   for(let j=-2;j<=2;j++){
     piece(box,j*1.31,1.71,side*2,.13,3.36,.16,bark)
     if(j!==0)piece(box,j*1.31*.66,1.77,side*1.94,.67,1.04,.08,0x4e3927)
   }
   piece(box,0,1.24,side*1.98,.94,2.26,.12,0x362520)
   piece(box,0,3.58,side*1.31,6.64,.27,3.21,roof,side*.46)
   piece(box,0,2.87,side*2.69,6.97,.19,.5,roof)
   piece(box,0,2.71,side*2.14,6,.21,.22,k===1?0xab422a:bark)
   if(k>0)piece(box,side*3.1,4.41,0,1.34,.24,.28,roof,0,0,side*.27)
 }
 piece(box,0,4.36,0,6.42,.24,.28,roof);end()
}
for(let i=0;i<4;i++)dwelling(i)
for(const [x0,z0,k,count] of [[-1540,2,0,13],[-998,15,1,19],[-610,-6,1,9],[-255,4,2,13],[8,-27,2,26],[233,0,2,26],[610,7,3,22],[1012,-95,3,26],[1348,20,3,14],[910,-22,3,16],[-840,225,0,15],[30,225,2,17],[532,246,3,21],[1042,288,3,24]]){
  for(let i=0;i<count;i++){
    const x=x0+(i%6-2.5)*9+R(-.72,.72),z=z0-floor(i/6)*8.8+R(-.8,.8),h=height(x,z)
    if(h<.7||h>14||abs(x-60)<56&&abs(z+5)<35||abs(x+1455)<51&&abs(z-12)<32)continue
    plant('hut'+k,x,h,z,R(.83,1.27),R(-.12,.12),R(.73,1.01))
  }
}
// The orchard fronts an opening between houses, the stream or a path.
// A broken fringe softens a roofline without covering the whole village.
for(const [x,z,kind,size] of [
  [-1568,3,1,1.83],[-1563,9,0,1.07],[-1546,11,5,1.54],[-1542,13,1,1.83],[-1539,10,1,1.12],
  [-1523,7,1,1.37],[-1519,8,0,1.43],[-1020,21,1,1.48],[-1007,23,5,1.57],[-995,21,1,.9],
  [-605,1,5,1.03],[-598,3,5,1.58],[-594,2,1,1.54],[-567,12,0,.71],
  [-275,13,4,1.31],[-271,11,4,1.73],[-267,15,4,1.27],[-251,10,1,1.48],[-247,9,1,1.1],
  [702,19,1,1.49],[871,41,5,1.51],[901,-15,0,1.38],[908,-17,5,1.59],[931,-13,1,1.27],
  [999,-89,0,1.65],[1018,-87,5,1.51],[1022,-85,1,1.29],[1026,-86,1,.84],
  [1341,24,1,1.43],[1343,27,0,1.21],[1353,24,5,1.41],[1376,22,0,1.46]
]){
 const h=ground(x,z)
 if(h>.33)plant('tree'+kind,x,h,z,size,17*x,1,.073*sin(z))
}
const forest=[],houses=[]
// The cottages here predate the larger settlements. Keep their eaves free
// of trunks as well; the centre of a fully grown crown can overhang a roof.
const roofs=new Map()
for(const item of batches.values())if(item.key.startsWith('hut'))for(const hut of item.list){
 const reach=3.45*hut.scale+.59
 for(let col=floor((hut.x-reach)/32);col<=floor((hut.x+reach)/32);col++){
   if(!roofs.has(col))roofs.set(col,[])
   roofs.get(col).push(hut)
 }
}
for(const item of batches.values()){
 yield
 const tree=item.key.startsWith('tree')
 if(tree)item.list=item.list.filter(({x,z})=>!roofs.get(floor(x/32))?.some(h=>
   abs(x-h.x)<3.45*h.scale+.59&&abs(z-h.z)<2.94*h.scale+.59))
 const geo=models.get(tree?item.key+':0':item.key)
 const mesh=new T.InstancedMesh(geo,tree?distant:mat,item.list.length)
 let i=0
 for(const b of item.list){
   const {x,y,z,yaw,scale,shade,tilt}=b
   pivot.position.set(x,y,z);pivot.rotation.set(0,yaw,tilt);pivot.scale.setScalar(scale)
   if(tree){
     const spread=n(x*.24,z*.36)
     pivot.scale.x*=.98+.23*spread
     pivot.scale.z*=.92-.18*spread
   }
   pivot.updateMatrix()
   mesh.setMatrixAt(i,pivot.matrix)
   const pigment=new T.Color(shade,shade,shade)
   if(tree){
     const tint=n(x*.061,z*.072)
     pigment.r*=1+.24*tint
     pigment.g*=1+.13*n(x*.26,z*.26)
     pigment.b*=1-.19*tint
     // Light peach on the approaches to Wuling. The pines stay dark.
     if(item.key==='tree4'||item.key==='tree2'){
       const spring=ramp(158,74,abs(x+385))
       pigment.g*=1+3.53*spring
       pigment.b*=1+6.8*spring
     }
   }
   mesh.setColorAt(i++,pigment)
 }
 mesh.castShadow=mesh.receiveShadow=true
 scene.add(mesh)
 mesh.userData.near=models.get(item.key+':2')||geo
 mesh.userData.far=geo
 if(tree){
   mesh.name=['虬松','苍松','丹枫','黄栌','山桃','崖松','岸柳','山丛'][item.key[4]]
   forest.push({mesh,mid:models.get(item.key+':1')})
 }else{
   mesh.computeBoundingSphere()
   houses.push(mesh)
 }
}
roofs.clear();batches.clear();models.clear()
// Habitat clears its own paths and courtyards before the first draw. Keep
// that final planting immutable. Each fold gets its own cull and projection.
const frustum=new T.Frustum(),mirror=new T.Frustum(),sphere=new T.Sphere()
const pv=new T.Matrix4(),last=new T.Matrix4(),flip=V(1,-1,1)
// The crowns and the earth beneath them hold the same shape at valley
// scale. Stain only vertices under the final planting, after paths have
// been opened. Distances are on the slope and agree across tile borders.
// Overlapping dabs merge into one ink wash without another shadow pass.
function shadeGroves(){
 for(const {mesh} of forest){
   const a=mesh.instanceMatrix.array
   for(let i=0;i<mesh.count*16;i+=16){
     const x=a[i+12],y=a[i+13],z=a[i+14],s=a[i+5]
     const size=1.32+5.02*s,w=size*1.27,d=size*.78
     for(let col=floor((x-w)/200);col<=floor((x+w)/200);col++)
       for(let row=floor((z-d)/200);row<=floor((z+d)/200);row++){
         const tile=tiles.get(col+32*row)
         if(!tile)continue
         const {a:p,n}=tile,stride=n+1,ratio=n/200
         const u=(x-col*200)*ratio,v=(z-row*200)*ratio
         const l=max(0,Math.ceil(u-w*ratio)),r=min(n,floor(u+w*ratio))
         const t=max(0,Math.ceil(v-d*ratio)),b=min(n,floor(v+d*ratio))
         const wash=tile.wash??=new Float32Array(stride*stride)
         const pressure=min(1,s*1.16)
         for(let j=t;j<=b;j++)for(let k=l;k<=r;k++){
           const index=j*stride+k,h=index*3
           const q=1-((p[h]-x)/w)**2-((p[h+2]-z)/d)**2-((p[h+1]-y)/size)**2
           if(q>0)wash[index]+=pressure*q*q
         }
       }
   }
 }
 for(const tile of tiles.values()){
   const {wash,paper}=tile
   if(!wash)continue
   const c=paper.array
   for(let i=0;i<wash.length;i++)if(wash[i]){
     const j=3*i,k=wash[i]/(.63+wash[i])
     c[j]*=1-.744*k
     c[j+1]*=1-.555*k
     c[j+2]*=1-.447*k
   }
   paper.needsUpdate=true
   delete tile.wash
 }
}
function prepare(g){
 const {mesh,mid}=g
 g.matrix=mesh.instanceMatrix.array.slice(0,mesh.count*16)
 g.color=mesh.instanceColor.array.slice(0,mesh.count*3)
 g.levels=[mesh]
 for(const geometry of [mid,mesh.userData.near]){
   const fine=geometry!==mid
   const capacity=min(mesh.count,fine?384:3072)
   const layer=new T.InstancedMesh(geometry,fine?closeLeaf:leaf,capacity)
   layer.customDepthMaterial=fine?depth:middleDepth
   geometry.setAttribute('opening',new T.InstancedBufferAttribute(new Float32Array(capacity),1).setUsage(T.DynamicDrawUsage))
   if(fine){
     const slope=new T.InstancedBufferAttribute(new Float32Array(capacity*2),2)
     geometry.setAttribute('slope',slope.setUsage(T.DynamicDrawUsage))
   }
   layer.name=mesh.name
   layer.instanceColor=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3)
   layer.userData.near=mesh.userData.near
   layer.userData.far=mesh.userData.far
   g.levels.push(layer);scene.add(layer)
 }
 for(const layer of g.levels){
   layer.frustumCulled=false
   layer.instanceMatrix.setUsage(T.DynamicDrawUsage)
   layer.instanceColor.setUsage(T.DynamicDrawUsage)
   layer.receiveShadow=true
   // Casters occupy the beginning of the same instance buffer. Rendering a
   // twig's shadow need not send the rest of the valley to the depth pass.
   const order=new Uint32Array(layer.instanceMatrix.count)
   layer.userData.order=order
   layer.onBeforeShadow=()=>{layer.count=layer.userData.casters}
   layer.onAfterShadow=()=>{layer.count=layer.userData.visible}
 }
}
function upload(o,a,c){
 const {order,casters,visible}=o.userData
 o.visible=visible>0;o.castShadow=casters>0;o.count=visible
 if(!visible)return
 const m=o.instanceMatrix.array,b=o.instanceColor.array,slope=o.geometry.attributes.slope
 for(let j=0;j<visible;j++){
   const src=order[j],i=src*16
   for(let k=0;k<16;k++)m[j*16+k]=a[i+k]
   b[3*j]=c[3*src];b[3*j+1]=c[3*src+1];b[3*j+2]=c[3*src+2]
   if(slope){
     const x=a[i+12],z=a[i+14],s=a[i+5]
     const dx=ground(x+.32,z)-ground(x-.32,z),dz=ground(x,z+.32)-ground(x,z-.32)
     const k=1/(max(.64,sqrt(dx*dx+dz*dz)*.65)*s)
     slope.array[j*2]=k*(a[i]*dx+a[i+2]*dz)-a[i+1]/s
     slope.array[j*2+1]=k*(a[i+8]*dx+a[i+10]*dz)
   }
 }
 for(const attr of [o.instanceMatrix,o.instanceColor,slope,o.geometry.attributes.opening]){
   if(!attr)continue
   attr.clearUpdateRanges()
   attr.addUpdateRange(0,visible*attr.itemSize)
   attr.needsUpdate=true
 }
}
function canopy(view,camera){
 const {x,z,span}=view
 if(forest.length&&!forest[0].levels)shadeGroves()
 pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 if(last.equals(pv))return
 last.copy(pv);frustum.setFromProjectionMatrix(pv)
 // The reflected camera also reverses screen X. Test it separately when
 // framing shifts the principal point, particularly in a narrow fold.
 pv.copy(camera.projectionMatrix)
 pv.elements[0]*=-1
 mirror.setFromProjectionMatrix(pv.multiply(camera.matrixWorldInverse).scale(flip))
 const clip=max(465,span*2.16)**2
 const shadow=span<382?(max(35,span*.94)+8)**2:0
 const eye=camera.position,focal=camera.projectionMatrix.elements[5]*3.1
 for(const g of forest){
   if(!g.levels)prepare(g)
   const {levels,matrix:a,color:c}=g
   for(const o of levels)o.userData.visible=o.userData.casters=0
   for(let i=0;i<a.length;i+=16){
     const u=a[i+12],v=a[i+14],d=(x-u)**2+(z-v)**2
     if(d>clip)continue
     const s=a[i+5],y=a[i+13]+3*s
     if(d>shadow){
       sphere.center.set(u,y,v);sphere.radius=6*s
       if(!frustum.intersectsSphere(sphere)&&!mirror.intersectsSphere(sphere))continue
     }
     // Screen height of the tree, as a fraction of this pane. A smaller
     // buffer may fill on a very wide lens; keep those trees one tier down.
     const dist=(eye.x-u)**2+(eye.z-v)**2+(eye.y-y)**2,size=(s*focal)**2
     let level=dist<28*size?2:dist<900*size?1:0
     while(level&&levels[level].userData.visible===levels[level].userData.order.length)level--
     const row=levels[level].userData,slot=row.visible++
     const dest=d<shadow?row.casters++:slot
     row.order[slot]=row.order[dest]
     row.order[dest]=i/16
     if(level){
       // Keep each shoot with its tree as shadow casters move to the front.
       const opening=levels[level].geometry.attributes.opening.array
       opening[slot]=opening[dest]
       opening[dest]=level===1?ramp(900,209,dist/size):ramp(28,9,dist/size)
     }
   }
   for(const o of levels)upload(o,a,c)
 }
}
const fleet=[]
if(window.TradeShip)for(let i=0;i<122;i++){
 const x=i<13?-144+i*21.7:R(-1135,1350)
 if(abs(x+638)<86||i>12&&abs(x)<185||i===4||i===7||abs(x-1170)<118||abs(x-410)<116)continue
 const kind=x<-550?2:i<13?[1,2,1,0,0,1,1,0,1,2,1,2,1][i]:choose([0,0,1,1,2])
 const boat=TradeShip(T,kind,i)
 const track=i<13?[.16,-.45,.43,-.67,-.53,.67,-.21,.81,.42,-.31,-.41,.77,.13][i]:R(-.71,.71)
 const speed=R(.55,1.64)*(r()<.38?1:-1)
 boat.scale.setScalar(R(.8,1.12)*(kind===1&&i<13?(i===5?2.15:1.31):1))
 const base=boat.scale.x,L=[7.5,15.2,5.8][kind]*base
 const centre=u=>river(u)+width(u)*track
 const clear=u=>height(u,centre(u))<0&&!ShanPlaces.reserved(u,centre(u),1.5*base)
 // Clip the excursion at the bank or the edge of a reserved scene.
 // Keep the same starting position, including when the clock is already
 // running at first sight. A passing boat must not vanish under a rider.
 let mid=x,range=34,phase=i*.19,charted=false
 function course(t){
   const now=speed*t/38
   const bx=mid+range*sin(now+phase)
   return {x:bx,z:centre(bx),y:.052*sin(t*1.6+i),yaw:-Math.atan((river(bx+3)-river(bx-3))/6)+(speed>0?0:PI)}
 }
 function embark(t,savedX){
   if(charted)return
   let here=course(t).x
   // A link can be opened at a different phase of the river clock.
   // Resume on water in the same channel if its current end is dry.
   if(!clear(here)){
     let nearest=Infinity
     for(let u=x-34;u<=x+34;u+=.25){
       const d=abs(u-(savedX??x))
       if(d<nearest&&clear(u)){nearest=d;here=u}
     }
     if(!isFinite(nearest))return false
   }
   charted=true
   let lo=here,hi=here
   while(lo>x-34&&clear(max(x-34,lo-.5)))lo=max(x-34,lo-.5)
   while(hi<x+34&&clear(min(x+34,hi+.5)))hi=min(x+34,hi+.5)
   mid=(hi+lo)/2;range=(hi-lo)/2
   const now=speed*t/38
   const a=Math.asin(max(-1,min(1,(here-mid)/(range||1))))
   phase=(cos(now+phase)>0?a:PI-a)-now
 }
 scene.add(boat)
 const style=['canopy','sail','fishing'][kind]
 const crew=window.ShanCrew?.(T,boat,style,i,boat.children.slice())
 fleet.push({root:boat,hull:boat,kind:style,i,base,L,course,clear,embark,crew})
}
// Three small flocks cross the middle distance. Keep a breast, neck,
// bill and tail in profile even when a wing turns edge-on to the eye.
const count=38,geo=new T.BufferGeometry()
const breast=[[-.59,.009,.012,.094],[-.34,0,.05,.064],[-.1,0,.11,.123],
  [.11,0,.098,.098],[.24,.031,.047,.044],[.4,.066,.038,.032],
  [.475,.073,.059,.051],[.54,.068,.037,.033],[.688,.052,.004,.004]]
// Distance from the shoulder, leading and trailing edge.
const pinion=[[.044,.136,-.227],[.26,.101,-.236],[.48,.18,-.187],
  [.64,.161,-.155],[.783,.094,-.125],[.91,-.02,-.162],[1,-.117,-.164],[1.07,-.22,-.226]]
const perBird=breast.length*4+pinion.length*4,fg=new Float32Array(count*perBird*3)
// Preserve depth on surviving fragments so the mist behind a bird
// stays behind it even at the edge of the valley.
const washBird=new Uint8Array(count*perBird*4).fill(255),facesBird=[]
for(let i=0;i<count;i++){
 const base=i*perBird
 for(let k=1;k<breast.length;k++)for(let u=0;u<4;u++){
   const a=base+4*k+u,b=base+4*k+(u+1)%4
   facesBird.push(a-4,b-4,a,a,b-4,b)
 }
 for(let s=0;s<2;s++)for(let k=1;k<pinion.length;k++){
   const a=base+breast.length*4+2*(s*pinion.length+k)
   facesBird.push(a-2,a-1,a,a,a-1,a+1)
 }
}
geo.setAttribute('position',new T.BufferAttribute(fg,3).setUsage(T.DynamicDrawUsage))
geo.setAttribute('color',new T.BufferAttribute(washBird,4,true).setUsage(T.DynamicDrawUsage))
geo.setIndex(facesBird)
const birds=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x263434,side:T.DoubleSide,vertexColors:true,alphaHash:true}))
birds.name='江上 · 远鸟'
birds.frustumCulled=false;scene.add(birds)
function cranes(t,camera){
 const eye=camera.matrixWorldInverse.elements,focal=camera.projectionMatrix.elements[5]
 let j=0
 for(let i=0;i<count;i++){
  const k=i%13,b=floor(i/13),time=t*.13+b*4.7,turn=time*.29
  const x=120*sin(turn)+[-55,35,94][b]-k*2.53
  const z=62+43*cos(turn)+[1,-72,78][b]+(i%2?1:-1)*k*1.57
  const y=32+11*sin(time*.39)+k*.52+2.13*b
  // Fade the entire bird by apparent size before it crosses the near
  // plane. Both eyes of a fold recompute this from their own projection.
  const depth=-(eye[2]*x+eye[6]*y+eye[10]*z+eye[14])
  const alpha=Math.round(255*ramp(12,20,depth/focal))
  if(!alpha)continue
  const first=j/3,q=t*3.1+i*2.4,w=.87+.21*sin(i+1)
  const dx=120*cos(turn),dz=-43*sin(turn),length=hypot(dx,dz)
  const u=dx/length*w,v=dz/length*w
  function mark(a,h,d){
    fg[j++]=x+u*a-v*d;fg[j++]=y+w*h;fg[j++]=z+v*a+u*d
  }
  for(const [a,h,r,d] of breast){
    mark(a,h+r,0);mark(a,h,d);mark(a,h-r,0);mark(a,h,-d)
  }
  const inner=.14+.49*sin(q),outer=-.16+.83*sin(q-.71)
  const ci=cos(inner),si=sin(inner),co=cos(outer),so=sin(outer)
  for(const s of [-1,1])for(const [d,a,c] of pinion){
    const m=min(.48,d),n=d-m,h=.034+si*m+so*n,r=s*(ci*m+co*n)
    mark(a,h,r);mark(c,h-.039,r)
  }
  for(let m=first;m<j/3;m++)washBird[m*4+3]=alpha
 }
 geo.setDrawRange(0,j/(3*perBird)*(facesBird.length/count))
 geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true
}
const steps=window.ShanShores?.(T,scene,land,zones)
function vessels(t,view){
 const {x,z,span}=view
 for(const {root,course,clear,i,base,crew} of fleet){
   const p=course(t)
   const distance=hypot(p.x-x,p.z-z)
   root.visible=distance<max(283,span*2)&&clear(p.x)
   if(!root.visible)continue
   root.scale.setScalar(base*(1+.58*ramp(364,1420,span)))
   root.position.set(p.x,p.y,p.z)
   root.rotation.set(.038*sin(t*1.1+i),p.yaw,0)
   crew?.(t,span,distance)
 }
}
function update(t,dt,view,camera){
 const {x,z,span}=view
 spanInk.value=span;breeze.value=t;canopy(view,camera)
 for(const house of houses){
   const {center,radius}=house.boundingSphere,distance=hypot(center.x-x,center.z-z)
   house.visible=distance<max(405,span*1.85)+radius
   house.castShadow=span<320&&house.visible&&distance<span+radius
 }
 vessels(t,view)
 cranes(t,camera)
 steps?.update(t,dt,view,camera)
}
return {update,fleet,vessels}
}
