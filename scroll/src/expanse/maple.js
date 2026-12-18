// 枫桥夜泊 · the far bell and its listener occupy opposite banks of one view.
// An imagined waterside, not a reconstruction of the plan of Hanshan Temple.
window.ShanMaple=function(T,root){
 'use strict'
 const {group,batch,light,any,rand,tween,mix}=ShanBrush(T,root,13549)
 const {cos,sin,abs,max,min,pow,sqrt,PI}=Math,tau=PI*2
 const stone=0x716a5a,tile=0x3b4445,bark=0x322622,ink=0x251d1c,lacquer=0x8c3721,gilt=0xb89951
 const walls=batch(),glow=batch(),garden=batch(),distant=batch()
 const lanterns=[]
 function halo(parent,x,y,z,r,k){
   const g=new T.PlaneGeometry(2*r,2*r)
   const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{gain:{value:k}},vertexShader:`
       varying vec2 uvv;
       void main(){
         uvv=uv*2.-1.;
         vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);
         gl_Position=projectionMatrix*(c+vec4(position.xy,0.,0.));
       }`,
    fragmentShader:`
       uniform float gain;varying vec2 uvv;
       void main(){
         float a=length(uvv);
         float glint=exp(-a*6.)+exp(-a*a*140.)*.56;
         gl_FragColor=vec4(1.,.34,.049,gain*glint*(1.-smoothstep(.72,1.,a)));
       }`})
   const mesh=new T.Mesh(g,m)
   mesh.name='灯晕';mesh.position.set(x,y,z);parent.add(mesh)
   mesh.raycast=()=>{};mesh.renderOrder=4
   lanterns.push([mesh,k,rand(0,14)])
 }
 // Lifting the four corners alters the individual rafter and ridge curves.
 function roof(x,y,z,w,d,h){
   const ridge=(a,i,u,v)=>{
     const fac=i?w:d,depth=i?d:w,shrink=i?.31:0
     const dx=(2*u-1)*fac*(1-v*(1-shrink)),dz=a*depth*(1-v*(i?1:.69))
     const lift=h*(.191*pow(abs(2*u-1),5)*(1-v)+v*(.27+.73*v))
     return [x+(i?dx:dz),y+lift,z+(i?dz:dx)]
   }
   for(const a of [-1,1]){
     for(const i of [0,1]){
       const g=(u,v)=>ridge(a,i,u,v)
       const n=Math.round((i?w:d)*5)
       walls.cloth(n,7,g,tile,(u,v,j)=>.8+.22*(j%2))
       for(let j=0;j<n;j++){
         const u=j/n,v=(j+1)/n
         const p=g(u,0),q=g(v,0)
         walls.branch(p,q,.119,ink)
         walls.branch([p[0],p[1]-.14,p[2]],[q[0],q[1]-.14,q[2]],.053,lacquer)
         if(j%2===0)walls.branch(p,g(u,.48),.044,0x596268,.027)
       }
     }
     const pt=ridge(a,1,(1+a)/2,1)
     walls.cord([pt,[pt[0]+a*.38,pt[1]+.17,z],[pt[0]+a*.49,pt[1]+.48,z]],.15,tile,.083)
     for(const b of [-1,1]){
       const path=Array.from({length:9},(_,i)=>ridge(a,1,(1+b)/2,i/8)),p=path[0]
       walls.cord(path,.116,tile,.087)
       walls.branch(p,[p[0],p[1]-.43,p[2]],.018,gilt)
       walls.rings([[p[0],p[1]-.38,p[2],.04],[p[0],p[1]-.59,p[2],.109]],gilt,8)
     }
   }
   walls.box(x,y+h,z,w*.64,.264,.28,tile)
 }
 function hall(x,z,w,h,bells=false){
   const d=.7*w,base=1.58
   // The lattices and slender pillars disappear in the scroll relief.
   // Retain a recessed, shaded volume beneath the eaves at that scale.
   distant.box(x,base*.5-.15,z,2*w+1.2,base+.5,2*d+1,0x99876b)
   if(!bells)distant.box(x,base+h*.49,z,2*w-.25,h,2*d-.35,0xb28f65)
   else for(const s of [-1,1])for(const t of [-1,1])
     distant.box(x+s*(w-.3),base+h*.49,z+t*(d-.3),.78,h,.78,0x704131)
   walls.box(x,.66,z,2*w+1.53,1.86,2*d+1.22,stone)
   for(let i=0;i<5;i++)walls.box(x,1.39-i*.166,z+d+1+i*.38,w*.92,.34,.5,0x938d7b)
   for(const a of [-1,1]){
     for(let j=0;j<=4;j++){
       const xj=x+w*(j/2-1),zj=z+a*d
       walls.branch([xj,base,zj],[xj,base+h,zj],.187,lacquer,.156,9)
       walls.box(xj,base+.1,zj,.544,.2,.54,stone)
       for(let i=0;i<3;i++)walls.box(xj,base+h-.64+i*.194,zj,.46+i*.49,.18,.62+i*.41,i===1?0x275357:lacquer)
       if(!bells&&j<4){
         const win=xj+w*.25
         const count=7
         for(let n=0;n<=count;n++)walls.box(xj+w*.5*n/count,base+.48*h,zj,.086,h*.79,.12,bark)
         if(j!==2)glow.box(win,base+.51*h,zj-.09*a,w*.5,.47*h,.07,j%2?0xca6524:0x623825)
       }
     }
     walls.box(x,base+h-.13,z+a*d,2*w+.4,.42,.44,lacquer)
     walls.box(x+a*w,base+h-.13,z,.45,.42,2*d,lacquer)
     if(!bells)walls.box(x+a*w,base+h*.45,z,.26,h*.89,d*2,0xb39a7b)
     for(const j of [-1,1]){
       const px=x+a*w*.917,pz=z+d*j
       walls.branch([px,h+base,pz],[px,h+base-1.47,pz],.014,ink)
       glow.oval(px,h+base-1.5,pz,.17,.27,.17,0xffb34a,10)
       if(j>0)halo(root,px,h+base-1.5,pz,3.1,.38)
     }
   }
   roof(x,base+h+.18,z,w+1.61,d+1.52,bells?2.81:2.34)
   if(bells){
     const y=base+h
     walls.box(x,y-.17,z,2*w,.4,.41,ink)
     walls.rings([[x,y-.32,z,.12],[x,y-.76,z,.21],[x,y-.82,z,.68],[x,y-1.19,z,.82],[x,y-2.79,z,.97],[x,y-2.98,z,1.06]],0x756734,32)
     for(const [dy,r] of [[-1.28,.85],[-1.49,.88],[-2.52,.97],[-2.9,1.05]]){
       walls.rings([[x,y+dy,z,r],[x,y+dy-.044,z,r+.011]],gilt,32)
     }
     glow.box(x,y-2.02,z-d-.02,1.96,2.31,.1,0xa74d25)
     halo(root,x,y-2,z,6.4,.34)
   }
 }
 hall(-10,-37.5,3.27,5.12,true)
 hall(-6,-48,7.17,4.91)
 hall(9.73,-40.5,4.62,3.45)
 hall(16,-46,3.17,3.15)
 // A sloping landing, a long white wall and worn masonry above the water.
 for(let i=0;i<39;i++){
   const x=i-19
   if(x>-13&&x<-7)continue
   const z=-32.3-.14*sin(x*.2)
   walls.box(x,1.61,z,1.02,2.71,.57,0xd4c9ad)
   walls.box(x,2.997,z,1.05,.22,.88,tile)
 }
 for(let k=0;k<5;k++)for(let j=0;j<25;j++){
   const x=-24+.4*(k%2)+j*2.19,z=-28-.026*(x+7)**2+.37*k
   walls.box(x,1.78-k*.61,z,2.16,.599,3.44,any([0x595a4c,0x534e42,0x65645c]),.02*(x+7))
 }
 for(let i=0;i<9;i++)walls.box(-10.1,1.94-i*.227,-27.7+i*.53,4.32,.31,.8,0x908776)
 // A stone arch across a narrow fork, seen obliquely from the passenger boat.
 const arch=(u,side,outline=false)=>{
   const x=-22+u*18
   const v=abs(u*2-1)
   const y=outline?sqrt(max(0,1-v*v))*5.36-.61:5.75-4.83*pow(v,1.83)
   return [x,y,-15.84+side*1.49-7.31*u]
 }
 for(const side of [-1,1]){
   const rail=[]
   for(let i=0;i<36;i++){
     const a=i/36,b=(i+1)/36
     walls.plane(arch(a,side),arch(b,side),arch(b,side,true),arch(a,side,true),any([0x777766,0x757162]))
     if(side>0){
       walls.plane(arch(a,side),arch(b,side),arch(b,-side),arch(a,-side),0x968c7a)
       walls.plane(arch(a,side,true),arch(b,side,true),arch(b,-side,true),arch(a,-side,true),0x5d5142)
     }
     const p=arch(a,side);rail.push([p[0],p[1]+.762,p[2]])
     if(!(i%3))walls.box(p[0],p[1]+.49,p[2],.19,.98,.19,0x867f6d)
   }
   walls.cord(rail,.089,0x968474)
 }
 for(const [x,z] of [[-4.56,-22.92],[-22,-15.8]]){
   walls.box(x,-1.63,z,3.54,5.33,5.4,stone)
   walls.box(x,1.06,z,3.63,.19,5.67,0xa3997c)
 }
 for(const [x,z,l,yaw] of [[-23,-21.1,9,.16],[-4,-25.1,4.6,.055]]){
   walls.box(x,.33,z,3.51,1.637,l,stone,yaw)
   for(let k=0;k<6;k++){
     const t=k/6*l-l/2,px=x+sin(yaw)*t,pz=z+cos(yaw)*t
     walls.box(px,1.17,pz,3.64,.16,l/6-.046,0x918977,yaw)
     for(const s of [-1,1])walls.box(px+s*1.667,1.5,pz,.16,.86,.17,stone)
   }
 }
 // An upstream spit reaches the western abutment. Its low counterpart
 // on the other side lets the water thread through the arch.
 const bank=batch()
 function shoal(x,z,w,d,h,phase){
   bank.cloth(17,3,(u,v,i,j)=>{
     const t=u*tau,k=1+.084*cos(3*t+phase)+.061*sin(5*t-phase)
     const r=(1-v**3)*k
     return [x+w*r*cos(t),j===0?-4.42:j===1?.21:h*(.73+.27*v+.08*cos(t*4)*r),z+d*r*sin(t)]
   },(u,v)=>v<.48?0x605e50:0x66734c,(u,v)=>.7+.31*v+.11*sin(9*tau*u+phase),true)
 }
 shoal(-23.5,-24.5,5.08,13,.93,1)
 shoal(-4.39,-27.31,3.66,7.12,.96,4)
 for(const [x,z,r] of [[-21.14,-12.82,1.39],[-23.39,-12.4,1.16],[-25.2,-14.9,1.92],
   [-26.75,-17.1,1.36],[-27.61,-20.4,1.24],[-27.38,-22.6,1.44],[-20,-19,1.13],
   [-19.55,-21.21,1.54],[-7,-21.97,1.51],[-4.1,-19.98,1.02],[-2.3,-20.55,1.49],[-.87,-23,1.3]]){
   bank.oval(x,.045,z,r*.87,r*.69,r,0x69695c,6,.3*sin(x))
   bank.oval(x+.63,.09,z+.71,r*.61,r*.45,r*.79,0x797763,5,-.4)
 }
 bank.finish('桥下沙汀')
 walls.finish('水门 · 钟楼 · 月桥')
 glow.finish('山门漏光',root,light)
 function maple(x,z,h,lean,autumn=true){
   const color=autumn?[0xa23b21,0x932716,0xb95e22,0x912414,0x721c13]:[0x474635,0x213630,0x475445]
   const base=[x,.2,z]
   const trunk=[base,[x+h*lean*.4,h*.31,z+.17],[x+h*lean*.69,h*.48,z-.33],[x+h*lean*.79,h*.79,z+.2],[x+h*lean,h,z]]
   distant.branch(base,trunk[4],.44,bark,.23,4)
   // Ten overlapping, hand-shaped ink dabs per tree. Keep this group under
   // the relief budget so the far view never welds their edges together.
   for(let i=0;i<10;i++){
     const a=i*2.4+x,r=h*(.34-.03*i),y=h*(.55+.052*i+.071*sin(a))
     const X=x+y*lean+r*cos(a),Z=z+r*sin(a),w=h*(.24+.047*sin(a*3))
     const top=[X+w*.21,y+w*.69,Z+w*.16],low=[X-.18*w,y-.41*w,Z-.17*w]
     const tip=t=>[X+w*cos(t),y+.17*w*sin(2*t+x+i),Z+w*.95*sin(t)]
     for(let j=0;j<4;j++){
       const t=a+j*PI*.5
       distant.plane(top,tip(t),low,tip(t+PI*.5),color[i%color.length],1+.4*sin(t))
     }
   }
   garden.cord(trunk,h*.053,bark,.059,8)
   for(let i=0;i<17;i++){
     const start=trunk[i%3+1],a=i*2.4,r=h*rand(.14,.51)
     const end=[start[0]+r*cos(a),start[1]+h*rand(.054,.29),start[2]+r*.74*sin(a)]
     const bend=tween(start,end,.41)
     bend[1]+=.42
     garden.cord([start,bend,end],.108,bark,.041)
     for(let j=0;j<4;j++){
       const b=a+rand(-1.1,1.1)
       const top=[end[0]+h*.195*cos(b),end[1]+h*rand(.006,.21),end[2]+h*.19*sin(b)]
       garden.branch(end,top,.042,bark,.012)
       const c=any(color)
       for(let l=0;l<16;l++){
         const x=top[0]+rand(-.99,.99),y=top[1]+rand(-.49,.56),z=top[2]+rand(-.95,.95)
         const size=h*rand(.012,.055),u=rand(-.76,.65),v=rand(-1,1)
         const p=[x+size*cos(u),y+size*sin(u),z],q=[x-size*cos(u),y-size*sin(u),z]
         garden.plane(p,[x,y+size*v,z+size],q,[x,y-size*v,z-size],l%3?c:any(color),rand(.69,1.34))
       }
     }
   }
 }
 for(const [x,z,h,r,a] of [[-25,-32,10,-.31,false],[-18,-33,7,-.27],[-2.6,-31,4.7,.27],[5,-31.5,7.1,.37],[13,-32,10,-.1,false],[20,-34,9,.57],[0,-49,11,.07,false]])maple(x,z,h,r,a)
 // Nearby sampan moored at an old landing below a single crooked maple.
 const dock=batch()
 for(let i=0;i<19;i++){
   const x=7.9+rand(-1.7,2.87),z=-7.13+rand(-4,3.2),r=rand(.37,1.27)
   dock.oval(x,rand(-.33,.25),z,r,r*rand(.83,1.72),r*1.21,any([0x626454,0x787064,0x504b43]),7,rand(-.86,.86))
 }
 for(let j=0;j<11;j++){
   const a=-2.9+j*.752
   dock.box(6.02,.89,a,2.18,.157,.732,any([0x554433,0x493b2f,0x67503a]))
   if(j%4===0)for(const x of [5.12,6.92])dock.branch([x,-.28,a],[x,1.389,a],.087,bark)
 }
 dock.finish('泊岸')
 maple(7.92,-5.27,8.97,-.62)
 const grove=garden.finish('江枫')
 const silhouettes=distant.finish('寺墙与江枫树影')
 silhouettes.visible=false
 const boat=group(root,'客船',.31,0,0),sides=[-1,1]
 const cabin=batch(),lit=batch()
 function point(r,u,v){
   const t=r*2-1
   return [5.09*t*(.93+.07*u),.647*u+.362*t**4,1.13*v*(1-.87*t**4)*(.9+.1*u)]
 }
 for(const side of sides){
   for(let i=-1;i<6;i++)cabin.cloth(30,1,(r,t)=>point(r,(t+i)/6,side),i%2?0x553a23:0x4d3523)
   for(let i=1;i<=3;i++)cabin.cord(Array.from({length:32},(_,j)=>point(j/31,i/3,side)),i===3?.067:.017,i===3?0x271712:0x98835f)
 }
 for(const r of [0,1])cabin.plane(point(r,-.1,-1),point(r,-.1,1),point(r,1,1),point(r,1,-1),ink)
 for(let j=0;j<33;j++)cabin.cloth(3,1,(u,v)=>point((j+u)/33,.58,2*v-1),j%2?0x5a422a:0x674a30)
 const mat=(a,t,q=0)=>{
   const f=t*PI
   return [-3.651+4.569*a,.67+(1.636+q)*sin(f),(1.1+q)*cos(f)]
 }
 // The front curtain is drawn aside. One can turn in one's seat and look
 // along the deck through the open ribs, outward to the bell.
 for(let i=0;i<27;i++)cabin.cloth(1,21,(a,t)=>mat((i+a)/27,t),i%3?0x674b2d:0x87633a)
 for(let i=0;i<=8;i++){
   for(const k of [1,-1])cabin.cord(Array.from({length:24},(_,j)=>mat(i/8,j/23,.047*k)),.048,k>0?0x3d281b:0x4e3119)
   for(const s of sides)cabin.box(-3.65+4.569*i/8,.731,s*1.073,.072,.32,.08,bark)
 }
 cabin.cloth(1,27,(a,t)=>[mat(0,t)[0],mix(.416,mat(0,t)[1],a),mat(0,t)[2]],bark)
 lit.cloth(1,18,(a,t)=>[mat(.541,t)[0],mix(.411,mat(.541,t)[1],a),mat(.541,t)[2]],0x8f3d12)
 for(let i=0;i<12;i++){
   const f=i*PI/11
   const p=mat(.543,f/PI)
   cabin.branch(p,[p[0],.42,p[2]],.026,bark)
 }
 for(const s of sides){
   for(const y of [.886,1.08])cabin.box(-1.399,y,s*1.154,4.639,.052,.053,0x573823)
 }
 cabin.branch([-4.6,1.32,-.45],[-1.3,.21,1.78],.061,0x6a4d2e,.039)
 cabin.oval(-1.146,.144,1.866,.579,.047,.184,bark,14,-.306)
 const lamp=[2.64,1.79,.343]
 cabin.branch([2.538,.327,-.073],[2.657,2.17,-.078],.038,0x987349,.022,9)
 cabin.branch([2.65,2.1,-.281],[2.65,2.1,.535],.021,bark)
 cabin.branch([2.65,2.1,.35],[2.65,1.982,.35],.009,ink)
 for(const y of [1.554,2.011])cabin.box(2.64,y,.343,.291,.041,.29,ink)
 const red=[0xfc7d16,0xffb631,0xffd88a,0xffb631,0xfc7d16]
 lit.cloth(14,4,(a,b)=>{
   const r=.09+.083*sin(b*PI)
   return [2.64+r*cos(a*tau),1.566+.441*b,.343+r*sin(a*tau)]
 },(a,b,i,j)=>red[j])
 for(let i=0;i<10;i++){
   const a=tau*i/10
   cabin.cord(Array.from({length:5},(_,k)=>{
     const r=.1+.078*sin(k*PI/4)
     return [2.64+r*cos(a),1.566+.441*k/4,.343+r*sin(a)]
   }),.005,0xbb5125)
 }
 for(let i=0;i<8;i++){
   cabin.cord(Array.from({length:21},(_,j)=>{
     const a=tau*j/20,r=.198+.054*sin(i)
     return [3.44+r*sin(a),.463+i*.014,.216*cos(a)]
   }),.011,0xb99a56)
 }
 cabin.cord([[4.09,.89,.19],[4.37,.803,.152],[5.096,1.183,.134],[5.115,1.233,.191]],.022,0x9e804f)
 // A reader's place at the open end of the cabin.
 cabin.box(.27,.467,0,.986,.064,1.62,0x8a6940)
 for(let i=0;i<5;i++){
   const w=.42-i*.009,z=.461-i*.009
   cabin.box(.304,.516+i*.008,z,w,.0086,.35,0xd0bc90,-.187)
 }
 for(let i=0;i<9;i++)for(let j=0;j<5;j++)if(rand()>.3)cabin.box(.18+i*.03-.016*j,.556,.391+j*.036+i*.006,.016,.003,.028,ink,-.187)
 cabin.rings([[.478,.512,-.443,.065],[.478,.608,-.443,.083],[.478,.606,-.443,.069],[.478,.529,-.443,.049]],0xc4b58b)
 cabin.finish('苇篷 · 随身书卷',boat)
 lit.finish('隔帘孤火',boat,light)
 halo(boat,...lamp,2.93,.68)
 halo(boat,-.062,1.21,.086,2.4,.29)
 const flame=new T.PointLight(0xff8831,3.6,6.1,1.98)
 flame.position.set(3.091,2.114,1.09);boat.add(flame)
 const ember=new T.PointLight(0xff8d4d,1.73,4.4,1.8)
 ember.position.set(.712,1.31,.169);boat.add(ember)
 // Distant fishing lights appear in the gaps between structures.
 const scatter=batch()
 for(const [x,z,r] of [[-7,-9,1],[-11,-11,.71],[-30.4,-17,.83],[-34,-14,1.02],[17,-15,.68],[21,-18,.87],[29,-11,.58]]){
   const a=batch()
   for(const k of sides){
     const p=[x+2.57*k*r,.51*r,z+.2*k],q=[x+1.61*k*r,-.13,z]
     a.plane(p,q,[x,-.11,z+r*.44],[x,.38*r,z+r*.51],ink)
   }
   a.branch([x,.28,z],[x,1.65*r,z],.037,bark)
   a.oval(x-1.14*r,.378*r,z,.712*r,.382*r,.366*r,bark,8)
   a.finish('渔舟')
   scatter.oval(x,1.29*r,z,.096*r,.153*r,.09*r,0xffc861,7)
   halo(root,x,1.29*r,z,2.55*r,.56)
 }
 scatter.finish('渔火',root,light)
 let lastRipple=-40,lastBell=-40
 function ripple(t){lastRipple=t}
 function chime(t){lastBell=t}
 function update(t,dt,near,camera,hush,ride,view){
   boat.position.y=sin(1.67*t)*.027;boat.rotation.z=.008*sin(t*1.317);boat.rotation.x=.016*sin(t*1.018)
   grove.visible=view.span<533
   silhouettes.visible=!grove.visible
   view.gust=t-lastRipple;view.echo=t-lastBell
   const n=view.midnight
   const phase=.89+.059*sin(t*6.21)+.044*sin(t*8.31)
   flame.intensity=n*phase*10.9;ember.intensity=n*phase*3.9
   for(const [s,k,a] of lanterns){
     s.visible=n>.012
     s.material.uniforms.gain.value=k*n*(.96+.047*sin(a+t*4.2)+.043*sin(a+t*1.73))
   }
 }
 return {update,ripple,chime,get gust(){return lastRipple},get bell(){return lastBell}}
}
