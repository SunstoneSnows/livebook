// node scroll/tests/estuary.cjs
'use strict'
const fs=require('node:fs')
const vm=require('node:vm')
const path=require('node:path')
const assert=require('node:assert/strict')
const scope=vm.createContext({})
scope.window=scope
for(const file of ['src/vendor/lake-three.js','src/expanse/land.js','src/expanse/brush.js','src/expanse/estuary.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),scope,{filename:file})
}
const {THREE:T,ShanLand,ShanEstuary}=scope
const V=(...v)=>new T.Vector3(...v)
const scene=new T.Scene(),root=new T.Group(),land=ShanLand(T,scene,{}),camera=new T.PerspectiveCamera()
root.position.set(32,0,315)
scene.add(root)
const model=ShanEstuary(T,root,land)
function tick(t,span=18){
 camera.position.copy(root.position).add(V(0,1.62,span))
 model.update(t,.016,span<135,camera,false,null,{span})
 root.updateMatrixWorld(true)
}
function named(name){
 const out=root.getObjectByName(name)
 assert(out,'Missing '+name)
 return out
}
function inspect(){
 let draws=0,triangles=0
 root.traverseVisible(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform')
   if(!o.isMesh)return
   const g=o.geometry
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),o.name+' attributes')
   assert(g.index.array.every(i=>i<g.attributes.position.count),o.name+' indices')
   draws++
   triangles+=g.index.count/3
 })
 return {triangles,draws}
}
tick(0,520)
const far=inspect()
assert(far.triangles<5000&&far.draws<=4)
assert(!root.getObjectByName('步摇'),'Close-up detail was built at a distance')
assert.equal(model.floor(3,14),null)
assert.equal(model.floor(8,-8),3.78)
assert(model.floor(-24,-19.6)>.24)
// The first frame can be a direct entry from either side of the poem.
model.ripple(2,-7.1,6.4)
tick(2.74)
const near=inspect()
assert(near.triangles<225000&&near.draws<40)
const ripples=named('水成文'),petals=named('春江落花')
assert(ripples.visible&&ripples.userData.noTouch)
assert(ripples.position.distanceTo(V(-7.1,.011,6.4))<.001)
assert.equal(model.boat.userData.access,'moonSkiff')
assert.equal(named('楼上人').userData.access,'moonRoom')
const firstRadius=ripples.scale.x
const readPetals=()=>petals.geometry.attributes.position.array.slice()
const firstFall=readPetals()
tick(3.22)
assert(ripples.scale.x>firstRadius)
assert.notDeepEqual(readPetals(),firstFall)
const ray=new T.Raycaster(V(),V(0,-1,0))
for(const [x,z] of [[0,-2],[4,-3],[7.8,-15.4],[10,-18.94],[13,-17],[17,-14]]){
 ray.ray.origin.copy(root.position).add(V(x,25,z))
 const hit=ray.intersectObject(named('汀上白沙'),false)[0]
 assert(hit&&hit.point.y>0,'Missing beach at '+[x,z])
 assert(Math.abs(hit.point.y-model.floor(x,z))<.084,'Floating beach at '+[x,z])
}
// All treads meet the next at a walkable height and lead onto dry land.
let last=model.floor(10,-13.25)
for(let i=0;i<14;i++){
 const z=-13.66-i*.4
 const height=model.floor(10,z)
 assert(height>1&&Math.abs(last-height)<.28,'Broken stair '+i)
 ray.ray.origin.copy(root.position).add(V(10,height+.11,z))
 const hits=ray.intersectObjects([named('飞檐朱栏'),named('汀上白沙')],false)
 assert(hits.some(h=>Math.abs(h.point.y-height)<.07),'Tread '+i)
 last=height
}
// Check actual rays between the two views. Gallery, blossom and cabin
// must frame the distant person without blocking the line of sight.
function sight(eye,target,actor){
 const ray=new T.Raycaster(eye,target.clone().sub(eye).normalize())
 const surfaces=[]
 root.traverseVisible(o=>{if(o.isMesh&&!o.userData.noTouch)surfaces.push(o)})
 const hit=ray.intersectObjects(surfaces,false)[0]
 assert(hit,'No line of sight')
 let parent=hit.object
 while(parent&&parent.name!==actor)parent=parent.parent
 assert(parent,'View of '+actor+' blocked by '+hit.object.name)
}
for(const t of [3,5.5,12,19,28]){
 tick(t)
 const lady=named('玉簪').getWorldPosition(V()),guest=named('回首').getWorldPosition(V())
 assert(lady.distanceTo(V(38.53,5.30,306.57))<.03)
 assert(guest.distanceTo(V(8.14,1.30,293.88))<.11)
 sight(V(40.558,5.40,306.847),guest,'舟中人')
 sight(V(5.965,1.62,293.017),lady,'楼上人')
}
assert(!ripples.visible)
tick(2.74)
const before=readPetals(),pose=model.boat.matrixWorld.clone()
tick(28,520)
assert.deepEqual(inspect(),far)
tick(2.74)
assert.deepEqual(inspect(),near)
assert.deepEqual(before,readPetals(),'A folded view reset the falling petals')
assert(model.boat.matrixWorld.equals(pose),'Fold changed the skiff')
console.log('春江花月夜 · 沙洲、登楼、楼船相望、涟漪、落花、远近与折卷检查通过',{far,near})
