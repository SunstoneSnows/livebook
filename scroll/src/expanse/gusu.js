// 清 · 徐扬《姑苏繁华图》。取意于卷左约 15.4% 处的街桥。
// The two banks, roof lines and stone span are composed in the round.
// Proportions are for the imagined street, not measured survey data.
window.ShanGusu=(()=>{
 'use strict'
 const {cos,sin,min,max,abs,sqrt,pow,PI,floor,hypot}=Math
 const road=z=>1.6+3.78*pow(max(0,1-(z/9.45)**2),1.30)
 function build(T,root,land){
 const {batch,rand,any,mix}=ShanBrush(T,root,24091759)
 const both=[-1,1],blocks=[],T0={value:0}
 const masonry=batch(),slabs=batch(),tiles=batch(),frames=batch(),paper=batch(),goods=batch(),silk=batch()
 const dark=0x392726,beam=0x6d3926,wood=0x985036,bare=0xc58b52,chalk=0xf4eed8
 const pottery=[0x9c3525,0x395069,0x91633a,0x51655f,0xc8a672]
 const tile=[0x536174,0x3d4858,0x535766,0x455e71,0x4d5964]
 const lime=[0xe1d8bb,0xede6d2,0xe2dac4,0xf5e9cd,0xccc8b7]
 const silkDye=[0x9f2d20,0x226178,0x919873,0xe6b660,0xb54527,0x467c7d,0x597791,0xf3d9ae,0xb68244,0x40486b]
 const stone=[0xbeb39c,0xafa494,0xc8b99c,0xb0aca1,0xbeb7a8,0xb9b6a7]
 // Slip joints and limewash share a local weathering pass. The brickwork
 // itself follows the masonry, even on the sloping faces of the bridge.
 function finish(b,name,mode,shadow=true){
   const m=b.finish(name)
   if(!m)return
   const material=m.material=m.material.clone();m.castShadow=shadow
   material.customProgramCacheKey=()=> 'gusu-'+mode
   material.onBeforeCompile=s=>{
     s.uniforms.riverTime=T0
     s.vertexShader='varying vec3 laneP;uniform float riverTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       laneP=position;
       ${mode==='cloth'?`float sway=clamp((4.3-position.y)*.34,0.,1.);
       transformed.x+=.082*sway*sin(position.x*1.28+riverTime*1.82+position.y*2.83);
       transformed.z+=.117*sway*sin(position.x*.41+riverTime*1.13+position.y*2.59);`:''}
     `)
     s.fragmentShader=`
       varying vec3 laneP;
       float bitG(vec2 p){
         vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);
         return fract((q.x+q.y)*q.z);
       }
       float hazeG(vec2 p){
         vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
         return mix(mix(bitG(i),bitG(i+vec2(1,0)),f.x),mix(bitG(i+vec2(0,1)),bitG(i+1.),f.x),f.y);
       }
       float linesG(float u,float t){
         float w=max(.001,fwidth(u));
         return (1.-smoothstep(t,t+w,abs(fract(u)-.5)))*(1.-smoothstep(.4,.85,w));
       }
     `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 p=laneP;
       vec2 a=p.xz+vec2(.71,.23)*p.y;
       float mottled=hazeG(a*1.33),fibre=hazeG(a*37.1);
       diffuseColor.rgb*=.889+.119*mottled+.108*fibre;
       ${mode==='wall'?`
         float damp=1.-smoothstep(.11,2.13,p.y+.32*mottled);
         diffuseColor.rgb*=mix(vec3(1.),vec3(.33,.42,.36),damp);
         vec2 joint=vec2(p.x*1.09+p.z*1.11,p.y*2.51);
         joint.x+=.5*mod(floor(joint.y),2.);
         float block=bitG(floor(joint));
         diffuseColor.rgb*=.91+.17*block-.18*max(linesG(joint.x+.5,.007),linesG(joint.y+.5,.014));
         diffuseColor.rgb*=.68+.32*smoothstep(0.,2.4,abs(p.x)-1.1+4.*smoothstep(8.,12.,abs(p.z)));
       `:mode==='stone'?`
         float scuff=abs(p.x)+.41*mottled;
         diffuseColor.rgb*=.71+.25*smoothstep(0.,.6,1.-abs(scuff-1.36));
         diffuseColor.rgb*=.68+.29*smoothstep(.14,.81,hazeG(a*.51))+.14*fibre;
       `:mode==='roof'?`
         float v=p.y*6.85+fibre*.07;
         diffuseColor.rgb*=.921+.11*mottled-.26*linesG(v,.058);
       `:mode==='lime'?`
         float patina=1.-smoothstep(1.56,2.83,p.y+.41*mottled);
         diffuseColor.rgb*=.864+.096*mottled+.09*fibre-.29*patina;
       `:mode==='wood'?`
         diffuseColor.rgb*=.83+.21*hazeG(vec2(53.*(p.x+p.z),4.*p.y))+.09*fibre;
       `:''}
     `)
   }
   return m
 }
 // A pair of irregular quays and two narrow basins behind the main street.
 function landmass(l,r,a,b){
   masonry.box(.5*(l+r),.45,.5*(a+b),r-l,2.126,b-a,0x9f967f)
   slabs.box(.5*(l+r),1.516,.5*(a+b),r-l,.065,b-a,0xa99579)
 }
 landmass(-42,43,-35,-9);landmass(-11.25,11.25,9,41)
 landmass(-43,-16,9,34);landmass(16.25,42,9,34)
 for(const side of both){
   for(let i=0;i<68;i++){
     const x=-41.5+i*1.245
     if(side>0&&abs(x)>10.61&&abs(x)<16.88)continue
     slabs.box(x,1.48,side*9.17,1.238,.184,.475,any(stone))
     if(i%5===0&&abs(x)>4)slabs.box(x,1.689,side*9.23,.261,.198,.32,0x9a9081)
   }
 }
 // Barrel of the arch. The footpaths, parapets and stone ribs are built
 // from the same station function the pedestrians and camera walk on.
 const vault=z=>.18+4.31*sqrt(max(0,1-(z/4.47)**2))
 const half=2.45
 for(let i=0;i<112;i++){
   const a=18.9*i/112-9.45,b=a+18.9/112
   const y=z=>road(z)-.121,h=z=>abs(z)<4.47?vault(z):-.62
   const left=abs(a)<4.47||abs(b)<4.47
   for(const s of both){
     const x=s*half
     masonry.plane([x,h(a),a],[x,h(b),b],[x,y(b),b],[x,y(a),a],0xd5cebb)
   }
   masonry.plane([-half,y(a),a],[half,y(a),a],[half,y(b),b],[-half,y(b),b],0x897864)
   if(left)masonry.plane([-half,h(a),a],[half,h(a),a],[half,h(b),b],[-half,h(b),b],0x958777)
 }
 const vaultPoint=(side,u,k)=>[side*(half+.02),.18+(4.31+k)*sin(PI*u),(4.47+k)*cos(PI*u)]
 for(const side of both){
   for(let i=0;i<29;i++){
     const a=i/29,b=(i+.973)/29,p=(u,r)=>vaultPoint(side,u,r)
     masonry.plane(p(a,0),p(b,0),p(b,.32),p(a,.32),any(stone))
   }
   for(let i=0;i<=26;i++){
     const a=-9.45+i*18.9/26,b=a+18.9/26
     const x=side*2.31,y=road(a)
     if(i%2===0){
       slabs.box(x,y+.346,a,.253,.878,.253,0xe2dac8)
       masonry.box(x,y+.78,a,.309,.082,.31,0xbfb7a2)
       slabs.oval(x,y+.852,a,.113,.104,.113,0xd0c7b1,7)
     }
     if(i===26)continue
     for(const sign of both){
       const X=x+sign*.087
       masonry.plane([X,y-.05,a],[X,road(b)-.05,b],[X,road(b)+.58,b],[X,y+.58,a],0xded4bb)
     }
     for(const h of [.15,.61]){
       const P=z=>[x,road(z)+h,z]
       slabs.branch(P(a),P(b),h>.5?.145:.123,0xd4cbb8,undefined,8)
     }
   }
 }
 function pave(x1,x2,z1,z2,n,m,top){
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
     const l=mix(x1,x2,i/n)+.006,r=mix(x1,x2,(i+1)/n)-.006
     const a=mix(z1,z2,j/m)+.006,b=mix(z1,z2,(j+1)/m)-.006
     const ha=top(a),hb=top(b),p=(x,z,h)=>[x,h,z]
     slabs.plane(p(l,a,ha),p(l,b,hb),p(r,b,hb),p(r,a,ha),any(stone),rand(.91,1.11))
   }
 }
 pave(-2.45,2.45,-9.45,9.45,4,57,road)
 pave(-3.69,3.69,9.45,41,6,61,road)
 pave(-37,37,-15.61,-9.48,78,10,road)
 // Structure in a shop's own frame: u follows the facade and v points
 // into the street. Keep the outer roof planks and raised end tiles in 3D.
 function shop(x,z,w,d,yaw,level,style,near,porch=false){
   const C=cos(yaw),S=sin(yaw),base=1.6,plaster=any(lime),roof=any(tile)
   const pt=(u,y,v)=>[x+u*C+v*S,y,z-u*S+v*C]
   function rect(b,u,y,v,W,H,D,c){const P=pt(u,y,v);b.box(...P,W,H,D,c,yaw)}
   const rail=(b,i,j,r,c,n=5)=>b.branch(pt(...i),pt(...j),r,c,r,n)
   const hw=w*.5,H=base+2.87+(level-1)*2.64+rand(-.13,.17),D=d+.87
   rect(paper,0,(base+H)/2,-d*.60,w,H-base,d*.80,plaster)
   for(const s of both){
     rect(paper,s*(hw-.075),(base+H)*.5,-.1*d,.15,H-base,.2*d,plaster)
     rect(frames,s*(hw-.118),base+.19,-.06,.27,.48,.28,0x777269)
     if(near){
       for(const k of [0,.25,.5,.75,1])rect(frames,s*hw,base+.065+k*.16,-d*.51,.029,.12,d*.94,0x77716a)
     }
   }
   const rake=rand(.255,.374),center=-d*.5
   const eave=(u,v)=>H+.21+rake*D*.5*pow(1-v,1.32)+pow(abs(u),7)*(.104+.154*v)
   for(const l of both){
     const E=(u,v)=>pt(u*(hw+.12),eave(u,v),center+l*v*D*.5)
     const steps=near?18:8
     tiles.cloth(steps,7,(u,v)=>E(u*2-1,v),roof,(u,v)=>.78+.23*v+.12*sin(u*44),l===1)
     const edge=l===1?.36:-d-.38
     rect(frames,0,H+.094,edge,w+.19,.22,.137,beam)
     for(const s of both){
       for(let j=0;j<6;j++){
         const v=j/6,q=(j+1)/6,a=E(s,v),b=E(s,q)
         const A=pt(s*hw,H-.09,center+l*D*v*.5),B=pt(s*hw,H-.09,center+l*D*q*.5)
         paper.plane(A,a,b,B,plaster)
         tiles.branch(a,b,.088,0x6e7984,.092,5)
       }
     }
     if(near){
       const n=Math.round(w/.234)
       for(let i=0;i<=n;i++){
         const t=i/n*2-1
         tiles.cloth(4,6,(u,v)=>{
           const a=E(t,v),off=.058*cos(u*PI)
           return [a[0]+C*off,a[1]+.056*sin(PI*u)+.006,a[2]-S*off]
         },0x61717d,(u,v)=>.81+u*.26+v*.04)
         if(l>0){
           const a=E(t,1)
           tiles.branch(a,pt(t*(hw+.12),eave(t,1),edge+.164),.065,0x485164,.071,5)
           rect(frames,hw*t,H+.013+.092*pow(abs(t),7),edge-.19,.088,.094,.68,dark)
         }
       }
     }
   }
   for(let j=0;j<10;j++){
     const t=j*.2-1,r=t+.2
     tiles.branch(pt((hw+.2)*t,eave(t,0),center),pt((hw+.2)*r,eave(r,0),center),.125,0x485669,.125,6)
   }
   // Inset doors, shutters, deep eaves and timber pressure rails make
   // the lane legible even with every inscription turned off.
   const sections=max(2,Math.round(w/1.53))
   for(let j=0;j<=sections;j++){
     const u=(j/sections-.5)*(w-.25)
     rect(frames,u,(base+H)*.5,.025,.126,H-base+.06,.178,beam)
     if(j===sections)continue
     const r=(w-.25)/sections,U=u+r/2
     if(level>1){
       rect(frames,U,H-1.27,0,r,2.44,.072,0x63402d)
       rect(paper,U,H-1.12,.05,r-.133,1.53,.056,style%2?0xa69b83:0x8b8371)
       if(near){
         for(let k=1;k<6;k++)rect(frames,u+k*r/6,H-1.12,.108,.033,1.55,.038,dark)
         for(let k=-1;k<=1;k++)rect(frames,U,H-1.12+k*.49,.12,r,.035,.046,beam)
       }
     }
     if(!near||j===0&&style%3===0){
       rect(frames,U,base+1.33,0,r,2.67,.08,any([0x854d36,0x8e6042,0x4e3732]))
       rect(paper,U,base+1.71,.047,r-.26,1.06,.03,0x958871)
       if(near)for(let k=1;k<8;k++)rect(frames,u+k*r/8,base+1.71,.08,.028,1.11,.053,dark)
     }
   }
   rect(frames,0,H-.12,.16,w,.24,.18,dark)
   rect(frames,0,base+2.63,.067,w,.247,.26,beam)
   if(!near)return
   rect(frames,0,base+1.32,-d*.19,w-.17,2.63,.121,0x3f2c28)
   rect(frames,0,base+.89,-.46,w-.24,.089,.76,0xbd824b)
   rect(frames,0,base+.414,-.46,w-.27,.816,.61,0x78503b)
   for(let k=0;k<3;k++)rect(frames,0,base+.72*k+.12,-.147,w-.22,.09,.115,0x40251d)
   // Recess the shelves behind the counter. Their small wares share
   // a foot, shoulder and hollow mouth, with a visible rim in raking light.
   const levels=[base+1.52,base+2.035]
   for(const y of levels)rect(frames,0,y-.035,-d*.145,w-.25,.07,.338,wood)
   function jar(u,y,v,h,r,c,lip){
     const [X,,Z]=pt(u,y,v)
     const shape=[[0,.62],[.075,.68],[.11,.66],[.38,.97],[.59,1],[.78,.86],[.9,lip],[.98,lip],[1,lip+.05],[1,lip-.09],[.91,lip-.1]]
     goods.rings(shape.map(([q,k])=>[X,y+h*q,Z,r*k]),c,10)
     goods.rings([[X,y+h*.92,Z,r*lip],[X,y+h*.9,Z,0]],0x38281e,10)
   }
   const weaver=style===1||style===4
   for(const [i,y] of levels.entries()){
     for(let j=0;j<sections;j++){
       if((i+j+style)%4===0||!j&&style%3===0)continue
       const u=((j+.5)/sections-.5)*(w-.25),v=-d*.145
       if(weaver){
         for(let k=0;k<3;k++)rect(goods,u-.041*k,y+.052+k*.106,v,.94-k*.13,.102,.298,silkDye[(i*3+j+k)%10])
       }else for(const k of [-1,0,1]){
         jar(u+k*.306,y,v,.318-.046*abs(k),.11,pottery[(style+2*i+j)%5],i?.26:.58)
       }
     }
   }
   for(let j=0;j<floor(w/.424);j++){
     const u=-hw+.29+j*.414
     if(style===1||style===4){
       const v=rand(.18,.52)
       const tone=any(silkDye),folds=max(2,floor(v/.09))
       for(let k=0;k<folds;k++)rect(goods,u,base+.936+.088*k,-.394,.364,.086,.596,k===1?0xebe0b7:tone)
       rect(goods,u,base+.905+.088*folds,-.394,.047,.01,.598,0x71432c)
     }else{
       const h=rand(.151,.42)
       jar(u,base+.9345,-.376,h,.122,any(pottery),j%2?.32:.68)
     }
   }
   // A shaded strip under the eaves, no conjectural shop names.
   if(style%3!==0){
     const k=style===2?.89:.49
     for(const s of both){
       const u=s*(hw-.18)
       rail(frames,[u,base+2.58,.07],[u,base+2.31,k+.29],.043,wood)
     }
     const tone=style===1?0x465869:style===2?0xcc9772:0x8c6344
     paper.cloth(10,4,(u,v)=>pt((u-.5)*(w-.07),base+2.647-.267*v-.077*sin(PI*u),.14+v*(k+.14)),tone,(u,v)=>.94+.137*cos(u*38))
     for(let j=0;j<6;j++)rect(paper,(j-2.5)*w/6,base+2.242,k+.28,w/6-.014,.184,.034,tone)
   }
   if(style===4){
     const u=-hw+.35
     const a=pt(u,base+2.27,1.12)
     rail(frames,[u,base+2.63,0],[u,base+2.65,1.15],.038,wood)
     const turn=0xc43c21
     for(let j=0;j<5;j++)goods.oval(a[0],a[1]-.184*j,a[2],.158,.149,.158,turn,9)
     goods.branch([a[0],base+2.65,a[2]],[a[0],a[1]-1.122,a[2]],.018,bare)
   }
   if(porch){
     rect(frames,0,base+3.39,1.16,w,.064,.068,wood)
     for(const s of both)rect(frames,s*(hw-.11),base+1.7,1.16,.084,3.42,.09,beam)
     for(let j=0;j<10;j++){
       const d=rand(1.49,2.79),k=rand(-.34,.2)
       silk.cloth(3,12,(u,v)=>pt((j-4.5)*.492+.242*u+.28*v*v,base+3.42-d*v+.073*u,1.163+k*v+.68*v*v+.11*sin(v*7+u*3)),silkDye[j],(u,v)=>.89+.19*sin(4*u+v*6))
     }
   }
 }
 // Keep the buildings along the nearer street low. A narrow opening
 // between two roofs gives the street one more glimpse of the water.
 for(const s of both){
   let z=10.78
   const widths=s<0?[5.15,5.68,4.91,6.07,5.42]:[6.44,5.7,4.86,5.56,5.23]
   for(const [i,w] of widths.entries()){
     const d=rand(4.6,5.59)
     const face=3.59+rand(0,.23)
     shop(s*face,z+w/2,w,d,-s*PI/2,(s===-1&&i===3)?2:1,(i+(s>0?2:0))%5,true)
     blocks.push(s<0?[-face-d,-face+.12,z,z+w]:[face-.12,face+d,z,z+w])
     z+=w+(i===1?1.18:.11)
   }
 }
 // Across the river the open bays face the approaching eye. The upper
 // picture shows cloth and a covered boat in front of a second roofline.
 for(let i=-6;i<=6;i++){
   const x=i*6.44
   shop(x,-15.48-(abs(i)>2?rand(0,1.26):0),6.32,rand(4.35,5.12),0,i%4===1||i===-4?2:1,abs(i+5)%5,abs(i)<5,i===-2)
 }
 blocks.push([-42,42,-20.8,-15.28])
 for(let i=-6;i<=5;i++)shop(i*6.67+1.9,-23.4,6.52,rand(4.44,6.31),0,rand()<.83?2:1,0,false)
 for(const s of both){
   for(let i=0;i<4;i++){
     const x=s*(19.4+6.15*i),width=6.03
     if(s<0||i>1)shop(x,12.91,width,5.41,PI,s<0&&i===2?2:1,2,false)
     if(s<0||i>1)shop(x,24.46,width,5.43,PI,s<0?2:1,3,false)
   }
   blocks.push([s<0?-42:28,s<0?-16:42,12.7,30])
   for(const dz of [-1,1])blocks.push([s<0?-2.58:2.13,s<0?-2.13:2.58,dz<0?-9.45:0,dz<0?0:9.45])
 }
 // Low baskets, bound crates, a few bolts of cloth in the stalls.
 function basket(x,z,r,h,v){
   const y=1.6
   goods.rings([[x,y,z,r*.72,r*.72],[x,y+h,z,r,r],[x,y+h+.025,z,r*.94,r*.94],[x,y+h*.82,z,r*.81,r*.81]],0xaf7b44,10)
   for(let j=0;j<4;j++){
     const k=.24*j+.17,R=r*(.74+k*.29)
     goods.rings([[x,y+h*k,z,R,R],[x,y+h*k+.021,z,R,R]],0x6e4626,10)
   }
   for(let j=0;j<12;j++){
     const a=rand(0,2*PI),k=sqrt(rand())*r*.73
     goods.oval(x+cos(a)*k,y+h+r*.35-k*.32,z+sin(a)*k,r*.215,r*.191,r*.215,v,6)
   }
 }
 for(const [x,z] of [[-3.04,13.32],[3.22,21.9],[-3.01,25.2],[8.52,-14.21],[-6.87,-14.11],[3.15,31]]){
   basket(x,z,.293,.398,0xb25926);basket(x,z+.61,.245,.29,0x8d9547)
 }
 // A low crossing before the eastern bend. The open passage through it
 // keeps the last bend of the channel in shadow, beyond the moorings.
 const arcade=z=>1.86+2.86*max(0,cos(z*PI/29))**1.41
 for(let j=0;j<52;j++){
   const a=-14.56+j*.56,b=a+.56
   const P=(x,z)=>[50+x,arcade(z),z-4.6]
   masonry.plane(P(-1.5,a),P(1.5,a),P(1.5,b),P(-1.5,b),0xbdb4a2)
   const pit=z=>-.54+4.6*sqrt(max(0,1-(z/6.4)**2))
   for(const s of both){
     const X=s*1.5
     masonry.plane(P(X,a),P(X,b),[50+X,pit(b),b-4.6],[50+X,pit(a),a-4.6],0xd1c5ae)
     if(j%4===0){
       slabs.box(50+X,arcade(a)+.36,a-4.6,.19,.83,.19,0xb2aa99)
       slabs.branch([50+X,arcade(a)+.64,a-4.6],[50+X,arcade(a+2.24)+.64,a-2.36],.099,0xccbea6)
     }
   }
 }
 // Ragged rooflines recede into the gardens beyond the main street.
 for(const s of both){
   for(let j=0;j<6;j++){
     const x=s*(4.6+j*7.28)
     shop(x,-30.94+rand(-.58,.58),7.12,4.48,0,rand()>.45?2:1,2,false)
   }
   for(let j=0;j<3;j++){
     const x=s*(45.7+j*6.04)
     shop(x,s===1?-18.5-j*1.87:-13.2,5.84,5.65,0,1+(j===1),2,false)
     shop(x,s===1?14.3+j*.36:16.4+1.32*j,5.67,6.29,PI,1+(j===2),2,false)
     for(const dz of both){
       const z=dz===1?(s===1?17.3+j*.36:19.4+1.32*j):(s===1?-21.5-j*1.87:-16.2)
       masonry.box(x,.53,z,5.99,2.127,7.34,0xbaaf92)
     }
   }
 }
 shop(21.37,14.31,8.74,5.42,PI,2,1,false)
 shop(21.69,25,9.02,5.71,PI,1,2,false)
 blocks.push([16.95,26.3,14,31])
 // The boats pass the lower steps when the level is low.
 for(const s of both)for(let j=0;j<8;j++){
   const x=s<0?-21.7:19.2
   masonry.box(x,1.421-j*.19,s*(8.81-j*.3),3.69,.33,.325,0x918b77)
 }
 // A brush of short leaflets on overlapping, differently tilted twigs.
 // Keep the crowns transparent enough to see the white gables through.
 const twigs=batch(),leaves=batch(),pendants=batch(),uv=[],tips=[]
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=384
 const ctx=sheet.getContext('2d')
 ctx.translate(192,383);ctx.scale(.66,.88);ctx.translate(-192,-383)
 ctx.lineCap='round'
 function spray(x,y,r,l,depth){
   const X=x+sin(r)*l,Y=y-cos(r)*l
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+X)*.5+5,(y+Y)*.5,X,Y)
   ctx.lineWidth=depth*1.07+.65;ctx.strokeStyle='#858060';ctx.stroke()
   if(depth>0){
     for(const a of [-1,0,1])spray(X,Y,r*.83+a*rand(.27,.95),l*rand(.58,.84),depth-1)
   }else for(let i=0;i<13;i++){
     const m=rand(.57,1)
     ctx.fillStyle='rgb('+[247*m,255*m,217*m].map(Math.round)+')'
     ctx.beginPath();ctx.ellipse(X+rand(-39,39),Y+rand(-34,34),rand(5,15),rand(2,7),rand(-1.37,1.22),0,PI*2);ctx.fill()
   }
 }
 for(let i=-2;i<=2;i++)spray(192,381,i*.41,91,3)
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace
 function tree(x,z,h,drape=false){
   const P=[x,-.17,z],kink=[x+rand(-.65,.49),1.6+h*.18,z+rand(-.43,.56)]
   const fork=[kink[0]+rand(-.45,.59),h*.4+1.52,kink[2]+rand(-.58,.73)]
   twigs.branch(P,kink,h*.034,0x453930,h*.021,8)
   twigs.branch(kink,fork,h*.022,0x4f4637,h*.017,7)
   const hue=any([0x476d5d,0x55785d,0x4d725c,0x8e995e,0x516f68,0x5a704a])
   for(let i=0;i<10;i++){
     const a=i*2.39+rand(-.26,.2),r=rand(.09,.46)*h
     const b=[fork[0]+cos(a)*r*.51,fork[1]+h*rand(.08,.25),fork[2]+sin(a)*r*.51]
     const c=[fork[0]+cos(a)*r,b[1]+h*.22-r*.35,fork[2]+sin(a)*r]
     twigs.branch(i%3?fork:kink,b,h*.013,0x413b32,h*.008)
     twigs.branch(b,c,h*.0084,0x46392f,h*.004)
     for(let j=0;j<6;j++){
       const l=a+j*2.394,k=h*rand(.225,.357),A=cos(l),B=sin(l)
       const point=(u,v)=>[c[0]+k*(A*u-B*.6*v),c[1]+k*(v*(j%2?.57:1.15)-.17),c[2]+k*(B*u+A*.67*v)]
       leaves.plane(point(-.97,0),point(.97,0),point(.97,1),point(-.97,1),j<5?hue:0x9ba463,rand(.82,1.47))
       uv.push(0,0,1,0,1,1,0,1)
       if(drape){
         const len=h*rand(.32,.65),width=h*rand(.112,.21)
         const p=(u,v)=>[c[0]+width*A*u-.45*B*v,c[1]+.12-len*v,c[2]+width*B*u+.53*A*v]
         pendants.plane(p(-1,0),p(1,0),p(1,1),p(-1,1),0xbad697,rand(.72,1.05))
         tips.push(.005,1,.495,1,.495,0,.005,0)
       }
     }
   }
 }
 for(const [x,z,h,drape] of [[-9.1,10,6.45,1],[-10,25,7.4],[10,24,6],[9.41,36.31,7.65],[-16.94,22,8.88],[-24,9.84,6.91,1],[-33,10,8.6],[-29,21,8],[17,21,6.74],[32,20,7.3],[-31,-13,8.6],[25,-12,7.98,1],[14,-22,10.8],[-4,-22.3,8.9],[-18,-21.8,11],[-32,-32,12.5],[4,-32,11.7],[20,-31,10],[37,-32,9.7],[17.63,10.85,7.83,1],[-38,-10.6,6.6,1],[38,10.83,8.7,1],[-18,11.45,4.45],[36,-12,8.5]])tree(x,z,h,drape)
 for(let j=0;j<18;j++)tree(-50+j*5.74,rand(-36,-31),rand(8,15))
 for(const s of both){
   for(let j=0;j<10;j++)tree(s*rand(41.5,62),rand(21.4,36),rand(4,10))
   for(let j=0;j<8;j++)tree(s*rand(45,56),rand(-27,-15.8),rand(6,11))
   // Keep roots outside the small channels and on the willow spits.
   for(let j=0;j<9;j++)tree(s*rand(20.5,41),rand(31.5,38.5),rand(4,9))
   for(let j=0;j<8;j++)tree(s*rand(46,57),rand(11,15),rand(4.2,8),j%3===1)
 }
 for(let j=0;j<11;j++)tree(rand(59,66),rand(-2,10),rand(5,11))
 // The street ends at a landing, not the edge of the stone mesh. The
 // inner creek reaches the lake on the west side of the steps.
 const steps=9,tread=.47,drop=.174
 for(let j=0;j<steps;j++){
   const z=41+(j+.5)*tread
   const y=1.6-drop*(j+1)
   for(const side of both){
     masonry.box(side*1.44,y-.91,z,2.88,1.82,tread,any(stone))
     slabs.box(side*3.04,y-.82,z,.34,2.1,tread,0x9a9988)
   }
 }
 for(const x of [-3.4,3.4]){
   for(const z of [41.45,44.67])frames.branch([x,-2.3,z],[x,1.87-(z-41)*.27,z],.143,beam,.114,7)
 }
 // A short bamboo awning over a ferry tied across the landing.
 const bow=(u,y,v)=>[u-1.3,y,47.09+v-u*.12]
 const gunwale=u=>.48+.33*u**4
 for(const side of both){
   frames.cloth(16,3,(s,t)=>{
     const u=2*s-1
     return bow(4.53*u,gunwale(u)-.89*t,side*1.06*(1-.87*u**4)*(.98-t*.32))
   },dark)
   const x=side*3.4
   frames.branch([x,.98,44.66],bow(side>0?4.42:-2.1,.55,-.49),.036,bare,.036,4)
   for(let i=0;i<16;i++){
     const edge=u=>bow(4.53*u,gunwale(u),side*1.06*(1-.87*u**4))
     frames.branch(edge(.125*i-1),edge(.125*i-.875),.054,bare,.054,4)
   }
 }
 frames.cloth(16,1,(s,t)=>{
   const u=2*s-1
   return bow(4.53*u,gunwale(u)-.044,1.027*(1-.87*u**4)*(2*t-1))
 },wood)
 const canopy=(u,v,r)=>bow((u-2.5)*.916,.436+1.11*r*sin(PI*v),.99*r*cos(PI*v))
 for(let j=0;j<5;j++){
   frames.cloth(2,8,(u,v)=>canopy(j+u,v,1),j%2?0x76674e:0x928058)
   for(let k=0;k<8;k++)frames.branch(canopy(j,k/8,1.02),canopy(j,(k+1)/8,1.02),.035,beam,.035,4)
 }
 for(const x of [-3,3])frames.box(...bow(x,.485,0),.43,.096,1.76,bare,.12)
 frames.branch(bow(3.5,.66,.42),bow(5.15,.064,2.36),.043,wood,.089)
 // Unequal clusters reveal the steps and leave the main canal open.
 // The far banks share the hill mesh with the rest of the handscroll.
 const soil=(x,z)=>land.ground(root.position.x+x,root.position.z+z)
 for(const [x,z,h] of [[-57,33,5.1],[-43,40,7],[-38,41,5.1],[-31,45,6.1],
     [-27,48,3.6],[-23,40,8.9],[-18.5,36,4.2],[-8,41,7.9],[7.8,43,6.1],
     [15,39,7.6],[22,43,5.7],[29,38,9.8],[42,43,6.2],[49,39,8.1]]){
   if(soil(x,z)>.15)tree(x,z,h,x<12)
 }
 for(let j=0;j<255;j++){
   const x=rand(-69,53),z=rand(34.7,55),y=soil(x,z)
   if(y<-.32||y>3||abs(x)<5.4||abs(x)<11.6&&z<41)continue
   const r=rand(.17,.87),wet=y<.36
   if(wet)masonry.oval(x,y-.05,z,1.39*r,r*rand(.34,.71),r,0x857d67,5,rand(-.37,.21))
   const hue=any([0x757d38,0x466451,0x767f52,0x677c58])
   for(let i=0;i<12;i++){
     const a=x+rand(-1.8,1.8),b=z+rand(-.83,.96),h=r*rand(.47,wet?1.4:2.2)
     const base=soil(a,b)-.12,w=h*rand(.29,.81),dx=rand(-.21,.49)
     if(base<-.48)continue
     leaves.plane([a-w,base,b],[a+w,base,b],[a+w+dx,base+h,b-.43],[a-w+dx,base+h,b+.49],hue,rand(.74,1.51))
     uv.push(0,0,1,0,1,1,0,1)
   }
 }
 function foliage(b,name,map,coords,hang){
   const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map,alphaTest:.226})
   const mesh=b.finish(name,root,material)
   mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
   mesh.castShadow=mesh.receiveShadow=true
   material.onBeforeCompile=s=>{
     s.uniforms.riverTime=T0
     s.vertexShader='uniform float riverTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       float k=${hang?'(1.-uv.y)*.19':'uv.y*.072'};
       transformed.x+=k*sin(riverTime*1.37+position.x*.81+position.y*.53);
       transformed.z+=k*sin(riverTime+position.y*.68+position.z*.53);`)
   }
   material.customProgramCacheKey=()=>hang?'skirt':'spray'
 }
 foliage(leaves,'姑苏 · 林梢',map,uv,false)
 foliage(pendants,'姑苏 · 柳帘',ShanBrush.willowInk(T,rand),tips,true)
 twigs.finish('姑苏 · 树下歇脚')
 finish(masonry,'姑苏 · 水门石岸','wall')
 finish(slabs,'姑苏 · 过桥石面','stone')
 finish(frames,'姑苏 · 梁枋门扇','wood')
 finish(paper,'姑苏 · 粉墙与铺面','lime')
 finish(tiles,'姑苏 · 瓦垄','roof')
 const wares=finish(goods,'姑苏 · 街头百物','stall')
 finish(silk,'姑苏 · 风前挂彩','cloth')
 const crowd=window.ShanGusuPeople?.(T,root,land,road)
 const boats=window.ShanGusuBoats?.(T,root,land)
 return {blocks,
   floor(x,z){
     if(abs(z)<9.45&&abs(x)<=2.48)return road(z)
     if(z>41&&z<41+steps*tread&&abs(x)<2.88)return 1.6-drop*(1+floor((z-41)/tread))
     if(z>=9&&z<=41&&(abs(x)<11.25||abs(x)>16.25&&abs(x)<42&&z<=34))return 1.60
     if(z<=-9&&z>=-35&&abs(x)<42)return 1.60
   },
   update(t,dt,near,camera,hush,ride,view){
     T0.value=t
     wares.visible=view.span<104
     crowd?.(t,view.span,camera?.position);boats?.(t,view.span)
   }}
 }
 build.road=road
 return build
})()
