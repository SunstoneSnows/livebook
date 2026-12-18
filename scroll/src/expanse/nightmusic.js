// 听乐。按《韩熙载夜宴图》宋摹本第一段的人物、器物与视线排演南唐夜宴。
// 堂屋、庭院、烛光及节奏均为创作。画卷见 art/banquet.jpg，画心坐标见 art-view.js。
window.ShanNightMusic=function ShanNightMusic(T,root,land){
 'use strict'
 const {PI,sin,cos,abs,min,max,exp,pow}=Math,tau=2*PI,signs=[-1,1],base=.48
 const mix=(a,b,t)=>a+(b-a)*t
 const V=(...v)=>new T.Vector3(...v)
 const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 const ink=0x201821,lacquer=0x381e21,edge=0x723626,reed=0x8d6041,
  vermilion=0xb42729,brass=0xc48e54,gold=0xffd889,celadon=0xb6c6a2,bone=0xffebc9,
  cream=0xffe4a8,rouge=0x9f3836,jet=0x17151d
 let seed=6447
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 function group(p,name,x=0,y=0,z=0,angle=0){
   const g=new T.Group()
   g.name=name;g.position.set(x,y,z);g.rotation.y=angle;p.add(g);return g
 }
 const hall=group(root,'金陵夜宴',0,base)
 const close=group(hall,'听乐 · 南唐故事'),outer=group(hall,'夜宴 · 堂前')
 close.visible=false
 const time={value:0},clock=[],colors=new Map()
 // Keep the warm pools local to the room. Adding and removing point lights
 // here would recompile every lit material on both banks of the river.
 const pigments=new T.ShaderMaterial({
   side:T.DoubleSide,vertexColors:true,
   uniforms:{seconds:time,origin:{value:root.position.clone().add(V(0,base,0))}},
   vertexShader:`
     attribute vec3 weave;
     varying vec3 p,n,c,w;
     uniform vec3 origin;
     void main(){
       vec4 g=modelMatrix*vec4(position,1.);
       p=g.xyz-origin; n=mat3(modelMatrix)*normal; c=color; w=weave;
       gl_Position=projectionMatrix*viewMatrix*g;
     }`,
   fragmentShader:`
     varying vec3 p,n,c,w;
     uniform float seconds;
     uniform vec3 origin;
     float hash(vec2 a){
       vec3 k=fract(a.xyx*vec3(.1031,.1030,.0973));k+=dot(k,k.yzx+33.33);
       return fract((k.x+k.y)*k.z);
     }
     float grain(vec2 a){
       vec2 b=floor(a),d=fract(a);d=d*d*(3.-2.*d);
       return mix(mix(hash(b),hash(b+vec2(1.,0.)),d.x),
                  mix(hash(b+vec2(0.,1.)),hash(b+1.),d.x),d.y);
     }
     float lamp(vec3 point,vec3 N,float k){
       vec3 ray=point-p;
       float l=dot(ray,ray);
       return k*(.217+.783*max(0.,dot(N,normalize(ray))))/(.73+l);
     }
     float pool(vec2 a,vec2 b){vec2 d=(p.xz-a)*b;return 1.-smoothstep(.12,1.24,dot(d,d));}
     void main(){
       vec3 N=normalize(n+vec3(.00001))*(gl_FrontFacing?1.:-1.);
       vec3 eye=normalize(cameraPosition-origin-p);
       vec3 base=c;
       float flicker=.98+.025*sin(6.1*seconds)+.018*sin(18.6*seconds);
       float glow=lamp(vec3(-2.71,1.42,.42),N,1.62*flicker)
             +lamp(vec3(.93,1.097,.52),N,1.25*(2.-flicker))
             +lamp(vec3(2.89,1.53,.08),N,1.36*flicker)
             +lamp(vec3(-1.718,1.705,-1.839),N,.95*(2.-flicker));
       float rim=pow(1.-clamp(dot(eye,N),0.,1.),3.);
       float ao=1.;
       if(w.z>.5&&w.z<1.5){
         // A silk repeat follows each pleat and sleeve, not the world axes.
         vec2 cell=w.xy;
         float show=1.-smoothstep(.079,.365,length(fwidth(cell)));
         cell.x+=.5*mod(floor(cell.y),2.);
         vec2 d=fract(cell)-.5;float a=atan(d.y,d.x),r=length(d);
         float petal=.181+.049*cos(a*6.);
         float flower=1.-smoothstep(.014,.044,abs(r-petal))+.53*(1.-smoothstep(.014,.114,r));
         float bud=(1.-smoothstep(.009,.042,abs(r-.337)))*smoothstep(-.34,.67,sin(12.*a));
         base=mix(base,vec3(.94,.64,.27),(.287*flower+.151*bud)*show);
       }else if(w.z>1.5&&w.z<2.5){
         vec2 wood=p.xz*vec2(1.26,31.);
         float vein=grain(wood+.7*grain(wood*.351));
         base*=.883+.217*vein;
         ao-=.54*pool(vec2(1.8,-1.2),vec2(.66,.66))
            +.54*pool(vec2(-1.95,-.49),vec2(1.2,1.34))
            +.45*pool(vec2(-.68,-1.29),vec2(.93,.7))
            +.55*pool(vec2(.06,.46),vec2(1.39,1.24))
            +.42*pool(vec2(.85,-.1),vec2(2.2,.68))
            +.5*pool(vec2(2.46,.42),vec2(2.04,2.8))
            +.54*pool(vec2(-2.71,.42),vec2(3.8,4.8))
            +.5*pool(vec2(-.65,-.31),vec2(2.8,.96));
         ao*=.62+.38*(1.-smoothstep(2.3,5.,abs(p.x)));
         vec3 shine=reflect(-eye,N);
         float glint=pow(max(0.,dot(normalize(vec3(.93,1.097,.52)-p),shine)),48.);
         base+=vec3(.48,.17,.035)*glint*(.23+vein);
       }else if(w.z>2.5&&w.z<3.5){
         float paper=grain(w.xy*180.);
         base*=.923+.16*paper;
       }
       float moon=max(0.,dot(N,vec3(-.38,.69,-.53)));
       float fill=max(0.,dot(N,vec3(.24,.64,.71)));
       vec3 diffuse=vec3(.228,.207,.265)+vec3(.41,.355,.286)*fill
                    +vec3(.121,.193,.297)*moon+vec3(1.11,.772,.426)*glow;
       vec3 rgb=base*diffuse*max(.21,ao);
       float graze=pow(max(0.,dot(reflect(-eye,N),normalize(vec3(.93,1.108,.52)-p))),17.);
       rgb+=vec3(.19,.119,.042)*graze*.146;
       rgb*=.87+.13*smoothstep(-.7,.75,N.y);
       rgb+=rim*(.007+.044*glow)*vec3(1.,.621,.295);
       if(w.z>3.5)rgb=base*(.64+.42*flicker);
       gl_FragColor=vec4(rgb,1.);
     }`
 })
 const summer=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const radiance=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 // Draw one continuous surface per cut of cloth, turned vessel or lock of
 // hair. Opaque pieces with the same movement share a single indexed mesh.
 function batch(){
   const pos=[],rgb=[],uv=[],faces=[]
   function point(x,y,z,col,k=1,s=0,t=0,m=0){
     let a=colors.get(col)
     if(!a){a=new T.Color(col);colors.set(col,a)}
     pos.push(x,y,z);rgb.push(a.r*k,a.g*k,a.b*k);uv.push(s,t,m)
   }
   function grid(m,n,draw){
     let j=pos.length/3
     for(let y=0;y<=m;y++)for(let x=0;x<=n;x++,j++){
       draw(x/n,y/m,x,y)
       if(y<m&&x<n)faces.push(j,j+1,j+n+1,j+1,j+n+2,j+n+1)
     }
   }
   function patch(a,b,c,d,col,k=1,m=0){
     const j=pos.length/3
     point(...a,col,k,0,0,m);point(...b,col,k,1,0,m);point(...c,col,k,1,1,m);point(...d,col,k,0,1,m)
     faces.push(j,j+1,j+3,j+1,j+2,j+3)
   }
   function box(x,y,z,w,h,d,col,k=1,m=0){
     const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,u=z-d*.5,v=z+d*.5
     patch([l,b,v],[r,b,v],[r,t,v],[l,t,v],col,k,m)
     patch([r,b,u],[l,b,u],[l,t,u],[r,t,u],col,k,m)
     patch([l,t,v],[r,t,v],[r,t,u],[l,t,u],col,k*1.12,m)
     patch([l,b,u],[r,b,u],[r,b,v],[l,b,v],col,k*.68,m)
     patch([l,b,u],[l,b,v],[l,t,v],[l,t,u],col,k*.88,m)
     patch([r,b,v],[r,b,u],[r,t,u],[r,t,v],col,k*.88,m)
   }
   function egg(x,y,z,rx,ry,rz,col,n=9,k=1,mode=0){
     grid(max(3,n>>1),n,(s,t)=>{
       const a=s*tau,b=PI*(t-.5)
       point(x+rx*cos(b)*sin(a),y+ry*sin(b),z+rz*cos(b)*cos(a),col,k*(.76+.34*t),s,t,mode)
     })
   }
   // Cross-sections from bottom to top: y, half-width, half-depth, dz, dx, shade.
   function loft(x,y,z,rings,col,n=12,fold=0,mode=0){
     grid(rings.length-1,n,(s,t,i,j)=>{
       const [h,rx,rz=rx,dz=0,dx=0,k=1]=rings[j],a=tau*s
       const q=sin(a*7+h*4)+.54*sin(a*11-h*6),f=1+q*fold
       point(x+dx+rx*sin(a)*f,y+h,z+dz+rz*cos(a)*f,col,k*(1+fold*q*2.79),s*11,h*11,mode)
     })
   }
   function line(a,b,r,col,w=r,n=6,k=1){
     const D=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
     const B=V().crossVectors(D,abs(D.y)<.82?V(0,1,0):V(0,0,1)).normalize()
     const C=V().crossVectors(D,B)
     grid(1,n,(s,t)=>{
       const e=t?b:a,v=(t?w:r)*sin(s*tau),u=(t?w:r)*cos(s*tau)
       point(e[0]+u*B.x+v*C.x,e[1]+u*B.y+v*C.y,e[2]+u*B.z+v*C.z,col,k)
     })
   }
   // Sweep an elliptic section along a gesture. A downward offset makes
   // the empty halves of wide sleeves hang independently of the forearms.
   function sweep(path,col,n=9,fold=0,mode=0){
     let A,B
     grid(path.length-1,n,(s,t,i,j)=>{
       const [x,y,z,r,h=r,k=1]=path[j]
       if(!i){
         const a=path[max(0,j-1)],b=path[min(j+1,path.length-1)]
         const dir=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
         if(!A)A=abs(dir.y)<.84?V(0,1,0):V(1,0,0)
         B=V().crossVectors(dir,A).normalize();A=V().crossVectors(B,dir)
       }
       const f=fold*sin(tau*5*s+t*6),u=cos(tau*s)*h*(1+f),v=sin(tau*s)*r*(1+f)
       point(x+u*A.x+v*B.x,y+u*A.y+v*B.y,z+u*A.z+v*B.z,col,k*(1+f*2.21),s*6,t*5,mode)
     })
   }
   function thread(path,r,col,n=4){
     sweep(path.map(p=>[p[0],p[1],p[2],p[3]??r]),col,n)
   }
   function finish(parent,name,mat=pigments){
     const geo=new T.BufferGeometry()
     for(const [key,data] of [['position',pos],['color',rgb],['weave',uv]]){
       if(key!=='weave'||mat.isShaderMaterial)geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
     }
     geo.setIndex(faces);if(mat!==radiance)geo.computeVertexNormals()
     const mesh=new T.Mesh(geo,mat);mesh.name=name;parent.add(mesh)
     return mesh
   }
   return {point,grid,patch,box,egg,loft,line,sweep,thread,finish}
 }
 const blocks=[[-6.4,6.4,-4.7,-4.5],[-6.6,-6.38,-4.7,4.7],[6.38,6.6,-4.7,4.7],
   [-6.5,-2.5,4.357,4.73],[2.5,6.5,4.357,4.73],
   [-6.95,-2.72,6.03,6.144],[2.72,6.95,6.03,6.144],
   [-3.02,-2.52,6.801,7.25],[2.52,3.02,6.801,7.25],
   [-3.02,-2.52,10.061,10.548],[2.52,3.02,10.061,10.548],
   [-2.9,-1.15,-2.43,-2.26],[-2.97,-2.76,-2.39,-.4],[-2.88,-2.56,.29,.54],
   [-2.22,-1.55,-.91,-.057],[-1.41,.46,-2.16,-.8],[-1.37,-.92,-.81,-.45],
   [-.81,-.41,-1.17,.15],[-.23,.36,.22,.85],[.6,1.05,-1.56,.62],
   [.92,2.62,-2.24,-.09],[2.67,3.07,-.19,.32],[2.22,2.58,.21,.64],
   [2.9,4.92,-2.56,-.56]]
 function floor(x,z){
   if(abs(x)<7.05&&z>-5.09&&z<=6.2)return base
   if(abs(x)<2.55&&z>6.2&&z<7.4)return z<=6.6?.36:z<=7?.24:.12
   if(abs(x)<2.34&&z>=7.4&&z<11.5)return .034
   return null
 }
 const eave=(s,t)=>[(4.29+3.34*t)*s,3.44+2.57*(1-t)**1.61+.69*t*t*pow(abs(s),6),t*5.79]
 function silhouette(){
   const b=batch(),l=batch()
   // The court already has a level patch of earth in the terrain. The
   // narrow approach survives at every distance, framed by old pines.
   b.box(0,-base+.003,9.43,4.42,.025,4.09,0xa79478)
   for(const [x,z,h,lean] of [[-11.4,5.7,5.9,-1.1],[10.3,-4.9,7.2,1.31],[12.3,-1,4.6,.5]]){
     const stem=t=>[x+lean*(t+.23*sin(t*7)),h*t-base,z+.39*sin(t*4)]
     b.sweep([0,.5,1].map(t=>[...stem(t),.217-.17*t]),0x55432d,6)
     for(let i=0;i<6;i++){
       const t=.44+.11*i,a=i*2.4+x,r=h*(1-t)*.63
       const [X,Y,Z]=stem(t),tip=[X+r*sin(a),Y+.41,Z+r*cos(a)]
       b.line([X,Y,Z],tip,.1,0x584632,.045,4)
       b.egg(...tip,1.54+.37*sin(a),.45,1.23,i%2?0x516048:0x3c5246,6)
       b.egg(tip[0]+.99*cos(a),tip[1]+.32,tip[2]+.66*sin(a),1.1,.39,.87,0x67724a,5)
       if(i%2)b.egg(tip[0]-.56*sin(a),tip[1]-.31,tip[2]+.72*cos(a),.95,.29,.69,0x3c493b,4)
     }
   }
   for(const [x,z,r] of [[-11,7,1.2],[-9,7.9,.83],[-12.6,4,1.44],[6.2,8.3,1],
     [7.6,7.6,1.18],[11,-2,1.7],[13.2,-1.9,1.4],[12.5,.5,.86]]){
     b.egg(x,-base+.13,z,r,r*.69,r*.83,0x4d603c,5)
     b.egg(x-.56,-base+.34,z-.5,r*.82,r*.71,r*.69,0x6a743d,5)
   }
   b.box(0,-.243,.555,14.1,.448,11.29,0x918079)
   b.box(0,-.065,.555,14.1,.089,11.29,reed)
   for(let j=0;j<3;j++)b.box(0,-.18-.12*j,6.4+.4*j,5.1,.12,.4,0xb59f83)
   b.box(0,1.6,-4.61,13,3.2,.16,0xdbba86)
   for(const s of signs){
     b.box(s*6.49,1.6,0,.18,3.2,9.2,0xb6a079)
     b.box(s*4.91,1.55,4.57,3.29,3.1,.13,edge)
     for(const x of [3.28,6.49]){
       b.line([s*x,0,4.64],[s*x,3.34,4.64],.152,0x943727,.139,10)
       b.box(s*x,.132,4.64,.446,.264,.446,0x88746d)
     }
     for(const x of [3.87,4.94,6.01])l.box(s*x,1.736,4.659,.966,1.772,.024,0xf79543)
     b.grid(8,22,(u,t)=>{const [x,y,z]=eave(u*2-1,t);b.point(x,y,s*z,0x354552,.76+.38*t)})
     b.grid(8,10,(u,t)=>{
       const [x,y,z]=eave(1,t);b.point(s*x,y,z*(2*u-1),0x324351,.71+.21*u)
     })
     for(let i=0;i<18;i++){
       const a=eave(i/9-1,1),c=eave((i+1)/9-1,1)
       a[2]*=s;c[2]*=s;b.line(a,c,.104,0x526461,.104,5)
     }
     for(const a of signs){
       const strip=[]
       for(let i=0;i<=8;i++){
         const [x,y,z]=eave(s,i/8);strip.push([x,y+.014,a*z,.094+i*.006])
       }
       strip.push([s*7.84,4.55,a*6.05,.096],[s*7.74,4.86,a*5.94,.023]);b.sweep(strip,0x46515a,7)
       b.box(6.56*s,3.02,4.61*a,.94,.27,.94,edge)
     }
     for(const x of [2.96,6.46]){
       const v=s*x
       l.loft(v,2.38,5.12,[[-.31,.13],[-.22,.243],[0,.287],[.21,.25],[.31,.13]],0xff8a30)
       b.line([v,3.25,5.12],[v,2.69,5.12],.02,edge)
       b.line([v,2.07,5.12],[v,1.82,5.12],.034,vermilion,.057)
     }
   }
   b.sweep([[-4.62,6.58,0,.05],[-4.4,6.11,0,.2],[0,6.11,0,.2],[4.4,6.11,0,.2],[4.62,6.58,0,.05]],0x374051)
   b.box(0,3.24,0,13.87,.27,10.44,lacquer)
   b.box(0,2.998,4.61,13.34,.283,.33,vermilion)
   b.finish(outer,'起翘的檐',summer)
   l.finish(outer,'隔窗见灯',radiance).userData.access='salon'
 }
 silhouette()

 function veranda(){
   const b=batch()
   for(let j=0;j<35;j++){
     const z=-5.09+(j+.5)*11.29/35
     b.box(0,-.012,z,14.1,.024,.321,0x865335,.85+rand()*.19,2)
   }
   for(let i=-4;i<=4;i++){
     b.box(i*1.49,3.034,0,.154,.178,9.3,lacquer)
     for(let j=-2;j<=2;j++)b.box(i*1.49,2.946,j*1.99,.168,.015,.172,brass)
   }
   for(let j=-2;j<=2;j++)b.box(0,3.029,j*1.99,13,.19,.18,edge)
   for(let j=-6;j<=6;j++){
     b.box(j,1.55,-4.502,.092,3.1,.088,lacquer)
     if(abs(j)===6)continue
     b.box(j+.5,1.63,-4.524,.93,2.07,.04,0x52727c,.8,4)
     for(let i=1;i<5;i++)b.box(j+.2*i,1.63,-4.463,.026,2.07,.045,edge)
   }
   for(let j=0;j<7;j++)b.box(0,.565+.361*j,-4.434,12,j===0||j===6?.11:.028,.044,lacquer)
   for(const s of signs){
     for(const x of [3.87,4.94,6.01]){
       for(let i=-2;i<=2;i++)b.box(s*x+i*.183,1.74,4.682,.023,1.78,.046,lacquer)
       for(let j=-3;j<=3;j++)b.box(s*x,1.74+j*.231,4.707,.984,.024,.034,lacquer)
     }
     for(const x of [2.96,6.46]){
       for(const k of signs)b.line([s*x,2.38+k*.313,5.12],[s*x,2.38+k*.369,5.12],.148,edge,.14,10)
       for(let i=0;i<9;i++){
         const a=i*tau/9
         b.thread([[-.31,.13],[-.22,.254],[0,.295],[.21,.26],[.31,.13]].map(([h,r])=>[s*x+r*sin(a),2.38+h,5.12+r*cos(a)]),.009,vermilion)
       }
     }
     for(let j=0;j<4;j++){
       b.box(s*6.333,1.62,-3.46+j*2.29,.145,3.24,.145,edge)
       b.box(s*6.318,.53,-3.46+j*2.29,.087,.034,2.25,brass)
     }
     for(const a of signs)for(let j=0;j<3;j++){
       const x=s*(2.89+j*.26),z=a*4.62
       b.box(x,2.859+j*.084,z,.58-j*.093,.105,.47,lacquer)
       b.box(x,2.796+j*.084,z,.395,.022,.49,brass)
     }
     for(let i=0;i<=56;i++){
       const path=[]
       for(let j=0;j<=7;j++){
         const [x,y,z]=eave(i/28-1,j/7)
         path.push([x,y+.025,z*s])
       }
       b.thread(path,.048,0x56616b)
     }
   }
   b.finish(close,'朱栏隔扇与楠木地板')
 }
 // An independent little landscape on each standing screen. Silhouettes
 // are cut into actual strips and leaves so the frame is seen edge-on too.
 function screen(x,z,yaw,width,height,sage=false){
   const p=group(close,'山水座屏',x,0,z,yaw),b=batch(),r=width/2
   const shades=sage?[0x607260,0x4d6b63,0x385950]:[0xa78456,0x987447,0x715b43]
   b.box(0,height*.5,0,width,height-.064,.05,sage?0x838567:0xc59761,.97,3)
   for(const s of signs){
     b.box(s*r,height*.5,0,.1,height,.093,0x45403a)
     b.box(s*(r-.065),height*.5,.029,.016,height,.008,brass)
     b.box(0,s*(height*.5-.049)+height*.5,0,width,.095,.12,lacquer)
     b.box(s*r,.068,0,.204,.136,.537,lacquer)
     for(const j of signs)b.thread([[s*r,.39,0,.049],[s*r,.18,j*.123,.09],[s*r,.08,j*.242,.04]],.056,edge,6)
   }
   for(let j=0;j<3;j++){
     b.grid(1,39,(u,v)=>{
       const y=.21+(height-.275)*(.39-.111*j+.133*sin(11*u+2*j+x)+.034*sin(28*u+x*4)+.033*rand())
       b.point((width-.165)*(u-.5),mix(.115,y,v),.026+j*.001,shades[j],.71+v*.35)
     })
   }
   for(let tree=0;tree<3;tree++){
     const x0=(x>-.5?-1:1)*width*(.09+tree*.097),h=height*(.79-.103*tree)
     b.thread([[x0,.158,.033,.028],[x0-.035,.59,.033,.02],[x0-.075,.84,.033,.02],[x0-.061,h,.032,.003]],.024,0x483526)
     for(let i=0;i<19;i++){
       const a=-.25+rand()*.5,H=.37+rand()*.325,X=x0+a
       b.thread([[X-.122,.19,.031,.002],[X-.054,H*.78,.031,.003],[X,H,.031,.0005]],.002,0x63563b,3)
     }
     for(let j=0;j<8;j++){
       const y=h*(.38+.066*j),ax=x0-.06,dx=(j%2?1:-1)*(.19+rand()*.117)*(1-.48*j/8)
       b.thread([[ax,y,.033,.011],[ax+dx*.54,y+.019,.033,.005],[ax+dx,y+.097,.033,.002]],.008,0x513527)
       for(let k=0;k<7;k++){
         const X=ax+dx*(.49+.51*rand()),Y=y+.067*rand()+.044
         const w=.015+.057*rand()
         b.patch([X-w,Y,.036],[X+.047,Y+.003,.036],[X+w,Y+.01,.036],[X,Y+.038,.036],k%2?0x503e2b:0x625537,.65+.35*rand())
       }
     }
   }
   for(let j=0;j<4;j++){
     const a=(x>-.5?1:-1)*(.23+.067*j),h=height*.726+.073*rand()
     b.thread([[a-.052,h+.021,.032,.002],[a,h,.032,.006],[a+.033,h+.043,.032,.001]],.003,0x563723)
   }
   b.finish(p,'远山与松枝')
 }
 function drape(x,z,y,w,h,s,col){
   const b=batch(),p=group(close,'缚起的罗帷',x,y,z)
   function hem(u,v){
     const gather=pow(abs(v-.57)*1.62,.78)
     const l=.24+(.61+.25*v)*gather
     const a=tau*(u*5+.17*v-.166*sin(PI*v))
     return [s*w*(u-.14)*l,.12*sin(u*PI*4)*(1-v)+h*v,.069*sin(a)*(.56+gather)+.188*sin(PI*u)*gather]
   }
   b.grid(23,38,(u,v)=>{
     b.point(...hem(u,v),col,.781+.195*sin(u*10*PI+v*2.4)+.1*cos(u*20*PI-v),u*11,v*22,1)
   })
   b.thread(Array.from({length:37},(_,j)=>hem(1,j/36)),.013,brass)
   b.thread(Array.from({length:39},(_,j)=>hem(j/38,0)),.01,gold)
   for(let j=0;j<3;j++)b.line([-.18,h*.57+.025*j,.066],[.18,h*.57+.025*j,.066],.013,j===1?vermilion:brass)
   b.thread([[s*.135,h*.57,.078],[s*.239,h*.48,.125],[s*.141,h*.36,.144]],.01,brass)
   b.line([s*.14,h*.36,.142],[s*.157,h*.29,.14],.021,vermilion,.048)
   b.finish(p,'金线团花与流苏')
   clock.push(t=>{p.rotation.y=.031*sin(1.26*t+z)})
 }
 function bedroom(){
   screen(-2.005,-2.33,.045,1.77,2.12)
   screen(-2.89,-1.335,PI/2,1.98,2.12,true)
   screen(.046,-2.53,-.046,2.03,2.23)
   const b=batch()
   b.box(3.89,.334,-1.54,2.09,.605,1.89,lacquer)
   b.box(3.89,.669,-1.54,2.094,.106,1.89,celadon)
   b.box(3.89,1.25,-2.48,2.156,.98,.154,0xa98e62)
   b.box(3.89,2.58,-1.54,2.34,.184,2.12,edge)
   for(const s of signs)for(const k of signs)b.box(3.89+s,1.244,-1.54+k*.941,.11,2.47,.11,lacquer)
   b.grid(16,29,(u,v)=>{
     b.point(3.02+1.8*u,.724+.11*pow(sin(PI*u*4.2+.68*v),2)+.056*sin(8*v-3*u),
             -2.255+v*(1.306+.09*cos(u*7)),vermilion,.72+.27*sin(25*u+1.22*v),11*u,10*v,1)
   })
   b.finish(close,'帐中衾枕')
   for(const s of signs)drape(3.89+s*1.016,-.476,.055,1.28,2.521,-s,0x6f2d39)
   for(const s of signs)drape(s*2.825,4.382,.013,1.76,2.85,-s,0x9a2929)
 }
 function couch(){
   const b=batch()
   b.box(1.786,.279,-1.175,1.739,.401,2.002,lacquer)
   b.box(1.79,.485,-1.175,1.814,.065,2.076,ink)
   b.box(1.79,.529,-1.175,1.714,.049,2.008,0xbbaa77)
   for(const z of [-2.19,-.154]){
     const back=z<-2
     const h=back?1.67:.775,mid=back?1.79:2.18,w=back?1.79:1.01
     b.box(mid,(h+.47)/2,z,w,h-.47,.078,lacquer)
     b.box(mid,(h+.5)/2,z+.04,w-.19,h-.705,.009,brass)
     b.box(mid,(h+.5)/2,z+.046,w-.218,h-.73,.008,back?0xaa8a5d:0x998f68)
     b.box(mid,h-.016,z,w+.012,.104,.094,ink)
     for(const x of [back?.89:1.672,2.69])b.box(x,h*.5+.034,z,.118,h+.068,.118,ink)
     for(let j=0;j<4;j++)b.box(1.79,.13+.08*j,z+.03,1.737,.018,.018,edge)
   }
   b.box(2.677,1.071,-1.17,.083,1.15,2.07,lacquer)
   b.box(2.625,1.116,-1.17,.024,.826,1.824,0xac8d61)
   b.box(2.622,1.514,-1.17,.027,.015,1.83,brass)
   b.box(2.684,1.642,-1.17,.112,.095,2.07,ink)
   b.finish(close,'黑漆围榻').userData.access='hostSeat'
 }
 function chair(b,x,z,yaw,back=true){
   function pt(dx,y,dz){return [x+dx*cos(yaw)+dz*sin(yaw),y,z-dx*sin(yaw)+dz*cos(yaw)]}
   for(const a of signs)for(const s of signs){
     const h=s<0&&back?1.08:.465
     b.line(pt(.222*a,0,.212*s),pt(.222*a,h,.212*s),.022,ink,.019,6)
     b.line(pt(.221*a,.17,.212*s),pt(0,.17,.212*s),.014,lacquer)
   }
   for(const s of signs)b.line(pt(.22*s,.162,-.21),pt(.22*s,.162,.21),.016,lacquer)
   b.patch(pt(-.257,.452,.24),pt(.257,.452,.24),pt(.257,.452,-.24),pt(-.257,.452,-.24),0xb2a27a)
   if(!back)return
   b.grid(3,10,(u,v)=>{
     const x=.47*(u-.5)
     b.point(...pt(x,.414+v*(.714-x*x*1.25),-.27+x*x),0x9a986e,.95-.23*x,u*5,v*6,1)
   })
   b.thread(Array.from({length:11},(_,i)=>{
     const x=(i-5)*.055
     return pt(x,1.133-x*x*1.25,-.267+x*x)
   }),.024,ink,7)
 }
 function table(b,x,z,w,d,h){
   b.box(x,h-.039,z,w,.077,d,lacquer)
   b.box(x,h-.044,z,w+.005,.005,d+.006,brass)
   b.box(x,h-.005,z,w+.005,.017,d+.009,ink)
   for(const a of signs){
     const X=x+a*(w*.5-.041)
     for(const s of signs){
       const Z=z+s*(d*.5-.041)
       b.box(X,h*.472,Z,.041,h*.944,.041,ink)
       b.box(X,.051,Z,.045,.023,.046,brass)
       b.box(x,h-.12,Z,w-.082,.025,.034,edge)
     }
     b.box(X,.189,z,.024,.024,d-.082,lacquer)
     b.box(X,h-.12,z,.032,.035,d-.08,edge)
   }
 }
 function meal(){
   const b=batch()
   chair(b,-1.153,-.942,-.53)
   chair(b,.08,.552,-2.012)
   chair(b,-1.95,-.55,.68,false)
   table(b,.82,-.48,.446,2.235,.66)
   table(b,-.59,-.491,.407,1.24,.585)
   function cup(x,z,h,c){
     b.loft(x,h,z,[[0,.026],[.015,.026],[.028,.046],[.071,.069],[.074,.063],[.03,.032],[.028,0]],c)
     b.loft(x,h+.054,z,[[0,.054],[0,0]],0x99622c)
   }
   function plate(x,z,h,size,c,j){
     b.loft(x,h,z,[[0,.041],[.013,.054],[.049,size],[.052,size-.004],[.019,.061],[.019,0]],c)
     const red=j%3===0
     for(let i=0;i<9;i++){
       const P=i*tau/7,r=i>6?.022:size*.56
       b.egg(x+sin(P)*r,h+(i>6?.084:.051),z+cos(P)*r,.034,.03,.03,red?0xbe4029:j%3===1?0xffcf78:0xf2d898,6,.74+rand()*.32)
     }
   }
   function wine(x,z){
     b.loft(x,.66,z,[[0,.036],[.024,.041],[.03,.065],[.091,.076],[.137,.052],[.161,.027],[.193,.027],[.2,.038],[.207,.03],[.212,.007]],0xc59c5e,15)
     b.egg(x,.883,z,.013,.017,.013,brass)
     b.thread([[x-.051,.738,z,.019],[x-.117,.777,z,.014],[x-.136,.853,z,.008],[x-.164,.856,z,.012]],.012,brass,8)
     b.thread([[x+.029,.844,z],[x+.089,.844,z],[x+.114,.818,z],[x+.087,.761,z],[x+.066,.751,z]],.007,brass,6)
   }
   for(let j=0;j<5;j++){
     const z=-1.453+j*.324
     plate(.788,z,.66,.121,j%2?celadon:cream,j)
     cup(.95,z+.126,.66,j%2?gold:celadon)
   }
   for(let j=0;j<4;j++){
     plate(-.612,-.953+j*.283,.585,.087,j%2?cream:celadon,j+4)
     cup(-.476,-.864+j*.283,.585,celadon)
   }
   for(let i=0;i<2;i++)b.line([.715+i*.019,.676,.289],[.755+i*.017,.673,.522],.004,brass,.003,4)
   wine(.871,.173);cup(.689,.056,.66,bone);cup(.973,.316,.66,brass)
   b.finish(close,'长案 · 注子、杯盏与果碟').userData.access='salon'
 }

 // The heads turn at the neck. Eyes, lips, temple locks, soft caps and hat
 // ribbons retain their own silhouettes when seen from beside the players.
 function portrait(parent,role,woman,skin,tilt,turn,id){
   const b=batch(),g=group(parent,'顾盼 · '+role)
   const host=role==='韩熙载',player=role==='琵琶女',red=role==='朱衣客'
   const bald=host||role==='侧耳客'
   const thin=woman?.96:1.06
   g.scale.set(thin,1,thin)
   b.loft(0,0,0,[[-.126,.015,.039,.032,0,.5],[-.111,.042,.057,.023,0,.72],
     [-.082,.069,.072,.013],[-.048,.081,.088,.005],[-.018,.086,.091,.003],
     [.017,.087,.094],[.063,.084,.093,-.003],[.096,.068,.076,-.009],
     [.12,.034,.045,-.012],[.126,0,0]],skin,19)
   const brow=woman?0x543132:0x3e2522
   for(const s of signs){
     b.egg(s*.085,-.036,-.004,.016,.03,.017,skin,8)
     b.egg(s*.091,-.036,.004,.009,.018,.012,0xcc7853,7)
     const edge=s*.059
     b.thread([[s*.012,-.016,.096,.0007],[s*.024,-.013,.092,.0033],
       [s*.041,-.012,.085,.004],[edge,-.008,.071,.0015]],.002,ink)
     b.thread([[s*.015,-.017,.095,.001],[s*.029,-.018,.092,.0046],[s*.044,-.016,.084,.0033],[s*.057,-.011,.073,.0008]],.003,0xb7896d,6)
     const gaze=s*.032+(woman?.003:-.002)
     b.egg(gaze,-.016,.092,.006,.005,.0036,brow,8)
     b.egg(gaze-.001,-.014,.096,.0011,.0012,.0011,cream,5)
     b.thread([[s*.012,.009,.094,.001],[s*.031,.019+(red?.005:0),.089,.005],
       [s*.049,.021,.08,.004],[s*.066,.015,.064,.0006]],.003,brow)
     if(woman){
       b.egg(s*.093,-.068,.009,.005,.008,.005,gold,6)
       b.line([s*.093,-.068,.009],[s*.091,-.089,.011],.0016,brass)
       b.egg(s*.091,-.089,.011,.005,.006,.005,bone,6)
     }
   }
   b.loft(0,-.054,.089,[[0,.011,.008],[.009,.016,.021],[.026,.01,.015],[.061,.007,.003]],skin,8)
   b.thread([[-.024,-.077,.082,.001],[0,-.078,.09,.005],[.019,-.075,.084,.0015]],.003,woman?0xb32f2d:0x962f28,6)
   b.egg(0,-.085,.088,.012,.0035,.0028,woman?0xe2654b:0xb46254,6)
   b.egg(0,.021,-.042,.091,.113,.079,jet,12)
   for(const s of signs){
     b.thread([[s*.056,.078,.041,.033],[s*.079,.031,.021,.023],[s*.083,-.025,.022,.011],[s*.079,-.039,.025,.002]],.01,jet,8)
   }
   if(woman){
     const a=player?.042:-.032
     b.egg(0,.079,-.011,.1,.071,.109,jet,14)
     b.egg(-.024,.105,-.083,.086,.083,.086,ink,11)
     b.egg(a,.131,-.113,.081,.05,.071,jet)
     b.egg(0,.035,-.096,.081,.089,.046,jet)
     b.egg(-.029,.077,.027,.062,.047,.073,jet)
     for(const s of signs){
       b.thread([[s*.057,.106,-.101,.025],[s*.079,.071,-.126,.019],
         [s*.084,-.064,-.12,.013],[s*.081,-.181,-.112,.008],[s*.074,-.232,-.135,.002]],.01,s<0?rouge:vermilion,6)
     }
     b.line([-.15,.107,-.085],[.105,.139,-.076],.0031,brass)
     const X=-.088,Y=.102,Z=-.042
     for(let i=0;i<5;i++){
       const a=i*tau/5
       b.egg(X-.008,Y+.017*sin(a),Z+.018*cos(a),.01,.012,.011,player?0xe14c32:bone,6)
     }
     b.egg(X-.016,Y,Z,.009,.011,.011,brass,6)
   }else{
     const high=host?.32:red?.196:.18
     b.loft(0,0,0,[[.037,.094,.109,-.006],[.061,.101,.108,-.009],
       [.123,.093,.096,-.017],[high-.018,.071,.078,-.04],
       [high,.066,.065,-.056],[high+.004,0,0,-.068]],ink,13)
     b.loft(0,0,0,[[.028,.098,.107,-.006],[.044,.101,.11,-.006],[.055,.101,.111,-.006]],jet,13)
     if(!host)b.egg(.009,.166,-.088,.076,.049,.067,jet,9)
     for(const s of signs){
       b.sweep([[s*.028,.062,-.119,.018,.02],[s*.069,.042,-.157,.022,.023],
         [s*.117,-.039,-.175,.018,.006],[s*.127,-.097,-.198,.016,.004],
         [s*.12,-.159,-.217,.006,.002]],jet,6)
       if(!red)b.thread([[s*.002,-.062,.092,.004],[s*.023,-.063,.088,.011],
         [s*.041,-.078,.076,.007],[s*.046,-.096,.069,.001]],.006,0x36201d,6)
       if(host)b.thread([[s*.082,-.039,.016,.003],[s*.07,-.093,.04,.018],
         [s*.037,-.132,.053,.028],[s*.011,-.219,.085,.001]],.015,0x2b1f20,7)
     }
     if(bald){
       const len=host?.276:.161
       b.loft(0,0,.021,[[-len,.004,.005,.072],[-len*.87,.035,.021,.063],
         [-.122,.058,.035,.033],[-.093,.065,.03,.029]],0x2b2021,13,.04)
       for(let j=0;j<9;j++){
         const a=(j-4)*.01
         b.thread([[a,-.093,.071,.004],[a,-.13,.088,.008],[a*.88,-len*.79,.11,.006],
           [a*.72,-len*(.95+rand()*.091),.097,.0006]],.005,j%3?0x3f2b28:0x604037)
       }
     }
   }
   b.finish(g,'眉眼 · '+role)
   const phase=id*2.117
   clock.push(t=>{
     const sway=sin(t*(.89+.08*cos(phase))+phase),listen=pow(max(0,sin(t*(.49+.12*sin(phase))+phase)),7)
     g.rotation.set(tilt+.009*sway+.043*listen,turn+.012*sin(t*.71+phase)+.038*listen,
       .023*cos(phase)+.005*sway,'YXZ')
   })
   return g
 }
 // A palm and four curved fingers. The thumb branches towards the object
 // instead of sharing the arc of the other fingers.
 function hand(b,start,end,col,roll=0,open=.038){
   const f=V(...end).sub(V(...start)).normalize()
   const side=V().crossVectors(f,abs(f.z)<.92?V(0,0,1):V(0,1,0)).normalize().applyAxisAngle(f,roll)
   const n=V().crossVectors(side,f)
   const at=(t,x=0,y=0)=>blend(start,end,t).map((q,i)=>q+x*side.getComponent(i)+y*n.getComponent(i))
   b.sweep([[...start,.025,.027],[...at(.4),.034,.028],[...at(.666),.03,.019]],col,7)
   for(let i=0;i<4;i++){
     const a=(i-1.5)*.014
     b.thread([[...at(.51,a),.009],[...at(.73,a*(1+open),.003),.008],
       [...at(.87-.039*abs(i-1),a*(1+open),-.004),.007],
       [...at(.95-.054*abs(i-1),a*(1+open),-.016),.006],
       [...at(.97-.065*abs(i-1),a*(1+open),-.021),.002]],.008,col,5)
   }
   b.thread([[...at(.19,.018),.011],[...at(.42,.041,.009),.009],[...at(.716,.043,.019),.005]],.009,col,5)
 }
 function sleeve(b,a,elbow,wrist,col,brocade=false,fingers){
   const mid=blend(elbow,wrist,.52),cuff=blend(elbow,wrist,.866)
   const end=fingers?blend(wrist,fingers,.071):wrist
   const inner=fingers?blend(wrist,fingers,-.14):blend(wrist,elbow,.083)
   b.sweep([[...a,.029,.033,.74],[...blend(a,elbow,.085),.071,.079,.98],[...blend(a,elbow,.21),.089,.093],
      [...blend(a,elbow,.80),.11,.12,.85],[elbow[0],elbow[1]-.039,elbow[2],.112,.132,.69],
      [mid[0],mid[1]-.043,mid[2],.106,.121,.95],
      [cuff[0],cuff[1]-.022,cuff[2],.087,.098],[...inner,.082,.086,.87],[...end,.079,.081,.71]],col,18,.083,brocade?1:0)
   const p=blend(inner,end,1.04)
   b.sweep([[...inner,.073,.075],[...end,.072,.071],[...p,.061,.058]],brocade?bone:0x9b8059,12)
   b.sweep([[...end,.067,.066],[...p,.024,.024,.67]],brocade?0x886343:0x503830,12)
 }
 let personId=0
 function person({name,x,z,yaw,turn,tilt=.041,woman=false,col,skirt=col,seat=0,lean=0,pose='hold',scale=1}){
   const id=personId++,b=batch(),p=group(close,name,x,0,z,yaw)
   const host=pose==='host',red=pose==='lean',player=pose==='play'
   const skin=woman?0xffcd9e:host?0xc5855c:red?0xefac78:id%2?0xd19064:0xe5a46f
   const belt=woman?(player?0xb14131:0xc7493d):0x281a18
   const h=seat||.814,L=lean,slender=woman?.88:1
   p.scale.setScalar(scale)
   p.userData.access=player||name==='侧耳客'?'luteSeat':host||red||name==='榻边侍者'?'hostSeat':'salon'
   // Pool the trains of seated skirts around the chair legs.
   if(!seat){
     b.loft(0,0,0,[[.014,.001,.001],[.015,.294,.238,-.032,0,.69],
       [.089,.269,.192,-.029],[.276,.223,.171],[.51,.181,.141],
       [.751,.159,.125],[.845,.148,.123]],skirt,29,.064,woman?1:0)
     if(woman)for(const a of signs)b.thread([[a*.065,.855,.125,.012],[a*.093,.61,.127,.01],
       [a*.173,.315,.121,.011],[a*.191,.041,.134,.009]],.012,belt)
   }else if(woman){
     b.loft(0,0,0,[[.015,.007,.009,.208],[.02,.369,.391,.226,0,.65],[.089,.351,.366,.24],
       [.214,.284,.32,.235],[.367,.266,.293,.215],[.491,.255,.259,.197],[.564,.251,.233,.183],
       [.605,.214,.213,.124],[.669,.149,.119,.008]],skirt,31,.063,1)
     for(const a of signs){
       const hem=[[a*.056,.643,.269],[a*.086,.572,.387],[a*.134,.483,.47],[a*.157,.258,.525],[a*.192,.157,.561],[a*.253,.027,.567]]
       b.thread(hem,.014,celadon,6)
       b.thread(hem.map(([x,y,z])=>[x+.022*a,y,z]),.006,bone)
     }
   }else{
     for(const a of signs){
       if(red||host){
         b.sweep([[a*.117,h+.021,.032,.12,.102],[a*.238,h+.081,.167,.121,.129],
           [a*.271,h+.122,.267,.134,.127],[a*.09,h+.077,.339,.112,.089],
           [-a*.166,h+.07,.33,.079,.061]],col,23,.074)
       }else{
         b.sweep([[a*.105,h,.036,.124,.114],[a*.167,h+.046,.236,.141,.099],
           [a*.147,h+.021,.401,.127,.13],[a*.141,.345,.428,.114,.134],
           [a*.113,.096,.436,.093,.097]],col,19,.079)
         b.egg(a*.113,.071,.492,.074,.057,.169,ink)
       }
     }
   }
   const r=group(p,'衣襟 · '+name,0,h),c=batch()
   c.loft(0,0,0,[[-.043,.17*slender,.132],[.076,.191*slender,.147,L*.16],[.167,.16*slender,.113,L*.29],
     [.262,.191*slender,.139,L*.491],[.361,.194*slender,.134,L*.696,0,.9],[.479,.215*slender,.12,L*.901],
     [.532,.163*slender,.101,L,0,.88],[.564,.079,.073,L]],col,29,.062,woman?1:0)
   c.loft(0,0,L,[[.496,.079,.068],[.55,.078,.065,.006,0,.8],[.581,.058,.056,.012,0,.7],
     [.629,.054,.054,.019,0,.55],[.697,.058,.055,.021,0,.51]],skin,12)
   if(woman){
     for(const a of signs){
       const hem=[[a*.071,.561,L+.042],[a*.091,.493,L*.9+.126],[a*.071,.434,L*.798+.146],
         [a*.046,.372,L*.676+.151],[a*.018,.31,L*.576+.15]]
       c.thread(hem,.014,cream,6)
       c.thread(hem.map(([x,y,z])=>[x+a*.016,y,z]),.009,player?0x77464a:celadon,6)
     }
   }else{
     c.loft(0,.528,L,[[0,.123,.109],[.034,.11,.093],[.048,.087,.083]],bone,12)
     c.loft(0,.528,L,[[0,.127,.112],[.033,.113,.096]],host?ink:col,12)
   }
   c.loft(0,.148,L*.31,[[0,.18*slender,.132],[.039,.177*slender,.134]],belt,18)
   c.box(.029,.172,L*.31+.134,.073,.033,.019,brass)
   if(!woman){
     c.thread([[-.054,.541,L+.088],[-.035,.465,L*.864+.122],[-.014,.389,L*.74+.137],[.021,.282,L*.56+.142],[.034,.187,L*.367+.127]],.0024,host?ink:red?0x9b2724:0x46352f)
     for(const a of signs)c.thread([[a*.041,.199,.124+L*.36,.001],[a*.078,.233,.142+L*.45,.003],[a*.135,.282,.104+L*.538,.001]],.0024,host?ink:red?0x972323:0x46352f)
   }
   const head=portrait(r,name,woman,skin,tilt,turn,id)
   head.position.set(0,.72,L+.036)
   if(player){
     for(const a of signs){
       c.sweep([[a*.121,.514,-.044,.031,.029],[a*.121,.527,.052,.029,.029],[a*.132,.481,.119,.026,.032],
         [a*.141,.391,.132,.029,.021],[a*.128,.296,.141,.027,.014]],0x804442,8,.013,1)
     }
     sleeve(c,[-.153,.469,.024],[-.333,.278,.168],[-.214,.278,.381],col,true,[-.092,.296,.334])
     sleeve(c,[.153,.469,.024],[.269,.239,.13],[.301,.427,.279],col,true,[.315,.522,.283])
     pipa(r,skin)
   }else{
     for(const a of signs){
       let elbow=[a*.247,.204,L*.54+.113],wrist=[a*.059,.273,.277+L*.6],end=[-a*.048,.346,.274+L*.6]
       if(pose==='host'){
         elbow=[a*.258,.146,.142]
         wrist=a<0?[-.238,.245,.415]:[.044,.237,.28]
         end=a<0?[-.226,.075,.499]:[-.09,.204,.324]
       }else if(pose==='lean'){
         elbow=a<0?[-.243,.248,.242]:[.316,.356,.135]
         wrist=a<0?[-.274,.086,.355]:[.351,.311,.269]
         end=a<0?[-.269,.034,.468]:[.336,.148,.312]
       }else if(pose==='lap'){
         wrist=[a*.101,.139,.399];end=[a*.009,.095,.469]
       }else if(pose==='beat'){
         wrist=[a*.17,.306+a*.086,.231];end=[a*.091,.362+a*.082,.296]
       }else if(pose==='wait'){
         wrist=[a*.073,.094,.197];end=[-a*.044,.107,.231]
       }
       sleeve(c,[a*.154*slender,.472,L*.869],elbow,wrist,col,woman,end)
       hand(c,blend(wrist,end,-.125),end,skin,a>0?PI:0)
     }
     if(pose==='beat')c.line([-.191,.161,.293],[.214,.557,.308],.012,brass,.017)
   }
   b.finish(p,'衣裾 · '+name);c.finish(r,'宽袖 · '+name)
   clock.push(t=>{
     const phase=id*1.211
     r.rotation.x=.006*sin(t*(1.52+.28*cos(phase))+phase)+(red?.079:host?.044:0)
     r.rotation.z=(red?.092:0)+.003*cos(t*1.18+phase)
   })
 }

 // Painted pear-shaped lute, tilted across the lap as in the opening scene.
 // Work in coordinates along its strings so hands, frets and the bridge
 // stay together even when the performer's breathing moves the shoulders.
 function pipa(parent,skin){
   const p=group(parent,'琵琶',-.103,.335,.308)
   p.rotation.z=.447
   const b=batch()
   const widths=[[-.235,.006],[-.226,.055],[-.201,.099],[-.158,.135],[-.102,.158],
     [-.035,.169],[.025,.166],[.081,.154],[.138,.129],[.21,.094],[.29,.061],[.367,.037],[.491,.032]]
   b.grid(widths.length-1,20,(s,t,i,j)=>{
     const [x,r]=widths[j],a=tau*s
     b.point(x,r*cos(a),-.007-r*.787*max(0,sin(a)),0x713525,.8+.154*cos(a))
   })
   b.grid(widths.length-1,8,(u,v,i,j)=>{
     const [x,r]=widths[j]
     b.point(x,r*(1-2*u),-.004,0xe7af5e,.932+.073*sin(x*21+u*2)+.063*sin(u*19))
   })
   for(const s of signs){
     b.thread(widths.map(([x,r])=>[x,s*r,-.003]),.005,0x773720,5)
     b.thread(widths.slice(1,11).map(([x,r])=>[x,s*(r-.009),-.001]),.0026,gold)
   }
   b.box(-.128,0,.006,.023,.119,.02,0x583524)
   for(const s of signs){
     b.thread([[-.126,.048*s,.007,.004],[-.107,.068*s,.008,.008],[-.083,.072*s,.007,.003]],.006,brass)
     for(let i=0;i<5;i++){
       const a=i*tau/5
       b.egg(-.02+.022*cos(a),s*.074+.02*sin(a),.002,.014,.014,.003,vermilion,6)
     }
     b.egg(-.02,s*.074,.004,.014,.014,.003,brass,7)
     b.thread([[-.016,s*.071,.002],[.041,s*.085,.002],[.073,s*.069,.002],[.046,s*.05,.002]],.003,0x6e6941)
     b.thread([[.117,s*.047,.002,.001],[.14,s*.061,.002,.007],[.173,s*.061,.002,.001]],.003,lacquer)
   }
   b.box(.441,0,-.012,.241,.066,.038,lacquer)
   for(const x of [.335,.379,.43,.49,.551])b.box(x,0,.014,.009,.076,.016,0xcca678)
   b.sweep([[.536,0,-.02,.034],[.565,0,-.024,.041],[.591,0,-.051,.032],[.611,0,-.119,.031],
     [.646,0,-.144,.026],[.656,0,-.149,.006]],0x64321e,9)
   for(let i=0;i<4;i++){
     const x=.567+.016*i,s=i%2?1:-1,z=-.032-.029*i
     b.line([x,.008*s,z],[x,.091*s,z],.006,reed,.009)
     b.egg(x,.083*s,z,.01,.018,.014,reed,7)
     const y=(i-1.5)*.015
     b.line([-.135,y*1.3,.023],[.557,y,.026],.0014,bone,.0011,4)
   }
   b.finish(p,'曲项与花钿')
   // 画的是「听乐」一席。仿原作侧坐，袖口遮腕，指尖收拢在弦上。
   // 仅让手腕应拍，左手缓换把位。这里没有可考的古谱或逐指演奏示范。
   const stopped=batch()
   stopped.sweep([[.407,-.097,-.031,.026,.023],[.397,-.072,-.027,.032,.036],
     [.395,-.05,-.013,.036,.038],[.394,-.042,.008,.026,.036]],skin,9)
   stopped.thread([[.393,-.076,-.029,.019],[.42,-.026,-.045,.014],
     [.428,.011,-.04,.012],[.425,.036,-.016,.009],[.422,.038,-.008,.003]],.01,skin,7)
   for(let j=0;j<4;j++){
     const x=.365+j*.018,y=[-.012,.006,-.003,-.023][j]
     stopped.thread([[x,-.052,-.005,.012],[x-.004,-.041,.022,.011],
       [x-.007,-.029,.036,.009],[x-.009,y,.034,.008],[x-.008,y+.003,.028,.003]],.009,skin,7)
   }
   const left=stopped.finish(p,'左手按弦')
   const pluck=batch()
   pluck.sweep([[-.034,0,-.008,.03,.025],[.017,0,.004,.022,.028],
     [.054,-.004,.004,.019,.036],[.073,-.006,.001,.016,.035],[.081,-.004,-.007,.009,.026]],skin,10)
   pluck.thread([[.024,.013,.008,.018],[.053,.031,0,.015],[.079,.034,-.012,.012],
     [.108,.024,-.026,.009],[.113,.021,-.03,.003]],.012,skin,8)
   for(let j=0;j<4;j++){
     const y=.018-j*.016,x=[.12,.116,.104,.092][j]
     pluck.thread([[.058,y,.003,.011],[.078,y,-.003,.01],[x-.009,y-.002,-.015,.009],
       [x,y-.006,-.028,.008],[x-.005,y-.007,-.042,.007],[x-.01,y-.005,-.047,.003]],.009,skin,7)
   }
   const right=pluck.finish(p,'右手拨弦')
   right.position.set(-.134,-.004,.075)
   // Small, unhurried changes of grip over several beats, independent of
   // which right-hand string sounds. A bowed wrist at rest, never a vibrato.
   const change=(t,a,b)=>{
     const u=min(1,max(0,(t-a)/(b-a)))
     return u*u*(3-2*u)
   }
   clock.push(t=>{
     const {notes,period}=ShanNightMusic.phrase
     const now=t%period
     let i=notes.length-1
     while(i>0&&notes[i][0]>now)i--
     const [start,s,gain]=notes[i],next=notes[(i+1)%notes.length]
     const age=now-start,gap=next[0]-now+(i===notes.length-1?period:0)
     const move=exp(-gap*gap*86),pluck=gain*age*57*exp(-age*21)
     const course=mix(s,next[1],move)
     right.rotation.z=(course-1.5)*.071+.036-.147*pluck+.086*move*(1-move)
     right.rotation.y=.024*pluck-.043*move*(1-move)
     const shift=change(now,.31,.77)-change(now,2.1,2.62)-.6*(change(now,3.72,4.4)-change(now,5.47,6.02))
       +.8*(change(now,7.58,8.18)-change(now,10.95,11.65))
     left.position.x=-.006+.014*shift
     left.rotation.x=.05-.057*shift
   })
 }
 function* company(){
   const seats=[
     {name:'琵琶女',x:-1.95,z:-.55,yaw:.63,turn:.319,tilt:.161,woman:true,col:0xb7b278,skirt:0xe4a595,seat:.484,pose:'play'},
     {name:'韩熙载',x:1.787,z:-.684,yaw:-.931,turn:-.538,tilt:.014,col:0x524b49,seat:.599,pose:'host',lean:.044},
     {name:'朱衣客',x:1.355,z:-1.653,yaw:-.476,turn:-.667,tilt:-.017,col:0xc62928,seat:.595,pose:'lean',lean:.173},
     {name:'侧耳客',x:-1.133,z:-.88,yaw:-.675,turn:-.471,tilt:.01,col:0x735643,seat:.487,pose:'lap',lean:.099},
     {name:'回首客',x:.045,z:.537,yaw:-2.11,turn:.356,col:0x554838,seat:.482,pose:'lap',lean:.024},
     {name:'青衣侍者',x:-.672,z:-1.313,yaw:-.251,turn:-.639,woman:true,col:0x67a3aa,skirt:0xeace9b,pose:'wait',scale:.91},
     {name:'白衣侍者',x:-.383,z:-1.97,yaw:-.567,turn:-.241,woman:true,col:0xe8ce9c,skirt:0xe7c792,pose:'hold',scale:.954},
     {name:'揖手客',x:-1.027,z:-1.926,yaw:-.052,turn:.581,col:0x62574c,scale:1.044},
     {name:'执拍客',x:.216,z:-1.989,yaw:-.559,turn:-.421,col:0x675641,pose:'beat',scale:1.062},
     {name:'榻边侍者',x:2.461,z:.417,yaw:-1.374,turn:-.163,woman:true,col:0xebc79a,skirt:0xb78673,pose:'wait',scale:.955}
   ]
   for(const data of seats){
     person(data)
     yield
   }
 }

 // Each flame has a wax stem, wick, moving core and a camera-facing halo.
 // Halos never intercept taps intended for a person just behind the light.
 function lights(){
   const b=batch(),flames=[[-2.71,1.42,.42],[.93,1.097,.52],[2.89,1.53,.08],[-1.718,1.705,-1.839]]
   const veil=new T.ShaderMaterial({
     side:T.DoubleSide,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
     uniforms:{seconds:time},
     vertexShader:`
       varying vec2 p;
       void main(){
         p=uv-.5;
         vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
         center.xy+=position.xy;
         gl_Position=projectionMatrix*center;
       }`,
     fragmentShader:`
       varying vec2 p;
       uniform float seconds;
       void main(){
         float r=length(p);
         float glow=(exp(-r*9.)*.37+exp(-r*43.)*.7+exp(-r*164.)*.49)*(1.-smoothstep(.37,.5,r));
         gl_FragColor=vec4(1.,.44,.106,glow*(.98+.06*sin(16.6*seconds)+.061*sin(6.2*seconds)));
       }`
   })
   for(const [i,[x,y,z]] of flames.entries()){
     const Y=i===1?.66:0,H=y-Y-.287,r=i===1?.074:.132
     b.loft(x,Y,z,[[0,.001],[0,r],[.04,r],[.053,r*.89],[.079,.041],[.132,.018],
       [H-.102,.014],[H-.073,.039],[H-.041,.021],[H-.036,.046],[H-.014,.126],
       [H+.01,.129],[H+.017,.123],[H+.002,.111],[H,.007]],0xb87a38,15)
     for(const h of [.079,H-.076,H+.008])b.egg(x,Y+h,z,.05,.019,.05,gold,9)
     b.loft(x,y-.289,z,[[0,.038],[.233,.037],[.256,.033],[.259,.011]],0xcf3828,10)
     for(const a of signs)b.thread([[x+.026*a,y-.041,z+.024,.008],[x+.029*a,y-.068,z+.027,.006],
       [x+.021*a,y-.113-.032*a,z+.031,.004]],.006,0xff7543)
     b.line([x,y-.032,z],[x,y-.001,z],.004,ink)
     const core=batch()
     core.loft(0,0,0,[[-.01,.001],[.003,.013],[.021,.019],[.045,.011,.011,.002,.005],[.077,0,0,0,-.004]],0xffffac,8)
     const flame=core.finish(close,'烛芯',radiance)
     flame.position.set(x,y,z)
     const light=new T.Mesh(new T.PlaneGeometry(1.48,1.48),veil)
     light.name='烛晕';light.position.set(x,y+.014,z);light.userData.noTouch=true;close.add(light)
     clock.push(t=>{
       const f=sin(17.2*t+i)*.5+sin(t*4.8+1.61*i)
       flame.rotation.z=f*.16
       flame.scale.y=1+.135*f
     })
   }
   b.finish(close,'红烛与铜灯盘')
 }

 // Soft contact on three different horizontal planes. These translucent
 // ovals share a draw call and never occlude geometric picking.
 function contacts(){
   const b=batch()
   const dark=new T.ShaderMaterial({
     transparent:true,depthWrite:false,side:T.DoubleSide,
     vertexShader:`
       attribute vec3 weave;
       varying vec3 uvw;
       void main(){
         uvw=weave;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
     fragmentShader:`
       varying vec3 uvw;
       void main(){
         vec2 d=uvw.xy-.5;
         float a=max(0.,1.-dot(d,d)*4.);
         gl_FragColor=vec4(.014,.005,.008,a*a*uvw.z);
       }`
   })
   const shade=(x,y,z,w,d,a=.62)=>{
     b.grid(1,1,(s,t)=>b.point(x+(s-.5)*2*w,y+.004,z+(t-.5)*2*d,ink,1,s,t,a))
   }
   for(const [x,z,u,v] of [[-1.825,-.374,.628,.58],[-1.343,-.568,.497,.395],
     [-.239,.294,.54,.362],[-1.054,-1.856,.656,.55],[.037,-1.875,.59,.6],
     [-.678,-1.285,.371,.414],[2.442,.405,.531,.445],[-2.724,.418,.314,.279],[2.867,.11,.37,.317],
     [-2.996,-.399,.25,.472],[-2.544,-2.233,.84,.29],[-2.766,-1.313,.514,1.3],
     [1.675,-.453,.779,.601],[3.805,-.788,1.68,.779]])shade(x,0,z,u,v)
   for(const [x,z,q] of [[-1.153,-.942,-.53],[.08,.552,-2.012]]){
     for(const s of signs)for(const a of signs){
       shade(x+a*.222*cos(q)+s*.212*sin(q),0,z-a*.222*sin(q)+s*.212*cos(q),.101,.094)
     }
   }
   for(const [x,z,w,d] of [[.82,-.48,.182,1.076],[-.59,-.491,.163,.579]]){
     for(const s of signs)for(const a of signs)shade(x+a*w,0,z+s*d,.104,.097)
   }
   for(let j=0;j<5;j++){
     const z=-1.453+j*.324
     shade(.788,.666,z,.177,.19,.74);shade(.95,.666,z+.126,.081,.113,.7)
   }
   for(let j=0;j<4;j++){
     shade(-.612,.591,-.953+j*.283,.132,.131,.73)
     shade(-.476,.591,-.864+j*.283,.086,.086,.65)
   }
   shade(.928,.666,.521,.12,.101,.77);shade(.877,.666,.175,.12,.129,.88)
   shade(1.428,.554,-1.494,.708,.6,.74);shade(1.615,.554,-.556,.698,.469,.85)
   const mesh=b.finish(close,'器物投影',dark)
   mesh.renderOrder=-1;mesh.userData.noTouch=true
 }

 // Small forecourt. The axial path invites a continuous walk all the way
 // up the stone steps, past the front drapes and between the two long tables.
 function garden(){
   const b=batch(),d=batch(),glow=batch(),ground=-base+.024
   for(let i=-2;i<=2;i++){
     for(let j=0;j<6;j++)b.box(i*.887,ground-.016,7.723+j*.683,.874,.052,.674,
       (i+j)%2?0x847773:0x827776,.81+.23*rand())
   }
   for(const s of signs){
     b.box(s*2.277,ground-.012,9.445,.121,.066,4.094,0xa79181)
     for(let j=0;j<=6;j++){
       const x=s*(2.77+j*.67)
       b.box(x,.264,6.084,.086,.538,.092,0x9f4130)
       b.box(x,.545,6.084,.133,.078,.146,ink)
       b.egg(x,.601,6.084,.047,.059,.047,brass,7)
       if(j===0)continue
       b.box(x-s*.331,.312,6.084,.601,.049,.069,0xa14432)
       b.box(x-s*.331,.121,6.084,.61,.048,.066,edge)
       b.box(x-s*.331,.193,6.084,.054,.188,.069,edge)
     }
     b.box(s*4.79,.476,6.084,4.119,.084,.103,edge)
     for(const lampZ of [7.025,10.316]){
       const X=s*2.763
       b.loft(X,ground,lampZ,[[0,.34],[.06,.331],[.109,.243],[.15,.138],[.19,.094],[.399,.091],
         [.442,.151],[.491,.253],[.536,.271],[.567,.177]],0x777879,8)
       d.box(X,ground+.783,lampZ,.303,.419,.303,0xffaf50)
       glow.grid(1,1,(u,v)=>glow.point(X+3.82*(u-.5),ground+.018,lampZ+2.6*(v-.5),brass,1,u,v,.38))
       for(const s of signs)b.box(X,ground+.781+s*.124,lampZ,.34,.019,.341,edge)
       for(const a of signs)for(const k of signs)b.box(X+a*.157,ground+.786,lampZ+k*.156,.027,.465,.027,lacquer)
       b.loft(X,ground+.988,lampZ,[[0,.36],[.085,.338],[.167,.212],[.231,.083],[.324,.043],[.354,.004]],0x4f5559,8)
     }
     for(let i=0;i<8;i++){
       const z=6.95+rand()*3.6,x=s*(4+7*rand()),r=.61+.38*rand()
       b.egg(x,ground+.084,z,r,.228,.641,0x365248,7)
       for(let j=0;j<5;j++){
         const h=.28+.53*rand(),w=.098+.234*rand()
         b.egg(x+.174*j-.334,ground+h*.29,z+rand()*.317,w,h*.625,w*.88,j%2?0x537362:0x45604a,6)
         for(let k=0;k<9;k++){
           const a=tau*rand(),dx=x+.166*j-.29,Z=z+.133,dx1=dx+.48*sin(a),z1=Z+.47*cos(a)
           const H=ground+h*.5+.16*rand()
           b.patch([dx,ground+.117,Z],[dx1,H-.128,z1],[dx1+.144*sin(a),H-.15,z1+.11*cos(a)],
             [dx1+.078,H,z1],k%3?0x637344:0x47796a)
         }
       }
     }
     for(let i=0;i<13;i++){
       const x=s*(7.99+rand()*3.276),z=-4.67+rand()*11.778,h=2.047+4.51*rand(),r=.018+rand()*.028
       const q=.93*rand()-.41
       const at=v=>[x+s*q*v*v,ground+h*v,z+v*v*.59]
       b.sweep([[...at(0),r],[...at(.5),r*.89],[...at(.8),r*.76],[...at(1),r*.51]],0x608062,5)
       for(let j=0;j<7;j++){
         const level=.416+.084*j
         const p=at(level),a=j*2.43+rand()
         const end=[p[0]+.578*sin(a),p[1]+.266,p[2]+.529*cos(a)]
         b.line(p,end,.009,0x6f8750,.003,3)
         for(let k=0;k<9;k++){
           const [X,Y,Z]=blend(p,end,.27+rand()*.77)
           const az=a+(rand()-.5)*3.27,r=.19+rand()*.257,vy=.016-.289*rand()
           const x0=X+r*.42*sin(az),z0=Z+r*.42*cos(az)
           b.patch([X,Y,Z],[x0+.032,Y+.051,z0-.032],[X+r*sin(az),Y+vy,Z+r*cos(az)],
             [x0-.032,Y+.023,z0+.032],k%3?0x3e7662:0x709354,.63+rand()*.554)
         }
       }
     }
   }
   const spill=new T.ShaderMaterial({
     transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
     vertexShader:`
       attribute vec3 weave;
       varying vec3 surface;
       void main(){
         surface=weave;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
     fragmentShader:`
       varying vec3 surface;
       void main(){
         vec2 d=surface.xy-.5;
         float a=max(0.,1.-4.*dot(d,d));
         gl_FragColor=vec4(.71,.282,.054,surface.z*a*a*a);
       }`
   })
   glow.finish(close,'灯下石庭',spill).userData.noTouch=true
   b.finish(close,'庭院 · 石阶与修竹')
   d.finish(close,'庭灯',radiance)
 }

 // During approach prepare a few pieces a frame. On a direct visit
 // complete the same sequence synchronously before rendering the room.
 function* refine(){
   veranda();yield
   garden();yield
   bedroom();yield
   couch();meal();lights();contacts();yield
   yield* company()
 }
 const stages=refine()
 let ready=false
 function update(t,dt,near,camera,hush,ride,view){
   const d=root.position.distanceTo(camera.position)
   const visit=d<39
   if(!ready&&(visit||near&&d<106)){
     do{ready=stages.next().done}while(visit&&!ready)
   }
   close.visible=visit
   if(visit){
     time.value=t
     for(const f of clock)f(t)
   }
 }
 return {blocks,floor,update}
}
// 秒、弦序、力度。演绎用的节拍与手势共用场景时钟，并非古谱。
window.ShanNightMusic.phrase={period:12,notes:[
 [0,0,.85],[.39,1,.68],[.76,2,.77],[.93,3,.55],[1.31,1,.69],[1.95,0,.62],
 [2.63,2,.91],[2.77,3,.53],[2.94,2,.64],[3.12,1,.8],[3.69,0,.65],[4.06,1,.55],
 [4.48,2,.68],[4.65,1,.57],[4.81,2,.61],[4.96,3,.52],[5.16,1,.74],
 [6.05,0,.78],[6.51,1,.66],[6.9,2,.54],[7.1,3,.86],[7.28,2,.61],[7.48,1,.65],
 [8.18,1,.66],[8.52,3,.71],[8.64,2,.58],[8.76,1,.58],[8.9,0,.73],
 [9.33,1,.62],[9.84,3,.59],[10.05,2,.59],[10.3,1,.67],[10.92,0,.81]
]}
