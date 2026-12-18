// node scroll/tests/boat.cjs — exercise the real boat meshes without WebGL.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const context=vm.createContext({atob,window:{}})
for(const name of ['src/vendor/lake-three.js','src/city/head-data.js','src/city/portrait.js','src/city/lives.js','src/expanse/boats.js']){
  const script=fs.readFileSync(path.join(__dirname,'..',name),'utf8')
  vm.runInContext(script,context,{filename:name})
}
const {THREE:T,window:{XunBoat}}=context
const root=new T.Group(),eye=new T.PerspectiveCamera(55,1,.046,610)
root.position.set(-58,0,110)
const boat=XunBoat(T,root)
const object=name=>{
  const mesh=root.getObjectByName(name)
  assert(mesh,'Missing '+name)
  return mesh
}
let time=0
function tick(dt=1/60,distance=1.65,advance=true){
  eye.position.copy(root.position).add(new T.Vector3(0,1.746,distance-2.61))
  if(advance)time+=dt
  boat.update(time,dt,distance<95,eye)
  root.updateMatrixWorld(true)
}
function settle(n=44){
  for(let i=0;i<n;i++)tick()
}
function cost(){
  let draws=0,triangles=0
  root.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry
    assert(mesh.matrixWorld.elements.every(Number.isFinite),mesh.name+' transform')
    for(const [id,a] of Object.entries(g.attributes)){
      assert(a.array.every(Number.isFinite),mesh.name+' '+id)
    }
    assert(g.index.array.every(i=>i<g.attributes.position.count),mesh.name+' index')
    triangles+=g.index.count/3
    draws++
  })
  return {draws,triangles}
}

tick(.013,370)
const far=cost()
assert.equal(root.getObjectByName('近景面容'),undefined)
assert(far.draws<=4&&far.triangles<6500,'Close fittings visible in whole scroll')
assert.equal(boat.floor(1.35,-3.3),.72)
assert.equal(boat.floor(-2.52,3.56),.728)
assert.equal(boat.floor(0,0),null)
assert.equal(boat.strings.length,4)
tick()
const near=cost()
assert.equal(root.getObjectsByProperty('name','近景面容').filter(o=>o.visible).length,2)
assert(near.draws<=16&&near.triangles<180000&&near.triangles>far.triangles)
const strings=object('四弦')
for(const name of ['按弦','拨子','江心 · 琵琶女'])assert(!root.getObjectByName(name),name+' should not be on stage')
const tang=object('曲项 · 四柱与捍拨'),modern=object('现代 · 六相二十五品')
assert(tang.visible&&!modern.visible)
assert(object('隔帘 · 听影').visible)
const wire=strings.geometry.attributes.position
const stride=9,segments=wire.count/(4*stride)-1
assert(Number.isInteger(segments)&&segments>=48)
const point=(a,i)=>new T.Vector3().fromBufferAttribute(a,i)
// Check the rendered triangles in the moving boat's frame. The two bowls
// have different outlines, and both can be visible during a transition.
function checkCradle(){
  const inverse=object('舷边 · 琴架').matrixWorld.clone().invert()
  function faces(mesh){
    const mat=inverse.clone().multiply(mesh.matrixWorld)
    const {attributes:{position},index}=mesh.geometry
    const vertices=Array.from({length:position.count},(_,i)=>point(position,i).applyMatrix4(mat))
    const faces=[]
    for(let i=0;i<index.count;i+=3){
      const v=[0,1,2].map(k=>vertices[index.getX(i+k)])
      const t=new T.Triangle(...v)
      if(t.getArea()>1e-12)faces.push({v,t,box:new T.Box3().setFromPoints(v)})
    }
    return faces
  }
  const ray=new T.Ray(),hit=new T.Vector3()
  function crosses(a,b){
    for(let j=0;j<3;j++){
      ray.origin.copy(a.v[j])
      const length=ray.direction.subVectors(a.v[(j+1)%3],ray.origin).length()
      ray.direction.normalize()
      if(ray.intersectTriangle(...b.v,false,hit)&&hit.distanceTo(ray.origin)<length)return true
    }
    return false
  }
  const rack=faces(object('漆案与锦托'))
  const silk=faces(object('织金锦'))
  const pads=faces(object('琴底与颈托'))
  const minY=group=>group.reduce((h,f)=>Math.min(h,f.box.min.y),Infinity)
  const top=group=>group.reduce((h,f)=>Math.max(h,f.box.max.y),-Infinity)
  const table=rack.filter(f=>f.box.max.y<.449)
  const foot=rack.filter(f=>f.box.min.y>.449&&f.box.max.y<.47)
  const cloth=silk.filter(f=>f.box.max.z<.56)
  const meets=(y,h)=>y>=h-1e-6&&y-h<.002
  assert(meets(minY(cloth),top(table)),'Cloth clips tabletop or floats')
  assert(meets(minY(foot),top(table)),'Stand clips tabletop or floats')
  assert(meets(minY(pads),top(foot)),'Cushion clips base or floats')
  const supports=[...pads,...rack].filter(f=>f.box.max.y>.48)
  for(const study of [tang,modern]){
    const gaps=[Infinity,Infinity]
    const body=faces(study)
    assert(minY(body)>.48,study.name+' touches base or table')
    for(const a of body){
      const near=a.box.expandByScalar(.001)
      for(const b of supports){
        if(!near.intersectsBox(b.box))continue
        if(crosses(a,b)||crosses(b,a))assert.fail(study.name+' intersects stand at '+b.v[0].toArray())
        const k=+(b.box.min.y>.9)
        for(const v of a.v)gaps[k]=Math.min(gaps[k],b.t.closestPointToPoint(v,hit).distanceTo(v))
        for(const v of b.v)gaps[k]=Math.min(gaps[k],a.t.closestPointToPoint(v,hit).distanceTo(v))
      }
    }
    assert(gaps.every(g=>g<.0006),study.name+' floating above saddle or neck rest '+gaps)
    console.log(study.name,'琴底、颈托间隙上限 (mm)',gaps.map(d=>(d*1000).toFixed(3)))
  }
}
checkCradle()
const station=(s,u)=>stride*(s*(segments+1)+Math.round(segments*u))
function centre(s,u){
  const j=station(s,u)
  return point(wire,j).lerp(point(wire,j+4),.5)
}
function pins(){
  const frame=root.matrixWorld.clone().invert().multiply(strings.matrixWorld)
  for(const u of [0,1]){
    let thickness=Infinity,x=-Infinity
    for(let s=0;s<4;s++){
      const p=centre(s,u)
      const r=point(wire,station(s,u)).distanceTo(p)
      assert(r>0&&r<thickness&&p.x>x,'Reversed courses')
      thickness=r;x=p.x
      const target=new T.Vector3(...boat.strings[s][u])
      assert(p.applyMatrix4(frame).distanceTo(target)<1e-6,'Disconnected anchor '+(s+1))
    }
  }
}
pins()
const original=new T.Vector3(...boat.strings[1][0])
root.rotation.y=.48;root.scale.set(2.3,1.6,1.9)
tick(.13)
pins()
assert(original.distanceTo(new T.Vector3(...boat.strings[1][0]))>.0001,'Static anchors')
root.rotation.y=0;root.scale.setScalar(1)
const fret=n=>1-2**(-n/12)
const head=centre(0,0),foot=centre(0,1)
assert(Math.abs(head.y-foot.y-.731)<1e-6)
const historical=[.7165,.676,.638,.598].map(d=>1-d/.803)
for(const [model,rungs] of [[tang,historical],[modern,Array.from({length:31},(_,i)=>fret(i+1))]]){
  const board=model.geometry.attributes.position,marks=model.userData.columns
  assert.equal(marks.length,rungs.length)
  for(const [n,u] of rungs.entries()){
    const first=n<21?0:n<24?1:2
    const p=head.clone().lerp(foot,u)
    assert.equal(marks[n].type,n<6?'相':'品')
    assert.equal(marks[n].first,first)
    assert(Math.abs(marks[n].y-p.y)<1e-6)
    let left=Infinity,right=-Infinity
    for(let j=0;j<board.count;j++){
      const gap=p.z-board.getZ(j)
      if(Math.abs(board.getY(j)-p.y)<.0017&&gap>.003&&gap<.004){
        left=Math.min(left,board.getX(j))
        right=Math.max(right,board.getX(j))
      }
    }
    for(let i=0;i<4;i++){
      const x=centre(i,0).lerp(centre(i,1),u).x
      assert.equal(left<x&&x<right,i>=first,'Course '+i+' at fret '+(n+1))
    }
  }
}

// Two folds at the same instant can hold two different studies.
boat.practice()
tick()
assert(!tang.visible&&modern.visible)
const since=centre(1,.5)
for(const [hand,contact] of [[null,0],['pipa',.46],['pipa',1]]){
  boat.update(time,1/60,true,eye,0,null,{hand,contact})
  root.updateMatrixWorld(true)
  assert.equal(tang.visible,contact<1)
  assert.equal(modern.visible,contact>0)
  assert(centre(1,.5).distanceTo(since)<1e-6)
  pins()
}
settle()
const rest=Array.from({length:4},(_,i)=>centre(i,.5))
const shift=s=>rest[s].distanceTo(centre(s,.5))
for(let s=0;s<4;s++){
  boat.pluck(s,.95,.83)
  tick(.012)
  pins()
  for(let j=0;j<4;j++)assert(j===s?shift(j)>.001:shift(j)<1e-6,'Isolated pick '+(s+1))
  boat.damp(s)
  tick()
  assert(shift(s)<1e-6,'Did not mute '+(s+1))
}
boat.pluck(0);boat.pluck(2)
boat.damp(0)
tick(.01)
assert(shift(0)<1e-6&&shift(2)>.001,'Independent damping')
boat.damp()
tick()
assert(shift(2)<1e-6)

// The node sinks to the fret surface. There is no animated hand.
for(const [s,n] of [[0,1],[1,4],[2,8],[3,14],[0,21],[1,24],[2,31],[3,31]]){
  const u=fret(n)
  boat.press(s,u)
  settle(27)
  const node=centre(s,u),short=centre(s,u*.4),long=centre(s,.908)
  assert(Math.abs(node.y-(head.y+(foot.y-head.y)*u))<1e-6,'Incorrect node')
  assert(node.z-(head.z+(foot.z-head.z)*u)<-.003,'String did not sink')
  const crown=modern.geometry.attributes.position
  let contact=false
  for(let i=0;i<crown.count;i++){
    if(Math.abs(crown.getY(i)-node.y)<.0017&&Math.abs(crown.getZ(i)-node.z)<.00068)contact=true
  }
  assert(contact,'Missed fret '+n)
  boat.pluck(s,.95,Math.max(u+.065,.86))
  tick(.012)
  assert(centre(s,u).distanceTo(node)<1e-6,'Node moved with string')
  assert(centre(s,u*.4).distanceTo(short)<1e-6,'Silent side vibrated')
  assert(centre(s,.908).distanceTo(long)>.00045,'Speaking side did not vibrate')
  boat.press(s,null)
  tick(3)
  assert(shift(s)<1e-6,'No decay after release')
}
boat.practice(false)
settle()
assert(tang.visible&&!modern.visible)
for(let i=0;i<4;i++){
  assert(shift(i)<1e-6,'Instrument moved without a player')
  pins()
}
tick(.01,241)
assert.deepEqual(cost(),far)
tick(.01,23)
for(const name of ['江州司马','座中客']){
  const actor=object(name)
  assert(!actor.getObjectByName('近景面容').visible)
  const skin=actor.getObjectByProperty('isSkinnedMesh',true).geometry
  assert.equal(skin.drawRange.count,skin.index.count)
}
tick()
for(const name of ['江州司马','座中客']){
  const actor=object(name)
  assert(actor.getObjectByName('近景面容').visible)
  const skin=actor.getObjectByProperty('isSkinnedMesh',true).geometry
  assert(skin.drawRange.count<skin.index.count)
}
assert.deepEqual(cost(),near,'Re-entry duplicated geometry')
pins()
console.log('浔阳 · 双器分卷、四柱、六相二十五品、触弦止振、远近切换通过',{far,near})
