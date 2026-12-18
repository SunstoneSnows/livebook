// The joining of the branches and the reversal are the subject of this
// drawing. The projected distances, slopes and working times are condensed.
// Sources and scope are recorded in art/关沟.md.
window.ShanSwitchback=(()=>{
 'use strict'
 const {sin,cos,PI,min,max,atan2,abs,sqrt}=Math
 const clamp=t=>min(1,max(0,t))
 // Only the uphill line runs into a masonry portal. In the compressed
 // view the incoming track curves out of sight behind a rocky spur.
 const mouth=46
 function track(x,side){
   const d=max(0,x),v=d*d/(d+9),s=d*(d+18)/((d+9)**2)
   const u=side>0?max(0,x-33):0,b=min(22,u)
   return [x,-side*v*.047,side*v*.31-.019*b*(2*u-b),s*side,.31*s*side-.038*b]
 }
 // Both locomotives and all the coaches must be behind the turnout
 // before the other branch is selected. Reverse motion, never the carriage.
 function run(t){
   const k=((t+8)%42+42)%42
   const side=k<21?1:-1
   const u=clamp((abs(k-21)-1.65)/19.35)
   const d=u<.26?u*u/.52:u-.13
   return {x:-27+116*d/.87,side,speed:-side*min(1,u/.26)*116/(.87*19.35)}
 }
 function create(T,root,land){
  const steps=create.prepare(T,root,land)
  let next
  do{next=steps.next()}while(!next.done)
  return next.value
 }
 create.prepare=function*(T,root,land){
   const {batch,group,rand}=ShanBrush(T,root,1929)
   const ground=batch(),metal=batch(),homes=batch()
   const grey=0x696b61,dark=0x272f31,light=0xe6d1ae,roof=0x43474a
   const at=(x,s,o=0,h=0)=>{
     const [a,b,c,,d]=track(x,s)
     return [a,b+h,c+o*sqrt(1+d*d)]
   }
   // Follow the triangles that are actually visible, including across the
   // tile seam. Re-evaluating the smooth relief between grid vertices makes
   // rocks hover above a cut and can bury trees on the opposite hillside.
   const step=3.125,L=425,R=474,S=-50,B=-11,stride=R-L+1
   const bed=[],n=land.n
   for(let j=S;j<=B;j++)for(let i=L;i<=R;i++)bed.push(land.height(i*step,j*step)-10.8)
   function gh(x,z){
     const u=(x+1404)/step-L,v=(z-94)/step-S,i=Math.floor(u),j=Math.floor(v)
     if(i<0||j<0||i>=stride-1||j>=B-S)return land.height(1404+x,-94+z)-10.8
     const k=i+j*stride,f=u-i,g=v-j
     return f+g<=1?bed[k]*(1-f-g)+bed[k+1]*f+bed[k+stride]*g
       :bed[k+stride+1]*(f+g-1)+bed[k+1]*(1-g)+bed[k+stride]*(1-f)
   }
   const shade=(x,side)=>.04+.96*clamp(((side<0?mouth+.8:51)-x)/2.2)
   const rockwork=batch()
   for(const [s,from,to] of [[1,-54,0],[1,0,63],[-1,0,63]]){
     const n=(to-from)*2
     for(let i=0;i<n;i++){
       const x=from+.5*i,y=x+.5,tint=shade(x,s)
       for(const k of [-1,1]){
         const A=(p,o,h)=>at(p,s,k*o,h)
         ground.plane(A(x,0,-.12),A(y,0,-.12),A(y,1.08,-.12),A(x,1.08,-.12),grey,rand(.75,1)*tint)
         ground.plane(A(x,1.08,-.12),A(y,1.08,-.12),A(y,1.72,-.82),A(x,1.72,-.82),grey,tint)
         // The toe of the embankment follows the valley. Bury its outer
         // edge below the terrain instead of leaving a vertical plinth.
         const toe=p=>{
           const [a,b,c]=A(p,2.86,-.84)
           return [a,min(b,gh(a,c)-.3),c]
         }
         ground.plane(A(x,1.72,-.82),A(y,1.72,-.82),toe(y),toe(x),0x766753,rand(.77,1.08))
         const left=A(x,.36,0),right=A(y,.36,0)
         metal.plane(A(x,.33,.01),A(y,.33,.01),A(y,.39,.01),A(x,.39,.01),0xada799,tint)
         metal.plane(left,right,A(y,.36,-.07),A(x,.36,-.07),dark)
       }
       if(x>0&&x<6&&s<0)continue
       const [a,b,c,,d]=track(x,s)
       metal.box(a,b-.088,c,.126,.078,1.64,0x443631,-Math.atan(d))
     }
   }
   yield
   // Closed end of the shared track, clear of the stopped locomotive.
   metal.box(-45,.68,0,.3,.26,1.83,0x614737)
   for(const z of [-.55,.55]){
     metal.box(-45,.33,z,.2,.81,.18,dark)
     metal.branch([-45.98,-.14,z],[-45,.69,z],.13,dark,.12,5)
   }
   ground.finish('山腰 · 两段路基');metal.finish('会合处 · 线路示意')
   // Low, pale station house on the shared leg, to the left in the
   // textbook photograph. Keep the train silhouettes dark against it.
   // Pale masonry in the old photograph, its wings stepping down either
   // side. No name board or plan is inferred from that small silhouette.
   homes.box(-26,-1.07,-4.18,37,2.53,5.22,0x6b6257)
   homes.box(-26,.237,-4.18,37.2,.11,5.29,0x817e71)
   for(let i=0;i<72;i++)homes.box(-44.24+i*.514,.242,-1.53,.49,.086,.099,rand()<.4?0xb8ac94:0x9c9080)
   // Toned stone joints keep the forecourt legible at the turnout.
   for(let i=0;i<23;i++){
     const x=-43.88+1.625*i
     homes.box(x,.294,-4.18,.025,.009,5.26,0x6f685a)
   }
   for(let i=0;i<6;i++)homes.box(-26,.294,-1.82-.94*i,37.18,.009,.034,0x736856)
   for(let i=0;i<9;i++)for(let j=0;j<4;j++)
     homes.box(-7.46,.005-.218*j,-6.59+.57*i+.183*(j%2),.137,.207,.547,(i+j)%3?0x756e63:0x696258)
   const brick=0x755642,plaster=0xc4b9a0
   for(const [x,w,h] of [[-35,6,2.49],[-27,9,3.07],[-19,6,2.49]]){
     const z=-4.31,Y=h+.285,peak=Y+1.29
     homes.box(x,h/2+.284,z,w,h,3.65,plaster)
     homes.box(x,.53,z,w+.055,.456,3.734,0x857563)
     homes.box(x,Y-.22,z,w+.09,.21,3.742,brick)
     homes.box(x,Y-.344,z,w+.127,.042,3.747,light)
     for(const i of [-1,1]){
       const end=x+i*(w*.5+.32)
       homes.plane([end,peak,z],[2*x-end,peak,z],[2*x-end,Y,z+2.19*i],[end,Y,z+2.19*i],roof)
       homes.plane([x+i*w/2,Y,z-1.82],[x+i*w/2,Y,z+1.82],[x+i*w/2,peak,z],[x+i*w/2,peak,z],plaster)
       homes.box(x,Y-.024,z+2.19*i,w+.7,.102,.111,0x574839)
       homes.box(x+i*(w/2-.099),.285+h*.5,z+1.846,.19,h,.109,brick)
       for(let u=.13;u<w+.6;u+=.35)
         homes.branch([x-w*.5-.32+u,peak,z],[x-w*.5-.32+u,Y,z+2.2*i],.021,0x68655e,.028,4)
       const e=x+i*(.5*w+.028)
       homes.box(e,Y+.346,z,.065,.43,.292,dark)
       for(const k of [-1,1])homes.branch([e,peak,z],[e,Y,z+2.09*k],.073,brick,.087,4)
     }
     homes.box(x,peak,z,w+.68,.111,.142,0x746961)
     homes.box(x-w*.32,peak-.22,z-.44,.36,1.63,.41,brick)
     homes.box(x-w*.32,peak+.579,z-.44,.47,.133,.51,0xa37c5e)
     const N=w===9?5:3
     for(let j=0;j<N;j++){
       const a=x+w*((j+.5)/N-.5),door=j===(N-1)/2
       const H=door?h-.58:h-.998,b=door?.305:.73,c=b+H/2
       homes.box(a,c,-2.467,1.158,H+.187,.124,brick)
       homes.box(a,c,-2.391,.97,H,.068,0x283237)
       homes.box(a,c+H*.241,-2.337,1.005,.065,.045,0x9d845f)
       homes.box(a,c,-2.337,.051,H,.045,0x967655)
       homes.box(a,b+H+.092,-2.368,1.24,.127,.146,0xa18d78)
       homes.box(a,b-.078,-2.368,1.215,.096,.212,light)
       if(door){
         homes.box(a,b+.342,-2.382,.91,.674,.091,0x63483a)
         homes.box(a,.341,-2.199,1.37,.115,.462,grey)
       }
     }
   }
   const offset=x=>x< -10?-7.43:-2.85
   for(let i=0;i<9;i++){
     const x=-45+i*11,[,y,z]=track(x,-1)
     homes.box(x,y+.18,z+offset(x),.114,7.7,.114,0x574639)
     homes.box(x,y+3.55,z+offset(x),.1,.1,1.13,dark)
     if(i===8)break
     const [,b,c]=track(x+11,-1)
     for(const a of [-.4,.4])homes.cord(Array.from({length:7},(_,j)=>[x+11*j/6,3.64+y+(b-y)*j/6-.36*sin(PI*j/6),z+offset(x)+(c-z+offset(x+11)-offset(x))*j/6+a]),.017,dark,.017,3)
   }
   homes.finish('旧影 · 屋舍与线杆')
   yield
   const flank=batch(),sky=batch()
   // Paint the two original terrain tiles in situ. Their existing shadow
   // and depth passes stay intact even where the surface is nearly vertical.
   const patch=(land.terrain?.children||[]).filter(o=>{
     const p=o.geometry.attributes.position
     return p.getZ(0)===-200&&(p.getX(0)===1200||p.getX(0)===1400)
   })
   if(patch.length){
     const paint=patch[0].material,rock=paint.clone()
     rock.onBeforeCompile=s=>{
       paint.onBeforeCompile(s)
       // The tiles and the smaller outcrops share the same brush marks.
       s.vertexShader=s.vertexShader.replace('ridgeP = position;','ridgeP = (modelMatrix * vec4(position,1.)).xyz;')
       s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>',`
         vec3 d=ridgeP-vec3(1404.,10.8,-94.);
         float reveal=(1.-smoothstep(53.,74.,abs(d.x)))*(1.-smoothstep(37.,61.,abs(d.z)));
         if(reveal>0.){
           vec2 p=vec2(d.x+.41*d.z,d.y-.77*d.z-.2*d.x);
           float brush=stain(.079*p);
           float m=stain(.6*p)+.42*stain(p*1.17);
           float grit=stain(3.9*p+1.52*m);
           float stone=stain(vec2(.65,2.92)*p+.76*grit+1.15*m);
           float up=.31*pow(max(0.,d.x),2.)/(9.+max(0.,d.x));
           float away=min(abs(d.z+up),abs(d.z-up+.019*pow(clamp(d.x-33.,0.,22.),2.)));
           vec3 band=mix(vec3(.037,.068,.069),vec3(.19,.171,.138),brush);
           band=mix(band,vec3(.254,.223,.169),1.-smoothstep(1.,8.+4.*brush,away));
           band*=.47+.52*m+.28*stone+.18*grit;
           band+=vec3(.084,.076,.061)*smoothstep(.8,1.08,stone+.24*grit);
           diffuseColor.rgb=mix(diffuseColor.rgb,band,reveal);
         }
         #include <alphamap_fragment>
       `)
     }
     for(const o of patch)o.material=rock
   }
   // The facade is a scale cue, not a record of the original stonework.
   // Keep the bore tangential to the line and the liner deep enough to
   // meet the mountain. Only the return branch has a dressed arch.
   const liner=batch(),stone=0x8c826c,edge=0xb6a88e
   const slope=track(mouth,-1)[4]
   const arch=(x,o,h)=>at(mouth+x-o*slope/sqrt(1+slope*slope),-1,o,h)
   const ring=(x,r,t)=>arch(x,r*cos(t),1.59+r*sin(t))
   const square=(x,w,h,t)=>arch(x,w*cos(t),h)
   const quarry=ShanBrush(T,root,930).rand
   const rise=4.16,Ri=1.43,Ro=1.95
   for(let i=0;i<17;i++){
     const a=i*PI/17,b=(i+1)*PI/17
     liner.plane(ring(0,Ri,a),ring(0,Ri,b),ring(11,Ri,b),ring(11,Ri,a),0x181c1b)
     liner.plane(ring(0,Ro,a),ring(0,Ro,b),square(0,Ro,rise,b),square(0,Ro,rise,a),stone)
     const t=i===8?-.22:-.145
     liner.plane(ring(t,Ri,a),ring(t,Ri,b),ring(t,Ro,b),ring(t,Ro,a),edge,quarry(.66,1.04))
     for(const r of [Ri,Ro])
       liner.plane(ring(t,r,a),ring(t,r,b),ring(.01,r,b),ring(.01,r,a),0x73695a)
   }
   for(const k of [-1,1]){
     const wall=(x,o,h)=>arch(x,k*o,h)
     const face=(x,o,p,y,h,c)=>liner.plane(wall(x,o,y),wall(x,p,y),wall(x,p,h),wall(x,o,h),c)
     const cheek=(x,r,o,y,h,c)=>liner.plane(wall(x,o,y),wall(r,o,y),wall(r,o,h),wall(x,o,h),c)
     cheek(-.14,11,Ri,-.6,1.59,0x232322)
     face(0,Ri,Ro,-1.85,1.59,stone)
     face(0,Ro,3.03,-2.35,rise,stone)
     cheek(0,2,3.03,-2.35,rise,stone)
     for(let i=0;i<7;i++){
       const h=1.59-i*.371
       face(-.143,Ri,Ro,h-.37,h,i%2?0x9b937c:edge)
       cheek(-.143,.01,Ro,h-.37,h,stone)
     }
     // Splayed retaining walls tie the masonry into the cutting.
     const a=wall(-.035,2.48,3.58),b=wall(-2.9,3.4,.41)
     const c=wall(-.035,3.11,3.58),d=wall(-2.9,4.03,.41)
     for(const [p,q] of [[a,b],[c,d],[b,d],[a,c]]){
       liner.plane(p,q,[q[0],-1,q[2]],[p[0],-1,p[2]],0x766c59)
     }
     liner.plane(a,b,d,c,edge)
   }
   liner.box(...arch(.09,0,rise),.72,.18,6.43,edge,-Math.atan(slope))
   liner.box(...arch(.08,0,rise-.16),.59,.15,6.24,0x675d50,-Math.atan(slope))
   // Depth-darkened reveal, with a back well inside the cut. It conceals
   // the coarse terrain triangles beyond without a train visibility jump.
   liner.plane(arch(4.2,-1.55,-.2),arch(4.2,1.55,-.2),arch(4.2,1.55,3.1),arch(4.2,-1.55,3.1),0x10191a)
   const gate=liner.finish('折返入山 · 洞门示意')
   yield
   const ramp=land.ramp
   // Cross-sections of rock, with the outer toe sunk into the rendered
   // ground and the inner lip held clear of the rolling stock.
   const foot=(p,weight)=>{
     const h=gh(p[0],p[2])-.4
     p[1]+=weight*(min(h,p[1])-p[1])
     return p
   }
   const bluff=(o,v)=>{
     const l=abs(o),rough=n(o*.37,v*7)
     const d=.2+v*15-ramp(2.9,9,l)*(5.63+3.3*rough)*(1-v)
     const h=(3.97+8.53*v+(2.1*rough+2.2*n(o*.73,d*.66))*ramp(0,.62,v))
     const shell=ramp(2.65+1.2*v,10.3+1.3*rough,l)
     return foot(arch(d,o,h*(1-shell)-1.41*shell),max(ramp(7,10,l),ramp(.67,1,v)))
   }
   rockwork.cloth(30,18,(u,v)=>bluff((u-.5)*24,v),0x6a6656)
   for(const k of [-1,1]){
     // Grade the front edge down to the valley beside the wing walls.
     rockwork.cloth(12,6,(u,v)=>{
       const o=k*(2.4+9.6*u),p=bluff(o,0)
       const toe=foot([p[0]-v*(3.2+1.4*n(o,v*4)),p[1],p[2]+v*o*.41],1)
       toe[1]=p[1]+(toe[1]-p[1])*v
       return toe
     },0x6a6656)
   }
   // Downhill, only the nearer spur hides the last part of the curve.
   // The back slope and ledge meet in shadow beyond the visible bend.
   const bank=(x,v,k)=>{
     const cover=ramp(48.4,52.4,x),rough=n(x*.61,v*6)
     const reach=k>0?ramp(36.3,49,x):ramp(43,53,x)
     const w=1.36+v*(k>0?15.1:9.7)+v*rough*1.82
     const o=k*w-(k>0?4.16*cover*(1-v):0)
     const h=reach*((k>0?9:8.5)+1.73*rough+2.3*n(x*.243,v*4))
     const crest=clamp(min(.82+v*1.16,(1-v)*1.33))
     const p=at(x,1,o,h*crest-1.37)
     if(k>0&&x>47&&v<.28)p[1]=max(p[1],at(x,1,o,3.41)[1])
     return foot(p,max(1-reach,ramp(.63,.95,v),ramp(55,60,x)))
   }
   for(const k of [-1,1]){
     rockwork.cloth(30,17,(u,v)=>bank(36+24*u,v,k),0x6a6656)
     rockwork.cloth(30,3,(u,v)=>{
       const x=36+24*u,p=bank(x,0,k),o=k*1.61
       const q=foot(at(x,1,o,-1.14),1)
       if(k>0&&x>47&&v<1){
         p[1]=max(p[1],at(x,1,0,3.13)[1])
         return [p[0],p[1]+(at(x,1,0,3.13)[1]-p[1])*v*1.5,p[2]+(q[2]-p[2])*v*1.5]
       }
       return p.map((a,i)=>a+(q[i]-a)*v)
     },0x615848)
   }
   const crags=rockwork.finish('沟口与山肩',root,patch[0]?.material)
   crags.receiveShadow=crags.castShadow=true
   // Existing camera clearance hook. Query only when the eye crosses the
   // added relief, in its own frame even when two views share the model.
   const rockFaces=[crags,gate].map(o=>new T.Mesh(o.geometry,o.material))
   const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
   let height
   function clearance(x,z){
     if(x<33||x>63||abs(z)>27)return
     const p=ray.ray.origin
     if(x===p.x&&z===p.z)return height
     p.set(x,42,z)
     const hit=ray.intersectObjects(rockFaces,false)[0]
     height=hit?max(gh(x,z),hit.point.y):undefined
     return height
   }
   // Slender, uneven silhouettes and sparse wind-brushed scrub. Avoid a
   // curtain of regularly scattered spherical boulders above the station.
   for(let i=0;i<780;i++){
     if(i%90===0)yield
     const x=rand(-57,57),z=rand(-41,33)
     const y=gh(x,z),gap=min(abs(z-track(x,1)[2]),abs(z-track(x,-1)[2]))
     if(gap<3.24||z<1&&z>-9&&x<1||y>29)continue
     const slope=abs(gh(x,z-.8)-gh(x,z+.8))+abs(gh(x+.8,z)-gh(x-.8,z))
     const rough=clamp(.53+.5*n(x*.14,z*.12)+.2*n(x*.7,z*.35))
     if(rand()<rough*.56){
       const r=rand(.22,1.15)
       flank.oval(x,y-.25*r,z,r,rand(.45,.95)*r,.63*r,rand()<.5?0x6c6155:0x7a725f,6,rand(-.4,.4))
     }
     if(rough<.32||slope>2.67||rand()>.7)continue
     const pine=rand()<.16&&z<14&&gap>6
     plant(x,y,z,pine?rand(2.6,5.4):rand(.42,1.91))
   }
   // Root the smaller trees directly on vertices of the added slopes.
   for(const [i,j,h] of [[-6,4,2.3],[5,5,2.1],[6,6,3.9],[1,8,1.6],[9,4,1.4],[8,7,1.7],[-8,6,3.1],[-7,9,1.8]])
     plant(...bluff(.8*i,j/18),h)
   for(const [i,j,k,h] of [[12,5,1,1.2],[15,3,1,3.5],[13,3,1,1.8],[19,8,1,2.3],[22,6,1,2.8],[15,7,-1,1.9],[20,3,-1,3.5],[17,5,-1,2.1],[17,10,1,1.6]])
     plant(...bank(36+.8*i,j/17,k),h)
   function plant(x,y,z,h){
     const pine=h>2.5
     const tx=x+rand(-.35,.35),tz=z+rand(-.16,.16)
     flank.branch([x,y-.16,z],[tx,y+h,tz],.022*h,0x393629,.016,4)
     const c=rand()<.6?0x30443a:0x48553b
     const arms=pine?7:4
     for(let j=0;j<arms;j++){
       const a=j*2.399+x,r=(.1+.22*j/arms)*h,base=.96-(j/arms)*.53
       const stem=[x+(tx-x)*base,y+h*base,z+(tz-z)*base]
       const end=[stem[0]+r*cos(a),stem[1]+r*.48,stem[2]+r*sin(a)]
       flank.branch(stem,end,.013*h,0x463e31,.012,3)
       for(let k=0;k<3;k++){
         const b=a+rand(-1.93,1.93),size=(pine?.12:.22)*h*rand(.46,1.18)
         const v=[end[0]+cos(b)*size*.6,end[1]+size*rand(-.18,.2),end[2]+sin(b)*size*.6]
         sky.oval(...v,size,size*rand(.51,.79),size*.78,k===0?0x5b6242:c,5,rand(-.56,.56))
       }
     }
   }
   yield
   flank.finish('山岩与松干');yield
   sky.finish('青烟之外');yield
   const cars=[],rods=[]
   for(let j=-2;j<=2;j++){
     yield
     const power=abs(j)===2,dir=j<0?-1:1
     const car=group(root,power?'蒸汽机车 · 剪影':'车厢'),q=batch()
     const l=6.34
     q.box(0,.69,0,l,.24,1.34,dark)
     q.box(0,.545,0,6.04,.19,1.01,0x1a1d1d)
     q.box(0,.61,0,6.94,.14,.18,0x231e19)
     if(power){
       const rod=batch()
       for(const k of [-1,1]){
         rod.box(-.095,.335,.575*k,4.29,.088,.06,0x877967)
         for(let i=0;i<4;i++)rod.box(-2.24+i*1.43,.335,.575*k,.163,.163,.09,0x535454)
       }
       rods.push(rod.finish('连杆',car))
       q.branch([-1.35*dir,1.27,0],[2.85*dir,1.27,0],.55,dark,.55,16)
       q.rings([[2.23*dir,1.63,0,.22],[2.23*dir,2.27,0,.15],[2.23*dir,2.48,0,.26]],dark,12)
       q.oval(.19,1.78,0,.27,.34,.27,dark)
       q.branch([2.85*dir,1.27,0],[2.88*dir,1.27,0],.55,0x363936,.01,16)
       q.branch([2.88*dir,1.27,0],[2.96*dir,1.27,0],.37,dark,.001,12)
       q.box(2.72*dir,1.92,0,.22,.24,.24,roof)
       q.box(2.84*dir,1.92,0,.026,.145,.145,0xdfbc81)
       q.box(-1.97*dir,1.44,0,2.04,1.46,1.36,dark)
       q.box(-1.94*dir,2.21,0,2.22,.18,1.62,roof)
       q.box(-1.76*dir,1.68,0,.76,.55,1.393,0xb39367)
     }else{
       q.box(0,1.38,0,5.98,1.45,1.39,0x51382a)
       q.box(0,2.17,0,6.3,.18,1.58,roof)
       q.box(0,2.28,0,5.83,.17,1.02,grey)
       for(let i=0;i<8;i++)q.box(-2.45+i*.7,1.68,0,.46,.59,1.413,i%3===1?0x7c7460:0xb6a17a)
     }
     for(let i=0;i<4;i++){
       const x=power?-2.24+i*1.43:[-2.22,-1.44,1.44,2.22][i]
       q.branch([x,.335,-.53],[x,.335,.53],.096,0x262725,.096,8)
       for(const k of [-1,1]){
         q.branch([x,.335,k*.3],[x,.335,k*.47],.33,0x191f23,.33,12)
         q.branch([x,.335,k*.47],[x,.335,k*.475],.33,0x4c4c43,.286,12)
         q.branch([x,.335,k*.475],[x,.335,k*.48],.286,0x191f23,.026,12)
         q.branch([x,.335,k*.53],[x,.335,k*.54],.096,0x655b4d,.001,8)
       }
     }
     const body=q.finish(car.name,car)
     body.material=body.material.clone()
     cars.push({car,body})
   }
   // Soft, porous opacity sampled once. Each wisp starts at the position
   // of its chimney at emission, even when the train is reversing.
   const N=96,pixels=new Uint8Array(N*N*4)
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){
     const x=(i+.5)/N*2-1,y=(j+.5)/N*2-1
     const v=n(x*3,y*3)+.55*n(x*6,y*6)+.24*n(x*11,y*11)
     const k=clamp(1-sqrt(x*x+y*y)+.21*v)
     const index=(i+j*N)*4
     pixels[index]=pixels[index+1]=pixels[index+2]=255
     pixels[index+3]=Math.round(255*k*k*(3-2*k)*clamp(2.7*(1-x*x-y*y)))
   }
   const plume=new T.DataTexture(pixels,N,N,T.RGBAFormat)
   plume.magFilter=T.LinearFilter;plume.minFilter=T.LinearMipmapLinearFilter;plume.generateMipmaps=true;plume.needsUpdate=true
   const puffs=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:plume,color:0xfff6e3,transparent:true,depthWrite:false,opacity:.276,side:T.DoubleSide}),64)
   puffs.name='蒸汽与山岚';puffs.frustumCulled=false;puffs.userData.noTouch=true;root.add(puffs)
   const m=new T.Object3D()
   function update(time,dt,near,camera){
     const {x,side}=run(time)
     for(let j=-2;j<=2;j++){
       const u=x+j*6.58,[,y,z,s,d]=track(u,side),{car:c,body}=cars[j+2]
       c.visible=u<60
       body.material.color.setScalar(shade(u,side))
       if(abs(j)===2){
         const theta=u/.33
         rods[j<0?0:1].position.set(.175*sin(theta),.175*cos(theta),0)
       }
       c.position.set(u,y,z)
       c.rotation.set(0,-atan2(d,1),-atan2(s*.047,sqrt(1+d*d)),'YXZ')
     }
     for(let i=0;i<64;i++){
       const k=i<32?-1:1,a=(time*.39+(i%32)/32)%1
       const prev=run(time-a/.39),cx=prev.x+k*15.39,[,h,z]=track(cx,prev.side)
       const daylight=clamp(((prev.side<0?mouth:51)-cx)/1.6)
       const r=(.47+2.83*a)*(.87+.17*sin(i*.88))*(1-a*a*a)*daylight*(k===-prev.side?1:.65)
       m.position.set(cx+a*(.54+1.32*sin(i*21)),h+2.43+8.5*a+sin(i*17)*a*1.06,z+1.54*a*cos(i*61))
       if(camera){m.quaternion.copy(camera.quaternion);m.rotateZ(PI*.3*sin(i*7.1)+a*.75)}
       m.scale.set(1.25*r,1.13*r,r);m.updateMatrix()
       puffs.setMatrixAt(i,m.matrix)
     }
     puffs.instanceMatrix.needsUpdate=true
   }
   update(0)
   return {update,clearance,blocks:[[-40,-14,-6.5,-2]]}
 }
 return {create,run,track}
})()
