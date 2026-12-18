// 林谷与石壁均为意境模型。中部岩画按一号点实拍连续投影，
// 没有补绘、复色或依明暗臆测刻痕。相片信息与授权见 art/SOURCES.md。
window.ShanYa=function(T,root,land){
 'use strict'
 const {sin,cos,pow,max,min,abs}=Math
 let seed=6481
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
 const clock={value:0},visible={value:0},image={value:null}
 const blocks=[],green=ShanYaGreen(T,root,land,blocks)
 const wall=new T.MeshLambertMaterial({side:T.DoubleSide})
 wall.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{record:image,emerge:visible,seconds:clock})
   s.vertexShader='varying vec3 outcrop;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\noutcrop=position;')
   s.fragmentShader=`
   varying vec3 outcrop;
   uniform sampler2D record;
   uniform float seconds,emerge;
   float calHash(vec2 p){
     vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
     q+=dot(q,q.yzx+19.19);
     return fract((q.x+q.y)*q.z);
   }
   float cal(vec2 p){
     vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(calHash(i),calHash(i+vec2(1,0)),f.x),
      mix(calHash(i+vec2(0,1)),calHash(i+vec2(1,1)),f.x),f.y);
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`
     vec3 loc=outcrop;
     vec2 p=loc.xy+vec2(.38,-.61)*loc.z;
     float fleck=cal(59.*p),chips=cal(p*14.)*.62+.38*fleck;
     float wet=cal(p*.34);
     float vein=p.x-.28*p.y+.28*cal(p*1.36)+.068*chips;
     float wash=cal(vec2(vein*2.,p.y*.51));
     float stepstone=cal(vec2(p.x*.31,p.y*2.34+p.x*.67+wash*.08));
     float grain=.31*chips+.25*wet+.24*stepstone+.2*wash;
     vec3 lime=mix(vec3(.048,.045,.042),vec3(.54,.46,.356),smoothstep(.27,.84,grain));
     lime=mix(lime,vec3(.438,.449,.449)*(.45+chips),smoothstep(.57,.85,wash*.54+wet*.46));
     float seam=abs(fract(vein*.83)-.5);
     lime*=.33+.67*smoothstep(.0,.046,seam+.017*chips);
     float fern=cal(p*.85)+.26*chips+.22*wash-.054*clamp(loc.y,-2.,8.);
     lime=mix(lime,vec3(.067,.088,.024)*(.32+chips),smoothstep(.85,1.15,fern));
     vec2 uv=vec2(.5+loc.x/9.6,.5+(loc.y-3.4)/7.2);
     vec2 rim=abs(uv-.5);
     float rockMask=emerge*(1.-smoothstep(.277,.498,max(rim.x,rim.y)+.13*(grain-.5)));
     vec3 plate=texture2D(record,clamp(uv,vec2(0.),vec2(1.))).rgb;
     vec2 leaves=vec2(p.x*.93-p.y*.28,p.y*.8)+.077*vec2(cos(seconds*.64+p.y),sin(seconds*.71+p.x));
     float sunpatch=smoothstep(.37,.67,.67*cal(leaves*.76)+.33*cal(leaves*3.6));
     float shade=mix(.52,1.,sunpatch)+.03*fleck;
     diffuseColor.rgb=mix(lime*shade,plate*(.871+.17*shade)/(1.+.33*plate),rockMask);
   `)
 }
 // Closed outcrop with a broken overhang. Dense vertices only on the
 // sheltered face. Horizontal carving lines are never inferred from pixels.
 const pos=[],idx=[],nx=144,ny=84
 const spread=(v,size,core)=>v*core+v*v*v*(size-core)
 for(let j=0;j<=ny;j++){
   for(let i=0;i<=nx;i++){
     const u=(i/nx-.5)*2,v=(j/ny-.5)*2
     const x=spread(u,33,8),h=spread(v,v<0?12:19.5,6.6)+3.4
     const feet=smooth((.98-h)*1.45),hood=smooth((h-5.39)*.58),wings=smooth((abs(x)-2.56)*.39)
     const fringe=max(feet,hood,wings)
     const xf=x-h*.19
     const ledge=sin(xf*1.18)+.61*cos(xf*2.27)+.48*sin(h*.72-xf*.8)
     const peak=cos(.43*x)*2.38+1.7*sin(x*.21)-.009*x*x
     const y=h+fringe*(rng()-.5)*.175+smooth((h-7)/10)*peak
     const z=.018*sin(4*x+h)+.024*cos(y*3.4-x)+.04*(rng()-.5)
      +.4*smooth((-x-1.78)*1.9)+.42*smooth((1.54-h)*3.2)
      +fringe*(.46*ledge+.13*cos(y*4.+xf)+.39*(rng()-.5))
      +wings*(.79+sin(h*.47)*.67+sin(.63*x)*1.45)+hood*(1.14+.72*sin(x*.46))
      -smooth((h-8)/13)*9.5-smooth((abs(x)-13)/20)*13
     pos.push(x,y,z)
     const k=pos.length/3-1
     if(i&&j)idx.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
   }
 }
 // Find the frontmost rock from shin to head height in each column.
 // Bounds follow the recess in the middle, without sealing the whole valley.
 for(let i=0;i<nx;i++){
   let front=-Infinity
   for(let j=0;j<=ny;j++)for(let q=0;q<2;q++){
     const k=3*(j*(nx+1)+i+q)
     if(pos[k+1]>.16&&pos[k+1]<2.36)front=max(front,pos[k+2])
   }
   blocks.push([pos[i*3],pos[i*3+3],-15,front+.18])
 }
 const back=pos.length/3
 for(let i=0;i<=nx;i++){
   const k=3*(ny*(nx+1)+i)
   pos.push(pos[k],-10,-25)
   const a=k/3,b=back+i
   if(i)idx.push(a-1,a,b,a-1,b,b-1)
 }
 // Fallen stone and weathered, tilted buttresses.
 function stone(x,y,z,w,h,d,lean){
   if(h>3)blocks.push([x+.32*lean-w,x+.32*lean+w,z-d,z+d])
   const start=pos.length/3,sides=9
   for(let j=0;j<5;j++){
     const taper=[.66,1,.91,.74,.04][j]
     for(let i=0;i<sides;i++){
       const a=i*6.283185/sides+.17*sin(j*.8),r=taper*(.71+.49*rng())
       const xx=r*w*cos(a),zz=r*d*sin(a)
       pos.push(x+xx+lean*j/4,y+h*(j*.25-.5+.095*(rng()-.5))+.18*xx,z+zz)
       const b=start+j*sides+i,c=start+j*sides+(i+1)%sides
       if(j)idx.push(b-sides,b,c,b-sides,c,c-sides)
     }
   }
 }
 for(const side of [-1,1]){
   for(let i=0;i<17;i++){
     const x=side*(5.8+rng()*16),h=4+rng()*14
     stone(x,h*.32,1.3+rng()*4,.65+1.7*rng(),h,1.25+2.1*rng(),side*(rng()-.36)*2.3)
   }
   for(let i=0;i<330;i++){
     const x=side*(2.5+rng()*12),z=rng()**2*18,s=.028+pow(rng(),6)*min(1,(abs(x)-2.3)*.3)
     stone(x,land.height(root.position.x+x,root.position.z+z)-5.6,z,s,s*(.62+.76*rng()),s*.8,s*.19)
   }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setIndex(idx)
 geometry.computeVertexNormals()
 const cliff=new T.Mesh(geometry,wall)
 cliff.name='沧源 · 林中岩壁';cliff.castShadow=true
 cliff.userData.photoPoint=point=>{
   const x=(point.x-root.position.x)/9.6+.5,y=.5-(point.y-root.position.y-3.4)/7.2
   if(x>.18&&x<.82&&y>.17&&y<.83)return {id:'cangyuan',x,y,zoom:3.36,reveal:1}
 }
 root.add(cliff)
 let requested=false
 return {blocks,update(t,dt,near,camera,hush,ride,view){
   green(t,view.span)
   clock.value=t
   if(!requested&&near){
     requested=true
     new T.TextureLoader().load('art/cangyuan.jpg',texture=>{
       texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;image.value=texture
     })
   }
   if(image.value)visible.value=min(1,visible.value+dt*3.6)
 }}
}
