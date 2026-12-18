// Normal-motion checks. Inject observers into this test page only, before
// constructing the first view. Check the same camera survives interruptions,
// all bell strikes arrive, the geometry is finite and labels stay in frame.
'use strict'
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 const errors=[]
 try{
   const p=await b.newPage({viewport:{width:1280,height:768}})
   p.setDefaultTimeout(8800)
   p.on('pageerror',e=>errors.push(e.stack))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,300))})
   await p.route('**/expanse/shan.js',async route=>{
     const src=await route.fetch()
     await route.fulfill({response:src,body:(await src.text()).replace('world=ShanWorld(can)','world=window.realm=ShanWorld(can)')})
   })
   await p.goto('http://127.0.0.1:8763/')
   const snap=()=>p.evaluate(()=>snapshot().state.views[0].at)
   const click=cmd=>p.locator('[data-shan="'+cmd+'"]:visible').first().click()
   const wait=t=>p.waitForTimeout(t)
   await p.evaluate(()=>{window.oneCanvas=realm.canvas})
   await p.waitForSelector('[data-shan="era:4"]:visible')
   assert.equal(await p.locator('[data-shan="wide"]:visible').count(),0)
   await p.waitForFunction(()=>{
     const {entire,at}=snapshot().state.views[0]
     return entire&&Math.abs(at.span-ShanCourse.whole(innerWidth,innerHeight).span)<.01
   })
   const opening=await snap()
   assert(opening.span>1500)
   assert.equal(await p.locator('.shan-dates button:visible').count(),9)
   // Looking around the landscape must not choose a period or move the eye.
   await p.mouse.move(162,366);await p.mouse.move(1030,329,{steps:13})
   await wait(700)
   assert.deepEqual(await snap(),opening)
   assert.equal(await p.evaluate(()=>snapshot().state.views[0].traceEra),false)
   assert.equal(await p.locator('.shan-pin:visible').count(),0)
   await click('era:4')
   await p.waitForFunction(()=>Math.abs(snapshot().state.views[0].at.span-ShanCourse.era(4).span)<.01)
   await p.waitForSelector('.shan-pin:visible')
   const start=await snap()
   await click('spot:he')
   await wait(690)
   const mid=await snap()
   assert(mid.span>56&&mid.span<start.span)
   await p.mouse.move(715,409);await p.mouse.down()
   // Measure the drag after pointerdown arrests the approach. Measuring
   // from a frame before the press can cancel part of the drag on a busy GPU.
   const held=await snap()
   await p.mouse.move(556,415,{steps:9});await p.mouse.up()
   await wait(720)
   const stopped=await snap()
   assert(Math.abs(stopped.x-held.x)>5&&stopped.span>58,JSON.stringify({start,mid,held,stopped}))
   await wait(800)
   assert(Math.abs(stopped.span-(await snap()).span)<.01)
   await p.keyboard.press('Escape');await wait(2400)
   assert(Math.abs((await snap()).x-start.x)<.05)
   const roof=await p.evaluate(()=>{
     const {u,v,visible}=realm.project(...ShanPlaces.lookup.he.pin)
     return {x:u*innerWidth,y:v*innerHeight,visible}
   })
   assert(roof.visible)
   await p.mouse.move(roof.x,roof.y)
   for(let i=0;i<13;i++){await p.mouse.wheel(0,-120);await wait(118)}
   await wait(760)
   const gate=await snap()
   assert(gate.span<5&&Math.abs(gate.x-60)<3,JSON.stringify(gate))
   await p.keyboard.down('w');await wait(350);await p.keyboard.up('w');await wait(320)
   assert((await snap()).z<gate.z-.2)
   console.log('Interrupted a glide, panned, returned, wheeled from the Tang view to the tower and walked.')
   await p.evaluate(()=>active.go('metal'))
   await p.waitForFunction(()=>Math.abs(snapshot().state.views[0].at.span-12.6)<.0001)
   await wait(120)
   const points=await p.evaluate(()=>{
     window.struck=[]
     const a=realm.zones.find(v=>v.name==='金石')
     return a.model.bells.map((m,i)=>{
       const [x,y,z,hz,hit]=m,screen=realm.project(x+a.x,y+a.y,z+a.z)
       m[4]=t=>{struck.push(i);hit(t)}
       return [screen.u*innerWidth,screen.v*innerHeight]
     })
   })
   assert.equal(points.length,24)
   for(let i=0;i<points.length;i++){
     await p.mouse.click(...points[i])
     assert.equal(await p.evaluate(()=>struck.at(-1)),i,'bell '+i)
   }
   assert(await p.evaluate(()=>oneCanvas===realm.canvas))
   await p.evaluate(()=>{
     for(const s of realm.zones){
       s.build()
       const at={x:s.x,z:s.z,span:8,yaw:0,pitch:0}
       const view=realm.pose(at,0,1280,768)
       s.model?.update?.(42.6,.033,true,realm.vision.camera,0,null,view)
     }
     realm.vision.scene.traverse(o=>{
        for(const [name,a] of Object.entries(o.geometry?.attributes||{})){
          if(a.array.some(v=>!Number.isFinite(v)))throw Error(o.name+' '+name)
        }
     })
   })
   console.log('One canvas, 24 bell strikes, all mesh attributes finite.')
   await p.setViewportSize({width:390,height:844})
   await click('wide');await wait(4700)
   assert.equal(await p.locator('.shan-dates button:visible').count(),9)
   assert.deepEqual(errors,[])
   console.log('All nine periods visible on the 390px foldout.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
