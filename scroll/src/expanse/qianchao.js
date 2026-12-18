// 钱塘 · A tidal bore runs west. The edge of the crowd, the stone wall,
// the reflected wave and the sound field all use the same bank and clock.
window.ShanQianchao=function(T,root,land,riverMaterial){
 'use strict'
 const {group,batch,paint,rand,any,mix}=ShanBrush(T,root,980813)
 const {sin,cos,hypot,abs,min,max,exp,floor,PI}=Math
 const {ramp,n}=land
 const tau=2*PI,both=[-1,1],blocks=[]
 const {x:X,z:Z}=root.position
 const angle=.255,C=cos(angle),S=sin(angle),bankZ=-25,H=3.97
 const wall=(x)=>bankZ-x*S/C
 const along=(u,v)=>[C*u+S*v,bankZ-S*u+C*v]
 const quay=group(root,'长堤',0,0,bankZ),court=group(quay,'堤上候潮')
 quay.rotation.y=angle
 court.userData.access='chaoBank'
 const headlands=group(root,'海门'),water=group(root,'一线潮')
 const nearShore=group(quay,'临水')
 const ink=0x222325,umber=0x51342b,oak=0x895132,red=0xb62c1a,clay=0xbd7e47,
   gold=0xf2c661,paper=0xffedc7,teal=0x236863
 // Times are compositional. Faster water in mid-channel bows the tidal front.
 // A late, long drawdown leaves the water high after the crest passes.
 const period=31,speed=11.6
 function delay(z){
   const q=z-38
   return .00136*q*q+1.48*sin(.074*z)+.65*cos(.153*z)
 }
 function tide(t,x=X,z=Z+wall(x-X)){
   const age=(t+6)%period,front=176-speed*age
   const d=x-X-front-delay(z-Z)
   const ebb=1-ramp(22,30.95,age)
   const swell=exp(-abs(d)*(.012+.013*ramp(-6,1,d)))*ramp(0,3,age)*ebb
   const impact=ramp(-7,.75,d)*(1-ramp(1,15,d))+.38*ramp(10,16,d)*(1-ramp(16,24,d))
   return {front:front+X,swell,impact:impact*ebb,level:ramp(-.7,2,d)*ebb,phase:age/period}
 }
 // The parameter along the mesh follows the hydraulic jump. Keep vertices
 // concentrated on the steep face and the first few rolling crests.
 const shared={
   front:{value:0},ebb:{value:1},seconds:{value:0},screenH:{value:1},air:{value:0},
   mirror:riverMaterial.uniforms.mirror,mirrorPV:riverMaterial.uniforms.mirrorPV,
   origin:{value:new T.Vector2(X,Z)}
 }
 const reach=`
   uniform float front,ebb,seconds;
   float sq(float a){return a*a;}
   float bell(float x){return exp(-x*x);}
   float band(float a,float b,float x){return smoothstep(a,a+6.,x)*(1.-smoothstep(b-6.,b,x));}
   float edge(float x){return ${bankZ.toFixed(2)}-${(S/C).toFixed(7)}*x;}
   float delay(float z){
     return .00136*sq(z-38.)+1.48*sin(.074*z)+.65*cos(.153*z);
   }
   float breakAt(float z){
     return front+delay(z)+.31*sin(.39*z+.77*seconds)
       +.19*cos(1.18*z-2.09*seconds)+.136*sin(1.89*z+.93*seconds);
   }
   float extent(vec2 p){
     // Clear the lake and the other side of the watershed in the north.
     float y=p.y;
     float north=-68.+.23*max(0.,65.-p.x)+17.*smoothstep(34.,90.,-p.x);
     return smoothstep(-84.,-53.,p.x)*(1.-smoothstep(119.,160.,p.x))
       *smoothstep(north,north+9.,y)*(1.-smoothstep(114.,153.,y));
   }
   float boil(float z,float t){
     return .39*sin(.43*z+2.7*t)+.26*cos(1.42*z-3.7*t)
       +.15*cos(2.47*z+3.5*t)+.11*sin(4.92*z-6.5*t);
   }
 `
 const waterPaint=new T.ShaderMaterial({
   uniforms:shared,side:T.DoubleSide,transparent:true,depthWrite:true,forceSinglePass:true,
   vertexShader:reach+`
     varying vec3 spot,flow;
     varying vec2 motion;
     void main(){
       float q=position.x,z=position.z,t=seconds;
       float x=breakAt(z)+q;
       float wet=extent(vec2(x,z));
       float toe=z-edge(x);
       float wall=band(-31.,53.,x)*exp(-.23*abs(toe-1.));
       float rough=boil(z,t);
       float jump=smoothstep(-1.83,1.34,q);
       // The lower water folds under a breaking lip. Its flank advances
       // obliquely up the wall and fans back toward the centre of the river.
       float crest=bell((q-.56)*.44);
       float lip=bell((q-.15+.26*rough)*.72);
       float froth=bell((q-1.)*.22);
       float tail=smoothstep(1.1,5.,q)*exp(-.039*max(0.,q));
       float back=q-1.62*toe+.79*sin(.89*toe);
       float rebound=band(-32.,49.,x)*exp(-.051*abs(toe))*bell((back-1.8)*.27);
       float wind=.27*sin(.18*z+t)+.33*cos(.1*x+.4*z-1.7*t);
       float small=.5*sin(2.7*q+.62*z-3.42*t)+.45*cos(1.83*q-1.8*z+t);
       float phase=q*.551+1.1*wind+.33*rough+.34*t;
       float rollers=.71*cos(phase)+.38*cos(phase*1.93)+.31*small;
       float level=1.71*jump+(1.91+.32*rough)*crest+(.36+.86*rough)*lip;
       level+=.29*small*froth+tail*rollers;
       level+=wall*(.41*jump+.48*crest+.56*tail*rollers)+rebound*(.58+.44*small);
       level+=.19*jump*(wind+.55*rough);
       float roll=lip*(1.23+.49*rough)+.29*tail*sin(phase);
       float a=smoothstep(.0,.24,wet);
       x-=(roll+.17*froth*sin(2.4*q+2.85*z+.69*t))*a*ebb;z+=froth*.21*sin(1.55*z+t+q)*a*ebb;
       float ripple=.015*sin(.26*x-.41*z+2.13*t)+.007*cos(.57*x+.47*z-1.71*t);
       level+=.39*lip*sin(3.06*z+.41*t+3.*q)*cos(3.71*q+t);
       level+=.16*froth*sin(6.23*z+2.32*q+1.12*t)*cos(4.8*q-4.37*t);
       level+=.34*roll*sin(1.57*z-.2*q-2.91*t)*sin(1.8*q+.31*t);
       // Stop the sheet of water at the masonry. Only spray can clear it.
       float gap=mix(1.,smoothstep(-.48,.62,z-edge(x)),band(-33.,54.,x));
       level*=gap;
       float y=wet*(.084+ripple+ebb*level)-.032*(1.-a);
       flow=vec3(q,rough,wet);
       motion=vec2(rebound+wall*jump,rollers*tail);
       vec4 wp=modelMatrix*vec4(x,y,z,1.);
       spot=wp.xyz;
       gl_Position=projectionMatrix*viewMatrix*wp;
     }`,
   fragmentShader:reach+`
     uniform mat4 mirrorPV;
     uniform sampler2D mirror;
     uniform vec2 origin;
     uniform float air;
     varying vec3 spot,flow;
     varying vec2 motion;
     float hash(vec2 p){
       vec3 k=fract(p.xyx*.1031);
       k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);
     }
     float noise2(vec2 p){
       vec2 v=floor(p),f=fract(p);f=f*f*(3.-2.*f);
       return mix(mix(hash(v),hash(v+vec2(1,0)),f.x),
                  mix(hash(v+vec2(0,1)),hash(v+1.),f.x),f.y);
     }
     float swirl(vec2 a){
       mat2 tw=mat2(1.76,-1.34,1.34,1.76);
       float f=.54*noise2(a);
       a=tw*a+7.;f+=.27*noise2(a);
       a=tw*a+5.;f+=.13*noise2(a);
       return f+.06*noise2(tw*a+19.);
     }
     void main(){
       float t=seconds,q=flow.x,wet=flow.z;
       vec2 p=spot.xz-origin;
       vec3 ray=normalize(cameraPosition-spot);
       vec3 normal=normalize(cross(dFdx(spot),dFdy(spot)));
       float dist=length(cameraPosition-spot);
       float jump=smoothstep(-2.,2.,q)*ebb;
       // Before the bore the shallow water still ripples towards the sea.
       vec2 a=vec2(2.48*p.x+.88*p.y,.49*p.y-.35*p.x);
       float eddy=noise2(a*.34-vec2(t*.35,t*.26))-.5;
       float ridge=noise2(a*vec2(1.06,1.81)+vec2(-.46*t,t)+eddy*1.41)-.5;
       float fleck=noise2(a*vec2(2.4,4.98)+vec2(.18,t*.54)-.53*t+ridge*.86)-.5;
       float bite=eddy*.53+ridge*.81+.51*fleck;
       vec4 uv=mirrorPV*vec4(spot,1.);
       vec2 st=uv.xy/uv.w*.5+.5;
       st+=vec2(.018*ridge+.035*normal.x,.027*bite+.063*normal.z);
       vec3 reflected=texture2D(mirror,clamp(st,.001,.999)).rgb;
       float haze=pow(1.-clamp(ray.y,0.,1.),3.);
       vec3 jade=mix(vec3(.012,.078,.082),vec3(.154,.344,.355),.58+bite*.69);
       vec3 deep=mix(jade,vec3(.078,.179,.143),.55*jump);
       vec3 water=mix(deep,reflected,.058+.239*haze+.21*bite);
       float amber=exp(-abs(ray.z+.16+.19*bite)*9.);
       water+=vec3(.32,.208,.065)*amber*(.41+haze);
       water+=vec3(.77,.66,.39)*smoothstep(.49,.71,bite+.21*amber);
       // The rising wall of foam casts a broken reflection out in front
       // of its foot, even before the wave has touched the stonework.
       float reflectedY=(-q-1.)*ray.y/max(.085,-ray.x);
       float wake=smoothstep(.08,.94,reflectedY)*(1.-smoothstep(2.8,5.3,reflectedY+3.6*bite));
       wake*=smoothstep(.07,.61,-ray.x)*ebb*exp(-.024*abs(q));
       water=mix(water,vec3(.55,.668,.58),wake*(.43+.52*bite));
       float weight=ebb*wet;
       float wall=band(-34.,55.,p.x);
       float margin=p.y-edge(p.x);
       float wash=wall*exp(-.41*abs(margin-1.6));
       water=mix(water,vec3(.009,.065,.081),wash*.64);
       float swirlAtFoot=abs(margin-1.54-.82*cos(.49*p.x+.57*t)-1.28*eddy-.42*fleck);
       water+=vec3(.51,.63,.57)*wash*(1.-smoothstep(.06,.321,swirlAtFoot));
       if(q> -8.&&weight>.001){
         float roll=bell((q-.33)*.28);
         vec2 f=vec2(q+.81*spot.y+.119*sin(2.57*spot.y+t*.63)+2.06*t,p.y+.29*t);
         float body=swirl(f*vec2(.43,.54));
         vec2 fold=f+vec2(1.1*body,-.83*body);
         float lace=swirl(fold*2.37+vec2(.32*t,.17*t));
         float grain=noise2(fold*17.83-.65*t);
         float braid=body+.5*(lace-.5)+.21*(grain-.5);
         float distanceToLip=q-.83+.95*flow.y-4.21*(body-.5);
         float head=bell(distanceToLip*.31);
         float drum=motion.y;
         float foam=.94*head+.26*roll+max(0.,drum-.23)*1.33+.57*motion.x;
         float trail=exp(-.03*max(0.,q))*smoothstep(1.,7.,q);
         float white=foam+1.34*braid-.69+.34*trail-.23*bell(q+.98);
         float tint=smoothstep(.39,.82,white);
         float line=(1.-smoothstep(.012,.06,abs(lace-.49)))*smoothstep(.18,.58,white);
         float under=smoothstep(-5.,.13,q)*(1.-smoothstep(.36,3.4,q));
         float light=dot(normal,normalize(vec3(-.61,.78,-.42)));
         vec3 base=water*(.98+.44*light+.57*(body-.5));
         base=mix(base,vec3(.018,.096,.107),under*.7);
         base+=vec3(.14,.247,.226)*max(0.,drum+.73*motion.x);
         vec3 ice=mix(vec3(.027,.137,.131),vec3(.91,.969,.922),
           clamp(-.136+.61*body+.23*light+.81*(lace-.47)+.066*spot.y,.0,1.));
         ice+=.36*line+.25*(grain-.51);
         float boil=clamp(tint+.71*line,.0,1.);
         vec3 surge=mix(base,ice,boil);
         surge+=vec3(.41,.435,.376)*roll*smoothstep(26.,110.,dist);
         water=mix(water,surge,weight*smoothstep(-7.,-3.21,q));
       }
       // Let the common river wash through at scroll scale.
       float coverage=mix(1.,.06+.94*exp(-.039*abs(q))*ebb,air);
       gl_FragColor=vec4(water,smoothstep(.045,.86,wet)*coverage);
     }`
 })
 function grid(fine){
   const xs=[],zs=[],xyz=[],faces=[]
   function marks(acc,x,y,m){
     if(!fine)m=Math.ceil(m*.42)
     for(let i=0;i<m;i++)acc.push(mix(x,y,i/m))
   }
   marks(xs,-366,-20,32);marks(xs,-20,-4,8)
   marks(xs,-4,6.4,55);marks(xs,6.4,33,33);marks(xs,33,89,22)
   marks(xs,89,370,24);xs.push(370)
   marks(zs,-69,-40,19);marks(zs,-40,11,186)
   marks(zs,11,77,76);marks(zs,77,156,45);zs.push(156)
   const cols=xs.length
   for(let j=0;j<zs.length;j++)for(let i=0;i<cols;i++){
     xyz.push(xs[i],0,zs[j])
     if(i&&j){
       const k=i+j*cols
       faces.push(k-cols-1,k-1,k-cols,k-cols,k-1,k)
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(faces)
   const sheet=new T.Mesh(geo,waterPaint)
   sheet.name=fine?'卷霜雪':'一线白'
   sheet.layers.set(3);sheet.userData.noTouch=true;sheet.frustumCulled=false
   water.add(sheet)
   return sheet
 }
 const sweep=grid(false)
 let bore
 // Droplets are emitted in groups along the rolling lip. Each has its own
 // launch speed and elapsed flight time. The second set fans up from the
 // toe of the wall as the moving bore strikes each cluster of rocks.
 function spindrift(){
   const data=[],vel=[]
   function flecks(z,bank,count){
     const group=rand(),wind=rand(-1,1),burst=rand(.12,1.08)
     for(let j=0;j<count;j++){
       const mist=j%5===0
       data.push(z+rand(-.32,.32),bank,group+rand(-.11,.11))
       vel.push(rand(.16,.95)*burst,wind+rand(-.32,.32),rand(),mist?-rand(.42,1.41):rand(.009,.098))
     }
   }
   for(let i=0;i<1700;i++)flecks(i<885?rand(-45,18):rand(-44,134),0,18)
   for(let i=0;i<366;i++)flecks(rand(-30,49),1,33)
   for(let i=0;i<292;i++)flecks(rand(-3.94,5.2),2,28)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data,3))
   g.setAttribute('speed',new T.Float32BufferAttribute(vel,4))
   const m=new T.ShaderMaterial({
     uniforms:shared,transparent:true,depthWrite:false,
     vertexShader:reach+`
       uniform float screenH;
       attribute vec4 speed;
       varying vec3 dye;
       void main(){
         float z=position.x;
         float k=fract(position.z+seconds*.89);
         float x,y;
         if(position.y<.5){
           float dt=k*(.79+.4*speed.x);
           float force=.53+.55*speed.x;
           x=breakAt(z)+.38-(1.81+5.45*speed.z)*dt;
           y=3.36+.72*boil(z,seconds-.6*dt)+speed.z*.57;
           y+=dt*(6.85*force-6.71*dt);
           z+=speed.y*dt*1.49;
           y*=smoothstep(-.4,1.,z-edge(x))*extent(vec2(x,z));
         }else if(position.y>1.5){
           // Short jets thrown out above the first collision. Their drift
           // follows the travelling contact point along the oblique wall.
           float hit=breakAt(edge(front));
           x=hit+z-2.91*k*speed.z;
           float splash=.74+.26*sin(.78*hit+1.32*z);
           y=3.19+4.*k*(1.-k)*(1.38+2.66*speed.x)*splash;
           z=edge(x)+.34+speed.y+.7*k+1.14*speed.z;
           y*=band(-33.,53.,hit);
         }else{
           x=z;
           z=edge(x)+.42;
           float dt=(x-breakAt(z))/${speed.toFixed(2)}+.29*(position.z-.4)+.173;
           if(speed.z>.82)dt-=1.07;
           k=dt/(1.41+.52*speed.x);
           x-=(4.52+speed.y*3.81)*dt;
           y=2.38+dt*(7.22+4.94*speed.x-5.84*dt);
           z+=(speed.z*3.04-.54)*dt;
         }
         vec4 mv=modelViewMatrix*vec4(x,y,z,1.);
         gl_Position=projectionMatrix*mv;
         float d=max(.1,-mv.z);
         float size=abs(speed.w)*projectionMatrix[1][1]*.5*screenH/d;
         gl_PointSize=clamp(size,1.,109.);
         dye=vec3(smoothstep(0.,.15,k)*(1.-smoothstep(.58,1.,k))
             *smoothstep(.31,1.8,d)*smoothstep(.04,1.,y)*min(1.,size*1.79),speed.z,speed.w);
         if(dye.x<.001)gl_Position=vec4(3.,3.,3.,1.);
       }`,
     fragmentShader:`
       varying vec3 dye;
       void main(){
         vec2 v=gl_PointCoord-.5;
         float r=length(v);
         float a=dye.x*(dye.z<0.?.124*(1.-smoothstep(.03,.5,r)):1.-smoothstep(.14,.5,r));
         gl_FragColor=vec4(mix(vec3(.47,.654,.59),vec3(1.,1.,.96),dye.y+.21),a);
       }`
   })
   const points=new T.Points(g,m)
   points.layers.set(3);points.renderOrder=5
   points.name='碎玉飞沫';points.frustumCulled=false
   water.add(points)
   return points
 }
 let spray
 // A revetment of overlapping courses of stone. The slight downhill batter
 // leaves a strip of dark wet stone below a warmer granite coping.
 function stonework(){
   const b=batch(),fine=batch(),rail=batch()
   const tone=[0x9a8771,0x8e8170,0xb09a85,0x857363,0x9d8b7a]
   b.box(10,1.35,-7.6,80,4.92,14.98,0x766045)
   b.box(10,1.35,-.44,80,4.29,.67,0x544833)
   for(let row=0;row<8;row++){
     let u=-30
     while(u<49.99){
       const len=min(50-u,rand(1.23,2.76))
       b.box(u+len*.5,H-.245-.55*row,-.54+.092*row,len-.018,.534,1.09,
         row>4?any([0x53504a,0x5e6057,0x565c54]):any(tone))
       u+=len
     }
   }
   for(let row=0;row<14;row++){
     const d=1.09,v=-(row+.5)*d+.139
     const colors=row===0?[0xb5a68d,0xc2aa8b,0xcebea2,0xac947c]:tone
     let u=-30
     while(u<49.99){
       const len=min(50-u,rand(1.14,2.69))
       const h=H+rand(-.006,.006)
       fine.box(u+len*.5,h-.13,v,len-.016,.26,d-.016,any(colors))
       if(row===0)fine.box(u+len*.5,h-.288,.007,len-.014,.082,.155,0xaf9572)
       u+=len
     }
   }
   const worn=paint.clone()
   worn.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 stone;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstone=position;')
     s.fragmentShader='varying vec3 stone;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 a=stone.xz+vec2(.48,1.)*stone.y;
       float vein=sin(19.*a.y+2.4*sin(3.7*a.x)+1.4*cos(a.x+4.*a.y));
       vec2 p=floor(a*117.+2.*vein);
       vec3 k=fract(p.xyx*.1031);
       k+=dot(k,k.yzx+33.33);
       float fleck=fract((k.x+k.y)*k.z);
       diffuseColor.rgb*=.86+.25*fleck+.065*vein-.17*smoothstep(.96,.998,vein-.15*fleck);
     `)
   }
   b.finish('鱼鳞石塘',quay,worn).castShadow=true
   fine.finish('磨平的石板',nearShore,worn).castShadow=true
   // A waist-high wooden balustrade with turned heads and luminous ferrules.
   for(let i=0;i<=40;i++){
     const x=2*i-30,z=-.215
     rail.box(x,H+.47,z,.136,.96,.136,umber)
     rail.box(x,H+.093,z,.243,.186,.237,0x7e6d5c)
     rail.box(x,H+.89,z,.173,.062,.173,clay)
     rail.rings([[x,H+.92,z,.099],[x,H+.964,z,.109],[x,H+1.08,z,.067],[x,H+1.12,z,0]],oak,6)
     if(i===40)break
     rail.box(x+1,H+.31,z,1.96,.072,.073,umber)
     rail.box(x+1,H+.77,z,1.96,.125,.126,oak)
     rail.box(x+1,H+.84,z,1.96,.018,.136,clay)
     for(const d of [.36,1,1.64])rail.box(x+d,H+.52,z,.045,.474,.047,oak)
   }
   rail.finish('倚栏',court)
   const rock=batch()
   for(let i=0;i<187;i++){
     const x=rand(-31,51),z=rand(.72,3.71),size=rand(.36,1.51)
     if(z>2&&x>2&&x<18)continue
     const y=.64*size+1.47*max(0,cos(.47*x))**4*rand(.34,.79)
     rock.rings([[x,-.32,z,size],[x+.15,y*.72,z,size*.76,size*.73,.154],
       [x-.02,y,z+.19,.56*size,.47*size,.16],[x-.13,y+.06,z+.15,0]],
       any([0x554f44,0x69604d,0x44473f,0x474945]),6)
   }
   rock.finish('消浪的礁石',quay)
 }
 // Painted headlands leave an aperture of open sky at the river mouth.
 const terrain=[]
 function ridgeY(x,z){
   let y=-1
   for(const {cx,cz,w,r,rows,cols,heights} of terrain){
     const a=(.5+(x-cx)/w)*cols,b=(.5+(z-cz)/r)*rows
     if(a<0||a>=cols||b<0||b>=rows)continue
     const i=floor(a),j=floor(b),u=a-i,v=b-j,k=j*(cols+1)+i
     y=max(y,u+v<1?heights[k]*(1-u-v)+heights[k+1]*u+heights[k+cols+1]*v:
       heights[k+cols+2]*(u+v-1)+heights[k+1]*(1-v)+heights[k+cols+1]*(1-u))
   }
   return y
 }
 function ridges(){
   const b=batch(),p=batch()
   const isles=[
     [81,-48,64,29,11],[130,-50,63,41,23],[169,-56,69,48,37],[212,-33,59,38,30],
     [30,133,89,30,19],[93,138,76,34,35],[147,146,72,39,24],
     [224,179,97,53,57],[259,110,77,62,23]
   ]
   function relief(dx,dz,x,z,h){
     const l=hypot(dx,dz)
     const q=n(x*.068,z*.061),k=n(x*.174,z*.158)
     const silhouette=1.07-l+.19*q+.095*k
     return h*max(0,silhouette)**1.28*(.93+.19*n(x*.29,z*.07))-.87
   }
   for(const [cx,cz,w,r,h] of isles){
     let x,y,z
     const heights=[],rows=41,cols=72
     terrain.push({cx,cz,w:w*2.56,r:r*2.52,rows,cols,heights})
     b.cloth(cols,rows,(u,v)=>{
       const a=2.56*(u-.5),d=2.52*(v-.5)
       x=cx+a*w;z=cz+d*r;y=relief(a,d,x,z,h)
       heights.push(y)
       return [x,y,z]
     },()=>y<1.8?0x8d836e:y<9?0x435a49:y<25?0x25615d:0x32565d,
       ()=>.91+.17*n(x*.43,z*.41)+.22*n(x*.05,z*.15),true)
     for(let i=0;i<102;i++){
       const u=rand(-.96,.96),v=rand(-.91,.91)
       x=cx+w*u;z=cz+r*v;y=relief(u,v,x,z,h)
       if(y<1.7)continue
       const a=rand(.41,1.22)
       b.rings([[x,y-1.74,z,a*.84],[x,y+.67*a,z,1.31*a],[x-.13,y+1.12*a,z,.94*a],[x-.47,y+1.32*a,z,.049]],any([0x192f2c,0x1d3637,0x395241]),5)
     }
   }
   // As on the shared terrain, hide submerged faces in the mirror pass.
   const cliff=paint.clone()
   cliff.onBeforeCompile=s=>{
     s.vertexShader='varying float rockY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrockY=position.y;')
     s.fragmentShader='varying float rockY;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(rockY<-.03)discard;')
   }
   b.finish('江天两崖',headlands,cliff)
   // A small tower, open to the wind around each eave.
   const x=97,z=123
   const y=ridgeY(x,z)
   p.rings([[x,y-4.86,z,4.96],[x,y-.76,z,3.9]],0x56634d,8)
   for(let i=0;i<7;i++){
     let w=3.28-.268*i,base=y+2.32*i-1.26
     p.rings([[x,base,z,w],[x,base+2.17,z,w]],0x652f20,8)
     p.rings([[x,base+.42,z,w+.21],[x,base+.59,z,w+.18]],clay,8)
     p.rings([[x,base+1.66,z,w+1.44],[x,base+2.12,z,w+.5],[x,base+2.81,z,w-.2]],ink,8)
   }
   p.rings([[x,y+15.41,z,1.32],[x,y+17.81,z,.25],[x,y+19.3,z,0]],ink,8)
   p.finish('山上浮图',headlands)
 }
 stonework()
 ridges()
 // A pause between families is a place to walk up to the rail. The boy
 // lifts an arm first. Heads follow the crest and sleeves drop as it passes.
 const gestures=[]
 const dyes=[0x386260,0x293b42,0x756054,0xa05438,0xa69262,0xd6c6a1,
   0x815241,0x495d69,0x4b5d52,0xa68773,0xd9e1ce,0xc78b45]
 function obstruct(u,v,r){
   const [x,z]=along(u,v)
   blocks.push([x-r,x+r,z-r,z+r])
 }
 function parasol(b,x,y,z,w,color,detail){
   const h=y+1.102
   b.branch([x,y,z],[x,h+.09,z],.013,oak,.012,6)
   const rib=(u,v)=>{
     const a=tau*u,l=v*w
     return [x+cos(a)*l,h-.31*l-.19*l*l-.11*l*cos(a),z+sin(a)*l]
   }
   const m=detail?28:14
   b.cloth(m,2,rib,color,(_,v,i)=>(i%3?.91:1.08)*(1.27-.29*v))
   b.cloth(m,1,(u,v)=>rib(u,.92+.081*v),color===paper?red:gold)
   if(detail)for(let j=0;j<m;j++){
     const stroke=[0,.5,.925,1].map(t=>rib(j/m,t))
     b.cord(stroke,.004,clay,.0025,3)
   }
   b.oval(x,h+.04,z,.032,.08,.032,ink,6)
 }
 function crowd(){
   const distant=batch(),party=group(court,'大人与孩子')
   function spectator(u,v,turn,size,color,type,gesture='',sunshade){
     const woman=type==='woman',boy=type==='boy',young=boy||type==='girl'
     const close=gesture.length>0
     const coat=woman?any([0xf5e7c8,0xe39870,0xede3b1,0xf8e7d4]):color
     const belt=woman||young?any([red,0x9d361d,teal,0x8c4226]):any([0x473529,umber,0x544336])
     const skin=any([0xf8b982,0xcf885c,0xedb684,0xd49468])
     const seat=close?group(party,gesture,u,H,v):null
     if(seat){seat.rotation.y=turn;seat.scale.setScalar(size)}
     const a=close?1:cos(turn)*size,d=close?0:sin(turn)*size
     const count=close?15:6
     // Distant figures share a draw. Coordinates face downriver in the
     // same frame used by the rail and their collision footprints.
     const at=close?((x,y,z)=>[x,y,z]):((x,y,z)=>[u+a*x+d*z,H+y*size,v-d*x+a*z])
     const b=close?batch():distant
     function cloth(list,color){
       b.cloth(count,list.length-1,(t,_,i,j)=>{
         const [y,w,r,z=0]=list[j]
         return at(w*cos(t*tau),y,z+r*sin(t*tau))
       },color,1,true)
     }
     const hem=young?.41:woman?.105:.26
     const w=woman?.305:.258
     cloth([[hem,w,.224],[.64,.232,.199],[1.06,.165,.121]],color)
     cloth([[1.01,.162,.131],[1.21,.207,.146],[1.38,.192,.118],[1.435,.093,.089]],coat)
     cloth([[.995,.173,.142],[1.09,.179,.14]],belt)
     const boots=0x2c2824
     for(const sign of both){
       const x=.114*sign
       if(close||hem>.18){
         b.branch(at(x,.072,.04*sign),at(.097*sign,hem+.12,0),.068,0x55504a,.096,5)
         b.oval(...at(x,.063,.047*(1+sign)),.083*size,.053*size,.129*size,boots,6)
       }
       if(close){
         b.branch(at(.067*sign,1.417,.053),at(-.029*sign,1.229,.139),.019,paper,.016)
         b.branch(at(.058*sign,1.441,-.055),at(-.047*sign,1.42,-.084),.017,paper)
       }
     }
     if(close){
       cloth([[hem+.023,w+.003,.226],[hem+.045,w+.003,.225]],belt)
       for(let j=0;j<11;j++){
         const t=tau*j/11
         b.branch([(w+.003)*cos(t),hem+.043,.223*sin(t)],[.163*cos(t),1.047,.116*sin(t)],.003,belt,.002,3)
       }
       for(const sign of both)b.branch([-.107,1.013,-.105],[-.163+.041*sign,.58,-.173],.026,belt,.022,4)
       b.oval(-.11,1.042,-.114,.069,.054,.043,belt)
     }
     const head=close?batch():distant
     const r=young?.135:.109
     head.oval(...at(0,1.553,.026),r,.151,r,skin,close?13:6)
     head.oval(...at(0,1.61,-.019),r+.016,.121,r+.02,ink,close?12:6)
     if(woman||type==='girl'||type==='boy'){
       head.oval(...at(0,1.539,-.067),r,.1,r*.63,ink,close?10:5)
       for(const side of young?both:[0]){
         const x=side*.096
         head.oval(...at(x,1.701,-.078),.069,.063,.067,ink,close?9:5)
         if(close)head.oval(...at(x,1.681,-.072),.069,.026,.074,red,9)
       }
       if(woman){
         head.oval(...at(0,1.766,-.104),.104,.114,.082,ink,close?11:5)
         head.branch(at(-.164,1.703,-.106),at(.177,1.781,-.095),.009,gold,.007)
         if(close){
           for(const sign of both)head.branch(at(.14,1.766,-.076+.012*sign),
             at(.155,1.618+sign*.023,-.081),.004,gold)
           for(let j=0;j<5;j++)head.oval(.118,1.727+.033*cos(tau*j/5),-.104+.029*sin(tau*j/5),.031,.026,.027,red,7)
           head.oval(.145,1.735,-.102,.015,.019,.022,gold,7)
         }
       }
     }else if(type==='hat'){
       head.rings([at(0,1.65,-.03).concat(.344*size),at(0,1.84,-.029).concat(.048*size)],0xca9246,10)
     }else{
       head.oval(...at(0,1.694,-.025),.118,.104,.113,ink,close?12:6)
       for(const sign of both)head.branch(at(.04*sign,1.649,-.093),at(.083*sign,1.526,-.237),.026,ink,.013,4)
     }
     if(close){
       for(const sign of both){
         head.oval(.105*sign,1.542,.009,.021,.041,.02,skin,6)
         if(woman)head.oval(.111*sign,1.482,.012,.011,.023,.011,gold,6)
         head.oval(.049*sign,1.567,r+.016,.019,.006,.007,ink,6)
         head.oval(.052*sign,1.587,r+.01,.026,.006,.006,ink,6)
       }
       head.oval(0,1.536,r+.019,.019,.024,.017,skin,7)
       head.oval(0,1.485,r,.023,.008,.009,0x91351f,7)
       b.branch([0,1.382,0],[0,1.54,.029],.079,skin,.076,9)
     }
     let pointing
     for(const sign of both){
       const point=sign<0&&(gesture==='指潮'||!close&&rand()<.16)
       const sleeve=point&&close?batch():b
       const x=sign*.197
       const start=at(sign*.162,1.334,0)
       const elbow=point?at(x,1.38,.298):at(x*1.33,1.049,.119)
       const hand=point?at(x,1.55,.617):at(x*.62,1.131,.317)
       sleeve.branch(start,elbow,.098,coat,.131,close?10:5)
       sleeve.branch(elbow,hand,.136,coat,.084,close?10:5)
       if(close){
         sleeve.oval(elbow[0],elbow[1]-.032,elbow[2],.132,.159,.117,coat,9)
         const edge=hand.map((v,i)=>mix(v,elbow[i],.147))
         sleeve.branch(edge,hand,.096,paper,.09,10)
         sleeve.oval(hand[0],hand[1],hand[2]+.035,.041,.05,.085,skin,9)
         if(point){
           sleeve.branch([x,1.58,.701],[x,1.613,.786],.016,skin,.011)
           pointing=group(seat,'指潮的手',...start)
           sleeve.finish('袖',pointing).position.set(...start.map(v=>-v))
         }
       }
     }
     if(sunshade)parasol(b,...at(.11,1.125,.319),.689,sunshade,close)
     if(close){
       b.finish('看潮人',seat)
       const face=group(seat,'循声转头',0,1.44,0)
       head.finish('发髻与巾帻',face).position.y=-1.44
       gestures.push({seat,face,pointing,turn,u,v,tick:rand(0,tau)})
     }
     obstruct(u,v,.132*size)
   }
   spectator(.36,-.96,1.19,.972,0x7f2f21,'woman','扶儿')
   spectator(1.47,-.81,1.07,.794,0xe6a037,'boy','指潮')
   spectator(5.48,-.78,.39,.866,0x467a77,'girl','听潮')
   spectator(6.84,-1.22,.64,1.01,0x32555d,'man','远眺')
   spectator(5.36,-1.94,.45,.95,0xa24636,'woman','持伞',0xd53d1c)
   spectator(-.58,-2.15,.9,1.04,0x304144,'man','侧望')
   for(let row=0;row<4;row++){
     let u=-27
     while(u<48){
       u+=rand(.82,1.61)
       if(u> -1&&u<7||row>0&&u> -6&&u<3||rand()<row*.132)continue
       const v=-.815-1.15*row+rand(-.17,.12)
       const type=any(['woman','man','hat','man','woman','girl','man','boy'])
       const size=rand(.93,1.06)*(type==='boy'||type==='girl'?.71:1)
       spectator(u,v,rand(-.17,1.1),size,any(dyes),type,'',
         type==='woman'&&row>0&&rand()<.36?any([0xb0391e,0x9c3622,0xf4c460,paper]):null)
     }
   }
   distant.finish('长堤上的人们',court)
 }
 function stir(t){
   for(const {seat,face,pointing,turn,u,v,tick} of gestures){
     const [x,z]=along(u,v)
     const d=x-(tide(t).front-X+delay(z))
     const follow=ramp(-14,29,d)
     const flinch=ramp(-6,1,d)*(1-ramp(1,14,d))
     const point=ramp(-65,-35,d)*(1-ramp(-6,7,d))
     const rest=ramp(67,138,d)
     const turnBack=follow-rest
     seat.rotation.y=turn-.33*turnBack+.017*sin(tick+t)
     face.rotation.y=.27*cos(tick)*sin(.57*t+tick)-.68*turnBack
     face.rotation.x=.087-.036*sin(tick+t*.79)+.18*flinch
     seat.rotation.x=-.056*flinch+.006*sin(tick+t)
     if(pointing)pointing.rotation.x=1.37*(1.-point)-.097*sin(t*3.22)
   }
 }
 let peopled=false
 // A strip of swaying silk marks the wind before the first white line.
 // The poles, the gallery poles and the crowd are on the same floor.
 const banners=[]
 function gardens(){
   const b=batch(),tree=batch(),canopy=batch()
   for(const [x,z,h] of [[-9,-6.7,6.15],[10.8,-6.46,6.02],[31.4,-7,5.56],[46,-4.2,5.46]]){
     b.branch([x,H,z],[x,H+h,z],.079,oak,.042,8)
     b.oval(x,H+h,z,.105,.143,.105,gold,8)
     b.branch([x,H+h-.26,z-.24],[x,H+h-.26,z+.24],.038,umber)
     b.rings([[x,H,z,.24],[x,H+.11,z,.23],[x,H+.42,z,.14]],0x8a7363,8)
     obstruct(x,z,.18)
     const flag=batch()
     for(const side of both){
       flag.cloth(38,6,(u,v)=>[-(3.09+.81*(v-.5)**2+.26*side)*u,H+h-.28-.49*v-.56*(side+1)/2,z+.046*side],
         (u,v)=>v<.1||v>.9||u>.94||u<.04?gold:side===1?0xb52e19:0xd89941)
     }
     const silk=flag.finish('猎猎秋风',nearShore)
     silk.position.x=x
     const pos=silk.geometry.attributes.position
     banners.push({pos,start:pos.array.slice(),x})
   }
   for(const [x,z,h] of [[-23,-9,6.78],[-14,-8.2,7.27],[-1.75,-13.55,5.53],[21.1,-8.63,6.44],[39,-6.91,5.2]]){
     const o=[x,H,z],mid=[x+.34,H+2.23,z+.49],top=[x+.93,H+h*.65,z+.27]
     tree.cord([o,mid,top],.31,umber,.134,8)
     obstruct(x,z,.33)
     const faint=x===21.1||x===-14
     for(let i=0;i<8;i++){
       const theta=i*2.4,dx=cos(theta),dz=sin(theta),r=rand(1.96,3.38)
       const end=[x+dx*r,H+h-i*.41,z+dz*r+.62]
       const fork=[mix(top[0],end[0],.65),end[1]-.95,mix(top[2],end[2],.57)]
       tree.cord([i>=5?mid:top,fork,end],.11,umber,.045,7)
       tree.branch(fork,[end[0]+.41*dz,end[1]-.27,end[2]-.41*dx],.064,umber,.017)
       for(let j=0;j<7;j++){
         const a=rand(.45,1.42),tx=end[0]+rand(-1.24,1.24),tz=end[2]+rand(-.95,.95),ty=end[1]+rand(-.35,.35)
         const c=any(faint?[0x596441,0x685e41,0x254e42,0x427050]:[0xb2601c,0x993919,0xbf8220,0xe4ae37])
         canopy.oval(tx,ty,tz,a,.42*a,.85*a,c,6,rand(-.2,.23))
         for(let k=0;k<14;k++){
           const f=rand(0,tau),d=rand(.83,1.22)*a
           const u=tx+cos(f)*d,v=tz+sin(f)*d*.81,y=ty+rand(-.32,.4)
           const w=rand(.05,.19)
           tree.plane([u-w,y,v],[u,y+w*.63,v+w],[u+1.45*w,y+w,v],[u,y-w*.46,v-w],c,rand(.65,1.46))
         }
       }
     }
   }
   // A tiled roof shelters a few people on the raised rear edge.
   for(const [x,z] of [[-20,-11.3],[10.1,-11.4],[30.6,-11.22],[44.2,-11.3]]){
     const w=5.21
     for(const s of both){
       for(let j=-2;j<=2;j++){
         const u=x+j*1.97,d=z+s*1.96
         b.branch([u,H,d],[u,H+3.5,d],.113,0x813221,.089,8)
         b.branch([u,H+2.65,d],[u+.68,H+3.28,d],.056,oak)
         b.branch([u,H+2.65,d],[u-.68,H+3.28,d],.056,oak)
         b.box(u,H+3.34,d,.29,.23,.33,clay)
         obstruct(u,d,.12)
       }
       b.box(x,H+3.32,z+s*1.96,8.94,.16,.24,umber)
       b.box(x,H+3.47,z+s*1.96,9.24,.08,.29,clay)
       const roof=(u,v)=>[x+(u*2-1)*(w-.96*(1-v)),
         H+5.09-1.84*v**.63+.59*(u*2-1)**4*v,z+v*s*2.87]
       b.cloth(45,8,roof,0x3a4b46,(u,v,i)=>i%2?.79:1.21)
       for(let i=0;i<45;i++)b.branch(roof(i/45,1),roof((i+1)/45,1),.084,umber)
     }
     b.box(x,H+5.074,z,8.77,.187,.178,0x4f554a)
   }
   b.finish('歇脚长廊',nearShore)
   tree.finish('枝干与金叶',nearShore)
   canopy.finish('绕堤云树',nearShore)
 }
 function silk(t){
   for(const {pos,start,x} of banners){
     const gust=t*.98+x
     const arrival=tide(t,X+C*x).swell
     for(let k=0;k<start.length;k+=3){
       const u=-start[k],v=start[k+1],z=start[k+2]
       const phi=2.91*u-4.7*t+.11*v+.25*z
       const flap=sin(phi)+.28*sin(phi*1.91+.53*gust)
       pos.array[k+1]=v+u*(.055*flap-.18+.10*arrival)
       pos.array[k+2]=z+u*(.22+.13*sin(gust)+.055*cos(phi))
     }
     pos.needsUpdate=true
   }
 }
 // A small flock wheels out over the channel and climbs before the water.
 // Wings bend at the elbow. The inner birds turn before the outer ones.
 function gulls(){
   const b=batch(),flights=[]
   for(let i=0;i<8;i++){
     const x=rand(-7,9),z=rand(-11,11),y=rand(0,2.1)
     const size=rand(.86,1.41),phase=rand(0,tau),first=i*20
     for(const sign of both){
       b.cloth(4,1,(u,v)=>[u*size*sign,0,(.22-.34*v-.39*u*u)*size],
         u=>u>.83?0x393938:0xfbf3d8)
     }
     flights.push({x,y,z,phase,first,i})
   }
   const wing=b.finish('惊起的白鸥',nearShore)
   wing.frustumCulled=false;wing.castShadow=false;wing.userData.noTouch=true
   const pos=wing.geometry.attributes.position,base=pos.array.slice()
   return (t,age)=>{
     const yaw=age*tau/period
     for(const {x,y,z,phase,first,i} of flights){
       const a=yaw+.037*i
       const flap=t*5.6+phase,lift=ramp(2,8,age)*ramp(24,16,age)
       const px=66+x+27*cos(a),pz=29+z-24*sin(a)
       const py=3.62+y+lift*7.42+.29*sin(flap)+2.2*cos(a-1)
       for(let j=first;j<first+20;j++){
         let u=base[3*j],v=base[3*j+2]
         const angle=.22+.62*cos(flap-abs(u)*.98)+.11*sin(4.*a)
         const arc=u*cos(angle)
         pos.setXYZ(j,px+arc*cos(a)+v*sin(a),py+abs(u)*sin(angle)-.19*u,pz-arc*sin(a)+v*cos(a))
       }
     }
     pos.needsUpdate=true
   }
 }
 let birds
 // Eye clearance over moving water. This is a soft upper envelope of the
 // breaking face so a freely moved eye need not ride each individual ripple.
 function surface(x,z){
   x-=X;z-=Z
   if(x< -84||x>160||z< -68||z>153)return 0
   const north=-68+.23*max(0,65-x)+17*ramp(34,90,-x)
   const toe=z-wall(x)
   if(z<north||toe<.12&&x>-32&&x<52||ridgeY(x,z)>.16||land.height(X+x,Z+z)>.16)return 0
   const wet=ramp(-84,-53,x)*ramp(160,119,x)*ramp(north,north+9,z)*ramp(153,114,z)
   const q=x-shared.front.value-delay(z)
   const hit=ramp(-31,-25,x)*ramp(53,47,x)*exp(-.23*abs(toe-1))
   return wet*(.085+shared.ebb.value*(2.14*ramp(-3,1,q)+
     (3.03+1.54*hit)*exp(-((q/4.7)**2))+.43*hit*ramp(0,2,q)))
 }
 function ground(x,z){
   const u=C*x-S*(z-bankZ),v=S*x+C*(z-bankZ)
   const stone=u>=-30&&u<=50&&v>=-15&&v<=0?H:0
   const y=max(stone,ridgeY(x,z))
   return y>0?max(y,land.height(X+x,Z+z)):null
 }
 function update(t,dt,near,camera,hush,ride,view){
   const a=tide(t),age=a.phase*period
   shared.front.value=a.front-X
   shared.ebb.value=1-ramp(22,30.95,age)
   shared.seconds.value=t
   shared.screenH.value=view.height
   shared.air.value=ramp(67,175,view.span)
   const local=near&&hypot(view.x-X,view.z-Z)<108
   const fine=local&&view.span<116
   court.visible=nearShore.visible=local
   if(local&&!peopled){crowd();gardens();birds=gulls();peopled=true}
   if(local){stir(t);silk(t);birds(t,age)}
   if(fine&&!bore)bore=grid(true)
   if(fine&&!spray)spray=spindrift()
   if(spray)spray.visible=fine&&a.front-X> -102&&a.front-X<155
   sweep.visible=!fine
   if(bore)bore.visible=fine
 }
 return {update,blocks,floor:ground,tide,surface}
}
