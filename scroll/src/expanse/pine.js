// 松间琴席
// A freely staged encounter after 听琴图. The playable instrument is a modern
// seven-string illustration. No claim is made about the sitter or his tune.
// For the painted hand positions and the proposed nine-string reading, see
// 杨致俭《从〈听琴图〉里的琴学谈起》, 紫禁城 2022/10 pp 150–155.
// https://img.dpm.org.cn/Uploads/File/2022/10/25/u6357951133e58.pdf
window.ShanPine=function ShanPine(T,root){
 'use strict'
 const {PI,sin,cos,sqrt,abs,min,max,hypot,floor,pow,exp}=Math,TAU=PI*2
 const blend=(a,b,u)=>a+(b-a)*u
 const clamp=(v,a=0,b=1)=>min(b,max(a,v))
 const smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
 const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i))
 const xyz=(...a)=>new T.Vector3(...a),both=[-1,1]
 const put=(p,q,s=1)=>[p[0]+q[0]*s,p[1]+q[1]*s,p[2]+q[2]*s]
 const mix=(p,q,s)=>[blend(p[0],q[0],s),blend(p[1],q[1],s),blend(p[2],q[2],s)]
 let seed=23741
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const rnd=(a,b)=>a+(b-a)*rand()
 const jet=0x181719,ebony=0x271715,ink=0x1d1817,cord=0x66472c,gilt=0xbc7d35,
   brass=0x9e6d37,oak=0xa26437,maple=0x794124,tea=0x422b25,jasper=0x8ea994,
   pearl=0xede7c5,skin=0xefbb89,shade=0x9f6147,linen=0xe7dcc2,bone=0xf5e7cc
 const base=.62
 const readings=[1/8,1/6,1/5,1/4,1/3,2/5,1/2,3/5,2/3,3/4,4/5,5/6,7/8]
 function group(parent,name,x=0,y=0,z=0){
   const o=new T.Group()
   o.name=name;o.position.set(x,y,z);parent.add(o)
   return o
 }
 const ground=group(root,'松荫',0,base,0)
 const detailed=group(ground,'曲院幽坐')
 const hands=group(detailed,'抚弦')
 const rough=group(ground,'松石')
 const material=()=>new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const matte=material(),bright=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const colors=new Map()
 // A swept section may carry coordinates, two radii, and any number of
 // additional dimensions. Catmull–Rom keeps the sketched knees and elbows.
 function sample(knots,u){
   const q=clamp(u)*(knots.length-1),i=min(floor(q),knots.length-2),t=q-i
   const a=knots[max(i-1,0)],b=knots[i],c=knots[i+1],d=knots[min(i+2,knots.length-1)]
   return b.map((v,j)=>v+.5*t*(c[j]-a[j]+t*(2*a[j]-5*v+4*c[j]-d[j]+t*(3*(v-c[j])+d[j]-a[j]))))
 }
 function shape(){
   const vertices=[],rgb=[],faces=[]
   function point(p,col,k=1){
     let c=colors.get(col)
     if(!c){c=new T.Color(col);colors.set(col,c)}
     vertices.push(p[0],p[1],p[2]);rgb.push(c.r*k,c.g*k,c.b*k)
   }
   function grid(m,n,f){
     let index=vertices.length/3
     for(let i=0;i<=m;i++)for(let j=0;j<=n;j++,index++){
       f(i/m,j/n,i,j)
       if(i<m&&j<n)faces.push(index,index+n+1,index+1,index+1,index+n+1,index+n+2)
     }
   }
   function tri(a,b,c,col,k=1){
     const i=vertices.length/3
     point(a,col,k);point(b,col,k);point(c,col,k)
     faces.push(i,i+1,i+2)
   }
   function patch(a,b,c,d,col,k=1){
     const i=vertices.length/3
     point(a,col,k);point(b,col,k);point(c,col,k);point(d,col,k)
     faces.push(i,i+1,i+2,i+2,i+3,i)
   }
   function block(x,y,z,w,h,d,col,k=1){
     w*=.5;h*=.5;d*=.5
     const a=[x-w,y-h,z-d],b=[x+w,y-h,z-d],c=[x+w,y-h,z+d],e=[x-w,y-h,z+d]
     const p=[x-w,y+h,z-d],q=[x+w,y+h,z-d],r=[x+w,y+h,z+d],s=[x-w,y+h,z+d]
     patch(a,b,c,e,col,k*.5);patch(p,s,r,q,col,k*1.05)
     patch(a,p,q,b,col,k);patch(c,r,s,e,col,k);patch(a,e,s,p,col,k*.92);patch(b,q,r,c,col,k*.92)
   }
   function orb(x,y,z,w,h,d,col,n=9,k=1){
     if(n<=5){
       const p=[x,y+h,z],q=[x,y-h,z]
       let a=[x+w,y,z]
       for(let i=1;i<=n;i++){
         const b=[x+w*cos(TAU*i/n),y,z+d*sin(TAU*i/n)]
         tri(a,p,b,col,k);tri(b,q,a,col,k*.73);a=b
       }
       return
     }
     grid(max(3,n>>1),n,(u,v)=>{
       const a=PI*(u-.5),b=TAU*v
       point([x+w*cos(a)*sin(b),y+h*sin(a),z+d*cos(a)*cos(b)],col,k*(.64+.48*u))
     })
   }
   function vessel(x,y,z,profile,col,n=14){
     grid(profile.length-1,n,(u,v,i)=>{
       const [a,w,k=1,d=w]=profile[i]
       point([x+w*sin(TAU*v),y+a,z+d*cos(TAU*v)],col,k)
     })
   }
   // Parallel-transport a section along a spatial path, without rotating an
   // elbow through 180 degrees when the tangent crosses the vertical.
   function sweep(knots,m,n,section,first=[1,0,0],cap){
     let side=xyz(...first),up
     const steps=range(m+1,u=>m===knots.length-1?knots[Math.round(u*m)]:sample(knots,u))
     grid(m,n,(u,v,i,j)=>{
       if(!j){
         const dir=xyz(...steps[min(m,i+1)].slice(0,3)).sub(xyz(...steps[max(0,i-1)].slice(0,3))).normalize()
         if(abs(side.dot(dir))>.999)side=abs(dir.z)<.99?xyz(0,0,1):xyz(0,1,0)
         side.addScaledVector(dir,-side.dot(dir)).normalize()
         up=side.clone().cross(dir).normalize()
       }
       const knot=steps[i],a=v*TAU
       const [r,h,c,k=1]=section(knot,u,a,i,j)
       point([knot[0]+r*side.x+h*up.x,knot[1]+r*side.y+h*up.y,knot[2]+r*side.z+h*up.z],c,k)
     })
     if(cap){
       const centre=vertices.length/3,start=centre-n-1
       point(steps[m],cap,.53)
       for(let i=0;i<n;i++)faces.push(centre,start+i,start+i+1)
     }
   }
   function twig(knots,r,col,n=5,steps=knots.length-1,k=1){
     sweep(knots,steps,n,(q,v,a)=>{
       const d=typeof r==='function'?r(v,q):r==null?q[3]:r
       return [d*cos(a),d*sin(a),col,k]
     })
   }
   function line(a,b,r,col,s=r,n=6,k=1){twig([[...a,r],[...b,s]],null,col,n,1,k)}
   function build(parent,name,mat=matte,shadow=true){
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
     geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
     geo.setIndex(faces);geo.computeVertexNormals()
     const mesh=new T.Mesh(geo,mat)
     mesh.name=name;mesh.castShadow=mesh.receiveShadow=shadow;parent.add(mesh)
     return mesh
   }
   return {point,grid,tri,patch,block,orb,vessel,sweep,twig,line,build,vertices}
 }
 // The sounding length is 1.112 m. The bridge at the player's right is on
 // the observer's left. Marks are counted from it; string coordinates below
 // run from 0 at the tail to 1 at the bridge, in register with qin.js.
 const desk=.687,rest=.041,centre=desk+rest+.056,neck=-.531,tail=.581
 const instrument=group(group(ground,'金徽'),'漆琴')
 instrument.userData.access='playQin'
 const top=(x,z)=>centre-.0115*(z/.1)**2-.003*smooth(.39,.604,x)
 const strings=[],voices=[]
 let current=0,reserved=false,free=0,phrase=null
 const tone={value:0}
 function lacquer(){
   const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x706056,shininess:70})
   mat.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 grain;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n grain=position;')
     shader.fragmentShader=`
       varying vec3 grain;
       float grainHash(vec2 p) { vec3 a=fract(p.xyx*vec3(.103,.098,.099));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z); }
       float stain(vec2 p) {
         vec2 i=floor(p),u=fract(p);
         u=u*u*(3.-2.*u);
         return mix(mix(grainHash(i),grainHash(i+vec2(1.,0.)),u.x),mix(grainHash(i+vec2(0.,1.)),grainHash(i+1.),u.x),u.y);
       }
     `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 g=vec2(grain.x,grain.z+grain.y*.43);
       float vein=stain(g*vec2(5.,23.));
       float thread=stain(g*vec2(17.,235.)+vein*1.62);
       float crack=abs(fract(g.x*86.+.24*vein+.11*stain(g*vec2(148.,79.)))-.5);
       diffuseColor.rgb*=.69+.48*vein+.49*thread;
       diffuseColor.rgb+=vec3(.042,.012,.004)*(1.-smoothstep(.006,.078,crack))*(1.-smoothstep(.35,.68,thread));
     `)
   }
   return mat
 }
 function body(){
   const sound=shape(),parts=shape(),inlay=shape()
   const profile=[[-.608,.092],[-.598,.101],[-.56,.104],[-.495,.104],[-.476,.102],[-.453,.092],[-.396,.09],[-.365,.10],[-.342,.102],[-.287,.101],[.01,.094],[.249,.085],[.353,.082],[.412,.08],[.443,.072],[.465,.068],[.5,.068],[.514,.075],[.529,.077],[.567,.076],[.589,.073],[.602,.068]]
   const convex=z=>.0115*(z/.1)**2
   const edge=(w,x)=>centre-convex(w)-.003*smooth(.39,.604,x)
   const n=profile.length*3
   sound.grid(n,23,(u,v)=>{
     const [x,w]=sample(profile,u),z=(2*v-1)*w
     sound.point([x,top(x,z),z],0x231b1b,.68+.34*sin(v*PI))
   })
   for(const side of both){
     sound.grid(n,6,(u,v,i,j)=>{
       const [x,w]=sample(profile,u),a=edge(w,x)
       const strip=[[0,a,1],[.0014,a-.003,.68],[.002,a-.01,.82],[.002,centre-.041,.45],[.0015,centre-.044,.65],[.0015,centre-.054,.41],[-.001,centre-.056,.57]]
       const [d,y,k]=strip[j]
       sound.point([x,y,side*(w+d)],j===4?0x49241f:0x241c1b,k)
     })
     const lip=range(n+1,u=>{const [x,w]=sample(profile,u);return [x,edge(w,x)-.0016,side*(w+.0007)]})
     sound.twig(lip,.00086,0x603328,4)
   }
   sound.grid(n,1,(u,v)=>{
     const [x,w]=sample(profile,u)
     sound.point([x,centre-.056,(2*v-1)*(w-.001)],0x211617)
   })
   for(const [x,w] of [profile[0],profile.at(-1)]){
     sound.grid(1,20,(u,v)=>{
       const z=(2*v-1)*w
       sound.point([x,blend(centre-.056,top(x,z),u),z],0x341b16)
     })
   }
   sound.build(instrument,'髹漆琴身',lacquer())
   for(const [x,w,h,d] of [[neck,.096,.011,.012],[neck-.019,.093,.002,.02],[tail,.054,.004,.009]]){
     const bridge=range(21,u=>[x,centre+h-(x>0?.002:0)-convex((u*2-1)*w),(u*2-1)*w])
     parts.grid(20,4,(u,v,i,j)=>{
       const [xx,yy,zz]=bridge[i],a=PI*v
       parts.point([xx+d*.5*cos(a),yy+.0026*sin(a),zz],pearl, .73+.22*sin(a))
     })
     for(const s of both)parts.grid(20,1,(u,v,i)=>{
       const [xx,yy,zz]=bridge[i]
       parts.point([xx+s*d*.5,yy-.016*v,zz],pearl,1.-.74*v)
     })
   }
   // Mother-of-pearl inlays, flush with the arched soundboard.
   for(const [j,r] of readings.entries()){
     const x=blend(neck,tail,r),z=.083-r*.022,y=top(x,z)+.00035
     const w=j===6?.0056:.00377
     inlay.grid(2,18,(u,v,i)=>{
       const dx=sin(TAU*v)*w*u,dz=cos(TAU*v)*w*u
       inlay.point([x+dx,y+dz*(-.186)+.00041*(1-u),z+dz],i===2?0xcca977:0xfff4df,1.6+.54*sin(TAU*v))
     })
   }
   inlay.build(instrument,'十三徽',bright,false)
   for(const s of both){
     const h=centre-.056
     parts.vessel(.31,desk,.046*s,[[0,.009,.64],[.004,.013],[.01,.011],[.031,.007,.69],[.041,.016],[.043,0]],jasper)
     parts.line([.538,h,.048*s],[.603,h-.027,.048*s],.008,ebony,.008)
     parts.block(.591,centre-.021,.061*s,.035,.034,.018,0x613a22)
   }
   for(const i of range(7,(_,i)=>i)){
     const factor=(3-i)/3,z1=factor*.058,z2=factor*.041
     const a=[tail,centre+.0052-convex(z2),z2]
     const b=[neck,centre+.0142-convex(z1),z1]
     strings.push([[a[0],a[1]+base,z2],[b[0],b[1]+base,z1]])
     const r=.00089-.00006*i
     // Silk returns underneath to the two cord feet.
     const end=[.605,centre-.052,z2]
     parts.twig([a,[.602,centre+.002-convex(z2),z2],[.607,centre-.006,z2],end,[.595,centre-.058,z2],[.312,desk+.02,(i<4?.044:-.044)]],r,0xe9c59b,5)
     parts.twig([b,[neck-.02,b[1]-.011,z1],[neck-.026,b[1]-.016,z1]],r,0xf5d5a7,5)
     parts.vessel(neck-.026,desk,z1,[[.004,.002],[.015,.004],[.028,.003],[.039,.003]],0x673921,7)
     parts.vessel(neck-.026,desk,z1,[[-.037,0,.5],[-.034,.006],[-.03,.0065],[-.008,.005],[-.002,.007,.83],[.006,.004]],0x5a3022,8)
     parts.orb(neck-.026,desk-.027,z1,.0065,.002,.0065,gilt,7)
     voices.push({a,b,r,notes:[],pressed:null})
   }
   for(const x of [-.397,.306])parts.block(x,desk+.02,0,.062,.041,.17,0x302427)
   parts.build(instrument,'岳山、承露、龙龈与琴轸')
 }
 body()
 // A ribbon follows the optical axis. It is the length of the curved string
 // centreline in space, with a minimum photographic width for distant views.
 // 120 is divisible by 2, 3, 4, 5, 6 and 8. Each hui therefore coincides
 // with a mesh vertex, including the first and thirteenth.
 const segments=120
 const cordGeo=new T.BufferGeometry()
 const cordPos=new T.BufferAttribute(new Float32Array((segments+1)*7*2*3),3).setUsage(T.DynamicDrawUsage)
 const cordCol=new T.BufferAttribute(new Float32Array((segments+1)*7*2*3),3).setUsage(T.DynamicDrawUsage)
 const indices=[]
 for(let n=0;n<7;n++)for(let j=0;j<segments;j++){
   const i=(n*(segments+1)+j)*2
   indices.push(i,i+1,i+2,i+2,i+1,i+3)
 }
 cordGeo.setAttribute('position',cordPos);cordGeo.setAttribute('color',cordCol);cordGeo.setIndex(indices)
 const filament=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true,
   vertexShader:`
     varying float q;
     varying vec3 light;
     void main(){
       q=float(gl_VertexID%2)*2.-1.;
       light=color;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying float q;
     varying vec3 light;
     void main(){
       float m=abs(q);
       float opacity=1.-smoothstep(.07,.84,m);
       gl_FragColor=vec4(light,opacity);
     }`
 })
 const wires=new T.Mesh(cordGeo,filament);wires.name='七弦';wires.frustumCulled=false;instrument.add(wires)
 function pluck(index,intensity=1,position=.89,multiple=1){
   const v=voices[index]
   if(!v)return
   v.notes.length=0
   v.multiple=multiple
   v.notes.push({t:current,amount:clamp(intensity,.07,1.2),u:clamp(position,.035,.965)})
 }
 function damp(index){
   const targets=index==null?voices:voices.slice(index,index+1)
   for(const v of targets){v.notes.length=0;v.pressed=null}
 }
 function practice(on=true){reserved=!!on}
 function press(index,position){
   if(voices[index])voices[index].pressed=position==null?null:clamp(position,.005,.96)
 }
 function vibrate(camera,t){
   const c=camera.position
   const y=c.y-root.position.y-base-centre,z=c.z-root.position.z
   const magnitude=max(.001,hypot(y,z)),by=z/magnitude,bz=-y/magnitude
   // Keep the wire centre on the strings' line of sight, even at a steep angle.
   const floorWidth=min(.0043,.00242*magnitude/max(.35,camera.zoom))
   let ptr=0
   for(const [index,v] of voices.entries()){
     const {a,b,notes,pressed}=v
     while(notes.length&&t-notes[0].t>3.4)notes.shift()
     const width=max(v.r*2.3,floorWidth*(1.18-.041*index))
     // A stopped string has a second fixed point on the convex soundboard.
     // Only the speaking side of the finger moves. The two-dimensional
     // oscillation is in instrument space, independent of the eye direction.
     const stop=pressed??0
     const contact=stop?top(blend(a[0],b[0],stop),blend(a[2],b[2],stop))+v.r:0
     let mode=0,overtone=0,vertical=0,energy=0
     for(const note of notes){
       const age=max(0,t-note.t),phase=TAU*(13+index*.71)*age
       const force=exp(-age*(1.75+.16*index))*note.amount
       const attack=clamp((note.u-stop)/(1-stop),.04,.96)
       mode+=.0068*force*sin(phase)
       overtone+=.0023*force*sin(phase*2.03)*cos(attack*PI)*exp(-age*2)
       vertical+=.0024*force*sin(phase*1.02+.72)
       energy+=force
     }
     const partial=stop?1:v.multiple||1
     const pin=stop?Math.round(stop*segments):-1
     for(let j=0;j<=segments;j++){
       const u=j===pin?stop:j/segments,rel=max(0,u-stop)/(1-stop)
       const wave=sin(PI*rel*partial)
       const x=blend(a[0],b[0],u)
       const line=stop?(u<stop?blend(a[1],contact,u/stop):blend(contact,b[1],rel)):blend(a[1],b[1],u)
       const h=line+vertical*wave
       const depth=blend(a[2],b[2],u)+mode*wave+overtone*sin(2*PI*rel*partial)
       const sheen=(.71+.33*cos(u*9-index*.34)+energy*(.53+1.8*wave))*(.82-.033*index)
       for(const side of both){
         cordPos.setXYZ(ptr,x,h+width*side*by,depth+width*side*bz)
         cordCol.setXYZ(ptr,sheen,sheen*.852,sheen*.58)
         ptr++
       }
     }
   }
   cordPos.needsUpdate=cordCol.needsUpdate=true
 }
 // Establish the true optical outline before the lens measures the stage.
 vibrate({position:{y:root.position.y+base+centre+1,z:root.position.z+.51},zoom:1},0)
 function grain(){
   const m=material()
   m.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 grain;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n grain=position;')
     shader.fragmentShader='varying vec3 grain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       float x=grain.x,z=grain.z,y=grain.y;
       float d=.5+.48*sin(x*2.62+z*.76);
       float f=y>.53 ? z+y+.0016*sin(19.*x)+.004*cos(7.*x+z*41.) : x+z+.0013*sin(y*16.);
       float veins=sin(f*1062.)*.62+sin(f*922.+2.*d)*.21+sin(f*638.73)*.16;
       diffuseColor.rgb*=1.+.19*veins+.08*d;
     `)
   }
   return m
 }
 function furniture(){
   const b=shape(),e=shape()
   b.block(0,desk-.013,0,.977,.026,.488,0x925c35)
   b.block(0,desk-.031,0,.952,.009,.463,0xb37740)
   b.block(0,desk-.04,0,.943,.014,.452,0x713d23)
   // Dark felt and a narrow woven border under the lacquer.
   e.block(0,desk+.001,0,.834,.004,.316,0x263033)
   for(const s of both){
     b.block(0,desk-.021,.244*s,.979,.003,.003,0xc79457)
     b.block(0,desk-.033,.231*s,.951,.003,.003,0x5e2c17)
     b.block(0,desk-.103,.205*s,.866,.133,.021,0x844924)
     for(const h of [.049,.054,.15,.16,.164])b.block(0,desk-h,.217*s,.87,.004,.006,h===.15?gilt:0xb07940)
     e.block(0,desk+.004,.154*s,.833,.0008,.002,brass)
     e.block(.413*s,desk+.004,0,.002,.0008,.306,brass)
     for(let j=0;j<11;j++){
       const x=(j-5)*.076
       const r=.032,z=s*.2161,c=desk-.103
       for(const a of both){
         b.line([x-r,c,z],[x,c+r*a,z],.0019,0xbb803e,undefined,4)
         b.line([x+r,c,z],[x,c+r*a,z],.0019,0xbb803e,undefined,4)
       }
       b.orb(x,c,z,.009,.009,.002,0xa56a33,6)
       for(const side of both)b.line([x+.029*side,c-.031,z],[x+.029*side,c+.031,z],.001,0x733c1c,.001,4)
     }
     b.block(.43*s,desk-.102,0,.021,.102,.411,oak)
     for(const h of [.282,.369,.473])b.block(.434*s,h,0,.014,.016,.41,0x875435)
     for(const k of both){
       b.block(.433*s,.331,.205*k,.028,.66,.028,0x92572f)
       b.block(.433*s,.023,.205*k,.03,.046,.03,0x55371e)
       b.block(.433*s,.047,.205*k,.03,.0025,.03,brass)
       b.block(.433*s,.507,.205*k,.03,.018,.03,0xb67740)
       b.line([.43*s,.43,.205*k],[.34*s,.525,.205*k],.011,oak,.011,4)
       b.line([.421*s,.515,.205*k],[.386*s,.474,.205*k],.008,maple,.008,4)
     }
   }
   b.build(detailed,'琴案 · 菱花牙板与木榫',grain())
   const x=-.823,z=-.24,top=.956
   for(const a of both)for(const k of both){
     const m=x+a*.143,n=z+k*.208
     e.line([m,0,n],[m,top,n],.009,ebony,.013,8)
     for(const [h,w] of [[.033,.012],[.631,.013],[.823,.016],[.849,.0144],[.915,.017]]){
       e.orb(m,h,n,w,.012,w,0x3a241c,6)
     }
   }
   e.block(x,top-.014,z,.357,.028,.488,0x241918)
   e.block(x,top-.03,z,.341,.012,.462,0x35201b)
   for(const k of both)for(const h of [.55,.9]){
     e.block(x,h,z+k*.208,.29,.015,.014,tea)
     e.block(x+k*.143,h,z,.014,.015,.417,tea)
   }
   e.vessel(x,top,z,[[0,0],[.001,.074,.71],[.006,.085],[.009,.104,1.4],[.014,.116],[.017,.116,1.32],[.016,.108],[.007,.081,.74],[.007,0]],0xcaae6e,36)
   for(let j=0;j<3;j++){
     const a=j*TAU/3
     e.line([x+.05*sin(a),top+.009,z+.05*cos(a)],[x+.026*sin(a),top+.037,z+.026*cos(a)],.005,jasper,.012,9)
   }
   e.vessel(x,top,z,[[.022,.012],[.028,.046],[.035,.05,1.08],[.042,.031],[.059,.02],[.068,.023],[.073,.037],[.081,.041],[.09,.037],[.094,.031],[.106,.029],[.126,.033],[.158,.046],[.18,.063],[.184,.067],[.187,.061],[.189,.046],[.195,.04],[.202,.033],[.206,.019],[.209,.006]],0xaac1ac,36)
   for(const [h,r] of [[.037,.046],[.079,.04],[.185,.066]])e.twig(range(30,v=>[x+sin(v*TAU)*r,top+h,z+cos(v*TAU)*r]),.0018,0xebd392,4)
   for(let j=0;j<13;j++){
     const a=TAU*j/13
     e.twig(range(9,u=>[x+sin(a+.064*sin(PI*u))*(.03+.031*u*u),top+.12+.058*u,z+cos(a+.064*sin(PI*u))*(.03+.031*u*u)]),v=>.0025*sin(PI*v),0xc5d3af,4)
     e.orb(x+sin(a)*.033,top+.202,z+cos(a)*.033,.002,.003,.002,0x655340,5)
   }
   e.orb(x,top+.212,z,.011,.011,.011,0xb59c6a)
   e.build(detailed,'香几 · 青瓷炉')
   return [x,top+.215,z]
 }
 function smoke(from){
   const count=60,idx=[]
   for(let j=0;j<count;j++){
     const n=j*2
     idx.push(n,n+1,n+2,n+2,n+1,n+3)
   }
   const geometry=new T.BufferGeometry()
   const positions=new T.BufferAttribute(new Float32Array((count+1)*6),3).setUsage(T.DynamicDrawUsage)
   const uvs=new T.BufferAttribute(new Float32Array((count+1)*4),2)
   for(let j=0;j<=count;j++)for(let i=0;i<2;i++)uvs.setXY(2*j+i,i,j/count)
   geometry.setAttribute('position',positions);geometry.setAttribute('uv',uvs);geometry.setIndex(idx)
   const veil=new T.ShaderMaterial({
     transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{phase:tone},
     vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`
       varying vec2 q;
       uniform float phase;
       void main(){
         float u=q.x*2.-1.,v=q.y,p=v*27.-phase*2.65;
         float s=sin(p+cos(phase+v*13.))*v;
         float a=exp(-6.*(u-.35*s)*(u-.35*s));
         float w=exp(-36.*(u+.48*s)*(u+.48*s));
         gl_FragColor=vec4(.91,.91,.81,(.18*a+.22*w)*smoothstep(.0,.043,v)*(1.-smoothstep(.11,.97,v)));
       }`
   })
   const stream=new T.Mesh(geometry,veil);stream.name='篆烟';stream.frustumCulled=false;stream.raycast=()=>{};detailed.add(stream)
   return (t,camera)=>{
     tone.value=t
     const a=camera.matrixWorld.elements
     for(let i=0;i<=count;i++){
       const v=i/count,k=v*v
       const w=.009+v*.055+k*.136
       const dx=v*.051*sin(17*v-t*2.3)+k*.147*cos(8*v-t)+k*.126
       const dy=.92*v+.026*sin(v*16-t*.61)*v
       const dz=.086*v*cos(12*v-t*1.35)+.066*k
       for(let j=0;j<2;j++){
         const r=w*(j*2-1)
         positions.setXYZ(i*2+j,from[0]+dx+a[0]*r,from[1]+dy+a[1]*r,from[2]+dz+a[2]*r)
       }
     }
     positions.needsUpdate=true
   }
 }
 // A quiet earth terrace, washed into the surrounding terrain. Soft shadows
 // at the feet and the foot of the trunk are independent of sunlight.
 function elevation(x,z){
   const d=hypot(x*.93,z)
   return -smooth(3.3,8.7,d)*(.77+.14*cos(x*2)+.076*sin(z*4))
 }
 function floorAt(x,z){
   if(x*x+z*z<24)return base+elevation(x,z)
   return null
 }
 function terrace(){
   const b=shape()
   const stain=(x,z,a,b)=>exp(-x*x/(a*a)-z*z/(b*b))
   b.grid(49,82,(u,v)=>{
     const a=v*TAU,r=u*9.3
     const x=r*cos(a),z=r*sin(a)
     const shadow=.43*stain(x,z,.81,.3)+.36*stain(x-.045,z+.47,.45,.39)
      +.38*stain(x+1.39,z-.98,.59,.48)+.47*stain(x-1.41,z-1.16,.61,.45)
      +.29*stain(x+1.95,z-.96,.26,.26)+.32*stain(x+.83,z+.241,.33,.36)
      +.41*stain(x-1.07,z+1.19,.95,.71)+.29*stain(x-basinX,z-basinZ,.31,.29)
     const edge=smooth(2.3,5.36,r+.44*sin(a*7)+.4*sin(r*3+4*a))
     const color=new T.Color(0xbe995f).lerp(new T.Color(0x899454),edge).lerp(new T.Color(0xe7bd78),smooth(3.64,5.72,r))
     const value=(1-shadow)*(.91+.054*sin(z*9+x*3)+.036*sin(z*22-x*7)+.052*cos(x*4-z*5))
     b.point([x,elevation(x,z),z],color.getHex(),value)
   })
   const mat=material()
   mat.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec2 earth;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n earth=position.xz;')
     shader.fragmentShader='varying vec2 earth;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec3 p=fract(vec3(floor(earth*183.).xyx)*.103);
       p+=dot(p,p.yzx+33.33);
       float n=fract((p.x+p.y)*p.z);
       float d=sin(earth.x*3.+sin(2.*earth.y))+cos(earth.y*3.71+cos(earth.x*1.7));
       diffuseColor.rgb*=.928+.123*n+.048*d;
     `)
   }
   b.build(rough,'松下清庭',mat,false).receiveShadow=true
 }
 // The four figures have independent bearing, hairlines, expressions and
 // breathing. Their faces are modelled in head space, never camera-facing.
 const motion=[]
 // Visible weave follows the cloth itself and falls away into broad washes
 // below its optical resolution. Nothing is painted in screen coordinates.
 const silk=material()
 silk.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 warp;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n warp=position;')
   shader.fragmentShader='varying vec3 warp;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 w=vec2(warp.x+.61*warp.z,warp.y);
     float wisp=sin(w.x*43.+sin(18.*w.y))*.069+cos(61.*w.y+w.x*12.)*.035;
     vec2 weft=vec2(w.x+.003*sin(w.y*32.),w.y+.0024*cos(w.x*29.))*2250.;
     vec2 stitch=cos(weft)*(1.-smoothstep(vec2(.6),vec2(3.4),fwidth(weft)));
     float embroidery=sin(134.*(w.x+w.y))*sin(142.*(w.x-w.y));
     float sheen=.04*smoothstep(.4,.85,embroidery);
     diffuseColor.rgb*=1.+wisp+sheen+.155*stitch.x+.123*stitch.y;
   `)
 }
 const g=(x,y)=>exp(-x*x-y*y)
 function head(parent,style){
   const child=style==='attendant',artist=style==='player',listener=style==='green'
   const h=group(parent,child?'侍童':artist?'俯首':'侧耳',0,child?1.229:1.214,child?.037:artist?.106:listener?.109:.13)
   const b=shape(),eyes=shape()
   const jaw=child?.94:listener?1.08:artist?1.02:.966
   const rx=y=>.085*sqrt(max(0,1-(y/.117)**2))*jaw*(1+.15*min(0,(y+.03)/.071))
   const rz=y=>.099*sqrt(max(0,1-(y/.117)**2))
   const relief=(x,y)=>{
     const q=abs(x)
     const nose=(child?.75:1)*(.013*g(x/.008,(y+.005)/.031)+.019*g(x/.011,(y+.026)/.009)+.006*g((q-.011)/.005,(y+.028)/.006))
     return nose+.0045*g((q-.037)/.025,(y+.02)/.016)-.006*g((q-.034)/.019,(y-.004)/.009)
       +.0042*g((q-.036)/.021,(y-.022)/.01)+.0049*g(x/.025,(y+.047)/.017)
       +.008*g(x/.029,(y+.084)/.023)-.0028*g(x/.003,(y+.038)/.006)
   }
   const face=(x,y,d=0)=>[x,y,rz(y)*sqrt(max(0,1-(x/rx(y))**2))+relief(x,y)+d]
   const warm=child?0xffd4a2:listener?0xf8c997:artist?0xffcc95:0xfec78e
   const dark=0x281c18
   b.grid(artist?43:27,artist?58:41,(u,v)=>{
     const y=.117*sin(PI*(u-.5)),a=v*TAU
     const x=rx(y)*sin(a),z=rz(y)*cos(a)
     const blush=g((abs(x)-.042)/.024,(y+.016)/.018)
     const temple=g((abs(x)-.037)/.018,(y-.007)/.012)
     const bridge=.21*g(x/.007,(y+.009)/.024)+.12*g(x/.01,(y+.026)/.008)-.26*g((x-.008)/.009,(y+.013)/.023)
     const color=new T.Color(warm).lerp(new T.Color(0xbe5d47),.33*blush+.25*temple).getHex()
     b.point([x,y,z+relief(x,y)*smooth(.12,.72,cos(a))],color,1.3+1.24*y+.35*cos(a)-.19*temple+bridge)
   })
   for(const s of both){
     b.orb(s*.084,-.012,.001,.014,.025,.016,warm,11)
     b.orb(s*.092,-.012,.002,.007,.017,.012,0xb96d49,8)
     b.twig([[s*.084,-.028,.01],[s*.095,-.018,.012],[s*.099,-.009,.007],[s*.098,.008,.001],[s*.088,.012,-.009]],.003,warm,6,11)
     const arc=(x0,w,fy,r,c,offset=.001)=>{
       b.twig(range(13,t=>face(s*(x0+w*t),fy(t),offset)),v=>r*pow(max(0,sin(PI*v)),.53),c,5)
     }
     // Ink-drawn eyebrow and lashes. The lower lid remains fixed when
     // the upper lid closes; the iris descends with it.
     const lean=artist?-.0004:child?.002:listener?-.0017:-.0013
     const low=t=>.0015+lean*t+.0008*cos(t*TAU)+.00056*t*t*t
     const gap=child?.0062:artist?.0057:listener?.0046:.0039
     const across=child?.035:.036
     const start=.015
     const iris=clamp(.48+s*(artist?-.04:listener?.082:child?.058:-.087),.29,.71)
     eyes.grid(3,19,(u,v)=>{
       const x=s*(start+across*v),f=sin(PI*v)
       const height=low(v)+u*f*gap
       const pupil=abs(v-iris)<.122
       eyes.point(face(x,height,.00175),pupil?0x291f1c:0xf5dfb9,pupil?.86:.88)
     })
     eyes.twig(range(15,v=>face(s*(start+across*v),low(v)+gap*sin(v*PI),.0023)),v=>.00113*sqrt(max(0,sin(v*PI))),dark,5)
     eyes.orb(...face(s*(start+across*iris-.0014),.0048,.0021),.00062,.00065,.00068,pearl,5)
     arc(start,across,t=>low(t)-.00025,.00103,0x79402d,.0014)
     arc(.014,.04,t=>low(t)+.004+gap*sin(PI*t),.00087,0xb06f4d)
     arc(.010,.05,t=>.022+.0059*sin(PI*(t+.14))+(artist?-.0011:-.002)*t,.00271,dark,.00116)
     arc(.011,.048,t=>.024+.005*sin(PI*(t+.16)),.00162,0x3d241d,.00163)
     arc(.004,.01,t=>-.0303+.0017*sin(t*PI),.00111,0x7e4335)
     if(!child)arc(.04,.019,t=>-.007+.005*t*t,.00065,0xb46e4f)
     for(const j of [-1,1]){
       arc(0,.021,t=>-.05+j*(.0018*(1-t)+.0013*sin(t*PI))+.001*t-.0012*sin(t*TAU),.00225,j>0?0x984b3e:0xc46850,.0015)
     }
     arc(0,.023,t=>-.05+.001*t-.0012*sin(t*TAU),.00091,0x683226,.00256)
     if(!child){
       // A fine, tapered moustache and a loose handful of beard hairs.
       const whisker=(u,k)=>face(s*(.001+.027*u),-.039-.004*u-.019*u**3+k*.004,.003+.003*sin(PI*u))
       b.twig(range(13,t=>whisker(t,0)),v=>.0054*(1-.9*v**2),0x443126,7)
       for(let j=0;j<6;j++){
         b.twig(range(9,v=>whisker(v*1.05,j*.31-.77)),v=>.00075*(1-v*.94),j===1?0x896b4c:0x392722,4)
       }
     }
   }
   if(!child){
     const length=listener?.043:artist?.096:.055
     const a=face(0,-.068,0)
     b.sweep([[0,-.065,a[2],.01],[0,-.083,a[2]+.002,.014],[0,-.106,a[2]+.008,.011],[.002,-.079-length,a[2]+.031,.001]],12,14,(k,t,q)=>[k[3]*cos(q),k[3]*.62*sin(q),listener?0x745a3f:0x493629,.98+.3*cos(8*q)])
     for(let j=0;j<15;j++){
       const x=rnd(-.015,.015),y=-.067-abs(x)*.57,len=length*rnd(.67,1.14)
       b.twig([face(x,y,.002),[x*1.04,-.092,a[2]+rnd(.001,.015)],[x*.78,-.083-.6*len,a[2]+.015],[x*.39,-.083-len,a[2]+.034]],t=>.00111*(1-.92*t),j%4===1?0xb8a78c:0x392d21,3,6)
     }
   }
   // A swept hair cap follows the skull; its seam descends at the temples.
   const hair=child?0x201d1c:artist?0x231e1a:0x241f1d
   const sweep=(t,a,k=1)=>{
     const front=cos(a),edge=-.438+1.036*front-.054*cos(2*a)+.028*cos(4*a)
     const phi=blend(edge,PI*.5,t),h=sin(phi),r=k*(1+.087*t+.07*sin(PI*t))
     return [.088*jaw*sin(a)*r*cos(phi),.008+.12*h,-.004+.105*front*r*cos(phi)]
   }
   b.grid(16,39,(u,v)=>b.point(sweep(u,v*TAU),hair,1+.19*cos(v*TAU*22)+.35*u))
   for(const s of both){
     b.twig([[s*.065,.044,.05],[s*.077,.021,.036],[s*.078,.002,.029],[s*.071,-.017,.028],[s*.068,-.034,.023]],t=>.011*(1-.96*t),hair,7,10)
     if(artist||child)for(let j=0;j<11;j++){
       b.twig(range(11,t=>sweep(t*.91,s*(.036+.181*j+t*.147),1.01)),t=>.00119*sin(PI*t),j%3?0x322820:0x47382b,4)
     }
   }
   if(artist){
     b.vessel(0,.108,-.013,[[0,.059,.7,.057],[.006,.062,.85,.061],[.032,.052,1,.051],[.04,.046,.9,.043],[.041,0]],0x432b1d,25)
     b.vessel(0,.113,-.013,[[0,.062,1,.061],[.002,.062,1,.061]],0xac7940,25)
     b.line([-.089,.125,-.014],[.094,.125,-.014],.003,ink,.0021,8)
     b.orb(.09,.125,-.014,.007,.006,.007,brass,7)
     b.orb(-.026,.145,-.012,.025,.009,.041,0x493224)
     b.orb(.026,.145,-.012,.025,.009,.041,0x493224)
     for(let j=0;j<10;j++){
       const a=TAU*j/10
       b.line([.059*sin(a),.118,-.013+.058*cos(a)],[.051*sin(a),.14,-.013+.051*cos(a)],.0013,0x2d201e,.001,4)
     }
   }else if(child){
     b.orb(-.013,.023,-.048,.1,.111,.091,hair,19)
     for(const s of both){
       b.orb(s*.048,.085,-.037,.043,.046,.048,hair,15)
       b.orb(s*.064,-.049,-.064,.043,.046,.051,hair,13)
       b.twig([[s*.059,.03,.067],[s*.061,.011,.065],[s*.072,-.019,.048]],t=>.0048*(1-.91*t),hair,5,6)
     }
   }else{
     b.vessel(0,.028,-.013,[[0,.094,.92,.113],[.006,.096,.86,.114],[.04,.085,.77,.111],[.079,.069,.85,.086],[.107,.064,.81,.062],[.12,0]],listener?0x242221:0x201e1e,24)
     b.twig(range(30,t=>[.094*sin(t*TAU),.029,-.013+.114*cos(t*TAU)]),.00146,0x74604a,4)
     b.orb(0,.118,-.046,.058,.049,.062,0x282523,13)
     b.orb(.002,.121,-.076,.048,.068,.047,ink,11)
     for(const s of both){
       b.sweep([[0,.062,-.104,.033],[s*.032,.025,-.126,.021],[s*.067,-.012,-.166,.016],[s*.088,-.06,-.196,.004]],9,6,(k,t,a)=>[k[3]*cos(a),.0029*sin(a),0x302521])
     }
   }
   b.build(h,'鬓发与眉目')
   const eyelids=eyes.build(h,'凝神',matte,false)
   const attribute=eyelids.geometry.attributes.position
   const rest=attribute.array.slice()
   const offset=child?2.1:artist?.4:listener?3.1:1.24
   let held=0
   motion.push((t,dt)=>{
     const phase=(t+offset)%(5.07+offset)
     const shut=smooth(0,.09,phase)*(1-smooth(.1,.216,phase))
     if(shut!==held){
       held=shut
       for(let i=0;i<rest.length;i+=3){
         attribute.array[i+1]=blend(rest[i+1],.001,shut)
         attribute.array[i+2]=rest[i+2]-.00034*shut
       }
       attribute.needsUpdate=true
     }
     const breath=sin(t*1.96+offset)
     const listen=(listener?.147:artist?.074:.043)*sin(t*.49+offset)
     const drift=sin(.314*t+offset)
     const nod=(artist?.025:child?.041:.048)*sin(.82*t+offset)*(.54+.45*drift)
     const lifted=artist?-.084*free:phrase?(listener?-.075:.061)*phrase.tail:0
     h.rotation.set((artist?.126:child?-.057:listener?-.235:.258)+.013*breath+nod+lifted, (artist?-.338+.192*free:listener?.246:child?.332:.083)+listen, (listener?.161:artist?-.035:.061)+.006*cos(t*.75),'YXZ')
     h.position.y=(child?1.229:1.214)+.005*breath+.009*(artist?free:0)
     h.position.x=.006*sin(t*.38+offset)-.009*(artist?1-free:0)
   })
   return h
 }
 // Folds concentrate at the knees and spread under the weight of the hem.
 function garment(parent,style){
   const b=shape(),artist=style==='player',child=style==='attendant',red=style==='red',green=style==='green'
   const robe=artist?0x5b4029:child?0x41595a:red?0xc43925:0x4e8e7d
   const trim=artist?0x211a18:child?0x233238:red?0x7d241e:0x235854
   const accent=artist?0x714927:child?0xb38345:red?0xc77838:0x619580
   // Horizontal sections x radius, depth radius, centre of depth.
   const sections=child?[
    [.134,.152,.125,.007],[.145,.15,.123,.007],[.28,.136,.113,0],[.5,.13,.103,.006],[.73,.135,.121,.004],[.751,.13,.115,.002],[.84,.155,.124,0],[.983,.157,.114,.011],[1.046,.142,.106,.018],[1.107,.081,.082,.025],[1.119,.061,.065,.026]
   ]:[
    [.049,.327,.344,.189],[.065,.314,.332,.187],[.129,.29,.32,.183],[.297,.28,.316,.185],[.414,.258,.33,.155],[.489,.254,.336,.12],[.544,.237,.241,.051],[.57,.2,.167,.023],[.687,.179,.13,0],[.75,.17,.133,.008],[.806,.181,.135,.016],[.93,.19,.141,.03],[1.008,.183,.13,.034],[1.051,.145,.112,.044],[1.095,.079,.079,.049],[1.11,.069,.063,.05]
   ]
   const freq=artist?15:child?11:16
   const cuts=sections.length-1
   function folds(i,a){
     const [y,w,d,z]=sample(sections,i/cuts)
     const ang=a*freq+.67*sin(i*.59)+.65*cos(a*5+.74*i)+.15*i
     const r=1+(.013+.027*(1-smooth(.19,.94,y)))*(sin(ang)+.66*cos(ang*1.83)+.48*sin(.47*ang))
     const target=[w*r*sin(a),y+.014*(1-smooth(.034,.43,y))*cos(a*8),z+d*cos(a)*r]
     if(!child)target[2]-=.026*exp(-a*a/.092)*smooth(.15,.39,y)*(1-smooth(.49,.64,y))
     return target
   }
   b.grid(3*cuts,52,(u,v)=>{
     const i=u*cuts,a=(v-.5)*TAU,p=folds(i,a)
     const s=1.019+.17*sin(a*freq+.49*sin(i*.59)+cos(a*5+.74*i))+.086*sin(2*a*freq-i*.36)
     b.point(p,robe,s*(.68+.32*smooth(.02,.4,p[1])))
   })
   for(const mark of [.13,.65])b.twig(range(83,v=>folds(mark,(v-.5)*TAU)),mark>.5?.00167:.0041,trim,4)
   // Folded edging and the crossed under-collar follow the same pattern
   // as the robe so that the three-dimensional layers meet at the neck.
   if(artist){
     b.grid(28,18,(u,v)=>{
       const i=blend(9.28,cuts,u),a=blend(-.592,.592,v),p=folds(i,a)
       b.point(put(p,[0,.002,.011]),linen,.87+.084*sin(a*12+u*28))
     })
     for(const [j,s] of [-1,1].entries()){
       const lapel=(u,v)=>{
         const i=blend(cuts-.1,j?9.68:12.65,u)
         const a=s*(.71-(.585+.816*j)*u)-.19*s*v
         const z=.016+j*(.011-.026*smooth(.75,1,u))+.0032*sin(PI*v)
         return put(folds(i,a),[0,.002,z])
       }
       b.grid(25,5,(u,v)=>b.point(lapel(u,v),j?0xe7d7b8:bone,1.04-.08*v))
       for(const k of [.74,1])b.twig(range(28,t=>lapel(t,k)),.00095,0x947764,4)
     }
     for(const s of both){
       const seam=(t,v)=>{
         const i=t*cuts
         const a=s*(.314+.372*smooth(3,11,i)+.114*smooth(12,15,i))
         const p=folds(i,a+v*.143)
         return put(p,[.004*s,.002,.012+.013*smooth(8,11,i)])
       }
       b.grid(40,5,(u,v)=>b.point(seam(u,2*v-1),ink,.78+.22*v))
       for(const v of both)b.twig(range(41,t=>seam(t,v)),.00165,accent,4)
       const trim=(u,v)=>{
         const a=s*(.456+(PI-.456)*u)
         return put(folds(.43+.56*v,a),[.004*sin(a),.002,.005*cos(a)])
       }
       b.grid(43,3,(u,v)=>b.point(trim(u,v),ink,.76+.31*v))
     }
   }else{
     const cut=child?9.27:13.47
     b.grid(4,30,(u,v)=>{
       const a=blend(-PI,PI,v),p=folds(blend(cut,cuts,u),a)
       b.point(put(p,[.008*sin(a),.005,.01*cos(a)]),u>.53?linen:trim)
     })
     b.twig(range(41,t=>put(folds(cut,(t-.5)*TAU),[0,0,.01])),.0022,accent,4)
     if(!child){
       const lapel=range(32,t=>{
         const a=.12+1.74*sqrt(t)
         const p=folds(cut-t*3.816,a)
         return put(p,[.005*sin(a),0,.011*cos(a)])
       })
       b.twig(lapel,.0031,trim,5)
     }
   }
   b.sweep([[0,1.039,.036,.053],[0,1.08,.05,.065],[0,1.112,.068,.056],[0,1.151,child?.034:.084,.057],[0,1.184,child?.034:.089,.067]],9,18,(q,v,a)=>[q[3]*cos(a),q[3]*sin(a),skin,.78+.14*v])
   const y=child?.74:.765
   const station=child?4.8:9.3
   b.grid(4,40,(u,v)=>{
     const a=(v-.5)*TAU
     const p=folds(station,a)
     b.point([p[0]*1.1,y+.032*(u-.5)+.012*sin(a),p[2]*1.17+.01],child?gilt:ink,u>.79?1.36:.89)
   })
   for(let i=0;i<8;i++){
     const a=(i-3.5)*.33,p=folds(station,a)
     b.orb(p[0]*1.114,y+.012*sin(a),p[2]*1.18+.011,.0044,.0045,.004,child?ink:brass,6)
   }
   for(const s of both){
     const z=child?.005:.305
     const x=child?.055*s:.125*s
     b.line([x,.026,z],[x,.3,z],child?.046:.042,linen,child?.045:.045,10)
     b.orb(x,.035,z+(child?.053:.181),.052,.035,.112,artist?ink:linen,11)
     b.orb(x,.015,z+(child?.052:.182),.053,.012,.11,artist?0xd4be96:0x886546,10)
     b.orb(x,.05,z+(child?.123:.253),.043,.019,.046,artist?0x211a15:bone,9)
   }
   // The outer sleeve hangs below the elbow; its long cross section makes
   // the folds drop vertically even where the forearm turns inward.
   function sleeve(knots,shade,soft=1,target=b){
     const samples=24
     target.sweep(knots,samples,21,(p,t,a)=>{
       const wr=sin(8*a+5*t)+.67*cos(11*a-6*t)
       const elbow=sin(t*PI)**3
       const ridge=cos(32*t+1.8*sin(a)+.21*sin(5*a))
       const crease=(.129*elbow+.028)*ridge+.035*wr
       const radius=p[3]*(1+crease),height=p[4]*(1+crease)
       const c=t>.984?trim:t>.955?accent:shade
       const wash=1-.32*elbow*pow(max(0,-ridge),3)
       return [radius*cos(a),height*sin(a),c,(.92+.081*wr+.59*crease)*soft*wash]
     },[1,0,0],trim)
   }
   // Match the rings of the open and folded sleeves exactly. Keep the
   // spectator's view continuous as the performer yields the instrument.
   const sleeveStart=b.vertices.length,folded=artist?shape():null
   for(const s of both){
     if(artist){
       const right=s<0,delta=right?-.025:.022
       const x=right?-.303:.351
       sleeve([[s*.117,1.01,.042,.049,.052],[s*.165,.969,.043,.064,.084],[s*.208,.875,.049,.082,.098],[s*.255,.744,.078,.105,.124],[s*.266,.68,.129,.118,.148],[s*.281+delta,.693,.194,.122,.164],[x,.74,.272,.098,.134],[x,.769,.316,.086,.11]],robe)
       const z=.186+.012*s
       sleeve([[s*.117,1.01,.042,.049,.052],[s*.165,.969,.043,.064,.084],[s*.207,.89,.055,.082,.098],[s*.242,.844,.083,.097,.11],[s*.245,.841,.13,.106,.114],[s*.19,.851,.164,.109,.112],[s*.1,.853,z,.094,.119],[-s*.015,.857,z,.101,.124]],robe,1,folded)
       function cuff(g,wrist,dir){
         const P=(dx,dy,dz)=>[wrist[0]+dx*dir[2]+dz*dir[0],wrist[1]+dy,wrist[2]-dx*dir[0]+dz*dir[2]]
         g.sweep([[...P(0,-.024,-.065),.066],[...P(0,-.006,-.027),.061],[...wrist,.052]],5,16,(p,t,a)=>[p[3]*cos(a),p[3]*sin(a),t>.86?pearl:linen,.86+.15*cos(a*9)],[dir[2],0,-dir[0]],shade)
         g.line(P(0,-.004,-.028),P(0,0,.008),.029,skin,.028,11)
         for(const d of [0,-.01])g.twig(range(21,t=>P(.051*cos(TAU*t),.051*sin(TAU*t),d)),d?.0024:.0038,d?0xe0c7a3:bone,6)
       }
       cuff(b,[x,.862,.329],[0,0,1])
       cuff(folded,[s*.079,.889,z],[-s,0,0])
     }else if(green||child){
       const h=child?.753:.661
       const d=s>0?.031:-.016
       sleeve([[s*.129,1.005,.035,.051,.06],[s*.17,.937,.04,.087,.091],[s*.19,.842,.081,.097,.106],[s*.189,h-.025,.144,.108,.117],[s*.14,h-.051,.204,.102,.121],[s*.079,h-.039,.233+d,.096,.112],[-s*.024,h-.031+s*.017,.241+d,.086,.096]],robe,.99)
       if(s<0){
         for(let j=0;j<3;j++){
           b.line([.014,h+.064-j*.011,.278],[.053-j*.004,h+.067-j*.011,.297],.0068,skin,.005,6)
         }
       }
     }else{
       sleeve([[s*.139,1.01,.042,.051,.054],[s*.168,.954,.057,.071,.077],[s*.187,.823,.078,.078,.086],[s*.193,.688,.152,.087,.095],[s*.167,.613,.235,.084,.093],[s*.156,.553,.375,.063,.063]],robe)
       b.sweep([[s*.164,.55,.341,.029,.027],[s*.158,.538,.388,.024,.018],[s*.154,.532,.433,.036,.016]],7,13,(q,v,a)=>[q[3]*cos(a),q[4]*sin(a),skin,.87+.16*v])
       b.orb(s*.154,.532,.435,.034,.017,.049,skin,10)
       b.twig([[s*.136,.534,.428],[s*.113,.528,.441],[s*.107,.516,.47]],t=>.0114-.005*t,skin,6,5)
       for(let i=0;i<4;i++)b.twig([[s*(.13+.015*i),.535,.452],[s*(.127+.015*i),.516,.481],[s*(.125+.015*i),.471+.023*(i===3)+abs(i-1)*.004,.495-.005*(i-1)**2]],t=>.0094-.004*t,skin,7,5)
     }
   }
   if(red){
     const fan=(u,v,k=0)=>{
       const a=v*TAU,r=u*.111
       return [-.122+.18*r*cos(a)+.045*(1-u*u)+k,.642+.81*r*cos(a),.426+r*sin(a)]
     }
     b.grid(7,28,(u,v)=>b.point(fan(u,v),0x9c684c,.99+.13*sin(6*v*PI)+.32*(1-u)))
     b.twig(range(36,t=>fan(1,t)),.0031,tea,5)
     b.twig(range(36,t=>fan(.964,t)),.0016,brass,5)
     b.twig([[-.148,.49,.427],fan(1,.5,.002),fan(0,.5,.002),fan(1,0,.002)],.0032,ink,6,16)
   }
   const robeMesh=b.build(parent,artist?'鹤氅':'衣袍',silk)
   const pos=robeMesh.geometry.attributes.position
   const original=pos.array.slice()
   const rest=folded&&new Float32Array(folded.vertices)
   // Bake the resting normals once. Only the sleeves blend on the approach.
   const normal=robeMesh.geometry.attributes.normal
   let startNormal,endNormal
   if(artist){
     startNormal=normal.array.slice(sleeveStart)
     pos.array.set(rest,sleeveStart)
     robeMesh.geometry.computeVertexNormals()
     endNormal=normal.array.slice(sleeveStart)
     normal.array.set(startNormal,sleeveStart)
     pos.array.set(original)
   }
   let last=-2,lastFree=0
   motion.push((t,dt)=>{
     const breath=sin(1.96*t+(artist?.4:child?2.1:green?3.1:1.24))
     if(abs(last-breath)<.042&&(!artist||free===lastFree))return
     last=breath
     for(let i=0;i<original.length;i+=3){
       const x=original[i],y=original[i+1],z=original[i+2]
       const breathe=smooth(.64,1.057,y)*breath
       const j=i-sleeveStart
       const fold=artist&&j>=0
       if(fold)pos.array[i]=blend(x,rest[j],free)
       pos.array[i+1]=(fold?blend(y,rest[j+1],free):y)+.004*breathe
       pos.array[i+2]=(fold?blend(z,rest[j+2],free):z)+.0026*breathe
     }
     if(artist&&free!==lastFree){
       for(let j=0;j<rest.length;j++)normal.array[j+sleeveStart]=blend(startNormal[j],endNormal[j],free)
       normal.needsUpdate=true;lastFree=free
     }
     pos.needsUpdate=true
   })
 }
 function seat(parent){
   const b=shape()
   // Tied brushwood below, tightly gathered sedge above.
   for(let i=0;i<20;i++){
     const x=rnd(-.047,.047),z=rnd(-.055,.055),y=.026+i*.009
     const a=rnd(.02,.34)+(i%2)*PI*.5,offset=[.246*cos(a),rnd(-.011,.011),.227*sin(a)]
     b.line(put([x,y,z],offset,1),put([x,y,z],offset,-1),rnd(.018,.032),i%3===0?tea:cord,.025,6)
   }
   b.vessel(0,0,-.03,[[.055,.264,.61,.228],[.136,.288,.66,.25],[.193,.307,.54,.253],[.218,.309,.6,.26],[.254,.301,.75,.244],[.351,.256,.99,.222],[.396,.211,1,.19],[.425,.153,1.05,.114],[.429,0]],0x9e6e32,21)
   for(let i=0;i<86;i++){
     const a=TAU*i/86,r=rand()*.024
     const curve=[[.122,.419],[.218,.393],[.283,.306],[.309,.236],[.312,rnd(.141,.218)]].map(([d,y])=>[(d+r)*sin(a),y,(d+r)*.845*cos(a)-.032])
     b.twig(curve,t=>.006*(1-.94*t*t),i%4?0xb28339:0x79522a,3,4,rnd(.85,1.34))
   }
   b.build(parent,'束薪为座')
 }
 // Hand geometry follows the bent knuckles, not a single rigid glove. The
 // player's thumb and picking finger are separate moving assemblies.
 function pianoHands(){
   const profiles=[
     {side:-1,wrist:[-.283,.865,-.104],centre:[-.335,.853,-.076],knuckles:[
       [[-.301,.849,-.079],[-.322,.837,-.038],[-.343,.824,-.019],[-.379,.82,-.021]],
       [[-.34,.842,-.043],[-.369,.847,-.033],[-.397,.821,-.023],[-.416,.801,-.056]],
       [[-.354,.841,-.054],[-.388,.829,-.039],[-.417,.81,-.025],[-.428,.796,-.015]],
       [[-.366,.84,-.066],[-.398,.83,-.054],[-.418,.813,-.039],[-.428,.796,-.022]],
       [[-.369,.84,-.08],[-.395,.836,-.073],[-.422,.818,-.061],[-.434,.809,-.052]]
     ]},
     {side:1,wrist:[.379,.862,-.105],centre:[.378,.848,-.059],knuckles:[
       [[.358,.853,-.091],[.344,.839,-.077],[.342,.818,-.059],[.358,.799,-.045]],
       [[.351,.845,-.039],[.342,.839,-.01],[.338,.82,.009],[.343,.806,.025]],
       [[.368,.844,-.031],[.363,.827,.009],[.359,.812,.028],[.352,.8,.04]],
       [[.389,.845,-.034],[.387,.831,.003],[.38,.812,.022],[.376,.802,.031]],
       [[.409,.844,-.039],[.415,.835,-.011],[.411,.821,.011],[.406,.815,.019]]
     ]}
   ]
   for(const {side,wrist,centre,knuckles} of profiles){
     const palm=shape(),right=side<0
     const arm=group(hands,right?'右腕':'左腕')
     const grip=group(arm,'掌',...wrist.map(v=>-v))
     motion.push(()=>{
       // Pivot around the wrist. The hands turn towards one another inside
       // the wide sleeves, leaving the soundboard visible from either side.
       arm.rotation.y=(right?2.6:-1.42)*free
       arm.position.set(blend(wrist[0],.028+side*.079,free),
         blend(wrist[1],.808,free)+sin(PI*free)*.036,
         blend(wrist[2],-.095+.012*side,free))
     })
     const axis=right?[.607,0,.794]:[1,0,0]
     const middle=knuckles[2][0]
     const heel=put(wrist,put(wrist,centre,-1),.7)
     palm.sweep([[...heel,.031,.027],[...wrist,.031,.025],[...centre,.046,.02],[...middle,.044,.014],[...put(middle,put(middle,centre,-1),.25),.033,.009]],11,18,(k,t,a)=>[k[3]*cos(a),k[4]*sin(a),skin,.85+.12*sin(a)+.061*sin(a*7)],axis)
     for(const [i,pts] of knuckles.entries()){
       palm.orb(...pts[0],i===0?.018:.013,.012,.012,skin,9)
       const B=shape()
       const size=i===0?.0135:i===4?.0082:.0105
       const track=pts.map((p,j)=>[...p,size*[1,.946,.81,.66][j]])
       B.sweep(track,8,8,(p,v,a)=>[p[3]*cos(a),p[3]*sin(a),skin,.94+.072*cos(v*PI*4)])
       const tip=pts.at(-1)
       B.orb(...tip,size*.66,size*.66,size*.66,skin,8)
       const finger=B.build(grip,i===0?'大指':i===1?'食指':'指节')
       const start=pts[0]
       finger.geometry.translate(-start[0],-start[1],-start[2])
       finger.position.fromArray(start)
       motion.push(t=>{
         const step=((t+(right?0:.12))%5.37)
         const accent=phrase?(right?phrase.hit:phrase.tail):exp(-((step-1.54)**2)/.048)
         const flick=(1-free)*accent
         if(right){
           finger.rotation.z=(i===1?-.13:i===0?.16:.019)*flick
           finger.rotation.y=(i===1?.37:i===0?-.07:.014)*flick
         }else{
           finger.rotation.x=(i===0?.149:.052)*flick
           finger.position.x=start[0]-.0034*sin((phrase?.seconds??t)*4.7)*(1-free)*(phrase?phrase.tail*2:1)
         }
       })
     }
     palm.build(grip,right?'挑':'点徽')
   }
 }
 const seats=[
     ['player',.028,-.43,0],
     ['green',-1.333,.85,1.033],
     ['red',1.273,.956,-1.53],
     ['attendant',-1.947,.934,1.217]
   ]
 function* assemble(){
   for(const [style,x,z,yaw] of seats){
     const groupName={player:'琴者',red:'垂目',green:'仰听',attendant:'童子'}[style]
     const actor=group(detailed,groupName,x,0,z)
     actor.rotation.y=yaw
     if(style==='green'||style==='red')actor.userData.access=style==='green'?'pineGreen':'pineRed'
     if(style==='attendant')actor.scale.set(.72,.836,.76)
     else seat(actor)
     garment(actor,style)
     head(actor,style)
     yield
   }
   pianoHands()
 }
 // Ink-pine after the silhouette of the scroll. The branches, sprays, vines,
 // roots, scales and scattered needles are all three-dimensional.
 const sway={value:0}
 function growing(amount,threshold=0){
   const m=material()
   m.onBeforeCompile=shader=>{
     shader.uniforms.wind=sway
     shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       float wave=wind*.83+position.x*1.22+position.y*.43+position.z*.7;
       float s=smoothstep(${threshold.toFixed(2)},${(threshold+2.5).toFixed(2)},position.y);
       transformed.x+=(sin(wave)+.41*cos(wave*2.62+position.y)) * ${amount.toFixed(4)} * s;
       transformed.z+=.74*cos(wave*.73+wind*.02)*${amount.toFixed(4)}*s;
     `)
   }
   m.customProgramCacheKey=()=>amount+' '+threshold
   return m
 }
 function bark(){
   const m=material()
   m.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 cypress;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cypress=position;')
     shader.fragmentShader=`
       varying vec3 cypress;
       float hsh(vec2 p){vec3 x=fract(p.xyx*vec3(.103,.097,.0973));x+=dot(x,x.zxy+31.6);return fract(x.x*(x.y+x.z));}
       float tex(vec2 p){
         vec2 i=floor(p),u=fract(p);
         u=u*u*(3.-2.*u);
         return mix(mix(hsh(i),hsh(i+vec2(1.,0.)),u.x),mix(hsh(i+vec2(0.,1.)),hsh(i+1.),u.x),u.y);
       }
     `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 p=vec2(cypress.x-.83*cypress.z,cypress.y+.57*cypress.x+.24*cypress.z);
       float n=tex(p*vec2(8.,4.));
       float g=tex(p*vec2(57.,11.)+4.*n);
       float t=tex(p*vec2(159.,52.)+4.*g+1.7*n);
       float cracks=smoothstep(.15,.38,abs(t-.33));
       float moss=smoothstep(.53,.76,tex(p*9.)+t*.16);
       diffuseColor.rgb*=.44+.41*n+.29*cracks+.37*g;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.118,.147,.061),moss*.71);
     `)
   }
   return m
 }

 const axis=[
   [1.04,-.11,-1.18,.224],[1.06,.13,-1.15,.169],[1.041,.27,-1.15,.16],[1,.454,-1.12,.131],
   [1.028,.721,-1.11,.132],[.994,.885,-1.163,.141],[.958,1.08,-1.148,.129],[.935,1.348,-1.123,.116],
   [.844,1.611,-1.092,.129],[.718,1.936,-1.12,.116],[.575,2.236,-1.163,.109],[.513,2.52,-1.245,.098],
   [.471,2.827,-1.226,.115],[.399,3.05,-1.187,.089],[.274,3.336,-1.234,.081],[.229,3.631,-1.198,.097],
   [.153,3.874,-1.21,.08],[.115,4.09,-1.26,.071],[.158,4.401,-1.246,.066],[.144,4.549,-1.252,.073],
   [.227,4.703,-1.208,.054],[.286,4.902,-1.176,.045],[.275,5.07,-1.177,.047],
   [.196,5.277,-1.192,.037],[.054,5.421,-1.217,.033],[-.213,5.524,-1.265,.025],[-.437,5.573,-1.232,.015]
 ]
 const boughs=[
  [.451,[[.292,2.691,-1.134,.057],[.043,2.57,-1.09,.046],[-.054,2.467,-1.091,.038],[-.304,2.364,-1.039,.037],[-.58,2.308,-1.106,.032],[-.698,2.14,-.982,.027],[-1.012,2.185,-1.03,.022],[-1.287,2.101,-.955,.018],[-1.512,1.976,-.92,.011],[-1.82,1.997,-.965,.006]]],
  [.473,[[.246,2.873,-1.345,.042],[.017,2.847,-1.643,.029],[-.156,2.729,-1.805,.021],[-.393,2.734,-2.118,.015],[-.672,2.655,-2.157,.009]]],
  [.513,[[.491,3.138,-1.264,.05],[.732,3.012,-1.302,.047],[.984,2.783,-1.472,.033],[1.093,2.561,-1.395,.024],[1.37,2.455,-1.47,.022],[1.568,2.335,-1.378,.014],[1.833,2.354,-1.403,.011],[1.948,2.237,-1.399,.009]]],
  [.583,[[.476,3.472,-1.162,.052],[.707,3.536,-1.141,.039],[.791,3.409,-1.177,.034],[.907,3.314,-1.084,.026],[1.122,3.317,-1.079,.021],[1.278,3.182,-1.021,.018],[1.49,3.092,-1.05,.013],[1.64,3.122,-.951,.01]]],
  [.622,[[.04,3.726,-1.216,.045],[-.156,3.717,-1.254,.034],[-.242,3.596,-1.193,.023],[-.586,3.546,-1.166,.016],[-.782,3.412,-1.082,.01]]],
  [.684,[[.147,4.144,-1.074,.04],[.04,4,-.856,.036],[.156,3.94,-.638,.027],[.205,3.746,-.461,.013],[.469,3.645,-.303,.01]]],
  [.809,[[.439,4.811,-1.067,.045],[.614,4.795,-.928,.039],[.706,4.772,-.822,.034],[1.012,4.71,-.761,.021],[1.162,4.58,-.773,.02],[1.347,4.579,-.716,.013],[1.404,4.461,-.713,.008]]],
  [.798,[[.019,4.82,-1.198,.031],[-.071,4.723,-1.132,.026],[-.283,4.682,-1.075,.023],[-.392,4.515,-1.098,.013],[-.673,4.487,-1.026,.007]]],
  [.89,[[.401,5.215,-1.34,.033],[.582,5.152,-1.494,.027],[.791,5.173,-1.692,.021],[1.13,5.02,-1.801,.014],[1.327,5.056,-1.844,.009]]],
  [.951,[[-.194,5.495,-1.045,.027],[-.362,5.369,-.932,.024],[-.576,5.297,-.86,.02],[-.667,5.302,-.799,.016],[-.875,5.151,-.704,.014],[-.976,5.019,-.72,.012],[-1.177,4.993,-.675,.009],[-1.316,4.768,-.683,.008]]],
  [.969,[[-.317,5.62,-1.409,.024],[-.475,5.689,-1.593,.021],[-.68,5.636,-1.782,.014],[-1.02,5.534,-1.98,.01]]],
  [.993,[[-.519,5.69,-1.202,.014],[-.621,5.777,-1.143,.009],[-.756,5.743,-1.113,.006]]]
 ]
 function* pine(){
   const trunk=shape(),twig=shape(),vine=shape(),buds=shape()
   const sprays=[]
   const wood=0x795533,brown=0x573920,dark=0x352718
   function knot(u,a,r=1){
     const [x,y,z,d]=sample(axis,u)
     return [x+d*r*cos(a),y+d*r*cos(a)*.14,z+d*r*sin(a)]
   }
   trunk.sweep(axis,113,26,(k,v,a)=>{
     const ridge=.82+.13*sin(12.1*a+v*8)*sin(a*3-v*5)+.104*cos(7*a-13*v)
     const d=k[3]*(.905+.13*ridge+.06*sin(a*11+7*v)+.041*cos(a*7+v*12))
     return [d*cos(a),d*sin(a),wood,ridge+rnd(-.12,.12)]
   })
   for(let i=0;i<117;i++){
     const u=rnd(.026,.753),a=rnd(0,TAU),delta=rnd(.014,.074),offset=rnd(.057,.51),r=rnd(.0016,.0049)
     const path=range(7,t=>knot(u+t*delta,a+.061*sin(PI*t*2)+offset*t,1.005))
     if(i%4!==2)trunk.twig(path,t=>r*sin(PI*t),i%4===0?0x8e7247:dark,3)
   }
   for(const [u,a] of [[.076,.95],[.119,2.63],[.187,1.87],[.247,.426],[.33,3.2],[.35,6.04],[.431,1.75],[.54,4.31],[.62,.277]]){
     for(let j=0;j<3;j++){
       const ring=range(15,t=>knot(u+(.006+.0022*j)*cos(t*TAU),a+(.16+.073*j)*sin(t*TAU)+.046*cos(t*TAU),1.05-.014*j))
       trunk.twig(ring,.0053,j%2?0x7b5437:0x32271d,4)
     }
     const [x,y,z]=knot(u,a)
     trunk.line([x,y,z],put([x,y,z],[cos(a)*.08,.09,sin(a)*.08]),.038,brown,.009,7)
   }
   for(let i=0;i<13;i++){
     const a=(i+.3*rnd(-1,1))*TAU/13
     const L=rnd(.58,1.16),curve=rnd(-.32,.32)
     const at=(t,r,y)=>[1.04+t*L*cos(a+t*curve),y,-1.18+t*L*sin(a+t*curve),r]
     trunk.twig([at(.04,.088,.25),at(.149,.074,.103),at(.312,.059,.042),at(.512,.046,.017),at(.65,.038,-.004),at(.815,.02,.012),at(1,.005,-.026)],null,i%2?brown:wood,8,16)
   }
   yield
   const ordered=(a,w=0)=>[cos(a),w,sin(a)]
   function spray(origin,azimuth,size){
     const n=3+floor(rand()*3)
     const base=origin.slice(0,3)
     const hue=rand()
     for(let i=0;i<n;i++){
       const theta=azimuth+rnd(-1.65,1.65),s=size*rnd(.68,1.18)
       const point=put(base,ordered(theta,rnd(-.36,.59)),s*.132)
       if(i%2)twig.line(base,point,.0042,0x423325,.0021,4)
       sprays.push([point,.141*s,theta,rnd(-.29,.55),hue])
     }
   }
   for(const [u,limbs] of boughs){
     const root=sample(axis,u),branch=[[root[0],root[1],root[2],limbs[0][3]*1.11],...limbs]
     const steps=branch.length
     trunk.twig(branch,null,0x483322,8,steps*2)
     for(let j=1;j<steps;j++){
       const [x,y,z,r]=branch[j],p=branch[j-1],a=Math.atan2(z-p[2],x-p[0])
       const s=j/steps,amplitude=blend(.44,.23,s)
       const m=1+floor(rnd(0,2.21))
       for(let i=0;i<m;i++){
         const azimuth=a+(i%2?1:-1)*rnd(.31,1.45),shift=rnd(-.51,.051)
         const length=amplitude*rnd(.52,1.55)
         const q0=[x,y,z],q1=put(q0,ordered(azimuth,shift),length*.44)
         const q2=put(q1,ordered(azimuth+.27,shift+.29),length*.42)
         const q3=put(q2,ordered(azimuth-.24,shift+.5),length*.32)
         twig.twig([[...q0,r*.5],[...q1,r*.32],[...q2,.005],[...q3,.003]],null,brown,4)
         if(s>.33||rand()>.65)spray(q3,azimuth,rnd(.68,1.34))
         if(rand()>.62)spray(q2,azimuth-.58,rnd(.61,1.1))
       }
       if(j===steps-1)spray([x,y,z],a,rnd(.95,1.36))
     }
   }
   // Layered needle fans are spatial meshes, rotated separately for each
   // tip. A smaller proxy preserves their masses in distant folds.
   const blade=shape()
   for(let i=0;i<20;i++){
     const a=TAU*(i+.46*rand())/20
     const h=rnd(-.33,.98),p=ordered(a,h)
     const end=put([0,0,0],p,rnd(.8,1.12)/sqrt(1+h*h))
     const side=ordered(a+PI*.5,rnd(-.2,.34))
     const mid=put(end,[0,.27,0],.41).map(v=>v*.52)
     blade.tri([0,0,0],put(mid,side,.072),end,0xffe5a2,rnd(.8,1.21))
     blade.tri([0,-.037,0],put(mid,side,-.062),end,0x92a68c,rnd(.52,1.25))
   }
   blade.orb(.007,.024,.01,.572,.33,.456,0x698672,5)
   function mass(b,parent,name){
     const proto=b.build(parent,name);parent.remove(proto)
     const obj=new T.InstancedMesh(proto.geometry,growing(.092,-.3),sprays.length),pivot=new T.Object3D()
     for(const [i,[p,r,a,k,hue]] of sprays.entries()){
       pivot.position.fromArray(p)
       pivot.scale.set(r*rnd(1.15,1.37),r*rnd(.68,1.07),r*rnd(.82,1.33))
       pivot.rotation.set(k,a,k*.3,'YXZ');pivot.updateMatrix()
       obj.setMatrixAt(i,pivot.matrix)
       const c=new T.Color(0x356859).lerp(new T.Color(0xa2a460),hue*.68).multiplyScalar(rnd(.74,1.62))
       obj.setColorAt(i,c)
     }
     obj.name=name;obj.castShadow=obj.receiveShadow=true;parent.add(obj)
   }
   mass(blade,rough,'松针')
   yield
   // One flowering creeper rises in a loose spiral. A few tendrils hang
   // down from the lower branch and carry the pale blossoms of the painting.
   const bloom=(p,size)=>{
     const [x,y,z]=p
     for(let j=0;j<5;j++){
       const a=TAU*j/5
       const dir=[cos(a),sin(a),.35]
       const tip=put(p,dir,size)
       const mid=mix(p,tip,.63)
       const w=[-sin(a)*size*.279,cos(a)*size*.279,.001]
       buds.patch(p,put(mid,w),tip,put(mid,w,-1),j%3?0xffefc7:0xf6cda1)
     }
     buds.orb(x,y,z+.0025,size*.192,size*.201,size*.25,0xd68433,5)
   }
   const leaf=(o,a,k,size)=>{
     const axis=ordered(a,k)
     const tip=put(o,axis,size)
     const mid=put(mix(o,tip,.59),[0,size*.22,0])
     const w=ordered(a+PI*.5,.21)
     const color=rand()<.74?0x586f36:0xa8a153
     buds.patch(o,put(mid,w,-size*.31),tip,put(mid,w,size*.32),color,rnd(.67,1.24))
     buds.line(o,tip,.0018,0x728143,.0004,3)
   }
   const coil=range(84,t=>knot(.012+.704*t,TAU*t*4.49+.61*cos(35*t),1.048+.16*sin(11*t)))
   vine.twig(coil,t=>.0134*(1-.8*t),0x7c622d,5)
   for(let i=5;i<79;i++){
     const origin=coil[i],a=rnd(0,TAU),height=rnd(.052,.205)
     const stem=put(origin,ordered(a,rnd(.7,1.9)),height)
     vine.line(origin,stem,.0037,brown,.0013,4)
     for(let j=0;j<5;j++)leaf(mix(origin,stem,.35+.16*j),a+(j%2?1.08:-1.08),rnd(.31,.92),rnd(.028,.093))
     if(rand()>.72)bloom(stem,.031)
   }
   for(const [x,y,z,L] of [[-.528,2.314,-1.02,.442],[-.864,2.19,-1.011,.352],[-.317,2.35,-1.035,.601],[-1.064,2.191,-1.03,.326],[.187,2.678,-1.21,.354]]){
     const path=range(14,t=>[x+.048*sin(7.14*t),y-t*L,z+.047*cos(t*8)+.09*t])
     vine.twig(path,t=>.0041*(1-.82*t),0x604829,4)
     for(let j=1;j<13;j++){
       const a=j%2?rnd(-.42,.39):rnd(2.68,3.43)
       leaf(path[j],a,rnd(-1,.08),rnd(.03,.057))
       if(j%4===0)bloom(put(path[j],[cos(a)*.018,0,.032]),rnd(.016,.028))
     }
   }
   trunk.build(rough,'苍鳞老干',bark())
   twig.build(rough,'蟠枝')
   vine.build(rough,'绕树攀藤')
   buds.build(rough,'藤叶与白花',growing(.012))
 }
 function* garden(){
   const stalks=shape(),leaves=shape(),reeds=shape(),stones=shape(),near=shape(),moss=shape()
   const turn=(a,k=0)=>[cos(a),k,sin(a)]
   // Each bamboo leaf is folded along its midrib, with a heavy downward
   // tip. Blades are drawn in the same air as the tassels of white blossom.
   function blade(b,start,a,length,width,angle,dip,color,k=1){
     const normal=turn(a,angle),side=turn(a+PI*.5,rnd(-.37,.42))
     const tip=put(put(start,normal,length),[0,-dip*length,0])
     const base=put(put(start,normal,length*.3),[0,.056*length,0])
     const bend=put(put(start,normal,length*.65),[0,(.028-.26*dip)*length,0])
     const rib=put(bend,[0,-width*.68,0])
     const l=put(base,side,width),r=put(base,side,-width)
     if(width<.0083){
       b.tri(start,l,tip,color,.93*k);b.tri(start,r,tip,color,.71*k)
       return
     }
     const m=put(bend,side,width*.68),p=put(bend,side,-width*.68)
     b.patch(start,l,m,rib,color,.91*k);b.patch(start,r,p,rib,color,.65*k)
     b.tri(rib,m,tip,color,1.28*k);b.tri(rib,p,tip,color,k)
   }
   function bamboo(x,z,H,dx,dz,r,advance,bright=1){
     const start=[x,elevation(x,z)-.28,z],div=8+floor(3*rand())
     const curve=t=>put(start,[t*dx*(.612+.388*t)+.024*sin(t*7),H*t,dz*t+.027*sin(t*5.5)])
     const color=rand()>.32?0x586846:0x587456
     for(let i=0;i<div;i++){
       const a=curve(i/div),b=curve((i+1)/div),size=r*(1-i/div*.78)
       stalks.line(a,b,size,color,size*.884,5,bright)
       stalks.line(a,put(a,[0,.017,0]),size*1.17,0x3a432d,size,4)
       stalks.line(put(a,[0,.014,0]),put(a,[0,.023,0]),size*1.083,0xb9ad6d,size,4)
       if(i<div*.22||rand()<.26)continue
       const az=(i%2?0:PI)+advance+rnd(-.37,.26)
       const length=H*rnd(.063,.182),y=rnd(.5,1.08)
       const p=put(a,turn(az,y),.43*length)
       const q=put(p,turn(az+.12,y*.36),.36*length)
       const v=put(q,turn(az+.14,y*.13),.32*length)
       const stem=[a,p,q,v]
       stalks.twig(stem,t=>size*.343*(1-.9*t),0x3a5337,4)
       for(let j=1;j<=3;j++){
         const basis=stem[j],delta=az+(j%2?-.71:.71)
         const dir=turn(delta,rnd(.63,1.27))
         const s=put(basis,dir,rnd(.041,.132)),w=put(s,turn(delta+.18,.18),rnd(.04,.108))
         stalks.twig([basis,s,w],t=>.0032*(1-.91*t),0x485334,3)
         const hue=rand()
         for(let n=0;n<7;n++){
           const l=rnd(.079,.212),o=n<4?s:w
           const zeta=delta+(n%4-1.5)*.58
           const col=hue>.87?0x90944b:hue>.45?0x3a674d:0x2a4f43
           blade(leaves,o,zeta,l,l*rnd(.04,.086),rnd(.14,1.18),rnd(.47,1.53),col,bright*rnd(.74,1.21))
         }
       }
     }
   }
   for(const [x,z,h,dx,dz,r,a] of [
     [1.5,-1.73,2.28,-1.013,.061,.013,.041],[1.66,-1.69,1.77,-.47,.128,.014,.182],
     [1.438,-1.636,1.36,-.25,-.25,.014,.132],[1.954,-1.794,1.454,.282,-.181,.014,-.341],
     [1.885,-1.773,2.03,.695,.105,.014,-.167],[2.228,-1.631,1.395,.685,.24,.012,.416],
     [1.997,-1.701,.817,-.508,.129,.011,.121],[1.86,-1.93,1.03,.128,.087,.011,-.682]
   ])bamboo(x,z,h,dx,dz,r,a)
   yield
   for(const [x,z,h,n] of [[-3.536,-2.928,2.7,6],[-4.08,-.955,2.04,4],[4.34,-1.55,2.13,3],[4.018,1.3,1.73,4],[-2.675,2.919,1.56,3],[2.414,3.315,1.31,3]]){
     for(let j=0;j<n;j++){
       const H=h*rnd(.54,1.12)
       bamboo(x+rnd(-.26,.26),z+rnd(-.226,.274),H,rnd(-.52,.65),rnd(-.27,.35),.007*H,rnd(-1.1,.72),rnd(.95,1.44))
     }
     if(n>=4)yield
   }
   stalks.build(rough,'竹节',growing(.004))
   leaves.build(rough,'风动竹叶',growing(.019))
   yield
   function stone(x,z,w,h,d,y=0){
     const shade=rand()
     const color=shade>.67?0x6d7667:shade>.46?0x797953:shade>.29?0x5e6556:0x575947
     const twist=rnd(-.23,.27),skew=rnd(.055,.4),phase=rnd(0,TAU)
     const point=(u,v)=>{
       const a=TAU*v+twist*u
       const q=pow(max(0,1-u*u),.35)*(.88+.22*sin(3*a+phase)+.11*cos(7*a-u*1.08))
       const k=q*(1+.062*sin(a*4+u*7))
       return [x+w*(k*cos(a)+skew*u),y+h*(u-.06+.044*cos(2*a+phase)*q),z+d*k*sin(a)]
     }
     stones.grid(w>.26?6:4,w>.26?12:8,(u,v)=>stones.point(point(u,v),color,(.38+.78*u)*rnd(.73,1.16)))
     for(let j=0;j<4;j++){
       const a=rnd(0,1)
       const path=range(7,t=>put(point(.987-.86*t,a+.02*sin(t*TAU)),[.003*cos(a*TAU),0,.003*sin(a*TAU)]))
       if(w>.26||j<2)stones.twig(path,t=>.014*w*(1-.98*t),0x434833,3)
     }
     for(let j=0;j<w*36;j++){
       const p=point(rnd(.65,.99),rand()),r=rnd(.023,.077)
       moss.orb(...p,r,r*.377,r*.78,rand()>.4?0x798846:0x586736,5)
     }
   }
   function planting(x,z,r,count,fern=false){
     const bed=rand()
     for(let j=0;j<count;j++){
       const az=rnd(0,TAU),dist=r*sqrt(rand()),o=put([x,0,z],turn(az),dist)
       o[1]=elevation(o[0],o[2])-.015
       const h=rnd(.071,.248)*(fern?1.32:1),a=rnd(0,TAU)
       const color=bed>.713?0xb59a53:bed>.49?0x76873f:bed>.31?0x405e34:0x819044
       for(let k=0;k<(fern?7:4);k++){
         const angle=a+k*2.4,amt=rnd(.5,.97)*h
         const d=turn(angle,rnd(1.78,3.55)),q=put(o,d,.281*amt)
         const tip=put(q,turn(angle,rnd(-.38,1.1)),amt*.47)
         const side=turn(angle+PI*.5,.19)
         reeds.tri(o,put(q,side,amt*.055),tip,color,rnd(.66,1.27))
         reeds.tri(o,put(q,side,-amt*.064),tip,color,rnd(.55,.93))
       }
     }
   }
   // Broad, asymmetric masses of rock leave the centre unpainted.
   for(const [x,z,w,h,d] of [[2.273,-1.218,.37,.348,.322],[1.846,-1.031,.129,.132,.166],
      [-3.262,-.839,.473,.976,.326],[-2.87,-.904,.198,.47,.287],[-3.01,-.395,.434,.367,.254],
      [3.631,.81,.43,.643,.385],[3.082,.796,.257,.382,.236],[3.255,1.267,.364,.455,.221],
      [3.488,-2.137,.483,.94,.471],[3.185,-2.026,.573,.33,.522],[-2.237,2.479,.234,.146,.216],
      [-2.584,2.28,.482,.322,.353],[2.462,2.486,.232,.216,.311],[-1.657,-2.463,.26,.157,.273]]){
     stone(x,z,w,h,d)
     planting(x,z,w*1.32,28,true)
   }
   for(const [x,z,s] of [[1.341,-1.078,.431],[.923,-1.488,.386],[1.728,-1.641,.47],
      [-2.713,-1.576,.43],[2.839,1.817,.56],[2.212,-.66,.58],[-2.35,1.34,.223],
      [3.256,-.271,.42],[1.542,2.51,.584],[-1.584,2.117,.317],[-.773,-1.827,.474]]){
     planting(x,z,s,29)
   }
   yield
   for(let i=0;i<93;i++){
     const a=rand()*TAU,r=rnd(3.03,4.52)
     const x=r*cos(a),z=r*sin(a)
     if(z>2&&abs(x)<1.57||x<-2.53&&abs(z-1.2)<.63)continue
     const k=rand()
     if(i%3===0)stone(x,z,.09+.187*k,.068+.165*k,.106+.221*k,elevation(x,z))
     planting(x,z,.41,14)
   }
   stones.build(rough,'青石',bark())
   moss.build(rough,'苔痕')
   reeds.build(rough,'阶前生草',growing(.026))
   for(let i=0;i<480;i++){
     const a=rnd(-.03,TAU),r=1.65+2.12*rand(),x=r*cos(a),z=r*sin(a)
     const o=[x,elevation(x,z)+.003,z]
     const b=rnd(0,TAU),color=rand()>.61?0x936537:0x89602f
     near.tri(o,put(o,turn(b,.178),.021),put(o,turn(b+.097,.02),.076),color)
     near.tri(o,put(o,turn(b+.3,.153),.014),put(o,turn(b+.152,.029),.064),color)
     if(i%7===1){
       const side=turn(b+PI*.5,.091),d=turn(b,.075)
       near.patch(o,put(put(o,d,.022),side,.016),put(o,d,.061),put(put(o,d,.029),side,-.014),rand()>.55?0xc68b42:0xe1c87a)
     }
   }
   near.build(detailed,'落叶松针',matte,false)
 }
 // A low flowering sprig on the flaked stone foreground, corresponding to
 // the small vessel near the foot of the picture. Keep the centre walkable.
 const basinX=.052,basinZ=2.868
 function blossom(){
   const b=shape(),stems=shape()
   const X=basinX,Z=basinZ
   const bronze=0x666245,patina=0x627663
   for(let j=0;j<3;j++){
     const w=.326-.056*j,h=.045+.004*j,phase=2.63*j
     b.grid(5,21,(u,v,i)=>{
       const a=TAU*v,eps=sin(a*3+phase)*.046+.027*sin(a*9)
       const r=i===5?0:w*(.78+.136*sin(5*a+.51*j)+.13*cos(a*2+phase)+eps+.13*sin(PI*u))
       const y=j*.041-.009+h*(min(u*1.28,1)+.042*sin(3*a))
       const color=i===4?0x817455:i===5?0x594632:i===2?0x5a4533:0x47382b
       b.point([X+r*cos(a)+.024*j,y,Z+r*sin(a)*.686],color,.73+.18*cos(7*a))
     })
   }
   const y=.126
   b.vessel(X,y,Z,[[.034,.016],[.037,.049],[.046,.066],[.057,.081],[.071,.084,1.24],[.081,.08],
     [.088,.084],[.093,.084,1.24],[.102,.066],[.115,.063],[.122,.066],[.129,.071,1.23],[.138,.071],[.141,.074],[.146,.074],
     [.148,.069],[.146,.067],[.135,.062],[.126,.059],[.128,0]],bronze,23)
   for(const h of [.068,.094,.125,.145]){
     const r=h<.1?.084:.073
     b.twig(range(30,t=>[X+r*cos(TAU*t),y+h,Z+r*sin(TAU*t)]),.0017,0xac8450,4)
   }
   for(let j=0;j<3;j++){
     const a=TAU*j/3+.51
     const foot=(r,h)=>[X+r*cos(a),y+h,Z+r*sin(a)]
     b.twig([foot(.058,.05),foot(.072,.036),foot(.074,.014),foot(.076,0)],t=>.006+.002*cos(t*TAU),bronze,6,5)
     b.orb(...foot(.076,.004),.01,.006,.01,0x886338,7)
   }
   for(const s of both){
     b.twig([[X+.053*s,y+.133,Z],[X+.073*s,y+.149,Z],[X+.076*s,y+.177,Z],[X+.065*s,y+.181,Z],[X+.061*s,y+.153,Z]],.005,bronze,6,7)
   }
   for(let j=0;j<15;j++){
     const a=TAU*j/15
     b.orb(X+.084*cos(a),y+.081,Z+.084*sin(a),.0041,.0064,.0041,patina,5)
   }
   b.orb(X,y+.127,Z,.06,.01,.06,0x352821,13)
   b.build(detailed,'层石 · 小铜器')
   function floret(o){
     const the=rand()*TAU
     for(let i=0;i<7;i++){
       const a=the+i*TAU/7,length=rnd(.014,.024)
       const p=put(o,[cos(a),sin(a),.48],length)
       const middle=mix(o,p,.7),side=[.0069*sin(a),-.0069*cos(a),.003]
       stems.patch(o,put(middle,side),p,put(middle,side,-1),i<4?0xfff7de:0xebbb89,1.43)
     }
     stems.orb(...o,.005,.005,.006,0xd6a846,5)
   }
   function leaf(o,a,d){
     const p=put(o,[cos(a),.42+.34*sin(3*a),sin(a)],d)
     const mid=put(mix(o,p,.516),[0,.004,0])
     const tangent=[-.39*sin(a),.088,.39*cos(a)]
     const c=rand()<.67?0x346443:0x739450
     const s=put(mid,tangent,d),q=put(mid,tangent,-d)
     const line=mix(o,p,.762)
     stems.patch(o,s,put(line,tangent,.667*d),p,c,1.34)
     stems.patch(o,q,put(line,tangent,-.667*d),p,c,.84)
   }
   const branches=[
     [-.053,.17,.004,-.174,.419,-.031],
     [.084,.091,.055,.238,.267,.082],
     [.046,.048,0,.275,.097,-.029],
     [-.03,.121,.046,-.188,.167,.065],
     [-.063,.195,.004,.044,.289,-.097],
     [.088,.163,.019,.138,.191,.155]
   ]
   for(const [x,h,z,a,v,d] of branches){
     const start=[X,y+.134,Z],mid=put(start,[x,h,z]),end=put(start,[a,v,d])
     const twig=[start,mix(start,mid,.46),mid,put(mix(mid,end,.46),[-.027,.013,-.021]),end]
     stems.twig(twig,t=>.0039-.0031*t,0x694222,4,12)
     for(let j=0;j<7;j++){
       const o=sample(twig,.345+j*.109)
       const theta=rand()*TAU
       const p=put(o,[cos(theta),rnd(.25,.86),sin(theta)],rnd(.021,.064))
       stems.line(o,p,.0021,0x705330,.0014,4)
       for(let k=0;k<3;k++)leaf(p,theta+.98*(k-1),rnd(.024,.042))
       if(j>4&&rand()>.65)floret(p)
     }
     if(v>.118)floret(end)
   }
   stems.build(detailed,'迎风花枝',growing(.023,.231))
 }
 // The falling blossoms follow a loose helical drift. Their own normals
 // turn in the light as the petals descend, with no billboards.
 function drift(){
   const petal=shape()
   petal.patch([-.004,0,-.011],[.006,.001,-.008],[.007,.001,.004],[-.006,0,.004],0xe9bc7d)
   petal.patch([-.006,0,.004],[.007,.001,.004],[.003,.004,.012],[-.003,.004,.011],0xfff7d9)
   const prototype=petal.build(detailed,'飞花');detailed.remove(prototype)
   const particles=new T.InstancedMesh(prototype.geometry,matte,9)
   particles.name='落英';particles.frustumCulled=false;particles.raycast=()=>{}
   detailed.add(particles)
   const matrix=new T.Object3D()
   const drop=range(particles.count,(u,i)=>{
     const left=i%3!==2
     return {x:left?rnd(-1.13,-.36):rnd(.65,1.17),y:left?rnd(1.81,2.17):rnd(2,3.4),
       z:rnd(-1.29,-.863),life:rnd(7.7,13.6),phase:rnd(0,TAU),angle:rnd(.8,1.37),size:rnd(.74,1.21)}
   })
   motion.push(t=>{
     for(let i=0;i<drop.length;i++){
       const {x,y,z,life,phase,angle,size}=drop[i]
       const u=(t/life+phase)%1,v=u*TAU*angle
       const s=smooth(.03,.26,u)*(1-smooth(.92,1,u))
       matrix.scale.setScalar(s*size)
       matrix.position.set(x+.26*sin(v)+.31*u*u,y*(1-u*u)+.032*sin(v*4+phase),z+.21*cos(v+phase)-u*.42)
       matrix.rotation.set(phase+sin(v*3)*.75,v*4+phase,.81*cos(v*2.3))
       matrix.updateMatrix()
       particles.setMatrixAt(i,matrix.matrix)
     }
     particles.instanceMatrix.needsUpdate=true
   })
 }
 // Gentle occlusion along the contact points of the trestles, seats and feet.
 // These pools stay grounded even when the sun and the camera are behind us.
 function accents(){
   const vertices=[],colors=[],idx=[]
   function pool(x,z,w,d,alpha,angle=0){
     const theta=cos(angle),s=sin(angle),n=16
     const first=vertices.length/3
     for(let i=0;i<=3;i++){
       const r=i/3
       for(let j=0;j<n;j++){
         const h=TAU*j/n,p=r*w*sin(h),q=r*d*cos(h)
         vertices.push(x+p*theta+q*s,.0027,z+q*theta-p*s)
         colors.push(.018,.012,.008,alpha*(1-smooth(.18,1,r)))
         if(i===3)continue
         const a=first+i*n+j,b=first+i*n+(j+1)%n
         idx.push(a,a+n,b,b,a+n,b+n)
       }
     }
   }
   for(const h of both)for(const k of both){
     pool(h*.433,k*.205,.086,.068,.62)
     pool(-.823+h*.143,-.24+k*.208,.071,.064,.55)
   }
   for(const [key,x,z,angle] of seats){
     const little=key==='attendant',c=cos(angle),s=sin(angle)
     if(!little)pool(x+s*.14,z+c*.14,.49,.576,.39,angle)
     for(const k of both){
       const side=k*(little?.045:.125),reach=little?.045:.486
       pool(x+c*side+s*reach,z-s*side+c*reach,.111,.194,.57,angle)
     }
   }
   pool(basinX,basinZ,.447,.278,.62)
   pool(1.04,-1.18,.448,.421,.4)
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
   geo.setIndex(idx)
   const haze=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
   const shadow=new T.Mesh(geo,haze)
   shadow.name='席下淡墨';shadow.raycast=()=>{}
   detailed.add(shadow)
 }
 // At scroll scale the whole garden is a single draw. The trunk follows
 // exactly the same centreline and the same fork locations as at arm's reach.
 function silhouette(parent){
   const b=shape()
   b.grid(5,24,(u,v)=>{
     const x=u*9.3*cos(TAU*v),z=u*9.3*sin(TAU*v)
     b.point([x,elevation(x,z),z],u>.41?0x869249:0xb9955c,u>.41?1:.78)
   })
   function lozenge(x,y,z,w,h,d,col,n=5){
     const a=[x,y-h,z],c=[x+w*.12,y+h,z]
     let p=[x+w,y,z]
     for(let i=1;i<=n;i++){
       const e=TAU*i/n,q=[x+w*cos(e),y-.04*sin(e),z+d*sin(e)]
       b.tri(c,q,p,col,.91+.14*cos(e));b.tri(a,p,q,col,.57);p=q
     }
   }
   b.twig(axis,null,0x614530,4,15)
   for(const [u,limbs] of boughs){
     const start=sample(axis,u)
     b.twig([start,...limbs],null,0x423224,3)
     for(let j=2;j<limbs.length;j++){
       const [x,y,z]=limbs[j]
       lozenge(x,y+.074,z,.37,.196,.44,j%2?0x3a5946:0x566d48)
       const k=j%2?-1:1
       lozenge(x+.16*k,y+.21,z+k*.23,.34,.124,.294,j%3?0x424e39:0x38533e)
     }
   }
   for(const [x,z,r,color] of [[.028,-.43,.284,0x4f3521],[-1.333,.85,.29,0x38796a],[1.273,.956,.298,0xb82c21],[-1.961,1.116,.167,0x304951]]){
     b.vessel(x,0,z,[[0,r],[.414,r],[1,.17],[1.12,.083]],color,7)
     lozenge(x,1.19,z,.098,.142,.112,skin)
     lozenge(x,1.274,z,.119,.102,.146,jet)
   }
   b.block(0,.688,0,.956,.06,.494,0x845333)
   b.block(0,.749,0,1.2,.071,.191,ebony)
   b.block(-.823,.932,-.241,.345,.042,.48,ebony)
   for(const s of both)b.line([s*.41,0,.13],[s*.41,.68,.13],.024,0x845333,.021,4)
   for(const [x,z,y] of [[1.784,-1.533,1.87],[-3.241,-2.9,2.41],[-4,-.91,1.59],[3.427,-2.07,2.01],[3.432,.751,1.23],[-2.46,2.23,.69],[2.62,2.4,.81]]){
     lozenge(x,.22,z,.54,.42,.48,0x4a5e39)
     b.line([x,.04,z],[x-.24,y,z+.04],.018,0x485b32,.008,3)
     for(let j=0;j<3;j++)lozenge(x-.18+.245*cos(j*PI),y*(.53+j*.212),z+.11*j,.321,.14,.339,0x557255)
   }
   b.build(parent,'远望松下')
 }
 const far=group(ground,'松石远影')
 silhouette(far)
 // The Three raycaster descends into invisible meshes by default. Inactive
 // representations must not mask a real surface when walking towards it.
 for(const node of [rough,detailed,instrument.parent,far])node.raycast=()=>node.visible
 let incense
 function* refine(){
   yield* pine()
   terrace()
   yield
   yield* garden()
   incense=smoke(furniture())
   yield
   yield* assemble()
   blossom();drift();accents()
 }
 // Build small batches during approach, one per frame. A direct visit jumps
 // to the same completed state before the first visible frame.
 const stages=refine()
 let ready=false,lastFrame
 function update(t,dt,near,camera,hush,ride,view){
   const c=camera.position,origin=root.position
   const distance=hypot(c.x-origin.x,c.y-origin.y,c.z-origin.z)
   const close=distance<39
   if(!ready&&(close||near&&distance<145)){
     do{ready=stages.next().done}while(close&&!ready)
   }
   rough.visible=detailed.visible=instrument.parent.visible=close
   far.visible=!close
   if(!close)return
   sway.value=t
   if(t!==lastFrame){
     lastFrame=t
     // Recorded amplitude drives the attack and response, never an inferred pitch.
     const sound=window.Listening?.pulse?.()
     phrase=sound?.id==='stream'?sound:null
     // A link can land directly at the strings before the first hold event.
     if(view?.hand==='qin'&&view.contact>.97)free=1
     else free+=((reserved?1:0)-free)*(1-exp(-dt*8))
     if(abs(free-(+reserved))<.0004)free=+reserved
     hands.position.set(0,free*.081,-free*.149)
     for(const f of motion)f(t,dt)
     current=t
   }
   vibrate(camera,t)
   incense(t,camera)
 }
 const blocks=[
   [-.571,.59,-.259,.212],[-1,-.652,-.47,-.011],[-.231,.256,-.647,-.284],
   [.838,1.17,-1.27,-1.04],[-1.529,-.946,.648,1.162],[.911,1.492,.766,1.231],
   [-2.101,-1.715,.936,1.237],[-3.6,-2.9,-1.05,-.61],[3.103,3.795,-2.42,-1.86],
   [3.213,3.847,.623,1.201],[basinX-.107,basinX+.136,basinZ-.096,basinZ+.096]
 ]
 return {instrument,strings,pluck,damp,practice,press,update,floor:floorAt,blocks,player:[0,1.414,0]}
}
