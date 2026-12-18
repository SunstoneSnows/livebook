// node tests/alongside.cjs — four movements in the same uncut landscape.
// Sample world space rather than relying on a particular screen size or GPU.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const ctx=vm.createContext({atob})
ctx.window=ctx
for(const f of ['src/vendor/lake-three','src/city/head-data','src/city/portrait','src/city/lives','src/expanse/places','src/expanse/land',
  'src/expanse/brush','src/expanse/habitat','src/expanse/countryside','src/expanse/ferry','src/expanse/shadow']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8'),ctx,{filename:f})
}
const {THREE:T,ShanLand,ShanHabitat,ShanCountryside,ShanFerry,ShanShadow}=ctx
const scene=new T.Scene(),land=ShanLand(T,scene,{}),fields=ShanHabitat(T,scene,land,[])
const pass=ShanCountryside(T,scene,land),ferry=ShanFerry(T,scene,land,fields.eastLanding)
const walk=ShanShadow.walkers(T,scene,land)
const entry={x:0,z:0,span:2200},eye={position:new T.Vector3(1708,32,-89)}
function object(name){const o=scene.getObjectByName(name);assert(o,name);return o}
fields.update(0,.016,entry);ferry.update(0,entry);walk(0,entry,eye)
for(const id of ['田间理束','竹骨、舷板与行囊','看戏 · 同行'])assert(!scene.getObjectByName(id),id+' built too early')
function bundle(t){
  fields.update(t,.016,{x:-1532,z:33,span:10})
  const mesh=object('田间理束')
  assert(mesh.visible)
  return mesh.geometry.attributes.position.array.slice()
}
const first=bundle(0)
assert.notDeepEqual(first,bundle(3))
fields.update(4,.016,entry)
assert(!object('田间理束').visible)
assert.deepEqual(first,bundle(0),'folding back must restore exactly the same pose')

function position(t){
  ferry.update(t,{x:882,z:69,span:18})
  const boat=object('苇篷舟')
  assert(boat.parent.visible)
  return boat.position.clone()
}
const berth=position(4)
assert(berth.distanceTo(position(7))<.001)
assert(berth.distanceTo(position(13))>3)
let previous=position(0)
const boat=object('苇篷舟'),blade=object('橹叶'),sample=new T.Vector3()
for(let i=1;i<=600;i++){
  const p=position(i/10)
  assert(p.distanceTo(previous)<.27,'boat jumped')
  assert(land.ground(p.x,p.z)<0,'boat crossed the bank')
  // The full sweep of the scull must also respect the vacant water
  // in front of the adjoining painting, even during the eastern turn.
  boat.updateMatrixWorld(true)
  for(const x of [-3.32,3.32]){
    sample.set(x,0,0).applyMatrix4(boat.matrixWorld)
    assert(!ctx.ShanPlaces.reserved(sample.x,sample.z,.78),'hull in painting')
  }
  sample.set(-2.65,-1.325,0).applyMatrix4(blade.matrixWorld)
  assert(!ctx.ShanPlaces.reserved(sample.x,sample.z,.15),'scull in painting')
  previous=p
}
assert(previous.distanceTo(position(0))<.001)

function audience(t){
  walk(t,{span:32},eye)
  return object('看戏 · 前头的孩子').position.clone()
}
const origin=audience(0)
assert(origin.distanceTo(audience(48))>20)
assert(audience(48).distanceTo(audience(62))<.01)
assert(origin.distanceTo(audience(204))<.001)
walk(0,entry,eye)
assert(!object('看戏 · 同行').visible)

// Sample the actual acoustic anchors. Each party passes the arch, rests
// and heads back out. No return leg should jump or sound at a standstill.
let visitors=0,halts=0
const last=[null,null]
for(let j=0;j<=4050;j++){
  pass.update(j/10,{x:-735,z:-88,span:24})
  const a=pass.hooves
  for(const [i,p] of [a,a.single].entries()){
    if(last[i])assert(Math.hypot(last[i].x-p.x,last[i].z-p.z)<.17,'jump in track')
    last[i]={...p}
    if(p.z> -99&&p.z< -88){
      assert(Math.abs(p.x+735)<1.58,'horse outside the arch')
      visitors|=1<<i
    }
    if(p.pace===0)halts|=1<<i
  }
}
assert.equal(visitors,3);assert.equal(halts,3)
assert(object('关外行旅').geometry.attributes.position.array.every(Number.isFinite))
console.log('Field, gate, landing and hillside passed at wide and walking scales.')
