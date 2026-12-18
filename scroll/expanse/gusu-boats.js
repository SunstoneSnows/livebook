// 取意《姑苏繁华图》的高艏楼船、竹篷和舷边货物。
// 船形、尺度、行舟与摇橹动作均为拟景，不据此推定船名或古代工法。
// Scene coordinates are metres. The canal runs east-west through z=0.
window.ShanGusuBoats=(()=>{
 'use strict'
 const {abs,max,min,sin,cos,sqrt,PI}=Math,turn=2*PI
 const clamp=x=>max(0,min(1,x)), sides=[-1,1]
 const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const moorings=[
   ['高艏客船',-19,-6.28,13.56,3.57,.862,.026,0],
   ['青篷',13.75,6.16,8.16,2.195,.44,-.073,1],
   ['货舱',24.1,5.58,9.9,2.67,.583,.106,3],
   ['短篷',34.6,6.46,7.82,2.12,.439,-.125,2],
   ['岸边理货',17.26,-6.17,10.62,2.782,.532,-.074,2]
 ]
 const oarX=-3.48,rate=2.27
 function crossing(t){
   const x=((t*1.44+30)%80+80)%80-40,enter=clamp((40-abs(x))/8)
   return {x,z:0,oar:x+oarX,stroke:t*rate,rate,arrival:enter*enter*(3-2*enter)}
 }
 function build(T,root,land){
   const {batch,group,paint,rand,any,tween,mix}=ShanBrush(T,root,173995)
   const quay=group(root,'姑苏 · 水巷客货'),V=(...p)=>new T.Vector3(...p)
   const ink=0x211e20,tea=0x523426,wood=0x98603a,pine=0xc6935c,flax=0xe3bc79
   const red=0x923b29,rope=0x977044,blue=0x234264,cloth=0xdbc6a6
   const moving=group(quay,'橹声入桥'),still=group(quay,'两岸系舟')
   const clock={value:0},distance={value:1}
   // A rubbed oil line follows the water. The bamboo mats run across,
   // rather than along, each boat. The actual woven ribs are modelled.
   function timber(travel){
     const m=paint.clone()
     m.customProgramCacheKey=()=>travel?'suzhou-hull':'suzhou-wharf'
     m.onBeforeCompile=s=>{
       s.uniforms.arrival=distance
       s.vertexShader='varying vec3 boatP;\n'+s.vertexShader.replace('#include <begin_vertex>',
         '#include <begin_vertex>\n boatP=position;')
       s.fragmentShader=`
         varying vec3 boatP;
         uniform float arrival;
         float reedHash(vec2 p){
           vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
           q+=dot(q,q.yzx+19.19);
           return fract((q.x+q.y)*q.z);
         }
         float reedGrain(vec2 p){
           vec2 r=fract(p);r=r*r*(3.-2.*r);
           vec2 i=floor(p);
           return mix(mix(reedHash(i),reedHash(i+vec2(1,0)),r.x),
             mix(reedHash(i+vec2(0,1)),reedHash(i+vec2(1,1)),r.x),r.y);
         }
       `+s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         ${travel?'if(arrival<1. && reedHash(floor(gl_FragCoord.xy))>arrival)discard;':''}
         vec2 p=vec2(boatP.x,boatP.y+.715*boatP.z);
         float cut=reedGrain(p*vec2(1.22,19.));
         float grain=reedGrain(vec2(5.*p.x,168.*p.y+1.1*cut));
         float w=1.-smoothstep(-.02,.18,boatP.y+cut*.058);
         diffuseColor.rgb*=mix(vec3(1.),vec3(.33,.45,.51),w);
         diffuseColor.rgb*=.667+.36*grain+.236*cut+.062*reedGrain(vec2(151.,25.)*p);
       `)
     }
     return m
   }
   const driftwood=timber(true),wharf=timber(false)
   function finish(b,name,parent,travel=false){
     const mesh=b.finish(name,parent,travel?driftwood:wharf)
     mesh.receiveShadow=mesh.castShadow=true
     return mesh
   }
   // Narrow near the water, rising at the bow. A deck board bridges the
   // inner edges of the hull at each station and the same curve locates cargo.
   function vessel(b,L,W,H,tall=false){
     const beam=u=>W*.5*(1-.25*u*u-(u>0?.60:.33)*u**4)
     const rise=u=>(u>0?tall?1.03:.33:tall?.36:.116)*u**6
     const top=u=>H+.114+rise(u)
     const deck=x=>H+rise(x*2/L)
     const shell=(u,v,s,off=0)=>[u*L*(.461+.039*v),
       mix(-.38+.17*u*u,top(u),v),s*(beam(u)*(.55+.45*sin(1.571*v))+off)]
     const boards=tall?[0x453c35,0x6e4531,0x90603a,0xc4925d,0xcd9e70,0xbb8d61]:
       [0x40312a,0x66412f,0x774d36,0x956340,0x996844,0xb68858]
     const n=tall?36:24
     for(const s of sides){
       boards.forEach((c,j)=>{
         b.cloth(n,2,(u,v)=>shell(2*u-1,(v+j)/6,s),c,(u,v)=>.86+.16*sin(v*PI)+.032*cos(u*39))
         b.cloth(n,1,(u,v)=>shell(2*u-1,(v*.037+j)/6,s,.003),tea)
       })
       for(const [v,r,c] of [[.68,.025,tea],[.736,.013,flax],[.916,.026,red],[.993,.042,tea]]){
         b.cord(points(n,u=>shell(2*u-1,v,s,.006)),r,c,r,5)
       }
       b.cloth(n,1,(u,v)=>shell(2*u-1,1,s,-v*.114),pine)
       b.cloth(n,1,(u,v)=>shell(2*u-1,.81+.186*v,s,-.092),wood)
     }
     for(const i of sides){
       b.cloth(2,6,(u,v)=>tween(shell(i,v,-1),shell(i,v,1),u),wood)
       b.branch(shell(i,1,1),shell(i,1,-1),.044,tea)
     }
     for(let i=0;i<n;i++){
       const u=i*2/n-1,v=u+2/n
       const edge=(x,s)=>[x*L*.5,H+rise(x),s*(beam(x)-.071)]
       b.plane(edge(u,-1),edge(u,1),edge(v,1),edge(v,-1),any([0x8a5e43,0x926543,0xa06c43,0xb07a50]))
       b.branch(edge(u,-1),edge(u,1),.008,tea,.008,4)
     }
     return deck
   }
   function awning(b,x,base,length,width,height,color,sections){
     const end=x+length
     function mat(x,v,bend=0){
       const a=(v-.5)*PI
       return [x,base+.21+(height-.21+bend)*cos(a),(.5*width+bend)*sin(a)]
     }
     for(let j=0;j<sections;j++){
       const a=x+j*length/sections,d=x+(j+1)*length/sections
       const k=rand(.85,1.08)
       b.cloth(6,18,(u,v)=>mat(mix(a,d,u),v,-.024*sin(PI*u)),color,(u,v)=>k*(.82+.12*sin(PI*v)+.07*cos(42*v+u)))
       for(const s of sides){
         b.plane([a,base,s*width*.5],[d,base,s*width*.5],mat(d,s>0?1:0),mat(a,s>0?1:0),color)
         b.box((a+d)*.5,base+.19,s*width*.505,d-a,.06,.05,tea)
       }
       for(const r of [.26,.54,.79]){
         const xx=mix(a,d,r)
         b.cloth(1,16,(u,v)=>mat(xx+.018*u,v,-.021*sin(PI*r)+.003),0x72654b)
       }
     }
     for(let j=0;j<=sections;j++){
       const a=x+j*length/sections
       b.cloth(2,19,(u,v)=>mat(a+.064*(u-.5),v,.025*sin(u*PI)),tea)
       b.cord(points(17,v=>mat(a,v,.032)),.012,pine,.012,4)
       for(const s of sides)b.box(a,base+.14,s*width*.5,.058,.31,.046,wood)
     }
     for(const a of [x,end]){
       b.cloth(1,18,(u,v)=>mat(a,v,-u*.087),rope)
       b.cord(points(18,v=>mat(a,v,-.081)),.02,tea,.02,4)
       const shade=[0x895840,0x624c40,0x746951]
       // Rolled-up mat across the mouth of the awning.
       const y=base+height*.76,w=width*.374
       b.branch([a,y,-w],[a,y,w],.063,any(shade),.063,10)
       for(const s of sides){
         const z=s*width*.216
         b.branch([a,y,z],[a,y,z+.038],.069,rope,.069,8)
       }
     }
   }
   function bale(b,x,y,z,w,h,d,c){
     b.box(x,y+h*.5,z,w,h,d,c)
     for(const s of sides){
       b.box(x,y+h*.1,z+s*d*.51,w,h*.1,.028,rope)
       b.box(x,y+h*.87,z+s*d*.51,w,h*.1,.028,rope)
       b.box(x+s*w*.338,y+h*.5,z,.027,h+.027,d+.038,tea)
     }
     b.box(x,y+h*.5,z,w+.016,h+.012,.021,tea)
   }
   function rigging(b,x,y,z,n){
     for(let i=0;i<n;i++){
       const r=.123+i*.021
       b.cord(points(14,t=>[x+r*cos(turn*t),y+.018+(i%2)*.006,z+r*.71*sin(turn*t)]),.014,rope,.014,5)
     }
   }
   function houseboat(b,deck){
     const cabinL=6.96,W=2.58,roof=deck+1.88
     b.box(-.18,deck+.866,0,cabinL,1.73,W-.15,tea)
     for(const s of sides){
       const z=s*W*.5
       b.box(-.18,deck+.347,z,cabinL,.64,.08,0xab7441)
       b.box(-.18,deck+.94,z,cabinL,.1,.08,pine)
       for(let i=0;i<10;i++){
         const x=-3.29+i*.69
         b.box(x,deck+1.15,z,.604,.925,.078,i===3||i===4?0x302624:0xc7b493)
         for(const k of [-1,1]){
           b.box(x+k*.298,deck+1.15,z+.06*s,.04,.997,.041,wood)
           b.box(x+k*.146,deck+1.15,z+.052*s,.028,.949,.034,wood)
           b.box(x,deck+1.15+k*.269,z+s*.062,.623,.035,.04,wood)
         }
         b.box(x,deck+.342,z+.06*s,.579,.459,.051,0x68412d)
         b.box(x,deck+.342,z+.091*s,.525,.402,.026,0x977043)
       }
       for(const h of [.10,.65,1.64])b.box(-.18,deck+h,z+.093*s,cabinL,.071,.083,0x572e22)
       for(let i=0;i<=16;i++)b.box(-3.67+i*.436,deck+.33,s*1.529,.047,.68,.047,wood)
       for(const h of [.16,.58,.68])b.box(-.18,deck+h,s*1.53,7.19,.049,.056,h>.61?pine:tea)
       b.box(s*cabinL*.5-.18,deck+1.02,0,.052,1.55,1.2,0x6d4936)
       for(let i=-4;i<=4;i++)b.box(s*(cabinL*.5+.041)-.18,deck+1.02,i*.121,.043,1.56,.032,pine)
     }
     const arch=(u,v)=>[-4.08+7.86*u,roof+.103*sin(PI*v)+.088*(2*u-1)**6-.149*(2*v-1)**4,3.16*(v-.5)]
     b.cloth(14,14,arch,0xb49663)
     for(let i=0;i<=18;i++)b.cord(points(9,v=>arch(i/18,v)),.025,0x74563f,.025,5)
     for(const v of [0,1])b.cord(points(12,u=>arch(u,v)),.055,tea,.055,6)
     // Narrow bow screen and small square sunshade over the stern.
     for(const s of sides){
       b.box(4.721,deck+.856,s*.934,.109,1.666,.112,tea)
       b.box(-5.069,deck+.82,s*.886,.071,1.48,.071,tea)
     }
     b.box(4.72,deck+.93,0,.083,1.42,1.84,0xd7b689)
     b.box(4.72,deck+1.69,0,.143,.092,2.13,wood)
     for(let i=0;i<4;i++){
       const p=(t)=>[-5.09+t*1.06*cos(PI*(i+.5)*.5),deck+1.93-.406*t,1.46*t*sin(PI*(i+.5)*.5)]
       const a=p(1),q=p(.025)
       const v=(i+1.5)*PI*.5
       b.plane(a,q,[-5.09+.0265*cos(v),deck+1.92,.0365*sin(v)],[-5.09+1.06*cos(v),deck+1.524,1.46*sin(v)],0xb99065)
     }
   }
   const tied=[],mooring=batch()
   function moor(name,x,z,L,W,H,angle,style){
     const boat=group(still,name,x,0,z),b=batch()
     boat.rotation.y=angle
     const deck=vessel(b,L,W,H,style===0)
     if(style===0)houseboat(b,H)
     else{
       const length=L*(style===1?.566:style===2?.46:.301),start=-length*.5-.31
       awning(b,start,H,length,.804*W,W*.61,style===1?0x77716a:style===2?0x645b52:0x998061,style===1?4:3)
       for(let n=0;n<(style===3?3:1);n++){
         const x=start+length+.416+n*.67
         bale(b,x,deck(x),0,.596,.493,W*.489,n%2?pine:0x9b724d)
       }
       rigging(b,start-.42,deck(start-.42),0,4)
       b.branch([.334,H+.195,W*.419],[L*.377,H+.426,W*.313],.031,wood)
     }
     finish(b,name,boat)
     const s=Math.sign(z)
     // Taut ends are fixed to mooring pegs, with the slack at the water.
     for(const d of sides){
       const u=L*d*.349,v=.29*W*s
       const ax=x+u*cos(angle)+v*sin(angle),az=z-u*sin(angle)+v*cos(angle)
       const bx=ax+d*.76,bz=s*8.94
       const y=deck(u)
       mooring.box(bx,1.36,bz,.141,.56,.193,tea)
       mooring.box(bx,1.55,bz,.192,.068,.23,pine)
       mooring.branch([ax,y-.006,az],[ax,y+.368,az],.055,tea)
       mooring.cord(points(7,t=>[mix(ax,bx,t),mix(y+.295,1.395,t)-.254*sin(t*PI),mix(az,bz,t)]),.017,rope,.017,5)
     }
     tied.push({boat,angle,p:rand(0,turn)})
   }
   for(const args of moorings)moor(...args)
   finish(mooring,'两岸 · 系缆',still)
   const hull=group(moving,'低篷横渡'),h=batch(),deck=vessel(h,7.6,1.68,.37)
   awning(h,-1.41,.37,3.35,1.382,1.16,0x766c54,3)
   bale(h,2.358,deck(2.358),0,.54,.398,.88,pine)
   rigging(h,2.995,deck(2.995),-.04,4)
   for(let j=0;j<3;j++)bale(h,j*.66-.822,.37,0,.6,.48,1.09,j===1?0x7c5644:0x76583f)
   // A short stern pivot keeps the loom clear of the aft coaming even
   // at the outer end of its sweep. The two hands follow that same loom.
   const pivot=V(oarX,.981,0)
   h.branch([oarX,deck(oarX),0],pivot.toArray(),.068,tea,.053,9)
   h.box(oarX,.865,0,.088,.066,.391,wood)
   const blade=batch()
   blade.branch([-1.453,-.995,0],[.994,.680,0],.041,0xb07844,.031,9)
   blade.branch([-1.484,-1.016,0],[.042,.029,0],.045,wood,.046,9)
   blade.rings([
     [-2.40,-1.644,0,.004,.005],[-2.365,-1.62,0,.03,.08],
     [-2.07,-1.416,0,.048,.104],[-1.814,-1.241,0,.041,.096],
     [-1.622,-1.109,0,.06,.091],[-1.383,-.946,0,.071,.049],[-1.31,-.897,0,.059,.044]
   ],0x72523c,10)
   for(let i=0;i<5;i++)blade.branch([-.046+i*.021,-.031+i*.014,0],[-.031+i*.021,-.021+i*.014,0],.058,flax,.058,9)
   const oar=finish(blade,'艄橹',hull,true)
   oar.position.copy(pivot)
   const hips=V(-2.055,1.155,-.004)
   const trousers=0x394757,slate=0x607e8b,skin=0xb97651
   for(const s of sides){
     const x=hips.x+s*.189,z=s*.178,y=deck(x)
     h.oval(x-.046,y+.04,z,.166,.041,.071,ink,10)
     h.oval(x-.038,y+.082,z,.148,.057,.065,0x2b2420,9)
     h.rings([
       [x,y+.067,z,.066,.065],[x,y+.205,z,.079,.084],[x-.074,y+.322,z,.082,.093],
       [x-.106,y+.427,z,.096,.094],[x-.096,y+.464,z,.091,.081],
       [x-.104,y+.495,z,.114,.086],[hips.x,hips.y,z*.65,.135,.106]
     ],trousers,10)
     h.rings([[x,y+.12,z,.08,.078],[x,y+.176,z,.086,.086]],0x949087,9)
   }
   const hullMesh=finish(h,'缆绳、竹篷与前舱',hull,true)
   const body=batch()
   body.rings([
     [.006,-.128,0,.184,.231],[.006,-.092,0,.184,.224],[0,.039,0,.153,.194],
     [-.004,.155,0,.139,.188],[-.018,.181,0,.151,.192],[-.012,.214,0,.147,.185],
     [-.04,.374,0,.138,.205],[-.068,.483,0,.124,.219],[-.067,.521,0,.112,.185],
     [-.076,.568,0,.068,.088]
   ],blue,14)
   body.rings([[.004,.102,0,.155,.204],[-.005,.171,0,.159,.198]],0x3a3029,12)
   body.rings([[-.07,.51,0,.099,.135],[-.085,.569,0,.085,.098]],slate,12)
   body.cord([[-.14,.539,.08],[-.206,.462,.028],[-.147,.383,-.122],[-.026,.329,-.197]],.011,slate)
   body.oval(-.1,.66,0,.11,.148,.104,skin,11,-.18)
   body.oval(-.194,.623,0,.029,.033,.023,skin,8)
   body.oval(-.076,.73,0,.115,.109,.117,ink,11)
   body.cord([[.019,.682,0],[.066,.537,0],[.101,.44,.026],[.126,.262,.061]],.029,ink,.013,7)
   // A shallow woven hat. The face is kept in its shade, never singled out.
   body.rings([
     [-.099,.721,0,.122,.124],[-.107,.71,0,.334,.326,.053],
     [-.107,.729,0,.339,.332,.053],[-.108,.829,0,.139,.139,.022],
     [-.112,.865,0,.095,.093,.01],[-.112,.876,0,.008,.008]
   ],0xba8b4d,20)
   body.cord(points(22,u=>[-.107+.337*cos(turn*u),.72+.053*cos(turn*u),.33*sin(turn*u)]),.009,tea,.009,4)
   for(let j=0;j<11;j++){
     const c=cos(j*turn/11),s=sin(j*turn/11)
     body.branch([-.107+.338*c,.731+.053*c,.33*s],[-.108+.139*c,.833+.022*c,.14*s],.0032,flax)
   }
   const chest=finish(body,'撑船人',hull,true)
   chest.position.copy(hips)
   const up=V(0,1,0)
   function pose(mesh,a,b){
     const d=b.clone().sub(a)
     mesh.position.copy(a);mesh.scale.y=d.length()
     mesh.quaternion.setFromUnitVectors(up,d.normalize())
   }
   const arms=sides.map(s=>{
     const upper=batch(),lower=batch()
     upper.rings([[0,-.089,0,.033],[0,-.048,0,.085],[0,.119,0,.095],[0,.458,0,.088],[0,.81,0,.102],[0,1.03,0,.079]],blue,10)
     lower.rings([[0,-.162,0,.085],[0,-.01,0,.102],[0,.22,0,.084],[0,.52,0,.068],[0,.78,0,.061]],blue,10)
     lower.rings([[0,.71,0,.067],[0,.821,0,.065]],slate,10)
     lower.branch([0,.785,0],[0,.955,0],.044,skin,.035,8)
     lower.oval(0,.989,0,.051,.149,.045,skin,10)
     const a=finish(upper,'衣袖',hull,true),b=finish(lower,'襻腕',hull,true)
     return ()=>{
       const shoulder=V(-.071,.467,s*.176).applyQuaternion(chest.quaternion).add(hips)
       const hand=V(.86+s*.085,(.86+s*.085)*.684,0).applyQuaternion(oar.quaternion).add(pivot)
       // Two-link chain with elbows bent down and outward from the placket.
       const direction=hand.clone().sub(shoulder),length=direction.length()
       direction.normalize()
       const bend=V(.24,-1,s*.64)
       bend.addScaledVector(direction,-bend.dot(direction)).normalize()
       const elbow=shoulder.clone().lerp(hand,.5).addScaledVector(bend,sqrt(max(0,.335**2-length**2*.25)))
       pose(a,shoulder,elbow);pose(b,elbow,hand)
     }
   })
   // Displaced surface light, attached to the water rather than the roll
   // of the boat. Reflections come from the scene's own mirror pass.
   function ribbons(){
     const pos=[],uv=[],faces=[]
     for(const s of sides)for(let j=0;j<3;j++)for(let i=0;i<=48;i++){
       const t=i/48,x=3.44-12.3*t,z=(.36+.436*(1-Math.exp(-t*15))+t*1.91+j*.31)*s
       for(const k of sides)pos.push(x,.018,z+k*(.084+.12*t)*s),uv.push(t,j*3+k)
       if(i){
         const last=pos.length/3-1
         faces.push(last-3,last-2,last,last-3,last,last-1)
       }
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces)
     const m=new T.ShaderMaterial({
       uniforms:{seconds:clock,arrival:distance},depthWrite:false,transparent:true,side:T.DoubleSide,
       vertexShader:`
         varying vec2 r; uniform float seconds;
         void main(){
           r=uv;vec3 p=position;
           float side=sign(p.z);
           float crest=floor((r.y+1.5)/3.);
           p.z+=side*(.04*sin(18.*r.x-seconds*3.+crest)+.018*sin(r.x*64.-seconds*1.47)
             +.043*sin(r.x*21.-seconds*1.9+side*crest)+crest*.12*r.x);
           p.x+=.15*crest*sin(r.x*17.-seconds+side*2.);
           gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
         }`,
       fragmentShader:`
         varying vec2 r; uniform float seconds,arrival;
         void main(){
           float n=floor((r.y+1.5)/3.);
           float edge=abs(r.y-n*3.);
           float swell=.24+.23*sin(27.*r.x+n*5.-seconds*2.3)+.24*sin(119.*r.x-seconds*3.5);
           swell+=.22*sin(245.*r.x-seconds*2.96+.28*edge);
           swell=max(.0,swell);
           float haze=1.-smoothstep(.37,1.,r.x);
           float k=(1.-smoothstep(0.,1.,edge))*(.64-.14*n)*haze*arrival;
           gl_FragColor=vec4(.86,.87,.73,k*swell*smoothstep(.0,.064+.081*n,r.x));
         }`
     })
     const mesh=new T.Mesh(g,m)
     mesh.name='篷船 · 破水';mesh.userData.noTouch=true
     moving.add(mesh)
   }
   ribbons()
   function travel(t,span){
     quay.visible=span<260
     if(!quay.visible)return
     clock.value=t
     const sea=crossing(t)
     moving.position.set(sea.x,0,sea.z)
     distance.value=sea.arrival
     for(const {boat,angle,p} of tied){
       boat.rotation.set(.008*sin(t*1.71+p),angle,.003*sin(t*.97-p),'YXZ')
       boat.position.y=.013*sin(t*1.419+p)
     }
     const {stroke}=sea
     hull.position.y=.016*sin(3.71*t)+.004*cos(stroke)
     hull.rotation.set(.013*sin(stroke-.33),.003*cos(stroke),.0043*sin(t*2.11),'YXZ')
     chest.rotation.set(.213*sin(stroke+.04),.24*sin(stroke-.16),.116+.022*cos(2*stroke),'ZXY')
     oar.rotation.set(-.063*cos(stroke),-.31*sin(stroke),.029*sin(2*stroke+.32),'YZX')
     arms.forEach(arm=>arm())
     if(hullMesh.castShadow!==(sea.arrival>.6))hull.traverse(o=>{if(o.isMesh)o.castShadow=sea.arrival>.6})
   }
   travel(0,10)
   return travel
 }
 build.moorings=moorings
 build.crossing=crossing
 return build
})()
