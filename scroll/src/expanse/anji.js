// The form, not a reconstruction of an unrecorded Sui skyline. Metres,
// cf. 人和器物·核对范围. X is along the road, Z follows the water.
window.ShanAnji=(()=>{
 'use strict'
 const {min,max,abs,atan2,hypot,sin,cos,asin,PI,sqrt}=Math
 const span=37.02,rise=7.23,count=28,spring=.61
 const R=span*span/(8*rise)+rise*.5,theta=asin(span*.5/R),cy=spring+rise-R
 const deck=x=>9.36-.0045*min(26,abs(x))**2-.234*max(0,abs(x)-26)
 const half=x=>4.5+.30*min(1,(x/18.51)**2)
 const back=x=>cy+sqrt(max(0,(R+1.205)**2-x*x))
 const end=(R+1.205)*sin(theta)
 const arches=[{x:14.46,w:2.85,r:1.5,h:6.91},{x:19.65,w:3.81,r:2.3,h:5.58}]
 function build(T,root,land){
   const V=(...a)=>new T.Vector3(...a)
   let seed=605
   const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const tone=(hex,f=1)=>new T.Color(hex).multiplyScalar(f)
   const pos=[],cols=[],idx=[]
   function quad(a,b,c,d,rgb){
     const n=pos.length/3
     for(const p of [a,b,c,d]){pos.push(...p);cols.push(rgb.r,rgb.g,rgb.b)}
     idx.push(n,n+1,n+2,n,n+2,n+3)
   }
   function solid(lo,hi,color,cap=true){
     for(let k=0;k<4;k++){
       const j=(k+1)%4
       quad(lo[k],lo[j],hi[j],hi[k],color)
     }
     if(cap){quad(...lo,color);quad(...hi,color)}
   }
   const block=(x,y,z,w,h,d,c,angle=0)=>{
     const q=t=>[[-w,-h],[w,-h],[w,h],[-w,h]].map(([i,j])=>[x+.5*(i*cos(angle)-j*sin(angle)),y+.5*(i*sin(angle)+j*cos(angle)),z+t*d/2])
     solid(q(-1),q(1),c)
   }
   function flush(name,mat,cast=true){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
     g.setIndex(idx)
     g.computeVertexNormals()
     const mesh=new T.Mesh(g,mat||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
     mesh.name=name;mesh.castShadow=cast;mesh.receiveShadow=true;root.add(mesh)
     pos.length=cols.length=idx.length=0
     return mesh
   }
   // Subtle colour in the aggregate, broad water stains near the feet.
   // The seams between rings are actual faces and remain aligned on a turn.
   const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
   stone.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 blockPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n blockPos=position;')
     s.fragmentShader=`
       varying vec3 blockPos;
       float stoneHash(vec2 u){vec3 f=fract(vec3(u.xyx)*.1031);f+=dot(f,f.yzx+33.33);return fract((f.x+f.y)*f.z);}
       float limestone(vec2 u){
         vec2 i=floor(u),a=fract(u); a=a*a*(3.-2.*a);
         return mix(mix(stoneHash(i),stoneHash(i+vec2(1,0)),a.x),mix(stoneHash(i+vec2(0,1)),stoneHash(i+1.),a.x),a.y);
       }
     `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 u=vec2(blockPos.x+.535*blockPos.z,blockPos.y+.73*blockPos.z);
       float strata=limestone(u*vec2(1.84,4.32));
       float grit=limestone(u*vec2(9.8,34.5)+strata*3.);
       float hair=limestone(u*vec2(43.,143.)+strata*7.);
       diffuseColor.rgb*=.718+.31*strata+.18*grit+.086*hair;
       diffuseColor.rgb*=mix(vec3(.45,.57,.53),vec3(1.),smoothstep(.46,3.94,blockPos.y+.58*grit));
       diffuseColor.rgb+=.035*vec3(.32,.72,.68)*smoothstep(2.,7.,blockPos.y)*(1.-smoothstep(7.,9.,blockPos.y));
     `)
   }
   const ash=()=>tone([0xb1a89b,0xc4bcae,0xbab7ac,0xadafa5,0xb3a894,0xc0baa9][Math.floor(rand(0,6))],rand(.91,1.08))
   const trim=()=>tone(0xdbd4c0,rand(.82,1.03))
   const joint=tone(0x6b6255)
   const arch=(a,r,z)=>[r*sin(a),cy+r*cos(a),z]
   // The soffit is partitioned both along the arc and across its width.
   // A shadowed backing at the joints prevents light leaks from the deck.
   const pieces=41
   for(let i=0;i<pieces;i++){
     const a=theta*(2*i/pieces-1),b=a+2*theta/pieces
     const p=(u,v,t=0)=>arch(u,R+t,half((R+t)*sin(u))*v)
     for(let j=0;j<count;j++){
       const l=-1+2*j/count,r=l+2/count
       quad(p(a+.00029,l+.0015),p(b-.00029,l+.0015),p(b-.00029,r-.0015),p(a+.00029,r-.0015),ash().multiplyScalar(.70+.24*abs(l)))
     }
     quad(p(a,-1,.025),p(b,-1,.025),p(b,1,.025),p(a,1,.025),joint)
     for(const side of [-1,1]){
       const edge=(s,r,k)=>arch(s,r,side*(half(r*sin(s))+k))
       for(const [r,h,k,c] of [[R,1.03,.095,ash()],[R+1.03,.175,.153,trim()]]){
         const shape=(v,cut)=>[edge(a+cut,r,v),edge(b-cut,r,v),edge(b-cut,r+h,v),edge(a+cut,r+h,v)]
         solid(shape(-.035,0),shape(k,.00042),c)
       }
       quad(edge(a,R,.016),edge(b,R,.016),edge(b,R+1.205,.016),edge(a,R+1.205,.016),joint)
     }
     const u=a+.00001
     quad(arch(u,R+1.205,-half((R+1.205)*sin(u))),arch(b,R+1.205,-half((R+1.205)*sin(b))),
          arch(b,R+1.205,half((R+1.205)*sin(b))),arch(u,R+1.205,half((R+1.205)*sin(u))),ash())
   }
   const base=x=>x<end?back(x):back(end)
   // Open shoulders stop at the curved back of the main arch. No opaque
   // proxy spans the little arches, even when viewed through the reflection.
   for(const sign of [-1,1]){
     function facade(l,r,low){
       const n=Math.ceil((r-l)/.28)
       for(let i=0;i<n;i++){
         const a=l+(r-l)*i/n,b=l+(r-l)*(i+1)/n
         for(const v of [-1,1]){
           const point=(x,y)=>[x*sign,y,v*half(x)]
           quad(point(a,low(a)-.012),point(b,low(b)-.012),point(b,deck(b)-.17),point(a,deck(a)-.17),tone(0xb2ab99,rand(.977,1.02)))
         }
       }
     }
     let start=0
     for(const {x,w,r,h} of arches){
       const left=x-w/2,right=x+w/2
       const top=u=>h-r+sqrt(max(0,r*r-(x-u)**2))
       facade(start,left,base);facade(left,right,top)
       start=right
       const turn=asin(w*.5/r)
       for(const edge of [left,right]){
         const cap=top(edge)
         const v=half(edge)
         quad([edge*sign,base(edge),-v],[edge*sign,base(edge),v],[edge*sign,cap,v],[edge*sign,cap,-v],tone(0x827662))
       }
       const polar=(t,k,z)=>[(x+k*sin(t))*sign,h-r+k*cos(t),z]
       for(let j=0;j<15;j++){
         const a=(j/15*2-1)*turn,b=a+2*turn/15
         const at=(t,k,v,off)=>polar(t,k,v*(half(x+k*sin(t))+off))
         quad(at(a,r,-1,.09),at(b,r,-1,.09),at(b,r,1,.09),at(a,r,1,.09),tone(0x928978,rand(.82,1)))
         for(const v of [-1,1]){
           for(const [inn,out,off] of [[r,r+.57,.095],[r+.57,r+.69,.135]]){
             const arc=(t,k,e)=>at(t,k,v,e)
             const q=e=>[arc(a+.004,inn,e),arc(b-.004,inn,e),arc(b-.004,out,e),arc(a+.004,out,e)]
             solid(q(-.01),q(off),inn===r?ash():trim())
           }
         }
       }
     }
     facade(start,25.41,base)
     // Abutments sit outside the clear opening, with cutwater courses.
     block(sign*22,.65,0,6.98,1.71,9.55,joint)
     for(let j=0;j<4;j++){
       const l=18.51+.068*j,r=25.58
       block(sign*(l+r)/2,-.24+j*.44,0,r-l,.445,10.42-.20*j,ash())
     }
     for(let i=0;i<9;i++)for(const v of [-1,1]){
       const l=21.57,r=25.4,y=1.64+i*.395
       const n=i%2?4:3
       for(let j=0;j<n;j++){
         const x=l+(j+.5)*(r-l)/n
         if(y+.21>deck(x)-.18)continue
         block(x*sign,y,v*4.807,(r-l)/n-.016,.38,.074,ash())
       }
     }
     block(sign*25.43,2.92,0,.19,4.28,9.49,ash())
   }
   // Irregular blue-grey flags and the coping are sampled on one road.
   const rows=66
   for(let i=0;i<rows;i++){
     const x=(i-rows/2)*.98,u=x+.98
     const at=(x,z,drop=0)=>[x,deck(x)-drop,z*half(x)]
     quad(at(x,-1,.016),at(x,1,.016),at(u,1,.016),at(u,-1,.016),joint)
     for(let j=0;j<9;j++){
       const a=-1+(2*j+.012)/9,b=-1+(2*j+1.988)/9
       quad(at(x+.006,a),at(x+.006,b),at(u-.006,b),at(u-.006,a),ash())
     }
     if(abs(x) > 26||abs(u)>26)continue
     for(const v of [-1,1]){
       const band=(a,b,off)=>[[a,deck(a)-.28,v*(half(a)+off)],[a,deck(a)+.04,v*(half(a)+off)],[b,deck(b)+.04,v*(half(b)+off)],[b,deck(b)-.28,v*(half(b)+off)]]
       solid(band(x,u,-.21),band(x+.008,u-.008,.19),trim())
     }
   }
   const stations=22,step=50.82/stations
   for(const v of [-1,1]){
     for(let i=0;i<=stations;i++){
       const x=(i-11)*step,z=v*(half(x)-.205),y=deck(x)
       const post=(h,w,b,c)=>block(x,y+b+h/2,z,w,h,w,c)
       post(.155,.49,0,ash());post(.87,.288,.115,trim())
       post(.11,.392,.971,ash());post(.105,.332,1.08,trim());post(.105,.228,1.179,trim())
       if(i===stations)continue
       const a=x+.123,b=x+step-.123
       for(const [lo,hi,width] of [[.034,.179,.33],[.171,.782,.17],[.778,.877,.265]]){
         const q=o=>[a,b,b,a].map((k,n)=>[k,deck(k)+(n<2?lo:hi),v*(half(k)-.205+o)])
         solid(q(-width/2),q(width/2),trim())
       }
       // Raised margin around the plain field. Animal reliefs belong to
       // the museum record, not an invented copy on every reconstructed panel.
       for(const side of [-1,1])for(const level of [.239,.714]){
         const o=v*(half((a+b)/2)-.205)+side*.104
         block((a+b)/2,(deck(a)+deck(b))/2+level,o,hypot(b-a,deck(b)-deck(a))-.08,.038,.055,trim(),atan2(deck(b)-deck(a),b-a))
       }
     }
   }
   flush('洨河 · 敞肩石拱与石栏',stone)
   const people=window.ShanAnjiPeople?.(T,root,deck)
   const leaves=banks(T,root,land,{rand,tone,quad,flush})
   const blocks=[]
   for(const v of [-1,1])for(let i=-5;i<5;i++){
     const z=v*(half(5*i+2.5)-.20)
     blocks.push([i*5,i*5+5,z-.16,z+.16])
   }
   approaches(T,root,land,blocks)
   return {blocks,update(t,dt,near,camera,hush,ride,view){people?.(t,near);leaves(t,view?.span||20)},floor(x,z){
     if(abs(x)<32.25&&abs(z)<half(x))return deck(x)
   }}
 }
 // Farmsteads are distant context, not a proposal for the original
 // abutment precinct. A low fence turns with the verges on both banks.
 function approaches(T,root,land,blocks){
   const {batch,rand}=ShanBrush(T,root,3493)
   const homes=batch(),wood=0x755035,roof=0x625749
   const base=(x,z)=>land.height(x+root.position.x,z+root.position.z)
   for(const s of [-1,1]){
     for(const v of [-1,1]){
       let last
       for(let i=0;i<17;i++){
         const x=32+i*1.74,z=v*(4.28+rand(-.26,.25))-.086*s*max(0,x-36)*sin(.09*max(0,x-36))
         const y=base(x*s,z)
         const end=[s*x+rand(-.12,.12),y+rand(.81,1.14),z]
         if(i===6||i===11){last=null;continue}
         homes.branch([s*x,y-.43,z],end,.075,wood,.053,5)
         if(last){
           for(const k of [.19,.52])homes.branch([last[0],last[1]-k,last[2]],[end[0],end[1]-k,z],.047,wood,.039,5)
           blocks.push([min(last[0],end[0]),max(last[0],end[0]),min(last[2],z)-.075,max(last[2],z)+.075])
         }
         last=end
       }
     }
     for(const [u,v,w] of [[45,-10,9],[60,12,8],[55,-14,6],[66,-9,11],[39,16,7],[56,23,7],[68,19,8]]){
       const x=s*u,z=v*s,y=base(x,z),h=rand(2.67,3.21),r=y+h
       blocks.push([x-w/2,x+w/2,z-2.83,z+2.83])
       homes.box(x,r*.5-1,z,w,r+2,5.6,rand()<.5?0xc29f69:0xb18d62)
       homes.box(x,y-.13,z,w+.16,.37,5.75,0x836e52)
       for(const v of [-1,1]){
         const u=x+v*w/2
         homes.box(u,y+h/2,z,.167,h+.19,.171,wood)
         homes.box(u,r-.14,z,.164,.205,6.51,wood)
         for(const t of [-1,1])homes.box(u,y+h/2,z+t*2.79,.185,h+.15,.178,wood)
       }
       for(const t of [-1,1]){
         const e=z+t*2.843
         homes.box(x,y+1.01,e,1.28,2.19,.12,0x493728)
         for(const k of [-1,1]){
           homes.box(x+k*.666,y+1.07,e,.094,2.3,.157,wood)
           homes.box(x+k*w*.29,y+1.41,e,.78,.82,.118,0x4b3d32)
           for(let j=-1;j<=1;j++)homes.box(x+k*w*.29+.19*j,y+1.41,e+.087*t,.043,.83,.042,0x956445)
         }
         homes.box(x,r-.05,z+3.26*t,w+1.32,.161,.19,wood)
         homes.cloth(16,4,(a,b)=>[x+(a-.5)*(w+1.38),r+.13+1.68*(1-b)**1.35,z+t*3.44*b],
           roof,(a,b,i)=>1.12-.23*b+(i%2)*.12)
         homes.box(x,r-.16,e,w,.172,.151,wood)
         for(const k of [-1,1]){
           const end=x+k*w/2
           homes.cloth(4,1,(u,v)=>[end,r+(1.68*(1-u)**1.35+.14)*v,z+u*3.44*t],0x946748)
           const line=Array.from({length:5},(_,i)=>[end+k*.68,r+.097+1.68*(1-i/4)**1.35,z+t*.86*i])
           homes.cord(line,.101,wood,.091,5)
         }
       }
       homes.box(x,r+1.81,z,w+1.43,.162,.24,roof)
     }
   }
   homes.finish('洨河 · 岸上路与村舍')
 }
 function banks(T,root,land,{rand,tone,quad,flush}){
   if(typeof document==='undefined')return ()=>{}
   const ground=(x,z)=>land.height(x+root.position.x,z+root.position.z)
   const point=(a,d,h,r)=>[a[0]+cos(d)*r,a[1]+h,a[2]+sin(d)*r]
   // The stems fork before the first leaf. Fine ribbons have their own
   // bend weight so the wind never detaches them from a branch.
   function stroke(a,b,w,k,c){
     for(const d of [.25,1.82])quad(point(a,d,0,-w),point(a,d,0,w),point(b,d,0,k),point(b,d,0,-k),c)
   }
   const willow=[],bark=()=>tone(0x544834,rand(.69,1.12))
   function tree(x,z,h,near){
     const g=ground(x,z)
     if(g<.45||abs(x)>36&&abs(z)<18&&abs(x)<63)return
     let base=[x,g-.91,z],dir=rand(0,6.28)
     const trunk=point(base,dir,h*.34,h*.067)
     stroke(base,trunk,h*.039,h*.019,bark())
     const crown=rand()<.5?0x718536:0x546d44
     for(let j=0;j<(near?8:5);j++){
       const a=j*2.4+dir,r=rand(.14,.36)*h
       const mid=point(trunk,a+.33,h*rand(.1,.32),r*.58)
       const end=point(mid,a,h*rand(.22,.45),r*.56)
       stroke(trunk,mid,h*.017,h*.008,bark())
       stroke(mid,end,h*.009,h*.003,bark())
       const pigment=tone(crown,rand(1.68,2.76))
       for(let k=0;k<(near?9:4);k++){
         const dir=a+2.4*k,tip=point(end,dir,rand(-.06,.129)*h,h*rand(.035,.154))
         if(near)stroke(end,tip,h*.006,h*.002,bark())
         willow.push([tip,dir,h,pigment.clone().multiplyScalar(rand(.68,1.28)),near])
       }
     }
   }
   for(const s of [-1,1]){
     for(let j=0;j<32;j++)tree(s*rand(30,69),rand(-58,-15),rand(4,12),false)
     for(let j=0;j<12;j++)tree(s*rand(36,69),rand(11,40),rand(5,11),false)
   }
   // Frame the opening asymmetrically. Keep the road and both small
   // arches unobstructed even for a low, upstream line of sight.
   for(const t of [[-26,-7,12],[-29,-12,8.4],[-26,8.6,10.3],[-34,7,7.4],[26.3,7,7.5],[28,-11,8.8],[31,-7,11.2],[24,-29,7.7],[-28,-32,10.8]])tree(...t,true)
   flush('洨河 · 两岸柳林')
   const uv=[],sway={value:0}
   for(const [b,a,h,c,near] of willow){
     const width=h*rand(.102,.208),len=h*rand(.24,.58)
     const sparse=near&&rand()<.21?1:0
     const blade=(q,v)=>{
       const p=point(b,a,len*(.043-q*q*.068-v),len*(.125*sin(v*2.64)-.12*q*q))
       return point(p,a+PI*.5,0,q*width)
     }
     const n=near?4:1
     for(let j=0;j<n;j++){
       const v=j/n,w=(j+1)/n
       quad(blade(-1,v),blade(1,v),blade(1,w),blade(-1,w),c)
       uv.push(.005+sparse*.5,1-v,.495+sparse*.5,1-v,.495+sparse*.5,1-w,.005+sparse*.5,1-w)
     }
   }
   const map=ShanBrush.willowInk(T,rand)
   const green=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,alphaTest:.175,map})
   green.onBeforeCompile=s=>{
     s.uniforms.windTime=sway
     s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       float wind=sin(windTime*1.25+position.z*.58+position.x*.35);
       transformed.x+=(1.-uv.y)*(.21*wind+.063*sin(2.36*windTime+position.y*1.16));
       transformed.z+=(1.-uv.y)*.14*wind;
     `)
   }
   const curtain=flush('洨河 · 垂柳',green,false)
   curtain.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   // Reeds follow the actual wetted edge where the channel meanders.
   for(const s of [-1,1])for(let j=0;j<275;j++){
     const z=(j%2?-1:1)*rand(5.1,42)
     let x=11
     while(x<39&&ground(x*s,z)<.04)x+=.42
     x=(x+rand(-.67,4.58))*s
     const y=ground(x,z)-.39
     const size=rand(.43,1.57),c=tone(rand()<.42?0xbfa657:0x7c8e38,rand(.78,1.25))
     for(let i=0;i<8;i++){
       const dir=i*2.4,r=rand(.07,.49)
       const p=point([x,y,z],dir,0,r)
       const tip=point(p,dir,rand(.51,1.24)*size,r)
       quad(point(p,dir+1.57,0,-.089),point(p,dir+1.57,0,.089),point(tip,dir+1.57,0,.008),tip,c)
     }
   }
   const fronds=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
   fronds.onBeforeCompile=s=>{
     s.uniforms.windTime=sway
     s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       float wind=sin(windTime*1.42+position.z*.83+position.x*.21);
       transformed.x+=.046*wind+.022*sin(2.86*windTime+position.y*1.23);
       transformed.z+=.035*wind;
     `)
   }
   const spray=flush('洨河 · 柳梢与岸草',fronds,false)
   return (t,span)=>{sway.value=t;spray.visible=span<211}
 }

 build.deck=deck
 build.span=span;build.rise=rise;build.arches=arches;build.rings=count
 return build
})()
