// Two Tang poems, one painterly setting. No names or surveyed dimensions
// are inferred for the pass. z decreases from Weicheng into the mountains.
window.ShanBorder=(()=>{
'use strict'
const {abs,min,max,sin,cos,floor}=Math
const clamp=t=>max(0,min(1,t))
const fade=t=>clamp(t)**2*(3-2*clamp(t))
const blend=(a,b,t)=>a+(b-a)*t
const river=v=>25+10*sin(v*.068-1.1)+7*sin(v*.037+.3)+.062*max(0,-v-57)+max(0,v-21)*1.93
const path=v=>-42+.42*(v+17)+21*fade((v+7)/30)-44*fade((v-25)/39)-14*sin(.058*(v+28))*fade((-v-23)/37)
function relief(x,z,h,n,ramp){
 const u=x-50,v=z+225
 if(v>=102||v< -338||u< -98||u>146)return h
 const rim=ramp(102,61,v)*ramp(-338,-222,v)*ramp(-98,-64,u)*ramp(146,108,u)
 const a=n(x*.032,z*.022),b=n(x*.067,z*.079),c=n(x*.217,z*.19)
 const bank=abs(u-river(v)+.85*b+1.35*a)-10.5-2*sin(.069*v)-1.6*a
 const high=ramp(2,20,bank)
 const ridge=ramp(36,91,abs(u-7-7*b))
 // Sharp windward crests with a long slip face. Keep a gentle notch
 // through the centre. The light has to reach the water between spurs.
 const slip=.083*v+.132*u+1.25*a+sin(.09*v)*.6
 const sweep=1-abs(sin(slip*.5))
 const far=ramp(-40,-170,v)
 const dune=(.43*sweep+.59*sweep**2+.27*a+.1*b)*(.91+ridge*1.35)
 let y=1.17+.48*a+.18*b+.11*c+high*(2.7+dune*4.2+ridge*(9+8*a+2*b))
 y+=high*(1-far)*3.44*ramp(25,0,abs(u+4)+.4*abs(v-8))
 y+=high*far*(4.9+6*a+1.87*b+1.2*c)
 const gap=abs(u-path(v))
 const grade=6.1+.015*v+.45*sin(v*.1)
 y=blend(y,grade+.18*b+.065*c,ramp(9,2,gap)*ramp(-130,-40,v))
 y=blend(y,5.9,ramp(12,7,abs(u+42))*ramp(10,5,abs(v+17)))
 y=blend(y,6.45,ramp(12,6,abs(u+14))*ramp(13,6,abs(v+60)))
 y=blend(-3.7,y,ramp(-3.4,2.7,bank))
 return blend(h,y,rim)
}
function build(T,root,land){
 const {height,ramp}=land
 let seed=828294
 const random=()=>(seed=seed*48271%2147483647)/2147483647
 // Match the two triangle planes of the live landscape even at the joins.
 function floorAt(x,z){
   const d=z>=25?1.5625:3.125
   const u=floor(x/d)*d,v=floor(z/d)*d,a=(x-u)/d,b=(z-v)/d
   const g=(i,j)=>height(50+u+d*i,v-225+d*j)
   return a+b<1?g(0,0)*(1-a-b)+g(1,0)*a+g(0,1)*b:g(1,1)*(a+b-1)+g(1,0)*(1-b)+g(0,1)*(1-a)
 }
 const pos=[],col=[],index=[],paint=new Map(),blocks=[]
 function face(c,k,...vertices){
   const start=pos.length/3
   if(!paint.has(c))paint.set(c,new T.Color(c))
   const color=paint.get(c)
   for(const p of vertices){pos.push(...p);col.push(k*color.r,k*color.g,k*color.b)}
   for(let i=2;i<vertices.length;i++)index.push(start,start+i-1,start+i)
 }
 function block(x,y,z,w,h,d,c,taper=1,angle=0){
   const points=[]
   for(const l of [0,1])for(const [dx,dz] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
     const s=(l?taper:1)*.5
     points.push([x+(dx*w*cos(angle)+dz*d*sin(angle))*s,y+l*h,z+(dz*d*cos(angle)-dx*w*sin(angle))*s])
   }
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     face(c,.91+.15*random(),points[i],points[j],points[j+4],points[i+4])
   }
   face(c,1,...points.slice(4))
   face(c,.68,...points.slice(0,4).reverse())
 }
 function bank(x,z,y,w,d,h,shrink){
   const count=Math.ceil(h/.34)
   for(let i=0;i<count;i++){
     const scale=1-shrink*i/count
     const next=1-shrink*(i+1)/count
     const c=[0xb98056,0xb77b54,0xbc8152,0xbe8859,0xb87e50][floor(random()*5)]
     block(x,y+i*h/count,z,w*scale+.032*random(),h/count+.014,d*scale,c,next/scale)
   }
   blocks.push([x-w*.5,x+w*.5,z-d*.5,z+d*.5])
 }
 // The pale road is drawn on the land shader. Here the earthen rampart
 // crosses its actual bed. Both approaches remain open through the lintel.
 function wall(side){
   // Continue each course to the next bend. The lower end disappears
   // behind the rising shoulder instead of stepping down in square blocks.
   let last,x=-42+side*7.6,z=-17
   const count=side<0?12:8
   for(let i=0;i<=count;i++){
     const y=floorAt(x,z)
     const h=4.25-ramp(4,13,i)*2.13-(side>0?5.52*ramp(3,8,i):0)
     const row=[[x,y-3,z+1.48],[x,y+h,z+1.06],[x,y+h,z-1.06],[x,y-3,z-1.48]]
     if(last){
       for(let k=0;k<3;k++)face(k===1?0xce955b:0xb07750,.98,last[k],row[k],row[k+1],last[k+1])
       const [q,,r]=last[0]
       if(h>-.2)blocks.push([min(x,q),max(x,q),min(z,r-1.48)-1.4,max(z,r-1.48)+1.4])
     }
     if(side<0&&(i===6||i===11))bank(x,z,y-1.6,5.52,5.1,h+4.55,.25)
     last=row;x+=side*3.1;z+=(side>0?-.95:.22)+.65*sin(.63*i)
   }
 }
 wall(1);wall(-1)
 for(const sign of [-1,1]){
   const x=-42+sign*5.35
   bank(x,-17,4.45,6.1,7.3,9.77,.19)
   block(x,14.19,-17,5.13,.21,6.01,0x7d4939)
   block(x,14.37,-17,4.95,.61,5.77,0xb27748)
   for(const z of [-15.24,-18.76])for(const a of [-1,1])block(x+1.74*a,14.93,z,.14,1.31,.14,0x523126)
   // Timber ties and a row of purlin ends give the deep eaves a scale.
   for(const sign of [-1,1]){
     block(x,15.77,-17+sign*1.94,4.82,.15,.16,0x623722)
     block(x+sign*1.74,15.5,-17,.18,.18,5.81,0x36231e)
     for(let i=-4;i<=4;i++)block(x+i*.58,15.85,-17+sign*2.78,.105,.103,.62,0x4d2516)
     block(x+sign*2.35,14.9,-17,.13,.15,5.45,0x633522)
   }
   // Plain timber shades with a narrow ridge, seen from below in silhouette.
   for(const a of [-1,1]){
     const e=-17+3.06*a
     face(0x493d35,1,[x-2.71,16,e],[x+2.71,16,e],[x+2.71,17.13,-17],[x-2.71,17.13,-17])
     block(x,15.85,e,5.54,.18,.18,0x46291f)
     block(x,16.03,-17+1.48*a,5.34,.19,2.98,0x634335)
   }
   block(x,17.1,-17,5.58,.19,.19,0x59392e)
   for(const z of [-14.3,-16.15,-18,-19.83])block(-42+sign*2.47,5.85,z,.32,4.55,.32,0x593425)
 }
 block(-42,10.19,-17,6.45,2.27,5.91,0xab6c47)
 for(const z of [-14,-15,-16,-17,-18,-19,-20])block(-42,9.96,z,6.32,.26,.31,0x522f21)
 block(-42,12.37,-17,6.31,.29,6.11,0x734332)
 for(const sign of [-1,1]){
   for(let i=-6;i<=6;i++)block(-42+i*.46,12.08,-17+3.01*sign,.14,.12,.39,0x633628)
   block(-42,10.39,-17+2.96*sign,6.52,.25,.22,0x522922)
   block(-42,11.43,-17+3.01*sign,2.27,.84,.21,0x6c3922)
   for(let i=0;i<13;i++){
     const x=-42+2.41*sign
     block(x,5.87,-19.47+.415*i,.22,4.12,.404,0x7c3521)
     if(i%3===1)for(let j=0;j<5;j++){
       const z=-19.47+.415*i,y=6.37+j*.72
       const cap=[x-.18*sign,y,z]
       const ring=a=>[x-.098*sign,y+.067*sin(a),z+.067*cos(a)]
       for(let k=0;k<8;k++)face(0xcb9857,.86+.11*sin(k*.7854),cap,ring(k*.7854),ring((k+1)*.7854))
     }
   }
   for(let j=0;j<4;j++)block(-42+2.26*sign,6.38+j*1.08,-17,.17,.117,5.45,0x381e1a)
 }
 // Wind ribbons share the building mesh. Only the outer ends move.
 const pennants=[]
 for(const [x,z,h] of [[-47.35,-14.57,15.05],[-36.65,-14.57,15.05],[-40,-16.9,12.5]]){
   block(x,h-.48,z,.085,4.81,.085,0x553324)
   block(x,h+4.24,z,.155,.215,.15,0xaf8047)
   for(let i=0;i<=16;i++){
     const t=i/16,j=pos.length/3
     for(const k of [0,1]){
       pos.push(x,h+4-k*(.77-.29*t),z)
       col.push(.56,.042,.017)
       pennants.push([pos.length/3-1,t,x,z,h+4-k*(.77-.29*t)])
     }
     if(i>0)index.push(j-2,j-1,j,j,j-1,j+1)
   }
 }
 bank(-14,-60,5.92,7.38,7.08,8.66,.32)
 block(-14,14.57,-60,5.42,.61,5.21,0xb4794c)
 // The approach and every pale ridge carry distinct dry scrub, scree and
 // gravel. One batch for the entire valley, with no texture fetches.
 for(let i=0;i<1310;i++){
   const z=random()*111-60
   const x=random()*87-56
   const y=floorAt(x,z)
   if(y<.35||abs(x-path(z))<1.8||abs(x+42)<10&&abs(z+17)<7)continue
   const k=random()**3
   if(random()<.51){
     const w=.04+.33*k
     const top=[x+.13*w,y+.39*w,z],base=[]
     for(let m=0;m<5;m++){
       const a=m*1.25664,r=w*(.36+.51*random())
       base.push([x+r*cos(a),y-.46*w,z+.84*r*sin(a)])
     }
     for(let m=0;m<5;m++)face(0xb48965,.61+.41*random(),top,base[(m+1)%5],base[m])
   }else{
     for(let j=0;j<6;j++){
       const a=random()*6.28,h=.12+k*.52
       const u=h*cos(a),v=h*sin(a)
       face(j%2?0xb18746:0xd3a863,1,[x-.035,y-.035,z],[x+.035,y-.035,z+.039],[x+u,y+h*(.45+random()),z+v])
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(index);g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}))
 mesh.name='夯土关与塞上古道';mesh.castShadow=true;root.add(mesh)
 let first=true
 const positions=g.getAttribute('position')
 return {blocks,update(time,dt,near,camera,hush,ride,view){
   if(view.span>245&&!first)return
   for(const [i,t,x,z,y] of pennants){
     const wave=t*9-4.1*time+.17*x+.63*sin(2.32*time+t*7)
     const reach=t*(1.82+.25*sin(2*time+x*.21))+.069*sin(wave)*t
     positions.setXYZ(i,x-reach,y+t*(.144*sin(wave)+.133*sin(time*1.95+x)-.27),
       z+.183*reach+t*(.25*sin(wave+.67)+.087*sin(.57*wave+time)))
   }
   first=false
   positions.clearUpdateRanges?.()
   positions.addUpdateRange?.(3*pennants[0][0],3*(1+pennants.at(-1)[0]-pennants[0][0]))
   positions.needsUpdate=true
 }}
}
// Project the sun, moon and the rising column in world space, separately
// in each leaf of a fold. Read the very same depth as the moving birds,
// reflected light and handscroll. No background plate or screen-fixed sun.
const wash=`
 if(sai.x>.0001){
   float twilight=smoothstep(.16,.89,sai.y);
   float heading=atan(ray.x,-ray.z);
   float el=asin(clamp(ray.y,-.99999,.99999));
   vec2 uv=vec2(heading,el);
   float sunDist=length(ray-normalize(vec3(.138,.113,-1.)));
   float moonDist=length(ray-normalize(vec3(-.143,.347,-1.)));
   float bloomDay=exp(-sunDist*3.5);
   float bloomNight=exp(-moonDist*4.5);
   float band=mist(uv*vec2(4.,13.)+vec2(-.016*time,.007*time));
   float longCloud=mist(uv*vec2(6.,40.)+vec2(-.021*time,2.21+.59*band));
   float wisp=mist(uv*vec2(9.,109.)+vec2(-.026*time,.7*longCloud));
   float thread=smoothstep(.29,.71,.49*band+.42*longCloud+.18*wisp);
   float height=el+.051*(thread-.51);
   vec3 lemon=vec3(1.,.727,.369);
   vec3 shell=mix(lemon,vec3(.921,.421,.256),smoothstep(.06,.294,height));
   shell=mix(shell,vec3(.257,.223,.338),smoothstep(.19,.56,height+.09*longCloud));
   shell=mix(shell,vec3(.165,.252,.39),smoothstep(.43,.88,height));
   shell+=vec3(.21,.262,.161)*bloomDay;
   shell+=vec3(.155,.18,.096)*(band-.46)+vec3(.107,.069,.04)*(wisp-.58);
   shell-=vec3(.22,.152,.101)*smoothstep(.44,.67,longCloud+.14*wisp)*smoothstep(.14,.3,height);
   float disc=1.-smoothstep(.053,.055,sunDist);
   shell+=vec3(.185,.405,.19)*exp(-sunDist*12.);
   shell=mix(min(shell,vec3(1.,.945,.748)),vec3(1.08,1.044,.863)-.047*thread,
      disc*smoothstep(.58,.94,sai.x)*(1.-smoothstep(.06,.465,twilight)));
   vec3 indigo=mix(vec3(.455,.56,.605),vec3(.055,.167,.284),smoothstep(-.025,.371,height));
   indigo=mix(indigo,vec3(.022,.055,.14),smoothstep(.29,.79,height));
   indigo+=vec3(.16,.271,.326)*(bloomNight+.61*exp(-moonDist*14.));
   indigo+=vec3(.086,.111,.123)*(thread-.51);
   indigo+=vec3(.912,.967,.987)*smoothstep(.133,.34,height)*(1.-.87*thread)*
     (.64*sparks(uv,69.,3.1,.055,.053)+.23*sparks(uv,155.,.68,.078,.159));
   indigo=mix(indigo,vec3(.979,1.,.955)-.11*vec3(.58,.62,.47)*smoothstep(.44,.79,thread),
     (1.-smoothstep(.037,.039,moonDist))*smoothstep(.48,.95,twilight));
   vec3 skyPass=mix(shell,indigo,twilight);
   vec3 mistPass=mix(vec3(1.,.621,.397)+vec3(.054,.198,.088)*bloomDay,
     vec3(.29,.433,.531)+vec3(.09,.14,.13)*bloomNight,twilight);
   // Split the rolls of sand at their crests. The broadest shadow is
   // cool violet, getting lighter with every distant bend.
   float depthPass=length(p-eye);
   float pigment=lightness(rawSea);
   float crest=smoothstep(.13,.643,pigment);
   vec3 rust=mix(vec3(.11,.052,.087),vec3(.717,.312,.155),pow(crest,1.37));
   rust=mix(rust,vec3(1.,.73,.38),smoothstep(.467,.845,pigment));
   rust=mix(rust,rawSea*vec3(1.,.77,.56),.21);
   vec3 cerulean=mix(vec3(.031,.05,.104),vec3(.385,.538,.623),smoothstep(.035,.303,pigment));
   vec3 sand=mix(rust,cerulean,twilight);
   float lineDepth=max(0.,depthPass-.29*scale);
   float farDune=smoothstep(53.,238.,lineDepth+24.*veil);
   float veilPass=(1.-exp(-lineDepth*.0086))*(.86+.064*veil);
   vec3 dust=mix(vec3(.55,.245,.266),vec3(.13,.254,.379),twilight);
   sand=mix(sand,dust,.59*smoothstep(8.,134.,lineDepth));
   sand=mix(sand,mistPass,sat(veilPass-.16*farDune));
   sand+=vec3(.113,.074,.023)*bloomDay*(1.-twilight)*smoothstep(6.,84.,lineDepth);
   // Follow the depth-tested water surface around occluding sandbars.
   if(abs(p.y)<.26&&depthPass<335.){
     float drift=mist(p.xz*vec2(.53,3.85)+vec2(.18*time,time*.76));
     float flicker=n(p.xz*vec2(2.8,17.)+vec2(.17*time,-1.58*time));
     float ripple=.43*drift+.23*flicker+.34*lightness(rawSea);
     float glitter=smoothstep(.37,.632,ripple);
     float streak=exp(-abs(heading-mix(.136,-.231,twilight)+.057*(drift-.52))*13.);
     vec3 water=mix(vec3(.537,.208,.136),vec3(1.,.731,.318),sat(.36+glitter*.66+.24*streak));
     water=mix(water,mix(vec3(.064,.176,.242),vec3(.475,.738,.843),.31+.52*glitter),twilight);
     water=mix(water,rawSea,.21)+streak*(.11+.92*glitter)*mix(vec3(1.,.821,.515),vec3(.733,.889,1.),twilight);
     sand=mix(sand,mix(water,mistPass,veilPass*.62),1.-smoothstep(.034,.215,abs(p.y)));
   }
   float openPass=max(step(.9999999,z),smoothstep(156.,257.,lineDepth));
   // Aerial perspective between the nearest two paper ridges and the
   // sand below it. Distant foliage should disappear before the sky.
   openPass=max(openPass,smoothstep(88.,154.,lineDepth)*smoothstep(15.,41.,p.y));
   // Airborne grit and stratified clay on the walls. Let shadow remain
   // readable under the moon. Distant ridges soften into cool ink.
   float veilGrain=n(p.xy*vec2(2.1,5.5)+p.z*1.91)-.5;
   float patinaPass=n(p.xy*vec2(.41,.65)+p.z*.28)-.5;
   float sunken=1.-smoothstep(46.,93.,lineDepth);
   sand+=vec3(.046,.034,.022)*sunken*(veilGrain+patinaPass);
   // Keep the shadows on the wall, even in warm reflected light.
   float airBand=mist(vec2(.06*p.x+.021*p.z-.085*time,.51*p.y+.03*p.z));
   float dustPass=smoothstep(.46,.82,airBand)*exp(-abs(p.y-7.)*.25)*smoothstep(6.,57.,lineDepth);
   sand=mix(sand,mistPass,.19*dustPass);
   sand=mix(sand,mistPass,.25*smoothstep(61.,185.,lineDepth));
   // Faint ochre glow in the opening, sheltered from the wind.
   float light=exp(-length((p-vec3(8.,8.,-240.))*vec3(.41,.32,.29)));
   sand+=vec3(1.,.395,.099)*light*(.69+.035*sin(4.19*time)+.021*sin(9.15*time))*twilight;
   
   // A few mountain planes dissolve into the sky. No celestial body
   // can shine through the gate or a wing passing close to the lens.
   vec3 paperPass=mix(sand,skyPass,openPass);
   vec2 toward=vec2(36.,-285.)-eye.xz;
   float flight=dot(toward,ray.xz)/max(.0001,dot(ray.xz,ray.xz));
   float dy=eye.y+ray.y*flight-15.15;
   if(flight>0.&&flight<depthPass+.7&&dy>0.&&dy<51.){
     vec2 ortho=normalize(vec2(-ray.z,ray.x));
     float wind=dot(toward,ortho)+.004*dy*dy*sin(.071*time+.37)*.36;
     float flow=dy-time*1.74;
     float warp=mist(vec2(wind*.32,flow*.19));
     float wide=.56+dy*(.024+.032*warp)+1.54*smoothstep(19.,42.,dy);
     float q=wind/wide+.62*(warp-.5)+.04*sin(flow*.68);
     float plume=mist(vec2(q*2.,flow*.42+warp));
     float volume=(1.-smoothstep(.16,.91+.46*plume,abs(q)))*(.45+.53*plume);
     volume*=1.-smoothstep(8.,37.,dy+10.*(warp-.5));
     volume*=smoothstep(0.,.42,dy)*(1.-twilight)*smoothstep(.6,4.,flight);
     paperPass=mix(paperPass,vec3(.253,.158,.183)+.16*plume,.85*volume);
   }
   rgb=mix(rgb,paperPass,sai.x);
 }
`
// Stay on the approach between sky, river and gate. In particular a
// change of line should not send the visitor back above the whole valley.
const sites=['border','sandRoad','longRiver','moonPass']
function transit(world,f,a,b){
 const left=world.frame(a),right=world.frame(b)
 if(Math.min(left.eyeZ,right.eyeZ)<-236.1||Math.max(a.span,b.span)>74)return
 const distance=Math.hypot(left.eyeX-right.eyeX,left.eyeZ-right.eyeZ)
 f.valley={left,right}
 f.duration=min(4010,1460+distance*45)
 f.peak=max(a.span,b.span)
}
function travel(world,at,f,t){
 const {left,right}=f.valley
 const reach=world.frame(at).reach
 const x=blend(left.eyeX,right.eyeX,t),z=blend(left.eyeZ,right.eyeZ,t)
 at.x=x-reach*sin(at.yaw)
 at.z=z-reach*cos(at.yaw)
 at.lift=0
 const height=world.frame(at).eyeY
 const floor=world.ground(x,z)+1.62
 const line=blend(left.eyeY,right.eyeY,t)
 // Keep a soft margin over the high bank. On arrival the authored
 // camera height wins exactly, so interrupt and back can share a pose.
 const margin=1.78*sin(Math.PI*t)**2
 at.lift=.5*(floor+line+Math.hypot(floor-line,margin))-height
}
return {relief,build,river,wash,sites,transit,travel}
})()
