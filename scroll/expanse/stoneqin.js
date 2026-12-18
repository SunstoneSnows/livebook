// 伯牙鼓琴图 · the figures are posed in metres, looking out of the silk (+Z).
// The painting gives us the principal view. Backs, folds hidden by rock,
// and the depth of the negative space are interpretations for a walk round.
window.ShanStoneQin=function ShanStoneQin(T,root){
 'use strict'
 const {PI,sin,cos,sqrt,exp,hypot,min,max,abs,pow,floor}=Math,tau=2*PI
 const sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t,sat=x=>min(1,max(0,x))
 const smooth=(a,b,t)=>{let x=sat((t-a)/(b-a));return x*x*(3-2*x)}
 const bell=(x,y=0)=>exp(-x*x-y*y)
 const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]],off=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z]
 const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],mul=(p,s)=>[p[0]*s,p[1]*s,p[2]*s]
 const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],unit=p=>mul(p,1/(sqrt(dot(p,p))||1))
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
 const per=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
 const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 function at(arr,t){
   let u=sat(t)*(arr.length-1),i=min(arr.length-2,floor(u))
   u-=i
   const b=arr[i],c=arr[i+1],a=arr[i-1]||b,d=arr[i+2]||c
   return b.map((v,j)=>v+.5*u*(c[j]-a[j]+u*(2*a[j]-5*v+4*c[j]-d[j]+u*(-a[j]+3*v-3*c[j]+d[j]))))
 }
 let seed=314253
 const rnd=(a,b)=>mix(a,b,(seed=(seed*1664525+1013904223)>>>0)/4294967296)
 const group=(parent,name,x=0,y=0,z=0,yaw=0,access)=>{
   const g=new T.Group();g.name=name;g.position.set(x,y,z);g.rotation.y=yaw
   if(access)g.userData.access=access
   parent.add(g);return g
 }
 const ink=0x2e2926,lightInk=0x615347,shadow=0x847462,hair=0x362e29,
  white=0xf5e9d1,silk=0xe8d8bb,linen=0xd4c3a9,reed=0xbba889,pale=0xeedec5,
  hem=0x554b42,dark=0x3d3935,cream=0xf9e9c8,skin=0xe8bd96,hand=0xe7b991,
  red=0x9f4b36,copper=0xa17b4c,amber=0xc79858
 root.userData.access='qinRock'
 const detail=group(root,'绢上五人'),far=group(root,'远望')
 const people=group(detail,'人物与几席')
 const motion=[]
 // Unequal, tapered strokes reinforce the seams. A thin grazing-angle wash
 // gives the other contours a mobile edge without duplicating their geometry.
 const ground=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 ground.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 silkPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n silkPoint=position;')
   s.fragmentShader='varying vec3 silkPoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=silkPoint;
      vec2 st=vec2(p.x+.44*p.z,p.y-.17*p.z);
      float flow=sin(36.*st.y+cos(27.*st.x))*.023+.015*cos(77.*st.x+st.y*24.);
      vec2 thread=(st+.0013*sin(53.*st.yx))*1980.;
      vec2 fiber=cos(thread)*(1.-smoothstep(vec2(.29),vec2(1.69),fwidth(thread)));
      float eye=abs(dot(normal,normalize(vViewPosition)));
      float contour=1.-smoothstep(.014,.13+clamp(fwidth(eye)*.33,0.,.114),eye);
      outgoingLight=mix(diffuseColor.rgb,outgoingLight,.61)*(1.+flow+.068*fiber.x+.043*fiber.y-.51*contour);
      #include <opaque_fragment>
   `)
 }
 const tint=new Map()
 function layer(){
   const pos=[],idx=[],colors=[]
   function point(p,c,k=1){
     pos.push(p[0],p[1],p[2])
     if(!tint.has(c))tint.set(c,new T.Color(c))
     const rgb=tint.get(c)
     colors.push(rgb.r*k,rgb.g*k,rgb.b*k)
   }
   function patch(rows,cols,fn,c,k=1){
     let a=pos.length/3
     for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++,a++){
       const r=fn(j/rows,i/cols,j,i)
       point(r,r[3]??c,(r[4]??1)*k)
       if(i&&j)idx.push(a-cols-2,a-cols-1,a,a-cols-2,a,a-1)
     }
   }
   function bead(p,w,h,d,c,n=10,m=6,k=1){
     patch(m,n,(t,u)=>{
       const v=PI*(t-.5),a=tau*u
       return [...off(p,w*cos(v)*sin(a),h*sin(v),d*cos(v)*cos(a)),c,k*(.72+.28*t)]
     })
   }
   function lathe(p,rows,c,n=16,skew=0){
     patch(rows.length-1,n,(t,u,i)=>{
       const [y,w,d=w,k=1,x=0,z=0]=rows[i],a=tau*u
       return [...off(p,w*sin(a)+x+skew*y,y,d*cos(a)+z),c,k]
     })
   }
   // Parallel transport avoids a rotation where a lock of hair turns a corner.
   function rail(path,rad,c,n=5,m=0,flatten=1){
     if(!m)m=typeof path==='function'?12:(path.length===2?1:(path.length-1)*3)
     const ps=per(m,typeof path==='function'?path:t=>at(path,t))
     let side
     const rings=ps.map((p,i)=>{
       const tangent=unit(sub(ps[min(m,i+1)],ps[max(i-1,0)]))
       if(!side)side=abs(tangent[0])>.84?[0,1,0]:[1,0,0]
       const b=unit(cross(tangent,side))
       side=cross(b,tangent)
       const r=typeof rad==='function'?rad(i/m):(p.length===4?p[3]:rad)
       return [p,mul(side,r),mul(b,r*flatten)]
     })
     patch(m,n,(u,v,i)=>{
       const [p,a,b]=rings[i],d=tau*v
       return add(p,add(mul(a,cos(d)),mul(b,sin(d))))
     },c)
   }
   function pen(path,w=.0016,c=lightInk,m=0){
     rail(path,t=>w*(.075+.925*pow(max(0,sin(PI*t)),.52))*(1+.09*sin(11*t)),c,3,m?max(4,Math.ceil(m*.8)):0)
   }
   function finish(node,name,mat=ground,cast=true){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     g.setIndex(idx);g.computeVertexNormals()
     const mesh=new T.Mesh(g,mat)
     mesh.name=name;mesh.castShadow=mesh.receiveShadow=cast
     node.add(mesh);return mesh
   }
   return {patch,bead,lathe,rail,pen,finish,pos}
 }
 const zero=[0,0,0]
 // Sitting axis and endpoints are present before any detailed geometry.
 const A=.628,BX=-1.29,BZ=-.132,Zx=.972,Zz=.425
 const instrument=group(detail,'膝上七弦',BX,0,BZ,A,'playBoya')
 const plane=(x,y,z)=>[BX+x*cos(A)+z*sin(A),y,BZ-x*sin(A)+z*cos(A)]
 const X=.224,Z=.394,top=.69,bridge=X-.518,tail=X+.595
 const arch=z=>.92*(z-Z)**2
 const wires=Array.from({length:7},(_,i)=>{
   const z1=Z+.057*(1-i/3),z2=Z+.041*(1-i/3)
   return {a:[tail,top+.004-arch(z2),z2],b:[bridge,top+.014-arch(z1),z1],r:.00104-.000071*i,notes:[],stop:0}
 })
 const strings=wires.map(({a,b})=>[plane(...a),plane(...b)])
 let time=0,free=0,reserved=false,sound=null,cord=null
 const segments=120 // sample every natural harmonic node at a hui
 function pluck(i,amplitude=1,u=.85,multiple=1){
   const v=wires[i];if(!v)return
   v.notes.length=0
   v.multiple=multiple
   v.notes.push({amp:min(1.23,max(.03,amplitude)),u:sat(u),at:time})
 }
 function press(i,u){if(wires[i])wires[i].stop=u==null?0:min(.98,max(.005,u))}
 function practice(on=true){reserved=!!on}
 function damp(i){wires.forEach((w,j)=>{if(i==null||i===j){w.notes.length=0;w.stop=0}})}
 function qin(){
   const b=layer(),lacquer=0x382522,blood=0x692e21,jade=0xf7ebc6
   const profile=[[-.612,.097],[-.603,.104],[-.514,.105],[-.459,.104],[-.436,.101],[-.411,.086],[-.399,.075],[-.362,.075],[-.329,.086],[-.306,.098],[-.29,.1],[.172,.092],[.257,.089],[.292,.082],[.324,.069],[.36,.065],[.406,.068],[.485,.074],[.56,.07],[.598,.067],[.611,.059]]
   function shape(t){
     const i=min(profile.length-2,floor(t*(profile.length-1))),a=profile[i],d=profile[i+1],u=t*(profile.length-1)-i
     return [X+mix(a[0],d[0],u),mix(a[1],d[1],smooth(0,1,u))]
   }
   const body=(t,u,s=.0001)=>{
     const [x,r]=shape(t),z=(2*u-1)*r
     return [x,top-arch(Z+z)+s,Z+z]
   }
   b.patch(80,16,(t,u)=>[...body(t,u),lacquer,.88+.22*cos(u*8)+.063*sin(u*72+2*sin(23*t))])
   b.patch(40,4,(t,u)=>body(t,u,-.056+arch(body(t,u)[2])),dark)
   for(const s of sides){
     const edge=(t,u)=>{const [x,r]=shape(t);return [x,mix(top-.056,top-arch(Z+r),u),Z+s*(r+.0028*sin(PI*u))]}
     b.patch(80,4,(t,u)=>[...edge(t,u),u<.34?blood:lacquer,.62+.5*u])
     b.rail(t=>edge(t,.28),.0012,copper,5,70)
     b.rail(t=>edge(t,.971),.0016,0x86513c,4,70)
     b.patch(4,16,(u,v)=>{const p=body((s+1)/2,v);p[1]=mix(top-.056,p[1],u);return p},lacquer)
     b.bead([X+.343,top-.062,Z+s*.043],.013,.012,.011,ink)
     b.lathe([X+.34,top-.083,Z+s*.043],[[0,.008],[.014,.008],[.02,.014]],ink,9)
   }
   for(const [x,h,w] of [[bridge,.013,.087],[tail,.0034,.061]]){
     b.patch(12,16,(u,v)=>{
       const z=Z+w*(2*v-1)
       return [x+.0065*sin(tau*u),top-arch(z)+h*cos(tau*u),z]
     },ink)
   }
   const marks=layer()
   for(const [i,t] of [1/8,1/6,.2,.25,1/3,.4,.5,.6,2/3,.75,.8,5/6,7/8].entries()){
     const x=mix(bridge,tail,t),z=Z+mix(.079,.057,t),r=i===6?.006:.0043
     marks.bead([x,top-arch(z)+.00051,z],r,.0014,r,jade,12,4,1.34)
   }
   marks.finish(instrument,'十三徽',ground,false)
   for(const [i,w] of wires.entries()){
     const {a,b:end,r}=w,z=end[2],peg=X-.551
     b.rail([end,[peg,top-arch(z)+.004,z],[peg-.003,top-.008,z]],r,amber,5,7)
     b.rail([a,[X+.611,top-arch(a[2]),a[2]],[X+.613,top-.054,a[2]],[X+.59,top-.057,a[2]],[X+.34,top-.067,Z+(i<4?.045:-.045)]],r,reed,5,13)
     b.lathe([peg,top-.115,z],[[0,0],[.003,.006],[.009,.0065],[.027,.005],[.034,.006],[.04,.003],[.067,.002]],0x692f20,9)
     b.bead([peg,top-.108,z],.0067,.0017,.0067,amber,8,4)
   }
   b.finish(instrument,'琴胎、雁足与轸')
   const c=layer()
   for(const w of wires)c.rail([w.a,w.b],w.r,jade,5,segments)
   cord=c.finish(instrument,'七弦',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),false)
   cord.geometry.computeBoundingSphere()
   cord.geometry.boundingSphere.radius+=.02
 }
 function vibration(camera){
   if(!cord)return
   const p=cord.geometry.attributes.position,eye=camera?.position
   const size=eye?min(.00185,.00041*hypot(eye.x-root.position.x,eye.y-root.position.y,eye.z-root.position.z)/max(.7,camera.zoom||1)):0
   let k=0
   for(const [i,v] of wires.entries()){
     const {a,b,r,stop,notes}=v
     let x=0,y=0,c=0
     while(notes.length&&time-notes[0].at>3.7)notes.shift()
     for(const n of notes){
       const age=max(0,time-n.at),g=exp(-age*(1.74+.11*i))*n.amp,a=age*(76+4*i)
       x+=.0067*g*sin(a)
       y+=.0023*g*sin(a*.97)
       c+=.0022*g*cos(a*2.04)*sin(n.u*PI*2)
     }
     const r0=max(r,size*(1-.038*i)),h=top-arch(mix(a[2],b[2],stop))+.0014
     const partial=stop?1:v.multiple||1
     const pin=stop?Math.round(stop*segments):-1
     for(let j=0;j<=segments;j++){
       const t=j===pin?stop:j/segments,u=sat((t-stop)/(1-stop)),w=sin(PI*u*partial)
       const H=stop?(t<stop?mix(a[1],h,t/stop):mix(h,b[1],u)):mix(a[1],b[1],t)
       const D=mix(a[2],b[2],t)+x*w+c*sin(tau*u*partial)
       for(let l=0;l<6;l++)p.setXYZ(k++,mix(a[0],b[0],t),H+y*w+r0*cos(tau*l/5),D+r0*sin(tau*l/5))
     }
   }
   p.needsUpdate=true
 }
 // The brow ridge, cheeks, bridge and nostrils are part of one continuous
 // surface. The nose has to be legible in Zi Qi's near-profile view.
 function face(who,id,anchor,pose){
   const bo=id===0,zi=id===1,young=id>1,wide=bo?1.07:zi?1.025:id===4?.98:1
   const head=group(who,['俯身寻音','侧耳','垂眸','凝望','回首'][id],...anchor)
   const b=layer(),e=layer()
   const base=young?0xf1cda8:bo?0xe9be99:0xe6b691
   const section=[[-.118,.003,.055,.049],[-.113,.028,.078,.016],[-.098,.052,.089,-.019],[-.072,.07,.092,-.068],[-.04,.082,.097,-.093],[-.017,.088,.1,-.106],[.012,.088,.098,-.109],[.054,.085,.095,-.105],[.088,.072,.077,-.09],[.109,.05,.047,-.069],[.124,.008,-.002,-.028]]
   function part(y){
     let j=1
     while(j<section.length-1&&section[j][0]<y)j++
     const a=section[j-1],d=section[j]
     return at(section,(j-1+sat((y-a[0])/(d[0]-a[0])))/(section.length-1))
   }
   function planes(x,y){
     const q=abs(x),n=young?.74:bo?1:.94
     return n*(.017*bell(x/.0092,(y+.009)/.038)+.019*bell(x/.011,(y+.033)/.0105)+
        .0087*bell((q-.012)/.0051,(y+.037)/.0062)-.004*bell((q-.009)/.0044,(y+.041)/.0037))+
       .0047*bell((q-.04)/.024,(y+.024)/.02)-.005*bell((q-.034)/.019,(y-.0005)/.011)+
       .0042*bell((q-.027)/.02,(y-.019)/.009)+.0057*bell(x/.024,(y+.058)/.016)+
       .006*bell(x/.028,(y+.091)/.013)-.0019*bell(x/.0028,(y+.05)/.006)
   }
   function on(x,y,h=0){
     const [,w,f,d]=part(y)
     const a=x/(w*wide)
     return [x,y,.5*(f+d)+.5*(f-d)*sqrt(max(0,1-a*a))+planes(x,y)+h]
   }
   b.patch(44,bo||zi?60:42,(t,u)=>{
     const y=mix(-.118,.124,t),[,w,f,d]=part(y),q=(u-.5)*tau,r=cos(q)
     const x=w*wide*sin(q),z=.5*(f+d)+.5*(f-d)*r+planes(x,y)*smooth(.2,.7,r)
     const cheek=bell((abs(x)-.045)/.022,(y+.023)/.015)*sat(r)
     const socket=bell((abs(x)-.033)/.022,y/.014)
     const shadow=.21*socket+.08*cheek+.11*bell((abs(x)-.015)/.005,(y+.025)/.024)
     return [x,y,z,cheek>.4?young?0xeab594:0xe3ae8c:base,(1.05+.19*r+.083*bell(x/.008,y/.03)-shadow)*(.82+.18*smooth(-.113,-.071,y))]
   })
   for(const s of sides){
     const ear=wide*.086
     b.bead([s*ear,-.016,-.002],.014,.03,.018,base,12,8)
     b.bead([s*(ear+.009),-.013,.001],.0059,.02,.012,0xba7d59,10,6)
     b.rail([[s*ear,-.037,.007],[s*(ear+.01),-.026,.012],[s*(ear+.013),-.006,.013],[s*(ear+.009),.009,.004],[s*ear,.006,-.016],[s*(ear+.005),-.011,-.015]],.0033,base,6,14)
     b.pen([[s*(ear+.015),-.026,-.001],[s*(ear+.014),-.01,.009],[s*(ear+.015),.003,.001]],.0023,base)
     const arc=(x0,x1,fn,width,c,h=.0014)=>b.pen(u=>on(s*mix(x0,x1,u),fn(u),h),width,c,15)
     const angle=zi?.0009:bo?-.0025:young?.0017:0
     const bottom=u=>-.0032+.00095*cos(tau*u)+angle*u+.0009*u*u
     const open=bo?.0051:zi?.003: id===4?.0072:.0059
     const eye=(t,u,h)=>on(s*(.014+.037*u),bottom(u)+t*open*sin(PI*u),h)
     const gaze=.46+s*([.033,-.022,.063,-.069,-.091][id])
     e.patch(4,28,(t,u)=>{
       const iris=sqrt((u-gaze)**2+((t-.43)*open/.037)**2)
       return [...eye(t,u,.00213),iris<.083?0x251e1c:iris<.15?0x594439:0xead6b6]
     })
     e.pen(u=>eye(1,u,.00258),young?.00127:.00165,ink,16)
     e.pen(u=>eye(.18,u,.00249),.00069,0x663d2d,15)
     e.bead(eye(.65,gaze-.029*s,.00287),.00072,.00061,.00066,cream,5,3)
     arc(.014,.051,u=>bottom(u)+open*sin(PI*u)+.0038,.00087,0xab7559)
     arc(.014,.052,u=>bottom(u)-.0004,.00118,0x6e4130,.0018)
     arc(.027,.054,u=>bottom(u)-.005+.004*u*u,.00059,0xb77f5d)
     if(!young){
       arc(.045,.063,u=>-.004+.002*u-.004*u*u,.0007,0xac7356)
       arc(.048,.061,u=>-.002+.003*u,.00052,0xac7356)
       arc(.013,.033,u=>-.038-.029*u,.00081,0xaf7756)
     }
     const brow=u=>.018+(bo?.006:.008)*sin((u+.081)*PI)+(.003- (zi?.004:bo?.006:0))*u
     arc(.01,.057,brow,bo?.00322:young?.00215:.00294,hair,.00195)
     arc(.012,.056,u=>brow(u)+.0017,.00123,hem,.0022)
     if(!young)for(let i=0;i<8;i++)arc(.011+.0043*i,.017+.0044*i,u=>brow(i/10)+.0016*(u-.38),.00058,i%3?lightInk:reed,.00386)
     arc(.004,.014,u=>-.041+.00135*sin(PI*u),.00145,0x794634,.001)
     arc(.012,.017,u=>-.042+.009*u,.00074,0xa16e53,.001)
     const lip=t=>-.06+.001*t+.00062*cos(tau*t+.56)+(young?.0016:0)*t
     for(const j of sides){
       b.patch(4,15,(u,v)=>{
         const q=.021*v,y=lip(v)+j*u*(1-v)*(.003+.0019*sin(v*PI))
         return on(q*s,y,.00056+.001*sin(PI*u))
       },j>0?young?0xb4614f:0x955341:young?0xce7e64:0xb56c51)
     }
     arc(0,.022,lip,.00088,0x693726,.00212)
     arc(0,.013,u=>-.067+.0008*u,.00064,0xb77053)
     if(!young){
       const M=(t,j=0)=>on(s*(.001+(bo?.033:.029)*t),-.048-.005*t-.025*t**3+j*(.004-.002*t),.0032+.004*sin(t*PI))
       b.rail(t=>M(t),t=>(bo?.0064:.0047)*(1-t**2),hair,7,16)
       for(let i=0;i<9;i++)b.pen(u=>off(M(u,.29*(i-4)),0,0,.0055*(1-u*u)),.00092,i%4?hair:shadow,11)
     }
   }
   // The hairline recedes above a close-cropped temple. Individual brush
   // strokes follow the direction in which the hair is combed into the knot.
   const crown=(u,q,r=1)=>{
     const c=cos(q),edge=-.38+1.08*c-.089*cos(2*q)+.025*cos(5*q)
     const a=mix(edge,PI*.5,u)
     return [wide*.098*sin(q)*r*cos(a),.004+.13*sin(a),-.007+.119*c*r*cos(a)]
   }
   b.patch(11,36,(t,u)=>[...crown(t,tau*u),hair,.8+.41*t+.1*sin(19*tau*u)])
   for(let j=0;j<26;j++){
     const a=tau*j/26
     b.pen(t=>crown(t,a+.33*t,1.006),.0011,j%3?0x53483e:0x726555,10)
   }
   for(const s of sides){
     const lock=t=>on(s*wide*(.069+.009*sin(PI*t)),.052-.09*t,.003)
     b.rail(lock,t=>.011*(1-t**1.61),hair,7,16)
     for(let j=0;j<4;j++)b.pen(t=>off(lock(t),s*(.009-.0028*j)*(1-t),-.009*t,.007*(1-t*t)),.00112,j%2?lightInk:hair,9)
   }
   if(!young){
     // Side-whiskers close into a long, irregular cluster. Backward
     // compensation for the tilt of the skull keeps the beard hanging down.
     const beard=(u,v)=>{
       const a=v*tau,w=bo?.063:.022,L=bo?.248:.106
       const spread=w*(.74+.24*sin(PI*u)-.39*u)*(1-u**3.2)
       return [sin(a)*spread-.011*u*u,-.078-u*L+.009*sin(u*3.4),
          .081+cos(a)*spread*.43+.017*sin(PI*u)+u*L*(bo?.554:.04)]
     }
     b.patch(14,27,(t,u)=>[...beard(t,u),hair,.88+.21*sin(17*tau*u+.6*t)+.31*t])
     for(const s of sides){
       if(bo)b.rail([[s*.079,.004,.029,.005],[s*.069,-.042,.047,.011],[s*.059,-.078,.061,.015],[s*.043,-.104,.064,.017],[s*.02,-.145,.066,.01]],.014,hair,9,13)
       for(let i=0;i<(bo?31:12);i++){
         const phase=i*2.4,len=(bo?.245:.098)*rnd(.77,1.2),f=rnd(0,1),x=s*(bo?.046:.017)*f
         const xy=[x,-.079-.011*f,.096-.016*f]
         const path=[xy,[x*1.18,-.115,.125-.022*f],[x*1.11,-.08-.57*len,.14-.013*f],[x*.49-.009,-.08-.94*len,.142-.012*f],[x*.31-.009+.01*sin(phase),-.08-len,.143-.011*f]]
         if(bo)for(let k=1;k<path.length;k++)path[k][2]+=[0,.008,.049,.079,.083][k]
         b.rail(path,t=>(bo?.0023:.00156)*(.99-.935*t),i%7===0?shadow:i%3===1?lightInk:hair,4,12)
       }
     }
     if(bo)for(let i=0;i<18;i++){
       const q=1.41*(i/9-1)
       b.pen(t=>off(beard(t*.979,q/tau),.0024*sin(12*t+2.4*i),0,.0017),.00117,i%4?lightInk:shadow,12)
     }
     b.bead([0,-.073,.098],.009,.008,.0038,hair,9,5)
   }
   if(bo||id===2){
     b.lathe([0,.091,-.055],[[-.009,.028,.035,.68],[0,.066,.064,.77],[.037,.065,.061],[.059,.058,.051],[.065,.038,.035],[.067,0,0]],0x504237,18)
     for(const s of sides)b.bead([s*.026,.141,-.054],.035,.019,.051,hair)
     b.rail([[-.09,.129,-.09],[.095,.129,-.058]],.0032,shadow,7)
     b.bead([.096,.129,-.057],.005,.005,.005,copper)
     for(let j=0;j<12;j++){
       const a=j*tau/12
       b.pen([[.067*sin(a),.118,-.055+.063*cos(a)],[.067*sin(a),.134,-.055+.058*cos(a)],[.059*sin(a),.15,-.055+.053*cos(a)]],.00145,shadow)
     }
     if(id===2)b.rail([[-.047,.115,-.103],[-.058,.077,-.114],[-.059,.005,-.126],[-.047,-.088,-.102],[-.05,-.138,-.097]],.006,hem,6,13,.34)
   }else if(zi||id===3){
     const cap=(t,q,k=1)=>{
       const v=cos(q),L=zi?.194:.181
       const r=1-.11*t+.062*sin(11*q+4*t)*t+.12*t*t
       const u=sin(.5*PI*t),w=k*r*cos(.5*PI*t)**.66
       return [.109*w*sin(q),.017+.013*v+L*u,.133*w*v-.013-(zi?.064:.034)*u+.02*sin(t*PI)]
     }
     b.patch(18,34,(t,u)=>[...cap(t,tau*u),dark,.78+.15*sin(tau*7*u+t*4)+.31*t])
     for(const h of [0,.16,.21]){
       b.rail(t=>cap(h,t*tau,1.004),h?.00154:.0032,h?lightInk:ink,5,32)
     }
     for(let j=0;j<12;j++)b.pen(t=>cap(.18+.81*t,tau*j/12+.47*t,1.009),.0017,j%2?ink:lightInk,11)
     b.bead([0,.035,-.139],.047,.024,.019,ink)
   }else{
     for(const s of sides){
       b.bead([s*.087,.06,-.054],.045,.049,.055,hair,16,10)
       for(let i=0;i<4;i++)b.pen(t=>[s*(.092+.04*sin(PI*t)),.06+.049*cos(PI*t),-.051+(i-2)*.011],.00164,lightInk,9)
       b.rail([[s*.071,.09,-.084],[s*.084,.051,-.093],[s*.093,.02,-.082]],.0035,0xa67752)
       b.rail([[s*.084,-.043,.002],[s*.084,-.06,.004]],.00083,copper)
       b.bead([s*.084,-.061,.004],.0038,.005,.0039,cream,8,4)
     }
   }
   b.finish(head,'眉目与鬓发')
   const lid=e.finish(head,'眼神',ground,false),phase=id*1.87
   motion.push((t)=>{
     const blink=(t+phase+1.04)%(4.9+.31*id)
     lid.scale.y=1-.967*smooth(0,.083,blink)*(1-smooth(.103,.22,blink))
     lid.position.y=-.0031*(1-lid.scale.y)
     const breath=sin(t*1.59+phase),drift=sin(t*.47+phase),response=bo?sound?.hit:zi?sound?.tail:0
     head.rotation.set(pose[0]+.015*breath+.02*drift+(response||0)*.058-(bo?.067*free:0),
       pose[1]+(zi?.061:.036)*sin(.52*t+phase),pose[2]+.013*cos(.66*t+phase),'YXZ')
     head.position.y=anchor[1]+.0037*breath
   })
 }
 // Silk is cut in panels. Valley strokes follow the very same parameter
 // lines as the folds so their fine ends remain attached from either side.
 function folds(b,rows,c,open=0,phase=0,weight=1){
   function map(t,a,d=0){
     const [y,w,r,z,x,f,k]=at(rows,t)
     const q=a+.145*sin(t*3.4+phase)+.036*sin(t*9+phase)
     const wr=.59*sin(9*q+phase)+.23*sin(17*q+2.1)+.18*sin(6*q+t*9+phase)
     const dx=d+wr*f
     return [x+(w+dx)*sin(a),y+f*.29*cos(4*a+phase+t*8),z+(r+dx)*cos(a),c,k*weight*(1+.11*wr)]
   }
   const gap=t=>typeof open==='function'?open(t):open
   b.patch(rows.length*3,40,(t,u)=>map(t,mix(gap(t),tau-gap(t),u)))
   function seam(knots,w=.0013,col=shadow){
     b.pen(t=>{const [a,r]=at(knots,t);return map(r,a,.00071)},w,col,16)
   }
   function band(path,width,col=hem,delta=.0036){
     const p=(t,u)=>{const [a,r]=path(t);return map(r,a+width*u,delta)}
     b.patch(26,2,(t,u)=>p(t,u).slice(0,3),col)
     for(const u of [0,1])b.rail(t=>p(t,u),.00127,ink,4,21)
   }
   function welt(t,width=.016,col=lightInk){
     b.patch(2,39,(u,v)=>map(t+u*width,mix(gap(t),tau-gap(t),v),.0014).slice(0,3),col)
   }
   return {map,seam,band,welt}
 }
 // The underarm is a hanging loop. A narrow wrist at the top of a voluminous
 // sleeve reads quite differently from a cylindrical upper arm.
 function sleeve(b,rows,c,turn,accent,phase=0){
   const loop=(t,a,d=0)=>{
     const angle=typeof turn==='function'?turn(t):turn,side=cos(angle),down=-sin(angle)
     const [x,h,z,w,r,l,k]=at(rows,t)
     const f=(1-cos(a))*.5
     const u=sin(a)*(w+d+.006*sin(5*a+phase+t*4))+.004*sin(a*2+phase)*sin(PI*t)
     return [x+u*side+l*f,h-r*f+.009*sin(4*a+t*3.7+phase)*sin(t*PI),z+u*down+k*f,c,.81+.13*cos(a)+.061*sin(6*a+t*5)]
   }
   b.patch(18,29,(t,u)=>loop(t,u*tau))
   b.patch(3,29,(t,u)=>{
     const end=loop(1,tau*u)
     return lerp(end.slice(0,3),[rows.at(-1)[0],rows.at(-1)[1]-.064,rows.at(-1)[2]-.028],t)
   },shadow,.65)
   b.patch(3,29,(t,u)=>loop(1-.064*t,u*tau,.0021).slice(0,3),accent)
   b.rail(t=>loop(1,tau*t),.0023,ink,4,34)
   for(const s of sides){
     for(let j=0;j<4;j++){
       const k=(.128+j*.19)
       b.pen(t=>loop(.09+.87*t,s*(k+.13*sin(t*PI+.3)-.127*t)*PI,.0014),j%2?.00145:.00114,j%2?shadow:lightInk,17)
     }
     
   }
 }
 function shoe(b,p,yaw=0,pitch=0,c=dark){
   function sole(t,u,d=0){
     const a=tau*u
     const w=.051*(1+.146*sin(1.8*t))*(.41+.59*sin(PI*t)**.27)
     const y=(.036-.011*t)*sin(a)+.034+.038*t**6+d
     const z=.248*t-.047,x=cos(a)*w
     const rz=cos(pitch)*z-sin(pitch)*y
     return off(p,x*cos(yaw)+rz*sin(yaw),cos(pitch)*y+sin(pitch)*z,-sin(yaw)*x+rz*cos(yaw))
   }
   b.patch(13,15,(t,u)=>[...sole(t,u),sin(u*tau)<-.29?reed:c])
   for(const h of [0,1]){
     const center=lerp(sole(h,.25),sole(h,.75),.5)
     b.patch(1,15,(t,u)=>lerp(center,sole(h,u),t),c)
   }
   for(const s of [.557,.943]){
     b.rail(t=>sole(t,s),.0027,reed)
     b.pen(t=>sole(t,s+.027),.00186,ink)
   }
   b.pen(t=>sole(.89+.056*sin(t*PI),.49-.48*t),.004,shadow)
   b.bead(sole(.945,.26),.028,.009,.022,c)
 }
 function lap(b,zi){
   const H=zi?-.056:0
   const y=(v)=>v+H
   const coat=folds(b,[
     [.067,.208,.124,.396,0,.019,.74],[.128,.199,.113,.393,0,.02,.94],
     [y(.35),.181,.121,.374,0,.014,.91],[y(.475),.21,.191,.292,0,.016,.87],
     [y(.527),.222,.332,.137,0,.012,.87],[y(zi?.587:.639),.199,.302,.133,0,.012,1],
     [y(zi?.615:.647),.161,.203,.042,0,.008,.92],[y(.654),.119,.116,.014,0,.007,.65]
   ],zi?silk:white,0,zi?.4:1.7)
   coat.welt(.008,.009,reed)
   for(const s of sides){
     const p=s*.733
     if(!zi)coat.band(t=>[p+.04*sin(7*t),.017+.715*t],s*.133,hem)
     for(let i=0;i<6;i++){
       const a=(.16+i*.37)*s
       coat.seam([[a,.025],[a-.086*s,.225],[a+.11*s,.355],[a+.32*s,.515]],.00125,i%3?shadow:lightInk)
     }
     for(let j=0;j<4;j++)coat.seam([[.3*s,.685+j*.032],[.68*s,.608+j*.041],[1.24*s,.71+j*.044]],.00152,j%2?lightInk:shadow)
     b.rail([[s*.096,.041,.409,.052],[s*.091,.176,.388,.067],[s*.096,.428+H,.32,.081]],.065,linen,12,8)
   }
   if(zi){
     // One ankle is clear of the ground. Folds above the crossed calf
     // taper into the unoccupied space between the two turned-up shoes.
     shoe(b,[-.076,.004,.432],-.22,.008,hem)
     const leg=u=>at([[-.107,.504,.118,.095],[-.086,.543,.344,.106],[.002,.499,.42,.096],[.068,.377,.483,.063],[.106,.308,.528,.045]],u)
     b.rail(t=>leg(t),t=>leg(t)[3],pale,17,17)
     for(let j=0;j<6;j++)b.pen(t=>off(leg(.36+.62*t),.057*sin(PI*t+.5),.031,.04+.003*j),.002,shadow)
     shoe(b,[.107,.268,.529],.146,.373,lightInk)
   }else for(const s of sides)shoe(b,[.119*s,.006,.403+.029*s],.131*s,-.014)
 }
 function shoulder(b,isBo,attendant=false){
   const height=attendant?.188:isBo?0:-.074
   const lean=isBo?.036:attendant?.022:.149
   const row=(y,w,d,z,f=.009,k=1)=>{
     if(attendant&&y<.734){
       w*=.78;d*=.684;z*=.28
     }
     const q=smooth(.54,1.14,y)
     return [y+height,w*(1-(isBo?.044:attendant?.126:0)*q),d,z+lean*q,isBo?-.034*q:0,f,k]
   }
   b.rail([[0,1.025+height,.015+lean,.074],[isBo?-.028:0,1.136+height,.026+lean,.053],[isBo?-.018:0,1.25+height,.045+lean,.055]],.07,skin,18,8)
   if(isBo){
     // Open robe and a loose under-sash, as seen just below the beard.
     const chest=folds(b,[row(.713,.157,.112,.02),row(.855,.17,.113,.012),row(.997,.182,.127,.021),row(1.078,.17,.105,.024),row(1.124,.063,.063,.024)],skin,0,0,1.04)
     for(const s of sides)chest.seam([[s*.097,.67],[s*.34,.714],[s*.61,.72]],.0011,0xbb805c)
   }
   const wrap=folds(b,[row(.451,.181,.171,-.014,.011,.69),row(.513,.23,.176,-.02,.015,.88),row(.602,.216,.156,-.018,.012,.94),row(.686,.197,.126,.003,.011,.93),
     row(.818,.19,.153,.007),row(.958,.204,.154,.007),row(1.043,.215,.145,.007),row(1.096,.176,.13,.006),row(1.122,.108,.098,.019),row(1.138,.068,.075,.026)],isBo?silk:white,
     isBo?t=>.018+.56*smooth(.24,.79,t):0,isBo?1.5:.05)
   for(const s of sides){
     if(isBo){
       wrap.band(t=>[s*(.02+.56*smooth(.24,.79,t)),t],s*.152,hem)
       for(let j=0;j<3;j++)wrap.seam([[s*(.14+.1*j),.29],[s*(.47+.1*j),.53],[s*(.97+.13*j),.83],[s*(1.28+.091*j),.964]],.00138,j%2?shadow:lightInk)
     }
     for(let j=0;j<4;j++){
       const y=.21+j*.052
       wrap.seam([[s*.28,y],[s*1.08,y-.086],[s*1.92,y-.062],[s*2.69,y+.052]],.00142,j===0?lightInk:shadow)
     }
     for(let i=0;i<3;i++)wrap.seam([[s*(1.34+i*.61),.35],[s*(1.89+i*.46),.543],[s*(1.97+i*.47),.74]],.0013)
   }
   if(!isBo){
     wrap.band(t=>[-.018+1.128*t,.482+.513*t],.203,attendant?hem:0x8e806c,.0037)
     wrap.band(t=>[.53-1.638*t,.327+.665*t],-.189,attendant?hem:0x796d5f,.0064)
     // A narrow inner collar closes the neck before the crossed outer one.
     for(const s of sides){
       wrap.band(t=>[s*(.001+.855*t),.566+.434*t],s*.069,shadow,.003)
       wrap.seam([[.15*s,.541],[.46*s,.716],[.77*s,.866],[1.023*s,.989]],.00106)
     }
     for(const s of sides)wrap.seam([[.37*s,.61],[.74*s,.74],[1.27*s,.945]],.00119,lightInk)
   }
   const waist=folds(b,[row(.64,.205,.15,.001,.01,.7),row(.693,.204,.152,.003,.009,.88),row(.752,.208,.139,.006,.011,.93),row(.778,.187,.132,.009,.008,1)],isBo?cream:linen,0,1.2)
   waist.welt(.034,.085,hem)
   for(let j=0;j<3;j++)waist.seam([[-1.45,.11+j*.28],[-.32,.24+j*.19],[.79,.315+j*.22],[1.42,.61+j*.12]],.00138)
   if(!attendant)for(const s of sides){
     b.rail([[0,.742+height,.179],[.048*s,.702+height,.182],[.033*s,.681+height,.201],[.088*s,.626+height,.252]],.0046,reed,5,12)
   }
 }
 // A hand is built along a wrist / fingertip axis rather than being
 // flattened onto a key plane. The ink outline follows the fingertips.
 function fingers(b,wrist,end,s,curl=.55,bend=null){
   const axis=unit(sub(end,wrist)),side=unit(cross([0,1,0],axis)),normal=unit(cross(axis,side))
   const P=(u,x=0,h=0)=>add(lerp(wrist,end,u),add(mul(side,x),mul(normal,h)))
   b.patch(8,12,(u,v)=>{
     const f=.558*u,a=v*tau,r=.024+.016*sin(u*1.86)
     return [...P(f,sin(a)*r,cos(a)*(.019+.004*sin(PI*u))+.006*sin(PI*u)),hand,.95+.16*cos(a)]
   })
   for(let i=0;i<4;i++){
     const k=(i-1.5)*s,h=[.999,1.045,.97,.883][i],f=k*.0175
     const points=[P(.464,f*.93,.004),P(.597,f,.006),P(.783*h,f*1.12,.003),P(.916*h,f*1.22,-.012*curl),P(h,f*1.23,-.031*curl)]
     const r=.00844-.00044*i
     const digit=bend&&i===0?layer():b
     digit.rail(points,t=>r*(1.21-.37*t),hand,6,9)
     digit.bead(points.at(-1),r*.81,r*.82,r*.81,hand,7,4)
     if(digit!==b){
       const knuckle=points[0]
       const finger=digit.finish(bend,'食指',ground,false)
       finger.geometry.translate(...mul(knuckle,-1))
       finger.position.set(...knuckle)
     }
     b.pen(t=>P(.18+.27*t,f*t,.019+.008*sin(t*PI)-abs(f)*.2),.00086,0xb88867,6)
   }
   b.rail([P(.139,-.012*s),P(.266,-.027*s,-.004),P(.466,-.048*s,-.008),P(.617,-.052*s,-.018),P(.73,-.044*s,-.024)],t=>.013*(1-.37*t),skin,8,11)
   b.bead(P(.73,-.044*s,-.024),.0088,.0086,.0086,skin,7,4)
 }
 function boya(){
   const bo=group(people,'伯牙',BX,0,BZ,A,'boPlayer'),b=layer()
   lap(b,false);shoulder(b,true)
   face(bo,0,[-.006,1.256,.107],[.292,-.027,-.102])
   const foldedElbow=s=>[s*.218,.805,.162+.009*s]
   for(const s of sides){
     const raised=s<0,sleeved=layer()
     const robe=raised?
       [[-.147,1.116,.04,.071,.245,.003,-.059],[-.214,1.097,.052,.09,.367,-.024,-.061],[-.248,1.064,.103,.09,.457,-.018,-.067],[-.279,1.02,.144,.089,.528,-.011,-.082],[-.295,.964,.19,.074,.466,-.006,-.108]]:
       [[.094,1.121,.045,.071,.248,.015,-.05],[.148,1.071,.078,.077,.342,.021,-.054],[.19,1.004,.131,.08,.427,.014,-.062],[.222,.917,.177,.071,.411,-.006,-.072],[.246,.831,.216,.057,.336,.007,-.038]]
     sleeve(sleeved,robe,linen,s*.16,hem,s)
     const points=raised?[[-.211,1.006,.041,.044],[-.278,.925,.117,.046],[-.31,.809,.174,.043]]:
       [[.141,1.018,.062,.048],[.19,.911,.097,.047],[.219,.831,.116,.04]]
     sleeved.rail(points,.055,skin,12,10)
     sleeved.bead(points.at(-1),.044,.05,.048,skin,12,8)
     // At rest the elbows remain inside the robe, with one broad sleeve
     // lying over the other. Keep the ink seams on their own cloth rings.
     const folded=layer(),elbow=foldedElbow(s)
     sleeve(folded,[robe[0],robe[1],[s*.237,1.023,.137,.099,.418,.006*s,-.042],
       [s*.182,.949,elbow[2]+.041,.109,.366,.024*s,-.015],[-s*.018,.921,elbow[2]+.02,.099,.282,.004*s,-.014]],
       linen,t=>s*mix(.16,-PI*.5,smooth(.36,.86,t)),hem,s)
     folded.rail([points[0],[s*.202,.921,.111,.046],[...elbow,.039]],.055,skin,12,10)
     folded.bead(elbow,.044,.05,.048,skin,12,8)
     const mesh=sleeved.finish(bo,raised?'右袂':'左袂')
     const {position:pos,normal}=mesh.geometry.attributes
     const origin=pos.array.slice(),rest=new Float32Array(folded.pos)
     const startNormal=normal.array.slice()
     pos.array.set(rest)
     mesh.geometry.computeVertexNormals()
     const endNormal=normal.array.slice()
     pos.array.set(origin)
     normal.array.set(startNormal)
     let previous=0
     motion.push(()=>{
       if(previous===free)return
       for(let i=0;i<origin.length;i++){
         pos.array[i]=mix(origin[i],rest[i],free)
         normal.array[i]=mix(startNormal[i],endNormal[i],free)
       }
       pos.needsUpdate=normal.needsUpdate=true
       previous=free
     })
   }
   b.finish(bo,'衣襟、右肘与膝')
   for(const s of sides){
     const right=s<0,elbow=right?[-.31,.809,.174]:[.219,.831,.116]
     const arm=group(bo,right?'右手取音':'左手吟猱',...elbow)
     const rest=foldedElbow(s)
     const w=right?[-.209,.782,.309]:[.282,.739,.286]
     const end=right?[-.13,.727,.431]:[.376,.714,.414]
     const d=layer(),tip=sub(end,elbow)
     const path=[zero,sub(lerp(elbow,w,.3),elbow),sub(w,elbow)]
     d.rail(path,t=>.045-.019*t,skin,14,8,.92)
     d.bead(path.at(-1),.025,.022,.025,skin,9,5)
     d.pen(t=>off(at(path,t),-.019*s,.044-.021*t,0),.00133,0xae7656,9)
     fingers(d,path.at(-1),tip,s,right?.689:.429,right?arm:null)
     const index=arm.getObjectByName('食指')
     d.finish(arm,'手指')
     motion.push(t=>{
       const attack=sound?sound.hit||0:sin(4.06*t+.68*sin(1.91*t))**8
       const pull=sound?sound.level||0:sin(2.3*t)*.22
       const lift=free*(right?.226:.315)+sin(PI*free)*.109
       if(index)index.rotation.x=(.13*attack-.074+.053*sin(3.56*t))*(1-free)
       arm.rotation.set((right?.032*attack-.031:.007*pull-.014)+.008*sin(3*t+s)-lift,
          (right?.029*sin(1.93*t):.117*sin(t*1.276)+.041*pull)*(1-free)+free*(right?.962:-2.044),
          (right?.049:-.021)*sin(1.48*t+s),'YXZ')
       arm.position.set(mix(elbow[0],rest[0],free),mix(elbow[1],rest[1],free),mix(elbow[2],rest[2],free))
     })
   }
 }
 function ziqi(){
   const zi=group(people,'子期',Zx,0,Zz,-1.815,'ziListener'),b=layer()
   lap(b,true);shoulder(b,false)
   face(zi,1,[.016,1.133,.227],[.298,.318,.104])
   for(const s of sides){
     const rows=[[s*.141,1.043,.125,.081,.198,-s*.004,-.035],[s*.198,.978,.171,.089,.323,s*.011,-.071],[s*.245,.79,.227,.09,.406,s*.016,-.047],[s*.242,.701,.33,.071,.494,-s*.014,-.061],[s*.175,.681,.408,.062,.595,-s*.007,-.089],[s*.112,.673,.443,.052,.571,s*.044,-.069]]
     sleeve(b,rows,white,-s*.42,linen,.89)
     const stripe=(u,v)=>{
       const [x,y,z]=at([[s*.015,1.162,.111],[s*.048,1.058,.043],[s*.089,.99,.018],[s*.106,.821,-.041],[s*.094,.632,-.104],[s*.115,.591,-.13]],u)
       return [x+(v-.5)*.029,y+.004*sin(v*PI),z-.014*sin(2.67*PI*u)]
     }
     b.patch(18,4,stripe,dark)
     b.pen(t=>stripe(t,.76),.00157,shadow)
   }
   // One hand over the other on the lifted knee.
   fingers(b,[-.123,.622,.431],[.044,.61,.453],-1,.57)
   fingers(b,[.118,.643,.421],[-.047,.635,.472],1,.62)
   b.finish(zi,'垂袖与交手翘足')
 }
 const attendants=[[-1.98,-.814,.54,.958],[1.663,-.544,-.202,1],[1.99,.156,-.741,.928]]
 function young(id){
   const [x,z,turn,size]=attendants[id-2],b=layer()
   const actor=group(people,['捧巾','捧囊','执如意'][id-2],x,0,z,turn,'attendant')
   actor.scale.set(size*.926,size,size*.981)
   const robe=folds(b,[
    [.118,.194,.164,.022,0,.022,.82],[.185,.19,.162,.019,0,.02,.91],[.462,.189,.163,.005,0,.016,1],
    [.651,.172,.14,-.004,0,.013,1],[.789,.173,.137,-.002,0,.014,.87],[.886,.15,.124,0,0,.008,.74]
   ],linen,0,id*.47)
   const tunic=folds(b,[
    [.394,.247,.207,.013,0,.018,.72],[.49,.233,.192,0,0,.014,.92],[.61,.216,.181,0,0,.015,.98],
    [.74,.212,.18,0,0,.012,.96],[.827,.231,.175,0,0,.012,.87],[.91,.194,.153,0,0,.011,.77]
   ],id===4?silk:white,t=>.526*(1-t)**2,id*.93)
   robe.welt(.008,.019,shadow)
   tunic.welt(.021,.069,hem)
   for(const s of sides){
     const step=id===4?-.059*s:id===2?.022*s:.052*s
     shoe(b,[s*.112,.006,.051+step],s*.29,.012,hem)
     b.rail([[s*.112,.048,.052+step,.061],[s*.107,.173,.032+step,.075],[s*.104,.283,.018,.077]],.065,pale,12,6)
     tunic.band(t=>[s*.526*(1-t)**2,t],s*.107,hem)
     for(let j=0;j<5;j++){
       const a=s*(.291+.529*j)
       robe.seam([[a,.041],[a-.068,.271],[a+.097,.58],[a+.114,.8]])
       tunic.seam([[a+s*.267,.1],[a+s*.157,.34],[a,.628]],.00144,j%2?shadow:lightInk)
     }
   }
   shoulder(b,false,true)
   const H=[1.024,.997,.947][id-2]
   for(const s of sides){
     const tied=s>0&&id===4
     sleeve(b,[[s*.111,1.277,.047,.067,.278,-s*.009,-.064],[s*.164,1.225,.071,.069,.358,-s*.007,-.038],
       [s*.21,1.116,.111,.069,.408,-s*.029,-.026],[s*.206,H+.098,.216,.069,.434,-s*.042,-.075],
       [s*.161,H+.06,.262,.062,.448,s*.014,-.074],[s*.117,H+(tied?.091:.04),.319,.048,.39,s*.026,-.066]
     ],id===2?pale:silk,-s*.418,hem,id+s*.82)
     fingers(b,[s*.126,H-.023+(tied?.047:0),.306],[s*.012,H+.012+(tied?.046:0),.345],s,.58)
   }
   face(actor,id,[0,id===4?1.455:1.459,.059],[[.213,.144,-.008],[.157,-.313,-.038],[.044,-.439,.065]][id-2])
   if(id===2){
     // Towel looped over the forearms, with a small footed cup.
     const towel=(t,u)=>{
       const a=t*PI,x=.225*(u-.5),pleat=.0061*sin(9*PI*u+.73*t)
       return [x+.015*sin(a),1.066-.405*sin(a)+.013*cos(9*u+1.2)*sin(a),.347+.053*cos(a)+pleat]
     }
     b.patch(34,36,(t,u)=>[...towel(t,u),u<.056||u>.944?hem:linen,.946+.078*sin(tau*5*u)])
     for(let i=0;i<6;i++)b.pen(t=>towel(.47*t,i*.187+.03),.00147,lightInk,15)
     const P=[0,1.057,.35]
     b.lathe(P,[[0,.041],[.008,.042],[.021,.033],[.034,.046],[.067,.058],[.072,.06],[.072,.052],[.063,.041],[.062,0]],lightInk,21)
     b.lathe(P,[[.05,.052],[.054,.056]],amber,21)
   }else if(id===3){
     const wrap=(t,u)=>{
       const a=tau*u,w=(.076+.009*cos(t*4*PI))*(.84+.16*sin(PI*t))
       return [-.207+t*.424,1.072+w*cos(a),.318+w*sin(a)]
     }
     b.patch(24,22,(t,u)=>[...wrap(t,u),t<.08||t>.938||abs(t-.47)<.011?reed:hem])
     for(const s of [0,1])b.bead(wrap(s,.5).map((k,j)=>j===1?k+.075:k),.012,.075,.075,dark,13,8)
     for(let i=0;i<4;i++){
       b.rail(t=>wrap(.031+.302*i,t),.0045,reed,5,17)
       b.pen(t=>wrap(t,.17+.146*i),.0021,shadow)
     }
     const box=[.124,1.016,.367]
     b.lathe(box,[[0,.054],[.016,.073],[.076,.076],[.098,.063],[.113,.03],[.115,0]],0x956f4e,10)
     for(const h of [.012,.076,.088])b.lathe(box,[[h,.077],[h+.005,.077]],hem,10)
     for(let j=0;j<9;j++){
       const a=tau*j/9
       b.rail([off(box,.072*cos(a),.02,.072*sin(a)),off(box,.075*cos(a),.074,.075*sin(a)),off(box,.026*cos(a),.116,.026*sin(a))],.0021,reed)
     }
     b.rail([[.049,1.091,.369],[.062,1.177,.351],[.132,1.211,.357],[.185,1.168,.361],[.198,1.098,.368]],.006,reed,6,14)
   }else{
     const path=[[-.109,.927,.329],[-.018,.958,.349],[.065,.991,.349],[.209,1.057,.33],[.321,1.173,.314],[.375,1.204,.306]]
     b.rail(path,t=>.009+.004*t,copper,9,22)
     b.pen(t=>off(at(path,t),0,.008,.006),.0028,cream)
     for(let i=0;i<3;i++)b.bead([.36+.027*i,1.205+.019*(i===1),.308],.023,.025,.013,0x95826a,11,7)
     b.pen([[.344,1.204,.322],[.362,1.222,.323],[.38,1.246,.323],[.409,1.213,.322],[.4,1.19,.321]],.0031,reed)
     b.rail([path[0],[-.124,.833,.341],[-.113,.789,.354]],.0028,red)
     b.rail([[-.113,.79,.354,.009],[-.11,.772,.354,.005],[-.119,.688,.354,.013]],.01,red,8)
   }
   b.finish(actor,'衣裾与所持')
   motion.push(t=>{
     actor.rotation.y=turn+.019*sin(.53*t+id)
     actor.scale.y=size*(1+.0028*sin(1.55*t+id))
   })
 }
 // Tempered ink over rough stone. The fissures lie in the stone's own
 // parameter plane, curling down at the feet and opening into bare ledges.
 function stone(){
   const b=layer()
   function rock(x,z,w,d,h,phase){
     const strata=[[-.035,.819,.46],[.033,.866,.51],[.086,.835,.57],[.123,.904,.68],[.191,.987,.84],[.229,1,.86],[.303,.967,.88],[.369,.971,.89],[.415,.948,.96],[.454,.855,.99],[.471,.682,1.08],[.477,.301,.92],[.478,.002,.79]]
     function wall(u,v,D=0){
       const [H,R,k]=at(strata,u),a=tau*v
       const plane=sin(a*3+phase)*.061+cos(a*7-1+6*u)*.041+.035*cos(13*a+2*sin(9*u))
       const sharp=.027*sin(a*21+phase+7*u)+.013*sin(a*31+12*u+sin(a*6))+.008*sin(74*a-16*u)
       const r=R*(1+plane+sharp)+D
       const tone=k*(.955+sharp*2.3+.083*sin(a*4+u*3.4)+.077*cos(19*u-2*cos(7*a)))
       return [x+w*r*sin(a)+.017*sin(u*PI),h*(H*2.09+R*(.029*sin(5*a+phase)+.009*cos(41*a+5*u))),z+d*r*cos(a),0xb4aa96,tone]
     }
     b.patch(25,92,(u,v)=>wall(u,v))
     for(let j=0;j<27;j++){
       const p=rnd(0,1),u=rnd(.03,.71),length=rnd(.046,.177)
       b.pen(t=>wall(u+length*t,p+.011*sin(6*t+j)*t+.004*sin(15*t)*t,.007),rnd(.0018,.0038),j%3?0x776b58:lightInk,9)
     }
     for(let j=0;j<22;j++){
       const p=rnd(0,1),u=rnd(.04,.76),l=rnd(.018,.059)
       b.pen(t=>wall(u+.019*sin(t*tau),p+l*t,.004),.0028,shadow,8)
     }
     for(let i=0;i<19;i++){
       const a=rnd(0,tau),r=rnd(.882,1.018),s=rnd(.008,.049)
       b.bead([x+w*r*cos(a),.015,z+d*r*sin(a)],s,s*.51,s*.748,i%3?shadow:reed,6,4)
     }
   }
   rock(-1.412,-.211,.76,.392,.473,.915)
   rock(-.968,-.413,.345,.316,.42,3.645)
   rock(1.04,.389,.489,.429,.363,5.611)
   b.bead([.988,.395,.41],.299,.048,.239,linen,26,8)
   b.rail(t=>[.988+.295*cos(t*tau),.402,.41+.238*sin(t*tau)],.0031,shadow,5,35)
   b.finish(detail,'石骨与坐褥')
 }
 const DX=-.111,DZ=-.85,DY=.928
 function incense(){
   const b=layer()
   const node=group(detail,'香几',DX,0,DZ)
   // A rootwood stand with uneven branching legs, a pierced mountain lid,
   // two bands around the foot and a single narrow plume from the apex.
   for(let i=0;i<4;i++){
     const a=PI*(i+.45)*.5,leg=(r,h,y=0)=>[r*cos(a+y),h,r*sin(a+y)]
     const path=[leg(.201,.002),leg(.188,.107,.066),leg(.199,.225,-.02),leg(.173,.438,-.108),leg(.154,.608,-.161),leg(.166,.75,.039),leg(.142,.829,.058),leg(.152,.921)]
     const bark=t=>.009+.021*t*t+.005*sin(18*t+i*.41)**4
     b.rail(path,bark,hem,9,25)
     for(let j=0;j<4;j++){
       const h=.077+.192*j,q=h+.074
       const p=off(at(path,q),.042*cos(a+j*PI),0,.027*sin(a+j*PI))
       b.rail([at(path,h),p,at(path,q+.088)],t=>.005+.007*t,lightInk,6,9)
     }
     for(let j=0;j<4;j++){
       const p=leg(.163,.846-.026*sin(j*1.43),.326+j*.284)
       b.rail([path[6],p,leg(.163,.918,.492+j*.32)],t=>.013+.005*sin(tau*t),dark,7,9)
     }
     b.pen(t=>off(at(path,t),bark(t)*cos(a),0,bark(t)*sin(a)),.0027,reed,23)
   }
   b.lathe(zero,[[.866,.129],[.883,.177],[.901,.179],[.915,.187],[.927,.177],[.927,0]],lightInk,33)
   b.lathe(zero,[[.909,.185],[.914,.188]],reed,34)
   b.lathe(zero,[[.921,.173],[.933,.166],[.934,0]],silk,36)
   b.lathe(zero,[[.935,0],[.935,.122],[.946,.123],[.95,.112],[.954,.106],[.961,.105],[.972,0]],dark,28)
   const bronze=0x60594a
   b.lathe(zero,[[.968,.068],[.98,.066],[.99,.036],[1.01,.028],[1.026,.059],[1.049,.071],[1.077,.066],[1.086,.06],[1.089,.066],[1.096,.069],[1.097,0]],bronze,28)
   for(const h of [1.056,1.063,1.089])b.lathe(zero,[[h,.071],[h+.0027,.071]],copper,30)
   b.patch(15,54,(t,u)=>{
     const a=tau*u,r=(.061+.009*sin(9*a+5*t)+.006*sin(17*a-t*14))*(1-t)**.776
     return [r*sin(a),1.094+.108*t,r*cos(a),dark,.855+.27*sin(9*a+t*5)]
   })
   for(let j=0;j<13;j++){
     const a=tau*j/13
     b.pen(t=>{
       const r=.066*(1-t)**.78
       return [r*sin(a+t*.24),1.098+.093*t,r*cos(a+t*.24)]
     },.0031,shadow,10)
   }
   b.finish(node,'虬根与熏炉')
   const g=new T.BufferGeometry(),verts=new Float32Array(2*36*3),idx=[]
   for(let i=2;i<72;i+=2)idx.push(i-2,i-1,i,i,i-1,i+1)
   g.setAttribute('position',new T.BufferAttribute(verts,3));g.setIndex(idx)
   // Leave the plume's attenuation in alpha as well: the silk wash may
   // discard the distant surface behind the transparent smoke.
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
    vertexShader:'varying vec2 uvw; void main(){uvw=vec2(float(gl_VertexID%2),float(gl_VertexID/2)/35.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 uvw; void main(){float k=(uvw.x-.5)*4.;gl_FragColor=vec4(.191,.168,.131,exp(-k*k)*.41*pow(max(.0,1.-uvw.y),1.11));}'})
   const plume=new T.Mesh(g,mat);node.add(plume);plume.name='篆烟';plume.frustumCulled=false;plume.userData.noTouch=true
   motion.push((t,camera)=>{
     const a=camera?.rotation.y||0
     let k=0
     for(let i=0;i<36;i++){
       const u=i/35,p=1.2*t-8*u,r=.011+.048*u
       const x=u*(.089*sin(p)+.023*cos(2.72*p)-.028)
       for(const s of sides){
         verts[k++]=x+cos(a)*r*s
         verts[k++]=1.194+.449*u
         verts[k++]=u*.048*cos(p)-sin(a)*r*s
       }
     }
     g.attributes.position.needsUpdate=true
   })
 }
 function shadows(){
   const points=[],idx=[],c=[]
   function smudge(x,z,w,d,k){
     const o=points.length/3
     points.push(x,.0046,z);c.push(.123,.094,.052,k)
     for(let i=0;i<25;i++){
       const a=tau*i/24
       points.push(x+w*sin(a),.0046,z+d*cos(a));c.push(.123,.094,.052,0)
       if(i)idx.push(o,o+i,o+i+1)
     }
   }
   smudge(-1.345,-.18,1.136,.636,.51)
   smudge(1.04,.388,.767,.641,.57)
   smudge(.684,.361,.513,.33,.29)
   smudge(-1.024,.298,.475,.213,.35)
   smudge(DX,DZ,.32,.281,.37)
   for(const [x,z] of attendants){
     smudge(x,z,.388,.33,.43)
     for(const s of sides)smudge(x+.107*s,z+.107,.134,.176,.28)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,4));g.setIndex(idx)
   const m=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,vertexColors:true,depthWrite:false}))
   m.userData.noTouch=true;m.name='足下淡墨';detail.add(m)
 }
 function distant(){
   const b=layer()
   b.bead([-1.37,.224,-.203],.786,.27,.38,reed,8,4)
   b.bead([1.08,.179,.351],.529,.221,.44,reed,8,4)
   for(const [x,z,h] of [[BX,BZ,1.252],[.827,.406,1.13],...attendants.map(([x,z,a,s])=>[x,z,s*1.44])]){
     const seated=h<1.29
     b.lathe([x,0,z],[[.04,.202],[h-.721,.219,.197],[h-.278,.211],[h-.092,.083]],seated?white:silk,7)
     b.bead([x,h,z],.109,.138,.112,skin,7,4)
     b.bead([x,h+.098,z],.109,.09,.132,ink,7,4)
   }
   b.bead([-1.19,1.088,.004],.067,.16,.072,hair,6,4)
   b.rail([plane(X-.614,top-.02,Z),plane(X+.604,top-.02,Z)],.052,hair,6)
   for(const s of sides)b.rail([[DX+.144*s,0,DZ],[DX+.132*s,DY,DZ]],.021,dark)
   b.bead([DX,DY,DZ],.182,.033,.18,lightInk,7,4)
   b.bead([DX,1.059,DZ],.078,.122,.078,dark,7,4)
   b.finish(far,'五人远影')
 }
 distant()
 function* refine(){
   qin();yield
   stone();yield
   boya();yield
   ziqi();yield
   for(let i=2;i<=4;i++){young(i);yield}
   incense();shadows()
 }
 const stages=refine()
 let built=false,lastTime
 far.visible=true;detail.visible=false
 function update(t,dt,near,camera,hush,ride,view){
   const p=camera?.position,o=root.position
   const distance=p?hypot(p.x-o.x,p.y-o.y,p.z-o.z):near?0:Infinity
   const close=distance<38||reserved&&near
   if(!built&&(close||near&&distance<112)){
     do{built=stages.next().done}while(!built&&close)
   }
   detail.visible=close&&built
   far.visible=!detail.visible
   if(!detail.visible)return
   time=t
   if(t!==lastTime||reserved&&free<.995||!reserved&&free>.004){
     const pulse=window.Listening?.pulse?.()
     sound=pulse?.id==='stream'&&pulse.playing?pulse:null
     // The recording guides the gesture. Only a visitor can excite a specific string.
     const f=1-exp(-min(.25,dt||.016)*15.3)
     // A direct visit is already at the instrument on the first frame.
     free=view?.hand==='qin'&&view.contact>.97?1:mix(free,+reserved,f)
     if(abs(free-(+reserved))<.0004)free=+reserved
     for(const act of motion)act(t,camera)
     lastTime=t
   }
   vibration(camera)
 }
 const blocks=[
  [-2.088,-.77,-.531,.098],[-1.46,-.829,.059,.471],
  [-1.361,-.354,-.149,.232],[.63,1.443,.044,.783],[.259,.753,.129,.6],
  [DX-.176,DX+.176,DZ-.16,DZ+.175],
  ...attendants.map(([x,z])=>[x-.174,x+.174,z-.147,z+.175])
 ]
 return {update,floor:(x,z)=>x*x+z*z<76?0:null,blocks,instrument,strings,pluck,press,damp,practice}
}
