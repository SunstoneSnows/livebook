// node scroll/tests/pine.cjs — real Three.js geometry, no server or GPU.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const path=require('node:path')
const context=vm.createContext({window:{}})
for(const file of ['src/vendor/lake-three.js','src/expanse/pine.js']){
 const src=fs.readFileSync(path.join(__dirname,'..',file),'utf8')
 vm.runInContext(src,context,{filename:file})
}
const {THREE:T,window:{ShanPine}}=context
const root=new T.Group(),eye=new T.PerspectiveCamera(55,1,.046,610)
root.position.set(267,3.4,51)
const m=ShanPine(T,root)
const object=name=>{
 const found=root.getObjectByName(name)
 assert(found,'Missing '+name)
 return found
}
let time=0
function tick(dt=1/60,d=.87,view){
 eye.position.copy(root.position).add(new T.Vector3(0,2.24,d))
 eye.lookAt(root.position.x,root.position.y+1.414,root.position.z)
 eye.updateMatrixWorld()
 m.update(time+=dt,dt,d<65,eye,0,null,view)
 root.updateMatrixWorld(true)
}
function cost(){
 let draws=0,triangles=0
 root.traverseVisible(o=>{
   if(!o.isMesh)return
   draws++
   const g=o.geometry
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name+' transform')
   for(const [name,a] of Object.entries(g.attributes)){
     assert(a.array.every(Number.isFinite),o.name+' '+name)
   }
   if(g.index)assert(g.index.array.every(i=>i<g.attributes.position.count),o.name+' indices')
   triangles+=(g.index?.count??g.attributes.position.count)*(o.count??1)/3
 })
 return {draws,triangles}
}
tick(.01,350)
const far=cost()
assert(far.draws<=2&&far.triangles<5000,'Detailed meshes visible on the entire scroll')
assert.equal(m.strings.length,7)
assert.equal(m.floor(0,.87),.62)
assert.equal(m.floor(23,4),null)
// Jump directly to the instrument, and read its anchors from the model.
// A close visit must not depend on passing through an intermediate view.
tick()
const near=cost()
assert(near.draws>far.draws)
const wires=object('七弦')
const buf=wires.geometry.attributes.position
const n=buf.count/14-1
assert(Number.isInteger(n)&&n>1)
function position(mesh,i){
 return new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,i)
   .applyMatrix4(mesh.matrixWorld).sub(root.position)
}
function centre(string,u){
 const i=2*(string*(n+1)+Math.round(n*u))
 return position(wires,i).lerp(position(wires,i+1),.5)
}
function anchors(){
 for(let s=0;s<7;s++)for(const u of [0,1]){
   const v=centre(s,u),pin=new T.Vector3(...m.strings[s][u])
   assert(v.distanceTo(pin)<1e-6,'Disconnected string '+(s+1))
   if(s)assert(centre(s-1,u).z>v.z,'Reversed string order')
 }
}
anchors()
const [tail,bridge]=m.strings[0]
assert(Math.abs(tail[0]-bridge[0]-1.112)<1e-6,'Wrong speaking length')
// Read the inlays directly so a missing mark, or counting from the wrong
// endpoint, is detected independently of the string picking implementation.
const marks=object('十三徽'),xs=[]
for(let i=0;i<marks.geometry.attributes.position.count;i++)xs.push(position(marks,i).x)
xs.sort((a,b)=>a-b)
const groups=[]
for(const x of xs){
 const last=groups.at(-1)
 if(!last||x-last[1]>.01)groups.push([x,x])
 else last[1]=x
}
const ratios=[1/8,1/6,1/5,1/4,1/3,2/5,1/2,3/5,2/3,3/4,4/5,5/6,7/8]
assert.equal(groups.length,ratios.length)
for(const [i,[l,r]] of groups.entries()){
 const x=(l+r)*.5
 assert(Math.abs((x-bridge[0])/(tail[0]-bridge[0])-ratios[i])<1e-4,'Mark '+(i+1))
}
const rest=Array.from({length:7},(_,s)=>centre(s,.5))
function changed(s){return rest[s].distanceTo(centre(s,.5))}
for(let s=0;s<7;s++){
 m.pluck(s,.85,.83)
 tick(.013)
 anchors()
 for(let j=0;j<7;j++)assert(j===s?changed(j)>.001:changed(j)<1e-6,'Isolated pluck '+(s+1))
 m.damp(s)
 tick()
 assert(changed(s)<1e-6,'Did not mute string '+(s+1))
}
// Lightly touching a hui selects a partial; it does not press the string
// against the board. Both sides vibrate, while all of its nodes stay put.
for(const k of [2,3,4,5,6,8]){
 const baseline=Array.from({length:k+1},(_,j)=>centre(3,j/k))
 const lobe=centre(3,.5/k)
 m.pluck(3,.84,.89,k)
 tick(.013)
 for(const [j,q] of baseline.entries())assert(centre(3,j/k).distanceTo(q)<1e-6,'Moving node '+j+'/'+k)
 assert(centre(3,.5/k).distanceTo(lobe)>.001,'Silent antinode '+k)
 m.damp();tick()
}
m.press(4,.5)
tick()
const node=centre(4,.5),short=centre(4,.25),long=centre(4,.75)
assert(rest[4].y-node.y>.003,'Stopped string missed the soundboard')
m.pluck(4)
tick(.013)
assert(node.distanceTo(centre(4,.5))<1e-6,'Finger contact moved')
assert(short.distanceTo(centre(4,.25))<1e-6,'Silent side vibrated')
assert(long.distanceTo(centre(4,.75))>.001,'Speaking side did not vibrate')
m.press(4,null)
tick(4)
assert(changed(4)<1e-6,'Vibration did not decay')
const hands=object('抚弦'),finger=object('食指'),start=finger.quaternion.clone()
tick(1.54+5.37-(time%5.37))
assert(start.angleTo(finger.quaternion)>.05,'Idle picking gesture did not move')
m.practice()
tick()
const lift=hands.position.y
assert(lift>0&&lift<.04,'Hands jumped instead of withdrawing')
for(let i=0;i<90;i++)tick()
assert(hands.position.y>.05,'Hands stayed on the strings')
function tucked(){
 hands.traverse(o=>{
   if(!o.isMesh)return
   for(let i=0;i<o.geometry.attributes.position.count;i++){
     const {x,z}=position(o,i)
     assert(z<-.13&&Math.abs(x-.028)<.18,'Hands should meet inside the sleeves')
   }
 })
}
tucked()
m.practice(false)
for(let i=0;i<90;i++)tick()
assert(hands.position.length()<.0001,'Hands did not return to the qin')
tick(.016,.87,{hand:'qin',contact:1})
tucked()
tick(.01,500)
assert.deepEqual(cost(),far)
tick()
assert.deepEqual(cost(),near,'Re-entry duplicated geometry')
anchors()
console.log('松下琴席 · 七弦十三徽、按弦及止振、抚琴与退手、远近切换通过', {far,near})
