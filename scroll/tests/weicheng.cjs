// node scroll/tests/weicheng.cjs — real terrain, meshes, walking and joints.
// Canvas strokes are the only browser dependency in this test.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const noop=()=>{}
const pen={save:noop,restore:noop,translate:noop,rotate:noop,beginPath:noop,moveTo:noop,
  lineTo:noop,stroke:noop,fill:noop,quadraticCurveTo:noop,fillRect:noop}
const scope=vm.createContext({atob,document:{createElement:()=>({getContext:()=>pen})}})
scope.window=scope
for(const file of ['src/vendor/lake-three.js','src/city/head-data.js','src/city/portrait.js','src/city/lives.js','src/expanse/brush.js','src/expanse/land.js','src/expanse/places.js','src/expanse/foot.js','src/expanse/weicheng.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),scope,{filename:file})
}
const {THREE:T,ShanLand,ShanPlaces,ShanWeicheng,ShanFoot}=scope
const root=new T.Group(),eye=new T.PerspectiveCamera(),land=ShanLand(T,new T.Scene(),{})
root.position.set(12,3.3,-82)
assert.equal(ShanPlaces.forWork('west').id,'innRain')
assert.equal(ShanPlaces.at(ShanPlaces.forWork('west').pin[0])[1],'隋唐')
assert(ShanPlaces.reserved(12,-82))
const scene=ShanWeicheng(T,root,land)
const find=name=>{
 const node=root.getObjectByName(name)
 assert(node,'Missing '+name)
 return node
}
function update(t,d=3){
 eye.position.copy(root.position).add(new T.Vector3(0,1.62,d))
 scene.update(t,.017,d<60,eye)
 root.updateMatrixWorld(true)
}
function geometry(){
 let draws=0,triangles=0
 root.traverseVisible(o=>{
   if(!o.geometry)return
   const g=o.geometry
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform')
   for(const [key,a] of Object.entries(g.attributes)){
     assert.equal(a.count,g.attributes.position.count,o.name+' '+key)
     assert(a.array.every(Number.isFinite),o.name+' '+key)
   }
   assert(g.index.array.every(i=>i<g.attributes.position.count),o.name+' index')
   triangles+=g.index.count/3
   draws++
 })
 return {draws,triangles}
}
update(0,600)
const far=geometry()
assert(far.draws<=2&&far.triangles<=3000)
update(0)
const near=geometry()
assert.equal(root.getObjectsByProperty('name','近景面容').filter(o=>o.visible).length,2)
assert(near.draws<35&&near.triangles<185000)
const leaves=find('嫩柳长丝')
assert(leaves.customDepthMaterial.map===leaves.material.map&&leaves.material.alphaTest>0)
assert(leaves.userData.noTouch&&find('余雨').userData.noTouch)
const rain=find('余雨').geometry.attributes.position
// All corners of a stroke must wrap at once, including its upper end.
for(let i=0;i<rain.count;i++)assert.equal(Math.floor(rain.getY(i)*4),Math.floor(rain.getY(i-i%4)*4))
const drops=find('檐滴').geometry.attributes.position
const before=drops.array.slice()
update(.31)
assert(drops.array.some((v,i)=>Math.abs(v-before[i])>.2))
const road=find('朝雨浥轻尘')
const ray=new T.Raycaster()
for(const [x,z] of [[1,5],[-7,4],[-13,1.8],[8,4.4]]){
 const ground=land.height(x+12,z-82)
 ray.set(new T.Vector3(x+12,8,z-82),new T.Vector3(0,-1,0))
 const hit=ray.intersectObject(road)[0]
 assert(hit&&Math.abs(hit.point.y-ground-.034)<.001)
 assert(Math.abs(scene.floor(x,z)+3.3-hit.point.y)<.01)
}
// Use the same clearance and continuous movement as a walk in the world.
// Follow the steps to one side of the table, then cross both doorways.
const blocks=(x,z)=>scene.blocks.some(([l,r,f,b])=>x>l-.18&&x<r+.18&&z>f-.18&&z<b+.18)
const walker=ShanFoot({frame:a=>({eyeX:a.x,eyeZ:a.z,reach:0}),blocks,
 ground:(x,z)=>3.3+(scene.floor(x,z)??0)})
const at={x:1.15,z:4.86,yaw:0}
assert(blocks(1.15,0)&&blocks(-.65,.71)&&blocks(-7.308,6.754))
for(const [x,z] of [[1.15,1.45],[1.15,.763],[-.118,.9],[-.118,-1.04],[1.15,-1.04],[1.15,-8.15]]){
 walker.move(at,x,z)
 assert(Math.hypot(at.x-x,at.z-z)<.003,'Cannot reach '+[x,z])
}
assert.equal(scene.floor(1.15,-3.33),.264)
assert.equal(scene.floor(32,1),null)
const point=o=>o.getWorldPosition(new T.Vector3())
const cups=['劝酒','接盏'].map(find)
const heights=()=>cups.map(c=>point(c).y)
update(10)
const rest=heights()
scene.toast(10)
update(10.55)
assert(heights()[0]-rest[0]>.025&&Math.abs(heights()[1]-rest[1])<.018,'First response')
const head=find('马首'),first=head.rotation.z
for(let i=0;i<=130;i++){
 update(10+i*.05)
 if(i===50)assert(heights().every((h,j)=>h-rest[j]>.16),'Both lift their cups')
 for(const cup of cups){
   const joints=cup.parent.parent.parent.skeleton.bones
   const up=new T.Vector3(0,1,0).applyQuaternion(cup.getWorldQuaternion(new T.Quaternion()))
   assert(up.y>.998,'Spilled wine')
   for(const wrist of [8,14]){
     const hand=new T.Vector3(0,-.071,.008).applyMatrix4(joints[wrist].matrixWorld)
     const d=point(cup).distanceTo(hand)
     assert(d>.045&&d<.121,'Cup separated from hand')
   }
 }
}
assert(heights().every((h,j)=>Math.abs(h-rest[j])<.035),'Both return to rest')
assert(Math.abs(first-head.rotation.z)>.025)
update(22,600)
assert.deepEqual(geometry(),far)
update(0)
assert.deepEqual(geometry(),near)
console.log('渭城朝雨 · 远近切换、雨丝与檐滴、路面、穿堂、举杯与回应通过',{far,near})
