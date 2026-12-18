// 青绿江山 · 取意《千里江山图》中两岸相望的木桥、桥亭和石青叠嶂。
// 本段依现有山谷另辟湖山。湖面、峰顶和村径均是世界中的实体。
window.ShanBlueridge=function ShanBlueridge(T,root,land){
 'use strict'
 const {min,max,sin,cos,abs,hypot,atan2,pow,PI,floor}=Math,tau=2*PI
 const {group,batch,rand,any,mix,paint,light}=ShanBrush(T,root,115847)
 const {ramp,n}=land,seq=(count,fn)=>Array.from({length:count},(_,j)=>fn(j/(count-1),j))
 const V=(...v)=>new T.Vector3(...v),both=[-1,1],blocks=[]
 const H=70.5,valley=group(root,'重峦',0,H,0)
 const far=group(valley,'远岫'),nearby=group(valley,'石青与石绿'),bridge=group(nearby,'长桥')
 const close=group(bridge,'过桥'),village=group(nearby,'两岸人家')
 bridge.userData.access='jadeWalk'
 const dark=0x241e1c,post=0x53281a,red=0x983819,wood=0x834626,oak=0xbb7e3d,
   trim=0xe8c177,slate=0x1c3233,stone=0x86735c,ink=0x182623
 const w=120,d=144,x0=-72,z0=-78,step=.75
 const bank=(x,z)=>land.height(x+root.position.x,z+root.position.z)-H
 // Each of the coloured slopes has its own fall line and its own transition
 // from warm earth through malachite to azurite. Smaller peaks interrupt
 // the long aprons, several shouldering the same summit.
 const peaks=[
   [-39,-16,23,26,73,1],[-44,-24,12,16,65,.81],[-37,-5,15,21,61,.42],
   [-49,4,17,27,54,1],[-34,-28,17,17,57,.16],[-25,-18,11,16,46,1],
   [-33,12,17,19,43,.12],[-31,19,18,13,41,.94],[-35,29,14,15,32,.4],
   [-25,7,13,14,35,1],[-21,-8,12,14,24,.18],[-17,15,10,13,18,.6],
   [-17,-25,12,13,27,.08],[-12,-30,11,10,16,.84],[-14,23,11,15,11,1],
   [-26,-53,20,18,50,.32],[-16,-58,22,18,58,1],[-4,-55,16,18,39,.89],
   [-10,-42,12,16,30,.14],[0,-45,10,14,23,1],
   [14,-53,17,19,38,.07],[14,-45,11,17,30,.88],[23,-45,17,19,26,.38],
   [26,-26,13,16,17,1],[29,-18,9,12,12,.27],[19,-26,9,10,10,.18],
   [-32,42,22,16,31,1],[-13,43,14,18,29,.93],[-5,38,14,13,16,.1],
   [8,38,14,17,14,1],[20,27,11,12,9,.23],[20,20,8,10,6,.85],
   [11,5,4,5,6.9,.87],[13,7,6,6,4.7,.21],[10,9,4,5,3.1,.99]
 ]
 const noise=`
   float fleck(vec2 a){
     vec3 p=fract(a.xyx*.1031);p+=dot(p,p.yzx+33.33);
     return fract((p.x+p.y)*p.z);
   }
   float stain(vec2 a){
     vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);
     return mix(mix(fleck(i),fleck(i+vec2(1.,0.)),f.x),
                mix(fleck(i+vec2(0.,1.)),fleck(i+1.),f.x),f.y);
   }`
 const timber=paint.clone()
 timber.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 beam;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nbeam=position;')
   shader.fragmentShader=noise+'varying vec3 beam;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 uv=vec2(beam.z+.58*beam.x,beam.y-.33*beam.x);
     float knots=stain(uv*5.81);
     vec2 p=vec2(beam.z*6.,beam.x*.83+beam.y*.48);
     if(beam.y<3.26)p=uv*vec2(.66,7.);
     float grain=stain(p*13.+knots);
     float fibre=stain(p*3.3+.78*grain);
     diffuseColor.rgb*=.54+.36*knots+.39*fibre+.24*grain;
   `)
 }
 const mineral=new T.ShaderMaterial({
   side:T.DoubleSide,vertexColors:true,
   vertexShader:`
     varying vec3 p,dye,N;
     void main(){
       p=position;dye=color;N=normal;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
   fragmentShader:noise+`
     varying vec3 p,dye,N;
     void main(){
       vec3 face=normalize(N);
       float ash=stain(p.xz*.22+p.y*.026),paper=stain(p.xz*5.6-p.y*.33);
       vec2 line=vec2(p.z+p.x*.69+.061*p.y,p.y+p.x*.057);
       float bent=stain(line*vec2(.29,.067));
       line.x+=1.27*ash+.26*paper+1.8*bent;
       float fold=stain(line*vec2(.76,.092));
       float slash=stain(line*vec2(1.93,.17)+vec2(fold*.66,.34));
       float hair=stain(line*vec2(8.3,.57)-.44*slash);
       float dry=stain((p.xz+vec2(-.23,.12)*p.y)*vec2(12.,23.));
       float crack=(1.-smoothstep(.016,.073,abs(fold-.32)))*smoothstep(.21,.61,slash+.13*dry);
       float brush=(1.-smoothstep(.016,.064,abs(slash-.36)))*smoothstep(.18,.79,dry+.11*paper);
       float altitude=dye.x+.132*ash+.073*paper-.132*fold+.023;
       float crest=smoothstep(.76,.96,altitude);
       vec3 earth=mix(vec3(.283,.106,.016),vec3(.982,.489,.062),.38*ash+.64*paper);
       vec3 jade=mix(vec3(.034,.469,.213),vec3(.071,1.,.596),.62*crest+.31*ash);
       vec3 blue=mix(vec3(.001,.054,.588),vec3(.001,.298,1.42),.26+.67*crest);
       vec3 mantle=mix(jade,blue,smoothstep(.12,.87,dye.y+.34*crest-.19));
       vec3 c=mix(earth,mantle,smoothstep(.16,.79,altitude));
       float rim=stain(p.xz*vec2(2.7,1.62)+paper*.55);
       float lichen=smoothstep(.61,.83,rim+.18*hair)*smoothstep(.48,.68,face.y+.53*crest)*smoothstep(.09,.53,altitude);
       float dots=smoothstep(.53,.74,stain(line*.43)*.7+.33*paper);
       float flake=1.-(.33*brush+.58*crack+.56*lichen+.22*dots);
       c*=max(.044,flake)*(.41+.47*fold+.35*slash+.18*hair+.27*dry);
       c*=.57+.24*face.y-.33*face.z+.157*face.x+.18*ash;
       c*=mix(vec3(.14,.39,.33),vec3(1.),smoothstep(-21.,7.,p.y+4.*(ash-.37)));
       float foot=smoothstep(-27.,6.,p.y+12.*(ash-.47)+7.*(fold-.46));
       c=mix(mix(vec3(.014,.041,.031),vec3(.11,.61,.5),.41+.43*ash-.22*face.z)*max(.127,flake)*(.34+.31*slash+.26*fold+.13*hair+.17*dry),c,foot);
       c=mix(vec3(.039,.133,.126)*(.33+ash+face.y),c,dye.z);
       gl_FragColor=vec4(c,1.);
     }`
 })
 function shape(x,z){
   const u=x+.76*n(x*.14,z*.18)+.25*n(x*.48,z*.45),v=z+1.17*n(x*.12,z*.19)+.18*n(x*.49,z*.59)
   const base=bank(x,z),r=hypot((x-3)/25,z/33),edge=min(x-x0,z-z0,x0+w-x,z0+d-z)
   const a=n(x*.31,z*.26),j=n(x*.57,z*.81)
   const b=ramp(0,13,edge),slope=1-ramp(1.005,1.865,r+ramp(.94,1.22,r)*(.18*n(x*.14,z*.11)+.041*a+.037*j))
   let y=3.02+1.79*n(x*.26,z*.14)+.55*a+.28*j-5.4*ramp(.96,.64,r)
   y=mix(base-6,y,slope)
   y+=ramp(.87,1.26,r)*(3*a+8*n(.137*x,.081*z)+3*j)
   if(r>1.03&&r<1.15)y=max(y,.71)
   const apron=min(0,y)
   let tint=.21,tone=.01
   for(let i=0;i<peaks.length;i++){
     const [px,pz,rx,rz,h,k]=peaks[i]
     if(abs(px-u)>rx*1.3||abs(pz-v)>rz*1.3)continue
     let dx=(u-px)/rx,dz=(v-pz)/rz
     const f=min(1,dx*dx+dz*dz)
     dx+=f*.239*sin(i*4.6);dz+=f*.262*cos(i*2.12)
     const bearing=atan2(dz,dx)+.31*f
     const groove=abs(sin(3*bearing+.51*cos(6*bearing)+i))+.41*abs(sin(8*bearing+i))
     const q=hypot(dx,dz)*(.84+.19*groove+.046*a)
     if(q>=1)continue
     const t=pow(1-pow(q,1.712+.15*sin(i)),1.78+.158*cos(i))
     const peak=h*t*(1+.048*a+.014*j)-.42+apron*(1-ramp(0,.56,t))
     if(peak<y)continue
     y=peak;tint=k;tone=t
   }
   // A village shelf on each shore, drawn low enough for the last planks
   // to run onto it without a break in the walking surface.
   const terrace=max(abs(x-1)-8,abs(abs(z)-26)-4.3)
   y=mix(y,1.19+.067*a+.041*j,ramp(3.3,.3,terrace))
   if(abs(z)<22)y=mix(y,min(y,1.17-1.8*ramp(21.9,18.2,abs(z))),ramp(2.39,1.21,abs(x)))
   y=mix(base-7,max(base+.59,y),b)
   const stain=min(b,max(slope,ramp(.36,4.1,y-base)))*ramp(-37,-3,y)
   return [y,max(tone,.52*ramp(2,45,y)),tint,stain]
 }
 // The fine surface is shared with picking and footsteps. The same grid
 // diagonal must be used for a point on either side of a triangle.
 let grid
 function mountain(step,parent){
   const b=batch(),dye=[]
   b.cloth(w/step,d/step,(s,t)=>{
     const x=s*w+x0,z=t*d+z0
     const [y,shade,hue,weight]=shape(x,z)
     dye.push(shade,hue,weight)
     return [x,y,z]
   },0xffffff,1,true)
   const m=b.finish('青碧峰峦',parent,mineral)
   m.geometry.setAttribute('color',new T.Float32BufferAttribute(dye,3))
   return m
 }
 mountain(3,far)
 const hint=new T.Mesh(new T.CircleGeometry(1,32).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x5a917e}))
 hint.position.x=3;hint.scale.set(25,1,33);far.add(hint)
 function fine(){
   if(!grid)grid=mountain(step,nearby).geometry.attributes.position
 }
 function rock(x,z){
   if(x<x0||x>=x0+w||z<z0||z>=z0+d)return -Infinity
   fine()
   const u=(x-x0)/step,v=(z-z0)/step,i=floor(u),j=floor(v),a=u-i,b=v-j,s=w/step+1
   const y=k=>grid.getY(i+j*s+k)
   return a+b<1?y(0)*(1-a-b)+y(1)*a+y(s)*b:y(s)*(1-a)+y(1)*(1-b)+y(s+1)*(a+b-1)
 }
 const deck=z=>3.31-2.09*max(0,abs(z)-4.5)/17.5,width=z=>abs(z)<=4.5?2.15:1.22
 const inPool=(x,z)=>hypot((x-3)/27,z/36)<1
 // Water at this elevation is a camera floor, but the foot traveller
 // must stop at its edge. Compress submerged cells into rows, leaving
 // the entire width of the deck open. Each row follows the visible bank.
 function waterline(){
   for(let z=-35;z<35;z+=.76){
     let from=null
     for(let x=-24;x<=31;x+=.38){
       const wet=inPool(x,z)&&rock(x,z)<-.12&&(abs(z)>22.6||abs(x)>width(z)+.78)
       if(!wet&&from!=null){blocks.push([from-.19,x-.19,z-.38,z+.38]);from=null}
       if(wet&&from==null)from=x
     }
   }
 }
 function ground(x,z){
   if(abs(z)<=22&&abs(x)<width(z))return H+deck(z)
   if(abs(x)<.76&&abs(z)>22&&abs(z)<29.36){
     const i=floor((abs(z)-21.903)/.574)
     return H+.029+rock((x<0?-.39:.39)+.078*sin(i*.67),Math.sign(z)*(22.19+.574*i))
   }
   const v=rock(x,z)
   if(inPool(x,z))return H+max(0,v,bank(x,z))
   if(v!==-Infinity&&v>bank(x,z))return H+v
   return null
 }
 // The four hips of the roof rise from the corners. Timber and tiles
 // share these curves, from the shallow eaves to the shorter central ridge.
 function roof(b,k,x,y,z,rx,rz,h,ridge,c=slate){
   for(const s of both)for(const end of [true,false]){
     function tile(u,v,lift=0){
       const a=2*u-1
       const dx=rx*v*(end?a:s),dz=(ridge+(rz-ridge)*v)*(end?s:a)
       const curl=h*.185*pow(abs(a),4)*v*v
       return [x+dx,y+h*pow(1-v,1.42)+curl+lift,z+dz]
     }
     b.cloth(k?34:14,k?8:4,(u,v)=>tile(u,v),c,(u,v,i,j)=>(.7+.39*(i%2)+.135*(j%2))*rand(.8,1.19))
     b.cloth(8,4,(u,v)=>tile(u,v,-.102),dark)
     b.cloth(k?26:9,1,(u,v)=>tile(u,1,-.118*v),post)
     b.cord(seq(k?17:8,u=>tile(u,1,.016)),.054,ink,.054,5)
     if(end)for(const a of [0,1]){
       const beam=seq(k?14:6,u=>tile(a,u,.05+.054*u))
       const p=beam.at(-1)
       beam.push([p[0]+.12*(2*a-1),p[1]+.197,p[2]+.12*s])
       b.cord(beam,.083,0x425858,.059)
     }
     if(!k)continue
     k.cord(seq(21,u=>tile(u,1,-.094)),.021,oak)
     for(let i=0;i<=15;i++){
       const a=i/15
       k.cord(seq(6,v=>tile(a,v,.025)),.042,0x405556,.031,4)
       k.cord(seq(4,v=>tile(a,v,-.142)),.049,wood,.041,5)
       k.oval(...tile(a,1,-.127),.043,.046,.043,trim,5)
     }
   }
   b.box(x,y+h+.043,z,.187,.217,2*ridge+.134,ink)
   if(k)for(const s of both){
     b.cord([[x,y+h,z+s*(ridge-.3)],[x,y+h+.16,z+s*ridge],
       [x,y+h+.32,z+s*(ridge+.136)],[x,y+h+.47,z+s*(ridge+.128)]],.121,slate,.032)
   }
 }
 function crossing(){
   const b=batch(),k=batch(),c=batch(),top=deck(0)
   for(const s of both){
     // Longitudinal beams follow the grade. Brace timbers cross above
     // the water, and sit on pairs of posts below each transverse rail.
     for(let i=0;i<10;i++){
       const z=s*(4.5+1.75*i),y=deck(z),m=z+1.75*s,v=deck(m)
       const x=1.073
       b.box(0,y-.366,z,2.55,.188,.23,wood)
       for(const a of both){
         const side=a*x
         b.branch([side*.89,-.63,z],[side*.89,y-.45,z],.141,dark,.118,7)
         b.branch([side*.89,.08,z],[side*.89,.78,z],.165,0x493224,.13)
         b.branch([side*.89,.716,z],[side*.89,y-.31,m],.048,post,.052,5)
         b.branch([side*.89,y-.31,z],[side*.89,.716,m],.048,wood,.052,5)
         b.branch([side*.84,y-.25,z],[side*.84,v-.25,m],.142,dark,.142,5)
         b.box(side,y+.354,z,.126,1.31,.122,post)
         b.box(side,y+.968,z,.168,.078,.159,red)
         k.rings([[side,y+1.005,z,.084],[side,y+1.091,z,.067],[side,y+1.145,z,.006]],oak,6)
         for(const j of [.16,.39,.85]){
           const r=j===.85?.061:.043
           b.branch([side,y+j,z],[side,v+j,m],r,j===.85?red:wood,r,7)
         }
         for(let j=1;j<6;j++)k.box(side,mix(y,v,j/6)+.271,mix(z,m,j/6),.043,.214,.05,wood)
         for(const j of [.87,.24])k.oval(side-a*.069,y+j,z,.011,.023,.023,trim,5)
         if(i===9)b.box(side,v+.35,m,.138,1.24,.152,post)
       }
     }
     for(let i=0;i<70;i++){
       const z=s*(4.5+(i+.5)*.25),y=deck(z)
       b.box(0,y-.078,z,2.44,.156,.247,any([0x9a5d33,0x88502c,0x9a673b,0xa16738]))
       for(const a of both)k.oval(.936*a,y,z,.019,.008,.019,ink,5)
     }
     for(const a of both){
       const x=a*1.073
       blocks.push([x-.063,x+.063,min(4.5*s,22*s),max(4.5*s,22*s)])
     }
   }
   b.box(0,top-.279,0,4.35,.31,9.04,dark)
   for(let i=0;i<36;i++)b.box(0,top-.073,-4.375+i*.25,4.31,.146,.248,any([wood,0x996238,0x925530]))
   for(const s of both){
     for(const a of both){
       const x=s*1.775
       for(const z of [a*1.778,a*4.169]){
         const y=top+(abs(z)<2?3.34:2.65)
         b.branch([x,-.36,z],[x,top-.423,z],.192,dark,.161,9)
         b.branch([x,top,z],[x,y,z],.118,red,.109,12)
         b.branch([x,top,z],[x,top+.168,z],.18,stone,.163,10)
         for(const h of [top+.17,y-.35,y-.116])k.branch([x,h,z],[x,h+.041,z],.13,oak,.13,10)
         b.box(x,y-.205,z,.44,.113,.436,post)
         for(let j=0;j<3;j++){
           const w=.76+.152*j
           k.box(x,y+.135*j-.163,z,.164,.129,w,wood)
           k.box(x,y+.135*j-.113,z,w,.119,.164,red)
           k.box(x,y+.135*j-.111,z,.19,.132,.191,0x285250)
         }
         blocks.push([x-.135,x+.135,z-.132,z+.132])
       }
       b.box(s*1.53,top+.428,a*4.44,.958,.861,.111,post)
       blocks.push([s*1.53-.483,s*1.53+.483,4.44*a-.06,4.44*a+.06])
     }
     b.box(1.898*s,top+.183,0,.157,.37,8.92,post)
     for(const y of [.375,.853]){
       b.box(1.898*s,top+y,0,.232,.087,8.92,wood)
       k.box(1.898*s,top+y+.055,0,.194,.025,8.92,oak)
     }
     for(let i=-14;i<=14;i++)b.box(1.898*s,top+.615,.296*i,.055,.43,.06,red)
     blocks.push([s*1.898-.119,s*1.898+.119,-4.53,4.53])
     b.box(1.775*s,top+2.762,0,.19,.232,8.87,post)
     b.box(1.775*s,top+3.245,0,.214,.217,4.07,red)
     b.box(0,top+3.231,s*1.778,4.09,.265,.254,post)
     b.box(0,top+2.537,s*4.169,4.14,.215,.18,post)
     for(const a of both){
       k.branch([a*1.77,top+2.009,s*4.169],[a*1.224,top+2.54,s*4.169],.07,red,.114,6)
       k.branch([a*1.77,top+2.45,s*1.778],[a*1.131,top+3.171,s*1.778],.07,red,.124)
     }
     for(const z of [s*1.778,s*4.169])k.box(0,top+(abs(z)<2?3.17:2.465),z,3.507,.041,.276,oak)
     b.box(1.77*s,top-.695,0,.231,.241,8.92,post)
     for(const z of [-4.169,-1.778,1.778,4.169]){
       b.box(0,top-.505,z,4.22,.192,.257,wood)
       b.branch([1.775*s,.58,z],[.07*s,top-.56,z],.117,post,.077)
     }
   }
   roof(c,k,0,top+2.855,0,2.513,5.19,.922,3.271)
   roof(c,k,0,top+3.545,0,2.992,3.049,1.773,.823)
   // Painted coffering under the middle bay, held by transverse joists.
   for(let i=-8;i<=8;i++){
     const z=i*.38
     k.box(0,top+3.068,z,4.37,.123,.149,post)
     if(abs(i)%2===0)k.box(0,top+3.009,z,3.42,.032,.07,oak)
   }
   b.box(0,top+3.183,0,3.817,.115,6.55,0x325752)
   b.finish('梁、桩与栏楯',bridge,timber).castShadow=true
   c.finish('桥心重檐',bridge)
   k.finish('瓦当与斗栱',close)
 }
 // The observer above this lake has a different horizon from the river
 // below. Reflect only this basin, without changing the world's clip plane
 // or moving the global river. Meshes share geometry with their originals.
 const clock={value:0}
 function tarn(){
   const plane=new T.PerspectiveCamera(),mirror=new T.Scene(),target=new T.WebGLRenderTarget(480,320)
   const pv=new T.Matrix4(),dir=V(),sources=new Map()
   mirror.background=new T.Color(0xf4d39a)
   const plain=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
   const mineralWash=mineral.clone()
   mineralWash.fragmentShader=mineral.fragmentShader.replace('vec3 face=', 'if(p.y<0.)discard;vec3 face=')
   const m=new T.ShaderMaterial({
     uniforms:{lake:{value:target.texture},viewPV:{value:pv},time:clock},
     vertexShader:`
       varying vec3 point;
       void main(){
         vec4 p=modelMatrix*vec4(position,1.);
         point=p.xyz;
         gl_Position=projectionMatrix*viewMatrix*p;
       }`,
     fragmentShader:noise+`
       uniform sampler2D lake;
       uniform mat4 viewPV;
       uniform float time;
       varying vec3 point;
       void main(){
         vec2 p=point.xz;
         float t=time*.55;
         float a=stain(p*vec2(2.9,.57)+vec2(-t,.51*t))-.5;
         float b=stain(p*vec2(14.,2.2)+vec2(1.41*t,-t))-.5;
         float w=stain(p*vec2(.91,.41)+vec2(-.42*t,.26*t))-.5;
         vec3 dir=normalize(cameraPosition-point);
         vec4 q=viewPV*vec4(point,1.);
         vec2 uv=q.xy/q.w*.5+.5;
         uv+=vec2(.01*a+.007*w,.027*a+.016*b+.034*w);
         vec3 image=texture2D(lake,clamp(uv,.001,.999)).rgb;
         vec3 water=vec3(.034,.279,.243)+(.48*w+.21*a+.086*b)*vec3(.57,.51,.34);
         vec3 c=mix(water,image,.46+.33*pow(1.-clamp(dir.y,.0,1.),2.));
         float glitter=smoothstep(.31,.53,.72*a+.46*b+.41*w);
         float sheen=exp(-abs(dir.z-.14-.26*w)*4.6);
         c+=vec3(1.,.83,.49)*(.13*sheen+glitter*(.15+.76*sheen));
         gl_FragColor=vec4(c,1.);
       }`
   })
   const water=new T.Mesh(new T.CircleGeometry(1,64).rotateX(-PI/2),m)
   water.name='潭中倒影';water.position.x=3;water.scale.set(27,1,36);nearby.add(water)
   water.onBeforeRender=(renderer,scene,camera)=>{
     if(camera.position.y<H)return
     plane.copy(camera)
     plane.position.y=H*2-camera.position.y
     camera.getWorldDirection(dir);dir.y*=-1
     plane.up.set(0,-1,0);plane.lookAt(dir.add(plane.position));plane.updateMatrixWorld()
     pv.multiplyMatrices(plane.projectionMatrix,plane.matrixWorldInverse)
     for(const proxy of sources.values())proxy.visible=false
     nearby.traverseVisible(node=>{
       if(!node.isMesh||node===water||node.parent===close||node.userData.noTouch)return
       if(!sources.has(node)){
         let proxy
         if(node.isSkinnedMesh){
           proxy=new T.SkinnedMesh(node.geometry,plain)
           proxy.bind(node.skeleton,node.bindMatrix)
           proxy.boundingSphere=node.boundingSphere.clone()
         }else proxy=new T.Mesh(node.geometry,node.material===mineral?mineralWash:plain)
         proxy.matrixAutoUpdate=false
         mirror.add(proxy);sources.set(node,proxy)
       }
       const proxy=sources.get(node)
       proxy.matrix.copy(node.matrixWorld);proxy.matrixWorldNeedsUpdate=true;proxy.visible=true
     })
     const previous=renderer.getRenderTarget()
     renderer.setRenderTarget(target)
     try{renderer.render(mirror,plane)}
     finally{renderer.setRenderTarget(previous)}
   }
 }
 // The windows look across the foot of the bridge. Timber shutters,
 // pinched lattice, rain-dark plinths and washes of lime under grey tile.
 function hamlet(){
   const b=batch(),k=batch(),woodland=batch(),leaves=batch()
   for(const [x,z,rx,rz,h] of [[4.57,26.14,2.02,3.04,2.54],[-3.31,28.4,1.6,2.08,2.12],
     [-3.6,-26,1.93,2.86,2.49],[5.63,-28.1,2.03,2.11,2.81]]){
     const y=1.34,wall=any([0xf6dba5,0xffedc7,0xe6be8c])
     blocks.push([x-rx,x+rx,z-rz,z+rz])
     b.box(x,y-.328,z,2*rx+.38,.663,2*rz+.38,stone)
     b.box(x,y+h*.5,z,rx*2,h,rz*2,wall)
     b.box(x,y+h+.11,z,rx*2,.27,rz*2,post)
     for(const s of both){
       const u=x+rx*s,v=z+rz*s
       b.box(u,y+h*.55,z,.173,h*1.1,.144,wood)
       b.box(x,y+h-.123,v,2*rx+.35,.161,.152,post)
       b.box(u,y+h-.123,z,.152,.161,2*rz+.35,post)
       b.box(u,y+.169,z,.125,.214,2*rz+.12,post)
       b.box(x,y+.169,v,2*rx+.12,.214,.125,post)
       for(const a of both){
         b.box(u,y+h*.51,z+a*rz,.172,h*1.087,.182,post)
         const w=x+a*rx*.57
         b.box(w,y+h*.55,v,rx*.564,h*.46,.109,dark)
         for(let j=-2;j<=2;j++)k.box(w+j*rx*.102,y+h*.54,v+.068*s,.043,h*.493,.046,wood)
         for(const r of [.315,.63,.75])k.box(w,y+h*r,v+.068*s,rx*.609,.063,.091,wood)
         b.box(u,y+h*.56,z+a*rz*.576,.12,h*.52,rz*.48,ink)
         for(let j=-3;j<=3;j++)k.box(u+.067*s,y+h*.56,z+a*rz*.576+j*rz*.066,.052,h*.54,.045,wood)
       }
       b.box(x,y+h*.43,v,.996,h*.868,.147,post)
       for(let j=-3;j<4;j++)k.box(x+j*.134,y+h*.427,v+.079*s,.126,h*.811,.029,wood)
     }
     roof(b,null,x,y+h+.26,z,rx+.58,rz+.51,1.16,rz*.77,any([0x343735,0x34423d,slate]))
   }
   // A rough flagstone path continues past the last pair of posts.
   for(const s of both)for(let i=0;i<13;i++){
     const z=s*(22.19+.574*i)
     for(const a of both){
       const x=a*.39+.078*sin(i*.67),y=rock(x,z)
       b.box(x,y-.026,z,.769,.11,.559,any([0xc2a570,0x9e835a,0xb69764]))
     }
   }
   // Flat, ragged needle clusters grow outward at different depths. Far
   // trees keep the open branchwork between the patches of ink.
   function pine(x,z,h,lean,detailed=false){
     const y=rock(x,z)
     if(!isFinite(y)||y<.085)return
     const phase=rand(0,tau),tone=any([0x0e2a21,0x183524,0x30462d,0x122926,0x1c392b])
     const stem=t=>[x+h*t*(lean+.056*sin(6*t+phase)),y+h*t-.088,z+h*t*.07*cos(phase+5*t)]
     const b=woodland
     b.cord([stem(-.125),...seq(detailed?7:3,stem)],.019*h,0x322517,.004*h,4)
     if(detailed)blocks.push([x-.097,x+.097,z-.097,z+.097])
     for(let i=0;i<(detailed?10:5);i++){
       const t=.39+.58*i/(detailed?9:4),a=2.4*i+phase,dx=cos(a),dz=sin(a)
       const r=(1-.66*t)*h*rand(.196,.42),[X,Y,Z]=stem(t)
       const point=(u,v,g)=>[X+r*(u*dx+v*dz),Y+g*h,Z+r*(u*dz-v*dx)]
       const mid=point(.52,.073,.06),tip=point(1,0,.087)
       if(detailed)b.cord([stem(t),mid,point(.81,-.06,.035),tip],h*.008,dark,h*.003,4)
       else b.branch(stem(t),tip,h*.015,dark,h*.007,3)
       for(let j=0;j<(detailed?4:1);j++){
         const [u,v,g]=j?point(rand(.49,1.21),rand(-.39,.42),rand(.071,.154)):tip
         const s=h*rand(.067,.147)*(detailed?1:1.16)
         if(detailed&&j)b.branch(mid,[u,v,g],h*.005,dark,h*.002,3)
         b.oval(u,v,g,s,s*rand(.22,.41),s*.895,tone,detailed?5:4,rand(-.27,.19))
         if(!detailed){
           for(let k=0;k<4;k++){
             const dx=cos(k*1.59)*s,dz=sin(k*1.59)*s
             b.plane([u,v,g],[u+.56*dx-.34*dz,v+.27*s,g+.56*dz+.34*dx],
               [u+dx*1.43,v+.13*s,g+dz*1.43],[u+.53*dx+.19*dz,v-.11*s,g+.53*dz-.19*dx],tone)
           }
           continue
         }
         for(let k=0;k<9;k++){
           const angle=k*tau/9,ex=s*cos(angle),ez=s*sin(angle),R=rand(1.04,1.47)
           const tip=[u+R*ex,v+s*rand(-.21,.48),g+R*ez]
           leaves.plane([u+.42*ex,v,g+.42*ez],[u+.81*ex-.24*ez,v+.14*s,g+.81*ez+.24*ex],
             tip,[u+.62*ex+.23*ez,v-.09*s,g+.62*ez-.19*ex],any([0x30462d,tone,0x42572d]),rand(.77,1.53))
         }
       }
     }
   }
   for(const a of [[-6.7,-21.4,6.3,-.16],[-7.6,-23.1,7.1,.17],[2.79,-22.71,6.82,.12],
     [5.14,-21.69,5.96,.27],[8.12,-23,6.69,-.18],[-2.05,22.83,6.14,-.23],
     [-3.38,21.03,7.44,.16],[-7.94,24,6.32,-.32],[7.21,23.13,7.2,.27],
     [11.49,4.91,3.98,.34],[9.56,4.12,3.17,-.34]])pine(...a,true)
   for(let i=0;i<145;i++){
     const x=rand(-46,31),z=rand(-52,43)
     if(abs(x)<9.6&&abs(z)<33||x<0&&abs(z-7)<1.94)continue
     const y=rock(x,z)
     if(y<1||y>56||hypot(rock(x+.35,z)-rock(x-.35,z),rock(x,z+.35)-rock(x,z-.35))>1.25)continue
     pine(x,z,rand(1.96,4.32),rand(-.36,.36))
   }
   // Shore stones retain the colours of the higher peaks.
   for(let i=0;i<200;i++){
     const a=tau*i/200
     let x,z,y
     for(let r=1.03;r>.13;r-=.027){
       x=3+25*cos(a)*r;z=33*sin(a)*r
       y=rock(x,z)
       if(y<.42)break
     }
     if(abs(x)<1.57&&abs(z)<22)continue
     const s=rand(.14,.87)
     b.oval(x,y*.3,z,1.24*s,rand(.42,.99)*s,1.12*s,any([0x3b6a5e,0x395f56,0x54766c,0x21666c,0x37545f,0x937037]),6,rand(-.65,.71))
     if(i%7===0&&abs(x)>10&&!(x<0&&abs(z-7)<2.15)&&rock(x+1.05*cos(a),z+1.05*sin(a))<2.1)pine(x+1.05*cos(a),z+1.05*sin(a),rand(1.34,3.1),rand(-.3,.3))
     if(i%3===0)for(let j=0;j<27;j++){
       const u=x+rand(-.57,.57),v=z+rand(-.53,.53),h=rand(.26,.78)
       const p=rand(-.51,.42),q=rand(-.46,.48),tip=[u+p,h,v+q]
       leaves.plane([u-.069,-.21,v],[u+.069,.01,v],[u+.4*p,h*.74,v+.36*q],tip,
         any([0x193c2e,0x607539,0x414f1f,0xc0993f]))
     }
   }
   b.finish('瓦舍与岸石',village);k.finish('山窗',close)
   woodland.finish('松林',village);leaves.finish('松针',close).userData.noTouch=true
 }
 // A pair of travellers pass each other on the wooden way. At the ends
 // each path turns clear of the steps. Feet follow the grade of the deck.
 function passers(){
   const figures=[cityActor({T,era:4},{name:'戴笠行人',role:'porter',hat:'straw',color:0x984129,skirt:0x4d3525,
     trim:0x6a3624,sash:0xb89250,beard:true,detail:1,scale:1.015,seed:21768,pace:5.89}),
     cityActor({T,era:4},{name:'青衫客',role:'scholar',hat:'cap',color:0x3e7876,skirt:0x2f5954,trim:0xe2cba1,
     sash:0x533525,detail:1,seed:98102,pace:5.66})]
   for(const person of figures)bridge.add(person.root)
   return t=>{
     for(let i=0;i<figures.length;i++){
       const f=figures[i],a=(t+21.6+48.8*i)%92
       const end=a>=46,step=a%46,side=end?-1:1,bend=ramp(44,46,step)
       const z=side*(-22+min(44,step)+.58*sin(PI*bend)),x=.433*side*cos(PI*bend)
       const y=abs(z)>22?mix(deck(22),rock(x,z)+.033,ramp(22,22.18,abs(z))):deck(z)
       f.root.position.set(x,y+.013,z)
       f.root.rotation.y=-(end?PI:0)-PI*bend
       f.gaze(.53*cos(t*.76+.68*i)*ramp(9,3,abs(z)),.079*sin(t*.315))
       f.pose(t,1-.38*sin(PI*bend))
     }
   }
 }
 // Follow the exposed face of the rock at each contour. Two ledges split
 // the fall, and the closer filaments spread as their speed increases.
 function cascades(){
   const stream=batch(),splash=batch(),ledge=batch(),fans=[]
   const foam=new T.ShaderMaterial({
     uniforms:{time:clock},side:T.DoubleSide,transparent:true,depthWrite:false,
     vertexShader:`varying vec3 p;
       void main(){
         p=position;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
     fragmentShader:noise+`
       uniform float time;
       varying vec3 p;
       void main(){
         float t=sqrt(max(.0,35.-p.y))*.452;
         float w=stain(vec2(p.z*4.,(time-t)*7.3))+.45*stain(vec2(p.z*10.,(time-t)*27.));
         vec3 c=mix(vec3(.168,.46,.41),vec3(1.,.98,.797),smoothstep(.14,.84,w));
         gl_FragColor=vec4(c,.27+.62*smoothstep(.36,.896,w));
       }`
   })
   function face(y,z){
     let l=-24,r=-8.3
     for(let j=0;j<10;j++){
       const a=(l+r)*.5
       if(rock(a,z)>y)l=a
       else r=a
     }
     return r
   }
   function thread(t,u){
     const y=32.45-32.5*t
     const z=6.82+.53*sin(8*t)+1.08*t+.42*ramp(.39,.46,t)+(.77+.46*t+.42*sin(5.1*t))*u
     const x=face(y,z)
     const arc=.21*max(0,sin((t-.419)*19))+.16*max(0,sin((t-.76)*32))
     return [x+.086+.197*sin(PI*t)+.227*u*u+arc-.83*ramp(.044,0,t),y,z]
   }
   for(let j=-5;j<=5;j++){
     const start=j*.106
     stream.cloth(2,81,(u,v)=>thread(v,start+u*(j%3?.083:.14)),0xffffff)
   }
   for(const j of [0,1]){
     const [x,y,z]=thread(j,0)
     for(const s of both)for(let i=0;i<8;i++){
       const h=rand(.32,1.22),v=z+s*rand(.73,2.14)
       const r=j===0?face(y,v)+rand(-1.29,.08):x+rand(-1.32,.26)
       ledge.oval(r,y-h*.44,v,h*.93,h*.62,h*.72,any([0x307a68,0x2b5e5a,0x287777,0x3f6b53]),7,rand(-.45,.53))
       ledge.oval(r+.033,y+h*.038,v,h*.82,h*.23,h*.57,any([0x436335,0x14362a,0x244f3e]),6,rand(-.25,.19))
     }
   }
   ledge.finish('泉眼与苔石',nearby)
   const m=stream.finish('石罅飞泉',nearby,foam)
   m.userData.noTouch=true
   const droplets=batch()
   for(let i=0;i<108;i++){
     const offset=i%3===0?.419:i%3===1?.78:1
     const [x,y,z]=thread(offset,rand(-.54,.54))
     fans.push({x,y,z,s:rand(.03,.45),v:rand(1.27,3.72),u:rand(-1.9,1.7),size:rand(.021,.083)})
     droplets.plane([0,0,0],[0,0,0],[0,0,0],[0,0,0],any([0xfff8dc,0xc9ead8,0xe2eddb]))
   }
   for(let i=0;i<8;i++)splash.cloth(48,1,(u,v)=>[0,0,0],i%3===0?0xc6dac6:0xfff7db)
   const mist=droplets.finish('飞沫',nearby,light),rings=splash.finish('潭上涟漪',nearby,light)
   for(const mesh of [mist,rings]){
     mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
     mesh.frustumCulled=false;mesh.userData.noTouch=true
   }
   const p=mist.geometry.attributes.position,q=rings.geometry.attributes.position
   const [x,,z]=thread(1,0)
   return t=>{
     let j=0
     for(const f of fans){
       const a=(t+f.s)%.47,r=f.size*sin(PI*a/.47)
       const x=f.x+f.v*a,y=f.y+2.32*a-4.9*a*a,z=f.z+f.u*a
       p.setXYZ(j++,x,y+r*.42,z-r)
       p.setXYZ(j++,x+r,y+r,z)
       p.setXYZ(j++,x,y-r*.52,z+r)
       p.setXYZ(j++,x-r,y-r,z)
     }
     j=0
     for(let i=0;i<8;i++){
       const a=(t+i*.21)%1.68
       for(let s=0;s<=1;s++)for(let k=0;k<=48;k++){
         const u=k*tau/48,r=.23+.93*a+s*.117*sin(PI*a/1.68)*(.63+.35*cos(5*u))+.053*sin(7*u+i)
         q.setXYZ(j++,x+.38+r*cos(u),.017,z+.769*r*sin(u)+.14*cos(i))
       }
     }
     p.needsUpdate=q.needsUpdate=true
   }
 }
 let walk,flow
 function update(t,dt,near,camera,hush,ride,view){
   const dist=camera?hypot(camera.position.x-root.position.x,camera.position.y-H,camera.position.z-root.position.z):near?0:1e3
   far.visible=dist>238||(!near&&dist>149);nearby.visible=!far.visible;close.visible=dist<85
   if(!far.visible&&!walk){fine();tarn();crossing();waterline();hamlet();walk=passers();flow=cascades()}
   clock.value=t
   if(!far.visible){walk(t);flow(t)}
 }
 return {update,floor:ground,blocks}
}
