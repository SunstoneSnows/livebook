// 舞蹈纹彩陶盆，取意于人教版《艺术·美术》三年级下册第 6 页的图版。
// 三组各五人，组间弧线与梭形纹相隔。器形、笔触、盛水时的光影为演绎。
// This is one piece in the settlement. The two leaves of a fold can examine
// it independently, so neither the spin nor the water level lives on a mesh.
window.ShanClay=(()=>{
 'use strict'
 const {PI,sin,cos,atan2,max,min}=Math,tau=PI*2
 const clamp=(x,a=0,b=1)=>max(a,min(b,x))
 const mix=(a,b,t)=>a+(b-a)*t
 const smooth=x=>clamp(x)**2*(3-2*clamp(x))
 const angle=x=>atan2(sin(x),cos(x))
 const views={all:[.454,.527],top:[1.561,.527],side:[.132,.459],dance:[.643,.323]}
 function view(name='all',water=0){
   if(!Object.hasOwn(views,name))name='all'
   const [tip,scale]=views[name]
   return {kind:'clay',name,spin:0,tip,scale,water:clamp(water)}
 }
 function compose(a,cue,previous){
   a.piece=view('all',previous?.kind==='clay'?previous.water:0)
   a.grasp=1
   return a
 }
 function gesture(a,dx,dy,k=1){
   const p=a.piece
   if(p?.kind!=='clay')return
   a.piece={...p,spin:angle(p.spin+dx*tau),tip:clamp(p.tip+dy*2.61,.06,1.565),scale:clamp(p.scale*k,.30,1.56)}
 }
 function interpolate(a,b,t,flight,fromState=a){
   const prev=fromState.piece,next=b.piece
   if(!prev&&!next)return
   if(t===1&&!next){delete a.piece;delete a.grasp;return}
   const from=prev||next,to=next||prev
   const moving=flight&&(!next||!prev)
   // The path between the two ends of the mat arches above the jars.
   // Keep looking at the bowl even at the high point of that short walk.
   const nearby=fromState.span<16&&b.span<16&&Math.hypot(fromState.x-b.x,fromState.z-b.z)<10
   const u=moving&&!nearby?(next?smooth((t-.49)*1.97):smooth(t*2)):t
   a.grasp=mix(fromState.grasp||0,b.grasp||0,u)
   if(from===to||t===1){a.piece=to;return}
   const p={...to,spin:angle(from.spin+angle(to.spin-from.spin)*t)}
   for(const key of ['tip','scale','water'])p[key]=mix(from[key],to[key],t)
   p.approach=mix(from.approach??Number(from.name==='dance'),Number(to.name==='dance'),t)
   a.piece=p
 }

 // A single strip runs from the underside of the flat foot, up the
 // burnished shoulder, over the lip and back down to the floor inside.
 // Rows are height, radius, address on the strip, ambient occlusion.
 const profile=[
   [.006,0,0,.46],[.003,.22,89,.42],[0,.279,117,.49],[.004,.312,134,.52],
   [.017,.338,150,.65],[.049,.371,166,.81],[.134,.457,222,.93],
   [.259,.609,292],[.376,.754,359],[.46,.85,416],[.54,.916,464],
   [.599,.956,498],[.656,.985,532],[.701,.998,559],[.743,1.002,581],
   [.786,.995,606],[.837,.985,632],[.879,.987,654],[.91,1.001,671],
   [.929,1.005,682],[.941,.999,690],[.948,.986,698],[.946,.968,708],
   [.938,.957,716],[.91,.949,731],[.864,.941,758],[.798,.94,796,.95],
   [.726,.936,837,.87],[.679,.924,864,.86],[.627,.903,895,.85],
   [.58,.87,928,.83],[.535,.834,957,.79],[.468,.759,998,.76],
   [.386,.666,1049,.74],[.282,.544,1110,.77],[.176,.417,1172,.81],
   [.125,.339,1218,.86],[.092,.26,1253,.88],[.078,.17,1285,.88],
   [.074,.062,1328,.9],[.074,0,1344,.90]
 ]
 const W=3072,H=1344,seat=[-6.48,.31,8.78],radius=.226,yaw=-.797
 function vessel(T,n){
   const pos=[],rgb=[],uv=[],idx=[]
   for(const [y,r,v,k=1] of profile){
     for(let j=0;j<=n;j++){
       const u=j/n,a=-tau*u,s=sin(a),c=cos(a)
       // The slight oval and the low spots on the lip are shared by
       // both walls. No perfectly circular seam or uniform thickness.
       const R=r*(1+.0061*cos(2*a+.27)+.0037*sin(3*a+1.1*y)+.002*sin(9*a-5*y)+.0009*sin(21*a+16*y))
       const z=y+y*r*(.006*sin(3*a)+.004*cos(5*a)+.0023*sin(13*a+y*3)+.001*cos(23*a))
       const i=pos.length/3
       pos.push(s*R,z,c*R);uv.push(u,1-v/H);rgb.push(k,k,k)
       if(j&&v){
         const p=i-(n+1)
         if(v!==profile[1][2])idx.push(p-1,i-1,p)
         if(r)idx.push(p,i-1,i)
       }
     }
   }
   const geo=new T.BufferGeometry()
   for(const [name,data,count] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])
     geo.setAttribute(name,new T.Float32BufferAttribute(data,count))
   geo.setIndex(idx);geo.computeVertexNormals()
   const normals=geo.attributes.normal,V=i=>new T.Vector3().fromBufferAttribute(normals,i)
   for(let j=0;j<profile.length;j++){
     const i=j*(n+1),p=V(i).add(V(i+n)).normalize()
     for(const q of [i,i+n])normals.setXYZ(q,p.x,p.y,p.z)
   }
   for(let i=0;i<=n;i++){
     normals.setXYZ(i,0,-1,0)
     normals.setXYZ(normals.count-1-i,0,1,0)
   }
   return geo
 }

 // Draw directly in wall coordinates. The chain of hands is laid down
 // first, then each body, headdress and pair of feet in separate strokes.
 function slip(T){
   const page=document.createElement('canvas')
   page.width=W;page.height=H
   const g=page.getContext('2d')
   let seed=7339
   const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const range=(a,b)=>mix(a,b,rnd())
   const earth=g.createLinearGradient(0,0,0,H)
   for(const [y,c] of [[0,'#995338'],[145,'#ac5a36'],[274,'#c37748'],[485,'#d99052'],
     [594,'#f2ad6e'],[669,'#e59a5c'],[698,'#f6bc7b'],[730,'#de965d'],[878,'#d58d56'],
     [960,'#c47a4c'],[1150,'#cf854e'],[1344,'#b76a45']])earth.addColorStop(y/H,c)
   g.fillStyle=earth;g.fillRect(0,0,W,H)
   // Broad patches of oxidation left by unequal heat in the fire.
   for(let j=0;j<370;j++){
     const x=rnd()*W,y=rnd()*H,r=range(19,212)
     const fill=['#75321e','#ffcc84','#702e20','#f6a248','#ffedbd'][j%5]
     g.globalAlpha=range(.069,.241)
     for(const xx of [x,x<W/2?x+W:x-W]){
       if(xx+r<0||xx-r>W)continue
       const v=g.createRadialGradient(xx,y,0,xx,y,r)
       v.addColorStop(0,fill);v.addColorStop(1,fill+'00')
       g.fillStyle=v;g.fillRect(xx-r,y-r,2*r,2*r)
     }
   }
   const ink=['#362020','#281920','#2b1c1d','#402222','#391a16']
   const paint=()=>ink[Math.floor(rnd()*ink.length)]
   function line(width,x,y,...pts){
     g.lineWidth=width;g.beginPath();g.moveTo(x,y)
     for(let i=0;i<pts.length;i+=4)g.quadraticCurveTo(...pts.slice(i,i+4))
     g.stroke()
   }
   function band(y,b){
     const p=range(0,tau),q=range(0,tau)
     g.fillStyle=paint();g.beginPath()
     for(let s of [-1,1])for(let j=0;j<=384;j++){
       const x=s<0?j*8:W-j*8,a=x/W*tau
       const dy=1.7*sin(5*a+p)+.95*sin(13*a+q)+2.8*cos(2*a)+range(-.69,.69)
       g.lineTo(x,y+dy+s*b*(.5+.05*sin(19*a+q)))
     }
     g.fill()
   }
   g.globalAlpha=.94
   for(const [y,b] of [[534,6],[547,8],[561,6],[667,4],[713,9],[917,14],[940,7],[958,9],[976,7]])band(y,b)
   g.lineCap='round'
   // Short rake marks around the rim, with gaps where the stroke lifts.
   for(let i=0;i<12;i++){
     g.strokeStyle=paint();g.globalAlpha=range(.53,.9)
     const x=i*256+44
     for(let k=0;k<17;k++){
       const u=x+k*range(8,8.42)
       line(range(2,4.8),u,708,u+3,696,u+range(6,13),range(676,687))
     }
   }
   for(let i=0;i<3;i++){
     g.save();g.translate(512+i*1024,0)
     g.globalAlpha=.982;g.fillStyle=g.strokeStyle=paint()
     // Paired arcs turn inwards at the feet. The black lozenge between
     // them is a single brush mark broad in the middle, thin at its ends.
     for(const s of [-1,1])for(let j=0;j<8;j++){
       const x=s*(331+10*j+range(-1.4,1.4))
       line(range(4.2,6.8),x,714,x-s*range(9,21),826,x-s*(49-1.9*j),914)
     }
     for(const s of [-1,1]){
       g.beginPath()
       g.moveTo(s*490,713)
       g.quadraticCurveTo(s*477,829,s*372,915)
       g.quadraticCurveTo(s*397,801,s*490,713);g.fill()
     }
     const row=[-252,-126,0,126,252].map((x,j)=>({
       x:x+range(-5,5),y:757+range(-4,4),foot:x+range(-7,6)-6*j+12
     }))
     for(let j=1;j<row.length;j++){
       const a=row[j-1],b=row[j],x=(a.x+b.x)*.5+range(-5,5),y=834+range(-6,6)
       g.strokeStyle=paint()
       line(range(6,9),a.x,a.y,a.x+34,a.y+24,x,y,b.x-36,b.y+28,b.x,b.y)
     }
     for(let j=0;j<5;j++){
       const {x,y,foot}=row[j],bottom=860+range(-7,5)
       g.fillStyle=g.strokeStyle=paint()
       const hip=foot+range(-3,4)
       if(!j||j===4){
         const d=j===4?1:-1
         for(const k of [0,1])line(5.6,x,y,x+d*(31+13*k),y+24,x+d*(38+12*k),831-9*k)
       }
       // Headdress points one way and the little hip tassel the other.
       const head=x+range(-5,3),high=y-22
       g.beginPath();g.ellipse(head,high,range(16,21),range(15,18),range(-.36,.36),0,tau);g.fill()
       line(9,head,high,head,high+12,x,y+6)
       g.beginPath();g.moveTo(head+7,high-13)
       g.quadraticCurveTo(head+32,high-19,head+33,high+25)
       g.lineTo(head+14,high-1);g.fill()
       g.beginPath();g.moveTo(x,y-4)
       g.bezierCurveTo(x-23,y+24,hip-18,bottom-17,hip,bottom+6)
       g.bezierCurveTo(hip+16,bottom-14,x+22,y+16,x,y-4);g.fill()
       g.beginPath();g.moveTo(hip+4,bottom-14);g.lineTo(hip-33,bottom+23)
       g.lineTo(hip+4,bottom+1);g.fill()
       for(const d of [-1,1]){
         const f=foot+d*range(4,11)
         line(range(5.7,8.2),hip,bottom-9,hip+d*6,bottom+19,f,range(909,917))
       }
     }
     g.restore()
   }
   // Polishing scratches, thin spots in the pigment and small inclusions.
   for(let i=0;i<11500;i++){
     const x=W*rnd(),y=H*rnd(),l=range(2,128),v=range(-2.2,2.2)
     g.strokeStyle=i%3?'#ffebc0':'#6b321e'
     g.globalAlpha=range(.053,.147)
     line(range(.27,2.16),x,y,x+l*.47,y+v,x+l,y+range(-1,1))
   }
   // Scuffs run in groups where a polishing stone passed across a join.
   for(let i=0;i<340;i++){
     const x=W*rnd(),y=range(188,955),span=range(8,82),slope=range(-.41,.29)
     g.strokeStyle=i%5!==0?'#ffe3af':'#774021'
     for(let j=0,n=range(4,14);j<n;j++){
       g.globalAlpha=range(.036,.22)
       const u=x+range(-.5,.5)*span,v=y+range(-10,10),l=range(4,span)
       line(range(.47,2.36),u,v,u+.48*l,v+l*slope*.59,u+l,v+l*slope)
     }
   }
   for(let i=0;i<24000;i++){
     g.globalAlpha=range(.091,.58)
     g.fillStyle=i%3?'#642a19':'#ffe3a9'
     g.fillRect(W*rnd(),H*rnd(),range(.4,3.6),range(.3,2.18))
   }
   const pixels=g.getImageData(0,0,W,H),raw=pixels.data
   for(let i=0;i<raw.length;i+=4){
     const grain=(rnd()-.5)*28
     raw[i]+=grain;raw[i+1]+=grain;raw[i+2]+=grain
   }
   g.putImageData(pixels,0,0)
   const map=new T.CanvasTexture(page)
   map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=6
   return map
 }

 // Trace rays reflected off a gently disturbed surface back to the
 // painted wall. The upright and reflected people sample the *same*
 // strokes. Above the lip a ray meets pale sky instead of pigment.
 function pool(T,ink){
   const material=new T.ShaderMaterial({
     uniforms:{ink:{value:ink},clock:{value:0},turn:{value:0},level:{value:0},extent:{value:0},fill:{value:0}},
     transparent:true,depthWrite:false,
     vertexShader:`
       varying vec3 toEye;
       varying vec2 p;
       uniform float extent;
       void main(){
         vec3 eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
         toEye=(eye-position)*vec3(extent,1.,extent);
         p=position.xz*extent;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
     fragmentShader:`
       varying vec3 toEye;
       varying vec2 p;
       uniform sampler2D ink;
       uniform float clock,level,extent,fill,turn;
       void main(){
         float t=clock*1.7;
         vec3 eye=normalize(toEye);
         // Water stays level. Only the reflected wall turns with the pot.
         mat2 spin=mat2(cos(turn),-sin(turn),sin(turn),cos(turn));
         vec2 q=spin*p+vec2(.062,-.047);
         float r=length(q);
         float fall=4.*fill*(1.-fill);
         float phase=r*39.-fill*39.-2.12*t+.4*sin(7.*q.x-6.*q.y+t);
         float ring=sin(phase)*(.004+fall*.039)*exp(-1.34*r);
         float drift=sin(3.*q.x+2.*q.y+t*.7)+.4*sin(17.*q.y+4.*q.x+t*.35);
         float swell=sin(23.*q.y-t+drift*2.6+.69*sin(q.x*15.+t*.6));
         float grain=sin(q.y*97.+sin(q.x*33.-t)-t*1.2+swell*drift);
         float crests=cos(phase*.59)*(.52+.36*sin(q.y*7.-t*.7))+.26*cos(phase*1.7);
         vec2 slope=ring*q/(r+.01)+vec2(.0039*cos(30.*q.x-t*1.4),.009*swell+.003*grain);
         slope=slope*spin;
         vec3 ray=reflect(-eye,normalize(vec3(slope.x,1.,slope.y)));
         vec2 dir=ray.xz/max(.0001,length(ray.xz));
         float b=dot(p,dir);
         float d=sqrt(max(0.,b*b+.873-dot(p,p)))-b;
         vec2 wall=p+dir*d;
         float h=level+d*ray.y/max(length(ray.xz),.01);
         float u=-atan(wall.x,wall.y)/6.2831853;
         float v=1.-(714.+( .94-clamp(h,.51,.94))*563.)/1344.;
         vec3 dye=texture2D(ink,vec2(u,v),-.83).rgb;
         float edge=length(p)/extent;
         float wash=clamp(.17+.067*swell+.031*grain+.08*drift+.18*crests+.08*sin(q.x*19.+drift*2.),0.,1.);
         vec3 sky=mix(vec3(.006,.229,.414),vec3(.38,.71,.93),wash);
         vec3 glaze=mix(vec3(.021,.054,.077),vec3(.38,.39,.31),smoothstep(.037,.254,dye.r));
         vec3 water=mix(glaze,sky,smoothstep(.93,.967,h));
         float sheen=smoothstep(.84,1.,.43*swell+.31*grain+.19*sin(q.x*18.+drift*4.)+.08*crests);
         float glint=smoothstep(.73,1.,crests+.13*swell)*max(0.,.76-r);
         float crest=smoothstep(.947,.994,edge);
         water*=1.-.19*edge;
         water+=vec3(1.,.89,.72)*(.71*sheen+.31*glint+.27*fall*max(0.,sin(phase))+.24*crest);
         gl_FragColor=vec4(water,(.865+.092*(1.-abs(eye.y)))*smoothstep(.003,.20,fill));
       }`
   })
   const water=new T.Mesh(new T.CircleGeometry(1,144).rotateX(-PI/2),material)
   water.name='盆中水影';water.visible=false
   return water
 }
 function build(T,root){
   const item=new T.Group()
   item.name='舞蹈纹彩陶盆 · 取意';item.userData.access='bowl'
   item.position.set(...seat);item.scale.setScalar(radius)
   root.add(item)
   // Approaching the pot is what asks for paint at reading resolution.
   const far=vessel(T,24)
   const matte=new T.MeshPhongMaterial({color:0xdd9257,vertexColors:true,specular:0x352313,shininess:19})
   const body=new T.Mesh(far,matte)
   body.name='彩陶 · 三组五人舞蹈纹';body.castShadow=body.receiveShadow=true
   item.add(body)
   let near,water
   function detail(close){
     if(close&&!near){
       near=vessel(T,192)
       matte.color.set(0xffffff);matte.map=slip(T);matte.needsUpdate=true
       water=pool(T,matte.map);item.add(water)
     }
     body.geometry=close?near:far
   }
   function arrange(a,time){
     const p=a?.piece?.kind==='clay'&&a.piece,f=p?a.grasp:0
     item.rotation.y=yaw+(p?p.spin*f:0)
     if(!water)return
     const amount=p?p.water*f:0
     water.visible=amount>.001
     if(!water.visible)return
     // Find the waterline on the same profile as the actual inner wall.
     const y=.076+amount*.487
     let r=.1
     for(let i=24;i<profile.length;i++){
       const [y0,r0]=profile[i-1],[y1,r1]=profile[i]
       if(y0>=y&&y1<y){r=mix(r0,r1,(y-y0)/(y1-y0));break}
     }
     const extent=r+.015
     water.position.y=y;water.scale.set(extent,1,extent)
     const u=water.material.uniforms
     u.turn.value=item.rotation.y-yaw;u.fill.value=amount;u.level.value=y;u.extent.value=extent
     if(time!=null)u.clock.value=time
   }
   const v=(...a)=>new T.Vector3(...a)
   const center=item.position.clone().add(root.position)
   const dir=v(sin(yaw),0,cos(yaw))
   function update(t,camera,state){
     const close=camera&&camera.position.distanceToSquared(center)<8.6**2
     detail(close)
     arrange(state,t)
   }
   function lens(a,camera,width,height){
     const p=a.piece
     if(p?.kind!=='clay'||!a.grasp)return
     const k=smooth(a.grasp),ar=width/height
     detail(true);arrange(a)
     const pitch=clamp(p.tip,.06,1.565)
     // The pot turns about its foot. To look inside one leans over it,
     // keeping the water horizontal and the houses in their own places.
     const wide=smooth((ar-.64)/.79)
     const open=smooth((pitch-.25)/.18)*(1-smooth((pitch-.49)/.27))
     const reach=max(.2/ar,mix(.683,.431,wide*open))
     const focus=(p.approach??Number(p.name==='dance'))*smooth((pitch-.24)/.34)
     const target=center.clone().addScaledVector(dir,-focus*.157)
     target.y+=radius*(.519+.112*sin(pitch)+.193*focus)
     const dest=target.clone().addScaledVector(dir,reach*cos(pitch))
     dest.y+=reach*sin(pitch)
     const rotation=camera.quaternion.clone()
     camera.position.lerp(dest,k)
     camera.lookAt(target);camera.quaternion.slerp(rotation,(1-k)**3)
     const size=clamp(p.scale,.30,1.56)*max(1+.185*smooth((pitch-.8)/.52),1.17/ar)
     const m=camera.projectionMatrix.elements
     const dx=mix(m[8],0,k),dy=mix(m[9],-.039+.151*wide*open-.071*smooth((.97-ar)/.55),k)
     camera.fov=mix(camera.fov,min(115,atan2(size*.5,reach)*360/PI),k)
     camera.near=mix(camera.near,.038,k)
     camera.zoom=mix(camera.zoom,1,k)
     camera.updateProjectionMatrix()
     m[8]=dx;m[9]=dy
     camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
     camera.updateMatrixWorld()
   }
   function pick(camera,u,v){
     const ray=new T.Raycaster()
     ray.setFromCamera({x:2*u-1,y:1-2*v},camera)
     item.updateWorldMatrix(true,true)
     const hit=ray.intersectObjects(water?.visible?[body,water]:[body],false)[0]
     if(hit)return {point:item.worldToLocal(hit.point),water:hit.object===water}
   }
   return {item,lens,pick,update}
 }
 return {view,compose,gesture,interpolate,build,seat}
})()
