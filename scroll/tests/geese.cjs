// Run node scroll/tests/geese.cjs. --live adds a verse-to-flight trip
// on port 8763 in Chromium and WebKit (touch).
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const env=vm.createContext({})
env.window=env
for(const file of ['src/vendor/lake-three.js','src/expanse/border.js','src/expanse/land.js','src/expanse/geese.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),env,{filename:file})
}
const {THREE:T,ShanLand,ShanGeese}=env
const scene=new T.Scene(),land=ShanLand(T,new T.Scene(),{})
const model=ShanGeese(T,scene,land),obj=scene.getObjectByName('归雁')
const pos=obj.geometry.attributes.position
assert.equal(scene.children.length,1)
assert.equal(pos.count%7,0)
assert.equal(pos.count,obj.geometry.attributes.color.count)
assert(obj.geometry.index.array.every(k=>k<pos.count))
assert(obj.geometry.index.count/3<5000)
assert(obj.userData.noTouch&&!obj.castShadow)
const close={span:26,x:-736,z:-88},open={span:2438,x:20,z:15}
function visible(t,view){
 model.update(t,view)
 if(obj.visible){
   assert(obj.position.toArray().every(Number.isFinite))
   assert(pos.array.every(Number.isFinite))
   const bound=obj.geometry.boundingSphere
   for(let j=0;j<pos.count;j+=67){
     const point=new T.Vector3().fromBufferAttribute(pos,j)
     assert(bound.containsPoint(point),'Cull radius')
     const {x,y,z}=point.add(obj.position)
     assert(y>land.height(x,z),'Intersected terrain')
     if(x>-788&&x<-683&&z>-105&&z<-84)assert(y>20,'Touched a roof')
   }
 }
 return obj.visible
}
// No time or phase is consumed by a second fold or a reverse-order draw.
assert(visible(3.4,close))
const before=pos.array.slice(),first=obj.position.clone()
assert(visible(3.4,open))
assert(pos.array.some((v,i)=>Math.abs(v-before[i])>10))
assert(visible(3.4,close))
assert.deepEqual(pos.array,before)
assert(obj.position.equals(first))
const span=pos.count/7
// The moving outer wing is measured relative to the body itself.
let large=-Infinity,small=Infinity
for(let k=0;k<180;k++){
 assert(visible(k/45,close))
 const box=new T.Box3()
 for(let j=0;j<span;j++)box.expandByPoint(new T.Vector3().fromBufferAttribute(pos,j))
 const h=box.max.y-box.min.y
 large=Math.max(h,large);small=Math.min(h,small)
}
assert(large-small>.19,'No wing articulation')
for(let k=0;k<149;k++)for(const span of [26,440,1090,2380,3650]){
 visible(k*.5,{...close,span})
}
assert(!visible(2,{...close,span:2}))
assert(!visible(2,{...close,night:1}))
assert(!visible(2,{...close,piece:{kind:'nut'}}))
model.call(31)
assert(visible(34.5,close))
assert(Math.abs(obj.position.x+736)<3)
const same=pos.array.slice()
model.call(34.5)
assert(visible(34.5,close))
assert.deepEqual(pos.array,same)
// A fold can point to the older caravan and the Tang road at once.
const tang={x:41,z:-210,span:16,border:1}
assert(visible(34.5,tang))
assert(Math.abs(obj.position.x-45)<3 && Math.abs(obj.position.z+232)<2)
assert(visible(34.5,close))
assert.deepEqual(pos.array,same)
console.log('七雁',pos.count,'vertices,',obj.geometry.index.count/3,'triangles, one mesh. Wings, terrain, passage and fold consistency OK.')

async function live(engine,touch){
 const viewport=touch?{width:390,height:844}:{width:1280,height:800}
 const browser=await engine.launch(touch?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 try{
   const p=await browser.newPage({viewport,hasTouch:touch,reducedMotion:touch?'reduce':'no-preference'})
   p.setDefaultTimeout(17000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
   await p.route('**/expanse/shan.js',async route=>{
     const response=await route.fetch()
     const body=(await response.text()).replace('world=ShanWorld(can)','world=window.realm=ShanWorld(can)')
     await route.fulfill({response,body})
   })
   const go=async selector=>{
     const b=p.locator(selector+':visible').first()
     if(touch)await b.tap()
     else await b.click()
   }
   await p.goto((process.env.ASTRA_URL||'http://127.0.0.1:8763/')+'#shan/border')
   await p.waitForSelector('.mountains')
   await p.evaluate(()=>{
     const m=realm.geese,update=m.update,call=m.call
     m.call=t=>{window.called=t;call(t)}
     m.update=(t,v)=>{
       update(t,v)
       const o=realm.vision.scene.getObjectByName('归雁')
       if(!o.visible||window.called==null)return
       const {u,v:y,visible}=realm.project(...o.position.toArray())
       if(visible&&u>.4&&u<.63&&y>.1&&y<.45)window.flew=true
     }
   })
   if(!await p.locator('[data-shan="work:frontier"]:visible').count())await go('[data-shan=unroll]')
   await go('[data-shan="work:frontier"]')
   await go('[data-cue^="征蓬"]')
   await p.waitForFunction(()=>window.flew)
   const selected=await p.evaluate(()=>snapshot().state.views[0].choice)
   assert.equal(selected.key,'征蓬出汉塞，归雁入胡天')
   assert.equal(selected.place,'sandRoad')
   assert.deepEqual(errors,[])
   console.log(engine.name(),viewport,'《使至塞上》 → 归雁 OK')
 }finally{await browser.close()}
}
if(process.argv.includes('--live')){
 const {chromium,webkit}=require('playwright')
 live(chromium,false).then(()=>live(webkit,true)).catch(e=>{console.error(e);process.exitCode=1})
}
