// Flow coordinates follow the actual bend and width of the waterway.
// Two folded views can see different water levels at the same instant.
window.ShanTorrent=function(T,root,land,river){
 'use strict'
 const {min,max,hypot,sin,cos,abs}=Math
 const {axis,width}=ShanChannel
 const noise=river.fragmentShader.split('varying vec3 spot;')[0]
 const sky=river.uniforms,flow={time:sky.time,mirror:sky.mirror,mirrorPV:sky.mirrorPV,eye:sky.eye,
   riverState:{value:new T.Vector4()},screen:{value:1}}
 const baseX=root.position.x,baseZ=root.position.z
 function makeWater(){
   // A section is wider than the dry bed. As the river rises the edge
   // advances over the rocks according to their real elevation.
   const N=40,M=540,points=[],basis=[],cells=[]
   for(let j=0;j<=M;j++){
     const z=-276+j*300/M,centre=axis(z),w=width(z)
     const edge=land.ramp(-276,-233,z)*land.ramp(24,-15,z)
     for(let i=0;i<=N;i++){
       const bank=(i/N-.5)*2,off=bank*(w+9)
       points.push(centre+off-baseX,0,z-baseZ)
       basis.push(off,z,w,edge*land.ramp(1,.88,abs(bank)))
       if(i<N&&j<M){
         const a=j*(N+1)+i,b=a+N+1
         cells.push(a,b,a+1,a+1,b,b+1)
       }
     }
   }
   const mesh=new T.BufferGeometry()
   mesh.setAttribute('position',new T.Float32BufferAttribute(points,3))
   mesh.setAttribute('profile',new T.Float32BufferAttribute(basis,4))
   mesh.setIndex(cells)
   const m=new T.ShaderMaterial({
     uniforms:flow,side:T.DoubleSide,forceSinglePass:true,transparent:true,
     vertexShader:`
      attribute vec4 profile;
      uniform float time;
      uniform vec4 riverState;
      varying vec3 bank;
      varying vec3 wp;
      varying float stream;
      varying float swell;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        float summer=riverState.y;
        float width=profile.z+3.4*summer;
        float x=profile.x/width;
        float section=1.-smoothstep(9.3,13.5,profile.z);
        float racing=section*(1.-.9*riverState.z);
        float curve=sin(2.41*x+p.z*.32);
        float zone=profile.w;
        float rapid=sin(p.z*1.82-6.7*time+curve*1.7)+.43*cos(p.z*3.81-time*9.1+x*8.);
        float spate=sin(p.z*1.27-time*11.4-x*4.)+.54*cos(.69*p.z-4.48*time+curve*3.);
        float rise=6.18*summer;
        float waves=(.037+.072*racing)*rapid+.21*summer*spate;
        // Keep the thin sheet above the common river at its troughs.
        float surface=(.034+.071*racing)+waves*(.39+summer+.68*abs(x))*.35;
        p.y+=zone*(rise+max(.004,surface));
        bank=vec3(profile.x,x,zone);
        stream=racing;
        swell=waves;
        wp=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
     fragmentShader:noise+`
       varying vec3 bank;
       varying vec3 wp;
       varying float stream;
       varying float swell;
       uniform vec4 riverState;
       uniform float time;
       uniform mat4 mirrorPV;
       uniform sampler2D mirror;
       uniform vec3 eye;
       void main(){
         float flood=riverState.y,clear=riverState.z,chill=riverState.w;
         float side=abs(bank.y);
         float rim=smoothstep(.41,1.13,side);
         float dist=distance(eye,wp);
         vec2 p=vec2(bank.x,wp.z);
         float t=time;
         float across=.14*sin(p.y*.18+p.x*.33)+.061*sin(p.y*.52);
         vec2 adv=vec2(p.x+across,p.y-t*3.68);
         vec2 fast=vec2(p.x-.41*sin(p.y*.24),p.y-t*7.42);
         float ribbon=mix(mist(adv*vec2(.69,.164)),mist(fast*vec2(.55,.137)),flood);
         float layer=mix(n((adv+.38*ribbon)*vec2(2.23,.92)),n((fast-.5*ribbon)*vec2(1.89,.72)),flood);
         float lee=length((p-vec2(6.4,-114.))*vec2(.88,1.36));
         float ring=sin(7.2*lee-8.9*t+layer*1.49);
         float rush=1.-smoothstep(.49,2.67,lee+.39*ring);
         float ripples=n(vec2(p.x*2.77+layer,p.y*6.9-2.1*t))-.5;
         float grain=layer-.5;
         vec3 view=normalize(eye-wp);
         float fres=pow(1.-sat(view.y),3.);
         vec4 reflection=mirrorPV*vec4(wp,1.);
         vec2 v=reflection.xy/reflection.w*.5+.5;
         float energy=.29+.42*stream+1.04*flood+.165*rim;
         float rate=energy+.96*rush;
         v+=rate*vec2(.022*grain+.016*(ribbon-.5),.043*(ribbon-.5)+.023*ripples+.071*swell);
         vec3 mir=texture2D(mirror,clamp(v,.001,.999)).rgb;
         float shine=smoothstep(.48,1.,lightness(mir));
         vec3 pool=mix(vec3(.012,.096,.108),vec3(.091,.34,.257),.44+.61*(ribbon-.5)+.16*rim);
         pool=mix(pool,vec3(.046,.268,.202)*(.64+.8*layer),.86*clear);
         pool=mix(pool,vec3(.295,.189,.083)*(.66+.66*ribbon),.91*flood);
         pool=mix(pool,vec3(.092,.159,.178),chill*.76);
         float k=mix(.37+.51*fres,.514+.34*fres,clear)*(1.-.59*flood);
         // Attenuate the sky as well as the cliff in the mirror.
         mir*=1.-vec3(.061,.031,.061)*clear;
         vec3 water=mix(pool,mir,k)+.043*grain;
         float glint=pow(max(0.,dot(normalize(view+normalize(vec3(-.3,.25,-1.))),normalize(vec3(grain*.23,1.,swell+.082*ripples)))),52.);
         water+=vec3(.69,.54,.29)*glint*(.31+shine+.5*ripples);
         float spit=mist(vec2(p.x*5.1+grain,(p.y-3.67*t)*1.68)+2.78*ribbon);
         float cream=smoothstep(.68,1.04,spit*.36+layer*.29+ribbon*.51+.14*rim+.45*swell);
         float eddy=(1.-smoothstep(0.,.77,abs(side-.79)))*.5;
         float seam=smoothstep(.57,.82,ribbon+.07*grain-.085*layer+.035*ring);
         float curl=cream*(.19+.45*stream+.57*rim+.63*flood)+.31*seam*(.43+eddy)*energy;
         curl+=rush*(.77+.56*spit)+.12*exp(-abs(lee)*.32)*(ring+.4);
         vec3 foam=mix(vec3(.773,.83,.684),vec3(.701,.575,.394),flood*.92);
         water=mix(water,foam,sat(curl));
         water+=vec3(.26,.225,.154)*smoothstep(.73,.84,spit+.04*ripples+.11*swell);
         gl_FragColor=vec4(max(water,vec3(.001)),bank.z*riverState.x);
       }`
   })
   const water=new T.Mesh(mesh,m)
   root.add(water);water.name='峡水 · 回清与急流'
   water.layers.set(3);water.userData.noTouch=true;water.renderOrder=-3
   water.frustumCulled=false
   return water
 }
 function makeCascade(){
   // Water leaves the ledge at a horizontal speed, then accelerates in
   // free fall. A changing river surface cuts the trajectory short.
   const group=new T.Group()
   group.name='悬泉 · 飞漱'
   group.position.set(axis(-114)+width(-114)-.75-baseX,22,-114-baseZ)
   group.userData.noTouch=true
   root.add(group)
   const profiles=[],p=[],cells=[]
   const N=23,M=93
   for(let side=0;side<3;side++){
     const s=p.length/3
     for(let j=0;j<=M;j++){
       const life=j/M
       for(let i=0;i<=N;i++){
         p.push(0,0,0)
         profiles.push(life,i/N*2-1,side)
         if(i===N||j===M)continue
         const a=s+j*(N+1)+i,b=a+N+1
         cells.push(a,a+1,b,b,a+1,b+1)
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('slope',new T.Float32BufferAttribute(profiles,3))
   g.setIndex(cells)
   const equation=`
     uniform float time;
     uniform vec4 riverState;
     vec3 flight(float t,float u,float side){
       float pressure=1.+riverState.y*.27;
       float speed=1.85+.27*sin(5.8*u+side)+side*.193;
       float gust=(sin(3.47*(t-time)+u)+.37*sin(9.*(t-time)+u))*.106;
       float line=1.+.17*cos(4.6*u+t*.8)-.16*t+.213*t*t+.08*sin(t*2.1-time*1.2);
       float range=speed*pressure*t;
       float y=-4.905*t*t;
       float z=line*u*pressure+gust*t;
       if(side<.5){z+=.07*sin(12.*t+u*2.-time*5.);range+=.1*gust*t;}
       if(side>.5&&side<1.5){z=z*.38-1.33+.097*sin(2.*t);range*=.68;}
       if(side>1.5){z=z*.29+1.26+.24*sin(3.*t);range*=.8;}
       return vec3(-range+gust,y,z);
     }`
   const m=new T.ShaderMaterial({
     uniforms:flow,side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,
     vertexShader:equation+`
       attribute vec3 slope;
       varying vec3 warp;
       varying vec3 world;
       void main(){
         float t=slope.x*2.16;
         vec4 wp=modelMatrix*vec4(flight(t,slope.y,slope.z),1.);
         warp=vec3(slope.y,t,slope.z);world=wp.xyz;
         gl_Position=projectionMatrix*viewMatrix*wp;
       }`,
     fragmentShader:noise+`
       uniform vec4 riverState;
       uniform float time;
       varying vec3 warp;
       varying vec3 world;
       void main(){
         float river=riverState.y;
         float v=warp.y,side=warp.z,above=world.y-river*6.18;
         if(above<-.15)discard;
         float u=warp.x+.027*sin(v*3.8+warp.x*4.1);
         float clock=(v-time);
         float coarse=mist(vec2(u*4.9+side,clock*2.73));
         float slit=n(vec2(8.1*u+side*13.,v*.54+coarse*.24));
         float tide=n(vec2(31.8*u+coarse*1.2,clock*7.9));
         float strand=n(vec2(u*59.1,clock*8.03+side*1.14));
         float body=.4*slit+.35*coarse+.21*tide+.24*strand;
         float broken=1.-smoothstep(.56,1.,abs(warp.x)+.31*(coarse-.5));
         float air=broken*smoothstep(.39,.78,body+.069*river-.028*v-.044*side);
         float burst=exp(-sat(above*.21)*4.);
         vec3 jade=mix(vec3(.283,.532,.544),vec3(.928,.945,.817),smoothstep(.15,.77,body+.13*coarse));
         jade+=.157*smoothstep(.62,.81,strand)*tide+.137*burst;
         gl_FragColor=vec4(jade,sat(air)*riverState.x);
       }`
   })
   const thread=new T.Mesh(g,m)
   thread.renderOrder=2;thread.frustumCulled=false;group.add(thread)
   // The droplets, impact splashes and diffuse spray all depart from
   // the moving end of the falling sheet. They share one draw call.
   const l=[],b=[]
   let seed=1467
   const r=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let i=0;i<3600;i++){l.push(0,0,0);b.push(r(),r()*2-1,r(),r())}
   const dots=new T.BufferGeometry()
   dots.setAttribute('position',new T.Float32BufferAttribute(l,3))
   dots.setAttribute('speck',new T.Float32BufferAttribute(b,4))
   const material=new T.ShaderMaterial({
     uniforms:flow,depthWrite:false,transparent:true,
     vertexShader:equation+`
       attribute vec4 speck;
       uniform float screen;
       varying float alpha;
       varying float cool;
       void main(){
         float level=6.18*riverState.y,T=sqrt((22.-level)/4.905);
         float side=step(.71,speck.z)+step(.874,speck.z);
         float q=speck.w;
         bool drop=q<.462,steam=q>.934;
         float t=fract(speck.x+time*(drop?1./T:(steam?.364:1.85)));
         vec3 origin=flight(T*(drop?t:1.),speck.y,side);
         float swell=level*.076;
         float angle=speck.z*316.;
         vec2 r=vec2(sin(angle),cos(angle));
         if(drop){
           origin.xz+=r*(.34+.21*cos(speck.x*64.))*t*t;
         }else if(steam){
           origin.xz+=r*t*1.9+vec2(-t*.74,t*.31);
           origin.y+=t*(2.49+swell+1.94*speck.x);
         }else{
           float speed=.2+speck.x*1.99+swell;
           origin.xz+=(r*speed+vec2(-.59,.37))*t;
           origin.y+=t*(1.-t)*(1.62+3.4*speck.x+swell);
         }
         float size=drop?.051:steam?2.24:.063;
         vec4 pos=modelViewMatrix*vec4(origin,1.);
         alpha=riverState.x*(steam?.031:drop?.79:.72)*smoothstep(0.,.13,t)*(1.-smoothstep(.68,1.,t));
         cool=steam?.76:.96;
         gl_PointSize=clamp(screen*size*projectionMatrix[1][1]/max(.08,-pos.z)*(.27+speck.z*.41),1.,123.);
         gl_Position=projectionMatrix*pos;
       }`,
     fragmentShader:`
       varying float alpha;
       varying float cool;
       void main(){
         vec2 q=gl_PointCoord*2.-1.;
         float f=max(0.,1.-dot(q,q));
         gl_FragColor=vec4(vec3(.94,1.,.944)*cool,alpha*f*f);
       }`
   })
   const spray=new T.Points(dots,material)
   spray.renderOrder=3;spray.frustumCulled=false;group.add(spray)
   return group
 }
 let riverbed,cascade
 function update(t,dt,near,camera,hush,ride,view){
   const {x,z,span,rise=0,clearStream=0,chill=0}=view
   const k=land.ramp(254,121,span)*land.ramp(105,35,abs(x+112))*land.ramp(90,4,z)
   if(k>0){
     if(!riverbed){riverbed=makeWater();cascade=makeCascade()}
     flow.riverState.value.set(k,rise,clearStream,chill)
     flow.screen.value=view.height
   }
   if(riverbed)riverbed.visible=k>0
   if(cascade)cascade.visible=k>0&&z>-278
 }
 return {update}
}
