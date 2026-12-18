// A fast open boat on the upper Yangtze. A travelling scholar and a boatman,
// both imaginary. Dimensions are in metres, +Z towards the bow, Y=0 at water.
window.ShanSkiff=function ShanSkiff(T,root,land){
 'use strict'
 const {PI,sin,cos,abs,max,min,hypot,sqrt,exp,floor,atan2}=Math,tau=2*PI
 const {batch,group,paint,rand:R,any,mix,tween}=ShanBrush(T,root,2470619)
 const V=(...p)=>new T.Vector3(...p)
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
 const sides=[-1,1],clamp=x=>max(0,min(1,x))
 const fade=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
 const gauss=x=>exp(-x*x)
 const ebony=0x2c1a17,tea=0x533021,wood=0x915332,pine=0xbc8052,cedar=0x784126
 const straw=0xd59f59,hemp=0xb6884e,bronze=0xa67542,gold=0xe8b668,jade=0x317174
 const vermilion=0x8e2a1c,cinnabar=0xc45029,indigo=0x243245,peat=0x493633
 const hair=0x231d20,fadeHair=0x42332e,ink=0x141a20,cream=0xffebb9,linen=0xede0be
 // A section line interpolated in height or arc length.
 function section(table,y){
   let j=1
   while(j<table.length-1&&table[j][0]<y)j++
   const a=table[j-1],b=table[j]
   return tween(a,b,clamp((y-a[0])/(b[0]-a[0])))
 }
 function smooth(path,t){
   const k=t*(path.length-1),i=min(floor(k),path.length-2),u=k-i
   const a=path[max(0,i-1)],b=path[i],c=path[i+1],d=path[min(path.length-1,i+2)]
   return b.map((v,j)=>v+.5*u*((c[j]-a[j])+u*(2*a[j]-5*v+4*c[j]-d[j]+u*(3*(v-c[j])+d[j]-a[j]))))
 }
 // Parallel transport the cross section without twisting around bends.
 // A station holds x,y,z, radius and an optional second radius.
 function tube(b,path,c,n=7,m=path.length-1,first=[1,0,0],shade=1){
   const p=m===path.length-1?path:seq(m+1,t=>smooth(path,t))
   const h=V(...first)
   let v
   b.cloth(n,m,(u,f,i,j)=>{
     if(!i){
       const d=V(...p[min(m,j+1)]).sub(V(...p[max(0,j-1)])).normalize()
       if(abs(d.dot(h))>.992)h.set(0,abs(d.y)>.91?0:1,abs(d.y)>.91?1:0)
       h.addScaledVector(d,-d.dot(h)).normalize()
       v=d.cross(h)
     }
     const [x,y,z,r,s=r]=p[j],a=r*cos(tau*u),k=s*sin(tau*u)
     return [x+h.x*a+v.x*k,y+h.y*a+v.y*k,z+h.z*a+v.z*k]
   },c,shade)
 }
 function stripe(b,get,from,to,n,m,c,k=1){
   b.cloth(n,m,(u,v)=>get(u,mix(from,to,v)),c,k)
 }
 function finish(b,name,parent=detail,mat=paint,shadow=true){
   const mesh=b.finish(name,parent,mat)
   mesh.castShadow=shadow;mesh.receiveShadow=true
   return mesh
 }
 // The grain follows the length of the boat, even through a turn.
 // Weathering is strongest just under the high water mark.
 function material(wood){
   const m=paint.clone()
   m.customProgramCacheKey=()=>wood?'skiff:timber':'skiff:ramie'
   m.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 local;\n'+s.vertexShader.replace(
       '#include <begin_vertex>','#include <begin_vertex>\nlocal=position;')
     s.fragmentShader=`
       varying vec3 local;
       float seed(vec2 a){
         vec3 p=fract(a.xyx*vec3(.123,.174,.213));
         p+=dot(p,p.yzx+19.541);
         return fract((p.x+p.y)*p.z);
       }
       float fibre(vec2 a){
         vec2 b=floor(a),d=fract(a);
         d=d*d*(3.-2.*d);
         return mix(mix(seed(b),seed(b+vec2(1.,0.)),d.x),
                    mix(seed(b+vec2(0.,1.)),seed(b+1.),d.x),d.y);
       }
     `+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(wood?`
       vec2 p=vec2(local.z,local.y+1.04*local.x);
       float drift=fibre(p*vec2(1.9,16.));
       p.y+=.012*drift+.0023*sin(9.61*p.x+4.*drift);
       float split=fibre(p*vec2(5.,135.));
       float grain=fibre(p*vec2(20.,407.));
       float fleck=fibre(p*vec2(413.,361.));
       float wet=1.-smoothstep(-.06,.173,local.y+drift*.047);
       diffuseColor.rgb*=.593+.24*drift+.29*split+.23*grain+.135*fleck;
       diffuseColor.rgb*=.78+.22*smoothstep(.041,.238,grain);
       diffuseColor.rgb*=mix(vec3(1.),vec3(.45,.58,.64),wet);
       float rim=abs(local.x)+.168*local.z*local.z*.24;
       diffuseColor.rgb*=1.-.27*smoothstep(.61,.89,rim)*(1.-smoothstep(.19,.331,local.y));
       // Soft contact under feet, bundles and the coil on the foredeck.
       if(local.y<.356 && local.y>.106){
         vec2 foot=(local.xz-vec2(-.207,1.218))*vec2(3.1,2.4);
         vec2 boots=(local.xz-vec2(-.045,-2.681))*vec2(3.03,3.5);
         vec2 coil=(local.xz-vec2(.116,2.794))*vec2(4.41,3.74);
         vec2 bag=(local.xz-vec2(.542,.883))*vec2(4.27,3.6);
         vec2 reed=(local.xz-vec2(.598,1.521))*vec2(8.1,2.41);
         vec2 cane=(local.xz-vec2(-.49,-.961))*vec2(5.4);
         float cover=.66*exp(-dot(foot,foot))+.59*exp(-dot(boots,boots))+
           .51*exp(-dot(coil,coil))+.65*exp(-dot(bag,bag))+
           .53*exp(-dot(reed,reed))+.6*exp(-dot(cane,cane));
         diffuseColor.rgb*=1.-min(.78,cover);
       }
     `:`
       vec2 p=vec2(local.x+.405*local.z,local.y-.448*local.z);
       float warp=fibre(p*vec2(679.,224.));
       float weft=fibre(p*vec2(245.,710.));
       diffuseColor.rgb*=.925+.081*warp+.069*weft;
     `))
   }
   return m
 }
 const timber=material(true),ramie=material(false)
 const deck=.154,detail=group(root,'舟中人')
 function beam(u){return .903-.251*u*u-(u>0?.587:.39)*u**4}
 function sheer(u){return .413+.068*u*u+.137*u**4+(u>0?.16:.02)*u**10}
 function keel(u){return -.345+.199*u*u+(u>0?.31:.236)*u**6}
 function plank(u,v,side,margin=0){
   const w=beam(u)*(.592+.411*sin(v*1.44))
   return [side*(w+margin),mix(keel(u),sheer(u),v),u*(3.471+.165*v)]
 }

 function hull(){
   const oak=batch(),trim=batch(),rope=batch()
   const gunwale=(s,u,w,h)=>[s*(beam(u)+w),sheer(u)+h,u*3.636]
   const tones=[0x583223,0x613821,0x794225,0x9c5f39,0x9c5c31,0xad6943,0x804626]
   for(const s of sides){
     for(let j=0;j<7;j++){
       const a=j/7,d=(j+1)/7
       // A separate caulked edge beneath each strake; no image of planks.
       const side=(u,v)=>plank(u*2-1,v,s,.002)
       stripe(oak,side,a,d,46,3,tones[j],(u,v)=>.84+.16*sin(PI*v)+.06*cos(u*43+j))
       stripe(oak,(u,v)=>plank(u*2-1,v,s,.004),a,a+.008,46,1,ebony)
       stripe(oak,(u,v)=>plank(u*2-1,v,s,-.045),a,d,46,3,wood,(u,v)=>.75+.15*sin(PI*v))
       for(let i=0;i<13;i++){
         const u=-.94+i*.151+j%2*.049
         const p=plank(u,a+.06,s,.0035)
         trim.oval(...p,.003,.005,.005,ebony,4)
       }
     }
     // Raised rubbing strakes with a weathered green line and red undercoat.
     for(const [v,c,r] of [[.683,cedar,.023],[.707,hemp,.009],[.926,indigo,.036],[.976,cinnabar,.012]]){
       tube(oak,seq(47,k=>[...plank(2*k-1,v,s,.009),r,r*.83]),c,7)
     }
     oak.cloth(50,2,(u,v)=>gunwale(s,2*u-1,-.055+.069*v,0),cedar)
     tube(oak,seq(53,k=>[...gunwale(s,2*k-1,-.022,.014),.057,.041]),tea,12)
     tube(oak,seq(53,k=>[...gunwale(s,2*k-1,-.029,.055),.021,.004]),pine,8)
     // Frames spring from inside the well. Their tops fit below the rail.
     for(let j=-7;j<=6;j++){
       const u=j*.115+.01
       tube(oak,seq(6,v=>[...plank(u,.57+.429*v,s,-.069),.026,.036]),cedar,8,5,[0,0,1])
     }
     for(const u of [-.862,-.658,-.199,.206,.555,.872]){
       for(let i=0;i<5;i++){
         const z=3.636*u+(i-2)*.012
         tube(rope,seq(13,t=>{
           const a=t*tau,k=(z+t*.012)/3.636
           return [...gunwale(s,k,-.022+.066*cos(a),.016+.048*sin(a)),.0067]
         }),i===0||i===4?bronze:hemp,4)
       }
     }
   }
   oak.cloth(40,1,(u,v)=>plank(2*u-1,0,2*v-1),tea)
   for(const s of sides){
     oak.cloth(2,10,(u,v)=>plank(s,v,u*2-1),wood)
     const z=s*3.636,y=sheer(s)
     oak.box(0,y+.009,z,beam(s)*2+.065,.111,.091,tea)
     for(const d of sides){
       tube(oak,seq(11,v=>[...plank(s,v,d,.006),.027,.023]),tea,9)
     }
     tube(oak,[[0,.116,3.48*s,.047],[0,y-.081,z,.059],[0,y+.116,z+s*.023,.059],
       [0,y+.127,z+s*.025,.051],[0,y+.128,z+s*.025,0]],tea,13)
     for(let i=0;i<5;i++)rope.rings([[0,y+.042+i*.011,z+s*.018,.061],
       [0,y+.048+i*.011,z+s*.018,.064],[0,y+.054+i*.011,z+s*.018,.061]],hemp,13)
   }
   // Slightly uneven boards cross the footwell; the bow deck rises in
   // front of the passenger. Leave the central sightline clear.
   function floorPanel(start,end,y,n){
     const l=(end-start)/n
     for(let j=0;j<n;j++){
       const z=start+l*j+.0016,d=l-.0032,h=y+R(-.001,.001)
       const pos=(u,v,k=0)=>[(2*u-1)*(beam((z+d*v)/3.57)-.057),h+k,z+d*v]
       oak.cloth(4,3,(u,v)=>pos(u,v),any([pine,wood,0xa06035,0xad6b44]),(u,v)=>.77+.23*sin(PI*u))
       for(const t of [0,1])oak.cloth(4,1,(u,v)=>pos(u,t,-.052*v),cedar)
       for(const u of [.074,.926])trim.oval(...pos(u,.54,.0005),.007,.002,.007,peat,6)
     }
   }
   floorPanel(-3.493,2.012,deck,27)
   floorPanel(2.011,3.481,.324,8)
   oak.box(0,.217,2.023,1.356,.202,.048,cedar)
   oak.box(0,.31,2.003,1.368,.046,.052,tea)
   for(const z of [-1.63,.37]){
     const w=2*beam(z/3.61)-.18
     oak.box(0,.313,z,w,.055,.204,wood)
     for(const s of sides){
       oak.box(0,.303,z+.099*s,w,.042,.022,cedar)
       oak.box((w/2-.044)*s,.251,z,.07,.174,.201,tea)
       trim.oval((w/2-.062)*s,.341,z,.008,.004,.008,peat,7)
     }
   }
   // A single pivot post carries the sculling sweep. The handle is
   // supported above the high side of the stern.
   oak.box(.674,.458,-2.12,.099,.62,.108,tea)
   tube(oak,[[.41,deck,-2.12,.021],[.684,.63,-2.12,.043]],wood,8)
   oak.box(.691,.726,-2.12,.151,.066,.131,cedar)
   trim.oval(.708,.784,-2.12,.054,.062,.053,bronze,12)
   for(let i=0;i<6;i++)rope.rings([[.674,.489+i*.016,-2.12,.074,.079],
     [.674,.497+i*.016,-2.12,.078,.082],[.674,.505+i*.016,-2.12,.074,.079]],straw,12)
   finish(oak,'船骨与舷板',detail,timber)
   finish(trim,'船钉与橹枕')
   finish(rope,'系缆',detail,ramie)
 }
 // Coiled line, travelling bag, a roll of books wrapped against spray
 // and a closely woven basket in the sheltered part of the stern.
 function luggage(){
   const cargo=batch(),fibres=batch()
   const base=.324
   for(let i=0;i<9;i++){
     const h=base+.013+.024*floor(i/3),r=.132+.026*(i%3)
     tube(fibres,seq(31,t=>{
       const a=t*tau
       return [.119+r*cos(a),h+.009*sin(3*a+i*1.61),2.78+r*1.29*sin(a),.013]
     }),i%2?hemp:straw,6)
   }
   tube(fibres,[[.24,.39,2.794,.013],[.26,.371,3.05,.014],[.168,.341,3.22,.014],
     [.039,.384,3.48,.013],[.018,.81,3.565,.013],[-.069,.826,3.606,.013]],hemp,8,24)
   const x=.538,z=.887
   cargo.rings([[x,deck,z,.168,.211],[x,deck+.11,z,.2,.242],[x,deck+.223,z,.213,.244],
     [x,deck+.27,z,.19,.225],[x,deck+.294,z,.138,.179],[x,deck+.317,z,.052,.051]],jade,31)
   for(const s of sides){
     tube(cargo,seq(15,t=>[x+.155*s*cos(1.31*t),deck+.009+.316*sin(t*PI*.5),z-.171*cos(t*PI*.51),.048,.04]),
       indigo,10)
     cargo.oval(x+.048*s,deck+.315,z-.016,.057,.033,.053,indigo,11,.52*s)
   }
   cargo.oval(x,deck+.312,z,.048,.033,.061,0x5e8069,12)
   // A rolled mat tied across the bottom of the bundle.
   for(let i=0;i<25;i++){
     const a=i*tau/25,x=.606+.073*cos(a),y=deck+.079+.073*sin(a)
     cargo.branch([x,y,1.189],[x-.025,y,1.831],.0096,i%5===0?bronze:straw,.0098,6)
   }
   cargo.branch([.606,deck+.079,1.189],[.581,deck+.079,1.831],.07,hemp,.07,14)
   for(const z of [1.25,1.736])for(let j=0;j<3;j++){
     cargo.branch([.615-.036*(z-1),deck+.079,z+.014*j],[.615-.036*(z-1),deck+.079,z+.014*j+.014],.087,vermilion,.087,16)
   }
   for(const z of [1.188,1.832])cargo.oval(z<1.4?.606:.581,deck+.079,z,.074,.074,.006,straw,14)
   // Woven carrying basket with a bowed bamboo handle.
   const basket=(a,v,q=0)=>{
     const r=.128+.041*sin(v*1.45)+q
     return [-.492+r*cos(a),deck+.011+.253*v,-.968+r*sin(a)]
   }
   cargo.cloth(37,4,(u,v)=>basket(u*tau,v,-.005),0x85502b)
   for(let j=0;j<17;j++){
     const y=j/16
     fibres.cloth(57,1,(u,v)=>basket(u*tau,y+.061*v,.002*sin(14*tau*u+j*PI)),
       j%3?hemp:straw,(u,v)=>.86+.15*v)
   }
   for(let i=0;i<28;i++){
     const a=tau*i/28
     tube(fibres,seq(13,v=>[...basket(a,v,.006*cos(16*PI*v+i*PI)),.005]),straw,4)
   }
   tube(fibres,seq(34,t=>[...basket(t*tau,1,.003),.012]),hemp,7)
   tube(fibres,seq(23,t=>[-.492+.169*cos(t*PI),deck+.224+.245*sin(t*PI),-.963+.035*sin(t*PI),.012,.007]),bronze,8)
   for(let i=0;i<3;i++){
     const x=-.492+R(-.084,.073),z=-.97+R(-.064,.058)
     const end=[x+R(-.061,.081),deck+.332+.042*i,z+R(-.054,.046)]
     cargo.branch([x,deck+.055,z],end,.044,linen,.044,12)
     cargo.oval(...end,.043,.006,.043,cream,11)
     cargo.oval(end[0],end[1]+.004,end[2],.019,.008,.019,tea,8)
   }
   finish(cargo,'行囊与卷册',detail,ramie)
   finish(fibres,'绳圈与竹篮',detail,ramie)
 }

 // Geometry, not a portrait texture. The eyes, nose, lips and whiskers
 // all follow the same face, including when seen from the side.
 function portrait(head,crew){
   const skin=crew?0xb66f46:0xe5a571,cheek=crew?0x974e33:0xcf7750
   const skull=batch(),lids=batch(),pupils=batch(),hat=batch(),strands=batch(),tails=batch()
   const line=[
     [-.137,.018,.018,.052],[-.126,.038,.045,.038],[-.096,.061,.058,.026],
     [-.066,.073,.081,.009],[-.04,.082,.095,.001],[-.012,.084,.098,-.003],
     [.017,.081,.101,-.006],[.048,.082,.102,-.009],[.081,.084,.1,-.012],
     [.108,.075,.084,-.016],[.135,.052,.064,-.019],[.153,.009,.024,-.019],
     [.154,.001,.001,-.019]]
   const build=crew?1.084:1
   function depth(x,y){
     const d=abs(x)
     return .012*gauss((y+.008)/.036)*gauss(d/.015)
       +(crew?.029:.025)*gauss((y+.034)/.019)*gauss(d/(crew?.021:.018))
       +.014*gauss((y+.041)/.011)*gauss((d-.018)/.009)
       -.007*gauss((y-.001)/.012)*gauss((d-.032)/.021)
       +.006*gauss((y-.019)/.013)*gauss((d-.033)/.036)
       +.007*gauss((y+.027)/.019)*gauss((d-.053)/.026)
       +.008*gauss((y+.074)/.025)*gauss(x/.033)
       +.006*gauss((y+.116)/.022)*gauss(x/.024)
   }
   function front(x,y,h=0){
     const [,rx,rz,z]=section(line,y)
     return [x*build,y,z+rz*sqrt(clamp(1-(x/rx)**2))+depth(x,y)+h]
   }
   const face=(u,v)=>{
     const y=mix(-.137,.154,v),a=(u-.5)*tau,[,rx,rz,z]=section(line,y)
     const x=rx*sin(a)
     return [x*build,y,z+rz*cos(a)+depth(x,y)*clamp(4*cos(a))]
   }
   skull.cloth(78,51,face,skin,(u,v)=>{
     const y=mix(-.137,.154,v),x=abs(sin((u-.5)*tau))*.082
     const arch=gauss((x-.034)/.022)*gauss((y-.005)/.017)
     const shadow=crew?.28*fade(-.035,.074,y):.17*fade(.041,.084,y)
     return .78+.24*sin(PI*v)+.129*cos((u-.5)*tau)-.14*arch-shadow
   })
   for(const s of sides){
     const p=(x,y,d=.002)=>front(x*s,y,d)
     // Pinna with a rolled rim, a shallow bowl and an inner fold.
     const ear=(a,r)=>{
       const y=-.016+r*.03*cos(a)
       const z=-.002+r*(.015+.003*cos(a))*sin(a)-.208*(y+.016)
       return [s*build*(.085+.18*(y+.016)+.008*r),y,z]
     }
     skull.oval(.081*s*build,-.016,-.003,.006,.025,.011,skin,11,-s*.21)
     skull.cloth(21,5,(u,v)=>ear(tau*u,v),cheek,(u,v)=>.79+.32*v)
     tube(skull,seq(28,t=>[...ear(tau*t,.881),.0037-.0009*cos(2*tau*t)]),skin,7)
     tube(skull,seq(13,t=>[...ear(1.544+3.67*t,.26+.313*t),.0024]),skin,6)
     skull.oval(.09*s*build,-.021,.008,.003,.005,.003,skin,8)
     skull.cloth(7,2,(u,v)=>p(.009+.009*u,-.044-.0021*sin(PI*u)*v,.00077),0x783c2a)
     const lid=(u,v)=>p(.014+.037*u,.001+.004*u+sin(PI*u)*((crew?.0097:.0112)*v-.0046),.0026)
     lids.cloth(17,3,lid,crew?0xe3c299:0xffecd1)
     pupils.oval(...p(.0325,.003,.005),.0061,.0054,.0038,0x372222,11)
     pupils.oval(...p(.0325,.003,.0067),.0038,.0041,.0025,ink,9)
     pupils.oval(...p(.0325-s*.0013,.0047,.009),.0016,.0016,.0012,cream,6)
     for(const k of sides)skull.cloth(19,2,(u,v)=>p(.013+.042*u,
       .001+.004*u+sin(PI*u)*k*(.0053+v*(k>0?.003:.0014)),.0033),k>0?ebony:cheek)
     skull.cloth(16,2,(u,v)=>p(.011+.047*u,.004+.007*u+(.0067+.0013*v)*sin(PI*u),.002),cheek)
     skull.cloth(20,3,(u,v)=>p(.01+.058*u,.014+.004*u+.007*sin(PI*u)+(.008-.0045*u)*v,.0035),hair)
     for(let j=0;j<6;j++)tube(skull,[[...p(.011,.015+j*.001,.004),.0008],
       [...p(.031,.025+.0011*j,.005),.0011],[...p(.066,.021+.0003*j,.004),.0001]],
       j===1&&crew?0xae8c6b:fadeHair,4,7)
     for(let i=0;i<(crew?4:2);i++){
       tube(skull,[[...p(.047,.001-.003*i,.003),.00076],
         [...p(.056,.002-.0037*i,.0013),.00091],[...p(.064,.005-.004*i,.001),.0001]],cheek,4)
     }
     tube(skull,[[...p(.026,-.047,.001),.0003],[...p(.035,-.057,.002),.001],
       [...p(.041,-.068,.001),.0005]],cheek,5,7)
     // A soft moustache and long, separately tinted locks at the temples.
     skull.cloth(8,10,(u,v)=>p(.053+.017*u+.015*v,-.081+.131*v+.021*u,.003),hair)
     strands.cloth(16,9,(u,v)=>p(.002+.038*u,-.055-.011*u*u-(.011+.002*u)*v,.007+.002*sin(u*53)),fadeHair)
     for(let j=0;j<8;j++){
       const y=-.055-j*.0015
       tube(strands,[[...p(.001,y,.008),.0012],[...p(.017,y-.003,.01),.0021],
         [...p(.031,y-.007,.009),.002],[...p(.04,y-.022,.009),.0016],
         [.044*s,y-(crew?.038:.061),.088,.0001]],j===1&&crew?0xb6957b:hair,4,8)
     }
     const lock=(u,v)=>{
       const [x,y,z]=p(.001+.068*u,-.094+.043*u*u,.004)
       const end=(crew?-.146:-.237)+u*(crew?.041:.078)+.012*sin(18*u+s)
       return [x*(1-v*v*.56)+s*.006*sin(u*4+v)*v,mix(y,end,v),
         mix(z,.083-.021*u,v)+.004*cos(u*42-4*v)+.009*sin(PI*v)]
     }
     strands.cloth(21,13,lock,crew?fadeHair:hair,(u,v)=>.85+.29*sin(38*u+v))
     for(let j=0;j<16;j++){
       const u=(j+.25)/16
       tube(strands,seq(10,v=>{
         const [x,y,z]=lock(u,v)
         return [x+.004*s*v,y-v*.026*R(.16,.91),z+.002,R(.0013,.0024)*(1-.84*v)]
       }),j%7===0&&crew?0x8c725a:any([hair,fadeHair,0x302529]),4)
     }
   }
   for(const k of sides){
     skull.cloth(19,2,(u,v)=>front((u-.5)*.052,-.075+.002*cos(u*tau)+.004*k*v*sin(PI*u),.0034),
       k>0?0x954730:0xc2684d)
   }
   skull.cord([front(-.026,-.075,.004),front(0,-.078,.0046),front(.026,-.075,.004)],.0012,0x532719)
   skull.cloth(49,13,(u,v)=>{
     const a=(u-.5)*tau,y0=.072-.083*fade(.089,.36,abs(u-.5))-.061*fade(.217,.41,abs(u-.5))
     const y=mix(y0,.155,v),[,w,r,z]=section(line,y)
     return [(w+.007)*sin(a)*build,y,z+(r+.007)*cos(a)]
   },hair,(u,v)=>.86+.19*sin(149*u-6*v))
   if(crew){
     // A rush hat with folded edge, a spiral of split bamboo and a tie
     // running past each ear. Tilt the forward brim away from his eyes.
     hat.rings([[0,.018,-.012,.102,.121],[0,.037,-.012,.104,.122],[0,.086,-.012,.094,.111]],indigo,24)
     const brim=(u,v,q=0)=>{
       const a=u*tau,r=.011+.326*v
       return [r*cos(a),.222-.179*v+.013*v**4+.031*v*sin(a)+q+.003*sin(a*4)*v,
         -.036+r*sin(a)]
     }
     hat.cloth(67,20,(u,v)=>brim(u,v),straw,(u,v)=>.81+.135*sin(22*tau*u)+.129*cos(v*33))
     hat.cloth(67,10,(u,v)=>brim(u,v,-.011),hemp,(u,v)=>.76+.21*v)
     tube(hat,seq(63,t=>[...brim(t,1,-.004),.0089]),hemp,6)
     for(let i=0;i<22;i++){
       tube(hat,seq(12,v=>[...brim(i/22,v,-.013),.0034]),straw,5)
     }
     for(let i=0;i<10;i++){
       tube(hat,seq(45,t=>[...brim(t,.14+.078*i,.002),.0018]),i%3?hemp:bronze,4)
     }
     hat.oval(0,.218,-.036,.052,.019,.053,tea,12)
     for(const s of sides){
       tube(hat,[[.158*s,.112,-.013,.003],[.101*s,-.004,.043,.003],[.065*s,-.106,.06,.003],
         [0,-.145,.081,.003]],peat,6,10)
     }
   }else{
     // Soft folded headcloth with an asymmetrically tied knot and two
     // narrow ends carried backwards in the wind.
     const wrap=[[.038,.093,.114,-.013],[.051,.095,.115,-.014],[.081,.095,.114,-.016],
       [.105,.092,.109,-.018],[.131,.087,.101,-.024],[.145,.073,.083,-.032],
       [.152,.049,.069,-.041],[.159,.008,.011,-.047]]
     function cotton(u,y,q=0){
       const a=u*tau,[,r,d,z]=section(wrap,y)
       const f=q+.0014*sin(a*6+6.18*y)
       return [(r+f)*sin(a),y,z+(d+f)*cos(a)]
     }
     hat.cloth(41,22,(u,v)=>cotton(u,.038+.121*v),indigo,(u,v)=>.89+.12*cos(tau*u*7-v))
     hat.cloth(41,5,(u,v)=>cotton(u,.042+.019*v+.004*sin(tau*u),.0025),ink)
     hat.cloth(41,7,(u,v)=>cotton(u,.067+.022*v+.014*sin(tau*u+.34),.0004+.0034*sin(v*PI)),0x202c3c)
     hat.oval(0,.147,-.068,.079,.058,.073,ink,21,.18)
     for(const s of sides){
       hat.oval(.041*s,.126,-.122,.049,.043,.038,indigo,13,-.29*s)
       tails.cloth(5,30,(u,t)=>{
         const d=t*(s>0?.497:.66),w=.041*(u-.5)*(.97-.23*t)
         return [s*(.029+.092*t+.044*sin(5*d))+w*cos(11*d),.129-.49*d+.042*sin(9.21*d)+w*.42,
           -.13-.76*d+.039*sin(d*5.26)+w*sin(11*d)]
       },s>0?ink:indigo,(u,t)=>.77+.24*cos(t*17+u))
     }
   }
   const faceMesh=finish(skull,'眉目',head)
   const eyes=finish(lids,'双眼',head)
   const gaze=finish(pupils,'瞳影',head)
   finish(hat,crew?'竹笠':'软巾',head,crew?paint:ramie)
   const beard=finish(strands,'鬓须',head)
   for(const mesh of [faceMesh,eyes,gaze,beard])mesh.receiveShadow=false
   const ribbons=!crew&&finish(tails,'巾带',head,ramie)
   const flap=ribbons&&wind(ribbons,(x,y,z)=>fade(-.132,-.63,z))
   const sway=wind(beard,(x,y)=>.21*fade(-.12,-.25,y))
   return (t,g,heading,turn,lift=0)=>{
     const shut=gauss(((t+(crew?2.73:5.1))%(crew?4.53:5.867)-1.57)/.068)
     gaze.scale.y=eyes.scale.y=1-.94*shut
     gaze.position.y=eyes.position.y=shut*.003
     // Small eye movements lead the longer turn of the head.
     const glance=Math.tanh(3.72*cos(.79*t+(crew?1.31:.87)))
     gaze.position.x=.0016*glance+.0024*turn
     gaze.position.y+=.00067*sin(1.36*t)-.00051*glance+.00161*lift
     sway(t,g,heading)
     if(flap)flap(t,g,heading)
   }
 }
 function wind(mesh,weight,fixedAbove){
   const geo=mesh.geometry,p=geo.attributes.position,rest=p.array.slice()
   const weights=Float32Array.from({length:p.count},(_,i)=>weight(p.getX(i),p.getY(i),p.getZ(i)))
   const normals=geo.attributes.normal.array
   const fixed=fixedAbove?normals.slice():null
   geo.boundingSphere.radius+=.3
   return (t,g,yaw)=>{
     const s=sin(yaw),c=cos(yaw)
     for(let i=0;i<p.count;i++){
       const k=weights[i]
       if(k<.0001)continue
       const x=rest[i*3],y=rest[i*3+1],z=rest[i*3+2]
       const f=sin(3.9*t+7.89*z+2.8*y+4.05*x)
       const w=sin(6.83*t+9.47*z+14.88*x+.398*f)
       const fore=.026+g*(.178+.059*f+.028*w),side=.05*g*w+.032*f
       p.setXYZ(i,x+k*(s*fore+c*side),y+k*(.036+g*(.133+.041*f+.053*w)),z-k*(c*fore-s*side))
     }
     p.needsUpdate=true
     geo.computeVertexNormals()
     if(fixed)for(let i=0;i<p.count;i++)if(rest[3*i+1]>fixedAbove){
       const k=i*3
       normals[k]=fixed[k];normals[k+1]=fixed[k+1];normals[k+2]=fixed[k+2]
     }
   }
 }

 // Fingers close individually round a shaft whose axis is local X. The
 // modeled palm and the sleeve have a common wrist centre just behind it.
 function grip(b,x,s,skin){
   b.oval(x,.028,-.023,.047,.027,.049,skin,13,.08*s)
   tube(b,[[x,.027,-.109,.033,.029],[x,.027,-.075,.035,.03],
     [x,.029,-.041,.044,.026],[x,.03,-.008,.043,.024]],skin,11)
   for(let j=0;j<4;j++){
     const l=x+(j-1.5)*.02*s,d=abs(j-1.33)*.003
     tube(b,[[l,.033,-.023,.0116],[l+.001*s,.035,.006,.0115],[l+.002*s,.022,.025,.0109],
       [l+.002*s,.003,.031,.0102],[l-.002*s,-.017,.024,.0097],[l-.004*s,-.024+d,.005,.0083],
       [l-.004*s,-.024+d,.002,.004]],skin,8,13)
     b.oval(l+.002*s,.024,.026,.008,.008,.006,skin,7)
   }
   tube(b,[[x-.024*s,.026,-.038,.015],[x-.041*s,.016,-.036,.015],
     [x-.047*s,-.003,-.027,.013],[x-.041*s,-.018,-.014,.011],
     [x-.028*s,-.023,-.002,.008]],skin,9,12)
 }
 function boots(b,s,x,z,colour){
   b.rings([[x,0,z+.037,.059,.14],[x,.012,z+.037,.063,.146],
     [x,.023,z+.037,.064,.142]],hemp,17)
   b.rings([[x,.019,z+.037,.063,.145],[x,.057,z+.038,.06,.143],
     [x,.068,z+.034,.059,.12],[x,.083,z+.017,.057,.097],
     [x,.128,z-.013,.051,.068],[x,.211,z-.013,.053,.07]],colour,17)
   b.oval(x,.058,z+.163,.051,.034,.026,colour,10)
   tube(b,[[x-s*.052,.061,z+.155,.004],[x,.084,z+.179,.005],[x+s*.052,.061,z+.155,.004]],hemp,6,8)
 }
 function traveller(){
   const base=group(detail,'舟上唐人',-.213,deck+.001,1.214)
   base.rotation.y=.728
   const waist=group(base,'随舟倾身',0,.904)
   const torso=group(waist,'圆领',0,-.904)
   const head=group(torso,'望峡',0,1.628,.035)
   const bootsAndHems=batch(),cloak=batch(),shirt=batch(),sleeves=batch(),belt=batch(),silk=batch()
   const cloth=0xdedfcf,lining=0xb9cfc1,blue=0x385d69,rust=0x973521
   const shade=(u,v)=>.805+.09*cos(12*tau*u-2*v)+.085*sin(9*tau*u+2*v)+.15*v
   for(const s of sides)boots(bootsAndHems,s,.097*s,.056*s,ink)
   // A front panel and the gathered rear carry different folds below the
   // belt. The train and its selvedge deform as one piece.
   const pattern=[[.074,.287,.236],[.176,.281,.219],[.42,.241,.176],[.756,.204,.142],
     [.91,.172,.129],[.998,.177,.136],[1.14,.194,.137],[1.291,.211,.141],[1.387,.222,.119],
     [1.439,.154,.099],[1.478,.092,.083]]
   function coat(u,y,r=0){
     const [,x,z]=section(pattern,y),a=u*tau
     const k=fade(1.039,.154,y)
     const drape=.009*sin(12*a-.91*y)+.006*cos(9*a+2*y)+.003*cos(22*a-4*y)
     const f=r+drape*(.74+1.044*k)
     const drift=.034*k*k*cos(a+.21)
     return [(x+f)*cos(a)+.017*k+.061*k*k*(1-sin(a)),y+k*k*(.028+.034*sin(5*a)+drift),
       (z+f)*sin(a)-.036*k-.094*k*k*(1-sin(a))]
   }
   stripe(cloak,coat,.074,.972,58,26,cloth,shade)
   for(const [a,z,c] of [[.074,.104,blue],[.104,.112,straw],[.112,.136,lining],[.136,.14,blue]]){
     stripe(cloak,(u,y)=>coat(u,y,.004),a,z,58,2,c,shade)
   }
   stripe(shirt,coat,.887,1.478,53,21,cloth,shade)
   shirt.rings([[0,1.394,.005,.079,.069],[0,1.468,.017,.068,.067],
     [0,1.534,.032,.059,.058],[0,1.603,.036,.056,.061]],0xd58a60,19)
   // A round outer collar with a narrow strip of linen turned out at
   // the neck. The overlap is carried across to one side beneath it.
   shirt.rings([[0,1.409,.01,.131,.102],[0,1.449,.01,.119,.097],[0,1.48,.013,.101,.092],
     [0,1.492,.015,.082,.084],[0,1.485,.016,.058,.06]],blue,37)
   shirt.rings([[0,1.483,.014,.104,.102],[0,1.502,.016,.079,.081],[0,1.495,.016,.054,.054]],linen,37)
   // Collar and shoulders are one draped surface. The yoke tapers
   // back into the folds of the chest and sleeves at the lower seam.
   const cut=[
     [0,.105,.099,1.48],[.19,.15,.12,1.455],[.55,.251,.152,1.411],
     [.748,.3,.146,1.37],[.868,.324,.145,1.333],[.955,.319,.139,1.301],
     [1,.238,.107,1.217]]
   function yoke(u,v,h=0){
     const a=tau*u,[,rx,rz,y]=section(cut,v),x=cos(a),z=sin(a)
     const crease=.006*v*v*(cos(13*a-3*v)+.74*sin(9*a+v))
     const curve=d=>Math.sign(d)*abs(d)**(1-.317*v)
     return [(rx+h+crease)*curve(x),y-.011*z*z*v*v+.62*h,
       (rz+h+crease)*curve(z)+.01*(1-v)]
   }
   const stitch=(u,v)=>yoke(u,v,.002)
   shirt.cloth(71,23,(u,v)=>yoke(u,v),cloth,(u,v)=>.96+.04*sin(13*tau*u-3*v))
   for(const [a,b,c] of [[0,.24,blue],[.24,.287,indigo],[.287,.319,straw],
     [.319,.342,indigo],[.392,.415,blue],[.458,.497,lining]]){
     stripe(shirt,stitch,a,b,71,2,c)
   }
   // A woven ripple in the dark collar, scarcely visible from a distance.
   shirt.cloth(178,2,(u,v)=>yoke(u,.123+.053*sin(14*tau*u)+.021*(v-.5),.0036),0x769088)
   stripe(shirt,(u,y)=>coat(.19+.048*u+.001*(y-1),y,.005),1.02,1.29,6,7,lining)
   stripe(shirt,(u,y)=>coat(.188+.006*u,y,.008),1.02,1.29,2,7,0x789d9b)
   // The wide sleeve drops far below the elbow. Hold its upper seam in
   // place while the empty cloth between elbow and cuff catches the wind.
   for(const s of sides){
     const path=s>0?[
       [0,.147,1.394,.004,.038,.067],[.082,.194,1.367,-.002,.091,.094],[.16,.21,1.314,-.003,.114,.115],
       [.34,.245,1.181,-.016,.117,.135],[.51,.274,1.085,-.067,.113,.132],
       [.67,.278,1.019,-.095,.116,.133],[.82,.275,.941,-.17,.097,.137],
       [1,.264,.885,-.261,.085,.121]
     ]:[
       [0,.148,1.395,.011,.035,.068],[.082,.191,1.366,.007,.091,.095],[.16,.209,1.325,.006,.111,.122],
       [.33,.252,1.193,.013,.103,.133],[.5,.266,1.076,.095,.135,.172],
       [.64,.24,1.025,.193,.111,.182],[.8,.206,1.042,.241,.101,.192],
       [1,.108,1.064,.227,.087,.203]
     ]
     function fold(u,t,h=0){
       const [,x,y,z,r,d]=section(path,t),a=u*tau
       const drop=fade(.26,.86,t),turn=s>0?-.111*drop:drop*1.09
       const pinch=h+.009*cos(6*a-2*t)+.004*sin(11*a+2*t)
       const dx=(r+pinch)*cos(a),dy=(d+pinch)*sin(a)
       const gather=(1+s*sin(a))*drop
       const angle=(s>0?-1.323:1.44)*drop
       return [s*(x+dx*cos(turn)-.006*gather),y+dy*sin(angle)-.09*gather,
         z+dx*sin(turn)+dy*cos(angle)+s*.037*gather]
     }
     sleeves.cloth(36,24,(u,v)=>fold(u,v),cloth,(u,v)=>.838+.174*sin(u*tau*6-2*v)+.052*cos(19*u))
     for(const [a,b,c] of [[.852,.867,blue],[.867,.881,linen],[.881,.958,blue],[.958,.978,straw],[.978,1,indigo]]){
       stripe(sleeves,(u,t)=>fold(u,t,.004),a,b,36,2,c)
     }
     sleeves.cloth(34,3,(u,v)=>tween(fold(u,1),s>0?[.265,.897,-.217]:[-.11,1.096,.226],v),indigo,.54)
   }
   for(const [y,h,r,d,c] of [[.903,.124,.21,.154,rust],[.934,.079,.215,.159,tea],
     [.931,.011,.217,.162,gold],[1.007,.01,.216,.162,straw]]){
     belt.rings([[0,y,0,r,d,-.023],[0,y+h,0,r,d,-.019]],c,33)
   }
   for(let j=0;j<13;j++){
     const a=tau*(j+.14)/13
     belt.oval(.215*cos(a),.972-.021*cos(a),.16*sin(a),.012,.011,.011,bronze,7)
   }
   belt.oval(.018,.971,.164,.05,.034,.01,gold,12)
   belt.oval(.018,.971,.171,.03,.02,.01,jade,9)
   for(const s of sides){
     const pennon=(u,v,extra=0)=>{
       const l=v*(s>0?.444:.599),w=(u-.5)*.058
       return [.076+s*(.022+.142*l)+w*cos(6.76*l),.956-.788*l+.011*sin(14*l)+.008*s,
         -.148-.683*l+w*sin(8*l)+.016*sin(l*11+s)-extra]
     }
     silk.cloth(7,23,(u,v)=>pennon(u,v),s<0?rust:cinnabar,(u,v)=>.82+.14*cos(12*v)+.099*cos(9*u))
     for(const y of [.884,.93])stripe(silk,(u,v)=>pennon(u,v,.003),y,y+.011,7,1,straw)
   }
   // One small celadon pendant suspended from the far side of the belt.
   tube(belt,[[-.161,.988,-.108,.005],[-.19,.903,-.127,.005],[-.197,.796,-.141,.004]],rust)
   tube(belt,seq(22,t=>[-.204,.777+.046*sin(tau*t),-.127+.035*cos(tau*t),.010]),jade,7)
   belt.oval(.097,.963,-.151,.056,.036,.033,rust,11)
   // The other hand rests lightly above the belt, emerging through
   // the deep sleeve instead of hanging beyond an empty circular cuff.
   const flesh=0xe3a275
   tube(belt,[[-.176,1.07,.216,.038,.032],[-.136,1.071,.218,.036,.033],[-.11,1.071,.218,.034,.034],
     [-.068,1.067,.207,.043,.03],[-.045,1.059,.195,.043,.023],[-.027,1.059,.192,.039,.016]],flesh,11,13,[0,1,0])
   for(let j=0;j<4;j++){
     const y=1.085-j*.0195,d=.064-.008*abs(j-1.16)
     tube(belt,[[-.052,y+.007,.196,.0117],[-.011,y,.188,.0108],
       [d*.36,y-.003,.179,.0102],[d*.666,y-.012-.003*j,.168,.0091],
       [d*.779,y-.018-.003*j,.161,.0045]],flesh,8,10,[0,1,0])
     belt.oval(-.025,y+.005,.196,.012,.011,.011,flesh,7)
     belt.oval(d*.551,y-.007-.002*j,.179,.007,.005,.002,0xf2be95,6,-.382)
   }
   tube(belt,[[-.085,1.087,.201,.018],[-.055,1.103,.192,.016],
     [-.038,1.117,.176,.014],[-.027,1.128,.15,.011],
     [-.019,1.134,.139,.005]],flesh,9,11,[0,1,0])
   // Rolled letter in the near hand, separate fingertips around the roll.
   const fist=group(torso,'手中尺素')
   fist.rotation.set(2.38,-.478,.131,'YXZ')
   const note=batch()
   tube(note,[[-.178,0,0,.024],[-.174,0,0,.026],[.217,0,0,.026],[.22,0,0,.024]],cream,23)
   for(const x of [-.178,.22]){
     const s=Math.sign(x)
     note.oval(x,0,0,.002,.024,.024,linen,15)
     tube(note,seq(46,t=>{
       const u=t*tau*2.6,r=.009+t*.015
       return [x+.002*s,r*cos(u),r*sin(u),.00074]
     }),straw,4)
     note.oval(x+.003*s,0,0,.004,.009,.009,wood,10)
     note.oval(x+.005*s,0,0,.006,.006,.006,bronze,10)
     const i=x-.048*s
     for(const [k,w,c] of [[0,.015,rust],[.016,.004,gold],[.023,.002,tea],[.031,.004,bronze]]){
       note.branch([i-k*s,0,0],[i-(k+w)*s,0,0],.0276,c,.0276,19)
     }
     tube(note,seq(14,t=>[i-.009*s,.027*cos(t*PI),-.027*sin(t*PI),.0015]),straw,5)
     note.oval(i-.007*s,0,-.029,.006,.007,.005,hemp,7)
   }
   // Torn edge turned up around the outermost wrap of the paper.
   note.cloth(41,11,(u,v)=>{
     const a=.895+1.593*v,r=.0261+v*v*(.0011+.00072*cos(29*u))
     return [u*.389-.173,r*cos(a),r*sin(a)]
   },linen)
   grip(note,0,1,0xdf9b6a)
   finish(note,'卷与手',fist)
   finish(bootsAndHems,'履',base)
   const skirt=finish(cloak,'袍裾',base,ramie)
   const yokeMesh=finish(shirt,'圆领素衣',torso,ramie)
   const sleeved=finish(sleeves,'广袖',torso,ramie)
   // Blend the normals and reflected light across the seam where the
   // cut of the shoulder changes from the yoke into the loose sleeve.
   function tailor(mesh){
     const {position:p,normal:n,color:c}=mesh.geometry.attributes
     const axis=V(),normal=V(),base=new T.Color(cloth)
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
       const k=fade(1.21,1.269,y)*fade(1.392,1.343,y)
       if(k<.001||c.getX(i)<.333)continue
       normal.fromBufferAttribute(n,i)
       axis.set(x*abs(x),.008+.309*(y-1.261),z*abs(z)*3.74).normalize()
       if(axis.dot(normal)<0)axis.negate()
       normal.lerp(axis,.919*k).normalize()
       n.setXYZ(i,normal.x,normal.y,normal.z)
       const f=.933+.037*cos(35*x+18*z-7*y)
       c.setXYZ(i,mix(c.getX(i),base.r*f,k),mix(c.getY(i),base.g*f,k),mix(c.getZ(i),base.b*f,k))
     }
   }
   tailor(yokeMesh);tailor(sleeved)
   finish(belt,'束带佩玉',torso)
   const loose=finish(silk,'飘带',torso,ramie)
   const face=portrait(head,false)
   const beltWind=wind(loose,(x,y)=>fade(.95,.481,y))
   const skirtWind=wind(skirt,(x,y,z)=>fade(.927,.137,y)*(.108+.672*fade(.138,-.227,z)))
   const sleeveWind=wind(sleeved,(x,y)=>.51*fade(x>0?.796:1.054,.558,y),1.13)
   return (t,g,speed,turn,aim)=>{
     const breath=sin(t*1.64+.61)
     // Counter the rocking of the boat around the wrist, never letting
     // the hand detach from its sleeve.
     fist.rotation.y=-.478+.091*sin(t*.684)+.077*speed
     fist.rotation.x=2.38+.033*sin(t*1.13)
     fist.position.set(.265,.897,-.217).sub(V(0,.027,-.103).applyEuler(fist.rotation))
     // A change of bearing begins in the eyes. For a large turn the
     // shoulders follow before the neck reaches its comfortable limit.
     const {weight,bearing,altitude}=aim
     const lift=altitude*weight
     const idle=.09+.124*cos(.395*t-.561)
     const shoulder=mix(idle,max(-.11,min(.365,(bearing-1.02)*.32)),weight)
     waist.rotation.set(-.034+.064*speed+.019*sin(.97*t)-.082*lift,
       shoulder,.013*cos(1.09*t)+.049*lift)
     const heading=base.rotation.y+shoulder
     const gaze=.606+.33*cos(.49*t-.29)+.102*sin(.243*t+.46)+turn*speed*.631
     const yaw=max(-.733,min(1.12,mix(gaze,bearing-heading,weight)))
     head.position.y=1.628+.0036*breath
     head.rotation.set(-.013-.116*g+.053*sin(.714*t)-.444*lift,yaw,.051*breath,'YXZ')
     face(t,g,heading+yaw,mix(turn,bearing-heading-yaw,weight),lift)
     beltWind(t,g,heading);skirtWind(t,g,heading);sleeveWind(t,g,heading)
   }
 }

 // A single long sweep bends outboard over a pivot. Its blade changes
 // pitch as it turns, instead of lifting out of the water on each beat.
 const fulcrum=[.708,.79,-2.12]
 function oar(){
   const shaft=group(detail,'摇橹',...fulcrum)
   const woodwork=batch(),handle=batch()
   tube(woodwork,[[-1.103,0,0,.002],[-1.097,0,0,.027],[-1.073,0,0,.031],[-.997,0,0,.022],
     [-.466,0,0,.023],[-.302,0,0,.029],[-.094,0,0,.039],[.036,0,0,.049],
     [.262,0,0,.044],[.675,0,0,.037],[1.256,0,0,.051],[1.716,0,0,.029]],wood,15,11,[0,1,0])
   for(const x of [-1.038,-.413,-.079,.028,.141,1.194]){
     const r=x<-.2?.028:x>1?.055:.053
     for(let j=0;j<4;j++){
       handle.branch([x+.018*j,0,0],[x+.018*j+.018,0,0],r,j===0||j===3?tea:hemp,r,13)
     }
   }
   handle.oval(-1.096,0,0,.004,.023,.023,tea,12)
   const blade=group(shaft,'转叶')
   const vane=batch()
   tube(vane,[[1.151,0,0,.043,.039],[1.298,0,0,.043,.076],[1.463,.005,0,.032,.126],
     [1.627,.012,0,.027,.145],[2.103,.049,0,.023,.157],[2.196,.051,0,.019,.142],
     [2.267,.052,0,.013,.087],[2.299,.052,0,0,.001]],cedar,17,26,[0,1,0])
   for(const s of sides){
     tube(vane,[[1.305,.023,.023*s,.006],[1.59,.029,.108*s,.009],
       [1.999,.058,.135*s,.007],[2.203,.064,.106*s,.004]],tea,6,11)
   }
   tube(vane,[[1.187,.016,0,.033],[1.496,.032,0,.031],[1.976,.062,0,.013],
     [2.263,.058,0,.003]],wood,8,17)
   finish(woodwork,'橹杆',shaft)
   finish(vane,'橹叶',blade)
   // A loose lashing at the thole, seen whenever the rower's hands
   // reverse their travel. Its bight is carried around the same pivot.
   for(let i=-1;i<=1;i++){
     tube(handle,seq(19,t=>{
       const a=(t*1.03-.57)*tau
       return [.012*i+.017*cos(a),.061*cos(a)-.008,.058*sin(a),.006]
     }),hemp,6)
   }
   const gripAt=s=>s<0?-.897:-.555
   for(const s of sides)grip(handle,gripAt(s),s,0xb86d43)
   finish(handle,'握橹的双手',shaft)
   function move(t,q,speed){
     // Even at rest the river tugs gently on the blade.
     const swing=.047+.288*speed
     const angle=.021+swing*sin(q)+.033*speed*sin(2*q-.62)
     const pitch=.548+.023*sin(t*1.13)+.037*speed*sin(q*2+.271)
     shaft.rotation.set(0,angle,-pitch,'YXZ')
     blade.rotation.x=-.61*cos(q)*(.16+.84*speed)
     const k=fulcrum[1]/sin(pitch)
     return V(k,0,0).applyQuaternion(shaft.quaternion).add(shaft.position)
   }
   const wrist=s=>V(gripAt(s),.027,-.092).applyQuaternion(shaft.quaternion).add(shaft.position)
   return {move,wrist}
 }
 // Two lengths and a bend pole for each arm. Solve towards the grip
 // AFTER changing the angle of the oar, including shoulders and balance.
 function rowingArm(base,s){
   const upper=batch(),fore=batch(),sleeve=0xa55b32
   const tubeY=(b,rows,c,wrinkle=0)=>{
     b.cloth(19,16,(u,t)=>{
       const a=u*tau,y=mix(rows[0][0],rows[rows.length-1][0],t)
       const r=section(rows,y)[1]+wrinkle*(.006*cos(6*a-4*t)+.004*cos(13*a+1.21*t)+.005*sin(19.74*t))
       return [r*cos(a),-y,r*sin(a)]
     },c,(u,v)=>.901+.088*sin(tau*6*u-2.67*v)+.048*sin(25*v))
   }
   tubeY(upper,[[-.089,.016],[-.062,.066],[-.022,.093],[.127,.097],
     [.26,.087],[.31,.084],[.346,.067],[.361,.023]],sleeve,.82)
   upper.oval(0,-.303,0,.092,.085,.095,sleeve,13)
   tubeY(fore,[[-.053,.045],[.016,.088],[.059,.092],[.099,.081],[.107,.053]],sleeve,.61)
   for(const [y,h,r,c] of [[.042,.019,.098,hemp],[.059,.046,.095,tea],[.082,.008,.097,straw],
     [.102,.016,.079,linen]]){
     fore.rings([[0,-y,0,r],[0,-y-h,0,r-.006]],c,16)
   }
   fore.rings([[0,-.113,0,.071],[0,-.115,0,.049]],linen,15)
   tubeY(fore,[[.061,.046],[.113,.059],[.187,.052],[.261,.036],[.304,.033],[.322,.031]],0xb56b42)
   // A rolled narrow cuff and two soft creases across the elbow.
   for(const [y,r] of [[.236,.092],[.255,.09]]){
     upper.rings([[0,-y,0,r],[0,-y-.005,0,r+.003],[0,-y-.015,0,r]],0x934d29,17)
   }
   const arm=finish(upper,s>0?'左臂':'右臂',base,ramie)
   const elbow=finish(fore,s>0?'左前臂':'右前臂',base)
   const down=V(0,-1,0)
   function pose(mesh,start,end,length){
     const axis=end.clone().sub(start)
     mesh.position.copy(start)
     mesh.scale.y=axis.length()/length
     mesh.quaternion.setFromUnitVectors(down,axis.normalize())
   }
   return (chest,wrist)=>{
     const a=V(.195*s,.478,.013).applyQuaternion(chest.quaternion).add(chest.position)
     const b=wrist.clone().sub(base.position),dir=b.clone().sub(a)
     const span=max(.06,dir.length())
     dir.normalize()
     const along=(span*span+.31**2-.304**2)/(2*span)
     const height=sqrt(max(.001,.31**2-along*along))
     const out=V(s*1.03,-.94,-.38)
     out.addScaledVector(dir,-out.dot(dir)).normalize()
     const joint=a.clone().addScaledVector(dir,along).addScaledVector(out,height)
     pose(arm,a,joint,.31);pose(elbow,joint,b,.304)
   }
 }
 function boatman(){
   const base=group(detail,'艄公',-.043,deck,-2.684)
   const trunk=group(base,'侧身换劲',0,.812)
   const back=group(trunk,'短褐',0,-.812)
   const skull=group(back,'笠下',0,1.563,.062)
   const lower=batch(),top=batch(),scarf=batch()
   for(const s of sides){
     const x=.172*s,z=s*.094
     boots(lower,s,x,z,peat)
     const knee=[x*.933,.423,z+.086]
     tube(lower,[[x,.13,z,.043,.051],[x,.319,z+.057,.055,.061],
       [...knee,.08,.091],[x*.714,.591,z*.55,.083,.096],[x*.41,.743,.009,.095,.086]],
       indigo,18,14)
     for(let i=0;i<8;i++){
       const y=.118+i*.032,r=.079+i*.0022
       lower.rings([[x,y,z+.219*(y-.115),r,r+.005,s*.014],
         [x,y+.022,z+.219*(y-.114),r+.005,r+.008,-s*.009],
         [x,y+.045,z+.219*(y-.111),r+.001,r+.012,s*.012]],i%3?0x7a705b:0x8e8265,14)
     }
   }
   const body=[
     [.567,.281,.214],[.758,.238,.193],[.877,.177,.139],[.983,.205,.151],
     [1.157,.221,.16],[1.311,.234,.14],[1.362,.19,.103],[1.408,.083,.091]]
   top.cloth(43,23,(u,v)=>{
     const y=mix(.552,1.408,v),a=u*tau,[,x,z]=section(body,y)
     const f=.008*cos(11*a+v*3.64)+.006*cos(7*a-.97*v)
     return [(x+f)*cos(a),y+.046*cos(5*a)*(1-v)**6,(z+f)*sin(a)]
   },0xa45e37,(u,v)=>.86+.097*cos(7*tau*u-v*5)+.079*cos(12*tau*u+v*2))
   top.rings([[0,1.272,.009,.086,.088],[0,1.402,.027,.074,.078],
     [0,1.493,.052,.059,.061],[0,1.526,.05,.061,.071]],0xad6641,19)
   // A sleeveless indigo waistcoat, split at the front.
   for(const s of sides){
     const vest=(u,v,k=0)=>{
       const y=mix(.842,1.392,v),[,rx,rz]=section(body,y)
       const a=mix(.634-.325*v,PI+.012,u)
       const f=.03+.006*cos(7*a-.5*v)+k
       return [(rx+f)*sin(a)*s,y+.005*(u-.5)*s,(rz+f)*cos(a)]
     }
     top.cloth(26,18,(u,v)=>vest(u,v),0x3f5055,(u,v)=>.79+.18*cos(26*u+v))
     top.cloth(2,18,(u,v)=>vest(u*.032,v,.004),hemp)
     top.cloth(2,18,(u,v)=>vest(.032+u*.009,v,.004),tea)
     top.cloth(21,2,(u,v)=>{
       const y=1.401-u*(s>0?.52:.271)-.014*v,x=(.064-u*(s>0?.201:.097)+.037*v)*s
       const [,rx,rz]=section(body,y)
       return [x,y,rz*sqrt(max(.21,1-(x/rx)**2))+.025+.006*s]
     },s>0?0xab7647:tea)
   }
   top.rings([[0,1.349,.01,.172,.139],[0,1.376,.016,.158,.131,-.02],
     [0,1.409,.021,.123,.106],[0,1.423,.024,.089,.093],[0,1.409,.027,.062,.062]],tea,31)
   top.rings([[0,1.38,.016,.163,.138],[0,1.387,.018,.158,.133]],hemp,33)
   top.rings([[0,1.349,.01,.174,.141],[0,1.361,.012,.17,.141]],0x3e221d,33)
   for(let i=0;i<3;i++){
     const y=.788+i*.037
     top.rings([[0,y,0,.238,.189,-.013],[0,y+.028,0,.242,.189,.006],
       [0,y+.053,0,.236,.183,.016]],i===2?tea:0x693b26,27)
   }
   top.oval(.056,.864,.182,.055,.032,.039,wood,11)
   for(const s of sides){
     scarf.cloth(5,19,(u,v)=>[.056+.066*(u-.5)+.054*v*s,.863-v*(s>0?.186:.243),
       .189+.035*sin(v*4+.12*u)+.061*v],s<0?tea:0x673629)
   }
   finish(lower,'绑腿与草履',base,ramie)
   finish(top,'短褐与褙心',back,ramie)
   finish(scarf,'腰巾',back,ramie)
   const face=portrait(skull,true)
   const arms=sides.map(s=>rowingArm(base,s)),sweep=oar()
   return (t,q,g,speed,turn)=>{
     const thrust=sin(q)*speed,beat=cos(q)*speed
     const breath=sin(1.396*t+.261)
     trunk.rotation.set(.126+.197*thrust+.071*speed+.019*breath,.256-.156*beat,.04*beat-.026,'YXZ')
     trunk.position.z=.064*thrust
     trunk.position.y=.811-.023*abs(thrust)+.008*breath
     skull.rotation.set(-.124-.158*thrust-.064*speed+.078*sin(.724*t),
       -.052+.186*sin(.64*t+.543)+.133*beat+turn*.72,-.029*sin(q),'YXZ')
     const blade=sweep.move(t,q,speed)
     for(let i=0;i<2;i++)arms[i](trunk,sweep.wrist(sides[i]))
     face(t,g,.21,turn)
     return blade
   }
 }

 // A wake is left in the channel, not on the back of the boat. Sample
 // its actual course behind the stern at 2 m intervals. The incoming
 // waves remain level as the boat pitches and rolls across them.
 function wake(){
   const path=seq(9,()=>new T.Vector3())
   const uniforms={route:{value:path},stamp:{value:0},drive:{value:0},run:{value:0},
     hit:{value:new T.Vector2()},light:{value:0},high:{value:0},size:{value:590}}
   const surface=window.ShanTorrent?.wakeHeight||(
     window.ShanChannel?`
       float wakeHeight(vec2 p,float t,float clearWater,float flood){
         float z=p.y;
         float width=10.7+1.78*cos(z*.057-.83)+1.13*sin(.115*z);
         float centre=-112.+12.*sin((z+139.)*.043)+4.3*sin(z*.079+.38);
         float x=(p.x-centre)/(width+3.4*flood);
         float race=(1.-smoothstep(9.3,13.5,width))*(1.-.9*clearWater);
         float rapid=sin(z*1.82-6.7*t+1.7*sin(2.41*x+z*.32))+.43*cos(z*3.81-t*9.1+x*8.);
         float top=.034+.071*race+(.037+.072*race)*rapid*(.39+.68*abs(x))*.35;
         return smoothstep(-276.,-233.,z)*(1.-smoothstep(-15.,24.,z))*(6.18*flood+max(.004,top));
       }
     `:'float wakeHeight(vec2 p,float t,float k,float h){return 0.;}')
   const waterline=`
     float sideWidth(float z){
       float u=clamp(z/3.59,-1.,1.);
       return .922*(.903-.251*u*u-(u>0.?.587:.39)*u*u*u*u);
     }
   `
   const shared=waterline+`
     uniform float stamp,drive,run,light,high;
     uniform vec2 hit;
     `+surface+`
     vec3 level(vec2 p,float h){
       vec2 axis=normalize(modelMatrix[2].xz);
       vec2 q=modelMatrix[3].xz+vec2(axis.y,-axis.x)*p.x+axis*p.y;
       return vec3(q.x,wakeHeight(q,stamp,light,high)+h,q.y);
     }
     float front(float r){
       return .145+.735*(1.-exp(-.93*r))+.215*max(0.,r-1.82);
     }
   `
   const skin=new T.ShaderMaterial({
     uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
     vertexShader:shared+`
       uniform vec3 route[9];
       varying vec2 boat;
       varying float swell;
       void main(){
         float z=position.z,x=position.x;
         float u=clamp(-.5*z,0.,7.998);
         int k=int(floor(u));
         vec3 curve=mix(route[k],route[k+1],fract(u))*smoothstep(1.65,6.47,-z);
         vec2 p=curve.xy+vec2(x*cos(curve.z),z-x*sin(curve.z));
         boat=vec2(x,z);
         float r=max(0.,3.25-z);
         float ridge=abs(x)-front(r);
         float gap=abs(x)-sideWidth(z);
         float edge=exp(-15.*abs(gap))*smoothstep(-3.3,-2.4,z);
         float crest=exp(-7.*abs(ridge))*exp(-.103*r);
         float w=sin(z*7.1+run*5.6+x*6.2)+.51*cos(z*13.9+run*7.1);
         float oar=exp(-5.1*length(hit-boat));
         swell=drive*(.079*edge+.097*crest)*(1.+w*.24)*smoothstep(0.,.44,r)+.031*oar;
         if(abs(z)<3.55)swell*=smoothstep(-.042,.068,gap);
         vec3 q=level(p,.0063+swell+.0014*w);
         gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
       }
     `,
     fragmentShader:waterline+`
       uniform float stamp,drive,run;
       uniform vec2 hit;
       varying vec2 boat;
       varying float swell;
       float hash(vec2 uv){
         vec3 v=fract(uv.xyx*vec3(.213,.196,.218));
         v+=dot(v,v.yzx+31.4);
         return fract((v.x+v.y)*v.z);
       }
       float sea(vec2 uv){
         vec2 i=floor(uv),k=fract(uv);
         k=k*k*(3.-2.*k);
         return mix(mix(hash(i),hash(i+vec2(1.,0.)),k.x),
                    mix(hash(i+vec2(0.,1.)),hash(i+1.),k.x),k.y);
       }
       float bell(float v){return exp(-v*v);}
       void main(){
         float x=boat.x,z=boat.y,r=3.36-z;
         float edge=abs(x)-sideWidth(z);
         // A wave can rise above the floorboards only outside the hull.
         if(abs(z)<3.53 && edge<.027)discard;
         float fore=.145+.735*(1.-exp(-.93*max(0.,r)))+.215*max(0.,r-1.82);
         float arc=abs(x)-fore;
         float hull=smoothstep(0.,.45,r)*(1.-smoothstep(2.82,3.55,-z));
         float cut=smoothstep(-.26,.29,r)*(1.-smoothstep(12.6,18.1,r));
         float stern=-z-2.34;
         float k=length(boat-hit);
         if((arc>1.38||cut<.001)&&(hull<.01||edge>.27)&&k>1.21)discard;
         vec2 p=vec2(x,z+run*.894);
         float body=sea(p*vec2(7.1,2.2)+vec2(.51*stamp,.26*stamp));
         float spray=sea(p*vec2(23.1,9.3)+body*1.17);
         float fine=sea(p*vec2(81.,39.)+.51*spray-vec2(stamp,0.));
         float lace=.36*body+.37*spray+.27*fine;
         float twist=.107*(body-.5)+.031*(spray-.5);
         float foam=bell((edge-.025+twist)/.103)*hull;
         float w=arc+twist*(1.3+.18*r);
         float wash=bell(w/(.091+.013*r))+.37*bell((w+.22+.021*r)/.086);
         wash+=.18*bell((w-.15)/.094);
         float fan=wash*cut*exp(-.119*max(0.,r-2.));
         float trail=smoothstep(-.5,1.25,stern)*(1.-smoothstep(1.46,10.9,stern));
         float rear=bell((abs(x)+twist-.41-.087*stern)/(.22+.043*max(0.,stern)));
         float froth=trail*(.87*rear+.47*bell((x+twist)/.54)*spray);
         float wave=foam*.92+fan+froth;
         float rings=sin(31.*k-8.1*stamp+2.14*body+.71*spray);
         float splash=bell(k*3.7)+.46*bell(k*1.67)*rings*rings;
         // A small family of eddies shed downstream on alternate strokes.
         float behind=hit.y-z;
         float stir=exp(-1.57*abs(behind))*smoothstep(.09,.61,behind);
         float track=x-hit.x+.119*sin(5.3*behind-2.74*stamp)+twist;
         float curl=stir*bell(track/(.169+.103*abs(behind)))*spray;
         float churn=drive*(wave+1.22*curl)+(.225+.596*drive)*splash;
         float dots=smoothstep(.36,.75,.38*churn+.71*lace);
         float white=smoothstep(.044,.927,churn*(.29+.95*dots))+.14*smoothstep(.05,.128,swell);
         float lip=bell((edge-.031+twist)/.055)*hull;
         float dark=hull*bell(edge/.18)*.36+.18*bell((w+.12)/.103)*cut*drive;
         float shade=clamp(white*.92+.084*lip+(.059+.072*drive)*splash,0.,1.);
         float a=clamp(shade+dark,0.,.91);
         vec3 color=mix(vec3(.026,.122,.096),vec3(.84,.99,.85)+.116*fine,shade/max(.001,shade+dark));
         gl_FragColor=vec4(color,a);
       }
     `
   })
   const b=batch()
   b.cloth(62,131,(u,v)=>{
     const z=3.71-v*18.51,w=min(5.92,1.04+(3.71-z)*.453)
     return [(2*u-1)*w,0,z]
   },0xffffff)
   const wake=b.finish('分水与尾浪',detail,skin)
   wake.frustumCulled=false;wake.userData.noTouch=true
   wake.renderOrder=1
   // Bow spray follows little ballistic arcs. Flecks are not painted on
   // the side of the hull; the near rail occludes them from inside.
   const grains=new T.BufferGeometry(),seed=[]
   for(let i=0;i<204;i++)seed.push(i%2?R(.03,1):R(-1,-.03),R(),R())
   grains.setAttribute('position',new T.Float32BufferAttribute(seed,3))
   const glints=new T.Points(grains,new T.ShaderMaterial({
     uniforms,transparent:true,depthWrite:false,
     vertexShader:shared+`
       varying float fade;
       uniform float size;
       void main(){
         float s=sign(position.x),r=abs(position.x),v=position.z;
         float u=fract(position.y+stamp*(1.6+.96*v)+.063*run);
         float z=3.061-2.66*r-u*(.49+1.46*drive);
         float x=s*(sideWidth(z)+.054+u*(.084+.18*v));
         float h=.012+drive*((.073+.173*v)*4.*u*(1.-u)+.019);
         if(v<.19){
           x=hit.x+.58*position.x*u;
           z=hit.y-.885*u*drive;
           h=.016+u*(1.-u)*(.41+.19*r);
         }
         vec3 q=level(vec2(x,z),h);
         gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
         gl_PointSize=clamp(size*(.007+.006*r)/max(gl_Position.w,.31),.71,7.);
         fade=sin(3.14159*u)*(.51+.31*r)*(v<.19?.35+.65*drive:drive);
       }
     `,
     fragmentShader:`
       varying float fade;
       void main(){
         vec2 p=gl_PointCoord-.5;
         gl_FragColor=vec4(.914,1.,.913,fade*(1.-smoothstep(.09,.25,dot(p,p))));
       }
     `
   }))
   glints.frustumCulled=false;glints.renderOrder=2
   glints.name='舷边水珠';glints.userData.noTouch=true;detail.add(glints)
   if(window.ShanTorrent){wake.layers.set(3);glints.layers.set(3)}
   return (t,motion,blade,view,m)=>{
     const {flow,drive}=motion
     const map=window.ShanChannel
     if(map&&Number.isFinite(m)){
       const c=map.heading(m),x=map.axis(m)
       // Integrate backwards along arc length, retaining the local
       // direction of each station of the curving wake.
       let z=m
       for(let i=1;i<path.length;i++){
         const half=z-cos(map.heading(z))
         z-=2*cos(map.heading(half))
         const dx=map.axis(z)-x,dz=z-m
         path[i].set(dx*cos(c)-dz*sin(c),dz*cos(c)+dx*sin(c)+2*i,map.heading(z)-c)
       }
     }else for(const v of path)v.set(0,0,0)
     uniforms.stamp.value=t;uniforms.run.value=flow;uniforms.drive.value=drive
     uniforms.light.value=view?.clearStream||0
     uniforms.high.value=view?.rise||0
     uniforms.size.value=view?.height||590
     uniforms.hit.value.set(blade.x,blade.z)
   }
 }

 // Distant view. Keep the same hull sections, rail, poses, straw hat
 // and baggage. Delay constructing threads and fingers until we approach.
 function silhouette(){
   const body=batch(),pole=batch()
   for(const s of sides){
     body.cloth(20,3,(u,v)=>plank(2*u-1,v,s),wood,(u,v)=>.46+.6*v)
     body.cloth(2,4,(u,v)=>plank(s,v,u*2-1),tea)
     body.cloth(18,1,(u,v)=>plank(2*u-1,.825+.108*v,s,.011),indigo)
     tube(body,seq(19,t=>{
       const u=2*t-1
       return [s*(beam(u)-.019),sheer(u)+.01,u*3.636,.071,.05]
     }),tea,5)
     body.box(0,sheer(s)+.009,s*3.636,beam(s)*2+.065,.111,.091,tea)
     body.branch([0,.124,3.48*s],[0,sheer(s)+.117,3.644*s],.061,tea,.059,6)
   }
   body.cloth(19,1,(u,v)=>{
     const a=u*2-1
     return [beam(a)*.9*(v*2-1),deck+fade(.54,.64,a)*.171,3.54*a]
   },pine,.69)
   for(const z of [-1.69,-.201,1.962])body.box(0,.29,z,1.59-z*z*.05,.106,.167,wood)
   body.oval(.534,.307,.891,.227,.19,.262,jade,7)
   body.oval(-.493,.29,-.966,.163,.161,.164,hemp,7)
   body.oval(.122,.352,2.773,.172,.039,.216,hemp,7)
   body.rings([[-.204,.166,1.139,.278,.343],[-.217,.619,1.218,.235,.219],
     [-.213,1.068,1.222,.195,.185],[-.212,1.477,1.206,.245,.195],
     [-.204,1.642,1.235,.085,.081]],0xdedfcf,10)
   body.rings([[-.217,1.066,1.215,.216,.205],[-.217,1.152,1.225,.229,.196]],tea,10)
   body.oval(-.206,1.775,1.233,.097,.158,.098,0xd9905f,8)
   body.oval(-.225,1.892,1.237,.128,.126,.115,ink,8)
   body.branch([-.232,1.923,1.2],[-.56,1.81,.794],.026,ink,.012,4)
   for(const s of sides){
     body.branch([-.188+s*.121,1.49,1.214-s*.135],[-.212+s*.196,.958,1.211-s*.247],
       .122,0xdedfcf,.106,7)
     body.branch([-.211+s*.188,.938,1.21-s*.263],[-.218+s*.192,.873,1.208-s*.253],
       .116,indigo,.112,7)
     body.branch([-.041+.141*s,.189,-2.68+s*.091],[-.04+s*.094,.914,-2.65],.082,indigo,.113,6)
     body.branch([-.044+.205*s,1.46,-2.647],[.074+.142*s,1.166,-2.182],.111,wood,.068,6)
   }
   body.rings([[-.04,.832,-2.688,.233,.162],[-.044,1.434,-2.551,.242,.158],
     [-.044,1.572,-2.523,.107,.111]],0x3f5055,9)
   body.oval(-.038,1.7,-2.511,.111,.16,.114,0xb66f46,8)
   body.rings([[-.038,1.716,-2.542,.335,.335],[-.038,1.747,-2.54,.335,.335],
     [-.038,1.921,-2.535,.018,.018]],straw,14)
   body.branch([.657,deck,-2.107],fulcrum,.056,tea,.061,6)
   pole.branch([-1.098,0,0],[1.523,0,0],.035,wood,.047,7)
   tube(pole,[[1.186,0,0,.041],[1.56,0,0,.035,.131],[2.256,.041,0,.021,.127]],cedar,6,2,[0,1,0])
   return [finish(body,'遥望轻舟',root),finish(pole,'远橹',root)]
 }
 function closeView(){
   hull()
   luggage()
   return {person:traveller(),scull:boatman(),wash:wake()}
 }

 // The scholar notices the high town, then the high lip of the falls.
 // He can look back after passing them, independent of camera direction.
 // These are actual points in the compressed reach, not timed keyframes.
 function glance(map,m){
   if(!map)return {weight:0,bearing:0,altitude:0}
   const tower=window.ShanPlaces?.lookup?.baidi?.pin||[-91,34,-208]
   const falls=[map.axis(-114)+map.width(-114)-.75,22,-114]
   const [x,h,z]=m< -164?tower:falls
   const ahead=z-m,across=x-map.axis(m)
   const weight=.93*gauss((ahead-.64)/(m< -164?14.7:12.1))
   const bearing=atan2(across,ahead)-map.heading(m)
   const altitude=atan2(h-1.7,hypot(across,ahead))
   return {weight,bearing,altitude}
 }

 const [remote,pole]=silhouette()
 pole.position.set(...fulcrum)
 pole.rotation.set(0,.021,-.548,'YXZ')
 detail.visible=false
 let close
 // Folded pages may look at two boats at once. Share the geometry but
 // keep stroke, wind-up and ebb with the appropriate travelling party.
 const moving=new WeakMap()
 const idle={}
 function motionOf(t,dt,velocity,ride){
   const key=ride||idle
   let b=moving.get(key)
   if(!b){
     b={phase:.1,flow:0,drive:0,last:-1}
     moving.set(key,b)
   }
   if(b.last!==t){
     const step=min(.15,max(0,dt||0))
     b.phase+=step*(1.36+1.287*clamp(velocity/8))
     b.flow+=step*velocity
     b.drive=mix(b.drive,clamp(velocity/7.1),1-exp(-step*(velocity>0?5.7:2.47)))
     b.last=t
   }
   return b
 }
 function update(t,dt,velocity=0,view,m,ride){
   const map=window.ShanChannel
   const routed=map&&Number.isFinite(m)
   const dx=routed?view?.x-map.axis(m):0,dz=routed?view?.z-m:0
   const far=view?.span>66||hypot(dx,dz)>78
   remote.visible=pole.visible=far
   detail.visible=!far
   const motion=motionOf(t,dt,velocity,ride)
   const speed=motion.drive
   if(far){
     pole.rotation.set(0,.021+(.047+.288*speed)*sin(motion.phase),-.548,'YXZ')
     return
   }
   if(!close)close=closeView()
   const turn=routed?map.heading(m+12)-map.heading(m):0
   const gust=(.18+.7*speed)*(.81+.24*sin(1.17*t)+.12*cos(3.4*t))
   close.person(t,gust,speed,turn,glance(routed?map:null,m))
   const blade=close.scull(t,motion.phase,gust,speed,turn)
   close.wash(t,motion,blade,view,m)
 }
 return {update}
}
