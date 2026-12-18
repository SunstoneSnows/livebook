// A courtyard imagined after 郁达夫, not a survey of a particular home.
// Local coordinates in metres. The near walls, the negative space under
// the lintel and the roofs seen from the long scroll are the same mesh.
window.ShanBeiping=function(T,root){
 const steps=window.ShanBeiping.prepare(T,root)
 let next
 do{next=steps.next()}while(!next.done)
 return next.value
}
window.ShanBeiping.prepare=function*(T,root){
 'use strict'
 const {sin,cos,PI,pow,hypot,max,min,abs}=Math,tau=2*PI
 const {batch,material}=ShanRail.meshKit(T,root),coarse=batch(),blocks=[]
 const {spar,box,panel,oval}=coarse
 let seed=191731
 const r=(a=0,b=1)=>a+(b-a)*(seed=seed*48271%2147483647)/2147483647
 const pick=list=>list[Math.floor(r(0,list.length))]
 const ink=0x28343a,ash=0x59636a,stone=0x797d7b,stucco=0xe3d5b3,wood=0x674033,walnut=0x512c23,shutter=0x32494c,paper=0xc9bb91,red=0x944431
 const tree=[-1.52,0,-1],leaf=[0x405f36,0x567033,0x83943e,0x455d38,0xabb752,0x749344]
 // Scatter light through the moving canopy without baking a photograph into a wall.
 const breeze={value:0}
 material.onBeforeCompile=s=>{
   s.uniforms.shanBreeze=breeze
   s.vertexShader='varying vec3 yardP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nyardP=position;')
   s.fragmentShader=`uniform float shanBreeze;
   varying vec3 yardP;
   float mottled(vec2 p){
     vec2 a=floor(p),f=fract(p);
     f=f*f*(3.-2.*f);
     vec4 h=fract(sin(dot(a,vec2(41.3,73.7))+vec4(0.,41.3,73.7,115.))*15378.9);
     return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 p=vec2(yardP.x+yardP.z*.85,yardP.y-yardP.z*.51);
     float n=mottled(p*4.)*.12+mottled(p*25.)*.17+mottled(p*120.)*.13;
     vec2 d=yardP.xz+yardP.y*vec2(.55,-.36);
     float crown=1.-smoothstep(2.,7.8,length(d-vec2(.5,-1.1)));
     d+=.048*sin(shanBreeze*1.2+d.yx*.56);
     float ray=mottled(d*1.5)*.62+mottled(d*4.7)*.25+mottled(d*12.)*.13;
     vec3 shade=mix(vec3(.58,.66,.72),vec3(1.24,1.14,.94),smoothstep(.44,.6,ray));
     diffuseColor.rgb*=mix(vec3(1.),shade,crown*(1.-smoothstep(2.8,4.,yardP.y)))*(.78+n);
   `)
 }
 box(0,-.22,0,24,.44,19,0xb59870)
 const house=(x,z,w,d,h)=>{
   box(x,h/2-.14,z,w,h+.32,d,stone)
   box(x,.18,z,w+.21,.39,d+.36,ash)
   box(x,h-.15,z,w+.14,.26,d+.24,walnut)
   blocks.push([x-w/2,x+w/2,z-d/2,z+d/2])
   roof(x,z,w+.84,d+.96,h,1.3)
 }
 function roof(x,z,w,d,h,rise){
   const pos=(s,i,j)=>[x+(j-.5)*w,h+rise*pow(1-i,1.53)+.069*pow(2*j-1,4),z+s*i*d*.5]
   for(const s of [-1,1]){
     for(let k=0;k<5;k++)panel(pos(s,k/5,0),pos(s,k/5,1),pos(s,(k+1)/5,1),pos(s,(k+1)/5,0),ash,[.56,.67,.99,.89])
     for(let j=0;j<=w/.18;j++){
       let u=j/Math.floor(w/.18)
       const col=pick([0x536168,0x485660,0x50595c])
       for(let k=0;k<3;k++)spar(pos(s,k/3,u),pos(s,(k+1)/3,u),.045,col,.061,5)
     }
     box(x,h-.025,z+s*d*.498,w,.108,.12,ink)
     for(const side of [-1,1]){
       const dx=x+side*(w/2-.36)
       panel([dx,h-.08,z],[dx,h+rise-.05,z],[dx,h+.02,z+s*(d/2-.46)],[dx,h-.08,z+s*(d/2-.46)],ash)
     }
   }
   box(x,h+rise+.028,z,w+.18,.21,.24,ink)
 }
 house(-.16,-6.2,11.35,4.6,2.95)
 house(-7.54,-.91,4.21,6.28,2.82)
 house(8.55,-.64,4.9,6.5,2.65)
 for(const [x,z] of [[-8.85,-6.88],[8.54,-7.1],[-8.58,5.28],[8.66,5.32]])house(x,z,5.85,3.46,2.51)
 yield
 // East wall with a low coping. The open passage is precisely as wide as the gate.
 for(const s of [-1,1]){
   box(s*5.19,1.165,.73,.38,2.33,9.07,stucco)
   box(s*5.19,.19,.73,.46,.42,9.08,ash)
   box(s*5.19,2.34,.73,.62,.135,7.98,ink)
   blocks.push([s*5.19-.2,s*5.19+.2,-3.8,5.26])
 }
 for(const [a,b] of [[-5.42,.82],[2.98,5.45]]){
   box((a+b)/2,1.135,5.18,b-a,2.27,.51,stone)
   box((a+b)/2,2.31,5.18,b-a+.17,.16,.74,ink)
   box((a+b)/2,.23,5.18,b-a+.02,.48,.61,ash)
   blocks.push([a,b,4.91,5.44])
 }
 for(const x of [.78,3.02]){
   box(x,1.24,5.19,.43,2.51,1.47,walnut)
   box(x,.24,5.19,.51,.5,1.61,ash)
 }
 box(1.9,2.41,5.2,2.69,.38,1.5,wood)
 box(1.9,2.16,5.82,2.42,.17,.16,red)
 for(const i of [-1,1]){
   const x=1.9+i*.45
   spar([x,2.34,5.89],[x,2.34,6.08],.065,red,.078,8)
   oval(x,2.34,6.08,.079,.078,.008,0x8c5e35,8)
   for(let j=0;j<4;j++)box(1.9+i*(.19+j*.32),2.544,6.01,.095,.126,.862,walnut)
 }
 for(let j=0;j<8;j++)box(1.9,2.19+j*.05,5.96,1.58+.09*j,.026,.04,pick([red,wood,walnut]))
 roof(1.9,5.23,3.31,2.51,2.64,.72)
 box(1.9,.05,5.26,2.1,.1,1.6,stone)
 box(-.16,.113,-3.58,11.74,.264,1.24,stone)
 box(-.16,.06,-2.82,2,.139,.36,ash)
 for(const x of [-4.88,-1.32,1,4.56])spar([x,.24,-3.2],[x,2.98,-3.2],.109,walnut,.097,12)
 box(-.16,2.65,-3.23,10.13,.29,.28,wood)
 for(const cx of [-3.09,-.16,2.77]){
   const w=cx===-.16?1.98:3.18,h=cx===-.16?2.18:1.33,y=2.42-h/2
   box(cx,y,-3.84,w+.15,h+.17,.19,wood)
   box(cx,y,-3.72,w,h,.075,cx===-.16?shutter:paper)
   for(let j=0;j<17;j++)box(cx+(j/16-.5)*w,y,-3.663,j%4?.021:.063,h,.054,walnut)
   for(let j=0;j<8;j++)box(cx,2.413-j*.172,-3.662,w,.023,.06,wood)
   if(cx===-.16)box(cx,.66,-3.63,1.96,.825,.066,walnut)
 }
 yield
 // The trunk forks low. Increasingly fine leaflets are generated only
 // after approaching the courtyard. Distant views keep the crowns.
 const shoots=[]
 function limb(p,base,direction,length,radius,depth){
   let a=p,angle=base
   for(let j=0;j<3;j++){
     angle+=r(-.38,.38)
     const l=length/3
     const b=[a[0]+l*sin(direction)*cos(angle),a[1]+l*cos(direction),a[2]+l*sin(direction)*sin(angle)]
     spar(a,b,radius,0x4d4231,radius*.86,depth>2?10:5)
     radius*=.86;a=b;direction+=r(-.12,.26)
   }
   if(depth){
     for(const k of [-1,1])limb(a,angle+k*r(.5,1.22),min(direction+r(.05,.65),1.62),length*r(.6,.82),radius*r(.72,.98),depth-1)
   }else shoots.push(a)
 }
 spar(tree,[-1.7,1.65,-.86],.285,0x504737,.205,11)
 for(let j=0;j<7;j++)limb([-1.7,1.62,-.86],j*tau/7,r(.21,1.1),r(1.67,2.84),.125,3)
 // Uneven masses behind the roofs. Branch tips break the silhouette.
 const crown=(b,x,y,z,w,c)=>{
   const phase=r(0,tau)
   b.grid(6,10,(t,s)=>{
     const a=t*tau*.5-PI*.5,d=tau*s
     const v=1+.16*sin(d*3+phase+a)+.11*cos(d*5-a*1.6+phase)
     b.point([x+w*cos(a)*v*cos(d),y+w*(.57*sin(a)+.075*sin(4*d+phase)*cos(a)),z+w*cos(a)*v*sin(d)],c,.42+t*.63+.12*sin(4*d))
   })
   for(let i=0;i<34;i++){
     const a=r(-.8,1.56),d=r(0,tau),u=w*r(.92,1.18)*cos(a),l=w*r(.1,.33)
     const px=x+u*cos(d),pz=z+u*sin(d),py=y+w*.55*sin(a)
     b.panel([px-l,py,pz],[px,py+.54*l,pz+.66*l],[px+l,py+.29*l,pz],[px,py-.53*l,pz-.84*l],pick(leaf),r(.54,1.1))
   }
 }
 const masses=batch()
 let count=0
 for(const [x,y,z] of shoots)if(y>3.25){
   crown(masses,x,y,z,.7,pick(leaf))
   if(++count%20===0)yield
 }
 for(const [x,z] of [[-6.43,3.02],[4.45,-2.73],[-10,8],[10,8.2]]){
   spar([x,0,z],[x,3,z],.122,walnut,.063)
   for(let j=0;j<7;j++)crown(coarse,x+r(-.97,.97),r(3.1,4.4),z+r(-.9,.9),1.07,pick(leaf))
 }
 yield
 // Beyond the inner gate: overlapping courses of lower eaves, separated by alleys.
 for(const [x,z,w,h] of [[-9.8,-12.68,10.42,3.46],[.47,-12.13,9.4,3.06],[10.17,-12.26,9.01,3.22],[-10.8,-18,9.28,4.08],[1,-18,12.3,3.45],[11,-18,6.37,3.66]]){
   box(x,h/2-.82,z,w,h+1.87,4.3,stone)
   roof(x,z,w+.41,5.19,h,1.2)
 }
 for(const [x,z] of [[-7,-10.5],[6,-9.41],[-3,-15.34],[12.8,-6.5],[-12.5,-7.31]]){
   yield
   spar([x,-.4,z],[x,5.52,z],.176,wood,.075)
   for(let j=0;j<15;j++)crown(coarse,x+r(-1.96,1.96),r(4.3,6.5),z+r(-1.82,1.82),1.38,pick(leaf))
 }
 yield
 // Two flanking rows extend the hutong into the middle distance.
 for(const s of [-1,1])for(const z of [-10.1,-3.9,2.52]){
   const x=s*17.1
   box(x,1.53,z,8.34,4.9,4.82,stone)
   roof(x,z,8.98,5.7,4.02,1.18)
   for(const a of [-1,0,1])box(x+2.58*a,2.74,z+2.44,1.86,1.31,.1,shutter)
 }
 yield
 const distant=masses.build("远树");yield
 coarse.build('北平 · 院墙与槐荫')
 const fine=new T.Group();root.add(fine)
 function detail(){
   seed=73319
   const b=batch(),{box,spar,oval,panel,grid,point}=b
   // Brick courses, thresholds and door leaves hung on the inner jambs.
   for(let j=0;j<26;j++)for(let i=-23;i<=23;i++){
     const x=.239*(i+.5*(j%2)),y=.046+j*.087
     if(x>.67&&x<3.15||abs(x)>5.3)continue
     box(x,y,5.44,.232,.081,.03,pick([0x7a7a72,0x747570,0x89877c,0x807f79]),r(.85,1.05))
   }
   for(const s of [-1,1]){
     const x=1.9+s*.87
     box(x,1.186,5.22,.091,2.05,.831,red)
     for(let j=0;j<6;j++)box(x-s*.049,1.186,4.86+j*.139,.019,2.01,.13,wood,r(.59,1.15))
     for(const y of [.3,1.02,2.03])box(x-s*.08,y,5.2,.08,.072,.82,walnut)
     box(x,.13,6,.265,.33,.38,ash)
     spar([x-.134,.37,6.005],[x+.134,.37,6.005],.172,stone,.172,18)
     for(let i=0;i<48;i++)box(4.86*s,.386,-3.62+.18*i,.211,.076,.171,stone,r(.8,1.15))
   }
   for(let j=0;j<25;j++)for(let i=0;i<4;i++)box(1.19+.468*i,.007,-2.52+j*.298,.461,.029,.289,pick([0xb2a086,0xb5a389,0xc7ae8b,0xb7aa9a]))
   for(const k of [-1,1])for(let i=0;i<52;i++){
     const x=4.994*k,y=r(.43,2.13),z=r(-3.39,4.77)
     panel([x,y,z],[x,y+r(.014,.122),z-.033],[x,y+.063,z-.129],[x,y-.007,z-.21],0xcebb99,r(.88,1.09))
   }
   for(let i=0;i<75;i++){
     const a=i*tau/75,u=.16+.12*r()
     spar([-1.52+u*cos(a),.016,-1+u*sin(a)],[-1.7+.184*cos(a),1.65,-.86+.184*sin(a)],r(.009,.024),pick([0x6b5941,0x392d1d,0x71644c]),.014)
   }
   // Compound leaves. Opposite pairs bend along the rachis.
   for(const [x,y,z] of shoots){
     for(let j=0;j<19;j++){
       const a=r(0,tau),l=r(.45,1.27),h=r(.05,.81)
       let p=[x,y,z]
       for(let i=1;i<=6;i++){
         const t=i/6,q=[x+l*t*cos(a),y+.09*t-h*t*t,z+l*t*sin(a)]
         if(j<7)spar(p,q,.0047,0x6d6831,.003,3)
         const c=pick(leaf)
         for(const s of [-1,1]){
           const g=a+s*1.1,dx=.108*cos(g),dz=.108*sin(g)
           const v=(along,cross,lift)=>[q[0]+dx*along+dz*cross,q[1]+lift,q[2]+dz*along-dx*cross]
           panel(q,v(.33,.25,.01),v(.72,.22,-.005),v(1,0,-.024),c,[.61,.9,1.2,.95])
           panel(q,v(1,0,-.024),v(.72,-.21,-.008),v(.33,-.22,.006),c,[.61,.95,1.14,.83])
         }
         p=q
       }
     }
   }
   for(let i=0;i<1100;i++){
     const x=r(-3.75,2.95),z=r(-2.74,3.84),y=x>.96&&x<2.84?.026:.004
     const w=r(.006,.024)
     panel([x,y,z],[x+w,y+.003,z-.013],[x+w*1.76,y+.002,z],[x+w,y+.006,z+.009],pick([0xf5e3a0,0xe1ca7f,0xd7b667,0xffebba]))
   }
   // A low table and one cup of tea just within reach of the seat.
   const tx=-1.67,tz=3.42
   box(tx,.534,tz,.67,.048,.47,wood)
   for(const dx of [-.27,.27])for(const dz of [-.18,.18])box(tx+dx,.26,tz+dz,.046,.52,.05,walnut)
   const rim=[[.038,.558],[.04,.574],[.054,.589],[.079,.646],[.074,.646],[.065,.624],[.034,.59]]
   grid(rim.length-1,28,(s,t,i)=>point([tx+rim[i][0]*cos(t*tau),rim[i][1],tz+rim[i][0]*sin(t*tau)],i===3?0x305474:0xf4ebd4))
   oval(tx,.623,tz,.066,.002,.066,0x904617,26)
   // Morning glories. A flared five-fold corolla, pale throat and radiating ribs.
   for(let j=0;j<19;j++){
     const z0=-1.9+.235*j,top=r(.62,2.24)
     let last=[4.63,.016,z0]
     for(let k=1;k<=21;k++){
       const y=top*k/21,z=z0+.114*sin(j+y*4),x=4.75-.123*cos(y*5+j)
       spar(last,[x,y,z],.006,0x4e742b,.005,4)
       last=[x,y,z]
       if(k%2)continue
       const a=j+k*2.8,len=r(.101,.213),dz=.13*sin(a)
       const u=x-.031-r(.046,.125),v=y+r(.03,.14),w=z+dz
       spar(last,[u,v,w],.003,0x668335)
       const shade=pick([0x436431,0x536e2f,0x49874a,0x648943])
       grid(4,5,(s,t)=>{
         const off=pow(abs(sin(PI*s)),.57)*(t-.5)*len
         point([u-.098*s+.039*t*t,v-s*len+.077*sin(s*PI)-.24*abs(off),w+off+.56*s*dz],shade,.63+s*.5+.17*sin(t*PI))
       })
       if(r()<.76||k<6)continue
       const color=pick([0x325eb1,0x4673de,0x234da8,0x385aba,0x89a3e6]),rad=r(.053,.089),fall=r(.07,.43)
       grid(6,30,(s,t)=>{
         const angle=t*tau,fold=cos(5*angle)
         const radius=rad*(.113+.91*pow(s,2.09))*(1-.047*fold)
         const d=.128*s+.005*fold*s
         point([u-d,v+radius*cos(angle)+fall*d,w+radius*sin(angle)+.39*d*sin(a)],s<.45?0xfff9cd:fold>.91?0xa3b9fc:color,.72+.38*s)
       })
     }
   }
   for(let i=0;i<280;i++){
     const z=r(-2.48,3.31),x=r(4.05,4.81),h=r(.13,.52),j=r(-.13,.13)
     panel([x,0,z],[x,.01,z+.013],[x-.049,h,z+j],[x-.03,h*.72,z+j*.42],pick(leaf))
   }
   b.build('青砖、槐叶与牵牛',fine)
   const bloom=batch()
   for(let i=0;i<52;i++){
     const x=r(-2.68,2.48),z=r(-2.7,2.58),y=r(.09,3.5)
     bloom.panel([x,y,z],[x+.024,y+.016,z],[x+.03,y+.012,z+.016],[x+.012,y-.009,z+.013],0xffebae)
   }
   const fall=bloom.build('槐蕊',fine),pos=fall.geometry.attributes.position,initial=pos.array.slice()
   fall.castShadow=false
   return t=>{
     for(let i=0;i<pos.count;i++){
       const j=i>>2,u=(initial[j*12+1]+t*(.28+.032*(j%7)))%3.52
       pos.setXYZ(i,initial[3*i]+.26*sin(t+j)+u*.13,3.58-u+initial[3*i+1]-initial[12*j+1],initial[3*i+2]+.21*cos(t*1.53+j))
     }
     pos.needsUpdate=true
   }
 }
 let tick
 return {blocks,floor:(x,z)=>abs(x)<11.85&&abs(z)<9.38?0:null,
   update(t,dt,close,cam,hush,ride,view){
     fine.visible=close&&view.span<56
     distant.visible=view.span>21
     if(!fine.visible)return
     tick??=detail()
     breeze.value=t;tick(t)
   }}
}
