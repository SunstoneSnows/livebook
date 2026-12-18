// Botanical scenery for the valley. The stems, boughs and hanging runners
// are in metres. Only the smallest sprays share an inked silhouette.
window.ShanYaGreen=function(T,root,land,blocks){
 'use strict'
 const {sin,cos,PI,max,pow}=Math,tau=2*PI
 const {batch,rand,any,tween}=ShanBrush(T,root,51467)
 const bark=batch(),side=[-1,1],time={value:0},forks=[]
 const ground=(x,z)=>land.height(root.position.x+x,root.position.z+z)-root.position.y
 const point=([x,y,z],a,r,h)=>[x+cos(a)*r,y+h,z+sin(a)*r]
 // Four kinds of compound shoot, laid out with the stalk at the bottom.
 // Two unequal halves, fine veins and gaps let the light through a crown.
 function atlas(){
   const page=document.createElement('canvas');page.width=page.height=1024
   const p=page.getContext('2d')
   p.lineCap='round'
   function stem(x,y,X,Y,w,c='#a5a57a'){
     p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.strokeStyle=c;p.lineWidth=w;p.stroke()
   }
   function blade(x,y,a,h,w,round=false){
     p.save();p.translate(x,y);p.rotate(a)
     const curl=w*rand(-.42,.42),k=rand(.68,1.03)
     for(const s of side){
       const b=w*s,l=s>0?k:k*.81,g=Math.round(246*l)
       p.beginPath();p.moveTo(0,0)
       p.bezierCurveTo(b*.85,h*(round?.03:-.19),b*1.59,-h*.43,curl*.76+b*.54,-h*.76)
       p.quadraticCurveTo(curl+b*.13,-h*.89,curl,-h)
       p.quadraticCurveTo(curl*.15,-h*.56,0,0)
       p.fillStyle='rgb('+g+','+(g+8)+','+(g*.92|0)+')';p.fill()
     }
     if(w>6){
       stem(0,0,curl*.68,-h*.83,max(1,.067*w),'#fffadc99')
       if(w>20)for(let j=1;j<6;j++)for(const s of side)
         stem(curl*j*.12,-j*h*.12,s*w*.72+curl*j*.12,-(j+.93)*h*.12,1.2,'#eeffda55')
     }
     p.restore()
   }
   for(let i=0;i<4;i++){
     p.save();p.translate(256+512*(i%2),503+512*(i>>1))
     p.beginPath();p.rect(-250,-497,500,500);p.clip()
     if(i===3){
       stem(0,0,0,-52,7);blade(0,-38,.012,447,164,true)
     }else if(i===2){
       stem(0,0,0,-466,8,'#f1f7c7')
       for(let j=0;j<28;j++)for(const s of side){
         const q=j/28,y=-54-14.55*j+3*s,L=(1-q**1.62)*150+38
         stem(0,y,s*27,y-10,3)
         blade(s*6,y,s*(1.21-q*.85),L*rand(.89,1.15),9-4*q)
       }
       blade(0,-440,.1,46,10)
     }else{
       const n=i?9:16
       stem(0,0,0,-423,6)
       for(let j=0;j<n;j++){
         const s=j%2?1:-1,q=j/n,Y=-45-q*340
         const r=s*rand(65,144)*(1-q*q*.62)
         stem(0,Y,r,Y-77,3.8)
         for(let k=0;k<5;k++){
           const u=.165+.19*k,a=s*rand(.75,1.18)+(k%2?.77:-.77)
           blade(u*r,Y-77*u,a,rand(58,100)*(1-.26*q),rand(13,26)*(1-.26*q))
         }
       }
       blade(0,-394,.16,88,28)
     }
     p.restore()
   }
   const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   return map
 }
 const pos=[],color=[],uv=[],flex=[],indices=[]
 const shade=[0x294e43,0x346256,0x286050,0x4c7352]
 const lit=[0x69924d,0x789b50,0x428153,0x598552,0x789853]
 const cool=[0x1d433c,0x2d514a,0x244c3d]
 // The frond and its socket share a point. Bend increases from the
 // socket to the tip. No floating planes or camera-facing rotations.
 function spray(o,a,r,h,bow,width,type,tint,gain=1,roll=0){
   const n=type===2?5:type===3?1:2,c=new T.Color(tint)
   const k=pos.length/3,nx=cos(a),nz=sin(a)
   const w=width*.5,dx=-nz*cos(roll)*w,dy=sin(roll)*w,dz=nx*cos(roll)*w
   const gust=type===3?.024:type===2?.063:.103
   for(let j=0;j<=n;j++){
     const q=j/n,g=q*(1-q),[x,y,z]=point(o,a,r*q,h*q+4*bow*g)
     for(const s of side){
       pos.push(x+s*dx,y+s*dy,z+s*dz)
       const k=gain*(.59+.41*q+.09*s)
       color.push(c.r*k,c.g*k,c.b*k)
       flex.push(q*gust)
       uv.push(((type%2)+.5+s*.491)*.5,(1-(type>>1)+.009+.982*q)*.5)
     }
     const l=k+j*2
     if(j)indices.push(l-2,l-1,l,l,l-1,l+1)
   }
 }
 function tree(x,z,H,R,front){
   const p=[x,ground(x,z)-.26,z],a=rand(0,tau),s=rand(0,tau)
   const path=Array.from({length:10},(_,j)=>{
     const f=j/9
     return point(point(p,a,H*.115*f,H*f),s,H*.043*sin(8*f),0)
   })
   const [tx,,tz]=path[1]
   blocks?.push([Math.min(x,tx)-R,Math.max(x,tx)+R,Math.min(z,tz)-R,Math.max(z,tz)+R])
   if(z>2&&z<4&&front)forks.push(path[7])
   bark.cloth(11,9,(u,v,i,j)=>{
     const ang=u*tau+v*.83,r=R*(1-.82*v+.79*pow(1-v,17))*(1+.097*sin(7*u*tau+v*4))
     return point(path[j],ang,r,0)
   },0x554c3b,(u,v)=>.81+.24*sin(u*8*PI+v*.6)+.11*cos(v*22))
   if(front)for(let j=0;j<8;j++){
     const a=j*2.4,d=rand(2.2,5.5)*R
     const v=point(p,a,d,0)
     v[1]=ground(v[0],v[2])-.074
     bark.cord([tween(path[0],path[1],rand(.44,.94)),point(p,a,d*.45,.38),v],R*.42,0x4a4935,.032,5)
   }
   for(let j=0;j<7;j++){
     const base=path[j+3],angle=s+j*2.4,rad=H*rand(.127,.264)
     const lift=rand(.14,.39)*rad
     const elbow=point(base,angle+.13,rad*.48,lift*.75)
     const end=point(elbow,angle-.16,rad*.52,lift*.31)
     bark.cord([base,elbow,end],R*(.34-j*.019),0x524a34,.026,5)
     for(let l=0;l<4;l++){
       const fork=tween(elbow,end,l*.28),a=angle+rand(.22,1.33)*(l%2?1:-1)
       const tip=point(fork,a,rad*rand(.25,.61),rad*rand(-.09,.34))
       bark.branch(fork,tip,.035,0x545338,.014,3)
       for(let i=0;i<5;i++){
         const b=a+i*2.4,r=rand(.83,1.57)*max(.8,H*.083)
         const h=r*rand(-.65,.86)
         const origin=i<2?tween(fork,tip,i?.56:.2):tip
         const L=j>4?lit:j>1?shade:cool
         spray(origin,b,r,h,r*.29,r*rand(.85,1.32),i===0?1:0,any(L),rand(.81,1.31),rand(-1.06,1.14))
       }
     }
   }
   if(front){
     const rope=[]
     for(let j=0;j<=32;j++){
       const q=j/32,u=q*5.8
       const p=point(tween(path[u|0],path[(u|0)+1],u%1),a+q*13,R*(.99-.54*q),0)
       rope.push(p)
       if(j>1)spray(p,a+q*13+.48,.21,-.13,.07,.22,3,any(shade),1.1,.66)
     }
     bark.cord(rope,.034,0x645d3b,.011,3)
   }
 }
 for(const p of [[-8.85,3,12,.38,1],[-7.8,7,9.1,.23,1],[-7.4,12,13,.41,1],
   [8.7,3.4,11,.31,1],[7.8,8,13,.42,1],[8.3,13,11,.32,1],
   [-12,8,16,.47],[-14.1,3,12,.31],[-14,15,12,.35],[13,6,15,.47],[14,12,11,.31],
   [-12,20,14,.33],[11,21,15,.35],[-16,23,19,.51],[18,19,17,.4]])tree(...p)
 function fern(x,z,H){
   const base=[x,ground(x,z)-.042,z],start=rand(0,tau)
   for(let j=0;j<10;j++){
     const q=j/10,r=rand(.73,1.24)*H
     spray(base,j*2.4+start,r*(.98-.77*q),r*(.18+.91*q),r*(.37-.24*q),r*.42,2,any(q>.6?lit:shade),rand(.81,1.31),rand(-.57,.57))
   }
 }
 for(const s of side){
   for(let i=0;i<38;i++){
     const z=rand(1.2,15),x=rand(5.56-.145*z+(s>0?.109*z:0),10.8)
     fern(s*x,z,rand(.52,1.42))
   }
   for(let i=0;i<9;i++){
     // Drooping lianas hang from the outer fringe of the wall.
     const x=s*rand(6.15,10.8),h=rand(8.4,14.8),z=rand(.54,1.72),l=rand(3.1,h-.64),nodes=[]
     const a=rand(0,tau)
     for(let j=0;j<24;j++){
       const q=j/23
       const b=[x+.37*sin(a+5*q)+.12*sin(a+16*q),h-l*q,z*(1-Math.exp(-22*q))-.51+.26*sin(q*9+a)]
       nodes.push(b)
       for(const t of side)if(j&&rand()<.74){
         const r=rand(.19,.44)
         spray(b,(t===1?0:PI)+rand(-.95,.95),r*.65,-r,.068,r*.84,3,any(j>17?lit:shade),rand(.73,1.2),rand(-1.24,1.16))
       }
     }
     bark.cord(nodes,.025,0x46512d,.007,3)
   }
 }
 // A few older boughs reach in from either side above the panel.
 // Break their upper contour and keep the gap between the two crowns.
 for(const p of forks){
   const s=p[0]>0?-1:1
   let start=p
   for(let j=0;j<6;j++){
     const end=[start[0]+s*rand(.81,1.28)*(s<0?.72:1.14),
                max(8.03,start[1]+rand(-.27,.22)+(s<0?.37:.56*cos(j*.72))),start[2]+rand(-.44,.52)]
     bark.branch(start,end,.165-.024*j,0x3f4230,.141-.024*j,6)
     for(let k=0;k<4;k++){
       const a=rand(0,tau),stem=tween(start,end,k*.25)
       const tip=point(stem,a,rand(.59,1.07),rand(-.22,1.42))
       bark.branch(stem,tip,.031,0x4d5834,.009,3)
       for(let i=0;i<7;i++){
         const b=a+2.4*i
         spray(tip,b,rand(.61,1.25),rand(-.51,.82),.18,rand(.66,1.12),i%2,any(i<3?shade:lit),rand(.72,1.24),rand(-1,1))
       }
     }
     start=end
   }
 }
 // A low, irregular floor of young shoots between the larger ferns.
 for(const s of side)for(let i=0;i<100;i++){
   const z=rand(1.1,15),x=s*rand(5.47-z*(s>0?.134:.271),8.8)
   const base=[x,ground(x,z)-.029,z],h=rand(.12,.56)
   for(let j=0;j<6;j++){
     const a=2.4*j+i
     spray(base,a,h*rand(.42,.93),h*rand(.32,1.05),h*.19,h*.46,3,any(j>4?lit:shade),rand(.74,1.42),rand(-1,1))
   }
 }
 // A canopy opens above a path scattered with curled leaves. Keep the
 // low foreground in scale when the camera settles at walking height.
 for(let i=0;i<1300;i++){
   const z=rand(.9,17),x=rand(-5.6,5.6)
   if(Math.abs(x-.76*sin(.38*z))<.94&&rand()<.64)continue
   const c=any([0x894b25,0x8d692a,0xb68844,0x63472a,0x4c4f1c,0x594128])
   const a=rand(0,tau),r=rand(.034,.134),h=rand(.18,.48)*r,y=ground(x,z)+.016
   const leaf=(u,v,w)=>[x+r*(cos(a)*u+sin(a)*v),y+h*w,z+r*(sin(a)*u-cos(a)*v)]
   for(const s of side){
     const w=s*rand(.28,.48)
     bark.plane(leaf(-1,0,.47),leaf(-.34,w,.28),leaf(.42,w*.81,.64),leaf(.95,0,.97),c,s>0?.72:1)
   }
 }
 for(const s of side)for(let i=0;i<38;i++){
   const z=rand(2,17),x=s*rand(2.4,5.91)+.69*sin(z*.4)
   fern(x,z,rand(.18,.6))
 }
 const trunks=bark.finish('谷口 · 根盘与垂藤')
 trunks.material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 trunk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntrunk=position;')
   s.fragmentShader='varying vec3 trunk;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float knot=sin(trunk.y*3.4+trunk.x*9.3)+sin(trunk.y*5.4+trunk.z*16.);
     float grain=sin(dot(trunk,vec3(88.,1.3,117.))+knot*2.4);
     diffuseColor.rgb*=.89+.17*grain+.095*sin(grain*9.+trunk.y*29.);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.078,.125,.046),smoothstep(.9,1.82,knot)*.62);`)
 }
 const g=new T.BufferGeometry()
 for(const [name,n,values] of [['position',3,pos],['color',3,color],['uv',2,uv],['flex',1,flex]])
   g.setAttribute(name,new T.Float32BufferAttribute(values,n))
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
 const leaves=new T.MeshLambertMaterial({map:atlas(),side:T.DoubleSide,alphaTest:.276,vertexColors:true})
 leaves.onBeforeCompile=s=>{
   s.uniforms.breeze=time
   s.vertexShader='attribute float flex;uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     float wave=sin(1.137*breeze+position.z*.46+position.x*.71);
     float tip=sin(3.09*breeze+position.y*2.14+position.x*.8);
     transformed+=vec3(.81*wave+.23*tip,.24*tip,.5*wave)*flex;`)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight+=diffuseColor.rgb*vec3(.245,.34,.24);
     #include <opaque_fragment>`)
 }
 const canopy=new T.Mesh(g,leaves);canopy.name='雨林 · 阔叶与蕨'
 canopy.receiveShadow=true;canopy.castShadow=true
 root.add(canopy)
 return (t,span)=>{time.value=t;canopy.visible=trunks.visible=!(span>294)}
}
