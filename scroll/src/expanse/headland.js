// One inhabitable headland. The poem gives bearings, not a survey or a
// portrait. Geometry and the autumn costume are an original interpretation.
window.ShanHeadland=function(T,root,land){
 'use strict'
 const {sin,cos,PI,min,max,hypot,abs,sqrt,floor,exp}=Math,tau=2*PI
 const {batch,group,rand:R,any,mix,tween,paint}=ShanBrush(T,root,49237291)
 const sat=a=>min(1,max(0,a))
 const ramp=(a,b,n)=>{const t=sat((n-a)/(b-a));return t*t*(3-2*t)}
 const add=(a,b)=>a.map((x,i)=>x+b[i])
 const ground=(x,z)=>land.height(root.position.x+x,root.position.z+z)
 const sketch=group(root,'远浦'),shore=group(root,'山岛'),close=group(root,'登临')
 const grey=0x3f5155,sea=0x415457,quartz=0x85918c,bronze=0x987c51,earth=0x685a41
 const ink=0x18212c,fern=0x627849,glass=0x9f9a55
 const leaf=0xc98735,flax=0xf5d9a7,stem=0x927137,rust=0xbf5421
 const slate=0x1f333c,hair=0x1b1920,gold=0xbc893e,skin=0xce895f
 const time={value:0}
 const sectors=[
   // x, z, base radii at tide level, height, dip, ochre and green slates
   [0,-5.7,11,10.6,20.8,0,quartz],[-9,-4.8,7,8.5,18.37,.2,grey],[8,-4.6,7,7.4,17.23,-.1,sea],
   [-13.4,-8.51,8,11,15.71,.25,sea],[14,-5.6,8.5,6.8,12.39,-.13,grey],
   [-17.71,-3.62,7.8,5.3,9.43,.19,slate],[17.7,-1.6,7.8,5.33,7.51,-.16,slate],
   [-21.11,-6.74,5.81,8.63,6.7,.31,grey],[22.28,-5.61,7.6,8.47,6.53,-.21,grey],
   [28,62,14.3,11.54,20.4,-.25,grey],[24.1,60,9.64,8.1,29.6,-.36,sea],[37,62,9.2,9.2,13.27,.21,slate],
   [13.6,62,6.4,5.7,15.6,-.21,sea],[11.3,60.1,4,3.2,6.1,.12,slate],[42.71,61.4,9,5.1,5.6,-.14,slate],
   [-66,78,20,15,21.5,.24,grey],[-55,75,11,11,26.4,.51,grey],[-47,75,8,7,16.41,.14,sea],
   [-73,76,16,8,12.6,.31,slate],[-37.6,72,5,5,7,.04,slate],
   [85,107,31,22,10,.23,grey],[108,125,29,15,14,.15,grey],[-144,107,29,17,12,.15,grey]
 ]
 const shoals=[
   [10.4,11.2,3.6,4.8],[6.4,14.5,2.1,1.7],[-15.2,12.2,3.8,5.4],
   [-18.7,18.5,2.1,2.7],[-9.8,25.6,2.1,1.5],[23.5,28.7,5.4,5.5],
   [18.2,31.6,3.4,2.1],[-39,29.3,4.7,3.1],[-27.5,33.6,2.3,1.35]
 ]
 for(const [x,z,r,y] of shoals)sectors.push([x,z,r,.87*r,y,.14,slate])
 const blocks=[[-.26,.23,-.19,.24]]
 const sq=a=>Math.sign(a)*abs(a)**.765
 const top=(x,z)=>20.8+.048*sin(1.73*x+.96*z)*cos(.75*x-1.07*z)+.07*sin(.59*z-.18*x)*sin(.48*x)-.38*ramp(4.56,8.6,hypot(x,z+4.16))
 // The rim and each inward section are shared between the traversable
 // cap and the cliff itself. A short spatial index keeps the eye on the
 // actual triangle even where two fractured shelves meet.
 const floorCells=new Map()
 const cell=(x,z)=>floor(x)*1024+floor(z)
 function seat(a,b,c){
   const bx=b[0]-a[0],bz=b[2]-a[2],cx=c[0]-a[0],cz=c[2]-a[2],s=bx*cz-bz*cx
   if(abs(s)<.00001)return
   const face=[a[0],a[1],a[2],cz/s,-cx/s,-bz/s,bx/s,b[1]-a[1],c[1]-a[1]]
   for(let i=floor(min(a[0],b[0],c[0]));i<=max(a[0],b[0],c[0]);i++){
     for(let j=floor(min(a[2],b[2],c[2]));j<=max(a[2],b[2],c[2]);j++){
       const k=cell(i,j)
       if(!floorCells.has(k))floorCells.set(k,[])
       floorCells.get(k).push(face)
     }
   }
 }
 function surface(x,z){
   if(!busy&&stage===0&&hypot(x,z)<35)until(1)
   const items=floorCells.get(cell(x,z))
   if(!items)return null
   let level=ground(x,z)
   for(let i=0;i<items.length;i++){
     const f=items[i],dx=x-f[0],dz=z-f[2],a=f[3]*dx+f[4]*dz,b=f[5]*dx+f[6]*dz
     if(a>=-.00005&&b>=-.00005&&a+b<=1.00005)level=max(level,f[1]+a*f[7]+b*f[8])
   }
   return max(level,0)
 }
 function outline(spec,i,u,k){
   const [x,z,w,d,h,lean]=spec,a=tau*u,t=.79+i*7.23
   const main=i===0,high=z>40&&h>7
   const s=1+(sin(5*a+t)*.088+sin(13*a+t)*.047+cos(9*a-.88*t)*.096+cos(29*a+t)*.024)*(main?.59:1)
   const cut=sin(k*14.09+t+1.3*cos(a*3+i))*sin(PI*k)*.051
   const terrace=high?.092*sin(3.76*PI*k+.55*cos(4*a+t))*sin(PI*k):0
   const r=s*(1-k*(main?.161:high?.594:h>14?.576:.442)+cut+terrace)
   const pitch=high?k*.101*w*sin(2*a+t+2.2*k):0
   const X=x+w*sq(cos(a))*r+h*k*lean*.51+pitch,Z=z+d*sq(sin(a))*r
   const ridge=high?.742+.136*sin(a+t)+.068*cos(4*a+t)+.036*sin(a*5-t):.836+.118*sin(2*a+t)+.033*cos(a*10.0+t)+.07*sin(a*5-t)
   const Y=main?top(X,Z):h*ridge
   return [X,Y*k,Z]
 }
 function summit(q,i,u,v){
   const [x,z,w,,h,lean]=q,[a,y,r]=outline(q,i,u,1)
   const hill=z>40&&h>7
   const X=mix(a,x+h*lean*(hill?.663:.51),v),Z=mix(r,z,v)
   const Y=i===0?top(X,Z):mix(y,h,hill?1-(1-v)**1.644:v)+w*.044*sin(v*12.2)*sin(PI*v)
   return [X,Y,Z]
 }
 {
   const b=batch()
   for(let i=0;i<sectors.length;i++){
     const q=sectors[i]
     if(q[4]<5)continue
     b.cloth(14,3,(u,v,i0,j)=>{
       if(j===3)return [q[0]+q[5]*q[4]*.57,q[4],q[1]]
       return outline(q,i,u,[0,.55,1][j])
     },q[6],(u,v)=>.55+.5*v,true)
   }
   b.finish('山峙',sketch)
 }
 function rockPaint(){
   const m=paint.clone()
   m.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 strata;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n strata=position;')
     shader.fragmentShader=(
       'varying vec3 strata;\n'+
       'float cha(vec2 p){vec3 t=fract(p.xyx*vec3(.137,.391,.787));t+=dot(t,t.zxy+22.411);return fract((t.x+t.y)*t.z);}\n'+
       'float stone(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cha(j),cha(j+vec2(1.,0.)),f.x),mix(cha(j+vec2(0.,1.)),cha(j+vec2(1.)),f.x),f.y);}\n'
     )+shader.fragmentShader.replace('#include <color_fragment>',[
       '#include <color_fragment>',
       'vec3 p=strata;',
       'vec2 w=vec2(p.x+.319*p.z+.28*p.y,p.z+.49*p.y-.11*p.x);',
       'float blot=stone(w*.47), fissure=stone(w*vec2(1.1,6.03)+.76*blot);',
       'float strip=stone(w*vec2(.82,21.9)+2.1*fissure);',
       'float quartz=stone(vec2(w.x*.71,w.y*16.3+fissure));',
       'float dust=stone(w*vec2(18.4,44.3));',
       'float inclusion=1.-smoothstep(.028,.131,abs(quartz-.413));',
       'float bright=.65+.39*blot+.28*fissure+.18*(strip-.44)+.17*(dust-.64);',
       'diffuseColor.rgb*=bright*mix(.545,1.,smoothstep(.0,.18,strip));',
       'diffuseColor.rgb+=vec3(.089,.078,.061)*inclusion*blot;',
       'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.323,1.31,.73),smoothstep(.57,.821,blot+.202*fissure));',
       'diffuseColor.rgb*=mix(.47,1.,smoothstep(.6,2.8,p.y+.57*blot));',
       'if(p.y>19.8&&abs(p.x)<11.&&p.z<5.){',
       '  vec2 tiles=p.xz+vec2(.23*fissure,.31*blot);',
       '  float roots=min(distance(tiles,vec2(5.84,0.)),distance(tiles,vec2(-5.76,-1.65)));',
       '  float soil=min(distance(tiles,vec2(3.04,-1.04)),distance(tiles,vec2(-.26,-2.47)));',
       '  soil=min(soil,distance(tiles,vec2(1.43,-2.27)));',
       '  float moss=smoothstep(.36,.81,.45*stone(tiles*4.72)+.33*dust+.19*blot+.23*fissure);',
       '  float pad=1.-smoothstep(.39,1.46,min(roots*.55,soil)+.48*(fissure-.56));',
       '  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.047,.067,.023)*(.66+strip),pad*(.11+.646*moss));',
       '  diffuseColor.rgb*=mix(.26,1.,smoothstep(.16,1.31,roots));',
       '  diffuseColor.rgb*=mix(.26,1.,smoothstep(.143,.435,length(p.xz)));',
       '}'
     ].join('\n'))
   }
   return m
 }
 function* masses(){
   const b=batch(),small=batch(),head=batch()
   for(let i=0;i<sectors.length;i++){
     const q=sectors[i],[,z,w,d,h,,c]=q
     const high=z>40&&h>7
     const n=i===0?88:high?32:h>14?28:16,m=i===0?17:high?8:h>14?6:4
     const index=h>5&&abs(z)<32
     let prev=[],row=[]
     const t=i===0?head:b
     function push(point,j,k){
       row.push(point)
       if(index&&j&&k){
         seat(row[j-1],prev[j-1],prev[j]);seat(row[j-1],prev[j],point)
       }
       if(j===n){prev=row;row=[]}
       return point
     }
     t.cloth(n,m,(u,v,j,l)=>{
       const a=outline(q,i,u,v)
       if(!l)a[1]-=1.65
       return push(a,j,l)
     },c,(u,v)=>.44+.46*v+.212*sin(26*u+i)*cos(51*u),true)
     const count=i===0?20:4
     t.cloth(n,count,(u,v,j,l)=>push(summit(q,i,u,v),j,l),i===0?0x928a73:c,(u,v)=>1.03+.19*sin(13*u+i)*(.94-v)+R(-.08,.08),true)
     // Shallow, offset benches follow the local strata and split the
     // outline. The tall wet faces carry cooler pigment at their bases.
     const amount=i===0?33:high?18:h>13?14:5
     for(let j=0;j<amount;j++){
       const u=(j+R(-.24,.24))/amount,a=tau*u
       const [ax,,az]=outline(q,i,u,0)
       const crest=h*R(i===0?.69:.18,i===0?.997:high?.816:.874)
       const [bx,,bz]=outline(q,i,u,crest/h),L=R(.11,.225)*w
       const shade=any([c,0x39515b,0x4b5b64,0x49544b,0x656a67,0x5c564a])
       const dy=R(-.15,.18)
       const prop=h<8?.094:high?.026:-.019
       const cx=ax+prop*w*cos(a),cz=az+prop*d*sin(a)
       b.cloth(6,5,(v,t,p,l)=>{
         const r=[1.58,1.28,.85,.68,.47,0][l]*L,theta=v*tau+i
         const end=t>.74
         const x=mix(cx,bx,t)+sq(cos(theta))*r
         const z=mix(cz,bz,t)+sq(sin(theta))*r
         const y=crest*[0,.15,.619,.81,.96,1][l]+(end?dy:dy*.2)*cos(theta)*L*(l===5?0:1)
         return [x,l===0?-1.41:y,z]
       },shade,(u,v)=>.52+.42*v,true)
     }
     if(i%5===0)yield
   }
   const stone=rockPaint()
   b.finish('峻壁与远礁',shore,stone)
   head.finish('磐石',shore,stone).receiveShadow=true
   for(let j=0;j<206;j++){
     const x=R(-16.7,16.8),z=R(-14,5),y=surface(x,z)
     if(!y||y<7||hypot(x,z)<.85)continue
     const r=R(.026,.22)
     small.oval(x,y-.027,z,r,r*.41,r*.71,any([grey,quartz,0x8d8270,0x696253]),r<.13?4:5,R(-.32,.3))
   }
   // Small storm-fallen flakes of slate share the mottled cap material.
   for(const [x,z,scale] of [[2.28,-1.73,.256],[3.73,-1.84,.132],[3.38,-.94,.16],
     [1.48,-2.68,.226],[-.286,-2.739,.132],[-.564,-2.326,.274],[5.37,-.38,.334],[-5.1,-1.38,.416],[-1.336,3.119,.133],[-.632,3.322,.088],[-.165,3.504,.186]]){
     for(let i=0;i<5;i++){
       const X=x+scale*.69*i,Z=z+scale*.31*sin(2.1*i)
       const y=surface(X,Z),r=scale*(1-i*.176)
       if(!y)continue
       small.cloth(8,3,(u,v,k,j)=>{
         const a=tau*u,q=r*(1+.127*sin(3*a+i)+.184*cos(5*a))
         const w=q*[.947,1.127,.857,0][j]
         return [X+w*cos(a),y+r*[-.236,.147,.42,.49][j]+.233*w*cos(a),Z+.54*w*sin(a)]
       },[grey,0x615541,0x6b6a58,0x736c57,slate][i],(u,v)=>.63+.42*v,true)
     }
   }
   small.finish('碎砾',close,stone).receiveShadow=true
 }

 const gust=t=>.55+.276*sin(t*.87+.336)+.129*sin(t*2.11)+.083*cos(t*3.07)
 function flex(){
   const m=paint.clone()
   m.onBeforeCompile=shader=>{
     shader.uniforms.timeCape=time
     shader.vertexShader='uniform float timeCape;\nattribute float stemHeight;\n'+
     shader.vertexShader.replace('#include <begin_vertex>',[
       '#include <begin_vertex>',
       'float h=stemHeight;',
       'float t=timeCape+position.x*.053+position.z*.123;',
       'float f=.55+.276*sin(t*.87+.336)+.129*sin(t*2.11)+.083*cos(t*3.07);',
       'float flutter=.087*sin(5.4*t+position.x*3.18+position.z*2.04);',
       'float lean=(.137+.47*f+flutter)*h;',
       'transformed += vec3(-.817*lean,-lean*(.213*f+.062),-.574*lean);'
     ].join('\n'))
   }
   return m
 }
 function moving(b,weights,label,g){
   const obj=b.finish(label,g,flex())
   obj.geometry.setAttribute('stemHeight',new T.Float32BufferAttribute(weights,1))
   obj.receiveShadow=true
   // The outline changes with every gust and lies outside the still stem.
   obj.geometry.boundingSphere.radius+=1.6
   return obj
 }
 function* grasses(){
   const b=batch(),weights=[],flowers=batch()
   function tuft(x,z,tall,colour,n){
     const base=surface(x,z)
     if(base==null||base<4)return
     for(let i=0;i<n;i++){
       const t=R(0,tau),y=base-.036
       const h=tall*R(.52,1.14),stem=h*R(.24,.81),w=h*R(.021,.064)
       const a=x+R(-.041,.042),r=z+R(-.052,.052),C=cos(t),S=sin(t)
       const shade=any(colour)
       b.cloth(1,3,(u,v)=>{
         const d=(u*2-1)*w*(1-.995*v*v),bend=(.31*v+.81*v*v)*stem
         weights.push(h*v*v)
         return [a+C*bend-S*d,y+h*v*(1-v*v*.174),r+S*bend+C*d]
       },shade,(u,v)=>.55+.84*v)
     }
   }
   function ear(x,z,h){
     const y=surface(x,z)
     if(!y)return
     const d=R(0,tau),a=cos(d),r=sin(d),s=R(.013,.119)
     function point(t,offset=0){
       const u=s*t*t*t
       return [x+u*a-offset,y-.02+h*t,z+u*r-.29*offset]
     }
     b.cloth(1,6,(u,v)=>{
       const w=.0039-u*.0078
       const p=point(v,w)
       p[2]-=w
       weights.push(v*v*h)
       return p
     },stem)
     for(let j=0;j<14;j++){
       const t=.743+.018*j,f=sin(PI*(j+.1)/14)
       const q=R(.55,1.34),dir=tau*j*.382
       b.cloth(1,2,(u,v)=>{
         const y=t+v*(.054+.055*f)*q
         const p=point(y)
         const side=(u-.5)*.022*(1-abs(v-.43)*1.64)
         const a=(.016+.034*f)*v*(2.-v)
         weights.push(y*y*h)
         return [p[0]+cos(dir)*a+side,p[1],p[2]+sin(dir)*a-side]
       },any([flax,0xf1c67f,0xde9950,0xeec486]),(u,v)=>.62+.76*v)
     }
   }
   const autumn=[leaf,glass,0x9e7d3a,0x777637,0xcb892e,0x8d762b]
   const green=[0x455f36,0x527b4a,0x648658,fern,0x718949]
   for(let j=0;j<72;j++){
     if(j%32===0)yield
     const x=R(-12.9,12.9),z=R(-11.3,3.2)
     if(hypot(x,z)<1.1)continue
     const h=R(.106,.56)
     const palette=R()<.65?green:autumn
     for(let k=0;k<9;k++)tuft(x+R(-.93,.79),z+R(-.54,.63),h*R(.43,1.1),palette,4)
   }
   for(const [x,z,r,col] of [[2.84,-.64,1.28,autumn],[3.73,.6,.76,green],[1.19,.71,.54,green],
     [-1.19,.37,.57,autumn],[-3.2,-.7,.77,green],[1.72,-2.33,.38,autumn],[.07,1.28,.81,green]]){
     for(let i=0;i<44;i++){
       const t=R(0,tau),s=R(.02,r)
       tuft(x+s*cos(t),z+.57*s*sin(t),(.61-.24*s/r)*R(.49,1.11),col,6)
     }
     for(let j=0;j<10;j++){
       ear(x+R(-r,r)*.63,z+R(-r,r)*.32,R(.42,.91))
     }
   }
   yield
   // A few low flowering plants and grass heads close enough to see
   // between the folded leaves. The stem, disk and petals share a bend.
   function aster(x,z,h){
     const y=surface(x,z)
     if(!y)return
     const f=R(.94,1.26),a=R(-1,1),s=R(-.11,.063)
     const stalk=(u,v)=>{
       const t=u*tau,c=.0026*(1.-.58*v)
       weights.push(.58*h*v*v)
       return [x+s*v*v+c*cos(t),y-.016+h*v,z+.061*v+c*sin(t)]
     }
     b.cloth(4,4,stalk,0x66803d)
     for(let i=0;i<5;i++){
       const t0=.116+i*.119,l=R(.049,.129),phi=a+2.37*i,C=cos(phi),S=sin(phi)
       b.cloth(2,4,(u,v)=>{
         const w=(u-.5)*l*.39*sin(v*3.11)
         weights.push(.58*h*t0*t0+.12*v*l)
         return [x+s*t0*t0+l*C*v-S*w,y-.016+h*t0+l*(.34*sin(v*2.16)+.04*(1-abs(u-.5))),
           z+.061*t0+l*S*v+C*w]
       },any([0x62814a,0x546933,0x99a652]),(u,v)=>.68+.48*v)
     }
     const X=x+s,Y=y-.016+h,Z=z+.061
     for(let j=0;j<17;j++){
       const theta=2.4*j,c=cos(theta),q=sin(theta),l=R(.021,.038)*f
       b.cloth(1,3,(u,v)=>{
         const k=.011+v*l,w=(u-.5)*.011*sin(.36+2.55*v)
         weights.push(.58*h)
         return [X+k*c-w*q,Y+.014*v-.009*v*v-.35*k*q,Z+k*q+w*c]
       },any([0xf4ba48,0xf1c765,0xfdc94b,0xe29937]),(u,v)=>.72+.49*v)
     }
     b.cloth(9,3,(u,v)=>{
       const r=.012*sin(PI*v)
       weights.push(.58*h)
       return [X+r*cos(u*tau),Y+.008*v,Z+r*sin(u*tau)]
     },0xc37223,1,true)
   }
   for(const [x,z,h] of [[2.79,-1.612,.35],[3.2,-1.426,.47],[2.61,-1.39,.29],
     [3.826,-1.338,.314],[-.33,-2.73,.382],[1.51,-2.44,.412]]){
     for(let j=0;j<3;j++)aster(x+R(-.068,.068),z+R(-.09,.09),h*R(.57,1.06))
   }
   for(const [x,z,h,col] of [[2.412,-1.671,.462,green],[3.05,-1.383,.739,autumn],[3.77,-1.644,.581,green],
     [-.315,-2.625,.58,autumn],[1.68,-2.65,.37,green],[1.705,-2.193,.65,autumn],[-1.573,-2.815,.487,green]]){
     for(let i=0;i<15;i++)tuft(x+R(-.264,.319),z+R(-.18,.18),h*R(.37,.81),col,6)
     for(let i=0;i<5;i++)ear(x+R(-.146,.193),z+R(-.065,.091),h*R(.72,1.14))
   }
   for(const [x,z,h] of [[-.072,3.51,.369],[-1.064,3.271,.271],[-1.44,3.079,.29],[.36,3.79,.414]]){
     for(let i=0;i<11;i++)tuft(x+R(-.09,.08),z+R(-.054,.05),h*R(.39,1),green,5)
     for(let i=0;i<3;i++)ear(x+R(-.067,.049),z+R(-.028,.036),h*R(.74,1.07))
   }
   moving(b,weights,'秋草与荻穗',close)
   // Patches of minute red fruit and evergreen cushions amongst the slate.
   for(let j=0;j<16;j++){
     const x=R(-6.5,6.5),z=R(-4.7,1.1),y=surface(x,z)
     if(hypot(x,z)<1.4||!y)continue
     for(let i=0;i<5;i++){
       const a=x+R(-.113,.11),r=z+R(-.089,.09),p=[a,y+R(.092,.219),r]
       flowers.branch([x,y-.06,z],p,.005,earth,.002,4)
       flowers.oval(...p,.016,.031,.012,any([rust,0xbd4925,0xecaf47]),5,R(-.53,.59))
     }
   }
   flowers.finish('山果',close)
 }
 function* trees(){
   const trunks=batch(),needles=batch(),spray=batch(),weights=[],edges=[]
   const blue=[0x234436,0x2d5141,0x47694e,0x647346],rust=[0x9f4b28,0xbb6122,0x8f3928,0x85482b,0xcca03c]
   // Branch rings share their vertices. Carry the previous normal into the
   // next section of a curved branch to keep the bark from twisting at bends.
   function limb(path,r,d,c,n=6,steps=7){
     const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
     const pts=curve.getPoints(steps),side=new T.Vector3(0,0,1),up=new T.Vector3()
     const phase=R(0,tau)
     trunks.cloth(n,steps,(u,v,i,j)=>{
       if(!i){
         const dir=pts[min(j+1,steps)].clone().sub(pts[max(0,j-1)]).normalize()
         if(abs(dir.dot(side))>.98)side.set(0,1,0)
         side.addScaledVector(dir,-side.dot(dir)).normalize()
         up.crossVectors(dir,side)
       }
       const a=tau*u+phase+.61*v
       const w=mix(r,d,v)*(1+.094*sin(3*a-1.13*v)+.058*sin(11*a+v)+.14*cos(v*17.44))
       return pts[j].clone().addScaledVector(side,w*cos(a)).addScaledVector(up,w*sin(a)).toArray()
     },c,(u,v)=>.87+.23*sin(u*tau*7+1.6*v+phase)+.14*cos(u*tau*3+v))
     return curve
   }
   // Stacked, scalloped fans taper from a twig, with holes through to the
   // sky between the needle clusters. No view-facing cards.
   function crown(x,y,z,w,col,rich=false){
     const n=rich?10:6,k=rich?5:2
     for(let i=0;i<k;i++){
       const phi=2.4*i+.26*x,r=i?R(.39,.83):0
       const p=[x+w*r*cos(phi),y+w*(R(-.053,.073)-.088*r),z+w*r*.77*sin(phi)]
       const L=w*R(.59,.89)*(i?.94:1.16),c=any(col)
       const rise=R(.161,.269)
       needles.cloth(n,rich||z<12?3:2,(u,v)=>{
         const a=u*tau+phi
         const h=1+.18*sin(3*a+phi)+.14*cos(5*a-phi)
         const s=L*h*(v===1?.016:sin(v*PI))
         edges.push(v===0?.08:v===1?.16:v<.47?.98:.66)
         return [p[0]+s*cos(a)-.161*L*v,
           p[1]+L*(rise*(v*2-1)+.087*h*sin(a*3+.5*k)*sin(PI*v))+.041*s*cos(a),
           p[2]+s*.8*sin(a)]
       },c,(u,v)=>.57+.88*v+.105*sin(tau*u*4+phi),true)
       if(!rich)continue
       for(let j=0;j<19;j++){
         const a=R(0,tau),b=R(.33,.955),s=R(.18,.414)*L
         const C=cos(a),S=sin(a),d=R(.12,.76)
         const x=p[0]+C*b*L,y=p[1]+.083*L,z=p[2]+S*b*L*.8
         spray.cloth(1,1,(u,v)=>{
           const w=(u-.5)*s*.47*(1-v*.96)
           weights.push(L*(.096+.174*v))
           return [x+s*(C-.341)*v-w*S,y+s*d*v,z+s*S*v+w*C]
         },any(col),(u,v)=>.71+.58*v)
       }
     }
   }
   function crooked(x,z,h,dir,rich=false,col=blue){
     const y=surface(x,z)??ground(x,z)
     if(y<3)return
     const q=(u,v,w)=>[x+h*dir*u,y+h*v,z+h*w]
     const trunk=[q(0,-.08,0),q(-.016,.13,.011),q(.112,.34,.051),q(.087,.512,.083),
       q(.182,.647,.052),q(.196,.762,.021),q(.331,.887,.046),q(.365,.992,.041)]
     const bark=any([0x534032,0x432f25,0x3b2a27])
     const main=limb(trunk,h*.037,h*.006,bark,rich?12:6,rich?23:8)
     if(rich){
       blocks.push([x-h*.038,x+h*.038,z-h*.038,z+h*.038])
       for(let j=0;j<9;j++){
         const a=j*2.399,r=R(.19,.316),s=sin(a),c=cos(a)
         limb([trunk[1],q(.061*c,.026,.061*s),q(r*c*.69,.006,r*s*.69),q(r*c,-.037,r*s)],
           h*R(.01,.022),.008,bark,6,6)
       }
     }
     for(let i=2;i<8;i++){
       const p=main.getPoint(i/7).toArray(),v=(i-2)/5
       const t=(i%2?.36:3.16)+R(-.48,.63),a=cos(t),b=sin(t),l=h*R(.82,1.22)*(.413-.317*v)
       const end=add(p,[dir*l*a,l*R(.06,.36),l*b])
       const mid=add(tween(p,end,.49),[.073*l,-.078*l,.127*l])
       const outer=add(tween(p,end,.792),[.035*l,.045*l,-.054*l])
       const branch=limb([p,mid,outer,end],l*.049,.008,bark,rich?7:5,rich?9:4)
       for(let j=0;j<(rich?3:1);j++){
         const stem=branch.getPoint(1-j*.233).toArray()
         const end=add(stem,[l*R(-.28,.26),h*R(.027,.115),l*R(-.39,.37)])
         const joint=add(tween(stem,end,.47),[.019*h,-.018*h,.024*h])
         if(rich)limb([stem,joint,end],l*.029,.009,bark,5,5)
         else trunks.branch(stem,end,l*.024,bark,.014,5)
         crown(...end,h*R(.098,.153),col,rich)
       }
     }
     crown(...trunk.at(-1),h*.175,col,rich)
   }
   crooked(-5.76,-1.65,4.46,-1,true)
   crooked(5.84,-.061,4.31,1,true)
   yield
   crooked(7.3,-3.16,3.7,1,false,rust)
   crooked(7.01,-5.84,5.9,1)
   crooked(-6.9,-8.4,4.33,-1)
   for(let j=0;j<21;j++){
     const x=R(-24,24),z=R(-15,-1.2)
     if(abs(x)<8||x<0&&z<-5&&abs(x-z)<5)continue
     crooked(x,z,R(1.66,4.85),x>0?1:-1,false,R()<.4?rust:blue)
   }
   yield
   // The low, wind-pruned trees on the island are small enough to stand
   // against the skyline. They give scale to the much larger island faces.
   for(let i=1;i<sectors.length;i++){
     const q=sectors[i]
     if(q[4]<8)continue
     const island=q[1]>40
     for(let j=0;j<(island?8:4);j++){
       const v=R(.71,1),[x,y,z]=outline(q,i,R(),v)
       if(y<4)continue
       const h=R(.63,2.16)
       const high=island&&j%2===0
       if(high)trunks.branch([x,y-.61,z],[x-.29*h,y+h,z],.087,0x41372f,.028,5)
       crown(x-.29*h,y+(high?h:.146),z,R(.51,1.54),R()<.165?rust:blue)
     }
   }
   for(const index of [9,10,11,12,15,16,17]){
     const q=sectors[index]
     for(let i=0;i<7;i++){
       const [x,y,z]=summit(q,index,(i*.382)%1,.54+.34*sin(i*2.7+index))
       const h=.713+1.29*(.5+.5*cos(i*4.219))
       const p=[x-.42*h,y+h,z-.05*h]
       trunks.branch([x,y-1.37,z],p,.126,0x3e382e,.036,4)
       crown(...p,h*.59,blue)
       const q0=[x-.69*h,y+.79*h,z]
       trunks.branch(tween([x,y-1.37,z],p,.64),q0,.083,0x3e382e,.028,4)
       crown(...q0,h*.37,blue)
     }
   }
   trunks.finish('海岬苍松',shore)
   const m=paint.clone()
   m.onBeforeCompile=shader=>{
     shader.vertexShader='attribute float edgeLeaf;\nvarying float canopy;\nvarying vec3 wood;\n'+
       shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n canopy=edgeLeaf;wood=position;')
     shader.fragmentShader='varying float canopy;\nvarying vec3 wood;\n'+
       'float whorl(vec3 q){q=fract(q*.1873);q+=dot(q,q.zyx+13.33);return fract((q.x+q.z)*q.y);}\n'+
       shader.fragmentShader.replace('#include <color_fragment>',[
         '#include <color_fragment>',
         'vec3 q=wood*vec3(21.,37.,24.);',
         'float dots=whorl(floor(q))*.76+whorl(floor(q*.36))*.24;',
         'float k=1.-smoothstep(21.,61.,length(vViewPosition));',
         'if(dots<k*(.042+.286*canopy))discard;',
         'diffuseColor.rgb*=.597+.827*dots;'
       ].join('\n'))
   }
   const canopy=needles.finish('松冠',shore,m)
   canopy.geometry.setAttribute('edgeLeaf',new T.Float32BufferAttribute(edges,1))
   moving(spray,weights,'迎风松针',close)
 }
 function flock(){
   // Three parts per bird share one buffer. The outer primaries follow
   // the elbow with a small delay and fold back as the wing rises.
   const b=batch(),birds=[]
   let count=0
   for(let i=0;i<13;i++){
     const k=count
     const h=i===0?.93:R(.61,1.018)
     const c=i%3?0xf4e6ca:0xdfd7cc
     b.oval(0,0,0,.068,.066,.237,c,8)
     b.oval(0,.052,.191,.05,.049,.063,c,6)
     b.branch([0,.043,.219],[0,.035,.314],.018,bronze,.005,4)
     b.plane([-.051,0,-.122],[.051,0,-.122],[.108,.019,-.282],[-.108,.019,-.282],c)
     count+=45+28+10+4
     for(const s of [-1,1]){
       b.cloth(12,2,(u,v)=>[s*(.036+u*.653),.018+.057*sin(PI*u),.145-.178*v*(1-u*u*.94)-.222*u*u+.072*sin(PI*u)],u=>u>.86?slate:c)
       count+=39
     }
     birds.push({k,i,h,p:R(0,tau)})
   }
   const mesh=b.finish('长风海鸟',shore),attr=mesh.geometry.attributes.position,src=attr.array.slice()
   mesh.frustumCulled=false
   mesh.userData.noTouch=true
   mesh.castShadow=false;mesh.receiveShadow=false
   return (t,night)=>{
     for(const {k,i,h,p} of birds){
       const q=p+t*(i>3?.113:.177),u=cos(q),v=sin(q),angle=i*.237
       const x=(i>3?18:-6)+(i>3?35:13)*u,z=(i>3?38:14)+(i>3?11:8)*v
       const y=(i>3?23:19)+sin(angle)*3.8+2.13*cos(q*2+i)+1.41*sin(p)-12*night
       const dx=-(i>3?35:13)*v,dz=(i>3?14:9)*u,d=hypot(dx,dz)
       const yaw=dx/d,c=dz/d,tilt=.091+.11*sin(q*.736)
       const flap=sin(q*4.12+p)>.13?.446:.045
       for(let j=k;j<k+165;j++){
         const X=src[j*3],Y=src[j*3+1],Z=src[j*3+2],s=abs(X)
         const a=tilt*Math.sign(X)+flap*sin(t*8.7+p-.87*s)+.063
         const xp=h*X*cos(a),yp=h*(Y+s*sin(a)),zp=h*Z
         attr.setXYZ(j,x+xp*c+zp*yaw,y+yp,z+zp*c-xp*yaw)
       }
     }
     attr.needsUpdate=true
     mesh.geometry.computeVertexNormals()
   }
 }
 // The observer is an unnamed period figure. Cloth, beard and ribbons
 // share the wind field at his feet. Each surface keeps its own rest pose.
 function* traveller(){
   const feet=group(close,'临海人',0,surface(0,0),0)
   feet.rotation.y=.398
   const head=group(feet,'顾盼',.003,1.64,.049)
   const robe=batch(),wrap=batch(),knot=batch(),skull=batch(),whisk=batch(),brow=batch()
   const pearl=0xd5b67e,bone=0xe7d9b7,wine=0x5c1418,henna=0x9a2c16
   const dark=0x111e28,hemp=0x294456,chestnut=0x391b18,cinder=0x43312c
   const silk=0x31536b
   function station(rows,t){
     let i=0
     while(i<rows.length-2&&t>rows[i+1][0])i++
     return tween(rows[i],rows[i+1],sat((t-rows[i][0])/(rows[i+1][0]-rows[i][0])))
   }
   function bands(b,get,a,c,n,col,shade=1,m=1){
     b.cloth(n,m,(u,v)=>get(u,mix(a,c,v)),col,shade)
   }
   for(const s of [-1,1]){
     const x=s*.137,z=s*.077,a=feet.rotation.y
     const sole=surface(x*cos(a)+z*sin(a),z*cos(a)-x*sin(a))-feet.position.y
     robe.rings([
       [x,sole-.006,z,.049,.098],[x,sole+.001,z+.039,.058,.146],[x,.057,z+.039,.061,.14],
       [x,.076,z+.041,.056,.129],[x,.092,z+.014,.056,.093],
       [x,.143,z-.009,.053,.065],[x,.37,z-.012,.061,.067]
     ],dark,14)
     robe.rings([[x,sole-.006,z+.037,.059,.142],[x,sole+.015,z+.037,.062,.146]],0x5b493a)
     robe.oval(x,.067,z+.158,.052,.036,.031,dark,9)
     robe.cord([[x-.044,.074,z+.166],[x,.086,z+.18],[x+.044,.074,z+.166]],.004,bronze)
   }
   const cloth=[
     [.08,.256,.211,-.025,-.026],[.17,.243,.202,-.02,-.019],[.41,.214,.156,-.006,-.004],
     [.66,.205,.139,0,0],[.88,.185,.13,.002,.004],[.985,.162,.122,0,.007],
     [1.112,.173,.132,0,.006],[1.275,.212,.137,0,.011],[1.374,.227,.124,0,.012],
     [1.43,.186,.103,0,.009],[1.477,.101,.087,0,.012]
   ]
   function tunic(u,y){
     const [,w,r,x,z]=station(cloth,y),a=tau*u
     const pleat=(.012*sin(17*a-y*.69)+.013*cos(11*a+.67*y)+.007*sin(7*a+1.4*y))*ramp(1.24,.09,y)
     const low=ramp(.674,.082,y),tail=low*(.4+.6*sin(a))
     return [x+(w+pleat)*cos(a)-.032*tail,y+.029*low*(.81+cos(7*a+.59)),z+(r+pleat)*sin(a)-.035*tail]
   }
   bands(robe,tunic,.08,1.477,66,hemp,(u,v)=>.82+.21*sin(11*tau*u-v*.88)+v*.18,27)
   const edge=(u,y)=>{
     const [x,Y,z]=tunic(u,y)
     return [x+.004*cos(tau*u),Y,z+.004*sin(tau*u)]
   }
   bands(robe,edge,.08,.164,66,dark,1,3)
   bands(robe,edge,.164,.171,66,bronze)
   bands(robe,edge,.171,.195,66,0x813322)
   robe.rings([[0,1.363,.006,.088,.078],[0,1.449,.015,.077,.073],[.002,1.519,.034,.061,.061],
     [.003,1.599,.049,.062,.071]],skin,18)
   // A crossed collar continues under the outer sleeve.
   function lapel(side,t,w){
     const x=side*(.096-.197*t+w)
     const y=1.48-.395*t+.42*w
     const [,rx,rz,,cz]=station(cloth,y)
     return [x,y,cz+.006+rz*sqrt(max(.08,1-(x/rx)**2))+(side<0?.004:0)]
   }
   for(const s of [1,-1]){
     for(const [a,b,c] of [[-.03,-.014,bone],[-.014,.021,ink],[.021,.03,bronze],[.03,.044,wine]]){
       bands(robe,(u,v)=>lapel(s,u,v),a,b,22,c)
     }
   }
   for(const [y,h,w,r,c] of [[.928,.137,.189,.143,wine],[.945,.094,.2,.151,dark],
     [.956,.009,.203,.154,gold],[1.019,.011,.202,.154,gold]]){
     robe.rings([[0,y,.004,w,r,-.021],[0,y+h,.004,w,r,-.015]],c,32)
   }
   robe.oval(-.041,1,.159,.046,.032,.012,gold,12)
   robe.oval(-.041,1,.168,.026,.024,.01,0x576752,12)
   for(let i=0;i<15;i++){
     const a=tau*i/15
     robe.oval(.204*cos(a),.991-.019*cos(a),.004+.156*sin(a),.005,.006,.005,pearl,6)
   }
   // Folds turn from the near shoulder through the elbow to the chest.
   for(const s of [1,-1]){
     const points=[[0,.153,1.37,.017,.115,.105],[.15,.211,1.319,.022,.114,.122],
       [.28,.234,1.236,.036,.101,.125],[.45,.239,1.103,.066,.105,.134],
       [.52,.245,1.051,.126,.119,.161],[.67,.212,1.036,.211,.119,.177],
       [.83,.15,1.038,.261,.099,.191],[1,.082,1.029,.273,.082,.175]]
     function sleeve(t,a,g=0){
       const [,x,y,z,rx,ry]=station(points,t)
       const lift=(s+.2)*.038*t,turn=ramp(.41,1,t)*1.33
       const sag=(1-cos(tau*a))*ramp(.16,.81,t)
       const ripple=.008*cos(t*14.7+tau*6*a)+.0041*sin(t*2+tau*7*a)
       const dx=(rx+g+ripple)*sin(tau*a)
       const dy=(ry+g+ripple)*cos(tau*a)
       const e=ramp(0,.41,t)*PI*.48
       return [s*(x+dx*cos(turn)-.018*sag),y+dy*sin(e)+lift-.071*sag,
         z+dx*sin(turn)+dy*cos(e)-.042*sag]
     }
     robe.cloth(32,19,(u,v)=>sleeve(v,u),silk,(u,v)=>.86+.213*cos(v*11+u*9))
     for(const [a,b,c] of [[.807,.824,bronze],[.824,.858,henna],[.858,.978,dark],[.978,1,gold]]){
       bands(robe,(u,v)=>sleeve(v,u,.0048),a,b,32,c,1,b-a<.08?1:3)
     }
     robe.cloth(32,2,(u,v)=>tween(sleeve(1,u),[.072*s,1,.251],v),hair,.53)
     // A hand just emerging from one cuff, resting in the other.
     robe.oval(.017*s,1.129+s*.032,.282,.08,.039,.058,skin,13,.06*s)
     for(let i=0;i<4;i++){
       const x=s*(.023+.002*i),z=.25+.023*i,y=1.152+s*.032-.005*abs(i-2)
       robe.cord([[x,y,z],[x-.048*s,y-.009,z+.008],[x-.092*s,y-.032,z+.009]],.012,skin,.008,7)
     }
   }
   yield
   // The mantle hangs in a broken arc, gathering at the back of the
   // neck. Two horizontal bands are part of its deforming surface.
   const mantle=[
     [0,.106,.082,1.491,.01],[.046,.214,.143,1.449,0],[.113,.356,.213,1.367,-.004],
     [.184,.413,.232,1.285,-.016],[.24,.43,.253,1.219,-.025],[.39,.416,.237,1.04,-.069],
     [.61,.413,.25,.764,-.134],[.84,.468,.283,.479,-.229],[1,.49,.312,.279,-.313]
   ]
   function cloak(u,t,raise=0){
     const [,w,r,y,z]=station(mantle,t),a=(u-.5)*(5.14-2.33*ramp(.076,.426,t))
     const f=(.018*cos(8*a+t)+.009*cos(17*a-t*2.21)+.012*sin(6*a-t))*(.41+.91*t)
     const billow=t*t*(.51+.51*sin(a+.71))
     const x=(w+f+raise)*sin(a)-.076*t*t+.026*t*cos(t*4.72+u*5)
     return [x,y+.092*abs(a/2.5)**3*t+.056*t*t*sin(5*a)-.055*billow,z-(r+f+raise)*cos(a)-.085*billow]
   }
   const lustre=(u,t)=>.87+.183*sin(41*u+.78*t)+.073*cos(117*u-3*t)
   wrap.cloth(68,27,(u,v)=>cloak(u,v),0x942d1c,lustre)
   for(const [a,b,c] of [[.947,.956,gold],[.956,.991,wine],[.991,1,0xbf672a]]){
     bands(wrap,(u,v)=>cloak(u,v,.006),a,b,68,c,1,2)
   }
   for(const s of [0,1]){
     const rim=(u,t)=>cloak(s?1-u:u,t,.0065)
     wrap.cloth(4,34,(u,v)=>rim(.024*u,v),wine)
     wrap.cloth(2,34,(u,v)=>rim(.024+.003*u,v),0xdd9650)
     wrap.cloth(2,34,(u,v)=>rim(.006+.002*u,v),0xc37634)
     for(let i=0;i<19;i++){
       // Repeated woven lozenges on the border.
       const bow=(u,v)=>cloak(s?1-u:u,v,.008)
       const t=.087+i*.045
       wrap.plane(bow(.011,t+.017),bow(.016,t),bow(.022,t+.017),bow(.016,t+.034),bronze,.84)
     }
   }
   wrap.cloth(64,7,(u,v)=>cloak(u,.046*v,.006+.008*sin(v*PI)),wine,1)
   for(const s of [-1,1]){
     robe.cord([[.111*s,1.44,.114],[.093*s,1.418,.144],[.052*s,1.37,.147],[.018*s,1.34,.157]],.006,pearl)
     robe.oval(.113*s,1.438,.117,.018,.016,.011,gold,8)
   }
   robe.oval(0,1.343,.162,.028,.028,.013,gold,14)
   robe.oval(0,1.344,.174,.013,.012,.005,0x284845,9)
   robe.finish('交领袍',feet)
   const outer=wrap.finish('朱衣迎风',feet)

   yield
   // Face contours by height. The nose, lids and brow are attached to
   // this same surface, so the profile still reads from a grazing angle.
   const face=[
     [-.129,.016,.025,.049],[-.115,.041,.042,.042],[-.093,.061,.067,.025],
     [-.064,.076,.085,.003],[-.031,.082,.094,0],[.003,.083,.095,-.003],
     [.033,.082,.1,-.006],[.063,.086,.103,-.009],[.091,.082,.094,-.011],
     [.123,.062,.064,-.016],[.135,.043,.049,-.014],[.144,.002,.004,-.019]
   ]
   const gauss=a=>exp(-a*a)
   function cheek(x,y){
     const u=abs(x)
     return .033*gauss((y+.033)/.021)*gauss(x/.016)+.016*gauss((y-.006)/.032)*gauss(x/.011)
       +.008*gauss((y+.041)/.019)*gauss((u-.016)/.013)
       +.005*gauss((y-.022)/.021)*gauss((u-.034)/.036)
       -.009*gauss((y-.004)/.012)*gauss((u-.035)/.019)
       +.005*gauss((y+.025)/.029)*gauss((u-.046)/.029)
       +.009*gauss((y+.074)/.038)*gauss(u/.039)
   }
   function at(x,y,d=0){
     const [,w,r,z]=station(face,y)
     return [x,y,z+r*sqrt(sat(1-(x/w)**2))+cheek(x,y)+d]
   }
   skull.cloth(56,39,(u,v)=>{
     const y=mix(-.129,.144,v),a=(u-.5)*tau,[,w,r,z]=station(face,y)
     const x=w*sin(a),d=cos(a)
     return [x,y,z+r*d+cheek(x,y)*sat(4*d)]
   },skin,(u,v)=>.766+.227*sin(PI*v)+.112*cos((u-.5)*tau))
   for(const s of [-1,1]){
     skull.oval(.082*s,-.012,.005,.016,.032,.019,skin,12,-s*.27)
     skull.oval(.091*s,-.013,.01,.011,.019,.012,0xa45c44,8,-s*.21)
     skull.cord([at(.027*s,-.044,.001),at(.037*s,-.056,.001),at(.04*s,-.065,.001)],.0011,0xa65c43,.0003)
     skull.oval(...at(.017*s,-.041),.009,.007,.007,0xc97c51,10)
     skull.oval(...at(.013*s,-.047,.003),.0051,.0016,.003,0x673425,9)
     const lid=(u,v)=>at((.0154+.0359*u)*s,.001+.005*u+.0048*sin(PI*u)*(v*1.7-.68),.0014)
     brow.cloth(14,3,lid,0xe1cba8)
     brow.oval(...at(.031*s,.003,.002),.0053,.0044,.0031,0x1a1518,10)
     brow.oval(...at(.032*s,.004,.0053),.001,.0009,.0011,bone,6)
     skull.cloth(18,2,(u,v)=>at((.013+.041*u)*s,
       .001+.005*u+sin(PI*u)*(.004+.0031*v),.003),chestnut)
     skull.cloth(14,2,(u,v)=>at((.015+.038*u)*s,
       .0004+.005*u-sin(PI*u)*(.004+.0013*v),.0026),0x733c30)
     skull.cloth(15,2,(u,v)=>at((.012+.046*u)*s,.004+.006*u+(.005+.0014*v)*sin(PI*u),.0012),0x9e5a40)
     for(let i=0;i<2;i++){
       skull.cord([at(.048*s,.001-.003*i,.001),at(.062*s,-.004-.005*i,.0007)],.0011,0x9e5a40,.00027)
     }
     skull.cloth(17,3,(u,v)=>at((.009+.056*u)*s,.013+.009*u+.006*sin(PI*u)+v*(.011-.007*u),.0028),hair)
     for(let j=0;j<7;j++){
       const p=.011+.011*j/7
       skull.cord([at(.013*s,p,.003),at(.038*s,p+.013,.004),at(.066*s,.025,.003)],.0014,j===2?0x786052:cinder,.00027)
     }
   }
   for(const s of [1,-1]){
     skull.cloth(20,3,(u,v)=>at((u-.5)*.057,-.073+s*v*.0047*sin(PI*u),.0036),s<0?0xb95941:0x97462e)
   }
   skull.cord([at(-.028,-.072,.003),at(.001,-.074,.004),at(.028,-.072,.003)],.0015,0x50251b)
   const sidehair=(u,v)=>{
     const a=(u-.5)*tau
     const y0=.084-.076*ramp(.04,.4,abs(u-.5))-.089*ramp(.23,.476,abs(u-.5))
     const y=mix(y0,.145,v),[,w,r,z]=station(face,y)
     return [(w+.006)*sin(a),y,z+(r+.008)*cos(a)]
   }
   skull.cloth(48,18,sidehair,hair,(u,v)=>.78+.286*sin(133*u-5*v))
   for(const s of [1,-1]){
     // The beard grows out of the sideburns; light strands run on
     // through the body of the beard instead of hovering in front.
     skull.cloth(8,11,(u,v)=>at((.067+.012*u+.004*v)*s,
       -.069+.126*v+.016*u,.0034),cinder)
     whisk.cloth(16,9,(u,v)=>at((.002+.043*u)*s,
       -.053-.021*u*u-v*(.014+.003*u),.0056+.002*sin(u*46)),0x291c19)
     for(let i=0;i<9;i++){
       const q=.002*i
       whisk.cord([at(s*.001,-.053-q*.69,.004),at(s*.019,-.055-q*.8,.009),
         at(.037*s,-.065-q,.008),[.042*s,-.088-q,.085],[.046*s,-.133-q,.091]],
         .0023,i%6?hair:0x735f52,.0006,4)
     }
     const beard=(u,v,f=0)=>{
       const [x,y,z]=at(s*(.001+.071*u),-.09+.056*u**1.9,.003)
       const X=x*(1-.742*v*v)+s*.004*sin(6*u+3*v)*v
       const end=-.299+.131*u+.013*sin(u*17)
       const r=f+.004*sin(tau*11*u+1.503*v)+.011*sin(PI*v)
       return [X,mix(y,end,v),mix(z,.091-.019*u,v)+r]
     }
     whisk.cloth(25,14,(u,v)=>beard(u,v),hair,(u,v)=>.78+.42*sin(41*u+v*1.37))
     for(let i=0;i<24;i++){
       const a=i/24
       const p=Array.from({length:9},(_,j)=>beard(a,j/8,.0011))
       const l=add(p[8],[s*R(-.014,.014),R(-.031,-.003),R(-.009,.013)])
       whisk.cord([...p,l],R(.0012,.0021),any([hair,hair,cinder,0x47342b,0x8e8273]),.0006,4)
     }
   }
   // A bound topknot and two unequal lengths of dark silk.
   skull.rings([[0,.039,-.011,.091,.11],[0,.047,-.012,.092,.111],[0,.078,-.012,.094,.109],
     [0,.105,-.013,.088,.099],[0,.127,-.021,.068,.078],[0,.15,-.027,.043,.051]],dark,32)
   skull.rings([[0,.048,-.011,.094,.112],[0,.053,-.011,.094,.112]],0x723a29,32)
   skull.oval(0,.167,-.029,.051,.047,.054,hair,18)
   skull.rings([[0,.141,-.026,.05,.058],[0,.158,-.026,.054,.059]],0x71311b,20)
   skull.rings([[0,.154,-.026,.054,.061],[0,.159,-.026,.054,.061]],bronze,20)
   skull.branch([-.095,.167,-.022],[.086,.164,-.023],.0051,bronze,.004,11)
   skull.oval(-.092,.166,-.022,.01,.01,.01,pearl,10)
   for(const s of [-1,1]){
     knot.cloth(5,29,(u,v)=>{
       const l=v*(s<0?.658:.469),width=(u-.5)*.041,z=l+.079
       return [.039*s-.33*l-.039*sin(7*l)+width*cos(7*l),.091-.519*l+.066*sin(9*l+s*.6)+width*(.619+.571*sin(7*l)),-z-.286*width]
     },s<0?dark:henna,(u,v)=>.79+.241*cos(11*v))
   }
   const faceMesh=skull.finish('远眺',head)
   const eyes=brow.finish('双目',head)
   const beard=whisk.finish('鬓须',head),ribbon=knot.finish('巾带',head)
   for(const m of [eyes,faceMesh,beard,ribbon])m.receiveShadow=false
   feet.traverse(o=>{if(o.isMesh)o.userData.access='compass'})
   // Short gusts travel down each strip later than across the shoulder.
   function sway(obj,part){
     const pos=obj.geometry.attributes.position,src=pos.array.slice()
     const amp=new Float32Array(pos.count)
     for(let i=0;i<pos.count;i++){
       const k=3*i,y=src[k+1],z=src[k+2]
       amp[i]=part===0?ramp(1.33,.221,y)*(.5+.23*ramp(.05,-.277,z)):
         part===1?ramp(-.099,-.788,z)*.68:ramp(-.087,-.314,y)*.119
     }
     obj.geometry.boundingSphere.radius+=.34
     return (t,f)=>{
       for(let i=0;i<pos.count;i++){
         const a=amp[i]
         if(a<.0001)continue
         const k=3*i,x=src[k],y=src[k+1],z=src[k+2]
         const q=sin(4.38*t+4.78*y+9.44*z+2.33*x)
         const flutter=.051*q+.021*cos(7.56*t+14*x+8*y)
         pos.setXYZ(i,x-a*(.079+.221*f+flutter),y+a*(.139*f+flutter),z-a*(.163+.227*f+.069*q))
       }
       pos.needsUpdate=true
       if(part!==2)obj.geometry.computeVertexNormals()
     }
   }
   const cloakWind=sway(outer,0),silkWind=sway(ribbon,1),beardWind=sway(beard,2)
   return t=>{
     const f=gust(t)
     cloakWind(t,f);silkWind(t,f);beardWind(t,f)
     const breath=sin(t*1.38)
     head.position.y=1.64+.0037*breath
     head.rotation.set(-.041+.023*sin(.516*t)-.032*f,.411+.188*sin(.294*t+.41),.014*breath)
     const blink=1-.93*gauss(((t+1.17)%5.147-2.43)/.073)
     eyes.scale.y=blink
     eyes.position.y=.003*(1-blink)
   }
 }

 // Spread the work across the approach. A direct link builds only the
 // geometry needed for that view. The stone must be ready before walking.
 let stage=0,busy=false,walk,wing,last=-1,dusk=-1,breath=-1
 function* build(){
   yield* masses()
   stage=1
   yield
   yield* trees()
   wing=flock()
   stage=2
   yield
   yield* grasses()
   walk=yield* traveller()
   stage=3
 }
 const steps=build()
 function advance(){
   busy=true
   try{steps.next()}finally{busy=false}
 }
 function until(n){
   while(stage<n)advance()
 }
 function update(t,dt,near,camera,hush,ride,view={}){
   const d=camera.position.distanceTo(root.position)
   const full=d<192&&view.span<159
   sketch.visible=!full;shore.visible=full;close.visible=full&&d<82
   if(stage<3&&d<445&&hypot(view.x-root.position.x,view.z-root.position.z)<118)advance()
   if(!full)return
   until(close.visible?3:2)
   const moon=view.cosmos||0
   if(t!==last||dusk!==moon){
     time.value=t
     wing(t,moon)
     dusk=moon
     last=t
   }
   if(close.visible&&t!==breath){walk(t);breath=t}
 }
 return {floor:surface,blocks,update,shoals,sectors,outline}
}

window.ShanHeadland.gust=t=>.55+.276*Math.sin(t*.87+.336)+.129*Math.sin(t*2.11)+.083*Math.cos(t*3.07)

