// node scroll/tests/blueridge.cjs — the actual scene meshes, lake and walker
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const env=vm.createContext({})
env.window=env
for(const file of ['src/vendor/lake-three.js','src/city/lives.js','src/expanse/brush.js','src/expanse/land.js',
 'src/expanse/places.js','src/expanse/foot.js','src/expanse/blueridge.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),env,{filename:file})
}
const {THREE:T,ShanLand,ShanFoot,ShanPlaces,ShanBlueridge}=env
const scene=new T.Scene(),land=ShanLand(T,scene,{}),root=new T.Group(),camera=new T.PerspectiveCamera()
root.position.set(594,0,-65)
scene.add(root)
const V=(...v)=>new T.Vector3(...v),lakeY=70.5
const model=ShanBlueridge(T,root,land)
function get(label){
 const o=root.getObjectByName(label)
 assert(o,'Missing '+label)
 return o
}
function tick(time,distance){
 camera.position.copy(root.position).add(V(0,lakeY+5,distance))
 camera.lookAt(root.position.x,lakeY,root.position.z)
 camera.updateMatrixWorld()
 model.update(time,.016,distance<120,camera,false,null,{span:distance})
 root.updateMatrixWorld(true)
}
function check(){
 let triangles=0,draws=0
 root.traverseVisible(node=>{
   assert(node.matrixWorld.elements.every(Number.isFinite),node.name+' transform')
   if(!node.isMesh)return
   const g=node.geometry
   for(const a of Object.values(g.attributes)){
     assert(a.array.every(Number.isFinite),node.name+' attribute')
     assert.equal(a.count,g.attributes.position.count,node.name+' attribute count')
   }
   assert(g.index.array.every(i=>i<g.attributes.position.count),node.name+' indices')
   triangles+=g.index.count/3;draws++
 })
 return {triangles,draws}
}
tick(0,615)
const far=check()
assert(far.triangles<4300&&far.draws<=2)
assert(!root.getObjectByName('戴笠行人'))
assert.equal(model.floor(-94,-34),null)
assert.equal(model.floor(0,0),lakeY+3.31)
assert.equal(ShanPlaces.forWork('qianli').id,'jade')
for(const [x,z] of [[594,-65],[594,-40],[594,-90],[568,-55]])assert(ShanPlaces.reserved(x,z))
assert.equal(get('长桥').userData.access,'jadeWalk')
tick(1.3,130)
const mid=check()
tick(1.3,6)
const near=check()
assert(far.triangles<mid.triangles&&mid.triangles<near.triangles)
assert(near.triangles<190000&&near.draws<=20)
const rock=get('石青与石绿').getObjectByName('青碧峰峦')
const lake=get('潭中倒影'),planks=get('梁、桩与栏楯')
const ray=new T.Raycaster(V(),V(0,-1,0))
function surface(x,z,mesh,tolerance=.006){
 const y=model.floor(x,z)
 ray.ray.origin.copy(root.position).add(V(x,y+.18,z))
 const hit=ray.intersectObject(mesh,false)[0]
 assert(hit&&Math.abs(hit.point.y-y)<tolerance,'Surface mismatch at '+[x,y,z])
}
for(const [x,z] of [[-35.37,-14.64],[-27.03,9.92],[11.06,5.08],[-3,27],[3.1,-25.2]])surface(x,z,rock)
for(const [x,z] of [[-5,2],[4,-5],[13,-9]])surface(x,z,lake)
// The mesh border itself must be entirely hidden in the bank.
const border=lake.geometry.attributes.position
for(let i=1;i<border.count;i++){
 const p=V().fromBufferAttribute(border,i).applyMatrix4(lake.matrix)
 assert(model.floor(p.x,p.z)>lakeY+.1,'Exposed lake edge at '+[p.x,p.z])
}
for(let i=0;i<176;i++)surface(0,-22+(i+.5)*.25,planks)
const blocks=(x,z)=>model.blocks.some(([l,r,f,b])=>x>l-.18&&x<r+.18&&z>f-.18&&z<b+.18)
const walker=ShanFoot({blocks,ground:model.floor,frame:s=>({eyeX:s.x,eyeZ:s.z,reach:0})})
const state={x:0,z:27,yaw:0}
for(const z of [20,11,4,0,-4,-12,-22,-27,0]){
 walker.move(state,0,z)
 assert(Math.abs(state.z-z)<.001,'Bridge path blocked at '+state.z)
}
assert(blocks(1.074,14)&&blocks(1.78,1.78)&&blocks(4.6,26)&&blocks(-4,6))
walker.move(state,7,0)
assert(state.x>1.18&&state.x<1.9,'A traveller passed through the rail')
const {x,z,span,yaw}=ShanPlaces.pose(ShanPlaces.lookup.jadeWalk.view)
const reach=span*Math.cos(.055+.31*land.ramp(2,65,span))/(2*Math.tan(55*Math.PI/360))
const ex=x+reach*Math.sin(yaw)-594,ez=z+reach*Math.cos(yaw)+65
assert(!blocks(ex,ez)&&model.floor(ex,ez)>lakeY+1)
const person=get('戴笠行人'),person2=get('青衫客')
const droplets=get('飞沫').geometry.attributes.position
const waves=get('潭上涟漪').geometry.attributes.position
const first=[person.position.clone(),person2.position.clone(),droplets.array.slice(),waves.array.slice()]
tick(4,6)
assert(!person.position.equals(first[0])&&!person2.position.equals(first[1]))
assert.notDeepEqual(droplets.array,first[2]);assert.notDeepEqual(waves.array,first[3])
for(let i=0;i<240;i++){
 tick(.41*i,8)
 for(const p of [person,person2]){
   const {x,y,z}=p.position
   assert(!blocks(x,z),'Traveller is obstructed at '+[x,z])
   assert(Math.abs(model.floor(x,z)-y-lakeY)<.07,'Traveller left the bridge')
 }
}
tick(24.3999,8)
const turn=person.position.clone()
tick(24.4,8)
assert(turn.distanceTo(person.position)<.001,'Traveller jumped while turning around')
// The high lake owns its reflected camera, even when two panes are open.
let target='scroll',renders=0
const renderer={
 getRenderTarget:()=>target,
 setRenderTarget:value=>{target=value},
 render(local,eye){
   renders++
   assert(target.isWebGLRenderTarget)
   assert.equal(eye.position.y,2*lakeY-camera.position.y)
   assert(local.children.some(o=>o.geometry===planks.geometry))
   assert.equal(local.children.filter(o=>o.isSkinnedMesh).length,2)
   assert(!local.children.some(o=>o.geometry===lake.geometry))
 }
}
lake.onBeforeRender(renderer,scene,camera)
assert.equal(target,'scroll')
assert.equal(renders,1)
tick(5,555)
assert.deepEqual(check(),far)
tick(1.3,6)
assert.deepEqual(check(),near)
assert.deepEqual(droplets.array,first[2]);assert.deepEqual(waves.array,first[3])
assert(person.position.equals(first[0])&&person2.position.equals(first[1]))
console.log('青绿江山 · 叠嶂、湖面倒影、长桥通行、行人、飞泉与折卷切换通过',{far,mid,near})
