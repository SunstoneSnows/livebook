// node scroll/tests/decor.cjs — actual terrain, instancing and camera maths.
// Only the canvas drawing surface is stubbed, so this can run without a GPU.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const noop=()=>{}
const ink={save:noop,restore:noop,translate:noop,rotate:noop,beginPath:noop,rect:noop,clip:noop,
 moveTo:noop,lineTo:noop,stroke:noop,fill:noop,quadraticCurveTo:noop,fillRect:noop,ellipse:noop}
const atlas={getContext:()=>ink}
const scope=vm.createContext({document:{createElement:()=>atlas}})
scope.window=scope
for(const file of ['src/vendor/lake-three.js','src/expanse/land.js','src/expanse/places.js','src/expanse/decor.js','src/expanse/habitat.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),scope,{filename:file})
}
const {THREE:T,ShanLand,ShanDecor,ShanPlaces,ShanHabitat}=scope
const scene=new T.Scene(),land=ShanLand(T,scene,{})
const decor=ShanDecor(T,scene,land,[])
const trees=()=>scene.children.filter(o=>o.isInstancedMesh&&o.userData.far!==o.userData.near)
const total=()=>trees().reduce((a,o)=>a+o.count,0)
const initial=total()
ShanHabitat(T,scene,land,[])
const planted=total()
assert(planted>25000&&planted<initial,'Keep the forest but clear the paths')
assert(atlas.width*atlas.height<=1024*1024)
const huts=scene.children.filter(o=>o.isInstancedMesh&&o.userData.far&&o.userData.far===o.userData.near)
  .flatMap(o=>Array.from({length:o.count},(_,j)=>{
    const m=new T.Matrix4()
    o.getMatrixAt(j,m)
    return [m.elements[12],m.elements[14],m.elements[5]]
  }))
const m=new T.Matrix4(),v=new T.Vector3(),ray=new T.Raycaster()
const marks=new Map(),centres=[]
for(const tree of trees()){
 assert(tree.material.alphaTest>0&&tree.material.depthWrite)
 for(let i=0;i<tree.count;i++){
   tree.getMatrixAt(i,m)
   const x=m.elements[12],y=m.elements[13],z=m.elements[14]
   assert(y>0&&!ShanPlaces.reserved(x,z),'Tree in the water or an authored clearing')
   assert(!huts.some(h=>Math.abs(x-h[0])<h[2]*3.3&&Math.abs(z-h[1])<h[2]*2.76),'Trunk through a roof')
   // Cross-check sloping surfaces against real downward ray intersections.
   if(i%433===0){
     ray.set(new T.Vector3(x,400,z),new T.Vector3(0,-1,0))
     const hit=ray.intersectObject(land.terrain,true)[0]
     assert(hit&&Math.abs(hit.point.y-y)<.006,'Floating trunk at '+[x,z])
   }
   // Include overhanging tips, not just the trunk.
   if(ShanPlaces.reserved(x,z,12)){
     const p=tree.userData.near.attributes.position
     for(let j=0;j<p.count;j++){
       v.fromBufferAttribute(p,j).applyMatrix4(m)
       assert(!ShanPlaces.reserved(v.x,v.z),'Overhanging '+tree.name)
     }
   }
   marks.set(x+','+z,tree.instanceColor.array[i*3])
   centres.push(new T.Vector3(x,y+3*m.elements[5],z))
 }
}
assert.equal(marks.size,planted,'Duplicate planting')

function view(x,z,span,eye,target,aspect=1.64,shift=0){
 const camera=new T.PerspectiveCamera(span>500?20:55,aspect,.05,12000)
 camera.position.fromArray(eye);camera.lookAt(...target);camera.updateMatrixWorld()
 camera.projectionMatrix.elements[8]=shift
 decor.update(3,.017,{x,z,span},camera)
 let draws=0,triangles=0,casters=0,near=0,bytes=0
 const seen=new Set()
 for(const o of trees()){
   const geo=o.geometry,n=o.count
   for(const a of Object.values(geo.attributes)){
     assert(a.array.every(Number.isFinite),o.name)
     bytes+=a.array.byteLength
   }
   assert(geo.index.array.every(i=>i<geo.attributes.position.count),'Invalid index')
   bytes+=geo.index.array.byteLength+o.instanceMatrix.array.byteLength+o.instanceColor.array.byteLength
   if(!o.visible)continue
   assert(n>0&&n<=o.instanceMatrix.count)
   draws++;triangles+=n*geo.index.count/3
   if(geo===o.userData.near){
     near+=n
     assert(o.customDepthMaterial.map===o.material.map&&geo.attributes.slope.count>=n)
   }
   if(o.castShadow){
     o.onBeforeShadow()
     assert(o.count>0&&o.count<=n)
     casters+=o.count*geo.index.count/3
     o.onAfterShadow()
     assert.equal(o.count,n,'Shadow pass lost part of a grove')
   }
   for(let i=0;i<n;i++){
     const a=o.instanceMatrix.array,key=a[i*16+12]+','+a[i*16+14]
     assert(!seen.has(key),'A tree rendered twice at different resolutions')
     assert.equal(marks.get(key),o.instanceColor.array[i*3],'Colour drift after thinning')
     seen.add(key)
   }
 }
 assert(bytes<7*1024*1024,'Instance and geometry buffers exceeded the budget')
 // Reproduce the reflected eye from the water renderer independently of
 // the cull in decor.js. With a shifted lens its horizontal limits differ.
 if(shift){
   const reflection=camera.clone(),dir=camera.getWorldDirection(new T.Vector3())
   reflection.position.y*=-1;dir.y*=-1;reflection.up.set(0,-1,0)
   reflection.lookAt(dir.add(reflection.position));reflection.updateMatrixWorld()
   const frustum=c=>new T.Frustum().setFromProjectionMatrix(
     new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
   const main=frustum(camera),river=frustum(reflection)
   let extra=0
   for(const p of centres){
     if(Math.hypot(p.x-x,p.z-z)>420||!river.containsPoint(p)||main.containsPoint(p))continue
     assert(seen.has(p.x+','+p.z),'Missing reflection outside the main view')
     extra++
   }
   assert(extra>0,'The test must exercise trees visible only in the river')
 }
 return {draws,triangles,casters,near,count:seen.size}
}
const entire=()=>view(0,0,2050,[0,3600,5300],[0,40,0],2.2)
const mill=()=>view(-88,25,24,[-88,10,49],[-88,4,25])
const all=entire()
assert.equal(all.count,planted)
assert(!all.near&&!all.casters&&all.draws<=10&&all.triangles<1100000)
const bank=mill()
assert(bank.near&&bank.draws<=24&&bank.triangles<760000)
assert(bank.casters>0&&bank.casters<bank.triangles*.5)
// Different principal points on each side of a fold. Returning to either
// side must restore its instance selection, including the shadow subset.
const fold=()=>view(267,51,6.7,[266.6,5,57.4],[267,5.3,51],.46,.25)
const grove=fold()
assert(grove.near&&grove.count<bank.count)
assert.deepEqual(mill(),bank)
assert.deepEqual(fold(),grove)
assert.deepEqual(entire(),all)
console.log('Forest passed.',{all,bank,grove})
