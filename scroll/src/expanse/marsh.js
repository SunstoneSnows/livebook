// A conjectural wetland, and a separate, explicitly modern listening lens.
// Surface heights in metres. The lake continues into the scroll's water.
window.ShanMarsh=function(T,root){
 'use strict'
 const {abs,sin,cos,PI,hypot,pow,exp,min,max,atan2}=Math,tau=PI*2
 const {group,batch,mix,tween,any,rand,paint,light}=ShanBrush(T,root,553087)
 const V=(...a)=>new T.Vector3(...a),clamp=(x,r=1)=>max(-r,min(r,x))
 const sm=x=>x<0?0:x>1?1:x*x*(3-2*x)
 const shore=group(root,'浅滩与洲渚')
 const grasses=group(shore,'芦苇与蒲草')
 const stand=group(root,'临水陈列');stand.userData.access='boneFlute'
 const clay=[0x9c764c,0xa77b50,0x745342,0x695440,0x7c6952,0xb9a278]
 // A low, sinuous tongue of silt and two receding bars. The narrow
 // runnels between them leave an open foreground below the flute.
 function floor(x,z){
   const X=x+.22*sin(1.35*z+.38*x),Z=z+.17*sin(1.9*x+.6*z)+.11*cos(3*z-x)
   const ridge=1.55-.21*X+.74*sin(.82*X)
   const bank=1-(X/7.8)**2-((Z-ridge)/(2.59+.45*cos(X)))**2
   const left=1-((X+4.5)/5.3)**2-((Z-6.21-.96*sin(.74*X))/(1.28+.34*cos(X)))**2
   const right=1-((X-5.15)/4.22)**2-((Z-5.63+.52*X-.57*cos(X))/1.03)**2
   const relief=max(.6*sm(bank+.15),(.285+.062*cos(1.64*X-.35*Z))*sm(left+.14),.32*sm(right+.18))
   const ripple=.034*sin(2.1*x+3.7*z)+.025*cos(5.1*z-.8*x)+.018*sin(7*x+z*6)
   return mix(.43,-.19+relief+ripple,sm((hypot(x,z)-.58)/1.16))
 }
 const sand=batch()
 let height
 sand.cloth(80,60,(u,v)=>{
   const x=(u-.5)*21,z=9.5-14*v
   height=floor(x,z)
   return [x,height,z]
 },()=>height<.04?0x746148:height<.13?0x928352:height<.24?0x9f915e:height<.32?0xaf9267:0xb5986f,
 (u,v)=>rand(.90,1.08)+.05*sin(84*u+v*17))
 for(let i=0;i<417;i++){
   const x=rand(-8,8),z=i<200?rand(-1.5,2.4):rand(1,7.4)
   if(abs(x)<.45&&abs(z)<.35)continue
   const d=rand(.009,.057)*(1+abs(x)*.4),y=floor(x,z)
   if(y<-.05)continue
   sand.oval(x,y+.05*d,z,d,.43*d,d*rand(.6,1.58),any(clay),5,rand(-.48,.48))
 }
 // Shallows alternate with narrow spits rather than a second enclosing bank.
 for(const [x,z,a,c] of [[-8,-1.8,6,2.1],[8,-6.6,5,2.7],[-11,-12,7.6,2.23],[6,-20,14,4],[-17,-24,14,3.36],[18,-15,9,6],[-19,2,8,5]]){
   sand.cloth(39,8,(u,v)=>{
     const f=tau*u,l=v*(1+.084*sin(f*5+z)+.048*cos(f*7)),s=l*cos(f)
     const bend=.21*sin(5*s+x)+.12*cos(9*s+z)+.22*s
     return [x+a*s+.68*l*sin(f),-.17+.45*(1-v*v)+.078*sin(f*9)*l,z+c*(.73*l*sin(f)+bend)]
   },(u,v)=>v>.75?0x746148:v>.55?0x8f824e:0x999456,()=>rand(.84,1.06),true)
 }
 // Only the emerging parts of the banks need to reach the renderer.
 // Leave a small margin for the waterline and keep the full bank normals.
 const bed=sand.finish('临水沙洲',shore).geometry
 const indices=bed.index.array,points=bed.attributes.position
 let count=0
 for(let i=0;i<indices.length;i+=3){
   const a=indices[i],b=indices[i+1],c=indices[i+2]
   if(max(points.getY(a),points.getY(b),points.getY(c))<-.012)continue
   indices[count++]=a;indices[count++]=b;indices[count++]=c
 }
 bed.setIndex(new T.BufferAttribute(indices.subarray(0,count),1))
 const leaves=batch(),heads=batch()
 function tuft(x,z,d,base,plume){
   const color=any([0x74702e,0x908442,0xaca357,0x705626,0xc2ae6c,0x7c8139])
   const lean=rand(.1,.29)
   for(let i=0;i<4;i++){
     const a=rand(0,tau),r=rand(.19,.52)*d
     const peak=rand(.32,.8)*d
     const blade=(u,v)=>{
       const w=(u-.5)*.053*d*(1-v*v),l=r*v*v
       return [x+cos(a)*l-w*sin(a)+lean*v,base+peak*v*(1.65-.72*v),z+sin(a)*l+w*cos(a)]
     }
     leaves.cloth(1,z < -9||abs(x)>9?2:3,blade,color,(u,v)=>.45+.87*v+.24*u)
   }
   if(!plume)return
   const a=[x,base,z],b=[x+lean*.31,base+d*.67,z+.04],tip=[x+lean,base+d,z+.09]
   heads.cord([a,b,tip],.009*d,0x987646,.004*d,3)
   const end=[tip[0]+.117*d,tip[1]+.157*d,tip[2]+.03*d]
   const silk=any([0xf0d6a1,0xddbe89,0xe2cb94,0xbf9657])
   heads.cord([tip,tween(tip,end,.39),end],.017*d,silk,0,4)
   if(z>-9&&abs(x)<9)for(let i=0;i<8;i++){
     const q=tween(tip,end,i/10),x=q[0]+rand(-.011,.101)*d
     heads.plane(q,[q[0]+.014*d,q[1],q[2]],[x,q[1]+.069*d,q[2]+.007],[x,q[1]+.071*d,q[2]],silk,rand(.84,1.26))
   }
 }
 for(const [x,z,a,c,n,h] of [[-2.04,.23,.86,1.8,76,1.47],[2.35,-.5,1.35,1.29,86,1.49],[-1.64,-1.15,.93,.37,33,.51],[1.22,.89,.34,.57,19,.66],[-7,-3.12,4.67,1.7,110,1.49],[8,-5.3,4.24,1.46,89,1.6],[-10,-11.6,7,1.76,128,1.82],[5,-19.7,13,2.6,165,2.43],[-15,-24,9,2.8,97,2.19],[17,-12,4.6,2,69,2.16],[-6,3,1.7,1.4,52,1.77],
   [-4.7,4.1,1.24,.65,40,1.32],[-7.03,6.89,1.36,.56,44,1.08],[-4.32,6.36,1.5,.56,38,.76],[-2,5.23,1.21,.39,21,.49],
   [2.93,3.09,1.15,.72,40,.82],[4.65,3.39,1.22,.41,46,1.27],[6.8,1.39,1.18,.46,27,.97],[-15,2,3.7,1.6,42,1.26],[-21,2,4.2,.89,58,1.63],[-18,3.42,1.7,.5,28,.92],[-6.54,7.62,.81,.42,25,.56]]){
   for(let i=0;i<n;i++){
     const X=x+rand(-a,a),Z=z+rand(-c,c)
     const base=max(-.05,floor(X,Z)-.068)
     tuft(X,Z,h*rand(.49,1.26),base,rand()<(Z>2.4||abs(X)>9 ? .26 : .43))
   }
 }
 leaves.finish('蒲叶',grasses);heads.finish('芦花',grasses)
 const flocks=[]
 function bird(x,z,theta,feeding){
   const heron=group(shore,'浅水涉禽',x,0,z)
   heron.rotation.y=theta
   const body=batch(),ink=0x453b31,black=0x343337,white=0xeee6cf
   for(const s of [-1,1]){
     body.cord([[.09*s,-.11,s*.053],[.035*s-.053,.26,s*.053],[.042*s,.54,.037*s]],.012,ink,.018)
     body.oval(-.053+.035*s,.26,.053*s,.016,.026,.014,ink,7)
   }
   body.oval(-.03,.57,0,.278,.142,.135,white,16,.033)
   for(const s of [-1,1]){
     body.oval(-.087,.576,s*.067,.21,.115,.084,0xe1dbce,11,.16)
     for(let i=0;i<7;i++)body.oval(-.235+.024*i,.53+.014*i,.085*s,.197-.009*i,.027,.038,i<3?black:0xe3dfd3,8,.35-.021*i)
   }
   body.finish('羽衣',heron)
   const neck=group(heron,'引颈',.148,.589,0),n=batch()
   const curve=feeding?[[0,0,0],[.1,.015,0],[.163,-.006,0],[.22,-.077,0],[.236,-.225,0],[.268,-.314,0],[.315,-.36,0]]:
     [[0,0,0],[.058,.054,0],[.085,.14,0],[.08,.194,0],[.038,.289,0],[.03,.386,0],[.079,.48,0],[.113,.51,0]]
   for(let i=1;i<curve.length;i++){
     const r=.031+.051*exp(-i*.92),p=curve[i],c=i<5?white:0x403c39
     n.branch(curve[i-1],p,r+.009,c,r,10)
     n.oval(...p,r,r*1.14,r,c,9)
   }
   const [a,b]=curve.at(-1),tilt=feeding?-1.06:-.075
   n.oval(a,b,0,.068,.047,.041,white,12,tilt)
   n.oval(a,b+.021,0,.046,.028,.041,black,10,tilt)
   n.branch([a,b,0],[a+.22*cos(tilt),b+.22*sin(tilt),0],.021,0x78552d,.002,7)
   for(const s of [-1,1])n.oval(a+.022,b+.01,s*.04,.008,.009,.004,ink,7)
   n.finish('颈与喙',neck)
   const waves=batch()
   for(let i=0;i<3;i++){
     const d=.18+.075*i
     waves.cloth(31,1,(u,v)=>[(d+v*.009)*cos(tau*u),.007,(d+v*.009)*sin(tau*u)],0xe2d5ae)
   }
   const ring=waves.finish('余波',heron,light)
   flocks.push({heron,neck,ring,feeding})
 }
 bird(.85,-3.42,-.43,false);bird(-.47,-4.54,2.73,true)
 bird(-2.9,-7.34,.9,false);bird(3.08,-8.34,-.7,true)
 bird(8.7,-11.3,1.3,false);bird(7.2,-12.4,2,true)
 // Neutral display under the instrument. No attempt to infer a findspot
 // arrangement or an ancient playing position from the burial photograph.
 const pad=batch(),top=.481
 // The low wooden rim sits inside the mat's footprint. The sand
 // crosses its foot, leaving no round pedestal on the shoal.
 pad.box(0,.434,0,.494,.061,.327,0x503b2d)
 pad.box(0,.466,0,.503,.012,.334,0x937253)
 pad.box(0,top-.009,0,.512,.017,.343,0x523629)
 pad.finish('陈列衬底',stand)
 const support=group(stand,'骨管衬席',0,top)
 const panel=batch()
 panel.plane([-.254,0,-.171],[-.254,0,.171],[.254,0,.171],[.254,0,-.171],0x69513d)
 const mat=paint.clone()
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 weft;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n weft=position.xz;')
   shader.fragmentShader='varying vec2 weft;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 a=weft*vec2(1250.,725.);
     float grain=sin(a.x*6.2832)*.046+sin(a.y*6.2832)*.051+sin(a.x*3.14159)*sin(a.y*3.14159)*.084;
     float weave=1.-smoothstep(.33,1.,max(fwidth(a.x),fwidth(a.y)));
     float edge=1.-smoothstep(.034,.22,length(weft*vec2(.93,1.6)));
     float gap=length(vec2(max(abs(weft.x-.001)-.105,0.),weft.y+.0018));
     float shadow=.41+.28*smoothstep(.003,.012,gap)+.31*smoothstep(.007,.026,gap);
     float detail=sin(a.y*.31+cos(a.x*.11))*sin(a.y*.14)*.054+grain*weave;
     diffuseColor.rgb*=vec3(.90,1.09,1.22)*shadow*(.37+.5*edge+detail+.11*sin(weft.x*50.+weft.y*19.));
   `)
 }
 panel.finish('经纬',support,mat)
 const wood=batch()
 for(const side of [-1,1]){
   for(const d of [.127,.132,.144])wood.box(0,.0002,d*side,.503,.0004,.0007,0xb4996a)
   for(let i=-25;i<=25;i++){
     const x=.0095*i
     wood.plane([x,.00043,.134*side],[x+.004,.00043,.138*side],[x,.00043,.142*side],[x-.004,.00043,.138*side],0x936944)
   }
   wood.oval(.089*side,.0032,0,.0042,.0031,.011,0x583829,12)
 }
 wood.finish('席边',support)
 const instrument=group(support,'七孔与小孔',0,.011,0)
 const {holes}=ShanBone(T,instrument)
 // Mark the opening order on the mat. Never fill, recolour or enlarge
 // the historic holes themselves. The adjacent small hole has no key.
 const dots=holes.map(([x],i)=>{
   const dot=group(support,'第' + (7-i) + '孔',x,.00036,.026)
   const ring=batch(),disc=batch(),shine=batch()
   ring.cloth(24,1,(u,v)=>[(.00176+v*.00034)*cos(u*tau),0,(.00176+v*.00034)*sin(u*tau)],0xbda984)
   ring.finish('孔位',dot,light)
   disc.oval(0,.00006,0,.00162,.00018,.00162,0xffdc96,12)
   shine.cloth(32,1,(u,v)=>[(.00313+v*.00019)*cos(u*tau),0,(.00313+v*.00019)*sin(u*tau)],0xffe7bb)
   return {dot,disc:disc.finish('开',dot,light),shine:shine.finish('此孔',dot,light)}
 })
 // Zhang, Xiao & Lee (2004), figure 1 and table 3, M282:20 only.
 // "Pipe" then #7 through #1. Use one modern reference across the set.
 const pitch=[78,81,83,84,86,88,90,93],offset=[-10,-60,-82,-30,-30,-30,-30,-30]
 const cents=pitch.map((p,i)=>100*(p-69)+offset[i])
 const frequency=i=>440*pow(2,cents[i]/1200)
 let opened=-1,roll=0
 function press(action,state){
   if(action==='port'){
     const close=state.pressZoom>1.15
     state.pressX=close?0:holes[0][0]+.0022
     state.pressZ=0;state.pressZoom=close?1:3;opened=-1
     roll=0
     return
   }
   if(action==='turn'){roll=abs(roll)>.14?0:-PI;return}
   if(action==='pipe')opened=0
   if(action==='more')opened=min(7,max(0,opened)+1)
   if(action==='less')opened=max(0,opened-1)
   roll=0
   return frequency(opened)
 }
 const ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),-top-.011),point=V()
 function tap(camera,u,v){
   ray.setFromCamera({x:u*2-1,y:1-2*v},camera)
   if(!ray.ray.intersectPlane(plane,point))return
   point.sub(root.position)
   if(abs(point.z)>.047||abs(point.x)>.118)return
   if(point.x<holes[0][0]-.011)return press('pipe')
   const slot=holes.findIndex(([x],i)=>point.x<(x+(holes[i+1]?.[0]??.069))/2)
   if(slot<0)return
   opened=slot+1;roll=0
   return frequency(opened)
 }
 const extent=ratio=>ratio<.89?.386:max(.108,.294/ratio)
 function pan(state,dx,dy,w,h,scale=1,u=.5,v=.5){
   if(!w||!h)return
   const ratio=w/h,vertical=ratio<.89
   const along=vertical?dy:dx,across=vertical?-dx:dy
   const old=state.pressZoom||1,k=max(1,min(old*scale,3))
   const size=extent(ratio)
   const a=vertical?v-.5:(u-.5)*ratio
   const x=(state.pressX||0)+size*(a*(1/old-1/k)-along/(h*old))
   state.pressZoom=k;state.pressX=clamp(x,.124*(1-1/k))
   if(scale===1||abs(across)>2)roll+=across*7/(vertical?w:h)
 }
 function lens(state,camera,w,h,amount=1){
   const t=sm(amount),ratio=w/h,vertical=ratio<.89
   // In portrait rotate the visitor's gaze, leaving the actual broad end
   // and the ordering of the seven holes unchanged within the world.
   const zoom=state.pressZoom||1
   const x=clamp(state.pressX||0,.092)
   const z=vertical?mix(.002,-.085*ratio/zoom,sm((zoom-1)*2)):.004
   const target=V(root.position.x+x,top+.011,root.position.z+z)
   const q=camera.quaternion.clone(),d=.26,tilt=vertical?.019:.243
   camera.position.lerp(target.clone().add(V(0,d*cos(tilt),d*sin(tilt))),t)
   camera.lookAt(target);camera.rotateZ(vertical?PI/2:-.035)
   camera.quaternion.slerp(q,pow(1-t,2))
   camera.near=mix(camera.near,.018,t)
   camera.fov=mix(camera.fov,atan2(extent(ratio)*.5/(state.pressZoom||1),d)*360/PI,t)
   camera.zoom=mix(camera.zoom,1,t)
   const m=camera.projectionMatrix.elements,dx=m[8],dy=m[9]
   camera.updateProjectionMatrix();m[8]=dx*(1-t);m[9]=dy*(1-t)
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   camera.updateMatrixWorld()
 }
 function sync(p,on){
   p.el.classList.toggle('fluting',on)
   if(!on){if(p.boneNote)p.boneNote.hidden=true;return}
   if(!p.boneNote){
     p.boneNote=document.createElement('div')
     p.boneNote.className='shan-typecase bone-note'
     p.boneNote.setAttribute('aria-live','polite')
     p.el.append(p.boneNote)
   }
   p.boneNote.hidden=!!p.reading
   p.boneNote.classList.toggle('upright',p.width/p.height<.89)
   p.boneNote.classList.toggle('near',p.goal.pressZoom>1.15)
   p.el.classList.toggle('port-view',p.goal.pressZoom>1.15&&p.width/p.height<.89)
   const close=p.goal.pressZoom>1.15,back=cos(roll)<0
   const key=[opened,close,back].join('/')
   const first=!p.works.querySelector('[data-shan="bone:pipe"]')
   if(p.boneKey===key&&!first)return
   p.boneKey=key
   const title=back?'骨管背面 · 拖动可转回':close&&opened<0?'第七孔旁，还有一个小孔':opened<0?'从粗端起，逐孔听一听':
     (opened===0?'筒音 · 主孔全闭':opened===1?'开启第七孔':'顺开至第'+'〇一二三四五六七'[8-opened]+'孔')+'　'+frequency(opened).toFixed(1)+' Hz'
   const small=document.createElement('small')
   small.textContent=close&&!back&&opened<0?'小孔的用途尚有不同解释':(opened>0&&!back?'比前一步高 '+(cents[opened]-cents[opened-1])+' 音分 · ':'M282:20 · ')+'测音换算 · 合成'
   p.boneNote.textContent=title;p.boneNote.append(small)
   if(first){
     p.works.innerHTML='<button data-shan="bone:pipe">筒音</button><button data-shan="bone:less">合一孔</button><button data-shan="bone:more">开一孔</button><button data-shan="bone:port">看小孔</button><button data-shan="bone:turn">看背面</button><button data-shan="work:jiahu">读骨笛</button>'
   }
   const find=id=>p.works.querySelector('[data-shan="bone:'+id+'"]')
   find('less').disabled=opened<1
   find('more').disabled=opened===7
   find('turn').textContent=back?'看正面':'看背面'
   find('port').textContent=close?'看全笛':'看小孔'
 }
 function update(t,dt,near,camera,hush,ride,view){
   const dist=root.position.distanceTo(camera.position)
   const desk=dist<1.25
   shore.visible=!desk
   stand.visible=dist<36
   support.visible=dist<8
   if(!near)return
   if(!desk){
     for(const {neck,ring,feeding} of flocks){
       neck.rotation.z=feeding?-.188+.17*sin(t*1.6):.055*sin(t*.65)+.11*sin(t*.94)
       const pulse=1+.21*sin(t*1.6)
       ring.scale.set(pulse,1,pulse)
     }
     grasses.rotation.z=.0022*sin(t*.86)
   }
   if(!support.visible)return
   instrument.rotation.x+=atan2(sin(roll-instrument.rotation.x),cos(roll-instrument.rotation.x))*(hush?1:1-exp(-dt*11))
   const marks=desk&&camera.fov>atan2(.5*extent(camera.aspect)/1.39,.26)*360/PI&&!document.body.classList.contains('zen')
   for(let i=0;i<dots.length;i++){
     const d=dots[i]
     d.dot.visible=marks&&cos(roll)>.39
     d.disc.visible=i<opened;d.shine.visible=i===opened-1
     if(d.shine.visible)d.shine.scale.setScalar(1+.12*sin(t*4.36))
   }
 }
 return {lens,pan,tap,press,sync,update,floor}
}
