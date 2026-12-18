// node scroll/tests/carving.cjs — use the actual Three geometry in a VM.
// This checks the visual interpretation against the local text and captions,
// not against the distinct work by 陈祖章 shown on the art textbook page.
'use strict'
const vm=require('node:vm')
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const ctx=vm.createContext({window:{}})
for(const file of ['data/content/poems.js','data/content/pages.js','src/vendor/lake-three.js','src/expanse/carving.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx,{filename:file})
}
const {THREE:T,window:{ShanCarving,POEMS,BOOKS}}=ctx
const [right,left,ink,seal]=Array.from(POEMS.nut.matchAll(/“([^”]+)”/gu),m=>m[1].replaceAll('，',''))
assert.equal((left+right+ink+seal).length,34)
assert.match(BOOKS.nut.find(b=>b.subject==='美术').caption,/清代陈祖章.*明代.*王叔远/)
const V=(...p)=>new T.Vector3(...p)
const root=new T.Group(),camera=new T.PerspectiveCamera(30,1,.001,610)
const model=ShanCarving(T,root)
const asset=name=>{
 const o=root.getObjectByName(name)
 assert(o,'Missing '+name)
 return o
}
function tick(distance,steps=1,dt=1/60){
 camera.position.copy(root.position).add(V(0,0,distance))
 for(let i=0;i<steps;i++)model.update(i*dt,dt,distance<50,camera)
 root.updateMatrixWorld(true)
}
function meshes(visible=true){
 const a=[]
 root[visible?'traverseVisible':'traverse'](o=>{if(o.isMesh)a.push(o)})
 return a
}
function bounds(o){
 const box=new T.Box3()
 o.traverseVisible(mesh=>{
   if(!mesh.isMesh)return
   mesh.geometry.computeBoundingBox()
   box.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld))
 })
 return box
}
function cost(){
 let triangles=0
 for(const o of meshes()){
   const {attributes,index}=o.geometry
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform')
   for(const [k,a] of Object.entries(attributes)){
     assert(a.array.every(Number.isFinite),o.name+' '+k)
     assert.equal(a.count,attributes.position.count)
   }
   assert(index.array.every(i=>i<attributes.position.count),o.name+' topology')
   triangles+=index.count/3
 }
 return {draws:meshes().length,triangles}
}
// The 1.2-unit sculpture can be held at near-original scale. The distant
// version stays visible while hidden batches are made over several frames.
root.position.set(1285,1.55,69);root.scale.setScalar(.024)
tick(300)
const far=cost()
assert(far.draws===1&&far.triangles<4000)
tick(110,5)
const partial=meshes(false).length
assert(partial>1)
assert.deepEqual(cost(),far)
tick(80,40)
assert(meshes(false).length>partial)
assert.deepEqual(cost(),far)
tick(.03)
const near=cost()
assert(near.draws<36&&near.triangles<300000)
const size=bounds(root).getSize(V()).divideScalar(.024)
assert(Math.abs(size.x-1.2)<.001)
assert(size.y/size.x>.22&&size.y/size.x<.25)
assert(size.z>.39&&size.z<.46)
assert(Math.abs(bounds(root).min.y-root.position.y)<1e-6)
// All positions and directions below are in the unscaled local frame.
root.position.set(0,0,0);root.scale.setScalar(1)
tick(1)
const faces=meshes().filter(o=>o.name.endsWith(' · 神情'))
assert.equal(faces.length,5)
function sitter(label){
 const head=asset(label+' · 神情')
 return {p:head.getWorldPosition(V()),d:head.getWorldDirection(V()),top:bounds(head).max.y}
}
const su=sitter('东坡'),lu=sitter('鲁直'),monk=sitter('佛印'),call=sitter('啸呼'),tea=sitter('听茶')
assert(monk.p.z<su.p.z&&su.p.z<lu.p.z)
assert(call.p.z<tea.p.z)
assert(su.top>lu.top+.02&&su.top>monk.top+.02)
for(const {p,d} of [su,lu]){
 assert(p.x<-.25)
 const toSheet=V(...model.anchors.scroll).sub(p).normalize()
 assert(d.dot(toSheet)>.90,'Readers look away from the same scroll')
}
assert(monk.d.y>.3&&monk.d.z<0)
assert(call.p.x>.3&&call.d.y>.3)
assert(tea.p.x>.3&&tea.d.y<-.25)
const pot=bounds(asset('提梁壶')),stove=bounds(asset('茶炉'))
assert(Math.abs(pot.min.y-stove.max.y)<.003)
const fan=bounds(asset('蒲葵扇'))
assert(fan.max.y<tea.p.y+.01&&fan.min.z>tea.p.z)
const oar=bounds(asset('横卧一楫'))
assert(oar.min.z>call.p.z&&oar.max.z<tea.p.z)
assert(oar.getSize(V()).x>.29&&oar.getSize(V()).y<.045)
assert(bounds(asset('共阅一手卷')).containsPoint(V(...model.anchors.scroll)))
assert(bounds(asset('念珠')).containsPoint(V(...model.anchors.beads)))
assert.deepEqual([...asset('修狭桃核').userData.text],[ink,seal])
// Count separate, nearly round components on the string. The poem does not
// specify a number, but none of the model's beads should disappear or merge.
function countBeads(mesh){
 const {attributes:{position},index}=mesh.geometry
 const parent=Array.from({length:position.count},(_,i)=>i)
 function find(i){
   while(parent[i]!==i)i=parent[i]
   return i
 }
 const f=index.array
 for(let i=0;i<f.length;i+=3){
   const a=find(f[i])
   parent[find(f[i+1])]=a;parent[find(f[i+2])]=a
 }
 const parts=new Map()
 for(let i=0;i<position.count;i++){
   const root=find(i)
   if(!parts.has(root))parts.set(root,new T.Box3())
   parts.get(root).expandByPoint(V().fromBufferAttribute(position,i))
 }
 const round=Array.from(parts.values()).filter(box=>{
   const {x,y,z}=box.getSize(V())
   return Math.min(x,y,z)>6&&Math.max(x,y,z)<12
 })
 const centres=round.map(b=>b.getCenter(V()))
 for(let i=0;i<centres.length;i++)for(let j=0;j<i;j++){
   assert(centres[i].distanceTo(centres[j])>7,'Overlapping beads')
 }
 return centres.length
}
const count=countBeads(asset('念珠'))
assert(count>8&&count===asset('念珠').userData.count)
// Read the actual shutter labels from outside in traditional column order.
const {windows,anchors}=model
assert.equal(windows.length,8)
function panel(i){return windows[i].children[0]}
assert.equal(Array.from(windows.slice(0,4)).reverse().map(w=>w.children[0].userData.text).join(''),left)
assert.equal(Array.from(windows.slice(4)).map(w=>w.children[0].userData.text).join(''),right)
function hit(i,y=anchors.windows[i][1]){
 const [x,,z]=anchors.windows[i],s=Math.sign(z)
 return new T.Raycaster(V(x,y,s*.4),V(0,0,-s)).intersectObject(root,true)[0]
}
const throughWindow=(i,y)=>hit(i,y)?.object
for(let i=0;i<8;i++){
 assert(throughWindow(i)===panel(i))
 assert.equal(panel(i).userData.windowIndex,i)
 for(const [row,y] of [.183,.133].entries()){
   const {uv}=hit(i,y)
   assert(Math.abs(uv.y-(.875-row*.25))<.001)
   assert.equal((left+right)[Math.floor(8*uv.x)*2+row],panel(i).userData.text[row])
 }
 assert.equal(model.toggle(i),true)
 tick(1)
 assert(Math.abs(windows[i].rotation.y)>.01&&Math.abs(windows[i].rotation.y)<.8)
 tick(1,60)
 assert(throughWindow(i)===panel((i+4)%8),'One shutter must expose its opposite number')
 assert.equal(model.toggle(i),false)
 tick(1,60)
 assert(throughWindow(i)===panel(i))
}
assert.equal(model.toggle(),true)
// Check the gap between the central leaves as both hinges turn. Use the
// actual moulding and hardware vertices, not a rotated bounding box.
function innerEdge(i){
 const {geometry,matrixWorld}=panel(i),P=geometry.attributes.position,p=V()
 let inner=0
 for(let j=0;j<P.count;j++){
   const x=p.fromBufferAttribute(P,j).applyMatrix4(matrixWorld).x
   inner=i%2?Math.max(x,inner):j?Math.min(x,inner):x
 }
 return inner
}
for(let i=0;i<10;i++){
 tick(1,6)
 for(const j of [1,5])assert(innerEdge(j)<innerEdge(j+1),'Shutters intersect')
}
assert(model.open)
for(let i=0;i<8;i++){
 assert(!throughWindow(i),'Should see right through the cabin')
 assert(throughWindow(i,.125)===asset('箬篷与雕栏'))
}
tick(320)
assert.deepEqual(cost(),far)
tick(1)
assert.deepEqual(cost(),near)
assert(model.open,'Returning to the boat must not reset the shutters')
model.setOpen(false);tick(1,60)
assert(!model.open)
for(let i=0;i<8;i++)assert(throughWindow(i)===panel(i))
// A direct jump into the close-up must work even with no warm-up frames.
const first=new T.Group(),instant=ShanCarving(T,first)
instant.setOpen(true);instant.update(0,0,true,camera);first.updateMatrixWorld(true)
assert.equal(first.getObjectByName('近览').visible,true)
assert(instant.windows.every(w=>Math.abs(w.rotation.y)>1.4&&w.children.length===1))
assert(Math.abs(bounds(first).getSize(V()).x-size.x)<1e-6)
console.log('核舟 · 桃核比例、五人朝向、手卷念珠、楫扇炉壶、开窗对望、三十四字、远近切换通过',{far,near})
