// 蒹葭 · A path swept downriver, a little bar beyond the deep channel.
// Coordinates are local metres. The two people share the same clock and
// shoreline as a walker, even if the scroll is open in two places.
window.ShanReedbank=function(T,root,land){
 'use strict'
 const {sin,cos,PI,abs,min,max,hypot,atan2,sqrt,floor}=Math,tau=PI*2
 const {batch,group,paint,light,rand,any,mix,tween}=ShanBrush(T,root,70433)
 const {n,ramp}=land
 const far=group(root,'沙洲远影'),bank=group(root,'蒹葭苍苍'),close=group(bank,'白露未晞')
 const ink=0x212c31,wood=0x513e32,russet=0x9f582c,flax=0xcdac73,ivory=0xf6f4dc
 const blocks=[],time={value:0}
 const feet={value:new T.Vector4(-2.11,10.34,1.12,-.27)}
 const path=z=>-2+.36*(z-10)+1.54*(1-cos((z-10)*.47))
 const bar=x=>-.29-.14*x+.21*sin(x*.89)
 const natural=(x,z)=>land.height(root.position.x+x,root.position.z+z)
 // Long silt tongues are separated by real water. One reaches the mainland
 // well beyond the bend. The path narrows and runs out at its northern tip.
 function silt(x,z){
   const a=x+.65*n(x*.34,z*.25),b=z+.52*n(x*.21-64,z*.57)
   const w=2.56+.62*cos(.54*z)+.5*sin(.23*z)
   const v=max(
     .52-.54*((a-path(z))/w)**2-.073*max(0,10.7-b)**2-.099*max(0,b-29)**2,
     .34-.112*(x+1.51)**2-.081*(z-12.63)**2,
     .34-.37*((a+6)/6.71)**2-.080*(b-11.87-.27*a-.83*sin(a*.69))**2,
     .31-.53*((a+13)/6.81)**2-.056*(b-14.4-.28*a)**2,
     .28-.37*((a-7)/6.3)**2-.127*(b-15+.62*a)**2,
     .44-.39*((a-.42)/7.18)**2-.072*(b-bar(x)+.37)**2,
     .31-.33*((a-8.13)/8.6)**2-.113*(b+1+.16*a-.53*cos(a*.74))**2,
     .34-.36*((a+8)/8.7)**2-.078*(b+3.43+.32*(a+9))**2,
     .43-.46*((a+19)/8.2)**2-.068*(b+6.3-.29*a)**2,
     .27-.31*((a-19.3)/7.9)**2-.126*(b-3.7+.21*a)**2,
     .31-.38*((a+19)/6.6)**2-.072*(b-19.5-.27*a)**2)
   const worn=ramp(.59,.16,abs(x-path(z)))*ramp(7,10,z)
   return max(-.55,v+.086*n(x*.67,z*.81)+.046*n(x*2,z*2.2)-.057*worn)
 }
 const colors=new Map()
 function colour(c){
   if(!colors.has(c))colors.set(c,new T.Color(c))
   return colors.get(c)
 }
 // Use the same diagonal and the actual sampled heights for the walking
 // surface, the bases of the stems and the wet edge of the visible mesh.
 function sand(parent,step){
   const left=-28,back=-12,width=56/step,depth=44/step,row=width+1
   const p=[],c=[],faces=[],tone=new T.Color()
   for(let j=0;j<=depth;j++)for(let i=0;i<=width;i++){
     const x=left+step*i,z=back+step*j,h=silt(x,z)
     const off=abs(x-path(z)),rut=ramp(.72,.32,off+.22*n(x,z))*ramp(7.7,9,z)
     p.push(x,h,z)
     tone.copy(colour(0x473d34)).lerp(colour(0x979255),ramp(.01,.48,h))
       .lerp(colour(0xc29967),rut*.84)
       .lerp(colour(0xbfc7b3),.59*(1-rut)*ramp(.12,.51,h)*ramp(-.46,.41,n(x*.8,z*.36)))
       .multiplyScalar(.91+.31*n(x*2,z*2)+.21*n(x,z*.27))
     c.push(tone.r,tone.g,tone.b)
     if(i&&j){
       const a=j*row+i,b=a-row
       if(max(h,p[(a-1)*3+1],p[b*3+1],p[(b-1)*3+1])>-.016)faces.push(b-1,a-1,b,b,a-1,a)
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.setIndex(faces);g.computeVertexNormals()
   const mud=paint.clone()
   mud.onBeforeCompile=shader=>{
     shader.uniforms.feet=feet
     shader.vertexShader='varying vec3 shore;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshore=position;')
     shader.fragmentShader='varying vec3 shore;uniform vec4 feet;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 st=shore.xz;
       vec3 dust=fract(vec3(st.xyx)*vec3(3.24,6.7,12.73));
       dust+=dot(dust,dust.yzx+33.33);
       float grit=fract((dust.x+dust.y)*dust.z);
       float lines=sin(st.x*1.85+st.y*43.+sin(1.51*st.x)*6.);
       float ice=smoothstep(.14,.44,shore.y)*smoothstep(.73,.99,grit+.028*lines);
       diffuseColor.rgb*=.74+.44*grit+.091*lines;
       diffuseColor.rgb+=ice*vec3(.103,.118,.124);
       vec2 d=(st-feet.xy)*vec2(3.34,4.87), q=(st-feet.zw)*vec2(2.81,3.82);
       diffuseColor.rgb*=1.-.72*exp(-min(dot(d,d),dot(q,q)));`)
   }
   const mesh=new T.Mesh(g,mud);mesh.name=parent===far?'远沙洲':'泥沙与浅滩';mesh.receiveShadow=true;parent.add(mesh)
   const pos=g.attributes.position
   return (x,z)=>{
     const u=(x-left)/step,v=(z-back)/step,i=floor(u),j=floor(v)
     if(i<0||j<0||i>=width||j>=depth)return -.55
     const a=u-i,b=v-j,k=i+row*j,h=pos.getY(k+1),q=pos.getY(k+row)
     return a+b<=1?(1-a-b)*pos.getY(k)+a*h+b*q:
       (a+b-1)*pos.getY(k+row+1)+(1-b)*h+(1-a)*q
   }
 }
 const flats=sand(far,1)
 let surface
 function floorAt(x,z){
   if(abs(x)>=28||z<=-12||z>=32)return null
   surface??=sand(bank,.25)
   const h=surface(x,z)
   return h>0&&h>=natural(x,z)?h:null
 }
 // The wind travels along the reach. Height above the individual root
 // controls the bend, so wet feet stay planted and all fibres belonging to
 // one head move with that stalk, including their shadows.
 function wind(material){
   material.onBeforeCompile=shader=>{
     shader.uniforms.shoreTime=time
     shader.vertexShader='uniform float shoreTime;attribute vec3 crown;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       float phase=.68*crown.x+.37*crown.z;
       float gust=sin(1.24*shoreTime-phase)+.41*sin(1.99*shoreTime-.69*phase+.37*crown.z);
       float h=max(0.,position.y-crown.y);
       float bend=h*h*(.035*gust+.009*sin(3.54*shoreTime-2.49*phase));
       transformed+=vec3(bend,-.21*bend,.31*bend+.021*h*sin(1.52*shoreTime-.93*phase));`)
   }
   return material
 }
 const living=wind(paint.clone()),depth=wind(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}))
 const leaves=[0x596e54,0x8a8949,0x59724f,0x5e6842,0xa39658,0x38634d,0x99794c]
 const seeds=[0xdfc8a2,0xe9dfc4,0xd8b080,0xfff5d8,0xcfa975]
 // One indexed mesh per layer. Both culms and tassels have closed sections.
 // Individual seed branches run out past the softly tapering centre.
 function stand(){
   const p=[],col=[],faces=[],anchors=[]
   let rx,ry,rz
   function dot(x,y,z,c,k=1){
     const rgb=colour(c),i=p.length/3
     p.push(x,y,z);col.push(rgb.r*k,rgb.g*k,rgb.b*k);anchors.push(rx,ry,rz)
     return i
   }
   function spindle(axis,radii,c,sides,bright=1){
     const start=p.length/3
     for(let j=0;j<axis.length;j++){
       const [x,y,z]=axis[j],r=radii[j]
       for(let i=0;i<sides;i++){
         const a=tau*i/sides+.17*j
         const k=dot(x+cos(a)*r,y,z+sin(a)*r,c,bright*(.52+.54*j/(axis.length-1)))
         if(j){
           const l=start+j*sides+(i+1)%sides
           faces.push(k-sides,k,l-sides,l-sides,k,l)
         }
       }
     }
   }
   function dew(x,y,z,r){
     const b=dot(x,y-r,z,0x729e98),d=dot(x,y+r,z,0xffffff,2.2)
     for(let j=0;j<4;j++){
       const i=dot(x+cos(j*PI/2)*r,y,z+sin(j*PI/2)*r,0xe5ffff,j===2?2:1)
       const k=d+1+(j+1)%4
       faces.push(b,i,k,i,d,k)
     }
   }
   function blade(q,length,w,a,c,detail){
     const [x,y,z]=q,dx=cos(a),dz=sin(a),tilt=rand(.58,1.08),fold=rand(.51,1.61)
     const rows=detail?5:3,twist=rand(-1.1,1.1)
     for(let j=0;j<=rows;j++){
       const u=j/rows,v=length*u*(.66+.34*u),f=tilt*length*u*(1.23-fold*u)
       const h=w*(.39+.77*sin(PI*u))*(1-u**4),b=a+twist*u
       const X=x+v*dx,Y=y+f,Z=z+v*dz
       const k=dot(X-h*sin(b),Y+h*.38,Z+h*cos(b),c,.58+.43*u)
       dot(X+h*sin(b),Y-h*.38,Z-h*cos(b),c,detail?1.52:.96)
       if(j)faces.push(k-2,k-1,k,k,k-1,k+1)
     }
     if(detail&&rand()<.31){
       const u=.6,h=w*(.39+.77*sin(PI*u))*(1-u**4),v=length*u*(.66+.34*u)
       dew(x+v*dx-h*sin(a+twist*u),y+tilt*length*u*(1.23-fold*u)+h*.38+.007,z+v*dz+h*cos(a+twist*u),rand(.006,.014))
     }
   }
   function reed(x,y,z,h,a,detail,plume=true){
     rx=x;ry=y;rz=z
     const dx=h*(.059+.158*cos(a)),dz=h*.16*sin(a),c=any(leaves)
     const axis=u=>[x+dx*u*u,y+h*u,z+dz*u*u]
     const w=detail?.009:.011
     spindle([axis(0),axis(.57),axis(1)],[w*1.45,w,plume?w*.48:.001],c,detail?4:3)
     const count=detail?5:3
     for(let j=0;j<count;j++){
       const u=.19+j*.56/count+rand(-.08,.052)
       blade(axis(u),h*rand(.25,.54)*(1.14-u*.46),rand(.018,.037),a+j*2.72,c,detail)
     }
     if(!plume)return
     const [X,Y,Z]=axis(1),L=h*rand(.228,.338),lean=rand(.09,.76)+dx*.94
     const curve=u=>[X+L*u*(lean+.37*u),Y+L*u*(1-.4*u*lean),Z+dz*.62*u]
     const shade=any(seeds),R=L*rand(.091,.159)
     spindle([curve(0),curve(.34),curve(.71),curve(1)],[.006,R*.63,R*.49,.002],shade,detail?5:3,1.55)
     const fronds=detail?19:5
     for(let j=0;j<fronds;j++){
       const b=2.4*j+a,u=j/fronds*.83
       const o=curve(u),q=curve(u+rand(.19,.38)),w=R*rand(1.22,2.41)*(1-.55*u)
       const m=tween(o,q,.56),s=cos(b)*w,t=sin(b)*w
       const k=dot(...o,shade,.72),W=detail?.14:.29
       dot(m[0]+.86*s-W*t,m[1]-.29*s,m[2]+.86*t+W*s,shade,1.69)
       dot(m[0]+.86*s+W*t,m[1]-.29*s,m[2]+.86*t-W*s,ivory,1.86)
       dot(q[0]+s,q[1]-.35*s,q[2]+t,ivory,2.06)
       faces.push(k,k+1,k+2,k+1,k+3,k+2)
       if(detail){
         const i=dot(m[0]+s*.76,m[1]-.25*s,m[2]+t*.71,shade,1.54)
         dot(q[0]+s*.86+t*.074,q[1]-.25*s-.018,q[2]+.74*t,ivory,1.93)
         dot(q[0]+s*.69+t*.36,q[1]-.25*s+.032,q[2]+.66*t,ivory,2.21)
         faces.push(i,i+1,i+2)
       }
     }
   }
   function finish(parent,name,shadow){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('color',new T.Float32BufferAttribute(col,3))
     g.setAttribute('crown',new T.Float32BufferAttribute(anchors,3))
     g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere()
     const m=new T.Mesh(g,living);parent.add(m);m.name=name;m.castShadow=shadow
     m.receiveShadow=true;m.customDepthMaterial=depth;m.userData.noTouch=true
     return m
   }
   return {reed,finish}
 }
 // Each drift has an outline, density and height. Two reed screens flank a
 // gap in the middle bar. A walker vanishes behind them without fading out.
 const drifts=[
   [-22,-8,4,2,1.7],[-15,-8,3,2,1.95],[-10,-5.3,4,2.4,2.12],[-6,-4,3,1.7,1.62],
   [1,-6.86,5.2,1.3,1.09],[8,-6.3,3,1.2,1.7],[15,-8,3.7,1.82,1.89],[22,-9,4,2.2,2],
   [-7.81,-2.1,2.52,1.42,1.76],[-4.1,-.36,2.22,1.34,1.92],[-1.8,1.22,1.45,.91,1.74],
   [-1.5,-2.18,1.81,.89,1.36],[2.99,-2.1,1.22,.61,1.43],[4.22,.21,1.46,.87,1.86],
   [6.19,-.32,1.91,.86,1.37],[8.67,-2.6,2.2,1.63,1.92],[12,-2.83,3.6,1.37,1.67],
   [17,-.86,2.2,1.3,1.76],[22,-1.4,2.68,1.08,1.9],
   [-22,14.91,3.1,1.34,1.71],[-16,12.3,4.13,1.47,2],[-12,10.94,2.58,1.36,1.42],
   [-9.11,9.98,1.84,1.07,1.83],[-6.44,10.14,1.63,1.38,1.87],[-4.58,10.53,1.38,1.35,1.71],
   [-4.71,12.96,1.51,.84,1.94],[-3.31,13.79,1.67,1.19,1.83],
   [.33,10.3,1,.86,.94],[1.51,12.54,1.42,1.13,1.26],[3.28,13.73,1.61,.94,1.76],
   [5.67,11.68,2.3,1.18,1.79],[8.43,9.81,1.89,.97,1.67],[11.11,8.14,1.83,.99,1.97],
   [.23,16.43,1.9,1.77,1.53],[5.72,16.33,1.4,1.6,1.88],[3.29,21.22,1.75,2.32,1.43],
   [6.94,22.01,1.58,2.48,1.84],[5.05,26.73,2.48,2.47,1.67],[10.44,27.21,2.5,1.34,1.89]]
 const shadow=batch()
 for(const [x,z,w,d,h] of drifts){
   for(let j=0;j<4;j++){
     const a=2.4*j
     const X=x+cos(a)*w*.56,Z=z+sin(a)*d*.59,Y=max(0,flats(X,Z),natural(X,Z))
     shadow.rings([[X,Y-.39,Z,w*.39,d*.48],[X+.17,Y+h*.63,Z,w*.34,d*.35],[X+.44,Y+h*rand(.62,1.14),Z,.023]],any(leaves),4)
   }
 }
 shadow.finish('远汀芦色',far).castShadow=false
 function grow(){
   const main=stand(),silver=stand()
   for(const [x,z,w,d,h] of drifts){
     const count=min(62,16+floor(w*d*12))
     const fine=abs(x)<6&&(abs(z-11)<4||abs(z)<3)
     for(let j=0;j<count+(fine?24:0);j++){
       const a=j*2.39996,v=sqrt(rand()),X=x+w*v*cos(a),Z=z+d*v*sin(a)
       const y=max(surface(X,Z),natural(X,Z))
       if(y<-.28||y>1.7||abs(X-path(Z))<.64&&Z>7||abs(Z-bar(X))<.49&&abs(X)<5.28)continue
       const gap=min(ramp(.07,1.11,hypot(X+.64,Z-12.67)),ramp(.72,1.29,hypot(X+1.79,Z-13.56)))
       const tall=h*rand(.7,1.19)*(1.12-.29*v*v)*(.19+.81*gap)
       const detail=j>=count,layer=detail?silver:main
       layer.reed(X,y-.047,Z,tall,a,detail,rand()>.21)
     }
   }
   // Deeper stands at the two bends interrupt the line of sight from
   // either side. Their inland edges stop short of the narrow walking ledge.
   for(const [x,z] of [[-2.35,.89],[3.56,.006]]){
     for(let j=0;j<172;j++){
       const a=j*2.4,r=sqrt((j+.5)/172),X=x+cos(a)*r*.99,Z=z+sin(a)*r*.58
       const y=surface(X,Z)
       if(Z-bar(X)<.45||y<-.24)continue
       main.reed(X,y-.03,Z,rand(1.47,2.01)*(1.08-.24*r*r),a,false,j%7>1)
     }
   }
   main.finish(bank,'随风芦荡',true)
   silver.finish(close,'银穗凝露',true)
 }
 // One old tree overhangs the western tip. The two forks carry the last
 // leaves on their outer twigs. Trunk, knots and roots have separate tapers.
 function autumn(){
   const x=-7.38,z=-3.33,y=surface(x,z)
   const b=batch(),rust=batch(),woodland=group(bank,'霜枝',x,y,z)
   blocks.push([x-.24,x+.21,z-.26,z+.26])
   for(let j=0;j<7;j++){
     const a=tau*j/7,c=cos(a),s=sin(a)
     b.cord([[-.04,.58,.04],[.21*c,.14,.21*s],[.72*c,.03,.72*s],[1.37*c,-.28,1.37*s]],.107,wood,.023)
   }
   function limb(points,r,to){
     for(let j=1;j<points.length;j++){
       const a=points[j-1],u=points[j],R=mix(r,to,j/(points.length-1))
       b.branch(a,u,mix(r,to,(j-1)/(points.length-1)),0x422f28,R,8)
       b.oval(...u,R,R,R,wood,6)
     }
   }
   limb([[.026,-.32,0],[0,.37,0],[-.23,1.52,.072],[-.94,2.09,.42],[-1.01,2.68,.54],[-1.73,3.73,.82],[-2.39,4.29,.91]],.233,.062)
   limb([[-.225,1.49,.072],[.23,1.98,-.09],[.44,2.76,-.48],[.91,3.31,-.64],[1.77,3.42,-.53]],.139,.038)
   limb([[-.94,2.09,.42],[-1.42,2.52,.62],[-2.28,2.61,.6],[-2.9,2.96,.64],[-3.84,3.02,.68]],.105,.031)
   limb([[-1,2.68,.54],[-.79,3.43,.32],[-.9,4.11,.27],[-.5,4.81,.13]],.093,.026)
   function twig(p,a,r,size,k){
     const q=[p[0]+size*sin(a),p[1]+size*cos(a),p[2]+rand(-.41,.41)*size]
     b.branch(p,q,r,wood,.6*r,4)
     if(k){
       twig(q,a+rand(-.22,.22),r*.71,size*rand(.67,.92),k-1)
       twig(tween(p,q,.74),a+(rand()>.5?1:-1)*rand(.48,.99),.6*r,.69*size,k-1)
     }else if(rand()<.52){
       for(let i=0;i<rand(1,5);i++){
         const angle=rand(0,tau),l=rand(.085,.21),dx=cos(angle)*l,dz=sin(angle)*l
         const [X,Y,Z]=tween(p,q,rand(.31,1))
         rust.plane([X,Y,Z],[X+dx*.62-.22*dz,Y-.033,Z+dz*.62+.22*dx],
           [X+dx,Y-.099,Z+dz],[X+dx*.48+.27*dz,Y-.024,Z+dz*.48-.27*dx],any([0xc6823a,0xd3a047,0x8e4926]))
       }
     }
   }
   for(const [X,Y,Z,a] of [[-2.39,4.29,.91,-.88],[-2.39,4.29,.91,-1.64],[-1.69,3.7,.81,-.32],
     [-3.84,3.02,.68,-1.54],[-2.94,2.96,.64,-.67],[-2.28,2.61,.6,-1.95],[-.53,4.81,.13,.27],
     [-.5,4.81,.13,-.67],[-.91,4.11,.27,.96],[.91,3.31,-.64,.35],[1.77,3.42,-.53,1.18],
     [1.77,3.42,-.53,.68],[.44,2.76,-.48,-.33]])twig([X,Y,Z],a,.038,rand(.51,.85),4)
   b.finish('疏木',woodland)
   rust.finish('残叶',woodland)
 }
 function shingle(){
   const b=batch(),stems=batch()
   // Pockets of shingle, fallen reeds and short frost-tipped sedges follow
   // the sampled contours. Keep the trampled centre of the towpath open.
   for(let j=0;j<1440;j++){
     const x=rand(-14.5,13.5),z=rand(-4,17),y=surface(x,z)
     if(y<-.081||natural(x,z)>y+.13||z>8&&abs(x-path(z))<.53||abs(x)<5&&abs(z-bar(x))<.35)continue
     if(y<.146&&rand()<.63){
       const r=rand(.047,.22)
       b.oval(x,y-r*.19,z,r,r*.64,r*.89,any([0x6c6c5f,0x6b5746,0x4a514a,0x958372]),5,rand(-.3,.3))
     }else{
       const h=rand(.064,.267)
       for(let i=0;i<6;i++){
         const a=2.4*i+z,d=h*rand(.34,1.3),X=cos(a)*d,Z=sin(a)*d,H=h*rand(.44,1.18)
         stems.plane([x-.111*Z,y-.04,z+.111*X],[x+.111*Z,y-.04,z-.111*X],
          [x+.54*X,y+.72*H,z+.46*Z],[x+X,y+H,z+Z],any([0x777c4e,0xb3bd9d,0x50664e,0x989263]))
       }
     }
   }
   for(let j=0;j<241;j++){
     const z=rand(8.3,19.5),x=path(z)+rand(-1.74,1.61),y=surface(x,z)
     const d=rand(.07,.42),a=rand(.6,3.8),X=x+d*cos(a),Z=z+d*sin(a)
     if(y<0||surface(X,Z)<0)continue
     const r=rand(.01,.037)
     b.oval(x,y,z,r,r*.44,r*.75,any([wood,0x73776a,0x9e977f]),4)
     if(j%3)b.branch([x,y+.007,z],[X,surface(X,Z)+.006,Z],.0065,flax,.002,3)
   }
   b.finish('水落石出',close).userData.noTouch=true
   stems.finish('霜草',bank).userData.noTouch=true
 }
 // A pair of waterbirds nose around the mud. The spreading rings originate
 // where each bird was floating and stay there as it glides on.
 function fowl(){
   for(const side of [-1,1]){
     const g=group(bank,'洲边水鸟'),b=batch(),head=group(g,'回首',.139,.109,0)
     const white=side===1?ivory:0xb3a48d,dark=side===1?0x265448:0x594535
     b.oval(0,.058,0,.243,.106,.122,white,12)
     for(const s of [-1,1]){
       b.oval(-.062,.107,.073*s,.195,.054,.059,dark,9,-.021)
       for(let j=0;j<5;j++)b.branch([-.042,.134,.116*s],[-.258+.007*j,.118+.007*j,.041*s+.016*j*s],.019,j===3?0xc7914a:dark,.004,5)
     }
     b.finish('浮羽',g)
     const h=batch()
     h.oval(.013,.044,0,.052,.089,.051,dark,9)
     h.oval(.048,.123,0,.078,.073,.065,dark,12)
     for(const s of [-1,1]){
       h.oval(.071,.134,.061*s,.016,.016,.008,flax,7)
       h.oval(.075,.134,.066*s,.012,.012,.006,ink,7)
     }
     h.oval(.149,.097,0,.068,.013,.035,russet,10,-.16)
     h.finish('觅食',head)
     const trace=batch()
     trace.cloth(32,1,(u,v)=>{
       const a=tau*u,r=1-.023*v
       return [r*cos(a),.014,r*sin(a)]
     },0xe7efe4)
     const wash=light.clone();wash.depthWrite=false;wash.transparent=true
     const ring=trace.finish('轻漪',bank,wash)
     ring.userData.noTouch=true
     motion.push(t=>{
       const phase=t*.54+side*2.6,angle=t*.31+side
       g.position.set(.24+.78*side+.44*cos(angle),.007*sin(2.39*t+side),3.93+.263*sin(phase)+.23*side)
       g.rotation.set(.031*cos(phase),1.57+.89*sin(angle)+1.7*side,.04*sin(t*2.39))
       head.rotation.set(0,.49*sin(phase*1.23),-.21-1.77*(.5+.5*cos(phase*1.57))**14,'YXZ')
       const u=(t*.39+.24*side+1)%1
       const r=.27+.49*u,emitted=t-u/.39
       ring.scale.set(r,1,r*.91)
       ring.position.set(.24+.78*side+.44*cos(emitted*.31+side),0,3.93+.263*sin(emitted*.54+side*2.6)+.23*side)
       wash.opacity=.61*(1-u)*ramp(0,.16,u)
     })
   }
 }
 const motion=[]
 function people(){
   const seeker=cityActor({T,era:1},{role:'scholar',name:'溯洄者',detail:2,hat:'scarf',hatColor:0x192736,
     seed:29,color:0x245461,trim:0xb9915a,sash:0x962e1a,skirt:0x163b48,beard:false,react:1})
   const other=cityActor({T,era:1},{role:'lady',name:'宛在水中央',detail:2,hat:'bun',roaming:true,
     seed:88,color:0xf1e6c9,trim:0x9d3228,sash:0x6f1d18,skirt:0xc54328,scale:.98,pace:4.52,phase:0})
   const here=seeker.root,there=other.root
   here.userData.access='reedPath';there.userData.access='reedIsle'
   bank.add(here,there)
   const x=feet.value.x,z=feet.value.y,y=surface(x,z)
   here.position.set(x,y,z);here.rotation.y=2.57
   blocks.push([x-.214,x+.214,z-.192,z+.169])
   const moving=[]
   blocks.push(moving)
   const joints=seeker.mesh.skeleton.bones
   // The tip stays planted. Align the shaft through the moving palm after
   // the arm and shoulders have responded to the figure across the water.
   const hand=new T.Vector3(),up=new T.Vector3(0,1,0)
   const rod=group(here,'探路杖',-.407,-.023,.495),b=batch()
   const toe=rod.position.clone().applyQuaternion(here.quaternion).add(here.position)
   rod.position.y=surface(toe.x,toe.z)-y-.026
   b.branch([0,0,0],[0,1.51,0],.013,wood,.02,8)
   b.cord([[0,1.49,0],[.032,1.54,.031],[.071,1.554,.048]],.022,wood,.007)
   for(let j=0;j<9;j++)b.branch([0,1.06+.024*j,0],[0,1.073+.024*j,0],.021,flax,.022,8)
   b.finish('缠葛',rod)
   const sash=batch(),belt=group(other.mesh.skeleton.bones[1],'绛带',.098,.174,-.139)
   for(const s of [-1,1])sash.cloth(16,1,(u,v)=>[
     s*.027+.21*u+.036*sin(5*u)*u,.056*(v-.5)-u*(.63+.102*s),-.18*u-.072*u*sin(8*u)],s===1?0xb52c21:0xd68741)
   sash.finish('衣带',belt)
   // Stalks gathered on the bar. The bundle rests against the bent fingers,
   // while its tips nod separately from the trailing ends of the sash.
   const arm=other.mesh.skeleton.bones,bundle=group(there,'怀中芦苇'),cut=batch()
   for(const side of [-1,0,1]){
     const L=.49+side*.064,stalk=u=>[u*(.56+.14*side),u,.018+side*u*.13]
     cut.cord([stalk(-.247),stalk(0),stalk(L)],.008,0x92844b,.004,5)
     for(let j=0;j<13;j++){
       const a=j*2.4,k=j/13
       const [X,Y,Z]=stalk(L+.182*k)
       cut.rings([[X,Y,Z,.002],[X+.053+.03*cos(a),Y+.05,Z+.031*sin(a),.014],
         [X+.1+.048*cos(a),Y+.081,Z+.052*sin(a),.001]],j%2?ivory:flax,4)
     }
   }
   cut.finish('折苇',bundle)
   motion.push(t=>{
     // She pauses in a break in the grass, walks on and turns where the
     // seed heads hide her. The figure never teleports between shores.
     const age=(t+2)%29
     const reach=ramp(5,10,age),back=ramp(13,22,age),again=ramp(23,28,age)
     const u=1.12+3.08*reach-6.27*back+3.19*again
     const d=bar(u),slope=(surface(u+.14,bar(u+.14))-surface(u-.14,bar(u-.14)))/.28
     const weight=max(ramp(5,6.6,age)*ramp(10,8.4,age),ramp(13,15,age)*ramp(22,20,age),ramp(23,24.6,age)*ramp(28,26.4,age))
     const angle=-.72+2.41*ramp(4,6.17,age)-3.36*ramp(10.4,12.51,age)+3.36*ramp(21.46,23.32,age)-2.41*ramp(27.3,29,age)
     there.position.set(u,surface(u,d),d);there.rotation.y=angle
     feet.value.z=u;feet.value.w=d
     other.gaze(.34*sin(.59*t)-.19,.094+.054*cos(.72*t),slope)
     other.pose(t,weight)
     arm[12].rotation.set(-.056+.06*cos(.92*t),-.27,.15,'YXZ')
     arm[13].rotation.x=-1.47+.19*sin(.84*t)
     arm[14].rotation.x=-.06
     there.updateWorldMatrix(true,true)
     hand.set(-.017,-.072,.016).applyMatrix4(arm[14].matrixWorld)
     bundle.position.copy(there.worldToLocal(hand))
     bundle.rotation.set(.72+.08*cos(1.67*t),0,.071*sin(1.33*t)+.43)
     belt.rotation.set(.17*sin(1.49*t),.25*cos(1.15*t),.27+.13*sin(1.49*t))
     moving[0]=u-.189;moving[1]=u+.189;moving[2]=d-.17;moving[3]=d+.17
     const look=atan2(u-x,d-z)-here.rotation.y
     seeker.gaze(look+.22*sin(.71*t),-.029+.053*cos(.93*t))
     seeker.pose(t)
     joints[1].rotation.x+=.044+.026*cos(.76*t)
     joints[6].rotation.set(-.29+.072*sin(t),-.08,-.229)
     joints[7].rotation.x=-1.327+.11*cos(1.07*t)
     joints[8].rotation.x=.036
     here.updateWorldMatrix(true,true)
     hand.set(.017,-.073,.014).applyMatrix4(joints[8].matrixWorld)
     rod.quaternion.setFromUnitVectors(up,here.worldToLocal(hand).sub(rod.position).normalize())
   })
 }
 function update(t,dt,near,camera,hush,ride,view){
   const range=camera?camera.position.distanceTo(root.position):near?0:500
   const d=max(view?.span||0,range)
   far.visible=!near||d>132;bank.visible=!far.visible
   if(!bank.visible)return
   if(!motion.length){
     surface??=sand(bank,.25)
     grow();people();autumn();shingle();fowl()
   }
   close.visible=d<49
   time.value=t
   for(const move of motion)move(t)
 }
 bank.visible=false
 return {update,floor:floorAt,blocks}
}

// 竹外春江 · a reading of Su Shi's verse, not a reconstruction of Hui Chong's
// painting. Face along the existing Song shore. In this local frame +x runs up
// the bank, +z towards open water. Neither the autumn reeds nor their figures
// travel here. The last line looks out over the water without illustrating
// the fish that the poet *imagines* about to come upstream.
window.ShanWarmRiver=function(T,root,land){
 'use strict'
 const {cos,sin,PI,max,min,abs,atan2}=Math,tau=2*PI
 const yaw=-2.12,c=cos(yaw),s=sin(yaw)
 const {group,batch,rand,any,mix,tween,light}=ShanBrush(T,root,1085)
 const shore=group(root,'竹外春江')
 shore.rotation.y=yaw
 const bank=(x,z)=>.32-.064*(x-1.37)**2-.141*(z+1.95-.46*(x-1.37))**2
       +.029*cos(6*x+3*z)+.021*sin(7*z-4*x)
 const ground=(x,z)=>max(bank(x,z),land.height(root.position.x+c*x+s*z,root.position.z+c*z-s*x))
 function floor(dx,dz){
   const x=dx*c-dz*s,z=dx*s+dz*c
   if(abs(x-1.37)>2.6||abs(z+1.95)>3)return null
   const h=bank(x,z)
   return h>0&&h>land.height(root.position.x+dx,root.position.z+dz)?h:null
 }
 const motion=[]
 // Two tapering halves meet in a midrib. The tip turns down even on
 // upward shoots. All blades in one stand share a single geometry.
 function leaf(b,p,a,l,h,w,d,color){
   const [x,y,z]=p,u=l*cos(a),v=l*sin(a)
   b.cloth(1,2,(k,t)=>{
     const r=(k-.5)*w*(t===.5?1:.043)
     return [x+u*t-v/l*r,y+h*t-d*t*t+k*w*.23,z+v*t+u/l*r]
   },color,(u,v)=>.81+v*.66)
 }
 function* greenery(){
   const soil=batch(),blades=batch(),thicket=batch()
   soil.cloth(42,34,(u,v)=>{
     const x=-1.22+u*5.18,z=-3.88+v*3.76+.46*(x-1.37)
     return [x,max(-.3,bank(x,z)),z]
   },(u,v,i,j)=>j>27?0x8a744d:any([0x818345,0x77834e,0x908357,0x716b43]),(u,v)=>.83+.18*sin(29*u+16*v),true)
   for(let i=0;i<173;i++){
     const x=rand(-2.1,3.8),z=rand(-3.8,-.11),y=ground(x,z)
     if(y<-.061||y>.14)continue
     const w=rand(.023,.162)
     soil.oval(x,y,z,w,w*.71,w*.8,any([0x64563f,0x837c6d,0x675d4f,0x746747]),7,rand(-.45,.45))
   }
   soil.finish('春汀',shore)
   yield
   // Culms have segmented internodes, paired sprays and pendulous leaves.
   for(let i=0;i<22;i++){
     const x=rand(-1.21,3.55),z=rand(-5.2,-2.48)+.32*x,y=ground(x,z)-.075
     if(y<-.22)continue
     const h=rand(3.1,5.62),r=rand(.023,.055),k=rand(-.24,.24),lean=rand(-.15,.13)
     const point=t=>[x+k*t,y+t,z+lean*t]
     const ink=any([0x45633a,0x667b42,0x91a259,0x617541,0x394d34])
     for(let t=0;t<h;){
       const step=rand(.26,.45),width=r*(1-.62*t/h)
       thicket.branch(point(t),point(t+step),width,ink,width*.973,6)
       thicket.branch(point(t),point(t+.017),width*1.18,0x9caa6b,width*1.03,6)
       t+=step
       if(t<.32||rand()>.61)continue
       const a=rand(0,tau),p=point(t),l=rand(.35,.78)
       const q=[p[0]+l*cos(a),t+y+rand(.07,.26),p[2]+l*sin(a)]
       thicket.branch(p,q,.007,ink,.001,4)
       for(let j=0;j<11;j++)leaf(thicket,tween(p,q,rand(.23,1)),a+rand(-1.34,1.34),
         rand(.15,.36),rand(.084,.21),rand(.036,.073),rand(.07,.23),any([0x274f3f,0x50753a,0x829539,0x9ab33f,0x63894b]))
     }
   }
   const bamboo=thicket.finish('疏竹',shore)
   motion.push(t=>{bamboo.rotation.z=.009*sin(.73*t)+.004*cos(1.48*t)})
   yield
   // Distinguish tufted mugwort with split leaves from the reed tips at
   // the very edge. Neither has the silver inflorescences of late autumn.
   // A brush of short grass under the larger leaves, densest at the roots.
   for(let i=0;i<255;i++){
     const x=rand(-1,3.81),z=rand(-3.1,-.18)+.42*(x-1.37),y=ground(x,z)
     if(y<.04||y>.77)continue
     const tone=any([0x9fba41,0x8daa38,0x607834,0x5c9149])
     for(let j=0;j<12;j++){
       const a=rand(0,tau),w=rand(.009,.027),l=rand(.035,.16),h=rand(.045,.19)
       const u=x+rand(-.08,.08),v=z+rand(-.08,.08)
       blades.plane([u-w,y-.024,v],[u+w,y-.024,v],[u+l*cos(a),y+h,v+l*sin(a)],[u+.31*l*cos(a)-w*.69,y+h*.62,v+.36*l*sin(a)],tone,rand(.87,1.57))
     }
   }
   for(let i=0;i<251;i++){
     const x=rand(-1.24,3.83),z=rand(-3.74,-.13)+.44*(x-1.37),y=ground(x,z)
     if(y<.038||y>.48)continue
     const h=rand(.136,.308),ink=any([0x477444,0x638432,0x608f43,0x819932])
     const p=[x,y-.02,z],q=[x+rand(-.047,.047),y+h,z+rand(-.052,.052)]
     blades.branch(p,q,.0034,ink,.0017,4)
     for(let j=0;j<6;j++){
       const a=j*2.44+i,t=.24+j*.122,l=rand(.09,.159)*(1.23-t*.56)
       const [X,Y,Z]=tween(p,q,t),end=[X+l*cos(a),Y+l*.57,Z+l*sin(a)]
       leaf(blades,[X,Y,Z],a,l,l*.85,.035,l*.28,ink)
       for(const d of [-1,1])leaf(blades,tween([X,Y,Z],end,.34),a+d*.77,l*.62,l*.49,.028,l*.25,ink)
     }
   }
   for(let i=0;i<284;i++){
     const x=rand(-1.6,3.61),z=rand(-1.16,-.18)+.35*(x-1.4),y=ground(x,z)
     if(y<-.087||y>.062)continue
     const h=rand(.143,.306),a=rand(0,tau),ink=any([0x87ac43,0x95b84c,0xbfd04e,0x76a346])
     const p=[x,y-.06,z],q=[x+.044*cos(a),y+h,z+.044*sin(a)]
     blades.branch(p,q,.016,ink,.002,6)
     for(const d of [-1,1])leaf(blades,tween(p,q,.37),a+d*1.62,.088,h*.78,.037,h*.15,ink)
   }
   blades.finish('蒌蒿与短芦',shore)
 }
 function peach(){
   const bark=batch(),tips=batch()
   const trunk=[[2.46,.04,-1.41],[2.31,.57,-1.36],[1.84,.87,-1.12],[1.63,1.38,-1.04],[1.78,1.98,-1.31],[1.49,2.4,-1.44],[1.24,3.18,-1.39]]
   function limb(points,r,end,n){
     const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
     const path=curve.getPoints(points.length*5)
     const radial=path.map((p,j)=>{
       const step=path[min(j+1,path.length-1)].clone().sub(path[max(0,j-1)]).normalize()
       const axis=new T.Vector3(0,0,1).cross(step).normalize()
       return [axis,axis.clone().cross(step)]
     })
     const shades=Array.from({length:n+1},()=>any([0x4b3026,0x46322c,0x684437,0x6a4d3d]))
     bark.cloth(n,path.length-1,(u,v,i,j)=>{
       const radius=mix(r,end,v)*(.92+.12*cos(j*1.26+i*.31))
       return path[j].clone().addScaledVector(radial[j][0],radius*cos(u*tau))
         .addScaledVector(radial[j][1],radius*sin(u*tau)).toArray()
     },(u,v,i)=>shades[i])
   }
   limb(trunk,.134,.018,13)
   for(let j=0;j<20;j++){
     const a=rand(0,tau)
     bark.cord(trunk.map(([x,y,z],k)=>[x+(.125-.018*k)*cos(a),y,z+(.125-.018*k)*sin(a)]),rand(.005,.012),any([0x2d2220,0x725041,0x654438]),.002,4)
   }
   function blossom([x,y,z],r){
     // A cup of five petals with a darker throat, each flower facing a
     // slightly different direction. Buds sit closer to the twigs.
     const a=rand(-1.22,1.22),f=rand(-1.61,.38),k=rand(0,1)
     const point=(u,v,w)=>[x+u*cos(a)+(w*cos(f)+v*sin(f))*sin(a),
        y+v*cos(f)-w*sin(f),z-u*sin(a)+(w*cos(f)+v*sin(f))*cos(a)]
     if(rand()<.28){tips.oval(x,y,z,r*.54,r*.63,r*.52,0xe85d7b,5);return}
     const shade=any([0xffbabc,0xff96a8,0xffe1d9,0xff8ca2,0xffbcb1])
     for(let j=0;j<5;j++){
       const angle=k+j*tau/5,co=cos(angle),si=sin(angle)
       tips.cloth(2,2,(u,v)=>{
         const l=r*(.06+v*.94-(u-.5)**2*v*.7),d=r*(u-.5)*.96*(.14+sin(v*2.48))
         return point(co*l-si*d,si*l+co*d,r*(v*v*.39+.33*(u-.5)**2))
       },(u,v)=>v<.19?0xd52a57:shade,1.21)
     }
     tips.plane(point(-r*.14,0,r*.23),point(0,r*.14,r*.25),point(r*.14,0,r*.24),point(0,-r*.14,r*.27),0xffdc72)
   }
   const sprays=[
     [trunk[2],[1.58,1.01,-.84],[1.12,1.07,-.66],[.82,1.32,-.54],[.41,1.41,-.33],[.04,1.62,-.24],[-.37,1.68,-.09]],
     [trunk[3],[1.29,1.68,-1.17],[.88,1.75,-1.34],[.55,2.16,-1.38],[.06,2.27,-1.32],[-.2,2.61,-1.39]],
     [trunk[4],[2.19,2.31,-.94],[2.53,2.44,-.64],[2.83,2.89,-.6]]
   ]
   for(const points of sprays){
     limb(points,.041,.004,7)
     for(let i=1;i<points.length;i++)for(const side of [-1,1]){
       const p=tween(points[i-1],points[i],rand(.42,1))
       const d=rand(-.41,.18),h=rand(-.24,.47)
       const q=[p[0]+d*.55,p[1]+h*.64,p[2]+side*.107]
       const end=[p[0]+d,p[1]+h,p[2]+side*rand(.15,.36)]
       bark.cord([p,q,end],.009,0x884032,.002,5)
       for(let j=0;j<9;j++){
         const t=rand(.08,1),[x,y,z]=t<.5?tween(p,q,t*2):tween(q,end,t*2-1)
         blossom([x+rand(-.013,.013),y,z+rand(-.015,.015)],rand(.032,.055))
       }
       leaf(tips,q,i+side,.103,.066,.042,.038,0xacc05a)
       const sprig=[q[0]-.169,q[1]+.073*side,q[2]+.08]
       bark.branch(q,sprig,.005,0x884032,.002,5)
       for(let j=0;j<4;j++)blossom(tween(q,sprig,rand(.27,1)),rand(.029,.051))
     }
   }
   // A few loose petals make the movement of the water legible.
   const drift=batch()
   for(let i=0;i<35;i++){
     const x=rand(-1.83,1.63),z=rand(.12,1.75),a=rand(0,tau),w=rand(.009,.018)
     const p=(u,v)=>[x+w*(cos(a)*u-sin(a)*v),.012,z+w*(sin(a)*u+cos(a)*v)]
     drift.plane(p(-.84,0),p(-.11,1.13),p(.72,.56),p(.17,-.82),any([0xffb3bc,0xffd0cc,0xf48c9d]))
   }
   const scattered=drift.finish('落英浮水',shore,light)
   motion.push(t=>{scattered.position.x=.11*sin(t*.68);scattered.position.z=.05*cos(t*.86)})
   bark.finish('斜出桃枝',shore)
   const petals=tips.finish('桃花三两枝',shore,light)
   motion.push(t=>{petals.position.x=.004*sin(t*1.54);petals.position.z=.003*sin(t*.84)})
 }
 function duck(dark){
   const bird=group(shore,'游鸭'),neck=group(bird,'探水',.131,.103,0)
   const body=batch(),head=batch()
   const chest=dark?0x874926:0xb18358,plume=dark?0x185041:0x80553e,wing=dark?0x796e56:0x815c40
   const flax=0xffebbf,ink=0x211f1b
   body.oval(0,.049,0,.256,.123,.124,dark?0xd6d3c2:0xcba475,16)
   body.oval(.122,.089,0,.127,.119,.112,chest,14)
   body.oval(-.193,.086,0,.121,.042,.075,ink,10,-.34)
   for(const side of [-1,1]){
     body.oval(-.068,.109,.072*side,.185,.064,.056,wing,14,-.019)
     for(let j=0;j<5;j++){
       body.oval(-.164+j*.014,.132-j*.009,side*(.067+j*.013),.106,.013,.021,
         [ink,flax,0x375275,0x375275,flax][j],8,-.13)
     }
     for(let j=0;j<3;j++)for(let i=0;i<6;i++)
       body.oval(-.119+i*.034,.147-j*.018,(.106+j*.008)*side,.026,.009,.006,
         any(dark?[0xb5aa91,0x988872]:[0xb29066,0xb07856,0xddbb8a]),5,-.13)
   }
   body.finish('覆羽',bird)
   head.oval(.013,.059,0,.065,.104,.059,plume,14,.09)
   if(dark)head.oval(.01,.046,0,.069,.012,.061,flax,12,.07)
   head.oval(.046,.146,0,.084,.079,.072,plume,16)
   for(const side of [-1,1]){
     if(!dark)head.oval(.057,.153,.066*side,.064,.012,.011,0xe4be84,10,-.2)
     head.oval(.074,.158,.069*side,.013,.013,.006,ink,8)
     head.oval(.079,.162,.074*side,.003,.003,.002,flax,5)
   }
   head.oval(.164,.119,0,.071,.018,.039,dark?0xf1b333:0xdb8437,12,-.143)
   head.oval(.223,.11,0,.014,.008,.026,ink,8)
   head.finish('喙与颈',neck)
   const trace=batch()
   trace.cloth(52,1,(u,v)=>{
     const a=u*tau,r=1-.022*v
     return [r*cos(a),.012,r*sin(a)]
   },0xfff6d2)
   const wash=light.clone();wash.transparent=true;wash.depthWrite=false
   const ring=trace.finish('细涟',shore,wash)
   ring.userData.noTouch=true
   const speed=dark?.48:.43,base=dark?.37:1.14,depth=dark?.81:.26
   motion.push(t=>{
     const a=t*speed+(dark?0:2.47)
     bird.position.set(base+.4*cos(a),.008*sin(a*4.4),depth+.194*sin(a))
     bird.rotation.set(.027*cos(a),atan2(-.194*cos(a),-.4*sin(a)),.031*sin(a*4.4))
     neck.rotation.set(0,.34*sin(a*2.1),-.12-1.22*(.5+.5*cos(a*1.58))**12,'YXZ')
     // A ring keeps its centre after the duck glides on.
     const f=(t*.48+(dark?.8:.1))%1,emit=a-speed*f/.48,r=.23+.58*f
     ring.scale.set(r,1,r)
     ring.position.set(base+.4*cos(emit),0,depth+.194*sin(emit))
     wash.opacity=min(.53,f*4)*(1-f)
   })
 }
 function* detail(){
   yield* greenery()
   yield
   peach()
   yield
   duck(true);duck(false)
 }
 // Spend approach frames on separate brush passes. A direct address
 // must have the whole bank on its first frame, even with a folded view.
 let passes=detail()
 return {floor,update(t,dt,near,camera,hush,ride,view){
   shore.visible=false
   if(!near)return
   const distance=camera.position.distanceTo(root.position)
   if(distance>149)return
   if(passes){
     do{
       if(passes.next().done){passes=null;break}
     }while(distance<54&&view.span<53)
   }
   if(passes||distance>121||view.span>105)return
   shore.visible=true
   for(const fn of motion)fn(t)
 }}
}
