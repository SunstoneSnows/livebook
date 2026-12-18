// node tests/harbour-model.cjs. No HTTP requests, image captures or fixtures.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const env=vm.createContext({})
env.window=env
for(const file of ['src/vendor/lake-three','src/expanse/places','src/expanse/land','src/expanse/rail','src/expanse/harbour']){
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../'+file+'.js'),'utf8'),env,{filename:file})
}
const {THREE:T,ShanLand,ShanHarbour:H}=env,{bay,bridge}=env.ShanPlaces.scroll
const land=ShanLand(T,new T.Scene(),{focus:{value:new T.Vector3()},scale:{value:1}})
const port=H.build(T,new T.Scene(),land,{blueHour:{value:1}})
const visible=()=>{const models=[];port.root.traverseVisible(m=>{if(m.isMesh)models.push(m)});return models}
const update=(t,x,z,span)=>port.update(t,{x:bay+x,z,span})
update(0,0,0,2300)
const distant=visible().length
assert.equal(visible().filter(m=>m.isInstancedMesh).length,0)
assert(land.ground(bridge+295,21)>14,'East portal must be supported by its seaward slope')
assert(land.height(bridge+295,21)>14,'Walking lens above portal')
// A clear channel below the boat does not prevent a second model from
// sticking out of the water behind it. Build the bridge through its
// district pass and inspect the actual vertices in world coordinates.
const railway=new T.Group(),district=env.ShanRail.prepare(T,railway)
railway.position.set(bridge,1.7,0)
district.next();district.next()
const bore=railway.getObjectByName('江岸 · 曲檐与楼群')
assert(bore)
bore.updateWorldMatrix(true,false)
const vertices=bore.geometry.attributes.position,p=new T.Vector3()
let east=0
for(let i=0;i<vertices.count;i++){
  p.fromBufferAttribute(vertices,i).applyMatrix4(bore.matrixWorld)
  const dx=p.x-bridge-260
  if(dx<0)continue
  east++
  assert(dx<12.1,'Rail model extends into the sea beyond the tunnel lining')
  if(dx>=9.9)assert(land.ground(p.x,p.z)>p.y,'Tunnel rear protrudes through the coastal slope')
}
assert(east>0)
for(const z of [9.514,14.486]){
  for(let i=-16;i<3;i+=.5)assert(land.ground(bridge+260+i,z)<12.7,'Track entrance is buried')
}
// Rays from the ferry landing at eye=2146.58201,80.0018 looking back
// must meet the continuous shore before the concrete rear of the arch.
for(const z of [4,12,20]){
  const covered=Array.from({length:80},(_,i)=>{
    const t=1-(i+1)/320
    return land.ground(2146.58201+(bridge+272-2146.58201)*t,80.0018+(z-80.0018)*t)>(1-t)*1.7+22*t
  })
  assert(covered.includes(true),'The east portal is exposed from the ferry')
}
for(let i=0;i<1024;i++){
  const {x,z,yaw}=H.crossing(i*Math.PI*2/.046/1024)
  for(let u=-8;u<=8;u+=2)for(const v of [-2,0,2]){
    const a=bay+x+u*Math.cos(yaw)+v*Math.sin(yaw),b=z+v*Math.cos(yaw)-u*Math.sin(yaw)
    assert(land.ground(a,b)<-.5,'ferry crossed land at '+[i,a,b])
    assert.equal(port.floor(a,b),undefined)
  }
}
update(1,0,67,45)
assert(!visible().some(m=>m.name.includes('门廊')))
const cabins=visible().find(m=>m.name==='海滨摩天轮 · 车厢')
assert.equal(cabins.count,42)
update(2,-28,-63,18.5)
assert(visible().some(m=>m.name.includes('门廊')))
const cars=visible().filter(m=>m.isInstancedMesh&&m!==cabins)
assert.equal(cars.reduce((n,m)=>n+m.count,0),72)
const M=new T.Matrix4()
for(let i=0;i<170;i++){
  update(i*.315,-28,-63,18.5)
  const lanes=[[],[]]
  for(const m of cars){
    for(let j=0;j<m.count;j++){
      m.getMatrixAt(j,M)
      const [x,,z]=M.elements.slice(12,15)
      const sign=Math.sign(M.elements[0]),road=-52+5*Math.sin(x*.041)+3*Math.sin(x*.075)
      assert(Math.abs(z-road+(sign===1?5.48:3.15))<.001)
      lanes[sign===1?0:1].push(x)
    }
  }
  for(const lane of lanes){
    assert.equal(lane.length,36)
    lane.sort((a,b)=>a-b)
    for(let k=0;k<36;k++)assert((k===35?lane[0]+270:lane[k+1])-lane[k]>4,'Vehicles overlap')
  }
  cabins.getMatrixAt(i%42,M)
  assert.equal(M.elements[5],1,'Cabin must hang vertically')
}
for(const dx of [-106,0,106])update(0,dx,-42,26)
const count=port.root.children.length
for(const m of port.root.children)if(m.isMesh){
  assert(m.geometry.attributes.position.array.every(Number.isFinite),m.name)
  assert.equal(m.geometry.index.count%3,0)
}
update(0,0,0,2300)
assert.equal(visible().length,distant)
update(0,0,-43,23)
assert.equal(port.root.children.length,count)
console.log('Ferry clearance, headland, lanes, cabins and detail reuse passed.')
