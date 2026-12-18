// node scroll/tests/habitat.cjs — procedural scenery and walkability.
// Uses the actual renderer's geometry classes and terrain, without a GPU.
// CHANNEL=1 also subjects every vertex to the gorge's reserved corridor.
'use strict'
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const root=path.join(__dirname,'..')
const scope=vm.createContext({window:{}})
function script(file){
 const src=fs.readFileSync(path.join(root,file),'utf8')
 vm.runInContext(src,scope,{filename:file})
}
if(process.env.CHANNEL){
 script('src/expanse/channel.js')
 scope.ShanChannel=scope.window.ShanChannel
}
for(const file of ['src/vendor/lake-three.js','src/expanse/land.js','src/expanse/places.js','src/expanse/habitat.js'])script(file)
const {THREE:T,window:{ShanLand,ShanHabitat,ShanPlaces}}=scope
const bridge=ShanPlaces.lookup.rail.pin[0]
const scene=new T.Scene(),land=ShanLand(T,scene,{})
// A cedar in a house, one outside, and a neighbouring dwelling. Conservative
// thinning must preserve instance transforms and their corresponding colours.
const tree=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),2)
tree.userData.near=tree.geometry
tree.userData.far=new T.BoxGeometry()
tree.setMatrixAt(0,new T.Matrix4().makeTranslation(-65,2,3))
tree.setMatrixAt(1,new T.Matrix4().makeTranslation(13,2,-80))
tree.setColorAt(0,new T.Color(0xff0000))
tree.setColorAt(1,new T.Color(0x00ff00))
const dwelling=new T.InstancedMesh(new T.BoxGeometry(),tree.material,1)
dwelling.userData.near=dwelling.userData.far=dwelling.geometry
dwelling.setMatrixAt(0,new T.Matrix4().makeTranslation(-65,2,3))
scene.add(tree,dwelling)
const habitat=ShanHabitat(T,scene,land,[])
assert.equal(tree.count,1)
assert.equal(tree.instanceMatrix.array[12],13)
assert.equal(tree.instanceColor.array[1],1)
assert.equal(dwelling.count,1)
const landscape=scene.getObjectByName('山脚人家')
assert(landscape)
for(const place of ShanPlaces.spots){
 const [x,z]=place.view
 assert(!habitat.blocks(x,z),'Occupied camera target '+place.id)
 assert.equal(habitat.floor(x,z),null,'Changed authored ground '+place.id)
}
assert(habitat.blocks(-65,3))
assert(habitat.blocks(bridge-85,-29))
assert(habitat.floor(-58,24)>.5)
assert.equal(habitat.floor(-58,42),null)
// Probe the rendered triangles under each corner of the lakeside pagoda.
// A peak sample at its centre once left the downhill rim in mid-air.
const towerDeck=habitat.floor(1319,-143),probe=new T.Raycaster()
assert(Number.isFinite(towerDeck))
for(let i=0;i<8;i++){
 const a=(i-.5)*Math.PI/4-.17,r=5.43*1.09
 probe.set(new T.Vector3(1319+r*Math.sin(a),160,-143+r*Math.cos(a)),new T.Vector3(0,-1,0))
 const ledge=probe.intersectObject(land.terrain,true)[0]
 assert(ledge&&towerDeck>ledge.point.y&&towerDeck-ledge.point.y<1.5,'Unsupported tower edge '+i)
}
// A continuous crossing on foot, including all three arch crowns. Keep this
// below the vertical step threshold used by the keyboard/touch walking code.
let previous=0
for(let x=1041;x<=1339;x+=.25){
 const z=-113+.106*(x-1040)+12*Math.sin((x-1040)*.021)
 const height=habitat.floor(x,z)
 assert(Number.isFinite(height)&&height>1,'Gap in the causeway '+x)
 if(previous)assert(Math.abs(height-previous)<1.48,'Unwalkable step '+x)
 assert(!habitat.blocks(x,z),'Blocked path '+x)
 previous=height
}
let triangles=0
landscape.updateMatrixWorld(true)
if(scope.ShanChannel){
 const channel=scope.ShanChannel
 // A shore search must not lay a stone bank or a walkable surface
 // across the tributary, even beyond the skiff's stopping point.
 for(let z=channel.ride.start;z<=40;z+=.5)for(const s of [-.96,0,.96]){
   const x=channel.axis(z)+s*channel.width(z)
   assert.equal(habitat.floor(x,z),null,'Raised channel at '+z)
   assert(!habitat.blocks(x,z),'Occupied channel at '+z)
 }
 // Descend the two flights and round the gate along its outer gallery.
 const stairs=[[-181,-1.3],[-171,.7],[-160.4,3.6],[-159.61,6.35],
   [-152.68,8.07],[-151.8,6.25],[-146,13]]
 let last
 for(let i=1;i<stairs.length;i++){
   const [x,z]=stairs[i-1],[u,v]=stairs[i]
   const count=Math.ceil(Math.hypot(u-x,v-z)/.18)
   for(let j=0;j<=count;j++){
     const a=x+(u-x)*j/count,b=z+(v-z)*j/count,y=habitat.floor(a,b)
     assert(Number.isFinite(y)&&!habitat.blocks(a,b),'Broken approach at '+[a,b])
     if(last!==undefined)assert(Math.abs(last-y)<1.48,'Unwalkable stair at '+[a,b])
     last=y
   }
 }
 // Probe the underside at the centre and downhill corners. An intact
 // building footprint is insufficient if the masonry stops in mid-air.
 const masonry=['古刹与山田','江畔磨坊'].map(n=>landscape.getObjectByName(n))
 const ray=new T.Raycaster(),up=new T.Vector3(0,1,0)
 for(const [x,z,w,d,a] of [
   [-205,-11,13.8,8.47,.12],[-173,-6.5,11.4,7.7,-.15],
   [-188,-2,15.8,8.7,.04],[-156,5,9.5,6.66,-.24],
   [-155,23,7.9,5.1,.24],[-141,17.7,6.91,4.24,-.26],
   [-65,3,9,6.21,.14],[-66,-7,8,6.3,-.09],[-54,-13,8,5.5,-.18]
 ]){
   assert(habitat.blocks(x,z),'Missing building at '+[x,z])
   for(const u of [-.48,0,.48])for(const v of [-.48,0,.48]){
     const tx=x+u*w*Math.cos(a)+v*d*Math.sin(a)
     const tz=z+v*d*Math.cos(a)-u*w*Math.sin(a)
     ray.set(new T.Vector3(tx,-20,tz),up)
     const hit=ray.intersectObjects(masonry,false)[0]
     assert(hit&&hit.point.y<land.height(tx,tz),'Floating foundation at '+[tx,tz])
   }
 }
}
const point=new T.Vector3()
landscape.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),o.name)
 assert(g.index.array.every(i=>i<g.attributes.position.count),'Invalid index '+o.name)
 // Keep the authored boat lanes, musicians and landing stages clear.
 for(let i=0;i<g.attributes.position.count;i++){
   point.fromBufferAttribute(g.attributes.position,i).applyMatrix4(o.matrixWorld)
   if(ShanPlaces.reserved(point.x,point.z))assert.fail('Occupied reserved space at '+o.name)
 }
 triangles+=g.index.count/3
})
const counts=[]
for(const [x,z,span] of [[ShanPlaces.scroll.center,0,2100],[4,48,228],[-58,24,10],[-820,-42,13],[1188,-98,3],[bridge+10,6,135]]){
 for(const t of [0,1,44,128,962]){
   habitat.update(t,.016,{x,z,span})
   landscape.updateMatrixWorld(true)
 }
 let count=0
 landscape.traverseVisible(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name)
   if(o.isMesh)count+=o.geometry.index.count/3
 })
 assert(count>0&&count<triangles)
 counts.push(count)
}
const wheel=landscape.getObjectByName('筒车')
const net=landscape.getObjectByName('扳罾')
const caravan=landscape.getObjectByName('负重的驼队')
function pose(t,x,z,object){
 habitat.update(t,.016,{x,z,span:123})
 assert(object.visible)
 object.updateMatrix()
 return object.matrix.toArray()
}
for(const [x,z,object] of [[-76,22,wheel],[-57,22,net],[-832,-41,caravan]]){
 const start=pose(0,x,z,object),later=pose(3,x,z,object)
 assert.notDeepEqual(later,start)
 assert.deepEqual(pose(0,x,z,object),start,'A second view must not advance time')
}
console.log('Habitat passed.',ShanPlaces.spots.length,'authored targets,',triangles,'triangles. Per-view counts',counts)
