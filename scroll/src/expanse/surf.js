// At the foot of Jieshi. The same dispersive wave train moves the vertices,
// times a sheet of spray against each reef, and supplies the sound envelope.
// Heights and distances here are for the imagined coast, not a survey.
window.ShanSurf=function(T,root,land,river,headland){
 'use strict'
 const {sin,cos,sqrt,PI,exp,min,max,abs}=Math,tau=PI*2
 const clamp=t=>min(1,max(0,t))
 const blend=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 const X=root.position.x,Z=root.position.z
 const rocks=headland?.sectors||[]
 // Period follows deep-water dispersion. The second family of oblique waves
 // breaks up the long crests before the wind's shorter fetch reaches them.
 const sea=[
   [14.75,.528,.141,.157],[20.2,.335,-.439,1.62],[9.67,.269,.652,.73],
   [33.54,.259,.052,4.61],[6.84,.139,-.728,-1.16],[4.35,.083,.117,.41],
   [3.28,.052,-.346,2.46],[2.36,.038,.882,-2.15]
 ].map(([length,h,bearing,phase])=>{
   const k=tau/length
   return {dx:sin(bearing),dz:-cos(bearing),k,h,phase,speed:sqrt(9.81*k)}
 })
 const f=x=>x.toFixed(7)
 const waves=sea.map(({dx,dz,k,h,phase,speed})=>
   'train(p,vec2('+f(dx)+','+f(dz)+'),'+f(k)+','+f(h)+','+f(speed)+','+f(phase)+',gain,displace,grade);'
 ).join('\n  ')
 const sky=river.uniforms
 const local={
   ...sky,
   oceanBlend:{value:0},roughSea:{value:0},starlight:{value:0},pixelFocal:{value:0}
 }
 const profile=`
   uniform float oceanBlend,roughSea,starlight;
   varying vec4 currentSea;
   varying vec4 seabed;
   varying vec3 localSea;
 `
 const height=`
   void train(vec2 p,vec2 axis,float k,float h,float rate,float phase,float gain,
       inout vec3 displace,inout vec3 grade){
     float phi=dot(axis,p)*k+phase-time*rate;
     vec2 rotor=vec2(cos(phi),sin(phi))*(gain*h);
     displace.xz+=axis*(rotor.x*.83);
     displace.y+=rotor.y;
     grade.xy+=axis*(k*rotor.x);
     grade.z+=k*rotor.y*.83;
   }
 `
 const vertexShader=profile+`
   varying vec3 spot;
   uniform vec3 eye;
   uniform float time;
   attribute vec4 bank;
 `+height+`
   void main(){
     vec2 p=position.xz;
     float mask=(1.-smoothstep(93.,170.,abs(p.x)))*
       smoothstep(-24.,-2.,p.y)*(1.-smoothstep(166.,267.,p.y))*oceanBlend;
     float shore=1.-smoothstep(.24,12.,bank.x);
     float eclipse=1.-.42*max(0.,-bank.z)*shore;
     float gain=mask*(.39+.81*roughSea)*eclipse;
     vec3 displace=vec3(0.),grade=vec3(0.);
     ${waves}
     float compression=grade.z;
     float rise=smoothstep(-.5,.91,displace.y-.16*abs(grade.y));
     float arrive=shore*rise*max(.05,bank.z);
     // At a steep rock face the incoming displacement turns upwards.
     // Decrease horizontal drift on its air side and let a little run back.
     displace.xz*=mix(1.,.38,shore);
     displace.xz+=bank.yz*shore*(.11+.16*rise)*gain;
     displace.y+=.43*gain*arrive;
     displace.y=max(displace.y,-.01-1.64*smoothstep(-.23,2.53,bank.x));
     spot=(modelMatrix*vec4(position+displace,1.)).xyz;
     // Keep the eye above a crest even if the viewer moves off the cliff
     // into open water. Only the nearest part of a tall crest is affected.
     float nearEye=(1.-smoothstep(1.7,2.5,eye.y))*(1.-smoothstep(1.2,4.6,distance(eye.xz,spot.xz)));
     spot.y-=.42*pow(max(0.,spot.y-.77),2.)*nearEye;
     localSea=vec3(p,mask);
     currentSea=vec4(grade.xy,compression,arrive);
     seabed=bank;
     gl_Position=projectionMatrix*viewMatrix*vec4(spot,1.);
   }
 `
 // The outer skirt uses the actual river shader down to its reflection,
 // swatch, light and subpixel ripples. The moving patch is its own surface,
 // so troughs can pass below the river plane without being chopped away.
 const basin=river.fragmentShader.replace(/void main\s*\(\s*\)/,'vec3 riverLight()')
   .replace(/gl_FragColor\s*=\s*vec4\(c,\s*1\.\);/,'return c;')
 const fragmentShader=basin+profile+`
   uniform float pixelFocal;
   void main(){
     float weight=localSea.z;
     vec3 riverbed=vec3(0.);
     if(weight<.9999)riverbed=riverLight();
     if(weight<.0001){gl_FragColor=vec4(riverbed,1.);return;}
     float night=smoothstep(.22,.95,starlight);
     float rough=.33+.67*roughSea;
     vec3 toEye=eye-spot;
     float d=length(toEye);
     vec3 look=toEye/max(.0001,d);
     vec2 move=spot.xz-localSea.xy-vec2(${f(X)},${f(Z)});
     // Counter-flow at the foot of the rock. Detail travels with the water;
     // in a receding wave the foam stretches back into narrow, broken rills.
     vec2 axis=seabed.yz/max(.44,length(seabed.yz));
     float shore=1.-smoothstep(.31,10.,seabed.x);
     vec2 p=localSea.xy+.39*move+vec2(-.22,.35)*time;
     vec2 uv=p+shore*axis*(.46*spot.y+.51*sin(1.24*time-.84*seabed.x));
     float wavelet=n(uv*vec2(.64,1.73)+vec2(.38,.14)*time);
     float small=n(uv*vec2(2.81,5.34)-vec2(.64,.41)*time);
     float eddy=n(uv*vec2(.51,.67)-.28*time);
     vec2 flow=uv+.41*vec2(wavelet,eddy);
     // Short wind waves and airborne salt crystals disappear into larger
     // brush marks once their projected footprint falls below a pixel.
     float tooth=1.-smoothstep(.024,.121,d/max(1.,pixelFocal*(.46+.54*look.y)));
     vec2 chip=vec2(0.);
     if(tooth>.001){
       chip.x=n(flow*vec2(6.76,11.58)+.47*time)-.5;
       chip.y=n(flow*vec2(14.8,21.1)+chip.x-.72*time)-.5;
       chip*=tooth;
     }
     float micro=1.-smoothstep(3.,19.,d);
     vec2 detail=(vec2(eddy+.46*small-.73,wavelet+.41*small-.705)+chip*(.42+.35*micro))*rough;
     float pinch=max(.32,1.-currentSea.z);
     vec3 normal=normalize(vec3(-currentSea.x-.28*detail.x,pinch,-currentSea.y-.36*detail.y));
     float facing=sat(dot(normal,look));
     float ray=pow(1.-facing,3.);
     vec3 light=normalize(vec3(-.204,.106,1.));
     float lit=sat(.45+dot(normal,light));
     float peak=smoothstep(-.54,.94,spot.y);
     float shoal=1.-smoothstep(.22,14.,seabed.x);
     float fracture=exp(-.63*max(0.,seabed.x));
     float shade=seabed.w;
     // The undersides of the rollers are dark indigo. Transmitted light
     // catches their leading lips and the shallows above submerged stone.
     vec3 deep=mix(vec3(.005,.045,.087),vec3(.002,.009,.035),night);
     vec3 jade=mix(vec3(.014,.256,.259),vec3(.009,.049,.116),night);
     vec3 clear=mix(vec3(.172,.537,.436),vec3(.02,.129,.187),night);
     float pigment=.106*(small-.5)+.18*(eddy-.53)+.085*chip.x;
     vec3 body=mix(deep,jade,sat(.013+.44*peak+.39*lit+.16*shoal+pigment));
     body=mix(body,clear,sat(.33*pinch*lit*shoal+.68*max(0.,currentSea.z)+.12*peak));
     body*=1.-.27*fracture;
     vec3 haze=mix(vec3(.748,.647,.475),vec3(.04,.098,.185),night);
     vec4 reflectedUV=mirrorPV*vec4(spot.x,0.,spot.z,1.);
     vec2 q=reflectedUV.xy/reflectedUV.w*.5+.5;
     q+=vec2(.118,-.134)*normal.xz+detail*.028;
     vec3 island=texture2D(mirror,clamp(q,.003,.997)).rgb;
     vec3 gloss=mix(haze,island*(1.-.84*night),.57*(1.-smoothstep(.46,.88,lightness(island))));
     float fresnel=.091+.69*ray;
     body=mix(body,gloss,fresnel)*(1.-.24*shade);
     vec3 r=reflect(-look,normal);
     float spread=.016+.103*rough;
     float angle=length((r-light)*vec3(1.,.74,1.));
     float sun=1.-smoothstep(.015,spread,angle);
     float starTap=1.-smoothstep(.011,.052,angle);
     float path=exp(-abs(look.x+light.x+.13*normal.x)*11.);
     vec3 gold=mix(vec3(1.,.537,.163),vec3(.235,.476,.722),night);
     gold*=1.-.86*shade;
     body+=gold*(.16*path*(.18+.78*lit)+1.56*sun*sun+.56*starTap);
     body+=gold*.19*smoothstep(.851,.982,small+.077*detail.y+.27*chip.y)*(1.-facing);
     float activeFoam=max(smoothstep(.0,.13,shoal),smoothstep(.036,.14,currentSea.z));
     if(activeFoam>.001){
       // Compression high on a moving crest or a high tide over a ledge
       // combs foam into the rough letter-like marks of a brush tip.
       vec2 drift=vec2(eddy-.5,wavelet-.5);
       vec2 spin=uv+.78*drift+.25*axis*shore;
       vec2 curl=mat2(.891,.454,-.454,.891)*spin;
       float strand=n(curl*vec2(1.61,2.17)+vec2(.17,-.22)*time+.134*small);
       float lace=n((spin+.122*small)*vec2(4.52,6.11)+1.28*strand+.12*time);
       float fray=.41*strand+.35*lace+.24*small-.504+.21*chip.y;
       float comb=seabed.x+1.29*(eddy-.5)+2.16*fray+.59*move.y;
       float foamEdge=1.-smoothstep(.08,2.05+2.69*rough,comb);
       float rim=abs(seabed.x-1.77-.89*spot.y+2.12*fray+.84*move.y);
       float lip=1.-smoothstep(.31,1.67,rim);
       float backwash=smoothstep(.39,.85,eddy)*shoal;
       float boil=rough*(.51*foamEdge+.21*lip+.33*backwash)+.43*foamEdge;
       float crest=smoothstep(.14,.57,currentSea.z+.156*spot.y+.11*detail.y);
       float water=boil+.45*currentSea.w+.58*rough*crest;
       float broken=water+1.26*fray+.32*(eddy-.5)-.133;
       float laceLine=1.-smoothstep(.012,.078,abs(strand-.471+.32*fray));
       laceLine*=smoothstep(.12,.69,small+.28*lace+.18*chip.y);
       float foam=smoothstep(.16,.91,broken);
       float lap=sat(foam+.43*laceLine*smoothstep(.09,.47,broken))*activeFoam;
       vec3 white=mix(vec3(.934,.977,.836),vec3(.24,.43,.564),night);
       vec3 shadow=mix(vec3(.183,.427,.388),vec3(.031,.133,.205),night);
       float gleam=sat(.192+.56*lit+.31*laceLine+.18*spot.y+.67*fray+.35*chip.x);
       vec3 scum=mix(shadow,white,gleam);
       body=mix(body,scum*(1.-.29*shade),lap);
     }
     // Opaque depth-tested geometry. In the offscreen colour attachment,
     // inverse alpha tags the water for the postprocess, leaving rocks dry.
     gl_FragColor=vec4(mix(riverbed,body,weight),1.-weight);
   }
 `
 const water=new T.ShaderMaterial({
   uniforms:local,defines:{OPEN_SWELL:1},side:T.DoubleSide,vertexShader,fragmentShader
 })
 // A survey of the meeting of sea and land, built only once. Read the
 // rock maker's own contour, so the spray stays attached to the ledges.
 const shores=rocks.map((r,i)=>{
   const [x,z,rx,rz,h]=r,n=h>14?42:20,edges=[]
   function point(u){
     if(headland.outline)return headland.outline(r,i,u,0)
     return [x+rx*cos(tau*u),0,z+rz*sin(tau*u)]
   }
   let [a,,b]=point(0),w=0,d=0
   for(let j=1;j<=n;j++){
     const [c,,e]=point(j/n)
     const u=c-a,v=e-b,inv=1/max(.000001,u*u+v*v)
     edges.push({a,b,u,v,inv})
     w=max(w,abs(x-a));d=max(d,abs(z-b))
     a=c;b=e
   }
   return {x,z,w,d,h,edges,point}
 })
 const foot={x:0,z:1}
 function margin(x,z,s){
   let nearest=Infinity,inside=false
   const edges=s.edges
   for(let i=0;i<edges.length;i++){
     const {a,b,u,v,inv}=edges[i]
     const l=x-a,r=z-b
     const t=clamp((l*u+r*v)*inv)
     const dx=l-t*u,dz=r-t*v,len=dx*dx+dz*dz
     if(len<nearest){nearest=len;foot.x=dx;foot.z=dz}
     if((r>0)!==(r>v)&&l<r*u/v)inside=!inside
   }
   return sqrt(nearest)*(inside?-1:1)
 }
 // The mainland needs only one bisection per column. Signed distance,
 // seaward normal and soft shadows are interpolated across the grid.
 function head(x){
   let low=-26,high=125
   if(land.height(X+x,Z+low)<0)return low
   for(let i=0;i<11;i++){
     const m=(high+low)*.5
     if(land.height(X+x,Z+m)<0)high=m
     else low=m
   }
   return (high+low)*.5
 }
 function divisions(knots){
   const values=[]
   let a=knots[0]
   for(let i=1;i<knots.length;i+=2){
     const b=knots[i],steps=knots[i+1]
     for(let j=0;j<steps;j++)values.push(a+(b-a)*j/steps)
     a=b
   }
   values.push(a)
   return values
 }
 function groundSheet(){
   const xs=divisions([-176,-80,28,-33,41,-12,32,14,54,38,36,70,29,176,30])
   const zs=divisions([-29,-8,11,20,60,45,43,91,38,168,28,273,19])
   const w=xs.length,h=zs.length
   const positions=new Float32Array(w*h*3)
   const bank=new Float32Array(w*h*4)
   const indices=new Uint16Array((w-1)*(h-1)*6)
   const beach=xs.map(head)
   let j=0
   for(let i=0;i<w;i++){
     const x=xs[i]
     const a=max(0,i-1),b=min(w-1,i+1)
     const slope=(beach[a]-beach[b])/(xs[b]-xs[a])
     const scale=1/sqrt(1+slope*slope)
     const nearby=shores.filter(s=>abs(x-s.x)<s.w+17)
     for(let k=0;k<h;k++){
       const z=zs[k],n=k*w+i
       positions[3*n]=x;positions[3*n+2]=z
       let distance=(z-beach[i])*scale,dx=slope*scale,dz=scale,shade=0
       for(let m=0;m<nearby.length;m++){
         const s=nearby[m]
         // Soft penumbra toward land, in the direction opposite sunset.
         const run=s.z-z,reach=s.d+min(2.93*s.h,44)
         if(run>0&&run<reach){
           const band=abs(x-s.x-.204*run)
           const cover=1-blend(.51*s.w,s.w+.9+run*.14,band)
           shade=max(shade,cover*blend(0,.87*s.d,run)*(1-blend(.43*reach,reach,run)))
         }
         // No contour can influence the water beyond the shoal. Skip
         // exact edge tests also when a nearer rock bounds this sample.
         const limit=min(15,max(0,distance))
         if(distance<-.8||abs(run)>s.d+limit||abs(x-s.x)>s.w+limit)continue
         const d=margin(x,z,s)
         if(d>=distance)continue
         const inv=abs(d)>.0001?1/d:0
         distance=d;dx=foot.x*inv;dz=foot.z*inv
       }
       bank[4*n]=distance;bank[4*n+1]=dx;bank[4*n+2]=dz;bank[4*n+3]=shade
       if(i>0&&k>0){
         indices[j++]=n-w-1;indices[j++]=n-1;indices[j++]=n
         indices[j++]=n;indices[j++]=n-w;indices[j++]=n-w-1
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(positions,3))
   g.setAttribute('bank',new T.BufferAttribute(bank,4))
   g.setIndex(new T.BufferAttribute(indices,1))
   const sheet=new T.Mesh(g,water)
   // As with the river, never draw the water into its own reflected view.
   sheet.name='沧海 · 洪波';sheet.layers.set(3);sheet.frustumCulled=false;sheet.userData.noTouch=true
   sheet.visible=false;root.add(sheet)
   return sheet
 }
 // A crest reaches one particular point on each rock before the droplets
 // leave it. A second wave may reinforce or suppress that impact entirely.
 const spur=sea[0]
 function timeAt(x,z){return (spur.k*(x*spur.dx+z*spur.dz)+spur.phase-PI*.5)/spur.speed}
 function rise(t,x,z){
   let h=0
   for(let i=0;i<sea.length;i++){
     const s=sea[i]
     h+=s.h*sin((s.dx*x+s.dz*z)*s.k+s.phase-s.speed*t)
   }
   return h
 }
 const period=tau/spur.speed
 const springs=[]
 for(const s of shores){
   if(abs(s.x)>85||s.z>90)continue
   const count=s.w>7?6:3
   for(let k=0;k<count;k++){
     const angle=(k-(count-1)*.5)*2.36/count-.13
     const nx=sin(angle),nz=cos(angle)
     const [x,,z]=s.point(.25-angle/tau)
     const u=x+.38*nx,v=z+.38*nz
     if(shores.some(o=>o!==s&&abs(u-o.x)<o.w+.5&&abs(v-o.z)<o.d+.5&&margin(u,v,o)<.43))continue
     springs.push({x:u,z:v,nx,nz,width:min(4,s.w*2.83/count),first:timeAt(u,v)})
   }
 }
 function breaker(t,x,z,swell=0){
   const u=x-X,v=z-Z
   if(abs(u)>130||abs(v)>140)return 0
   let energy=0
   // Sample the same impacts, retarded by their path from reef to ear.
   for(const a of springs){
     const r2=(u-a.x)**2+(v-a.z)**2
     if(r2>3600)continue
     const lag=t-sqrt(r2)/337-a.first
     const crest=a.first+Math.floor((lag+.13)/period)*period
     const age=lag+a.first-crest
     if(age<-.13||age>1.94)continue
     const echo=blend(-.11,.88,rise(crest,a.x,a.z))
     energy+=echo*blend(-.13,.29,age)*exp(-1.86*max(0,age-.29))/(1+r2*.0037)
   }
   const level=.166*energy
   const bounded=level<.84?level:1-.16*exp((.84-level)/.16)
   return bounded*(.22+.78*clamp(swell))
 }
 function spindrift(){
   let seed=750024
   function roll(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
   const origin=[],launch=[],timing=[]
   for(const a of springs){
     const count=abs(a.x)>48||a.z>35?56:164
     for(let i=0;i<count;i++){
       const side=(roll()-.5)*a.width,depth=roll()*.72
       const fog=i<.17*count
       const x=a.x+a.nz*side+a.nx*depth,z=a.z-a.nx*side+a.nz*depth
       origin.push(x,.12+roll()*.23,z)
       const drift=roll()*2.54-.95,bend=roll()*4.66-2.33
       launch.push(drift*a.nx+bend*a.nz,2.86+roll()*5.38,drift*a.nz-bend*a.nx,.42*roll()-.16)
       timing.push(a.first,roll(),fog?.53+roll()*.74:.023+roll()**2*.132,fog?1:0)
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(origin,3))
   g.setAttribute('flight',new T.Float32BufferAttribute(launch,4))
   g.setAttribute('delay',new T.Float32BufferAttribute(timing,4))
   const m=new T.ShaderMaterial({
     uniforms:local,transparent:true,depthWrite:false,
     vertexShader:`
       uniform float time,roughSea,pixelFocal,oceanBlend;
       attribute vec4 flight;
       attribute vec4 delay;
       varying vec3 mistSeed;
       void main(){
         float age=mod(time-delay.x-flight.w,${f(period)});
         float fog=delay.w;
         float born=time-age-flight.w;
         float level=0.;
         ${sea.map(({k,h,phase,dx,dz,speed})=>
           'level+='+f(h)+'*sin('+f(k)+'*dot(position.xz,vec2('+f(dx)+','+f(dz)+'))+'+f(phase)+'-born*'+f(speed)+');'
          ).join('\n')}
         float burst=smoothstep(-.178,.884,level)*(.24+.76*roughSea);
         float buoyancy=.315+.882*burst;
         vec3 location=position;
         vec3 velocity=flight.xyz*buoyancy;
         float wind=.38+1.18*roughSea;
         location.xz+=velocity.xz*age+vec2(.34,-.73)*wind*age*age;
         location.y+=level*(.39+.81*roughSea)*.92+age*(velocity.y-4.905*age)*(1.-.42*fog);
         float show=smoothstep(.01,.116,age)*smoothstep(-.054,.33,location.y);
         float veil=1.-smoothstep(.47+.11*fog,1.52+.56*fog,age);
         mistSeed=vec3(delay.y,fog,burst*show*veil*oceanBlend*mix(.98,.27,fog));
         vec4 eyePoint=modelViewMatrix*vec4(location,1.);
         gl_Position=projectionMatrix*eyePoint;
         float size=delay.z*(1.+age*1.23*fog)*pixelFocal/max(.4,-eyePoint.z);
         if(mistSeed.z<.003)gl_Position=vec4(4.,4.,4.,1.);
         gl_PointSize=clamp(size,1.,132.);
       }
     `,
     fragmentShader:`
       uniform float starlight;
       varying vec3 mistSeed;
       void main(){
         vec2 p=gl_PointCoord-.5;
         float disk=max(0.,1.-4.*dot(p,p));
         float mist=mix(smoothstep(.04,.78,disk),disk*disk,mistSeed.y);
         float grain=.82+.18*cos((p.x+p.y)*10.+mistSeed.x*22.);
         if(mistSeed.y>.5){
           float seed=mistSeed.x*78.;
           vec2 l=p*22.+seed;
           float swirl=sin(l.y*1.15+sin(l.x+seed)*2.)*cos(l.x-.88*l.y);
           grain*=.78+.28*swirl+.21*cos(2.84*l.x+1.67*l.y+seed);
         }
         vec3 c=mix(vec3(.95,.98,.892),vec3(.27,.56,.755),starlight);
         gl_FragColor=vec4(c,mistSeed.z*mist*grain);
       }
     `
   })
   const beads=new T.Points(g,m)
   beads.layers.set(3);beads.frustumCulled=false;beads.name='礁边飞沫'
   root.add(beads)
   return beads
 }
 let sheet,spray
 function update(t,dt,near,camera,hush,ride,view){
   const {shore=0,swell=0,cosmos=0}=view
   const gain=blend(.003,.76,shore)
   if(gain<.001){
     if(sheet)sheet.visible=spray.visible=false
     view.seaPatch=0
     return
   }
   if(!sheet){sheet=groundSheet();spray=spindrift()}
   view.seaPatch=1
   sheet.visible=true
   spray.visible=gain>.035
   local.oceanBlend.value=gain
   local.roughSea.value=clamp(swell)
   local.starlight.value=clamp(cosmos)
   local.pixelFocal.value=.5*view.height*camera.projectionMatrix.elements[5]
 }
 return {update,breaker}
}
