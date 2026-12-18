// 舞阳贾湖 M282:20，按图拟制。资料的尺寸差异见 art/贾湖骨笛.md。
// All coordinates below are millimetres. +X runs from the broad end to
// the narrow end, +Y faces the player looking down at the open holes.
window.ShanBone=function(T,parent){
 'use strict'
 const {sin,cos,asin,atan2,round,min,max,abs,PI}=Math,tau=2*PI,length=227
 const mix=(a,b,t)=>a+(b-a)*t
 const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t))
 const metres=p=>[(p[0]-length/2)*.001,p[1]*.001,p[2]*.001]

 // Along-axis coordinate, projected breadth and drift, estimated depth,
 // centre-line elevation, and the two semi-axes of the lumen. Only the
 // aperture dimensions of the two ends are available for the inside.
 const stations=[
   [0,17.6,.54,13.6,-.32,6.60,4.65],
   [3,17.7,.68,13.4,-.28,6.51,4.56],
   [10,17,.82,12.9,-.15,6.21,4.41],
   [19,15.9,1.08,12.1,.11,5.96,4.33],
   [31,14.95,.84,11.6,.25,5.66,4.23],
   [46,13.76,1.02,11.43,.29,5.35,4.14],
   [64,13.19,.95,11.21,.17,5.08,4.1],
   [85,12.55,.68,11,.06,4.79,4.04],
   [106,12.16,.55,10.8,-.07,4.65,3.97],
   [124,12.11,.4,10.9,-.14,4.66,4.02],
   [140,12.25,.07,10.99,-.17,4.62,4.03],
   [159,11.88,.09,10.77,-.15,4.53,3.99],
   [183,11.6,.02,10.62,-.11,4.46,3.97],
   [198,12.19,-.24,10.85,.04,4.62,4.03],
   [211,12.86,-.31,11.13,.33,4.88,4.10],
   [219,13.67,-.35,11.84,.58,5.22,4.16],
   [224,14.09,-.18,12.05,.75,5.46,4.2],
   [length,14.23,-.07,12.26,.79,5.55,4.25]
 ]
 function section(x){
   let j=1
   while(x>stations[j][0]&&j<stations.length-1)j++
   const a=stations[max(0,j-2)],b=stations[j-1],c=stations[j],d=stations[min(stations.length-1,j+1)]
   const dx=c[0]-b[0],t=(x-b[0])/dx
   function at(i){
     const u=(c[i]-a[i])*dx/(c[0]-a[0]),v=(d[i]-b[i])*dx/(d[0]-b[0])
     return mix(b[i],c[i],ease(t))+t*(1-t)*((1-t)*u-t*v)
   }
   return [at(1)*.5,at(2),at(3)*.5,at(4),at(5),at(6)]
 }
 // A gently asymmetric section. The longitudinal ridge is stronger at
 // the wide end and the saw cuts are not perfectly perpendicular.
 function skin(x,angle,inside=false,s=section(x)){
   const u=cos(angle),v=sin(angle),left=ease(1-x/35),right=ease((x-208)/19)
   const worn=ease(min(x,length-x)/5)
   const phase=angle+.27*sin(.018*x)-.36
   const ridge=(.025+.034*left)*cos(3*phase)+.009*cos(5*phase+.043*x)+.006*sin(7*phase)
   const grain=.028*sin(.49*x+v)+.015*sin(1.08*x+3*u)
   const r=inside?1+ridge*.32*worn:1+ridge
   const y=s[3]+(inside?s[5]:s[2])*u*r+grain*worn
   const z=s[1]+(inside?s[4]:s[0])*v*r+.034*sin(.29*x+.32)*worn
   const cut=ease(1-min(x,length-x)/4)*(left-right)*(.58+.28*u-.23*v+.055*cos(4*angle))
   return [x+cut,y,z]
 }
 // Start at the ellipse and compensate for the shallow longitudinal ridge.
 // The drill passes through both skins on the same axis, parallel to Y.
 function angleAt(x,z,inside=false){
   const s=section(x),r=inside?s[4]:s[0]
   let t=asin((z-s[1])/r)
   for(let i=0;i<4;i++)t+=(z-skin(x,t,inside,s)[2])/(r*cos(t))
   return t
 }
 // x from the broad end, slight lateral displacement, mouth radius.
 // Numbering follows Zhang, Xiao & Lee (2004), figure 1 and table 3,
 // so the first entry here is their hole 7. The small aperture is separate.
 const main=[
   [48.8,-.11,1.93],[69.1,.23,2],[84.5,.11,1.95],[103.1,.43,1.94],
   [119.7,.32,2.01],[137,0,2.03],[156.5,-.68,1.93]
 ]
 const holes=main.map(([x,z])=>metres(skin(x,angleAt(x,z))))
 const ports=[main[0],[main[0][0]+4.4,-.19,.676],...main.slice(1)]
 const xyz=[],rgb=[],index=[],keyed=new Map(),colours=new Map()
 function node(p,c,k){
   // Micrometre seam key. Both transverse coordinates lie within ±10 mm.
   const key=(round(p[0]*1000)*32768+round(p[1]*1000))*32768+round(p[2]*1000)
   const found=keyed.get(key)
   if(found!==undefined)return found
   const n=xyz.length/3
   xyz.push((p[0]-length/2)*.001,p[1]*.001,p[2]*.001)
   if(!colours.has(c))colours.set(c,new T.Color(c))
   const tint=colours.get(c)
   rgb.push(tint.r*k,tint.g*k,tint.b*k)
   keyed.set(key,n)
   return n
 }
 function wall(p,inside,shade=1){
   const x=p[0],age=sin(x*.135+.46*p[2])*.053+.04*cos(x*.331+p[1])
   if(inside){
     const end=1-ease(min(x,length-x)/12)
     return node(p,0x805439,(.083+.71*end)*shade)
   }
   return node(p,0xc5895b,(.98+age)*shade)
 }
 // Rows run along closed rings or open strips. Share all boundary vertices
 // with the adjoining strip, including the inner bevel of every port.
 function bridge(a,b,reverse=false,loop=false){
   for(let i=0;i<a.length-(loop?0:1);i++){
     const j=(i+1)%a.length
     if(reverse)index.push(a[i],a[j],b[i],a[j],b[j],b[i])
     else index.push(a[i],b[i],a[j],a[j],b[i],b[j])
   }
 }
 const n=10,under=24,span=.99
 const series=(count,f)=>Array.from({length:count+1},(_,i)=>f(i/count))
 function hull(X,top){
   for(const inner of [false,true]){
     let previous
     for(const x of X){
       const s=section(x)
       const ring=series(top?n:under,u=>{
         const angle=top?mix(-span,span,u):mix(span,tau-span,u)
         return wall(skin(x,angle,inner,s),inner)
       })
       if(previous)bridge(previous,ring,!inner)
       previous=ring
     }
   }
 }
 function plain(x0,x1){
   const X=series(Math.ceil((x1-x0)/1.83),u=>mix(x0,x1,u))
   hull(X,true)
   hull(X,false)
 }
 // Unequal spacing of adjacent holes skews the quads where they meet.
 // Use the tangents of the continuous surface in that patch, saving the
 // triangle normals for the actual bevel and the inside of each hole.
 const patchNormals=[]
 function patchNormal(i,x,a,p){
   const dx=skin(x+.04,a),da=skin(x,a+.006)
   const n=new T.Vector3(0,da[1]-p[1],da[2]-p[2])
   n.cross(new T.Vector3(.04,dx[1]-p[1],dx[2]-p[2])).normalize()
   patchNormals.push([i,n])
 }
 // Replace a rectangular piece of each skin by a ring of quads around
 // the open port. Adjacent rectangles share the full circumferential seam.
 function port([x,z,r],lo,hi){
   const square=[]
   for(let i=0;i<4*n;i++){
     const f=2*(i%n)/n-1
     const [u,v]=i<n?[f,-1]:i<2*n?[1,f]:i<3*n?[-f,1]:[-1,-f]
     const a=atan2(v,u),uneven=.021*sin(3*a+x)+.016*cos(5*a+.37*x)+.012*cos(7*a)
     square.push({x:mix(lo,hi,(u+1)*.5),a:span*v,dx:r*(1+uneven)*cos(a),dz:r*(.988+uneven)*sin(a)})
   }
   const rim=(p,inner,scale)=>{
     const X=x+p.dx*scale
     return [X,angleAt(X,z+p.dz*scale,inner)]
   }
   for(const inner of [false,true]){
     const scale=inner?1.017:1.093
     const start=square.map(p=>rim(p,inner,scale))
     let previous
     for(const k of [0,.19,.48,.75,1]){
       const row=square.map((p,i)=>{
         const [X,a]=start[i]
         const u=mix(X,p.x,k),v=mix(a,p.a,k),q=skin(u,v,inner)
         const j=wall(q,inner,inner?1+3.8*(1-k):1)
         if(!inner&&k)patchNormal(j,u,v,q)
         return j
       })
       if(previous)bridge(previous,row,!inner,true)
       previous=row
     }
   }
   let previous
   // Rounded rim, irregular drill wall and the much darker inside edge.
   for(const [depth,scale,paint,shade] of [
     [0,1.093,0xd7aa70,1],[.032,1.025,0xd6ae7d,1],[.118,.986,0xc99b65,.84],
     [.37,.952,0xad7441,.59],[.77,.938,0x825534,.36],
     [.93,.953,0x744a30,.39],[1,1.017,0x67432c,.45]
   ]){
     const row=square.map(p=>{
       const [X,a]=rim(p,false,scale)
       const Z=z+p.dz*scale
       const outer=skin(X,a),inner=skin(X,angleAt(X,Z,true),true)
       return node(depth===0?outer:depth===1?inner:[X,mix(outer[1],inner[1],depth),Z],paint,shade)
     })
     if(previous)bridge(previous,row,false,true)
     previous=row
   }
   hull(series(n,u=>mix(lo,hi,u)),false)
 }
 let start=0
 for(const p of ports){
   const lo=p===ports[1]?51.75:p[0]-4.5
   const hi=p===ports[0]?51.75:p===ports[1]?55.1:p[0]+4.5
   if(lo>start)plain(start,lo)
   port(p,lo,hi)
   start=hi
 }
 plain(start,length)
 // Leave the lumen open at both ends. The small radius at each cut
 // catches light on the lip, without adding a separate modern mouthpiece.
 for(const end of [0,length]){
   const angles=[...series(n,u=>mix(-span,span,u)).slice(0,-1),...series(under,u=>mix(span,tau-span,u)).slice(0,-1)]
   let previous
   for(const [depth,bevel,c] of [[0,0,0xc79258],[.09,.118,0xe6bf82],[.18,.165,0xedd09a],
     [.82,.165,0xd4a16a],[.92,.111,0xb6824f],[1,0,0x805439]]){
     const row=angles.map(t=>{
       const a=skin(end,t),b=skin(end,t,true)
       const k=1+.057*sin(11*t)+.028*cos(6*t)
       return node([a[0]+(end?bevel:-bevel),mix(a[1],b[1],depth),mix(a[2],b[2],depth)],c,k)
     })
     if(previous)bridge(previous,row,end===length,true)
     previous=row
   }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.setIndex(index)
 geometry.computeVertexNormals()
 for(const [i,n] of patchNormals)geometry.attributes.normal.setXYZ(i,n.x,n.y,n.z)

 // Broad ochre staining, very fine longitudinal grain and small pores.
 // These are procedural material variations, not a scan of the surface.
 const material=new T.MeshPhongMaterial({vertexColors:true,specular:0x564b3d,shininess:70})
 material.customProgramCacheKey=()=>'shanJiahuBone'
 material.onBeforeCompile=shader=>{
   const local='varying vec3 bonePosition;\n'
   shader.vertexShader=local+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     bonePosition=position*1000.+vec3(113.5,0.,0.);
   `)
   shader.fragmentShader=local+`
     float fleck(vec3 p){
       vec3 q=fract(p*vec3(.1643,.1321,.1023));
       q+=dot(q,q.yzx+34.157);
       return fract((q.x+q.y)*q.z);
     }
     float layer(vec3 i,vec2 u){
       return mix(mix(fleck(i),fleck(i+vec3(1.,0.,0.)),u.x),mix(fleck(i+vec3(0.,1.,0.)),fleck(i+vec3(1.,1.,0.)),u.x),u.y);
     }
     float mottling(vec2 p){
       vec2 u=fract(p);
       return layer(vec3(floor(p),0.),u*u*(3.-2.*u));
     }
     float mineral(vec3 p){
       vec3 i=floor(p),u=fract(p);
       u=u*u*(3.-2.*u);
       return mix(layer(i,u.xy),layer(i+vec3(0.,0.,1.),u.xy),u.z);
     }
     // The circular impressions overlap the lower right margins of
     // holes 4, 3 and 2. They are shallow marks, not further through holes.
     vec2 imprint(vec2 p,vec2 center,float radius){
       float r=length(p-center)-radius;
       float w=max(.05,fwidth(r));
       return (1.-smoothstep(vec2(0.),vec2(w+.062),abs(vec2(r,r+.11))))*.074/w;
     }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 p=bonePosition;
     float widthPx=max(length(dFdx(p)),length(dFdy(p)));
     vec2 uv=vec2(p.x+.17*p.y,p.z-.41*p.y+.65*sin(.066*p.x)+.14*cos(.617*p.x+.38*p.y));
     float clear=1.-smoothstep(.029,.24,widthPx);
     float tooth=1.-smoothstep(.19,.54,widthPx);
     float dust=.5,fine=.5,spots=.5;
     if(tooth>0.){
       vec3 grain=vec3(mat2(.84,.54,-.54,.84)*p.xy,p.z);
       dust=mix(.5,mineral(grain*2.19),tooth);
       if(clear>0.){
         fine=mix(.5,mottling(uv*vec2(.65,8.1)),clear);
         spots=mix(.5,mineral(grain*5.6+.26*fine),clear);
       }
     }
     float mottled=.55*mottling(p.xz*vec2(.077,.135)+.11*p.y)+.30*mottling(uv*.53)+.15*dust;
     float fibres=mix(.5,mottling(uv*vec2(.24,2.6)),tooth);
     float cut=smoothstep(108.7,113.6,abs(p.x-113.5));
     float lightSide=smoothstep(-4.,5.5,p.y-.28*p.z);
     float patina=smoothstep(.22,.69,.72*mottled+.12*fibres+.16*lightSide);
     float honey=.79+.21*patina+.10*lightSide;
     float brown=smoothstep(.16,.84,.73*mottled+.17*lightSide+.1*fibres);
     vec3 dye=diffuseColor.rgb*mix(vec3(.58,.61,.76),vec3(.975,1.12,1.38),brown);
     // A lighter, more ochre broad end, with russet and grey mineral
     // staining more visible along the worn flank of the narrower half.
     float pale=1.-smoothstep(55.,122.,p.x);
     float russet=smoothstep(.44,.74,.68*mottled+.22*dust+.1*spots+.07*pale-.12*lightSide);
     float stain=smoothstep(.26,.69,.77*mottled+.23*dust+.2*lightSide);
     dye*=mix(vec3(.74,.68,.63),vec3(1.06,.99,.93),stain+.25*pale);
     dye*=mix(vec3(.94,.99,1.05),vec3(1.,1.13,1.03),pale);
     dye*=mix(vec3(1.),vec3(1.09,.82,.71),russet);
     float flank=1.-smoothstep(.4,1.57,length(vec2((p.x-91.)*.078,(p.y-2.)*.23))-.58*mottled);
     dye*=mix(vec3(1.),vec3(.88,.62,.45),flank);
     vec2 ring=(imprint(p.xz,vec2(104.062,1.59),1.05)+imprint(p.xz,vec2(120.75,1.39),1.12)+
                imprint(p.xz,vec2(138.093,1.02),1.07))*smoothstep(4.,4.8,p.y);
     float pore=smoothstep(.828,.98,spots+.056*cut);
     float lines=(fibres-.5)*.06+(fine-.5)*.12;
     float stone=(.76*dust+.24*spots)+.19*(mottled-.5);
     float grit=.24*(stone-.5)-.107*(1.-smoothstep(.08,.26,stone));
     dye*=honey+lines+grit+.32*(spots-.5)-.43*pore-.58*ring.x+.27*ring.y;
     dye+=smoothstep(.67,.89,stone)*vec3(.139,.116,.094)*smoothstep(.13,.35,vColor.r);
     diffuseColor.rgb=max(vec3(0.),dye);
   `).replace('#include <specularmap_fragment>',`
     #include <specularmap_fragment>
     specularStrength*=smoothstep(.17,.36,vColor.r)*(.74+.54*stone);
   `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     normal=normalize(normal+vec3(fine-.5,spots-.5,fibres-.5)*(.045+.212*cut)*clear);
   `).replace('#include <opaque_fragment>',`
     float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
     float polish=smoothstep(.05,.53,vColor.r);
     // A broad, dim sky reflection picks out the polished surface as it turns.
     vec3 glint=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float sky=max(dot(glint,normalize(vec3(-.09,.87,-.48))),0.);
     float sheen=smoothstep(.015,.39,dot(outgoingLight,vec3(.3,.62,.08)));
     float ribbon=.18*pow(sky,42.)+.07*pow(sky,4.);
     outgoingLight+=polish*vec3(.093,.085,.079)*grazing;
     outgoingLight+=polish*sheen*ribbon*(.76+.51*stone)*vec3(.98,1.,1.04);
     outgoingLight*=mix(.35,1.,smoothstep(.035,.32,vColor.r));
     #include <opaque_fragment>
   `)
 }
 const model=new T.Mesh(geometry,material)
 model.name='贾湖骨笛 · 据 M282:20 图版拟制'
 model.castShadow=model.receiveShadow=true
 parent.add(model)
 return {holes}
}
