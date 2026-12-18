// node scroll/tests/stoneqin.cjs
// Add --live to touch every wire through the real shan page on port 8763.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const env=vm.createContext({window:{}})
for(const file of ['src/vendor/lake-three.js','src/expanse/stoneqin.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),env,{filename:file})
}
const {THREE:T,window:{ShanStoneQin}}=env
const V=(...p)=>new T.Vector3(...p),root=new T.Group(),camera=new T.PerspectiveCamera(55,1,.046,610)
root.position.set(782,4,218)
const model=ShanStoneQin(T,root)
const object=name=>{
  const obj=root.getObjectByName(name)
  assert(obj,'No '+name)
  return obj
}
let time=0
function tick(dt=.016,d=2,view){
  camera.position.copy(root.position).add(V(-.36,1.72,d))
  camera.lookAt(root.position.x,root.position.y+.811,root.position.z)
  camera.updateMatrixWorld(true)
  model.update(time+=dt,dt,d<118,camera,0,false,{x:782,z:218,span:d,...view})
  root.updateMatrixWorld(true)
}
function cost(){
  let triangles=0,draws=0
  root.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    draws++
    const g=mesh.geometry
    assert(mesh.matrixWorld.elements.every(Number.isFinite),mesh.name+' transform')
    for(const [k,a] of Object.entries(g.attributes))assert(a.array.every(Number.isFinite),mesh.name+' '+k)
    assert(g.index.array.every(i=>i<g.attributes.position.count),mesh.name+' bad index')
    g.computeBoundingBox()
    const bounds=g.boundingBox.getSize(V())
    assert(bounds.length()<9,mesh.name+' outside stage')
    triangles+=g.index.count/3
  })
  return {triangles,draws}
}
// Access to the playable geometry precedes the first approach frame.
assert.equal(model.strings.length,7)
const anchors=JSON.stringify(model.strings)
assert.equal(root.userData.access,'qinRock')
assert.equal(model.instrument.userData.access,'playBoya')
assert.equal(model.floor(1,1),0)
assert.equal(model.floor(-11,4),null)
assert.equal(root.getObjectByName('七弦'),undefined)
tick(.016,340)
const far=cost()
assert(far.triangles<3000&&far.draws===1,'far LOD')
tick()
const near=cost()
assert(near.draws<33&&near.triangles<=300000,'near LOD')
assert.equal(JSON.stringify(model.strings),anchors)
const five=object('人物与几席').children
assert.deepEqual(Array.from(five,p=>p.userData.access),['boPlayer','ziListener','attendant','attendant','attendant'])
for(const person of five){
  const {x,z}=person.position
  assert(model.blocks.some(([a,b,c,d])=>a<=x&&x<=b&&c<=z&&z<=d),person.name+' collision')
}
const wire=object('七弦'),buf=wire.geometry.attributes.position
const samples=buf.count/7/6
assert(Number.isInteger(samples)&&samples>30)
function center(s,u){
  // Average five distinct vertices on the cross-section. The sixth is a seam.
  const o=(s*samples+Math.round((samples-1)*u))*6
  const v=V()
  for(let j=0;j<5;j++)v.add(V().fromBufferAttribute(buf,o+j))
  return v.multiplyScalar(.2).applyMatrix4(wire.matrixWorld).sub(root.position)
}
function pins(){
  for(let i=0;i<7;i++)for(let u=0;u<2;u++){
    const a=center(i,u)
    assert(a.distanceTo(V(...model.strings[i][u]))<1e-6,'floating string '+i)
    if(i)assert(a.z<center(i-1,u).z,'swapped strings')
  }
}
pins()
const marks=object('十三徽').geometry.attributes.position
const xs=Array.from({length:marks.count},(_,i)=>marks.getX(i)).sort((a,b)=>a-b)
const groups=[]
for(const x of xs){
  const last=groups.at(-1)
  if(!last||x-last[1]>.01)groups.push([x,x])
  else last[1]=x
}
const ratios=[1/8,1/6,.2,.25,1/3,.4,.5,.6,2/3,.75,.8,5/6,7/8]
assert.equal(groups.length,ratios.length)
const start=buf.getX(0),end=buf.getX(6*(samples-1))
for(let i=0;i<13;i++){
  const [l,r]=groups[i]
  assert(Math.abs(((l+r)*.5-end)/(start-end)-ratios[i])<.0001,'incorrect hui '+(i+1))
}
const rest=Array.from({length:7},(_,i)=>center(i,.5))
for(let i=0;i<7;i++){
  model.pluck(i,.83,.882)
  tick(.016)
  pins()
  for(let j=0;j<7;j++){
    const change=center(j,.5).distanceTo(rest[j])
    assert(i===j?change>.001:change<1e-6,'string isolation '+i+' '+j)
  }
  model.damp(i);tick()
  assert(center(i,.5).distanceTo(rest[i])<1e-6)
}
for(const k of [2,3,4,5,6,8]){
  const baseline=Array.from({length:k+1},(_,j)=>center(3,j/k)),lobe=center(3,.5/k)
  model.pluck(3,.84,.89,k);tick(.013)
  for(const [j,q] of baseline.entries())assert(center(3,j/k).distanceTo(q)<1e-6,'Moving node '+j+'/'+k)
  assert(center(3,.5/k).distanceTo(lobe)>.001,'Silent antinode '+k)
  model.damp();tick()
}
model.press(4,.5);tick()
const stop=center(4,.5),still=center(4,.26),speaking=center(4,.74)
assert(stop.y<rest[4].y-.004,'no contact with the soundboard')
model.pluck(4);tick()
assert(center(4,.5).distanceTo(stop)<1e-6)
assert(center(4,.26).distanceTo(still)<1e-6)
assert(center(4,.74).distanceTo(speaking)>.001)
model.press(4,null);tick(4)
assert(center(4,.5).distanceTo(rest[4])<1e-6)
// An attack in the recording moves the right index, without asserting a
// pitch from an amplitude envelope. A test pluck stays independent.
const audio={id:'stream',playing:true,hit:0,level:.1,tail:0}
env.window.Listening={pulse:()=>audio}
tick()
const index=object('食指'),before=index.rotation.x
audio.hit=.9
tick()
assert(index.rotation.x>before+.09)
for(let i=0;i<7;i++)assert(center(i,.5).distanceTo(rest[i])<1e-6)
model.practice()
const sleeve=object('右袂').geometry.attributes.position.array
const initial=sleeve.slice()
tick()
assert(sleeve.some((x,i)=>Math.abs(x-initial[i])>.002))
for(let i=0;i<55;i++)tick()
for(const name of ['右手取音','左手吟猱']){
  object(name).traverse(mesh=>{
    if(!mesh.isMesh)return
    const local=new T.Matrix4().copy(model.instrument.matrixWorld).invert().multiply(mesh.matrixWorld)
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++)assert(V().fromBufferAttribute(p,i).applyMatrix4(local).z<.331,name+' covers a wire')
  })
}
const folded=sleeve.slice()
model.practice(false)
for(let i=0;i<55;i++)tick()
assert(sleeve.every((x,i)=>Math.abs(x-initial[i])<1e-6),'cuff did not return')
tick(.016,2,{hand:'qin',contact:1})
assert(sleeve.every((x,i)=>Math.abs(x-folded[i])<1e-6),'direct entry should start with folded sleeves')
tick(.1,390);assert.deepEqual(cost(),far)
tick();assert.deepEqual(cost(),near)
console.log('石上知音', {far,near})
async function live(){
  const {chromium}=require('playwright')
  const browser=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu','--use-angle=metal']})
  try{
    for(const [width,height,hasTouch] of [[1440,884,false],[390,844,true]]){
      const p=await browser.newPage({viewport:{width,height},hasTouch,reducedMotion:'reduce',deviceScaleFactor:hasTouch?2:1})
      const errors=[]
      p.on('pageerror',e=>errors.push(e.message))
      p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,256))})
      await p.route('**/expanse/shan.js',async r=>{
        const response=await r.fetch()
        await r.fulfill({response,body:(await response.text()).replaceAll('world=ShanWorld(','world=window.realm=ShanWorld(')})
      })
      await p.goto((process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1')+'#shan/playBoya')
      await p.waitForSelector('.wire-modes:visible',{timeout:9000})
      await p.waitForTimeout(540)
      async function select(i,u=.74){
        const [x,y,access]=await p.evaluate(([i,u])=>{
          const z=realm.zones.find(z=>z.name==='石上知音')
          const [a,b]=z.model.strings[i]
          const q=realm.project(...a.map((v,j)=>v+u*(b[j]-v)+z.root.position.getComponent(j)))
          return [innerWidth*q.u,innerHeight*q.v,realm.pick(2*q.u-1,1-2*q.v)?.access]
        },[i,u])
        assert.equal(access,'playBoya','obscured wire '+i+' at '+width)
        if(hasTouch)await p.touchscreen.tap(x,y)
        else await p.mouse.click(x,y)
        const status=await p.locator('.wire-status').textContent()
        assert(status.startsWith('一二三四五六七'[i]+'弦'),width+' '+i+' '+status)
        return status
      }
      for(let i=0;i<7;i++)await select(i)
      await p.locator('[data-shan="finger:harmonic"]').click()
      assert.match(await select(4,.5),/七徽泛音.*220.0 Hz/)
      await p.locator('[data-shan=release]').click()
      await p.waitForFunction(()=>snapshot().state.views[0].chosen==='boPlayer')
      assert.deepEqual(errors,[])
      console.log(width+'px',hasTouch?'touch':'mouse','七弦、七徽、还琴')
      await p.close()
    }
  }finally{await browser.close()}
}
if(process.argv.includes('--live'))live().catch(error=>{console.error(error);process.exitCode=1})
