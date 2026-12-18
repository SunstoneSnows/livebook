// Paper and light. The wash is calculated from scene depth, height and world
// position, so clouds can pass behind a tower and in front of the next ridge.
window.ShanVision=function(T,canvas){
'use strict'
const {extra,width:sheetWidth}=ShanPlaces.scroll
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.09,3000),V=(...a)=>new T.Vector3(...a)
const hemi=new T.HemisphereLight(0xfff6e7,0x94a4ad,1.7)
const mirrorSky=new T.Color()
const colours={clear:new T.Color(0xfff7da),mist:new T.Color(0xb5e6f9),copper:new T.Color(0xff9441),
 dusk:new T.Color(0xd1bdc5),ice:new T.Color(0xbcd9ee),night:new T.Color(0x7896bb)}
const sun=new T.DirectionalLight(0xffd28c,3.45),rim=new T.DirectionalLight(0xc5e8ec,.56)
sun.position.set(-60,74,-55)
rim.position.set(70,20,44)
scene.add(sun,hemi,rim,sun.target)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;sun.shadow.mapSize.setScalar(1536)
sun.shadow.bias=-.00028;sun.shadow.normalBias=.042;sun.shadow.radius=2
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
const primaryTarget=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2),samples:4})
const primaryMirror=new T.WebGLRenderTarget(2,2),reflection=new T.PerspectiveCamera()
const ridgeTarget=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2)})
const ridgeMirror=new T.WebGLRenderTarget(2,2)
const distanceWash=new T.WebGLRenderTarget(2,2,{depthBuffer:false})
const U=value=>({value})
const fleetSize=11
const hulls=Array.from({length:fleetSize},()=>new T.Vector4())
const uniforms={
 blueHour:U(0),ferryWake:U(new T.Vector3()),
 sai:U(new T.Vector2()),seasons:U(new T.Vector4()),bian:U(0),gusu:U(0),xiao:U(0),xiaoLevel:U(0),west:U(V(-1,.134,.243).normalize()),
 beside:U(new T.Vector4()),gorge:U(new T.Vector4()),fan:U(new T.Vector4()),onFace:U(new T.Matrix3()),inlay:U(new T.Vector4()),bareInk:U(0),seaPatch:U(0),shore:U(0),cosmos:U(0),second:U(new T.Vector3()),hulls:U(hulls),survey:U(new T.Vector2()),dawn:U(new T.Vector3()),lensH:U(1),reed:U(new T.Vector3(1,0,0)),spread:U(0),ridgeWash:U(null),incline:U(0),paperInk:U(null),passing:U(-1),meet:U(new T.Vector2()),origin:U(new T.Vector2()),lake:U(0),rain:U(0),dew:U(0),springMoon:U(0),setting:U(0),macro:U(0),sunStrength:U(1),tex:U(primaryTarget.texture),depths:U(primaryTarget.depthTexture),time:U(0),aspect:U(1),delta:U(new T.Vector2()),inversePV:U(new T.Matrix4()),eye:U(V()),nearFar:U(new T.Vector2()),focus:U(V()),scale:U(50),day:U(1),air:U(0),ink:U(0),frost:U(0),grove:U(0),midnight:U(0),gust:U(40),echo:U(40),moon:U(0),snow:U(0),sunUV:U(new T.Vector2()),mirror:U(primaryMirror.texture),mirrorPV:U(new T.Matrix4())}
// A tile of split brush marks. Its channels carry the ink in the body
// of a stroke, a narrow rim left dry on the lit side, and the flecks at
// a ledge. Nothing in this tile defines a landscape or a screen position.
function bristles(){
 const sheet=document.createElement('canvas')
 const N=768
 sheet.width=sheet.height=N
 const pen=sheet.getContext('2d',{alpha:false})
 let seed=13719
 const random=()=>(seed=Math.imul(seed,16807)>>>0)/4294967296
 const rand=(a,b)=>a+(b-a)*random()
 pen.globalCompositeOperation='lighter'
 // Continue the same stroke at the tile seam, including its side hairs.
 function dab(mark,x,y,w,h){
   const x0=x-w<0?1:0,x1=x+w>N?-1:0,z0=y-h<0?1:0,z1=y+h>N?-1:0
   for(let u=x1;u<=x0;u++)for(let v=z1;v<=z0;v++){
     if(u||v){pen.save();pen.translate(u*N,v*N)}
     pen.fill(mark)
     if(u||v)pen.restore()
   }
 }
 for(let i=0;i<194;i++){
   const x=rand(0,N),y=rand(0,N),long=i<69
   const len=long?rand(56,218):rand(12,71)
   const angle=rand(-.4,.27),bend=rand(-.12,.13),size=rand(.025,.12)*len
   const hairs=long?9:4
   for(let j=0;j<hairs;j++){
     const a=angle+rand(-.058,.058),u=x+size*rand(-.75,.75)
     const b=rand(-.23,.11),e=rand(.47,1.),dx=rand(-.3,.28),width=j===0?size:rand(.34,2.3)
     const route=new Path2D()
     for(let side=-1;side<=1;side+=2)for(let m=0;m<=9;m++){
       const q=side>0?1-m/9:m/9,k=b+q*(e-b)
       const sweep=len*(a*k+bend*Math.sin(4.83*k))
       const taper=4*q*(1-q)*(.97-q*.45)
       const line=u+sweep+size*k*dx+side*width*taper*rand(.33,.84)+rand(-.41,.41)
       if(!m&&side<0)route.moveTo(line,y+len*k)
       else route.lineTo(line,y+len*k)
     }
     const strength=Math.floor(j===0?rand(17,65):rand(65,169))
     pen.fillStyle=j===1||j===4?'rgb(0,'+strength+',0)':'rgb('+strength+',0,0)'
     dab(route,x,y,len*.85+16,len*1.11)
   }
   const count=long?rand(8,33):rand(0,4)
   for(let j=0;j<count;j++){
     const ox=x+rand(-1.5,1.5)*size,oy=y+.38*(ox-x)+rand(-4,4)
     const dot=new Path2D()
     dot.ellipse(ox,oy,rand(.41,3.9),rand(.51,1.88),rand(-.49,.41),0,Math.PI*2)
     pen.fillStyle='rgb(0,0,'+Math.floor(rand(61,249))+')'
     dab(dot,x,y,size*2+6,size+9)
   }
 }
 const ink=new T.CanvasTexture(sheet)
 ink.wrapS=ink.wrapT=T.RepeatWrapping
 ink.minFilter=T.LinearMipmapLinearFilter
 return ink
}
uniforms.bristles=U(bristles())
const strokes=window.ShanLineage
if(strokes)uniforms.passages=U(strokes.texture(T))
const noise=`
 float sat(float x){return clamp(x,0.,1.);}
 float hash(vec2 k){vec3 p=fract(vec3(k.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float mist(vec2 p){float a=.55*n(p);p=mat2(1.85,.72,-.72,1.85)*p+2.;a+=.265*n(p);p*=2.22;a+=.125*n(p);return a+.06*n(p*2.7);}
 float lightness(vec3 p){return dot(p,vec3(.27,.63,.1));}
`
// A single 8.5 km triangle edge loses millimetres of depth at a grazing
// angle. Tessellate the same level plane so it stays below the liquid in
// the floating cup and does not cut through the near rim of a hull.
const river=new T.Mesh(new T.PlaneGeometry(8500,7000,64,64).rotateX(-Math.PI/2),new T.ShaderMaterial({
 uniforms,
 vertexShader:`varying vec3 spot;void main(){spot=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:noise+`
 varying vec3 spot;
 uniform mat4 mirrorPV;
 uniform vec4 seasons;
 uniform float time,air,moon,snow,frost,midnight,gust,echo,springMoon,setting,dew,lake,rain;
 uniform vec3 reed;
 uniform float seaPatch,xiao,xiaoLevel,gusu,blueHour;
 uniform vec3 ferryWake;
 uniform vec3 eye;
 uniform sampler2D mirror;
 // The virtual light is beneath the water. Distance from the line of
 // incidence and a rough, moving slope field give each lamp its own path.
 float wake(vec2 light, float rough, float spark, vec2 p){
   vec2 look=eye.xz-light;
   float reach=length(look);
   vec2 delta=p-light;
   vec2 f=look/max(.013,reach);
   float t=dot(delta,f);
   float lateral=abs(dot(delta,vec2(-f.y,f.x)));
   float center=1.65*reach/(max(.1,eye.y)+1.65);
   float w=1.4+rough*5.4;
   float fade=exp(-abs(t-center)/w)*(1.-smoothstep(reach-.04,reach+.68,t))*smoothstep(-.74,.18,t);
   float trail=exp(-lateral/max(.19,.22+rough+abs(t)*.078));
   float glint=smoothstep(.44,.78,spark*.54+.49*trail);
   return glint*glint*fade*mix(trail,.928,rough*.48);
 }
 void main(){
   vec3 dir=normalize(eye-spot);
   float dist=length(eye-spot);
   vec2 a=spot.xz;
   #ifndef OPEN_SWELL
     if(seaPatch>.5&&abs(a.x+820.)<175.&&a.y>237.&&a.y<537.)discard;
   #endif
   float t=time*.62;
   float wave=n(a*vec2(.33,2.8)+vec2(t,-t));
   float ripple=n(a*vec2(1.8,9.)+vec2(-t,t*1.42))-.5;
   float swell=n(a*vec2(.21,1.3)+vec2(-.4*t,t*1.44))-.5;
   float foam=n(a*vec2(.07,.62)+vec2(-.34*t,-.9*t));
   if(gusu>.001){
     // Cross-ripples break the long reflection down the canal.
     float s=gusu*(1.-smoothstep(46.,97.,dist));
     wave=mix(wave,n(a*vec2(2.26,.61)+vec2(-t*1.72,t)),s);
     ripple=mix(ripple,n(a*vec2(10.3,3.14)+vec2(-2.57*t,t))-.5,s);
     swell=mix(swell,n(a*vec2(1.62,.61)+vec2(-.94*t,t*.8))-.5,s);
   }
   float rainlet=0.;
   if(lake>.001){
     // Align capillary waves with the long shore, independent of the eye.
     vec2 b=mat2(.46,.888,-.888,.46)*a;
     wave=mix(wave,n(b*vec2(.61,3.76)+vec2(t,-t)),lake);
     ripple=mix(ripple,n(b*vec2(1.94,11.)+vec2(-t,t*1.47))-.5,lake);
     swell=mix(swell,n(b*vec2(.42,1.6)+vec2(-.49*t,t*1.31))-.5,lake);
     foam=mix(foam,n(b*vec2(.18,.67)+vec2(-.32*t,-.74*t)),lake);
     if(rain>.003&&dist<40.){
       // Expanding, fading double rings with independent hit times on the water.
       for(int i=0;i<2;i++){
         vec2 cell=a*1.43+float(i)*vec2(.49,.39);
         float h=hash(floor(cell)+float(i));
         vec2 delta=fract(cell)-.5-.18*(vec2(h,fract(h*33.8))-.5);
         float age=fract(time*1.34+h*93.);
         float r=length(delta)-.42*age;
         rainlet+=(1.-age)*(exp(-75.*abs(r))-.42*exp(-67.*abs(r+.048)));
       }
       rainlet*=rain*(1.-smoothstep(11.,40.,dist));
       ripple+=.39*rainlet;
     }
   }
   vec4 uv=mirrorPV*vec4(spot,1.);
   vec2 st=uv.xy/uv.w*.5+.5;
   st+=(1.-.71*xiao)*vec2((wave-.5)*.006+.014*swell,.026*swell+.014*ripple+.013*(wave-.5))*(1.3-air*.6);
   vec3 reflected=texture2D(mirror,clamp(st,.001,.999)).rgb;
   float fres=pow(1.-sat(dir.y),3.);
   vec3 haze=mix(vec3(1.,.76,.42),vec3(.24,.43,.56),moon);
   vec3 jade=mix(vec3(.042,.22,.196),vec3(.008,.026,.055),moon);
   jade=mix(jade,vec3(.30,.44,.48),snow);
   vec3 base=mix(jade,haze,sat(.19+.65*fres+.52*(foam-.5)));
   base+=vec3(.10,.105,.06)*(wave-.48+ripple*.42);
   vec3 c=mix(base,reflected,(.38+.42*fres)*(1.-air*.24));
   c=mix(c,vec3(.164,.37,.345)+vec3(.34,.34,.216)*foam,smoothstep(370.,1250.,dist)*.57*(1.-moon));
   c*=1.-smoothstep(640.,1800.,dist)*.28*(1.-smoothstep(.047,.24,lightness(reflected)));
   float shine=exp(-abs(dir.x-.22+(wave-.5)*.17)*15.);
   if(lake>.001){
     float towards=max(0.,dot(normalize(dir.xz),vec2(.993,.12)));
     float path=pow(towards,59.)*smoothstep(.13,.37,dir.y+.1)*(1.-rain);
     shine=mix(shine,path*1.07,lake);
     vec3 ink=mix(vec3(.074,.235,.223),vec3(.57,.67,.53),.13+.68*fres+.33*(foam-.5));
     vec3 wetWater=mix(ink,reflected,.58+.246*fres);
     wetWater+=vec3(.093,.127,.121)*(wave-.49+ripple*.6)+vec3(.21,.23,.20)*rainlet;
     c=mix(c,wetWater,lake);
   }
   c+=vec3(.49,.26,.096)*shine*(.5+fres)*(1.-moon);
   float glitter=smoothstep(.75,1.1,wave+.33*ripple+.47*swell+.23*shine);
   c+=vec3(1.,.82,.46)*glitter*(.21+shine*1.5)*(1.-moon*.85)*(1.-lake*rain);
   // In the winding stream the shallow bed shows through the reflected
   // canopy. Let a reflection run out into the clear bed at a frame edge.
   vec2 bend=a-vec2(-302.,139.);
   if(seasons.y>.001&&abs(bend.x)<12.&&abs(bend.y)<30.){
     float flow=seasons.y*(1.-smoothstep(8.,12.,abs(bend.x)))*(1.-smoothstep(21.,30.,abs(bend.y)));
     vec2 s=vec2(1.12,.71)*bend;
     float bed=n(4.2*s)+.46*n(s*13.)+.23*n(s*33.);
     vec2 edges=smoothstep(.0,.048,min(st,1.-st));
     float caustic=n(s*vec2(11.,23.)-.32*t)+.63*n(s*vec2(7.8,12.)+t*.47);
     vec3 stream=mix(vec3(.045,.151,.142),vec3(.31,.38,.223),smoothstep(.25,1.37,bed));
     stream+=.038*wave+.048*caustic+.086*smoothstep(1.16,1.51,caustic);
     stream=mix(stream,reflected,(.29+.53*fres)*edges.x*edges.y);
     stream+=vec3(.34,.42,.29)*glitter*.65+.062*shine;
     c=mix(c,stream,flow);
   }
   if(gusu>.001){
     vec2 lane=abs(a-vec2(1336.,8.));
     float dark=(1.-smoothstep(1.3,6.,lane.x))*(1.-smoothstep(5.,9.,lane.y));
     vec3 canal=mix(vec3(.035,.155,.151),vec3(.185,.32,.276),foam*.78+fres*.2);
     canal=mix(canal,reflected,.348+fres*.223);
     canal+=vec3(.087,.113,.094)*(wave-.46+ripple*.81)+vec3(.74,.64,.42)*glitter*.43;
     c=mix(c,canal*(1.-.46*dark),gusu);
   }
   if(xiao>.001){
     vec3 current=mix(vec3(.042,.167,.138),vec3(.29,.412,.278),foam*.69+fres*.26);
     vec3 bend=mix(current,reflected,.58+.23*fres);
     bend+=vec3(.075,.105,.083)*(wave-.5+ripple*.45)+vec3(.73,.50,.239)*glitter*.17;
     vec2 bridge=a-vec2(-109.375,243.75);
     float swellK=smoothstep(.0,5.23,xiaoLevel);
     float run=n(vec2(bridge.x*2.12,bridge.y*1.43-time*(.52+2.67*swellK)));
     run=.56*run+.44*n(vec2(bridge.x*6.43,bridge.y*5.38-time*(.55+7.53*swellK)));
     float glade=pow(max(0.,dot(normalize(dir.xz),normalize(vec2(.20,1.)))),91.);
     bend+=vec3(1.,.65,.23)*glade*(.20*run+.47*glitter+.46*smoothstep(.74,.86,wave));
     if(xiaoLevel>.03){
       float outer=(1.-smoothstep(1.,2.1,abs(abs(bridge.x)-19.65)))*smoothstep(1.48,2.7,xiaoLevel);
       float inner=(1.-smoothstep(.55,1.74,abs(abs(bridge.x)-14.46)))*smoothstep(4.71,5.21,xiaoLevel);
       float eddy=(inner+outer)*smoothstep(4.38,6.82,bridge.y)*(1.-smoothstep(6.,22.,bridge.y));
       bend=mix(bend,vec3(.39,.284,.138)*(.73+run*.51),.53*swellK);
       bend+=vec3(.771,.657,.39)*smoothstep(.48,.82,run+.24*ripple)*(.094*swellK+1.17*eddy);
     }
     c=mix(c,bend,xiao);
   }
   if(seasons.w>.001){
     // After the third day of snow there is no band of solar glitter.
     // Only the two silk lanterns in front of the pavilion break the blue.
     float rippleLight=wave+.43*ripple+.27*swell;
     vec3 silk=mix(vec3(.083,.174,.232),vec3(.485,.629,.687),fres);
     float nearPier=1.-smoothstep(4.,13.,length(a-vec2(1170.,0.)));
     float byBoat=1.-smoothstep(1.6,4.2,length(a-vec2(1168.,17.)));
     float answer=max(nearPier,byBoat);
     // Keep dark and amber reflections without painting a circle of sky around the skiff.
     vec3 mirrorInk=mix(reflected,min(reflected,silk+vec3(.036)),answer*(1.-smoothstep(.066,.2,reflected.r-reflected.b)));
     vec3 pool=mix(silk,mirrorInk,.066+.515*answer+.047*fres)+vec3(.058,.084,.106)*(rippleLight-.45);
     float thread=wake(vec2(1168.144,3.014),.68,rippleLight,a)+wake(vec2(1171.856,3.014),.68,rippleLight,a);
     pool+=vec3(.92,.32,.066)*thread*smoothstep(3.,5.,a.y);
     c=mix(c,pool,seasons.w);
   }
   if(midnight>.001){
     float speed=length(a-vec2(186.95,130.34));
     float age=gust*.994-speed*.147;
     float rough=smoothstep(.0,.71,age)*(1.-smoothstep(2.3,6.3,age));
     float slap=n(a*vec2(2.6,22.)+vec2(t*2.,t*4.71));
     float normal=wave*.56+ripple*.39+.49*slap;
     float sparks=wake(vec2(186.95,130.34),rough,normal,a);
     sparks+=.68*wake(vec2(177.,121.),rough*.41,normal,a);
     sparks+=.41*wake(vec2(173.,119.),rough*.61,normal,a);
     float pearls=smoothstep(.669,.811,slap+ripple*.38+swell*.28);
     float scatter=smoothstep(.64,.87,normal+.69*ripple)*pearls*rough;
     vec3 ink=c*vec3(.36,.44,.51)+vec3(.004,.009,.025)*foam;
     float ring=echo*7.2-length(a-vec2(174.,92.5));
     ink+=vec3(.056,.047,.03)*exp(-abs(ring)*.59)*normal;
     ink+=vec3(1.,.396,.062)*(sparks*(.21+.56*pearls)+scatter*1.56);
     ink+=vec3(.07,.116,.16)*pearls*pow(1.-sat(abs(dir.x-.172)),10.)*pow(wave,2.5);
     c=mix(c,ink,midnight);
   }
   if(dew>.001){
     float silver=pow(1.-sat(abs(dir.x-.152)),7.)*smoothstep(.43,.82,wave+.22*ripple);
     vec3 silk=vec3(.126,.237,.24)+vec3(.132,.246,.28)*fres+.08*foam;
     c=mix(c,mix(c*vec3(.52,.78,1.),silk,.28)+vec3(.62,.69,.76)*silver,dew);
   }
   if(frost>.001){
     float glint=n(vec2(a.x*.44+t*.23,a.y*15.8+t*.054));
     float glimmer=smoothstep(.023,.37,lightness(reflected));
     vec3 silk=vec3(.80,.839,.82)+.046*(glint-.63);
     vec3 ink=mix(vec3(.154,.236,.249),silk,glimmer);
     c=mix(c,mix(silk,ink,.506-.27*glint)+.079*(foam-.52),frost);
   }
   if(springMoon>.001){
     // The moon path is the set of slopes which send light to this eye.
     vec3 halfway=normalize(dir+normalize(vec3(-1.,.144-.125*setting,-.3)));
     float facets=mist(a*vec2(1.,13.)+vec2(.4,-1.3)*t)-.5;
     float ribbon=dot(halfway.xz,vec2(-.28735,.95783));
     float glint=exp(-pow(abs(ribbon+facets*.29)*15.,1.38));
     float route=exp(-pow(abs(ribbon)*3.55,1.39));
     float wavelets=smoothstep(.24,.61,n(a*vec2(10.14,2.9)+vec2(-t*.9,t*.6)));
     // A narrow reflection answers the two phrases on the water.
     // Its speed depends on pitch. Both matching thirds strike the same line.
     if(reed.y>.0){
       vec2 finger=vec2(33.5,320.5)+vec2(-.28735,.95783)*(reed.x-3.)*.94;
       float arc=distance(finger,a);
       float rim=exp(-abs(arc-1.45*reed.z)*5.);
       float trace=sin(arc*4.72-reed.z*3.72);
       float glimmer=reed.y*route*(glint*.48+.23*wavelets);
       c+=vec3(.39,.56,.68)*(glimmer*(.84+.48*trace)+rim*reed.y*.67);
     }
     c=mix(c,c*vec3(.81,1.,1.31)+vec3(.06,.17,.24)*route
         +vec3(.73,.933,1.)*glint*wavelets*route*(1.-.61*setting),springMoon);
   }
   // A transparent patch over the Fuchun riverbed shares this surface.
   #ifndef FUCHUN_SHOAL
     if(distance(eye,vec3(943.,0.,79.))<30. && distance(a,vec2(943.,79.))<3.2)discard;
   #endif
   if(blueHour>.0){
     // The same bow position drives the broken mirror and engine panning.
     vec2 rel=a-ferryWake.xy;
     vec2 heading=vec2(cos(ferryWake.z),-sin(ferryWake.z));
     float aft=-dot(rel,heading);
     float abeam=abs(dot(rel,vec2(-heading.y,heading.x)));
     float arc=abeam-max(0.,aft+7.6)*.27;
     float swellBoat=exp(-abs(arc)*1.18)*smoothstep(-8.,-3.,aft)*(1.-smoothstep(11.,42.,aft));
     float trough=exp(-abeam*.63)*smoothstep(6.,10.,aft)*(1.-smoothstep(15.,36.,aft));
     float crossSea=n(vec2(a.x*1.47-time*.42,a.y*4.1+time*.9));
     vec2 uvh=uv.xy/uv.w*.5+.5;
     float q=(.34+1.01*swellBoat+.5*trough);
     uvh.x+=.008*q*(.47*ripple+.72*swell);
     uvh.y+=q*(.129*ripple+.092*swell+.091*(crossSea-.5));
     vec3 glass=texture2D(mirror,clamp(uvh,.001,.999)).rgb;
     vec3 streak=texture2D(mirror,clamp(uvh+vec2(.001,.026)*swell,.001,.999)).rgb;
     float foamLight=smoothstep(.22,.87,foam*.58+.53*wave+.16*ripple);
     vec3 water=vec3(.002,.009,.028)+vec3(.006,.027,.051)*foamLight;
     // A lamp occupies only a few pixels in the reflection buffer.
     // Let the warm pinpricks stretch through the chop, not the whole sky.
     vec3 trace=mix(streak,glass,.69)+.23*abs(streak-glass);
     float amber=smoothstep(.02,.26,trace.r-trace.b);
     water+=trace*vec3(1.02,.951,.99)*(.345+fres*.567)*(.53+.93*wave)
            *(1.+amber*1.19);
     water+=vec3(.22,.38,.56)*(swellBoat+.73*trough)*foamLight;
     c=mix(c,water,blueHour);
   }
   gl_FragColor=vec4(c,1.);
 }`
}))
camera.layers.enable(3)
scene.add(river)
// The teaching surface moves through all five real openings. It shares
// water optics with the low river and falls away beyond the bend.
const xiaoSurface=new T.Mesh(new T.PlaneGeometry(134,156,54,48).rotateX(-Math.PI/2),new T.ShaderMaterial({
 uniforms,fragmentShader:river.material.fragmentShader,
 vertexShader:`varying vec3 spot;
 uniform float xiaoLevel;
 void main(){
   float edge=(1.-smoothstep(22.,38.,abs(position.x)))*(1.-smoothstep(46.,75.,abs(position.z)));
   spot=position+vec3(-109.375,xiaoLevel*edge-.012,243.75);
   gl_Position=projectionMatrix*viewMatrix*vec4(spot,1.);
 }`
}))
xiaoSurface.frustumCulled=false
xiaoSurface.visible=false
xiaoSurface.layers.set(3)
scene.add(xiaoSurface)
const screen=new T.Scene(),ortho=new T.Camera()
const sheet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 v;void main(){v=uv; gl_Position=vec4(position.xy,0,1.);}`,
 fragmentShader:noise+`
 varying vec2 v;
 uniform sampler2D tex,depths,paperInk,ridgeWash,bristles;
 ${strokes?.glsl||''}
 uniform float incline,spread,lensH;
 uniform vec4 seasons;
 uniform float bian,xiao;
 uniform vec2 sai;
 uniform vec3 west;
 uniform vec4 fan,gorge,beside;
 uniform vec3 second;
 uniform float shore,cosmos,seaPatch,bareInk,blueHour;
 uniform vec2 meet,origin,survey;
 uniform vec3 dawn;
 uniform mat3 onFace;
 uniform vec4 inlay;
 uniform vec4 hulls[${fleetSize}];
 uniform float passing;
 uniform mat4 inversePV;
 uniform vec3 eye,focus;
 uniform vec2 delta,nearFar,sunUV;
 uniform float time,scale,aspect,air,moon,snow,frost,grove,midnight,sunStrength,macro,rain,springMoon,setting,dew,lake;
 // Points of light are sampled on the celestial sphere. Turning the head
 // moves the sky, the sea and the skyline through the same projection.
 float sparks(vec2 uv,float count,float seed,float sharp,float gates){
   vec2 g=uv*count;
   vec2 cell=floor(g);
   float chance=hash(cell+seed);
   vec2 centre=vec2(hash(cell+1.39*seed),hash(cell-seed))*.72+.14;
   vec2 r=fract(g)-centre;
   float width=clamp(max(length(dFdx(g)),length(dFdy(g))),.008,.34);
   float size=(.46+chance*chance)*sharp+.45*width;
   float duty=smoothstep(1.-gates,1.-gates*.848,chance);
   float warm=.868+.132*cos(time*(.47+.71*chance)+seed*chance*72.);
   return exp(-dot(r,r)/(size*size))*(.09+.91*chance)*duty*warm*min(1.,sharp*3.8/width);
 }
 vec3 coastSky(vec3 ray){
   float a=atan(ray.x,ray.z);
   float y=ray.y;
   vec2 uv=vec2(a,asin(clamp(y,-.9999,.9999)));
   float bend=.259+.41*sin(a+.167);
   vec2 lane=vec2(a*.67,uv.y-bend);
   float plume=mist(lane*vec2(2.61,6.38));
   float rift=mist(lane*vec2(11.7,16.5));
   float grit=n(lane*vec2(74.,95.));
   float cloud=mist(uv*vec2(3.,10.)+vec2(.03*time,0.));
   float thin=mist(uv*vec2(6.,36.)+vec2(.059*time,.61));
   float layer=mist(uv*vec2(12.,51.)+vec2(-.11*time,1.21));
   float mistHeight=exp(-max(0.,y)*5.);
   vec3 dir=normalize(vec3(-.204,.106,1.));
   float radius=length(ray-dir);
   float aura=exp(-radius*5.);
   float sun=1.-smoothstep(.044,.046,radius);
   float filament=smoothstep(.35,.763,cloud*.36+thin*.47+layer*.21);
   float dark=smoothstep(.0,.56,cosmos);
   vec3 copper=mix(vec3(.181,.301,.352),vec3(.954,.684,.406),mistHeight);
   vec3 air=mix(vec3(.224,.458,.568),vec3(.94,.832,.612),mistHeight);
   vec3 day=mix(air,copper,dark);
   vec3 steam=mix(vec3(.161,.279,.326),vec3(1.,.83,.609),sat(.92*cloud+.44*mistHeight));
   day=mix(day,steam,filament*.68);
   day+=vec3(.48,.342,.187)*aura*(1.-.73*filament);
   day=mix(day,vec3(1.,.972,.767),sun*(1.-.45*filament));
   vec3 night=mix(vec3(.033,.074,.146),vec3(.314,.47,.551),mistHeight);
   float arc=exp(-abs(lane.y+.194*(plume-.52))*5.6);
   float scatter=sat(.61*plume+.516*rift+.194*grit-.175);
   float dust=arc*scatter*scatter;
   night+=mix(vec3(.284,.529,.609),vec3(.775,.677,.534),smoothstep(.33,.7,rift))*dust;
   float shine=sparks(uv,26.,191.3,.025,.21)+sparks(uv,86.,8.76,.043,.36)*(.21+.44*arc)
              +sparks(uv,179.,286.2,.037,.39)*(.18+.49*dust);
   night+=vec3(.93,.933,.891)*shine*(.61+.76*arc)*smoothstep(-.006,.103,y);
   night+=vec3(.27,.328,.446)*exp(-radius*12.);
   float orb=1.-smoothstep(.026,.027,radius);
   night=mix(night,vec3(.996,.998,.883),orb);
   return mix(day,night,smoothstep(.36,.955,cosmos));
 }
 float depthAt(vec2 p){
   float z=texture2D(depths,p).r;
   return nearFar.x*nearFar.y/(nearFar.y*(1.-z)+nearFar.x*z);
 }
 vec3 inkAt(vec2 p){return sqrt(max(vec3(.0),texture2D(tex,p).rgb));}
 // An occluder must be in front of the tangent plane and close to the
 // surface in world space. Two silhouettes a valley apart cast no stain.
 float tuck(vec2 coord,vec3 p,vec3 normal,float span2){
   vec4 q=inversePV*vec4(coord*2.-1.,texture2D(depths,coord).r*2.-1.,1.);
   vec3 r=q.xyz/q.w-p;
   float r2=max(.00000001,dot(r,r));
   return max(0.,dot(normal,r)*inversesqrt(r2)-.145)*(1.-smoothstep(.06,1.,r2/span2));
 }
 float region(float a,float b,float x){return smoothstep(a-126.,a+126.,x)*(1.-smoothstep(b-126.,b+126.,x));}
 // A thin bank of haze lit from within. Measure the distance to the
 // actual view segment so a post or a visitor can cut off the glow.
 float lantern(vec3 ray,float reach,vec3 center,float radius){
   vec3 v=center-eye;
   float r=length(v-ray*clamp(dot(v,ray),0.,reach))/radius;
   return exp(-r*1.72)+.063*exp(-r*.41);
 }
 // Two sheets of cloud over the pasture. Close to the horizon each
 // remote fold flattens into a single luminous filament.
 vec3 grassSky(vec3 ray){
   float h=max(.025,ray.y);
   vec2 track=eye.xz+ray.xz*(114.-eye.y)/h;
   vec2 drift=vec2(4.3,-1.9)*time;
   vec2 lo=(track-drift)*vec2(.0058,.014);
   vec2 hi=(2.25*track-drift*.58)*vec2(.003,.013);
   float lower=mist(lo+mist(.67*lo));
   float edge=mist(lo*3.11+.42*lower);
   float upper=mist(hi+.72*lower);
   float lit=smoothstep(.035,.37,h);
   vec3 vault=mix(vec3(.879,.925,.833),vec3(.145,.474,.635),pow(sat(h*1.63),.69));
   vault=mix(vault,vec3(.944,.958,.903),.48*smoothstep(.46,.72,upper)*lit);
   float curl=lower+.203*(edge-.5);
   float roll=smoothstep(.47,.63,curl)*smoothstep(.054,.21,h);
   vec3 cloud=mix(vec3(.716,.822,.859),vec3(1.,.983,.869),smoothstep(.52,.695,curl));
   return mix(vault,cloud,roll*.89);
 }
 void main(){
   vec2 l=vec2(delta.x,0.),h=vec2(0.,delta.y);
   float z=texture2D(depths,v).r;
   float d=depthAt(v);
   vec4 pos=inversePV*vec4(v*2.-1.,z*2.-1.,1.);
   vec3 p=pos.xyz/pos.w;
   vec3 ray=normalize(p-eye);
   vec3 rgb=inkAt(v);
   float w=lightness(rgb);
   float low=depthAt(v-l),high=depthAt(v+h),up=depthAt(v-h),right=depthAt(v+l);
   vec3 a=inkAt(v-l),b=inkAt(v+l),c=inkAt(v+h),e=inkAt(v-h);
   float border=max(max(low-d,high-d),max(up-d,right-d));
   float mark=smoothstep(.005,.048,border/d);
   float drawn=smoothstep(.04,.41,lightness(abs(a-b)+abs(c-e)));
   // At arm's length use planes of light and one-sided ink accents.
   // A depth discontinuity alone cannot tell an eave from a sunlit wall.
   // The four existing neighbours give both the direction of light across
   // the relief and the local value of the face under the brush.
   float full=smoothstep(330.,clamp(${sheetWidth}./aspect,625.,1550.),scale);
   float patina=mist(p.xz*.112+p.y*vec2(.11,.03));
   // A paired depth difference cancels a continuous slope. A return the
   // size of a tile, cornice or parapet reads as a short brushstroke;
   // a whole mountain breaking the horizon keeps its broader contour.
   // Measured in scene units per pixel, independent of place or era.
   float offset=length(eye-focus);
   float stepSize=max(.01,d*scale*delta.y/max(.1,offset));
   vec2 breaks=abs(vec2(low+right,up+high)-2.*d);
   float sectionBreak=max(breaks.x,breaks.y);
   float joint=smoothstep(.09,1.34,sectionBreak/stepSize);
   float planeInk=full*(1.-smoothstep(59.,177.,sectionBreak))*max(joint,drawn);
   vec3 adjacent=(a+b+c+e)*.25;
   float fall=lightness(.72*c+.28*b)-w;
   float underTile=smoothstep(.008,.27,fall)*(.47+.53*smoothstep(.19,.78,patina));
   float upperLip=smoothstep(.046,.34,w-lightness(.72*e+.28*a));
   // Preserve the facet colour. No extra averaging or atmospheric veil.
   rgb=mix(rgb,adjacent,.245*drawn);
   mark*=mix(1.,.44*underTile,planeInk);
   drawn*=mix(1.,.12+.62*underTile,planeInk);
   rgb+=vec3(-.012,.002,.012);
   rgb*=1.-(.08+.18*air)*drawn-(.21+.26*air)*mark;
   rgb=pow(max(vec3(0.),rgb),vec3(1.08));
   rgb+=vec3(.015,.027,.031);
   vec3 rawSea=rgb;
   float grass=seasons.x,bloom=seasons.y,dusk=seasons.z,ice=seasons.w;
   float season=sat(grass+bloom+dusk+ice);
   float x=mix(p.x,focus.x,smoothstep(1.,1.6,d/max(20.,scale))*0.29*(1.-air));
   float early=1.-smoothstep(-930.,-515.,x);
   float bronze=region(-1350.,-680.,x);
   float stone=region(-958.,-620.,x);
   float song=region(250.,741.,x);
   float wash=region(663.,1320.,x);
   float su=(1.-smoothstep(.35,1.,length((focus.xz-vec2(1336.,8.))/vec2(98.,82.))))*(1.-smoothstep(38.,192.,scale));
   float modern=(1.-su)*smoothstep(1339.,${1545+extra}.,x);
   float y=lightness(rgb);
   vec3 pigment=mix(vec3(.23,.09,.03),vec3(1.,.77,.45),y+patina*.14-.08);
   pigment=mix(pigment,vec3(.12,.45,.39)*(.62+y),bronze*smoothstep(.45,.78,patina)*(.24+.76*smoothstep(.2,3.,abs(p.y))));
   float forest=(1.-smoothstep(.38,1.,length((focus.xz-vec2(-1312.5,-50.))/vec2(53.,48.))))*(1.-smoothstep(24.,138.,scale));
   rgb=mix(rgb,pigment,early*(.58+.25*air)*(1.-.945*forest));
   rgb=mix(rgb,rgb*vec3(.971,1.039,1.075)+vec3(0.,.016,.02),forest);
   rgb=mix(rgb,vec3(.1,.13,.15)+vec3(.92,.81,.69)*floor(y*9.)/9.,stone*(.28+.43*air));
   rgb=mix(rgb,vec3(.015,.068,.088)+vec3(.97,.92,.81)*y,.50*song+.80*wash);
   // Keep the colours of peach petals, snow, lanterns and the embers
   // through the era-wide washes. A pale silk wash remains on the hills.
   rgb=mix(rgb,rawSea,.87*ice+.61*dusk);
   // Register the cut to the relief. Preserve half-tones in the trees
   // and plaster as the eye descends from the skyline to the street.
   float strokes=(patina-.5)*.56+air*.28*(drawn-mark);
   float impression=modern*mix(.21,.82,air);
   vec3 printInk=mix(vec3(.056,.112,.133),vec3(.954,.925,.812),smoothstep(.16,.81,y+strokes*.12));
   rgb=mix(rgb,printInk,impression);
   // The orange grove catches warm light. Keep the wet mist of the
   // bamboo grove (uniform grove) in its own valley.
   float orchard=(1.-smoothstep(.38,1.,length((focus.xz-vec2(1870.,184.))/vec2(82.,58.))))*(1.-smoothstep(62.,167.,scale));
   vec3 peel=rawSea*vec3(1.049,1.035,.98)+vec3(.061,.063,.039);
   peel=mix(peel,vec3(.78,.823,.783),.33*smoothstep(26.,85.,d-scale*.76));
   rgb=mix(rgb,peel,orchard*.86);
   vec3 washSu=rawSea*vec3(.975,1.,1.06)+vec3(.027,.021,.027);
   washSu=mix(washSu,vec3(.752,.83,.812),.15*smoothstep(27.,96.,d));
   rgb=mix(rgb,washSu,su*.93);
   float han=region(-881.,-556.,x);
   // In the same span of time, wetland and dry pass have different
   // atmospheres. Run a cool wash obliquely across the reed beds.
   float southernHan=region(-926.,-529.,p.x)*smoothstep(-22.,103.,p.z+.24*(p.x+696.)+47.*(patina-.5));
   float wei=region(-539.,-158.,x);
   float seal=1.-smoothstep(-1370.,-1145.,x);
   float tang=region(-206.,245.,x);
   float lateYuan=region(651.,976.,x);
   float ming=region(921.,1393.,x);
   float earth=smoothstep(.19,.89,air)*(1.-moon);
   float waterplane=1.-smoothstep(.08,.55,abs(p.y));
   float warmth=1.-.65*song-.76*wash-.88*modern;
   // Ochre slip, bronze patina, a band of sand and ink on silk.
   float copper=region(-1284.,-937.,x);
   float fleck=n(p.xz*vec2(.41,.77)+.018*p.y);
   float dark=smoothstep(.07,.27,y)*(1.-smoothstep(.53,.81,y));
   vec3 rust=mix(vec3(.162,.071,.043),vec3(1.12,.67,.448),smoothstep(.03,.91,y+.128*fleck));
   rust=mix(rust,vec3(1.,.909,.703),smoothstep(.43,.86,y));
   rgb=mix(rgb,rust,seal*earth*.77);
   vec3 verdigris=mix(vec3(.019,.103,.119),vec3(.468,.731,.603),sat(y*1.41));
   verdigris=mix(verdigris,vec3(.94,.77,.493),smoothstep(.65,.85,y+patina*.12));
   rgb=mix(rgb,verdigris,earth*copper*(.841-.19*waterplane));
   vec3 rock=mix(vec3(.244,.101,.052),vec3(1.,.8,.524),sat(y*1.21));
   rgb=mix(rgb,rock,han*earth*.46);
   rgb=mix(rgb,vec3(.194,.143,.136)+vec3(.939,.918,.785)*y,.383*wei*earth);
   // The red of a roof and the mineral blue of a peak share the light.
   float ridge=smoothstep(12.,68.,p.y);
   float peak=region(-283.,598.,x);
   float azure=peak*ridge*earth;
   vec3 mineral=mix(vec3(.014,.132,.197),vec3(.136,.663,.593),smoothstep(.076,.683,y));
   mineral=mix(mineral,vec3(.824,.867,.728),smoothstep(.541,.898,y));
   rgb=mix(rgb,mineral,azure*.70);
   rgb=mix(rgb,mix(vec3(.126,.244,.258),vec3(1.07,.987,.819),smoothstep(.01,.913,y)),earth*lateYuan*.68);
   rgb=mix(rgb,mix(vec3(.226,.12,.09),vec3(1.,.856,.64),sat(y*.94)),ming*earth*.22*(1.-ridge));
   rgb=mix(rgb,mix(vec3(.038,.132,.153),vec3(1.,.976,.866),smoothstep(.045,.815,y)),modern*earth*.34);
   // At a distance the same land is worked with different materials.
   // Register the fine lines to the hillside so they stay on the slopes
   // while a hand pans the paper. Their density wanes at walking height.
   float surveyScale=smoothstep(38.,166.,scale)*(1.-smoothstep(392.,1030.,scale))*(1.-moon);
   if(surveyScale>.002&&z<.999999){
     float grain=n(p.xz*vec2(.61,.39)+p.y*.08);
     float height=p.y+1.9*(grain-.5);
     float washOut=1.-smoothstep(.89,1.27,d/max(1.,scale));
     float grainInk=clamp((1.-y)*.75+.23,.0,1.);
     float tone=sat(lightness(rgb)*.77+y*.245);
     // Slip, rubbed with a finger, and a dark line of earth at its edge.
     float stepped=floor(7.*sat(tone+.067*(grain-.5))+.55)/7.;
     vec3 slip=mix(vec3(.249,.086,.058),vec3(.972,.716,.439),stepped);
     slip=mix(slip,vec3(1.,.906,.733),smoothstep(.61,.86,stepped));
     slip*=1.-.41*mark-.19*drawn;
     rgb=mix(rgb,slip,surveyScale*seal*.68);
     vec3 patinated=mix(vec3(.034,.117,.161),vec3(.493,.837,.74),sat(tone*1.36));
     patinated+=vec3(.49,.265,.059)*smoothstep(.546,.88,tone+.129*patina);
     rgb=mix(rgb,patinated,copper*surveyScale*(.52+.164*grain));
     // Light caught by individual horizontal cuts in a stone rubbing.
     float phase=height*1.47+p.z*.499+.63*p.x+.487*sin(.19*p.x)+patina*2.;
     float groove=smoothstep(.14,.96,sin(phase))*smoothstep(.29,.68,grain);
     float cut=smoothstep(.25,.71,tone+.139*groove-.11*drawn);
     vec3 rubbing=mix(vec3(.235,.171,.132),vec3(.89,.761,.56),.23*tone+.77*cut);
     rubbing=mix(rubbing,vec3(.978,.887,.706),smoothstep(.58,.94,tone+groove*.154));
     rubbing+=.097*(groove-.5);
     rgb=mix(rgb,rubbing,han*surveyScale*(.63+.18*washOut));
     // Fine red contours over muted greens around the Wuling village.
     vec3 mistGreen=mix(vec3(.064,.18,.166),vec3(.726,.77,.527),sat(tone*1.21));
     mistGreen=mix(mistGreen,vec3(.985,.927,.775),smoothstep(.56,.836,tone));
     mistGreen*=1.-.18*mark;
     rgb=mix(rgb,mistGreen,wei*surveyScale*.56);
     rgb=mix(rgb,vec3(.392,.201,.126),drawn*wei*surveyScale*.19);
     // A veined mineral blue bends into a silk wash, then dry, split
     // brush lines accumulate towards the edges of the later hills.
     float run=smoothstep(.65,.88,patina+.18*grain);
     rgb+=vec3(.091,.056,.009)*run*peak*surveyScale*ridge;
     float trace=smoothstep(.26,.81,sin(.55*p.x+.14*p.z+.54*height+5.*patina));
     float broken=trace*smoothstep(.33,.61,grain)*grainInk;
     rgb=mix(rgb,rgb*vec3(.79,.83,.87),broken*lateYuan*surveyScale);
     rgb=mix(rgb,vec3(.098,.162,.161),(.25*mark+.12*broken)*ming*surveyScale);
   }
   float lakeLight=smoothstep(.04,.94,y+.076*patina);
   vec3 lakeColour=mix(vec3(.065,.208,.224),vec3(.923,.939,.752),lakeLight);
   lakeColour+=vec3(-.087,.068,.043)*waterplane;
   rgb=mix(rgb,lakeColour,.79*southernHan*earth);
   float sunD=length((v-sunUV)*vec2(aspect,1.))/lensH;
   // On upright leaves the same angular halo once engulfed most of the
   // skyline. Preserve the silhouettes of the gate, sand ridge, and tower.
   float narrow=1.-smoothstep(.5,1.38,aspect);
   float midscale=smoothstep(45.,152.,scale)*(1.-smoothstep(283.,620.,scale));
   float diffuse=narrow*midscale;
   float climate=midscale*(1.-moon);
   float halo=exp(-sunD*(4.8+2.*diffuse))*(1.-.313*diffuse)*(1.-.60*rain);
   halo*=(1.-season)*(1.-smoothstep(.0,.62,sai.x));
   halo*=1.-climate*(.29*seal+.785*copper+.72*han+.48*wei+.41*song+.62*lateYuan+.78*ming+.675*modern);
   float stripe=mist(vec2(ray.x*3.+time*.006+focus.x*.00045,ray.y*19.-time*.002));
   vec3 paper=vec3(.997,.949,.803);
   vec3 fog=mix(vec3(.79,.875,.853),vec3(1.,.837,.592),warmth);
   fog=mix(fog,paper,halo*.74+stripe*.39);
   fog=mix(fog,vec3(.924,.966,.908),sat(.37+.61*song+.59*modern)*earth*.81);
   fog=mix(fog,mix(vec3(.589,.687,.692),vec3(.919,.792,.61),stripe*.73),climate*copper*.75);
   fog=mix(fog,vec3(.867,.671,.47)+.12*stripe,climate*han*.69);
   fog=mix(fog,vec3(.653,.801,.749)+.129*stripe,climate*wei*.73);
   fog=mix(fog,vec3(.843,.896,.864)+.082*stripe,climate*ming*.83);
   fog=mix(fog,vec3(.724,.859,.821)+.09*stripe,southernHan*climate*.84);
   fog=mix(fog,vec3(.174,.282,.378),moon);
   vec3 sky=mix(fog,mix(vec3(.36,.65,.74),vec3(.026,.067,.158),moon),sat(ray.y*1.05+.13-.13*stripe));
   sky+=vec3(1.,.62,.24)*(halo*.23+.16*(stripe-.5))*(1.-moon);
   // Change the air behind, between, and in front of successive ridges.
   // The full sheet retains its paper white. These fields grow in the
   // approach to each landscape, even if no work or verse is selected.
   float westD=length(ray-west);
   float ember=exp(-3.2*westD);
   if(grass+bloom>.001){
     vec3 airNorth=vec3(.71,.816,.807)+.12*stripe;
     vec3 springAir=mix(vec3(.665,.818,.806),vec3(1.,.946,.819),stripe);
     fog=mix(fog,airNorth,grass);
     sky=mix(sky,grassSky(ray),grass);
     fog=mix(fog,springAir,bloom);
     sky=mix(sky,mix(springAir,vec3(.475,.755,.779),smoothstep(-.03,.55,ray.y)),bloom);
   }
   if(dusk>.001){
     // The westward light is fixed in the world. Look back into it
     // from the bridge or see its last warmth along the road.
     float cloud=mist(vec2(5.*ray.z+.011*time+stripe*.51,38.*ray.y+ray.x-.004*time));
     float band=smoothstep(.33,.72,cloud+.21*(stripe-.5));
     vec3 shell=mix(vec3(1.,.765,.523),vec3(.91,.509,.349),smoothstep(.04,.31,ray.y+.066*band));
     shell=mix(shell,vec3(.289,.334,.455),smoothstep(.163,.599,ray.y+.102*band));
     shell+=vec3(.143,.202,.183)*ember+vec3(.122,.138,.142)*(stripe-band);
     sky=mix(sky,shell,dusk);
     fog=mix(fog,mix(vec3(.876,.566,.414),shell,.21+.16*stripe),dusk);
     vec3 sienna=mix(vec3(.122,.097,.146),vec3(.977,.647,.338),smoothstep(.08,.89,y));
     rgb=mix(rgb,sienna,dusk*(.37+.23*patina));
   }
   if(ice>.001){
     float plume=mist(vec2(ray.x*4.3-.007*time+ray.z*.46,ray.y*14.+stripe*.63));
     vec3 milk=vec3(.772,.86,.903)+.09*(plume-.48);
     vec3 blue=mix(milk,vec3(.087,.184,.301),smoothstep(-.055,.49,ray.y+.053*(stripe-.47)));
     fog=mix(fog,milk,ice);
     sky=mix(sky,blue,ice);
   }

   // Light pools at the foot of the mountains. The point behind each
   // fragment determines how much of the distant wash remains.
   float rel=(d-offset)/max(1.,scale);
   float away=max(0.,d-offset*mix(.54,.993,air));
   float aerial=1.-exp(-away/(161.+.85*scale));
   float veil=mist(vec2(p.x*.012+time*.007,p.z*.018+p.y*.036));
   float vapour=sat(1.16-abs(p.y-8.-veil*14.)*.049)*smoothstep(-.07,.94,rel);
   float uplift=smoothstep(245.,493.,scale)*(1.-smoothstep(491.,972.,scale));
   float boundary=smoothstep(.66,.93,v.y)*(.37+.88*stripe);
   float opacity=sat(smoothstep(190.,900.,scale)*smoothstep(.63,.94,v.y)*.63+aerial*.88+vapour*(.06+.55*veil)+.019*stripe*air+boundary*uplift*.31);
   // Long, level banks of vapour connect mountain groups. Their altitude
   // stays in landscape space when a viewer turns, approaches or folds.
   if(air>.005&&moon<.96){
     float recede=smoothstep(.044,.481,rel);
     float folded=mist(vec2(p.x*.0056+time*.012,p.z*.0087+time*.008));
     float vertical=p.y+32.*(folded-.44)+16.*(veil-.36);
     float fogbank=exp(-abs(vertical-43.-33.*(veil-.5))*.045);
     fogbank*=1.-.79*smoothstep(250.,1090.,scale);
     float grainy=smoothstep(.351,.641,folded+.094*stripe);
     opacity=sat(opacity+recede*air*(.035+fogbank*(.18+.32*grainy))*(1.-moon));
   }
   float screenSky=smoothstep(.47,.81,v.y);
   float narrowValley=diffuse*screenSky;
   opacity*=1.-(.095+.135*seal+.148*wei+.24*han+.09*ming)*narrowValley;
   fog*=1.-.109*narrowValley;
   vec3 distant=mix(vec3(.32,.526,.556),vec3(.081,.156,.243),moon);
   distant=mix(distant,vec3(.421,.267,.274)+vec3(.243,.096,.028)*ember,dusk);
   distant=mix(distant,vec3(.198,.319,.41),ice);
   rgb=mix(rgb,distant,sat(aerial*1.97)*(1.-opacity)*.86);
   // Across adjacent eras, horizontal river mist makes the far shore
   // recede before recognisably modern forms meet a premodern street.
   float cutoff=smoothstep(1335.,1460.,p.x)*(1.-smoothstep(1328.,1445.,focus.x));
   float inland=smoothstep(96.,225.,abs(p.x-focus.x));
   opacity=mix(opacity,1.,cutoff*inland*(1.-smoothstep(73.,225.,scale)));
   // Separate the planes of the scroll with low moving vapour. As the
   // eye drops, the neighbouring settings recede before the local one.
   float descent=smoothstep(30.,115.,scale)*(1.-smoothstep(278.,512.,scale));
   float divide=smoothstep(65.,160.,length((p.xz-focus.xz)*vec2(.89,1.15))+31.*(veil-.5));
   float curlLow=1.-smoothstep(9.,58.,p.y-28.*(veil-.5));
   float layer=mist(vec2(p.x*.009+time*.025,p.z*.038+.29*veil));
   opacity=mix(opacity,1.,descent*divide*curlLow*(.21+.53*smoothstep(.29,.81,layer)));

   // Rising ground between distant settings hides the neighbouring
   // lowlands. As the observer turns, peaks remain visible over the
   // divide, while buildings on the far side dissolve into the air.
   float localView=(1.-smoothstep(75.,183.,scale))*(1.-shore)*(1.-springMoon);
   float distantLand=smoothstep(90.,184.,length((p.xz-focus.xz)*vec2(1.,.86))+22.*(veil-.5));
   float wallMist=(1.-smoothstep(29.,81.,p.y-19.*(veil-.49)));
   float frontier=smoothstep(-590.,-543.,focus.x)*(1.-smoothstep(-362.,-291.,focus.x));
   float gate=frontier*(1.-smoothstep(-602.,-519.,p.x))*(1.-smoothstep(-48.,-9.,focus.z));
   opacity=mix(opacity,1.,localView*wallMist*max(gate,.53*distantLand));
   // A thin band of mist settles between the near plain and a
   // second terrace. Preserve the life on that terrace at era scale.
   float prospect=smoothstep(91.,173.,scale)*(1.-smoothstep(281.,482.,scale));
   float lowland=(1.-smoothstep(24.,79.,p.y))*smoothstep(.012,2.,p.y);
   float clearing=smoothstep(.17,.52,rel)*(1.-smoothstep(.67,1.22,rel));
   opacity*=1.-prospect*lowland*clearing*(.47+.20*smoothstep(.23,.68,veil));
   float gap=smoothstep(77.,226.,abs(p.x-focus.x));
   float frontierHaze=1.-smoothstep(266.,488.,scale);
   float passWall=smoothstep(-1020.,-940.,p.x)*(1.-smoothstep(-631.,-575.,p.x));
   float westGaze=1.-smoothstep(-988.,-902.,focus.x);
   opacity=mix(opacity,1.,passWall*westGaze*frontierHaze*wallMist*gap);
   float backbone=smoothstep(23.,182.,p.y)*(1.-smoothstep(-300.,-110.,p.z));
   opacity*=1.-.74*backbone*smoothstep(276.,1410.,scale);
   // Keep the distant mountains of the scroll outside the city plain.
   float plainEdge=max(abs(p.x+109.375),abs(p.z-243.75));
   // Mist belongs to the plain. A camera climbing away from it must
   // still see the same bridge, not a white wall at a fixed eye distance.
   float plainDist=min(d,plainEdge+24.);
   float plain=xiao*max(smoothstep(66.,109.,plainDist)*smoothstep(1.5,16.,p.y),
       smoothstep(65.,80.,plainEdge)*smoothstep(4.,12.,p.y));
   float town=max(plain,bian*smoothstep(86.,174.,d)*smoothstep(8.,39.,p.y));
   if(xiao>.001){
     float wisp=mist(vec2(ray.x*3.4+time*.003,ray.y*12.2+ray.z*.4));
     vec3 clearSky=mix(vec3(.987,.894,.714),vec3(.227,.48,.513),smoothstep(-.03,.46,ray.y+.11*(wisp-.52)));
     sky=mix(sky,clearSky,xiao);
     fog=mix(fog,vec3(.859,.83,.669),xiao);
     float shoreMist=smoothstep(51.,120.,plainDist+10.*veil);
     opacity=mix(opacity,.97,xiao*shoreMist);
     opacity*=1.-xiao*.59*(1.-smoothstep(41.,84.,plainDist));
   }
   if(su>.001){
     float edge=length(p.xz-vec2(1336.,8.));
     float vapour=mist(ray.xz*2.64+vec2(time*.004,ray.y*9.1));
     float field=smoothstep(36.,88.,edge+8.*(veil-.4));
     vec3 silkSky=mix(vec3(.955,.888,.758),vec3(.46,.658,.711),smoothstep(-.067,.48,ray.y+.19*(vapour-.6)));
     sky=mix(sky,silkSky,su);
     fog=mix(fog,vec3(.894,.846,.731),su);
     opacity=mix(opacity,clamp(opacity*.32+field*.94+.186*smoothstep(8.,43.,d),.0,1.),su);
     town=max(town,su*smoothstep(47.,86.,edge)*smoothstep(5.,22.,p.y));
   }
   opacity=mix(opacity,1.,town);
   opacity*=1.-.44*grass*(1.-smoothstep(57.,139.,d));
   float ridgeMist=smoothstep(38.,142.,d+veil*31.-18.);
   opacity=mix(opacity,1.,ridgeMist*(.31*bloom+.28*dusk));
   if(ice>.001){
     float bank=mist(vec2(p.x*.016+p.z*.023+.015*time,p.y*.148+.42*veil));
     float rime=smoothstep(12.,118.,d-.86*offset+13.*(bank-.5));
     float along=smoothstep(8.,57.,d-.46*offset);
     float nearWater=1.-smoothstep(.04,.67,abs(p.y));
     float white=rime*(.75+.21*bank)+along*nearWater*(.354+.11*stripe);
     opacity=mix(opacity,sat(.11*opacity+white),ice);
   }
   rgb=mix(rgb,fog,opacity*(1.-shore*.546*(1.-smoothstep(74.,151.,d))));
   float fade=max(smoothstep(.35,1.,d/nearFar.y),smoothstep(800.,1420.,abs(p.z)));
   float rimAir=smoothstep(181.,279.,-p.z)*(1.-smoothstep(105.,252.,scale));
   fade=max(fade,rimAir*smoothstep(.25,1.0,rel));
   fade=max(fade,town);
   // At the courtyard the distant painted folds recede behind the eaves.
   // A clear opening in the tree and a flower below it share the blue.
   float court=(1.-smoothstep(10.,31.,length(focus.xz-vec2(1522.,-56.))))*(1.-smoothstep(34.,95.,scale));
   if(court>.001){
     float blue=smoothstep(-.07,.58,ray.y);
     vec3 day=mix(vec3(.92,.879,.724),vec3(.251,.586,.819),pow(blue,.61));
     day+=vec3(.09,.082,.067)*(stripe-.49);
     sky=mix(sky,day,court);
     float haze=smoothstep(14.,44.,length(p.xz-vec2(1522.,-56.))+.55*(veil-.46));
     rgb=mix(rgb,day,court*haze*(.92+.08*blue));
     rgb+=court*(1.-haze)*vec3(.022,.019,.015);
   }
   rgb=mix(rgb,sky,z>=.9999999?1.:fade);
   float celestial=1.-sat(earth*(1.-sat(tang+.86*han+.73*seal))+.83*earth*modern);
   float disc=(1.-smoothstep(.034,.036,sunD))*smoothstep(.41,.84,rel)*(1.-smoothstep(330.,780.,scale))*celestial*sunStrength;
   // Only sky or the distant, dissolved rim can carry a disk. The halo
   // can spill over an occluding cliff but the disk cannot pass through it.
   disc*=max(step(.9999999,z),fade*smoothstep(.87,.993,opacity));
   // Let the paper sun go behind the clouds before the westward sun
   // of the road can appear, or the lake settles under a snow sky.
   disc*=(1.-smoothstep(.0,.34,sai.x))*(1.-season)*(1.-smoothstep(.03,.42,dusk+ice));
   rgb=mix(rgb,mix(vec3(1.,.976,.769),vec3(.928,.988,1.),moon),disc);
   if(setting*springMoon>.01){
     float low=exp(-abs(ray.y-.014+.016*(stripe-.5))*12.);
     float opaque=smoothstep(10.,88.,d)*setting*springMoon*low;
     vec3 tint=mix(vec3(.17,.235,.31),vec3(.658,.573,.51),halo*.84);
     rgb=mix(rgb,tint,opaque*(.53+.27*stripe));
   }
   rgb+=vec3(1.,.59,.20)*halo*(.11+.09*warmth)*(1.-moon);
   if(dusk>.001){
     float corona=exp(-westD*8.)+.21*ember;
     float solar=1.-smoothstep(.038,.041,westD);
     float open=max(step(.9999999,z),fade*smoothstep(.85,.99,opacity));
     rgb+=dusk*vec3(.184,.069,.009)*corona*smoothstep(4.,73.,d);
     rgb=mix(rgb,vec3(1.,.96,.754),solar*dusk*smoothstep(.42,.8,dusk)*open);
   }
   if(midnight>.001){
     float ember=max(0.,rgb.r-rgb.g-.087);
     float edge=exp(-sunD*7.5);
     vec3 airlight=vec3(.31,.431,.522)*(.122+.175*stripe)*edge;
     vec3 cool=rgb*vec3(.91,.978,1.015)+vec3(.011,.015,.027);
     cool+=vec3(1.,.438,.12)*ember*.88;
     float distantBank=smoothstep(71.,154.,d);
     cool=mix(cool,vec3(.117,.197,.288)+stripe*.05,distantBank*(1.-disc)*.67);
     rgb=mix(rgb,cool+airlight,midnight);
   }
   if(dew>.001){
     // Shallow banks of vapour part and re-form between the two shores.
     float distanceWash=smoothstep(6.,64.,d);
     float filaments=mist(vec2(p.x*.066-time*.037,p.z*.044+p.y*.27));
     float gauze=exp(-abs(p.y-1.03+(filaments-.5)*1.87)*.59)
       *smoothstep(2.6,13.,d)*smoothstep(.24,.86,filaments);
     vec3 greenInk=mix(rgb*vec3(.75,.92,1.17),vec3(.714,.862,.886)*lightness(rgb),.27);
     vec3 skywash=mix(vec3(.59,.716,.736),vec3(.984,.866,.705),min(1.,.085+.85*halo));
     greenInk+=vec3(.025,.049,.078)+.061*stripe;
     greenInk=mix(greenInk,skywash,sat(distanceWash*.796+gauze*.84)*(1.-.83*disc));
     rgb=mix(rgb,greenInk,dew);
   }
   if(gorge.x>.001){
     // Mist suspended above the actual river follows the camera ray up
     // to the first opaque surface, including a moving hull or a fall.
     float riverY=gorge.z*6.18;
     float stream=gorge.y,storm=gorge.z,frostAir=gorge.w;
     vec3 ice=vec3(.731,.813,.866),lowMist=mix(vec3(.967,.83,.659),ice,.29+.68*frostAir);
     vec3 washLight=mix(vec3(.873,.806,.693),vec3(.617,.71,.741),storm+.83*frostAir);
     float film=0.,beam=0.;
     for(int i=0;i<6;i++){
       float stepN=(float(i)+.57)/6.;
       float stride=min(108.,d)*stepN*stepN;
       vec3 a=eye+ray*stride;
       float h=a.y-riverY;
       float run=n(vec2(.077*a.x-.008*time,.039*a.z-.047*time));
       float mass=n(vec2(.117*a.x+.24*run,.089*a.z+.61*run+.016*time));
       float strip=exp(-abs(h-1.52-(run-.5)*5.)*.57);
       film+=strip*smoothstep(.17,.84,mass)*stepN;
       float slot=a.z+.74*a.x+.62*a.y;
       beam+=stepN*smoothstep(.474,.83,n(vec2(.124*slot,.036*a.z-.003*time)))*smoothstep(2.,19.,h);
     }
     float reach=smoothstep(4.,62.,d);
     float tc=sat((.13+.46*frostAir+.152*storm)*film*reach);
     vec3 rocks=mix(rgb,rawSea, .37*(1.-smoothstep(21.,115.,d)));
     vec3 blue=rocks*vec3(.74,.987,1.085)+vec3(.015,.026,.034);
     vec3 jade=rocks*vec3(.822,1.024,1.049)+vec3(.006,.024,.019);
     jade=mix(jade,rocks,.78*smoothstep(.46,.91,lightness(rocks)));
     vec3 iron=mix(blue,vec3(.591,.704,.787)*lightness(rocks)*1.24,.64);
     rocks=mix(rocks,blue,.31);
     rocks=mix(rocks,jade,stream*.87);
     rocks=mix(rocks,iron,frostAir);
     rocks=mix(rocks,mix(rgb,vec3(.841,.806,.739)*lightness(rgb),.59),storm*.82);
     rocks=mix(rocks,washLight,sat(.47*smoothstep(17.,185.,d)+.06*beam*reach));
     rocks=mix(rocks,lowMist,tc);
     rocks+=vec3(.964,.803,.538)*beam*reach*.094*(1.-storm-.8*frostAir);
     rgb=mix(rgb,rocks,gorge.x*(1.-disc*.83));
   }
   // distant banks merge into untouched silk on the unfolded handscroll
   // A panoramic sheet reaches the same ink density even though the
   // camera's vertical field is shorter than on a desktop display.
   float bank=smoothstep(157.,684.,abs(p.z)+123.*(veil-.39));
   float paperEdge=smoothstep(.045,.45,abs(v.y-.49));
   float blank=sat(bank*(1.02-.14*veil)+.249*paperEdge);
   vec3 silk=vec3(.953,.938,.866)+.047*(stripe-.37);
   vec3 highwash=mix(rgb,vec3(.178,.446,.47),bank*(1.-y)*.25);
   float earlyInk=1.-smoothstep(-1350.,-960.,x);
   float sand=region(-1030.,-483.,x);
   float jadeEra=region(-304.,490.,x);
   float luma=lightness(highwash);
   highwash=mix(highwash,mix(vec3(.29,.11,.065),vec3(1.,.878,.57),luma),earlyInk*.34);
   highwash=mix(highwash,mix(vec3(.405,.177,.075),vec3(1.02,.854,.50),luma),sand*.39);
   highwash=mix(highwash,highwash*vec3(.68,1.1,1.19),jadeEra*smoothstep(6.,76.,p.y));
   highwash=mix(highwash,mix(vec3(.084,.123,.135),vec3(1.,.976,.861),luma),wash*.44+modern*.65);
   blank=sat(blank+.17*bank*(1.-smoothstep(30.,100.,p.y))+.22*smoothstep(280.,705.,abs(p.z)));
   float head=smoothstep(114.,330.,max(0.,-p.z)-p.y*.52);
   float ridges=mist(p.xz*vec2(.022,.005)+vec2(0.,time*.004));
   vec3 lustre=mix(vec3(.48,.627,.617),vec3(.952,.878,.696),max(sand,earlyInk));
   highwash=mix(highwash,lustre,head*(.08+.34*ridges));
   float rolls=1.-smoothstep(0.,.7,abs((p.z+381.+63.*ridges+124.*veil)/162.));
   highwash=mix(highwash,silk,head*rolls*.37);
   blank=sat(blank+.14*head*ridges+.115*smoothstep(4.,384.,p.z)*(1.-smoothstep(26.,91.,p.y)));
   float foreground=smoothstep(191.,261.,p.z)*(1.-smoothstep(412.,580.,p.z));
   float wakeLine=mist(vec2(p.x*.018+time*.005,p.z*.181));
   float waterline=1.-smoothstep(.08,.71,abs(p.y));
   float breadth=foreground*waterline;
   blank*=1.-.92*foreground*smoothstep(.032,1.17,p.y);
   blank*=1.-.65*foreground*waterline;
   vec3 silkWater=mix(vec3(.858,.882,.814),vec3(.52,.694,.648),smoothstep(.15,.9,wakeLine));
   silkWater=mix(silkWater,vec3(.966,.833,.59),max(sand,earlyInk)*.69);
   silkWater=mix(silkWater,vec3(.90,.889,.782),smoothstep(665.,997.,x)*.55);
   float dry=1.-smoothstep(.12,.51,lightness(rgb));
   highwash=mix(highwash,silkWater,(1.-dry*.66)*min(.73,.38*breadth+waterline*.33));
   float mural=smoothstep(-2010.,-1638.,p.x)*(1.-smoothstep(1810.,2087.,p.x-${extra+(ShanPlaces.scroll.coast||0)}.));
   float swathe=1.-smoothstep(217.,285.,abs(p.z)+51.*(veil-.34));
   float bridge=(1.-smoothstep(2.,24.,abs(p.z)))*modern;
   float mistbank=smoothstep(10.,121.,abs(p.z+25.))*modern;
   blank=sat(blank+.18*head+mistbank*.3);
   blank=mix(blank,blank*.22,bridge);
   float distanceWash=smoothstep(481.,1134.,-p.z);
   float bluffs=smoothstep(264.,420.,p.z)*smoothstep(9.,104.,p.y);
   blank*=1.-(.93-.247*distanceWash)*backbone-.81*bluffs;
   highwash=mix(highwash,silk,sat(blank+1.-mural));
   highwash=mix(highwash,mix(vec3(.824,.787,.611),vec3(.396,.652,.622),smoothstep(.347,.692,wakeLine)),.22*waterline*swathe);
   highwash=mix(highwash,vec3(.19,.28,.271),.187*modern*swathe*ridge);
   highwash=mix(highwash,silk,.40*foreground*waterline*smoothstep(336.,538.,p.z));
   if(full>.001){
     // The foreground reach is painted through the same depth buffer as
     // the sails. Broken, long horizontal strokes continue across the
     // periods. The ripples stop at each keel, bank and island.
     float sweep=n(vec2(.0035*p.x,.017*p.z+time*.007));
     float brush=n(vec2(.013*p.x-time*.023,.177*p.z+.52*sweep));
     float water=waterline*smoothstep(163.,261.,p.z)*
       (1.-smoothstep(342.,544.,p.z+82.*(sweep-.55)))*mural;
     vec3 shoal=mix(vec3(.439,.604,.557),vec3(.289,.504,.507),jadeEra);
     shoal=mix(shoal,vec3(.692,.514,.296),.92*max(earlyInk,sand));
     shoal=mix(shoal,vec3(.524,.548,.473),.81*wash);
     float bow=smoothstep(.43,.77,brush+.29*(sweep-.46));
     float pencil=smoothstep(.578,.88,brush)*smoothstep(.27,.65,patina);
     float line=.36+.214*bow+.302*pencil+.169*(sweep-.5);
     // Wakes are under the keel that made them. h.zw is the projected
     // half-keel, in world metres. No baked position on the paper.
     if(p.z>155.&&p.z<542.&&waterline>.001){
       float shelter=0.;
       for(int j=0;j<${fleetSize};j++){
         vec4 h=hulls[j];
         vec2 rel=p.xz-h.xy;
         float l2=max(1.,dot(h.zw,h.zw));
         vec2 q=vec2(dot(rel,h.zw),dot(rel,vec2(-h.w,h.z)))/l2;
         float w=abs(q.y+.057*(brush-.5))+.14*q.x*q.x;
         float base=(1.-smoothstep(.026,.593,w))*(1.-smoothstep(.61,1.22,abs(q.x)));
         float trail=(1.-smoothstep(.017,.104,abs(w-.27+.101*q.x)))
           *smoothstep(-1.86,-.67,q.x)*(1.-smoothstep(-.4,.9,q.x));
         shelter=max(shelter,(.72*base+.38*trail)*(.43+.57*bow));
       }
       highwash=mix(highwash,vec3(.105,.197,.181),waterline*shelter);
     }
     highwash=mix(highwash,shoal,water*line);
     highwash+=vec3(.069,.061,.041)*water*(1.-smoothstep(.12,.35,brush));
     // Long banks of watercolour are registered to the real horizon.
     // Each river bend breaks the glint, the same way a distant peak
     // can cover the lower edge of the sun.
     float height=smoothstep(16.,105.,p.y);
     float face=smoothstep(-562.,-214.,p.z)*(1.-smoothstep(-94.,98.,p.z));
     float shoulder=height*face;
     float planeZ=p.z-1.18*p.y;
     // Mist turns where the folds meet. The mountainside interrupts the
     // bank even from far above the valley.
     planeZ+=52.*sin(.0056*p.x+.003*p.z)+44.*(n(p.xz*.007)-.5);
     float drift=n(vec2(.00217*p.x+time*.008,planeZ*.0028))-.5;
     planeZ+=drift*81.+.038*p.x;
     float breath=mist(vec2(.0028*p.x+time*.013,planeZ*.0067));
     float slip=n(vec2(.0029*p.x+.3*breath+time*.009,planeZ*.021));
     float dust=n(vec2(.038*p.x+.27*breath,planeZ*.072));
     float curl=breath*.55+.31*slip+.14*dust;
     float mistEdge=1.-smoothstep(0.,91.,abs(p.y-77.-59.*(breath-.42)-7.*(slip-.58)-42.*drift));
     float hanging=mistEdge*smoothstep(-529.,-290.,p.z)*(1.-smoothstep(-107.,-32.,p.z));
     float crags=smoothstep(.23,.68,lightness(highwash)+.044*(dust-.4));
     vec3 rockInk=mix(vec3(.044,.155,.19),vec3(.16,.408,.41),crags);
     rockInk=mix(rockInk,vec3(.355,.246,.155)*(.49+.81*crags),max(earlyInk,sand));
     rockInk=mix(rockInk,vec3(.167,.228,.235)*(.48+.86*crags),smoothstep(618.,1007.,x)*.86);
     highwash=mix(highwash,rockInk,shoulder*.41*(1.-blank));
     float smoke=.546*smoothstep(.327,.721,curl)*(.56+.48*slip)+.085*smoothstep(.36,.96,dust);
     float under=1.-smoothstep(-256.,-17.,p.z);
     float blanket=1.-smoothstep(.11,.33,abs(.61-v.y)+.116*(curl-.49));
     vec3 gapHue=mix(vec3(.786,.731,.591),vec3(.58,.706,.698),smoothstep(-560.,373.,p.x));
     highwash=mix(highwash,gapHue,under*blanket*(.47+.16*dust)*blank*(.42+curl));
     highwash=mix(highwash,vec3(1.,.971,.867),hanging*smoke*.28);
     float lift=1.-smoothstep(.049,.256,abs(v.y-.58)+.165*(breath-.43));
     vec2 solar=(v-dawn.xy)*vec2(aspect,1.);
     float disk=1.-smoothstep(.945,1.04,length(solar)/dawn.z);
     float intimate=max(smoothstep(.015,.88,second.y),incline);
     float fire=exp(-length(solar*vec2(.89,1.11))*5.93)*(1.-.75*intimate);
     disk*=1.-intimate;
     float skyAbove=(1.-smoothstep(-368.,-287.,p.z))*(1.-backbone);
     float halo=fire*(.38+.34*lift+.46*blank);
     vec3 saffron=mix(vec3(.982,.694,.424),vec3(1.,.904,.697),.19+.59*curl);
     highwash=mix(highwash,saffron,sat(halo*under*.97*(.57+.49*blank)));
     highwash=mix(highwash,vec3(1.,.953,.754),disk*skyAbove*.976);
     float limb=smoothstep(.02,.81,breath)*smoothstep(.24,.68,slip);
     highwash=mix(highwash,vec3(.998,.95,.833),limb*blanket*.49*skyAbove);
     highwash+=vec3(.112,.029,.008)*fire*under*(1.-blank);
     // Give the water room to run across the entire sheet. Ochre
     // recedes in the bends and a dry point catches in each riffle.
     float deltaX=abs(solar.x+.042*(brush-.42));
     float column=exp(-deltaX*5.5)*(1.-.54*intimate);
     float depthLine=waterline*mural*smoothstep(-46.,68.,p.z)*(1.-smoothstep(334.,487.,p.z));
     float blue=smoothstep(-1328.,-486.,p.x)*(1.-smoothstep(578.,1252.,p.x));
     vec3 pool=mix(vec3(.524,.614,.52),vec3(.196,.544,.543),blue);
     pool=mix(pool,vec3(.81,.607,.377),max(earlyInk,sand)*.78);
     highwash=mix(highwash,pool,depthLine*(.221+.211*bow+.16*sweep));
     highwash=mix(highwash,vec3(1.07,.862,.559),column*depthLine*(.28+.6*pencil));
     highwash+=vec3(.14,.136,.082)*depthLine*(.52+.92*column)*smoothstep(.67,.833,brush);
     // Mineral grains gather against a raised contour, then break away
     // in dry paper. Layer the historical materials in the depth field
     // so they survive turning the sheet and entering at an angle.
     float detailRange=mural*smoothstep(-768.,-436.,p.z)*(1.-smoothstep(395.,579.,p.z));
     float landPigment=.712*detailRange*(1.-.62*waterline);
     float relief=clamp(.09+.84*drawn+.53*mark,.0,1.);
     vec2 glazed=vec2(.0131*p.x+.0035*p.y,.019*p.z-.009*p.y);
     float chalk=n(glazed*2.7+.27*breath);
     float luster=mist(8.3*glazed+vec2(.37*chalk,.63*slip));
     float gold=smoothstep(.61,.81,luster+.093*chalk)*smoothstep(.2,.65,patina);
     float umber=1.-smoothstep(-1310.,-1140.,p.x+53.*(dust-.5));
     float bronzeBlue=smoothstep(-1340.,-1143.,p.x)*(1.-smoothstep(-1039.,-802.,p.x+48.*drift));
     float iron=smoothstep(-981.,-764.,p.x)*(1.-smoothstep(-632.,-464.,p.x));
     float marl=smoothstep(-660.,-343.,p.x)*(1.-smoothstep(-290.,-110.,p.x));
     float azurite=smoothstep(-359.,-31.,p.x)*(1.-smoothstep(442.,722.,p.x));
     float inkHills=smoothstep(488.,845.,p.x)*(1.-smoothstep(1079.,1343.,p.x));
     float blocks=smoothstep(1239.,${1598+extra}.,p.x+83.*drift);
     float pigment=lightness(highwash);
     float stroke=clamp((1.-blank*.61)*(.55+.58*relief+.18*chalk),0.,1.);
     float pick=smoothstep(.15,.83,pigment+.042*(chalk-.5)+.082*(dust-.5));
     vec3 fault=mix(vec3(.156,.051,.038),vec3(1.06,.644,.35),pick);
     fault=mix(fault,silk,smoothstep(.58,.91,pigment));
     fault*=1.-.27*relief;
     highwash=mix(highwash,fault,landPigment*umber*.68*stroke);
     vec3 patinated=mix(vec3(.017,.135,.135),vec3(.277,.65,.528),pick);
     patinated=mix(patinated,vec3(.928,.737,.372),smoothstep(.43,.793,pigment+.129*chalk));
     patinated+=vec3(.23,.174,.043)*gold;
     highwash=mix(highwash,patinated,bronzeBlue*landPigment*.606*stroke);
     vec3 sandstone=mix(vec3(.167,.072,.046),vec3(.978,.718,.427),pick);
     sandstone=mix(sandstone,vec3(.967,.867,.709),smoothstep(.61,.83,pigment));
     highwash=mix(highwash,sandstone,landPigment*iron*(.26+.29*stroke));
     vec3 buds=mix(vec3(.059,.227,.191),vec3(.872,.8,.486),pick);
     highwash=mix(highwash,buds,marl*landPigment*.43*stroke);
     float damp=smoothstep(10.,87.,p.y)*(1.-smoothstep(162.,324.,p.z));
     vec3 green=mix(vec3(.011,.088,.167),vec3(.013,.524,.597),smoothstep(.11,.66,pigment));
     green=mix(green,vec3(.968,.89,.638),smoothstep(.49,.84,pigment+.177*chalk));
     green=mix(green,vec3(.013,.256,.299),.13*(1.-pick));
     highwash=mix(highwash,green,damp*landPigment*azurite*.435*stroke);
     float fringe=height*smoothstep(.29,.7,pigment)*relief*(.41+.59*chalk);
     highwash+=vec3(.373,.218,.036)*fringe*azurite*landPigment;
     highwash+=vec3(.17,.124,.061)*gold*stroke*(.7*azurite+.61*bronzeBlue+.48*marl)*landPigment;
     vec3 diluted=mix(vec3(.038,.096,.118),vec3(.908,.914,.835),smoothstep(.14,.847,pigment));
     highwash=mix(highwash,diluted,inkHills*landPigment*(.436+.247*relief));
     // Dark relief prints in the present day, with notches cut into
     // the light and dated by the moving train rather than a label.
     float carve=2.*chalk-1.+.42*(dust-.5);
     float carved=smoothstep(.33,.761,pigment+.098*carve+.136*(dust-.5)-.092*relief);
     vec3 wood=mix(vec3(.042,.097,.123),silk,carved);
     highwash=mix(highwash,wood,blocks*landPigment*.389*stroke);
     highwash=mix(highwash,mix(vec3(.041,.32,.296),silk,pigment),southernHan*mural*.68*(1.-blank*.63));
     vec3 rich=mix(vec3(lightness(highwash)),highwash,1.086);
     highwash=mix(highwash,(rich-.46)*1.102+.46,detailRange*(1.-.68*blank));
     // A layer of light just above the water. Gaps in the clouds move
     // with the wind, independently of the etched, stationary contours.
     float dazzle=exp(-12.*abs(v.y-.493))*smoothstep(-206.,-67.,p.z);
     float arcLight=mist(vec2(.0049*p.x-.025*time+.16*veil,.027*p.z+.19*curl));
     float warm=smoothstep(-.38,.82,.54-abs(solar.x+.134));
     float breakLight=smoothstep(.54,.855,arcLight+.16*chalk);
     highwash+=vec3(.228,.153,.052)*dazzle*warm*breakLight*detailRange;
     float spring=exp(-abs(p.y-29.+67.*(breath-.46)+17.*(arcLight-.52))*.043);
     float scud=.47*n(vec2(.002*p.x-.024*time,.025*planeZ+.138*arcLight))+.53*slip;
     highwash=mix(highwash,vec3(1.,.931,.804),spring*detailRange*under*smoothstep(.365,.815,scud)*.29);
     float blueWater=smoothstep(-1043.,-478.,p.x)*(1.-smoothstep(429.,903.,p.x));
     float rippled=waterline*detailRange*blueWater*(.38+.67*bow);
     highwash=mix(highwash,vec3(.011,.365,.404)+.367*brush,rippled*.48);
     highwash+=vec3(.331,.203,.025)*column*waterline*detailRange*smoothstep(.35,.77,brush);
     // Follow the folds of the land, so haze parts as the eye descends.
     // The two ridges behind the same valley have different depths.
     vec3 rangeTint=mix(vec3(.854,.739,.541),vec3(.29,.523,.54),smoothstep(-840.,-41.,p.x));
     rangeTint=mix(rangeTint,vec3(.628,.711,.694),smoothstep(341.,1270.,p.x));
     float ridgeLight=smoothstep(.09,.856,lightness(rgb)+.104*(chalk-.5));
     vec3 stoneShade=mix(rangeTint*vec3(.22,.39,.48),mix(rangeTint,silk,.59),ridgeLight);
     highwash=mix(highwash,stoneShade,.52*backbone*(1.-.56*distanceWash));
     // Keep the changing colour of the sunlit shoulder from the actual
     // mountain material. Wash out the valleys, not the entire horizon.
     float lee=(1.-smoothstep(-416.,-228.,p.z))*smoothstep(51.,169.,p.y);
     vec3 sunFace=mix(vec3(.066,.193,.24),vec3(.085,.482,.527),smoothstep(.105,.48,w));
     sunFace=mix(sunFace,rawSea*vec3(1.13,1.03,.81),smoothstep(.18,.53,w));
     highwash=mix(highwash,sunFace,lee*.49*(1.-distanceWash*.78));
     float cap=backbone*smoothstep(192.,383.,p.y+64.*(chalk-.54));
     float sunny=smoothstep(.183,.561,w+.081*chalk);
     vec3 sunStone=mix(vec3(1.16,.684,.373),vec3(1.07,1.,.852),sunny*sunny);
     highwash=mix(highwash,mix(vec3(.098,.226,.279),sunStone,sunny),cap*.62);
     float cloudZ=planeZ*.015+.48*breath;
     float stream=mist(vec2(.004*p.x+time*.027,cloudZ));
     float curlBank=smoothstep(.294,.812,stream*.67+slip*.25+.08*dust);
     float saddle=(1.-smoothstep(12.,175.,abs(p.y-76.+69.*drift+46.*(slip-.4))));
     float exposed=smoothstep(.19,.79,n(p.xz*vec2(.0048,.0024)+.16*chalk));
     highwash=mix(highwash,silk,backbone*clamp(.24*distanceWash+.035+.53*curlBank*saddle*(1.-exposed*.82),0.,.75));
     float footFog=exp(-.021*abs(p.y+8.-52.*breath))*smoothstep(-212.,-52.,p.z);
     float valley=footFog*(.16+.87*curlBank)*(.61+.37*smoothstep(-40.,327.,p.z));
     highwash=mix(highwash,mix(silk,vec3(1.,.895,.694),warm*.65),valley*.46);
     highwash=mix(highwash,silk,.40*smoothstep(260.,578.,p.z+123.*(sweep-.47))*(1.-.91*bluffs));
     // Intersect the view ray with wind at two heights. The lower
     // stratum moves through the valleys. The upper passes behind the
     // foreground crests, breaking as it crosses the exposed rock.
     if(ray.y<-.04){
       float vapour=0.;
       float sunbreak=0.;
       for(int band=0;band<2;band++){
         float hi=float(band);
         float level=46.+185.*hi;
         vec2 place=eye.xz+ray.xz*((level-eye.y)/ray.y);
         vec2 flow=place+vec2(time*(16.-28.*hi),time*1.17);
         float billow=mist(flow*vec2(.002,.006));
         float wavelet=n(flow*vec2(.009,.016)+vec2(0.,.86*billow));
         float thread=n(flow*vec2(.011,.091)+vec2(time*.02,1.42*wavelet));
         float tide=.63*billow+.29*wavelet+.08*thread;
         float distanceToMist=level-p.y+31.*(wavelet-.52);
         float cover=smoothstep(-9.,37.,distanceToMist);
         float southern=1.-smoothstep(409.,663.,place.y);
         float basin=mix(smoothstep(-505.,-157.,place.y),1.-smoothstep(-157.,17.,place.y),hi);
         float shroud=smoothstep(.503,.827,tide)*cover*southern*basin;
         vapour+=shroud*(.78-.29*hi);
         sunbreak+=smoothstep(.36,.76,tide)*(1.-.61*hi)*cover;
       }
       float meadow=smoothstep(-170.,-26.,p.z)*(1.-smoothstep(380.,553.,p.z));
       highwash*=1.-vec3(.118,.083,.061)*meadow*sunbreak*(1.-waterline*.73);
       vec3 wind=mix(vec3(.895,.909,.829),vec3(1.06,.961,.748),exp(-2.5*abs(solar.x)));
       highwash=mix(highwash,wind,min(.67,vapour)*mural*(1.-disk));
     }
     // A hull can hold a dark line against the water. On land let
     // a broken underside and the sunward roof describe the shape.
     float low=smoothstep(-112.,-34.,p.z)*(1.-smoothstep(407.,508.,p.z));
     float little=low*smoothstep(.19,2.34,p.y)*(1.-smoothstep(29.,87.,p.y));
     float cuts=smoothstep(.05,.8,.89*drawn+.58*mark);
     float value=smoothstep(.126,.71,w+.049*chalk);
     vec3 pitch=mix(vec3(.05,.156,.19),vec3(.655,.613,.342),value);
     pitch=mix(pitch,vec3(.34,.151,.081)+.44*value,.67*max(earlyInk,sand));
     vec3 brushTip=mix(max(vec3(.018),rawSea),pitch,.367);
     // Let earth, mineral colour, ink and late hand-tinted prints meet
     // in the eaves themselves. A low wall breaking through mist should
     // not put a uniformly dark line back across the whole river.
     float lateStreet=ming*smoothstep(-100.,-27.,p.z)*(1.-smoothstep(47.,130.,p.z));
     float red=smoothstep(.026,.19,rawSea.r-rawSea.b)*cuts;
     vec3 tile=mix(vec3(.088,.184,.198),vec3(.824,.756,.585),value);
     tile=mix(tile,vec3(.675,.226,.085)+.24*value,red);
     brushTip=mix(brushTip,tile,.59*lateStreet+.32*song);
     brushTip+=vec3(.22,.051,.013)*red*tang;
     float press=little*mural*(.19+.61*cuts)*(1.-.65*blocks);
     press*=.82+.18*smoothstep(.18,.62,curl)+.24*lateStreet;
     // Restore the shadow side of small, distant forms only. The
     // sunward stroke is warm on earth and cool on blue-green pigment.
     float dryEdge=planeInk*(1.-waterline)*detailRange*(1.-blank);
     press=mix(press,little*mural*.26,full)*(1.-.48*blocks*full);
     press+=dryEdge*underTile*(.22+.38*chalk);
     highwash=mix(highwash,brushTip,press);
     highwash+=dryEdge*upperLip*(.035+.11*chalk)*mix(silk,vec3(1.,.76,.42),warm);
     float flake=cuts*smoothstep(.49,.849,luster+.21*chalk+.11*value);
     highwash+=vec3(.35,.201,.054)*flake*little*(1.-blocks);
     // Fold thin, broken silk into the saddle between the eastern
     // headlands. Light tracks the valley floor below the nearer crest.
     float east=smoothstep(1153.,1540.,p.x)*smoothstep(129.,299.,p.z)*mural;
     float shoulderMist=1.-smoothstep(0.,92.,abs(p.y-51.-67.*drift-26.*(slip-.44)));
     vec3 slate=mix(vec3(.097,.213,.239),vec3(.584,.715,.643),smoothstep(.065,.67,w+.15*chalk));
     highwash=mix(highwash,slate,east*.41*ridge*(1.-blank));
     highwash=mix(highwash,mix(vec3(.59,.718,.684),silk,curl),east*shoulderMist*(.29+.38*breath));
     // Let an eye follow one region while the peak behind becomes mist.
     float visit=survey.y*(1.-smoothstep(41.,351.,abs(p.x-survey.x)+36.*(veil-.5)));
     float life=visit*swathe*(1.-smoothstep(92.,228.,p.y));
     vec3 body=mix(vec3(lightness(rgb)),rgb,1.24);
     body=(body-.43)*1.09+.43;
     highwash=mix(highwash,body,.41*life);
     highwash+=vec3(.069,.044,.009)*life*(.35+.65*fleck);
     float curling=smoothstep(-.053,.76,second.y)*(1.-smoothstep(.2,.89,second.z));
     float gapHaze=smoothstep(-570.,-213.,p.z)*(1.-smoothstep(19.,152.,p.z));
     float fountain=visit*gapHaze*smoothstep(.17,.46,v.y)*(.82+.18*curl);
     float tone=clamp((p.y-.1)*.16,0.,1.);
     highwash=mix(highwash,silk,fountain*(.32+.68*tone)*max(curling,.65*incline));
   }
   rgb=mix(rgb,highwash,full);
   // Carry eaves and hulls through the paper wash. Do not paint the
   // seasons back onto the ground here. Dusk, snow, grass and blossom
   // belong to the approaching eye, independently on each side of a fold.
   float towns=smoothstep(71.,248.,scale)*(1.-smoothstep(36.,108.,p.y))*mural*swathe;
   if(towns>.001){
     float life=smoothstep(.5,4.,p.y)*(1.-smoothstep(17.,58.,p.y));
     float roof=life*smoothstep(.055,.71,drawn+.8*mark)*(1.-smoothstep(.35,.82,w));
     vec3 ink=mix(vec3(.109,.181,.179),vec3(.285,.131,.061),sat(dusk+earlyInk+sand));
     rgb=mix(rgb,ink+.35*rawSea,roof*(.18+.235*full)*towns*(1.-.77*modern)*(1.-full));
   }
   // Draw into the stone and the ground in world coordinates. The paired
   // fields differ in scale and direction. Mip filtering closes the hairs
   // to a single wash beyond the distance at which they can be seen.
   float daylight=(1.-moon)*(1.-snow*.83)*(1.-frost)*(1.-.91*shore)*(1.-bareInk);
   float mountain=smoothstep(23.,76.,p.y)*(1.-smoothstep(610.,848.,abs(p.z)));
   float encounter=(1.-smoothstep(295.,669.,scale))*smoothstep(15.,87.,scale);
   float groundInk=(1.-waterline)*(1.-smoothstep(518.,829.,abs(p.z)));
   float readable=(1.-sat(opacity)*.84)*(1.-fade);
   float registerInk=daylight*(1.-smoothstep(1830.,2015.,max(-p.x,p.x-${extra+(ShanPlaces.scroll.coast||0)}.)))
     * (1.-.82*blank*full)*groundInk;
   vec2 plane=vec2(p.x-.342*p.z+.188*p.y,p.y-.48*p.z-.095*p.x);
   float turn=n(plane*.0087);
   vec2 rockUV=plane+vec2(29.*turn+8.*n(plane*.035),18.*turn);
   vec3 trail=texture2D(bristles,rockUV*vec2(.0047,.0041)).rgb;
   vec3 teeth=texture2D(bristles,mat2(.019,-.005,.008,.017)*rockUV).rgb;
   if(registerInk>.001&&z<.999999){
     float face=lightness(rgb);
     float bluff=mountain*(1.-smoothstep(365.,655.,p.z));
     float haze=bluff*mix(readable,1.-.71*blank,full);
     float vivid=smoothstep(.018,.45,face)*(1.-smoothstep(.78,.95,face));
     // Across the same seam, the lee side takes the cooler pigment.
     // Low sunlight warms narrow broken planes on the opposite face.
     float groove=1.15*trail.r+.88*teeth.r+.88*trail.b;
     float glint=1.37*trail.g+.84*teeth.g;
     float pulse=smoothstep(.065,.79,w+.087*turn);
     float ledge=smoothstep(.21,.78,pulse+.25*glint);
     vec3 lamp=vec3(1.,.793,.48);
     vec3 soot=mix(vec3(.132,.093,.072),vec3(.016,.11,.142),smoothstep(-989.,-312.,p.x));
     vec3 blue=mix(vec3(.018,.191,.247),vec3(.028,.428,.436),smoothstep(.16,.81,turn));
     blue=mix(blue,vec3(.115,.198,.212),smoothstep(617.,1278.,p.x));
     blue=mix(vec3(.504,.277,.129),blue,smoothstep(-912.,-438.,p.x));
     vec3 dye=mix(soot,blue,smoothstep(.024,.497,face));
     dye=mix(dye,mix(lamp,silk,.56),smoothstep(.427,.909,face));
     float tooth=smoothstep(.32,.87,turn+.34*(patina-.43));
     float ink=registerInk*haze*smoothstep(65.,334.,scale);
     float fracture=ink*smoothstep(96.,221.,p.y)*vivid;
     float crimp=smoothstep(.47,.78,n(plane*vec2(.092,.017)+.36*turn+.53*trail.r));
     rgb+=fracture*vec3(.24,.269,.244)*(crimp-.47)*(.57+.49*turn);
     rgb=mix(rgb,dye,ink*(.22+.20*tooth));
     rgb=mix(rgb,soot,sat(ink*groove*(.315+.38*vivid)));
     rgb+=ink*(.106*(tooth-.41)+lamp*min(.96,.083+.67*glint)*ledge)*(.39+.76*vivid);
     // Vary the broad rock planes on either side of an eroded seam.
     float slab=n(plane*vec2(.024,.009)+.35*turn);
     float cut=n(plane*vec2(.071,.016)+slab*.68);
     float mineral=smoothstep(.32,.79,.66*slab+.34*cut);
     vec3 rub=mix(vec3(-.081,-.064,-.041),vec3(.072,.119,.118),mineral);
     float lip=smoothstep(.499,.535,slab)*(1.-smoothstep(.533,.604,slab));
     rgb+=ink*(rub+.121*lip*lamp*(.35+cut))*(.56+.78*vivid);
     // The lower valley and the far wash share a mineral undertone.
     float plain=registerInk*(1.-bluff)*readable*encounter;
     vec3 deep=mix(soot,blue,.38);
     rgb=mix(rgb,deep,plain*(.13+.29*groove)*(1.-smoothstep(.18,.565,face)));
     // Break the broad highlight at the foot of the cliff into flecks
     // where the fine brush catches the rock.
     float tips=min(.84,.086+.76*teeth.b+.55*trail.b+.78*teeth.g);
     rgb+=plain*(.185*(rgb-.47)+vec3(.12,.085,.052)*glint*tips);
   }
   ${strokes?`
   float heritage=smoothstep(16.,105.,scale)*daylight;
   if(heritage>.001){
     // Derivatives stay coherent across silhouettes. The depth mask is
     // applied after sampling, leaving the water and sky undisturbed.
     float reach=mix(1.-readable,.74*blank,full);
     vec3 worked=inscribe(rgb,p,plane,w,mark,drawn,reach,mountain,heritage);
     if(z<.999999)rgb=mix(rgb,worked,groundInk);
   }`:''}
   // The same brush, scaled to timber, cloth and earth. Tuck ink under
   // eaves and branches, then leave broken warm edges on faces in light.
   // This pass fades before the deep water and the playable instruments.
   float closeWash=smoothstep(1.4,5.6,scale)*(1.-smoothstep(142.,349.,scale));
   if(closeWash>.001){
     vec3 axis=cross(dFdx(p),dFdy(p));
     vec3 normal=axis*inversesqrt(max(1.e-21,dot(axis,axis)));
     vec3 silkGrain=texture2D(bristles,mat2(.208,-.056,.044,.22)*plane).rgb;
     vec3 fibre=texture2D(bristles,mat2(.19,.78,-.72,.37)*plane).rgb;
     float weight=registerInk*readable*closeWash*(1.-macro);
     if(weight>.002&&z<.999999){
       float pixel=d*scale*delta.y/max(.1,offset);
       float span2=max(.000001,pixel*pixel*497.);
       vec2 stepUV=delta*clamp(.0039/delta.y,2.,6.);
       vec2 u=stepUV*vec2(.38,.94),t=stepUV*vec2(.94,-.38);
       vec2 r=1.65*(t+u),s=1.65*(t-u);
       float well=tuck(v+u,p,normal,span2)+tuck(v-u,p,normal,span2)
                 +tuck(v+t,p,normal,span2)+tuck(v-t,p,normal,span2);
       float nearInk=tuck(v+s,p,normal,span2)+tuck(v-s,p,normal,span2)
                    +tuck(v+r,p,normal,span2)+tuck(v-r,p,normal,span2);
       float shade=sat(.192*well+.137*nearInk)*(1.-.84*mark);
       vec3 soot=vec3(.025,.085,.101);
       float tooth=.91*silkGrain.r+.57*fibre.r+.74*silkGrain.b;
       float chalk=silkGrain.g+.61*fibre.g;
       float tone=smoothstep(.13,.74,w);
       rgb=mix(rgb,soot,weight*sat(.59*shade+(.22-.099*tone)*tooth));
       rgb+=weight*(1.-shade)*vec3(1.,.761,.407)
            *((.055+.15*tone)*chalk+.086*mark*(.19+tone));
     }
   }
   // The middle distance needs its own banks of air. A raking stroke
   // travels along the low flats at the foot of the nearer ridge. Roofs,
   // crowns and the upper planes emerge from it at different heights.
   float passage=smoothstep(197.,544.,scale)*(1.-smoothstep(890.,1540.,scale));
   if(passage>.001&&z<.999999){
     float gap=abs(p.z-focus.z);
     float shoal=smoothstep(83.,261.,gap+58.*(turn-.55));
     float lowFog=1.-smoothstep(5.,42.,p.y+17.*(turn-.58));
     float glint=n(vec2(p.x*.021-time*.009,p.z*.144+turn*.54+time*.031));
     float wake=smoothstep(.53,.73,.69*glint+.31*wakeLine);
     vec3 coves=mix(vec3(.195,.45,.462),vec3(.72,.824,.721),glint);
     coves=mix(coves,vec3(.879,.741,.556),max(sand,earlyInk)*.65);
     float channel=passage*waterline*mural*(1.-smoothstep(331.,495.,abs(p.z)));
     rgb=mix(rgb,coves,channel*.34);
     rgb+=channel*vec3(.22,.184,.114)*wake*smoothstep(.31,.62,veil);
     float vapour=mist(vec2(.0052*p.x+.014*time,.029*p.z-.0021*time+.34*layer));
     float drift=smoothstep(.22,.78,.66*vapour+.21*veil+.13*turn);
     vec3 ivory=mix(vec3(.773,.844,.797),vec3(1.,.935,.778),vapour);
     float island=shoal*lowFog*passage*(1.-fade)*smoothstep(60.,225.,p.z);
     rgb=mix(rgb,ivory,island*(.22+.56*drift));
   }
   // Near shore against the open sheet. The tree line and the rocks are
   // the leading edge of the scroll, leaving the lower margin untouched.
   if(full>.001&&p.z>197.&&z<.999999){
     float coast=smoothstep(267.,341.,p.z)*(1.-smoothstep(478.,638.,p.z));
     float focusPlane=smoothstep(8.,47.,p.y)*coast;
     float lit=smoothstep(.27,.81,w);
     float tint=smoothstep(-1341.,-572.,p.x);
     float value=smoothstep(.04,.67,w+.10*turn+.09*trail.g-.055*drawn);
     vec3 rimDark=mix(vec3(.14,.094,.059),vec3(.018,.09,.117),tint);
     vec3 rimBlue=mix(vec3(.569,.29,.129),vec3(.076,.379,.362),tint);
     vec3 rim=mix(rimDark,rimBlue,value);
     rim=mix(rim,vec3(.94,.754,.393),lit*(.36+.41*turn));
     rim+=vec3(.468,.342,.158)*mark*(.38+.74*lit);
     float edge=exp(-abs(.33-lightness(rgb))*2.);
     rgb=mix(rgb,rim,focusPlane*full*(.49+.22*edge));
   }
   // Breaks in the cloud deck cast a travelling shadow and a soft
   // penumbra, not a screen vignette. Sample illumination at the point
   // on the cloud plane between this surface and the sun. Opposite
   // banks enter the light at different times as the wind rises.
   float sunlight=smoothstep(34.,173.,scale)*(1.-moon)*(1.-snow*.92)*(1.-rain);
   if(sunlight>.002&&z<.999999&&p.y<214.){
     vec2 offsetXZ=vec2(-.62,-.38)*(224.-p.y);
     vec2 draft=p.xz+offsetXZ-vec2(5.6,1.97)*time;
     vec2 sheet=draft*vec2(.0042,.0078);
     float hole=n(sheet*.83)*.54+n(sheet*1.71+vec2(.13,.77))*.29
                +n(sheet*3.28+.22*layer)*.17;
     float open=smoothstep(.345,.658,hole);
     float blade=smoothstep(.42,.754,.71*hole+.29*n(draft*vec2(.009,.041)+.3*layer));
     float cover=1.-smoothstep(93.,209.,p.y);
     float cloth=(1.-smoothstep(192.,452.,abs(p.z)))*(1.-.78*blank*full);
     float range=cover*sunlight*cloth*(1.-opacity*.75)*(1.-.64*waterline);
     float tint=lightness(rgb);
     float edge=smoothstep(.03,.47,tint)*(1.-smoothstep(.64,1.,tint));
     vec3 sunlit=vec3(1.,.818,.499);
     vec3 shade=rgb*vec3(.188,.143,.082);
     rgb+=range*(sunlit*edge*(.117*open+.083*blade)-shade*(1.-open));
     // Integrate light in the moving air along the visible interval of
     // this ray. Project onto the same moving cloud field that lit the
     // ground. A nearer roof physically cuts the column short.
     vec3 towards=-ray;
     float len=clamp((176.-p.y)/max(.09,towards.y),0.,min(length(eye-p),337.));
     vec2 run=(towards.xz+towards.y*vec2(.62,.38))*len;
     float beam=0.;
     for(int j=0;j<4;j++){
       float at=(float(j)+.37)*.25;
       vec2 drift=sheet+run*at*vec2(.0042,.0078);
       float shaft=.54*n(drift*.83)+.29*n(drift*1.71+vec2(.13,.77))+.17*n(drift*3.28+.22*layer);
       float opening=smoothstep(.53,.695,shaft);
       float strand=n((draft+at*run)*vec2(.009,.041)+.3*layer);
       beam+=opening*(.3+.7*strand)*(.3125-.125*at);
     }
     float through=sunlight*smoothstep(42.,223.,len)*cloth*(1.-fade)*(1.-.68*full);
     vec3 sunMist=mix(vec3(.909,.83,.623),vec3(1.,.826,.498),max(earlyInk,sand));
     float cutLight=smoothstep(.12,.58,beam);
     rgb=mix(rgb,sunMist,through*cutLight*(.082+.166*edge));
     rgb+=through*vec3(.115,.09,.043)*edge*blade*cutLight;
     rgb-=through*edge*vec3(.044,.033,.022)*(1.-open)*(1.-cutLight);
   }
   if(frost>.001){
     // An unpainted expanse between a line, its reflection and faint peaks.
     float settle=mist(vec2(p.x*.036,p.z*.071)+time*.002);
     float ghost=smoothstep(3.9,22.,d-offset*.80);
     float ridge=1.-smoothstep(.044,.295,abs(ray.y-.137));
     float blankness=.29*stripe+.30*veil+.41*settle;
     vec3 ivory=vec3(.935,.941,.902)+vec3(.04,.045,.04)*(blankness-.59);
     float peak=smoothstep(14.,92.,p.y)*ridge*(1.-smoothstep(340.,520.,d));
     float pond=1.-smoothstep(.017,.129,abs(p.y));
     float thin=lightness(inkAt(v));
     float body=pow(sat(thin*1.18-.071*mark),.889);
     vec3 winter=mix(vec3(.039,.081,.086),vec3(.968,.938,.842),body);
     winter=mix(winter,rgb,.25);
     float stir=n(vec2(p.x*.93+.72*stripe,p.z*8.+time*.049));
     winter=mix(winter,ivory,.12*pond+.08*smoothstep(0.,28.,d));
     winter=mix(winter,ivory-vec3(.034,.028,.024)+.047*(stir-.5),pond*(.39+.33*smoothstep(6.,19.,d)));
     winter=mix(winter,vec3(.82,.854,.842),smoothstep(0.,.78,p.y)*(1.-smoothstep(.10,1.30,offset-d))*.012);
     vec3 wash=ivory-vec3(.241,.197,.145)*peak*(.78-.59*veil);
     winter=mix(winter,wash,ghost);
     rgb=mix(rgb,winter,frost);
   }
   // The opposite side of the ridge belongs to a different place in
   // the scroll. Dissolve the port beyond it as the eye settles among
   // the trees. Keep the local slopes clear even on a reverse view.
   if(orchard>.001){
     float beyond=smoothstep(23.,44.,184.-p.z+.105*abs(p.x-1870.))*smoothstep(-8.,22.,d-offset);
     float cloud=mist(vec2(ray.x*3.8+ray.z*.9+time*.003,ray.y*14.5));
     float sunlit=smoothstep(-.46,.38,ray.y+.32*(cloud-.53));
     vec3 bank=mix(vec3(.62,.732,.68),vec3(.977,.916,.748),sunlit)+.054*(cloud-.45);
     // A single column of mist for each ray beyond the saddle. Stopping
     // the wash at a fixed *depth* left cut-outs around the distant port.
     float slope=mist(vec2(ray.x*5.8+ray.z*2.3,ray.y*1.14+3.1));
     float crest=smoothstep(-.10,.018,-ray.y+.21*(slope-.5)-.045);
     bank=mix(bank,vec3(.398,.591,.565)+.18*cloud,crest*(.19+.37*slope));
     rgb=mix(rgb,bank,beyond*orchard);
   }
   if(grove>.001){
     float inkDepth=smoothstep(6.,27.,d-offset*.36);
     rgb=mix(rgb,mix(vec3(.76,.814,.713),vec3(.909,.857,.695),veil),grove*inkDepth*.78);
   }
   if(ice>.001){
     vec3 nearP=p-vec3(1170.,0.,0.);
     float coal=length((nearP-vec3(-.241,1.56,-.635))*vec3(1.,1.06,1.));
     float lit=exp(-coal*1.23)*(.95+.041*sin(time*8.7)+.03*sin(time*17.3));
     float oil=lantern(ray,length(p-eye),vec3(1168.144,3.245,3.014),.65)
              +lantern(ray,length(p-eye),vec3(1171.856,3.245,3.014),.65);
     float warmth=lit+oil*.78;
     // The pavilion's true point lights colour the faces. Carry their
     // reflected red and the white of the snow through the ink pass.
     float amber=smoothstep(.052,.39,rawSea.r-rawSea.b);
     rgb=mix(rgb,rawSea,ice*amber*.97*(1.-opacity));
     rgb+=vec3(1.,.402,.096)*ice*(.31*warmth+.066*amber)*(1.-opacity);
   }
   // Pale gold broken by damp pigment. Keep the white edge only where a
   // raised form gives way to atmosphere, never along a printed label.
   float streaks=smoothstep(.27,.69,n(vec2(p.x*.73+p.z*.24,p.y*.16)));
   float comb=smoothstep(.15,.89,air);
   float shine=mark*streaks*comb*(1.-moon)*peak*ridge*(1.-full*.46);
   rgb+=vec3(.268,.207,.101)*shine*(.75+.54*fleck);
   float mCloud=mist(vec2(p.x*.0041+time*.008,p.z*.003+.001*time));
   float shadowline=smoothstep(.338,.713,mCloud+.31*stripe)*smoothstep(184.,415.,scale);
   rgb=mix(rgb,vec3(.985,.96,.798),shadowline*.081*(1.-moon)*(1.-full));
   if(air>.25&&p.x>1840.&&z<.999999){
     float rift=exp(-abs(p.x-1989.-29.*stripe+.27*p.z)*.018);
     rgb=mix(rgb,vec3(.87,.877,.794),rift*.69*smoothstep(.26,.93,air)*(1.-blueHour));
   }
   if(blueHour>.001){
     // Clouds are fixed to viewing direction, never to the screen. Allow
     // the last warm light to sit behind the saddle west of the harbour.
     float zen=clamp(ray.y,0.,1.);
     float u=atan(ray.x,-ray.z);
     float westGlow=exp(-3.1*length(vec2(u-.57,zen*3.)));
     vec2 cloud=vec2(u*2.8-.004*time,zen*14.+.38*sin(2.7*u));
     float thread=mist(cloud)+.36*mist(3.1*cloud);
     // Skylight is still blue at the horizon. Confine the last light
     // to the western gap, with just a little rose on the low clouds.
     vec3 vault=mix(vec3(.539,.761,.889),vec3(.097,.347,.708),smoothstep(.01,.245,zen));
     vault=mix(vault,vec3(.027,.125,.345),smoothstep(.137,.526,zen));
     vault+=vec3(.604,.12,-.18)*westGlow;
     vault-=vec3(.042,.072,.087)*smoothstep(.42,1.04,thread)*smoothstep(.035,.31,zen);
     vault+=vec3(.105,.075,.066)*smoothstep(.6,.99,thread)*(1.-smoothstep(.09,.37,zen));
     vec3 real=inkAt(v);
     float lamp=smoothstep(.45,.94,max(real.r,max(real.g,real.b)));
     vec3 indigo=real*vec3(.946,1.,1.025)+vec3(.001,.013,.026);
     float city=smoothstep(-116.,-96.,p.z)*(1.-smoothstep(-31.,-13.,p.z))*smoothstep(1.,2.,p.y);
     float mountain=(1.-smoothstep(-143.,-96.,p.z))*smoothstep(1.,8.,p.y);
     float outside=smoothstep(127.,156.,abs(p.x-2160.))*smoothstep(.4,1.3,p.y);
     // A western promontory cuts across the view from the ferry. Treat
     // its facets, bank and shadow as one dusk silhouette, not the warm
     // grass tint of the railway valley on its other side.
     float cape=smoothstep(1932.,1975.,p.x)*(1.-smoothstep(2076.,2093.,p.x))
               *smoothstep(-47.,-16.,p.z)*(1.-smoothstep(88.,119.,p.z))
               *smoothstep(.05,.81,p.y);
     mountain=max(mountain,outside);
     indigo=mix(indigo,vec3(.13,.209,.36)*(.52+.42*real.g),smoothstep(.32,1.,p.y)*(1.-smoothstep(1.07,1.31,p.y))*step(p.z,-18.));
     indigo=mix(indigo,vec3(.086,.207,.362)+real*vec3(.105,.161,.214)+vec3(.042,.081,.092)*smoothstep(21.,46.,p.y)+.048*westGlow,mountain);
     indigo=mix(indigo,vec3(.254,.445,.664),(.115+.42*mountain)*smoothstep(112.,430.,d));
     indigo+=vec3(.012,.03,.05)*city*smoothstep(134.,219.,d);
     // Let individual panes cast a small coloured fringe. Use the
     // existing taps so this works in the low-resolution path as well.
     vec3 litEdge=max(max(a,b),max(c,e));
     indigo+=(a+b+c+e)*(.047+.069*city)*smoothstep(.42,.82,max(litEdge.r,litEdge.g));
     indigo=mix(indigo,vec3(.12,.145,.283)+indigo*.174,smoothstep(105.,247.,abs(p.x-2160.))*smoothstep(.4,1.9,p.y));
     indigo=mix(indigo,vec3(.164,.209,.358),smoothstep(103.,256.,abs(p.x-2160.))*.52*smoothstep(1.,9.,p.y));
     indigo+=vec3(.052,.023,.002)*city*(1.-smoothstep(2.,16.,p.y));
     indigo+=lamp*vec3(.112,.071,.016)*(1.-outside);
     vec3 shale=vec3(.048,.084,.168)+real*vec3(.20,.255,.38);
     shale+=vec3(.061,.049,.071)*smoothstep(3.,34.,p.y);
     // A little reflected skylight separates the wet edge from the
     // dark hillside; the reflected geometry still comes from the land.
     shale+=vec3(.065,.076,.118)*smoothstep(.18,.53,p.y)
            *(1.-smoothstep(.58,2.35,p.y))*(.42+min(1.,real.g*2.));
     indigo=mix(indigo,shale,.94*cape);
     float haze=smoothstep(109.,238.,abs(p.x-2160.))*smoothstep(28.,106.,d);
     indigo=mix(indigo,mix(vec3(.154,.218,.364),vault,.53),haze*.82);
     indigo=mix(indigo,vault,max(step(.9999999,z),smoothstep(490.,610.,d)));
     rgb=mix(rgb,indigo,blueHour);
   }
   float grit=hash(floor(gl_FragCoord.xy))-.5;
   float fiber=hash(floor(gl_FragCoord.xy*vec2(.22,.65)))-.5;
   rgb=mix(rgb,vec3(.02,.32,.36),smoothstep(.08,.47,air)*sat(rgb.g-rgb.r+.08)*.38);
   rgb=(rgb-vec3(.48))*1.08+vec3(.48);
   rgb=mix(vec3(lightness(rgb)),rgb,1.07);
   // Wuyong scroll. The river and sky share the paper ground. Only the
   // edges of real moving surfaces leave broken ripples or brush marks.
   // The wash belongs to this stretch, dissolving as the viewer boards
   // the boat and turns downwards to see the pebbles through the current.
   float fu=(1.-smoothstep(29.,61.,length((focus.xz-vec2(941.,78.))*vec2(1.,.86))))
           *(1.-smoothstep(69.,147.,scale));
   if(fu>.001){
     float page=smoothstep(4.,32.,scale);
     float across=smoothstep(1.7,11.,d);
     float paperTone=mist(v*vec2(5.8,9.1));
     float hue=.026*(paperTone-.5)+.012*(stripe-.5)+.043*grit+.026*fiber;
     vec3 hemp=vec3(.92,.859,.744)+hue+vec3(.031,.034,.038)*v.y;
     vec3 soot=vec3(.073,.065,.052)+.69*hue;
     float value=lightness(rawSea);
     float brush=smoothstep(.017,.34,lightness(abs(a-b)+abs(c-e)));
     float body=clamp((.775-value)*1.18+.135*mark+.14*brush,.0,1.);
     float depth=length(p-eye);
     float veil=smoothstep(52.,136.,depth);
     float gap=1.-smoothstep(4.,18.,p.y);
     float wash=1.-.74*veil;
     wash*=1.-.92*smoothstep(107.,207.,depth);
     wash*=1.-.58*smoothstep(83.,127.,depth)*gap;
     // A breath of haze separates the paper's pale middle distance
     // from the next settlement beyond the notch.
     float back=1.-smoothstep(7.,31.,p.z);
     float west=1.-smoothstep(905.,923.,p.x);
     float valley=max(back,west*(1.-smoothstep(27.,63.,p.z)));
     float slope=smoothstep(974.,991.,p.x)*smoothstep(45.,81.,p.z);
     wash*=1.-.86*slope;
     float inlet=(1.-smoothstep(888.,909.,p.x))*(1.-smoothstep(55.,78.,p.z));
     wash*=1.-.976*inlet*smoothstep(26.,54.,depth);
     wash*=1.-.955*valley*smoothstep(52.,93.,depth);
     float river=1.-smoothstep(.018,.08,abs(p.y));
     if(river>.001){
       vec2 flow=p.xz*vec2(.53,6.3);
       float hair=n(flow+vec2(time*.24,.22*time));
       float thread=smoothstep(.69,.91,hair)*smoothstep(.32,.75,n(flow*.21-time*.06));
       float shade=clamp(.76-value,0.,.81);
       float waterInk=.008+.117*shade+.085*thread+.039*brush+.024*(hair-.5);
       body=mix(body,waterInk,river);
     }
     float presence=clamp(body*wash*(.971+.143*grit+.083*fiber),.0,1.);
     vec3 slip=mix(hemp,soot,presence);
     float weight=mix(.1+.48*across,.986,page);
     rgb=mix(rgb,slip,weight*fu);
   }

   if(bareInk>.001){
     // A different atmosphere on white-line silk. Leave the paper almost
     // unpainted beyond the stones. Keep depth, shadows and the moving
     // edges of hands, garments and strings within the drawing itself.
     float radius=length((p.xz-vec2(782.,218.))*vec2(.84,1.23));
     float figure=(1.-smoothstep(2.74,4.31,radius))*smoothstep(3.991,4.048,p.y);
     float base=smoothstep(.034,.69,lightness(rawSea));
     float fleck=n(v*vec2(64.,15.));
     float thread=sin(v.y*1625.)*sin(v.x*2078.);
     float paperWave=.041*(stripe-.5)+.038*(fleck-.5)+.009*thread;
     vec3 cloth=mix(vec3(.741,.625,.47),vec3(.927,.838,.69),smoothstep(.04,.72,v.y));
     cloth+=paperWave;
     float lowShade=(1.-smoothstep(1.3,5.4,radius))*(1.-base)*.32;
     vec3 background=cloth*(1.-lowShade-.48*(1.-texture2D(tex,v).a));
     float thin=smoothstep(.024,.15,drawn*.54+mark*.21);
     vec3 inkLine=vec3(.098,.082,.067);
     float L=clamp(pow(lightness(rawSea),.84)*1.18,.052,1.);
     vec3 character=mix(inkLine,cloth,L)+.23*(rawSea-lightness(rawSea));
     character=mix(character,inkLine,sat(.39*thin+.38*mark));
     rgb=mix(rgb,mix(background,character,figure),bareInk);
   }
   if(shore>.001){
     vec3 skyLab=coastSky(ray);
     float airFade=max(smoothstep(86.,190.,d),step(.9999999,z));
     float horizon=smoothstep(-.026,.009,ray.y);
     // Only the breaker mesh writes this coverage. A low rock is still land.
     float water=1.-texture2D(tex,v).a;
     float openSea=smoothstep(89.,163.,d)*(1.-smoothstep(1.6,6.,p.y));
     water=max(water,openSea);
     float edge=airFade*mix(1.-water*.93,1.,horizon);
     float dusk=smoothstep(.06,.978,cosmos);
     vec3 closeDay=rgb*vec3(.973,1.,1.063);
     float stoneAir=(1.-water)*smoothstep(28.,63.,d)*(1.-smoothstep(98.,165.,d));
     closeDay=mix(closeDay,rawSea*vec3(.76,.97,1.04)+vec3(.046,.085,.113),.39*stoneAir);
     vec3 closeNight=rgb*vec3(.42,.614,.793)+vec3(.004,.021,.049);
     vec3 contact=mix(closeDay,closeNight,dusk*(1.-water*.81));
     contact=mix(contact,skyLab,.23*smoothstep(27.,115.,d)*(1.-water));
     if(seaPatch>.5){
       float lineZ=eye.y/max(.006,-ray.y);
       vec2 wake=ray.xz*lineZ;
       float streak=n(wake*vec2(.13,.81)+time*vec2(.056,.23));
       float strip=exp(-abs(atan(ray.x,ray.z)+.204+(streak-.5)*.063)*12.)*(.32+streak);
       vec3 deep=mix(vec3(.31,.487,.481)+vec3(.466,.35,.186)*strip,
                     vec3(.097,.192,.264)+vec3(.152,.196,.215)*strip,smoothstep(.35,.93,cosmos));
       vec3 waterWash=mix(rawSea,deep,smoothstep(87.,154.,d));
       waterWash=mix(waterWash,skyLab,.58*smoothstep(115.,351.,d));
       contact=mix(contact,waterWash,water);
       edge=max(edge,smoothstep(-.079,.001,ray.y)*smoothstep(180.,382.,d));
     }
     rgb=mix(rgb,mix(contact,skyLab,edge),shore);
   }
   ${window.ShanBorder?.wash||''}
   ${window.ShanShadow?.wash||''}
   rgb*=1.-(.26-.18*full)*dot(v-.5,v-.5);
   rgb+=vec3((grit*.035+fiber*.023)*(.42+.364*air));
   if(rain>.001){
     float mistLine=smoothstep(7.,34.,d)*(.84+.10*stripe);
     vec3 airlight=mix(vec3(.81,.845,.762),vec3(.896,.91,.85),sat(ray.y+.27));
     vec3 wet=mix(rgb*vec3(.868,.991,1.033),vec3(lightness(rgb))*.97,.135);
     rgb=mix(rgb,mix(wet,airlight,mistLine*(1.-lake*.33)),rain);
   }
   if(macro>.001){
     // The carving is a real inch-scale object. Gather the out-of-focus
     // background only beyond the far rail. Never blur letters through a
     // shutter onto the far wall, or sample colour from the foreground.
     float bend=smoothstep(.62,.965,macro);
     float apart=smoothstep(.05,.18,d);
     vec3 raw=inkAt(v);
     vec3 subject=pow(raw,vec3(1.07))*vec3(1.045,1.023,1.01)+vec3(.013,.008,.004);
     subject=mix(subject,vec3(lightness(subject)),.18)*(1.-.113*drawn);
     if(apart>.001&&bend>.0){
       vec2 radius=vec2(1./aspect,1.)*bend*apart*.032;
       vec3 sum=raw*raw;
       float weight=1.;
       vec2 a=vec2(cos(grit*6.),sin(grit*6.));
       for(int i=0;i<31;i++){
          a=mat2(-.73737,.67549,-.67549,-.73737)*a;
          vec2 at=v+radius*a*sqrt((float(i)+.5)/31.);
          float w=smoothstep(.057,.175,depthAt(at));
          sum+=texture2D(tex,at).rgb*w;weight+=w;
       }
       vec3 ground=sqrt(max(sum/weight,vec3(.003)));
       vec3 warm=mix(ground,vec3(lightness(ground))*.94,.23);
       warm=warm*vec3(.67,.63,.56)+vec3(.043,.026,.015);
       warm*=1.-.76*dot(v-.5,v-.5);
       subject=mix(subject,warm,apart);
     }
     rgb=mix(rgb,subject+vec3(.009*grit),bend);
   }
   if(second.y>.001){
     float progress=second.z;
     // Mist has no rectangular border. Open the remote lens about the
     // actual figure, keeping the printed horizon visible underneath.
     float bud=1.-smoothstep(.08,.984,second.y);
     vec2 centre=mix(vec2(second.x,.768-.192*bud),vec2(.5),progress);
     float lens=mix(.539-.263*bud,1.,progress);
     vec2 local=(v-centre)/lens;
     // Leave the subject at true scale. As the mist reaches a screen edge,
     // ease the outer fifth of that side into the unfilled margin. This is a
     // monotone arc with unit slope where it meets the undisturbed centre.
     vec2 side=sign(local);
     vec2 reach=max(vec2(0.),(.5+side*(.5-centre))/lens-.5);
     vec2 extra=reach*smoothstep(.37,.83,progress);
     vec2 rim=max(vec2(0.),abs(local)-.29);
     vec2 st=local+.5-side*(rim-rim/(1.+rim*extra/(.21*(.21+extra))));
     vec3 detail=texture2D(ridgeWash,clamp(st,0.,1.)).rgb;
     float edge=mist(vec2(6.4*v.x,19.*v.y)+vec2(time*.021,.0));
     float flakes=n(v*vec2(91.,255.));
     vec2 g=abs(local)*vec2(2.14,2.38);
     float halo=length(g*vec2(.92,1.05))+.149*(edge-.5)+.101*(flakes-.48);
     float hinge=exp(-abs(g.x)*2.3)*smoothstep(.19,.58,.5-local.y);
     halo-=(.39+.14*edge)*hinge*(1.-progress);
     float dark=1.-smoothstep(.21,.923,lightness(detail));
     float ink=1.-smoothstep(.459,.984,halo-.067*dark);
     // Fade the paper only once the live camera covers the whole screen.
     float bloom=smoothstep(.07,.38,progress);
     float radius=.25*bloom;
     vec2 q=abs(local)-.5-extra+radius;
     float margin=radius-length(max(q,0.))-min(max(q.x,q.y),0.);
     float bleed=bloom*(.12*edge+.049*flakes);
     float extent=smoothstep(.004+bleed*.21,.114+bleed,margin);
     extent=mix(extent,1.,smoothstep(.83,1.,progress));
     float outwards=1.-smoothstep(.07+progress*2.74,.411+progress*2.74,halo);
     float shade=max(ink,outwards)*extent;
     float fade=sat(1.-shade);
     detail=mix(detail,silk,(1.-progress)*(.045+.24*fade));
     rgb=mix(rgb,detail,shade*mix(second.y,1.,progress));
   }
   if(incline>.001&&fan.x<=0.){
     // Two perspectives on the same scene, joined in the cloud bank.
     // An upper gaze follows the near ridge while the water below keeps
     // all centuries in sight. Only the remote pass receives this colour.
     vec2 sheet=v;
     vec3 ridgeView=texture2D(ridgeWash,clamp(sheet,0.,1.)).rgb;
     float movingFog=mist(v*vec2(4.,16.)+vec2(time*.021,0.));
     float edges=(movingFog-.45)*.17+.021*mist(v*vec2(33.,125.));
     float cloud=smoothstep(.469,.607,v.y+edges)*(1.-smoothstep(.854,1.033,v.y-.53*edges));
     float ridgePigment=1.-smoothstep(.09,.719,lightness(ridgeView));
     cloud=mix(cloud,1.,smoothstep(.467,.585,v.y)*(1.-smoothstep(.72,.967,v.y))*ridgePigment*.61);
     cloud*=smoothstep(.451,.501,v.y);
     float opening=smoothstep(.487-.66*spread,.633-.66*spread,v.y+edges);
     cloud=mix(cloud,max(cloud,opening),smoothstep(0.,.25,spread));
     vec3 pale=mix(ridgeView,vec3(.934,.906,.821),(.057+.132*(1.-cloud))*(1.-spread));
     rgb=mix(rgb,pale,incline*cloud);
   }
   if(fan.x>0.){
     vec2 uv=vec2(v.x,1.-(1.-v.y)/fan.x);
     vec2 tile=vec2(2.-fan.y,1.+fan.y);
     vec2 inside=fract(uv*tile);
     vec2 at=(inside-.5)*2.;
     float paper=mist(vec2(9.,26.)*v+vec2(.012*time,0.))-.51;
     float dots=n(v*vec2(151.,227.))-.5;
     float edge=length(at*vec2(.77,.89))+.164*paper+.046*dots;
     float overture=smoothstep(.03,.96,fan.w);
     float cloud=(1.-smoothstep(.44+overture,1.+overture,edge));
     float lower=smoothstep(.0,.217,uv.y-.066*paper);
     float upper=1.-smoothstep(.882,1.015,uv.y+.072*paper);
     float rim=min(1.,min(inside.x,1.-inside.x)*12.);
     float weight=cloud*mix(lower*upper*rim,1.,overture);
     vec3 place=texture2D(ridgeWash,clamp(uv,0.,1.)).rgb;
     float gold=exp(-abs(mix(v.x,uv.y,fan.y)-.5)*197.)*overture;
     vec3 fold=mix(place,vec3(.94,.882,.657),gold*.36);
     float knee=.16*(1.-smoothstep(.58,1.,fan.w));
     float held=fan.z*smoothstep(-.005,knee,uv.y+.062*knee*paper);
     rgb=mix(rgb,fold,held*weight);
   }
   if(inlay.x>.0001){
     float t=inlay.x;
     vec3 where=onFace*vec3(v,1.);
     vec2 local=where.xy/max(.0001,where.z)-.5;
     vec2 crop=local*inlay.yz+.5;
     vec3 world=texture2D(ridgeWash,clamp(crop,0.,1.)).rgb;
     vec2 uv=local+.5;
     float torn=mist(uv*vec2(18.,35.))-.46;
     float loose=mist(uv*vec2(5.,11.)+t*.37)-.45;
     float edge=max(abs(local.x),abs(local.y));
     float stain=1.-smoothstep(.27,.81,lightness(rgb));
     float wick=.24*torn+.42*loose+.31*stain;
     float wet=smoothstep(.055,.305,t);
     float through=smoothstep(.14,.66,t);
     float amount=1.-smoothstep(.479,.498,edge+.014*torn);
     float lake=lightness(world);
     float ink=smoothstep(.23,.91,1.-lake+wick+.26*wet);
     float reveal=mix(ink*.91,1.,through)*wet;
     vec3 graphite=mix(vec3(.093,.123,.115),vec3(.989,.937,.798),lake);
     graphite=mix(graphite,world,.27+.73*smoothstep(.26,.81,t));
     // A dry edge hugs the letter face. A second, wet wash follows
     // the fibres outwards, with dark ridges emerging ahead of the sky.
     float swell=smoothstep(.18+.12*inlay.w,.61,t);
     float contour=.52*edge+.48*length(local);
     float thread=mist(uv*vec2(81.,147.))-.47;
     float frontier=contour+.139*loose+.071*torn+.018*thread+.055*(lake-.63);
     float bleed=1.-smoothstep(.254,.565,frontier);
     amount=mix(amount,bleed,swell);
     amount=mix(amount,1.,smoothstep(.643,.958,t-.12*loose));
     // Keep the ink of the verse until the bank of the river crosses it.
     graphite*=1.-.59*stain*(1.-smoothstep(.139,.58,t))*inlay.w;
     rgb=mix(rgb,graphite,amount*reveal);
   }
   if(beside.z>.0001){
     // The preview and the second leaf share a lens. Wet paper at the
     // finger grows to the full right-hand (or lower) half of the sheet.
     float t=beside.w;
     bool tall=aspect<.98;
     vec2 size=tall?vec2(1.,.5):vec2(.5,1.);
     vec2 last=tall?vec2(.5,.25):vec2(.75,.5);
     vec2 at=mix(beside.xy,last,t);
     vec2 rel=(v-at)/size;
     vec2 fit=rel*vec2(size.x*aspect,size.y);
     vec2 uv=rel+.5;
     float wet=mist(uv*vec2(4.3,12.3)+vec2(.034*time,0.))-.45;
     float grit=mist(v*vec2(219.,418.))-.46;
     vec3 glimpse=texture2D(ridgeWash,clamp(uv,.001,.999)).rgb;
     float edge=max(abs(rel.x),abs(rel.y));
     float ink=.104*wet+.082*grit+.072*(lightness(glimpse)-.57);
     float feather=min(.22,min(size.x*aspect,size.y)*.41);
     float oval=length(fit*vec2(.87,1.13))/feather;
     float line=mix(oval*.51+ink,edge,t);
     float rim=(1.-smoothstep(.19+.31*t,.51,line))*(1.-smoothstep(.45+.045*t,.5,edge));
     float pen=exp(-abs(line-.398)*27.)*(.52+.87*grit+.34*wet)*(1.-t);
     float amount=mix(beside.z,1.,t);
     vec3 held=mix(vec3(.11,.18,.17),vec3(.968,.904,.69),lightness(glimpse));
     glimpse=mix(held,glimpse,.81+.19*t);
     rgb=mix(rgb,glimpse,min(1.,rim*amount));
     rgb+=vec3(.592,.411,.142)*pen*amount*.54;
   }
   if(passing>=0.){
     // Depth opens first between silhouettes. Paper fibres are steady in
     // print space as the actual camera moves towards the chosen subject.
     vec2 aspectUV=vec2(sqrt(aspect),inversesqrt(aspect));
     vec2 locus=mix(origin,meet,smoothstep(.04,.74,passing));
     vec2 grainUV=aspectUV*v;
     float diffusion=mist(grainUV*vec2(6.8,14.7))-.5;
     float fibres=mist(grainUV*vec2(21.,61.))-.5;
     float scope=length((v-locus)*aspectUV);
     float fold=length(max(origin,1.-origin)*aspectUV);
     float depth=smoothstep(.46,1.32,d/max(.25,scale))-.5;
     float wound=scope/max(1.,fold)-passing*1.69+.242+.31*diffusion+
       .094*fibres-.21*depth+.046*mark;
     float amount=(1.-smoothstep(-.165,.173,wound))*smoothstep(0.,.11,passing);
     amount=mix(amount,1.,smoothstep(.77,.99,passing));
     vec3 printInk=texture2D(paperInk,v).rgb;
     float wet=amount*(1.-amount);
     vec3 washColor=mix(printInk,rgb,amount);
     washColor+=wet*(vec3(.15,.111,.065)+vec3(.25,.165,.05)*fibres);
     rgb=washColor*(1.-.16*wet*(mark+drawn));
   }
   gl_FragColor=vec4(rgb,1.);
 }`
}))
screen.add(sheet);sheet.frustumCulled=false
// The expensive paper pass is independent of scene geometry. Let the
// driver compile it while the CPU is still making the mountains.
if(renderer.compileAsync)renderer.compileAsync(screen,ortho).catch(()=>{})
let W=0,H=0,sw=0,sh=0,lastShadow=-1,lastMirror=-1
let crossing=null
function stopImprint(){
 if(!crossing)return
 uniforms.paperInk.value.dispose()
 uniforms.paperInk.value=null;uniforms.passing.value=-1;crossing=null
}
function imprint(print,pin){
 stopImprint()
 if(!print)return
 const tex=new T.CanvasTexture(print.tile)
 tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 uniforms.paperInk.value=tex
 uniforms.origin.value.set(print.u,1-print.v)
 uniforms.meet.value.copy(uniforms.origin.value)
 crossing={pin,start:null}
}
function expose(t,split){
 if(!crossing)return
 if(split){stopImprint();return}
 const {pin}=crossing
 crossing.start??=t
 const p=Math.max(0,Math.min(1,(t-crossing.start)/1.34))
 const goal=V(...pin).project(camera)
 if(goal.z<=1&&goal.z>=-1){
   const clamp=x=>Math.min(.86,Math.max(.14,x))
   uniforms.meet.value.set(clamp(.5*goal.x+.5),clamp(.5*goal.y+.5))
 }
 uniforms.passing.value=p
 if(p>=1)stopImprint()
}
// The first overlap with the distant relief uses a different material on
// BOTH silhouettes. Compile those variants during the approach, while the
// model is still hidden. compileAsync enumerates the materials immediately;
// only completion polling happens later. Never hold a swapped layer across
// a browser frame, or a turn away from the building.
function prepare(group,stage){
 if(!renderer.compileAsync)return
 const previous=renderer.getRenderTarget()
 const pending=[]
 const warm=target=>pending.push(renderer.compileAsync(target,camera,scene).catch(()=>{}))
 try{
   renderer.setRenderTarget(primaryTarget)
   warm(group)
   if(!stage?.sketch||!stage.layers?.length)return
   try{
     for(const apply of stage.layers)apply(true)
     warm(group)
     warm(stage.sketch)
     // compileAsync only visits colour materials. The depth pass reuses one
     // depth material per layer and applies the caster's paint & culling.
     const casters=new T.Group(),seen=new Set()
     const depthOf=o=>{
       const d=o.customDepthMaterial,m=o.material
       if(!o.castShadow||!d?.isMeshDepthMaterial||seen.has(d)||!m||Array.isArray(m))return
       if(o.isInstancedMesh||o.isSkinnedMesh||o.isBatchedMesh)return
       // Leave any existing custom depth shader owned by the scene alone.
       if(!/\|(detail|relief)$/.test(d.customProgramCacheKey()))return
       seen.add(d)
       d.side=m.shadowSide??(m.side===T.DoubleSide?T.DoubleSide:m.side===T.FrontSide?T.BackSide:T.FrontSide)
       d.map=m.map;d.alphaMap=m.alphaMap;d.alphaTest=m.alphaTest
       casters.add(new T.Mesh(o.geometry,d))
     }
     group.traverse(depthOf);depthOf(stage.sketch)
     if(casters.children.length)warm(casters)
     return Promise.all(pending)
   }finally{
     for(const apply of stage.layers)apply(false)
   }
 }finally{renderer.setRenderTarget(previous)}
}
let level=0
function resize(w,h,tier=0){
 if(W===w&&H===h&&level===tier)return
 level=tier
 const samples=level===2?0:4
 if(samples!==primaryTarget.samples){
   primaryTarget.dispose()
   primaryTarget.samples=samples
 }
 lastMirror=-1
 W=w;H=h;renderer.setSize(W,H,false)
}
function draw(t,view,opts){
 const {left,width,height,x,z,span,air,night,snow,focus}=view
 const target=opts.ridge?ridgeTarget:primaryTarget
 const mirror=opts.ridge?ridgeMirror:primaryMirror
 sw=width;sh=height
 if(target.width!==width||target.height!==height){
   target.setSize(sw,sh)
   const fraction=level===2?.32:level===1?.39:.45
   mirror.setSize(Math.ceil(sw*fraction),Math.ceil(sh*fraction));lastMirror=-1
 }
 if(opts.ridge)distanceWash.setSize(sw*(opts.diptych==='columns'?2:1),sh*(opts.diptych==='rows'?2:1))
 let u=uniforms
 u.blueHour.value=view.blueHour||0
 if(view.blueHour&&window.ShanHarbour){
   const boat=ShanHarbour.crossing(t)
   u.ferryWake.value.set(ShanPlaces.scroll.bay+boat.x,boat.z,boat.yaw)
 }
 const {pasture=0,blossom=0,sunset=0,pavilion=0,bian=0}=view
 u.seasons.value.set(pasture,blossom,sunset,pavilion)
 u.sai.value.set(view.border||0,view.passMoon||0)
 u.bian.value=bian
 u.gusu.value=view.gusu||0
 u.xiao.value=view.xiao||0
 u.xiaoLevel.value=(view.highWater||0)*5.23
 xiaoSurface.visible=u.xiaoLevel.value>.012
 u.tex.value=target.texture;u.depths.value=target.depthTexture;u.mirror.value=mirror.texture
 if(span>330&&view.craft){
   view.craft.forEach(({root,L},i)=>{
     const s=.5*L*root.scale.x
     hulls[i]?.set(root.position.x,root.position.z,s*Math.cos(root.rotation.y),-s*Math.sin(root.rotation.y))
   })
 }
 u.survey.value.set(view.surveyX||0,view.surveyWeight||0)
 if(span>330){
   const light=u.dawn.value.set(-772,114,-388).project(camera)
   light.set((light.x+1)*.5,(light.y+1)*.5,Math.min(.034,75/Math.max(70,span)))
 }
 u.incline.value=opts.incline||0;u.spread.value=opts.spread||0
 const detail=view.second
 u.second.value.set(detail?.x||0,detail?.opacity||0,detail?.progress||0)
 const inset=view.inlay
 const fan=view.fan
 if(fan)u.fan.value.set(fan.fraction,+fan.tall,fan.opacity,fan.progress)
 else u.fan.value.x=0
 const loan=view.beside
 if(loan)u.beside.value.set(loan.x,loan.y,loan.opacity,loan.opening)
 else u.beside.value.z=0
 u.ridgeWash.value=opts.incline||detail||inset||fan||loan?distanceWash.texture:null
 if(inset){
   u.onFace.value.copy(inset.map)
   u.inlay.value.set(inset.phase,inset.fitX,inset.fitY,+inset.paper)
 }else u.inlay.value.x=0
 expose(t,view.split)
 const music=view.cadence
 if(music){
   const age=music.seconds-music.onset
   u.reed.value.set(music.degree,(music.join?1.1:.63)*Math.exp(-age*(music.join?1.41:4.7)),age)
 }else u.reed.value.set(1,0,0)
 u.seaPatch.value=view.seaPatch||0
 u.shore.value=view.shore||0
 u.bareInk.value=view.bareInk||0
 u.cosmos.value=view.cosmos||0
 u.gorge.value.set(view.gorge||0,view.clearStream||0,view.rise||0,view.chill||0)
 u.lake.value=view.lake||0
 u.dew.value=view.dew||0;u.setting.value=view.setting||0;u.rain.value=Math.max(view.showers||0,u.lake.value*(view.wet||0));u.springMoon.value=view.springMoon||0
 u.macro.value=view.piece?.kind==='clay'?0:view.grasp||0
 u.time.value=t;u.aspect.value=sw/sh/(view.frameFraction||1);u.delta.value.set(1/sw,1/sh)
 u.midnight.value=view.midnight||0;u.gust.value=view.gust??40;u.echo.value=view.echo??40
 u.frost.value=view.frost||0;u.grove.value=view.grove||0
 u.moon.value=night;u.snow.value=snow;u.scale.value=span;u.air.value=air
 u.focus.value.copy(focus);u.eye.value.copy(camera.position)
 u.inversePV.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
 u.nearFar.value.set(camera.near,camera.far)
 u.lensH.value=view.aperture||1
 const azimuth=Math.atan2(Math.sin(view.yaw),Math.cos(view.yaw))
 const orbit=Math.sin(azimuth)*.53
 const dawn=.448-.212*Math.sin(x/179+.426)
 const local=.465+.122*Math.sin(x/173)
 const scale=Math.min(1,Math.max(0,(span-71)/204))
 const trajectory=.57+.43*Math.cos(x/166+1.27)
 const hour=scale*(1-night)
 u.sunUV.value.set(local+(dawn-local)*scale+orbit+.17*night,
   .793-view.pitch*.76+.035*Math.sin(x/152)+hour*(.122*trajectory-.036))
 u.sunStrength.value=Math.min(1,Math.max(0,1.59*Math.cos(azimuth)+.11))
 u.sunUV.value.y+=Math.max(0,Math.min(.15,view.pitch*.95))*Math.min(1,Math.max(0,-camera.projectionMatrix.elements[9]*2.5))
 if(u.shore.value>.001)u.sunStrength.value*=1-u.shore.value
 if(u.lake.value>.001){
   const d=V(-.993,.161,-.12).normalize(),m=d.clone().multiplyScalar(300).add(camera.position).project(camera)
   const strength=Math.max(0,Math.min(1,3.5*(camera.getWorldDirection(V()).dot(d)-.61)))
   u.sunUV.value.lerp(new T.Vector2(Math.min(1.4,Math.max(-.4,(1+m.x)*.5)),(1+m.y)*.5),u.lake.value)
   u.sunStrength.value+=(strength-u.sunStrength.value)*u.lake.value
 }
 u.sunStrength.value*=1-u.rain.value
 if(view.midnight>.01||view.cliff>.01||view.springMoon>.01){
   // Let the moon pass behind branches when the viewer turns.
   u.sunStrength.value=1
   const m=(view.springMoon>.01?V(-1,.144-.125*u.setting.value,-.3):view.cliff>.01?V(.344,.207,-1):V(-.236,.227,-1)).normalize().multiplyScalar(317).add(camera.position).project(camera)
   const mx=Math.min(2,Math.max(-1,(1+m.x)*.5)),my=Math.min(2,Math.max(-1,(1+m.y)*.5))
   u.sunUV.value.lerp(new T.Vector2(mx,m.z>1?2:my),Math.max(view.midnight,view.cliff,view.springMoon))
 }
 if(opts.ridge)u.sunUV.value.y=1.-(1.-u.sunUV.value.y)*Math.sqrt(u.lensH.value)
 // Never carry a city shadow into the next valley as the view opens.
 // At handscroll scale the illustration is composed from unshadowed washes.
 sun.shadow.intensity=1-Math.max(0,Math.min(1,(span-246)/138))
 const reach=Math.max(22,Math.min(260,span*.7))
 const sc=sun.shadow.camera
 const direction=V(-.92,1.08,-.77).lerp(u.west.value,sunset).lerp(V(-.81,.84,.59),u.xiao.value).lerp(V(-.48,.88,.78),view.crag||0).lerp(V(-.64,.98,.71),view.gusu||0)
 if(view.border)direction.lerp(V(.138,.251,-1).lerp(V(-.143,.347,-1),view.passMoon),view.border)
 sun.position.copy(focus).addScaledVector(direction,reach*2)
 sun.target.position.copy(focus);sun.target.updateMatrixWorld()
 Object.assign(sc,{left:-reach,right:reach,top:reach,bottom:-reach,near:1,far:reach*6});sc.updateProjectionMatrix()
 sun.intensity=3.65-3.01*night;hemi.intensity=1.58-1.05*night;rim.intensity=.48-.32*night
 hemi.color.set(0xfff6e7).lerp(new T.Color(0x658eca),night)
 sun.color.set(0xffdd98).lerp(new T.Color(0x4283ee),night)
 if(hour>.001){
   const north=Math.max(0,1-Math.pow((x+1080)/276,2))
   const mist=Math.max(0,1-Math.pow((x-1170)/273,2))
   const pearl=.36*trajectory+.51*north+.42*mist
   sun.color.lerp(new T.Color(0xeaf4ff),hour*pearl)
   sun.intensity*=1-hour*(.108+.084*trajectory+.086*north+.21*mist)
 }
 if(view.gorge>.001){
   const k=view.gorge,bleach=k*(.29+.32*view.rise+.66*view.chill)
   sun.intensity*=1-.26*bleach
   sun.color.lerp(new T.Color(0xc9eaff),bleach)
   hemi.color.lerp(new T.Color(0xb8dfea),k*.56)
   hemi.intensity+=.12*k
 }
 if(u.shore.value>.001){
   const k=u.shore.value
   sun.color.lerp(new T.Color(0xa5c9ed),u.cosmos.value*k)
   sun.intensity*=1-.573*u.cosmos.value*k
   hemi.intensity*=1-.36*u.cosmos.value*k
 }
 if(u.lake.value>.001){
   const wet=u.rain.value*u.lake.value
   sun.intensity*=1-.77*wet
   sun.shadow.intensity*=1-.82*wet
   hemi.intensity+=.51*wet
   hemi.color.lerp(new T.Color(0xb9d6e8),wet)
 }
 if(pasture+blossom>0){
   sun.color.lerp(colours.clear,pasture*.82+blossom*.53)
   hemi.color.lerp(colours.mist,pasture*.81+blossom*.36)
   hemi.intensity+=pasture*.14+blossom*.59
   rim.intensity+=blossom*.46
 }
 if(sunset>0){
   sun.color.lerp(colours.copper,sunset)
   hemi.color.lerp(colours.dusk,sunset)
   hemi.intensity*=1-.21*sunset
   rim.intensity*=1-.45*sunset
 }
 if(view.border>0){
   const evening=view.border*(1-view.passMoon)
   sun.color.lerp(colours.copper,evening)
   hemi.color.lerp(colours.dusk,evening)
   hemi.intensity*=1-.247*evening
 }
 if(view.gusu>0){
   sun.color.lerp(colours.clear,view.gusu*.49)
   hemi.color.lerp(colours.mist,view.gusu*.64)
   hemi.intensity*=1+.142*view.gusu
 }
 if(view.crag>0){
   sun.color.lerp(colours.clear,view.crag*.68)
   hemi.color.lerp(colours.mist,view.crag*.74)
   hemi.intensity*=1+.18*view.crag
 }
 if(view.xiao>0){
   sun.color.lerp(colours.clear,view.xiao*.63)
   hemi.color.lerp(colours.mist,view.xiao*.56)
   hemi.intensity*=1+.08*view.xiao
 }
 if(pavilion>0){
   sun.color.lerp(colours.ice,pavilion)
   hemi.color.lerp(colours.night,pavilion)
   sun.shadow.intensity*=1-.81*pavilion
   sun.intensity*=1-.644*pavilion
   hemi.intensity*=1-.314*pavilion
   rim.intensity*=1-.31*pavilion
 }
 renderer.setScissorTest(false)
 const interval=level===2?.125:level===1?.095:.07
 let reflected=false
 if(sun.shadow.map&&(t-lastMirror>interval||lastMirror<0||opts.force||opts.moving)){
   reflection.copy(camera)
   // A distant mountain behind the plain has already dissolved in haze.
   // Keep it out of the mirror as well, preserving the reflected arch.
   if(view.xiao>.001){
     reflection.far=Math.min(reflection.far,86+view.span+420*(1-view.xiao))
     const m=reflection.projectionMatrix.elements
     m[10]=-(reflection.far+reflection.near)/(reflection.far-reflection.near)
     m[14]=-(2*reflection.far*reflection.near)/(reflection.far-reflection.near)
   }
   const dir=camera.getWorldDirection(V()),waterY=6.18*(view.rise||0)+u.xiaoLevel.value
   reflection.position.y=2*waterY-reflection.position.y;dir.y*=-1;reflection.up.set(0,-1,0)
   reflection.lookAt(dir.add(reflection.position));reflection.updateMatrixWorld()
   if(camera.position.y>waterY+.13){
     // The mirror and its oblique near plane share the same waterline.
     // Even at ordinary river level, shoals have submerged foundations.
     const plane=new T.Plane(V(0,1,0),-waterY+.015).applyMatrix4(reflection.matrixWorldInverse)
     const n=plane.normal,m=reflection.projectionMatrix.elements
     const corner=new T.Vector4((Math.sign(n.x)+m[8])/m[0],(Math.sign(n.y)+m[9])/m[5],-1,(1+m[10])/m[14])
     const c=new T.Vector4(n.x,n.y,n.z,plane.constant)
     const denom=c.dot(corner)
     if(denom>1e-6){
       c.multiplyScalar(2/denom)
       m[2]=c.x;m[6]=c.y;m[10]=c.z+1;m[14]=c.w
     }
   }
   u.mirrorPV.value.multiplyMatrices(reflection.projectionMatrix,reflection.matrixWorldInverse)
   reflection.layers.disable(3)
   river.visible=false
   renderer.setRenderTarget(mirror)
   mirrorSky.set(night>.56?0x273954:0xfbe7bc).lerp(colours.mist,u.xiao.value*.51).lerp(colours.ice,pavilion).lerp(colours.copper,sunset)
   if(view.blueHour)mirrorSky.lerp(new T.Color(0x2963a0),view.blueHour)
   renderer.setClearColor(mirrorSky)
   renderer.render(scene,reflection)
   reflected=true
   river.visible=true
   lastMirror=t
 }
 renderer.shadowMap.needsUpdate=!sun.shadow.map||span<396&&(opts.force||opts.moving||t-lastShadow>.12)
 if(renderer.shadowMap.needsUpdate)lastShadow=t
 renderer.setRenderTarget(target);renderer.setClearColor(0xffebc6)
 // The reflection already updated the entire scene (including the hidden river).
 // Only visibility changed. Reuse transforms for this pass, never across draws.
 if(reflected&&scene.matrixWorldAutoUpdate){
   scene.matrixWorldAutoUpdate=false
   try{renderer.render(scene,camera)}finally{scene.matrixWorldAutoUpdate=true}
 }else renderer.render(scene,camera)
 renderer.setRenderTarget(opts.ridge?distanceWash:null);renderer.setViewport(left,view.bottom||0,sw,sh)
 if(opts.ridge)lastMirror=-1
 renderer.setScissor(left,view.bottom||0,sw,sh);renderer.setScissorTest(true)
 renderer.render(screen,ortho)
}
return {renderer,scene,camera,uniforms,prepare,resize,draw,river,imprint,stopImprint}
}
