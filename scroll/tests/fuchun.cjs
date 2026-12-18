// node scroll/tests/fuchun.cjs — geometry, scull, shoal, walking and folded views
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const here=vm.createContext({})
here.window=here
for(const f of ['src/vendor/lake-three.js','src/city/lives.js','src/expanse/land.js','src/expanse/brush.js',
                  'src/expanse/places.js','src/expanse/foot.js','src/expanse/fuchun.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),here,{filename:f})
}
const {THREE:T,ShanFuchun,ShanLand,ShanPlaces,ShanFoot}=here
const V=(...a)=>new T.Vector3(...a)
const scene=new T.Scene(),land=ShanLand(T,scene,{}),root=new T.Group(),camera=new T.PerspectiveCamera()
root.position.set(941,0,78)
scene.add(root)
const water={uniforms:{time:{value:0}},fragmentShader:'gl_FragColor=vec4(c,1.);'}
const model=ShanFuchun(T,root,land,water)
const find=name=>{
 const o=root.getObjectByName(name)
 assert(o,'Missing '+name)
 return o
}
function tick(t,d=6){
 camera.position.copy(root.position).add(V(0,1.62,d))
 model.update(t,.017,d<100,camera)
 root.updateMatrixWorld(true)
}
function visible(){
 let draws=0,triangles=0
 root.traverseVisible(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform')
   if(!o.geometry)return
   const g=o.geometry
   for(const v of Object.values(g.attributes)){
     assert(v.array.every(Number.isFinite),o.name+' vertices')
     assert.equal(v.count,g.attributes.position.count,o.name+' count')
   }
   assert(g.index.array.every(i=>i<g.attributes.position.count),o.name+' indices')
   triangles+=g.index.count/3;draws++
 })
 return {draws,triangles}
}
tick(0,550)
const far=visible()
assert(far.draws<=3&&far.triangles<4000)
assert(!root.getObjectByName('细石'))
assert.equal(model.floor(1.95,1.45),null)
assert(land.height(943,79)<-1)
assert.equal(ShanPlaces.forWork('fuchun').id,'fu')
for(const [x,z] of [[943,79],[953,58],[965,39]])assert(ShanPlaces.reserved(x,z))
assert.equal(model.floor(12,-20),2.38)
tick(1.6)
const near=visible()
assert(near.draws<=40&&near.triangles<185000)
for(const [group,id] of [['荡舟','fuBoat'],['碧潭','fuFish'],['结庐','fuHut'],['虚掩的柴门','fuWindow']]){
 assert.equal(find(group).userData.access,id)
 assert(ShanPlaces.lookup[id])
}
const mesh=find('山腰与水脚').getObjectByName('披麻皴')
const roof=find('茅檐'),ray=new T.Raycaster(V(),V(0,-1,0))
function check(x,z,surfaces){
 ray.ray.origin.copy(root.position).add(V(x,model.floor(x,z)+.15,z))
 const hit=ray.intersectObjects(surfaces,false)[0]
 assert(hit&&Math.abs(hit.point.y-model.floor(x,z))<.009,'Not standing on the drawn surface '+[x,z])
}
for(const [x,z] of [[18.46,-21.78],[5.7,-20.8],[22.32,-39.2],[26.11,-27.79]])check(x,z,[mesh])
for(let i=0;i<10;i++){
 const z=-13.36-.44*i
 assert(Math.abs(model.floor(12,z)-(.38+.2*i))<1e-4)
 check(12,z,[roof,mesh])
}
// From the river over ten treads, between both leaves of the doorway,
// to the point in the doorway that frames the moving boat.
const blocks=(x,z)=>model.blocks.some(([l,r,f,b])=>x>l-.18&&x<r+.18&&z>f-.18&&z<b+.18)
const foot=ShanFoot({blocks,ground:(x,z)=>model.floor(x,z)??0,frame:p=>({eyeX:p.x,eyeZ:p.z,reach:0})})
const step={x:12,z:-13,yaw:0}
for(const [x,z] of [[12,-17.7],[12,-20.03],[12.85,-19.85]]){
 foot.move(step,x,z)
 assert(Math.hypot(x-step.x,z-step.z)<.003,'Blocked passage to '+[x,z])
}
assert(blocks(13.14,-20.03)&&blocks(14,-18)&&blocks(1.76,0))
const film=find('水皆缥碧'),fish=find('游鱼').geometry.attributes.position
assert.equal(film.material.uniforms.time,water.uniforms.time)
assert.equal(film.material.defines.FUCHUN_SHOAL,1)
assert(film.material.transparent&&film.material.depthWrite)
for(const o of [film,find('细石'),find('游鱼')])assert.equal(o.layers.mask,1<<3)
const before=fish.array.slice(),wing=find('振翅'),angle=wing.rotation.x,scull=find('摇橹')
const actor=find('舟人').children.find(o=>o.isSkinnedMesh)
const first=scull.matrixWorld.clone(),wake=find('橹痕').geometry.attributes.position,firstWake=wake.array.slice()
tick(2.17)
assert(!scull.matrixWorld.equals(first))
assert.notEqual(wing.rotation.x,angle)
assert.notDeepEqual(fish.array,before)
assert.notDeepEqual(wake.array,firstWake)
// At these walking spans the camera is 1.62 m above the local floor.
function viewpoint(pose){
 const {x,z,span,yaw}=ShanPlaces.pose(pose)
 const reach=span*Math.cos(.055+.31*land.ramp(2,65,span))/(2*Math.tan(55*Math.PI/360))
 const a=x+reach*Math.sin(yaw),b=z+reach*Math.cos(yaw)
 return V(a,1.62+(model.floor(a-941,b-78)??0),b)
}
const from=viewpoint(ShanPlaces.lookup.fuWindow.view),hat=find('雨笠')
assert(Math.abs(from.y-4)<.01&&!blocks(from.x-941,from.z-78))
const deck=ShanPlaces.lookup.fuBoat.glances?.['从流飘荡，任意东西']
if(deck){
 const eye=viewpoint(deck)
 assert(eye.y>1.81&&!blocks(eye.x-941,eye.z-78),'First-person deck view is not on the boat')
}
ray.set(V(943,3,79.41),V(0,-1,0))
assert(ray.intersectObject(find('潭面'))[0].point.y>0)
const visibleMeshes=[]
root.traverseVisible(o=>{if(o.isMesh&&!o.userData.noTouch)visibleMeshes.push(o)})
for(let n=0;n<=120;n++){
 tick(n*.085)
 for(const [j,s] of [[8,-1],[14,1]]){
   const palm=V(0,-.071,.008).applyMatrix4(actor.skeleton.bones[j].matrixWorld)
   const x=-.98+s*.212
   const grip=V(x,-.434*x,0).applyMatrix4(scull.matrixWorld)
   assert(palm.distanceTo(grip)<.025,'Palm left the scull '+[n,s,palm.distanceTo(grip)])
 }
 for(let i=0;i<fish.count;i++)assert(fish.getY(i)<-.08&&fish.getY(i)>-.57,'Fish above water or below bed')
 if(n%20)continue
 const target=hat.localToWorld(V(0,.21,0))
 ray.set(from,target.sub(from).normalize())
 const sight=ray.intersectObjects(visibleMeshes,false)[0]
 let node=sight?.object
 while(node&&!node.userData.access)node=node.parent
 assert(node?.userData.access==='fuBoat','Doorway obscured by '+sight?.object.name)
}
tick(1.6,538)
assert.deepEqual(visible(),far)
tick(1.6)
assert.deepEqual(visible(),near)
assert.deepEqual(fish.array,before)
assert.deepEqual(wake.array,firstWake)
assert(scull.matrixWorld.equals(first))
console.log('富春江 · 石阶、茅檐回望、握橹、水下鱼石、飞鸟和折卷切换通过',{far,near})
