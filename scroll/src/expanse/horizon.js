// A second watershed beyond the inhabited terrain. Distances are in the same
// world units as ShanLand. The folds share its noise and its atmospheric pass.
window.ShanHorizon=function(T,scene,land){
'use strict'
const {n,ramp}=land
const {abs,max,min}=Math
const range=new T.Group()
range.name='山外 · 前岭'
// Reuse the rock shader and lights of the main terrain, including its
// below-water discard. Each band has a single shared triangle grid.
const terrain=land.terrain.children[0].material
// A thin dry edge at the very end of the aerial fade. Keep depth writes
// on remaining fragments, so several overlaps never double the wash.
const paint=terrain.clone()
paint.onBeforeCompile=shader=>{
 terrain.onBeforeCompile(shader)
 shader.vertexShader='attribute vec2 fault; varying vec2 stroke;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n stroke=fault;')
 // Bundle the hairs around a ridgeline instead of repeating a pattern
 // across the sky. Worn west walls take transverse marks, the long
 // falls of the central mountain carry vertical strokes.
 shader.fragmentShader='varying vec2 stroke;\n'+shader.fragmentShader.replace('// @ridge-strokes',`
   float v=stroke.y;
   float c=stroke.x;
   float pocket=stain(vec2(.043*c,4.6*v));
   float drag=stain(vec2(c*.136+1.2*pocket,v*3.1));
   float tooth=stain(vec2(c*.416+drag,v*8.));
   float bristle=stain(vec2(c*.063+v*2.75,16.4*v+.86*pocket));
   float dry=1.-smoothstep(-1050.,-398.,c);
   float paper=smoothstep(434.,952.,c);
   float ledge=abs(v-.075+.057*(pocket-.5));
   float top=1.-smoothstep(.018,.067+fwidth(ledge),ledge);
   float strand=mix(.23*pocket+.55*drag+.22*tooth,bristle,dry);
   float groove=1.-smoothstep(.22,.44,strand);
   float gleam=smoothstep(.71,.85,strand+.131*top);
   float face=smoothstep(27.,109.,ridgeP.y)*(1.-smoothstep(.73,.93,v));
   float seam=smoothstep(.2,.71,pocket);
   diffuseColor.rgb*=1.-groove*face*(.53+.29*paper);
   diffuseColor.rgb+=face*gleam*mix(vec3(.31,.23,.097),vec3(.17,.258,.263),paper)*(.28+.73*seam);
   diffuseColor.rgb+=face*top*seam*vec3(.23,.141,.043);
 `)
 shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
   if(opacity<1. && opacity<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;
 `)
}
const wash=new T.Color(),clay=new T.Color(0xd79559),snow=new T.Color(0xffecbf)
const jade=new T.Color(0x018ca6),lapis=new T.Color(0x024a9f),ink=new T.Color(0x102838)
const belt=(x,center,radius)=>{const u=(x-center)/radius;return abs(u)<1?(1-u*u)**2:0}
// Long shoulders, isolated bluffs and intervals of open valley. Sculpt each
// group as a whole before cutting the smaller, oblique drainage channels.
function crest(x,k){
 if(k===2)return 41+32*belt(x,-1660,245)+37*belt(x,-926,308)+61*belt(x,-358,282)
   +62*belt(x,394,260)+59*belt(x,955,284)+24*belt(x,1625,357)
 if(k===1)return 25+57*belt(x,-1320,350)+70*belt(x,-891,178)+36*belt(x,-549,242)
   +72*belt(x,-145,211)+42*belt(x,255,209)+62*belt(x,685,344)
   +56*belt(x,1285,229)+43*belt(x,1790,295)
 return -13+66*belt(x,-1304,155)
   +128*belt(x,-219,104)+85*belt(x,-134,85)+184*belt(x,132,129)
   +132*belt(x,234,105)+135*belt(x,555,116)
}
function lattice(cols,rows){
 const indices=new Uint16Array(6*cols*rows)
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   const j=6*(row*cols+col),u=row*(cols+1)+col,w=u+cols+1
   indices[j]=u;indices[j+1]=w;indices[j+2]=u+1
   indices[j+3]=w;indices[j+4]=w+1;indices[j+5]=u+1
 }
 return new T.BufferAttribute(indices,1)
}
function ridge(k,start,cols,rows,index){
 const stride=cols+1,count=stride*(rows+1)
 const g=new T.BufferGeometry()
 const p=new Float32Array(3*count),colors=new Uint8Array(p.length)
 const seed=109+k*26,depth=[-321,-463,-617][k],spread=[68,107,125][k]
 for(let col=0;col<=cols;col++){
   const x=start+col*520/cols,skew=n(x/86,seed)
   const spine=depth+24*skew+15*n(x/39,seed+1)
   const h=crest(x,k)*(1+.147*n(x/46,seed+3)+.086*n(x/17,seed+5)+.044*n(x/5,seed+7))
   for(let row=0;row<=rows;row++){
     const i=3*(row*stride+col),v=(row/rows-.3)/.7
     const run=v<0?-v*7/3:v
     const a=n(x/33,seed+2*v),b=n(x/13+v,seed-4*v),c=n(x/4-v,seed+6*v)
     const bed=1-run*run*(2.93-1.93*run)
     const stone=1-.21*abs(a)-.12*abs(b)-.043*abs(c)
     p[i]=x+v*(23+17*skew)
     p[i+1]=h*bed*stone-15*run
     p[i+2]=spine+v*spread+(10*a+6*b+1.7*c)
   }
 }
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setIndex(index)
 g.computeVertexNormals()
 const normal=g.attributes.normal.array
 for(let i=0;i<p.length;i+=3){
   const x=p[i],h=p[i+1],z=p[i+2],vein=n(x*.181+z*.072,h*.039)
   const light=.68*normal[i+1]-.69*normal[i]+.09*normal[i+2]+.13*vein
   const desert=belt(x,-827,319)
   wash.copy(ink).lerp(lapis,ramp(11,62,h)).lerp(jade,.83*ramp(-.45,.62,light))
   wash.lerp(clay,max(.63*desert,.74*ramp(.64,1,light)))
   wash.multiplyScalar(.71+.32*light+.17*vein)
   const cloud=23+9*n(x*.017,z*.027)
   wash.lerp(snow,(.008+k*.017)*ramp(cloud+23,cloud-6,h))
   colors[i]=min(255,255*wash.r);colors[i+1]=min(255,255*wash.g);colors[i+2]=min(255,255*wash.b)
 }

 g.setAttribute('color',new T.BufferAttribute(colors,3,true))
 // The low front folds share the same brush.
 const seamUV=new Float32Array(count*2)
 for(let j=0;j<count;j++){
   seamUV[j*2]=start+520*(j%stride)/cols
   seamUV[j*2+1]=(Math.floor(j/stride)/rows-.3)/.7
 }
 g.setAttribute('fault',new T.BufferAttribute(seamUV,2))
 range.add(new T.Mesh(g,paint))
}
for(let k=0;k<3;k++){
 const cols=[176,144,112][k],rows=[19,16,13][k],index=lattice(cols,rows)
 for(let start=-2080;start<2080+land.extra;start+=520){
   if(k===0&&start!==-1560&&(start< -520||start>520))continue
   ridge(k,start,cols,rows,index)
 }
}
// World-space profiles for two passes along the divide. Each knot gives
// x, the main elevation and the elevation of the uplands beyond it.
const section=[
 [-2150, 14, 12],[-1930, 39, 75],[-1840, 54, 62],[-1680, 83, 74],
 [-1570,87, 89],[-1500,134, 87],[-1390,169, 70],[-1320,146, 47],
 [-1205,146, 48],[-1100, 42, 36],[-1010, 31, 58],[-915, 12, 24],
 [-778, 15, 18],[-685, 53, 71],[-614,119, 96],[-566,171,143],
 [-531,211,131],[-473,299,163],[-432,269,104],[-404,362, 98],
 [-381,419,119],[-358,447,132],[-326,449,146],[-301,442,139],
 [-280,401,116],[-248,385,111],[-229,392,121],[-191,302,146],
 [-160,336,147],[-129,303,155],[-84,297,123],[ -32,233, 61],
 [   27,184, 21],[  95,192, 43],[ 184,148, 80],[ 242,141,101],
 [  321,108, 59],[ 424, 63, 87],[ 519, 82,129],[ 594,106,154],
 [  685,127,115],[ 798,144, 91],[ 852,177, 81],[ 927,156, 68],
 [  980,185, 74],[1017,193, 77],[1053,155, 92],[1110,140, 92],
 [ 1158, 92,106],[1220, 54, 88],[1360, 96, 86],[1450, 82, 94],
 [ 1512,113,121],[1592,67,93],[1600+land.extra,27,104],[1730+land.extra,38,29],
 [1950+land.extra,26,57],[2600+land.extra,0,0]
]
function profile(x,k){
 let r=1
 while(section[r][0]<x)r++
 const [lo,a,b]=section[r-1],[hi,c,d]=section[r]
 const v=(x-lo)/(hi-lo),q=v+v*(1-v)*(2*v-1)*.68
 return k?b+(d-b)*q:a+(c-a)*q
}
const distant=new T.Group()
distant.name='山外 · 分水岭'
distant.visible=false
scene.add(distant)
const slate=new T.Color(0x163d48),azurite=new T.Color(0x154769),malachite=new T.Color(0x367a71)
const deep=new T.Color(0x073b5e),green=new T.Color(0x107575),scree=new T.Color(0xffa928)
const rime=new T.Color(0xdddcca),gilt=new T.Color(0xffba55)
const ochre=new T.Color(0x976239),mica=new T.Color(0xc9ae79)
// A folded relief, with its back as well as the side facing the towns.
// Both feet pass below the ground. Cracks follow the fall of the rock,
// broadening and branching as they reach the talus at the foot.
// Across the dry uplands the crest steps down in shelves. Above the
// wet basin longer, rounded shoulders overlap and open out to sky. The
// notches pass from one family to the next *along* each geological fold.
function silhouette(x,k){
 const dry=belt(x,-1446,656)
 const channel=belt(x,-1308,96)+.62*belt(x,-1191,51)
 const mesa=ramp(-1867,-1564,x)*ramp(-1087,-1195,x)
 const shelf=ramp(.17,.49,mesa)*42+ramp(.66,.79,mesa)*51+36*belt(x,-1458,111)
   +25*belt(x,-1540,102)-25*channel
 const plain=profile(x,k)
 if(k)return plain*(1-.14*dry)+shelf*.23+52*belt(x,758,245)
 const pass=belt(x,710,396)
 const fold=belt(x,901,187)+.56*belt(x,674,87)+.33*belt(x,1146,438)
 return plain*(1-.74*dry-.29*pass)+shelf*dry*.98+47*fold+
   6*belt(x,-337,56)-14*belt(x,-369,34)+23*belt(x,-282,42)-9*belt(x,-316,29)
}
function divide(k,rows){
 const seed=k?216:144,indexByStep=new Map()
 let previous
 for(let start=-2080;start<2080+land.extra;start+=520){
   const cols=!k&&(start===-520||start===0||start===520)?260:104
   const stride=cols+1,count=stride*(rows+1),step=520/cols
   if(!indexByStep.has(cols))indexByStep.set(cols,lattice(cols,rows))
   const index=indexByStep.get(cols)
   const g=new T.BufferGeometry(),p=new Float32Array(3*count)
   // Remember the unwarped position on the sheet. The pigment laid on a
   // tooth of rock will bend with its slope, even on the back of a fold.
   const seamUV=new Float32Array(count*2)
   for(let col=0;col<=cols;col++){
     const x=start+step*col,axis=n(x/177,seed),rock=n(x/65,seed+1)
     const spine=(k?-766:-498)+27*axis+14*rock+8*n(x/23,seed+2)
     const foot=k?-531+39*axis+29*rock:-396+7*axis+3*rock+76*belt(x,48,682)
     const amplitude=silhouette(x+7*rock+3*n(x/18,seed),k)
     const table=belt(x,-1360,634)
     const weathered=belt(x,887,511)
     const slant=axis*38+rock*12-18+187*belt(x,-268,479)-83*belt(x,352,315)
     const apron=k?0:belt(x,-119,711)*(59+14*axis+16*rock)
     // A lower shoulder turns out of the divide, descends behind
     // the valleys and meets the inhabited terrain.
     const spur=k?0:140*belt(x,-208,321)+106*belt(x,-254,139)+121*belt(x,-492,176)
       +37*belt(x,-89,148)+174*belt(x,52,238)+90*belt(x,191,227)
       +122*belt(x,349,209)+125*belt(x,926,244)
     for(let row=0;row<=rows;row++){
       const i=3*(row*stride+col),v=(row/rows-.375)/.625
       const t=abs(v)*(v<0?5/3:1)
       const swell=n(x/57,seed+7+v*1.82)
       seamUV[2*(row*stride+col)]=x
       seamUV[2*(row*stride+col)+1]=v
       const seam=x+13*swell+4*n(x/25,seed+6+v*3.1)
       const a=n(seam/31,seed+11+v*2.54),b=n((seam+6*a)/13,seed+15+v*3.81)
       const c=n((seam+2*b+12*v)/5,seed+18+v*7.1)
       const crack=.6*abs(a)+.28*abs(b)+.12*abs(c)
       const bench=1-t*t*(2.9-1.9*t)
       // Alternating ledges break the long fall from the crest. The
       // foot of each rib peels obliquely out of the same strata.
       const shelf=abs(v+.078*axis+.036*rock)
       const fracture=.35+.65*ramp(-.54,.39,a-.34*b)
       const ribs=belt(shelf,.218,.18)*.11+belt(shelf,.55,.155)*.126
       const terrace=amplitude*ramp(-.04,.21,v)*ramp(.89,.64,v)*fracture*ribs
       const tableStep=ramp(.29,.38,shelf)+ramp(.63,.68,shelf)
       const slope=bench+table*(1-.46*tableStep-.08*t-bench)*.79
       const toe=amplitude*(.122*swell+.161*(.4-abs(a)))*t*t*(1-t)*6
       // Broad planes of rock carry fine creases. Keep the silhouette
       // quieter than the hanging ridges on the front face.
       const crest=ramp(.27,.03,t)
       const cut=(.31-crack)*(.045+.381*t)+.028*swell+.007*c
         +crest*(.025*axis+.017*rock-.004*c+.004*b)
       // The ledges and spurs project outwards into the valley.
       p[i]=x+slant*v+3*a+1.25*b+apron*ramp(.59,.97,v)
       const nose=belt(v,.648+.075*rock-.016*a,.356)
       const fold=spur*nose*(1+.025*b+.138*(.39-crack)+.009*c+.061*swell)
       p[i+1]=max(fold,amplitude*slope*(1+cut*(1-.41*weathered))+toe+terrace)-23*t
       p[i+2]=spine+v*(v<0?261:foot-spine)+(17*swell+12*a+4*b+1.7*c)*(1-.91*max(v,0)**2)+terrace*.47
     }
   }
   g.setAttribute('position',new T.BufferAttribute(p,3))
   g.setAttribute('fault',new T.BufferAttribute(seamUV,2))
   g.setIndex(index)
   g.computeVertexNormals()
   // Share even the boundary normals and colours between culling tiles.
   if(previous){
     const a=previous.attributes.normal.array,b=g.attributes.normal.array
     const oldStride=a.length/(rows+1)
     for(let row=0;row<=rows;row++){
       const i=row*stride*3,j=(row+1)*oldStride-3
       const x=a[j]+b[i],y=a[j+1]+b[i+1],z=a[j+2]+b[i+2]
       const unit=1/(Math.hypot(x,y,z)||1)
       a[j]=b[i]=x*unit;a[j+1]=b[i+1]=y*unit;a[j+2]=b[i+2]=z*unit
     }
     shade(previous,k)
   }
   previous=g
 }
 shade(previous,k)
}
function shade(g,k){
 const p=g.attributes.position.array,normal=g.attributes.normal.array,colors=new Uint8Array(p.length)
 for(let i=0;i<p.length;i+=3){
   const x=p[i],y=p[i+1],z=p[i+2],vein=n((x+.2*y+.12*z)/8,y*.021)
   const face=.73*normal[i+1]-.68*normal[i]+.05*normal[i+2]+.21*vein
   const copper=ramp(-472,-960,x)
   wash.copy(slate).lerp(azurite,.8*ramp(91,327,y)).lerp(malachite,.96*ramp(.18,.87,face))
   wash.lerp(ochre,.95*copper).lerp(mica,.52*ramp(.70,1.12,face))
   wash.multiplyScalar(.83+.33*face+.21*vein)
   // Broken snowline. Sun catches the high western edges first.
   const cap=ramp(293,433,y+38*vein+19*n(x/22,z/54))
   const light=ramp(.25,.81,face+normal[i+1]*.33)
   wash.lerp(rime,cap*(.24+.73*ramp(-.13,.49,normal[i+1]+.26*vein)))
   wash.lerp(gilt,light*(.16+.47*cap)*ramp(139,306,y))
   if(z>-453&&y>26){
     const toe=ramp(-453,-383,z)*ramp(26,115,y)
     const glint=ramp(.03,.59,face+normal[i+1]*.72)
     wash.lerp(deep,.97*toe).lerp(green,.92*toe*ramp(-.27,.75,face))
     wash.lerp(scree,glint*toe)
     wash.multiplyScalar(1+toe*(.37*face+.13*vein-.27))
   }
   wash.lerp(snow,.026*k+.09*ramp(118,13,y+15*vein)+.114*ramp(388,817,x))
   colors[i]=min(255,255*wash.r);colors[i+1]=min(255,255*wash.g);colors[i+2]=min(255,255*wash.b)
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3,true))
 distant.add(new T.Mesh(g,paint))
}
divide(0,48)
divide(1,24)
// The ridges occupy fixed positions beyond the walkable terrain. Their
// bases are swallowed by the ground. Air between the visitor and the rock
// carries them into the sky without rescaling a summit on every wheel tick.
// The foreground is a set of physical headlands, fully in front of the
// boats. Old pines lean towards the open water. The footing of each trunk
// is a vertex shared by the fine and coarse meshes of the hillside.
function headlands(){
 const {sin,cos,PI}=Math,turn=PI*2
 let seed=24064
 function rand(a,b){seed=Math.imul(seed,16807)>>>0;return a+(b-a)*seed/4294967296}
 const root=[],point=[],tint=[],index=[],dye=new T.Color()
 const knot=(x,y,z,ink,t=1)=>{
   const i=point.length/3
   point.push(x,y,z);dye.set(ink).multiplyScalar(t)
   tint.push(dye.r,dye.g,dye.b)
   return i
 }
 const sum=(a,b)=>a.map((v,i)=>v+b[i])
 function limb(a,b,r,s){
   const [x,y,z]=b.map((v,i)=>v-a[i])
   const u=new T.Vector3(x,y,z).normalize()
   const w=new T.Vector3(-y,x,0).normalize(),v=w.clone().cross(u)
   const start=point.length/3
   for(const end of [0,1]){
     const [px,py,pz]=end?b:a
     for(let i=0;i<5;i++){
       const q=turn*i/5,dx=cos(q)*(end?s:r),dy=sin(q)*(end?s:r)
       knot(px+dx*v.x+dy*w.x,py+dx*v.y+dy*w.y,pz+dx*v.z+dy*w.z,i===2?0x976745:0x322e25)
       if(end){
         const f=start+i,g=start+(i+1)%5
         index.push(f,g,g+5,g+5,f+5,f)
       }
     }
   }
 }
 function tuft([x,y,z],r,k){
   const top=knot(x,y+r*.44,z,0x628064,k),base=knot(x,y-r*.17,z,0x172526,k)
   for(let i=0;i<10;i++){
     const q=i*turn/10,size=r*rand(.66,1.26)
     knot(x+cos(q)*size,y+rand(-.14,.18)*r,z+sin(q)*size*.78,i%4===0?0x273733:0x2f5345,k*rand(.66,1.14))
     const u=top+2+i,v=top+2+(i+1)%10
     index.push(top,v,u,base,u,v)
   }
 }
 function tree(x,z,h,lean){
   const u=Math.round(x/6.25)*6.25,v=Math.round(z/6.25)*6.25
   let a=[u,land.height(u,v)-.088*h,v]
   const start=point.length/3,anchor=a.slice();anchor[1]+=.088*h
   const angle=rand(-.3,.45)
   const team=rand(.6,1.1)
   for(let i=0;i<8;i++){
     const stem=.055*h*(1-i*.113)
     const b=sum(a,[h*(lean*.065+rand(-.08,.082)),h*rand(.099,.155),h*rand(-.062,.076)])
     limb(a,b,stem,stem*.93)
     if(i>=2){
       const dir=angle+PI*i*.964,c=cos(dir),s=sin(dir)
       const reach=h*rand(.317,.501)*(1.4-i*.117)*(1.+lean*.34*c)
       const elbow=sum(b,[reach*c*.39,rand(-.076,.086)*h,s*reach*.48])
       const tip=sum(elbow,[reach*c*.61,h*rand(.025,.097),s*reach*.51])
       limb(b,elbow,stem*.71,stem*.41)
       limb(elbow,tip,stem*.41,stem*.12)
       for(let j=0;j<4;j++){
         const t=j<2?tip:elbow,r=rand(-.136,.143)*h
         const end=sum(t,[r*s+rand(.01,.14)*h*c,h*rand(.033,.107),-r*c])
         limb(t,end,h*.012,h*.005)
         for(let k=0;k<3;k++)tuft(sum(end,[h*rand(-.064,.089),h*rand(-.021,.043),h*rand(-.064,.068)]),rand(.065,.127)*h,team)
       }
     }
     a=b
   }
   for(let i=0;i<12;i++)tuft(sum(a,[rand(-.188,.143)*h,h*rand(0,.083),rand(-.119,.168)*h]),h*rand(.099,.17),team)
   for(let j=start;j<point.length/3;j++)root.push(...anchor)
 }
 // Height here includes the calligraphic exaggeration at the front edge.
 for(const [x,z,h,dir] of [[-1031,392,63,1],[-1076,451,35,1],[-990,409,34,-1],[-1126,470,21,1],
   [-1628,430,32,1],[-1586,432,23,1],[939,330,23,-1],[979,360,14,1],
   [1423,443,69,-1],[1507,443,41,-1],[1377,403,38,-1],[1337,464,29,-1],[1556,424,27,1],[1613,395,18,-1]]){
   tree(x,z,h,dir)
   tree(x-dir*rand(9,26),z+rand(-12,15),h*rand(.28,.63),dir)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(point,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geometry.setAttribute('foot',new T.Float32BufferAttribute(root,3))
 geometry.setIndex(index)
 const wood=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 wood.name='前山 · 临风松'
 const brush={value:.35}
 wood.material.onBeforeCompile=shader=>{
   shader.uniforms.inkSize=brush
   shader.vertexShader='uniform float inkSize; attribute vec3 foot;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     'vec3 transformed=foot+(position-foot)*inkSize;')
 }
 scene.add(wood)
 return brush
}
const ledges=headlands()
scene.add(range)
return {update(t,view,camera){
 ledges.value=.34+.66*ramp(305,1350,view.span)
 const fade=ramp(37,81,view.span)*ramp(12,36,camera.position.y)
 paint.opacity=fade*(1-ramp(.34,1,max(view.night,view.snow)))
 range.visible=distant.visible=paint.opacity>.0001
}}
}
