// node scroll/tests/reedbank.cjs — real Three.js meshes and the shared walker.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const scope=vm.createContext({})
scope.window=scope
for(const file of ['src/vendor/lake-three.js','src/city/lives.js','src/expanse/brush.js','src/expanse/places.js',
 'src/expanse/land.js','src/expanse/foot.js','src/expanse/reedbank.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),scope,{filename:file})
}
const {THREE:T,ShanLand,ShanFoot,ShanPlaces,ShanReedbank}=scope
const scene=new T.Scene(),land=ShanLand(T,scene,{}),root=new T.Group(),camera=new T.PerspectiveCamera()
scene.add(root);root.position.set(-960,0,125)
const model=ShanReedbank(T,root,land)
const V=(...a)=>new T.Vector3(...a),named=name=>{
 const obj=root.getObjectByName(name)
 assert(obj,'Missing '+name)
 return obj
}
const tick=(t,span=3)=>{
 camera.position.copy(root.position).add(V(0,1.85,span))
 model.update(t,1/60,span<135,camera,0,null,{span})
 root.updateMatrixWorld(true)
}
function report(){
 let triangles=0,draws=0
 root.traverseVisible(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform')
   if(!o.isMesh)return
   const g=o.geometry
   for(const a of Object.values(g.attributes)){
     assert.equal(a.count,g.attributes.position.count)
     assert(a.array.every(Number.isFinite),o.name+' attribute')
   }
   assert(g.index.array.every(i=>i<g.attributes.position.count),o.name+' index')
   triangles+=g.index.count/3
   draws++
 })
 return {triangles,draws}
}
tick(0,700)
const far=report()
assert(far.triangles<4500&&far.draws<=2&&!root.getObjectByName('溯洄者'))
assert(ShanPlaces.reserved(-960,129))
for(const [x,z] of [[0,4],[1,3],[-3.78,5],[29,3],[0,-14]])assert.equal(model.floor(x,z),null)
assert(model.floor(-2.11,10.34)>.18,'The shore must support a direct arrival before the first frame')
tick(0,70)
const mid=report()
tick(0)
const near=report()
assert(far.triangles<mid.triangles&&mid.triangles<near.triangles&&near.triangles<190000&&near.draws<25)
const grass=['随风芦荡','银穗凝露'].map(named)
for(const obj of grass){
 assert(obj.geometry.attributes.crown&&obj.userData.noTouch&&obj.castShadow&&obj.customDepthMaterial)
}
const bank=named('泥沙与浅滩'),ray=new T.Raycaster()
for(const [x,z] of [[-2.13,10.36],[-1.73,13.56],[1.12,-.27],[3.14,20.12],[-7.38,-3.33]]){
 ray.set(root.position.clone().add(V(x,5,z)),V(0,-1,0))
 const hit=ray.intersectObject(bank)[0]
 assert(hit&&Math.abs(hit.point.y-model.floor(x,z))<.0002,'Mesh and footing disagree at '+[x,z])
}
const blocks=(x,z)=>model.blocks.some(([l,r,f,b])=>x>l-.18&&x<r+.18&&z>f-.18&&z<b+.18)
const ground=(x,z)=>model.floor(x,z)??Math.max(0,land.height(x-960,z+125))
const walker=ShanFoot({ground,blocks,frame:a=>({eyeX:a.x,eyeZ:a.z,reach:0})})
const at={x:8.44,z:31.5,span:3.7,yaw:0}
for(const [x,z] of [[7.7,29],[3.94,25],[2.57,22],[3.76,18],[3.17,16],[1.51,14],
  [-.62,12],[-1.73,13.56],[-2.04,11.18]]){
 walker.move(at,x,z)
 assert(Math.hypot(at.x-x,at.z-z)<.002&&walker.can(at),'No dry approach at '+[x,z])
}
walker.move(at,-2.11,9.24)
assert(at.z>10.63&&!blocks(at.x,at.z),'Walk passed through the observer')
assert(blocks(-7.38,-3.33))
const seeker=named('溯洄者'),figure=named('宛在水中央'),staff=named('探路杖'),reeds=named('怀中芦苇')
assert.equal(seeker.userData.access,'reedPath');assert.equal(figure.userData.access,'reedIsle')
const xyz=o=>o.getWorldPosition(V()),tip=xyz(staff),birds=root.getObjectsByProperty('name','洲边水鸟')
assert.equal(birds.length,2)
const first=xyz(birds[0])
// Check both grips while the observer follows the moving figure. The
// support point of the shaft must not move when the hand does.
let prior=xyz(figure)
for(let j=0;j<=290;j++){
 tick(j*.1)
 const p=xyz(figure),{x,y,z}=figure.position
 assert(figure.visible&&blocks(x,z)&&p.distanceTo(prior)<.13&&Math.abs(y-ground(x,z))<.01)
 prior=p
 assert(tip.distanceTo(xyz(staff))<.001)
 const palm=(actor,wrist,offset)=>V(...offset).applyMatrix4(actor.children[0].skeleton.bones[wrist].matrixWorld)
 const grip=staff.worldToLocal(palm(seeker,8,[.017,-.073,.014]))
 assert(Math.hypot(grip.x,grip.z)<.002&&grip.y>.82&&grip.y<1.45)
 assert(xyz(reeds).distanceTo(palm(figure,14,[-.017,-.072,.016]))<.002)
 for(const bird of birds)assert.equal(model.floor(bird.position.x,bird.position.z),null)
}
assert(xyz(birds[0]).distanceTo(first)>.18)
// The same eye has an open sight line, then a screen of actual stems,
// then a clear view again. No change to opacity or to the figure's layer.
function screens(t){
 tick(t)
 const eye=V(-961.732,1.894,138.56),aim=xyz(figure).add(V(0,1.17,0))
 ray.set(eye,aim.clone().sub(eye).normalize());ray.far=eye.distanceTo(aim)-.18
 return ray.intersectObjects(grass,false).length
}
assert(screens(0)===0&&screens(8)>0&&screens(15)===0&&screens(20)>0)
const pose=()=>[...figure.matrixWorld.elements,...staff.matrixWorld.elements,...reeds.matrixWorld.elements,...birds[1].matrixWorld.elements]
tick(15.1)
const held=pose()
tick(15.1,700)
assert.deepEqual(report(),far)
tick(15.1)
assert.deepEqual(pose(),held)
assert.deepEqual(report(),near)
console.log('蒹葭 · 浅滩脚下、岸路行走、持杖、折苇、水鸟、芦荡遮挡与折卷通过',{far,mid,near})
