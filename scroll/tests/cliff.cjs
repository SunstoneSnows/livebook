// node scroll/tests/cliff.cjs — true geometry and terrain, without a browser.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm')
const path=require('node:path')
const fs=require('node:fs')
const scope=vm.createContext({atob})
scope.window=scope
for(const file of ['src/vendor/lake-three.js','src/city/head-data.js','src/city/portrait.js','src/expanse/land.js','src/expanse/brush.js','src/expanse/cliff.js']){
 const src=fs.readFileSync(path.join(__dirname,'..',file),'utf8')
 vm.runInContext(src,scope,{filename:file})
}
const {THREE:T,ShanLand,ShanCliff}=scope
const scene=new T.Scene(),land=ShanLand(T,scene,{})
const root=new T.Group(),camera=new T.PerspectiveCamera()
root.position.set(585,0,107)
scene.add(root)
const model=ShanCliff(T,root,land)
const named=name=>{
 const found=root.getObjectByName(name)
 assert(found,'Missing '+name)
 return found
}
function tick(t,distance=3,hush=0){
 camera.position.copy(root.position).add(new T.Vector3(0,1.75,distance))
 model.update(t,.016,distance<130,camera,hush,null,{span:distance,cliff:distance<64?1:0})
 root.updateMatrixWorld(true)
}
function measure(){
 let triangles=0,draws=0
 root.traverseVisible(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform')
   if(!o.isMesh)return
   const g=o.geometry
   draws++
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),o.name+' attributes')
   assert(g.index.array.every(i=>i<g.attributes.position.count),o.name+' indices')
   triangles+=g.index.count/3
 })
 return {triangles,draws}
}
tick(0,500)
const far=measure()
assert(far.triangles<5000&&far.draws<=3,'Excess detail on the unfolded scroll')
assert(!root.getObjectByName('洞箫'),'The player was built off-screen')
assert.equal(model.floor(0,2),null)
assert.equal(model.floor(2,-12),null)
assert(model.floor(0,0)>.27&&model.floor(0,0)<.42)
assert(model.floor(3.51,.12)>model.floor(0,0))
assert.equal(model.floor(-3.9,.65),null)
// An immediate visit to the boat and a gesture may precede a single near frame.
model.knock(1)
model.flute(1)
tick(1)
const near=measure()
assert.equal(root.getObjectsByProperty('name','近景面容').filter(o=>o.visible).length,1)
assert(near.triangles<215000&&near.draws<60,'Boat or bank detail budget exceeded')
assert(near.draws>far.draws)
const cliff=[named('乱石穿空'),named('赭石入水')]
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
for(const [x,z] of [[-12.03,-22.88],[-14,-24],[-19,-35],[-5,-32]]){
 ray.ray.origin.copy(root.position).add(new T.Vector3(x,80,z))
 const hit=ray.intersectObjects(cliff,false)[0]
 assert(hit&&hit.point.y>9,'Missing ledge')
 assert(Math.abs(model.floor(x,z)-hit.point.y)<.002,'Eye level disagrees with actual rock')
}
function pointsIn(mesh,frame){
 const mat=frame.matrixWorld.clone().invert().multiply(mesh.matrixWorld)
 const positions=mesh.geometry.attributes.position
 return Array.from({length:positions.count},(_,i)=>new T.Vector3().fromBufferAttribute(positions,i).applyMatrix4(mat))
}
// Test the actual rail faces against the hand, including the rise of
// the poet's chest. The support surface is read from the rendered hull.
const hull=named('木叶 · 箬篷 · 桂棹'),hand=named('叩舷指节')
const boards=pointsIn(hull,model.boat),indices=hull.geometry.index.array
const rail=[],touch=new T.Vector3()
for(let i=0;i<indices.length;i+=3){
 const a=boards[indices[i]],b=boards[indices[i+1]],c=boards[indices[i+2]]
 if([a,b,c].some(p=>p.x>-.94&&p.x<-.45&&p.y>.47&&p.z>.72)){
   const face=new T.Triangle(a,b,c)
   if(face.getArea()>1e-9)rail.push(face)
 }
}
function distance(){
 let result=Infinity
 for(const v of pointsIn(hand,model.boat)){
   for(const tri of rail)result=Math.min(result,tri.closestPointToPoint(v,touch).distanceToSquared(v))
 }
 return Math.sqrt(result)
}
for(const t of [1,1.91,3.6,4.51,6.74]){
 model.knock(t)
 tick(t)
 assert(distance()<.004,'Knock missed the wood')
 tick(t+.27)
 assert(distance()>.035,'Fingers did not rebound')
 assert(named('舷外余波').visible,'No response to the knock')
}
tick(10)
assert(!named('舷外余波').visible)
// Finger placement is measured in the flute frame, independent of boat
// pitch, head tilt, perspective, and time spent drawing another pane.
const tube=named('洞箫'),keys=[]
tube.traverse(o=>{if(o.name==='按孔')keys.push(o)})
keys.sort((a,b)=>a.position.z-b.position.z)
assert.equal(keys.length,6)
const marks=pointsIn(named('音孔'),tube).filter(p=>p.y>0).sort((a,b)=>a.z-b.z)
const groups=[]
for(const p of marks){
 if(!groups.length||p.z-groups.at(-1).max.z>.015)groups.push(new T.Box3())
 groups.at(-1).expandByPoint(p)
}
assert.equal(groups.length,6)
const holes=groups.map(g=>g.getCenter(new T.Vector3()))
model.flute(12)
for(const [age,lifted] of [[.41,1],[1.24,2],[1.93,4],[3.62,5],[4.17,4],[5.3,2],[7.36,1],[8.88,0]]){
 tick(12+age)
 for(const [i,key] of keys.entries()){
   const gap=Math.min(...pointsIn(key.children[0],tube).map(v=>v.distanceTo(holes[i])))
   assert(i<6-lifted?gap<.004:gap>.011,'Finger '+(i+1)+' at '+age+' s: '+gap)
 }
}
const held=()=>{
 const pose=[]
 root.traverseVisible(o=>pose.push(...o.matrixWorld.elements))
 return pose
}
model.flute(25)
model.knock(25.24)
tick(25.67)
const before=held()
tick(25.67,500)
assert.deepEqual(measure(),far)
tick(25.67)
assert.deepEqual(held(),before,'A second pane changed the gesture')
tick(34.2)
assert.deepEqual(measure(),near,'A second visit duplicated geometry')
console.log('黄州赤壁 · 临江石台、舷木接触、换指、折卷与远近切换通过',{far,near})
