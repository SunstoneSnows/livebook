// node scroll/tests/atelier.cjs — check the writing desk and its sight lines
// with Three's actual raycaster. The canvas stands in for image decoding.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const assert=require('node:assert/strict')
const requests=[],crops=[],copy=[]
const pen={
 fillRect(){},strokeRect(){},fillText(c){copy.push(c)},
 drawImage(...args){crops.push(args)}
}
const ctx=vm.createContext({
 window:{},document:{createElement:()=>({getContext:()=>pen})},
 Image:class{set src(url){requests.push(url);this.naturalHeight=924;this.onload()}}
})
// Browser globals used by the brush also live on window.
ctx.window=ctx
for(const file of ['src/vendor/lake-three.js','src/city/lives.js','src/expanse/brush.js','src/expanse/atelier.js']){
 const js=fs.readFileSync(path.join(__dirname,'..',file),'utf8')
 vm.runInContext(js,ctx,{filename:file})
}
const {THREE:T,window:{ShanAtelier}}=ctx
const root=new T.Group(),camera=new T.PerspectiveCamera(55,1,.046,610)
const V=(...v)=>new T.Vector3(...v)
root.position.set(1285,0,69)
const model=ShanAtelier(T,root),{folio,floor,blocks}=model
const seat=root.getObjectByName('紫檀小座')
assert.ok(seat)
assert.ok(folio?.isMesh)
assert.equal(folio.userData.folio,'xunyang')
assert.match(copy.join(''),/^潯陽江頭夜送客楓葉荻花秋瑟瑟/)
assert.equal(floor(0,0),.67)
assert.equal(floor(8,0),null)
assert.equal(floor(0,2.2),null)
assert.ok(floor(7.5,0)>floor(0,0))
const blocked=(x,z)=>blocks.some(([l,r,f,b])=>x>l&&x<r&&z>f&&z<b)
assert.ok(blocked(0,0))
assert.ok(!blocked(0,1.7))
function tick(t,x,y,z){
 camera.position.copy(root.position).add(V(x,y,z))
 model.update(t,1/60,z<24,camera)
 root.updateMatrixWorld(true)
}
function budget(){
 let draws=0,triangles=0
 root.traverseVisible(mesh=>{
   if(!mesh.isMesh)return
   draws++
   const {index,attributes}=mesh.geometry
   for(const [id,a] of Object.entries(attributes)){
     assert.equal(a.count,attributes.position.count,id)
     assert.ok(a.array.every(Number.isFinite),mesh.name+' '+id)
   }
   assert.ok(index.array.every(i=>i<attributes.position.count),mesh.name)
   triangles+=index.count/3
 })
 return {draws,triangles}
}
function first(eye,target){
 const ray=new T.Raycaster(eye,target.clone().sub(eye).normalize())
 return ray.intersectObject(root,true)[0]
}
tick(0,24,174,305)
const far=budget()
assert.ok(far.draws<=3&&far.triangles<8500)
tick(1,9,5,29)
assert.equal(requests.length,0)
tick(2,.12,1.77,1.6)
const near=budget()
assert.ok(near.draws<=18&&near.triangles<95000)
assert.deepEqual(requests,['art/xunyang.jpg'])
assert.equal(crops.length,1)
const [,x,y,w,h,dx,dy,cw,ch]=crops[0]
assert.equal(y+dy+dx,0)
assert.equal(h,924)
assert.ok(x<5120&&x+w>5810&&x+w<=11000,'The painted boat must be in the crop')
assert.ok(cw<=2048&&Math.abs(cw/ch-w/h)<.004)
assert.ok(Math.abs(w/h-folio.geometry.parameters.width/folio.geometry.parameters.height)<1e-6)
// Select every part of the painting directly. No proxy pane in front of
// the carving or the painted boat, which sits to the right of centre.
for(const eye of [V(2.95,2.6,12.58),V(.12,1.77,1.6),V(0,1.746,.46)]){
 eye.add(root.position)
 for(const x of [-.53,-.27,0,.19,.53])for(const y of [-.16,0,.16]){
   const hit=first(eye,folio.localToWorld(V(x,y,0)))
   assert.ok(hit?.object===folio,'Obstruction at '+x+' '+y+' by '+hit?.object.name)
 }
}
const origin=V(0,1.55,0).add(root.position)
const cast=(a,b)=>first(origin.clone().add(a),origin.clone().add(b))
for(const k of [-1,0,1]){
 const foot=cast(V(k*.0144,.23,0),V(k*.0144,0,0))
 assert.ok(foot?.object===seat&&Math.abs(foot.point.y-1.55)<1e-6)
}
for(const a of [V(0,.196,.46),V(.08,.196,.37),V(.12,.22,1.6),V(2.95,1.05,12.58)]){
 const hit=cast(a,V(0,0,0))
 assert.ok(hit?.object===seat,'Seat hidden by '+hit?.object.name)
}
// Check the entire hemisphere, including triangle interiors, not only the
// vertices of surrounding tools. Camera rotation must never tug on the seat.
const p=V(),tri=new T.Triangle(),scratch=V()
root.traverseVisible(mesh=>{
 if(!mesh.isMesh)return
 const {index,attributes:{position}}=mesh.geometry
 const get=k=>V().fromBufferAttribute(position,index.getX(k)).applyMatrix4(mesh.matrixWorld).sub(origin)
 for(let i=0;i<index.count;i+=3){
   tri.set(get(i),get(i+1),get(i+2))
   if(Math.max(tri.a.y,tri.b.y,tri.c.y)<1e-6||!tri.getArea())continue
   assert.ok(tri.closestPointToPoint(p,scratch).length()>=.23,mesh.name+' above miniature')
 }
})
const pole=root.getObjectByName('竹篙'),initial=pole.matrixWorld.clone()
for(let j=0;j<32;j++){
 tick(j*.38,6.95,1.62,3.24)
 const palm=pole.localToWorld(V()),tip=pole.localToWorld(V(0,-4,0))
 assert.ok(tip.y<0&&palm.y>1.8)
 const cast=new T.Raycaster(palm,tip.sub(palm).normalize(),0,4)
 assert.equal(cast.intersectObject(root.getObjectByName('画舫')).length,0,'Pole pierces the hull')
}
tick(5,-2,2,3)
assert.ok(!initial.equals(pole.matrixWorld))
assert.ok(cast(V(0,.23,0),V(0,0,0))?.object===seat)
tick(6,24,174,305)
assert.deepEqual(budget(),far)
tick(7,0,1.746,.46)
assert.deepEqual(budget(),near)
assert.equal(requests.length,1)
console.log('Atelier passed.',{far,near})
