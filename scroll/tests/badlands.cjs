// node scroll/tests/badlands.cjs
// The rock sections, visitor's feet and river share one coordinate system.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const scope=vm.createContext({})
scope.window=scope
for(const file of ['src/vendor/lake-three.js','src/city/lives.js','src/expanse/channel.js','src/expanse/land.js','src/expanse/brush.js','src/expanse/badlands.js','src/expanse/foot.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),scope,{filename:file})
}
const {THREE:T,ShanChannel:river}=scope
const scene=new T.Scene(),root=new T.Group()
scene.add(root);root.position.set(-112,0,-120)
const land=scope.ShanLand(T,scene,{}),model=scope.ShanGorge(T,root,land)
const seen=new Set(),point=new T.Vector3()
function pose(x,z,span,t=0){
  model.update(t,.017,span<135,null,false,null,{x,z,span})
  root.updateMatrixWorld(true)
  let draws=0,faces=0
  root.traverseVisible(o=>{
    if(!o.isMesh)return
    const g=o.geometry,pos=g.attributes.position,count=Math.min(g.index.count,g.drawRange.count)
    assert(g.drawRange.start+count<=g.index.count&&count%3===0,o.name+' draw range')
    if(!seen.has(g.index)){
      seen.add(g.index)
      assert(g.index.array.every(i=>i<pos.count),o.name+' index')
      for(const key in g.attributes){
        const attr=g.attributes[key]
        assert(attr.array.every(Number.isFinite)&&attr.count===pos.count,o.name+' '+key)
      }
      // Even during the flood a skiff and its passengers fit through the
      // full reach. The protruding rocks provide additional hull clearance.
      if(!o.isSkinnedMesh)for(let i=0;i<pos.count;i++){
        point.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
        if(point.y<-.35||point.y>8.4||point.z<river.ride.start||point.z>river.ride.end)continue
        const d=Math.abs(point.x-river.axis(point.z))
        assert(d>(['白盐','赤甲','折石','石根'].includes(o.name)?5.5:2.4),o.name+' entered the channel')
      }
    }
    assert(o.matrixWorld.elements.every(Number.isFinite))
    faces+=count/3;draws++
  })
  return {draws,faces}
}
const scroll=pose(0,0,2200)
assert(scroll.faces<9000&&scroll.draws<5)
// At the last coarse section both banks must already be buried. Exposing
// even one edge here leaves an open, vertical slice when looking upstream.
for(const name of ['白盐','赤甲']){
  const mesh=root.getObjectByName(name),pos=mesh.geometry.attributes.position
  mesh.geometry.computeBoundingBox()
  const end=mesh.geometry.boundingBox.max.z
  let buried=0
  for(let i=0;i<pos.count;i++){
    point.fromBufferAttribute(pos,i)
    if(point.z<end-2.25)continue
    point.applyMatrix4(mesh.matrixWorld)
    assert(point.y<Math.max(0,land.height(point.x,point.z))-.12,name+' open bank at '+point.toArray())
    buried++
  }
  assert(buried>0)
}
assert.equal(root.getObjectByName('白帝城').userData.access,'baidi')
assert(!root.getObjectByName('山路上的行商'))
pose(-105,-200,308)
const city=pose(-108,-200,3.56)
assert(city.faces>scroll.faces&&city.faces<225000&&city.draws<=18)
for(const name of ['山路上的行商','问路的舟子','白帝城 · 山城与楼观','松冠','松针与小花'])assert(root.getObjectByName(name),name)
const h=(x,z)=>model.floor(x+112,z+120)
const solid=(x,z)=>model.blocks.some(([a,b,c,d])=>x+112>a-.18&&x+112<b+.18&&z+120>c-.18&&z+120<d+.18)
for(let z=river.ride.start;z<=river.ride.end;z+=.5){
  const x=river.axis(z)
  assert(h(x,z)==null&&land.height(x,z)<=0,'dry channel at '+z)
}
const lip=river.axis(-114)+river.width(-114)
assert(Math.abs(model.shore(1,-114,22)[0]-lip+.75)<.34)
for(let y=0;y<20;y++)assert(model.shore(1,-114,y)[0]>lip-1.99,'fall touches the bank')
const gate=root.getObjectByName('白帝城')
const site=(u,v)=>{
  const q=gate.localToWorld(new T.Vector3(u,0,v))
  return [q.x,q.z]
}
for(const [u,v,H] of [[12.99,8.447,28.862],[17.5,7.56,27.25],[24,7,24.57],[1.5,-4,34.14],[1.5,-9.4,39.58]]){
  const q=site(u,v)
  assert(Math.abs(h(...q)-H)<.015&&!solid(...q),'landing at '+[u,v])
}
const feet=scope.ShanFoot({ground:h,blocks:solid,frame(a){return {eyeX:a.x,eyeZ:a.z,reach:0}}})
function walk(a,b){
  const p=site(...a),q=site(...b),state={x:p[0],z:p[1],yaw:0}
  const d=Math.hypot(p[0]-q[0],p[1]-q[1])
  assert(Math.abs(feet.move(state,...q)-d)<.004,'stopped between '+a+' and '+b)
}
walk([1.5,4.7],[1.5,-10.68])
walk([1.5,-10.68],[1.5,4.7])
walk([9.59,7.43],[24,7.43])
walk([24,7.43],[9.59,7.43])
const count=seen.size
for(let z=-235;z<=-6;z+=8){
  const {draws,faces}=pose(river.axis(z),z,3,(z+236)*.2)
  assert(draws<=18&&faces<225000)
}
assert.deepEqual(pose(0,0,2200),scroll)
assert.deepEqual(pose(-108,-200,3.56),city)
assert.equal(seen.size,count,'a second pass built duplicate geometry')
console.log('Three Gorges • scroll, city, stairs, flood and return',scroll,city)
