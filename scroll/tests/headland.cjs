// node scroll/tests/headland.cjs
// Exercise the same coast geometry, collision response and articulated
// surfaces used in the scroll, including a direct landing with no fly-in.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const ctx=vm.createContext({})
ctx.window=ctx
for(const file of ['src/vendor/lake-three.js','src/expanse/land.js','src/expanse/foot.js','src/expanse/brush.js','src/expanse/headland.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx,{filename:file})
}
const {THREE:T,ShanLand,ShanFoot,ShanHeadland}=ctx
const scene=new T.Scene(),land=ShanLand(T,scene,{}),cam=new T.PerspectiveCamera()
const root=new T.Group()
root.position.set(-820,0,265)
scene.add(root)
const coast=ShanHeadland(T,root,land)
function get(name){
  const o=root.getObjectByName(name)
  assert(o,'Missing '+name)
  return o
}
function frame(t,span,cosmos=0){
  cam.position.copy(root.position).add(new T.Vector3(.8,22.45,-span))
  coast.update(t,.016,span<90,cam,false,null,{span,cosmos})
  root.updateMatrixWorld(true)
}
function counts(){
  let tris=0,draws=0
  root.traverseVisible(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform')
    if(!o.isMesh)return
    const {attributes:a,index}=o.geometry
    for(const [name,buf] of Object.entries(a)){
      assert(buf.array.every(Number.isFinite),o.name+' '+name+' finite')
      assert.equal(buf.count,a.position.count,o.name+' '+name+' length')
    }
    assert(index.array.every(j=>j<a.position.count),o.name+' indices')
    tris+=index.count/3
    draws++
  })
  return {tris,draws}
}
frame(0,740)
const far=counts()
assert(!root.getObjectByName('临海人'))
assert(far.tris<2800&&far.draws===1)
assert.equal(coast.floor(-100,-84),null)
const y=coast.floor(0,0)
assert(y>20&&y<21,'A direct entry must resolve the shelf before updates')
frame(0,124)
const mid=counts()
frame(1,6)
const near=counts()
assert(far.tris<mid.tris&&mid.tris<near.tris)
assert(near.tris<=185000&&near.draws<=18)
assert.equal(get('临海人').position.y,y)
assert.equal(get('交领袍').userData.access,'compass')

// Walk up to the figure, go around his side and stop above the breakers.
const origin=root.position
const Vec=(x,y,z)=>new T.Vector3(x,y,z).add(origin)
const ray=new T.Raycaster(Vec(0,42,0),new T.Vector3(0,-1,0))
function trace(x,z){
  ray.ray.origin.copy(Vec(x,42,z))
  const hit=ray.intersectObject(get('磐石'),false)[0]
  assert(hit&&Math.abs(hit.point.y-coast.floor(x,z))<.001,'Mismatched stone '+[x,z])
}
for(let i=0;i<71;i++){
  const z=-6.3+i*.127
  for(const x of [-1.51,.216,1.13])trace(x,z)
}
const walker=ShanFoot({
  frame:({x,z})=>({eyeX:x,eyeZ:z,reach:0}),
  ground:(x,z)=>coast.floor(x-origin.x,z-origin.z)??0,
  blocks:(x,z)=>coast.blocks.some(([l,r,f,b])=>
    x-origin.x>l-.18&&x-origin.x<r+.18&&z-origin.z>f-.18&&z-origin.z<b+.18)
})
const at={x:origin.x,z:origin.z-5.4,yaw:Math.PI,pitch:0,span:4}
assert(walker.can(at))
walker.move(at,origin.x,origin.z+1)
assert(at.z<origin.z-.29&&at.z>origin.z-.6,'Do not walk through the figure')
walker.move(at,origin.x+1.03,at.z)
walker.move(at,at.x,origin.z+10)
assert(at.z>origin.z+1.53&&at.z<origin.z+6,'No step over the cliff')
assert(coast.floor(at.x-origin.x,at.z-origin.z)>19)
ray.ray.origin.copy(Vec(.3,22,-5))
ray.ray.direction.copy(Vec(0,y+1.17,0)).sub(ray.ray.origin).normalize()
const pick=ray.intersectObject(get('临海人'),true)[0]
assert.equal(pick?.object.userData.access,'compass')

// Breakers share the same contours, and alternate views at the same
// timestamp must reproduce the same bird and cloth positions.
assert(coast.shoals.length>=5)
for(let i=0;i<coast.sectors.length;i++){
  const shape=coast.sectors[i]
  for(const k of [0,.55,1]){
    const a=coast.outline(shape,i,0,k),b=coast.outline(shape,i,1,k)
    assert(a.every((v,j)=>Math.abs(v-b[j])<.0001),'Open seam '+i)
  }
}
const moving=['长风海鸟','巾带','朱衣迎风','鬓须']
const vertices=name=>get(name).geometry.attributes.position.array
const still=moving.map(n=>vertices(n).slice())
frame(6.73,6)
moving.forEach((n,i)=>assert(still[i].some((x,j)=>Math.abs(x-vertices(n)[j])>.001),n+' at rest'))
frame(1,6,1)
assert(vertices(moving[0])[1]<still[0][1]-5)
frame(1,6,0)
moving.forEach((n,i)=>assert.deepEqual(vertices(n),still[i],n+' drifted'))
for(let i=0;i<200;i++){
  const wind=ShanHeadland.gust(i*.72)
  assert(wind>=0&&wind<=1.05)
}
frame(7,760)
assert.deepEqual(counts(),far)
frame(8,4)
assert.deepEqual(counts(),near)
// A long approach stages the same geometry without changing the random
// sequence, even if a visit is diverted partway through the construction.
const next=new T.Group()
next.position.copy(root.position)
scene.add(next)
const second=ShanHeadland(T,next,land)
function approach(span,x=origin.x){
  cam.position.copy(origin).add(new T.Vector3(.8,22.45,-span))
  second.update(8,.016,span<90,cam,false,null,{x,z:origin.z,span})
}
for(let i=0;i<20;i++)approach(268,origin.x+343)
assert(!next.getObjectByName('磐石'))
for(let i=0;i<6;i++)approach(268)
approach(600)
for(let i=0;i<34;i++)approach(248-i*5)
assert(next.getObjectByName('临海人'))
assert(!next.getObjectByName('登临').visible)
approach(4)
assert(next.getObjectByName('登临').visible)
for(const name of ['磐石','秋草与荻穗','长风海鸟','朱衣迎风']){
  assert.deepEqual(next.getObjectByName(name).geometry.attributes.position.array,vertices(name),name+' approach')
}
console.log('Headland shelf, walk, sightline, wind and tide contours passed', {far,mid,near})

