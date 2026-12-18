// A second reach runs closer to the viewer. One boat will be no larger
// than a single brushstroke in the distance, yet retain its moving crew
// at the waterline. Not a reconstruction of any excavated hull.
window.ShanWaterways=function(T,scene,land){
 'use strict'
 const {max,min,cos,sin,PI,hypot,abs}=Math,{ramp}=land
 const fleet=[],tau=PI*2,pair=[-1,1]
 const bark=0x452a1e,oak=0x93542d,earth=0xd28e4a,ochre=0xb97234,red=0xbb2b19,
   iron=0x22232a,ink=0x0b2d37,cream=0xffe3af,flax=0xdfbe87,brass=0xfabc44,white=0xe6e1cd
 const {batch,group,rand,any}=ShanBrush(T,scene,373961)
 // Lay the loaded brush just beneath the broken highlights. Neither wash
 // belongs to the solid hull or its reflected silhouette.
 const wash=()=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
 const wakeInk=wash(),glaze=wash()
 function wake(root,L,W,tied){
   const f=batch(),shadow=batch()
   for(const s of pair){
     // A still boat disturbs the water on both sides. A moving bow parts
     // the water ahead of the shoulder and leaves a widening wake.
     for(let i=0;i<13;i++){
       const start=i?rand(.02,.85):.02,span=i?rand(.095,.26):.61
       const offset=i?rand(.01,.4):0
       const line=(u,v)=>{
         const t=start+span*u
         const flare=tied?.43*(1-(t*1.86-1)**4)+.12:.07+.4*(1-(1-min(t*3,1))**3)+t*(.74+offset)
         return [(.49-(tied?.93:1.64)*t)*L,.024,
           s*W*(flare+offset+.037*sin(12*t)+sin(PI*u)*.088*v)]
       }
       f.cloth(i?4:11,1,line,cream)
       if(i<4)shadow.cloth(7,1,(u,v)=>line(u,-1.74*v),0x1f3834)
     }
     for(let i=0;i<10;i++){
       const start=rand(-.69,.36),span=rand(.07,.34),d=rand(.32,1.04)
       shadow.cloth(4,1,(u,v)=>[(start+span*u)*L,.019,s*W*(d+.041*sin(6*u)+.11*v*sin(PI*u))],i%4?0x33271e:0xb78852)
     }
   }
   const marks=f.finish('船痕',root,wakeInk),under=shadow.finish('影碎',marks,glaze)
   for(const q of [marks,under])q.layers.set(3)
   marks.renderOrder=2;under.renderOrder=1
   return marks
 }
 function skiff(g,L,W,H,c){
   const f=batch()
   function plank(s,t,h){
     const u=t*2-1
     return [L*.5*u*(.89+.11*h),H*(h+.69*u**6+.14*u**5),s*W*.49*(1-.918*u**4)*(.73+.28*h)]
   }
   for(const s of pair){
     for(let j=0;j<5;j++)f.cloth(22,1,(u,v)=>plank(s,u,(j+v)/4-.25),j===4?c:j%2?bark:oak)
     f.cord(Array.from({length:25},(_,i)=>plank(s,i/24,1.02)),.065,bark)
     f.cord(Array.from({length:25},(_,i)=>plank(s,i/24,.935)),.03,earth)
   }
   f.cloth(23,1,(u,v)=>plank(v*2-1,u,.71),0x765337)
   for(let j=2;j<=14;j++){
     const q=j/16
     f.branch(plank(1,q,.72),plank(-1,q,.72),.029,bark)
   }
   for(const i of [0,1]){
     f.plane(plank(-1,i,0),plank(1,i,0),plank(1,i,1),plank(-1,i,1),c)
   }
   f.finish('木舟',g)
 }
 function sailor(g,x,y,z,cloth,facing,sitting=false,style='boat'){
   const man=group(g,'船家',x,y,z),h=batch()
   const a=sitting?.24:.69
   h.rings([[0,.03,0,.24,.18],[0,.15,0,.21,.18],[0,a+.17,0,.166,.14],
     [.043,a+.48,0,.18,.204],[.09,a+.58,0,.089,.155],[.1,a+.61,0,.051,.091]],cloth,9)
   h.oval(.117,a+.75,0,.12,.159,.114,0xd4905d,9,.155)
   h.oval(.079,a+.824,0,.141,.111,.117,iron,9)
   h.rings([[0,a+.105,0,.19,.161],[.012,a+.155,0,.188,.154]],bark,11)
   if(style==='boat'){
     h.rings([[.096,a+.79,0,.325],[.084,a+.91,0,.118],[.084,a+.985,0,.01]],flax,14)
     h.rings([[.096,a+.775,0,.326],[.096,a+.807,0,.328]],bark,14)
   }else h.oval(.03,a+.948,0,.066,.07,.08,iron,9)
   for(const s of pair){
     h.oval(.221,a+.753,.043*s,.014,.012,.017,ink,5)
     const elbow=[.171,a+.306,s*.222],wrist=[.45,a+.436+s*.14,.05*s]
     h.branch([.055,a+.49,.141*s],elbow,.113,cloth,.102)
     h.branch(elbow,wrist,.11,cloth,.064)
     h.oval(...wrist,.068,.053,.055,0xbd7342,7)
     if(sitting)h.oval(.158,.156,s*.083,.251,.144,.139,cloth,9)
   }
   h.finish('衣褶',man);man.rotation.y=facing
   return man
 }
 // Shore-local +Z is out into the water, +X along the bank.
 function wharf(work,x,z,angle,hull,boatman,L,W){
   const cargo=work==='cargo',root=group(scene,cargo?'货埠':'晒网滩',x,0,z)
   const c=cos(angle),s=sin(angle),top=.84,off=6.98+.5*W,beam=cargo?5.36:4.31
   root.rotation.y=angle
   const ash=0x473328,hemp=0xc99151,reeds=0x80753f,pine=0x395e56
   const {rand,any,batch,tween}=ShanBrush(T,root,cargo?11897:11811)
   root.userData.access=cargo?'wharf':'nets'
   const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
   const jetty=batch(),far=batch(),tide=batch()
   // The piles, reeds and wet stones sit on the same bank as the walker.
   // Use the local shoreline, not a continuous strip across the water.
   const ground=(u,v)=>land.height(x+c*u+s*v,z-s*u+c*v)
   function waterline(u){
     let a=-6,b=5
     for(let i=0;i<7;i++){
       const v=(a+b)/2
       if(ground(u,v)>0)a=v;else b=v
     }
     return b
   }
   for(const side of pair){
     for(let i=0;i<10;i++){
       const u=side*(1.96+i*.687),v=waterline(u)+rand(-.22,.39)
       const size=rand(.25,.72)
       jetty.oval(u,.027,v,size,.46*size,.71*size,any([0x84735a,0x655b47,0x635c4e]),5)
       for(let j=0;j<5;j++){
         const w=rand(.38,1.28),du=rand(-.62,.42),dv=rand(.08,.48)
         jetty.cloth(2,1,(r,k)=>[u+.13*k*(1-r)+du*r*r,-.09+w*r,v+r*dv],j%2?reeds:pine)
       }
       const start=rand(.14,1.42)
       tide.cloth(7,1,(r,k)=>[u+side*(2.7*r-.67),.031,v+start+.16*sin(5*r)+.12*k*sin(PI*r)],i%3?ink:cream)
     }
   }
   // Low timber landing, with the water visible between the planks.
   for(const side of pair){
     jetty.box(0,top-.275,4.86+side*1.34,beam*2,.24,.23,bark)
     jetty.box(side*.96,top-.246,1.29,.169,.211,4.36,ash)
   }
   for(let i=0;i<29;i++){
     const v=i<15?-.749+i*.266:3.245+(i-15)*.25
     const d=i<15?.254:.241
     jetty.box(0,top-.069,v,(i<15?2.43:beam*2)+rand(-.03,.05),.138,d,
       any([0x925b36,0x875334,0x975c39,0x95613b]))
   }
   const posts=[]
   for(const side of pair){
     for(const v of [1.33,3.25,6.43]){
       const face=v>2?beam-.14:1.09
       posts.push([side*face,v])
       if(v>2)posts.push([side*1.92,v])
     }
   }
   for(const [u,v] of posts){
     const h=top+rand(.26,.44)
     jetty.branch([u,-1,v],[u,h,v],.126,ash,.106,7)
     jetty.oval(u,h,v,.111,.021,.111,hemp,6)
     for(let i=0;i<3;i++){
       const a=rand(-PI,PI),w=rand(.166,.65)
       tide.cloth(6,1,(r,k)=>{
         const q=a+4*r,R=w+.054*k*sin(PI*r)
         return [u+R*cos(q),.025,v+R*sin(q)]
       },i?cream:ink)
     }
   }
   const ripples=tide.finish('桩下涟漪',root,glaze)
   ripples.layers.set(3);ripples.userData.noTouch=true
   const coat=cargo?0xb24723:0x2d6570
   const support=cargo?[-5.07,-1.62]:[-4.06,-1.24]
   if(cargo){
     // A patched oilcloth roof follows the curve of three bamboo battens.
     for(const u of support)for(const v of [3.42,5.68]){
       jetty.branch([u,top,v],[u,3.35,v],.085,bark,.054)
       jetty.branch([u,2.7,v],[u+(u<-3?.47:-.47),3.216,v],.04,oak)
     }
     for(let j=0;j<6;j++)jetty.cloth(5,6,(a,b)=>{
       const u=(j+a)/6
       return [-5.44+4.13*u,3.142+.716*sin(PI*b)-.119*sin(PI*u)+.057*cos(PI*2*a),3.016+3.12*b]
     },j===2?0xd8af67:coat)
     jetty.cord([[.86,.62,3.32],[.83,4.85,3.34]],.062,ash,.041)
     jetty.cloth(13,1,(u,v)=>[.85+1.61*u,4.816-.598*v+.114*sin(u*6),3.34+.164*sin(u*9)],red)
   }else{
     for(const u of support)jetty.branch([u,top,3.629],[u,3.42,3.62],.062,ash,.041)
     jetty.branch([-4.26,3.24,3.62],[-1.02,3.24,3.62],.052,hemp,.036)
     // At a distance the web and its weighted hem read as one folded wash.
     far.cloth(12,3,(u,v)=>[-4+2.704*u,3.22-v*(1.34+.29*sin(PI*u)),3.629+.055*sin(34*u)],pine)
   }
   // Silhouettes share one draw call. The figures, knots and mesh under
   // the awning are built only after the eye comes down to this bank.
   for(const [u,v,color] of [[1.64,5.77,coat],[-2.01,4.58,ink],[.22,2.28,ochre]]){
     far.rings([[u,top,v,.31],[u,top+.86,v,.207],[u,top+1.38,v,.236]],color,6)
     far.oval(u,top+1.5,v,.171,.194,.15,0xbf7746,5)
     far.rings([[u,top+1.57,v,.395],[u,top+1.83,v,.018]],flax,7)
   }
   if(cargo)for(let j=0;j<6;j++)far.box(2.48+.67*(j%3),top+.277+.54*(j>2),4.2,.61,.54,.785,j%2?oak:hemp)
   jetty.finish('木排与桥桩',root)
   const sketch=far.finish('岸上点景',root)
   let people
   function floor(X,Z){
     const u=(X-x)*c-(Z-z)*s,v=(X-x)*s+(Z-z)*c
     if(v<-.88||v>6.62||abs(u)>(v<3.12?1.21:beam))return
     return max(top,land.height(X,Z))
   }
   function update(t,a,dist,span){
     // Magnify about the shore joint. The bow stays tied to the same post
     // throughout the zoom and is back at its metric position before landing.
     root.scale.copy(a.root.scale)
     const extra=off*(root.scale.x-1)
     a.root.position.x+=s*extra;a.root.position.z+=c*extra
     const near=span<85&&dist<76
     sketch.visible=boatman.visible=!near
     if(near&&!people)people=build()
     if(people)people.tick(t,near)
   }
   function hillside(parent){
     const plants=batch(),trail=batch()
     // Footpaths follow the *rendered* triangle, even on the outer terraces
     // whose mesh is less dense than the survey.
     const grid=3.125
     function surface(u,v){
       const U=x+c*u+s*v,V=z-s*u+c*v
       const X=grid*Math.floor(U/grid),Z=grid*Math.floor(V/grid)
       const a=(U-X)/grid,b=(V-Z)/grid,H=land.height
       const p=H(X+grid,Z),q=H(X,Z+grid)
       return a+b<1?(1-a-b)*H(X,Z)+a*p+b*q:
         (a+b-1)*H(X+grid,Z+grid)+(1-b)*p+(1-a)*q
     }
     const bend=v=>(cargo?-1:1)*(.062*v*v+.42*sin(v*.616))
     const road=(a,b)=>{
       const v=-a*17,u=b*(.74+.094*sin(26*a))+bend(v)
       return [u,surface(u,v)+.068,v]
     }
     trail.cloth(55,7,(a,b)=>road(a,b*2-1),cargo?0xb19269:0xc39868,
       (a,b)=>rand(.81,1.05)-.15*(2*b-1)**6)
     // Worn footfalls rather than a straight retaining wall.
     for(let j=0;j<19;j++){
       const v=-.83-j*.43,u=bend(v),y=surface(u,v)
       const w=rand(.48,.709),h=rand(.063,.127)
       trail.oval(u,y+.044,v,w,h,.347,any([0x9d7957,0xae8e65,0x8c765e]),7)
     }
     for(let j=0;j<107;j++){
       const v=rand(-13,.014),u=rand(-14,14)
       if(abs(u-bend(v))<1)continue
       const y=surface(u,v),color=any([0x827237,0x9f873f,0x64713d,0x907439])
       if(j%5===0)plants.oval(u,y-.035,v,.39,.25,.329,0x7a6957,6)
       for(let i=0;i<7;i++){
         const dx=rand(-.39,.39),dz=rand(-.25,.25),len=rand(.21,.67)
         plants.cloth(2,1,(a,b)=>[u+dx*a*a+.089*b*(1-a),y-.138+len*a,v+dz*a],color)
       }
     }
     // A brief grove either side of the path opens a window on the river.
     // The long leaves have real midribs and taper in two different planes.
     function willow(u,v,size){
       const y=surface(u,v)
       const P=(a,b,d)=>[u+a*size,y+b*size,v+d*size]
       const trunk=[P(0,-.51,0),P(.41,1.16,.14),P(.145,2.48,.61),P(-.28,3.38,.798)]
       plants.cord(trunk,.279,ash,.148,8)
       for(let j=0;j<8;j++){
         const a=2.4*j,start=trunk[2+j%2],r=rand(1.292,2.913)
         const tip=P(cos(a)*r,rand(3.92,5.413),.78+r*sin(a))
         const m=tween(start,tip,.55);m[1]+=.697*size
         plants.cord([start,m,tip],.116*size,ash,.039*size,6)
         for(let k=0;k<4;k++){
           const knot=tween(m,tip,rand(.48,1))
           const to=tween(knot,P(3.75*cos(a+k*.095),4.966,3.992*sin(a+k*.16)),.35)
           plants.branch(knot,to,.033*size,bark,.009*size,4)
           const color=any([0x596f38,0x646639,0x687b36,0x8d863a,0x455f39])
           for(let i=-3;i<=3;i++){
             const l=rand(1.68,3.491),wind=rand(-.24,.36),w=rand(.037,.094)
             plants.cloth(7,1,(a,b)=>[
               to[0]+size*(i*.187*(1-(1-a)**8)+w*b*(1-a)+wind*a+.058*sin(9*a)),
               to[1]+size*(.207*sin(PI*a*2)-l*a),
               to[2]+size*(.103*i*a+.079*b*(1-a)+.051*sin(4*a))],color,a=>1.18-a*.672)
           }
         }
       }
     }
     willow(cargo?6.75:-6.588,-1.57,1.318)
     if(!cargo)willow(9.16,-1.17,.932)
     trail.finish('埠头旧路',parent).userData.noTouch=true
     plants.finish('岸柳与芒草',parent).userData.noTouch=true
   }
   function build(){
     const detail=group(root,'埠上人家'),deck=group(hull,'船头'),f=batch(),e=batch()
     hillside(detail)
     // The eye comes within reach of the knot on the timber. The lines
     // follow the bow and stern instead of moving with the landing stage.
     function loop(g,u,y,v,r,n=16){
       g.cord(points(n,k=>[u+r*cos(k*tau),y,v+r*sin(k*tau)]),.013,hemp,.013,4)
     }
     function basket(g,u,y,v,r=.276){
       const h=r*1.63
       g.rings([[u,y,v,r*.74],[u,y+h*.57,v,r],[u,y+h*.83,v,r*.953],[u,y+h,v,r*.86],[u,y+h-.078,v,0]],hemp,13)
       for(const k of [.14,.49,.82,1])loop(g,u,y+h*k,v,r*(1-.68*(k-.61)**2))
       for(let i=0;i<13;i++){
         const a=tau*i/13
         g.branch([u+r*.766*cos(a),y,v+r*.766*sin(a)],
           [u+r*cos(a),y+h*.625,v+r*sin(a)],.009,ash,.008,3)
       }
       g.rings([[u,y+.95*h,v,0],[u,y+.95*h,v,r*.73]],bark,13)
     }
     function crate(g,u,y,v,k){
       const w=.76*k,h=.48*k,d=.59*k
       g.box(u,y+h*.5,v,w,h,d,ochre)
       for(const j of pair){
         g.box(u+w*j*.309,y+h/2,v,.044,h+.018,d+.021,ash)
         g.box(u,y+h*(.5+.412*j),v,w+.018,.04,d+.04,bark)
       }
     }
     for(const side of pair){
       const post=side*(beam-.14)
       for(const h of [.93,.962,.995])loop(f,post,h,6.43,.127)
       e.branch([side*L*.34,.589,-W*.327],[side*L*.34,.927,-W*.327],.054,bark)
       loop(e,side*L*.34,.788,-W*.327,.064)
     }
     const cord=new T.InstancedMesh(new T.CylinderGeometry(.014,.015,1,6),new T.MeshLambertMaterial({color:hemp}),16)
     cord.frustumCulled=false;cord.name='缆绳';detail.add(cord)
     const pivot=new T.Object3D(),up=new T.Vector3(0,1,0),tip=new T.Vector3(),joint=tip.clone(),prev=tip.clone(),dir=tip.clone()
     function moor(){
       let count=0
       for(const side of pair){
         tip.set(side*L*.34,.792,-W*.327)
         root.worldToLocal(hull.localToWorld(tip))
         for(let j=0;j<=8;j++){
           const k=j/8
           joint.set(side*(beam-.14),.967,6.43).lerp(tip,k)
           joint.y-=.105*sin(PI*k)
           if(j){
             dir.subVectors(joint,prev)
             pivot.position.lerpVectors(prev,joint,.5);pivot.scale.y=dir.length()+.011
             pivot.quaternion.setFromUnitVectors(up,dir.normalize())
             pivot.updateMatrix();cord.setMatrixAt(count++,pivot.matrix)
           }
           prev.copy(joint)
         }
       }
       cord.instanceMatrix.needsUpdate=true
     }
     function knot(u,v){
       return [-4+2.706*u,3.232-v*(1.47+.215*sin(PI*u))-.03*sin(u*9),
         3.62+.069*sin(34*u)*v+.078*v*v]
     }
     if(cargo){
       for(let i=0;i<5;i++)crate(f,2.49+i%3*.824,top+.489*(i>2),4.22,1)
       for(let i=0;i<3;i++)basket(f,-4.52+i*.753,top,5.57,.324)
       for(const side of pair)crate(e,.388,.485,.52*side,.79)
       crate(f,-4.59,top,4.32,1.37)
       basket(f,-4.54,top+.667,4.31)
     }else{
       // A hung diamond net. Its two families of cords share the sag of
       // the weighted hem. Air and light can be seen through each mesh.
       for(let j=0;j<9;j++)for(let i=0;i<17;i++)for(const side of pair){
         f.cloth(2,1,(u,v)=>knot((i+.5+side*(u-.5)+.054*v)/17,(j+u)/9),ash)
       }
       for(const side of [0,1])f.cord(points(24,k=>knot(k,side)),.018,hemp)
       for(let i=0;i<=8;i++)f.oval(...knot(i/8,1),.045,.063,.042,bark,5)
       basket(f,2.81,top,4.36,.38);basket(f,3.38,top,5.07)
       basket(e,.473,.48,.47,.242)
       for(let i=-1;i<=1;i++){
         const v=.47+i*.086,y=.872-i*i*.014
         e.oval(.461,y,v,.128,.044,.039,0xc5c9ae,8,-.022)
         e.plane([.584,y+.014,v],[.637,y+.046,v],[.637,y-.046,v],[.584,y-.014,v],0x788d83)
         e.oval(.371,y+.034,v,.008,.007,.006,iron,6)
       }
       const line=(u)=>[1.81+2.21*u,2.432-.142*sin(PI*u),3.61]
       for(const u of [0,1])f.branch([line(u)[0],.8,3.61],line(u),.047,oak,.037)
       f.cord(points(14,line),.012,hemp)
       for(let i=0;i<10;i++){
         const [u,y,v]=line((i+.5)/10),k=rand(.73,1.2)
         f.branch([u,y,v],[u,y-.157,v],.008,bark)
         f.oval(u,y-.28,v,.06,.228*k,.054,white,7,.062)
         f.plane([u-.029,y-.26-.194*k,v],[u+.03,y-.26-.194*k,v],
           [u+.073,y-.282-.253*k,v],[u-.073,y-.282-.253*k,v],0x888b78)
       }
     }
     // Follow the same curvature as the canopy. The ribs and the tied
     // transverse hoops are visible from inside when the viewer boards.
     for(const j of [1,3,5,7,9,11]){
       const a=j*PI/12,y=.65+1.38*sin(a),v=cos(a)*W*.452
       e.branch([-3.115,y,v],[.106,y,v],.023,ash,.023,5)
     }
     for(let i=0;i<29;i++){
       const r=i<15?1.18:beam-.04,v=i<15?-.749+i*.266:3.245+(i-15)*.25
       for(let j=0;j<7;j++){
         const run=rand(.16,.74),u=rand(-r,r-run),z0=v+rand(-.086,.086),dy=rand(.009,.026)
         f.cloth(3,1,(a,b)=>[u+a*run,top+.004,z0+.011*sin(5*a)+dy*b*sin(PI*a)],
           j%3?0x795033:0xab724c)
       }
     }
     // Ground shadows, wet with the same pigment as the reflections.
     const contact=wash(),shade=batch(),under=batch()
     contact.opacity=.117
     for(const [g,y,u,v,w] of [[shade,top,1.21,5.92,.42],[shade,top,-1.83,cargo?4.41:4.19,.42],[under,.484,1.58,.07,.33]]){
       for(let j=0;j<4;j++)g.cloth(15,1,(a,b)=>{
         const r=(.52+.24*j)*b
         return [u+w*r*cos(tau*a),y+.008,v+.19*r*sin(tau*a)]
       },0x23150f)
     }
     shade.finish('足下',detail,contact).userData.noTouch=true
     under.finish('舱底',deck,contact).userData.noTouch=true
     f.finish('货筐与晒架',detail)
     e.finish('篷肋与缆桩',deck)
     function person(parent,name,u,y,v,turn,role,color,hat='straw',extra={}){
       const actor=cityActor({T,era:cargo?4:3},{name,detail:2,role,color,hat,seed:rand(10,8218)|0,...extra})
       actor.root.position.set(u,y-.009,v);actor.root.rotation.y=turn
       parent.add(actor.root)
       return actor
     }
     const ferryman=person(deck,'候客的舟子',1.58,.49,.07,cargo?-2.08:-1.79,
       'sailor',cargo?0x784732:0x385765,cargo?'scarf':'straw',{trim:flax,beard:!cargo})
     const worker=person(detail,'招呼船家',1.21,top,5.92,-.12,'hand',coat,'scarf')
     const guest=person(detail,'挑担过埠',.04,top,1.87,0,'porter',0x966333)
     const host=person(detail,cargo?'理货人':'收网人',-1.83,top,cargo?4.41:4.19,cargo?1.46:PI,'hand',0x4d7880,'scarf')
     host.root.userData.access=guest.root.userData.access=root.userData.access
     // In the same chest coordinates as cityActor's reach. One hand holds
     // the hem still while the other traces a diagonal strand of the net.
     const bones=host.mesh.skeleton.bones
     function grip(arm,u,v){
       tip.fromArray(knot(u,v))
       bones[1].worldToLocal(detail.localToWorld(tip))
       tip.sub(bones[arm].position)
       const reach=hypot(tip.x,tip.z),upper=.285,lower=.328
       const bend=Math.acos(max(-.995,min(.999,(tip.lengthSq()-upper*upper-lower*lower)/(2*upper*lower))))
       const lift=Math.atan2(reach,-tip.y)-Math.atan2(lower*sin(bend),upper+lower*cos(bend))
       bones[arm].rotation.set(-lift,Math.atan2(tip.x,tip.z),0,'YXZ')
       bones[arm+1].rotation.set(-bend,0,0)
       bones[arm+2].rotation.set(0,0,0)
     }
     // A loaded pole leads the porter's turn, with a short rest at each end.
     const poleStride=t=>{
       const phase=(t*1.13)%12
       const forward=phase<6,step=phase%6
       const progress=ramp(.48,5.12,step)
       guest.root.position.z=.317+4.817*(forward?progress:1-progress)
       guest.root.position.x=.016+.096*cos(phase*PI/6)
       guest.root.rotation.y=(forward?0:PI)+PI*ramp(5,5.96,step)
       guest.pose(t,ramp(.48,1.78,step)*ramp(5.12,3.82,step))
     }
     function tick(t,near){
       deck.visible=detail.visible=near
       if(!near)return
       moor()
       const call=ramp(.72,.988,sin(t*.68))
       worker.gaze(.2+.246*sin(t*.92),.18);worker.pose(t,false,call)
       ferryman.gaze(.49*sin(t*.69),.088);ferryman.pose(t,false,ramp(.76,.99,sin(t*.68-.85))*.68)
       host.gaze(.227*sin(t*.73),.13+.077*sin(t*1.2));host.pose(t)
       if(!cargo){
         const k=.5+.48*sin(t*1.082)
         grip(12,(12+k)/17,(6+k)/9)
         grip(6,15/17,7/9)
       }
       poleStride(t)
     }
     return {tick}
   }
   return {root,off,floor,update}
 }
 function launch(name,x,z,angle,L,W,speed,size,kind,work){
   const root=group(scene,name,x,0,z),hull=group(root,'舟体'),animate=[]
   let crew,boatman
   if(kind==='sail'){
     const ship=TradeShip(T,1,fleet.length)
     ship.scale.setScalar(L/15.2);hull.add(ship)
     crew=window.ShanCrew?.(T,ship,kind,fleet.length,ship.children.slice())
   }else if(kind==='junk'){
     skiff(hull,L,W,1.97,ink)
     const h=batch(),H=1.98
     h.box(-L*.265,H+.94,0,L*.256,2.04,W*.84,oak)
     h.box(-L*.265,H+2,0,L*.29,.24,W*.93,ink)
     for(const s of pair){
       for(let i=-4;i<=4;i++){
         h.box(-L*.265+i*L*.027,H+1.364,W*.425*s,L*.021,.68,.05,i%3?flax:red)
       }
       h.box(-L*.33,2.234,W*.456*s,L*.17,.2,.13,red)
       h.box(-L*.27,4.594,W*.387*s,L*.234,.085,.118,bark)
       for(let i=-4;i<=4;i++)h.box(-L*.27+i*L*.028,4.27,W*.387*s,.064,.58,.065,earth)
     }
     for(const [x1,h1,width,rgb] of [[L*.269,L*.445,L*.169,earth],[.02,L*.69,L*.24,cream],[-L*.299,L*.47,L*.179,ochre]]){
       h.branch([x1,1,0],[x1-.35,h1,0],.158,bark,.09,8)
       const sheet=(u,v)=>[x1+(u-.35)*width*(1-.19*v)-.42*v+sin(PI*u)*width*.17,
         2.48+(h1-3.58)*v+u*(.69+v*.747),-.26+sin(PI*u)*.668+u*.37]
       for(let j=0;j<7;j++){
         h.cloth(8,2,(u,v)=>sheet(u,(j+v)/7),rgb,(u,v)=>1-.53*(1-u)**4+.12*v)
         h.cord(Array.from({length:10},(_,i)=>sheet(i/9,j/7)),.064,bark,.034)
       }
       h.branch([x1-.35,h1-.04,0],[x1-1.37,h1-.91,.06],.112,red,.044)
       h.cloth(14,1,(u,v)=>[x1-.35-u*2.69,h1-.13-.48*v*(1-u*.68)+.13*sin(8*u),.43*sin(7*u)],red)
       h.branch([x1-.35,h1-.54,0],[x1+L*.14,1.87,1.86],.028,bark)
       h.cord(Array.from({length:10},(_,i)=>sheet(i/9,1)),.065,bark)
     }
     h.finish('三桅篷帆',hull)
     const hands=[sailor(hull,4,1.46,1.71,red,.2),sailor(hull,-3,1.48,1.56,cream,PI)]
     crew=window.ShanCrew?.(T,hull,kind,fleet.length,hands)
   }else if(kind==='ferry'){
     skiff(hull,L,W,1.01,red)
     const h=batch(),deck=1.025
     for(let k=0;k<2;k++){
       const y=deck+k*1.996,w=L*(k?.41:.63),d=W*(k?.59:.78)
       h.box(-1,y+.018,0,w,.17,d,oak)
       for(const s of pair){
         for(let i=0;i<=6;i++){
           const x0=-1+(i/6-.5)*w
           h.box(x0,y+.905,d*.5*s,.104,1.862,.104,red)
           if(i<6){
             h.box(x0+w/12,y+.616,d*.5*s,w/6,.073,.076,ochre)
             h.box(x0+w/12,y+.34,d*.5*s,w/6,.466,.083,red)
             h.box(x0+w/12,y+1.673,d*.5*s,w/6,.202,.095,earth)
           }
         }
         h.cloth(26,7,(u,v)=>{
           const a=u*2-1
           return [-1+a*(w*.5+.402+.342*v),y+2.54-.72*(2*v-v*v)+v*.59*a**8,s*v*(d*.57+.37)]
         },ink,(u,v,i)=>i%2?1.36:.68)
         h.cord(Array.from({length:25},(_,i)=>[-1+(i/12-1)*(w*.5+.744),y+1.82+.59*(i/12-1)**8,(d*.57+.37)*s]),.074,brass)
       }
     }
     for(let i=0;i<4;i++)sailor(hull,-3.5+i*1.56,deck,.4,i%2?red:cream,1.2*i,true,'cabin')
     sailor(hull,L*.351,.81,.32,ink,1.1)
     h.branch([-L*.41,.8,0],[-L*.41,5.81,0],.06,bark)
     h.cloth(10,1,(u,v)=>[-L*.41-2.85*u,5.81-v*.917-.23*sin(5*u),.365*sin(8*u)],red)
     h.finish('重檐',hull)
   }else{
     const H=kind==='raft'?.38:kind==='canoe'?.49:.65
     const h=batch()
     if(kind==='raft'){
       for(let i=-5;i<=5;i++){
         const offset=i*W*.093,bend=rand(-.12,.12)
         h.cord([[-L*.5,H*.66,offset],[-L*.33,.08,offset],[L*.295,.08,offset],[L*.5+bend,H,offset]],.104,any([earth,oak,ochre]))
       }
       for(let i=-3;i<=3;i++)h.branch([L*i*.13,.21,-W*.5],[L*i*.13,.21,W*.5],.054,bark)
     }else skiff(hull,L,W,H,kind==='canoe'?oak:red)
     const count=kind==='canoe'?2:kind==='oars'?7:1
     for(let j=0;j<count;j++){
       const x1=count===1?1.43:(j/(count-1)-.5)*L*.67
       const actor=sailor(hull,x1,H*.73,0,j%2?red:ink,Math.PI,count>1,kind==='canoe'||kind==='oars'?'river':'boat')
       if(work){boatman=actor;continue}
       const h=batch(),arm=group(actor,'桨',.44,count>1?.65:1.117,0)
       if(count>1){
         h.branch([0,.415,-.19],[0,-1.34,-W*.97],.047,oak,.062)
         h.oval(0,-1.25,-W*.882,.165,.433,.07,bark,7)
       }else h.branch([-.18,1.87,0],[.424,-2.86,-1.25],.048,bark,.024)
       h.finish('木桨',arm)
       animate.push(t=>{arm.rotation.z=.455*sin(t*1.414+j*.075);actor.rotation.z=-.088*sin(t*1.414+j*.075)})
     }
     if(kind==='oars'){
       h.branch([L*.391,.56,0],[L*.391,3.19,0],.053,bark)
       h.cloth(7,1,(u,v)=>[L*.391-u*1.414,3.14-.54*v*(1-u)+.113*sin(u*7),.127*sin(u*7)],red)
       h.oval(L*.421,1,0,.429,.398,.389,ochre,11)
     }
     if(kind==='reed'){
       h.cloth(13,12,(u,v)=>[-3.09+3.17*u,H+1.388*sin(PI*v),cos(PI*v)*W*.457],work==='cargo'?0x81705a:flax,(u,v,i)=>i%2?.68:1.14)
       for(let i=0;i<=4;i++)h.cord(Array.from({length:13},(_,j)=>[-3.09+3.17*i/4,H+1.398*sin(j*PI/12),cos(j*PI/12)*W*.463]),.042,bark)
     }
     h.finish('舟中',hull)
   }
   const trail=wake(root,L,W,!!work)
   root.userData.craftIndex=fleet.length
   const landing=work&&wharf(work,x,z,angle,hull,boatman,L,W)
   if(landing){x+=sin(angle)*landing.off;z+=cos(angle)*landing.off}
   const i=fleet.length
   function course(t){
     if(landing)return {x:x+.059*cos(angle)*sin(t*.81),z:z-.059*sin(angle)*sin(t*.81),
       yaw:angle+.009*sin(t*.83),y:.029*sin(t*1.39+i)}
     const m=8*sin(t*.069*speed+i*.76)
     return {x:x+m*cos(angle),z:z-m*sin(angle),yaw:angle+.039*sin(t*.15+i),y:.043*sin(t*1.39+i)}
   }
   fleet.push({x,z,angle,size,speed,root,hull,trail,animate,L,W,kind,course,crew,landing})
 }
 // Keep the eleven addresses stable. The first dip of each oar, the
 // drying nets and the cargo landing are arranged along the actual inlets.
 launch('渡水',-1514,361,-.455,6.9,1.27,.83,14.5,'canoe')
 launch('举桨',-1122,282,.185,13.6,2.31,1.1,10.5,'oars')
 launch('竹排',-609,404,2.689,8.4,2.18,.48,7.9,'raft')
 launch('渔人',-378,262,.57,7.48,1.87,.63,9.4,'reed','nets')
 launch('画舫',-121,394,-.276,18.64,4.127,.73,8.85,'ferry')
 launch('行帆',106,358,3.4,13.3,3.46,.54,4.2,'sail')
 launch('行帆',262,454,.121,18.32,4.74,.56,7.65,'sail')
 launch('驳岸货舟',702,243,.17,8.19,2.11,.46,9.1,'reed','cargo')
 launch('归舟',855,384,-.73,7.33,1.609,.52,7.12,'raft')
 launch('大船',1231,288,.304,25.22,5.54,.4,8.62,'junk')
 launch('小帆',1051,397,2.92,13.33,3.46,.43,4.37,'sail')
 // At map scale the hulls must stay legible against thousands of trees.
 // In walking range rendering, collision and waves use the same metre.
 function update(t,dt,view,camera){
   const {x,z,span}=view
   const far=ramp(220,1520,span)
   wakeInk.opacity=.28+.5*far
   glaze.opacity=.22+.61*far
   for(const [i,a] of fleet.entries()){
     const dist=hypot(x-a.x,z-a.z)
     a.root.visible=dist<max(226,span*1.8)
     if(a.landing)a.landing.root.visible=a.root.visible
     if(!a.root.visible)continue
     const pos=a.course(t)
     a.root.position.set(pos.x,0,pos.z);a.root.rotation.y=pos.yaw
     // Boats measure the opening landscape. Keep even the largest
     // sail below the height of a temple and ease back to real scale.
     const size=1+(Math.min(4.2,a.size*.42)-1)*far
     a.root.scale.set(size,size*(1-.22*ramp(575,1670,span)),size)
     a.hull.rotation.set(.027*sin(t*1.453+i),0,.017*sin(t*1.771+i))
     a.hull.position.y=pos.y
     if(a.landing)a.landing.update(t,a,dist,span)
     a.trail.visible=true
     for(const animate of a.animate)animate(t)
     a.crew?.(t,span,hypot(pos.x-x,pos.z-z))
   }
 }
 const landings=fleet.filter(a=>a.landing)
 function floor(x,z){
   for(const a of landings)if(abs(x-a.x)<17&&abs(z-a.z)<17){
     const y=a.landing.floor(x,z)
     if(y!=null)return y
   }
 }
 return {update,fleet,floor}
}
