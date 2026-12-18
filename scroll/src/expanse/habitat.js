// 山脚人家 · The reaches between the named places are inhabitable too.
// All buildings and roads are drawn in world metres. Roofs, levees, walls and
// paths share the same banks as the river, including places where it widens.
window.ShanHabitat=function ShanHabitat(T,scene,land,zones){
'use strict'
const {sin,cos,min,max,floor,ceil,hypot,abs,sqrt,atan2,PI}=Math,tau=2*PI,both=[-1,1]
let seed=15861
const R=(a=0,b=1)=>a+(b-a)*(seed=seed*48271%2147483647)/2147483647
const pick=list=>list[floor(R(0,list.length))]
const mix=(a,b,s)=>a+(b-a)*s,blend=(a,b,s)=>a.map((v,i)=>mix(v,b[i],s))
const timber=0x693c24,oak=0x945e32,cedar=0x4b3025,ink=0x272625,slate=0x324247,
 verdigris=0x2c5456,cinnabar=0xa7381d,parchment=0xedd59e,gilt=0xe3a246,stone=0x958267
const root=new T.Group()
root.name='山脚人家';scene.add(root)
const paper=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
paper.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 grainP;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n grainP=position;')
 s.fragmentShader=`varying vec3 grainP;
 float speck(vec2 p) {
   vec3 k=fract(vec3(p.xyx)*.1031);k+=dot(k,k.yzx+33.33);
   return fract((k.x+k.y)*k.z);
 }
 float dab(vec2 p) {
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(speck(i),speck(i+vec2(1,0)),f.x),mix(speck(i+vec2(0,1)),speck(i+1.),f.x),f.y);
 }
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 weave=grainP.xz+grainP.y*vec2(.26,.81);
 float ochre=dab(weave*vec2(.82,1.7));
 float split=dab(weave*vec2(2.1,10.)+ochre);
 float wash=dab(weave*vec2(18.,33.));
 diffuseColor.rgb*=.75+.24*ochre+.13*split+.13*wash;
 `)
}
// Sample actual rendered triangles, so even a narrow track can settle on
// the ground. Using the continuous height function would miss some ridges.
const tiles=new Map()
for(const node of land.terrain.children){
 const geo=node.geometry,{width:w,height:h,widthSegments:n,heightSegments:m}=geo.parameters
 if(w!==200||h!==200)continue
 const a=geo.attributes.position.array,i=Math.round(a[0]/200),j=Math.round(a[2]/200)
 tiles.set(i+32*j,{a,n,m})
}
function H(x,z){
 const i=floor(x/200),j=floor(z/200),tile=tiles.get(i+32*j)
 if(!tile)return land.height(x,z)
 const {a,n,m}=tile,dx=(x-i*200)*n/200,dz=(z-j*200)*m/200
 const u=dx-floor(dx),v=dz-floor(dz),d=(n+1)*3,id=1+3*floor(dx)+d*floor(dz)
 return u+v<1?a[id]*(1-u-v)+a[id+3]*u+a[id+d]*v:
   a[id+3+d]*(u+v-1)+a[id+d]*(1-u)+a[id+3]*(1-v)
}
function bank(x){
 let z=land.river(x)
 while(z>-215&&H(x,z)<0)z-=2
 for(let d=1;d>.01;d*=.5)z+=H(x,z)<0?-d:d
 return z
}
// Only clear trees actually rooted in buildings, fields or tracks. Map the
// handful of affected cells once; never query the forest in the frame loop.
const clearings=new Map(),cell=(x,z)=>floor(x/25)+256*floor(z/25)
// Walking is resolved against the same footprints that generated the
// meshes. Only a handful of surfaces in the current cell need a lookup.
const paths=new Map(),solids=new Map()
function indexArea(index,x,z,w,d,query){
 for(let i=floor((x-w)/25);i<=floor((x+w)/25);i++)
 for(let j=floor((z-d)/25);j<=floor((z+d)/25);j++){
   let list=index.get(i+j*256)
   if(!list)index.set(i+j*256,list=[])
   list.push(query)
 }
}
function footprint(index,w,d,h=true,u=0,v=0){
 const x=X+C*u+S*v,z=Z+C*v-S*u,c=C,s=S,r=w*.5,b=d*.5
 indexArea(index,x,z,abs(c)*r+abs(s)*b,abs(c)*b+abs(s)*r,(a,t)=>
   abs((a-x)*c-(t-z)*s)<=r&&abs((a-x)*s+(t-z)*c)<=b?h:null)
}
function floorAt(x,z){
 const candidates=paths.get(cell(x,z))
 let top=null
 if(candidates)for(const query of candidates){
   const h=query(x,z)
   if(h!=null&&(top==null||h>top))top=h
 }
 return top==null?null:max(H(x,z),top)
}
function blocked(x,z){
 const list=solids.get(cell(x,z))
 return !!list&&list.some(test=>test(x,z))
}
function clear(x,z,w,d=w,test=null){
 indexArea(clearings,x,z,w,d,test||((ox,oz)=>((ox-x)/w)**2+((oz-z)/d)**2<1))
}
// Leave a gap under the eaves. Use trees already thinned from the area,
// so these groves share the forest's needle brushes, wind and LODs.
const groves=new Map()
function grove(name,trees){
 if(!groves.has(name))groves.set(name,[])
 for(const [x,z,k] of trees){
   clear(x,z,1.9*k)
   groves.get(name).push([x,z,k])
 }
}
function thinForest(){
 for(const tree of scene.children){
   if(!tree.isInstancedMesh||!tree.userData.far||tree.userData.near===tree.userData.far)continue
   const a=tree.instanceMatrix.array,c=tree.instanceColor?.array
   let n=0
   for(let j=0;j<tree.count;j++){
     const x=a[j*16+12],z=a[j*16+14]
     if(clearings.get(cell(x,z))?.some(hit=>hit(x,z)))continue
     if(n!==j){
       a.copyWithin(n*16,j*16,j*16+16)
       if(c)c.copyWithin(n*3,j*3,j*3+3)
     }
     n++
   }
   if(n!==tree.count){
     const trunk=new T.Object3D()
     for(const [x,z,k] of groves.get(tree.name)||[]){
       if(n>=tree.count)break
       trunk.position.set(x,H(x,z),z)
       trunk.rotation.set(0,x*.78+z*.29,.09*sin(z),'YXZ')
       trunk.scale.setScalar(k);trunk.updateMatrix()
       tree.setMatrixAt(n,trunk.matrix)
       if(c){
         const shade=.91+.18*land.n(x*.17,z*.19)
         c.set([shade,shade,shade],3*n)
       }
       n++
     }
     tree.count=n;tree.instanceMatrix.needsUpdate=true
     if(c)tree.instanceColor.needsUpdate=true
   }
 }
 clearings.clear();groves.clear()
}
// One indexed mesh per area and viewing distance. A single tile or timber
// never costs a draw call. The underpainting remains at the widest scale.
const colors=new Map(),parts=[],moving=[],chimneys=[]
const batch=()=>({positions:[],colors:[],index:[]})
const layers=[batch(),batch(),batch()]
let buf=layers[0],X=0,Y=0,Z=0,C=1,S=0
function at(x,y,z,a=0){X=x;Y=y;Z=z;C=cos(a);S=sin(a)}
const home=()=>at(0,0,0)
function detail(fn,level=2){
 const was=buf;buf=layers[level];fn();buf=was
}
function vertex([x,y,z],c,k){
 let col=colors.get(c)
 if(!col)colors.set(c,col=new T.Color(c))
 buf.positions.push(X+C*x+S*z,Y+y,Z+C*z-S*x)
 buf.colors.push(k*col.r,k*col.g,k*col.b)
}
function quad(a,b,c,d,tint,k=1){
 const i=buf.positions.length/3
 vertex(a,tint,k);vertex(b,tint,k);vertex(c,tint,k);vertex(d,tint,k)
 buf.index.push(i,i+1,i+2,i,i+2,i+3)
}
function poly(p,tint,k=1){
 const i=buf.positions.length/3
 for(let j=0;j<p.length;j++){
   vertex(p[j],tint,k)
   if(j>=2)buf.index.push(i,i+j-1,i+j)
 }
}
function geometry(b){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(b.positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(b.colors,3))
 g.setIndex(b.index);g.computeVertexNormals();g.computeBoundingSphere()
 b.positions.length=b.colors.length=b.index.length=0
 return g
}
function install(g,name,level,animate=null){
 const mesh=new T.Mesh(g,paper)
 mesh.name=name;mesh.receiveShadow=true
 root.add(mesh)
 const item={mesh,level,animate}
 ;(animate?moving:parts).push(item)
 return mesh
}
function chapter(name,fn){
 home();fn();home()
 layers.forEach((b,level)=>{if(b.index.length)install(geometry(b),name,level)})
}
function box(x,y,z,w,h,d,col,g=1){
 const x0=x-w*.5,x1=x+w*.5,z0=z-d*.5,z1=z+d*.5,top=y+h
 const a=[x0,y,z1],b=[x1,y,z1],c=[x1,y,z0],e=[x0,y,z0]
 const A=[x0,top,z1],B=[x1,top,z1],D=[x1,top,z0],E=[x0,top,z0]
 quad(a,b,B,A,col,g);quad(b,c,D,B,col,g*.91)
 quad(c,e,E,D,col,g);quad(e,a,A,E,col,g*.91)
 quad(A,B,D,E,col,g*1.06);quad(e,c,b,a,col,g*.69)
}
function rod(a,b,r,col,tip=r,n=4){
 const [x,y,z]=b.map((p,i)=>p-a[i]),len=hypot(x,y,z)||1,h=hypot(x,z)
 const u=h?[z/h,0,-x/h]:[1,0,0],v=h?[-u[2]*y/len,-h/len,u[0]*y/len]:[0,0,1]
 const k=buf.positions.length/3
 for(let i=0;i<n;i++){
   const t=tau*(i+.5)/n,d=u.map((p,j)=>p*cos(t)+v[j]*sin(t))
   vertex(d.map((p,j)=>a[j]+p*r),col,.83)
   vertex(d.map((p,j)=>b[j]+p*tip),col,1)
   const f=k+i*2,g=k+(i+1)%n*2
   buf.index.push(f,g,g+1,f,g+1,f+1)
   if(i>1)buf.index.push(k,f,f-2,k+1,f-1,f+1)
 }
}
// Corners lift as the roof leaves its last purlin. Front and side hips
// converge on a ridge instead of two intersecting rectangular boards.
function roof(y,w,d,h,col=slate,turn=.44,cap=.55){
 const ridge=w*.5-d*cap*.5
 const edge=(s,t,u,q)=>{
   const e=abs(u)**4*turn
   return [s*u*mix(ridge,w*.5,q),y+h*(1-q)**1.54+e*(.51+.49*q),t*q*d*.5]
 }
 for(const t of both){
   for(const s of both){
     for(const u of [0,.73]){
       const v=u===0?.73:1
       for(const a of [0,.54]){
         const b=a?1:.54
         quad(edge(s,t,u,a),edge(s,t,v,a),edge(s,t,v,b),edge(s,t,u,b),col,R(.81,1.11))
       }
       const A=edge(s,t,u,1),B=edge(s,t,v,1)
       quad(A,B,[B[0],B[1]-.2,B[2]],[A[0],A[1]-.2,A[2]],cedar)
     }
   }
   for(const a of [0,.54]){
     const b=a?1:.54
     quad(edge(t,1,1,a),edge(t,-1,1,a),edge(t,-1,1,b),edge(t,1,1,b),col,.91)
   }
   detail(()=>{
     for(const s of both)for(const a of [0,.54]){
       rod(edge(t,s,1,a),edge(t,s,1,a?1:.54),.14,col)
     }
     rod([0,y+h,0],[t*ridge,y+h+.51*turn,0],.19,col)
     rod([t*(ridge-.04),y+h+.51*turn,0],[t*(ridge+.49),y+h+turn+.24,0],.18,col,.08)
   },1)
 }
}
function homeLot(x,z,w,d,angle=0,style=1,h=3.35,porch=false){
 const cs=cos(angle),sn=sin(angle)
 const corners=both.flatMap(s=>both.map(t=>H(x+(s*w*cs+t*d*sn)*.47,z+(t*d*cs-s*w*sn)*.47)))
 const y=max(...corners)+.22,low=min(...corners)
 if(low<-.2||y-low>3.4)return
 at(x,y,z,angle);clear(x,z,max(w*.78,d*.83)+1,max(d*.9,w*.48)+1)
 footprint(solids,w+.76,d+.8)
 const wall=[0xb78852,0xe1be80,0xf5e2b7][style]
 const tile=[0x9d703d,pick([slate,verdigris,0x534b40]),0x303c41][style]
 const stain=R(.8,1.1)
 if([-1131,-1037,-839,-155,-66,-57,-35,734,930,1031].includes(x)){
   const u=w*.245,v=-d*.198
   box(u,h-.3,v,.53,d*.32+.96,.51,0x915931)
   box(u,h+d*.32+.51,v,.71,.22,.65,0x6a4730)
   chimneys.push([X+C*u+S*v,Z+C*v-S*u,Y+h+d*.32+.44,10+.38*(abs(z)%21)])
 }
 box(0,low-y-1,0,w+.44,y-low+1,d+.44,stone,.83)
 if(porch)box(0,-.24,0,w+.58,.24,d+1.16,0xbca47d)
 box(0,.01,0,w,h,d,wall,stain)
 box(0,h-.46,0,w+.17,.48,d+.24,timber,.75)
 roof(h,w+1.76,d+1.68,d*.34,tile,style?.35:.14,style?.65:.33)
 detail(()=>{
   for(const s of both){
     box(0,0,s*(d*.5+.04),w*.17,2.35,.12,cedar)
     for(const j of both){
       box(j*.5*w,.04,s*d*.5,.21,h,.22,timber)
       box(j*.29*w,.97,s*(d*.5+.04),w*.21,1.31,.09,ink)
     }
   }
 },1)
 detail(()=>{
   for(const s of both){
     for(const j of [-2,-1,1,2])box(j*w*.165,0,s*(d*.5+.42),.15,h,.15,timber)
     box(0,.82,s*(d*.5+.15),w,.16,.17,oak)
     box(0,-.17,s*(d*.5+.36),w*.25,.3,.73,stone)
   }
 })
 home()
}

// A paddy is a stack of level water surfaces, each bounded by two contours.
// Clip the hillside triangles themselves; there is no painted terrain decal.
function cut(points,axis,limit,side){
 const out=[]
 let last=points[points.length-1]
 for(const p of points){
   const a=side*(last[axis]-limit),b=side*(p[axis]-limit)
   if(a*b<0)out.push(blend(last,p,a/(a-b)))
   if(b>=0)out.push(p)
   last=p
 }
 return out
}
const harvest=[0xb99136,0xd5aa47,0xc59a37,0xe3b754,0xa7944b,0x9a9740,0xa79643]
const wet=[0x7f9d85,0x90a88b,0x659389,0x688579,0x89974e,0x99a960]
function terraces(x,z,w,d,rise,lo,hi,palette=harvest){
 const extent=(a,b)=>((a-x)/w)**2+((b-z)/d)**2+.31*land.n(a/8,b/9)
 clear(x,z,w*1.16,d*1.16,(a,b)=>extent(a,b)<1.13&&H(a,b)>=lo-.38&&H(a,b)<hi+.43)
 const step=abs(x)<500&&abs(z)<162?1.5625:3.125
 const knot=(a,b)=>[a,H(a,b),b,extent(a,b)]
 indexArea(paths,x,z,w*1.16,d*1.16,(a,b)=>{
   const h=H(a,b)
   return h<lo||h>=hi||extent(a,b)>1?null:lo+.065+(1+floor((h-lo)/rise))*rise
 })
 const tints=Array.from({length:ceil((hi-lo)/rise)+1},()=>pick(palette))
 function field(triangle){
   let p=cut(triangle,3,1,-1)
   if(p.length<3)return
   const hs=p.map(v=>v[1])
   const first=max(0,floor((min(...hs)-lo)/rise)),last=min(tints.length-1,floor((max(...hs)-lo)/rise))
   for(let i=first;i<=last;i++){
     const base=lo+i*rise,level=base+rise+.065
     if(base>=hi)continue
     const pts=cut(cut(p,1,base,1),1,base+rise,-1)
     if(pts.length<3)continue
     const top=pts.map(v=>[v[0],level,v[2]])
     poly(top,tints[i],.98+.13*land.n(top[0][0]*.22,top[0][2]*.31))
     for(let j=0;j<pts.length;j++){
       const k=(j+1)%pts.length,a=pts[j],b=pts[k],A=top[j],B=top[k]
       if(!(abs(a[1]-base)+abs(b[1]-base)<.0001||a[3]+b[3]>1.9999))continue
       quad([a[0],a[1]-.08,a[2]],[b[0],b[1]-.08,b[2]],B,A,0x775125,R(.63,1.13))
       detail(()=>{
         const L=hypot(a[0]-b[0],a[2]-b[2])
         if(L<.05)return
         const lip=.21+.07*sin(a[0]*.74+a[2]*.33)
         const u=lip*(b[2]-a[2])/L,v=lip*(a[0]-b[0])/L
         quad([a[0]-u,level+.06,a[2]-v],[a[0]+u,level+.06,a[2]+v],
           [b[0]+u,level+.06,b[2]+v],[b[0]-u,level+.06,b[2]-v],palette===wet?0xa5a052:0xe3b969)
       },1)
     }
   }
 }
 for(let a=floor((x-1.14*w)/step)*step;a<x+1.14*w;a+=step)
 for(let b=floor((z-1.14*d)/step)*step;b<z+1.14*d;b+=step){
   const A=knot(a,b),B=knot(a+step,b),D=knot(a,b+step)
   field([A,D,B]);field([B,D,knot(a+step,b+step)])
 }
}
// Flatter ground is worked in long, irregular strips. Field boundaries share
// their survey points. Furrows run along the long axis of each small plot.
function strips(x,z,columns,rows,dx,dz,angle,palette=harvest,plot=null){
 const cs=cos(angle),sn=sin(angle)
 const vertices=Array.from({length:rows+1},(_,j)=>Array.from({length:columns+1},(_,i)=>{
   const u=dx*(i-columns*.5+R(-.12,.12)+.32*sin(j*.85))
   const v=dz*(j-rows*.5+R(-.16,.16)+.51*sin(i*.8))
   return [x+cs*u+sn*v,z+cs*v-sn*u]
 }))
 for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
   if((!i||i===columns-1)&&R()<.27)continue
   const A=vertices[j][i],B=vertices[j][i+1],D=vertices[j+1][i],E=vertices[j+1][i+1]
   const crop=pick(palette),grain=R(.84,1.06)
   const pt=(u,v,h=.12)=>{
     // Both plots meeting a bank follow the same undulation.
     const px=mix(mix(A[0],B[0],u),mix(D[0],E[0],u),v)
     const pz=mix(mix(A[1],B[1],u),mix(D[1],E[1],u),v)
     const a=px+.91*sin(pz*.28+px*.033)
     const b=pz+.85*sin(px*.24+pz*.13)
     return [a,H(a,b)+h,b]
   }
   if([[0,0],[0,1],[1,0],[1,1],[.5,.5]].some(([u,v])=>pt(u,v)[1]<.47))continue
   const c=pt(.5,.5)
   if(plot)plot(i,j,pt)
   clear(c[0],c[2],dx*.84+.9,dz*.93+.85)
   const n=ceil(dx/2.6),m=ceil(dz/2.6)
   for(let k=0;k<n;k++)for(let l=0;l<m;l++){
     const ul=.02+.96*k/n,ur=.02+.96*(k+1)/n,va=.04+.92*l/m,vb=.04+.92*(l+1)/m
     const mottled=grain*R(.93,1.07)*(.96+.16*sin(2*j+.71*l-c[0]*.18+.6*k))
     quad(pt(ul,va),pt(ul,vb),pt(ur,vb),pt(ur,va),crop,mottled)
     if(l===0){
       const colour=wet===palette?0x67702f:0x8a7435
       quad(pt(ul,0,.135),pt(ul,.053,.215),pt(ur,.053,.215),pt(ur,0,.135),colour,mottled)
       quad(pt(ul,.053,.215),pt(ul,.085),pt(ur,.085),pt(ur,.053,.215),0xd5ac5c,mottled)
     }
     if(k===0)quad(pt(.007,va,.119),pt(.007,vb,.119),pt(.041,vb,.23),pt(.041,va,.23),0x797339,mottled)
   }
   detail(()=>{
     for(let k=0;k<n;k++){
       const u=.03+.94*k/n,t=.03+.94*(k+1)/n
       for(let v=.12;v<.92;v+=.88/dz){
         const w=v+.22/dz
         if(sin(11*v+c[0]+k*.62)>.67)continue
         quad(pt(u,v,.155),pt(u,w,.21),pt(t,w,.21),pt(t,v,.155),crop,grain*.66)
       }
     }
   })
 }
}
// Piecewise cubic path sampled by distance. A traveller and the ruts under
// their feet use the same arc-length parametrization on the same surface.
function trail(knots,width=2,tint=0xd6b076){
 const curve=new T.CatmullRomCurve3(knots.map(([x,z])=>new T.Vector3(x,0,z)))
 const length=curve.getLength(),n=ceil(length/1.48),pts=[]
 let prev
 for(let i=0;i<=n;i++){
   const u=i/n,p=curve.getPointAt(u),a=curve.getTangentAt(u),h=H(p.x,p.z)
   const w=width*(.86+.13*sin(13*u)+.09*land.n(p.x*.2,p.z*.2))*(.24+.76*land.ramp(0,5,min(i,n-i)))
   pts.push([p.x,h+.12,p.z,atan2(a.x,a.z)])
   const side=(s,rise)=>{
     const x=p.x+a.z*w*s,z=p.z-a.x*w*s
     return [x,H(x,z)+rise,z]
   }
   const span=[side(-.64,.06),side(-.38,.09),side(.38,.09),side(.64,.06)]
   if(prev&&h>.08){
     for(let s=0;s<3;s++)quad(prev[s],prev[s+1],span[s+1],span[s],tint,s===1?R(.87,1.07):R(.6,.79))
   }
   prev=span
   if(i%2===0)clear(p.x,p.z,w*.7+1.46)
 }
 return {length,sample(s){
   const a=max(0,min(n-.00001,s*n)),i=floor(a),f=a-i
   const [x,y,z]=blend(pts[i],pts[i+1],f)
   const u=pts[max(0,i-1)],v=pts[min(i+2,n)]
   return [x,y,z,atan2(v[0]-u[0],v[2]-u[2])]
 }}
}
function pagoda(x,z,tiers,radius,storey,angle=0){
 const y=max(...both.flatMap(s=>both.map(t=>H(x+s*radius*.51,z+t*radius*.51))))+.72
 at(x,y,z,angle)
 clear(x,z,1.47*radius)
 footprint(solids,radius*1.29,radius*1.29)
 footprint(paths,radius*1.73,radius*1.73,y)
 const N=8,p=(i,r,y)=>[r*sin(tau*(i-.5)/N),y,r*cos(tau*(i-.5)/N)]
 function drum(a,h,r,q,col,shade=1){
   for(let i=0;i<N;i++)quad(p(i,r,a),p(i+1,r,a),p(i+1,q,h),p(i,q,h),col,shade)
 }
 drum(-11,0,radius*1.38,radius*1.05,stone,.8)
 poly(Array.from({length:N},(_,i)=>p(i,radius*1.05,0)),stone)
 drum(-.57,0,radius*1.09,radius*1.09,0xac9369)
 for(let j=0;j<tiers;j++){
   const base=j*storey,eave=base+storey*.68,r=radius*(1-.36*j/tiers)
   drum(base,eave,r*.59,r*.58,0xe1b97c)
   drum(eave-.61,eave,r*.6,r*.77,cinnabar)
   for(let i=0;i<N;i++){
     const A=p(i,r,eave+.5),M=p(i+.5,r*.93,eave),B=p(i+1,r,eave+.5)
     const a=p(i,r*.52,base+storey),m=p(i+.5,r*.48,base+storey),b=p(i+1,r*.52,base+storey)
     quad(A,M,m,a,slate);quad(M,B,b,m,slate)
     detail(()=>{
       const point=(u,h)=>blend(p(i,r*.607,h),p(i+1,r*.607,h),u)
       quad(point(.31,base+.08),point(.69,base+.08),point(.69,eave-.76),point(.31,eave-.76),cedar)
       rod(p(i,r*.596,base),p(i,r*.596,eave),.16,cinnabar)
       rod(a,A,.117,0x424349)
       rod(A,p(i,r*1.07,eave+.88),.124,slate,.036)
     },1)
   }
 }
 const y0=tiers*storey,r=radius*.35
 drum(y0-.07,y0+r,r,.21,slate)
 rod([0,y0+r-.1,0],[0,y0+r+3.62,0],.22,cedar,.075)
 for(let j=0;j<5;j++)drum(y0+r+.2+j*.48,y0+r+.48+j*.48,.82-j*.096,.48-j*.071,gilt)
 home()
}

function actor(name,draw,pose,level=1){
 const prev=buf
 home();buf=batch();draw()
 const mesh=install(geometry(buf),name,level,pose)
 pose(mesh,0)
 buf=prev
 return mesh
}
function wheel(x,r){
 const z=bank(x)+2.35,y=r-.42
 clear(x,z-3,1.6*r,r+2)
 at(x,y,z)
 footprint(solids,2.12*r,3.22)
 for(const s of both){
   for(const a of both)rod([a*2.65,-y-1.55,s*1.15],[0,.15,s*1.15],.31,timber,.22)
   box(0,-.41,s*1.15,2.7,.36,.45,oak)
   box(0,-1.7,s*1.15,3.74,.25,.35,timber)
 }
 box(0,-.22,0,.44,.44,3.81,cedar)
 box(-r*.24,r*.57,-1.77,r*1.95,.28,.86,oak)
 for(const s of both)box(-r*.24,r*.63,-1.77+s*.42,r*1.95,.34,.13,timber)
 for(const a of [-1,.59]){
   const u=a*r
   box(u,-r-.5,-1.77,.38,r*1.57+.58,.38,cedar)
   rod([u-1,r*.57,-1.76],[u,r*.57-1,-1.76],.17,timber)
 }
 // Wooden wheel with two rim hoops, paddles and small skewed bamboo scoops.
 actor('筒车',()=>{
   const count=22,p=(i,R,z)=>[R*sin(tau*i/count),R*cos(tau*i/count),z]
   for(let i=0;i<count;i++){
     const k=i%2===0
     for(const s of both){
       const depth=s*.64
       rod(p(i,r*.88,depth),p(i+1,r*.88,depth),.13,timber)
       rod(p(i,r,depth),p(i+1,r,depth),.105,oak)
       rod(p(i+.28,.36,s*.45),p(i,r,depth),.091,k?oak:cedar,.063)
     }
     quad(p(i,r*.74,-.58),p(i,r*.74,.58),p(i+.1,r,.58),p(i+.1,r,-.58),oak)
     rod(p(i+.02,r*.81,-.44),p(i+.28,r*1.02,-.98),.16,0xc58c44,.17,6)
   }
   rod([0,0,-1],[0,0,1],.62,cedar)
 },(m,t)=>{m.position.set(x,y,z);m.rotation.z=t*.23})
}
function sampan(x,z,yaw){
 actor('泊舟',()=>{
   const p=(u,s,up)=>{
     const taper=1-.86*u**4
     return [3.6*u*(up?1:.91),(up?.41:-.22)+.42*u**4,s*taper*(up?.72:.49)]
   }
   for(let i=0;i<10;i++){
     const u=i*.2-1,v=u+.2
     quad(p(u,1,0),p(v,1,0),p(v,-1,0),p(u,-1,0),cedar)
     for(const s of both){
       quad(p(u,s,0),p(v,s,0),p(v,s,1),p(u,s,1),timber,R(.91,1.18))
       rod(p(u,s,1),p(v,s,1),.062,oak)
     }
   }
   for(let i=-1;i<=1;i++)box(i*1.42,.28,0,.41,.11,1.31,oak)
   rod([-3.09,.45,-.55],[1.89,.55,.66],.052,0xca9857)
 },(m,t)=>{
   m.position.set(x,.042*sin(t*1.69+x),z)
   m.rotation.set(.061*sin(t*1.3+z),yaw+.016*cos(t*.51),.025*cos(t*1.09+x),'YXZ')
 })
}
function fisher(x,z,h){
 // All four ribs meet at the moving lever. Its shoreward end dips as
 // the net comes out of the current; the rack and rope stay on the dock.
 const pivot=[1.55,.87,.41],dx=4.28,dz=3.65,tip=[dx,1.23,dz]
 const axis=new T.Vector3(-dz,0,dx).normalize()
 at(x,h,z)
 rod([pivot[0],-3,pivot[2]],pivot,.151,timber)
 for(const s of both){
   const leg=[s*.21+.52,.03,-.4+s*.18]
   rod(leg,[s*.15+.54,.81,-.45],.09,0x473024,.12,6)
   box(leg[0],0,leg[2],.17,.083,.28,ink)
 }
 rod([.54,.56,-.4],[.73,1.28,-.31],.321,0x984021,.224,7)
 rod([.73,1.26,-.31],[.81,1.57,-.23],.112,0xa45d36,.116,7)
 oval(.81,1.44,-.23,.128,.179,.139,0xbf774d,8)
 oval(.766,1.5,-.27,.137,.136,.148,0x32231b,7)
 oval(.906,1.43,-.146,.041,.043,.039,0xbc7044,5)
 oval(.768,1.435,-.128,.027,.05,.029,0xc68153,5)
 rod([.78,1.55,-.21],[.73,1.79,-.26],.492,0xc99346,.067,14)
 for(let i=0;i<13;i++){
   const t=i*tau/13
   rod([.78+.489*cos(t),1.559,-.21+.489*sin(t)],[.73,1.78,-.26],.01,0xeac063,.006,3)
 }
 footprint(solids,.96,.74,true,.67,-.48)
 for(const [u,v] of [[-1.08,.52],[-1.13,-.39],[-.47,.16]]){
   rod([u,.02,v],[u,.57,v],.231,0xac733e,.34,9)
   detail(()=>{
     for(let j=0;j<4;j++)rod([u,.11+j*.13,v],[u,.14+j*.13,v],.254+j*.03,timber,.27+j*.03,8)
   })
 }
 const joints=[],inverse=new T.Quaternion(),vertical=new T.Vector3(0,1,0)
 const shoulder=new T.Vector3(),wrist=new T.Vector3(),elbow=new T.Vector3(),axisArm=new T.Vector3()
 function connect(part,a,b){
   axisArm.subVectors(b,a)
   part.position.copy(a);part.scale.y=axisArm.length()
   part.quaternion.setFromUnitVectors(vertical,axisArm.normalize())
 }
 const center=new T.Vector3(...pivot),blade=new T.Vector3(...tip)
 const armature=actor('扳罾',()=>{
   rod(tip,tip.map(a=>-a*.153),.054,oak,.11,6)
   const net=(u,v)=>[dx+u*1.95,-h-1.29+.39*(u*u+v*v),dz+v*1.95]
   for(const s of both)for(const t of both){
     const edge=net(s,t),knee=blend(tip,edge,.49)
     knee[1]+=.97
     rod(tip,knee,.064,oak,.049)
     rod(knee,edge,.049,oak,.018)
   }
   for(let i=-7;i<=7;i++)for(let j=-2;j<2;j++)for(const s of both){
     const v=k=>s<0?net(i/7,k):net(k,i/7)
     const w=abs(i)===7?.027:.01
     rod(v(j*.5),v((j+1)*.5),w,0x755739,w,3)
   }
 },(m,t)=>{
   const a=.31*land.ramp(.22,.93,sin(t*.41+1))+.009*sin(1.64*t)
   m.position.set(x+pivot[0],h+pivot[1],z+pivot[2])
   m.quaternion.setFromAxisAngle(axis,a)
   inverse.copy(m.quaternion).invert()
   for(const [s,upper,lower] of joints){
     shoulder.set(.73+s*.16,1.22,-.31-s*.19).sub(center).applyQuaternion(inverse)
     wrist.copy(blade).multiplyScalar(s<0?-.098:-.052)
     elbow.copy(shoulder).lerp(wrist,.49);elbow.y-=.11;elbow.z-=s*.07
     connect(upper,shoulder,elbow);connect(lower,elbow,wrist)
   }
 })
 const segment=fn=>{
   const prev=buf;buf=batch();fn()
   const piece=new T.Mesh(geometry(buf),paper)
   armature.add(piece);buf=prev
   return piece
 }
 for(const s of both){
   const upper=segment(()=>rod([0,-.1,0],[0,1.12,0],.136,0x9c4326,.116,6))
   const lower=segment(()=>{
     rod([0,-.1,0],[0,.91,0],.113,0x9c4326,.097,6)
     oval(0,.96,0,.084,.21,.079,0xc68b5e,6)
   })
   joints.push([s,upper,lower])
 }
}

function landing(x,kind=1){
 const z=bank(x),shore=max(.78,H(x,z-3.78)+.15),top=min(1.21,shore)
 at(x,top,z);clear(x,z-4,6.4,8.5)
 for(let i=-7;i<=9;i++){
   const y=i<0?max(0,(shore-top)*-i/7):0
   footprint(paths,3.8,.5,top+y,0,i*.488)
   box(0,y-.18,i*.488,3.91+R(-.16,.08),.18,.462,oak,R(.63,1.12))
   if(i%4===0)for(const s of both)box(s*1.69,-4,i*.488,.19,4+R(.19,.7),.19,cedar)
 }
 for(const s of both)box(s*1.19,-.38,.52,.29,.23,8.33,cedar)
 if(x===-58)fisher(x,z,top)
 else if(kind){
   // A cantilevered dip net. Four bent reeds hold up a woven shallow bowl.
   const base=[1.55,.81,.39],tip=[5.72,2,4.15]
   rod([1.55,-4,.39],base,.15,timber)
   rod(blend(base,tip,-.39),tip,.104,oak,.065)
   detail(()=>{
     const net=(u,v)=>[5.72+1.94*u,-top-.22+.43*(u*u+v*v),4.15+1.94*v]
     for(const s of both)for(const t of both){
       const corner=net(s,t),joint=blend(tip,corner,.54)
       joint[1]+=.86
       rod(tip,joint,.042,oak,.034)
       rod(joint,corner,.034,oak,.019)
     }
     for(let j=-5;j<=5;j++)for(const s of both){
       const thread=(u,v)=>s===1?net(v,u):net(u,v)
       for(let i=-2;i<2;i++)rod(thread(i/2,j/5),thread((i+1)/2,j/5),j%5?.008:.018,0x87744b,.008,3)
     }
   })
 }
 home()
 const back=z-6.86
 steps(x,z-3.56,x,back,9,shore,H(x,back)+.15,2.66,.51)
 sampan(x-3.12,z+3.34,-1.49)
 return {x,z,top}
}
// Cloth, pack and limbs are separate jointed shapes, even though at the
// beginning of the scroll a walker is only a point of red on a path.
function carrier(road,phase,scale=1){
 const legs=[],cloth=pick([0x963c26,0x773021,0x46656b,0xa65f2e]),speed=R(.8,1.13)
 const mesh=actor('行脚',()=>{
   rod([0,.56,0],[0,1.31,.086],.31,cloth,.235,7)
   rod([0,1.31,.086],[0,1.64,.126],.16,0xad6432,.17,6)
   rod([0,1.57,.102],[0,1.79,.07],.42,0xc7974d,.055,8)
   rod([0,.85,0],[0,.94,.04],.278,cedar,.27,7)
   for(const s of both){
     rod([s*.18,1.29,.08],[s*.32,.98,.18],.13,cloth,.102)
     rod([s*.32,.98,.18],[s*.22,1.17,.33],.102,cloth,.064)
   }
   rod([0,.72,-.27],[0,1.46,-.27],.25,0xb3874a,.33,6)
   rod([0,1.18,-.27],[0,1.24,-.27],.32,timber,.32,6)
 },(m,t)=>{
   const u=(phase+t*speed/road.length)%2,back=u>1
   const [x,y,z,a]=road.sample(back?2-u:u)
   const gait=(phase*74+t*5.52)*speed
   m.position.set(x,y+.037*sin(2*gait),z)
   m.scale.setScalar(scale);m.rotation.y=a+(back?PI:0)
   for(const leg of legs)leg.rotation.x=.46*leg.userData.side*sin(gait)
 })
 for(const s of both){
   const prev=buf;buf=batch()
   rod([0,0,0],[0,-.64,0],.111,0x432d23,.074,5)
   box(0,-.67,.044,.146,.09,.25,ink)
   const leg=new T.Mesh(geometry(buf),paper)
   leg.position.set(s*.115,.65,0);leg.userData.side=s
   legs.push(leg);mesh.add(leg);buf=prev
 }
}
// Coarse rocks are interrupted brush marks along the wet margins; the much
// finer split reeds and seed heads appear only as the observer gets closer.
function rushes(x,z,k,color){
 const y=H(x,z)
 at(x,y-.17,z,R(0,tau))
 for(let i=0;i<9;i++){
   const a=2.41*i,w=.093*k,h=R(.76,1.63)*k,r=R(.25,.91)*k
   const v=(d,q,t)=>[cos(a)*r*d+sin(a)*q*w,h*t,sin(a)*r*d-cos(a)*q*w]
   const root=v(.22,-1,0),back=v(.22,1,0),left=v(.65,-.61,.68),right=v(.65,.61,.68)
   quad(root,left,right,back,color,R(.57,.91))
   poly([left,v(1,0,1),right],color,R(.87,1.46))
   if(i%3===0)detail(()=>{
     const mid=v(.6,0,.64),tip=v(.91,0,1.29)
     rod(mid,tip,.021,0xcfaa6c,.012,3)
     rod(tip,v(1.2,0,1.5),.066,parchment,.009,4)
   })
 }
 home()
}
function shingle(x,z,k,c){
 at(x,H(x,z)-.076,z,R(-.71,.74))
 const points=[]
 for(let i=0;i<7;i++){
   const a=i*tau/7
   const r=R(.68,1.19)*k
   points.push([r*cos(a)*1.53,R(.21,.72)*k,r*sin(a)])
 }
 const top=[.12*k,k*.79,-k*.31]
 for(let i=0;i<7;i++){
   const a=points[i],b=points[(i+1)%7]
   poly([a,b,top],c,R(.9,1.18))
   quad(a,b,[b[0],-k*.67,b[2]],[a[0],-k*.67,a[2]],c,.76)
 }
 home()
}
function stoneBank(from,to,interval=1.22){
 for(let x=from;x<=to;x+=R(.68,1.54)*interval){
   const z=bank(x),chance=land.n(x*.092,z*.36)
   if(chance<-.48)continue
   const u=z+R(-1.38,1.07)
   const k=R(.32,1.06)+.34*chance
   const c=pick([0x726752,0x5f5a48,0x8f7b5d,0x494b44,0x767662])
   shingle(x,u,k,c)
   if(R()>.32)detail(()=>{
     const hue=pick([0x898047,0x758047,0xa57b3f,0x68704c])
     for(let j=0;j<5;j++)rushes(x+R(-1,1),z+R(-2.6,-.57),R(.47,1.12),hue)
   },1)
 }
}
function hallTerrace(x,y,z,w,d,h,angle=0){
 clear(x,z,w*.7,d*.91)
 at(x,y,z,angle)
 footprint(paths,w+2.8,d+3.1,y)
 footprint(solids,w*.88,d*.87)
 // The retaining walls have to reach the downhill toe, not just the
 // centre of the courtyard. Survey both long edges and the short returns.
 const base=foundation(w+2.8,d+3.1)
 box(0,-base,0,w+2.8,base-.23,d+3.1,0x594f44)
 detail(()=>{
   // Stagger the stones across a course and darken the damp lower rows.
   for(let top=-.39,row=0;top> -base;row++){
     const bottom=max(-base,top-.55-.12*sin(row*1.41+x))
     for(const s of both)for(const face of [true,false]){
       const radius=face?w*.5+1.4:d*.5+1.55
       const edge=face?d*.5+1.58:w*.5+1.43
       const p=(u,v)=>face?[u,v,s*edge]:[s*edge,v,u]
       for(let u=-radius;u<radius-.02;){
         const grain=land.n(x+u,z+row)
         let v=min(radius,u+1.61+.61*grain-(u===-radius&&row%2?.7:0))
         if(radius-v<.41)v=radius
         quad(p(u,bottom),p(v-.028,bottom),p(v-.028,top-.024),p(u,top-.024),
           grain>.43?0x978771:0x867a61,.96+.13*grain+.035*top)
         u=v
       }
     }
     top=bottom
   }
   // Leave the side landings open where the stairs meet the courtyard.
   for(const s of both){
     const edge=s*(d*.5+1.38)
     for(let j=-3;j<=3;j++){
       box(j*(w+2.4)/6,0,edge,.22,.89,.22,0xc3ac86)
       box(j*(w+2.4)/6,.89,edge,.26,.09,.26,0x8c7756)
     }
     for(const a of [.16,.67])box(0,a,edge,w+2.4,.12,.15,0xab9571)
   }
 },1)
 box(0,-.39,0,w+3,.39,d+3.3,0xb49c75)
 box(0,0,0,w*.81,h,d*.77,0xcc8a52)
 for(const s of both){
   box(0,h-.83,s*d*.46,w+.13,.68,.3,cinnabar)
   box(0,h-.29,s*d*.48,w+.71,.32,.51,timber)
   for(let j=-3;j<=3;j++)box(j*w*.15,.02,s*d*.448,.31,h,.32,cinnabar)
   detail(()=>{
     for(let j=-2;j<=2;j++){
       box(j*w*.15,.45,s*d*.4,w*.11,h-1.56,.43,cedar)
       box(j*w*.15,.79,s*(d*.4+.24),w*.091,h-2.14,.09,0x875131)
     }
     for(let j=-3;j<=3;j++){
       box(j*w*.15,h-.81,s*d*.47,.63,.24,1.01,0xcd7442)
       box(j*w*.15,h-.61,s*d*.49,1.1,.18,.73,0x50564a)
     }
   },1)
 }
 roof(h,w+2.4,d+2.48,d*.37,verdigris,.61,.74)
 home()
}
function foundation(w,d){
 let low=Y
 const sample=(u,v)=>{low=min(low,H(X+u*C+v*S,Z+v*C-u*S))}
 const nx=ceil(w/1.42),nz=ceil(d/1.42)
 for(const s of both){
   for(let i=0;i<=nx;i++)sample((i/nx-.5)*w,s*d*.5)
   for(let i=1;i<nz;i++)sample(s*w*.5,(i/nz-.5)*d)
 }
 return Y-low+.53
}
function steps(x,z,ax,az,n,y0,y1,width,k){
 const len=hypot(ax-x,az-z),a=atan2(ax-x,az-z)
 for(let i=0;i<n;i++){
   const u=(i+.5)/n
   const tx=mix(x,ax,u),tz=mix(z,az,u)
   const y=max(mix(y0,y1,u),H(tx,tz)+.21)
   at(tx,y,tz,a)
   footprint(paths,width,len/n+.042,y)
   const depth=k??foundation(width,len/n+.042)
   box(0,-depth,0,width,depth,len/n+.042,stone,R(.85,1.17))
   if(k==null)clear(tx,tz,width*.52+.83)
   detail(()=>{
     const rim=k??.2
     for(const s of both)box((width*.5-.1)*s,-rim,0,.23,rim+.15,len/n+.041,0xb6a991)
   },1)
 }
 home()
}
function monastery(){
 // Keep the monastery on the broad western shoulder. The stair turns
 // along the contour before descending through the gate to the fields.
 pagoda(-188,-14,6,6.23,3.7,.13)
 hallTerrace(-205,29.3,-11,11,5.37,3.83,.12)
 hallTerrace(-173,25.7,-6.5,8.6,4.6,3.34,-.15)
 hallTerrace(-188,22,-2,13,5.6,4.21,.04)
 steps(-180.3,-1.3,-171,.7,19,22,15.57,1.98)
 steps(-171,.7,-160.4,3.6,21,15.57,14.43,1.98)
 hallTerrace(-156,14.41,5,6.7,3.56,2.84,-.24)
 steps(-151.8,6.25,-146,13,21,14.4,5.92,1.74)
 grove('苍松',[[-216,-7,1.39],[-198,-1,1.31],[-177,-12,1.41],[-164,1,1.06],[-181,5,.94]])
 grove('虬松',[[-211,-3,1.17],[-207,2,.79],[-184,4,1.27],[-178,2.3,.76],[-168,6,1.13],[-153,.6,.94]])
 grove('崖松',[[-214,6,1.4],[-201,1,1.09],[-197,5,.87],[-182,-7,.94],[-173,4,.69],[-163,7,.77]])
 grove('黄栌',[[-203,-3,1.12],[-194,4,.74],[-175,5,.9],[-149,17,.73]])
}
function outfall(){
 const channel=window.ShanChannel
 if(!channel)return
 // The old line of willows ran the full length of both tiny spits.
 // Keep an opening to the mill as seen from the bow. Root shorter reeds
 // along the actual water's edge downstream of the last rock section.
 clear(-103,28,32,16,(x,z)=>{
   if(z<14||z>43)return false
   const d=abs(x-channel.axis(z))-channel.width(z)
   return d<8||d<19&&(H(x,z)<2.2||land.n(x*.21,z*.3)>-.13)
 })
 grove('岸柳',[[-83.1,22.6,.76],[-119.6,36.1,.84],[-118.9,25,.65]])
 grove('山丛',[[-85.1,26,.46],[-83.7,24.2,.31],[-85,30.9,.42],[-85.61,31.4,.25],[-117,38.3,.53],[-121.1,37.1,.42]])
 detail(()=>{
   // Break up the pointed sandbar with small, partly buried, water-worn
   // stones. The opening under the wheel remains free of reeds.
   for(let x=-85.7;x<-81;x+=R(.24,.67)){
     const z=bank(x)
     if(z<20||z>35)continue
     for(let i=0;i<3;i++){
       const u=x+R(-.32,.32),v=z+R(-.93,.39)
       const color=pick([0x635e4a,0x656656,0x808169,0x746551])
       shingle(u,v,R(.21,.76),color)
       if(i===1)rushes(u,v-.75,R(.32,.84),0xa08246)
     }
   }
   for(const s of both)for(let z=17.5;z<(s>0?33.5:39);z+=R(.29,.74)){
     const clump=land.n(z*.51,112+s)+(s>0?.17:0)
     if(clump<-.23)continue
     const centre=channel.axis(z),w=channel.width(z)
     let d=1.28
     while(d<5&&H(centre+s*(w+d),z)<.12)d+=.18
     if(d>=5)continue
     const x=centre+s*(w+d+R(0,.64))
     const hue=pick([0x85904c,0x8a8038,0x9f8140,0xb49749,0x637544])
     rushes(x,z,R(.44,.89)+clump*.52,hue)
     if(clump>.28)rushes(x+s*.43,z+.22,R(.59,1.16),hue)
     if(clump<.13)shingle(x-.27*s,z,R(.25,.7),0x606352)
   }
 },1)
}

chapter('古刹与山田',()=>{
 monastery()
 terraces(-190,16,23,11,.82,5.76,11.35)
 terraces(-157,13.6,9.5,6.6,.72,6.4,10.14,wet)
 homeLot(-155,23,7.9,5.1,.24,1,3.61,true)
 homeLot(-141,17.7,6.91,4.24,-.26,1,3.35,true)
 // Only follow the main bank. Over the confluence a northward shore
 // search can cross the whole inlet and place stones on a distant cliff.
 stoneBank(-186,-124)
 landing(-145,0)
 strips(-46,-29,4,3,10.46,7.06,-.087)
 const road=trail([[-145,34],[-147,30],[-146,24],[-147,20],[-146,13]],1.52)
 carrier(road,.23);carrier(road,.29,.94)
 outfall()
})
// Later villages keep their own original palette and planting, independent
// of the number of stones and terraces on the new reach.
seed=821598671
chapter('江畔磨坊',()=>{
 for(const [x,z,w,d,a] of [[-54,-13,8,5.5,-.18],[-65,3,9,6.21,.14],[-57,-5,6.8,4.2,.133],[-66,-7,8,6.3,-.09],[-51,8,7,5,.27],[-42,3,7.1,5,-.11],[-46,-8,8.48,6.22,-.23],[-34,-6,6.2,4.87,.16],[-35,13,6.48,5,.27],[-23,10,8,5,.29],[-22,1,7,6,.26]]){
   homeLot(x,z,w,d,a,R()<.25?0:1,R(2.47,3.81),true)
 }
 stoneBank(-71,-62)
 stoneBank(-50,-11)
 wheel(-76,5.09)
 landing(-58)
 const road=trail([[-73,14],[-66,11],[-60,15],[-52,14],[-43,11],[-38,7],[-32,4],[-29,-6],[-18,-12],[-7,-10]],1.89)
 carrier(road,.61);carrier(road,.27)
})
seed=22021723
chapter('桑畦',()=>{
 strips(206,42,3,3,14.2,8.2,-.11,wet)
 terraces(250,89,22,12,.58,1.17,3.82)
 const road=trail([[247,7],[242,14],[238,26],[238,36],[235,44],[230,64],[226,79],[226,94],[238,110]],2.64)
 carrier(road,.17);carrier(road,1.42)
 landing(238)
})

// Timber above the wet bank. The steep thatch, lashed poles and open
// drying platforms give the earliest settlements a different silhouette.
function granary(x,z,w,d,h,yaw){
 const y=H(x,z)+h
 clear(x,z,w,d)
 at(x,y,z,yaw)
 footprint(solids,w+.4,d+.4)
 for(const s of both){
   for(const p of [-.43,0,.43]){
     rod([p*w,-h-1.8,s*d*.42],[p*w,1.42,s*d*.42],.2,cedar,.139,6)
   }
   rod([-.44*w,-.18,.39*d*s],[.44*w,-.96,.39*d*s],.153,oak)
   rod([-.44*w,-.96,.39*d*s],[.44*w,-.18,.39*d*s],.153,oak)
 }
 box(0,-.17,0,w+.23,.22,d+.18,timber)
 for(const s of both)box(s*w*.37,0,-.4,w*.12,1.46,d-.83,0xb58147)
 const half=w*.59,z0=d*.61
 for(const s of both){
   quad([-half,1.16,s*z0],[half,1.16,s*z0],[.28*w,3.51,0],[-.28*w,3.51,0],0xc89554)
   poly([[half*s,1.16,z0],[half*s,1.16,-z0],[.28*w*s,3.51,0]],0xb28145)
   rod([half*s,1.08,-z0],[half*s,1.08,z0],.134,timber)
   rod([half,1.08,z0*s],[-half,1.08,z0*s],.144,oak)
   rod([-.27*w*s,3.26,0],[.39*w*s,3.76,0],.12,timber)
   detail(()=>{
     for(let i=0;i<16;i++){
       const u=(i-7.5)/16
       rod([u*w*1.18,1.15,z0*s],[u*w*.56,3.5,0],R(.08,.18),pick([0xb78447,0xd8a965,0xc6975d]),.07,3)
     }
   })
 }
 for(const s of both)rod([s*.51,.15,.48*d],[s*.51,-h-.21,.48*d+1.2],.076,timber)
 for(let j=0;j<5;j++){
   const t=(j+.5)/5
   rod([-.53,-h*t,.48*d+1.2*t],[.53,-h*t,.48*d+1.2*t],.061,oak)
 }
 home()
}
// On the field facing the granaries, a few swaths left standing continue
// the existing curved furrows. The rest of the valley stays in washes.
function bindingGrain(pt){
 const saved=seed
 seed=123521
 const straw=0xd59a43,light=0xf1c571,husks=0xb57529,leaf=0x938139
 detail(()=>{
   for(let row=0;row<8;row++){
     for(let u=.075;u<.967;u+=.022){
       const v=.127+.103*row+R(-.014,.014)
       const [x,y,z]=pt(u,v,.085)
       // Follow the direction in which the stalks have been cut. The
       // last few tufts catch the light beyond a thinning edge of stubble.
       const margin=min(30.65-z+.34*sin(x*2.5),-1524.8-x+1.2*sin(z),x+1533.7)+R(-.47,.37)
       if(margin<0){
         if(R()<.33)continue
         for(let i=0;i<4;i++){
           const a=x+R(-.16,.16),b=z+R(-.094,.09)
           poly([[a,y,b],[a+.023,y,b+.034],[a+R(-.025,.14),y+R(.145,.273),b+.046]],
             i%2?light:husks,R(.68,1))
         }
         continue
       }
       const k=R(.65,.96)*(.65+.35*land.ramp(0,.71,margin))
       for(let i=0;i<6;i++){
         const t=i*2.4,a=cos(t),b=sin(t)
         const h=k*R(.72,1.13),r=R(.14,.32)
         const start=[x+a*.084,y,z+b*.084],tip=[x+a*r+.09+.12*sin(z*1.55),y+h,z+b*r]
         const w=R(.023,.049),mid=blend(start,tip,.66)
         mid[1]+=.105
         poly([start,[mid[0]-b*w,mid[1],mid[2]+a*w],tip,
           [mid[0]+b*w,mid[1],mid[2]-a*w]],i%3?straw:leaf,R(.72,1.04))
         if(i%2===0){
           const [m,n,p]=tip
           quad([m,n,p],[m+.033,n+.057,p+.034],[m+.14,n-.046,p+.043],[m+.056,n+.008,p],light)
         }
       }
     }
   }
 })
 // A bound sheaf has a wide cut foot, a narrow waist and drooping tips.
 // It is also the hand target in the two moving figures below.
 function sheaf(k){
   rod([0,0,0],[0,.381*k,0],.152*k,husks,.071*k,9)
   rod([0,.365*k,0],[0,.78*k,0],.071*k,straw,.128*k,9)
   for(let j=0;j<14;j++){
     const a=j*2.4
     const p=(r,y,d=0)=>[r*k*cos(a+d),y*k,r*k*sin(a+d)]
     const h=R(.8,1.04),r=R(.13,.258)
     rod(p(.172,0),p(.074,.37),.024*k,j%2?straw:light,.01*k,3)
     const crown=p(r,h),tip=p(r+.071,h-.052,.12)
     rod(p(.074,.37),crown,.017*k,j%3?light:straw,.013*k,3)
     rod(crown,tip,.015*k,j%2?husks:light,.024*k,4)
     rod(tip,p(r+.111,h-R(.12,.206),.22),.027*k,j%2?husks:light,.007*k,4)
   }
   for(const y of [.336,.381])rod([0,y*k,0],[0,(y+.032)*k,0],.102*k,0x825128,.102*k,9)
 }
 detail(()=>{
   for(const [x,z,n] of [[-1534.3,36,3],[-1529.5,33.4,2],[-1526.1,32.3,4],[-1523.9,30.6,2]]){
     for(let j=0;j<n;j++){
       const a=j*2.4,x0=x+.26*cos(a),z0=z+.26*sin(a)
       at(x0,H(x0,z0)+.068,z0,a)
       sheaf(R(.8,1.04))
     }
   }
   home()
 },1)
 // Hold the bundle together, lift, tap the stems level against the earth,
 // then turn it a little and lay both hands back around the binding.
 function worker(x,z,yaw,phase,cloth,hairUp){
   const skin=hairUp?0xc98958:0xb77347,hair=0x251f1c
   const grounds=both.map(s=>H(x+s*(.178*cos(yaw)+.074*sin(yaw)),
     z+s*(.074*cos(yaw)-.178*sin(yaw)))+.119)
   const y=(grounds[0]+grounds[1])*.5
   const bundleBase=H(x+.627*sin(yaw),z+.627*cos(yaw))+.118-y
   const joints=[],up=new T.Vector3(0,1,0),d=new T.Vector3()
   const p=new T.Vector3(),q=new T.Vector3(),bend=new T.Vector3()
   function link(obj,from,to){
     d.subVectors(to,from)
     obj.position.copy(from);obj.scale.y=d.length()
     obj.quaternion.setFromUnitVectors(up,d.normalize())
   }
   let body,head,gown,bundle
   const m=actor('田间理束',()=>{
     for(const s of both){
       const h=grounds[s<0?0:1]-y
       oval(s*.178,h+.053,s*.074+.045,.068,.056,.142,0x5a3926,8)
     }
   },(mesh,t)=>{
     mesh.position.set(x,y,z);mesh.rotation.y=yaw
     if(!body)return
     const u=(t*(hairUp?.171:.137)+phase)%1,step=land.ramp
     const lift=step(.061,.386,u)-step(.578,.735,u)+.219*(step(.74,.813,u)-step(.813,.893,u))
     const breath=.007*sin(t*2.4+phase),angle=.868-.72*lift+breath
     const hip=.698+.178*lift+breath,back=-.142+.12*lift
     const high=hip+.458*cos(angle),front=back+.458*sin(angle)
     body.position.set(0,hip,back);body.rotation.x=angle
     gown.position.set(0,hip,back);gown.rotation.x=-.77+.59*lift
     head.position.set(0,high+.085*cos(angle),front+.085*sin(angle))
     head.rotation.set(.74-.4*lift,-.12+.21*sin(u*tau),0,'YXZ')
     const base=bundleBase+.626*lift,reach=.627-.18*lift,sway=.073*lift*sin(tau*u)
     bundle.position.set(sway,base,reach)
     bundle.rotation.y=.28*sin(tau*u)+.12*sin(3*tau*u)
     for(const [s,h,thigh,shin,arm,wrist] of joints){
       p.set(s*.11,hip,back);q.set(s*.178,h+.086,s*.074)
       const span=d.subVectors(p,q).lengthSq()
       bend.copy(p).lerp(q,.5).addScaledVector(d.set(0,p.z-q.z,q.y-p.y).normalize(),-sqrt(max(.001,.417**2-span*.25)))
       bend.x+=s*.032
       link(thigh,p,bend);link(shin,bend,q)
       p.set(s*.19,high,front)
       q.set(sway+s*.088,base+.369+s*.053+.041*sin(2*tau*u+s),reach)
       d.subVectors(q,p).normalize()
       bend.set(s*.46,-.8,-.6)
       bend.addScaledVector(d,-bend.dot(d)).normalize().multiplyScalar(sqrt(max(.003,.329**2-.25*p.distanceToSquared(q))))
       bend.addScaledVector(p,.5).addScaledVector(q,.5)
       link(arm,p,bend);link(wrist,bend,q)
     }
   })
   function bone(draw){
     const old=buf;buf=batch();draw()
     const obj=new T.Mesh(geometry(buf),paper)
     buf=old;m.add(obj)
     return obj
   }
   function fabric(rows,color){
     const point=([y,w,r],i)=>{
       const a=i*tau/14,k=1+.043*sin(a*6)
       return [w*k*sin(a),y,r*k*cos(a)]
     }
     for(let j=1;j<rows.length;j++)for(let i=0;i<14;i++)
       quad(point(rows[j-1],i),point(rows[j-1],i+1),point(rows[j],i+1),point(rows[j],i),color,.91+.135*sin(5*i))
   }
   body=bone(()=>{
     fabric([[-.06,.19,.158],[.14,.158,.129],[.367,.215,.136],[.473,.214,.112],[.51,.082,.077]],cloth)
     fabric([[.036,.191,.156],[.104,.18,.143]],cedar)
     rod([0,.476,0],[0,.604,0],.079,skin,.071,8)
   })
   gown=bone(()=>{
     fabric([[-.256,.277,.203],[-.124,.246,.187],[.054,.185,.142]],cloth)
     fabric([[-.261,.279,.208],[-.232,.275,.206]],cedar)
   })
   head=bone(()=>{
     oval(0,.107,.032,.106,.141,.109,skin,10)
     oval(0,.149,-.006,.119,.132,.113,hair,10)
     oval(0,.205,.051,.11,.068,.101,hair,9)
     oval(0,.093,.134,.018,.028,.021,skin,6)
     rod([-.028,.054,.124],[.028,.054,.124],.006,0x80412c)
     for(const s of both){
       oval(s*.104,.098,.027,.023,.031,.019,skin,6)
       rod([s*.018,.13,.141],[s*.067,.133,.115],.007,hair)
       rod([s*.022,.112,.14],[s*.058,.112,.122],.005,hair)
     }
     if(hairUp)oval(0,.246,-.105,.077,.086,.08,hair,8)
     else rod([0,.183,0],[0,.205,0],.122,0x91472a,.123,10)
   })
   bundle=bone(()=>sheaf(1))
   for(const s of both){
     const thigh=bone(()=>rod([0,0,0],[0,1.106,0],.091,0x604333,.08,7))
     const shin=bone(()=>rod([0,-.04,0],[0,1.06,0],.081,skin,.05,7))
     const arm=bone(()=>{
       rod([0,-.06,0],[0,1.07,0],.084,skin,.056,8)
       rod([0,-.1,0],[0,.59,0],.098,cloth,.108,8)
     })
     const wrist=bone(()=>{
       rod([0,-.065,0],[0,.94,0],.062,skin,.039,8)
       oval(0,1,0,.051,.203,.057,skin,7)
     })
     joints.push([s,grounds[s<0?0:1]-y,thigh,shin,arm,wrist])
   }
 }
 worker(-1533.22,34.8,1.27,.39,0xa84124,true)
 worker(-1530.32,31.83,-1.08,.076,0x534438,false)
 seed=saved
}
let harvestPlot
chapter('火塘外的稻粟',()=>{
 strips(-1553,35,4,5,14,7.94,.2,harvest,(i,j,pt)=>{if(i===3&&j===2)harvestPlot=pt})
 for(const p of [[-1506,44,6,4.3,1.8,.32],[-1495,45,6.5,5.1,1.8,-.2],[-1484,43,4,4,1.5,.09],
   [-1431,46,5.7,4.3,2,-.22],[-1421,44,7,5,1.84,-.16],[-1407,44,5.9,4,1.7,.24]])granary(...p)
 trail([[-1509,11],[-1516,20],[-1517,33],[-1504,35]],1.9,0xbc8a57)
 trail([[-1458,39],[-1460,45],[-1454,50]],2.5,0xbc8a57)
 // Dugouts are drawn low on the river before the first sails appear.
 for(const x of [-1452,-1465,-1487]){
   at(x,0,bank(x)+2.5,R(-.4,.3))
   for(const s of both)for(let j=-3;j<3;j++){
     const pt=(u,h)=>[3.52*u,h*.59-.24+.33*u**4,s*(1-.95*u**4)*(.2+h*.37)]
     quad(pt(j/3,0),pt(j/3,1),pt((j+1)/3,1),pt((j+1)/3,0),oak)
   }
   rod([-1.93,.38,-.55],[1.37,.38,.59],.064,timber)
   home()
 }
 strips(-1394,-33,5,4,10.2,7.91,.1,[0xa3883e,0xc7853b,0xb99745,0xa69251])
 for(const p of [[-1347,4,5.3,4,1.84,.3],[-1336,8,6.4,4.9,1.45,-.32],[-1360,6,6,5,2,.14],[-1364,-5,6,5,1.53,-.49]])granary(...p)
})
// Walls are loess, built uphill one rammed lift at a time. Damp stone at
// the foot, pale ridges above. Low walls lead back to the existing gate.
function wall(knots,height,depth){
 const curve=new T.CatmullRomCurve3(knots.map(([x,z])=>new T.Vector3(x,0,z)))
 const n=ceil(curve.getLength()/3.1)
 let prev
 for(let i=0;i<=n;i++){
   const u=i/n,p=curve.getPointAt(u),a=curve.getTangentAt(u)
   at(p.x,0,p.z,atan2(a.x,a.z));footprint(solids,depth*1.53,3.69);home()
   const h=H(p.x,p.z)+height+.21*land.n(p.x*.31,p.z*.31)
   clear(p.x,p.z,depth*.72+1.54)
   const point=(s,t)=>[p.x+a.z*depth*s,h+t,p.z-a.x*depth*s]
   const profile=[[-.84,-height-3],[-.57,-.42],[-.54,0],[.54,0],[.57,-.42],[.84,-height-3]]
   const pts=profile.map(v=>point(...v))
   if(prev){
     for(let j=0;j<5;j++){
       const k=j===2?1.09:j===0||j===4?.96:.84
       quad(prev[j],prev[j+1],pts[j+1],pts[j],0xae7947,k*R(.88,1.12))
     }
     detail(()=>{
       for(const s of both){
         const q=lerp=>blend(prev[s<0?2:3],pts[s<0?2:3],lerp)
         for(const t of [.19,.74]){
           const [x,y,z]=q(t)
           at(x,y-.19,z,atan2(a.x,a.z))
           box(0,0,0,.49,.83,.93,0xb37b48)
           home()
         }
       }
     },1)
   }
   prev=pts
 }
}
function platform(x,z,w,d,h,style=0){
 clear(x,z,w*.82,d*.86)
 const y=H(x,z)
 at(x,y,z)
 footprint(solids,w,d)
 const rect=(s,t,u)=>[s*w*(.48-u*.085),u*h,t*d*(.48-u*.085)]
 for(const s of both){
   quad(rect(-1,s,-.57),rect(1,s,-.57),rect(1,s,1),rect(-1,s,1),0xb47f4c)
   quad(rect(s,-1,-.57),rect(s,1,-.57),rect(s,1,1),rect(s,-1,1),0x9b623d)
 }
 box(0,h-.22,0,w*.83,.24,d*.83,0xc29562)
 if(style===0){
   for(const s of both){
     for(let j=-2;j<=2;j++){
       box(j*w*.172,h,s*d*.38,w*.123,1.2,.58,0xb57c4c)
       if(abs(j)<2)box(s*w*.38,h,j*d*.172,.58,1.2,d*.123,0xb57c4c)
     }
   }
 }else{
   for(const s of both){
     box(.0,h+3.21,s*d*.33,w*.86,.34,.4,style===2?cinnabar:timber)
     for(let i=-2;i<=2;i++){
       box(i*w*.168,h,s*d*.33,.32,3.43,.33,style===2?cinnabar:timber)
       if(abs(i)<2)box(s*w*.337,h,i*d*.16,.3,3.43,.3,timber)
     }
     box(0,h+.84,s*d*.33,w*.76,.16,.27,timber)
     box(s*w*.33,h+.84,0,.27,.16,d*.76,timber)
   }
   box(0,h+3.41,0,w*.93,.33,d*.88,cedar)
   roof(h+3.68,w+1.71,d+1.32,.23*d,style===2?0x714d32:slate,.2,.81)
 }
 home()
}
chapter('江汉台榭',()=>{
 wall([[-1137,29],[-1144,9],[-1143,-23],[-1127,-41],[-1088,-45],[-1044,-42],[-1027,-32],[-1025,-9],[-1029,24]],3.89,2.98)
 wall([[-1137,29],[-1116,31],[-1090,32]],2.5,2.54)
 wall([[-1070,32],[-1048,29],[-1029,24]],2.5,2.54)
 for(const x of [-1091,-1069])platform(x,32,8.3,7.62,4.12,2)
 platform(-1082,-35,27,13.3,4.06,2)
 platform(-1134,-26,12.33,9.64,4.86,2)
 platform(-1042,-25,15.73,10.81,3.4,2)
 for(const p of [[-1131,-9,8.2,4.51,.65],[-1132,3,11.23,5.7,1.54],[-1128,16,9.21,5.49,1.27],[-1035,-8,8.52,5.24,1.5],[-1037,7,9.54,6.29,-1.57]])homeLot(...p,0)
 strips(-1196,-10,6,5,13.68,8.3,.19)
 strips(-1176,31,4,3,13.33,7.69,-.18)
 trail([[-1080,27],[-1081,36],[-1079,42],[-1083,50]],3.44)
 landing(-1083)
})
chapter('塞上驼铃',()=>{
 wall([[-786,-94],[-810,-94],[-852,-119],[-880,-129],[-911,-136],[-949,-176]],4.23,3.04)
 wall([[-684,-94],[-655,-95],[-634,-121],[-629,-152],[-626,-188],[-633,-208]],4.48,3.07)
 for(const [x,z,w,h] of [[-819,-98,8.47,8.14],[-880,-129,10.12,9.46],[-941,-164,9.2,10.63],[-638,-102,9.48,9.37],[-629,-153,8.85,10.41],[-630,-202,9.51,9.72]])platform(x,z,w,w,h)
 const west=trail([[-971,-14],[-948,-7],[-910,-27],[-870,-41],[-840,-38],[-815,-44],[-784,-36],[-755,-27],[-738,-42],[-735,-50],[-735,-57],[-735,-65]],3.62,0xce9c62)
 const east=trail([[-755,-27],[-731,-18],[-682,-15],[-654,-31],[-614,-38],[-587,-54],[-556,-51],[-532,-39]],2.64,0xd4a468)
 carrier(east,.19);carrier(east,.22,.96)
 for(const p of [[-839,-75,9.36,7,.16],[-825,-74,8.59,5,-.07],[-818,-60,9.62,4,.47],[-635,-89,8.21,6.4,.2],[-647,-83,7.45,5.36,.12]])homeLot(...p,0)
 caravan(west)
})
function oval(x,y,z,w,h,d,tint,n=7){
 const start=buf.positions.length/3,rings=n<6?2:3
 vertex([x,y-h,z],tint,.51)
 for(let j=1;j<=rings;j++){
   const t=PI*(j/(rings+1)-.5)
   for(let i=0;i<n;i++){
     const u=i*tau/n
     vertex([x+w*cos(t)*cos(u),y+h*sin(t),z+d*cos(t)*sin(u)],tint,.61+.18*j)
   }
 }
 const end=buf.positions.length/3
 vertex([x,y+h,z],tint,1.18)
 for(let i=0;i<n;i++){
   let a=start+1+i,b=start+1+(i+1)%n
   buf.index.push(start,a,b)
   for(let j=1;j<rings;j++){
     buf.index.push(a,a+n,b,b,a+n,b+n)
     a+=n;b+=n
   }
   buf.index.push(a,end,b)
 }
}
function caravan(path){
 // Two humps, a long swan neck and an ambling gait. The group follows the
 // curving trade road as a single train. Half-circles at the two ends
 // keep the spacing of the caravan through each turn.
 const gap=4.72,count=5,run=path.length,r=1.77,bend=PI*r
 const spot=(t,j)=>{
   const s=(t*.81+run*.628-j*gap)%(2*(run+bend))
   const reverse=s>=run+bend,u=s%(run+bend),v=min(u/run,1)
   const [x,,z,a]=path.sample(reverse?1-v:v)
   const heading=a+(reverse?PI:0)+max(u-run,0)/r
   const ox=x-r*cos(heading),oz=z+r*sin(heading)
   return [ox,H(ox,oz)+.11,oz,heading]
 }
 for(let j=0;j<count;j++){
   const legs=[],coat=pick([0x9a5933,0xbe8046,0x9b663c,0xd39b63]),cloth=pick([0x6d4540,0x993323,0x526052])
   const mesh=actor('负重的驼队',()=>{
     oval(0,1.53,0,.53,.57,1.14,coat)
     for(const side of both){
       oval(0,2,side*.51,.37,.44,.43,coat)
       box(.49*side,1.15,0,.19,.93,1.37,cloth)
       box(.49*side,1.28,0,.218,.097,1.37,gilt)
       box(.65*side,1.49,-.01,.46,.71,.88,0xbd8851)
       for(const t of both)box(.65*side,1.44,t*.24,.5,.79,.067,timber)
     }
     rod([0,1.55,.74],[0,1.65,1.29],.42,coat,.27,7)
     rod([0,1.63,1.26],[0,2.61,1.51],.26,coat,.127,7)
     oval(0,2.63,1.58,.186,.22,.26,coat)
     oval(0,2.52,1.84,.144,.134,.24,coat,6)
     for(const side of both){
       rod([side*.093,2.71,1.44],[side*.142,2.89,1.38],.069,coat,.027)
       oval(.16*side,2.69,1.67,.027,.042,.034,ink,4)
     }
     rod([0,2.44,1.47],[0,2.51,1.49],.174,cloth,.175,6)
     rod([0,1.72,-1],[0,.72,-1.22],.084,timber,.044)
   },(m,t)=>{
     const [x,y,z,a]=spot(t,j),stride=sin(3.9*t+j*1.14)
     m.position.set(x,y+.037*stride*stride,z);m.rotation.set(0,a,.035*stride,'YXZ')
     for(const leg of legs){
       const gait=.225*leg.userData.side*sin(3.91*t+j*1.14+leg.userData.pair*.19)
       leg.rotation.x=gait
     }
   })
   for(const side of both)for(const sign of both){
     const prev=buf;buf=batch()
     rod([0,.12,0],[0,-.68,-.09],.212,coat,.083,6)
     rod([0,-.68,-.09],[0,-1.31,.014],.091,coat,.058,6)
     oval(0,-1.31,.056,.083,.081,.154,timber,5)
     const leg=new T.Mesh(geometry(buf),paper)
     leg.position.set(side*.25,1.3,sign*.69)
     leg.userData.side=side;leg.userData.pair=sign
     legs.push(leg);mesh.add(leg);buf=prev
   }
 }
}
function orchard(x,z,scale){
 at(x,H(x,z),z)
 const bark=0x59322a
 const point=(a,r,h)=>[r*scale*cos(a),h*scale,r*scale*sin(a)]
 const q=R(0,tau),k=scale
 rod([0,-.32,0],point(q,.43,2.33),.33*k,bark,.185*k,5)
 for(let i=0;i<6;i++){
   const a=q+2.4*i,r=R(.83,2.19),h=2.23+i*.46
   const j=point(a,r,h),color=pick([0xf5ae91,0xe6877f,0xf1b495,0xef8b77,0xd57462])
   rod(point(q,.39,2.15),j,.127*k,bark,.037*k)
   oval(...j,R(.91,1.73)*k,.68*k,1.07*k,color,5)
   detail(()=>{
     for(let n=0;n<6;n++){
       const u=R(0,tau),m=point(a+.32*cos(u),r+.82*sin(u),h+R(.29,.74))
       oval(...m,.52*k,.32*k,.44*k,pick([color,0xf3c8b8,0xdf8576]),4)
     }
   })
 }
 home()
}
chapter('桃林外',()=>{
 // Fields end at the village. Let the willows gather on either side of
 // the landing and leave an open bank between the groves.
 grove('岸柳',[[-411,59,1.18],[-407,55,.86],[-403,56,.68],[-383,52,1.04],
   [-379,56,1.29],[-376,52,.9],[-354,54,.96],[-349,52,.75]])
 grove('山丛',[[-414,58,.39],[-410,57,.7],[-406,60,.61],[-401,59,.42],[-397,55,.29],
   [-390,49,.33],[-386,51,.66],[-383,58,.75],[-380,59,.48],[-376,58,.71],[-373,55,.44],
   [-371,59,.28],[-360,55,.44],[-357,56,.71],[-354,55,.56],[-346,52,.52],[-342,51,.37]])
 seed=1363432713 // Keep the village and subsequent chapters at their original layout.
 strips(-296,5,2,5,13.8,7.9,-.21)
 terraces(-432,-58,29,12,1.3,2.36,9.72,wet)
 terraces(-303,-62,24,19,1.14,2.07,8.17)
 const road=trail([[-315,26],[-298,28],[-281,21],[-264,24],[-250,34],[-226,33]],1.89)
 carrier(road,.21);carrier(road,1.37)
 for(const [x,z] of [[-474,45],[-447,56],[-432,48],[-344,57],[-320,39],[-461,-29],[-465,19],[-452,-48],[-367,-56],[-402,-51],[-298,42]]){
   clear(x,z,7.1,5.1)
   for(let i=0;i<3;i++)orchard(x+R(-5,5),z+R(-2.8,2.8),R(.79,1.43))
 }
 landing(-413)
 trail([[-454,18],[-461,26],[-459,51],[-446,59],[-430,62],[-414,66]],1.52)
 for(const p of [[-461,36,7.34,4.8,.3],[-466,29,6.8,4,-.13],[-458,8,6.21,4,.31],[-301,-26,7.62,5,-.29],[-308,-35,6.2,4.21,.12]])homeLot(...p,0)
})
let eastLanding
chapter('江渚小驿',()=>{
 const west=trail([[746.8,9.17],[735,15],[726,11],[710,12],[706,28],[716,40],[720,56],[712,67]],3.31,0xc29867)
 // Keep both ruts and the carriers on the field side of the Fuchun ridge.
 const quayX=881
 const east=trail([[859,-2.5],[873,6],[890,4],[900,13],[899,27],[896,37],[888,47],[quayX,57]],3.26,0xc29867)
 carrier(west,.44);carrier(east,1.51);carrier(east,1.59,1.09)
 strips(726,-12,2,4,11,7.7,-.21)
 strips(851,51,3,1,16,8,-.06)
 strips(875,24,3,3,12,8,-.29)
 landing(713);eastLanding=landing(quayX,0)
 // Broken grey washes of shingle lead the eye to the timber steps. Keep
 // both sides of the landing and the turning water free of reeds.
 const prior=seed
 seed=91781
 detail(()=>{
   for(const [dx,span,scale] of [[-19,5,.61],[-9,3,.81],[-5,1.8,.54],[4.6,2.2,.67]]){
     const toe=eastLanding.x+dx
     for(let j=0;j<span*4;j++){
       const x=toe+R(-span,span),water=bank(x),k=scale*(1-.55*abs(x-toe)/span)
       shingle(x,water+R(-.83,.35),R(.18,.83)*k,pick([0x746c56,0x57594d,0x736e63,0x9e9480]))
       if(j%2===0)for(let l=0;l<4;l++){
         rushes(x+R(-.82,.82),water+R(-3.04,-.31),k*R(.43,1.21),pick([0x687451,0x76805f,0xb8a175,0x85835e]))
       }
     }
   }
 },1)
 seed=prior
 for(const p of [[710,48,8,4.6,-.28],[734,31,7.6,4.6,-.11],[727,27,5.46,4.74,.12],[892,-7,7.8,4.4,-.46],[906,1.5,6.6,4,-.32],[930,11,7.15,4,-.21],[944,-9,6.55,4,.16]])homeLot(...p,2)
})
// 长堤一痕 · A pale stroke in the far field, resolved at eye height into a
// snow-covered causeway with arched openings and the bare twigs of willows.
function winterTree(x,y,z,k){
 const color=0x3e3832
 at(x,y,z)
 const q=R(0,tau),p=(a,r,h)=>[k*r*cos(a),k*h,k*r*sin(a)]
 const b=p(q,.48,2.68)
 rod([0,-.22,0],b,k*.245,color,k*.158)
 for(let i=0;i<4;i++){
   const a=q+2.42*i,j=p(a,1.24,R(3.2,3.95)),t=p(a,1.75,R(4,5))
   rod(b,j,.113*k,color,.047*k,3)
   rod(j,t,.056*k,color,.011*k,3)
   detail(()=>{
     rod(j,p(a+.47,1.8,R(3.37,4.21)),.039*k,color,.004*k,3)
     rod(t,p(a+.16,2.66,R(3.53,4.7)),.023*k,color,.005*k,3)
     rod(t,p(a+.17,2.48,R(4.39,5.4)),.024*k,color,.004*k,3)
   },1)
 }
 home()
}
function causeway(){
 const z=x=>-113+.106*(x-1040)+12*sin((x-1040)*.021)
 const arches=[[1087,4.3,2.32],[1190,8.6,4.27],[1256,5.6,3.08]]
 const area=x=>arches.reduce((a,b)=>abs(x-a[0])<abs(x-b[0])?a:b)
 const y=x=>{
   const [u,r,h]=area(x)
   return 1.19+h*(max(0,1-((x-u)/(r*3.14))**2)**2)
 }
 const low=x=>{
   const [u,d,h]=area(x),a=abs(x-u)/d
   return a>1?-2.04:-.14+h*sqrt(max(0,1-a*a))
 }
 const point=(x,w,b=0)=>[x,y(x)+b,z(x)+w]
 indexArea(paths,1190,-99,150,41,(a,b)=>abs(z(a)-b)<1.72&&a>=1040&&a<=1340?y(a):null)
 const snow=0xe4ede5,rock=0x758076
 for(let a=1040;a<1340;a++){
   const b=a+1
   quad(point(a,-1.68),point(a,1.68),point(b,1.68),point(b,-1.68),snow,R(.94,1.03))
   const [u,d]=area(a),bridge=abs(a-u)<d*2.28
   for(const s of both){
     const A=[a,low(a),z(a)+s*1.76],B=[b,low(b),z(b)+s*1.76]
     quad(point(a,s*1.68),point(b,s*1.68),B,A,rock,R(.77,1.04))
     if(bridge){
       rod(point(a,s*1.58,.65),point(b,s*1.58,.65),.12,snow)
       if(a%2===0){
         box(a,y(a)-.21,z(a)+s*1.58,.23,1.1,.24,rock)
         box(a,y(a)+.86,z(a)+s*1.58,.28,.12,.29,snow)
       }
       if(s===1)quad(A,B,[B[0],B[1],B[2]-3.52],[A[0],A[1],A[2]-3.52],0x565a53)
       if(abs(a-u)<=d)detail(()=>{
         const outer=x=>[x,mix(low(x),y(x),.54),z(x)+s*1.83]
         quad([a,A[1],A[2]+s*.07],[b,B[1],B[2]+s*.07],outer(b),outer(a),0x9da69b,R(.77,1.17))
       },1)
     }
   }
   if(!bridge&&R()<.147)winterTree(a,y(a),z(a)+pick([-1,1])*1.37,R(.55,1.18))
 }
}
chapter('长堤一痕',()=>{
 causeway()
 pagoda(1319,-143,6,5.43,3.52,-.17)
 for(const p of [[1031,-117,7,5,.07],[1042,-117,6.8,4.34,-.14],[1010,-107,6.6,4.3,.22],[1014,-117,7.8,4,-.24]])homeLot(...p,2)
})

// Beyond the mountain the arches of the railway lead into a second roof
// rhythm: the lower riverfront, stepped office blocks and a working quay.
function blocks(x,z,w,d,storeys,angle,glass){
 const y=H(x,z)-.25,h=storeys*3.03,high=storeys>7
 clear(x,z,.66*w+1,.85*d+1)
 at(x,y,z,angle)
 footprint(solids,w+.44,d+.44)
 const wall=pick([0xd4c9b2,0xb4b6a9,0x9aa8a5,0xcebc9b,0x879797])
 const sides=glass?pick([0x648a95,0x57808c,0x698891]):wall
 box(0,-5,0,w,h+5,d,sides)
 box(0,h,0,w+.42,.39,d+.4,0xb5bdb0)
 box(-w*.14,h+.39,0,w*.43,high?2.67:1.12,d*.47,0x8e9e9f)
 if(glass&&high){
   box(w*.31,h+.27,d*.09,w*.4,2.74,d*.85,sides)
   box(w*.31,h+3.01,d*.09,w*.42,.28,d*.87,0x9dafad)
 }
 detail(()=>{
   for(const s of both){
     for(let i=0;i<storeys;i++){
       const u=i*3.03+1.04,height=glass?.21:1.39
       const front=s*(d*.5+.036),side=s*(w*.5+.034)
       const c=glass?0xb3b8b0:0x48636f
       quad([-w*.47,u,front],[w*.47,u,front],[w*.47,u+height,front],[-w*.47,u+height,front],c,R(.74,1.08))
       quad([side,u,-d*.47],[side,u,d*.47],[side,u+height,d*.47],[side,u+height,-d*.47],c,R(.74,1.08))
     }
     for(let i=-2;i<=2;i++)box(i*.185*w,0,s*(d*.5+.12),.26,h,.27,wall,.84)
     for(let i=-1;i<=1;i++)box(s*(w*.5+.12),0,i*.28*d,.24,h,.25,wall)
   }
 },1)
 home()
}
function quay(u,v){
 // Face the warehouse along the street edge. Keep its landing at the
 // front wall and turn the whole footprint, including the clock tower.
 const a=.18,x=u+7.1*sin(a),z=v+7.1*cos(a)
 at(x,H(x,z),z,a)
 clear(x,z,26,15)
 footprint(solids,36.4,14.6)
 const brick=0x955438,cream=0xd6c9aa
 box(0,-3,0,36,12.2,14,brick)
 box(0,-3,0,36.38,3.78,14.3,0x716d60)
 box(0,9.2,0,36.64,.62,14.53,cream)
 roof(9.82,36.57,14.46,3.56,slate,0,.89)
 box(0,9.42,0,8,8.52,8,brick)
 box(0,17.92,0,8.7,.71,8.7,cream)
 box(0,18.61,0,7.6,3.8,7.6,cream)
 for(const s of both){
   quad([-3.9,22.41,s*3.9],[3.9,22.41,s*3.9],[1.2,25.83,s*1.2],[-1.2,25.83,s*1.2],verdigris)
   quad([s*3.9,22.41,-3.9],[s*3.9,22.41,3.9],[s*1.2,25.83,1.2],[s*1.2,25.83,-1.2],slate)
 }
 box(0,25.82,0,2.48,.55,2.48,slate);rod([0,26,0],[0,29.12,0],.15,slate,.035)
 detail(()=>{
   for(const s of both){
     for(let i=-5;i<=5;i++){
       const u=i*3.16
       box(u-1.24,0,s*7.14,.38,9.24,.52,cream)
       for(let j=0;j<2;j++){
         const sill=1.12+4.32*j
         box(u,sill,s*7.01,1.72,2.71,.08,0x395359,.94+.23*cos(i*5.19+j))
         box(u,sill-.17,s*7.09,2.12,.18,.26,cream)
         box(u,sill+1.97,s*7.08,1.69,.105,.1,cream,.7)
       }
     }
     box(0,4.19,s*7.05,36,.44,.28,cream)
     rod([0,14.88,s*4],[0,14.88,s*4.12],2.49,slate,2.42,20)
     rod([0,14.88,s*4.12],[0,14.88,s*4.17],2.28,cream,2.22,20)
     rod([0,14.88,s*4.21],[1.35,15.43,s*4.21],.14,ink)
     rod([0,14.88,s*4.21],[-1.11,16.19,s*4.21],.12,ink)
     for(let i=-1;i<=1;i++)box(i*1.91,18.78,s*3.79,1.16,3.25,.09,ink)
   }
   const door=7.19
   box(0,-1.17,door,3.29,5.02,.21,cedar)
   for(const s of both)box(1.72*s,-1.16,door,.31,5.25,.46,cream)
   box(0,3.86,door,4.14,.29,.85,cream)
   box(0,4.15,door+.19,4.73,.16,1.58,verdigris)
   for(let i=0;i<3;i++)box(0,-.68,door+.33+i*.38,3.72+i*.38,.98-i*.154,.4,0xb3a58f)
 },1)
 home()
}
function hall(x,z){
 at(x,H(x,z),z,-.18);clear(x,z,22,17)
 footprint(solids,33,24)
 const p=(i,u)=>{
   const a=tau*i/46
   const radius=1+.18*sin(PI*u)-.6*u**2
   return [radius*17*cos(a),16*u+3.6*sin(2*a+.52)*sin(PI*u),radius*12*sin(a)]
 }
 for(let i=0;i<46;i++){
   const toe=p(i,0),foot=p(i+1,0)
   quad(toe,foot,[foot[0],-4,foot[2]],[toe[0],-4,toe[2]],0x859898)
   for(let j=0;j<6;j++){
     const v=j/6,w=(j+1)/6
     const c=j<2?0x4d747a:0xd3d7c8
     quad(p(i,v),p(i+1,v),p(i+1,w),p(i,w),c,.88+.12*sin(i*.3))
     if(i%2===0)detail(()=>rod(p(i,v),p(i,w),.14,0xf2efe2),1)
   }
   poly([p(i,1),p(i+1,1),[0,16.6,0]],0x91b7b4)
 }
 home()
}
const {extra,bridge}=window.ShanPlaces.scroll
function gantry(x,z,h){
 at(x,H(x,z),z,x>bridge+180?.54:-.37)
 clear(x,z,8,13)
 const steel=0x8a3528
 for(const s of both){
   box(s*3.72,-.56,0,1.39,1.67,14.82,0x455963)
   for(const a of both)rod([s*3.72,.91,a*5.58],[s*1.85,h,a*3.61],.66,steel,.57)
   box(s*1.84,h,-.45,1.14,1.43,41.02,steel)
   rod([s*1.81,h,-6.61],[s*1.81,h+9.26,-2.12],.36,steel)
   rod([s*1.81,h,4.11],[s*1.81,h+9.26,-2.12],.36,steel)
   for(const t of [-19.22,12,19.68])rod([s*1.81,h+9.28,-2.12],[s*1.81,h+1.39,t],.093,0x48565c)
   detail(()=>{
     for(let j=0;j<4;j++){
       const y0=j*(h-1)/4+1,y1=y0+(h-1)/4
       for(const a of both)rod([s*(3.72-j*.47),y0,a*4.77],[s*(3.72-j*.47-.47),y1,-a*4.77],.15,steel)
     }
   },1)
 }
 box(0,h+8.78,-2.12,4.3,1.16,.93,steel)
 box(0,h+1.24,-13,6.24,3.91,8.22,0xd5cdbd)
 box(0,h+1.79,-8.84,5.72,2,.17,0x3f5b61)
 box(0,h-.76,9.82,4.3,2.47,3.11,0xd4a15e)
 for(const s of both)rod([s,h,9.82],[s,h-6.51,9.82],.074,0x4e616a)
 box(0,h-6.63,9.82,3.46,.57,2.73,0x745849)
 home()
}
chapter('江桥外',()=>{
 // Leave the folded shoulder of the fair open. Low courtyard wings
 // step out of the street and turn with the contours at either end.
 const saved=seed
 const foot=(x,z,w,d,h,a,tile)=>{
   const co=cos(a),si=sin(a)
   const corners=both.flatMap(i=>both.map(j=>H(x+.5*(w*i*co+d*j*si),z+.5*(d*j*co-w*i*si))))
   const y=max(...corners),bottom=min(...corners)-y-.42
   at(x,y,z,a)
   footprint(solids,w+.31,d+.37)
   clear(x,z,.76*w+1,.87*d+1)
   box(0,bottom,0,w+.27,-bottom+.2,d+.27,0x7c7a68)
   const cream=0xe0d7b8
   box(0,.2,0,w,h,d,cream)
   roof(h+.2,w+1.24,d+1.32,.24*d,tile,0,.63)
   detail(()=>{
     const bays=Math.max(3,Math.round(w/2.6))
     for(const s of both){
       for(let i=0;i<bays;i++){
         const door=i===1,px=((i+.5)/bays-.5)*w
         box(px,door?.16:1.06,s*(d*.5+.03),door?1.46:1.25,door?2.38:1.54,.1,door?cedar:0x385259)
         if(h>5)box(px,4.12,s*(d*.5+.03),1.46,1.52,.1,0x3e5156)
       }
       box(w*.5*s,1.19,0,.1,1.21,d*.36,0x435258)
     }
     if(h>5)box(0,3.25,0,w+.32,.26,d+.46,cream)
   },1)
   home()
 }
 if(extra){
   foot(1667,-76.6,12,6,6.33,.08,0x485759)
   foot(1680,-75.4,8,5.4,3.23,-.17,0x704d39)
   foot(1749,-62,13,6,3.2,-.25,0x465357)
   foot(1761,-59,7,5,3.26,.16,0x7c5542)
   // Reuse trees thinned elsewhere, keeping the switchback and the
   // sight line to the lanterns between the two groups of trees open.
   grove('虬松',[[1687,-75,1.06],[1692,-79,1.16],[1696,-84,.91],[1702,-73,1.06],
     [1715,-82,.89],[1718,-81,.78],[1731,-70,1.09],[1735,-73,1.41],[1752,-83,.88],[1761,-76,1.02]])
   grove('苍松',[[1665,-84,1.14],[1680,-83,1.39],[1689,-82,1.26],[1696,-76,.97],
     [1700,-68,1.17],[1724,-81,1.12],[1727,-78,1.32],[1724,-69,1.1],[1736,-82,1.23],
     [1741,-86,1.28],[1747,-76,.82],[1759,-72,1.41],[1768,-86,1.46],[1782,-72,1.12]])
   grove('黄栌',[[1654,-77,.84],[1676,-81,.86],[1690,-71,.89],[1708,-69,.89],[1719,-75,.82],
     [1730,-81,.8],[1739,-74,1.13],[1755,-69,.81],[1764,-66,.97],[1772,-68,1.08],[1799,-70,1.09]])
   grove('山丛',[[1673,-85,.66],[1686,-73,.57],[1694,-73,.81],[1698,-82,.61],[1707,-64,.86],
     [1716,-73,.7],[1720,-77,.83],[1727,-67,.62],[1733,-75,.72],[1741,-71,.64],[1749,-79,.81],[1763,-71,.7]])
   // Join the old road to the landing along the clock-house frontage.
   trail([[1662,-19.3],[1666,-17],[1670,-8.9],[1679,-9.5],[1690,-11.4],
     [1701,-13.2],[1708,-12.7],[1718,-6.5],[1724,-5]],3.44,0xad9771)
   grove('黄栌',[[1640,-11,1.05],[1648,-14,.89],[1662,-8,.96],[1677,-4,.76],[1702,-7,.91]])
   grove('虬松',[[1644,-9,.82],[1666,-5,.94],[1697,-6,.85],[1708,-3,.74]])
   grove('山丛',[[1648,-8,.81],[1661,-6,.63],[1673,-2,.54],[1694,-3,.76],[1705,-5,.65]])
 }
 for(const [x,z,w,d,h,a,glass] of [
   [1575,-58,15,10,3,.09],[1589,-64,10,9,4,.12,1],
   [1629,-62,10,9,4,-.14],[1649,-70,13,10,7,-.14,1],
   [1662,-62,10,9,5,.17],[1651,-23,16,9,3,-.11],
   [1698,-66,13,11,3,-.14,1],[1726,-52,20,11,2,-.18]
 ])blocks(x+extra,z,w,d,h,a,glass)
 seed=saved
 quay(bridge-85,-29)
 hall(bridge+111,-44)
 clear(bridge+171,-12,63,23)
 footprint(solids,114,31.82,true,bridge+171,-15)
 box(bridge+171,3.47,-15,114,2.71,31.82,0x8a9189)
 for(let i=0;i<15;i++)for(let j=0;j<6;j++){
   const x=bridge+121+i*7.08,z=-24.8+j*4
   if(abs(x-bridge-164)<10||abs(x-bridge-206)<11||j===2)continue
   const h=floor(R(.56,3.12))
   for(let k=0;k<h;k++){
     const c=pick([0x923529,0x3c606a,0xb27736,0x27605e,0xc5bca4])
     box(x,6.18+k*2.74,z,6.13,2.63,2.47,c)
     detail(()=>{
       for(let v=-2;v<=2;v++)box(x+v,6.26+k*2.74,z+1.26,.17,2.51,.09,c,.68)
     })
   }
 }
 gantry(bridge+164,-12,23.69);gantry(bridge+206,-10,18.47)
})

// The distance between the two railways is an imagined rural passage.
// The contour of ploughed land and a low road carry the eye out of the
// gorge. Telegraph wires narrow in perspective towards the high bridge.
if(extra)chapter('山间田野',()=>{
 const saved=seed
 seed=74319
 // In the rolling fields the contour lines turn with the slope. Put the
 // colour into the original vertices so a low eye sees the same earth.
 const stubble=new T.Color(0xc59442),straw=new T.Color(0xd4bc70)
 const fallow=new T.Color(0x839056),shade=new T.Color(0x5a7246),field=new T.Color()
 const {ramp,n}=land
 for(const key of [7-32,7]){
   const tile=land.tiles.get(key)
   if(!tile)continue
   const {a,paper}=tile
   for(let i=0;i<a.length;i+=3){
     const x=a[i],y=a[i+1],z=a[i+2]
     if(x<1435||x>1596||z< -90||z>7||y<.2)continue
     const soil=n(x*.063,z*.048),grit=n(x*.33,z*.25)
     const bank=z+.19*(x-1512)+4.1*soil
     const belt=max(
       1-hypot((x-1465)/32,(bank+33)/24),
       1-hypot((x-1517)/36,(bank+19)/18),
       1-hypot((x-1565)/29,(bank+42)/32))
     const weight=ramp(-.12,.42,belt+.17*grit)*ramp(16,8,y)*ramp(.2,1.8,y)
     if(!weight)continue
     const row=.094*bank+.15*y+.071*grit,band=floor(row)
     const tone=n(x*.046,band*19.7)
     field.copy(fallow).lerp(stubble,ramp(-.53,.47,tone+.17*soil))
     field.lerp(straw,ramp(-.24,.75,soil+.32*grit)*.71)
     field.lerp(shade,.58*ramp(.18,.015,abs(row-band-.38)))
     field.multiplyScalar(.92+.14*grit+.12*soil)
     const c=paper.array,w=weight*.92
     c[i]=mix(c[i],field.r,w);c[i+1]=mix(c[i+1],field.g,w);c[i+2]=mix(c[i+2],field.b,w)
   }
   paper.needsUpdate=true
 }
 grove('黄栌',[[1499,-38,.98],[1485,-29,.88],[1481,-32,.67],[1505,-24,.75],
    [1542,-42,.89],[1545,-63,.79],[1550,-54,1.07],[1569,-40,.79],[1471,-25,.86]])
 grove('苍松',[[1496,-31,.69],[1482,-28,.92],[1478,-29,.63],[1504,-58,.67],
    [1503,-55,.97],[1546,-57,1.09],[1544,-48,.72],[1556,-54,.88],[1560,-71,.67]])
 grove('山丛',[[1498,-34,.76],[1496,-33,.42],[1486,-28,.47],[1500,-27,.59],
    [1502,-51,.63],[1544,-55,.83],[1541,-45,.7],[1542,-46,.79],[1549,-55,.58]])
 // The telegraph line runs uphill of the road. Leave the whole span
 // outside the Beiping courtyard, including the bend at the fork.
 const road=trail([[1432,-31],[1467,-42],[1480,-50],[1501,-43],[1523,-36.5],
   [1547,-35],[1561,-30],[1582,-33],[1607,-24],[1633,-21],[1652,-20],[1666,-19]],2.88,0xc7a36e)
 trail([[1536,-36],[1541,-47],[1540,-55],[1545,-71],[1562,-79]],1.5,0xb79268)
 for(const [x,z,w,d,a] of [[1491,-36,9,4.5,-.14],[1484,-33,4.4,6.2,.1],[1517,-54,8,5,-.19],[1527,-53,8.6,4.3,-.08],
   [1531,-60,5.4,7,.01],[1518,-62,9.1,5,.08],[1548,-50,5.1,3.8,.31],
   [1590,-22,10.3,5.1,-.3],[1600,-18,7.7,5.7,-.16],[1606,-11,5,4,.21]]){
   if(x<1510||x>1535)homeLot(x,z,w,d,a,2,3.1,true)
 }
 // Sample the actual road, then hang each span of wire between two
 // measured cross-arms. Their feet rest on the rendered slope.
 let last
 for(let j=0;j<9;j++){
   const [u,,v,a]=road.sample(.092+j*.108)
   const x=u+3.14*cos(a),z=v-3.14*sin(a),h=H(x,z),y=h+8.6
   clear(x,z,1.52)
   rod([x,h-.42,z],[x,y+.26,z],.162,cedar,.09,7)
   const wires=[-.93,.93].map(d=>[x+d*cos(a),y,z-d*sin(a)])
   rod(...wires,.099,timber)
   for(const [i,p] of wires.entries()){
     p[1]+=.2
     rod([p[0],y,p[2]],p,.088,parchment)
     if(!last)continue
     const line=t=>{const q=blend(last[i],p,t);q[1]-=3.3*t*(1-t);return q}
     for(let k=0;k<10;k++)rod(line(k/10),line((k+1)/10),.022,ink)
   }
   last=wires
 }
 carrier(road,.39)
 seed=saved
})

// Resolve the instanced dwellings against the same survey as their lanes.
// Two gentle shears keep neighbouring roofs on one winding street instead
// of scattering them independently. The swale is fixed to the mountains.
function villages(){
 const doorways=[],openings=[],m=new T.Matrix4(),pose=new T.Object3D()
 const reserve=window.ShanPlaces.reserved,roofs=[]
 // Project both eaves into each other's local axes before setting a
 // foundation. A sharp bend or a side wing must not join two roofs.
 const overlaps=(a,b)=>{
   const x=a.x-b.x,z=a.z-b.z,c=abs(a.c*b.c+a.s*b.s),s=abs(a.c*b.s-a.s*b.c)
   return abs(x*a.c-z*a.s)<a.w+b.w*c+b.d*s&&abs(x*a.s+z*a.c)<a.d+b.d*c+b.w*s
 }
 for(const mesh of scene.children){
   if(!mesh.isInstancedMesh||!mesh.instanceColor||!mesh.userData.far||mesh.userData.near!==mesh.userData.far)continue
   const colours=mesh.instanceColor.array
   let kept=0
   for(let j=0;j<mesh.count;j++){
     mesh.getMatrixAt(j,m)
     const u=m.elements[12],v=m.elements[14],k=m.elements[5]
     const grain=sin(2.98*u+3.1*v),bend=3.46*sin(.083*v+.018*u)
     const yaw=-.33*cos(.109*(u+bend)-.016*v)+.094*grain+(sin(.86*v+.29*u)<-.72?PI/2:0)
     const w=min(1.13,k*(.92+.08*sin(.34*u))),d=k*.917,h=k*(.95+.13*grain)
     // A patch of dark trees breaks the run of roof ridges. Do not
     // increase the original population of the forest or its draw cost.
     if((kept||j+1<mesh.count)&&sin(u*.42+v*.234)>.908){
       openings.push([u,v]);continue
     }
     let site
     for(const b of [1,.52,0]){
       const x=u+b*bend,z=v+b*3.32*sin(.109*x-.016*v),a=b?yaw:atan2(m.elements[8],m.elements[10])
       if(reserve(x,z,b?6.1:0)||blocked(x,z))continue
       if(b&&clearings.get(cell(x,z))?.some(hit=>hit(x,z)))continue
       const c=cos(a),s=sin(a),plan={x,z,c,s,w:3.51*w,d:2.97*d}
       if(roofs.some(p=>abs(p.x-x)<11&&abs(p.z-z)<11&&overlaps(p,plan)&&overlaps(plan,p)))continue
       const levels=both.flatMap(i=>both.map(t=>H(x+i*2.9*w*c+t*2.25*d*s,z+t*2.25*d*c-i*2.9*w*s)))
       const base=max(...levels),low=min(...levels)
       if(b&&(low<.4||base-low>2.5))continue
       roofs.push(plan)
       site={X:x,Y:b?base-.12:m.elements[13],Z:z,A:a,low,w,h,d,grain}
       break
     }
     if(!site){openings.push([u,v]);continue}
     const {X,Y,Z,A}=site
     pose.position.set(X,Y,Z);pose.rotation.set(0,A,0)
     pose.scale.set(w,h,d);pose.updateMatrix()
     mesh.setMatrixAt(kept,pose.matrix)
     const f=colours[3*j]*(.94+.19*grain)
     colours.set([f*(1+.14*grain),f,f*(1-.19*grain)],3*kept++)
     at(X,Y,Z,A)
     footprint(solids,5.98*w,4.65*d)
     const r=4.98*max(h,w,d)
     clear(X,Z,r,r,(a,b)=>abs(a-X)<r&&abs(b-Z)<r)
     if(!reserve(X,Z,6.1)){
       const x=X+S*3.59*d,z=Z+C*3.59*d
       doorways.push({...site,x,z})
     }
   }
   mesh.count=kept;mesh.computeBoundingSphere()
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
 home()
 for(const [x,z] of openings){
   if(reserve(x,z,12)||H(x,z)<.51||clearings.get(cell(x,z))?.some(hit=>hit(x,z)))continue
   grove(sin(x)<-.52?'黄栌':'苍松',[[x,z,1.26+.27*sin(z)]])
 }
 // Batch by reach. A warm earthen court links neighbouring thresholds;
 // a stone skirt closes the downhill side of the foundation.
 const bands=new Map()
 for(const house of doorways){
   const id=floor(house.X/320)
   if(!bands.has(id))bands.set(id,[])
   bands.get(id).push(house)
 }
 for(const list of bands.values())chapter('山村小径',()=>{
   for(const {x,z,X,Y,Z,A,w,h,d,low,grain} of list){
     at(X,Y,Z,A)
     if(Y-low>h*1.63)box(0,low-Y-.27,0,5.96*w,Y-low+.36,4.64*d,stone,.66)
     if(grain>.54&&X>-1150){
       const u=1.61*w,v=-.61*d
       box(u,3.63*h,v,.42,1.09*h,.43,0x67413b)
       chimneys.push([X+C*u+S*v,Z+C*v-S*u,Y+4.71*h,8+3*d])
     }
     home()
     let nearest=null,reach=15
     for(const other of list){
       if(other.x<=x)continue
       const dist=hypot(x-other.x,z-other.z)
       if(dist<reach&&abs(z-other.z)<6.6){nearest=other;reach=dist}
     }
     if(!nearest||reach<3)continue
     const {x:a,z:b}=nearest
     const mid=[(x+a)*.5,(z+b)*.5+.48*grain]
     if([mid,[x,z],[a,b]].some(([u,v])=>blocked(u,v)||reserve(u,v,3)||H(u,v)<.6))continue
     trail([[x,z],mid,[a,b]],1.35+.23*grain,0xb78d4f)
   }
 })
}
villages()
// Thin plumes are traced in world space. The breeze bends the same strand
// at every distance; neither a rotating sprite nor a screen overlay.
const ember=new T.ShaderMaterial({
 side:T.DoubleSide,transparent:true,depthWrite:false,
 uniforms:{clock:{value:0},gain:{value:1},breadth:{value:0}},
 vertexShader:`uniform float clock,breadth;
 varying vec2 v;
 varying float phase;
 attribute vec2 tuft;
 void main(){
   float h=uv.y;
   float p=clock*.66+tuft.x;
   v=uv;phase=tuft.x;
   vec3 pt=position;
   float tall=tuft.y*(1.+breadth*(3.75+sin(tuft.x)));
   float breeze=.44+.31*sin(.006*position.x-.30*clock-.86*h);
   pt.y+=h*tall;
   pt.x+=h*h*tall*breeze+(1.+breadth*3.)*(sin(13.*h-p)*(.15+h*.52)+sin(7.*h-p*.51)*h*.8);
   pt.z+=sin(9.*h-p)*h*(.73+1.56*breadth);
   vec3 across=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
   pt+=across*uv.x*(1.+breadth*3.2)*(.53+h*4.+.23*sin(18.*h-p*.96));
   gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
 }`,
 fragmentShader:`uniform float clock;
 uniform float gain;
 varying vec2 v;
 varying float phase;
 float random(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float cloud(vec2 p){vec2 a=floor(p),f=smoothstep(0.,1.,fract(p));return mix(mix(random(a),random(a+vec2(1,0)),f.x),mix(random(a+vec2(0,1)),random(a+1.),f.x),f.y);}
 void main(){
   vec2 u=v*vec2(1.9,6.)+phase-vec2(.16,.62)*clock;
   float density=.58*cloud(u)+.28*cloud(u*2.2)+.14*cloud(u*4.3);
   float a=1.-smoothstep(.04,.86,abs(v.x)+.41*(density-.4));
   a*=smoothstep(.0,.1,v.y)*(1.-smoothstep(.08,.96,v.y));
   gl_FragColor=vec4(.92,.77,.49,a*gain*(.23+.62*density));
 }`
})
function villageSmoke(){
 const p=[],uv=[],t=[],indices=[]
 const sources=[
  [-426,-1,4,11],[-374,-14.7,4.7,14],[-346,1,4,9],[-188,-2,26,11],
  ...chimneys
 ]
 for(const [x,z,base,h] of sources){
   const phase=abs(x)*.53,level=base
   for(let j=0;j<=24;j++){
     const i=p.length/3
     for(const s of both){p.push(x,level,z);t.push(phase,h);uv.push(s,j/24)}
     if(j<24)indices.push(i,i+1,i+2,i+2,i+1,i+3)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('tuft',new T.Float32BufferAttribute(t,2))
 g.setIndex(indices)
 const steam=new T.Mesh(g,ember)
 steam.name='墟里烟'
 root.add(steam)
 return steam
}
const smoke=villageSmoke()
// Keep joints independent when posing an actor, then draw its whole body
// together. Only limb vertices change. The body and its colours stay on the
// GPU, and old mobile WebGL drivers don't need multi-draw support.
function rig(item){
 const {mesh,animate}=item
 if(!mesh.children.length)return
 const bones=[...mesh.children],body=mesh.geometry
 const n=body.attributes.position.count
 const count=bones.reduce((sum,o)=>sum+o.geometry.attributes.position.count,n)
 const g=new T.BufferGeometry(),index=[]
 for(const name of ['position','normal','color']){
   const a=new T.BufferAttribute(new Float32Array(count*3),3)
   if(name!=='color')a.setUsage(T.DynamicDrawUsage)
   g.setAttribute(name,a)
 }
 let offset=0
 for(const part of [body,...bones.map(o=>o.geometry)]){
   for(const i of part.index.array)index.push(i+offset)
   for(const name of ['position','normal','color']){
     g.attributes[name].array.set(part.attributes[name].array,offset*3)
   }
   offset+=part.attributes.position.count
 }
 g.setIndex(index)
 mesh.remove(...bones)
 mesh.geometry=g
 const v=new T.Vector3(),normalMatrix=new T.Matrix3()
 const {position,normal}=g.attributes
 item.skin=()=>{
   let k=n
   for(const bone of bones){
     bone.updateMatrix()
     const a=bone.geometry.attributes
     normalMatrix.getNormalMatrix(bone.matrix)
     for(let i=0;i<a.position.count;i++,k++){
       v.fromBufferAttribute(a.position,i).applyMatrix4(bone.matrix).toArray(position.array,k*3)
       v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normalMatrix).toArray(normal.array,k*3)
     }
   }
   for(const a of [position,normal]){
     a.clearUpdateRanges();a.addUpdateRange(3*n,3*(count-n));a.needsUpdate=true
   }
 }
 animate(mesh,0);item.skin()
 g.computeBoundingSphere();g.boundingSphere.radius+=.62
}
for(const item of moving)rig(item)
thinForest()
function update(t,dt,view,camera){
 const {x,z,span}=view
 // Preserve the original furrow at opening. Resolve the ears and bundle
 // joints only when this valley approaches the visible middle distance.
 if(harvestPlot&&span<560&&hypot(x+1532,z-33)<365){
   const start=moving.length
   chapter('禾穗与谷束',()=>bindingGrain(harvestPlot))
   for(let i=start;i<moving.length;i++)rig(moving[i])
   harvestPlot=null
 }
 smoke.visible=span>384||x<1435+extra
 ember.uniforms.breadth.value=land.ramp(102,1350,span)
 ember.uniforms.clock.value=t
 ember.uniforms.gain.value=(1-.35*land.ramp(169,940,span))*(1-(view.night||0)*.88)
 for(const {mesh,level} of parts){
   const {center,radius}=mesh.geometry.boundingSphere
   const d=hypot(center.x-x,center.z-z)-radius
   mesh.visible=level===0?d<max(360,1.95*span):level===1?span<525&&d<max(186,min(314,1.09*span)):span<155&&d<max(57,span*.8)
   // From a pavilion at eye level the next century stays behind the hills.
   if(mesh.name==='江桥外'&&span<135&&x<1377+extra)mesh.visible=false
   mesh.castShadow=mesh.visible&&span<311&&d<span+36
 }
 for(const {mesh,animate,skin} of moving){
   // These poses are functions of absolute scene time, not simulations.
   if(span>=424){mesh.visible=mesh.castShadow=false;continue}
   animate(mesh,t)
   const d=hypot(mesh.position.x-x,mesh.position.z-z)
   mesh.visible=d<max(134,min(320,span*1.29))
   if(mesh.visible&&skin)skin()
   mesh.castShadow=mesh.visible&&span<160&&d<span+26
 }
}
return {update,floor:floorAt,blocks:blocked,eastLanding}
}
