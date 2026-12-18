// Run with node tests/orchard.cjs. Probe the real terrain triangles, not
// the analytic hills. An independent sheet can agree at the village centre
// and still hover several metres above the slope around the outside.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const context=vm.createContext({})
context.window=context
for(const file of ['src/vendor/lake-three','src/expanse/places','src/expanse/land','src/expanse/orchard','src/expanse/basket-carrier','src/expanse/brush'])
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file+'.js'),'utf8'),context,{filename:file})
const {THREE:T,ShanLand,ShanOrchard,ShanPlaces}=context
const scene=new T.Scene(),land=ShanLand(T,scene),root=new T.Group()
const [cx,,cz]=ShanPlaces.lookup.baini.pin
root.position.set(cx,21,cz)
const grove=ShanOrchard(T,root,land)
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
function ground(x,z){
 ray.ray.origin.set(x+cx,180,z+cz)
 const hit=ray.intersectObject(land.terrain,true)[0]
 assert(hit,'Missing land at '+[x,z])
 assert(Math.abs(hit.point.y-land.ground(x+cx,z+cz))<.0001)
 return hit.point.y-root.position.y
}
const matrix=new T.Matrix4(),p=new T.Vector3()
let trees=0
root.getObjectByName('枝上').traverse(o=>{
 if(!o.isInstancedMesh)return
 for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,matrix)
   p.setFromMatrixPosition(matrix)
   const floor=ground(p.x,p.z)
   assert(Math.abs(floor-p.y)<.001,'Tree root separated from the terrain')
   assert(Math.abs(p.z-ShanOrchard.lane(p.x))>2.35,'Tree trunk on the cement lane')
   trees++
 }
})
assert(trees>60)
for(let x=-30;x<=30;x+=2)for(let v=-24;v<=24;v+=2){
 const z=v+ShanOrchard.lane(x),y=grove.floor(x,z)
 if(y!=null)assert(Math.abs(y-ground(x,z))<.001,'Walking off the hill at '+[x,z])
}
// A full drive. The two axles span the bend, so allow their tyres to
// settle slightly into the concrete but not visibly leave the surface.
const truck=root.getObjectByName('收果车')
let stop=false,west=false,east=false
for(let frame=0;frame<455;frame++){
 grove.update(frame,.08,true)
 const x=truck.position.x
 stop||=Math.abs(x-.38)<.001
 west||=x< -40
 east||=x>40
 truck.updateMatrix()
 for(const axle of [-1.88,2.27])for(const side of [-.95,.95]){
   p.set(axle,.013,side).applyMatrix4(truck.matrix)
   const gap=p.y+root.position.y-land.ground(cx+p.x,cz+p.z)
   assert(gap>-.035&&gap<.015,'Wheel left the lane at '+[p.x,p.z,gap])
 }
}
assert(stop&&west&&east)
const bridge=ShanPlaces.scroll.bridge
for(const [left,right] of [[-53,65],[142,193]])for(let i=left;i<=right;i+=.5){
 for(const z of [110.54,118,126,134,140,142.44])
   assert(land.ground(bridge+i,z)<2.184,'Hill crossed the ferry quay at '+[i,z])
}
console.log('Orchard terrain, '+trees+' trunks, lane, wheel contacts and both quays passed.')
