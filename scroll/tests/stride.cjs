// Local ground-plane constraint, with the same forward velocity as the
// street simulation. A change of direction or slope is outside this test.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const env=vm.createContext({})
env.window=env.self=env
for(const f of ['src/vendor/lake-three.js','src/city/lives.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),env,{filename:f})
const T=env.THREE
for(const [role,pace,scale] of [['scholar',5,1],['lady',4.5,.94],['porter',5.61,1.05]]){
  const a=env.cityActor({T},{role,detail:2,pace,scale,phase:0,seed:222})
  const bones=a.mesh.skeleton.bones
  const lid=bones.find(b=>b.name==='眼睑')
  assert(lid)
  let blink=1,maxSlip=0,lift=0
  for(const [index,offset] of [[11,0],[5,.5]]){
    let start
    for(let i=0;i<=200;i++){
      const k=i/200,t=(k+offset)*2*Math.PI/pace
      a.root.position.z=t*.18*pace*scale
      a.pose(t,true,0)
      a.root.updateMatrixWorld(true)
      for(const b of bones)assert(b.matrixWorld.elements.every(Number.isFinite))
      const q=bones[index].getWorldPosition(new T.Vector3()).divideScalar(scale)
      start??=q
      if(k<=.53)maxSlip=Math.max(maxSlip,Math.hypot(q.x-start.x,q.z-start.z))
      if(k<=.4)assert(Math.abs(q.y-.075)<.0006)
      lift=Math.max(lift,q.y-.075)
    }
  }
  assert(maxSlip<.001 && lift>.055 && lift<.09)
  for(let j=0;j<800;j++){
    a.pose(j/100)
    blink=Math.min(blink,lid.scale.y)
  }
  assert(blink<.12)
  console.log(role,'stance drift (mm)',(maxSlip*1000).toFixed(3),'swing height (mm)',(lift*1000).toFixed(1))
}
