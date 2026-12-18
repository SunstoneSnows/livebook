// 那用屯 · 下坡送果。背带、篾条与负重姿态参考 art/百坭.md 中的资料照。
// 服装、面容和步态为虚构。父组沿路面移动，每行 .96 米完成一轮左右脚交替。
window.ShanCarrier=function(T,root){
 'use strict'
 const {abs,acos,atan2,cos,hypot,max,min,PI,sin,sqrt}=Math,tau=PI*2
 const {batch,paint,rand,any}=ShanBrush(T,root,71673)
 const limit=x=>min(1,max(0,x)),ease=t=>(t=limit(t),t*t*(3-2*t))
 const sides=[-1,1],parts=[],bones=[]
 function joint(parent,name,x,y,z){
   const b=new T.Bone()
   b.position.set(x,y,z)
   if(parent)parent.add(b)
   b.name=name
   bones.push(b)
   return b
 }
 // Rest positions and geometry use the same metre coordinates. All the
 // pieces are joined into one skinned surface with one material below.
 const hipY=.86,kneeY=.455,ankleY=.073,track=.088
 const hip=joint(null,'重心',0,hipY,0)
 const chest=joint(hip,'脊背',0,.033,0)
 const neck=joint(chest,'颈',0,1.408-hipY-.033,.028)
 const load=joint(chest,'背篓',0,1.342-hipY-.033,-.158)
 function attach(b,joint,other,weight){
   const geo=b.finish('',new T.Group()).geometry
   parts.push({geo,a:bones.indexOf(joint),b:bones.indexOf(other||joint),weight})
 }
 // Slightly crumpled cloth, with continuous colour and folds over the knee.
 function fabric(b,rows,colour,rumple=.004,n=16){
   const wave=(u,v)=>sin(5*tau*u+1.64*v)+.46*sin(7*tau*u-4.7*v)
   const surface=(u,v,i,j)=>{
     const [y,w,d,x=0,z=0]=rows[j],f=rumple*wave(u,v)
     return [x+(w+f)*cos(tau*u),y+rumple*sin(3*tau*u+7*v),z+(d+f)*sin(tau*u)]
   }
   b.cloth(n,rows.length-1,surface,(u,v,i,j)=>rows[j][5]??colour,(u,v)=>1+.117*wave(u,v),true)
   return (row,column)=>surface(column/n,row/(rows.length-1),column,row)
 }
 // Rounded fabric tubes following the shoulder, elbow and bent forearm.
 function sleeve(b,s,rows){
   const path=rows.map(([x,y,z])=>new T.Vector3(s*x,y,z))
   const dir=new T.Vector3(),normal=new T.Vector3(s,0,0),cross=new T.Vector3()
   const frame=path.map((_,i)=>{
     dir.subVectors(path[min(i+1,path.length-1)],path[max(0,i-1)]).normalize()
     normal.addScaledVector(dir,-dir.dot(normal)).normalize()
     cross.crossVectors(dir,normal)
     return [normal.clone(),cross.clone()]
   })
   b.cloth(13,path.length-1,(u,v,i,j)=>{
     const [a,c]=frame[j],rad=rows[j][3]+.003*cos(4*tau*u+8*v)
     return path[j].clone().addScaledVector(a,rad*cos(tau*u)).addScaledVector(c,rad*sin(tau*u)).toArray()
   },(u,v,i,j)=>rows[j][4]??jacket,(u,v)=>.953+.11*cos(4*tau*u+8*v))
 }
 const jacket=0x326577,piping=0x1c384e,welt=0x6d999a,trousers=0x303744
 const skin=0xbd8058,hair=0x312522,glove=0x674438
 const legs=sides.map(s=>{
   const x=s*track
   const thigh=joint(hip,'胯',x,0,0)
   const shin=joint(thigh,'膝',0,kneeY-hipY,0)
   const foot=joint(shin,'脚',0,ankleY-kneeY,0)
   const leg=batch()
   fabric(leg,[
     [.224,.054,.052,x],[.245,.066,.064,x],[.26,.067,.069,x,-.003],
     [.277,.064,.059,x],[.34,.073,.075,x,-.007],[.4,.064,.068,x,-.003],
     [.429,.069,.081,x,.006],[.455,.07,.078,x,.01],[.492,.075,.088,x,.008],
     [.563,.078,.087,x],[.662,.086,.098,x],[.722,.084,.097,x],
     [.761,.079,.086,x],[.795,.065,.073,x],[.837,.04,.045,x]
   ],trousers,.0045,14)
   attach(leg,thigh,shin,y=>ease((kneeY+.08-y)/.16))
   const boot=batch(),rubber=0x25292a,sole=0x1a1918
   boot.rings([
     [x,0,.053,0,0],[x,0,.053,.046,.118],[x,.009,.053,.051,.122],[x,.026,.053,.052,.122],
     [x,.03,.053,.05,.121]],sole,14)
   boot.rings([
     [x,.026,.052,.052,.122],[x,.036,.058,.053,.122],
     [x,.06,.054,.051,.113],[x,.072,.044,.05,.096],
     [x,.097,.007,.048,.063],[x,.116,-.003,.047,.055],
     [x,.146,-.002,.051,.058],[x,.19,-.005,.055,.06],
     [x,.239,-.006,.063,.066],[x,.244,-.006,.061,.064]],rubber,14)
   boot.rings([[x,.223,-.006,.062,.067],[x,.232,-.006,.064,.068]],0x625641,14)
   boot.rings([[x,.019,.053,.0525,.123],[x,.025,.053,.0525,.123]],0x706453,14)
   attach(boot,shin,foot,y=>ease((.146-y)/.062))
   return {s,thigh,shin,foot}
 })
 const pelvis=batch(),coat=batch()
 pelvis.oval(0,.802,-.007,.152,.074,.097,trousers,12)
 attach(pelvis,hip)
 const seam=fabric(coat,[
   [.776,.195,.155,0,0,piping],[.795,.195,.155,0,0,piping],
   [.802,.194,.153],[.814,.198,.154],[.831,.197,.152,0,-.003],
   [.866,.188,.142],[.899,.186,.141],[.944,.172,.131],
   [1.005,.171,.136],[1.052,.177,.132],[1.102,.186,.141],
   [1.169,.191,.147],[1.234,.197,.144],[1.276,.206,.127,0,0,piping],
   [1.297,.219,.121,0,0,piping],[1.345,.201,.1,0,0,piping],
   [1.386,.104,.078,0,.008,piping],[1.397,.076,.071,0,.013,piping]
 ],jacket,.0048,24)
 // Follow the cloth vertices around the pockets and zip, including folds.
 const zip=Array.from({length:16},(_,i)=>seam(i,6))
 coat.cord(zip,.006,piping,.006,4)
 coat.cord(zip.map(([x,y,z])=>[x,y,z+.005]),.0024,welt,.0024,4)
 coat.box(0,1.318,.119,.013,.03,.009,0xb3a782)
 for(const s of sides){
   coat.cord([0,1,2,3,4].map(i=>seam(12,6-i*s)),.0038,welt)
   coat.cord([0,1,2].map(i=>seam(6+i,6-(4-i)*s)),.0068,piping)
 }
 coat.rings([[0,1.33,.013,.078,.077],[0,1.42,.025,.063,.066],[0,1.462,.023,.056,.058]],skin)
 coat.rings([[0,1.32,.012,.098,.09],[0,1.37,.012,.105,.102],[0,1.402,.012,.1,.098],
   [0,1.408,.012,.093,.093],[0,1.389,.018,.057,.065]],0x202f3b,18)
 coat.rings([[0,1.386,.012,.103,.101],[0,1.396,.012,.103,.1]],0xaa5838,18)
 attach(coat,hip,chest,y=>ease((y-.802)/.138))

 const arms=batch()
 for(const s of sides){
   sleeve(arms,s,[
     [.135,1.32,.004,.044,piping],[.183,1.316,0,.078,piping],
     [.207,1.28,-.014,.081,piping],[.218,1.249,-.03,.076,piping],
     [.221,1.241,-.033,.076,welt],[.224,1.235,-.037,.073],
     [.237,1.189,-.058,.069],[.245,1.151,-.07,.071],[.253,1.12,-.082,.066],
     [.257,1.095,-.083,.071],[.263,1.066,-.068,.066],[.263,1.055,-.034,.062],
     [.254,1.068,.003,.063],[.239,1.095,.04,.064],
     [.222,1.127,.071,.058],[.21,1.145,.088,.054],
     [.205,1.161,.099,.055],[.192,1.181,.115,.045,piping],
     [.181,1.192,.126,.044,piping],[.176,1.199,.131,.037,glove]
   ])
   // The woven sling passes behind the fingers and returns below the arm.
   const web=[
     [.122,1.348,-.213],[.126,1.346,-.109],[.134,1.37,-.066],
     [.14,1.385,-.023],[.141,1.381,.027],[.143,1.357,.076],
     [.148,1.317,.104],[.152,1.268,.126],[.157,1.224,.135],
     [.162,1.193,.119],[.18,1.128,.07],[.191,1.073,.021],
     [.19,1.029,-.048],[.175,.989,-.121],[.136,.983,-.199]
   ]
   const strap=(i,w)=>{
     const [x,y,z]=web[i],twist=ease((i-8)/4)*PI*.5
     return [s*(x+w*cos(twist)),y+w*sin(twist),z-w*sin(twist)*.55]
   }
   arms.cloth(4,web.length-1,(u,v,i,j)=>strap(j,(u-.5)*.044),0xb6935e,
     (u,v,i)=>[.57,1,.79,1,.57][i])
   for(const w of [-.022,.022])arms.cord(web.map((_,i)=>strap(i,w)),.0024,0x705033,.0024,4)
   // Work gloves curl over the sling. The thumb catches the near edge.
   arms.oval(s*.172,1.22,.134,.036,.047,.033,glove,10,-s*.24)
   for(let i=0;i<4;i++){
     const x=.152+.003*i,y=1.247-i*.016
     arms.oval(s*x,y,.154-.001*i,i===3?.021:.026,.0095,.012,0x936044,8,s*.074)
   }
   arms.oval(s*.133,1.237,.141,.011,.028,.013,0xaa704b,8,-s*.38)
 }
 attach(arms,chest)

 const head=batch()
 fabric(head,[
   [1.401,.022,.023,0,.077],[1.407,.038,.047,0,.066],
   [1.43,.065,.076,0,.039],[1.455,.074,.087,0,.031],
   [1.477,.078,.091,0,.029],[1.495,.081,.093,0,.025],
   [1.513,.08,.091,0,.023,0xad7451],[1.529,.081,.096,0,.023,0xad7451],
   [1.566,.083,.097,0,.023,0x946244],[1.601,.065,.072,0,.023],
   [1.616,.024,.022,0,.023]
 ],skin,0,22)
 head.rings([[0,1.46,.118,.006,.006],[0,1.467,.123,.016,.012],
   [0,1.475,.126,.014,.012],[0,1.51,.113,.0075,.0065]],0xc28760,9)
 head.cord([[-.018,1.441,.114],[0,1.442,.118],[.018,1.442,.114]],.0019,0x793b2d)
 head.oval(0,1.519,-.017,.086,.096,.076,hair,14)
 for(const s of sides){
   head.oval(s*.079,1.485,.025,.015,.027,.017,skin,8,-s*.08)
   head.oval(s*.079,1.534,.038,.009,.04,.02,hair,8)
   head.cord([[s*.014,1.516,.118],[s*.035,1.521,.112],[s*.055,1.519,.095]],.0031,hair,.0024,5)
   head.oval(s*.032,1.501,.111,.013,.0045,.004,0x412c23,8,-s*.07)
   head.oval(s*.029,1.5,.114,.004,.004,.003,0x221b19,6)
   head.oval(s*.058,1.465,.08,.0026,.006,.003,0xa66a47,6)
 }
 // Faded cotton work cap. A shallow curved bill shields the eyes.
 const cap=0x866d4d
 head.rings([[0,1.543,.015,.091,.105],[0,1.554,.015,.096,.11],
   [0,1.581,.012,.095,.109],[0,1.617,.009,.081,.09],
   [0,1.633,.009,.055,.063],[0,1.638,.009,0,0]],cap,20)
 head.rings([[0,1.547,.015,.094,.109],[0,1.559,.015,.097,.112]],0x604b38,20)
 const brim=(u,v)=>{
   const x=2*u-1
   return [x*(.092-.003*v),1.565-.019*v-.023*x*x,.074+v*(.054+.071*sqrt(max(0,1-x*x)))]
 }
 head.cloth(16,3,brim,cap,.93,true)
 head.cord(Array.from({length:17},(_,i)=>brim(i/16,1)),.0025,0xb1976d,.0025,4)
 head.oval(0,1.639,.009,.01,.005,.01,0x604b38,6)
 for(const s of sides){
   head.cord([[s*.051,1.556,.11],[s*.051,1.583,.106],[s*.042,1.617,.088],
     [s*.029,1.633,.064],[0,1.638,.01]],.00165,0x604b38,.0014,4)
 }
 attach(head,neck)

 // Broad uprights, interlaced split cane and two tightly bound hoops.
 // The cross section flares at the mouth and flattens against the back.
 const basket=batch(),strips=28,hanks=10
 function weave(u,v,rise=0){
   const a=u*tau,f=v*(1.39-.39*v),d=.113+.076*f
   return [(.139+.094*f+rise)*cos(a),.964+.397*v,-.131-d+(d+rise)*sin(a)]
 }
 basket.cloth(strips,5,(u,v)=>weave(u,v,-.009),0x533423,
   ()=>rand(.38,.88),true)
 for(let k=0;k<strips;k++){
   const tone=any([0xa47142,0xb68452,0x986439,0xc3945c])
   basket.cloth(2,hanks,(u,v)=>weave((k+(u-.5)*.63)/strips,v,.0037*cos(PI*(k+v*hanks))),
     tone,(u,v,i)=>i===1?1.065:.79,true)
 }
 for(let j=1;j<hanks;j++){
   // Close each weft at a different upright to avoid a conspicuous seam.
   const tone=any([0x93633d,0xa56d40,0xb07f52])
   basket.cloth(strips*2,1,(u,v)=>{
     const k=u*strips+j
     return weave(k/strips,j/hanks+(v-.5)*.046,-.005*cos(PI*(k+j)))
   },tone,(u,v)=>rand(.84,1.16)*(.62+.72*v),true)
 }
 for(const y of [0,1]){
   const edge=y?-1:1
   basket.cloth(40,5,(u,v)=>{
     const p=weave(u,y,.011*cos(tau*v))
     p[1]+=.011*sin(tau*v)
     return p
   },0xc2935d)
   basket.cloth(40,2,(u,v)=>weave(u,y+edge*(.014+.043*v),.006),0x83502d,1,true)
   for(let k=0;k<16;k++){
     basket.cloth(1,6,(u,v)=>{
       const p=weave((k+u*.105)/16,y,.013*cos(tau*v))
       p[1]+=.014*sin(tau*v)
       return p
     },0x6e4528)
   }
 }
 basket.rings([[0,.954,-.245,0,0],[0,.957,-.245,.136,.113],[0,.972,-.245,.14,.116]],0x66432a,16)
 // Fruit sits in a staggered packing. The top inclines towards the back
 // of the load, away from the slightly lowered front lip.
 const rind=[0xee8126,0xf18a2a,0xe56416,0xdb6315,0xf6a83a,0xe57a20]
 basket.rings([[0,1.311,-.318,.216,.175],[0,1.345,-.318,.22,.179],[0,1.38,-.318,0,0]],0x8b4319,20)
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
   const x=.043*(i+.5*(j&1))+rand(-.003,.003),z=.037*j+rand(-.003,.003)
   const r=hypot(x/.205,z/.161)
   if(r>1.018)continue
   const y=1.361+.049*(1-r*r)-z*.118+rand(-.006,.006)
   const size=rand(.0205,.0248)
   basket.oval(x,y,z-.32,size,.92*size,size,any(rind),6,rand(-.64,.64))
   if(rand()<.69)basket.oval(x,y+.84*size,z-.32,.004,.0027,.004,0x637037,4)
   if(rand()<.19){
     const angle=rand(0,tau),dx=sin(angle),dz=cos(angle)
     basket.cloth(3,2,(u,v)=>{
       const offset=(v-.5)*.026*sin(u*PI)
       return [x+.052*u*dx-dz*offset,y+size+.012*sin(PI*u)+.004*u-.005*abs(v-.5),z-.32+.052*u*dz+dx*offset]
     },any([0x50672e,0x71893d,0x627631]))
   }
 }
 attach(basket,load)

 const count=parts.reduce((n,p)=>n+p.geo.attributes.position.count,0)
 const triangles=parts.reduce((n,p)=>n+p.geo.index.count,0)
 const geom=new T.BufferGeometry(),index=new Uint16Array(triangles)
 const ids=new Uint16Array(4*count),weights=new Float32Array(4*count)
 for(const name of ['position','normal','color'])
   geom.setAttribute(name,new T.BufferAttribute(new Float32Array(3*count),3))
 let vertex=0,face=0
 for(const {geo,a,b,weight} of parts){
   for(const attr of ['position','normal','color'])
     geom.attributes[attr].array.set(geo.attributes[attr].array,3*vertex)
   const p=geo.attributes.position
   for(let i=0;i<p.count;i++){
     const k=(vertex+i)*4,w=weight?weight(p.getY(i)):0
     ids[k]=a;ids[k+1]=b
     weights[k]=1-w;weights[k+1]=w
   }
   for(const i of geo.index.array)index[face++]=vertex+i
   vertex+=p.count
   geo.dispose()
 }
 parts.length=0
 geom.setIndex(new T.BufferAttribute(index,1))
 geom.setAttribute('skinIndex',new T.BufferAttribute(ids,4))
 geom.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
 const actor=new T.SkinnedMesh(geom,paint)
 actor.name='那用屯 · 背橘下坡的果农'
 actor.userData.noTouch=true
 actor.castShadow=actor.receiveShadow=true
 actor.add(hip)
 actor.bind(new T.Skeleton(bones))
 actor.boundingSphere=new T.Sphere(new T.Vector3(0,.83,0),1.01)
 root.add(actor)
 // During stance the sole travels backwards at exactly .8 m/s, cancelling
 // the parent's advance. Release rolls about the toe, landing about the heel.
 const upper=hipY-kneeY,lower=kneeY-ankleY,stand=.615
 const axis=new T.Vector3(1,0,0),pitch=new T.Quaternion()
 function update(t,walking=1){
   const k=limit(walking),p=t/1.2%1,a=tau*p,sway=k*sin(a),bob=-k*cos(2*a)
   const h=.845+.010*bob
   hip.position.set(.024*sway,h,0)
   chest.rotation.set(.226+.036*k+.012*k*sin(2*a+.42),.041*k*cos(a+.4),-.021*sway,'YXZ')
   neck.rotation.set(-.114+.019*sin(.91*t)-.009*k*sin(2*a),-.037*k*cos(a+.26)+.07*sin(.87*t),.016*sway)
   load.rotation.set(.012*k*sin(2*a-.59),-.01*k*cos(a),.014*k*sin(a-.72))
   for(const {s,thigh,shin,foot} of legs){
     const u=(p+(s<0?.5:0))%1,v=limit((u-stand)/(1-stand))
     const roll=k*(u<stand?-.145*ease(1-u/.1)+.44*ease((u-.43)/(stand-.43)):.44-.585*ease((v-.16)/.63))
     const heel=roll<0?-.062:.168
     const z=k*(.242-.96*u+.96*ease(v))+ankleY*sin(roll)+heel*(1-cos(roll))
     const y=ankleY*cos(roll)+heel*sin(roll)+k*.052*sin(v*PI)**2
     const dx=-hip.position.x,dy=h-y,down=hypot(dx,dy),length=hypot(down,z)
     const bend=acos(max(-1,min(1,(length*length-upper*upper-lower*lower)/(2*upper*lower))))
     const angle=-atan2(z,down)-atan2(lower*sin(bend),upper+lower*cos(bend))
     thigh.rotation.set(angle,0,atan2(dx,dy),'ZXY')
     shin.rotation.x=bend
     foot.quaternion.multiplyQuaternions(thigh.quaternion,shin.quaternion).invert()
       .multiply(pitch.setFromAxisAngle(axis,roll))
   }
 }
 update(0,0)
 return {update}
}
