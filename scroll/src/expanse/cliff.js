// 七月既望 · a staged reading of the first 赤壁赋. The cliff, two sitters
// and their lamp are imagined. The autumn crane and the ascent in the later
// rhapsody, and the company on the carved miniature, belong to other works.
window.ShanCliff=function ShanCliff(T,root,land){
 'use strict'
 const {group,batch,light,paint,rand,any,tween,mix}=ShanBrush(T,root,108207)
 const {sin,cos,sqrt,min,max,abs,PI,pow,exp,floor}=Math,tau=2*PI,both=[-1,1]
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
 const add=([x,y,z],[a,b,c],k=1)=>[x+k*a,y+k*b,z+k*c]
 const xyz=(...p)=>new T.Vector3(...p)
 const {n,ramp}=land
 const ink=0x19181c,ebony=0x30221c,wood=0x794729,reed=0xc29256,hemp=0xbc925d,
   cream=0xf8eacb,skin=0xf1b88b,hair=0x211d20,gilt=0xc9924a,
   celadon=0xa6c8b5,lac=0x8e301a
 function layer(parent,name){
   const o=group(parent,name)
   o.raycast=()=>o.visible
   return o
 }
 const ridge=layer(root,'赤石'),bank=layer(root,'临江'),grove=layer(root,'欹松')
 const boat=group(root,'一苇'),outline=layer(boat,'远舟'),deck=layer(boat,'夜游')
 // Varying-radius sections carried along a drawn centre line. Used for bent
 // branches, hems, hands and the strokes drawing the faces.
 function sweep(B,points,c,m=8,steps=points.length-1,bias=0,first=[1,0,0]){
   const path=steps===points.length-1?points:seq(steps+1,t=>{
     const d=t*(points.length-1),i=min(floor(d),points.length-2),u=d-i
     const a=points[max(0,i-1)],b=points[i],cc=points[i+1],e=points[min(points.length-1,i+2)]
     return b.map((x,j)=>x+.5*u*(cc[j]-a[j]+u*(2*a[j]-5*x+4*cc[j]-e[j]+u*(3*(x-cc[j])+e[j]-a[j]))))
   })
   let side=xyz(...first),up
   B.cloth(m,steps,(u,v,i,j)=>{
     if(!i){
       const d=xyz(...path[min(steps,j+1)]).sub(xyz(...path[max(0,j-1)])).normalize()
       if(abs(d.dot(side))>.986)side=abs(d.z)<.97?xyz(0,0,1):xyz(0,1,0)
       side.addScaledVector(d,-d.dot(side)).normalize();up=d.cross(side)
     }
     const [x,y,z,r,h=r]=path[j],a=tau*u
     const k=1+bias*(cos(7*a+4*v)+.59*sin(5*a-v*4.6)+.39*cos(12*a+2*v))
     const s=k*r*cos(a),t=k*h*sin(a)
     return [x+s*side.x+t*up.x,y+s*side.y+t*up.y,z+s*side.z+t*up.z]
   },c,(u,v)=>.97+bias*1.6*sin(tau*7*u+4*v))
 }
 // Chipped shoulders, inclining fractures and a common bedding direction
 // across adjacent ledges. The wet line is cut by the actual river plane.
 const rock=paint.clone()
 rock.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 localRock;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\nlocalRock=position;')
   shader.fragmentShader=`
     varying vec3 localRock;
     float speck(vec2 p){
       vec3 q=fract(p.xyx*.1031);
       q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
     }
     float stain(vec2 p){
       vec2 h=floor(p),f=fract(p);f=f*f*(3.-2.*f);
       return mix(mix(speck(h),speck(h+vec2(1.,0.)),f.x),
                  mix(speck(h+vec2(0.,1.)),speck(h+1.),f.x),f.y);
     }
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 p=localRock;
     vec2 face=vec2(p.x-.22*p.y+.18*p.z,p.y+.12*p.x+.34*p.z);
     vec2 side=vec2(p.z+.21*p.y-.49*p.x,p.y-.17*p.z);
     float vein=stain(face*vec2(.63,.26))*.64+stain(side*.57)*.36;
     float scratch=stain(face*vec2(3.4,.31)+vein*1.6);
     float fibre=stain(face*vec2(12.,1.6)+scratch*2.)*.63+stain(side*vec2(10.,4.))*.37;
     float wash=stain(face*vec2(.32,1.75)+vein*.68);
     float mark=1.-smoothstep(.0,.056,abs(wash-.36-.13*fibre));
     float split=1.-smoothstep(.0,.077,abs(scratch-.41-.13*vein));
     float dry=smoothstep(.21,.91,vein*.36+.66*fibre+.25*wash);
     float wet=smoothstep(-.04,1.61,p.y-.27*vein);
     vec3 clay=diffuseColor.rgb;
     float flank=dot(normalize(vNormal),normalize(mat3(viewMatrix)*vec3(.89,.34,.19)));
     float moon=smoothstep(.05,1.,flank);
     outgoingLight+=clay*vec3(.705,.245,.126)*(.35+.97*dry);
     outgoingLight+=vec3(.036,.071,.128)*moon*moon*dry;
     outgoingLight*=mix(vec3(.29,.44,.69),vec3(1.),wet)
                   *(.37+.52*dry+.46*vein+.43*fibre-.213*mark-.315*split);
     #include <opaque_fragment>`)
 }
 // Index top and side facets once. The camera can stand under a pine and
 // turn back to look down at the boat without probing the mesh every frame.
 const shelves=new Map(),key=(x,z)=>floor(x/2)+128*floor(z/2)
 function face(a,b,c){
   const x=b[0]-a[0],z=b[2]-a[2],u=c[0]-a[0],v=c[2]-a[2],det=x*v-u*z
   if(abs(det)<.0001)return
   const tri=[a,x/det,z/det,u/det,v/det,b[1]-a[1],c[1]-a[1]]
   for(let i=floor(min(a[0],b[0],c[0])/2);i<=max(a[0],b[0],c[0])/2;i++)
    for(let j=floor(min(a[2],b[2],c[2])/2);j<=max(a[2],b[2],c[2])/2;j++){
      const k=i+128*j
      if(!shelves.has(k))shelves.set(k,[])
      shelves.get(k).push(tri)
    }
 }
 function ledge(x,z){
   const bucket=shelves.get(key(x,z))
   let h=0
   if(bucket)for(const [a,x1,z1,x2,z2,b,c] of bucket){
     const dx=x-a[0],dz=z-a[2],u=dx*z2-dz*x2,v=dz*x1-dx*z1
     if(u>=0&&v>=0&&u+v<=1)h=max(h,a[1]+u*b+v*c)
   }
   return h
 }
 const ribs=batch(),shingles=batch()
 function block(B,x,z,h,w,d,l,r,c,count=10){
   const spin=rand(-.23,.23),seed=rand(1,96),slope=rand(-.29,.18)
   const ring=seq(count,(_,i)=>{
     const a=tau*(i+rand(-.24,.24))/count+spin
     const cusp=q=>Math.sign(q)*pow(abs(q),.65)
     const dx=w*cusp(cos(a))*rand(.72,1.08),dz=d*cusp(sin(a))*rand(.77,1.07)
     return [dx,dz,slope*dx-.17*dz+rand(-.19,.28)*w,rand(.75,1.18)]
   })
   const large=h>5
   const levels=large?[-.07,.083,.254,.393,.551,.82,.916,1]:[-.7,.43,.87,1]
   const shape=levels.map(v=>ring.map(([dx,dz,tilt],i)=>{
     const q=n(seed+4.78*v,3.27*i),s=1+.235*q+.046*sin(i*2.34+v*18)-(v===1?.13:0)
     const yy=v*h+(v<0?-1:tilt*v+q*min(2.3,h*.109))
     return [x+s*dx+(v-1)*l+.78*q*min(1,h/8),yy,z+s*dz+(v-1)*r]
   }))
   for(let i=0;i<count;i++){
     const k=(i+1)%count,gain=ring[i][3]
     for(let j=1;j<shape.length;j++){
       const a=shape[j-1][i],b=shape[j][i],cc=shape[j][k],e=shape[j-1][k]
       B.plane(a,b,cc,e,c,gain*(j===1?.61:.95+.1*sin(j*3+i)))
       if(B===ribs||large){face(a,b,cc);face(a,cc,e)}
     }
     const top=shape.at(-1),a=top[i],b=top[k],mid=[x,h+.054*w,z]
     B.plane(a,mid,b,b,large?0x634837:c,gain*.84)
     if(B===ribs||large)face(a,mid,b)
   }
 }
 // From the shadowed western buttress to the last, low, broken edge.
 const stones=[0x954322,0x813a23,0x772e19,0xaa4f27,0x6d3226,0x653127,0x924025]
 for(const [x,z,h,w,d,l,r,i] of [
   [-17,-44,27,7,11,-4,-5,5],[-12,-41,28,8.3,10.2,3,-3,1],
   [-3,-44,27,9.7,12.4,2,-4,5],[5,-45,22,8.1,10.7,3,-4,2],
   [10,-37,17.3,5.2,9,2,-5,1],[15,-42,13.4,7,8.7,1,-3,5],
   [-16,-33,20,4.5,9,.7,-2,2],[-11,-33,26,5.8,6.5,3.7,-2.2,0],
   [-8,-35,26,5.1,5.5,3.8,-1.8,2],[-4,-34,20.1,4.4,5.8,3.8,-3.3,0],
   [-.8,-33,22,4.7,4.8,4,1.1,4],[3.2,-35,17.5,5.7,6.6,3.5,-.5,6],
   [6.8,-35,16,3.81,5.31,3.6,-1,3],[10,-32,11.4,5.84,6.9,1.8,-1.1,4],
   [15,-34,6.71,4.36,8.32,3.8,-.6,3],[18.6,-34,7.4,2.78,4.61,.94,-2,1],
   [-12,-27,16,4,4.3,2.2,-1.76,6],[-7.9,-28,12.1,5.2,5.7,2.5,-1.1,0],
   [-3.7,-29,16.4,4.2,2.4,3.36,-1.3,2],[-2.3,-28,12.2,4.8,4.1,2.1,-.81,4],
   [2.5,-28,8.4,4.3,4.1,1.18,-2.32,1],[6.6,-29.1,11.8,3.1,3.84,.91,-.37,0],
   [9.74,-27,7.1,3.2,3.3,1.73,-1.3,1],[11.2,-25,4,2.14,2.5,1.3,-1.2,2]
 ])block(ribs,x*.96-6,z,h*(x>3?.84:1),w,d,l,r,stones[i])
 ribs.finish('乱石穿空',ridge,rock)
 for(let i=0;i<64;i++){
   const x=rand(-28,12),k=(x+28)/40
   const z=-30+2.26*cos(x*.46)+rand(-3.57,3.73)
   const h=(1.5+20*(1-k*k))*rand(.30,1.08)
   block(shingles,x,z,h,rand(.58,2.87),rand(1.38,3.5),h*rand(.025,.32),rand(-3.4,2.08),any(stones),7)
 }
 for(let i=0;i<96;i++){
   const x=rand(-33,17),z=-25+5.5*cos((x+7)*.082)+rand(-3.01,2.24)
   const h=rand(.31,3.21),w=h*rand(.36,1.26)
   block(shingles,x,z,h,w,w*.643,h*rand(-.2,.54),-h*.27,any(stones),7)
 }
 shingles.finish('赭石入水',bank,rock)
 const wind={value:0}
 const needles=paint.clone()
 needles.onBeforeCompile=shader=>{
   shader.uniforms.clock=wind
   shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float wind=sin(clock*.89+position.x*.56+.19*position.z);
     transformed.x+=.019*wind+.007*sin(2.45*clock+position.y);
     transformed.y+=.009*wind*sin(clock+.62*position.z);
   `)
 }
 function haze(){
   // Fine horizontal streamers in front of the rock. Fade the near edge
   // away as the observer walks through the haze or crosses to the shore.
   const amount={value:0}
   const mist=new T.Mesh(new T.PlaneGeometry(92,6),new T.ShaderMaterial({
     side:T.DoubleSide,depthWrite:false,transparent:true,
     uniforms:{clock:wind,amount},
     vertexShader:`
       varying vec2 p;
       varying float distanceFromEye;
       void main(){
         p=position.xy+vec2(0.,3.);
         vec4 v=modelViewMatrix*vec4(position,1.);
         distanceFromEye=-v.z;
         gl_Position=projectionMatrix*v;
       }`,
     fragmentShader:`
       varying vec2 p;
       varying float distanceFromEye;
       uniform float clock,amount;
       void main(){
         float x=p.x-.31*clock;
         float y=p.y+.13*sin(x*.52)+.29*cos(x*.23)-.15*cos(x*.124-.12*clock);
         float low=exp(-abs(y-.89)*1.39);
         float thin=exp(-abs(y-2.17+.25*sin(x*.192))*2.66);
         float wisp=sin(x*.31+1.14*y)*sin(.29*x-.5*clock+2.61*y);
         float dust=smoothstep(5.,21.,distanceFromEye)*(1.-smoothstep(26.,45.,abs(p.x)));
         float luma=(.22*low+.14*thin)*(.76+.55*wisp+.29*sin(x*.47+6.44*y));
         gl_FragColor=vec4(.178,.251,.315,luma*dust*amount*smoothstep(.0,.21,p.y));
       }`
   }))
   mist.position.set(-5,3,-13)
   mist.rotation.y=.069;mist.name='白露横江';mist.raycast=()=>{}
   bank.add(mist)
   return amount
 }
 const dew=haze()
 // Only an answering shiver on the near side. Open arcs, not concentric
 // circles drawn on the deck or on the far side of the boat.
 const ripples=seq(3,(_,i)=>{
   const g=new T.RingGeometry(.986,1,86,1,PI+.043,PI-.089)
   g.rotateX(-PI/2)
   const r=new T.Mesh(g,new T.MeshBasicMaterial({color:i===1?0xcba676:0xc1dde6,
     side:T.DoubleSide,depthWrite:false,transparent:true,opacity:0}))
   r.name='舷外余波';r.raycast=()=>{};r.visible=false
   r.position.set(-.67,.006+i*.001,.854)
   root.add(r)
   return r
 })
 function shimmer(t,distance,view){
   wind.value=t
   dew.value=view?.cliff??1
   for(let i=0;i<ripples.length;i++){
     const r=ripples[i],u=(t-knockAt-i*.136)/2.32
     r.visible=distance<45&&u>0&&u<1
     if(!r.visible)continue
     const w=.068+1.488*sqrt(u)
     r.scale.set(w,1,w*.732)
     r.material.opacity=sin(PI*sqrt(u))*(i===1?.262:.105)
   }
 }
 let planted=false
 function plant(){
   planted=true
   // Roots grip the ledge. A wind-bent leader, an occasional bare fork
   // and islands of needles keep the open space between the trees.
   const bark=batch(),spray=batch(),tips=batch()
   const leaves=[0x233e37,0x37503a,0x38533b,0x2a473b,0x536639]
   function pine(x,z,h,lean,fwd,thick){
     const y=ledge(x,z)-.03
     const at=(u,v,w)=>[x+h*u,y+h*v,z+h*w]
     const leader=[[0,-.06,0,.055],[.03,.12,.046,.048],[-.06,.24,.14,.046],
      [lean*.41,.39,.21,.038],[lean*.63,.438,.37*fwd,.033],
      [lean*.75,.64,.8*fwd,.026],[lean*.69,.78,.88*fwd,.021],
      [lean*.93,.84,1.1*fwd,.016],[lean,1,fwd,.008]]
        .map(([a,b,c,r])=>[...at(a,b,c),r*h])
     sweep(bark,leader,0x4c3326,8,19,.085)
     for(let i=0;i<8;i++){
       const a=i*2.4
       sweep(bark,[[...at(.02,.094,.024),.026*h],[...at(.074*sin(a),.013,.078*cos(a)),.021*h],
         [...at(.16*sin(a-.28),-.011,.15*cos(a-.28)),.014*h],
         [...at(.23*sin(a),-.12,.221*cos(a)),.001*h]],ebony,5,6,.08)
     }
     for(let j=0;j<12;j++){
       const dir=j*2.396+.54,m=j===11?8:3+floor(j*.48)
       const a=leader[m],r=(m===8?.12:rand(.23,.52))*h
       const b=add(a,[.37*sin(dir-.3),rand(-.26,.21),.29*cos(dir)],r)
       const c=add(a,[.81*sin(dir),rand(-.16,.24),.8*cos(dir)],r)
       const d=add(c,[.18*sin(dir+.24),.186,.32*cos(dir)],r)
       sweep(bark,[[...a.slice(0,3),.021*h],[...b,.014*h],[...c,.011*h],[...d,.003*h]],ebony,5)
       for(let k=0;k<3;k++){
         const o=k===0?b:c
         const q=add(d,[sin(dir+k*2.12),rand(-.13,.49),cos(dir+k*2.12)],.14*h)
         const neck=tween(o,q,.78);neck[1]-=.066*h
         sweep(bark,[[...o,.007*h],[...neck,.0055*h],[...q,.001*h]],0x412f24,4)
         if(j===1||j===4&&k<2)continue
         const col=any(leaves),w=rand(.152,.257)*h
         spray.oval(...q,.82*w,.203*w,.59*w,col,6,rand(-.26,.26))
         for(let i=0;i<(thick?24:8);i++){
           const s=i*2.39,t=w*rand(.33,1.04),p=add(q,[sin(s),rand(-.14,.24),.77*cos(s)],t)
           const aa=add(p,[.32,.05,.12],w),bb=add(p,[-.32,-.11,-.14],w)
           spray.plane(aa,add(p,[.063,.14,-.23],w),bb,add(p,[0,.061,.22],w),any(leaves))
           if(!thick)continue
           const tone=any([0x7e8d54,0x516c43,0x6b7c52,0x465c37])
           for(let j=-1;j<=1;j++){
             const vz=rand(.02,.25),a=s+.69*j
             const t=add(p,[.21*sin(a),vz,.23*cos(a)],w)
             tips.plane(p,add(p,[.042,0,-.03],w),t,t,tone)
           }
         }
       }
     }
   }
   for(const args of [[-15.35,-22.89,5.6,.42,.45,1],[-8,-29,5.33,-.5,.713],
     [-2,-27,4.91,.63,.75,1],[4.1,-27,3.69,.54,.73],[-24,-31,6.46,-.61,.19],
     [-18,-34,5.162,.3,.24],[-2.5,-37,5.45,.46,.13],[6.1,-32.5,3.1,.16,.26],
     [-22.3,-23.5,3.38,-.71,.46],[-11,-36,6.7,-.25,.13]])pine(...args)
   // Dots collecting in pockets of soil, with longer vines over the lip.
   for(let i=0;i<300;i++){
     const x=rand(-27,13),z=rand(-35,-22),y=ledge(x,z)
     if(y<1.5)continue
     const r=rand(.22,.91)
     spray.oval(x,y,z,r,.41*r,.63*r,any(leaves),5)
     if(i%4===0||ledge(x,z+.619)>y-.9)continue
     const drop=rand(.67,4.58)
     for(let k=0;k<5;k++){
       const u=rand(-.58,.58),d=drop*rand(.49,1)
       tips.cord(seq(6,t=>[x+u+.075*sin(t*8+k),y+.17-d*t,z+min(.84,t*5)]),.037,any(leaves),.006,3)
     }
   }
   // A single low bough reaches over the lookout. Open clusters, seen
   // from underneath here, should still let the boat show through.
   const sprayStart=[-15.686,ledge(-15.35,-22.89)+1.314,-22.106]
   const bend=[[-15.35,14.17,-21.94],[-14.96,14.29,-21.72],[-14.08,14.05,-21.24],
     [-13.92,13.94,-20.46],[-13.33,14.22,-19.52],[-12.61,14.44,-19.27],
     [-11.84,14.66,-18.79],[-11.02,14.78,-18.44]]
   sweep(bark,[sprayStart,...bend].map((p,i)=>[...p,.143-.014*i]),0x493324,9,18,.126)
   for(const [j,end] of [[2,[-14.67,14.24,-19.23]],[3,[-13.78,14.54,-18.22]],
     [4,[-12.78,14.88,-18.44]],[5,[-11.94,14.37,-17.59]],[5,[-11.2,15.12,-19.77]],
     [6,[-10.221,14.69,-17.56]],[7,[-9.81,14.81,-18.65]]]){
     const mid=tween(bend[j],end,.54)
     mid[1]-=.141
     sweep(bark,[[...bend[j],.051],[...mid,.038],[...end,.012]],ebony,6,5,.069)
     for(let i=0;i<6;i++){
       const a=i*2.4,r=rand(.27,.68)
       const q=add(end,[r*cos(a),rand(.026,.315),r*sin(a)])
       const elbow=tween(end,q,.68)
       elbow[1]-=.12
       bark.cord([end,elbow,q],.013,ebony,.006)
       for(let k=0;k<8;k++){
         const w=rand(.073,.22),a=k*2.4
         const base=add(q,[w*cos(a),rand(-.038,.041),w*sin(a)])
         bark.branch(q,base,.0037,ebony,.002,3)
         for(let n=0;n<23;n++){
           const dir=n*2.4+a,l=rand(.054,.189),p=add(base,[l*cos(dir),rand(-.026,.157),l*sin(dir)])
           tips.plane(base,add(base,[.009,.001,-.008]),p,p,any(leaves))
         }
       }
     }
   }
   bark.finish('老干',bank)
   spray.finish('松影',bank,needles).receiveShadow=true
   tips.finish('针叶与垂萝',grove,needles).castShadow=false
 }
 // A hollow boat. Both versions use the same sheer, gunwale, roof and
 // lights. The figure study uses the same deck height as a walking visit.
 const largeLamp=[-1.32,1.451,.515],smallLamp=[.11,.93,-.264]
 const beam=.88,deckY=.319,gunwale=.598
 const breadth=u=>beam*(1-.097*u*u-.81*u**4)
 const sill=u=>.325*u**4+.132*u**5
 function hull(u,v,s){
   const k=u*2-1
   return [4.06*k*(.911+.089*v),gunwale*v+sill(k),s*breadth(k)*(.785+.215*v)]
 }
 function roof(u,v,q=0){
   const a=PI*v,x=-3.246+1.768*u
   const w=.78-.15*(1-u)**2+q
   return [x,.682+(1.37+q)*sin(a)+.036*sin(PI*u),w*cos(a)]
 }
 function skiff(far,timber){
   const B=batch(),C=batch(),N=far?12:44
   for(const s of both){
     for(let i=0;i<(far?1:7);i++){
       B.cloth(N,1,(u,v)=>hull(u,far?mix(-.39,1,v):(i+v-2)/5,s),i%3===1?0x865634:0x643820)
     }
     if(far)continue
     for(const [v,r,c] of [[.397,.012,ink],[.748,.021,hemp],[.89,.031,ebony],[1,.049,0x663420],[1.063,.013,0xb78245]]){
       B.cord(seq(N+1,t=>hull(t,v,s)),r,c,r,v===1?8:5)
     }
     for(let j=1;j<27;j++){
       const t=j/27
       B.branch(hull(t,.361,s*.916),hull(t,.935,s*.951),.026,wood,.042)
       B.oval(...hull(t,.889,s*1.036),.011,.011,.008,gilt,6)
     }
   }
   for(const i of [0,1]){
     B.plane(hull(i,1,-1),hull(i,1,1),hull(i,-.3,1),hull(i,-.3,-1),ebony)
     if(!far)B.branch(hull(i,1,-1),hull(i,1,1),.056,ebony)
   }
   const boards=far?3:36
   for(let i=0;i<boards;i++){
     B.cloth(far?4:2,3,(u,v)=>hull((u+i)/boards,deckY/gunwale,v*2-1),
       i%3?0x9f693b:0xa0744a,(u,v)=>.76+.13*sin(v*42+i)+.48*v*(1-v)-.29*(u===0))
   }
   if(far){
     B.cloth(4,8,(u,v)=>roof(u,v),0x765434)
     for(const x of [-.8,.94]){
       const z=x<0?.28:-.142
       B.rings([[x,.32,z,.32],[x,1,z,.22],[x,1.19,z,.084]],x<0?cream:0x4e817e,7)
       B.oval(x,1.28,z,.103,.133,.12,skin,6)
       B.oval(x,1.41,z,.119,.132,.124,hair,6)
     }
     C.oval(...largeLamp,.14,.175,.14,0xffb943,7)
     B.finish('篷影',outline);C.finish('远灯',outline,light)
     return
   }
   // The overlapping woven panels turn back around the split bamboo hoops.
   for(let i=0;i<25;i++){
     B.cloth(2,26,(u,v)=>roof((i+u)/25,v,-.004*u),i%7===0?0x55351f:0x9f6d35,
       (u,v,k,j)=>(k?.94:.7)+.12*sin(4*j+i*.61)+.16*v)
   }
   for(let i=0;i<8;i++){
     for(const v of [-.032,.034]){
       B.cord(seq(29,u=>roof(i/7,u,v)),.029,i%7?0x764620:ebony)
     }
     for(const v of [0,1]){
       B.branch(roof(i/7,v),hull((.817+1.768*i/7)/8.12,deckY/gunwale,v?-1:1),.043,wood)
     }
   }
   for(const v of [.078,.225,.535,.77,.91]){
     B.cord(seq(9,u=>roof(u,v,.017)),.013,0x4d3123)
   }
   B.cloth(1,24,(u,v)=>{
     const p=roof(.103,v);p[1]=mix(.45,p[1],u);return p
   },0x593723)
   // Backlit slats, mat and bedroll under the awning.
   for(let i=1;i<11;i++){
     const p=roof(.115,i/12)
     B.branch([p[0],.45,p[2]],p,.015,reed)
   }
   for(const s of both){
     B.cord([[-3.24,.749,.639*s],[-2.4,.721,.756*s],[-1.4,.697,.78*s]],.038,wood)
     B.branch([-2.93,.51,.6*s],[-1.48,.34,.68*s],.055,ebony,.038)
   }
   for(let j=-7;j<=7;j++)B.box(-2.18,.419,j*.063,1.197,.022,.061,j%2?reed:hemp,0,-.088)
   B.branch([-2.54,.574,-.392],[-2.54,.574,.392],.142,0x43555b,.142,16)
   for(const s of both)B.branch([-2.54,.574,.18*s],[-2.54,.574,.207*s],.153,hemp,.153,12)
   // A worn oar resting across the stern, suspended above the water.
   const oar=[[-1.64,.69,-.829,.021],[-2.64,.813,-.512,.032],[-3.88,.939,-.087,.041],
     [-4.16,.969,.092,.115,.025],[-4.89,1.03,.36,.113,.016],[-5.08,1.061,.44,.052,.011]]
   sweep(B,oar.map(([x,y,z,r,h=r])=>[x,y,z,r,h]),0x754225,10,19,.011,[0,0,1])
   for(const x of [-.97,-.91,-.85]){
     const p=[x-2,.849,-.413]
     B.branch(p,add(p,[.015,-.004,-.009]),.039,hemp)
   }
   // A piled coil of hemp at the bow. The loose tail passes over the rail.
   B.cloth(8,2,(u,v)=>hull(.815+.105*u,1.021,v*2-1),wood)
   const rope=t=>{
     const a=t*1.134*tau*6,r=.102+.119*t
     const x=2.813+1.13*r*cos(a)
     return [x,gunwale*1.021+sill(x/4.068)+.014+.006*sin(4*a),.09+r*sin(a)]
   }
   B.cord(seq(167,rope),.012,hemp)
   B.cord([rope(1),[3.34,.811,.185],[3.82,.988,.068],[4.07,1.11,.073],[4.12,.81,.084]],.014,hemp)
   B.finish('木叶 · 箬篷 · 桂棹',deck,timber)
 }
 skiff(true)
 // On the unfolded scroll a distant passage only costs three meshes.
 // Later visits reuse the same moving groups and shader uniforms.
 function furnishBoat(){
   // The hanging light and the low wick share their positions, colour and
   // flicker with the light on the figures. They do not re-light other sites.
   const glow={large:{value:xyz()},small:{value:xyz()},strength:{value:1}}
   const lamp=paint.clone()
   lamp.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,glow)
     shader.vertexShader='varying vec3 lampP,plankP;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nplankP=position;lampP=(modelMatrix*vec4(transformed,1.)).xyz;')
     shader.fragmentShader=`
      varying vec3 lampP,plankP;
      uniform vec3 large,small;
      uniform float strength;
      float falloff(vec3 q,vec3 direction,float bias){
        float d=dot(q,q);
        return (.14+.86*max(.0,dot(direction,normalize(q))))/(bias+d*(1.+d*.12));
      }
     `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 N=(vec4(normal,0.)*viewMatrix).xyz;
      float pool=1.647*falloff(large-lampP,N,.479)+1.38*falloff(small-lampP,N,.36);
      vec3 warm=vec3(1.,.473,.172)*strength;
      outgoingLight+=diffuseColor.rgb*pool*warm;
      float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),.0,1.),3.);
      float gleam=max(.0,dot(N,normalize(vec3(.448,.287,-1.))));
      outgoingLight+=(.53*diffuseColor.rgb+.109*edge)*vec3(.36,.72,1.)*gleam;
      #ifdef WOOD
      // The darkening is in deck coordinates. It follows the cups and plates
      // through the moon reflection without adding another shadow map.
      vec3 p=plankP;
      float table=step(abs(p.x),.327)*step(abs(p.z-.05),.436)*step(abs(p.y-.5875),.002);
      float sole=step(abs(p.y-.319),.015);
      vec2 timber=vec2(p.x,p.y+.58*p.z);
      if(sole>.5)timber=vec2(p.z,p.x-.13*p.z);
      if(table>.5)timber=p.zx;
      float knot=sin(timber.x*7.1+timber.y*10.4)*.00089;
      float fibre=(timber.y+knot+.0026*sin(timber.x*3.27+timber.y*37.9))*94.2;
      float brush=sin(fibre*3.91)+sin(fibre*2.153+.36*timber.x*timber.y);
      float grain=1.+.067*brush*(1.-smoothstep(.39,2.2,fwidth(fibre)))*max(table,max(step(.35,abs(p.x)),sole));
      vec2 a=p.xz;
      float shade=0.;
      if(table>.5){
        shade=exp(-64.*dot(a-vec2(-.17,-.124),a-vec2(-.17,-.124)))
             +exp(-88.*dot(a-vec2(.11,-.264),a-vec2(.11,-.264)))
             +exp(-179.*dot(a-vec2(.19,.16),a-vec2(.19,.16)))
             +exp(-73.*dot(a-vec2(-.097,.265),a-vec2(-.097,.265)))
             +exp(-73.*dot(a-vec2(.027,.037),a-vec2(.027,.037)));
      }
      if(sole>.5){
        shade=exp(-6.9*dot(a-vec2(-.76,.305),a-vec2(-.76,.305)))
             +exp(-6.8*dot(a-vec2(.879,-.041),a-vec2(.879,-.041)))
             +exp(-6.*p.x*p.x-4.*p.z*p.z);
      }
      outgoingLight*=grain*(1.-.741*clamp(shade,.0,1.));
      #endif
      #include <opaque_fragment>`)
   }
   function halo(point,radius,gain){
     const haze=new T.Mesh(new T.PlaneGeometry(radius*2,radius*2),new T.ShaderMaterial({
       depthWrite:false,transparent:true,blending:T.AdditiveBlending,
       uniforms:{strength:glow.strength,gain:{value:gain}},
       vertexShader:`
         varying vec2 disk;
         void main(){
           disk=uv-.5;
           vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
           gl_Position=projectionMatrix*(p+vec4(position.xy,0.,0.));
         }`,
       fragmentShader:`
         varying vec2 disk;
         uniform float gain,strength;
         void main(){
           float r=length(disk);
           float a=(exp(-r*10.)+.73*exp(-r*r*315.))*(1.-smoothstep(.36,.5,r));
           gl_FragColor=vec4(1.,.381,.085,strength*gain*a);
         }`
     }))
     haze.position.fromArray(point);haze.raycast=()=>{};haze.name='灯晕'
     haze.renderOrder=4;deck.add(haze)
   }
   function furnishings(){
     const B=batch(),C=batch(),lampBody=batch(),silk=batch()
     const [x,y,z]=largeLamp
     B.branch([-1.54,1.808,-.62],[-1.31,1.808,.639],.023,ebony)
     B.branch([x,1.808,z],[x,1.608,z],.005,ink)
     for(const s of both){
       B.branch([x,y+s*.16,z],[x,y+s*.183,z],.122,ebony,.104,8)
       B.branch([x,y+s*.153,z],[x,y+s*.159,z],.113,gilt,.113,8)
     }
     for(let i=0;i<8;i++){
       const a=tau*i/8
       B.cord(seq(6,u=>{
         const r=.105+.026*sin(PI*u)
         return [x+r*cos(a),y+.31*(u-.5),z+r*sin(a)]
       }),.0049,lac)
     }
     C.cloth(8,7,(u,v)=>{
       const r=.102+.025*sin(PI*v)
       return [x+r*cos(u*tau),y+.317*(v-.5),z+r*sin(u*tau)]
     },(u,v)=>abs(v-.5)>.426?0xff6e1a:abs(v-.5)>.26?0xffab32:0xffe490)
     B.branch([x,1.31,z],[x,1.206,z],.006,ink)
     B.oval(x,1.237,z,.024,.029,.025,gilt,10)
     for(let i=0;i<18;i++){
       const a=tau*i/18
       silk.branch([0,0,0],[.02+.024*sin(a),-.142+rand(-.03,.03),.027*cos(a)],.004,i%3?lac:0xc34920)
     }
     // A portable low table, mortised legs, an ewer, cup, chopsticks and fruit.
     for(const i of both)for(const k of both){
       B.box(i*.263,.441,k*.354+.043,.041,.213,.041,wood)
       B.box(i*.263,.345,k*.354+.043,.058,.033,.058,ebony)
       B.box(i*.263,.55,k*.354+.043,.058,.02,.058,ebony)
     }
     B.box(0,.549,.05,.639,.046,.856,0x56241a)
     B.box(0,.578,.05,.648,.019,.864,0x8c4521)
     for(const i of both){
       B.box(i*.322,.594,.05,.014,.022,.875,ebony)
       B.box(0,.594,.432*i+.05,.653,.022,.015,ebony)
     }
     const pot=(a,b,f,c)=>B.rings(f.map(([h,r])=>[a,.588+h,b,r]),c,22)
     const ex=-.17,ez=-.124
     pot(ex,ez,[[0,.057],[.014,.053],[.028,.069],[.088,.094],[.147,.079],[.193,.037],[.248,.027],[.292,.041],[.299,.041],[.303,0]],celadon)
     B.oval(ex,.901,ez,.028,.022,.028,celadon,11)
     B.branch([ex,.882,ez],[ex,.885,ez],.047,ebony)
     sweep(B,[[ex+.048,.678,ez,.035],[ex+.106,.714,ez,.024],[ex+.146,.822,ez,.014],[ex+.199,.867,ez,.015]],celadon,9,13)
     B.oval(ex+.202,.869,ez,.012,.01,.013,ebony,8)
     B.cord(seq(18,t=>[ex-.065+.036*t-.088*sin(t*PI),.65+.224*t,ez-.056*sin(t*PI)]),.01,celadon)
     function cup(x,z){
       pot(x,z,[[0,.025],[.009,.027],[.026,.036],[.054,.048],[.057,.044],[.031,.031]],cream)
       pot(x,z,[[.042,.037],[.041,0]],0xa3652b)
       pot(x,z,[[.053,.048],[.055,.048]],gilt)
     }
     cup(.19,.16)
     for(const [dx,dz,fruit] of [[-.097,.265,0xb5461d],[.027,.037,0xb78342]]){
       pot(dx,dz,[[0,.065],[.011,.069],[.025,.108],[.032,.115],[.033,.109],[.018,.062],[.018,0]],0x94b7ab)
       for(let j=0;j<9;j++){
         const a=j*2.41,k=j/9,r=.073*sqrt(k)
         if(dz<.1)B.oval(dx+r*sin(a),.617+.023*(1-k),dz+r*cos(a),.028,.013,.013,j%2?0xdba25e:0xf1c286,8,.52)
         else{
           B.oval(dx+r*sin(a),.621+.031*(1-k),dz+r*cos(a),.022,.02,.017,j%4?fruit:0x8d4426,8)
           if(j%3===0)B.branch([dx+r*sin(a),.624+.031*(1-k),dz+r*cos(a)],
             [dx+r*sin(a)-.007,.647+.031*(1-k),dz+r*cos(a)],.0017,0x635837)
         }
       }
     }
     for(const s of both)for(const g of [0,.018]){
       B.branch([s*.217,.612,.411-s*g],[s*.02,.608,.406-s*g],.006,hemp,.0032)
     }
     const [a,b,d]=smallLamp
     pot(a,d,[[0,.069],[.019,.057],[.034,.044],[.05,.023],[.161,.015],[.195,.023],[.215,.061],[.231,.092],[.246,.086],[.217,.015]],0xa4763c)
     pot(a,d,[[.226,.069],[.226,0]],0x9c5320)
     B.branch([a,.801,d],[a,.864,d],.009,ebony)
     lampBody.rings([[0,0,0,.007],[.001,.017,0,.016],[.008,.041,0,.014],[.009,.074,0,.009],[.025,.123,0,0]],0xffb03e,12)
     lampBody.oval(.003,.037,0,.014,.029,.016,0xffefb6,10)
     B.finish('舱灯 · 青瓷酒注 · 杯盘',deck,timber)
     C.finish('篷口纸灯',deck,light)
     const wick=lampBody.finish('灯芯',deck,light)
     wick.position.set(a,b-.074,d)
     halo(largeLamp,1.814,.73)
     halo(smallLamp,.75,.39)
     const tassel=silk.finish('灯穗',deck)
     tassel.position.set(x,1.211,z)
     return {wick,tassel}
   }
   const timber=lamp.clone()
   timber.onBeforeCompile=lamp.onBeforeCompile
   timber.defines={WOOD:1}
   skiff(false,timber)
   const {wick,tassel}=furnishings()
   // Both sitters look towards local +Z. The ink marks around the eyes,
   // lips and hairline follow the very same curved surface as the skin.
   const sq=x=>x*x
   function profile(rows,y){
     let i=1
     while(i<rows.length-1&&y>rows[i][0])i++
     return tween(rows[i-1],rows[i],(y-rows[i-1][0])/(rows[i][0]-rows[i-1][0]))
   }
   function portrait(parent,su){
     const head=group(parent,su?'闻声':'凝神',0,.929,su?.059:.077)
     const face=batch(),line=batch(),eyes=batch(),cap=batch()
     const detailed=su&&window.ShanPortrait
     const jaw=su?1:.926
     const skull=[[-.122,.001,.048,.003],[-.114,.031,.038,.033],[-.093,.055,.012,.066],
       [-.067,.07,.002,.083],[-.04,.081,-.003,.09],[-.019,.086,-.006,.092],
       [.013,.085,-.009,.096],[.048,.084,-.011,.103],[.081,.078,-.013,.095],
       [.105,.055,-.015,.076],[.126,.023,-.01,.032],[.132,.001,-.01,.001]]
     function skinZ(x,y,depth){
       const q=abs(x)
       return depth+.028*exp(-sq(x/.013)-sq((y+.025)/.035))
         +.009*exp(-sq((q-.012)/.009)-sq((y+.033)/.008))
         +.006*exp(-sq((q-.036)/.023)-sq((y+.024)/.021))
         -.004*exp(-sq((q-.033)/.018)-sq((y-.003)/.012))
         +.003*exp(-sq((q-.034)/.024)-sq((y-.022)/.011))
     }
     function front(x,y,extra=.001){
       const [,r,c,d]=profile(skull,y)
       return [x,y,skinZ(x,y,c+d*sqrt(max(0,1-sq(x/(r*jaw)))))+extra]
     }
     const slices=seq(detailed?18:44,t=>profile(skull,mix(-.122,.132,t)))
     face.cloth(detailed?32:64,slices.length-1,(u,v,i,j)=>{
       const [y,r,c,d]=slices[j],a=u*tau,x=jaw*r*sin(a),z=c+d*cos(a)
       return [x,y,cos(a)>.04?skinZ(x,y,z):z]
     },skin,(u,v)=>.85+.23*v-.064*exp(-sq((v-.493)/.071)))
     for(const s of both){
       const x=.083*s*jaw
       face.oval(x,-.019,-.007,.015,.034,.022,skin,13)
       line.oval(x*1.134,-.021,-.007,.003,.021,.012,0xb57552,10)
       line.cord([[x*1.16,-.019,.006],[x*1.17,-.004,-.007],[x*1.151,-.027,-.014]],.003,skin)
       if(detailed)continue
       // Thin eye whites stop at the line of the upper lid.
       const eye=(t,h)=>{
         const x=.016+.034*t,w=sin(PI*t)
         const arch=(su?.0017:.0005)+.0023*t+(su?.0018:-.0024)*w
         return front(s*x,arch+h*w*(su?.0037:.002),.0026)
       }
       eyes.cloth(21,1,(u,v)=>eye(u,v*1.73-.91),0xe4d5b8)
       eyes.cloth(9,1,(u,v)=>{
         const p=eye(.308+u*.31,v*1.84-.937)
         p[2]+=.00046
         return p
       },0x322323)
       const p=eye(.37,.39)
       eyes.oval(p[0],p[1],p[2]+.001,.001,.00093,.0007,cream,7)
       for(const h of [-1,1,2]){
         sweep(eyes,seq(14,t=>{
           const p=eye(t,h)
           p[2]+=.00081
           return [...p,.00041+sin(PI*t)*(h===1?.00141:.00031)]
         }),h===1?hair:0xa85e4c,5)
       }
       const brow=t=>front(s*(.012+.051*t),.019+.008*sin(PI*(t-.063))+.004*t,.002)
       sweep(line,seq(17,t=>[...brow(t),.00048+.0038*pow(sin(PI*t),.62)*(1-.54*t)]),hair,6)
       for(let j=0;j<8;j++){
         const a=brow(j*.102)
         line.branch(a,add(a,[s*.012,.003,.0004]),.00089,j%3?hair:ebony,.00014,4)
       }
       line.oval(...front(s*.011,-.036,.001),.0041,.0013,.0022,0x7b3e2d,8,-.13*s)
       for(const h of [-1,1]){
         sweep(line,seq(12,t=>{
           const k=1-t*t
           return [...front(s*t*.021,-.053+h*(.0023+.0008*sin(PI*t))*k+(su?.003:.0007)*t,.0017),
             .00055+.00248*k]
         }),h>0?0xa64f3a:0xd77f6b,6)
       }
       line.cord(seq(13,t=>front(s*t*.021,-.053+.002*t,.0051)),.0009,0x733625,.0004)
       if(su){
         for(let j=0;j<13;j++){
           const start=front(s*(.003+.014*j/13),-.041-.006*j/13,.0021)
           sweep(line,[ [...start,.0021],[...front(s*.026,-.049+.004*j/13,.004),.0029],
             [...front(s*.036,-.062+rand(-.005,.008),.004),.00154],
             [s*rand(.035,.046),rand(-.078,-.055),.083,.00014]],any([hair,hair,ebony,0x473832]),4,6)
         }
       }
     }
     if(su&&!detailed){
       // Short outer strands along the jaw, then a combed, divided beard.
       for(let j=0;j<80;j++){
         const s=rand(-1,1),v=abs(s),x=.068*s,y=-.078+.017*v+rand(-.011,.011)
         const p=front(x,y,.002),d=rand(.096,.147)-.049*v
         sweep(line,[[...p,.0034],[x*.935,y-d*.23,p[2]+.018,.0082],
            [x*.78+.003,y-d*.639,p[2]+.031,.0056],[x*.58+.017,y-d,p[2]+.011,.00036]],
            any([hair,hair,hair,ebony,0x45332d,0x584f43]),5,7)
       }
     }
     // Swept temples; the scholar's two folded leaves stand apart in profile.
     cap.cloth(32,8,(u,v)=>{
       const a=tau*u,k=cos(PI*v/2),front=cos(a)
       return [.093*jaw*k*sin(a),.143*sin(PI*v/2)+(1-v)*(-.021+.101*front-.019*cos(4*a)),.119*k*front-.019]
     },hair)
     for(const s of both){
       sweep(cap,[[s*.06,.07,.024,.027],[s*.073,.036,.033,.014],[s*.074,.006,.024,.009],
         [s*.075,-.021,.018,.002]],hair,7,8)
     }
     if(su){
       function fold(u,v,k=0){
         const a=tau*u,r=.104-.011*v+.004*sin(a*3)+k
         return [r*sin(a),.047+.167*v+.023*cos(a)-.018*sin(2*a)*v,r*1.13*cos(a)-.015-.035*v]
       }
       cap.cloth(36,9,(u,v)=>fold(u,v),0x252b30,(u,v)=>.81+.36*sin(33*u+v))
       for(const v of [0,.174,.96,1])cap.cord(seq(37,u=>fold(u,v,.001)),.0032,v===1?0x646662:ink)
       cap.cloth(36,2,(u,v)=>{
         const [x,y,z]=fold(u,1)
         return [x*(1-v),mix(y,.191,v),mix(z,-.049,v)]
       },ink)
       for(const s of both){
         const tab=(u,v)=>[s*(.094+.014*cos(u*PI)-.013*v),.081+.174*v-.028*u+.011*sin(PI*u),.052-.17*u-.036*v]
         cap.cloth(10,7,tab,0x313637)
         cap.cord(seq(13,t=>tab(t,1)),.0037,0x474741)
       }
     }else{
       cap.oval(0,.054,-.02,.081,.083,.095,hair,18)
       cap.oval(0,.138,-.056,.067,.068,.066,hair,18)
       for(let j=0;j<5;j++){
         const a=.136+j*.004
         cap.cord(seq(21,u=>[.07*cos(tau*u),a,.069*sin(u*tau)-.057]),.003,j===4?gilt:0x38524a)
       }
       cap.branch([.12,.164,-.063],[-.116,.142,-.052],.005,0xd6b977,.0027)
       cap.oval(.12,.164,-.063,.014,.009,.008,gilt)
       for(let i=0;i<23;i++){
         const a=i*tau/23
         cap.cord(seq(9,t=>[.088*jaw*sin(a)*cos(t*1.1),.066+.063*t,.106*cos(a)*cos(t*1.2)-.012-.021*t]),
           .00121,i%4?hair:ebony,.0003)
       }
     }
     const countenance=face.finish('面',head)
     cap.finish(su?'折巾':'束发',head)
     const lids=!detailed&&eyes.finish('眼睑',head),marks=!detailed&&line.finish(su?'眉须':'眉目',head)
     const scholar=su&&window.ShanPortrait?.(T,'su',head,[0,.009,.07],active=>{countenance.visible=!active},lamp.onBeforeCompile)
     function blink(t,close,listen=0){
       const phase=t%(su?4.71:5.9)
       const closed=.889*exp(-sq((phase-(su?2.52:4.5))/.082))
       if(scholar)scholar(close,closed,1.58-1.1*listen,-1.64+1.86*listen,.44-.27*listen)
       else{
         lids.scale.y=1-closed
         lids.visible=marks.visible=close
       }
     }
     return {head,blink}
   }
   function sitter(su){
     const x=su?-.817:.951,z=su?.281:-.137
     const body=group(deck,su?'苏子':'吹箫客',x,deckY+.024,z)
     body.rotation.y=su?1.077:-.963
     const coat=su?0xc6c0a1:0x427479,collar=su?0x405658:0xb3c0a5
     const B=batch(),C=batch()
     const chest=group(body,'呼吸')
     B.oval(0,-.009,.021,.356,.037,.34,0x605037,19)
     B.oval(.026,.051,.349,.18,.049,.062,ebony,14)
     // One knee is cocked. The skirt breaks over it in long, uneven folds.
     const hem=[[.0,.346,.021,.238],[.008,.406,.099,.318],[.026,.416,.132,.325],
       [.089,.389,.147,.289],[.172,.361,.16,.256],[.242,.314,.119,.223],
       [.289,.245,.057,.194],[.36,.177,.009,.162],[.431,.169,.016,.144]]
     function drape(u,v,i,j){
       const [y,w,z,d]=hem[j],a=tau*u
       const k=.994+.033*sin(9*a+2*v)+.031*sin(13*a-4*v)+.011*cos(17*a+v)
       const knee=(su?-.085:.074)*sin(a)*pow(sin(v*PI),2)
       return [w*sin(a)*k,y+knee,z+d*cos(a)*k]
     }
     B.cloth(53,hem.length-1,drape,coat,(u,v)=>.69+.168*v+.173*sin(u*tau*13-4*v))
     for(const j of [1,2])B.cord(seq(54,u=>drape(u,j/8,0,j)),j===1?.006:.0028,collar)
     const bodice=[[.301,.188,.02,.174],[.381,.184,.016,.158],[.42,.171,.016,.143],
       [.492,.164,.009,.138],[.56,.179,.002,.139],[.635,.193,.009,.134],
       [.692,.219,.009,.125],[.728,.201,.014,.098],[.754,.171,.021,.086],[.776,.081,.029,.058]]
     C.cloth(38,9,(u,v,i,j)=>{
       const [y,w,z,d]=bodice[j],a=tau*u,k=1+.04*sin(11*a-4*v)+.013*cos(18*a+4*v)
       return [w*sin(a)*k,y,z+d*cos(a)*k]
     },coat,(u,v)=>.853+.163*sin(11*tau*u-4*v))
     C.branch([0,.706,.024],[0,.892,su?.043:.064],.066,skin,.057,18)
     const sash=[[0,.806,-.051,0,.764,-.071],[.051,.805,-.023,.077,.769,-.054],
       [.071,.797,.038,.103,.774,.01],[.061,.766,.116,.105,.754,.108],
       [.037,.701,.176,.088,.699,.177],[.002,.646,.189,.046,.639,.184],
       [-.034,.581,.177,.009,.568,.179],[-.079,.509,.17,-.039,.491,.174],
       [-.123,.461,.138,-.081,.446,.152]]
     C.cloth(1,3,(u,v,i,j)=>{
       const [,y,z,w]=[[0,.777,.109,.073],[0,.714,.16,.059],[0,.664,.171,.024],[0,.63,.177,.004]][j]
       return [(2*u-1)*w,y,z]
     },cream)
     for(const s of [1,-1]){
       const steps=s>0?6:8
       function lapel(j,d){
         const [x,y,z,w,b,q]=sash[j]
         return [s*mix(x,w,d),mix(y,b,d),mix(z,q,d)+(s<0?.012:0)]
       }
       C.cloth(4,steps,(u,v,i,j)=>lapel(j,u),collar)
       C.cloth(2,steps,(u,v,i,j)=>lapel(j,-.285*u),cream)
       for(const d of [.1,.86])C.cord(seq(steps+1,(_,j)=>lapel(j,d)),.0027,su?0x8d957a:0x445951)
     }
     C.rings([[0,.415,.012,.181,.163],[0,.463,.011,.183,.151],[0,.482,.014,.188,.157]],su?0x655138:0x383634,27)
     C.oval(-.126,.465,.123,.059,.026,.021,0x59462a,9)
     B.finish('席地',body)
     C.finish('交领',chest)
     const {head,blink}=portrait(chest,su)
     return {body,chest,head,blink,coat,collar}
   }
   const su=sitter(true),guest=sitter(false)
   // The forearm and hanging cuff pivot at the elbow. Hands keep their grip
   // on the vessel and bamboo, independently of the outer folds of the robe.
   function sleeve(person,s,elbow,wrist){
     const {chest,coat,collar}=person
     const A=batch(),B=batch()
     const [x,y,z]=elbow
     const hinge=group(chest,'袖',x,y,z)
     sweep(A,[[.117*s,.666,.011,.07,.077],[.17*s,.671,.022,.107,.096],
       [.219*s,.619,.037,.106,.114],[.245*s,.527,.037,.106,.125],
       [x,y-.016,z,.097,.146],[x,y-.093,z,.082,.097],[x,y-.172,z,.017,.039]],coat,23,21,.051)
     const [u,v,w]=add(wrist,elbow,-1)
     const p=(a,h=0,k=0)=>[u*a,v*a+h,w*a+k]
     sweep(B,[[...p(-.13,-.042),.082,.112],[...p(.09,-.049),.103,.157],
        [...p(.32,-.076),.11,.168],[...p(.54,-.073),.099,.152],
        [...p(.71,-.066),.092,.135],[...p(.81,-.068),.081,.131]],
       (u,v)=>v>.861?collar:v>.829?cream:coat,25,30,.043)
     sweep(B,[[...p(.804,-.068),.078,.127],[...p(.74,-.066),.066,.117],
       [...p(.63,-.045),.056,.083],[...p(.608,-.032),.008,.054]],0x48372b,22,6,.02)
     sweep(B,[[...p(.61,-.013),.051,.065],[...p(.881,-.01),.048,.06],
       [...p(.937,-.01),.046,.054],[...p(.925,-.01),.028,.029]],cream,18,5,.021)
     B.branch(p(.788),p(1.06),.034,skin,.029,12)
     B.oval(u,v,w,.029,.029,.029,skin,12)
     const shoulder=xyz(s*.17,.671,.022),joint=xyz(x,y,z)
     const upper=group(chest,'肩',...shoulder.toArray())
     A.finish('垂肘',upper).position.copy(shoulder).negate()
     B.finish('回袖',hinge)
     const arm=joint.clone().sub(shoulder),forearm=xyz(u,v,w)
     const a2=arm.lengthSq(),b2=forearm.lengthSq()
     const axis=xyz(),normal=xyz(),a=arm.normalize(),b=forearm.normalize()
     // Solve the arm triangle towards the wrist on the moving bamboo.
     // The old elbow is the pole, so the two elbows always bend outwards.
     function reach(target){
       axis.copy(target).sub(shoulder)
       const d=axis.length()
       axis.normalize()
       const along=(a2-b2+d*d)/(2*d),h=sqrt(max(0,a2-along*along))
       normal.copy(a).addScaledVector(axis,-a.dot(axis)).normalize()
       normal.multiplyScalar(h).addScaledVector(axis,along)
       hinge.position.copy(shoulder).add(normal)
       upper.quaternion.setFromUnitVectors(a,normal.normalize())
       hinge.quaternion.setFromUnitVectors(b,axis.subVectors(target,hinge.position).normalize())
     }
     return {hinge,wrist:p(1),reach}
   }
   function digit(B,path,r){
     const c=path.map((p,i)=>[...p,r*(1-.26*i/(path.length-1))])
     sweep(B,c,skin,7,9,.016)
     const q=c.at(-1)
     B.oval(q[0],q[1],q[2],q[3],q[3],q[3],skin,7)
   }
   function scholar(){
     const right=sleeve(su,-1,[-.314,.447,.084],[-.416,.396,.297])
     const b=group(right.hinge,'扣舷',...right.wrist),B=batch()
     B.oval(-.005,-.003,.037,.041,.024,.061,skin,14)
     for(let i=0;i<4;i++){
       const x=-.035+.019*i,q=[.109,.127,.134,.124][i]
       digit(B,[[x,.003,.047],[x-.002,.004,.084],[x-.003,-.006,q-.008],[x-.004,-.029,q]],i===0?.008:.0097)
     }
     digit(B,[[.018,.006,.021],[.041,.005,.044],[.053,-.009,.075],[.044,-.025,.082]],.012)
     B.finish('叩舷指节',b)
     const raise=sleeve(su,1,[.27,.435,.079],[.186,.511,.295])
     const palm=group(raise.hinge,'举酒',...raise.wrist),C=batch()
     C.oval(-.027,-.003,.048,.051,.041,.032,skin,15,.23)
     const x=-.091,z=.102
     for(let i=0;i<4;i++){
       const y=.014-i*.017
       digit(C,[[-.017,y,.061],[-.036,y,.098],[-.053,y+.002,.131],[-.081+i*.005,y+.003,.145]],.0098)
     }
     digit(C,[[-.021,.011,.031],[-.042,.021,.057],[-.078,.027,.048],[-.093,.025,.051]],.012)
     C.rings([[x,-.049,z,.002],[x,-.046,z,.027],[x,-.029,z,.044],[x,.002,z,.055],
       [x,.037,z,.062],[x,.041,z,.058],[x,.032,z,.056],[x,-.027,z,.034]],0xb4722f,24)
     C.rings([[x,.035,z,.063],[x,.038,z,.062]],ebony,24)
     C.rings([[x,.023,z,.056],[x,.024,z,0]],0xc59549,24)
     C.finish('匏樽',palm)
     return {knuckle:right.hinge,toast:raise.hinge,palm}
   }
   const hand=scholar()
   // Six-hole illustration. The back thumb rests below the mouth end.
   // The lower end remains open and the cut in the rim faces the upper lip.
   // Onset and breath duration follow the sound. The last value describes
   // the rise and fall of the gesture only, not a fingering chart.
   const notes=[[0,.89,1],[1.07,.44,2],[1.62,1.28,4],[3.51,.25,5],[3.82,.67,4],[4.53,1.76,2],[6.68,1.87,1]]
   function xiao(){
     const B=batch(),C=batch(),D=batch()
     const tube=group(guest.head,'洞箫',0,-.053,.09)
     const length=.775,r=.0127
     function rim(a,u,k=1){
       return [r*k*cos(a),r*k*sin(a),length*u+.005*exp(-sq((a-PI*.5)/.246))*(1-u)]
     }
     B.cloth(32,6,(u,v)=>rim(tau*u,v),0x995634,(u,v,i)=>.71+.43*cos(11*tau*u)+.23*sin(tau*u*7))
     B.cloth(28,2,(u,v)=>rim(tau*u,v,.738),0x42251a)
     for(const p of [0,1]){
       B.cloth(32,1,(u,v)=>rim(tau*u,p,1-.262*v),reed)
     }
     for(const z of [.015,.123,.281,.365,.521,.663,.761]){
       for(const d of [-.004,0,.004]){
         B.branch([0,0,z+d],[0,0,z+d+.0035],r+.0011,d?ebony:gilt,r+.0011,16)
       }
     }
     for(const p of [.583,.639,.691]){
       for(const s of both)B.oval(s*r,0,p,.001,.0041,.0042,ink,9)
     }
     B.finish('竹节与吹口',tube)
     const joints=[],arms=[],point=xyz(),holes=[.247,.306,.343,.408,.455,.496]
     for(const z of holes)C.oval(0,r,z,.0046,.001,.0046,ink,11)
     C.oval(0,-r,.229,.0044,.001,.0046,ink,10)
     C.finish('音孔',tube)
     for(const s of both){
       const left=s>0,a=left?.29:.455
       const wrist=[s*.129,-.04,a-.011]
       const elbow=left?[.267,.439,.084]:[-.263,.45,.098]
       const angle=.956
       const w=[wrist[0],.876+wrist[1]*cos(angle)-wrist[2]*sin(angle),.167+wrist[1]*sin(angle)+wrist[2]*cos(angle)]
       arms.push({reach:sleeve(guest,s,elbow,w).reach,grasp:xyz(...wrist)})
       sweep(D,[[...wrist,.029,.024],[s*.096,-.037,a,.033,.034],[s*.063,-.014,a,.035,.047],
         [s*.052,.012,a,.026,.038],[s*.05,.022,a,.012,.027]],skin,13,12,.02)
       const back=left?.229:.442
       digit(D,[[s*.088,-.024,a-.025],[s*.049,-.046,a-.029],[s*.024,-.037,back],[0,-.021,back]],.013)
       for(let j=0;j<4;j++){
         const i=j+(left?0:3),knuckle=[s*.064,.009,a+(j-1.264)*.021]
         const z=(j===3?a+.057:holes[i])-knuckle[2]
         const F=batch(),finger=group(tube,j===3?'小指':'按孔',...knuckle)
         digit(F,[[0,0,0],[-s*.022,.017,z*.52],[-s*.047,.02,z*.9],[-s*.064,.011,z]],j===3?.008:.0097)
         F.oval(-s*.063,.019,z,.006,.002,.005,0xf1c3a0,7)
         F.finish('指腹',finger)
         if(j===3)finger.rotation.z=-s*.42
         else joints[i]=finger
       }
     }
     D.finish('握管',tube)
     const knot=group(tube,'流苏',0,-.011,.664),E=batch()
     E.cord([[0,0,0],[.006,-.036,.013],[0,-.065,0]],.0019,lac)
     E.oval(0,-.062,0,.008,.009,.008,0x83bbac,10)
     E.oval(0,-.078,0,.011,.009,.012,gilt,9)
     for(let j=0;j<22;j++){
       const a=j*2.4
       E.cord([[0,-.082,0],[.008*sin(a),-.106,.007*cos(a)],[.016*sin(a)+.018,rand(-.17,-.144),.014*cos(a)]],
         .0016,j%3?lac:0xd85323,.0006,3)
     }
     E.finish('绦',knot)
     function song(t,age,quiet){
       const heard=age>=0&&age<8.97,phase=heard?age:(t+3.87)%13
       let playing=0
       for(let i=0;i<joints.length;i++){
         let lift=0
         for(const [start,duration,pitch] of notes){
           const gain=ramp(start-.084,start+.026,phase)*ramp(start+duration+.11,start+duration-.02,phase)
           playing=max(playing,gain)
           if(i>=6-pitch)lift=max(lift,gain)
         }
         joints[i].rotation.z=(i<3?-1:1)*lift*(.352+.141*cos(i*2.4))*(1-quiet)
       }
       const breath=playing*(1-quiet)
       guest.head.rotation.set(.117+.024*sin(t*.779)-.064*breath,.021*sin(t*.317),.017*sin(t*.831))
       tube.rotation.x=.839+.027*cos(t*.72)+.067*(1-breath)
       knot.rotation.set(-tube.rotation.x-.116+.12*sin(1.93*t),0,.193+.161*sin(1.13*t))
       guest.chest.position.y=.006*sin(t*1.96)+.009*breath
       for(const arm of arms){
         point.copy(arm.grasp).applyQuaternion(tube.quaternion).add(tube.position)
         arm.reach(point.applyQuaternion(guest.head.quaternion).add(guest.head.position))
       }
     }
     return song
   }
   const play=xiao()
   deck.traverse(o=>{
     if(o.material===paint)o.material=lamp
     if(o.material===lamp||o.material===timber)o.castShadow=o.receiveShadow=true
   })
   return function act(t,close,quiet){
     glow.large.value.fromArray(largeLamp).applyQuaternion(boat.quaternion).add(boat.position).add(root.position)
     glow.small.value.fromArray(smallLamp).applyQuaternion(boat.quaternion).add(boat.position).add(root.position)
     glow.strength.value=.95+.047*sin(t*6.3)+.061*cos(t*13.1)
     wick.scale.y=1+.15*sin(t*13.1)
     wick.rotation.z=.166*sin(t*8.7)-.11
     tassel.rotation.z=.347+.171*sin(1.833*t)+.084*cos(.76*t)
     const age=max(0,t-knockAt-.026)
     const beat=exp(-age*5.7)*(.911+.089*cos(14.61*age))
     const listened=t-fluteAt
     const listen=ramp(.14,1.42,listened)*ramp(11.2,8.31,listened)
     const toast=pow(.5+.5*sin(t*.71),3)*(1-.88*listen)
     const takeBreath=sin(t*1.52)
     // At impact, counter-rotate the forearm by the rise of the rib cage.
     // One trigger is one knock. Repainting a second pane adds no impulse.
     const returnStroke=.19*exp(-age*1.49)*sin(min(PI,age*3.71))
     hand.knuckle.rotation.x=mix(.068+.037*sin(t*1.02)-returnStroke,.194+.013*takeBreath,beat)
     hand.toast.rotation.x=-.45*toast
     hand.palm.rotation.x=-hand.toast.rotation.x
     su.head.rotation.set(-.052+.059*sin(t*.853)+.077*beat+.09*listen,
       mix(.125+.132*cos(t*.76),.569,listen),.028*sin(t*.54)-.038*listen)
     su.chest.position.y=.004*takeBreath
     play(t,t-fluteAt,quiet)
     su.blink(t,close,listen);guest.blink(t,close)
   }
 }
 let knockAt=-40,fluteAt=-40,act=null
 function knock(t){knockAt=t}
 function flute(t){fluteAt=t}
 function update(t,dt,near,camera,hush,ride,view){
   const distance=camera?.position?.distanceTo(root.position)??(near?0:Infinity)
   shimmer(t,distance,view)
   bank.visible=distance<191&&(near||distance<103)
   if(bank.visible&&!planted)plant()
   grove.visible=distance<90
   deck.visible=distance<62
   outline.visible=!deck.visible
   boat.position.y=.016*sin(t*1.38)
   const age=max(0,t-knockAt)
   boat.rotation.x=.012*sin(t*.89)-.005*exp(-age*1.9)*sin(age*6.29)
   boat.rotation.z=.005*sin(t*1.21)
   if(deck.visible){
     act??=furnishBoat()
     act(t,distance<14,hush||0)
   }
 }
 function ground(x,z){
   const u=x/4.06
   if(abs(u)<1&&abs(z)<breadth(u))return deckY+sill(u)
   if(z<-16){
     const h=ledge(x,z)
     if(h>0)return max(h,land.height(x+root.position.x,z+root.position.z))
   }
   return null
 }
 const blocks=[[-1.064,-.55,.13,.43],[.684,1.11,-.31,.02],[-.24,.24,-.241,.379],[-3.22,-3,-.593,.593]]
 return {update,knock,flute,floor:ground,blocks,boat}
}
