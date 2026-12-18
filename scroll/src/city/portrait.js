// A close view for particular people. Character designs, not likeness claims.
// One shared head topology, mm from the eye line. Form, pigment and hair vary
// by sitter. The world and the crowd never need a skin texture or face rig.
window.ShanPortrait=(()=>{
 'use strict'
 const {min,max,abs,exp,sin,PI,pow}=Math
 const clamp=x=>max(0,min(1,x)),mix=(x,y,t)=>x+(y-x)*t
 // The head and the moving lids share topology. Each sitter has his own
 // bone structure and his own strokes. Distances below are millimetres.
 const shape={
   bai:{
     years:.46,jaw:.874,cheeks:.976,nose:1.17,length:1.045,tone:0xeab284,
     crest:3.3,tip:0,chin:2.8,fullness:.45,corner:1.32,lip:1,tilt:.082,
     brow:[13.45,4.46,1.2,1],browTone:.83,rest:.098,
     whiskers:.94,beard:55,width:22,sweep:-5,silver:.17,seed:483
   },
   guest:{
     years:.09,jaw:.985,cheeks:1.036,nose:.92,length:.919,tone:0xe7ac7f,
     crest:1.6,tip:2.8,chin:1.6,fullness:4.55,corner:2.42,lip:1.115,tilt:.021,
     brow:[11.5,2.65,4.33,1.24],browTone:.99,rest:.018,
     whiskers:0,beard:0,width:0,seed:452
   },
   wang:{
     years:.26,jaw:.898,cheeks:.945,nose:1.06,length:1.008,tone:0xefbc8b,
     crest:4.9,tip:.68,chin:4.2,fullness:1.4,corner:2.15,lip:1.04,tilt:.12,
     brow:[13.2,2.2,4.68,.88],browTone:.91,rest:.108,
     whiskers:.72,beard:0,width:0,seed:778
   },
   yuan:{
     years:.4,jaw:1.097,cheeks:1.025,nose:1.1,length:.983,tone:0xd89c71,
     crest:2.8,tip:-.94,chin:5.95,fullness:-.3,corner:.56,lip:1.15,tilt:.028,
     brow:[10.6,2.25,3.24,1.54],browTone:1.04,rest:.04,
     whiskers:.98,beard:16,width:32,sweep:1,silver:.065,seed:289
   },
   su:{
     years:.55,jaw:1.018,cheeks:1.027,nose:1.21,length:1.018,tone:0xe8ad79,
     crest:2.18,tip:-1.46,chin:3.15,fullness:2.27,corner:1.95,lip:1.13,tilt:.045,
     brow:[14.34,5.6,-1.99,1.18],browTone:.99,rest:.101,
     whiskers:.97,beard:96,width:36,sweep:8,silver:.17,seed:385
   }
 }
 let shared
 function source(){
   if(shared)return shared
   function read(name,View=Int16Array){
     const bytes=Uint8Array.from(atob(window.ShanHeadData[name]),c=>c.charCodeAt(0))
     return new View(bytes.buffer)
   }
   const points=read('points')
   function expression(name){
     const a=new Float32Array(points.length),small=read(name)
     for(let i=0;i<small.length;i+=4)for(let j=0;j<3;j++)a[3*small[i]+j]=small[i+1+j]/16
     return a
   }
   return shared={points,age:read('age'),quads:read('faces',Uint16Array),shade:read('shade',Uint8Array),
     lids:expression('lids'),brow:expression('brow')}
 }
 function model(T,id,look,lighting){
   const {points,age,quads,shade,lids,brow}=source()
   const {years,jaw,cheeks,nose,length,tone,crest,tip,chin,fullness,corner,lip,tilt,
     brow:arch,browTone,whiskers,beard,width,sweep,silver,seed}=shape[id]
   const skin=new T.Color(tone),pos=[],col=[],idx=[],motion=[],raised=[],kinds=[]
   let state=seed
   const rand=()=> (state=state*48271%2147483647)/2147483647
   const add=(x,y,z,r,g,b,type=0,i=-1)=>{
     pos.push(x,y,z);col.push(r,g,b);kinds.push(type)
     if(i<0){motion.push(0,0,0);raised.push(0,0,0)}
     else for(let j=0;j<3;j++){
       motion.push(lids[i+j]);raised.push(brow[i+j])
     }
   }
   const patch=(x,y,w,h)=>exp(-x*x/(w*w)-y*y/(h*h))
   const sample=i=>(points[i]+years*age[i])/16
   // Work in the unposed face frame: the brush marks stay on their
   // landmarks when the lids and brows move. Keep the skull under the hat.
   for(let i=0;i<points.length;i+=3){
     const X=sample(i),Y=sample(i+1),Z=sample(i+2),u=abs(X)
     const cheek=patch(u-39,Y+28,23,21),front=clamp((Z+22)/29)
     const j=clamp((-Y-17)*.018)*clamp((Z+75)*.016)
     const socket=patch(u-31,Y,22,11)*front
     const nostril=patch(u-11,Y+40,11,11)*clamp((Z-16)/8)
     const mouth=patch(u,Y+72,24,12)*front
     const mouthCorner=patch(u-23,Y+71,11,8)*front
     const mouthWidth=1+(lip-1)*patch(u-12,Y+71,21,14)*front
     const tipWeight=patch(u,Y+40,14,12)*clamp((Z-17)/12)
     const eyeWiden=2.3*patch(u-43,Y,10,12)*front
     const sign=X>0?1:-1
     const x=X*mouthWidth*(mix(cheeks,jaw,j)-.14*nostril-.069*mouth)+sign*eyeWiden
     const y=Y*length+.35*sign*cheek+corner*mouthCorner+tip*tipWeight+(Y+72)*(-.32*mouth)
       +(tilt*(u-29)-.11*(Y+2))*socket
     const z=Z+crest*patch(u,Y+13,8,23)*front+(nose-1)*20*patch(u,Y+34,11,20)
       -1.28*nostril-3.67*mouth+fullness*cheek+chin*patch(u,Y+101,22,13)*front
     const beardShade=beard&&clamp((-Y-90+.004*X*X)/17)*front*clamp((37-u)/14)
     let ao=(1-.69*shade[i/3]/255)*(1-.085*socket-.43*beardShade)
     ao*=1-.36*clamp((-Y-83)/39)
     const hair=clamp((-z-29+u*.23+Y*.45)/8)*clamp((Y+81)/21)
     const sideburn=clamp((u-59)/8)*clamp((18-abs(z+30+Y*.14))/8)*clamp((Y+47)/22)
     const ear=clamp((u-67)/6)*clamp((Y+55)/6)*clamp((12-Y)/7)*clamp((z+100)/7)
     const temple=clamp((u-53)/11)*clamp((Y+28)/25)*clamp((3-z+.46*Y)/15)
     // Yuan's short beard follows his jaw up to the ear, in profile too.
     const stubble=id==='yuan'?clamp((-Y-87+.012*u*u)/11)*clamp((z+43)/21)
       *clamp((76-u)/18)*(.72+.22*rand()):0
     const black=max(hair,sideburn,temple,stubble)*(1-ear)
     // Draw the existing neck ring down inside the collar. Doing this
     // behind the jaw preserves the profile and covers the turning joint.
     const collar=clamp((-Y-99)/23)*clamp((12-Z)/39)
     add(x*(1-.19*collar),y-44*collar,mix(z,-83+(z+83)*.79,collar),
       mix(skin.r*ao*(1+.046*cheek-.06*mouth),.027,black),
       mix(skin.g*ao*(1-.083*cheek-.32*mouth),.022,black),
       mix(skin.b*ao*(1-.065*cheek-.22*mouth),.025,black),0,i)
   }
   for(let i=0;i<quads.length;i+=4){
     const a=quads[i],b=quads[i+1],c=quads[i+2],d=quads[i+3]
     idx.push(a,b,c,c,d,a)
   }
   // Use a narrow dome inside the actual eye socket. The iris is drawn
   // in millimetres on this surface. The upper lid sweeps in front of it.
   const eyeX=(30.94-years*1.42)*cheeks
   for(const s of [-1,1]){
     const first=pos.length/3
     for(let j=0;j<=6;j++)for(let i=0;i<=12;i++){
       const u=i/6-1,v=j/3-1
       add(s*(eyeX+u*17.4),v*10.5-1.25-years,15.1-.8*years-6.4*u*u-3.6*v*v-1.9*u,
         .526,.413,.305,1)
       const a=first+j*13+i
       if(i&&j)idx.push(a-14,a-13,a,a,a-1,a-14)
     }
   }
   // An uninterrupted dark wash below the chin, with a few strokes
   // thinning away at its edge. Keep the cheeks, lips and chin readable.
   if(beard)addBeard()
   function addBeard(){
     const tuft=(t,s)=>{
       const f=1-t
       const a=width*pow(f,id==='yuan'?.54:1.5)*(1+.71*t*f),u=s*a
       return [u+sweep*t*t+1.83*sin(5*t),-length*(94+17*t)-t*beard+2*s*s*f,
         17+9*t+7*sin(3*t)+f*(-5*s*s+1.05*sin(8*s+2*t))]
     }
     const start=pos.length/3
     for(let j=0;j<=7;j++)for(let i=0;i<=20;i++){
       const t=j/7,s=i/10-1,[x,y,z]=tuft(t,s)
       const k=(.035+.041*rand()+.012*t)*(1+.24*sin(s*11))
       add(x,y,z-2.1,k*1.07,k,k*1.04,2)
       const a=start+j*21+i
       if(i&&j)idx.push(a-22,a-21,a,a,a-1,a-22)
     }
     // Narrow, tapered pen strokes run from inside the jaw out over the wash.
     function stroke(path,r,k){
       const base=pos.length/3
       for(let j=0;j<path.length;j++){
         const [x,y,z]=path[j],f=j/(path.length-1),q=r*(.08+.92*sin(PI*pow(f,.68)))
         const v=k*(.91+.32*f)
         for(const s of [-1,1])add(x+s*q,y,z,v*1.14,v,v*.95,2)
         const a=base+2*j
         if(j)idx.push(a-2,a-1,a,a,a-1,a+1)
       }
     }
     for(const s of [-1,1]){
       for(let j=0;j<31;j++){
         const u=s*(j+rand())/29,tip=.75+.44*rand()-.16*u*u
         const path=[]
         for(let k=0;k<=6;k++){
           const t=k/6,[x,y,z]=tuft(t,u)
           path.push([x+u*(9*t+2.4*sin(4*t+u))+.82*rand(),y+t*beard*(1-tip)-1.8*rand(),
             z+(k===0?-4:rand()*2.1)+2.9*abs(u)])
         }
         stroke(path,.34+.71*rand(),rand()<silver?.115+rand()*.048:.012+.042*rand())
       }
       if(id!=='yuan')for(let i=0;i<7;i++){
         const u=i/7
         // Loose side tufts curve inward in front of the chin.
         const a=width*.85
         stroke([[s*a,-94-7*u,4],[s*(a+u*4),-106-u*4,15-u*3],
            [s*width*.79,-113-u*8,22-u*5],[s*width*(.44+.22*u),-117-.55*beard,23-u*5],
            [s*(4+6*u)+sweep,-114-.9*beard+u*12,25-u*4]],
            .33+.31*rand(),.018+.072*rand())
       }
     }
   }
   const geo=new T.BufferGeometry()
   for(const [key,arr] of [['position',pos],['color',col],['lidArc',motion],['browArc',raised],['part',kinds]])
     geo.setAttribute(key,new T.Float32BufferAttribute(arr,key==='part'?1:3))
   geo.setIndex(idx);geo.computeVertexNormals()
   const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
   // A local lamp shader, if present, must reach the face as well as the
   // hands. Keep this program separate from faces lit by scene lights.
   material.customProgramCacheKey=()=>lighting?'portrait-lantern':'portrait'
   material.onBeforeCompile=shader=>{
     if(lighting)lighting(shader)
     shader.uniforms.glance={value:look}
     shader.uniforms.cut={value:new T.Vector4(eyeX,years,tilt,cheeks)}
     shader.uniforms.style={value:new T.Vector4(length,browTone,whiskers,width)}
     shader.uniforms.brush={value:new T.Vector4(...arch)}
     shader.uniforms.lips={value:new T.Vector3(lip,corner,tip)}
     const fields='uniform vec3 lips;uniform vec4 glance,cut,style,brush;varying vec3 mm;varying float regionId;\n'
     shader.vertexShader=fields+'attribute vec3 lidArc,browArc;attribute float part;\n'+
       shader.vertexShader.replace('#include <begin_vertex>',`
         vec3 transformed=position+lidArc*glance.z+browArc*glance.w;
         mm=position;regionId=part;
       `)
     shader.fragmentShader=fields+shader.fragmentShader.replace('#include <opaque_fragment>',`
       // Wash over the key light. Leave some paper warmth in the shadows,
       // retain the ochre of the lamp and indigo reflected from the river.
       vec3 p=mm;
       float shade=clamp(dot(normal,normalize(vec3(-.42,.57,.75))),0.,1.);
       vec3 wash=diffuseColor.rgb*(vec3(.278,.234,.216)+vec3(.365,.318,.26)*shade);
       outgoingLight=outgoingLight*.7+wash;
       if(regionId<.5){
         float u=abs(p.x)/cut.w;
         float y=p.y/style.x;
         float side=sign(p.x);
         float front=smoothstep(-9.,9.,p.z);
         // Brow: a soft root, a straighter ridge and a fine lifted end.
         float t=clamp((u-9.)*.0204,0.,1.);
         float h=y-(brush.x+brush.y*sin(2.86*t)+brush.z*t+side*.52);
         float hair=sin(3.25*h-1.08*u+sin(.72*u));
         float fade=smoothstep(8.,18.,u)*(1.-smoothstep(46.,60.,u));
         float spread=.5+brush.w*(3.6*(1.-t*t)+.36*hair);
         float brow=(1.-smoothstep(.08,spread,abs(h)))*fade;
         float ink=style.y*(.78*brow+.2*fade*(1.-smoothstep(0.,5.1,abs(h))));
         // Upper lid and echo of the fold. Painted across the moving skin.
         float outer=smoothstep(12.,20.,u)*(1.-smoothstep(42.,51.,u));
         float arch=1.56-cut.y+1.25*sin((u-16.)*.12)+(cut.z-.031)*(u-29.);
         float lash=y-arch;
         float edge=1.-smoothstep(.17,1.95,abs(lash));
         float fold=1.-smoothstep(.12,1.44,abs(lash-3.14));
         ink=max(ink,(.96*edge+.212*fold)*outer);
         float tail=1.-smoothstep(.21,1.45,abs(y-1.74-.15*(u-39.)-(cut.z-.082)*(u-29.)));
         ink=max(ink,.79*tail*smoothstep(33.,43.,u)*(1.-smoothstep(42.,53.,u)));
         float lower=1.-smoothstep(.09,1.1,abs(y+5.51-.014*(u-28.)*(u-28.)));
         ink=max(ink,.21*lower*outer);
         // Slim, closed lips. Keep the lip corners free of the moustache.
         float a=u/lips.x;
         float lip=1.-smoothstep(.09,1.39,abs(y+72.7+.81*cut.y-(.00136+.002*lips.y)*a*a));
         ink=max(ink,.58*lip*(1.-smoothstep(11.,22.,a)));
         float whisker=y+56.6+.42*cut.y+.047*a+(.008+.0115*style.z)*a*a;
         float fleck=sin(4.2*whisker-.77*u+.42*sin(u));
         float weight=1.-smoothstep(0.,max(.5,4.56-.084*u+.76*fleck),abs(whisker));
         float end=smoothstep(.2,5.9,a)*(1.-smoothstep(21.,36.,a));
         ink=max(ink,style.z*(.62*weight+.32*(1.-smoothstep(.2,6.1,abs(whisker))))*end);
         float tuft=(1.-smoothstep(1.,9.,u))*(1.-smoothstep(0.,7.,abs(y+87.+.4*u)));
         ink=max(ink,.55*style.z*tuft);
         float root=step(1.,style.w)*(1.-smoothstep(0.,1.,(y+108.-.007*u*u+1.1*sin(2.8*u))*.066))*(1.-smoothstep(style.w*.48,style.w+8.,u));
         ink=max(ink,.86*root);
         // The warm brown of the drawing remains visible even in blue light.
         outgoingLight=mix(outgoingLight,vec3(.023,.014,.013),clamp(ink*front,0.,1.));
         float shadow=exp(-.028*(y+48.)*(y+48.)-.005*u*u);
         outgoingLight*=1.-.27*shadow*smoothstep(9.,23.,p.z);
         float wing=abs(u-11.4+.19*(y+43.));
         float wingInk=(1.-smoothstep(.1,1.25,abs(y+46.4-.15*wing*wing-lips.z*.42)))*(1.-smoothstep(2.,5.9,wing));
         outgoingLight*=1.-.31*wingInk*smoothstep(11.,23.,p.z);
         float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
         outgoingLight=mix(outgoingLight,vec3(.084,.055,.043),.36*rim*rim*rim);
         float sheen=pow(max(0.,dot(normal,normalize(vec3(-.29,.36,.887)))),23.);
         outgoingLight+=vec3(.045,.027,.016)*sheen*front*(1.-ink);
       }else if(regionId<1.5){
         vec2 iris=vec2(p.x-sign(p.x)*cut.x,p.y+1.35+cut.y)-glance.xy;
         float r=length(iris);
         float soft=clamp(fwidth(r)*.5,.13,1.46);
         float rim=1.-smoothstep(5.98-soft,5.98+soft,r);
         vec3 irisColor=vec3(.026,.015,.009)*smoothstep(2.16,4.41,r)+.005;
         float corner=smoothstep(9.,14.,abs(p.x-sign(p.x)*cut.x));
         outgoingLight=mix(outgoingLight*.79,irisColor,rim);
         outgoingLight=mix(outgoingLight,vec3(.27,.128,.089),corner);
         float gleam=length(iris-vec2(-1.64,.07));
         outgoingLight+=vec3(.47,.353,.184)*(1.-smoothstep(.1,1.02+soft*.38,gleam))*(1.-glance.z);
       }else{
         outgoingLight=outgoingLight*.63+vec3(.01,.008,.008);
       }
       #include <opaque_fragment>`)
   }
   const mesh=new T.Mesh(geo,material)
   mesh.name='近景面容';mesh.castShadow=mesh.receiveShadow=true
   mesh.scale.setScalar(.001)
   return mesh
 }
 // Only allocate the close face on the first approach. The distant head
 // stays in the original draw and the two share the same animated pivot.
 return function sitter(T,id,parent,origin,swap,lighting){
   let face
   const look=new T.Vector4(),rest=shape[id].rest
   return (near,closed,horizontal,vertical,raised)=>{
     if(near&&!face){
       face=model(T,id,look,lighting)
       face.position.set(...origin)
       parent.add(face)
     }
     if(face)face.visible=near
     swap(near)
     if(near)look.set(horizontal,vertical,rest+(.81-rest)*closed,.58*raised)
   }
 }
})()

