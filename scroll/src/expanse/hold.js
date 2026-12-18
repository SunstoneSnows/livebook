// The object stays in the cabin. A small pivot raises it above its support.
// All camera and ray coordinates remain in metres, even at reading distance.
window.ShanHold=(()=>{
 'use strict'
 const {max,min,hypot,atan2,sin,cos,log,exp,PI,abs}=Math
 const clamp=(v,a=0,b=1)=>max(a,min(b,v))
 const smooth=t=>clamp(t)**2*(3-2*clamp(t))
 const mix=(a,b,k)=>a+(b-a)*k
 const unit=.024,h=.133
 const views={
   all:[[-.068,.122,0],[-.48,.31,.88],.89,1.56],
   people:[[-.337,.16,0],[-1,.395,.065],.34,1.2],
   scroll:[[-.342,.19,.056],[-1,.3,.3],.206,1.39],
   shoulder:[[-.313,.184,.095],[.16,.56,1],.202,1.26],
   monk:[[-.345,.158,-.124],[-1,.17,-1],.211,1.22],
   beads:[[-.392,.133,-.111],[-.7,.21,-1],.126,1.12],
   stern:[[.395,.145,.003],[1,.39,.22],.33,1.3],
   tea:[[.417,.148,.113],[.86,.31,1],.26,1.12],
   left:[[.015,.147,.14],[0,.06,1],.43,1.46],
   right:[[.015,.147,-.14],[0,.06,-1],.43,1.46],
   base:[[0,0,0],[0,-1,.001],.734,1.89]
 }
 const cue={
   '舟首尾长约八分有奇':'all','中轩敞者为舱':'all','旁开小窗，左右各四，共八扇':'left',
   '启窗而观，雕栏相望焉':'left','山高月小，水落石出':'right','清风徐来，水波不兴':'left',
   '船头坐三人':'people','苏、黄共阅一手卷':'scroll','左手抚鲁直背':'shoulder',
   '佛印绝类弥勒':'monk','珠可历历数也':'beads','舟尾横卧一楫':'stern',
   '炉上有壶':'tea','其船背稍夷':'base','细若蚊足':'base','初平山人':'base','而计其长曾不盈寸':'all'
 }
 function view(name='all',windows=0){
   const [[cx,cy,cz],[x,y,z],scale,aspect]=views[name]||views.all
   return {name,cx,cy,cz,scale,aspect,spin:atan2(x,z),tip:atan2(y,hypot(x,z)),windows}
 }
 function compose(a,phrase,previous){
   const key=phrase?.key
   const windows=key==='启窗而观，雕栏相望焉'?255:
     ['山高月小，水落石出','清风徐来，水波不兴','旁开小窗，左右各四，共八扇'].includes(key)?0:previous?.windows||0
   a.piece=view(cue[key],windows);a.grasp=1
   return a
 }
 function interpolate(a,b,t,k,fromState=a){
   if(!fromState.piece&&!b.piece)return
   const from=fromState.piece||b.piece,to=b.piece||fromState.piece
   let s=t
   if(k&&(!b.piece||!fromState.grasp||!b.grasp))
     s=b.grasp?smooth((t-.50)*2):smooth(t*2)
   const f=mix(fromState.grasp||0,b.grasp||0,s)
   if(t===1&&!b.piece){delete a.piece;delete a.grasp;return}
   a.grasp=f
   if(from===to||t===1){a.piece=to;return}
   const oth={...to}
   for(const m of ['cx','cy','cz','scale','aspect','tip'])oth[m]=mix(from[m],to[m],t)
   const da=to.spin-from.spin
   oth.spin=t===1?to.spin:from.spin+atan2(sin(da),cos(da))*t
   a.piece=oth
 }
 function build(T,root){
  const steps=build.prepare(T,root)
  let next
  do{next=steps.next()}while(!next.done)
  return next.value
 }
 build.prepare=function*(T,root){
   const desk=yield* ShanAtelier.prepare(T,root)
   yield
   const pivot=new T.Group(),item=new T.Group()
   pivot.name='掌中 · 核舟';pivot.position.set(0,1.55+h*unit,0)
   root.add(pivot);item.position.y=-h*unit;item.scale.setScalar(unit);pivot.add(item)
   const model=ShanCarving(T,item)
   const vec=(...a)=>new T.Vector3(...a)
   const q=new T.Quaternion(),dir=new T.Quaternion(),rot=new T.Euler()
   function position(a){
     const f=a?.grasp||0,p=a?.piece
     pivot.position.y=1.55+h*unit+f*.086
     if(!p||!f){pivot.quaternion.identity();return}
     // Turn the carving in front of the observer, with its inscription
     // upright when its base faces the eye.
     q.setFromEuler(rot.set(-p.tip,p.spin,0,'YXZ')).invert()
     dir.setFromAxisAngle(vec(1,0,0),-.237)
     pivot.quaternion.identity().slerp(dir.multiply(q),smooth(f))
   }
   function lens(a,camera,width,height){
     const f=a.grasp,p=a.piece
     position(a)
     if(!p||!f)return
     const ar=width/height,low=smooth((694-width)/120)*smooth((height-420)/170)
     const fraction=smooth((1.1-ar)/.65)
     const side=(1-low)*smooth((1460-width)/530)
     const offset=mix(.053,.201,side)*(1-low)
     const tilt=.237
     const at=vec(p.cx,p.cy-h,p.cz).multiplyScalar(unit).applyQuaternion(pivot.quaternion).add(pivot.position).add(root.position)
     const line=vec(0,sin(tilt),cos(tilt))
     const size=clamp(p.scale,.076,2.4)*unit*max(1,p.aspect/(ar*(1-.398*side)),low*1.4)
     const focus=.031
     const start=max(.034,at.distanceTo(camera.position))
     const end=exp(mix(log(start),log(focus),f))
     const aim=camera.position.clone().sub(at).normalize().lerp(line,smooth(f)).normalize()
     camera.position.copy(at).addScaledVector(aim,end)
     const facing=camera.quaternion.clone()
     camera.lookAt(at)
     camera.quaternion.slerp(facing,1-smooth(f))
     const fov=2*Math.atan2(size*.5,focus)*180/PI
     const ex=camera.projectionMatrix.elements
     const x=mix(ex[8],-2*offset,f),y=mix(ex[9],-2*(.022+.185*low+.032*fraction),f)
     camera.near=mix(min(camera.near,.012),.0018,f)
     camera.fov=mix(camera.fov,clamp(fov,3.35,100),smooth(f))
     camera.zoom=mix(camera.zoom,1,smooth(f))
     camera.updateProjectionMatrix()
     ex[8]=x;ex[9]=y
     camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
     camera.updateMatrixWorld()
   }
   let leaves=0
   function update(t,dt,near,cam,hush,ride,v){
     desk.update(t,dt,near,cam,hush,ride,v)
     position(v)
     const desired=v?.piece?.windows||0
     if(desired!==leaves){
       for(let i=0;i<8;i++)if((desired^leaves)&(1<<i))model.toggle(i)
       leaves=desired
     }
     model.update(t,dt,near,cam,reduce||v?.split,ride,v)
   }
   function pick(camera,u,v){
     const ray=new T.Raycaster()
     ray.setFromCamera({x:u*2-1,y:1-v*2},camera)
     item.updateWorldMatrix(true,true)
     const targets=[]
     item.traverseVisible(a=>{if(a.isMesh)targets.push(a)})
     const hit=ray.intersectObjects(targets,false)[0]
     if(!hit)return
     return {point:item.worldToLocal(hit.point),leaf:hit.object.userData.windowIndex}
   }
   return {...desk,update,lens,model,item,pick}
 }
 function gesture(a,dx,dy,k){
   const p=a.piece;if(!p)return
   const spin=p.spin+dx*5.72,tip=clamp(p.tip+dy*3.1,-PI*.5,PI*.5)
   a.piece={...p,spin,tip,scale:clamp(p.scale*k,.076,1.55)}
 }
 return {view,compose,cue,build,gesture,interpolate}
})()
