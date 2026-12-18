// An imagined street in the present-day passage. Units are metres. The
// schoolbook photographs have no identified date or street address.
window.ShanStreet=function(T,root){
 const steps=window.ShanStreet.prepare(T,root)
 let next
 do{next=steps.next()}while(!next.done)
 return next.value
}
window.ShanStreet.prepare=function*(T,root){
 'use strict'
 const {batch}=ShanRail.meshKit(T,root)
 const {sin,cos,PI,abs,sqrt,hypot}=Math,tau=2*PI,both=[-1,1],blocks=[]
 let seed=48731
 const rnd=(a=0,b=1)=>a+(b-a)*(seed=seed*48271%2147483647)/2147483647
 const pick=a=>a[Math.floor(rnd(0,a.length))]
 const cream=0xffedc8,iron=0x495859,ink=0x273738,red=0xbe4b2e,wood=0x7b5339,jade=0x307570
 const curbs=5.6,front=-9.3
 const street=batch(),fine=batch()
 const {box,panel,spar,oval}=street
 // Small changes of value across the road give the tyres two worn paths.
 const edge=[-5.6,-4.6,-3.38,-2.6,-1.65,-.78,0,.78,1.65,2.6,3.38,4.6,5.6]
 const tones=[.74,1,.83,1,.89,1,.84,1,.89,1,.83,1,.74]
 street.grid(22,edge.length-1,(u,v,i,j)=>street.point([-48+96*u,0,edge[j]],0xa39f91,tones[j]*rnd(.97,1.04)))
 for(const s of both){
   box(0,-.16,7.45*s,96,.66,3.7,0xd6c6a5)
   box(0,.13,5.67*s,96,.14,.23,cream)
   for(let x=-44;x<=44;x+=2){
     fine.box(x,.173,7.48*s,.019,.006,3.56,0x918473)
     fine.box(x,.009,3.39*s,1.21,.011,.087,cream)
   }
   box(0,.009,.097*s,93,.012,.08,0xe1aa46)
   // Short covered passages conceal the turn at either end. The darkness
   // recedes from the lip of the opening along with the traffic.
   box(43.5*s,5.84,0,9,1.55,17.8,0xbfb69e)
   box(43.5*s,6.54,0,9.4,.21,18.1,cream)
   box(47.7*s,2.51,0,.6,5.11,16,0x212422)
   blocks.push([Math.min(47*s,48*s),Math.max(47*s,48*s),-8,8])
   panel([38*s,.027,-5.6],[47*s,.027,-5.6],[47*s,.027,5.6],[38*s,.027,5.6],0x9c9989,[.88,.06,.06,.88])
   for(const k of both){
     box(43*s,2.53,7.21*k,10,5.09,1.75,0xa49980)
     blocks.push([43*s-5,43*s+5,7.21*k-.88,7.21*k+.88])
     box(38.93*s,4.72,k*4.8,.16,.45,1.5,0xe2c26d)
     for(let i=0;i<7;i++)fine.box(38.95*s,4.71,k*(4.19+i*.2),.17,.46,.09,ink)
   }
   for(const e of both)for(let j=0;j<28;j++)fine.box(43.5*s+4.44*e,7.03,-8.64+.64*j,.045,.93,.045,iron)
   // Planted banks around the passages hide vehicles turning beyond
   // the edge, including in a high view from the railway.
   for(let n=0;n<19;n++){
     const u=46.5+1.28*sin(n*2.38),v=n-9
     oval(u*s,2.3,v,2.61,4.4+sin(n),1.74,n%3?0x869150:0x758b50)
   }
   box(43.5*s,7.54,0,9.15,.095,17.83,iron)
 }
 // Street fronts share a pavement, with narrow gaps looking past the
 // buildings. Glazed ground floors, shop blinds, clay tiles and balconies.
 function block(x,bays,floors,wall,cloth){
   const w=bays*3.48,h=3.9+floors*2.96,z=front-rnd(0,.48)
   box(x,h/2-.65,z-3.26,w,h+1.3,6.52,wall)
   blocks.push([x-w/2,x+w/2,z-6.52,z])
   box(x,h+.06,z-3.26,w+.61,.25,7.19,cream)
   box(x,h+.36,z-3.26,w+.45,.41,6.97,wall)
   box(x,h+.63,z-3.26,w+.57,.15,7.11,0xbfbba9)
   box(x,h+.92,z-4,w*.33,1.38,3.5,0xa2977d)
   box(x,3.82,z+.1,w+.3,.32,.72,cream)
   for(let i=0;i<bays;i++){
     const u=x-w/2+1.74+i*3.48
     box(u,1.71,z+.011,3.2,3.16,.12,0x385453)
     for(let j=0;j<4;j++){
       fine.box(u+1.5-j,1.66,z+.11,.081,3,.074,0xd2bb8f)
       if(j===3)continue
       for(let k=0;k<2;k++){
         const a=u+1-j
         fine.box(a,.81+k*.57,z+.083,.92,.048,.066,wood)
         for(let b=0;b<5;b++){
           const r=rnd(.16,.38)
           fine.box(a-.33+b*.16,.83+k*.57+r/2,z+.105,.131,r,.075,pick([cream,0xc99652,0xbf7255,0x617d73]))
         }
       }
     }
     for(let j=0;j<9;j++){
       const a=u-1.74+j*3.48/9,b=a+3.48/9,c=j%3===0?cream:cloth
       panel([a,3.45,z],[b,3.45,z],[b,2.92,z+1.51],[a,2.92,z+1.51],c)
       panel([a,2.92,z+1.51],[b,2.92,z+1.51],[b,2.68,z+1.51],[a,2.68,z+1.51],c,.85)
     }
     for(let j=0;j<floors;j++){
       const y=5.44+2.96*j,balcony=i%3===1
       box(u,y,z+.045,2.24,1.91,.135,cream)
       box(u,y,z+.143,2.06,1.77,.092,pick([0x658685,0x405456,0x525c56,0x859993]))
       fine.box(u,y+.37,z+.208,2.1,.064,.06,cream)
       for(const s of both)fine.box(u+s*.466,y,z+.2,.061,1.83,.061,cream)
       box(u,y-1,z+.24,2.47,.134,balcony?1.69:.41,cream)
       if(balcony){
         box(u,y-.66,z+1,2.45,.52,.12,wall,.77)
         fine.box(u,y-.18,z+1.04,2.52,.061,.085,iron)
         for(let n=-4;n<=4;n++)fine.box(u+n*.29,y-.29,z+1.04,.04,.23,.04,iron)
         for(const side of both)fine.box(u+side*1.18,y-.66,z+.56,.12,.56,.96,wall)
         if(rnd()<.7){
           fine.spar([u-1.4,y+.75,z+.92],[u+1.4,y+.75,z+.92],.03,iron)
           for(let k=-1;k<=1;k++)fine.box(u+k*.65,y+.39,z+.94,.49,rnd(.62,.96),.07,pick([cream,0xc97448,0x63878b]))
         }
       }else if(rnd()<.38){
         fine.box(u-.53,y-.79,z+.36,.92,.27,.31,red)
         for(let k=0;k<4;k++)fine.oval(u-.85+.21*k,y-.53,z+.37,.17,rnd(.15,.27),.18,0x5b7336,6)
       }
     }
   }
 }
 yield
 block(-32.2,4,2,0xd0aa87,jade)
 block(-17.4,4,3,0xe7dbb8,red)
 yield
 block(-4.7,3,2,0xb37356,0xd39a3c)
 block(9,4,3,0xf2dfb4,jade)
 // Branches fan out above head height. Faceted patches overlap in
 // short irregular strokes so sunlight can pass between the leaves.
 function shade(x,z,high,warm){
   const trunk=0x68583d
   const crown=[x+rnd(-.37,.37),high*.46,z+rnd(-.28,.28)]
   spar([x,.14,z],crown,.235,trunk,.14,8)
   spar([x,.17,z],[x+(crown[0]-x)*.31,1.2,z+(crown[2]-z)*.31],.24,0xe4dbbe,.217,8)
   blocks.push([x-.19,x+.19,z-.19,z+.19])
   const palette=warm?[0xb79132,0xd1a23d,0xf3bc42,0xeaa336]:[0x587444,0x7c923b,0xa7ac48,0x718c46]
   for(let n=0;n<7;n++){
     const a=2.4*n+x,r=n===0?.24:rnd(1.09,2.29)
     const u=x+r*cos(a),v=z+r*sin(a),y=high-r*.85+rnd(-.37,.48)
     const joint=[x+.44*r*cos(a),y-.98,v-.53*r*sin(a)]
     spar(crown,joint,.105,trunk,.059)
     spar(joint,[u,y+.28,v],.063,trunk,.024)
     const c=pick(palette)
     street.grid(5,12,(s,t,j,k)=>{
       const a=tau*t,b=PI*(s-.5),w=cos(b)*(1.21+.32*sin(3*a+n)+.26*cos(5*a+j))
       street.point([u+cos(a)*w,y+sin(b)*1.12+.18*cos(a*4),v+sin(a)*w],c,.49+.75*s+.19*cos(3*a+j))
     })
     for(let i=0;i<106;i++){
       const t=i*2.4,b=rnd(-1,1),w=sqrt(1-b*b)*rnd(1.08,1.81)
       const p=u+w*cos(t),q=y+b*1.16,d=v+w*sin(t),m=rnd(.118,.353)
       fine.panel([p-m,q,d],[p,q+.81*m,d-m],[p+m,q+.08,d],[p+.09,q-.6*m,d+m],pick(palette))
       if(i%2)fine.panel([p-m,q,d],[p,q+m,d+.057],[p+m,q-.09,d],[p,q-.88*m,d-.08],c)
     }
   }
 }
 for(const s of both){
   for(const x of (s<0?[-38,-32,-22,-14,-6,3,14,21,30,37]:[-37,-29,-22,-12,-6,6,15,24,33,38])){
     shade(x,6.32*s,rnd(6.65,9.42),rnd()<.49)
     yield
   }
   for(let i=0;i<4;i++){
     const x=-34+21*i+(s>0?3:0),z=s*5.97
     spar([x,.17,z],[x,6.32,z],.094,iron,.059,8)
     blocks.push([x-.09,x+.09,z-.09,z+.09])
     spar([x,6.27,z],[x,7.18,z-1.64*s],.065,iron,.05)
     oval(x,7.19,z-1.76*s,.21,.136,.53,iron)
     fine.oval(x,7.12,z-1.84*s,.184,.102,.47,cream)
     if(i)for(const k of [0,.22]){
       const p=t=>[x-21*t,6.07+k-3.18*t*(1-t),z]
       for(let j=0;j<14;j++)fine.spar(p(j/14),p((j+1)/14),.018,ink)
     }
   }
 }
 // Broken leaf litter collects against the kerb, with only a few stray
 // leaves in the tyre tracks. Use world geometry so it stays put on zoom.
 for(let j=0;j<672;j++){
   const x=rnd(-39,39),z=pick(both)*(5.6+(rnd()-.35)*rnd(.15,2.67)),y=z*z>curbs*curbs?.181:.011
   if(abs(abs(z)-5.67)<.14)continue
   const r=rnd(.028,.095)
   fine.panel([x-r,y,z],[x,y+.018,z-.56*r],[x+r,y,z+.36*r],[x,y,z+.41*r],pick([0xd69c32,0xc78728,0xf4bd42,0xab6a25]))
 }
 yield
 street.build('沿街屋宇与行道树');yield
 const details=fine.build('雨篷下的书架与晾衣');yield
 // Two buses run at different speeds. Their positions are also used by
 // the ear, including when the listener is standing on the building side.
 function bus(c){
   const b=batch(),{box,spar,grid,point,oval}=b
   const shell=[[.35,4.63,1.12,iron],[.49,4.73,1.19,c],[1.23,4.76,1.2,c],
     [1.29,4.76,1.2,cream],[1.41,4.76,1.2,cream],[1.42,4.75,1.2,0x799998],
     [2.48,4.67,1.18,0x577776],[2.52,4.66,1.18,cream],[2.83,4.6,1.17,cream],
     [2.99,4.53,1.1,cream],[3.06,4.31,.97,cream]]
   for(let i=0;i<shell.length-1;i++)grid(1,32,(s,t,j,k)=>{
     const [y,w,d]=shell[i+j],a=tau*(t+1/16),x=cos(a),z=sin(a)
     point([(w-.26)*Math.sign(x)+.26*x,y,(d-.26)*Math.sign(z)+.26*z],shell[i][3],i===5?(j?1:.39):(j?1:.84))
   })
   box(0,.352,0,8.95,.16,2.12,ink)
   // Contact shade below the axle line and under the wheel wells.
   grid(5,22,(u,v)=>point([4.72*u*cos(tau*v),.014,1.37*u*sin(tau*v)],0x958f83,.089+.67*u**6))
   box(0,3.06,0,8.71,.04,2.05,cream)
   box(-1,3.17,0,3.55,.24,1.65,0xcbccc0)
   for(let i=-4;i<=4;i++)box(-1+.29*i,3.296,0,.17,.011,1.14,iron)
   for(const s of both){
     box(4.736*s,.57,0,.14,.21,2.18,iron)
     box(4.636*s,2.68,0,.081,.26,1.65,ink)
     if(s===1){
       box(4.766,.995,0,.049,.245,.95,iron)
       for(let j=-1;j<=1;j++)box(4.801,.994+j*.071,0,.018,.026,.86,ink)
       for(const k of both){
         spar([4.793,1.45,k*.78],[4.74,1.736,k*.125],.021,iron)
         spar([4.74,1.736,k*.125],[4.72,1.84,k*.85],.021,ink)
       }
     }else{
       for(let j=0;j<4;j++)box(-4.786,.911+.086*j,0,.022,.04,.897,ink)
     }
     for(const d of both){
       box(4.764*s,.89,d*.83,.077,.25,.47,s>0?0xffedb6:0x94291a)
       box(4.819*s,.9,d*1.064,.062,.196,.098,0xea7c32)
     }
     box(4.735*s,1.96,0,.105,1.11,.071,cream)
     box(0,.78,s*1.207,9.1,.109,.032,cream)
     box(0,2.21,s*1.204,8.97,.045,.032,iron)
     box(0,2.59,s*1.19,9.06,.08,.048,c)
     for(let i=0;i<9;i++)box(-4.34+1.085*i,1.96,1.2*s,.081,1.155,.038,cream)
     for(let i=0;i<8;i++){
       if(i===7||s===1&&(i===2||i===3))continue
       const x=-3.77+i*1.085
       oval(x,1.57,1.202*s,.23,.144,.024,0x263d40)
       oval(x+.029,1.79,1.204*s,.135,.157,.018,ink)
       box(x-.431,2.345,s*1.211,.077,.21,.016,0x778f8b)
     }
     for(const x of [-2.86,2.83]){
       const wheel=(q,r,col)=>{
         grid(1,24,(_,t,j)=>point([x+r*cos(t*tau),.478+r*sin(t*tau),(j?q:1.08)*s],col))
         grid(1,24,(_,t,j)=>point([x+j*r*cos(t*tau),.478+j*r*sin(t*tau),q*s],col))
       }
       wheel(1.239,.478,0x1d292a);wheel(1.246,.288,0x999984);wheel(1.26,.157,iron)
       for(let j=0;j<6;j++)oval(x+.204*cos(j*PI/3),.478+.204*sin(j*PI/3),s*1.256,.026,.026,.014,ink,5)
     }
     spar([4.31,2.6,s*1.12],[4.81,2.54,s*1.43],.035,iron)
     box(4.8,2.38,s*1.43,.135,.395,.171,ink)
   }
   for(const x of [-1.08,3.85]){
     box(x,1.45,1.245,1.18,2.14,.071,ink)
     for(const s of both){
       box(x+.276*s,1.43,1.29,.484,1.97,.032,cream)
       box(x+.276*s,1.89,1.312,.362,.897,.032,0x3d5759)
       box(x+.276*s,.919,1.312,.362,.823,.032,0x587878)
     }
   }
   return b.build('穿过林荫的公交车')
 }
 const buses=[bus(0x167574),bus(0xb14028)]
 // A single spinning wheel mesh, shared by front and back. One world
 // unit of travel advances the rim by exactly one metre.
 function wheel(){
   const b=batch(),{grid,point,spar}=b
   for(const [r,width,color] of [[.325,.022,0x202526],[.301,.009,0xbfbda7]]){
     grid(32,6,(t,s)=>point([(r+width*cos(tau*s))*cos(t*tau),(r+width*cos(tau*s))*sin(t*tau),width*sin(tau*s)],color))
   }
   for(let k=0;k<16;k++){
     const a=k*PI/8
     spar([0,0,(k%2?1:-1)*.027],[.302*cos(a),.302*sin(a),0],.0036,0xa6aaa1,.0032,3)
   }
   spar([0,0,-.053],[0,0,.053],.033,iron)
   return b
 }
 function frame(i,coat){
   const b=batch(),{box,spar,oval,point,grid}=b
   const paint=[0x295351,0x993e24,0x324862,0xb88231,0x2d4d44,0x6e2e24][i]
   const skin=0xd5996c,hair=0x302526,pants=0x2b414b
   for(const k of both)grid(1,12,(u,t)=>point([k*.535+u*.22*cos(t*tau),.009,u*.052*sin(t*tau)],iron,.44+.46*u))
   const seat=[-.139,.932,0],bar=[.4,.849,0],crank=[0,.323,0]
   for(const s of both){
     const z=.055*s
     spar([-.535,.347,z],seat,.013,paint)
     spar([-.535,.347,z],crank,.014,paint)
     spar([.535,.347,z],bar,.017,paint)
     spar([-.535,.347,z],[-.629,.751,z],.01,iron)
     spar([-.77,.752,z],[-.26,.752,z],.014,iron)
     spar([-.535,.347,z],[0,.373,z],.012,iron)
   }
   spar([-.132,.828,0],[.411,i%2?.457:.81,0],.02,paint)
   spar(crank,[.426,.745,0],.022,paint)
   spar(crank,seat,.022,paint)
   spar(bar,[.362,1.012,0],.019,iron)
   spar([.345,1.028,-.269],[.345,1.028,.269],.017,iron)
   oval(-.138,.949,0,.151,.036,.103,wood)
   if(i%3!==1){
     for(const s of both)for(let j=0;j<5;j++){
       spar([.46+j*.058,.77,.123*s],[.426+j*.076,.961,.163*s],.008,wood)
       spar([.46+s*.115+.115,.77,-.124+.062*j],[.58+s*.15,.961,-.165+.082*j],.008,wood)
     }
     for(let j=0;j<3;j++){
       const h=.774+.094*j,r=.119+.018*j
       for(const s of both){
         spar([.578-r,h,r*s],[.578+r,h,r*s],.009,wood)
         spar([.578+r*s,h,-r],[.578+r*s,h,r],.009,wood)
       }
     }
     if(!i||i===5)for(let j=-1;j<=1;j++)oval(.587+j*.054,.894,-.015,.067,.129,.085,0x7d9135)
   }else box(-.562,.849,0,.396,.196,.277,0xab7540)
   // Fitted jacket, collar and head. The hips rest over the saddle.
   const lean=[.034,-.025,.086,.03,.005,.06][i],h=i%2?.016:0
   const shape=[[-.14,.958,.133,.192],[-.13,1.037,.135,.203],[-.093,1.16,.118,.157],
     [-.015+lean,1.316+h,.136,.182],[.012+lean,1.434+h,.11,.192],[.039+lean,1.482+h,.083,.093]]
   grid(5,12,(u,v,j)=>{
     const [x,y,w,d]=shape[j]
     point([x+w*cos(tau*v),y,d*sin(tau*v)],coat,.72+u*.38)
   })
   const hx=.087+lean,hy=1.625+h
   spar([hx-.054,hy-.193,0],[hx-.018,hy-.061,0],.063,skin)
   oval(hx,hy,0,.101,.134,.091,skin,14)
   oval(hx-.022,hy+.046,0,.111,.109,.104,hair,14)
   oval(hx-.077,hy-.003,0,.052,.107,.089,hair,12)
   oval(hx+.092,hy-.018,0,.028,.023,.021,skin,9)
   if(i%2===0)oval(hx-.139,hy-.016,0,.062,.066,.059,hair,10)
   if(i===1||i===4){
     // A continuous lower edge keeps the hair under the cap.
     const crown=[[.047,.78],[.047,1],[.067,1],[.104,.94],[.141,.76],[.168,.46],[.18,0]]
     grid(crown.length-1,16,(u,v,j)=>{
       const [y,r]=crown[j],x=r*cos(tau*v)
       point([hx-.016+.134*x,hy+y+.008*x,.117*r*sin(tau*v)],cream,.65+.44*u)
     })
     oval(hx+.097,hy+.055,0,.104,.009,.1,cream,14)
   }
   if(i===0||i===3){
     oval(hx-.044,hy-.143,0,.115,.044,.124,0xd74d2f,12)
     spar([hx-.103,hy-.142,-.015],[hx-.434,hy-.233,-.04],.044,red,.03,7)
   }
   for(const s of both){
     oval(hx-.018,hy-.017,.09*s,.019,.03,.016,skin)
     oval(hx+.081,hy+.002,.049*s,.006,.007,.008,hair)
     const elbow=[.087+lean,1.135,.241*s],wrist=[.305,1.039,.226*s]
     spar([.345,1.028,.235*s],[.26,1.036,.234*s],.021,ink)
     // Carry the sleeve into the jacket instead of a ball at the shoulder.
     const sleeve=[[.087,1.135,.241,.05],[.043,1.267,.201,.063],
       [.009,1.386+h,.162,.074],[.004,1.427+h,.152,.069],[.017,1.456+h,.121,.045],[.03,1.461+h,.08,.022]]
     grid(sleeve.length-1,10,(u,v,j)=>{
       const [x,y,z,r]=sleeve[j],d=r*sin(tau*v)
       point([lean+x+r*cos(tau*v),y-.32*d*s,s*z+d],coat,.88+.19*u)
     })
     oval(...elbow,.055,.053,.05,coat)
     spar(elbow,wrist,.055,coat,.04,8)
     oval(...wrist,.049,.038,.039,skin)
   }
   oval(-.134,1.004,0,.114,.066,.16,pants)
   return b
 }
 const count=24,people=[],parts=[]
 // Instances keep the street to a handful of draw calls. A separate
 // matrix for every shoe, crank, thigh and shin keeps contact at any speed.
 function copies(b,name,n){
   const src=b.build(name)
   root.remove(src)
   const group=new T.InstancedMesh(src.geometry,src.material,n)
   group.name=name;group.frustumCulled=false
   group.castShadow=group.receiveShadow=true
   group.instanceMatrix.setUsage(T.DynamicDrawUsage)
   root.add(group);parts.push(group);return group
 }
 function limb(r0,r1,col){
   const b=batch()
   b.spar([0,0,0],[0,1,0],r0,col,r1,8)
   b.oval(0,1,0,r1,r1*2,r1,col)
   return b
 }
 function shoe(){
   const b=batch()
   b.oval(.048,-.035,0,.135,.05,.056,0xefe3c8,10)
   b.box(.046,-.08,0,.245,.016,.098,wood)
   b.box(.065,-.098,0,.068,.023,.125,iron)
   return b
 }
 function riders(){
   const colors=[0xca522c,0xe3c48a,0x39787c,0xc9d5c8,0x40526b,0x729049]
   const bodies=colors.map((c,i)=>copies(frame(i,c),'骑行者与车架',count/colors.length))
   const wheels=copies(wheel(),'辐条与车圈',2*count)
   const thigh=copies(limb(.093,.066,0x273941),'大腿',2*count)
   const calf=copies(limb(.065,.039,0x384c55),'小腿',2*count)
   const pedal=copies(limb(.012,.015,iron),'曲柄',2*count)
   const foot=copies(shoe(),'鞋与脚踏',2*count)
   const base=new T.Matrix4(),local=new T.Matrix4(),m=new T.Matrix4()
   function place(group,k,x,y,z,angle=0,length=1){
     local.makeRotationZ(angle).scale(scale.set(1,length,1)).setPosition(x,y,z)
     group.setMatrixAt(k,m.multiplyMatrices(base,local))
   }
   const scale=new T.Vector3()
   function bone(g,k,x,y,z,u,v){
     place(g,k,x,y,z,Math.atan2(x-u,v-y),hypot(x-u,y-v))
   }
   for(let i=0;i<count;i++){
     const s=i<count/2?1:-1,j=i%(count/2),lane=j%2
     const z=3.92+.961*lane+(i===8?0:rnd(-.088,.088)),speed=lane?3.28:4.14
     const delay=ShanStreet.offset(j)+(s<0?6.6:0)
     people.push(t=>{
       const dist=t*speed+delay,x=ShanStreet.rider(t,delay,speed)
       base.makeRotationY(s<0?PI:0).setPosition(x*s,.003,z*s)
       bodies[(i+Math.floor(i/6)*3)%6].setMatrixAt(Math.floor(i/6),base)
       const a=i*1.23-dist/.347*.388
       for(let l=0;l<2;l++){
         const k=i*2+l,r=l*2-1
         place(wheels,k,r*.535,.347,0,-dist/.347)
         const u=.164*r*cos(a),v=.323+.164*r*sin(a)
         bone(pedal,k,0,.323,.084*r,u,v)
         // The ball of the foot bears on the pedal. Solve the two
         // constant-length leg segments in the sagittal plane.
         const ax=u-.065,ay=v+.098,hx=-.134,hy=1.009
         const dx=ax-hx,dy=ay-hy,d=hypot(dx,dy)
         const q=(.444**2-.431**2+d*d)/(2*d),rise=sqrt(Math.max(0,.444**2-q*q))
         const kx=hx+(dx*q-dy*rise)/d,ky=hy+(dy*q+dx*rise)/d
         bone(thigh,k,hx,hy,.107*r,kx,ky)
         bone(calf,k,kx,ky,.107*r,ax,ay)
         place(foot,k,ax,ay,.107*r)
       }
     })
   }
 }

 return {blocks,floor(x,z){
   if(abs(x)<48&&abs(z)<9.3)return abs(z)>=curbs?.17:0
 },update(t,dt,near,camera,hush,ride,view){
   details.visible=near
   for(const [i,b] of buses.entries()){
     const {x,z,side}=ShanStreet.coach(t,i)
     b.position.set(x,.008,z);b.rotation.y=side>0?0:PI
   }
   if(near&&!people.length)riders()
   for(const p of parts)p.visible=near
   if(near){
     for(const move of people)move(t)
     for(const p of parts)p.instanceMatrix.needsUpdate=true
   }
 }}
}

window.ShanStreet.offset=j=>(j>>1)*14.64+[0,3.7,5.6,1.3,2.4,6.2][j>>1]+(j%2?3:0)
window.ShanStreet.rider=(t,delay,speed=4.14)=>(t*speed+delay+44)%88-44
window.ShanStreet.coach=(t,i)=>{
 const side=i?-1:1,run=i?6.26*t-18:6.97*t+23
 return {x:side*((run+46)%92-46),z:side*1.735,side}
}
