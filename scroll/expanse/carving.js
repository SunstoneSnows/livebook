// 核舟记 · 依魏学洢的文字想象王叔远所刻的桃核。与教材另页陈祖章的清代核舟分开。
// 艇首朝 −X，面向艇首时左舷在 +Z。取长八分有余、高约二分的比例。
// 造型坐标以长 1200 作画，向外提供的是供近观的 1.2 米放大模型和局部坐标。
// 人物容貌、衣纹、花栏、窗轴、刻字布局与珠数都是演绎，不能用来考证原器。
window.ShanCarving=function ShanCarving(T,root){
 'use strict'
 const {PI,sin,cos,sqrt,abs,min,max,floor,hypot,exp,pow}=Math,tau=2*PI
 const clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
 const xyz=(...p)=>new T.Vector3(...p),pair=[-1,1]
 const list=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
 const shift=(p,d,t=1)=>p.map((x,i)=>x+t*d[i])
 const blend=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t))
 const gauss=x=>exp(-x*x)
 function spline(knots,u){
   const s=clamp(u)*(knots.length-1),i=min(floor(s),knots.length-2),t=s-i
   const l=knots[max(i-1,0)],a=knots[i],b=knots[i+1],r=knots[min(i+2,knots.length-1)]
   return a.map((x,j)=>x+.5*t*(b[j]-l[j]+t*(2*l[j]-5*x+4*b[j]-r[j]+t*(3*(x-b[j])+r[j]-l[j]))))
 }
 const brown=0x9e512e,copper=0xbc6737,honey=0xcc7941,gold=0xdf9858,
   cut=0x803a23,deep=0x5c2b1d,ink=0x371b18,light=0xf6c07f,skin=0xe39e62
 const colors=new Map()
 const left='清风徐来水波不兴',right='山高月小水落石出',name='天启壬戌秋日虞山王毅叔远甫刻',seal='初平山人'
 function group(parent,n,x=0,y=0,z=0){
   const o=new T.Group()
   o.name=n;o.position.set(x,y,z);parent.add(o)
   return o
 }
 const boat=group(root,'核舟 · 依文设想')
 boat.scale.setScalar(.001)
 const sketch=group(boat,'远观'),detail=group(boat,'近览')
 // A Three raycaster otherwise visits invisible children. In particular
 // the far silhouette is solid all the way through the window openings.
 for(const layer of [sketch,detail])layer.raycast=()=>layer.visible
 const anchors={
   center:[0,.135,0],bow:[-.335,.16,0],scroll:[-.415,.152,.05],monk:[-.32,.169,-.126],
   beads:[-.405,.137,-.099],hand:[-.281,.166,.152],stern:[.386,.156,0],tea:[.448,.153,.12],left:[.02,.16,.16],
   right:[.02,.16,-.16],base:[0,0,0],seal:[-.22,0,0],windows:[]
 }
 const windows=[],leaves=[],requested=new Array(8).fill(false)
 // The atlas is only a mask for the filled cuts. The grain continues right
 // up to the brush strokes. Use the same unpunctuated 34 characters as the text.
 function letters(){
   if(typeof document==='undefined')return null
   const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=1024
   const ctx=sheet.getContext('2d')
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
   function draw(s,x,y,size,paint){
     ctx.font=size+'px "Kaiti SC","STKaiti",KaiTi,"Songti SC","Noto Serif CJK SC",serif'
     ctx.lineWidth=size*.023;ctx.fillStyle=ctx.strokeStyle=paint
     ctx.strokeText(s,x,y+size*.035)
     ctx.fillText(s,x,y+size*.035)
   }
   ;[...(left+right)].forEach((s,i)=>draw(s,128+256*(i>>1),128+256*(i%2),221,'#fff'))
   ;[...name].forEach((s,i)=>draw(s,1920-256*(i>>1),640+256*(i%2),216,'#fff'))
   // A tiny vermilion seal. Rounded, folded strokes drawn to fit the square.
   ctx.save();ctx.translate(16,656);ctx.scale(2.24,2.24)
   ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.lineCap='round';ctx.lineJoin='round'
   ctx.strokeRect(2,2,96,96)
   function stroke(d){ctx.stroke(new Path2D(d))}
   stroke('M60 9 V14 M54 16 H68 Q67 26 54 33 M61 27 V45 M65 29 L69 34 M72 12 H91 V41 Q91 45 84 44 M79 13 Q79 39 71 44')
   stroke('M53 56 H91 M72 56 V92 M53 74 H91 M56 62 Q56 68 63 68 M88 62 Q88 68 81 68')
   stroke('M10 20 V41 H43 V20 M26 10 V41 M25 56 Q27 81 10 90 M26 62 Q28 83 43 90')
   ctx.restore()
   const tex=new T.CanvasTexture(sheet)
   tex.anisotropy=4
   return tex
 }
 // The key and the softer cool edge follow the reader. Turning the piece
 // exposes each incision even when no environment light reaches the underside.
 function polish(){
   return new T.ShaderMaterial({
     side:T.DoubleSide,vertexColors:true,uniforms:{cuts:{value:letters()}},
     vertexShader:`
       varying vec3 p,n,eye,base;
       varying float unit;
       varying vec2 mark;
       void main(){
         vec4 pos=modelViewMatrix*vec4(position,1.);
         eye=-pos.xyz; p=position; n=normalMatrix*normal;
         unit=1./length(modelViewMatrix[0].xyz);
         base=color; mark=uv;
         gl_Position=projectionMatrix*pos;
       }`,
     fragmentShader:`
       varying vec3 p,n,eye,base;
       varying float unit;
       varying vec2 mark;
       uniform sampler2D cuts;
       float rnd(vec3 p){
         p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);
         return fract((p.x+p.y)*p.z);
       }
       float noise3(vec3 p){
         vec3 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
         return mix(mix(mix(rnd(i),rnd(i+vec3(1,0,0)),f.x),mix(rnd(i+vec3(0,1,0)),rnd(i+vec3(1,1,0)),f.x),f.y),
                    mix(mix(rnd(i+vec3(0,0,1)),rnd(i+vec3(1,0,1)),f.x),mix(rnd(i+vec3(0,1,1)),rnd(i+vec3(1,1,1)),f.x),f.y),f.z);
       }
       void main(){
         vec3 V=normalize(eye),N=normalize(n);
         if(dot(V,N)<0.)N=-N;
         vec3 L=normalize(vec3(-.54,.71,.61)),B=normalize(vec3(.83,.62,-.44));
         vec3 tint=base;
         // Long fibres under blotches of the outer, less polished husk.
         float broad=noise3(p*vec3(.009,.037,.033));
         vec3 w=p+vec3(3.,3.,4.)*broad;
         float streak=noise3(w*vec3(.052,.48,.29));
         float pore=noise3(w*vec3(.44,.73,.76));
         float pit=1.-smoothstep(.09,.31,pore);
         float grain=.67+.45*broad+.24*streak;
         float bump=.038*streak+.022*pore-.036*pit;
         vec2 glyph=mark;
         if(mark.x< -1.5){
           // Unworked husk: broken lengthwise creases and small dark pits.
           float zone=smoothstep(.24,.39,mark.y)*(1.-smoothstep(.72,.84,mark.y));
           float veins=noise3(w*vec3(.045,.086,.154));
           float stria=noise3((w+vec3(veins*7.))*vec3(.039,.158,.28));
           float cut=zone*(.42*smoothstep(.56,.75,stria)+.65*smoothstep(.61,.88,veins));
           grain*=1.-.71*cut;
           bump-=.58*cut;
           // The black signature and seal lie in the actual flat surface,
           // without a separate decal or a rectangular edge in the patina.
           vec2 q=p.xz/vec2(504.,252.)+vec2(.5,.25);
           glyph=clamp(q,vec2(.001,.002),vec2(.999,.498));
         }
         if(glyph.x>=0.){
           float a=texture2D(cuts,glyph).a;
           vec3 pigment=glyph.y>.5?vec3(.008,.084,.189):glyph.x<.125?vec3(.62,.021,.006):vec3(.018,.008,.006);
           tint=mix(tint,pigment,a);
           bump-=.82*a;
         }
         vec3 dx=dFdx(eye)*unit,dy=dFdy(eye)*unit;
         vec3 sx=cross(dy,N),sy=cross(N,dx);
         float det=dot(dx,sx);
         vec3 grad=sign(det)*(dFdx(bump)*sx+dFdy(bump)*sy);
         N=normalize(max(abs(det),.004)*N+grad);
         float k=max(0.,dot(N,L));
         float grazing=pow(1.-clamp(dot(N,V),0.,1.),3.);
         float sheen=pow(max(0.,dot(N,normalize(L+V))),27.);
         float side=max(0.,dot(N,B));
         float polish=sqrt(max(tint.r,.002));
         vec3 wash=vec3(.40,.31,.26)+vec3(.99,1.01,1.04)*k+.12*N.y;
         vec3 shine=vec3(1.,.72,.46)*(.29*sheen+.12*grazing)+vec3(.49,.69,.75)*(.16*side+.58*side*side*grazing);
         gl_FragColor=vec4(tint*wash*(grain-.13*pit)+polish*shine*(.66+.57*pore),1.);
         #include <colorspace_fragment>
       }`
   })
 }
 let material
 function workshop(){
   const pos=[],col=[],uv=[],faces=[],seams=[]
   function point(p,c,k=1,u=-1,v=-1){
     let hue=colors.get(c)
     if(!hue){hue=new T.Color(c);colors.set(c,hue)}
     pos.push(p[0],p[1],p[2]);col.push(k*hue.r,k*hue.g,k*hue.b);uv.push(u,v)
   }
   // With a closed profile the last two boundary normals are joined again
   // after triangulation. A seam of light on every bead would break the polish.
   function grid(m,n,fn,loop=false){
     let i=pos.length/3
     for(let j=0;j<=m;j++){
       if(loop)seams.push(i,i+n)
       for(let l=0;l<=n;l++,i++){
         fn(j/m,l/n,j,l)
         if(j<m&&l<n)faces.push(i,i+n+1,i+1,i+1,i+n+1,i+n+2)
       }
     }
   }
   function panel(a,b,c,d,h,k=1){
     const i=pos.length/3
     point(a,h,k);point(b,h,k);point(c,h,k);point(d,h,k)
     faces.push(i,i+1,i+2,i,i+2,i+3)
   }
   function block(x,y,z,w,h,d,c){
     const p=(a,b,e)=>[x+w*.5*a,y+h*.5*b,z+d*.5*e]
     for(const s of pair){
       panel(p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s),c)
       panel(p(s,-1,1),p(s,-1,-1),p(s,1,-1),p(s,1,1),c,.84)
       panel(p(-1,s,1),p(1,s,1),p(1,s,-1),p(-1,s,-1),c,1+.16*s)
     }
   }
   function oval(x,y,z,w,h,d,c,n=10,g=1){
     grid(max(4,n>>1),n,(u,v)=>{
       const r=sin(u*PI)
       point([x+w*r*cos(v*tau),y-h*cos(u*PI),z+d*r*sin(v*tau)],c,g*(.72+.34*u))
     },true)
   }
   function lathe(x,y,z,sections,c,n=16){
     grid(sections.length-1,n,(u,v,i)=>{
       const [dy,r,g=1,d=r]=sections[i]
       point([x+r*cos(v*tau),y+dy,z+d*sin(v*tau)],c,g)
     },true)
   }
   // A transported frame lets the same tool run along a ridge in the hull,
   // a bent forearm, or the narrow hem between two folds of a robe.
   function line(path,r,c,n=6,m=path.length-1,side,carve){
     let axis=side?xyz(...side):null,up
     const points=m===path.length-1?path:list(m+1,u=>spline(path,u))
     const start=pos.length/3
     grid(m,n,(u,v,i,j)=>{
       if(!j){
         const dir=xyz(...points[min(i+1,m)]).sub(xyz(...points[max(i-1,0)])).normalize()
         if(!axis||abs(dir.dot(axis))>.999)axis=abs(dir.y)>.88?xyz(0,0,1):xyz(0,1,0)
         axis.addScaledVector(dir,-axis.dot(dir)).normalize()
         up=dir.clone().cross(axis)
       }
       const p=points[i],a=v*tau
       let w=r??p[3],d=r??p[4]??w,k=1
       if(carve)[w,d,k]=carve(w,d,u,a)
       const x=w*cos(a),y=d*sin(a)
       point([p[0]+x*axis.x+y*up.x,p[1]+x*axis.y+y*up.y,p[2]+x*axis.z+y*up.z],c,k)
     },true)
     // Cap the section with its own normals, including the exposed ends
     // of the posts, sleeves and window hinges.
     for(const end of [0,m]){
       if(!r&&points[end][3]<.3)continue
       const off=pos.length/3
       point(points[end],c,.79)
       const k=(start+end*(n+1))*3
       for(let i=0;i<=n;i++){
         point(pos.slice(k+i*3,k+i*3+3),c,.83)
         if(i)faces.push(off,off+i,off+i+1)
       }
     }
   }
   function rod(a,b,r,c,n=6){line([a,b],r,c,n)}
   function finish(parent,label,mat=material){
     const geo=new T.BufferGeometry()
     const attr=(n,k,a)=>geo.setAttribute(n,new T.Float32BufferAttribute(a,k))
     attr('position',3,pos);attr('color',3,col);attr('uv',2,uv)
     geo.setIndex(faces);geo.computeVertexNormals()
     const N=geo.attributes.normal,v=xyz(),w=xyz()
     for(let i=0;i<seams.length;i+=2){
       const a=seams[i],b=seams[i+1]
       v.fromBufferAttribute(N,a).add(w.fromBufferAttribute(N,b)).normalize()
       N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)
     }
     const o=new T.Mesh(geo,mat);o.name=label;parent.add(o)
     return o
   }
   return {point,grid,panel,block,oval,lathe,line,rod,finish}
 }
 const beam=x=>218*pow(max(0,1-(x/600)**2),.47)*(1-.072*x/600)
 const deck=x=>77+53*pow(abs(x)/600,7)
 function silhouette(){
   const {grid,point,block,oval,finish}=workshop()
   grid(32,10,(u,v)=>{
     const x=1200*u-600,r=2*v-1,h=abs(r)
     const k=pow(max(0,(abs(x)-270)/330),2.65)
     point([x,mix(130*k,deck(x),h*h),beam(x)*sin(r*PI/2)],copper,.68+.36*h)
   })
   grid(32,1,(u,v)=>{
     const x=1200*u-600
     point([x,deck(x),(2*v-1)*beam(x)],brown,.8)
   })
   block(20,151,0,403,139,316,cut)
   grid(12,10,(u,v)=>{
     const x=-199+438*u,r=v*PI
     point([x,215+61*sin(r),184*cos(r)],honey,.76+.16*(.5+.5*cos(u*6*PI)))
   })
   for(const x of [-199,239])grid(10,1,(u,v)=>point([x,215+61*v*sin(PI*u),184*cos(u*PI)],copper))
   for(const s of pair)for(let i=0;i<4;i++)block(-124+i*96,157,s*160,82,104,8,gold)
   for(const [x,z,h] of [[-300,-121,0],[-310,0,23],[-290,117,0],[371,-80,0],[367,83,0]]){
     oval(x,131,z,57,62,55,copper,8)
     oval(x,194,z,28,35,28,gold,8)
     if(z>-119)oval(x,219+h/2,z,29,13+h/2,30,deep,8)
   }
   block(-409,152,52,46,13,155,light)
   oval(450,119,101,29,37,29,honey,8)
   finish(sketch,'核舟轮廓',new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 }
 function* shell(){
   const {point,grid,line,finish}=workshop()
   // A flat lozenge left by the carver's knife, merging into deep pores
   // on the shoulders of the stone, with both tips bending up to the gunwale.
   function surface(x,a){
     const t=abs(a),rise=130*pow(max(0,(abs(x)-270)/330),2.65)
     const q=pow(clamp((t-.244)/.756),1.71)
     const z=beam(x)*sin(a*PI/2)
     const p=x+.11*z+10*sin(9*a+.02*x)+8*sin(.043*x+6*a)
     const r=15*a+.007*x+.59*sin(.024*x+9*a)+.57*sin(15*a-.011*x)
     const pores=.48*(cos(2.31*r)+.42*sin(.084*p))+sin(r)*cos(.053*p+r*.3)
     const k=clamp((t-.25)*9)*clamp((.82-t)*9)*clamp((600-abs(x))/96)
     const g=k*(5.9*pores+8.5*gauss((pores-1.02)*4))
     return [x,max(0,rise+q*(deck(x)-rise)+g*(1-q)),z*(1-g*.0039),g]
   }
   grid(144,72,(u,v)=>{
     const t=2*v-1,p=surface(1200*u-600,t)
     point(p,abs(t)>.847?honey:copper,.93-.04*p[3]-.36*gauss((abs(t)-.833)*52),-2,abs(t))
   })
   yield
   const feet=[
     [-308,-112,64,66],[-356,-131,47,40],[-409,-79,34,25],[-376,-163,24,23],
     [-308,0,66,56],[-364,23,47,57],[-407,-31,36,22],[-392,38,38,32],
     [-311,116,72,61],[-383,92,53,49],[-408,139,35,32],
     [353,81,61,57],[393,82,46,47],[452,101,45,40],
     [351,-84,62,52],[392,-104,44,41],[431,-63,33,26],[508,-6,63,25]
   ]
   grid(144,49,(u,v)=>{
     const x=1200*u-600,r=v*2-1,z=r*beam(x)
     let shade=.45*gauss((x-20)/213)*gauss(z/154)
     if(abs(x)>170)for(const [px,pz,w,d] of feet){
       if(abs(px-x)<2*w)shade=max(shade,.84*gauss((x-px)/w)*gauss((z-pz)/d))
     }
     const channel=.33*gauss((abs(z)-154)/16)*gauss((x-20)/211)
     point([x,deck(x),z],brown,1.04-shade-channel)
   })
   yield
   for(const s of pair){
     const edge=(level,dy,r,c)=>line(list(72,u=>{
       const x=-598+1196*u,k=sin(PI*u)**.23
       return [x,deck(x)+dy*k,s*(beam(x)-level*k),r*k]
     }),null,c,8)
     edge(5,2,6.3,honey);edge(5,7,3.1,gold);edge(13,-.2,2.8,cut)
     for(const [t,r,c] of [[.9,4,copper],[.836,2.6,gold],[.796,1.25,deep]]){
       line(list(75,u=>{
         const p=surface(-598+1196*u,t*s)
         return [p[0],p[1],p[2],r*pow(sin(u*PI),.32)]
       }),null,c,7)
     }
     // A little crest and curl carved into each turn of the wave band.
     for(let i=0;i<16;i++){
       const a=-528+66*i
       const add=(knots,n,c,r)=>line(list(n,u=>{
         const [x,t]=spline(knots,u),p=surface(a+66*x,s*t)
         const k=pow(sin((a+600)/1200*PI),.6)
         return [p[0],p[1],p[2]+s*.21,r*k*pow(sin(PI*u),.32)]
       }),null,c,5)
       add([[0,.949],[.23,.925],[.4,.941],[.57,.972],[.83,.975],[1,.949]],12,cut,1.71)
       add([[.48,.956],[.59,.934],[.73,.923],[.82,.936],[.76,.952],[.67,.947],[.69,.935]],12,gold,1.55)
     }
   }
   yield
   finish(detail,'修狭桃核').userData.text=[name,seal]
 }
 const hingeZ=173.5
 // Index order follows the hull rather than the inscription. Each side is
 // read in two-character columns, top to bottom and from the reader's right.
 for(const s of [1,-1])for(let i=0;i<4;i++){
   const x=-124+96*i,dir=i%2?-1:1
   const id=windows.length,pivot=group(detail,'窗扇'+(id+1),x-dir*42,0,s*hingeZ)
   pivot.userData.windowIndex=id
   windows.push(pivot)
   anchors.windows.push([x*.001,.160,s*.17])
   leaves.push({pivot,x,s,dir,id,column:s===1?3-i:i+4,angle:0})
 }
 function* cabin(){
   const {point,grid,block,line,rod,oval,finish}=workshop()
   for(const s of pair){
     const z=s*154
     block(20,91,z,403,27,22,brown);block(20,218,z,404,12,23,brown)
     for(const h of [84,102,219])rod([-185,h,z+s*10],[225,h,z+s*10],3.6,gold,8)
     for(let i=0;i<5;i++){
       const x=-172+96*i
       block(x,157,z,10,126,20,brown)
       rod([x,103,z+s*8],[x,212,z+s*8],4.4,honey,9)
       for(const y of [111,205]){
         block(x,y,z,13,6,23,honey)
         oval(x,y,z+s*12,4.3,2.6,3.3,gold,7)
       }
     }
     // Openwork balustrades sit inside the shutters. The reader can sight
     // through one aperture to the corresponding panel on the opposite side.
     const rail=s*133
     for(const y of [89,125]){
       block(20,y,rail,391,8,9,copper)
       rod([-176,y+3,rail],[216,y+3,rail],3.8,gold,8)
     }
     for(let i=0;i<=8;i++){
       const x=-172+i*48
       block(x,108,rail,5,43,8,honey)
       oval(x,131,rail,4.1,5,4.1,gold,8)
       if(i===8)continue
       const l=x+24
       line([[l-21,107,rail],[l,122,rail],[l+21,107,rail],[l,92,rail],[l-21,107,rail]],2.55,honey,7)
       line(list(15,u=>[l+8*cos(u*tau),107+8*sin(u*tau),rail]),1.85,gold,6)
       rod([l,99,rail],[l,115,rail],1.6,honey)
     }
   }
   yield
   // Curved bamboo canopy: outer and inner leaves, hand-bound edges and
   // thin lengthwise battens. The relief changes across each lapped strip.
   function roof(u,v,h=0){
     const a=v*PI*.97+.015*PI,s=sin(a),x=-199+438*u
     const l=13*u,vary=.7*sin(a*12+x*.07)+.46*sin(a*27+x*.025)
     const k=1.37*sin(l*tau)+.8*sin(l*tau*2)+vary
     return [x,215+(60+h+k)*s+3.3*cos(u*tau),-(184+h+k)*cos(a)]
   }
   grid(104,32,(u,v)=>{
     const overlap=gauss((u*13%1-.85)*6)
     point(roof(u,v),copper,.94+.07*sin(u*13*tau)-.31*overlap+.045*cos(v*115))
   })
   grid(16,21,(u,v)=>point(roof(u,v,-8),cut,.78))
   for(const v of [0,1])grid(52,1,(u,f)=>point(roof(u,v,-8*f),gold))
   for(const u of [0,1]){
     grid(1,36,(f,v)=>point(roof(u,v,-8*f),brown))
     line(list(45,v=>roof(u,v,-2)),5.9,honey,10)
   }
   for(let i=1;i<13;i++){
     const u=i/13
     line(list(37,v=>roof(u,v,.4)),i%3===2?4.1:2.6,i%3===2?gold:honey,8)
     line(list(37,v=>roof(u-.009,v,.2)),1,cut,5)
   }
   for(let i=0;i<=24;i++){
     const v=i/24
     line(list(54,u=>roof(u,v+.0013*sin(u*18+v*23),.1)),i%4?1:1.88,i%4?honey:gold,4)
   }
   yield
   for(const u of [0,1]){
     const x=20+191*(u*2-1)
     grid(1,22,(t,v)=>{
       const a=v*PI
       point([x,215+sin(a)*mix(9,57,t),143*cos(a)],brown,.65+t*.35)
     })
     line(list(26,v=>[x,216+13*sin(v*PI),154*cos(v*PI)]),5,honey,8)
     for(const s of pair){
       line([[x,157,s*154],[x,190,s*142],[x,213,s*116],[x,219,s*80]],4.2,copper,8,10)
       line([[x,179,s*147],[x,184,s*129],[x,199,s*124],[x,207,s*132],[x,203,s*138],[x,197,s*134]],2.8,gold,6,16)
     }
   }
   finish(detail,'箬篷与雕栏')
   yield
   for(const {pivot,s,dir,id,column} of leaves){
     const {block,point,grid,rod,oval,line,finish}=workshop()
     // The pin sits proud of the outer face so the two centre leaves
     // can turn without their mouldings or ring pulls intersecting.
     const x=42*dir,z=.5*s,inner=-8.5*s
     block(x,158,-4.5*s,83,109,8,honey)
     grid(1,1,(u,v)=>point([x+(u-.5)*52*s,108+100*v,-.35*s],light,.94,(column+u)*.125,(1+v)*.5))
     for(const q of pair){
       rod([x+q*33,111,inner],[x+q*33,205,inner],2.8,copper)
       rod([x-33,158+q*47,inner],[x+33,158+q*47,inner],2.9,copper)
       for(const h of pair){
         line([[x+q*14,158+h*46,inner],[x+q*14,158+h*37,inner],[x+q*24,158+h*37,inner],
           [x+q*24,158+h*28,inner],[x+q*32,158+h*28,inner]],1.46,gold,5)
       }
       const X=x+q*34
       rod([X,109,z],[X,207,z],3.4,brown,9)
       rod([x+q*28,108,z],[x+q*28,208,z],1.8,gold,6)
       const y=158+q*50
       rod([x-36,y,z],[x+36,y,z],2.7,copper,8)
       for(const h of [-1,1]){
         const edge=x+q*36
         line([[edge,158+h*42,z],[edge-q*6,158+h*42,z],[edge-q*6,158+h*50,z]],1.8,gold,6)
       }
       rod([0,y-6,0],[0,y+6,0],4.9,brown,9)
       oval(0,y,0,5.6,2.4,5.6,gold,10)
     }
     oval(79*dir,158,z,3.6,3.6,4,gold,10)
     line(list(15,u=>[79*dir+4.5*cos(u*tau),153+6*sin(u*tau),s*4.5]),1,copper,6)
     const mesh=finish(pivot,'石青糁之')
     mesh.userData.windowIndex=id
     mesh.userData.text=(left+right).slice(column*2,column*2+2)
   }
   yield
 }
 // Heads are modelled frontwards (+Z) in each sitter's own frame. The facial
 // relief and the strokes on it share exactly the same cheek and brow profile.
 function portrait(person,role,at,yaw,pitch,tilt,size){
   const head=group(person,'面容',...at)
   head.rotation.set(pitch,yaw,tilt,'YXZ');head.scale.setScalar(size)
   const su=role==='东坡',lu=role==='鲁直',monk=role==='佛印',call=role==='啸呼'
   const {grid,point,oval,line,lathe,finish}=workshop()
   const profile=[
     [-31,.5,11,.5],[-29,10,7,12],[-24,16,4,17],[-17,20,1,21.4],[-9,23,0,23],
     [0,24.5,0,23.4],[10,25,-1,24],[19,23.8,-1,22.5],[27,19,-1,17],[32,11,-1,10],[34,.5,-1,.5]
   ]
   const wide=monk?1.17:lu?.953:1
   function section(u){
     const [y,r,mid,d]=spline(profile,u)
     return [y,r*wide*(1+(monk?.13:su?.04:0)*gauss((y+16)/10)),mid,d]
   }
   function relief(x,y){
     const t=abs(x)/wide
     const nose=(monk?7:8.8)*gauss(t/4)*gauss((y+7)/4.5)+4.1*gauss(t/3)*gauss(y/8)+
       3.5*gauss((t-4.6)/2)*gauss((y+8.1)/2.6)
     const cheeks=gauss((t-13)/7)*((monk?4.7:2.4)*gauss((y+8)/6)-2.35*gauss((y-1)/4.8))
     const brow=2.8*gauss((t-9)/8)*gauss((y-6.5)/3.4)
     const chin=2*gauss(t/11)*gauss((y+24)/4)
     const corner=gauss((t-8+.56*(y+12))/1.3)*gauss((y+12)/5)
     return nose+cheeks+brow+chin-.98*corner
   }
   function face(x,y){
     let lo=0,hi=1
     for(let i=0;i<12;i++){
       const k=(lo+hi)*.5
       if(section(k)[0]<y)lo=k
       else hi=k
     }
     const [,r,mid,d]=section((lo+hi)*.5)
     return mid+d*pow(clamp(1-(x/r)**2),.43)+relief(x,y)
   }
   function stroke(knots,hue){
     line(list(knots.length*2+1,u=>{
       const [x,y,r,h=0]=spline(knots,u)
       return [x,y,face(x,y)+h,r]
     }),null,hue,6)
   }
   grid(34,66,(u,v)=>{
     const [y,r,mid,d]=section(u)
     // Concentrate the chisel samples across the nose and eyes.
     const a=v*2-1,t=PI*(.53*a+.47*a*a*a)
     const x=sin(t)*r,s=cos(t),z=mid+d*pow(abs(s),.86)*Math.sign(s)+(s>0?relief(x,y):0)
     const socket=gauss((y-1)/4.5)*gauss((abs(x)-11)/6)
     point([x,y,z],skin,(monk?.72:.82+.08*gauss(y/18)+.04*cos(x/16))*(.94+.43*u)*(1-.18*socket))
   },true)
   for(const s of pair){
     // Ear concha and rim, with a longer lobe for 佛印.
     const x=s*24*wide
     oval(x,-4,-1,4.8,monk?12:9,5,skin,11)
     oval(x+s*1.5,-3,2,2.6,6,2,copper,9)
     line([[x+s,-8,3,1],[x+s*2,-1,3.9,1.3],[x-s,1.8,3.6,.15]],null,gold,6,7)
     const p=(x,y,r,h=.05)=>[x*s*wide,y,r,h]
     const up=monk||call,e=up?.66:-.34
     const arch=monk?1.44:call?1.2:lu?.3:0
     stroke([p(3.6,e-.42,.1),p(9,e-.32+arch,1.12),p(14,e-.18+arch*.84,.83),p(18,e+.56,.12)],deep)
     stroke([p(4.5,e+.45,.06),p(10,e+1.7+arch,1),p(14,e+1.5+arch*.84,.64),p(17.5,e+.8,.04)],skin)
     stroke([p(5,e-1,.08),p(11,e-2,.64),p(16.2,e-.79,.06)],copper)
     const ix=(10.4+(su?-.9:lu?.9:0)*s)*s*wide,iy=e+(up?.15:-.86)
     oval(ix,iy,face(ix,iy)+.17,2.21,monk?1.48:1.74,1.21,ink,10)
     // Taper both ends of the eyebrows instead of painting a dark bar.
     const q=monk?2:call?2.8:lu?.8:0
     stroke([p(3,8.3+q,.12),p(7,8.8+q,1.23),p(14,7.9+q,1.24),p(19,6.4,.63),p(21,5.1,.08)],deep)
     stroke([p(1.6,-9.7,.16),p(4,-9.4,1),p(5.7,-8.8,.15)],deep)
     if(monk||su)stroke([p(6.2,-9.7,.12),p(10.2,-13,.43),p(11.3,-17,.04)],copper)
   }
   if(call){
     oval(0,-15.8,22.4,5.4,5.1,2.4,ink,15)
     line(list(23,u=>[5.94*cos(tau*u),-15.8+5.44*sin(tau*u)-.86*sin(2*tau*u),23.54]),1.16,honey,7)
   }else{
     const w=monk?11:8,h=monk?4.2:lu?2.08:.79
     stroke([[-w,-15+h,.14],[-w*.56,-15.2+h*.24,.92],[0,-15.4,lu?1.56:1.08],[w*.54,-15+h*.22,.86],[w,-15+h,.09]],deep)
     stroke([[-w*.78,-16.3+h*.42,.21],[0,-17.5,1.39],[w*.65,-16+h*.4,.1]],skin)
   }
   if(su||lu){
     const end=su?-76:-47
     for(const s of pair){
       stroke([[s*.4,-11.4,.33],[s*4.2,-12.4,2.04],[s*9,-14.6,2.2],[s*12,-17.2,1.66],[s*14,-21.6,.25]],deep)
       line([[s*21,-7,10,.4],[s*18,-18,14,3.6],[s*14,-26,16,4.8],[s*10,-34,16,2],[s*9,-38,18,.13]],null,brown,8,10)
     }
     for(let k=-5;k<=5;k++){
       const m=k/5,x=m*14,l=end+Math.abs(k)*(su?3.4:1.5)+sin(k*4.9)*2
       line([[x,-21+abs(k)*.5,20-m*m*6,1.1],[x,-25,22-6*m*m,2.72],[x*.9,-32,27-4*m*m,3.69],
         [x*.76+1.5*sin(k*3.4)+2.4,(l-31)*.5,35-m*m*4,2.98],[x*.58-3*sin(k*.89)-3.2,l,(su?48:42)-m*m*3,.1]],null,k%3?deep:cut,7,12)
     }
   }
   if(!monk){
     // The swept parting follows the scalp profile right around the nape.
     function hairline(a,v,offset=1.18){
       const edge=.467+.183*cos(a)+.012*cos(3*a+.34)+.018*sin(2*a)
       const [y,r,mid,d]=section(mix(1,edge,v)),t=cos(a)
       return [(r+offset)*sin(a),y+offset*(1-v),mid+(d+offset)*pow(abs(t),.86)*Math.sign(t)]
     }
     grid(11,38,(u,v)=>{
       const a=v*tau
       point(hairline(a,u),deep,.97+.12*sin(24*a+2*u))
     },true)
     for(let j=0;!su&&!lu&&j<34;j++){
       const k=tau*j/34
       line(list(9,u=>{
         const a=k+.22*sin(2.45*u)+.05*cos(4*u)
         return [...hairline(a,.18+.80*u,1.44),(.45+.38*pow(sin(u*PI),.6))*(1-.44*u)]
       }),null,j%4===1?cut:deep,5)
     }
     for(const s of pair){
       line([[s*22,15,5,5],[s*22.9,7,9,4.1],[s*22.7,-5,8,.3]],null,deep,7,7)
     }
     if(su||lu){
       // 峨冠 and a lower cloth cap. The central crest stands well above
       // the forehead, making 东坡 recognisable from either window.
       const h=su?1:.62
       lathe(0,15,-2,[[-2,24,.7],[0,27.5],[4,27,.8],[5,28],[9,27],[10,25,.6],[19*h,25],[36*h,su?23:20],[42*h,su?21:15],[44*h,0]],su?cut:brown,22)
       for(const y of [16,22])line(list(28,u=>[27.6*cos(u*tau),y+2.1*sin(u*tau),27.4*sin(u*tau)-2]),1.4,honey,6)
       if(su){
         for(const s of pair){
           line([[s*23,18,-3,6,8],[s*21,32,-10,8,13],[s*21,47,-14,7,11],[s*18,59,-14,6,10],[s*16,63,-14,.4,.6]],null,brown,9,12,[1,0,0])
           line([[s*22,29,13,1.3],[s*15,46,19,1.4],[s*8,58,19,1],[s*2,57,18,.2]],null,honey,6,10)
         }
         line([[0,24,24,1.9],[0,38,22,2],[0,56,20,2],[0,59,16,2],[0,59,-17,.6]],null,honey,7,12)
       }else{
         oval(0,37,-11,13,10,14,deep,13)
         line([[-21,18,-10,5],[0,23,-22,6],[15,18,-20,5],[19,3,-24,4],[13,-17,-24,2]],null,brown,7,12)
       }
     }else{
       const b=call?7:0
       lathe(0,29,-7,[[0,6],[5,8],[8,7],[10,9],[15+b,12],[19+b,11],[22+b,5],[23+b,0]],deep,14)
       lathe(0,36,-7,[[-3,8],[-1,9],[2,9],[3,8]],honey,12)
       for(const s of pair){
         line([[s*3,18,18,1],[s*14,19,14,1.2],[s*24,13,3,2.1],[s*16,6,-15,1.5],[0,6,-23,1]],null,copper,7,14)
       }
     }
   }
   finish(head,role+' · 神情')
 }
 // Robes have a carved surface carrying the folds. Broader folds end in an
 // explicit raised hem. The fingers are separate tapered bent strokes.
 function costume(W){
   const {grid,point,oval,line}=W
   function drape(rows,color,folds=7,m=16,n=26){
     function surface(u,v){
       const [x,y,z,w,d]=spline(rows,u),a=tau*v
       const t=folds*a+2.3*u+sin(a*3+u*4),k=sin(t)+.39*sin(t*2+1)
       const f=1+.055*k
       return [x+w*f*cos(a),y,z+d*f*sin(a),(.66+.36*u)*(1+.127*k)]
     }
     grid(m,n,(u,v)=>{const p=surface(u,v);point(p,color,p[3])},true)
     return surface
   }
   function limb(path,hue,first=[0,1,0],n=16,wrinkled=true){
     if(!wrinkled){line(path,null,hue,n,path.length*3,first);return}
     line(path,null,hue,max(18,n),23,first,(w,d,u,a)=>{
       const t=4*a+sin(4*u)*1.42+u*3.3
       const fold=sin(t)+.36*cos(t*2)
       const k=17*u+2.36*sin(a)+.58*cos(2*a+.43)
       const crease=gauss((sin(k)+1)*3)
       const hem=gauss((u-.865)*19)
       const f=1+.077*fold-.106*crease+.071*hem
       return [w*f,d*f,1+.18*fold-.32*crease+.26*hem]
     })
   }
   function finger(path,r=2.4){
     const m=path.length*2
     line(list(m+1,u=>[...spline(path,u),r*(1.02-.26*u)*(u>=1?.36:1)]),null,skin,7)
     oval(...path.at(-1),r*.7,r*.7,r*.7,skin,6)
   }
   function neck(x,y,z){
     line([[x,y-24,z-4,18],[x,y-3,z,16],[x,y+7,z+1,15],[x,y+17,z+4,11]],null,skin,16,9)
   }
   function foot(x,y,z,s){
     line([[x,y+9,z-19,10,11],[x,y+3,z-11,10,11],[x,y,z,9,12],[x-.5*s,y-1,z+10,7,12],[x-1*s,y,z+16,3,9]],null,skin,14,12)
     for(let j=0;j<5;j++){
       const r=3.1-j*.19
       const p=x+s*(j*4.6-10),h=z+20-j*.79
       oval(p,y-.1,h-1,r,3.8,6,skin,10)
     }
   }
   function lapels(x,z,high){
     const h=high?0:-11,d=high?1:.84
     const at=(a)=>[a[0]+x,a[1]+h,z+a[2]*d]
     const fold=(path,c)=>{
       const edge=(u,v)=>{
         const a=spline(path,u)
         const p=shift(at(a),a.slice(3),v-.5)
         p[2]+=sin(PI*v)*1.7+sin(PI*u)*6.2
         return p
       }
       grid(19,5,(u,v)=>point(edge(u,v),c,.87+.16*sin(v*PI)))
       for(const side of [0,1])line(list(21,u=>edge(u,side)),side?1.19:1.33,side?gold:brown,6)
     }
     line(list(23,u=>[x+21*cos(PI*u),h+103+2*sin(PI*u),z+d*(6-20*sin(PI*u)),5.2,4]),null,gold,10)
     fold([[-14,105,-9,-10,4,0],[-22,102,10,-13,5,1],[-23,95,22,-11,-4,-2],
       [-13,83,32,-9,-8,0],[6,70,35,-7,-9,-1],[14,64,31,-8,-8,0]],gold)
     fold([[12,106,-9,11,0,0],[22,102,8,13,-3,0],[24,95,21,12,-3,-5],
       [19,86,32,14,3,-3],[11,75,36,11,7,-2],[1,66,39,9,10,-1],[-13,55,35,8,11,2],[-26,48,27,6,11,2]],gold)
   }
   function scholar(x,z,s,hue){
     drape([[x,0,z,27,16],[x,6,z+5,50,48],[x,23,z,49,46],[x+s*5,54,z,38,34],
       [x+s*2,82,z+3,44,33],[x,97,z+4,41,29],[x,105,z+5,24,20],[x,106,z+4,3,4]],hue)
     lapels(x,z,true)
     line(list(41,u=>[x+s*4+39*cos(tau*u),52+3*sin(tau*u),z+1+35*sin(tau*u)]),5,brown,9)
     // Both inner knees are modelled under their robe folds, touching at
     // the centre. Only the two outside feet emerge from under the hems.
     const k=54-21*s
     limb([[x,19,z,15,25],[x+12*s,20,z+31,18,26],[k,34,57,20,22],[k,37,78,17,16],[k,17,86,14,12]],hue)
     const knee=drape([[k,2,69,25,46],[k,12,73,26,42],[k,30,79,25,35],[k,49,81,21,26],[k,55,78,15,22],[k,59,72,7,14],[k,60,69,.5,.5]],hue,8,21,31)
     for(let i=0;i<2;i++){
       line(list(16,u=>{
         const a=sin(u*PI)
         const [x,y,z]=knee(.32+.105*i+.11*a+.05*u,.25+s*(u-.5)*(.39-.06*i))
         return [x,y,z,2.14*a+.11]
       }),null,gold,7)
     }
     const t=x-s*33
     limb([[x,19,z,17,28],[t,24,z+22,23,22],[t-s*2,27,z+53,25,20],[t+s,23,76,21,20],[t+2*s,18,89,15,19],[t,18,94,8,11]],hue,[0,1,0],20)
     for(let i=0;i<3;i++){
       const l=t+s*i*2
       line([[l-s*15,12,57+i*6,.1],[l-s*17,28,68+i*5,2],[l-s*8,41,69+i*6,1.9],[l+11*s,37,71+i*7,.1]],null,i===1?gold:copper,7,11)
     }
     foot(t+s*2,11,103,-s)
   }
   function grip(x,s){
     const r=x+s*10
     line([[r+s*7,70,88,9],[r,72,100,9],[r,74,111,8],[r-s*3,75,118,5]],null,skin,12,10)
     oval(r-s,74,115,7,7,9,skin,11)
     for(let i=0;i<4;i++){
       const z=97+i*6
       finger([[r,73,z],[x+s*4,72-(i-1)*.1,z+2],[x-s*6,74,z+3],[x-s*7,78,z+3]],3.04-.21*i)
     }
     finger([[r,77,101],[r-s,83,105],[x,87,110],[x-s*6,87,117]],3.43)
   }
   return {drape,limb,neck,finger,foot,scholar,grip,lapels}
 }
 function unroll(bow){
   const {point,grid,line,rod,oval,finish}=workshop()
   // The two end rollers, top and lower faces and all four edges share this
   // same shallow curve. No invented characters on the painted landscape.
   const sheet=(u,v,d=0)=>[mix(-21,126,u),80+.22*(v-.5)*53-8*sin(u*PI)+1.7*sin(u*tau)+d,108+(v-.5)*53]
   for(const d of [0,-2])grid(31,10,(u,v)=>point(sheet(u,v,d),d?gold:light))
   for(const v of [0,1]){
     grid(31,1,(u,t)=>point(sheet(u,v,-2*t),honey))
     line(list(20,u=>sheet(u,v?.94:.06,.17)),.57,brown,5)
     const x=v?126:-21
     rod([x,72,72],[x,88,144],3.15,brown,10)
     line([[x,74,80,3],[x,74.4,82,7.5],[x,80,108,8],[x,85.6,134,7.5],[x,86,136,3]],null,light,16)
     for(const s of pair)oval(x,80+8*s,108+36*s,4.4,4.4,3.3,copper,10)
   }
   for(const i of [.1,.14,.86,.9])line([sheet(i,.07),sheet(i,.93)],.69,honey,6)
   // A moon, ridges, a pine and a few marks on water. Orient the image to
   // the two readers, who are looking towards increasing v along the scroll.
   function stroke(stops,r,c){
     line(list(stops.length*2,u=>{
       const [x,y]=spline(stops,u)
       return [...sheet(x,y,.12),r*(.15+.85*sin(PI*u)**.48)]
     }),null,c,5)
   }
   const ridge=[[.15,.44],[.19,.58],[.209,.51],[.241,.70],[.256,.66],[.283,.81],[.309,.78],[.325,.61],
     [.344,.54],[.36,.63],[.413,.46],[.46,.412],[.506,.47],[.546,.42],[.597,.526],[.631,.493],[.68,.56],
     [.722,.74],[.744,.697],[.77,.812],[.81,.623],[.845,.688]]
   grid(68,3,(u,v)=>{
     const [x,y]=spline(ridge,u)
     const q=mix(.315+.025*cos(x*31),y,v)
     point(sheet(x,q,.26),v<.6?gold:honey,1+.09*cos(x*171))
   })
   stroke(ridge,.88,brown)
   stroke([[.153,.412],[.209,.45],[.244,.597],[.258,.61],[.277,.78]],.73,brown)
   stroke([[.272,.35],[.304,.512],[.308,.54],[.326,.615]],.71,copper)
   stroke([[.646,.375],[.704,.475],[.743,.682],[.767,.72]],.71,brown)
   stroke([[.715,.33],[.75,.36],[.798,.59],[.816,.611],[.842,.639]],.71,copper)
   stroke([[.215,.38],[.198,.514],[.204,.603],[.193,.74]],.87,brown)
   for(let j=0;j<3;j++){
     const y=.739-j*.065,x=.196+j*.003,w=.02+.007*j
     stroke([[x-w,y],[x-w*.55,y+.027],[x,y],[x+w*.64,y+.035],[x+w,y+.018]],.87,brown)
   }
   for(let i=0;i<10;i++){
     const a=.17+.064*i,y=.24+.077*sin(i*5),l=.049+.064*(.5+.5*cos(i*4))
     stroke([[a,y],[a+l*.38,y+.02],[a+l,y+.013]],.45,honey)
   }
   line(list(22,u=>sheet(.54+.041*cos(u*tau),.703+.1137*sin(u*tau),.12)),.54,copper,5)
   finish(bow,'共阅一手卷')
 }
 function* readers(){
   const pair=group(detail,'船头三人',-305,77,0)
   pair.rotation.y=-PI/2
   const su=group(pair,'东坡'),lu=group(pair,'鲁直'),monk=group(pair,'佛印')
   portrait(su,'东坡',[7,130,28],.35,.35,-.06,1.04)
   yield
   portrait(lu,'鲁直',[111,119,17],-.49,.31,.095,.945)
   portrait(monk,'佛印',[-117,121,5],-.59,-.48,.12,1.08)
   yield
   const a=workshop(),b=workshop(),c=workshop()
   const A=costume(a),B=costume(b),C=costume(c)
   A.neck(5,104,12);B.neck(111,97,6);C.neck(-117,98,0)
   A.scholar(0,0,1,copper);B.scholar(111,-12,-1,honey)
   // Su's right palm wraps the roll. His left sleeve goes behind Huang,
   // and the fingers curl over the far shoulder.
   A.limb([[-25,91,1,19,18],[-42,74,12,21,21],[-47,47,39,29,21],[-45,50,58,29,21],[-38,58,77,29,23],[-36,66,91,21,21],[-32,69,92,12,10]],copper)
   a.line([[-51,44,86,.3],[-55,63,85,2.5],[-42,81,85,3],[-23,82,88,2.7],[-17,65,91,.5]],null,gold,7,14)
   A.grip(-21,-1)
   A.limb([[29,92,0,20,18],[48,86,-22,21,20],[72,78,-38,23,19],[100,81,-48,17,18],[125,84,-49,16,14],[135,87,-44,12,10]],copper)
   a.line([[130,85,-47,12,10],[133,86,-45,13,12],[136,87,-43,11,10]],null,gold,14,5)
   a.line([[131,86,-48,8,7],[139,88,-42,8,7],[146,89,-36,10,7],[151,89,-31,9,5],[153,89,-27,7,4],[153,89,-24,4,2.5],[152,89,-23,1,.5]],null,skin,14,16)
   for(let j=0;j<4;j++){
     const x=149+1.8*j,y=96-4.2*j
     A.finger([[x-2,y,-34],[x+3,y,-27],[x+5,y-j,-19],[x+3,y-j-1,-12-abs(j-1)*2]],2.76-j*.1)
   }
   A.finger([[140,92,-38],[139,97,-32],[137,99,-26],[134,98,-21]],3)
   a.finish(su,'执卷与抚背')
   B.limb([[135,87,-9,19,16],[151,73,8,21,18],[158,44,39,29,18],[153,48,56,28,19],[144,58,78,29,21],[141,66,91,20,18],[140,69,92,11,10]],honey)
   b.line([[158,44,86,.3],[160,63,85,2.5],[148,81,85,3],[130,82,88,2.7],[124,65,91,.5]],null,gold,7,14)
   B.grip(126,1)
   B.limb([[82,87,-9,18,16],[75,76,6,20,18],[68,63,26,23,16],[70,61,40,23,18],[79,71,52,24,16],[85,79,61,16,14],[84,85,68,9,11]],honey)
   b.line([[85,80,63,13,14],[84,82,66,14,14],[83,84,68,12,12]],null,gold,15,6)
   b.oval(73,89,82,9,6.3,8,skin,13)
   b.line([[84,83,63,8,8],[83,88,70,8,10],[77,91,77,7,10],[73,90,82,5,8],[71,90,84,4,6]],null,skin,14,13)
   // Right index points down to the drawing. Other fingers are folded in.
   B.finger([[70,92,81],[64,89,90],[60,81,96],[58,72,98]],2.92)
   for(let i=0;i<3;i++)B.finger([[73+i*4,91,81],[71+i*4,86,90-i],[73+i*4,81,88-i],[77+i*4,83,83-i]],2.52-.21*i)
   B.finger([[72,89,69],[67,86,76],[69,84,82]],3.3)
   b.finish(lu,'执卷与指画')
   unroll(pair)
   yield
   // The monk rests his weight on the right arm. The chest and round belly
   // are carved out of a continuous surface rather than a separate costume.
   C.drape([[-119,0,-8,29,31],[-117,9,-4,52,47],[-119,30,-6,50,34],[-118,59,-9,44,35],
     [-117,85,-6,45,28],[-117,97,-2,32,22],[-117,104,1,12,11]],copper)
   const belly=[[-116,19,14,21,13],[-113,27,16,36,28],[-112,44,16,41,39],[-112,63,15,37,31],
     [-113,78,10,39,26],[-116,93,6,33,20],[-117,98,3,16,14]]
   c.grid(24,40,(u,v)=>{
     const [x,y,z,w,d]=spline(belly,u)
     const a=v*tau,h=gauss((abs(x+w*cos(a)+114)-19)/11)*gauss((y-73)/10)*max(0,sin(a))
     c.point([x+w*cos(a),y,z+d*sin(a)+5*h],skin,(.77+.27*u)*(1+.13*h))
   },true)
   for(const s of [-1,1]){
     c.oval(-114+s*20,72,38.3,2.6,2.1,2.9,copper,10)
     c.line([[-115+s*10,67,42.1,.1],[-114+s*19,65,41.4,.88],[-115+s*26,66,36,.1]],null,honey,6,7)
   }
   c.oval(-113,37,53,2.2,1.9,1.7,brown,9)
   c.line([[-132,99,8,8],[-148,85,19,9],[-151,63,28,9],[-142,39,43,8],[-125,23,48,9],[-90,31,39,6]],null,honey,12,20)
   c.line([[-97,98,5,6],[-85,85,22,8],[-79,66,32,9],[-84,39,44,7],[-105,25,45,7]],null,gold,11,16)
   C.limb([[-135,19,7,16,27],[-141,19,37,17,22],[-132,17,61,18,23],[-113,16,80,12,22],[-88,17,82,8,16]],copper)
   C.limb([[-87,22,3,13,19],[-85,41,28,17,23],[-87,58,60,19,20],[-85,52,74,18,19],[-79,32,83,14,15],[-79,16,93,9,11]],honey,[0,1,0],21)
   C.foot(-82,10,99,1)
   C.limb([[-145,80,0,16,14],[-158,68,8,17,16],[-165,48,28,17,16],[-167,39,39,12,12]],copper)
   C.limb([[-166,43,34,9,10],[-165,28,53,9,10],[-163,11,74,7,7]],skin,[0,1,0],14,false)
   c.oval(-163,10,78,10,7,13,skin,12)
   for(let i=0;i<4;i++)C.finger([[-170+i*4,8,80],[-170+i*4,6,87],[-170+i*4,6,92-i*.8]],2.12)
   C.finger([[-159,10,78],[-155,7,82],[-154,6,88]],2.6)
   C.limb([[-86,84,1,16,15],[-75,82,19,17,15],[-72,82,42,14,15],[-74,84,56,12,13]],copper)
   C.limb([[-72,84,47,10,11],[-76,85,64,10,12],[-91,81,76,8,9],[-101,79,78,7,8]],skin,[0,1,0],13,false)
   c.oval(-105,76,79,12,6,8,skin,12)
   for(let i=0;i<4;i++)C.finger([[-108,77,74+i*4],[-115,73,74+i*4],[-118,66+i,75+i*4]],2.25)
   C.finger([[-102,77,82],[-106,73,88],[-112,69,88]],2.76)
   c.finish(monk,'倚膝')
   const string=workshop()
   // The front and rear runs of the loop are offset in depth so each
   // bead is visible to a viewer just off the bow, on the monk's side.
   const cord=[[-96,90,72],[-101,86,84],[-106,70,95],[-108,49,101],[-106,29,103],
     [-92,27,106],[-87,49,105],[-85,69,98],[-85,84,85],[-96,90,72]]
   const path=list(141,u=>spline(cord,u))
   const samples=[path[0]],step=path.slice(1).reduce((d,p,i)=>d+hypot(...shift(p,path[i],-1)),0)/18
   let gap=0
   for(let i=1;i<path.length&&samples.length<18;i++){
     const d=hypot(...shift(path[i],path[i-1],-1))
     gap+=d
     if(gap>=step){gap-=step;samples.push(blend(path[i],path[i-1],gap/d))}
   }
   string.line(path,1.38,cut,5)
   for(const [i,p] of samples.entries()){
     const r=i===9?4.95:4.17
     string.oval(...p,r,r,r,i===9?brown:deep,12)
   }
   string.finish(monk,'念珠').userData.count=samples.length
   yield
 }
 function teapot(stern){
   const x=-101,z=101
   const kettle=group(stern,'听茶',x,7,z)
   const W=workshop()
   // Arched draft hole, pierced upper lip, three feet and a low round
   // kettle, all in the same stone. No animated flame or steam on a carving.
   for(let j=0;j<3;j++){
     const a=tau*j/3
     W.oval(19*cos(a),4,19*sin(a),6,7,6,copper,11)
   }
   W.lathe(0,0,0,[[2,12],[4,24,.8],[7,25],[10,23],[16,24],[36,28],[39,28],[40,26],[43,28],[44,25],[44,0,.46]],brown,30)
   for(const y of [10,34,41])W.lathe(0,y,0,[[-1.4,27+(y>10?1:-3)],[0,28+(y>10?1:-3)],[1.6,27+(y>10?1:-3)]],honey,26)
   W.grid(8,1,(u,v)=>{
     const x=8*(2*u-1),y=13+v*(9+6*sin(PI*u))
     W.point([x,y,sqrt((23.4+.22*(y-10))**2-x*x)],ink,.55)
   })
   W.line([[-9,13,22,1],[-9,23,24,1.7],[0,29,27,1.7],[9,23,24,1.7],[9,13,22,1]],null,honey,6,12)
   for(let i=1;i<14;i++){
     const a=tau*i/14
     W.oval(26*cos(a),27,26*sin(a),2.45,3,2.45,deep,7)
   }
   W.finish(kettle,'茶炉')
   const {lathe,line,oval,finish}=workshop()
   lathe(0,43,0,[[0,11],[2,15,.77],[3,15],[5,19],[8,22],[14,25],[21,25],[26,22],[31,14],[32,14],[32,0]],honey,30)
   lathe(0,76,0,[[-2,17],[0,18],[1,17],[3,12],[5,3],[6,2]],copper,22)
   oval(0,83,0,4.9,4.1,4.9,gold,13)
   for(const s of pair)oval(s*23,66,0,5,6,6,brown,11)
   line(list(28,u=>[26*cos(u*PI),67+34*sin(u*PI),0]),3.15,cut,9)
   for(let i=0;i<7;i++){
     const x=i*3-9
     lathe(x,67+34*sqrt(1-(x/26)**2),0,[[-4,1.15],[0,2],[4,1]],brown,8)
   }
   const spout=[[-14,56,8,9],[-23,58,16,7],[-29,66,19,5],[-33,72,22,4],[-38,75,26,4.8]]
   line(spout,null,honey,12,14)
   oval(-38.6,75.4,26.45,3.35,3.45,3.4,cut,10)
   finish(kettle,'提梁壶')
 }
 function fan(stern){
   const {line,grid,point,rod,finish}=workshop()
   rod([-122,47,34],[-132,74,68],3.6,brown,10)
   // The radial folds spread from the handle, stopping at a scalloped rim.
   function blade(u,v,h=0){
     const a=(u-.5)*4.63-.18
     const d=v*(31+24*cos(a)+.84*cos(36*PI*u))
     const t=d*sin(a),k=d*cos(a)
     return [-132+.85*t-.54*k,74+.27*t+.59*k,68+.62*k-.44*t+v*(1.12*sin(36*PI*u)+h)]
   }
   grid(72,12,(u,v)=>point(blade(u,v),gold,.82+v*.16+.05*sin(36*PI*u)))
   line(list(81,u=>blade(u,1)),1,copper,6)
   for(let i=0;i<=18;i++)line(list(9,v=>blade(i/18,v,.54)),1.03,honey,6)
   line(list(15,v=>blade(.5,v,1.4)),1.5,brown,7)
   finish(stern,'蒲葵扇')
 }
 function oar(stern){
   const {line,rod,oval,finish}=workshop()
   const end=[-28,8,-120],haft=[-.5,19,95]
   rod(end,haft,5.5,honey,10)
   oval(...end,7.5,7.5,7.5,copper,11)
   for(const v of [.03,.05,.07,.09,.89,.91,.93])rod(blend(end,haft,v),blend(end,haft,v+.012),6.3,brown,9)
   line([[-3,18,84,5.5,5.5],[1,19,106,4,8],[4,21,132,4,15],[7,25,170,3.8,18],[9,30,189,3,15],[10,32,196,2,6],[10,32,197,.1,1]],null,copper,16,19,[0,1,0])
   line([[-3,23,91,2.2],[4,25.5,132,2],[9,33.1,188,.2]],null,gold,7,11)
   finish(stern,'横卧一楫')
 }
 function* boatmen(){
   const stern=group(detail,'舟尾',350,77,0)
   stern.rotation.y=PI/2
   const call=group(stern,'啸呼'),quiet=group(stern,'听茶舟子')
   portrait(call,'啸呼',[81,122,-1],.4,-.59,-.05,.96)
   yield
   portrait(quiet,'听茶',[-80,119,8],-.14,.38,.08,.93)
   yield
   oar(stern);teapot(stern);fan(stern)
   const a=workshop(),b=workshop(),A=costume(a),B=costume(b)
   for(const s of pair){
     const W=s===1?a:b,F=s===1?A:B,h=s===1?copper:honey
     const x=79*s
     F.neck(x,96,0)
     F.drape([[x,0,-7,27,27],[x,9,-6,43,39],[x,30,-6,44,36],[x,55,-4,35,28],
       [x,78,-5,40,27],[x,91,-4,34,24],[x,96,-3,16,16],[x,98,-3,3,3]],h)
     F.lapels(x,-4,false)
     W.line(list(26,u=>[x+37*cos(u*tau),45+3*sin(u*tau),-4+31*sin(u*tau)]),4.1,brown,8)
   }
   // Fan in his right hand. The fingers of the other hand settle on the
   // lip of the stove, with his bent head facing the lid.
   B.limb([[-111,82,-5,16,14],[-123,69,4,18,16],[-129,45,23,18,14],[-126,44,37,15,14]],honey)
   B.limb([[-127,42,31,10,11],[-126,51,42,9,10],[-126,61,49,9,9],[-129,66,54,8,9]],skin,[0,1,0],12,false)
   for(let i=0;i<4;i++){
     const y=55+4*i,z=45+4*i
     B.finger([[-136,y,z],[-130,y,z+7],[-124,y+1,z+6],[-122,y+3,z+2]],2.43)
   }
   B.finger([[-119,58,46],[-120,66,49],[-126,68,52]],3.1)
   B.limb([[-52,81,0,15,16],[-40,66,12,18,15],[-36,44,27,18,15],[-44,42,47,15,14]],honey)
   b.oval(-71,51,84,9,6,11,skin,13)
   b.oval(-127,62,50,9,8,11,skin,11)
   B.limb([[-40,43,39,10,11],[-52,49,56,9,10],[-62,51,75,7,8],[-72,52,86,6,9]],skin,[0,1,0],12,false)
   for(let i=0;i<4;i++){
     const z=81+4*i
     B.finger([[-72,53,z],[-78,51,z+3],[-79,46,z+5]],2.21)
   }
   B.finger([[-64,51,80],[-66,48,89],[-70,47,94]],2.91)
   B.limb([[-94,14,-12,11,28],[-107,21,15,21,19],[-103,20,37,19,26],[-74,14,49,13,19],[-48,11,55,9,11]],copper)
   B.limb([[-57,18,-7,12,20],[-53,29,17,20,21],[-55,22,43,19,21],[-62,11,62,9,14]],honey)
   b.finish(quiet,'执扇与抚炉')
   yield
   // The oarsman leans on a short crossbar, toes pulled up under his free
   // hand. Unlike the tea drinker his back, chin and club-shaped knot tilt up.
   a.rod([142,52,-53],[142,52,58],6,brown,11)
   for(const z of [-43,47]){
     a.rod([142,2,z],[142,53,z],6,copper,10)
     a.oval(142,52,z,7,7,7,honey,9)
   }
   A.limb([[109,84,-3,16,15],[122,73,-11,17,14],[132,62,-10,14,14],[136,60,-4,13,11]],copper)
   A.limb([[132,64,-12,10,10],[139,60,-2,9,9],[142,61,15,7,8],[141,60,31,6,9]],skin,[0,1,0],12,false)
   for(let i=0;i<4;i++)A.finger([[139+3.7*i,61,26],[140+3.8*i,59,35],[143+3.4*i,54,41]],2.14)
   A.finger([[138,61,19],[133,57,26],[134,53,33]],2.66)
   A.limb([[93,14,-8,11,22],[105,20,12,22,23],[107,19,38,19,24],[91,15,52,13,23],[67,12,53,9,13]],honey)
   A.limb([[64,15,0,17,24],[62,33,16,19,19],[62,50,41,18,18],[62,48,53,17,19],[63,39,59,13,17]],honey)
   A.limb([[62,46,54,12,15],[65,29,62,12,13],[62,16,71,8,10]],skin,[0,1,0],13,false)
   A.foot(62,15,82,-1)
   A.limb([[51,83,-5,15,13],[35,74,2,18,15],[28,57,19,16,16],[27,45,39,15,14]],copper)
   a.oval(50,23,90,9,7,12,skin,13)
   a.oval(141,61,29,9,6,11,skin,12)
   A.limb([[28,49,29,10,12],[28,40,48,11,11],[35,31,66,9,10],[45,25,84,7,8],[53,23,95,6,9]],skin,[0,1,0],13,false)
   for(let i=0;i<4;i++)A.finger([[50+3*i,24,93],[52+i*4,23,101],[55+i*4,19,105],[56+i*4,15,103]],2.23)
   A.finger([[54,25,86],[61,24,91],[65,22,98]],2.8)
   a.finish(call,'倚木与攀趾')
   yield
 }
 // Bake soft contact into the fixed carving, independently of the scene's
 // kilometre-scale shadow map. A ray through two occupied sides in one of
 // several directions estimates how deeply a point sits inside a recess.
 function* shade(){
   const pieces=[]
   let count=0
   detail.traverse(o=>{
     if(!o.isMesh||o.userData.windowIndex!=null)return
     pieces.push(o)
     count+=o.geometry.attributes.position.count
   })
   const x=new Float32Array(count),y=new Float32Array(count),z=new Float32Array(count)
   const occ=new Float32Array(count),depth=new Float32Array(count),cells=new Uint32Array(count)
   const world=new T.Matrix4(),p=xyz()
   let i=0
   for(const mesh of pieces){
     const P=mesh.geometry.attributes.position
     world.identity()
     for(let o=mesh;o!==detail;o=o.parent){o.updateMatrix();world.premultiply(o.matrix)}
     for(let j=0;j<P.count;j++,i++){
       p.fromBufferAttribute(P,j).applyMatrix4(world)
       x[i]=p.x;y[i]=p.y-141;z[i]=p.z
     }
   }
   yield
   const width=384,lo=new Float32Array(width*width),hi=new Float32Array(width*width),rays=18
   for(let j=0;j<rays;j++){
     const a=j*2.39996323,s=sin(a),c=cos(a),u=(j+.5)/rays,v=sqrt(1-u*u)
     hi.fill(-900);lo.fill(900)
     for(let k=0;k<count;k++){
       const q=x[k]*s-z[k]*c,d=q*v+y[k]*u
       const cell=((192+.28*(x[k]*c+z[k]*s))|0)+width*((192+.28*(y[k]*v-q*u))|0)
       cells[k]=cell;depth[k]=d
       if(d>hi[cell])hi[cell]=d
       if(d<lo[cell])lo[cell]=d
     }
     for(let k=0;k<count;k++){
       const d=depth[k],i=cells[k],dd=min(hi[i]-d,d-lo[i])
       occ[k]+=clamp((dd-2)/4)
     }
     if(j%3===2)yield
   }
   i=0
   for(const mesh of pieces){
     const {color}=mesh.geometry.attributes
     const index=mesh.geometry.index.array
     // Average neighbouring vertices on the actual surface, never across
     // separate threads or over an opening cut into the railing.
     const smooth=new Float32Array(color.count),samples=new Uint16Array(color.count)
     for(let j=0;j<index.length;j+=3){
       const a=index[j],b=index[j+1],c=index[j+2]
       const s=occ[i+a]+occ[i+b]+occ[i+c]
       smooth[a]+=s;smooth[b]+=s;smooth[c]+=s
       samples[a]+=3;samples[b]+=3;samples[c]+=3
     }
     for(let j=0;j<color.count;j++,i++){
       const o=mix(occ[i],smooth[j]/max(1,samples[j]),.76)/rays
       const g=clamp(1.15-o*1.18)
       color.setXYZ(j,color.getX(j)*(.21+.79*g),color.getY(j)*(.13+.87*g),color.getZ(j)*(.1+.9*g))
     }
   }
 }
 // Static far mark while the camera approaches. On the way in, the cabin,
 // sitters, tools and the occlusion pass are spread over separate frames.
 // An immediate jump to macro distance still resolves in a single update.
 function* build(){
   material=polish();yield
   yield* shell();yield
   yield* cabin()
   yield* readers()
   yield* boatmen()
   yield* shade()
 }
 function setOpen(value){requested.fill(!!value);return requested[0]}
 function toggle(index){
   if(index==null)return setOpen(!requested.every(Boolean))
   if(!Number.isInteger(index)||index<0||index>=8)return false
   return requested[index]=!requested[index]
 }
 let ready=false
 const eye=xyz(),scale=xyz(),steps=build()
 function update(t,dt,near,camera,hush,ride,view){
   const distance=camera?boat.getWorldPosition(eye).distanceTo(camera.position):0
   const close=distance<8000*boat.getWorldScale(scale).x
   if(!ready&&(distance<150||close)){
     do{ready=steps.next().done}while(close&&!ready)
   }
   sketch.visible=!close;detail.visible=close
   if(!close)return
   for(const leaf of leaves){
     const {s,dir,pivot,id}=leaf
     const target=requested[id]?1:0
     leaf.angle=mix(leaf.angle,target,!dt||hush===true?1:1-exp(-10*dt))
     if(abs(target-leaf.angle)<.0002)leaf.angle=target
     pivot.rotation.y=-s*dir*1.51*leaf.angle
   }
 }
 silhouette();detail.visible=false
 return {update,anchors,windows,toggle,setOpen,get open(){return requested.every(Boolean)}}
}
