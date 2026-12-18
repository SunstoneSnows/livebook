// The historic city on the continuous river. All distances in this file
// are measured from the peak of the rainbow bridge. A pictorial evocation,
// with the roof heights and bank shapes chosen for the moving observer.
window.ShanPortscape=function ShanPortscape(ctx){
  const steps=ShanPortscape.prepare(ctx)
  if(ctx.progressive)return steps
  let state
  do{state=steps.next()}while(!state.done)
  return state.value
}
window.ShanPortscape.prepare=function* prepare(ctx){
 'use strict'
 const {T,scene,land,deck,addSolid}=ctx
 const {sin,cos,sqrt,abs,min,max,hypot,floor:integer,PI}=Math,tau=PI*2
 let seed=12031173
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const R=(a,b)=>a+(b-a)*rand(),pick=arr=>arr[integer(rand()*arr.length)]
 const lerp=(a,b,t)=>a+(b-a)*t,sat=t=>max(0,min(1,t)),smooth=t=>t*t*(3-2*t)
 const ramp=(a,b,t)=>smooth(sat((t-a)/(b-a)))
 const n=land?.n||((x,z)=>sin(x)*cos(z))
 const ink=0x3a302b,tea=0x784a2e,walnut=0x553326,umber=0x704f3b
 const red=0xa74428,vermilion=0xb35135,gilt=0xe7b36a,plaster=0xe4cea6,yellow=0xe5ad55
 const tile=0x446662,edge=0x76908a,slate=0x405452,brick=0xa78966,rock=0x96836a
 const pigment=new Map()
 function colour(c){
   let k=pigment.get(c)
   if(!k)pigment.set(c,k=new T.Color(c).toArray())
   return k
 }
 // Lamination of colour and texture. One little hand-drawn tile, plaster,
 // fired brick, bamboo or paper screen repeated at different scales.
 const atlas=yield* (function*(){
   const tex=document.createElement('canvas')
   tex.width=tex.height=1024
   const c=tex.getContext('2d')
   const rect=(x,y,w,h,v,colour='')=>{
     c.fillStyle=colour||'rgb('+v+' '+v+' '+v+')';c.fillRect(x,y,w,h)
   }
   rect(0,0,1024,1024,255)
   function cell(i,paint){
     c.save();c.translate((i%4)*256,(i>>2)*256)
     c.beginPath();c.rect(0,0,256,256);c.clip();paint();c.restore()
   }
   cell(1,()=>{
     // Distinct gutters and rounded tile rolls with staggered courses.
     for(let j=0;j<15;j++)for(let i=0;i<16;i++){
       const x=i*16,y=j*17.1,g=R(169,231)
       rect(x,y,17,18,g);rect(x,y,16,2,g*.76)
       rect(x,y+2,2.5,16,g*.67);rect(x+2,y+2,1.7,16,g*.86)
       rect(x+11,y,3,17,g*1.21);rect(x+14,y,2,17,g*.68)
     }
   })
   cell(2,()=>{
     rect(0,0,256,256,92)
     for(let j=0;j<4;j++){
       const x=8+j*62
       rect(x,12,53,233,140)
       rect(x+4,17,46,143,228)
       for(let i=0;i<6;i++)rect(x+4+i*8,16,1.5,145,112)
       for(let i=0;i<8;i++)rect(x+4,16+i*19,46,2,105)
       rect(x+4,169,46,67,93);rect(x+7,172,40,62,119)
       rect(x+11,174,2,57,140)
     }
     rect(0,0,256,6,136)
   })
   cell(3,()=>{
     rect(0,0,256,256,122)
     for(let j=0;j<16;j++)for(let i=-1;i<6;i++){
       const x=(i+.5*(j%2))*42.7,y=j*16,v=R(159,240)
       rect(x,y,42,15.3,v);rect(x+2,y+1,38,1.1,v*1.15)
     }
   })
   cell(4,()=>{
     rect(0,0,256,256,223)
     for(let i=0;i<1700;i++)rect(R(0,256),R(0,256),R(.4,6.5),R(.4,18),R(205,241))
     for(let i=0;i<126;i++)rect(R(0,256),R(0,256),R(.5,5),R(.5,1.5),R(98,191))
   })
   yield 'tiles'
   cell(5,()=>{
     rect(0,0,256,256,205)
     for(let i=0;i<683;i++)rect(R(0,256),R(0,256),R(.47,2.46),R(7,66),R(124,246))
     for(let i=0;i<8;i++)rect(0,i*33,256,2,95)
   })
   cell(6,()=>{
     for(let i=0;i<13;i++){
       const x=i*19.7
       rect(x,0,20,256,R(164,223))
       for(let j=0;j<39;j++)rect(x+R(0,18),R(0,256),R(.2,1.11),R(4,99),R(141,242))
       rect(x,0,1.5,256,99);rect(x+1.5,0,.9,256,223)
     }
   })
   cell(7,()=>{
     rect(0,0,256,256,159)
     for(let j=0;j<20;j++)for(let i=-1;i<11;i++){
       const x=i*25.8+(j%2)*12.9,y=j*12.8,v=R(201,239)
       rect(x,y,25.31,12.4,v)
       rect(x+.9,y+.6,23.8,1,v*1.033)
     }
   })
   cell(8,()=>{
     // A screen can be seen at a long distance. Dark eaves at the top
     // and dark sills at the bottom read as two long brush strokes.
     rect(0,0,256,256,0,'#513326')
     for(let j=0;j<3;j++){
       const x=9+j*84
       rect(x,39,70,184,0,'#271e1a')
       for(let k=0;k<4;k++){
         const a=x+3+16*k
         rect(a,57,13,126,0,k%2?'#b99562':'#dfbd78')
         rect(a+6,57,1.5,126,0,'#5d4634')
         for(let b=61;b<176;b+=13)rect(a,b,13,2,0,'#4c3625')
       }
       rect(x+2,186,66,6,0,'#855534')
       rect(x+2,197,66,26,0,'#63402e')
     }
     for(const y of [30,223])rect(0,y,256,6,0,'#956633')
   })
   cell(9,()=>{
     rect(0,0,256,256,192)
     for(let j=0;j<10;j++)for(let i=0;i<7;i++){
       const x=i*42.7-(j%2)*19,y=j*25.6
       rect(x+.6,y+.6,41.5,24.4,R(198,244))
     }
     for(let i=0;i<2100;i++)rect(R(0,256),R(0,256),R(.4,2),R(.3,1.7),R(160,228))
   })
   cell(11,()=>{
     // Pressed hemp, heavier selvedges and fine overlaps.
     rect(0,0,256,256,237)
     for(let i=1;i<256;i+=3){
       rect(0,i,256,.76,220);rect(i,0,.63,256,222)
     }
     for(let i=0;i<256;i+=32){
       rect(i,0,1,256,179);rect(i+1,0,.51,256,165)
       rect(0,i,256,1,173)
     }
     for(const i of [6,248]){
       rect(0,i,256,2.7,128);rect(i,0,2.7,256,137)
     }
   })
   yield 'screens'
   cell(12,()=>{
     const key=seed
     rect(0,0,256,256,235)
     for(let i=0;i<8100;i++){
       const x=R(-7,256),y=R(-3,256)
       const h=R(.63,1.94)
       rect(x,y,R(1.1,7.9),h,223+21*n(x*.036,y*.045)+R(-17,19))
     }
     for(let i=0;i<660;i++){
       const x=R(0,256),y=R(0,256)
       rect(x,y,R(.5,3),R(.41,1.28),R(128,211))
       if(i%3===0)rect(x,y+.84,1.16,.54,247)
     }
     seed=key
   })
   const map=new T.CanvasTexture(tex)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   return map
 })()
 yield 'atlas'
 const material=new T.MeshLambertMaterial({map:atlas,vertexColors:true,side:T.DoubleSide})
 // Transforms are folded into the batches, including arch voussoirs,
 // brackets, panel seams and ridge poles. No mesh is made per roof tile.
 let px=0,pz=0,py=0,cs=1,sn=0,angle=0
 function at(x,z,yaw=0,y=0){
   px=x;pz=z;py=y;angle=yaw;cs=cos(yaw);sn=sin(yaw)
 }
 function point(x,y,z){return [px+cs*x+sn*z,py+y,pz+cs*z-sn*x]}
 function solid(x,z,w,d){
   // Narrow diagonal barriers use a few shorter boxes. One large box
   // would exclude passers-by as well as the counter or pier it encloses.
   const limit=min(w,d)<1?.64:2.1
   const parts=abs(cs*sn)>.084&&min(w,d)<2.3?Math.ceil(max(w,d)/limit):1
   const W=w>d?w/parts:w,D=w>d?d:d/parts
   const u=.5*(abs(cs)*W+abs(sn)*D),v=.5*(abs(sn)*W+abs(cs)*D)
   for(let j=0;j<parts;j++){
     const [a,,b]=point(x+(W-w)*.5+(w>d?j*W:0),0,z+(D-d)*.5+(w>d?0:j*D))
     addSolid(a-u,a+u,b-v,b+v)
   }
 }
 let pos=[],idx=[],uv=[],col=[]
 function finish(name,cast=true,parent=scene){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.Uint16BufferAttribute(uv,2,true))
   geo.setAttribute('color',new T.Uint8BufferAttribute(col,3,true))
   geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
   const normal=geo.attributes.normal.array,packed=new Int8Array(normal.length)
   for(let i=0;i<packed.length;i++)packed[i]=Math.round(127*normal[i])
   geo.setAttribute('normal',new T.BufferAttribute(packed,3,true))
   const mesh=new T.Mesh(geo,material);mesh.name=name
   mesh.castShadow=cast;mesh.receiveShadow=true
   parent.add(mesh)
   pos=[];idx=[];uv=[];col=[]
   return mesh
 }
 function vert(p,tint,k=1,m=0,u=.5,v=.5){
   const id=pos.length/3,[x,y,z]=p,c=colour(tint)
   pos.push(px+cs*x+sn*z,py+y,pz+cs*z-sn*x)
   col.push(min(255,c[0]*k*255+.5),min(255,c[1]*k*255+.5),min(255,c[2]*k*255+.5))
   uv.push(((m&3)+.012+u*.976)*16384,65535-((m>>2)+.012+v*.976)*16384)
   return id
 }
 function quad(a,b,c,d,tint,k=1,m=0,base=1){
   const i=vert(a,tint,k,m,0,0)
   vert(b,tint,k,m,1,0);vert(c,tint,k*base,m,1,1);vert(d,tint,k*base,m,0,1)
   idx.push(i,i+3,i+1,i+1,i+3,i+2)
 }
 function tri(a,b,c,tint,k=1){
   idx.push(vert(a,tint,k),vert(b,tint,k),vert(c,tint,k))
 }
 function grid(nx,ny,location,tint,m=0,shade){
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
     const u=i/nx,v=j/ny,a=vert(location(u,v),tint,shade?shade(u,v):1,m,u,v)
     if(i&&j)idx.push(a-nx-2,a-1,a-nx-1,a-nx-1,a-1,a)
   }
 }
 function box(x,y,z,w,h,d,tint,k=1,m=0){
   const a=x-w/2,b=x+w/2,f=z+d/2,l=z-d/2,t=y+h
   const p=[a,t,l],q=[b,t,l],r=[b,t,f],s=[a,t,f],P=[a,y,l],Q=[b,y,l],R=[b,y,f],S=[a,y,f]
   quad(s,r,R,S,tint,k,m);quad(q,p,P,Q,tint,k*.93,m)
   quad(r,q,Q,R,tint,k*.91,m);quad(p,s,S,P,tint,k,m)
   quad(p,q,r,s,tint,k);quad(S,R,Q,P,tint,k*.6)
 }
 function spar(a,b,r,tint,tip=r,n=5,cap=true){
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=hypot(x,y,z)
   const d=hypot(x,z),u=d>.0001?z/d:1,v=d>.0001?-x/d:0
   const A=y*v/len,B=(z*u-x*v)/len,C=-y*u/len
   const base=pos.length/3
   for(let i=0;i<n;i++){
     const t=(i+.5)*tau/n,U=cos(t),V=sin(t)
     const dx=u*U+A*V,dy=B*V,dz=v*U+C*V
     vert([a[0]+dx*r,a[1]+dy*r,a[2]+dz*r],tint,.74)
     vert([b[0]+dx*tip,b[1]+dy*tip,b[2]+dz*tip],tint)
     const j=base+2*i,k=base+2*((i+1)%n)
     idx.push(j,k,j+1,k,k+1,j+1)
     if(cap&&i>0&&i<n-1)idx.push(base+1,j+1,k+1)
   }
 }
 function vertical(x,y,z,h,r,tint,tip=r){
   spar([x,y,z],[x,y+h,z],r,tint,tip,6)
 }
 // Dockside stonework, homes and reeds all sit on the scroll's actual
 // riverbank. Only the deck, steps and piers override the ground for feet.
 const {channel,seaward}=land
 const surface=(x,z)=>land.ground(scene.position.x+x,z)
 const base=1.15,piers=[],patches=[],steps=[]
 function contact(x,z,w,d,y=0){
   patches.push([...point(x,y,z),w,d,angle])
 }
 function floor(x,z){
   if(abs(x)>137||abs(z)>153)return null
   if(abs(z)<2.44&&abs(x)<12.5)return deck(x)
   if(abs(z)>64){
     for(const [a,b,c,s,w,d] of piers){
       if(abs((x-a)*c-(z-b)*s)<w&&abs((x-a)*s+(z-b)*c)<d)return base
     }
   }
   if(abs(x)<channel(x<0?-1:1,z))return null
   for(const [a,b,c,s,w,d] of steps){
     const u=abs((x-a)*c-(z-b)*s),v=(x-a)*s+(z-b)*c
     if(u<w+1.55&&abs(v)<d+1.79)return base+.84
     if(u<w*.35&&v>d+1.79&&v<d+3.02)return base+.81-.18*integer((v-d-1.79)/.294)
   }
   return abs(x)<42&&abs(z)<65?base:max(0,surface(x,z))
 }
 for(const s of [-1,1]){
   // Approach the crown through the bridgehead, not through the raised
   // balustrade. These dimensions follow crossing() in city/river.js.
   addSolid(-12.24,12.24,s*2.275-.104,s*2.275+.104)
   for(let i=0;i<16;i++){
     const z=-89+1.5*i
     box(s*8.62,.04,z,.87,1.14,1.48,rock,R(.84,1.06),3)
     if(i%3===0)box(s*8.62,1.18,z,.18,.87,.18,umber)
   }
 }
 yield 'bank'
 finish('汴水两岸 · 驳岸石',false)
 // Main eaves turn up at the corners. The low houses have shallower tile
 // rolls and a longer ridge, while the high towers carry a deep swept hip.
 function roof(y,w,d,h,tint,detail=0,hip=.37,straw=false){
   const f=d*.5,u=w*.5,s=min(u*.72,d*hip),N=detail?10:4,M=detail?4:2
   const lift=min(detail?.79:.37,h*.39)
   const a=(t,q,e)=>[q*(u-(1-t)*s),y+h*(1-t)**1.59+lift*t*t*q**4,e*f*t]
   const b=(t,q,e)=>[e*(u-(1-t)*s),y+h*(1-t)**1.59+lift*t*t*q**4,q*f*t]
   const up=(p,k)=>[p[0],p[1]+k,p[2]],m=straw?5:1
   const shade=(x,t)=>.83+.53*t+.11*sin(x*18.7)
   for(const e of [-1,1]){
     grid(N,M,(i,j)=>a(j,2*i-1,e),tint,m,shade)
     grid(detail?6:3,M,(i,j)=>b(j,2*i-1,e),tint,m,shade)
     for(const draw of [a,b]){
       const count=detail?6:2
       for(let i=0;i<count;i++){
         const p=draw(1,i*2/count-1,e),q=draw(1,(i+1)*2/count-1,e)
         quad(p,q,up(q,-.17),up(p,-.17),ink)
         if(detail)spar(up(p,-.17),up(q,-.17),.117,detail>1?red:tea,.117,4,false)
       }
     }
     if(!straw){
       const fin=u-s
       if(detail){
         for(const j of [-1,1]){
           for(let k=0;k<M;k++){
             const p=up(a(k/M,j,e),.066),q=up(a((k+1)/M,j,e),.066)
             spar(p,q,.136,edge,.125,4,false)
           }
           const p=a(1,j,e)
           spar(p,[p[0]+j*.21,p[1]+.36,p[2]+e*.22],.149,edge,.064,5)
         }
       }
       const p=[e*fin,y+h,0],q=[e*(fin+.47),y+h+.37,0]
       if(detail)spar(p,q,.23,edge,.12,6)
     }
   }
   if(!straw){
     const r=detail?.258:.161
     box(0,y+h-r*.5,0,2*(u-s)+r*1.5,r,r*1.4,detail?edge:tint)
   }
   if(detail)box(0,y-.31,0,w-.33,.177,d-.38,tea)
 }
 function screenWall(x,y,z,w,h,tint=0xffffff,m=8,flip=false){
   const f=flip?-1:1
   quad([x-f*w*.5,y+h,z],[x+f*w*.5,y+h,z],[x+f*w*.5,y,z],[x-f*w*.5,y,z],tint,.86,m,1.15)
 }
 function gallery(y,w,d,h,count,flourish=true){
   const half=w*.5,front=d*.5
   box(0,y,0,w-.43,h,d-.45,tea,1,6)
   for(const f of [-1,1]){
     screenWall(0,y+.1,f*(front-.209),w-.43,h-.14,0xffffff,8,f<0)
     quad([f*(half-.201),y+h,-front],[f*(half-.201),y+h,front],
       [f*(half-.201),y,front],[f*(half-.201),y,-front],0xffffff,1,8)
     for(let i=0;i<=count;i++){
       const x=w*(i/count-.5)
       box(x,y,f*front,.27,h,.27,red)
       box(x,y+h-.5,f*front,.56,.31,.58,teal)
       if(flourish){
         box(x,y+h-.36,f*front,.97,.19,.74,vermilion)
         box(x,y+h-.27,f*front,.62,.23,1.17,teal)
       }
       if(i<count){
         box(x+w/count*.5,y+h-.61,f*front,w/count-.19,.12,.16,yellow)
       }
     }
     box(0,y+.11,f*front,w+.19,.23,.74,red)
     box(0,y+h-.13,f*front,w+.86,.33,.79,vermilion)
     if(flourish){
       for(let i=0;i<=count*2;i++){
         box((w+1.46)*(i/(count*2)-.5),y,f*(front+.74),.113,1.13,.119,vermilion)
       }
       box(0,y+.79,f*(front+.74),w+1.69,.117,.137,gilt)
       box(0,y+.32,f*(front+.74),w+1.69,.16,.151,red)
       box(f*(half+.72),y+.79,0,.147,.117,d+1.51,red)
       for(let i=-2;i<=2;i++)box(f*(half+.72),y,d*i*.209,.124,1.04,.116,red)
     }
   }
 }
 const teal=0x386565
 function pavilion(x,z,y,a,w,d,levels,h=3.84){
   at(x,z,a,y)
   box(0,-.33,0,w+1.76,.42,d+1.74,tea)
   let t=0
   for(let j=0;j<levels;j++){
     const width=w-1.35*j,depth=d-.62*j
     gallery(t,width,depth,h,width>13?6:4,j>0||levels===1)
     const isTop=j===levels-1
     roof(t+h+.045,width+4.1,depth+4.24,isTop?3.13:2.1,tile,2,.34)
     if(!isTop)box(0,t+h+1.05,0,width+.62,.29,depth+.62,teal)
     t+=h+1.26
   }
 }
 function path(a,b,cross,y=base+.018,tint=0xd3bd94,surface=7){
   const x=b[0]-a[0],z=b[1]-a[1],d=hypot(x,z)
   at((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(x,z),y)
   const count=Math.ceil(d/8),r=cross*.5
   for(let i=0;i<count;i++){
     const t=d*(i/count-.5),u=t+d/count
     quad([-r,0,t],[r,0,t],[r,0,u],[-r,0,u],tint,1,surface)
   }
 }
 function rampart(a,b,h=7.15,walk=4.7){
   const x=b[0]-a[0],z=b[1]-a[1],d=hypot(x,z),n=Math.ceil(d/5.8)
   at((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(-z,x),base-.37)
   const w=walk/2,k=d/n
   for(let i=0;i<n;i++){
     const c=-d*.5+i*k
     const p=c-.13,q=c+k+.13
     for(const f of [-1,1]){
       quad([p,h,f*w],[q,h,f*w],[q,0,f*(w+1.66)],[p,0,f*(w+1.66)],brick,R(.91,1.05),3,.64)
       box(c+k/2,h-.38,f*w,k+.21,.35,.43,rock)
       for(let j=0;j<3;j++)box(c+k*(j+.5)/3,h,f*(w-.26),k*.216,1.03,.65,brick,.96,4)
     }
     quad([p,h,-w],[q,h,-w],[q,h,w],[p,h,w],rock,1,7)
     solid(c+k/2,0,k,walk+2.1)
   }
 }
 function gate(x,z,yaw,river=false){
   const r=river?8.2:3.55,w=river?15.4:12.74,d=river?4.04:5.77
   const rise=river?3.68:r,h=river?12.48:9.38,spring=h-rise-1.25
   at(x,z,yaw,0)
   for(const s of [-1,1]){
     // Keep the passage open on both diagonals of the rotated gate.
     // A single axis-aligned blocker for a pier would close the street.
     const bins=river?1:6
     for(let j=0;j<bins;j++)solid((r+w)*s*.5,(d+1.03)*((2*j+1)/bins-1),w-r,(d+1.03)*2/bins)
     for(const f of [-1,1]){
       const a=(w+1.06)*s,b=w*s
       const x=(w+r)*.5
       quad([r*s,h,d*f],[b,h,d*f],[a,-.5,(d+1.17)*f],[r*s,-.5,(d+1.17)*f],brick,1.14,3,.63)
       if(f===1)for(let j=0;j<3;j++){
         const t=j/3,u=(j+1)/3,l=lerp(a,b,t),Q=lerp(a,b,u)
         quad([l,t*h,d+1.17*(1-t)],[l,t*h,-d-1.17*(1-t)],[Q,u*h,-d-1.17*(1-u)],[Q,u*h,d+1.17*(1-u)],rock,.93,3)
       }
       box(x*s,h-.58,d*f,w-r,.27,.55,rock)
       box(x*s,-.1,(d+1.13)*f,w+1.18-r,1.61,.41,rock,.88,3)
       box(s*(r+.36),.62,(d+1.09)*f,.84,spring-.33,.3,0xb49b79,.96,3)
     }
     box(r*s*.97,-.17,0,.3,spring+.24,d*2+2.3,rock,.59,3)
   }
   const N=28
   const p=(i,delta=0,v=d+1.25)=>[cos(i*PI/N)*(r+delta),spring+sin(i*PI/N)*(rise+delta),v]
   for(let j=0;j<N;j++){
     const a=p(j),b=p(j+1)
     quad(a,b,p(j+1,0,-d-1.25),p(j,0,-d-1.25),rock,.53,4)
     for(const f of [-1,1]){
       const A=p(j,0,f*(d+1.19)),B=p(j+1,0,f*(d+1.19))
       quad(A,B,[b[0],h,d*f],[a[0],h,d*f],brick,.98,4)
       quad(p(j,0,(d+1.25)*f),p(j+1,0,(d+1.25)*f),p(j+1,.718,f*(d+1.12)),p(j,.718,f*(d+1.12)),0xc3a989,R(.74,1.12),4)
     }
   }
   box(0,h-.2,0,w*2+.36,.48,d*2+.98,rock)
   for(const f of [-1,1])for(let j=-7;j<=7;j++){
     box(j*w*.135,h+.12,f*(d+.27),w*.095,1.08,.54,brick,.94,3)
   }
   pavilion(x,z,h+.54,yaw,river?17:17.92,river?6.1:8.21,2,river?3.1:3.86)
 }
 const mainGate=[-63,13],turn=1.119
 function shiftGate(t){return [mainGate[0]+cos(turn)*t,mainGate[1]-sin(turn)*t]}
 path([-92,-1],[-34,27],5.6)
 gate(...mainGate,turn)
 rampart([-89,67],shiftGate(-11))
 rampart(shiftGate(11),[-45,-24])
 rampart([-45,-24],[-49,-81])
 rampart([-49,-81],[-14.48,-86])
 yield 'gate'
 gate(0,-86,0,true)
 rampart([14.48,-86],[67,-81])
 rampart([67,-81],[98,-58])
 rampart([98,-58],[106,-25])
 for(const [x,z,a] of [[-45,-24,1.36],[-49,-81,-.46],[67,-81,-.09],[98,-58,-1.01]]){
   pavilion(x,z,8.07,a,7.4,5.9,1,2.94)
 }
 for(const [x,z,a] of [[-89,67,turn],[106,-25,-1.27]]){
   at(x,z,a)
   box(0,.96,0,8.19,7.06,6.66,brick,.87,3)
   solid(0,0,8.19,6.66)
   box(0,7.07,0,8.72,.45,7.12,rock)
   pavilion(x,z,8.05,a,7.55,5.86,1,2.84)
 }
 finish('城楼 · 水门与垛口')
 // Eight-sided pagoda. The shafts narrow independently of the galleries,
 // so the underside of each roof remains visible through the mist.
 function pagoda(x,z){
   at(x,z,.19,base)
   solid(0,0,12.39,12.39)
   const v=(i,r,y)=>[r*sin(i*PI*.25),y,r*cos(i*PI*.25)]
   function ring(h,H,r,R,tint,m=0,k=1){
     for(let j=0;j<8;j++)quad(v(j,R,H),v(j+1,R,H),v(j+1,r,h),v(j,r,h),tint,k,m,.83)
   }
   ring(-.52,.52,7.41,7.26,rock,3)
   ring(.52,.91,7.42,7.42,brick,7)
   ring(.91,1,7.42,5.1,rock,7)
   ring(1,1.57,5.1,5.04,red)
   let y=1.57
   for(let level=0;level<7;level++){
     const r=5.12-level*.344,h=level===0?5.35:3.85-.055*level,Y=y+h
     ring(y,Y,r,r*.96,level===0?0xe7c498:0xfbe6bb,8)
     ring(y+.18,y+.47,r+.26,r+.26,red)
     ring(Y-.61,Y-.42,r+.08,r+.08,vermilion)
     ring(Y-.37,Y,r+.13,r+.53,tile)
     const q=level===6?.58:r-.98
     for(let k=0;k<8;k++){
       spar(v(k,r,y),v(k,r*.96,Y),.21,vermilion,.166,5)
       spar(v(k,r+.03,Y-.53),v(k,r+1.42,Y+.08),.174,tea,.13,5)
       const p=(u,t)=>{
         const a=v(k,1,0),b=v(k+1,1,0),l=lerp(q,r+1.77,t)
         const y=Y+(1-t)**1.72*(level===6?3.91:1.77)+.73*t*t*abs(2*u-1)**3.24
         return [l*lerp(a[0],b[0],u),y,l*lerp(a[2],b[2],u)]
       }
       grid(5,4,p,0x456460,1,(q,t)=>.97+.64*t)
       for(let j=0;j<4;j++)spar(p(0,j/4),p(0,(j+1)/4),.143,edge,.12,4,false)
       spar(p(0,1),v(k,r+1.99,Y+1.05),.12,gilt,.06,5)
       spar(v(k,r+.71,y+.77),v(k+1,r+.71,y+.77),.102,red,.102,4)
       spar(v(k,r+.71,y),v(k,r+.71,y+.89),.111,red,.087,5)
       tri(v(k,r+1.7,Y+.12),v(k+1,r+1.7,Y+.12),[0,Y-.24,0],tea,.54)
     }
     ring(y-.13,y+.03,r+.94,r+.94,vermilion)
     ring(y-.14,y-.12,r-.52,r+.94,umber)
     ring(Y,Y+2.17,r-.44,r-.5,ink)
     y=Y+1.24
   }
   y+=2.36
   vertical(0,y,0,6.41,.43,gilt,.04)
   for(let j=0;j<7;j++){
     const r=.83-j*.077
     vertical(0,y+.61+j*.649,0,.24,r,j%2?yellow:walnut,r*.79)
   }
 }
 yield 'tower'
 pagoda(58,-28)
 // A court, left open in front of the central hall. The roofs are partly
 // screened from the quay by a pair of low, covered galleries.
 function fence(a,b,h=2.04){
   const dx=b[0]-a[0],dz=b[1]-a[1],d=hypot(dx,dz)
   at(a[0],a[1],Math.atan2(-dz,dx),base-.28)
   const n=Math.ceil(d/6.7)
   for(let j=0;j<n;j++){
     const x=d*(j+.5)/n,w=d/n
     box(x,0,0,w+.02,h,.54,plaster,.87,4)
     box(x,h,0,w+.09,.25,.88,tile)
     box(x,h+.235,0,w+.1,.12,.29,slate)
     box(j*w,0,0,.31,h+.14,.73,rock)
   }
   solid(d*.5,0,d,.58)
 }
 const precinct=[[40,-43],[83,-43],[85,9],[66,9],[58,9],[40,9],[40,-43]]
 for(let j=0;j<6;j++)if(j!==3)fence(precinct[j],precinct[j+1],2.65)
 function hall(x,z,w,d,a,h=5.67,dye=0x4f7971){
   at(x,z,a,base)
   solid(0,0,w,d)
   steps.push([x,z,cs,sn,w*.5,d*.5])
   box(0,-.38,0,w+2.74,.91,d+3.16,rock,1,3)
   box(0,.5,0,w+3.1,.34,d+3.59,plaster,.83)
   for(let j=0;j<4;j++){
     box(0,.58-j*.18,d*.5+1.93+j*.294,w*.35,.23,.41,rock)
   }
   gallery(.84,w,d,h,6)
   roof(.66+h,w+4.92,d+5.11,3.28,dye,2,.29)
 }
 hall(62,-9,20.81,8.67,.02)
 path([62,-2],[62,11.3],4.54)
 hall(-79,-61,19.8,10.21,-.12,4.56,0x525c64)
 hall(-72,-41,13.61,7.28,.033,3.61,0x446463)
 hall(38,-102,27.11,10.8,.07,5.37)
 hall(-24,-109,17.7,9.92,-.17,5.97)
 finish('塔院 · 回廊与院墙')
 const tiles=[0x4b5c5b,0x526b64,0x695e4c,0x595756,0x324c4d,0x476662,0x5b6e6e]
 const walls=[0xd4ba8b,0xefce9d,0xf3dcb8,0xd29f72,0xc99464,0x95694d]
 const plantings=[],lanterns=[]
 function dwelling(x,z,w,d,yaw,levels=1,merchant=false,thatch=false){
   const lift=max(.93,surface(x,z)),h=R(2.93,3.84),t=h*levels
   at(x,z,yaw,lift)
   solid(0,0,w,d)
   contact(0,0,w*1.68,d*1.97,.031)
   const drag=R(.3,.99)
   const tone=pick(walls),dye=thatch?pick([0xeec986,0xb88c53,0xcfa85f]):pick(tiles)
   box(0,-.55,0,w+.29,.89,d+.24,rock,.89,3)
   box(0,.25,0,w,t-.13,d,tone,.91,4)
   for(const s of [-1,1]){
     box(s*(w/2-.03),.18,0,.16,t-.09,d+.02,tea,.8)
     box(s*(w/2+.02),.58,0,.17,t-.47,d-.32,tone,.91,4)
     box(s*(w/2+.12),.52,.07,.06,1.98,d*.13,ink)
     box(s*(w/2-.03),.18,d/2,.18,t-.09,.21,walnut,.88)
     if(!merchant)screenWall(-w*.14,h*.5,-s*d*.501,w*.45,h*.36,0xecc58d,2,s>0)
   }
   screenWall(.41,.31,d*.501,w-.96,h-.49,0xfcecca,8)
   if(levels>1){
     screenWall(0,h,d*.505,w-.36,h-.3,0xfbe9ba,8)
     box(0,h,d*.5+.34,w+.41,.26,1.05,tea)
     box(0,h+.81,d*.5+.78,w+.39,.12,.13,red)
     for(const s of [-1,0,1])box(s*(w*.5-.23),h,d*.5+.77,.11,.93,.143,red)
     if(merchant)roof(h,w+.85,d+1.98,1.47,dye,0,.24)
   }
   box(0,.08,d*.5+.4,w*.53,.16,1.02,rock)
   box(0,t-.27,0,w+.28,.51,d+.67,ink)
   roof(t+.31,w+1.43,d+1.83,min(2.51,d*.275+.25),dye,merchant?1:0,thatch?.16:drag*.42,thatch)
   if(merchant){
     const width=w*.337
     for(const sign of [-1,1]){
       const p=point(sign*width,h-.93,d/2+.66)
       lanterns.push(p)
       vertical(sign*width,0,d*.5+.52,h,.113,red)
     }
   }
 }
 const colors=[0x2b5747,0x36654d,0x466a40,0x528051,0x788444,0x7b8a4e,0xc09239,0xa44d29]
 function garden(x,z,k=1,c=pick(colors)){
   plantings.push([x,z,k,c])
 }
 function row(x,z,N,dx,dz,yaw,merchant=false){
   for(let j=0;j<N;j++){
     const X=x+dx*j+R(-.37,.37),Z=z+dz*j+R(-.37,.37),span=hypot(dx,dz)
     if(j>0&&j<N-1&&rand()<.25){
       garden(X,Z,R(1,1.6));garden(X+1.8,Z+2.3,R(.52,.82))
       continue
     }
     const w=span*R(.61,.79),d=R(4.57,6.87)
     dwelling(X,Z,w,d,yaw+R(-.071,.087),rand()<(merchant?.44:.28)?2:1,merchant,rand()<.16&&!merchant)
   }
 }
 yield 'court'
 row(-97,-75,5,9,.72,-.08)
 row(-100,-51,4,0,13,1.56)
 row(-87,-42,3,-.43,11,1.52)
 row(-58,-65,4,0,11,-1.58)
 row(-64.51,-24.81,3,-7.96,.31,3.11)
 row(-55.48,36.52,3,9.21,1.31,-.13,true)
 row(-62,47,4,8.2,1.57,-.16)
 row(-58,65,4,10.51,.64,-.04)
 row(-72,77.33,3,9.61,-1.21,.12)
 yield 'west'
 row(-43.35,81.67,3,9.52,.22,-.03,false)
 row(-59,92,3,10.2,.28,3.1)
 row(39.1,-70,4,10.7,2,-.19)
 row(47,-54,3,12.4,.93,-.13)
 row(93,-32,6,-1.12,11.79,-1.48)
 row(46,20,4,0,12,1.57,true)
 row(77,20,4,-1.31,12,-1.47)
 row(89,37,3,-.47,11,-1.51)
 row(64,65.5,4,-10.92,-.35,-.047,true)
 yield 'east'
 row(39,77,5,11,.19,.014)
 row(66,90,3,-12,.09,-.01)
 row(-104,-98,6,11.21,-.62,.07)
 row(62,-109,4,11.21,1.66,-.11)
 row(-102,22,3,-.5,11,1.41)
 row(-92,17,2,-.31,11,1.38)
 row(-75,-10,2,10.81,-.51,.13,true)
 row(25,-73,2,-10.7,.36,.04)
 row(-26,-69,2,10.1,.36,-.03)
 path([-36,27.18],[-16.7,27.18],3.7,base+.019)
 path([16.7,14.92],[41,13],3.31,base+.017)
 path([41,13],[85,13],3.52,base+.016)
 path([62,14.74],[61.3,59],4.62)
 yield 'row'
 finish('里坊 · 木栅与瓦色')
 // The terraces outside the gate are aligned to the little road climbing
 // down to the river. Ochre edges sit against the greener, uncut grain.
 function field(x,z,w,d,angle){
   at(x,z,angle)
   const pointOnField=(u,v,k=.039)=>{
     const a=w*(u-.5),b=d*(v-.5),[X,,Z]=point(a,0,b)
     return [a,surface(X,Z)+k,b]
   }
   grid(5,4,(u,v)=>pointOnField(u,v),pick([0xb69947,0xc49a47,0xa79640,0x8a8e48]),5,(u,v)=>1.21+sin(u*5-v*6)*.17)
   for(const top of [0,1]){
     for(let j=0;j<5;j++){
       const u=j/5,U=(j+1)/5
       quad(pointOnField(u,top,.126),pointOnField(U,top,.126),
         pointOnField(U,top-.051,.126),pointOnField(u,top-.051,.126),0x7f793e)
       quad(pointOnField(top,u,.107),pointOnField(top,U,.107),
         pointOnField(top-.022,U,.107),pointOnField(top-.022,u,.107),0x868147)
     }
   }
 }
 for(let j=0;j<6;j++)field(-95-j*.83,46+j*6,16-j*.21,5.83,-.12)
 for(let j=0;j<5;j++)field(97-j*.64,72+j*5.51,14,5.35,-.176)
 // Branches are actual forked solids. Each cluster of leaves has separate
 // directional colour so a tree reads as a succession of strokes.
 const leafGroups=[]
 function crown(x,y,z,w,h,d,a,tint,k){
   leafGroups.push({x,y,z,w,h,d,a,tint,k})
 }
 function tree(x,z,size,tint){
   const t=R(0,tau),small=size<.68,flat=tint===colors[0]||tint===colors[1]
   const y=surface(x,z)
   if(y<.23)return
   if(abs(x)<99&&z<91&&z> -111)contact(x,z,size*5.14,size*4.81,y+.028)
   const k=size,ox=R(-.38,.36)*k,oz=R(-.32,.36)*k
   const b=[x+ox,y+(small?1.78:2.66)*k,z+oz],c=[x-ox,y+5.01*k,z-oz]
   const count=small?3:5+integer(R(0,2.98))
   spar([x,y-.42,z],b,k*.216,umber,k*.112,5,false)
   if(!small)spar(b,c,k*.134,walnut,k*.052,5,false)
   for(let j=0;j<count;j++){
     const u=j/count,a=t+j*2.401+R(-.23,.25)
     const offset=k*(small?1.62:2.21)*(1-u)
     const X=x+offset*sin(a),Z=z+offset*cos(a),Y=y+(2.38+u*(small?1.17:3.71))*k
     const w=k*R(1.5,2.02)*(1-.29*u)
     if(!small&&j>0&&j<count-1)spar(b,[X,Y,Z],.097*k,walnut,.03*k,3,false)
     crown(X,Y,Z,w,w*(flat?.46:.92),w*R(.74,1.19),a,tint,.61+1.21*u)
   }
 }
 // Trees stay outside the dwellings and leave a clear walk down to the
 // south quays. Groups alternate with open ground and parked cargo.
 function free(x,z,r){
   return !ctx.solids.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r)
 }
 const accents=[0xb45629,0xaa3d1e,0xe2aa34,0xcf782f,0xe48b45,0xb27922]
 const evergreen=[0x214b45,0x31574a,0x264637,0x5f774e,0x2b5d49,0x466740,0x65814a]
 for(const [x,z,k] of [[-57,-27,2.1],[-46,-6,1.47],[-42,9.9,1.07],
   [-91,-94,1.93],[-88,-5,1.97],[-98,8,1.55],[-81,30,1.72],[-93,60,1.44],
   [-42,57,1.04],[-34,57,1.36],[37,33,1.29],[33,49,1.36],[46,-19,1.43],
   [47,-37,1.53],[74,-26,1.74],[78,-24,1.69],[77,-6,1.19],[43,3,1.11],
   [71,4,1.37],[68,38,1.24],[69,50,1.52],[61,-57,1.44],[46,-68,2.1],
   [94,-59,1.47],[39,-90,1.86],[90,-86,1.36],[90,-90,1.66],[21,-109,1.65],
   [26,59,1.25],[23,82,1.09],[-31,-55,1.42],[37,-56,1.45],[-36,59,1.37],
   [93,39,1.66],[-102,-69,2.04]]){
   if(free(x,z,1.02))garden(x,z,k,pick(rand()<.36?accents:evergreen))
 }
 for(let j=0;j<740;j++){
   const x=R(-112,112),z=R(-128,110),a=abs(x)
   if(a<37||!free(x,z,1.76))continue
   const fringe=a>90||z< -100
   if(abs(z-x*.482-43.4)<4.6&&x< -34||z>-6&&z<63&&abs(x-62)<4.5)continue
   if(z>66&&a<73||a>85&&a<104&&z>40)continue
   if(!fringe&&n(x*.08,z*.07)<-.02)continue
   const scale=fringe?R(.51,1.64):R(.46,1.12)
   garden(x,z,scale,pick(n(x*.051,z*.09)>.48?accents:evergreen))
 }
 for(const [x,z,k] of [[-25,60,.92],[-25,57,.72],[-36,63,1.09],[-43,74,.81],[-47,74,1.04],
   [-65,72,1.02],[-76,60,1.01],[55,67,.88],[68,73,1.08],[59,56,.83],
   [25,71,1.06],[30,89,1.04],[-22,-52,1.32],[-27,-70,1.2],[11,-72,1.2],[55,87,1.25]]){
    if(free(x,z,.88))garden(x,z,k,pick(rand()<.4?accents:evergreen))
 }
 for(let i=0;i<88;i++){
   const x=R(-127,-103),z=R(-108,84)
   garden(x,z,R(.53,1.69),pick(n(x*.051,z*.081)>.11?accents:evergreen))
 }
 for(let i=0;i<107;i++){
   const x=R(-112,113),z=seaward(x)-R(.6,6.21)
   if(abs(x)-channel(x<0?-1:1,z)<4.1)continue
   garden(x,z,R(.21,.86),pick(evergreen))
 }
 at(0,0)
 yield 'garden'
 for(const mark of plantings){
   const [x,z]=mark
   if(z>71&&z<101&&abs(x)<26)continue
   if(abs(x-64)<8&&z>18&&z<34)continue
   if(z>9&&z<16&&x>61&&x<69)continue
   tree(...mark)
 }
 yield 'trees'
 finish('河岸林木 · 枝干')
 const foliage=new T.IcosahedronGeometry(1,0)
 const P=foliage.attributes.position,paint=new Float32Array(P.count*3)
 for(let i=0;i<P.count;i++){
   const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=.88+.33*y
   P.setXYZ(i,x*.75+.081*sin(3.97*z),y*.76+.053*cos(3.63*x),z*.71+.11*sin(8.41*y))
   foliage.attributes.normal.setXYZ(i,x,y,z)
   paint.set([k,k,k],i*3)
 }
 foliage.setAttribute('color',new T.BufferAttribute(paint,3))
 const shrub=new T.InstancedMesh(foliage,new T.MeshLambertMaterial({vertexColors:true}),leafGroups.length)
 shrub.name='四季林冠'
 const unit=new T.Object3D(),colourOfLeaf=new T.Color()
 leafGroups.forEach(({x,y,z,w,h,d,a,tint,k},i)=>{
   unit.position.set(x,y,z);unit.scale.set(w,h,d);unit.rotation.set(R(-.07,.18),a,R(-.21,.19))
   unit.updateMatrix()
   shrub.setMatrixAt(i,unit.matrix);shrub.setColorAt(i,colourOfLeaf.set(tint).multiplyScalar(k))
 })
 shrub.castShadow=shrub.receiveShadow=true
 shrub.computeBoundingSphere();scene.add(shrub)
 // Soft, uneven edges around a solid crown. Opaque needles and small
 // washes of pigment are stamped onto bent fans oblique to one another,
 // so that moving amongst the branches never reveals a face-on sprite.
 function boughs(){
   const key=seed
   const brush=document.createElement('canvas')
   brush.width=brush.height=256
   const c=brush.getContext('2d')
   for(let j=0;j<89;j++){
     const a=j*2.3999,d=104*sqrt(j/89),v=R(.76,1.26)
     const x=128+cos(a)*d,y=128+sin(a)*d,tilt=a+1.49
     for(let i=0;i<15;i++){
       const u=x+R(-13,13),w=y+R(-16,13)
       const level=integer(min(255,v*R(163,207)+61*(y-w)/15))
       c.fillStyle='rgb('+level+' '+level+' '+level+')'
       const r=R(2.89,8.24)
       c.beginPath();c.ellipse(u,w,r,r*R(.29,.74),tilt+R(-1.13,1.13),0,tau);c.fill()
     }
   }
   seed=key
   const img=new T.CanvasTexture(brush)
   img.colorSpace=T.SRGBColorSpace
   const vertices=[],uv=[],normals=[],tints=[],faces=[]
   for(let i=0;i<5;i++){
     const a=i*tau/5,t=[-.49,.31,-.114,.619,1.21][i]
     const tangent=new T.Vector3(cos(a),0,sin(a))
     const top=new T.Vector3(-sin(t)*sin(a),cos(t),cos(a)*sin(t))
     const outward=new T.Vector3().crossVectors(tangent,top)
     for(let j=0;j<=2;j++)for(let k=0;k<=2;k++){
       const x=(k-1)*1.29,y=(j-1)*1.32
       const v=new T.Vector3().addScaledVector(tangent,x).addScaledVector(top,y)
          .addScaledVector(outward,.67-.34*(x*x+y*y))
       const m=vertices.length/3
       vertices.push(v.x,v.y,v.z);uv.push(k*.5,j*.5)
       const normal=v.clone().normalize()
       normals.push(normal.x,normal.y,normal.z)
       const shade=1.33+.54*v.y
       tints.push(shade,shade,shade)
       if(j&&k)faces.push(m-4,m-3,m-1,m-3,m,m-1)
     }
   }
   const geo=new T.BufferGeometry()
   for(const [name,arr,n] of [['position',vertices,3],['normal',normals,3],['uv',uv,2],['color',tints,3]])
     geo.setAttribute(name,new T.Float32BufferAttribute(arr,n))
   geo.setIndex(faces)
   const mat=new T.MeshLambertMaterial({map:img,vertexColors:true,side:T.DoubleSide,alphaTest:.5})
   const leaf=new T.InstancedMesh(geo,mat,leafGroups.length)
   leaf.name='四季林冠 · 杂叶'
   leaf.instanceMatrix=shrub.instanceMatrix
   leaf.instanceColor=shrub.instanceColor
   leaf.receiveShadow=true
   leaf.computeBoundingSphere();scene.add(leaf)
 }
 yield 'forest'
 boughs()
 // Grain boats wait outside the water gate and in the fan of the tributary.
 // No pier projects into the route of the incoming vessel. The boards
 // and the walking surface come from exactly the same oriented rectangle.
 const strips=[],sails=[]
 function pier(x,z,a,w,d,side){
   at(x,z,a)
   const r=w*.5,f=d*.5,toward=-side*r,count=Math.ceil(d/2.97)
   piers.push([x,z,cs,sn,r,f])
   box(0,.916,0,w,.209,d,umber,.91)
   for(let i=0;i<count;i++){
     const z=d*(i/count-.5),t=z+d/count,k=.018*sin(x+z)
     quad([-r,base+k,z],[r,base+k,z],[r,base+k,t],[-r,base+k,t],0xc18a5a,R(.87,1.13),6)
     for(const X of [toward,toward*.61]){
       vertical(X,-.46,z,2.05,.15,tea,.142)
       vertical(X,1.37,z,.12,.169,0xc49d68)
     }
     spar([toward,.05,z],[toward*.59,.93,z],.11,walnut,.116,5,false)
   }
   box(toward,.715,0,.22,.31,d+.39,tea)
   vertical(toward,-.5,f,2.08,.143,walnut)
   for(const dz of [-1,1])for(let i=0;i<3;i++){
     const a=dz*(f-i*.29)
     box(0,.91-i*.23,a,w,.23,.31,tea,.96)
   }
 }
 yield 'leaves'
 pier(-13,79,-.27,8.2,13.8,-1)
 pier(-16.97,90.38,-.46,8.2,10.52,-1)
 pier(-23.4,97,-.43,8.3,8.64,-1)
 pier(13.6,83,.29,8.9,9.85,1)
 pier(24.52,93.41,.77,9.98,14.29,1)
 pier(34.72,100.83,.96,8.75,14.62,1)
 pier(13.72,-107,-.14,8.61,14,1)
 pier(-14.71,-119,.23,8.74,14,-1)
 const hemp=0xcba774
 function cord(a,b,w=.028,slack=.49,tint=hemp){
   const pair=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-4*t*(1-t)*slack,lerp(a[2],b[2],t)]
   for(let j=0;j<5;j++)spar(pair(j/5),pair((j+1)/5),w,tint,w,3,false)
 }
 function pennant(x,y,z,w,h,tint){
   strips.push({p:point(x,y,z),w,h,tint})
 }
 function watercraft(x,z,a,k,tint,flip,rig=1){
   at(x,z,a)
   const X=t=>2.06*k*(1-.48*abs(t)**3)
   const Z=t=>8.79*k*t
   const Y=t=>k*(.94+.73*t**4)
   const o=(t,s,r=1,v=0)=>[s*X(t)*r,Y(t)+k*v,Z(t)]
   for(const s of [-1,1]){
     for(let i=0;i<14;i++){
       const t=i/7-1,u=(i+1)/7-1,i1=o(t,s),i2=o(u,s)
       const l=[i1[0]*.61,-.43,i1[2]*.91],r=[i2[0]*.61,-.43,i2[2]*.91]
       const mid=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t))
       const m=mid(i1,l,.29),q=mid(i2,r,.29)
       quad(i1,i2,q,m,0xb17541,R(.78,1.15),4)
       quad(m,q,r,l,0x513226,R(.76,1),4,.42)
       if(s>0)quad(o(t,-1),o(t,1),o(u,1),o(u,-1),0xbc8b54,.98,6)
       spar(i1,i2,.098*k,walnut,.098*k,4,false)
       if(i%2===0){
         const p=o(t,s,1,.32)
         spar(i1,p,.097*k,tea,.086*k,4,false)
         spar(p,o((i+2)/7-1,s,1,.32),.06*k,tea,.065*k,4,false)
       }
     }
     const p=o(s,-1),q=o(s,1)
     quad(p,q,[q[0]*.61,-.43,q[2]*.91],[p[0]*.61,-.43,p[2]*.91],walnut)
     spar(p,q,.144*k,walnut)
   }
   // A woven roof over the hold. Each lath follows the deck.
   const arch=(u,v)=>[-k*1.64*cos(u*PI),k*(1.55+1.21*sin(PI*u)),k*(v*5.13-6.11)]
   grid(9,3,arch,rig?0xb88e5a:0xe2b266,5,(u,v)=>.75+.61*sin(PI*u))
   for(const s of [0,1]){
     const p=arch(s,0),q=arch(s,1),A=[p[0],.98*k,p[2]],B=[q[0],.98*k,q[2]]
     quad(p,q,B,A,umber,.9,6)
     for(let i=0;i<6;i++){
       const c=arch(s,i*.2)
       vertical(c[0],.93*k,c[2],.75*k,.067*k,walnut)
     }
     for(let i=0;i<9;i++)spar(arch(i/9,s),arch((i+1)/9,s),.086*k,tea,.077*k,4,false)
   }
   for(const [b,r] of [[-.25,.16],[.38,.13]]){
     spar([b*k,1.26*k,-7.3*k],[b*k,.29*k,-9.6*k],k*r,tea,r*.77*k)
   }
   const h=k*(rig===2?14.36:rig?10.8:4.7)
   const mastZ=1.59*k
   vertical(0,.93*k,mastZ,h,.188*k,walnut,.109*k)
   for(let i=0;i<4;i++)vertical(0,1.164*k+i*k*.161,mastZ,.112*k,.236*k,hemp)
   const top=[0,h+.45*k,mastZ]
   for(const s of [-1,1])cord(top,o(.7,s),.037*k,.11*k)
   cord(top,o(-.85,flip),.033*k,.31*k)
   if(rig){
     const height=h*.714,panels=rig===1?6:8
     // Different lengths and rake at head and foot of the battened sail.
     const sail=(u,v)=>{
       const boom=k*((u-.23)*(6.7+2.8*v)-1.68*(1-v))
       const wind=k*sin(PI*u)*(.58+.37*sin(PI*v))
       return [flip*(boom*.46+wind+.27),
         h-.82*k-height*v+k*(1.19*u+.49*v+.74*u*(1-v)-.31*sin(PI*u)),
         mastZ+boom*.882-wind*.33]
     }
     grid(8,panels,sail,tint,11,(u,v)=>1.21+.21*sin(u*6.3)-.23*v+.11*cos(v*PI*panels))
     for(let i=0;i<=panels;i++){
       const v=i/panels,r=k*(i&&i<panels?.044:.094)
       for(let j=0;j<4;j++)spar(sail(j*.25,v),sail((j+1)*.25,v),r,tea,r,3,false)
       if(i%2===0)cord(sail(1,v),o(.91,flip),.023*k,.138*k,0xa37951)
     }
     for(const s of [0,1])spar(sail(s,0),sail(s,1),.057*k,walnut)
     pennant(0,h+.86*k,mastZ,3.22*k,.76*k,rig===2?red:0xb45c35)
   }
   // Small cargoes, and the low chest beside the tiller.
   box(0,.98*k,-6.71*k,1.99*k,.51*k,.97*k,umber,1,6)
   for(let j=0;j<2;j++)for(const s of [-1,1]){
     const z=(3.07+j*1.08)*k
     const x=s*.62*k
     box(x,.96*k,z,k*1.16,.83*k,k,0xa66d3c,1,6)
     box(x,1.65*k,z,k*1.19,.18*k,k*1.04,0xbd8655)
   }
   // The hull and its rig sway together around the loaded waterline.
   const ship=finish('系舟 · 帆与货舱')
   ship.geometry.translate(-x,0,-z);ship.geometry.computeBoundingSphere()
   ship.position.set(x,0,z)
   sails.push(ship)
 }
 yield 'pier'
 finish('栈桥')
 watercraft(-10.44,92.5,-.46,.842,0xe3b068,-1,0)
 watercraft(-24.81,110.81,-1.27,1.26,0xe9c387,-1,2)
 watercraft(6.71,83.3,.29,.56,0xe8bc74,1,0)
 yield 'boats'
 watercraft(16.77,99.79,.77,1.12,0xb34e2c,1,2)
 watercraft(30.64,107.41,.96,.77,0xeabf76,1)
 watercraft(6.24,-108.1,-.14,.83,0xf2d8a3,1,0)
 watercraft(-7.34,-117,.23,1.04,0xbb653c,-1,1)
 // Positions of people and of the things in their hands refer to the
 // same jetty, stall or street. All moving figures use the bridge's rig.
 const portPeople=ctx.portPeople=[]
 function figure(x,z,yaw,role,depth=0,dress={}){
   portPeople.push({from:point(x,0,z),heading:yaw+angle,role,depth,dress})
 }
 function route(x,z,X,Z,role,depth,dress){
   portPeople.push({from:point(x,0,z),to:point(X,0,Z),heading:Math.atan2(X-x,Z-z)+angle,role,depth,dress})
 }
 const turnips=0xe9d6a9,madder=0xc24929,melon=0x8f9c42,parasol=0xe4b557
 function oval(x,y,z,w,h,d,c,n=6,m=4){
   grid(n,m,(u,v)=>{
     const t=PI*v,r=sin(t)
     return [x+cos(tau*u)*w*r,y+h*cos(t),z+sin(tau*u)*d*r]
   },c,0,(u,v)=>1+.31*cos(v*PI))
 }
 function bale(x,y,z,r=1,c=0xd6a66b){
   const a=.528*r,h=.604*r,d=.344*r
   const slice=t=>.77+.249*sin(t*PI)+.047*sin(2*t*PI)
   const cloth=(u,v,s=1)=>{
     const X=cos(tau*u),Z=sin(tau*u)
     const R=slice(v)*s
     return [X*a*R*(1+.26*Z*Z)+x,y+h*(1-v),z+d*Z*R*(1+.26*X*X)]
   }
   grid(8,4,cloth,c,4,(u,v)=>.81+.31*(1-v)+.085*sin(11*u))
   for(let j=0;j<8;j++)tri(cloth(j/8,0),cloth((j+1)/8,0),[x,y+h*1.04,z],c)
   for(let j=0;j<8;j++){
     quad(cloth(j/8,.348,1.035),cloth((j+1)/8,.348,1.035),
       cloth((j+1)/8,.415,1.035),cloth(j/8,.415,1.035),0x986138,.97)
   }
   for(const e of [-1,1])box(x+e*.275*r,y+h,z,.047*r,.022*r,1.55*d,0x8b6948)
 }
 function cargo(x,z,w,d=2,levels=2,r=.89){
   solid(x,z,w*1.11*r,d*.78*r)
   contact(x,z,w*1.9*r,d*1.48*r,.031)
   for(let k=0;k<levels;k++)for(let i=0;i<w-k;i++)for(let j=0;j<d;j++){
     bale(x+(i-(w-k-1)*.5)*1.08*r,.614*r*k,z+(j-(d-1)*.5)*.729*r,r,pick([0xcf985f,0xddbb7a,0xe9c77f,0xba8c5c]))
   }
 }
 function pot(x,y,z,k=1){
   const tint=pick([0x7a4b2f,0x744230,0x5d6958,0x5d4140])
   vertical(x,y,z,k*.393,.189*k,tint,.27*k)
   vertical(x,y+.392*k,z,k*.138,.27*k,tint,.137*k)
   vertical(x,y+.53*k,z,k*.095,.121*k,tint,.149*k)
   vertical(x,y+.621*k,z,k*.062,.159*k,red,.144*k)
 }
 function lamp(x,y,z,k=1){
   const cap=0x56332a
   vertical(x,y+.258*k,z,k*.5,k*.021,walnut)
   oval(x,y,z,.237*k,.355*k,.244*k,0xee692e,8,5)
   for(const f of [-1,1])vertical(x,y+f*.302*k-.026*k,z,.064*k,.158*k,cap)
   vertical(x,y-.65*k,z,.312*k,.052*k,red,.027*k)
   vertical(x,y-.411*k,z,.049*k,.057*k,gilt)
 }
 function wares(x,z,L,n=0){
   for(const s of [-1,1])for(const t of [-1,1]){
     box(x+s*(L*.5-.12),0,z+t*.32,.11,.84,.11,tea)
   }
   box(x,.17,z,L,.36,.71,umber,.74,6)
   box(x,.774,z,L+.19,.107,.917,0xa26944)
   solid(x,z,L,.82)
   contact(x,z,L*1.91,3.91)
   const m=integer(L/.85)
   for(let i=0;i<m;i++){
     const X=x+L*((i+.5)/m-.5)
     if(n%3===0){
       const c=[turnips,madder,melon,parasol][(i+n)%4]
       vertical(X,.88,z,.114,.293,0xb08a58,.39)
       for(let j=0;j<5;j++){
         oval(X+sin(j*1.255)*.201,1.028,z+.202*cos(j*1.255),.142,.123,.131,c,5,2)
       }
       oval(X,1.17,z,.126,.114,.127,c,5,2)
     }else if(n%3===1){
       pot(X,.88,z-.132,.837);pot(X+.21,.88,z+.2,.69)
     }else{
       const tint=pick([0xd49948,0xc35536,0x62645e,0x487066,0x406776])
       box(X,.88,z,.684,.127,.643,tint,1,11)
       box(X,.97,z,.579,.147,.6,plaster,.91,11)
       for(const s of [-1,1])spar([X+s*.162,1.187,z-.29],[X+s*.155,1.187,z+.362],.131,tint,.13,7)
     }
   }
 }
 function stall(x,z,a,w,tint,merchant){
   at(x,z,a,base)
   const d=3.25,h=2.73,j=w*.5-.15,k=d*.5-.13
   const canopy=(u,v)=>[
     (u-.5)*w,
     h-.53*v-.106*sin(v*PI)-.078*sin(u*PI)+.052*sin(u*8.38*PI),
     (v-.5)*d
   ]
   const poles=[-j,j]
   for(const e of [0,1]){
     for(const X of poles){
       const p=canopy(X>0?1:0,e)
       const y=p[1]+.205,Z=k*(2*e-1)
       vertical(X,-.06,Z,y,.069,umber,.058)
       if(e===1)vertical(X,y-.31,Z,.105,.088,hemp)
     }
     spar(canopy(0,e),canopy(1,e),.058,tea)
   }
   grid(22,4,canopy,tint,11,(u,v)=>1.13+.15*sin(u*8.38*PI)-.07*v)
   for(let i=0;i<9;i++){
     const p=canopy(i/9,1),q=canopy((i+1)/9,1)
     const a=[p[0],p[1]-.22,p[2]+.053],b=[q[0],q[1]-.2,q[2]+.034]
     quad(p,q,b,a,tint,.93,11)
     tri(a,b,[(a[0]+b[0])/2,(a[1]+b[1])/2-.061,a[2]+.126],tint)
   }
   for(const e of [0,1]){
     const X=e?j:-j
     spar(canopy(e,0),canopy(e,1),.057,tea)
     if(e===1){
       vertical(X,1.92,k,1.74,.064,walnut)
       pennant(X,3.61,k,1.42,.57,tint===red?yellow:red)
     }
   }
   wares(-w*.057,.71,w*.661,merchant)
   if(merchant%2)pot(j-.417,0,1.68,1.56)
   else lamp(-j+.43,1.796,k+.071,.8)
   figure(-w*.123,-.409,.17,'hand',0,{hat:'scarf',color:merchant%2?0x537271:0x875038})
 }
 yield 'ships'
 at(0,0)
 for(const [x,y,z] of lanterns)lamp(x,y,z,.799)
 // The open lane through the gate does not cross the counters or carts.
 for(const [x,z,angle,w,tint,wares] of [
   [-7.26,10.81,.56,5.49,0xc55e32,2],[7.52,11.61,-.47,5.7,0xcb9e52,0],
   [-9.12,-13.08,2.46,4.96,0xdca957,1]
 ]){
   at(...mainGate,turn)
   const p=point(x,0,z)
   stall(p[0],p[2],turn+angle,w,tint,wares)
 }
 at(...mainGate,turn,base)
 route(-.71,-25,-.71,-1.48,'hand',0,{hat:'scarf',scale:.916,pace:4.81,start:.66})
 route(-.78,.94,-.78,25.3,'porter',1,{hat:'straw',color:0x6e784b,start:.874,pace:4.91})
 route(.73,-23,.73,21.28,'lady',1,{color:0xb34c42,skirt:0xd4984d,start:.217,pace:4.35})
 route(1.72,-14.6,1.72,24.1,'scholar',0,{color:0x426975,start:.641})
 figure(2.675,7.42,-2.06,'hand',1,{hat:'cap',scale:1.044,color:0x53647b,skirt:0x514a46})
 figure(-4.72,12.92,-1.83,'lady',0,{skirt:0xc3865f,color:0x9c5058})
 figure(5.64,13.85,2.77,'scholar',0,{hat:'cap',color:0x83734c})
 figure(5.86,14.71,2.52,'hand',0,{hat:'cap',color:0x846e47,scale:.74})
 for(const s of [-1,1]){
   cargo(s*13,11.81,3)
   figure(9.2*s,8.336,.54,'porter',0,{hat:'straw',color:0x907741})
   vertical(s*3.85,0,7.19,5.82,.118,red,.077)
   vertical(s*3.85,0,7.19,.38,.221,rock,.198)
   spar([s*3.85,5.67,7.19],[s*3.85,5.67,8.39],.077,red)
   lamp(s*3.85,4.674,8.17,1.37)
 }
 yield 'market'
 stall(53.31,19.62,1.32,5.45,0xc78638,3)
 stall(53.71,30.13,1.65,5.38,0x577f76,2)
 stall(69.26,23.76,-1.41,6.44,0xd99052,1)
 stall(69,32.15,-1.5,5.21,0xa64b30,4)
 stall(53,44.48,1.17,6.02,0xb99458,2)
 at(0,0,0,base)
 route(61.17,-.31,60.65,50.38,'scholar',1,{hat:'cap',color:0x466777,start:.728,pace:4.49})
 route(63,1.19,62.7,22.78,'lady',1,{color:0x893f30,skirt:0xb68652,start:.254,pace:4.18})
 route(62.8,25.38,62.43,51.17,'porter',0,{hat:'straw',color:0xac6840,start:.11,pace:4.38})
 figure(56.1,20.9,-2.18,'hand',0,{hat:'cap',scale:.99})
 figure(66.38,24.65,1.71,'lady',0,{color:0xc05339})
 figure(66.02,23.8,1.23,'hand',0,{hat:'cap',scale:.72})
 figure(56.08,44.1,-1.26,'vendor',0,{hat:'straw',fruit:true})
 // Things brought ashore and still to be weighed.
 yield 'sellers'
 stall(-18.43,75.79,1.24,6.19,0xd58d39,0)
 stall(-24.15,89.1,1.09,5.54,0xa75034,2)
 stall(20,78.37,-1.3,6.16,0x517769,1)
 stall(32.73,89.84,-.86,4.87,0xd09c59,0)
 for(const [x,z,a,w] of [
   [-16.28,81.07,-.28,3],[-18.1,84.18,-.23,2],[-20.85,94.28,-.271,4],[-24.5,97.3,-.58,2],
   [16.15,85,.29,3],[25.53,90.7,.75,4],[28.86,93.18,.86,3],[39.24,100.35,.96,3],
   [-16.07,-117.4,.23,3],[14.5,-111,-.14,2],[15.61,-114,-.139,4]
 ]){
   at(x,z,a,base)
   cargo(0,0,w,w>2?2:1,w===3?3:2)
 }
 at(0,0,0,base)
 route(-11.45,72.79,-16.2,91.35,'porter',0,{hat:'straw',color:0x905338,start:.32})
 route(13.69,70.11,14.02,84.86,'hand',0,{hat:'straw',color:0x847258,start:.68})
 route(19.34,90.27,31.29,101.3,'porter',0,{hat:'scarf',start:.277})
 figure(-13.5,91.98,1.82,'hand',0,{hat:'scarf'})
 figure(-13.96,91.25,.56,'vendor',0,{hat:'straw'})
 figure(-21.86,99.51,-.37,'sailor',0,{hat:'cap'})
 figure(35.46,101.36,-1.61,'sailor',0,{hat:'scarf'})
 figure(19.87,95.1,-.802,'sailor',0,{hat:'straw'})
 yield 'porters'
 finish('货摊与旅人')
 // The wooden doors are thrown back inside the stone arch. The iron
 // bindings, painted posts and stone thresholds are modelled on both sides.
 at(...mainGate,turn,base)
 contact(0,0,13.36,29,.026)
 for(const s of [-1,1]){
   const x=3.14*s
   box(x,0,4.61,.207,4.12,3.27,0x723725,.93,6)
   solid(x,4.61,.197,3.24)
   vertical(x,0,6.226,4.42,.183,walnut)
   for(const z of [3.05,4.76,6.07]){
     box(x,.079,z,.321,4.16,.15,red)
   }
   for(const y of [.28,1.72,3.79]){
     box(x,y,4.61,.272,.166,3.25,ink)
     for(let j=0;j<7;j++)oval(s*2.98,y+.083,3.15+j*.489,.069,.077,.077,0xb58450,5,2)
   }
   for(const z of [-6.41,2.16]){
     box(s*3.167,0,z,.192,3.79,.221,0x91816c)
     box(s*3.167,3.42,z,.39,.271,.56,rock)
   }
 }
 // Folding tables, the baldachin at a fruit stall and a food seller
 // visible before the side streets have come into view.
 function shade(x,z,r,c){
   at(x,z,0,base)
   vertical(0,0,0,2.91,.048,tea)
   const p=(u,v)=>[r*sin(tau*u)*v,2.92-.59*v-.112*(1-cos(14*tau*u))*v,r*cos(tau*u)*v]
   for(let i=0;i<14;i++){
     grid(2,3,(u,v)=>p((u+i)/14,v),c,11,(u,v)=>.76+.28*cos(tau*u)+.37*v)
     spar([0,2.85,0],p(i/14,1),.032,walnut,.023,4,false)
   }
   vertical(0,2.88,0,.245,.077,red,.051)
   solid(0,0,.23,.23)
 }
 shade(-29.1,22.74,2.29,0xc2863a)
 at(-29.04,22.76,.06,base)
 wares(0,.87,3.21,2)
 figure(.81,.14,-.223,'hand',1,{hat:'cap',color:0x8b4330})
 figure(-.57,1.83,2.843,'lady',0,{color:0x96643c,skirt:0xc99555})
 shade(29.1,10.04,2.53,0xb34529)
 at(29.1,10.04,-.081,base)
 wares(0,.84,3.48,0)
 figure(.83,-.127,.069,'hand',1,{hat:'scarf',color:0x824632})
 at(0,0,0,base)
 route(14.13,14.25,41,12.65,'porter',1,{hat:'straw',color:0x92603c,start:.244,pace:4.744})
 route(15.07,15.76,55,12.46,'scholar',1,{hat:'cap',color:0x3d7162,start:.733,pace:4.17})
 route(-14.3,26.62,-33,26.66,'hand',1,{hat:'scarf',color:0x986a44,start:.757,pace:4.92})
 route(-14.8,27.88,-33,27.84,'vendor',1,{hat:'cap',fruit:true,color:0x645650,start:.184,pace:4.692})
 function cart(x,z,a,k=1){
   at(x,z,a,base)
   const w=.683*k,r=.597*k,y=.019*k+r
   contact(0,.213,3.71*k,4.8*k)
   solid(0,.21*k,w*2.52,k*2.74)
   spar([-w-.23,y,0],[w+.23,y,0],.094*k,tea)
   for(const s of [-1,1]){
     contact(s*w,0,.56,1.39)
     const rim=t=>[s*w,y+r*cos(t*tau),r*sin(t*tau)]
     const axle=[s*w,y,0]
     for(let i=0;i<16;i++){
       spar(rim(i/16),rim((i+1)/16),.058*k,0x56382a,.059*k,5,false)
       if(i%2===0)spar(axle,rim(i/16),.035*k,tea,.026*k,4,false)
     }
     spar([s*w*.81,y,0],[s*(w+.14),y,0],.134*k,walnut)
     const X=s*w*.718
     spar([X,.724*k,-1.2*k],[X*.83,.87*k,2.36*k],.062*k,tea,.04*k,5)
     vertical(X,-.027,k*.92,.859*k,.062*k,tea)
     box(X,.83*k,0,.08*k,.207*k,2.11*k,tea)
   }
   box(0,k*.706,0,w*1.47,.149*k,2.079*k,0x93653f,1,6)
   box(0,k*.776,-1.013*k,w*1.48,.39*k,.127*k,tea)
   for(let i=0;i<3;i++)bale(0,k*.86,(i-1)*.653*k,.841*k,hemp)
   for(let i=0;i<2;i++)bale(0,k*1.367,(i-.5)*.653*k,.841*k,0xb88756)
   cord([-w*.814,k*.79,.53*k],[0,1.96*k,0],.031,.11)
   cord([w*.814,k*.79,-.54*k],[0,1.96*k,0],.031,.11)
 }
 yield 'tents'
 cart(-34.97,22.41,1.62,.994)
 cart(34.78,17.72,2.15,1.047)
 cart(-16.39,69.31,-.19,1.16)
 cart(58.44,39.89,.165,.894)
 at(...mainGate,turn)
 const [cartX,,cartZ]=point(-5.09,0,16.41)
 cart(cartX,cartZ,turn-.36)
 // A pack mule at the city gate, with a timber saddle and two panniers.
 // The profile runs from the haunch to the neck. The tail and poll keep
 // separate hinges so the animal can wait without standing rigidly still.
 const muleHeads=[],tails=[]
 function mule(x,z,a,hide){
   at(x,z,a,base)
   solid(0,.087,.71,2.04)
   contact(0,0,1.86,3.84)
   const leg=0x372924,mane=0x302224
   function body(rows,n=10){
     const shape=(u,v)=>{
       const [z,y,w,h]=rows[Math.round(v*(rows.length-1))]
       return [w*sin(u*tau),y+h*cos(tau*u),z]
     }
     grid(n,rows.length-1,shape,hide,0,(u,v)=>.79+.27*cos(u*tau)+.115*sin(v*tau))
   }
   body([[-.78,1.04,.037,.065],[-.67,1.061,.172,.202],[-.53,1.05,.223,.247],
     [-.36,1.02,.188,.239],[-.21,.979,.222,.248],[.03,.973,.247,.273],
     [.27,1.017,.214,.269],[.397,1.097,.189,.223],[.478,1.257,.153,.162],
     [.59,1.363,.116,.137],[.669,1.423,.106,.107],[.73,1.472,.057,.049]])
   for(const s of [-1,1]){
     for(const front of [false,true]){
       const z=front?.338:-.497,X=.136*s,D=s*.062
       const knee=[X,front?.592:.522,z+(front?.06:-.111)+D]
       const heel=[X,.207,z+(front?.032:-.124)+D]
       const hoof=[X,.042,heel[2]+.054]
       contact(X,hoof[2],.45,.58)
       const loin=[X*.73,.91,z]
       const shank=[X,.682,z+(front?.01:.024)]
       oval(loin[0],.931,loin[2],.114,.304,front?.108:.134,hide,7)
       spar(loin,shank,.093,hide,.058,7,false)
       spar(shank,knee,.063,hide,.052,7,false)
       oval(...knee,.063,.079,.059,hide)
       spar(knee,heel,.042,leg,.04,6,false)
       spar(heel,hoof,.043,leg,.036,6,false)
       vertical(hoof[0],-.036,hoof[2],.145,.096,leg,.068)
     }
     box(s*.209,1.109,-.147,.177,.232,.679,red)
     box(s*.317,1.008,-.131,.289,.337,.65,hemp,1,5)
     box(s*.317,1.315,-.131,.314,.068,.677,tea)
     spar([s*.298,1.357,-.131],[s*.023,1.547,-.141],.023,walnut)
     for(let i=0;i<4;i++)oval(s*.327,1.384,(i-1.5)*.14-.132,.096,.106,.122,0xc38937)
   }
   box(0,1.192,-.141,.379,.188,.711,walnut)
   for(const z of [-.417,.114])box(0,1.212,z,.603,.196,.083,tea)
   for(let i=0;i<13;i++){
     const t=i/12,z=.289+t*.383,y=1.234+.279*t
     spar([0,y,z],[0,y+.094+.027*sin(i*3.1),z-.062],.054,mane,.013,4,false)
   }
   // Hitching rail at shoulder height.
   vertical(.65,0,1.39,1.12,.074,walnut,.057)
   vertical(.65,.92,1.39,.076,.089,gilt)
   cord([.128,1.28,.973],[.65,1.02,1.39],.014,.28,hemp)
   finish('驮鞍与果筐')
   const bits=(name,anchor,list)=>{
     const mesh=finish(name)
     const p=point(...anchor)
     mesh.position.set(...p)
     mesh.geometry.translate(-p[0],-p[1],-p[2])
     mesh.geometry.computeBoundingSphere();list.push(mesh)
   }
   body([[.565,1.424,.04,.055],[.612,1.436,.097,.132],[.727,1.41,.117,.156],
     [.814,1.34,.099,.149],[.897,1.245,.091,.096],[.982,1.218,.079,.087],[1.032,1.197,.034,.044]])
   oval(0,1.215,.969,.094,.079,.077,0xc29b73,8)
   for(const s of [-1,1]){
     spar([.064*s,1.489,.692],[.109*s,1.704,.63],.04,hide,.052,6)
     spar([.109*s,1.704,.63],[.128*s,1.813,.608],.052,hide,.008,6)
     oval(.111*s,1.424,.782,.017,.025,.024,mane)
     oval(.067*s,1.231,1.018,.014,.016,.014,mane)
     spar([.104*s,1.483,.701],[.094*s,1.198,.923],.016,red)
   }
   spar([-.097,1.32,.922],[.097,1.32,.922],.015,red)
   bits('驴首',[0,1.38,.598],muleHeads)
   spar([0,1.217,-.645],[0,.812,-.879],.054,mane,.026)
   spar([0,.812,-.879],[.047,.389,-.862],.037,mane,.06)
   bits('拂尾',[0,1.217,-.645],tails)
 }
 finish('摊棚与小车')
 at(...mainGate,turn)
 const [muleX,,muleZ]=point(5.16,0,17.46)
 mule(muleX,muleZ,turn+1.9,0x8d6547)
 figure(-.84,1.34,1.88,'hand',1,{hat:'straw',color:0x685d49})
 // A soft footprint remains where hard sun shadows dissolve in the mist.
 const soft=document.createElement('canvas')
 soft.width=soft.height=96
 const brush=soft.getContext('2d')
 const wash=brush.createRadialGradient(48,48,1,48,48,47)
 wash.addColorStop(0,'#ffffff')
 wash.addColorStop(.53,'#ffffff87')
 wash.addColorStop(1,'#ffffff00')
 brush.fillStyle=wash;brush.fillRect(0,0,96,96)
 const grime=new T.MeshBasicMaterial({color:0x351e19,map:new T.CanvasTexture(soft),opacity:.443,
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 const under=new T.InstancedMesh(new T.PlaneGeometry(1,1),grime,patches.length)
 patches.forEach(([x,y,z,w,d,a],i)=>{
   unit.position.set(x,y,z);unit.scale.set(w,d,1);unit.rotation.set(-PI/2,a,0,'YXZ')
   unit.updateMatrix();under.setMatrixAt(i,unit.matrix)
 })
 under.name='檐下积墨';under.computeBoundingSphere();scene.add(under)
 // Pennants are modelled as strips with phase lag towards the free edge.
 at(0,0)
 for(const {p,w,h,tint} of strips){
   const [x,y,z]=p
   grid(9,2,(u,v)=>[x+w*u,y-h*(.27*u+(1-.44*u)*v),z+.13*w*sin(u*7.8)*u],tint,11)
 }
 const flags=finish('江风 · 旗尾')
 const Pflags=flags.geometry.attributes.position
 Pflags.setUsage(T.DynamicDrawUsage)
 function update(t){
   for(let i=0;i<sails.length;i++){
     const ship=sails[i]
     ship.position.y=.047*sin(t*1.25+i*2.61)
     ship.rotation.z=.013*cos(t*1.22+i*.75)
     ship.rotation.x=.008*sin(t*.83+i*.93)
   }
   for(let i=0;i<muleHeads.length;i++){
     muleHeads[i].rotation.set(.071*sin(t*.64+i),.052*cos(t*1.07),.107*sin(t*1.11))
     tails[i].rotation.x=.047+.092*cos(t*1.47)+.19*sin(t*8.03)*max(0,cos(t*.74))**3
   }
   let ix=0
   for(const {p,w,h} of strips){
     for(let j=0;j<3;j++)for(let i=0;i<=9;i++){
       const u=i/9,phase=t*2.5+p[0]*1.32-6.1*u
       Pflags.setY(ix,p[1]-h*(.27*u+(1-.44*u)*j*.5)+h*.27*sin(phase)*u)
       Pflags.setZ(ix++,p[2]+w*u*(.14*cos(phase)+.064*sin(t*1.21)))
     }
   }
   Pflags.needsUpdate=true
 }
 return {floor,update}
}
