// node scroll/tests/skiff.cjs
// Add --live with the local scene running on 8763. WEBKIT=1 for WebKit.
// --voyage takes the full journey, measuring the head on every animation frame.
// ASTRA_WIDTH and ASTRA_HEIGHT select its viewport (default 390 x 844).
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const ctx=vm.createContext({})
ctx.window=ctx
for(const file of ['src/vendor/lake-three.js','src/expanse/brush.js','src/expanse/channel.js','src/expanse/skiff.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx,{filename:file})
}
const {THREE:T,ShanChannel:river,ShanSkiff}=ctx
const V=(...p)=>new T.Vector3(...p)
const root=new T.Group(),model=ShanSkiff(T,root,{})
const ride={id:'skiff',m:river.ride.start,still:true}
const frame=(t,dt,speed,r=ride,span=4)=>{
 const m=r.m
 model.update(t,dt,speed,{x:river.axis(m),z:m,height:812,span},m,r)
 root.updateMatrixWorld(true)
}
const get=name=>{
 const o=root.getObjectByName(name)
 assert(o,'Missing '+name)
 return o
}
function budget(){
 let triangles=0,draws=0
 root.traverseVisible(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform')
   if(!o.geometry)return
   const {attributes:a,index}=o.geometry
   for(const [name,buf] of Object.entries(a)){
     assert(buf.array.every(Number.isFinite),o.name+' '+name+' finite')
     assert.equal(buf.count,a.position.count,o.name+' '+name+' length')
   }
   if(index){
     assert(index.array.every(j=>j<a.position.count),o.name+' indices')
     triangles+=index.count/3
   }
   draws++
 })
 return {triangles,draws}
}
frame(0,0,0,ride,170)
const far=budget()
assert(far.triangles<3000&&far.draws<=3)
assert(!root.getObjectByName('瞳影'),'delay constructing close-up geometry')
frame(.1,.1,0)
const near=budget()
assert(near.triangles<185000&&near.draws<=45)
const hull=new T.Box3().setFromObject(get('船骨与舷板')),size=hull.getSize(V())
assert(size.x>1.74&&size.x<1.95)
assert(size.z>7.22&&size.z<7.56)
assert(hull.min.y<-.25&&hull.max.y>.6)
const camera=V(...river.ride.offset)
const ray=new T.Raycaster(camera,V(0,0,1),0,24)
assert.equal(ray.intersectObject(get('舟中人'),true).filter(o=>!o.object.userData.noTouch).length,0,
 'passengers must have a clear sightline over the bow')
ray.ray.direction.copy(get('望峡').getWorldPosition(V())).sub(camera).normalize()
assert(ray.intersectObject(get('望峡'),true)[0]?.distance>1.7)
ray.ray.direction.copy(get('笠下').getWorldPosition(V())).sub(camera).normalize()
assert(ray.intersectObject(get('笠下'),true)[0]?.distance>1)
const oar=get('摇橹'),wave=get('分水与尾浪'),u=wave.material.uniforms
assert(wave.userData.noTouch&&get('舷边水珠').userData.noTouch)
assert.equal(u.drive.value,0)
const positions=name=>get(name).geometry.attributes.position.array.slice()
const cloth=['巾带','袍裾','飘带','广袖','鬓须']
const rest=cloth.map(positions)
const second={id:'skiff',m:-218,still:true}
let yawMin=1,yawMax=-1,reach=0,low=0,high=-1,eyeMin=4,eyeMax=-4
for(let j=1;j<=500;j++){
 const t=.1+j*.065
 ride.m=river.along(ride.m,.065*7.55)
 frame(t,.065,7.55)
 const look=get('望峡').rotation.y
 eyeMin=Math.min(eyeMin,look);eyeMax=Math.max(eyeMax,look)
 yawMin=Math.min(yawMin,oar.rotation.y);yawMax=Math.max(yawMax,oar.rotation.y)
 const y=get('转叶').localToWorld(V(2.18,.05,0)).y
 low=Math.min(low,y);high=Math.max(high,y)
 for(const [s,x] of [['右',-.897],['左',-.555]]){
   const fore=get(s+'前臂'),upper=get(s+'臂')
   const elbow=upper.localToWorld(V(0,-.31,0))
   assert(elbow.distanceTo(fore.getWorldPosition(V()))<.00001,'elbow')
   const end=fore.localToWorld(V(0,-.304,0))
   const wrist=oar.localToWorld(V(x,.027,-.092))
   assert(end.distanceTo(wrist)<.00001,'wrist')
   reach=Math.max(reach,fore.scale.y,upper.scale.y)
 }
 const paper=get('手中尺素')
 const wrist=paper.localToWorld(V(0,.027,-.103))
 assert(wrist.distanceTo(paper.parent.localToWorld(V(.265,.897,-.217)))<.00001,'scroll grip')
 // A repeated timestamp and the second camera of a folded scroll must
 // never advance the first boat or inherit its water trail.
 if(j%29===0){
   const before=[u.drive.value,u.run.value,oar.rotation.y,look]
   const air=positions('巾带')
   assert(u.drive.value>.9)
   frame(t,.065,0,second)
   assert.equal(u.drive.value,0)
   assert.equal(u.run.value,0)
   frame(t,.065,7.55)
   assert.deepEqual(before,[u.drive.value,u.run.value,oar.rotation.y,get('望峡').rotation.y])
   assert.deepEqual(air,positions('巾带'))
   const c=river.heading(ride.m),s=Math.sin(c),d=Math.cos(c)
   for(const [i,p] of u.route.value.entries()){
     const x=river.axis(ride.m)+d*p.x+s*(p.y-2*i)
     const z=ride.m-s*p.x+d*(p.y-2*i)
     assert(Math.abs(river.axis(z)-x)<.0001,'wake left the bend')
     assert(Math.abs(river.heading(z)-c-p.z)<.0001,'wrong wake orientation')
   }
 }
}
assert(high<-.04&&low>-.8,'keep the moving scull submerged')
assert(yawMax-yawMin>.5&&eyeMax-eyeMin>.45,'moving oar and gaze')
assert(reach<1.01,'overextended shoulder '+reach)
for(const [i,name] of cloth.entries())assert.notDeepEqual(positions(name),rest[i],name+' motion')
// Holding a position on the river holds the real gaze target, whatever
// the instant of the user's arrival. No timing tied to a selected line.
const look={id:'skiff',m:-208,still:true}
for(const m of [-208,-114]){
  look.m=m
  frame(32.9,0,0,look)
  assert(get('望峡').rotation.x<-.28,'look up towards the bank')
  const right=get('望峡').getWorldDirection(V())
  assert(right.x>.4&&right.y>.24,'landmark should be high to port')
}
frame(32.9,0,7.55)
const run=u.run.value
for(let j=0;j<30;j++)frame(33+j*.1,.1,0)
assert.equal(run,u.run.value)
assert(u.drive.value<.001)
assert.deepEqual(near,budget())
frame(37,0,0,ride,172)
assert.deepEqual(far,budget())
console.log('skiff', {far,near,reach,bladeHeight:[low,high]})

const voyage=process.argv.includes('--voyage')
async function live(){
 const {chromium,webkit}=require('playwright')
 const type=process.env.WEBKIT?webkit:chromium
 const browser=await type.launch(type===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const sizes=voyage?[[+process.env.ASTRA_WIDTH||390,+process.env.ASTRA_HEIGHT||844]]:[[1200,694],[390,844]]
   for(const [width,height] of sizes){
     const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'})
     page.setDefaultTimeout(18000)
     const errors=[]
     page.on('pageerror',e=>errors.push(e.message))
     page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,440))})
     await page.addInitScript(()=>{
       let make,setup
       Object.defineProperty(window,'ShanWorld',{get:()=>setup,set:factory=>{
         setup=(...args)=>window.realm=factory(...args)
       }})
       Object.defineProperty(window,'ShanSkiff',{get:()=>make,set:factory=>{
         make=(T,hull,land)=>{
           window.boat=hull
           return factory(T,hull,land)
         }
       }})
       window.onDeck=()=>{
         if(!window.boat)return null
         const find=n=>boat.getObjectByName(n)
         const water=find('分水与尾浪')?.material.uniforms
         if(!water)return null
         return {...snapshot().state.views[0].ride,drive:water.drive.value,flow:water.run.value,
           face:find('望峡').rotation.y,oar:find('摇橹').rotation.y,wake:water.route.value.at(-1).x,
           visible:boat.visible&&find('舟中人').visible}
       }
     })
     await page.goto((process.env.ASTRA_URL||'http://127.0.0.1:8763/')+'#shan/skiff')
     await page.waitForFunction(()=>onDeck()?.visible)
     const before=await page.evaluate(()=>onDeck())
     assert(before.still&&before.drive===0)
     const button=page.locator('[data-shan="boat"]:visible').first()
     if(voyage){
       await page.evaluate(()=>{
         const face=boat.getObjectByName('望峡'),point=new THREE.Vector3()
         const log=window.passages={frames:0,left:1,right:-1,top:-1,bottom:1,hidden:0}
         function measure(){
           const ride=snapshot().state.views[0].ride
           if(!ride)return
           const {x,y,z}=face.getWorldPosition(point).project(realm.vision.camera)
           log.frames++
           if(x<log.left){log.left=x;log.leftAt=ride.m}
           if(x>log.right){log.right=x;log.rightAt=ride.m}
           log.top=Math.max(log.top,y);log.bottom=Math.min(log.bottom,y)
           if(!Number.isFinite(x+y+z)||z<=-1||z>=1||!boat.visible)log.hidden++
           if(!ride.still||ride.m<ShanChannel.ride.end-.001)requestAnimationFrame(measure)
         }
         requestAnimationFrame(measure)
       })
       await button.tap()
       await page.waitForFunction(()=>onDeck()?.still&&onDeck().m>=ShanChannel.ride.end-.001,null,{timeout:115000})
       const span=await page.evaluate(()=>passages)
       console.log('skiff voyage',type.name(),width,height,span)
       assert(span.frames>100&&span.hidden===0)
       assert(span.left>=-.91&&span.right<=.91&&span.bottom>=-.9&&span.top<=.9,'face outside the safe frame')
       assert.deepEqual(errors,[])
       await page.close()
       continue
     }
     await button.tap()
     await page.waitForFunction(z=>onDeck()?.m>z+4,before.m)
     const during=await page.evaluate(()=>onDeck())
     assert(during.drive>.42&&during.flow>1&&Math.abs(during.wake)>.01,JSON.stringify(during))
     await button.tap()
     await page.waitForFunction(()=>onDeck()?.still&&onDeck().drive<.08)
     const after=await page.evaluate(()=>onDeck())
     assert(after.m>=during.m&&after.visible)
     await page.waitForTimeout(218)
     const quiet=await page.evaluate(()=>onDeck())
     assert(after.flow===quiet.flow&&after.m===quiet.m)
     assert(before.face!==during.face&&before.oar!==during.oar)
     assert.deepEqual(errors,[])
     console.log('skiff live',type.name(),width,'metres travelled',after.flow)
     await page.close()
   }
 }finally{await browser.close()}
}
if(voyage||process.argv.includes('--live'))live().catch(e=>{console.error(e);process.exitCode=1})

