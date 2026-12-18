// 峡江 · 顺流左岸取赤甲，右岸取白盐，山城临江而筑。
// 石层、城楼与临江台为合读郦道元和李白的想象空间，并非遗址复原。
// Metres, +Z downstream. The water, boat and both walls share one survey.
window.ShanGorge=function ShanGorge(T,root,land){
 'use strict'
 const {sin,cos,max,min,abs,hypot,floor,sqrt,PI}=Math,tau=2*PI,both=[-1,1]
 const {ramp,n,height}=land,{axis,width}=ShanChannel
 const {group,batch,paint,light,mix,rand,any,tween}=ShanBrush(T,root,744183)
 const {x:x0,z:z0}=root.position
 const river=group(root,'瞿塘',-x0,0,-z0)
 const banks=group(river,'重岩叠嶂'),ledge=group(river,'崖间'),roots=group(river,'绝巘多生怪柏')
 const shoal=group(river,'水石'),sprays=group(river,'木叶与花枝')
 const seq=(m,fn)=>Array.from({length:m+1},(_,i)=>fn(i/m,i))
 const ink=0x142b2b,bark=0x40332c,stone=0x99856d,coal=0x282626,
   oak=0x7b4830,red=0x913621,vermilion=0xc64322,cream=0xf1deac,
   gilt=0xd69a43,slate=0x233a42,hemp=0xbd8951,lightOak=0xb26732
 const hillock=(u,c,w)=>max(0,1-((u-c)/w)**2)**2
 const turn=-2.205,cs=cos(turn),sn=sin(turn),tx=-92.5,tz=-208,level=28.84
 const start=-272,end=16,steps=512,rings=40,dz=(end-start)/steps
 const cut=(s,z)=>s<0?0:ramp(31,19,abs(z+208))
 const edge=z=>ramp(start,-227,z)*ramp(6,-62,z)
 const spine=(s,z)=>s>0?
   27*hillock(z,-238,23)+62*hillock(z,-173,28)+23*hillock(z,-164,11)+
   28*hillock(z,-144,14)+51*hillock(z,-105,28)+14*hillock(z,-99,9)+
   35*hillock(z,-67,23)+20*hillock(z,-36,13):
   8*hillock(z,-229,13)+46*hillock(z,-171,18)+34*hillock(z,-170,11)+
   50*hillock(z,-141,27)+22*hillock(z,-132,8)+46*hillock(z,-108,17)+
   19*hillock(z,-78,11)+45*hillock(z,-39,27)
 function crown(s,z){
   const vein=n(.062*z,52+s),chisel=n(.27*z,91+s)
   const wedge=spine(s,z+2.6*vein)
   const top=30+wedge+9.5*vein+5.8*chisel+2*n(.73*z,18+s)
   const gap=s<0?21*hillock(z,-202,31):0
   return mix(3+edge(z)*(top-gap),23.7+1.12*chisel,cut(s,z))
 }
 // A single tile of independent grain channels supplies both gently folded
 // strata and narrow washes. They are registered to rock space, including
 // the outcrops which stand away from the main wall.
 const grainSize=256,noiseData=new Uint8Array(4*grainSize*grainSize)
 let seed=9174
 for(let i=0;i<noiseData.length;i++){
   seed=Math.imul(1664525,seed)+1013904223|0
   noiseData[i]=seed>>>24
 }
 const grain=new T.DataTexture(noiseData,grainSize,grainSize)
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
 grain.generateMipmaps=true;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.needsUpdate=true
 const mineral=paint.clone()
 mineral.onBeforeCompile=shader=>{
   shader.uniforms.slip={value:grain}
   shader.vertexShader='varying vec3 facePosition,faceNormal;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\nfacePosition=position;faceNormal=normal;')
   shader.fragmentShader=`
     uniform sampler2D slip;
     varying vec3 facePosition,faceNormal;
     vec4 daub(vec2 q){return texture2D(slip,q*.00390625);}
   `+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 p=facePosition;
     vec3 N=normalize(faceNormal);

     float dry=smoothstep(.17,3.1,p.y);
     float dip=p.y+.54*p.z- .32*p.x+4.2*sin(p.z*.079);
     vec2 uv=vec2(p.z-.37*p.x,dip);
     vec4 broad=daub(uv*vec2(.19,.13));
     vec4 grit=daub((p.xz+p.y*vec2(.69,-.42))*11.6);
     vec4 fissure=daub(uv*vec2(.56,1.68)+broad.ba*.81+grit.gb*.145);
     vec4 patina=daub(vec2(p.x*.52+p.z,p.y*.102)*1.57+.61*fissure.rb);
     vec4 sand=daub((p.xy+vec2(.83,-.47)*p.z)*39.2);
     float rock=.45*dip+.81*broad.g+.283*fissure.b+.076*grit.r;
     float scale=1.-smoothstep(.075,.42,fwidth(rock));
     vec4 layer=daub(vec2(rock*1.17,p.z*.047+.223*patina.g));
     float seam=scale*(1.-smoothstep(.008,.061,abs(layer.g-.45)));
     float split=(1.-smoothstep(.0,.049,abs(patina.g-.53)))*smoothstep(.42,.69,patina.r);
     float streak=smoothstep(.42,.81,broad.r*.49+.56*patina.b);
     float dark=.46*seam+.42*split+.45*smoothstep(.68,.89,fissure.a);
     float lit=clamp(.17+.56*fissure.r+.36*layer.r+.41*grit.g+.31*broad.g-dark,.13,1.56);
     float scurf=smoothstep(.65,.94,.74*fissure.g+.26*grit.r);
     vec3 pigment=diffuseColor.rgb*(lit+.13*(broad.g-.5));
     pigment=mix(pigment,vec3(.72,.65,.48)*lit,.23*scurf+.108*streak);
     float moss=smoothstep(.44,.71,.58*patina.a+.28*broad.b+.29*N.y);
     pigment=mix(pigment,vec3(.04,.103,.077)*lit,moss*.84*dry);
     pigment*=.52+.48*dry+.25*max(N.y,.0);
     float specks=smoothstep(.58,.82,.52*grit.b+.48*sand.g);
     float foggy=smoothstep(.09,.41,fwidth(rock));
     float edge=pow(max(0.,1.-abs(dot(normalize(cameraPosition-p),N))),2.);
     vec3 granule=pigment*(.514+.532*sand.r+.49*grit.r)+vec3(.068,.061,.047)*specks;
     diffuseColor.rgb=mix(granule,pigment,foggy)*(1.+edge*.125);
   `).replace('#include <opaque_fragment>',`
     vec3 viewRock=normalize(cameraPosition-facePosition);
     vec3 ripple=normalize(N+.205*(grit.rgb-.5)+.099*(patina.rgb-.5));
     float grazing=pow(1.-abs(dot(viewRock,ripple)),3.);
     float glint=pow(max(.0,dot(reflect(-viewRock,ripple),normalize(vec3(-.74,.32,-.59)))),33.);
     float damp=1.-smoothstep(.15,2.5,p.y+.72*patina.r-.49*streak);
     outgoingLight=mix(outgoingLight,outgoingLight*vec3(.62,.75,.83)+
       vec3(.14,.255,.266)*(.33+grazing)+vec3(.749,.633,.41)*glint,damp);
     #include <opaque_fragment>
   `)
 }
 // Sections follow the bedding plane. The submerged edge breaks up into
 // vertical fins, folds back across the crown, then rejoins the terrain.
 // Retain every waterline vertex when coarsening the high cliff.
 const ridge=new Map()
 const faces=both.map(s=>[1,2,4].map(step=>{
   const index=[]
   for(let k=0;k<rings;){
     const next=k<4?k+1:min(rings,k+(step===1&&k>=12?2:step))
     const a=k*(steps+1),b=next*(steps+1)
     for(let j=0;j<steps;j+=step){
       if(s>0)index.push(a+j,a+j+step,b+j,b+j,a+j+step,b+j+step)
       else index.push(a+j,b+j,a+j+step,b+j,b+j+step,a+j+step)
     }
     k=next
   }
   return new T.Uint16BufferAttribute(index,1)
 }))
 function section(s,z){
   const start=axis(z)+s*width(z),top=crown(s,z)
   const high=edge(z),town=cut(s,z),fault=n(z*.116,8+s)
   const shoulder=1.3+1.74*fault+.71*n(.29*z,62+s)
   // At the mouth, the last beds lean back and dip into the floodplain.
   // Let each bank run out at a slightly different point. Every exposed
   // edge must end under the sand or water, including the coarsest LOD.
   const runout=ramp(-6,end-3,z+1.95*s+fault)
   const p=[]
   for(let j=0;j<=32;j++){
     let f=max(0,(j-4)/28)
     const y=j<4?[-3.6,-.59,.26,1.04][j]:2+(top-2)*f**1.39
     const rib=n(z*.314-y*.067,24*s+y*.045)
     const axis=n(z*.077+y*.01,y*.057+32*s)
     const grit=n(z*1.13-y*.34,s*49+y*.414)
     const bedding=y+z*.51+s*z*.139+1.36*axis
     const chute=1-abs(n(z*.181-.022*y,y*.027+39*s))
     const arch=high*(.041*y+6.6*f**2.2+shoulder*(.27+f))
     const foot=ramp(-.2,9,y)
     const h=y+(1.36*axis+.45*grit+.87*rib)*foot*(1-town*.61)
     const facet=.89*rib+grit*.34+.19*sin(bedding*3.6)+.63*axis
     let d=-.69+facet*(.84+.82*foot)+foot*chute*chute*(1+2.1*f)+arch
     d=mix(d,-.56+.092*y+facet*.68,town)
     if(s>0){
       // The rampart beds into a projecting rock spur. Keep this edge
       // registered to the oblique face of the lower masonry.
       if(town>0){
         const reach=(5.98-sn*(start-tx)-cs*(z-tz))/sn
         const u=cs*(start+reach-tx)-sn*(z-tz)
         const support=ramp(18,14,abs(u))*ramp(23.6,19.1,y)
         d=mix(d,min(d,reach-.312+min(.14,facet)),support)
       }
       const spring=ramp(7.4,4.1,abs(z+114))*ramp(34,22,y)
       d=mix(d,.026*y+.21*facet-1.52*hillock(y,20,7),spring)
     }
     d=max(-2.24,d)
     const run=mix(d,.6+4.58*f+.49*facet,runout)
     p.push([start+s*run,mix(h,-3.6+2.67*j/32,runout),z])
   }
   const X=p[32][0],Y=p[32][1],w=18+high*8+4*n(z*.041,10+s)
   const joint=height(X+s*w,z)
   for(let i=1;i<=8;i++){
     const t=i/8
     const d=w*t,x=X+s*d
     const bent=sin(PI*t)
     const back=.17*Y+3+5*n(x*.11,z*.19)+1.6*n(x*.24,z*.41)
     const level=mix(Y,joint-5,ramp(.06,.92,t))
     const ground=height(x,z)
     const cover=ground+(1.28+1.21*n(x*.16,z*.22))*ramp(.92,.31,town)-5*ramp(.67,1,t)-6*town
     const crest=max(level+back*bent*(1-.9*town),cover)
     const bury=z> -8?ramp(-4,end-3,z+2.7*n(x*.17,z*.13)):0
     p.push([x,mix(crest,min(crest,ground-3.4),bury),z])
   }
   return p
 }
 const redStone=[0xb46940,0x854b3a,0x795345,0x6b6654,0x50483e]
 const chalk=[0xb7bdac,0xa7ada1,0x78948e,0x627b7d,0x7d8076]
 const pick=(tones,v)=>tones[max(0,min(tones.length-1,floor(v*tones.length)))]
 for(const s of both){
   const wall=batch(),lines=seq(steps,t=>section(s,start+(end-start)*t))
   const rock=(u,v,j,k)=>{
     const [x,y,z]=lines[j][k]
     return pick(s>0?redStone:chalk,.52+.32*n(z*.046,.46+x*.057)+.28*n(.12*z-.03*y,.13*y))
   }
   wall.cloth(steps,rings,(u,v,j,k)=>lines[j][k],rock,(u,v,j,k)=>{
     const [x,y,z]=lines[j][k]
     const face=.79+.27*n(x*.22,.28*z)+.21*n(z*.57,y*.32)
     return (.57+.49*ramp(0,33,y))*(face+.235*v)
   },s<0)
   const mesh=wall.finish(s>0?'赤甲':'白盐',banks,mineral)
   mesh.castShadow=mesh.receiveShadow=true
   ridge.set(s,{mesh,lines,lod:faces[s>0?1:0]})
 }
 // Query the same ruled surface for the footing of a tree, an overhang
 // seen from the boat and the highest solid crossing under a walker.
 function shore(s,z,y){
   const a=(z-start)/dz,j=min(steps-1,max(0,floor(a))),t=a-j
   const {lines}=ridge.get(s),lo=lines[j],hi=lines[j+1]
   let k=1
   while(k<32&&mix(lo[k][1],hi[k][1],t)<y)k++
   const h0=mix(lo[k-1][1],hi[k-1][1],t),h1=mix(lo[k][1],hi[k][1],t)
   const r=max(0,min(1,(y-h0)/max(.01,h1-h0)))
   return [mix(mix(lo[k-1][0],hi[k-1][0],t),mix(lo[k][0],hi[k][0],t),r),mix(h0,h1,r),z]
 }
 function rockFloor(x,z){
   if(z<=start||z>=end)return
   const dx=x-axis(z),s=dx<0?-1:1
   if(abs(dx)<width(z)-2.27||abs(dx)>73)return
   const a=(z-start)/dz,j=min(steps-1,floor(a)),t=a-j
   const {lines}=ridge.get(s),A=lines[j],B=lines[j+1]
   let h=-4,prev=s*(mix(A[0][0],B[0][0],t)-x)
   for(let i=1;i<=rings;i++){
     const next=s*(mix(A[i][0],B[i][0],t)-x)
     if(prev<=0&&next>0){
       const f=-prev/(next-prev)
       h=max(h,mix(mix(A[i-1][1],B[i-1][1],t),mix(A[i][1],B[i][1],t),f))
     }
     prev=next
   }
   if(h>0)return max(h,height(x,z))
 }
 // The riverward platform stands oblique to the channel. Its south-east
 // corner looks across both the upper course and the downstream throat.
 const city=group(river,'白帝城',tx,level,tz)
 city.rotation.y=turn;city.userData.access='baidi'
 const streets=group(city,'楼台'),carving=group(city,'檐下')
 const town=(u,v)=>[tx+u*cs+v*sn,tz-u*sn+v*cs]
 const foot=[],blocks=[]
 // The walk controller works with axis-aligned footprints and an 18 cm
 // body radius. A row of small footprints follows the turned stone walls.
 function solid(u,v,r=.11){
   const [x,z]=town(u,v)
   blocks.push([x-x0-r,x-x0+r,z-z0-r,z-z0+r])
 }
 for(const [x,y,w,d,bays] of [[-6.92,.258,8.574,4.166,3],[8.84,.327,4.67,3.869,2],[-8.23,-6.79,12.51,3.6,5]]){
   for(const s of both)for(let i=0;i<=bays;i++)solid(x-w/2+i*w/bays,y+s*d/2)
 }
 for(const [x,z,w,d] of [[-6.912,-12.41,12.83,6.31],[7.79,-12.18,4.19,3.93],[8.57,-6.72,7.06,3.61]]){
   for(let u=x-w/2+.41;u<=x+w/2;u+=.72)solid(u,z+d/2-.42,.233)
   for(const s of both)for(let v=z-d/2+.4;v<=z+d/2;v+=.72)solid(x+s*(w/2-.431),v,.231)
 }
 solid(17.23,6.921,.04);solid(18.24,7.926,.057)
 const wind={value:0}
 function terrace(u,v,w,d,h){
   foot.push([u-w/2,u+w/2,v-d/2,v+d/2,level+h])
 }
 terrace(0,.8,27,9.6,0)
 terrace(10.32,7.1,6.43,3.28,.022)
 terrace(-1,-6.7,30,5.4,5.3)
 terrace(-2,-12.5,27,6.2,10.74)
 function walk(localX,localZ){
   const x=x0+localX,z=z0+localZ
   if(abs(x-tx)<34&&abs(z-tz)<34){
     const u=(x-tx)*cs-(z-tz)*sn,v=(x-tx)*sn+(z-tz)*cs
     if(u>13.53&&u<=23.56&&abs(v-7.31)<1.136){
       return level-1.59*min(1,(u-13.54)/2.91)-2.69*max(0,(u-19.24)/4.32)
     }
     if(u>23.56&&u<=25.54&&abs(v-6.59)<1.87)return level-4.27
     if(abs(u-1.5)<1.7&&v>=-9.4&&v<=2.37)return level+(v>=-4?5.3*(2.37-v)/6.37:5.3+5.44*(-4-v)/5.4)
     for(const [a,b,c,d,h] of foot)if(u>=a&&u<=b&&v>=c&&v<=d)return h
   }
   return rockFloor(x,z)
 }
 // Only the roof line and the full mineral surface are needed when the
 // entire scroll is open. Construction of the close details is staged
 // during the approach, in the same order for a direct visit or a flight.
 const outline=batch()
 outline.box(0,-4.72,.8,27,9.44,9.6,stone)
 outline.box(-1,2.33,-6.7,30,5.87,5.4,stone)
 outline.box(-2,7.79,-12.5,27,5.82,6.2,stone)
 for(const [x,y,z,w,d,h] of [
   [-6.91,10.74,-12.41,12.83,6.31,5.24],[-6.91,16.75,-12.41,9.45,4.52,4.33],
   [7.79,10.74,-12.18,4.19,3.93,3.87],[-8.23,5.3,-6.79,12.51,3.6,3.81],
   [8.57,5.3,-6.72,7.06,3.61,4.12],[-6.92,0,.258,8.57,4.17,4.18],[8.84,0,.327,4.67,3.87,3.72]
 ]){
   outline.box(x,y+h*.5,z,w,h,d,red)
   for(const s of both)outline.cloth(4,2,(u,v)=>{
     const a=2*u-1,dx=a*mix(max(.27,(w-d)*.5),w*.5+1.08,v)
     return [x+dx,y+h+2.1*(1-v)**1.4+.37*a**4*v,z+s*(d/2+1.07)*v]
   },slate)
 }
 const distant=outline.finish('白帝山影',city)
 const masonry=group(city,'台城')
 const sprigs=[]
 const safe=(s,z,r=0)=>!(s>0&&abs(z+114)<7.5+r)
 function buildCity(){
   // The parapet and two wharves of the city share one foundation with the
   // stone cliff. The first aisle is open to the passing boat underneath.
   const hull=batch(),aisle=batch(),detail=batch(),silk=batch()
   const limestone=[0xae9c7d,0xb9a884,0x887460,0x9f917b,0xad9074,0x8b806f]
   function base(u,v,w,d,h,depth){
     const y=h-depth/2,front=v+d/2
     hull.box(u,y,v,w,depth,d,0x4c4942)
     hull.box(u,h-.41,v,w+.34,.41,d+.34,0x4c433d)
     hull.box(u,h-.154,v,w+.42,.24,d+.42,0xa99777)
     const rows=Math.ceil((depth-.61)/.55),bh=(depth-.61)/rows
     for(let k=0;k<rows;k++){
       const end=u+w/2,odd=(k%2)*.59
       for(let x=u-w/2;x<end-.018;){
         const bw=min(end-x,rand(1.12,1.94)-(x===u-w/2?odd:0))
         const face=front+.028+.093*(k/rows)**2+rand(-.014,.036)
         const brick=any(limestone),lip=h-.61-k*bh
         const slope=rand(-.012,.012)
         const top=[x+.007,lip-.012,face],tip=[x+bw-.009,lip-.012+slope,face]
         const low=[x+.004,lip-bh+.011,face],foot=[x+bw-.006,lip-bh+.012,face]
         aisle.plane(low,foot,tip,top,brick,rand(.81,1.03)*(.44+.51*(1-k/rows)))
         aisle.plane(top,tip,[tip[0],tip[1],front],[top[0],top[1],front],brick,.65)
         aisle.plane(foot,[foot[0],foot[1],front],[tip[0],tip[1],front],tip,brick,.72)
         x+=bw
       }
     }
     // Slabs run under the rails. Their joints divide the deck into bays.
     hull.box(u,h-.039,v,w+.12,.063,d+.11,0x635b51)
     const cols=Math.ceil(w/1.6),n=Math.ceil(d/1.11)
     for(let i=0;i<cols;i++)for(let j=0;j<n;j++){
       const x=u-w/2+w*i/cols,z=v-d/2+d*j/n
       detail.plane([x,h,z],[x,h,z+d/n-.012],[x+w/cols-.012,h,z+d/n-.012],
         [x+w/cols-.012,h,z],any(limestone),rand(.85,1.05))
     }
   }
   base(0,.8,27,9.6,0,10.7)
   base(-1,-6.7,30,5.4,5.3,7)
   base(-2,-12.5,27,6.2,10.74,6.08)
   // Corbelled timber lookout above the downstream bend.
   for(let i=0;i<=5;i++){
     const x=7.27+i*1.22
     hull.box(x,-.51,6.72,.24,.365,3.94,oak)
     hull.branch([x,-3.64,5.59],[x,-.55,8.01],.184,oak,.159,5)
     aisle.box(x,-2.064,5.77,.31,3.7,.219,red)
   }
   hull.box(10.32,-.174,7.1,6.43,.34,3.28,oak)
   hull.box(10.31,-.42,8.536,6.57,.435,.2,red)
   for(let i=0;i<14;i++)detail.box(10.32,0,5.69+i*.225,6.47,.045,.215,any([0x7d5135,0x8f583a,0x9a6748]))
   function stair(x,z,back,h,rise,w){
     const steps=Math.ceil(rise/.203),tread=(z-back)/steps
     for(let j=0;j<steps;j++){
       const dz=z-tread*(j+.5),a=rise*(j+1)/steps
       aisle.box(x,h+a/2-.086,dz,w,a+.165,tread+.004,stone)
       detail.box(x,h+a-.043,dz+.017,w+.071,.077,tread+.021,0xcab893)
     }
     for(const s of both){
       const u=x+s*(w/2+.11)
       hull.branch([u,h-.11,z],[u,h+rise-.13,back],.236,stone,.23,5)
       aisle.branch([u,h+.71,z],[u,h+rise+.71,back],.079,red,.079,6)
       for(let j=0;j<=4;j++)aisle.box(u,h+.29+rise*j/4,mix(z,back,j/4),.154,1.14,.154,oak)
     }
   }
   stair(1.5,2.37,-4,0,5.3,3.35)
   stair(1.5,-4,-9.4,5.3,5.44,3.35)
   function rail(x,z,X,Z,y=0){
     const dx=X-x,dz=Z-z,L=hypot(dx,dz),bays=Math.ceil(L/1.83)
     for(const h of [.144,.627,.832]){
       aisle.branch([x,y+h,z],[X,y+h,Z],h>.8?.071:.047,h>.8?red:oak,undefined,6)
     }
     for(let j=0;j<=bays;j++){
       const u=x+dx*j/bays,v=z+dz*j/bays
       aisle.box(u,y+.42,v,.148,.963,.148,red)
       detail.box(u,y+.124,v,.21,.248,.21,0xa56d45)
       detail.box(u,y+.93,v,.173,.076,.173,gilt)
       detail.rings([[u,y+.961,v,.063],[u,y+1.02,v,.079],[u,y+1.118,v,.004]],oak,7)
       if(j===bays)continue
       for(let i=1;i<5;i++)detail.box(u+dx*i/(bays*5),y+.389,v+dz*i/(bays*5),.047,.46,.047,red)
     }
   }
   rail(-13.38,5.46,7.26,5.46);rail(-13.38,-3.118,-13.38,5.46)
   rail(7.26,5.46,7.26,8.526);rail(7.26,8.526,13.34,8.526);rail(13.34,6.17,13.34,-3.01)
   for(const y of [5.3,10.74]){
     const z=y===5.3?-4.02:-9.43
     rail(-15.16,z,-.35,z,y);rail(3.36,z,y===5.3?13.68:11.42,z,y)
   }
   // A timber gallery connects the corbelled landing with the shoulder of
   // the mountain. The baskets rest on the level half-landing between runs.
   function gallery(a,b,h,k,n){
     const len=(b-a)/n,w=2.21
     for(let i=0;i<n;i++){
       const u=a+(i+.5)*len,H=mix(h,k,i/n)
       aisle.box(u,H-.165,7.31,len+.004,.308,w,0x65472e)
       detail.box(u,H-.043,7.31,len+.008,.079,w+.062,any([0x8c623c,0x805436,0x996c46]))
       detail.box(u+len*.5,H-.051,7.31,.035,.07,w+.061,0x56381c)
       for(const s of both)detail.rings([[u,H-.011,7.31+s*.919,.027],[u,H+.006,7.31+s*.919,.018],[u,H+.012,7.31+s*.919,0]],coal,6)
     }
     for(const s of both){
       const z=7.31+s*1.039,m=Math.ceil((b-a)/1.48)
       for(let j=0;j<m;j++){
         const u=mix(a,b,j/m),H=mix(h,k,j/m)
         aisle.box(u,H+.182,z,.127,1.36,.132,0x54352a)
         detail.box(u,H+.79,z,.151,.052,.15,lightOak)
       }
       for(const [dy,r,c] of [[-.33,.151,oak],[.284,.034,hemp],[.696,.061,oak]]){
         aisle.branch([a,h+dy,z],[b,k+dy,z],r,c,r,6)
       }
       aisle.box(b,k+.18,z,.127,1.36,.132,0x54352a)
     }
     for(let i=0;i<n;i+=4){
       const u=mix(a,b,i/n),H=mix(h,k,i/n)
       aisle.box(u,H-.493,6.731,.219,.234,3.89,0x65402b)
       aisle.box(u,H-4.43,5.162,.287,8.111,.276,0x54352a)
       detail.box(u,H-.717,5.162,.363,.131,.359,0x784833)
       aisle.branch([u,H-4.058,5.162],[u,H-.503,8.12],.184,0x6b4431,.117,5)
     }
   }
   gallery(13.54,16.45,0,-1.59,8)
   gallery(16.45,19.24,-1.59,-1.59,9)
   gallery(19.24,23.56,-1.59,-4.28,13)
   aisle.box(24.54,-4.45,6.59,1.99,.36,3.73,oak)
   aisle.box(24.54,-9.11,5.89,1.71,9.16,2.16,stone)
   rail(23.56,8.35,25.43,8.35,-4.27)
   rail(25.43,8.35,25.43,4.94,-4.27)
   // Hipped roofs. All four slopes use the same rising corners and the
   // same ridge ends. Reveals, exposed purlins and the tile ribs are solids.
   function roof(x,y,z,a,d,r){
     const ridge=max(.14,a-d*.93),up=d*.113
     for(const dir of both)for(const flank of [false,true]){
       const shape=(u,t,off=0)=>{
         const p=2*u-1,edge=flank?1:p
         const dx=flank?dir*mix(ridge,a,t):p*mix(ridge,a,t),dz=flank?p*d*t:dir*d*t
         return [x+dx,y+r*(1-t)**1.53+up*(edge**6)*t**1.8+off,z+dz]
       }
       const m=flank?6:12,flip=flank?dir<0:dir>0
       hull.cloth(m,5,(u,v)=>shape(u,v),slate,(u,v,i,j)=>.78+.181*v+.28*(i%2)+.18*(j%2),flip)
       hull.cloth(m,1,(u,v)=>shape(u,1,-v*.249),coal)
       hull.cloth(m,1,(u,v)=>shape(u,1,-.25-v*.097),vermilion)
       hull.cloth(m,2,(u,v)=>shape(u,v,-.35),oak,.59,!flip)
       const count=flank?11:Math.ceil(a/.185)
       for(let i=0;i<count;i++){
         const u=(i+.5)/count
         aisle.cloth(1,5,(v,t)=>shape(u+(v-.5)*.41/count,t,.022),0x435054,(v,t)=>.58+.52*t)
       }
       if(!flank)for(let i=0;i<m*2;i++){
         const u=(i+.5)/(m*2)
         detail.branch(shape(u,.74,-.349),shape(u,1,-.37),.071,0x9a552f,.05,4)
       }
       if(flank)for(const u of [0,1]){
         aisle.cord(seq(6,t=>shape(u,t,.062)),.118,0x405459,.089,5)
         const [a1,b1,c1]=shape(u,1,.047)
         aisle.cord([[a1,b1,c1],[a1+dir*.14,b1+.096,c1+(u*2-1)*.119],
           [a1+dir*.219,b1+.29,c1+(u*2-1)*.164]],.106,slate,.019,5)
       }
     }
     hull.box(x,y+r+.085,z,2*ridge+.25,.24,.242,0x46585b)
     for(const s of both){
       const a=x+s*ridge,b=y+r
       aisle.cord([[a-.58*s,b+.133,z],[a-.143*s,b+.211,z],[a+.082*s,b+.539,z],
         [a+.116*s,b+.721,z],[a-.086*s,b+.813,z]],.157,slate,.043,6)
     }
   }
   function pillar(x,y,z,h,R){
     aisle.branch([x,y,z],[x,y+h,z],R,red,R*.821,9)
     aisle.box(x,y+.14,z,R*2.7,.28,R*2.7,stone)
     detail.rings([[x,y+.275,z,R*1.36],[x,y+.37,z,R*1.08],[x,y+.46,z,R*1.02]],0x5e524b,10)
     for(const offset of [.73,.81])detail.branch([x,y+h-offset,z],[x,y+h-offset+.041,z],R*.949,gilt,R*.949,10)
     for(let k=0;k<3;k++){
       const L=R*(2.75+1.78*k),dy=y+h-R*(2.74-k)
       detail.box(x,dy,z,L,R*.89,R*1.56,k===1?red:0x674023)
       detail.box(x,dy+R*.48,z,R*1.46,R*.77,L,k===1?oak:red)
     }
   }
   function hall(x,y,z,w,d,h,bays,r,open=false){
     const a=w/2,b=d/2,R=min(.245,h*.049)
     if(!open){
       hull.box(x,y+h*.46,z,w-.58,h*.92,d-.89,red)
       for(const s of both){
         hull.box(x,y+h*.43,z+s*(b-.42),w-.57,h*.58,.09,0x362e25)
         for(let j=0;j<bays;j++){
           const u=x-a+(j+.5)*w/bays,v=z+s*(b-.33),span=w/bays-.554
           aisle.box(u,y+h*.52,v,span,.412*h,.091,cream)
           for(let k=-3;k<=3;k++)detail.box(u+span*k/7,y+h*.52,v+s*.061,.04,.429*h,.037,oak)
           for(let k=-1;k<=1;k++)detail.box(u,y+h*(.52+.106*k),v+s*.062,span,.041,.047,oak)
         }
       }
     }
     hull.box(x,y+h-.1,z,w+.9,.44,d+.86,0x43251a)
     for(const s of both){
       for(let i=0;i<=bays;i++)pillar(x-a+i*w/bays,y,z+b*s,h,R)
       aisle.box(x,y+h-.478,z+b*s,w+.46,.218,.239,red)
       aisle.box(x,y+h-.293,z+b*s,w+.52,.107,.262,gilt)
       aisle.box(x+s*a,y+h-.451,z,.212,.218,d+.44,red)
     }
     roof(x,y+h+.36,z,a+1.08,b+1.08,r)
   }
   hall(-6.912,10.74,-12.41,12.83,6.31,5.24,5,2.04)
   hall(-6.912,16.75,-12.41,9.45,4.52,4.33,4,2.47)
   hall(7.79,10.74,-12.18,4.19,3.93,3.87,2,2.36)
   hall(-8.23,5.3,-6.79,12.51,3.6,3.81,5,1.82,true)
   hall(8.57,5.3,-6.72,7.06,3.61,4.12,3,1.86)
   hall(-6.92,0,.258,8.574,4.166,4.18,3,2.079,true)
   hall(8.84,0,.327,4.67,3.869,3.719,2,2.215,true)
   // Faded silk over the parapet catches a little of the rising light.
   for(const [x,z,h] of [[-12.19,4.69,6.31],[12.91,3.79,5.35],[-13.839,-5.01,12.14]]){
     const y=z<0?5.3:0
     aisle.branch([x,y,z],[x,h,z],.07,oak,.037,7)
     detail.rings([[x,h-.061,z,.032],[x,h+.063,z,.086],[x,h+.311,z,.001]],gilt,7)
     for(let k=0;k<3;k++){
       const L=k===0?1.54:1.92
       silk.cloth(13,3,(t,v)=>[x+t*L,h-.206-k*.294-.236*v-.23*t+.081*sin(6*t),
         z+(.33+.117*k)*t+.19*t*sin(9.31*t+v+.4*k)],k===1?gilt:vermilion)
     }
   }
   for(const [x,y,z] of [[6.51,2.871,2.663],[11.143,2.874,2.663],[-11.17,3.38,2.71],[-2.61,3.38,2.71]]){
     detail.branch([x,y+.23,z],[x,y+.99,z],.016,oak,.016,5)
     detail.branch([x,y-.41,z],[x,y-.82,z],.014,gilt,.04,5)
     detail.rings([[x,y-.37,z,.106],[x,y-.31,z,.162],[x,y-.184,z,.224],[x,y+.194,z,.215],
       [x,y+.32,z,.154],[x,y+.355,z,.108]],0xdf722e,12)
     for(const s of both)detail.box(x,y+s*.364,z,.255,.068,.255,oak)
   }
   // In the lower gallery the grain runs along the planks. On the outer
   // walls a different scale of the same pigments leaves a damp tide mark.
   const cedar=paint.clone()
   cedar.onBeforeCompile=shader=>{
     shader.uniforms.rubbing={value:grain}
     shader.vertexShader='varying vec3 localPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nlocalPoint=position;')
     shader.fragmentShader=`
       varying vec3 localPoint;
       uniform sampler2D rubbing;
       vec4 dust(vec2 q){return texture2D(rubbing,q*.00390625);}
     `+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 p=localPoint;
       vec2 q=p.xz+vec2(.347,.887)*p.y;
       vec4 bark=dust(q*2.64);
       vec4 freckles=dust(q*36.5);
       vec4 glaze=dust(q*vec2(1.11,69.)+bark.ba*1.26);
       vec3 c=diffuseColor.rgb;
       float rock=1.-smoothstep(5.66,6.,p.z);
       float plinth=rock*(1.-smoothstep(-.96,-.12,p.y));
       float fibre=smoothstep(.17,.58,(c.r-c.g)/max(.0001,c.r));
       float knot=.59+.457*glaze.g+.21*bark.b+.098*freckles.b;
       float bruised=smoothstep(.54,.84,.644*glaze.r+.356*freckles.r);
       float damp=plinth*smoothstep(.04,.97,-.072*p.y+.63*bark.g-.233*freckles.g);
       vec3 wood=c*(knot-.174*bruised);
       vec3 stone=c*(.59+.446*freckles.g+.38*bark.r);
       diffuseColor.rgb=mix(stone,wood,fibre)*(1.-.344*damp);
       diffuseColor.rgb+=vec3(.067,.080,.039)*damp;
     `)
   }
   for(const mesh of [hull.finish('白帝城 · 山城与楼观',masonry,cedar),aisle.finish('梁柱与石阶',streets,cedar),detail.finish('檐下',carving,cedar)]){
     mesh.castShadow=mesh.receiveShadow=true
   }
   const flag=silk.finish('风幡',streets)
   const cloth=paint.clone()
   cloth.onBeforeCompile=shader=>{
     shader.uniforms.swirl=wind
     shader.vertexShader='uniform float swirl;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\ntransformed.z+=.092*sin(position.x*3.4+position.y*2.43-3.3*swirl);')
   }
   flag.material=cloth
 }
 function buildRocks(){
   // Folded spurs, undercut ledges and small flakes share the wall's
   // mineral coordinates. A seam always returns into the parent surface.
   const shelves=batch(),flakes=batch()
   function spur(b,s,z,foot,h,r,d,lean=0,enamel=0){
     const ink=s>0?redStone:chalk
     const tone=any(ink)
     const crag=rand(-.26,.34),bend=rand(-.23,.22)
     const outline=[[.64,1],[.05,1.06],[-.6,.81],[-1,.28+crag],
       [-.87,-.63+bend],[-.4,-1],[.63,-.89]]
     const rock=outline.map(()=>rand(-.063,.063))
     const levels=b===shelves?[0,.045,.316,.582,.838,.965,1]:[0,.61,.89,1]
     const dip=rand(-.61,.08)
     let apex
     b.cloth(7,levels.length-1,(u,v,i,j)=>{
       const t=levels[j],k=i%7,[dx,dz]=outline[k]
       const w=b===shelves?[0,.52,.897,1,.82,.631,0][j]:[0,1,.69,0][j]
       const Z=z+lean*t+w*(dz*r+.28*n(.34*h*t,z*.17))
       const Y=foot+h*(t+w*rock[k])+dip*dz*w*min(r,.73*h)
       const x=shore(s,Z,Y)[0]
       const knuckle=dx*w*(d+.46*min(d,1)*n(.74*Y,.9*Z))
       const pull=d*(.34-.56*t-.21*sin(PI*t))+.26*w*n(.29*z+Y*.21,Y*.28)+knuckle
       const X=s*max(5.63,s*(x-axis(Z))+pull)+axis(Z)
       if(i===3&&j===levels.length-2)apex=[X,Y,Z]
       return [X,Y,Z]
     },(u,v,i,j)=>enamel||i===3||i===4?tone:ink[3],
     (u,v,i,j)=>[.54,.62,1.04,1.23,.92,.65,.58,.54][i]*(.55+.57*v),s>0)
     return apex
   }
   for(const s of both){
     for(let z=-249;z<-18;){
       const h=crown(s,z),chamber=s>0&&abs(z+208)<20
       if(chamber){
         spur(shelves,s,z,-3,rand(17,25),rand(1.5,3.3),rand(.72,1.78),rand(-1.34,.62))
         z+=rand(1.1,2.5);continue
       }
       const r=rand(1.45,4.8),d=rand(1.42,3.75),drift=rand(-3.1,5.3)
       const H=rand(.29,.84)*h,f=rand(-.16,.44)*h
       if(safe(s,z,r+abs(drift))){
         const p=spur(shelves,s,z,f,H,r,d,drift)
         if(rand()<.54)sprigs.push([p,s,rand(.46,1.23)])
         const offset=any(both)
         for(let k=0;k<3;k++){
           const y=max(-2.47,f+H*rand(-.28,.4))
           spur(shelves,s,z+offset*rand(.55,1.37)*r,y,H*rand(.26,.73),r*rand(.23,.76),
             d*rand(.46,1.021),drift*rand(.27,.56))
         }
       }
       z+=rand(4.41,10.63)
     }
     // The high formations are widely spaced. Darker chips collect around
     // their feet, with unbroken expanses of water between each group.
     for(let z=-252;z<-12;){
       const n=any([1,2,2,3,5,7]),h=rand(.52,2.74)
       if(safe(s,z,5))for(let j=0;j<n;j++){
         const H=h*rand(.39,1.87),Z=z+rand(-2.69,1.81)
         const span=rand(.35,2.08),d=rand(.87,2.85)
         const p=spur(flakes,s,Z,-.76*H,1.53*H,span,d,rand(-.6,.19),1)
         if(rand()<.21&&p[1]>.54)sprigs.push([p,s,rand(.32,.63)])
         for(let k=0;k<2;k++){
           const L=rand(.22,.69)
           spur(flakes,s,Z+rand(-1.39,1.98),-.56*L,L,span*.364,d*rand(.91,1.22),0,1)
         }
       }
       z+=rand(3.58,12.61)
     }
   }
   // Downstream, only the ends of the rock beds show through the sand.
   // Follow the bend in each section instead of using a straight chord.
   for(const [s,z,h,r,d] of [
     [1,.6,4.12,4.8,3.5],[1,4.18,2.26,3.8,2.5],[1,6.5,1.27,1.49,2.1],
     [1,10.8,1.18,2.7,1.62],[1,12.6,.78,1.62,1.38],[1,14.7,.41,1.61,.85],
     [-1,5,2.6,4.9,3.2],[-1,8.59,1.91,2.28,2.54],[-1,9.33,.71,1.54,1.12],
     [-1,14,.63,2.16,1.37],[-1,16.3,.48,1.52,.88]
   ]){
     const tint=pick(s>0?redStone:chalk,.64+.23*n(z*.43,s*7))
     shelves.cloth(8,4,(u,v,i,j)=>{
       const a=u*tau+.39,run=[0,.91,1,.74,0][j]
       const along=sin(a)*r*run
       const Z=z+along-v*.71
       const Y=mix(-1.26,h,v)+run*h*(.16*cos(a)-.09*sin(a)+.092*n(Z,s*3+v))
       const step=1.4+v*d+run*d*(.87*cos(a)+.14*n(Z+11,Y*.67))
       return [axis(Z)+s*(width(Z)+step),Y,Z]
     },tint,(u,v)=>.5+.49*v+.17*cos(u*tau),s<0)
   }
   const ridges=shelves.finish('折石',ledge,mineral),toe=flakes.finish('石根',shoal,mineral)
   ridges.receiveShadow=toe.receiveShadow=true
 }
 function buildTrees(){
   // A pine leans into open air, the old trunk doubles back and only the
   // young tips turn skyward. The broken fans have actual thickness. Their
   // needles form an uneven silhouette even when viewed from under a branch.
   const wood=batch(),pine=batch(),lace=batch(),leaves=batch()
   const pineMass=[],leafMass=[]
   const needles=[0x193c30,0x234333,0x213934,0x255047,0x294931,0x39563d]
   const autumn=[0x763a1c,0x9d4628,0xc1662d,0x915427,0xda9346]
   const shoots=[0x496530,0x556537,0x7c8343,0x687545,0x455d39]
   const blush=[0xd06b5a,0xf4b494,0xf2dac3,0xd39473]
   const place=(p,a,b,c)=>[p[0]+a,p[1]+b,p[2]+c]
   function leafCloud(center,a,d,h,colors,close=false){
     const [x,y,z]=center,base=any(colors)
     const angle=rand(0,tau),incline=rand(-.21,.16)
     const edge=seq(7,(_,i)=>{
       const A=angle+i*tau/7,f=rand(.64,1.11)
       return [a*f*cos(A),h*rand(-.3,.65)+a*f*incline*cos(A),d*f*sin(A)]
     })
     const tips=close?leaves:pine,weight=close?leafMass:pineMass
     for(let j=0;j<3;j++)for(let i=0;i<8;i++)weight.push(j===1?.81:0)
     tips.cloth(7,2,(u,v,i,j)=>{
       const [dx,dy,dz]=edge[i%7]
       return j===1?[x+dx,y+dy,z+dz]:j===0?[x,y-.49*h,z]:[x+.19*a,y+h,z-.083*d]
     },(u,v,i,j)=>j===1?any(colors):base,(u,v,i,j)=>j===0?.47:j===1?rand(.7,1.048):1.39,true)
     for(let k=0;k<7;k++){
       const [dx,dy,dz]=edge[k],[X,Y,Z]=edge[(k+1)%7]
       const [u,v,w]=[dx+X,dy+Y,dz+Z].map(x=>x*.5)
       const scale=rand(1.04,1.49)
       leafMass.push(.64,1.19,.77,.36)
       leaves.plane([x+dx*.84,y+dy*.74,z+dz*.84],[x+u*scale,y+v+h*rand(-.64,.487),z+w*scale],
         [x+X*.69,y+Y,z+Z*.69],[x+dx*.41,y+.41*h,z+dz*.41],any(colors),rand(.81,1.37))
     }
   }
   function broom(p,s,H,bent,sweep){
     const kink=rand(.12,.41),drift=rand(-.19,.27),K=-s*H*bent
     const point=(a,b,c)=>place(p,K*a,H*b,H*c)
     const trunk=[point(-.43,-.219,0),point(.26,.097,drift*.26),point(.51,.214,drift),
       point(.78,.52,drift*.85+sweep*.23),point(.63,.658,drift+sweep*.47),
       point(.87,.84,drift*.57+sweep*.75),point(.98,.973,sweep)]
     wood.cord(trunk,H*.032,bark,H*.0078,5)
     for(const sign of both){
       lace.cord([trunk[1],point(.08,.047,.108*sign),point(.061,-.164,.223*sign),
         point(-.46,-.32,.37*sign)],.027*H,bark,.005*H,4)
     }
     let count=4
     for(let i=2;i<=6;i++){
       const a=trunk[i],sign=i%2?1:-1,u=rand(.129,.428),v=rand(.14,.32)
       const dx=-s*H*u*(i===4?-.328:1),dz=H*sign*v
       const mid=place(a,dx*.43,-kink*.26*H,dz*.62)
       const end=place(a,dx,H*rand(-.019,.081),dz)
       wood.cord([a,mid,end],.011*H,bark,H*.0045,4)
       for(let j=0;j<count;j++){
         const tip=j===0?end:place(end,H*rand(-.107,.142),H*rand(-.021,.086),H*rand(-.137,.133))
         if(j)lace.branch(mid,tip,H*.005,bark,H*.002,3)
         const r=H*rand(.121,.201)
         leafCloud(tip,r,.76*r,.38*r,needles)
       }
       if(i===3)count=3
     }
     leafCloud(trunk[6],.21*H,.13*H,.081*H,needles)
   }
   for(const [s,z,y,h,b,k] of [
     [1,-242,7.6,5.7,.63,-.27],[-1,-234,18,7.12,.68,.12],[1,-225,20,7.63,.54,.13],
     [1,-222,7.6,4.61,.51,.27],[1,-212,14.72,4.8,.92,.04],[1,-194,17.6,5.65,.61,-.32],
     [-1,-198,5.23,4.42,.59,.53],[1,-186,29.7,7.44,.61,.24],[-1,-185,10.3,5.4,.46,-.32],
     [-1,-174,5.3,6.07,.714,.51],[1,-171,41.2,9.37,.71,-.18],[1,-164,12.34,5.8,.72,.51],
     [-1,-155,23.1,7.23,.91,-.37],[1,-148,4.1,4.62,.71,.04],[1,-137,21.44,8.86,.63,-.46],
     [-1,-129,11.7,5.93,.81,.341],[1,-124,31.41,6.73,.721,-.11],[-1,-119,23.52,8.02,.81,.21],
     [1,-105,19.62,5.2,.63,.13],[-1,-99,6.4,5.2,.86,.31],[1,-93,5.82,4.38,.67,-.43],
     [1,-84,20.29,6.43,.72,.23],[-1,-76,14.9,7.86,.81,.4],[1,-69,8.34,5.22,.731,-.23],
     [-1,-56,4.91,5.94,.68,.38],[1,-48,17.12,6.23,.72,-.45],[-1,-39,9.26,6.1,.4,-.43],
     [1,-27,3.76,4.26,.71,.39]
   ])broom(shore(s,z,y),s,h,b,k)
   // A drooping branch and a few warm pigments mark the city as a place
   // where people live. The rest of the gorge remains a cold green.
   for(const [u,v,h,k] of [[-15,2.8,8.4,-.5],[14.45,-3.9,8.21,.44],[-12,6.12,4.64,.37]]){
     const [x,z]=town(u,v)
     broom([x,rockFloor(x,z)??height(x,z),z],1,h,.53,k)
   }
   function hanging(p,s,L,flowers){
     const [x,y,z]=p
     leafCloud(p,L,.85*L,.52*L,flowers?autumn:shoots,true)
     for(let i=0;i<3;i++){
       const a=x-s*L*rand(.4,.75),b=y+rand(-.08,.27)*L,c=z+L*rand(-.71,.71)
       const ds=rand(.67,1.96)*L,t=rand(-.29,.32),D=rand(-.17,.17)
       const vine=seq(5,(v,j)=>[a-L*s*(sin(PI*v)*.224+t*v),b-v*ds,c+L*(D*v+.072*sin(j*3))])
       lace.cord([[x,y,z],...vine],.024*L,0x65573b,.004*L,3)
       for(let j=0;j<5;j++){
         const mid=vine[j],r=L*(.241-j*.035)
         for(const sign of both){
           const tip=place(mid,r*rand(-1,.51),-.71*r,sign*r*1.26)
           const color=j<2&&flowers?any(blush):any(shoots)
           leafMass.push(0,.13,.13,0)
           leaves.plane(mid,place(mid,-.4*r,-r,.43*r*sign),tip,place(mid,.39*r,-.47*r,.72*r*sign),color)
         }
       }
     }
   }
   for(const [p,s,k] of sprigs)hanging(p,s,k,s>0&&p[2]<-190)
   for(const s of both){
     for(let z=-257;z<-12;z+=rand(3.2,9.67)){
       if(!safe(s,z,3)||s<0&&abs(z+210)<7)continue
       const h=crown(s,z),y=rand(.073,.92)*h,sz=rand(.64,2.31)
       for(let j=0;j<5;j++){
         const loc=shore(s,z+rand(-1.71,1.34),y+rand(-.62,.82))
         const r=sz*rand(.37,1.23)
         leafCloud(loc,r,r*.79,r*.5,any([needles,shoots]))
         if(j===1&&y<27)hanging(loc,s,sz*.83,s>0&&z<-189)
       }
     }
   }
   // West wind caught by the high crowns.
   for(const s of both){
     for(let z=-244;z<-27;z+=rand(6.4,18)){
       if(!safe(s,z,2)||s>0&&abs(z+208)<21)continue
       for(let j=0;j<4;j++){
         const a=z+rand(-2.9,2.9),p=shore(s,a,180)
         const r=rand(.91,2.19)
         leafCloud(p,r,.78*r,r*.72,needles)
       }
     }
   }
   // The mouth is a softer, lower bank. The cliff no longer supplies a
   // reliable vertical face, so settle the last pines on the higher skin.
   for(const [s,z,d,h,lean] of [
     [1,2,8,5.1,.53],[1,8.8,7.8,3.77,.49],[-1,6.4,9,4.35,.45],[-1,11,6.4,2.88,.53]
   ]){
     const x=axis(z)+s*(width(z)+d)
     broom([x,rockFloor(x,z)??height(x,z),z],s,h,lean,.28*s)
   }
   for(const s of both)for(let i=0;i<21;i++){
     const z=rand(1,17),d=rand(4.56,10)
     const x=axis(z)+s*(width(z)+d),y=rockFloor(x,z)??height(x,z)
     const k=rand(.59,1.45)
     if(i%7===0)hanging([x,y,z],s,k,false)
     else leafCloud([x,y+.14,z],k,1.12*k,k*.66,any([shoots,needles]))
   }
   const forest=paint.clone()
   forest.onBeforeCompile=shader=>{
     shader.uniforms.inkStamp={value:grain}
     shader.uniforms.breeze=wind
     shader.vertexShader='attribute float fringe;varying float rim;varying vec3 at;uniform float breeze;\n'+shader.vertexShader.replace(
       '#include <begin_vertex>',`
         #include <begin_vertex>
         rim=fringe;
         at=position;
         transformed.x+=.022*rim*sin(2.41*position.x+position.z+.94*breeze);
         transformed.y+=.035*rim*sin(position.z*3.2+position.x*.79+1.72*breeze);
       `)
     shader.fragmentShader=`
       varying float rim;
       varying vec3 at;
       uniform sampler2D inkStamp;
     `+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 uv=(at.xz+vec2(-.71,1.18)*at.y)/256.;
       vec4 spray=texture2D(inkStamp,uv*6.7);
       vec4 brush=texture2D(inkStamp,uv*vec2(31.2,21.1));
       vec4 frost=texture2D(inkStamp,uv*67.2);
       float density=.46*brush.r+.32*spray.r+.22*frost.r;
       if(density<.12+.48*rim)discard;
       float tips=smoothstep(.56,.871,.29*spray.a+.53*brush.g+.26*frost.a);
       diffuseColor.rgb*=.58+1.45*spray.b+.64*(frost.g-.5);
       diffuseColor.rgb+=vec3(.121,.173,.037)*tips;
     `)
   }
   function leafMesh(b,name,parent,mass){
     const m=b.finish(name,parent,forest),g=m.geometry
     g.setAttribute('fringe',new T.Float32BufferAttribute(mass,1))
     m.receiveShadow=true
   }
   wood.finish('斜松',roots);leafMesh(pine,'松冠',roots,pineMass)
   lace.finish('崖藤',sprays);leafMesh(leaves,'松针与小花',sprays,leafMass)
 }
 function travelers(){
   if(!window.cityActor)return
   const pair=group(city,'歇脚')
   const make=(name,role,hat,color,u,v,angle,seed)=>{
     const person=window.cityActor({T,era:3},{name,role,color,hat,detail:2,seed,trim:0xd2b784})
     person.root.position.set(u,-1.59,v);person.root.rotation.y=angle;pair.add(person.root)
     return person
   }
   const porter=make('山路上的行商','porter','straw',0x934629,18.24,7.926,1.573,37)
   const boatman=make('问路的舟子','hand','scarf',0x325264,17.23,6.921,.56,831)
   const shadow=batch()
   for(const {root} of [porter,boatman]){
     const {x,z}=root.position
     shadow.cloth(11,1,(a,r)=>[x+.31*r*cos(a*tau),-1.584,z+.25*r*sin(a*tau)],0x321b0e)
   }
   const wash=light.clone()
   wash.transparent=true;wash.opacity=.35;wash.depthWrite=false
   shadow.finish('足影',pair,wash).userData.noTouch=true
   return (t,on)=>{
     pair.visible=on
     if(!on)return
     const glance=ramp(-.61,.76,sin(t*.699))
     porter.gaze(-1.13+.84*glance,.21-.12*glance);porter.pose(t)
     boatman.gaze(-.38+.71*glance,.121);boatman.pose(t,false,.82*ramp(.31,1,sin(t*.697-.17)))
   }
 }
 let companions
 // Group the finest chips and leaf tips by distance along the river.
 // Narrowing the live part of their index buffer saves triangles without
 // drawing a new mesh, moving a tree, or allocating in the render loop.
 const bands=[]
 function alongRiver(group,radius){
   const count=48
   for(const mesh of group.children){
     const g=mesh.geometry,p=g.attributes.position,idx=g.index.array
     const bins=Array.from({length:count},()=>[]),bounds=[0],scale=count/(end-start)
     for(let j=0;j<idx.length;j+=3){
       const z=(p.getZ(idx[j])+p.getZ(idx[j+1])+p.getZ(idx[j+2]))/3
       const k=max(0,min(count-1,floor((z-start)*scale)))
       bins[k].push(idx[j],idx[j+1],idx[j+2])
     }
     for(const bin of bins){
       const offset=bounds[bounds.length-1]
       idx.set(bin,offset);bounds.push(offset+bin.length)
     }
     bands.push((z,span)=>{
       if(!group.visible)return
       const R=radius+span*.74
       const a=bounds[max(0,min(count,floor((z-start-R)*scale)))]
       const b=bounds[max(0,min(count,floor((z-start+R)*scale)+1))]
       g.setDrawRange(a,b-a)
     })
   }
 }
 const build=[buildCity,()=>{buildRocks();alongRiver(shoal,73)},
   ()=>{buildTrees();alongRiver(roots,153);alongRiver(sprays,67)}]
 let stage=0
 function update(t,dt,near,cam,hush,ride,view){
   const span=view?.span??20,x=view?.x??x0,z=view?.z??z0
   if(!hush)wind.value=t
   const distance=hypot(x-tx,z-tz)
   const close=span<156&&abs(x-x0)<135&&z>start-65&&z<end+75
   const far=span>450||abs(x-x0)>203
   for(const {mesh,lod} of ridge.values()){
     mesh.geometry.setIndex(lod[far?2:close?0:1])
     mesh.castShadow=close
   }
   ledge.visible=!far
   roots.visible=span<265&&abs(x-x0)<175
   sprays.visible=shoal.visible=close
   masonry.visible=span<530&&distance<337
   distant.visible=!masonry.visible
   streets.visible=span<430&&distance<316
   carving.visible=span<132&&distance<96
   const target=roots.visible?3:ledge.visible?2:masonry.visible?1:0
   while(stage<target)build[stage++]()
   for(const range of bands)range(z,span)
   if(carving.visible&&distance<74)companions??=travelers()
   companions?.(wind.value,carving.visible&&distance<74)
 }
 return {update,shore,floor:walk,blocks}
}
