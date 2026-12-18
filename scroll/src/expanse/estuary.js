// 春江花月夜 · The two shores of the poem are held in the same space.
// Face west from the upper gallery. Look back across the sand from the boat.
window.ShanEstuary=function(T,root,land){
 'use strict'
 const {PI,abs,sin,cos,min,max,sqrt}=Math,tau=2*PI,both=[-1,1]
 const {batch,group,paint,light,rand,any,mix,tween}=ShanBrush(T,root,608199)
 const {n,ramp}=land
 const seq=(m,fn)=>Array.from({length:m+1},(_,i)=>fn(i/m,i))
 const add=([a,b,c],[x,y,z],t=1)=>[a+x*t,b+y*t,c+z*t]
 const ink=0x181a26,ash=0x503432,brown=0x7c4931,red=0xab3921,
  old=0x64312a,tile=0x41535a,reed=0xd4a358,brass=0xe6ae55,opal=0xa7cab6,
  white=0xfff3da,hair=0x231d26,skin=0xf3b68b,brick=0x5b5450
 const level=3.78,X=10,Z=-9.2,bx=-24,bz=-19.6,yaw=1.48
 const far=group(root,'远汀'),shore=group(root,'白沙洲'),house=group(root,'明月楼',X,0,Z)
 house.rotation.y=-PI/2
 const boat=group(root,'扁舟',bx,0,bz),distant=group(boat,'扁舟远影'),deck=group(boat,'船舷')
 boat.rotation.y=yaw
 boat.userData.access='moonSkiff'

 const blocks=[[X+1.38,X+2.63,Z-3.36,Z+3.36],[X-1.94,X+2.72,Z+3.19,Z+3.39],
  [X-1.94,X+2.72,Z-3.39,Z-3.19],[X-2.9,X-2.15,Z-2.28,Z-.891],
  [X-3.5,X-3.25,Z+.53,Z+.96],[4.09,4.61,-2.53,-2.12]]
 const color=(h,k=1)=>new T.Color(h).multiplyScalar(k)
 // The lamplight stays on the lacquer, silk and faces, also in the mirror pass.
 // Dark pigment remains dark. A faint dry stroke runs along the timber.
 function wash(rgb,k,grain=0){
   const m=paint.clone(),h=color(rgb,k)
   const tint='vec3('+h.toArray().join(',')+')'
   m.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 local;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n local=position;')
     shader.fragmentShader='varying vec3 local;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 p=local;
       float paper=fract(sin(dot(floor(p*vec3(91.,154.,97.)),vec3(73.76,165.21,42.3)))*32645.52);
       float stroke=cos(79.*(p.y+.43*p.z)+5.*sin(p.x+.71*p.z));
       outgoingLight+=diffuseColor.rgb*${tint};
       outgoingLight*=1.+${grain.toFixed(3)}*(paper-.5+.24*stroke);
       #include <opaque_fragment>`)
   }
   m.customProgramCacheKey=()=>tint+grain
   return m
 }
 const lacquer=wash(0xffb279,.29,.26),blue=wash(0x9dbff4,.19,.23)
 const clothes=wash(0xffcb9d,.44,.11),faces=wash(0xffd8c5,.52)
 const pale=wash(0xffe4f5,.54,.17)
 function solid(b,name,parent,material=paint){
   const mesh=b.finish(name,parent,material)
   mesh.castShadow=mesh.receiveShadow=true
   return mesh
 }
 // An uneven half-submerged tongue of silt. Its width narrows to the west
 // and its centre line doubles back against the hill at the eastern end.
 function bed(t){
   return -1+3*sin(t*tau+.1)-32*t*t-4.41*ramp(.35,.09,t)
 }
 function breadth(t){
   return .1+7.88*sqrt(max(0,sin(PI*t)))*(.86+.14*cos(12*t-.86))
 }
 function sand(x,z){
   const t=(x+14)/49
   if(t<0||t>1)return -.6
   const v=(z-bed(t))/breadth(t)
   const shore=1-v*v-.029*sin(2.1*x+.34*z)-.085*n(x*.64,z*.75)-.18*n(x*.18,.26*z)
   const tongue=-.234+(.79+1.15*ramp(.22,.56,t)+.31*n(x/6,z/4))*shore*ramp(.036,.182,t)*ramp(1,.9,t)
   const landing=1.69-.034*(x-12)**2-.043*(z+17.4)**2+.15*n(.68*x,.61*z)
   return max(tongue,landing)
 }
 function floor(x,z){
   if(abs(x-X)<4&&abs(z-Z)<4.26)return level
   if(abs(x-X)<.79&&z>Z-9.4&&z<=Z-4.26)return level-.173*Math.ceil((Z-z-4.26)/.4)
   const dx=x-bx,dz=z-bz
   const a=dx*cos(yaw)-dz*sin(yaw),b=dx*sin(yaw)+dz*cos(yaw)
   if(abs(a)<3.5&&abs(b)<.708*(1-(a/3.8)**4))return .282+.197*(a/3.8)**4
   const h=sand(x,z)
   if(h<=0)return null
   return max(h,land.height(x+root.position.x,z+root.position.z))
 }
 function spit(b,m){
   const place=(t,v)=>{
     const x=t*49-14
     const landing=17.8*ramp(3.3,7.3,x)*ramp(20.2,10.1,x)
     const z=bed(t)+1.21*breadth(t)*(v*2-1)-landing*(1-v)
     return [x,sand(x,z),z]
   }
   b.cloth(m,m>60?46:10,place,(t,v)=>{
     const [x,y,z]=place(t,v),h=y+.16*n(.9*x,z)+.2*n(.32*x,.22*z)
     return h>.97?0x709162:h>.64?0x9caa7b:h>.37?0xcfc3a0:h>.086?0xf8e8cf:h>.03?0xc3b9a2:0x92755b
   },(u,v)=>.91+.17*n(u*51,v*21)+rand(-.1,.13),true)
 }
 function landscape(){
   const b=batch(),s=batch(),grass=batch()
   spit(b,150)
   solid(b,'汀上白沙',shore,wash(0xd0ddff,.24,.28))
   for(let j=0;j<128;j++){
     const x=rand(-10,24),t=(x+14)/49,z=bed(t)+breadth(t)*rand(-.99,1.08),y=sand(x,z)
     if(y<-.13||y>1.36||x>4&&x<14&&z<-5.19)continue
     const r=rand(.09,.66),h=r*rand(.36,.82)
     const c=any([0x5b655c,0x556361,0x76897e,0x586269,0x898268,0x989385])
     for(let k=0;k<3;k++){
       const px=x+k*r*.63,pz=z+k*r*.12,w=r*(1-k*.29)
       const py=sand(px,pz)
       s.cloth(7,3,(a,v)=>[px+w*cos(a*tau)*(.93-.31*v)+v*.19*w,
         py+h*(v-.26+rand(-.081,.044))*(1-k*.29),pz+w*sin(a*tau)*(.76-.29*v)],
         c,(_,v)=>.39+.74*v,true)
       s.rings([[px+.19*w,py+.7*h*(1-k*.29),pz,.63*w,.49*w],[px+.12*w,py+.8*h*(1-k*.29),pz,0]],c,7)
     }
   }
   for(let i=0;i<237;i++){
     const x=rand(-7,25),t=(x+14)/49,z=bed(t)+breadth(t)*rand(-1,1),y=sand(x,z)
     if(y<.09||y>1.41||x>5&&x<14&&z<-5.2)continue
     const scale=rand(.28,1.12)
     for(let j=0;j<13;j++){
       const a=rand(0,tau),l=rand(.12,.59)*scale,h=rand(.16,.68)*scale,w=rand(.013,.039)*scale
       const c=any([0x78905f,0xb8bb6f,0x678766,0x8ea579])
       grass.cloth(1,3,(u,v)=>{
         const k=w*(u-.5)*(1-v*v),r=l*(.13+v*v)
         return [x+r*cos(a)+k*sin(a),y-.069+h*(1-(1-v)**2.05),z+r*sin(a)-k*cos(a)]
       },c,(_,v)=>.29+v*.86)
     }
   }
   solid(s,'汀石',shore,blue)
   solid(grass,'芳甸',shore,blue)
 }
 function lantern(b,l,x,y,z,k){
   const r=.18*k
   const bulb=(a,v)=>[x+r*cos(a*tau)*(.69+.42*sin(v*PI)),y+.49*k*(v-.5),z+r*sin(a*tau)*(.69+.42*sin(v*PI))]
   l.cloth(24,8,bulb,0xffc164,(u,v,i)=>.39+.51*sin(PI*v)+(i%2?0:.1),true)
   for(let i=0;i<10;i++)b.cord(seq(7,v=>bulb(i/10,v)),.006*k,red)
   for(const a of both)b.rings([[x,y+.242*k*a,z,r*.79],[x,y+.276*k*a,z,r*.72],[x,y+.279*k*a,z,0]],brass,11)
   b.branch([x,y-.254*k,z],[x,y-.5*k,z],.019*k,red,.031*k)
 }
 // A hip roof with a low sweep, a raised ridge and tiles following the
 // actual curve to the corners. Each of the four skirts shares its hip.
 function cover(b,h,w,d,rise,crown,detail){
   const ridge=w-d
   const point=(s,end,u,v,lift=0)=>{
     const i=2*u-1,a=end?s*(ridge+d*v):i*(ridge+d*v),r=end?i*v:s*v
     return [a,h+rise*(1-v)**1.65+(.34+.26*crown)*v*v*i**6+.09*(1-v)*i**4+lift,r*d]
   }
   for(const s of both)for(const end of [false,true]){
     const p=(u,v,lift)=>point(s,end,u,v,lift)
     b.cloth(detail?32:9,detail?8:3,(u,v)=>p(u,v),tile,(u,v)=>.75+.34*v+rand(-.067,.12))
     b.cord(seq(detail?26:8,u=>p(u,1,-.09)),.108,ash,.108,5)
     if(!end)b.cord(seq(detail?13:4,v=>p(s===1?0:1,v,.068)),.144,tile,.11,5)
     if(!detail)continue
     b.cord(seq(25,u=>p(u,1,-.17)),.031,reed)
     const m=Math.ceil((end?d:w)*(crown?7:4))
     for(let j=0;j<=m;j++){
       const u=j/m,col=j%3?tile:0x5f6965
       b.cord(seq(crown?6:3,v=>p(u,v,.035)),.02,col,.058,5)
       const [x,y,z]=p(u,1)
       if(j%2===0)b.branch([x,y-.108,z],p(u,.58,-.22),.071,brown,.064)
       if(crown)b.oval(x,y+.02,z,.071,.061,.074,tile,5)
     }
     if(!end){
       b.cord(seq(12,v=>p(s===1?1:0,v,.053)),.136,tile,.102,6)
       for(const a of both){
         const tip=p(a===1?1:0,1)
         b.branch(add(tip,[0,-.09,0]),add(tip,[0,-.43,0]),.014,brass)
         b.rings([[-.557,.086],[-.481,.054],[-.435,.029]].map(([y,r])=>[tip[0],tip[1]+y,tip[2],r]),brass,9)
       }
     }
   }
   b.cord(seq(11,t=>[(2*t-1)*ridge,h+rise+.12+.12*(2*t-1)**6,0]),.164,tile,.164,8)
   if(!crown)return
   for(const s of both){
     const mark=(u,v)=>[(ridge-.35+.71*u-.34*v)*s,h+rise+.14+.76*u**3-.07*v+.46*v*u,0]
     for(const v of [0,.5,1])b.cord(seq(9,t=>mark(t,v)),.179,tile,.067,6)
     b.cord(seq(7,t=>add(mark(t,1),[0,.074,0])),.028,reed,.014)
   }
 }
 function gallery(b,l,fine){
   const W=4.26,D=4
   b.box(0,level-.15,0,W*2,.3,D*2,old)
   b.box(0,level-.314,0,8.37,.081,7.81,red)
   b.box(0,1.39,0,6.06,3.89,5.7,ash)
   b.box(0,6.85,0,7.33,.26,6.9,ash)
   b.box(0,6.98,0,7.74,.13,7.27,red)
   b.box(0,5.28,-1.96,6.68,3.08,1.11,old)
   cover(b,6.995,5.71,4.73,2.4,1,fine)
   cover(b,3.07,4.47,4.13,.35,0,fine)
   for(const s of both){
     for(const i of [-1,0,1]){
       if(s===1&&!i)continue
       const x=i*3.23,z=s*3.02
       b.branch([x,.08,z],[x,level,z],.149,red,.132,8)
       b.branch([x,level,z],[x,6.77,z],.123,red,.115,10)
       if(!fine)continue
       b.rings([[x,level,z,.192],[x,level+.072,z,.191],[x,level+.176,z,.139],[x,level+.19,z,0]],brick,11)
       for(const y of [4.02,6.19,6.48])b.rings([[x,y,z,.129],[x,y+.043,z,.132]],brass,11)
       for(let j=0;j<3;j++){
         b.box(x,6.46+j*.136,z,.47+j*.305,.143,.32,j===1?red:old)
         b.box(x,6.47+j*.135,z,.32,.147,.53+j*.333,j===1?reed:old)
       }
     }
     for(const i of [-2,-1,0,1,2]){
       const t=i*1.23
       for(const end of [0,1]){
         const x=end?3.29*s:t,z=end?t:2.57*s
         if(!end&&s>0)continue
         const theta=end?PI*.5:0
         if(end&&i===2)continue
         b.box(x,5.26,z,1.255,3.02,.09,old,theta)
         const pane=(u,y,v,w,h,d,col,B=b)=>B.box(x+(end?v*s:u),y,z+(end?u:v*s),w,h,d,col,theta)
         for(const a of both){
           pane(0,5.48,.052*a,1.1,1.67,.017,0xc18543,l)
           if(!fine)continue
           const v=.079*a
           for(let j=-4;j<=4;j++)pane(j*.119,5.48,v,.029,1.69,.031,old)
           for(let j=-5;j<=5;j++)pane(0,5.48+.145*j,v,1.15,.025,.037,j%4===0?red:old)
           pane(0,4.246,v,1.003,.544,.03,red)
         }
       }
     }
     if(!fine)continue
     for(const end of [0,1]){
       const d=end?D-.156:W-.179
       const pos=(t,y,v=0)=>end?[s*(W-.16+v),y,d*t]:[d*t,y,(D-.156+v)*s]
       if(end&&s<0){
         for(const edge of both)b.branch(pos(edge*.261,4.66),pos(edge,4.66),.065,old,.065,8)
       }else{
         b.branch(pos(-1.04,4.66),pos(1.04,4.66),.065,old,.065,9)
         b.branch(pos(-1,4.558),pos(1,4.558),.038,reed,.038)
         b.branch(pos(-1,4.079),pos(1,4.079),.047,red,.047)
       }
       for(let j=0;j<=12;j++){
         const t=j/6-1
         if(end&&s<0&&abs(t)<.19)continue
         if(j%3===0){
           b.box(...pos(t,4.26),.143,.91,.143,red)
           b.box(...pos(t,4.745),.173,.091,.17,brass)
           b.oval(...pos(t,4.84),.067,.103,.067,reed,8)
         }else b.box(...pos(t,4.28),.056,.56,.056,red)
         if(j===12)continue
         const r=t+1/6
         b.cord([pos(t,4.585),pos(mix(t,r,.39),4.09),pos(mix(t,r,.6),4.09),pos(r,4.585)],.019,red)
       }
     }
     b.branch([s*3.62,6.73,2.62],[s*3.62,6.11,2.62],.012,old)
     lantern(b,l,s*3.62,5.98,2.62,1.26)
     b.branch([s*4.05,6.91,-1.82],[s*4.05,6.16,-1.82],.013,old)
     lantern(b,l,s*4.05,5.98,-1.82,1.19)
   }
   if(!fine)return
   for(const x of [-2.47,-1.23,0,1.23,2.47]){
     b.box(x,1.923,2.87,1.19,1.686,.109,old)
     b.box(x,2.207,2.94,1.073,.899,.043,0x77493a)
     for(let i=-3;i<=3;i++)b.box(x+i*.142,2.207,2.98,.037,.91,.051,ash)
     for(let i=-2;i<=2;i++)b.box(x,2.207+i*.167,2.96,1.08,.034,.052,brown)
   }
   for(let i=0;i<13;i++){
     const h=level-.173*(i+1),x=-4.46-.4*i
     b.box(x,h-.12,0,.41,.24,1.58,brown)
     for(const s of both)if(i%3===0)b.box(x,h+.35,.772*s,.123,1.03,.127,red)
   }
   for(const t of [0,1,2]){
     for(const s of both)b.box(-4.83-t*2,1.3,.69*s,.15,3.15-t*.63,.16,old)
   }
   for(const s of both)b.branch([-4.1,4.62,s*.772],[-9.59,2.24,s*.772],.065,old)
   for(let i=-14;i<=14;i++)b.box(0,level-.009,.273*i,8.44,.023,.267,i%3?brown:0x895338)
 }
 // Twigs are attached to a few long calligraphic limbs. A flower's petals
 // share a calyx, but have their own shape, vein and colour on both sides.
 const wind={value:0}
 const fallFrom=[]
 function petals(b,where){
   const m=pale.clone()
   m.onBeforeCompile=shader=>{
     pale.onBeforeCompile(shader)
     shader.uniforms.drift=wind
     shader.vertexShader='uniform float drift; varying vec2 petal;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       petal=uv;
       float w=sin(drift*.84+position.y*1.7+position.x*.52);
       transformed.z+=.033*w;
       transformed.y+=.019*w+.024*sin(drift*.61+position.z);
     `)
     shader.fragmentShader='varying vec2 petal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 q=petal*2.-1.;
       float f=atan(q.y,q.x);
       float r=length(q);
       float a=cos(5.*f);
       float edge=.76+.28*a-.086*cos(10.*f);
       if(r>edge) discard;
       vec3 heart=mix(vec3(.46,.026,.028),vec3(1.,.71,.19),smoothstep(.87,.94,cos(13.*f))*smoothstep(.03,.17,r));
       diffuseColor.rgb=mix(heart,diffuseColor.rgb,smoothstep(.08,.69,r+.21*a));
       diffuseColor.rgb*=.87+.23*r+.071*cos(28.*f);
     `)
   }
   m.customProgramCacheKey=()=>'peach-bloom'
   const flowers=b.finish('月照花林',where,m)
   const geo=flowers.geometry,uv=new Float32Array(geo.attributes.position.count*2)
   for(let i=0;i<uv.length;i+=8)uv.set([0,0,1,0,1,1,0,1],i)
   geo.setAttribute('uv',new T.BufferAttribute(uv,2))
 }
 function grove(){
   const limbs=batch(),buds=batch(),leaves=batch()
   function limb(path,width,tip,size){
     const p=path.map(v=>new T.Vector3(...v)),curve=new T.CatmullRomCurve3(p)
     const count=path.length*3
     const pts=seq(count,t=>curve.getPoint(t)),norm=curve.computeFrenetFrames(count,false)
     const surface=(u,v,i,j)=>{
       const a=u*tau,r=mix(width,tip,v)*(.95+.061*cos(a*5+5*v)+.043*sin(13*a-3*v)+.105*cos(17*v))
       return pts[j].clone().addScaledVector(norm.normals[j],r*cos(a)).addScaledVector(norm.binormals[j],r*sin(a)).toArray()
     }
     limbs.cloth(11,count,surface,0x49342f,(u,v)=>.86+.24*cos(29*u+4*v)+rand(-.089,.12))
     for(let i=0;i<(size>.87?3:1);i++){
       const u=rand(),trace=seq(count,(v,j)=>surface(u+.026*sin(2*v),v,0,j))
       limbs.cord(trace,.014*size,i%2?0x866558:0x2b2727,.002*size,4)
     }
   }
   const pink=[0xfff6e9,0xffeff1,0xffd6dd,0xffe7f0,0xffccd6,0xffbac8,0xf5acc5]
   function floret(p,r,shade){
     const a=rand(0,tau),v=rand(.03,3.04),b=rand(-1,1)
     const right=[r*cos(a),0,r*sin(a)],up=[r*sin(a)*cos(v),r*sin(v),-r*cos(a)*cos(v)]
     const edge=(i,j)=>add(add(p,right,i+.12*b*j),up,j)
     buds.plane(edge(-1,-1),edge(1,-1),edge(1,1),edge(-1,1),any(pink),shade)
   }
   function spray(a,b,size,heavy){
     const k=rand(.35,.6),p=add(tween(a,b,k),[rand(-.22,.22),rand(-.26,.22),rand(-.17,.23)],size)
     limbs.cord([a,p,b],.034*size,0x392527,.009*size)
     for(let j=0;j<heavy;j++){
       const t=rand(.09,1),base=t<k?tween(a,p,t/k):tween(p,b,(t-k)/(1-k))
       const tip=add(base,[rand(-.47,.44),rand(-.24,.71),rand(-.49,.58)],size)
       const shade=rand(.57,1.08)
       limbs.branch(base,tip,.012*size,0x694037,.003,4)
       for(let i=0;i<10;i++){
         const joint=tween(base,tip,rand(.32,1.16))
         const loc=add(joint,[rand(-.114,.126),rand(-.096,.134),rand(-.143,.111)],size)
         floret(loc,rand(.047,.113)*size,shade)
         if(i===3&&rand()<.39){
           const v=add(joint,[rand(-.19,.22),rand(.05,.23),rand(-.18,.19)],size)
           leaves.plane(joint,add(loc,[.031,.024,-.034]),v,add(loc,[-.028,.02,.032]),0x7da476)
         }
       }
       if(t>.44&&size>.87)fallFrom.push(tip)
     }
   }
   function tree(x,z,size,angle){
     const y=sand(x,z)-.12
     const transform=([i,j,k])=>[x+size*(i*cos(angle)+k*sin(angle)),y+size*j,z+size*(k*cos(angle)-i*sin(angle))]
     const base=transform([0,0,0])
     for(let i=0;i<6;i++){
       const a=rand(0,tau),u=rand(.48,1.37)
       const r=add(base,[cos(a),0,sin(a)],u*size)
       r[1]=sand(r[0],r[2])
       limbs.branch(add(base,[0,.38*size,0]),r,.19*size,0x382c2e,.048,7)
     }
     const parts=[
       [.37,.087,[[0,-.11,0],[-.09,.84,.48],[.14,1.3,1.17],[-.27,1.84,1.61],[-.53,2.73,1.79],[-1.04,3.61,2.03],[-.84,4.27,2.39],[-1.09,4.73,2.61]]],
       [.18,.026,[[-.06,1.56,1.35],[-1.16,1.59,1.83],[-1.65,2.18,2.43],[-2.23,2.37,2.6],[-2.89,2.77,2.6],[-3.64,3.23,3.35]]],
       [.133,.021,[[-.51,2.69,1.79],[.33,3.35,1.44],[.65,3.83,.44],[1.3,4.32,-.08],[1.89,4.39,-.71],[2.38,5.29,-.69]]],
       [.136,.034,[[-.88,3.39,1.95],[-1.43,3.89,1.38],[-2.14,4.1,1.44],[-2.72,4.89,1.12],[-3.35,5.17,1.39]]],
       [.08,.027,[[-.89,4.26,2.32],[-.58,4.47,3.22],[-.1,4.58,3.64],[.13,5.07,4.13]]],
       [.079,.021,[[-.93,4.31,2.45],[-1.37,4.87,2.3],[-1.31,5.49,2.35],[-1.88,5.91,2.53]]],
       [.082,.021,[[-2.13,2.37,2.62],[-2.7,2.26,3.52],[-3.69,2.52,4.32],[-4.39,2.49,4.52]]],
       [.107,.021,[[.11,1.31,1.19],[.26,1.56,2.11],[.1,2.07,3.12],[.32,2.13,3.64],[.14,2.55,4.64]]]
     ]
     for(const [w,r,path] of parts){
       const points=path.map(transform)
       limb(points,w*size,r*size,size)
       for(let j=2;j<points.length;j++){
         for(let i=0;i<(size>.87?5:2);i++){
           const at=tween(points[j-1],points[j],rand(.21,1))
           const reach=add(at,[rand(-1.51,1.25),rand(.16,1.52),rand(-1.36,1.24)],size)
           spray(at,reach,size,size>.87?6:4)
         }
       }
     }
   }
   tree(4.18,-2.41,1.08,.09)
   tree(11.8,-4.05,.84,.92)
   tree(16.6,-11.3,.85,.97)
   tree(8.08,-15.8,.71,-1.27)
   solid(limbs,'欹枝',shore,blue)
   solid(leaves,'嫩叶',shore,blue)
   petals(buds,shore)
 }
 // Heads face +Z in their own frames. A measured outline from chin to
 // hairline gives the same person a profile and a three-quarter view.
 let lady,guest
 function head(parent,y,z,woman){
   const base=group(parent,woman?'玉簪':'回首',0,y,z),face=batch(),locks=batch(),pin=batch()
   const outline=[[-.136,0,.052,.01],[-.122,.047,.044,.041],[-.093,.072,.021,.075],[-.061,.088,.005,.095],[-.021,.098,-.002,.105],[.025,.102,-.002,.102],[.072,.095,-.002,.096],[.098,.081,-.001,.07],[.12,.047,0,.041],[.125,0,0,0]]
   const bare=woman?0xffd5bd:0xc28761
   face.rings(outline.map(([h,r,a,d])=>[0,h,a,r,d]),bare,27)
   face.rings([[0,-.047,.104,.003,.002],[0,-.041,.106,.012,.009],[0,-.035,.108,.012,.011],[0,.016,.093,.008,.008]],bare,13)
   face.cord([[-.021,-.067,.095],[-.007,-.066,.102],[0,-.068,.103],[.006,-.066,.102],[.021,-.067,.095]],.0038,woman?0xbe362c:0x8b4d41,.003)
   face.oval(0,-.071,.099,.014,.005,.004,woman?0xcc4135:0x8d523c,9)
   if(woman)for(const s of [-1,0,1])face.oval(.005*s,.044-.003*abs(s),.098,.0028,.006,.002,0xbb312c,7,.66*s)
   for(const a of both){
     face.oval(.094*a,-.034,-.005,.016,.032,.019,bare,10,-.16*a)
     face.cord([[.015*a,.018,.101],[.033*a,.025,.095],[.05*a,.026,.087],[.065*a,.022,.077],[.075*a,.017,.067]],woman?.004:.007,hair,.0018)
     face.cord([[.018*a,-.009,.102],[.034*a,-.005,.098],[.052*a,-.006,.09],[.061*a,-.003,.081]],.0022,hair,.0029)
     face.oval(.036*a,-.01,.097,.0067,.006,.003,ink,9)
     face.cord([[.02*a,-.014,.101],[.037*a,-.015,.097],[.053*a,-.011,.088]],.0013,0xa05a43)
   }
   locks.oval(0,.032,-.046,.116,.129,.113,hair,21)
   locks.oval(0,-.029,-.101,.082,.096,.069,hair,17)
   for(const a of both){
     locks.oval(a*.051,.077,.007,.074,.079,.096,hair,17,a*.66)
     locks.oval(a*.092,.018,.03,.017,.067,.033,hair,13,-.27*a)
     for(let i=0;i<7;i++){
       const delta=i/7
       locks.cord(seq(9,t=>[a*(.038+.075*sin(PI*t))*(.28+.72*delta),.168-.148*t**2-.043*delta,.071*cos(PI*t)-.016-.06*t]),.005,i%3?hair:0x4e3127)
     }
   }
   if(woman){
     locks.oval(0,.15,-.064,.115,.094,.124,hair,20)
     locks.oval(.015,.218,-.07,.077,.089,.078,hair,20,-.25)
     locks.oval(-.031,.199,-.111,.088,.08,.062,hair,16)
     for(let i=0;i<13;i++)locks.cord(seq(11,t=>{
       const a=t*tau,r=.066+.031*t
       return [.012+r*cos(a),.158+.092*sin(a)+.0042*i,-.08+.0036*i-r*sin(a)*.7]
     }),.004,i%4?hair:0x45332b)
     pin.cord([[-.166,.178,-.028],[.185,.135,-.081]],.006,brass,.004,8)
     for(const a of both){
       pin.oval(.168*a,.156-.021*a,-.076,.013,.015,.016,opal,8)
       for(let j=0;j<5;j++){
         const f=j*tau/5
         pin.oval(.112*a,.121+.025*cos(f),-.046+.026*sin(f),.013,.014,.016,white,8)
       }
       pin.oval(.123*a,.121,-.046,.017,.014,.017,brass,9)
       for(let j=0;j<3;j++){
         const x=(.154+.015*j)*a,y=.159-.021*a,h=.119+.031*j
         pin.branch([x,y,-.074],[x,y-h,-.074],.0018,brass)
         for(let k=0;k<4;k++)pin.oval(x,y-h+.015*k,-.074,.0043,.0048,.0048,k%2?brass:opal,7)
         pin.oval(x,y-h-.007,-.074,.006,.01,.006,opal,8)
       }
       pin.oval(.105*a,-.063,0,.005,.011,.005,white,7)
     }
   }else{
     locks.rings([[0,.042,-.033,.126,.142],[0,.128,-.043,.129,.149],[0,.176,-.059,.102,.108],[0,.182,-.069,.062,.081],[0,.183,-.071,0]],ink,18)
     locks.oval(0,.18,-.087,.068,.064,.068,ink,14)
     for(const s of both){
       locks.oval(s*.028,-.057,.095,.036,.007,.009,hair,10,-s*.16)
       locks.cord([[0,.072,-.169],[.08*s,.011,-.201],[.119*s,-.166,-.268],[.12*s,-.37,-.271]],.014,ink,.009)
     }
     for(let i=-14;i<=14;i++){
       const x=.0032*i
       locks.cord([[x,-.11,.081-abs(x)*.22],[x*.91,-.152,.094],[x*.64,-.199+abs(x)*.94,.089]],.0039,hair,.001)
     }
   }
   solid(face,'眉眼',base,faces)
   solid(locks,'绾发',base,clothes)
   if(woman)solid(pin,'步摇',base,clothes)
   return base
 }
 // The gathered edge of each wide sleeve follows the wrist onto the rail.
 function balcony(){
   const figure=group(house,'楼上人',.77,level,3.414)
   const robe=batch(),jewels=batch()
   figure.userData.access='moonRoom'
   lady=head(figure,1.519,.057,true)
   const azure=0x6cabaa,russet=0xc84b36,cuff=0xdfaa61
   robe.branch([0,1.249,.023],[0,1.446,.042],.048,0xffd1ae,.043,16)
   const pleat=(u,v,bias=0)=>{
     const a=tau*u+.27*v,k=1-v
     const w=1+.06*sin(13*a+v)+.023*cos(22*a+v)
     const r=.138+.211*k**1.51+bias
     return [r*w*cos(a),.013+1.061*v+.009*cos(a*13)*k,-.129*k*k+(.122+.263*k*k+bias)*sin(a)*w]
   }
   robe.cloth(87,14,(u,v)=>pleat(u,v),white,(u,v)=>.83+.13*cos(13*tau*u+4.51*v)+.12*v,true)
   for(const [v,w,c] of [[.019,.068,azure],[.096,.009,cuff],[.119,.006,russet],[.87,.092,russet],[.959,.01,brass]]){
     robe.cloth(90,2,(u,k)=>pleat(u,v+k*w,.006),c,1,true)
   }
   for(let i=0;i<23;i++)for(let j=0;j<5;j++){
     const p=pleat(i/23+.0038*cos(j*tau/5),.154+.0118*sin(j*tau/5),.006)
     jewels.oval(...p,.006,.008,.006,j%2?cuff:russet,6)
   }
   robe.rings([[0,1.007,.006,.128,.117],[0,1.109,.021,.146,.127],[0,1.187,.042,.157,.123],[0,1.25,.043,.164,.103],[0,1.301,.037,.139,.066],[0,1.336,.024,.056,.054]],azure,21)
   for(const s of both){
     const rim=[[-s*.047,1.336,.072],[-s*.086,1.294,.112],[.018*s,1.194,.166],[.127*s,1.052,.093]]
     robe.cord(rim,.016,white,.017,9)
     robe.cord(rim.map(([x,y,z])=>[x+s*.004,y+.003,z+.013]),.004,cuff)
     const sleeve=(u,v,trim=0)=>{
       const a=u*tau,dx=.164+.076*sin(PI*v)-.037*v
       const h=.087+.124*v+.101*sin(v*PI)
       const f=1+.067*sin(7*a-3.1*v)+.025*cos(11*a)
       return [s*dx+(.089-.016*v+trim)*f*cos(a),
         1.299-.277*v-.059*sin(PI*v)-h+h*f*sin(a),.014+.292*v+.097*v*(1+sin(a))*.5+trim]
     }
     robe.cloth(32,12,(u,v)=>sleeve(u,v),white,(u,v)=>.79+.16*cos(7*tau*u-3*v)+.079*v)
     for(const [v,w,c] of [[.89,.096,azure],[.864,.027,cuff],[.992,.009,cuff]]){
       robe.cloth(32,1,(u,t)=>sleeve(u,v+t*w,.002),c)
     }
     robe.oval(.162*s,1.208,.019,.089,.096,.082,white,14)
     const x=s*.128
     robe.oval(x,.986,.397,.038,.019,.046,skin,12)
     for(let j=0;j<4;j++){
       const dx=x+(j-1.5)*.016
       robe.cord([[dx,.987,.41],[dx+.005,.97,.446],[dx+.007,.955,.462-.006*abs(j-1)]],.0083,skin,.0067)
     }
     robe.oval(x-.037*s,.98,.411,.011,.011,.021,skin,8)
   }
   // One silk stole from hem to hem. Transport a width vector with the
   // folds over each shoulder, so neither cut end points through the robe.
   const shawl=batch()
   for(const a of both){
     const guide=[[0,1.112,-.159,0,.065,0],[.124,1.133,-.139,.013,.067,.014],
       [.184,1.217,-.105,.041,.028,.023],[.192,1.322,.006,.046,-.002,.01],
       [.216,1.287,.092,.042,-.014,.024],[.279,1.134,.141,.032,-.032,.026],
       [.324,.961,-.057,.018,-.064,.011],[.337,.702,-.293,.052,-.029,-.018],
       [.324,.447,-.497,.034,.02,-.044],[.281,.285,-.681,.038,-.034,-.021]]
     const spine=new T.CatmullRomCurve3(guide.map(row=>new T.Vector3(...row)))
     const width=new T.CatmullRomCurve3(guide.map(row=>new T.Vector3(...row.slice(3))))
     const wrap=(u,v)=>{
       const p=spine.getPoint(v).addScaledVector(width.getPoint(v),2*u-1)
       return [a*p.x,p.y,p.z+.009*cos(u*14)]
     }
     shawl.cloth(9,56,wrap,russet,(u,v)=>.93+.21*cos(14*u+3*v))
     for(const edge of [0,1])shawl.cord(seq(52,t=>wrap(edge,t)),.0034,cuff)
   }
   const silkMat=clothes.clone()
   silkMat.onBeforeCompile=shader=>{
     clothes.onBeforeCompile(shader)
     shader.uniforms.drift=wind
     shader.vertexShader='uniform float drift;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float sway=1.-smoothstep(.26,1.,position.y);
        transformed.x+=.088*sway*sin(2.4*position.y-1.29*drift);
        transformed.z+=.054*sway*cos(3.3*position.y+drift);
     `)
   }
   silkMat.customProgramCacheKey=()=>'brocade-wind'
   solid(shawl,'随风披帛',figure,silkMat)
   solid(robe,'襦裙',figure,clothes)
   solid(jewels,'裙上绣花',figure,clothes)
   const table=batch(),fire=batch(),drapes=batch()
   const x=-1.63,y=level+.847,z=2.52
   table.box(x,y-.047,z,1.48,.094,.71,red)
   table.box(x,y-.117,z,1.38,.047,.61,brass)
   table.box(x,y-.229,z,1.22,.17,.526,red)
   for(const a of both)for(const b of both)table.box(x+a*.558,y-.48,z+b*.243,.076,.73,.075,old)
   const lens=group(house,'妆镜台',x,y+.41,z-.041)
   lens.rotation.set(-.225,.533,0)
   const brasswork=batch(),mirror=batch()
   for(const a of both){
     brasswork.cord([[a*.269,-.399,.081],[a*.297,-.293,.011],[a*.268,.022,.016]],.021,brass)
     brasswork.box(a*.267,-.388,.021,.091,.045,.32,brass)
   }
   const radius=.243
   const rim=(f,r,d)=>[r*cos(tau*f),r*sin(tau*f),d]
   for(const a of both){
     brasswork.cord(seq(48,t=>rim(t,radius,.014*a)),.014,brass)
     for(let j=0;j<52;j++)brasswork.oval(...rim(j/52,radius,.026*a),.006,.006,.007,opal,5)
   }
   brasswork.branch([0,0,-.024],[0,0,.016],radius,reed,radius,47)
   mirror.cloth(56,8,(u,v)=>rim(u,v*radius,.022),0xdacbaa,(u,v)=>.36+.39*v+.181*sin(u*tau)*v)
   mirror.cloth(56,1,(u,v)=>rim(u,v*radius,-.023),reed)
   solid(brasswork,'铜镜架',lens,lacquer)
   // The bronze catches the river moon only at the reflected angle.
   const specular=light.clone()
   specular.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 returns;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec3 world=(modelMatrix*vec4(position,1.)).xyz;
       returns=reflect(normalize(world-cameraPosition),normalize(mat3(modelMatrix)*vec3(0.,0.,1.)));
     `)
     shader.fragmentShader='varying vec3 returns;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 reflected=normalize(returns);
       float bright=length(reflected-normalize(vec3(-1.,.144,-.3)));
       outgoingLight*=vec3(.31,.46,.71)*(.79+.42*reflected.y);
       outgoingLight+=vec3(.6,.53,.31)*exp(-5.4*bright)+vec3(.9,.85,.77)*(1.-smoothstep(.04,.052,bright));
       #include <opaque_fragment>`)
   }
   mirror.finish('镜面',lens,specular)
   table.rings([[x-.46,y,z,.114],[x-.46,y+.071,z,.126],[x-.46,y+.086,z,.098],[x-.46,y+.087,z,0]],red,17)
   table.rings([[x-.46,y+.064,z,.13],[x-.46,y+.074,z,.13]],brass,17)
   const L=x+.644
   table.rings([[L,y,z,.081],[L,y+.06,z,.039],[L,y+.219,z,.018],[L,y+.266,z,.082],[L,y+.292,z,.091],[L,y+.291,z,0]],brass,14)
   fire.oval(L,y+.353,z,.021,.072,.021,0xffc260,9,-.19)
   fire.oval(L,y+.336,z+.008,.018,.038,.018,0xfff4bc,9)
   for(const a of both){
     const panel=(u,v)=>[a*(1.197+1.44*u+.722*sin(PI*v)**1.4*(1-u)+.11*sin(5*v+.09*u)),6.71-2.771*v+.088*cos(u*18+3*v)*v,1.95+.174*sin(31*u+3*v)*(.75+.25*cos(tau*v))+.19*sin(tau*v)]
     drapes.cloth(36,19,panel,0xf7a984,(u,v)=>.69+.28*cos(31*u+3*v))
     table.cord(seq(27,t=>panel(0,t)),.011,brass)
     table.cord(seq(35,t=>add(panel(t,.528),[0,0,.02])),.023,brass)
   }
   const gauze=clothes.clone()
   gauze.transparent=true;gauze.opacity=.59;gauze.depthWrite=false
   drapes.finish('玉户帘中',house,gauze)
   fire.finish('灯芯',house,light)
   solid(table,'奁与灯盏',house,lacquer)
 }
 // A traveller sitting across the forward thwart with an unfolded letter.
 // The skiff has no fixed bearing of its own. Both figures turn to one gaze.
 function skiff(fine){
   const b=batch(),lighted=batch()
   const shape=(u,h,a)=>{
     const q=2*u-1
     return [3.91*q*(.963+.037*h),.484*h+.31*q**4+.093*q**5,a*.798*(1-.948*q**4)*(.72+.28*h)]
   }
   const shelter=(u,v,lift=0)=>[-2.371+2.549*u,.512+(1.21+lift)*sin(PI*v),(.754+lift)*cos(PI*v)]
   for(const a of both){
     const m=fine?6:1
     for(let j=0;j<m;j++)b.cloth(fine?33:13,1,(u,v)=>shape(u,-.44+1.44*(j+v)/m,a),j===5?red:j%2?old:brown)
     b.cord(seq(fine?38:9,t=>shape(t,1,a)),.057,ash,.057)
     if(!fine)continue
     b.cord(seq(42,t=>shape(t,.936,a)),.015,reed)
     b.cord(seq(36,t=>shape(t,.27,a)),.021,ink)
     for(let j=2;j<20;j++)b.branch(shape(j/21,.41,a*.97),shape(j/21,.99,a*.95),.027,brown,.038)
   }
   for(const i of [0,1])b.plane(shape(i,-.44,-1),shape(i,1,-1),shape(i,1,1),shape(i,-.44,1),ash)
   const steps=fine?28:2
   for(let i=0;i<steps;i++)b.cloth(2,1,(u,v)=>shape((i+u)/steps,.58,v*2-1),i%2?0x915633:brown)
   b.cloth(fine?56:6,fine?16:7,(u,v)=>shelter(u,v),0xac885d,(u,v,i)=>i%2?.71:.99)
   for(let j=0;j<6;j++){
     const u=j/5
     if(fine)b.cord(seq(20,t=>shelter(u,t,.019)),.034,ash)
   }
   if(fine){
     for(let j=0;j<65;j++)b.cord(seq(9,t=>shelter(j/64,t,.002)),.009,j%3?reed:brown,.009,4)
     for(const j of [0,1,5,6])b.cord(seq(23,t=>shelter(j/6,t,.027)),.016,j%2?old:reed)
     for(const j of [.149,.695,.831,.903])b.cloth(3,1,(u,v)=>shape(j+.035*u,.916,v*2-1),brown)
     b.box(1.47,.43,0,.45,.096,1.479,brown)
     for(const a of both)b.box(1.47,.381,.547*a,.288,.211,.092,ash)
     b.branch([-3.828,.81,-.462],[.883,.592,-.624],.037,reed,.024)
     b.oval(-3.246,.784,-.472,.639,.043,.113,0xa57139,14,-.039)
     for(let i=0;i<5;i++){
       b.cord(seq(22,u=>[2.661+cos(tau*u)*(.284+i*.013),.362+.016*i,sin(tau*u)*.22-.172]),.012,i%2?reed:brown)
     }
     b.branch([.353,.486,.531],[.353,1.471,.531],.019,brass)
     b.branch([.341,1.47,.531],[.803,1.454,.531],.019,brass)
     b.branch([.71,1.47,.531],[.71,1.187,.531],.014,old)
     lantern(b,lighted,.71,1.079,.531,.72)
     const luggage=group(deck,'行囊',-.11,.293,.089),roll=batch()
     for(let j=0;j<3;j++){
       const x=j*.192-.37
       roll.branch([x,.122,-.39],[x,.122,.38],.089,white,.092,9)
       for(const a of both)roll.branch([x,.122,.167*a],[x,.122,.193*a],.094,red,.092,9)
     }
     solid(roll,'缣素',luggage,lacquer)
     const man=group(deck,'舟中人',1.531,.478,0)
     man.rotation.y=-.248
     const robe=batch(),letter=batch()
     const green=0x447f80,cloud=0x9ac4b0
     robe.oval(0,.107,.038,.209,.118,.166,ink,16)
     robe.rings([[0,.037,.018,.244,.183],[0,.103,0,.226,.192],[0,.246,-.047,.181,.144],[0,.459,-.033,.201,.173],[0,.581,-.024,.22,.121],[0,.655,-.022,.152,.093],[0,.675,-.029,.074,.075]],green,22)
     robe.rings([[0,.176,-.016,.209,.174],[0,.228,-.03,.203,.165]],ash,22)
     robe.branch([0,.592,-.018],[0,.735,.008],.058,skin,.052,12)
     guest=head(man,.819,.013,false)
     for(const a of both){
       // One collar laps over the other, ending in the sash.
       const edge=a<0?[[-.043,.666,.048],[-.081,.608,.092],[-.038,.553,.126],[.061,.423,.141],[.137,.286,.077],[.158,.219,.073]]:
         [[.043,.671,.047],[.071,.604,.097],[.05,.555,.132],[.001,.496,.145]]
       const fold=new T.CatmullRomCurve3(edge.map(p=>new T.Vector3(...p)))
       const path=seq(18,t=>fold.getPoint(t).toArray())
       robe.cord(path,.022,0xf7ebc8,.012,10)
       robe.cord(path.map(([x,y,z])=>[x+.011*a,y,z+.011]),.0033,reed,.0025)
       robe.oval(a*.121,.074,.191,.127,.143,.317,green,14)
       robe.oval(a*.119,-.061,.434,.101,.176,.098,ink,12)
       robe.oval(a*.121,-.17,.487,.085,.057,.133,ash,9)
       const arm=(u,v)=>{
         const f=tau*u,k=.136+.099*v
         return [a*(.183+.114*sin(PI*v)-.041*v)+.083*cos(f),.636-.226*v-.142*sin(PI*v)-k+k*sin(f),-.052+.381*v+.061*sin(f)*v]
       }
       robe.cloth(24,11,arm,green,(u,v)=>.93+.19*cos(u*38+5*v))
       robe.oval(.176*a,.513,-.041,.092,.122,.113,green,10)
       robe.cloth(24,2,(u,v)=>add(arm(u,.91+v*.09),[0,0,.003]),cloud)
       const hand=[a*.14,.383,.388]
       robe.oval(...hand,.044,.028,.036,skin,13)
       for(let i=0;i<4;i++)robe.oval(a*(.136+.01*i),.381-.009*i,.406,.012,.012,.026,skin,8,.14)
     }
     const page=(u,v)=>[(u-.5)*.281,.374+v*.132+.008*cos(tau*u),.413-v*.076-.031*sin(PI*u)]
     letter.cloth(18,4,page,white)
     solid(robe,'青衫',man,clothes)
     // The letter is folded silk. Apply the same verse to its curved
     // surface in the browser and keep the solid geometry in headless tests.
     const paper=clothes.clone()
     paper.onBeforeCompile=clothes.onBeforeCompile
     paper.customProgramCacheKey=clothes.customProgramCacheKey
     const hand=solid(letter,'尺素',man,paper)
     const uv=[]
     for(let v=0;v<=4;v++)for(let u=0;u<=18;u++)uv.push(u/18,v/4)
     hand.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     if(typeof document!=='undefined'){
       const sheet=document.createElement('canvas')
       sheet.width=768;sheet.height=416
       const ctx=sheet.getContext('2d')
       ctx.fillStyle='#fcf2dc';ctx.fillRect(0,0,768,416)
       for(const a of [19,26,390,397]){
         ctx.fillStyle='#be9580';ctx.fillRect(26,a,716,1)
       }
       ctx.font='50px Brush, KaiTi, STKaiti, serif'
       ctx.textAlign='center'
       const verse=['此時相望不相聞','願逐月華流照君']
       for(const [i,line] of verse.entries())for(const [j,c] of [...line].entries()){
         ctx.fillStyle=j%3?'#2b1a14':'#584236'
         ctx.fillText(c,489-i*167+3*sin(j*4),73+j*50+3*i)
       }
       ctx.fillStyle='#993829';ctx.fillRect(176,295,55,54)
       ctx.font='43px Brush, KaiTi, STKaiti, serif'
       ctx.fillStyle='#fcf2dc';ctx.fillText('月',203,338)
       paper.map=new T.CanvasTexture(sheet)
       paper.map.colorSpace=T.SRGBColorSpace
     }
   }
   solid(b,'箬篷桂棹',fine?deck:distant,lacquer)
   if(fine)lighted.finish('船灯',deck,light)
 }
 skiff(false)
 const farBank=batch(),farHouse=batch(),farLight=batch()
 for(const [x,z,h] of [[4.2,-2.45,1.08],[11.8,-4.05,.84],[16.6,-11.3,.85],[8.08,-15.8,.71]]){
   const y=sand(x,z)
   farBank.cord([[x,y,z],[x,y+1.68*h,z+h],[x-.4*h,y+4.16*h,z+1.7*h]],.34*h,ash,.07*h)
   for(const [dx,dy,dz] of [[-.8,4.67,1.6],[-2.7,3.29,2.5],[.7,3.57,1.25],[.3,2.91,3.36]])
     farBank.oval(x+h*dx,y+dy*h,z+dz*h,1.51*h,1.21*h,1.48*h,0xffc4d0,5)
 }
 spit(farBank,37)
 farBank.finish('沙洲远影',far,blue)
 gallery(farHouse,farLight,false)
 for(const [obj,mat] of [[farHouse,lacquer],[farLight,light]]){
   const mesh=obj.finish('重檐远影',far,mat)
   mesh.position.set(X,0,Z);mesh.rotation.y=-PI/2
 }
 // A petal descends from a twig, turns on its long axis, touches sand
 // or water and then drifts. Evaluate from the same absolute time in both
 // panes, including a second visit after a gesture.
 let event=-50,impactX=0,impactZ=0,drift
 function ripple(t,x,z){
   event=t
   impactX=x
   impactZ=z
 }
 function current(){
   const ring=new T.RingGeometry(.967,1,82).rotateX(-PI*.5)
   const rim=(name,c)=>{
     const m=new T.Mesh(ring,new T.MeshBasicMaterial({color:c,side:T.FrontSide,
       transparent:true,depthWrite:false}))
     m.name=name;m.userData.noTouch=true;m.renderOrder=3
     shore.add(m)
     return m
   }
   const echo=seq(3,(t,i)=>rim('水成文',i%2?0x4f8191:0xd8f9ff))
   const drops=seq(4,()=>rim('落花入水',0xbed2de))
   function touch(m,x,z,v,reach,gain){
     m.visible=v>0&&v<1
     if(!m.visible)return
     const r=.054+reach*sqrt(v)
     m.position.set(x,.011,z)
     m.scale.set(r,1,.958*r)
     m.material.opacity=gain*sin(PI*v**.67)
   }
   const count=202,g=new T.BufferGeometry()
   const pos=new T.BufferAttribute(new Float32Array(21*count),3).setUsage(T.DynamicDrawUsage)
   const col=new Float32Array(pos.array.length),indices=[],seeds=[]
   const tips=fallFrom.filter(([x,y,z])=>z>-7.2&&y>2)
   for(let i=0;i<count;i++){
     const [x,y,z]=any(tips),d=rand(.7,1.18),a=rand(0,tau)
     const p=i*7,petal=color(any([0xffdfdf,0xf9d7df,0xe693a7,0xfac4c8]),rand(.56,.96))
     const h=y/d+.02,r=rand(.021,.051)
     seeds.push({x,y,z,r,h,a,d,delay:rand(0,17),current:rand(.52,.86)})
     color(0xfe9dae,.55).toArray(col,p*3)
     for(let j=0;j<6;j++){
       indices.push(p,p+j+1,p+(j+1)%6+1)
       petal.toArray(col,(p+j+1)*3)
     }
   }
   g.setAttribute('position',pos)
   g.setAttribute('color',new T.BufferAttribute(col,3))
   g.setIndex(indices)
   const petals=new T.Mesh(g,light)
   petals.name='春江落花';petals.userData.noTouch=true
   petals.frustumCulled=false
   shore.add(petals)
   return (t,age)=>{
     const gust=age>=0&&age<5?sin(PI*age/5):0
     for(let i=0;i<echo.length;i++)touch(echo[i],impactX,impactZ,(age-i*.191)/3.2,3.35,.79-i*.085)
     let k=0
     for(let i=0;i<count;i++){
       const seed=seeds[i],{x,y,z,r,h,a,d,delay}=seed,p=i*7
       const time=(t+delay)%(h+5),v=time/h,grounded=max(0,time-h)
       const f=min(1,v),w=f*gust
       const dx=-f*2.46+.41*sin(2.12*time)*sin(PI*f)-w*.36
       const dz=seed.current*min(h,time)+.234*cos(a+time*2.5)*sin(PI*f)
       let X=x+dx,Z=z+dz
       const soil=sand(X,Z)
       const onWater=soil<0
       if(onWater&&grounded){
         if(i%3===0&&grounded<1.45&&k<drops.length)touch(drops[k++],X,Z,grounded/1.45,.432,.386)
         X-=grounded*.34;Z+=.152*grounded
       }
       const Y=max(.012,soil+.018,y-d*time+.137*sin(PI*f)*cos(a+time*3.81))
       const s=r*ramp(0,.21,time)*ramp(h+5,h+3.6,time)
       const rot=a+1.47*min(h,time)+.25*grounded,pitch=.27+1.16*cos(a+4.18*time)
       const tilt=pitch*ramp(.09,.376,Y-max(0,soil)),u=cos(rot),q=sin(rot)
       pos.setXYZ(p,X,Y,Z)
       for(let j=0;j<6;j++){
         const f=tau*j/6,lon=s*(cos(f)+.13),lat=.67*s*sin(f)
         pos.setXYZ(p+j+1,X+lon*u-lat*q*cos(tilt),Y+lat*sin(tilt)+.17*s,Z+lon*q+lat*u*cos(tilt))
       }
     }
     while(k<drops.length)drops[k++].visible=false
     pos.needsUpdate=true
   }
 }

 let built=false
 function update(t,dt,near,camera,hush,ride,view){
   wind.value=t
   boat.position.y=.023*sin(1.29*t)
   boat.rotation.set(.016*sin(.88*t),yaw+.023*sin(.304*t),.011*cos(.81*t),'YXZ')
   const close=near&&(view?.span??0)<112
   far.visible=distant.visible=!close
   shore.visible=house.visible=deck.visible=close
   if(!close)return
   if(!built){
     landscape()
     grove()
     balcony()
     skiff(true)
     const frame=batch(),windows=batch()
     gallery(frame,windows,true)
     solid(frame,'飞檐朱栏',house,lacquer)
     windows.finish('暖窗',house,light)
     drift=current()
     built=true
   }
   drift(t,t-event)
   guest.rotation.set(-.132+.021*sin(.79*t),-.031*sin(.6*t),.019*cos(.81*t))
   lady.rotation.set(-.088+.014*sin(.52*t),-.4+.043*cos(.58*t),.014*sin(.69*t))
 }
 return {floor,blocks,boat,update,ripple}
}
