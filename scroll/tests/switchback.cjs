// Check the actual triangles of the two approaches without a GPU or a timer.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const env=vm.createContext({})
env.window=env
for(const f of ['src/vendor/lake-three','src/expanse/places','src/expanse/land','src/expanse/brush','src/expanse/switchback']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../'+f+'.js'),'utf8'),env,{filename:f})
}
const {THREE:T,ShanSwitchback:{create,track,run}}=env
const root=new T.Group(),land=env.ShanLand(T,new T.Scene(),{}),scene=create(T,root,land)
const arch=root.getObjectByName('折返入山 · 洞门示意'),ridge=root.getObjectByName('沟口与山肩')
const bed=root.getObjectByName('山腰 · 两段路基'),line=root.getObjectByName('会合处 · 线路示意')
assert(arch&&ridge&&bed&&line)
root.updateMatrixWorld(true)
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0))
for(const side of [-1,1]){
  const limit=side<0?49:52
  for(let x=33;x<=limit;x+=.5){
    const [,y,z,,s]=track(x,side)
    if(x>=limit-1)assert(scene.clearance(x,z)>y+2.5,'camera inside the mountain')
    for(const offset of [-.91,0,.91]){
      ray.ray.origin.set(x,y,z+offset*Math.hypot(1,s))
      const head=ray.intersectObjects([arch,ridge])[0]?.distance??Infinity
      assert(head>2.5,`low ceiling at ${x}, side ${side}, clearance ${head}`)
      if(x>=limit-1)assert(head<12,'train should pass behind solid rock')
      ray.ray.origin.y-=1
      assert(Math.abs(ray.intersectObject(bed)[0].distance-.88)<.01)
    }
    for(const k of [-1,1]){
      ray.ray.origin.set(x,y-.03,z+k*.36*Math.hypot(1,s))
      assert(ray.intersectObject(line)[0]?.distance<.05)
    }
  }
}
const cars=root.children.filter(o=>o.isGroup)
assert.equal(cars.length,5)
for(let t=0;t<=42;t+=.25){
  scene.update(t)
  const {x,side}=run(t)
  for(const [i,c] of cars.entries()){
    const u=x+(i-2)*6.58
    const [,y,z,,d]=track(u,side)
    assert(c.position.distanceTo(new T.Vector3(u,y,z))<1e-5)
    assert(Math.abs(Math.tan(c.rotation.y)+d)<1e-5)
    if(!c.visible)assert(u>55)
  }
}
console.log('Train follows both grades. Bore and rocky bend cover the exits with headroom.')
