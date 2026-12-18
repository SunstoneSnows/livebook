// node scroll/tests/nightmusic.cjs
// --preview [overview|host|player|exterior] [width] [height] [seconds]
// renders the local Three scene through the handscroll's real paint shader.
// Playwright is optional. No files, network requests or running server required.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const path=require('node:path')
const src=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
const views={
 overview:[0,-.33,4.38,0,-.095],
 host:[1.45,-1.10,2.65,-.35,-.18],
 player:[-1.95,-.55,2.54,.635,-.225],
 exterior:[0,3,18,-.12,.175,-.529]
}
async function preview(){
 const {chromium}=require('playwright')
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
   const [, , , key='overview',w='1280',h='800',t='1.25']=process.argv
   const width=+w,height=+h
   const page=await browser.newPage({viewport:{width,height}})
   page.on('pageerror',e=>console.error(e))
   page.on('console',e=>{if(e.type()==='error')console.error(e.text())})
   await page.setContent('<body style="margin:0"><canvas></canvas></body>')
   for(const file of ['src/vendor/lake-three.js','src/expanse/vision.js','src/expanse/nightmusic.js'])await page.addScriptTag({content:src(file)})
   const data=await page.evaluate(({width,height,t,state})=>{
     const canvas=document.querySelector('canvas'),v=ShanVision(THREE,canvas)
     const {scene,camera}=v
     const root=new THREE.Group();root.position.set(218,5,6);scene.add(root)
     const model=ShanNightMusic(THREE,root)
     const [x,z,span,yaw,pitch,lift=0]=state
     const angle=.055+.31*Math.min(1,Math.max(0,(span-2)/63))**2*(3-2*Math.max(0,(span-2)/63))
     const d=span/(2*Math.tan(Math.PI*55/360)),a=d*Math.cos(angle)
     camera.fov=55;camera.aspect=width/height;camera.near=Math.max(.046,d*.025);camera.far=800
     camera.position.set(218+x+a*Math.sin(yaw),7.1+lift,6+z+a*Math.cos(yaw))
     camera.rotation.set(pitch-angle,yaw,0,'YXZ')
     camera.updateProjectionMatrix();camera.updateMatrixWorld()
     v.resize(width,height)
     const view={width,height,x:x+218,z:z+6,span,yaw,pitch,night:.87,snow:0,air:0,left:0,focus:new THREE.Vector3(218+x,6.82,z+6)}
     model.update(t,.01,true,camera,false,false,view)
     v.draw(t,view,{})
     return canvas.toDataURL('image/jpeg',.944)
   },{width,height,t:+t,state:views[key]||JSON.parse(key)})
   process.stdout.write(data)
 }finally{await browser.close()}
}
function test(){
 const context=vm.createContext({window:{}})
 for(const file of ['src/vendor/lake-three.js','src/expanse/nightmusic.js'])vm.runInContext(src(file),context,{filename:file})
 const {THREE:T,window:{ShanNightMusic}}=context
 const {period,notes}=ShanNightMusic.phrase
 assert(period>0&&notes.length>4)
 let previous=-1
 for(const [time,string,gain] of notes){
   assert(time>previous&&time>=0&&time<period)
   assert(Number.isInteger(string)&&string>=0&&string<=3)
   assert(gain>0&&gain<=1)
   previous=time
 }
 const root=new T.Group(),camera=new T.PerspectiveCamera(55,1,.046,610)
 root.position.set(218,5,6)
 const m=ShanNightMusic(T,root)
 function tick(d,t=0){
   camera.position.set(218,7.1,6+d)
   m.update(t,.016,d<85,camera)
   root.updateMatrixWorld(true)
 }
 function cost(){
   let calls=0,triangles=0
   root.traverseVisible(mesh=>{
     if(!mesh.isMesh)return
     const g=mesh.geometry
     calls++;triangles+=(g.index?.count||g.attributes.position.count)/3
     assert(mesh.matrixWorld.elements.every(Number.isFinite),mesh.name)
     for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),mesh.name)
     if(g.index)assert(g.index.array.every(v=>v<g.attributes.position.count),mesh.name)
     if(mesh.material.vertexShader?.includes('attribute vec3 weave'))assert.equal(g.attributes.weave?.count,g.attributes.position.count,mesh.name)
   })
   return {calls,triangles}
 }
 tick(121)
 const far=cost()
 assert(far.calls<=2&&far.triangles<=5200)
 assert.equal(root.getObjectByName('金线团花与流苏'),undefined)
 tick(2)
 const near=cost()
 assert(near.calls>far.calls&&near.calls<70&&near.triangles<110000)
 assert.equal(m.floor(0,0),.48)
 assert.equal(m.floor(0,15),null)
 const object=name=>{
   const o=root.getObjectByName(name)
   assert(o,name+' missing')
   return o
 }
 const hands=()=>[object('右手拨弦').rotation.z,object('左手按弦').position.x]
 const head=object('顾盼 · 韩熙载'),facing=head.rotation.y
 const first=hands()
 tick(2,.048)
 assert(Math.abs(hands()[0]-first[0])>.08,'No visible pluck')
 tick(2,.76)
 assert(Math.abs(hands()[1]-first[1])>.01,'Stopped hand did not shift')
 tick(2,2)
 assert.notEqual(head.rotation.y,facing)
 tick(2,period)
 assert.deepEqual(hands(),first)
 // Use the standing eye's physical coordinates and the same body clearance
 // as the scene walker. The chair, instrument and couch must stay reachable.
 const blocked=(x,z)=>m.blocks.some(([l,r,f,b])=>x>l-.18&&x<r+.18&&z>f-.18&&z<b+.18)
 function eye([x,z,span,yaw]){
   const u=(span-2)/63,reach=span*Math.cos(.055+.31*u*u*(3-2*u))/(2*Math.tan(Math.PI*55/360))
   return [x+reach*Math.sin(yaw),z+reach*Math.cos(yaw)]
 }
 const front=eye(views.overview),host=eye(views.host),player=eye(views.player)
 for(const [a,b] of [[[0,11],front],[front,host],[front,player],[host,player]]){
   let h=m.floor(...a)
   for(let i=0;i<=180;i++){
     const [x,z]=a.map((v,j)=>v+(b[j]-v)*i/180)
     const next=m.floor(x,z)
     assert(next!=null&&!blocked(x,z)&&Math.abs(next-h)<=.13,'Blocked walking route at '+[x,z])
     h=next
   }
 }
 // Project the actual heads and the body of the lute. No prop should mask
 // a face from the doorway or the intended viewing position.
 const targets=[]
 root.traverseVisible(n=>{if(n.isMesh&&!n.userData.noTouch)targets.push(n)})
 const ray=new T.Raycaster()
 for(const [v,target,expected] of [[front,'顾盼 · 琵琶女','luteSeat'],[front,'顾盼 · 韩熙载','hostSeat'],
   [host,'顾盼 · 朱衣客','hostSeat'],[host,'顾盼 · 韩熙载','hostSeat'],[player,'琵琶','luteSeat']]){
   const c=new T.Vector3(218+v[0],7.1,6+v[1])
   const at=object(target).getWorldPosition(new T.Vector3())
   ray.set(c,at.sub(c).normalize())
   let hit=ray.intersectObjects(targets,false)[0]?.object
   while(hit&&!hit.userData.access)hit=hit.parent
   assert.equal(hit?.userData.access,expected,'Occluded '+target)
 }
 tick(148)
 assert.deepEqual(cost(),far)
 tick(2)
 assert.deepEqual(cost(),near)
 console.log({near,far})
}
if(process.argv[2]==='--preview')preview().catch(err=>{console.error(err);process.exitCode=1})
else test()
