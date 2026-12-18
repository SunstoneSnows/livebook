// node scroll/tests/westlake.cjs — walk both ways, check the two guests
// through a full toast, then return to the same instant in a second pane.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const env=vm.createContext({})
env.window=env
for(const f of ['src/vendor/lake-three','src/city/lives','src/expanse/land','src/expanse/brush','src/expanse/places',
                'src/expanse/foot','src/expanse/westlake']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8'),env,{filename:f+'.js'})
}
const {THREE:T,ShanLand,ShanWestlake,ShanPlaces,ShanFoot}=env
const scene=new T.Scene(),camera=new T.PerspectiveCamera(),root=new T.Group()
const land=ShanLand(T,scene,{}),V=(...v)=>new T.Vector3(...v)
root.position.set(304,0,344)
scene.add(root)
const model=ShanWestlake(T,root,land)
function tick(t,d=5){
 camera.position.copy(root.position).add(V(0,1.62,d))
 model.update(t,.016,d<128,camera,false,null,{span:d})
 root.updateMatrixWorld(true)
}
function visible(){
 let draws=0,triangles=0
 root.traverseVisible(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name+' matrix')
   if(!o.isMesh)return
   const g=o.geometry
   for(const a of Object.values(g.attributes)){
     assert(a.array.every(Number.isFinite),o.name+' attributes')
     assert.equal(a.count,g.attributes.position.count,o.name+' length')
   }
   assert(g.index.array.every(i=>i<g.attributes.position.count),o.name+' index')
   draws++;triangles+=g.index.count/3
 })
 return {draws,triangles}
}
function find(name){
 const o=root.getObjectByName(name)
 assert(o,'Missing '+name)
 return o
}
tick(0,550)
const far=visible()
assert(far.draws<=2&&far.triangles<3500)
assert.equal(root.getObjectByName('青衫客'),undefined)
assert.equal(model.floor(0,15),null)
assert(model.floor(7,0)>1.9)
for(const [name,id] of [['重湖','westLake'],['柳堤','westDyke'],['湖上饮','westBoat'],['十里荷花','westLotus']]){
 assert.equal(find(name).userData.access,id)
 const p=ShanPlaces.lookup[id].pin
 assert(ShanPlaces.reserved(p[0],p[2]),id+' clearing')
 assert(land.height(p[0],p[2])<0,id+' waterline')
}
tick(1.3,124)
const mid=visible()
assert.equal(root.getObjectByName('持伞人'),undefined)
tick(1.3)
const near=visible()
assert(mid.triangles<near.triangles&&mid.triangles>far.triangles)
assert(near.triangles<205000&&near.draws<=36)
const paving=find('石拱与堤路'),hills=find('两岸山脚'),ray=new T.Raycaster(V(),V(0,-1,0))
function surface(x,z,mesh,tolerance){
 const h=model.floor(x,z)
 assert(h!=null,'No ground at '+[x,z])
 ray.ray.origin.copy(root.position).add(V(x,h+.056,z))
 const hit=ray.intersectObject(mesh,false)[0]
 assert(hit&&Math.abs(hit.point.y-h)<tolerance,'Invisible ground at '+[x,z,h,hit?.point.y])
}
// The measured surface includes individual paving stones on the arch.
for(let i=0;i<=504;i++)surface(7,32-i/7,paving,.017)
for(const [x,z] of [[-53.3,-16.3],[-50.41,-13.6],[-74.08,25.3]])surface(x,z,hills,.001)
const blocks=(x,z)=>model.blocks.some(([l,r,a,b])=>x>l-.18&&x<r+.18&&z>a-.18&&z<b+.18)
const foot=ShanFoot({ground:(x,z)=>model.floor(x,z)??0,blocks,frame:s=>({eyeX:s.x,eyeZ:s.z,reach:0})})
const walker={x:7,z:32,yaw:0}
for(const z of [4,-3,-11,-23,-41,32,-3]){
 foot.move(walker,7,z)
 assert(Math.abs(z-walker.z)<.001,'Cannot walk past '+walker.z)
}
foot.move(walker,9,-3)
assert(walker.x>8&&walker.x<8.52,'Passed through bridge parapet')
assert(blocks(5.63,-24.44)&&blocks(6.089,1.6))
// Cast from the actual approach height. At water level the bridge rail
// can hide a guest even if all of the projected labels seem to fit.
function approach(id){
 const {x,z,yaw,span}=ShanPlaces.pose(ShanPlaces.lookup[id].view)
 const angle=.055+.31*land.ramp(2,65,span),distance=span/(2*Math.tan(55*Math.PI/360))
 const u=x+Math.sin(yaw)*distance*Math.cos(angle),v=z+Math.cos(yaw)*distance*Math.cos(angle)
 const b=1-land.ramp(4,34,span)
 const target=(1-b)*(.146*span+2.7*land.ramp(4,18,span))+b*(1.62-distance*Math.sin(angle))
 return V(u,Math.max(1.62+(model.floor(u-304,v-344)??0),target+distance*Math.sin(angle)),v)
}
const start=approach('westDyke').sub(root.position)
assert(start.y>2.22&&!blocks(start.x,start.z),'Initial viewpoint should be walkable')
const targets=[]
root.traverseVisible(o=>{if(o.isMesh&&!o.userData.noTouch)targets.push(o)})
for(const [id,x,y,z,expected=id] of [
 ['westLake',300.3,1.5,346.68,'westBoat'],['westLake',251,17,328],['westBoat',300.3,1.5,346.68],
 ['westBoat',301.58,1.5,345.21],['westLotus',307.069,1.26,355],
 ['westDyke',310.09,model.floor(6.09,1.6)+1.31,345.6]
]){
 const o=approach(id)
 ray.set(o,V(x,y,z).sub(o).normalize())
 const hit=ray.intersectObjects(targets,false)[0]
 let f=hit?.object
 while(f&&!f.userData.access)f=f.parent
 assert.equal(f?.userData.access,expected,id+' obstructed by '+hit?.object.name)
}
const skel=o=>o.children.find(n=>n.isSkinnedMesh).skeleton.bones
const hands=[['青衫客','举盏',14],['白衣客','举盏',8],['持伞人','纸伞',14]]
const moving=['掠水燕','燕翼','蜻蜓','湖上饮','过桥人','纸伞','举盏'].map(find)
const snapshot=()=>moving.map(o=>o.matrixWorld.clone())
const first=snapshot(),pathWalk=find('过桥人')
const sway=find('垂杨').material
const ink={uniforms:{},vertexShader:'#include <begin_vertex>'}
sway.onBeforeCompile(ink)
for(let i=0;i<=310;i++){
 const time=i*.205
 tick(time)
 assert.equal(ink.uniforms.lakeTime.value,time)
 for(const [person,object,j] of hands){
   const actor=find(person)
   const hand=V(0,-.071,.008).applyMatrix4(skel(actor)[j].matrixWorld)
   const prop=actor.getObjectByName(object).getWorldPosition(V())
   assert(hand.distanceTo(prop)<.016,person+' lost '+object)
 }
 const {x,y,z}=pathWalk.position
 assert(Math.abs(y-model.floor(x,z))<.021&&!blocks(x,z),'Walker left bridge')
}
assert(snapshot().every((m,i)=>!m.equals(first[i])))
tick(7,530)
assert.deepEqual(visible(),far)
tick(1.3)
assert.deepEqual(visible(),near)
assert(snapshot().every((m,i)=>m.equals(first[i])),'Folded view drifted')
console.log('夏日西湖 · 柳堤全程、塔院、舟中举盏、纸伞、蜻蜓与折卷通过',{far,mid,near})
