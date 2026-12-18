// Use the local reader. Panning, choosing an object, moving between scales
// and restoring a view all use actual input and the mounted WebGL canvas.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1'
async function check(type,mobile){
 const engine=await type.launch(type===webkit?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const issues=[]
 try{
   const width=mobile?390:1280,height=mobile?844:720
   const p=await engine.newPage({viewport:{width,height},hasTouch:mobile,reducedMotion:'reduce'})
   const state=()=>p.evaluate(()=>snapshot().state.views[0])
   const button=cmd=>p.locator('[data-shan="'+cmd+'"]:visible').first()
   const hit=(u,v)=>mobile?p.touchscreen.tap(width*u,height*v):p.mouse.click(width*u,height*v)
   const moved=async (x,n)=>p.waitForFunction(([x,n])=>{
     const {at}=snapshot().state.views[0]
     return Math.abs(at.x-x)<1&&Math.abs(at.span-n)<1
   },[x,n])
   p.on('pageerror',e=>issues.push(e.message))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))issues.push(m.text().slice(0,190))})
   p.setDefaultTimeout(9500)
   const assets=new Set()
   p.on('response',r=>{if(/assets\/shan-.*\.png$/.test(r.url())&&r.ok())assets.add(r.url())})
   await p.route('**/expanse/world.js',async route=>{
     const source=await route.fetch()
     await route.fulfill({response:source,body:await source.text()+
       '\n;window.ShanWorld=(make=>canvas=>window.landscape=make(canvas))(window.ShanWorld)'})
   })
   await p.goto(base,{waitUntil:'networkidle'})
   await p.waitForSelector('.shan-inscription:visible')
   const start=await state()
   assert.equal(start.entire,!mobile)
   assert(!start.chosen&&!start.traceEra)
   assert.equal(await p.locator('.shan-pin:visible').count(),0)
   const sample=()=>p.evaluate(()=>{
     const {canvas,vision,vessels,land}=landscape
     window.firstCanvas??=canvas
     const riders=vision.scene.getObjectByName('关外行旅')
     return {boat:vessels.fleet[4].root.position.x,
       rider:riders.geometry.getAttribute('position').getX(0),
       active:riders.visible,tiles:land.terrain.children.length,original:canvas===firstCanvas}
   })
   if(mobile)await button('wide').tap()
   await p.waitForSelector('.shan.opened:not(.distant) .shan-dates button:visible')
   assert.equal(await p.locator('.shan-dates button:visible').count(),9)
   const full=await state(),first=await sample()
   assert(full.entire&&!full.traceEra&&first.active&&first.tiles>0)
   const copy=await p.evaluate(()=>ShanWaymark.encode(snapshot().state))
   assert.match(copy,/quiet=1/)
   const muted=await p.evaluate(()=>snapshot().state.silent)
   for(const u of [.19,.5,.83])await p.mouse.move(u*width,.53*height,{steps:9})
   await p.waitForTimeout(520)
   assert.deepEqual((await state()).at,full.at)
   assert.equal(await p.evaluate(()=>snapshot().state.silent),muted)
   assert.equal(await p.locator('.shan-brush-note:visible,.shan-crest:visible,.shan.second-gaze').count(),0)
   const second=await sample()
   assert.notEqual(first.boat,second.boat)
   assert.notEqual(first.rider,second.rider)
   await p.mouse.move(.5*width,height*.53)
   await p.mouse.down()
   await p.waitForTimeout(495)
   await p.mouse.move(.74*width,height*.57,{steps:10})
   await p.mouse.up()
   await p.waitForTimeout(870)
   const pan=await state()
   assert(!pan.entire&&!pan.traceEra&&pan.at.x<full.at.x-100&&Math.abs(pan.at.span-full.at.span)<.01&&pan.at.z<full.at.z-20)
   await button('wide').click()
   await moved(full.at.x,full.at.span)
   await button('wide').click()
   await moved(pan.at.x,pan.at.span)
   await p.keyboard.press('Home')
   await moved(full.at.x,full.at.span)
   // Aiming at sand and the remote sea below it should not funnel two
   // separate settings into an identical era view.
   const [pass,shore]=await p.evaluate(()=>['desert','capes'].map(id=>{
     const q=landscape.project(...ShanPlaces.lookup[id].pin)
     return [q.u,q.v]
   }))
   await hit(...pass)
   await button('spot:desert').waitFor()
   const dry=await state()
   await p.keyboard.press('Escape')
   await moved(full.at.x,full.at.span)
   await hit(...shore)
   await p.waitForFunction(()=>snapshot().state.views[0].at.z>132)
   assert((await state()).at.z-dry.at.z>180)
   await p.keyboard.press('Escape')
   await moved(full.at.x,full.at.span)
   await button('era:4').click()
   await button('spot:he').waitFor()
   assert.equal(await button('unfold:banquet').count(),0)
   await button('spot:he').click()
   await p.waitForFunction(()=>snapshot().state.views[0].chosen==='he')
   assert((await state()).at.span<100)
   assert((await sample()).original)
   assert.equal(assets.size,0)
   await button('wide').click()
   await moved(full.at.x,full.at.span)
   assert.equal((await state()).traceEra,false)
   assert.equal((await state()).weft,null)
   await p.mouse.move(.43*width,.63*height)
   await p.waitForTimeout(500)
   assert.equal(await p.locator('.shan-brush-note:visible,.shan-crest:visible,.shan.second-gaze').count(),0)
   await button('wide').click()
   await p.waitForFunction(()=>snapshot().state.views[0].chosen==='he')
   await p.goto(base+copy)
   await p.waitForSelector('.shan-dates button:visible')
   assert(!(await state()).traceEra)
   // The reader can inspect a section in both dimensions. Holding
   // a little longer, even on a touch laptop, cannot activate a tour.
   await button('era:5').click()
   await p.waitForFunction(()=>snapshot().state.views[0].at.span<300)
   await p.waitForSelector('.shan:not(.opened)')
   // Drag the landscape. Dragging a place name is the separate “折卷” gesture.
   const paper=()=>p.evaluate(()=>{
     for(const v of [.32,.40,.54,.65])for(const u of [.37,.49,.58,.66]){
       const x=innerWidth*u,y=innerHeight*v
       if(document.elementFromPoint(x,y)?.matches('canvas.mountains,.shan-pane'))return [x,y]
     }
     throw Error('No exposed landscape')
   })
   const startPass=await state()
   const [x0,y0]=await paper()
   await p.mouse.move(x0,y0)
   await p.mouse.down()
   await p.mouse.move(x0+.13*width,y0,{steps:8})
   await p.mouse.up()
   await p.waitForTimeout(620)
   const west=await state()
   assert(west.at.x<startPass.at.x-6&&Math.abs(west.at.span-startPass.at.span)<.01)
   const [x1,y1]=await paper()
   await p.mouse.move(x1,y1)
   await p.mouse.down()
   await p.mouse.move(x1,y1+.12*height,{steps:7})
   await p.mouse.up()
   await p.waitForTimeout(620)
   const north=await state()
   assert(north.at.z<west.at.z-10&&Math.abs(north.at.span-west.at.span)<.01)
   await button('wide').click()
   await moved(full.at.x,full.at.span)
   if(!mobile){
     await button('tools').click();await button('tour').click()
     await p.mouse.move(width*.62,height*.56)
     await p.waitForFunction(()=>snapshot().state.views[0].traceEra)
     await button('tools').click();await button('tour').click()
     await p.mouse.move(width*.4,height*.42)
     await p.waitForTimeout(520)
     assert(!(await state()).traceEra)
     assert.equal(await p.locator('.shan.second-gaze').count(),0)
   }
   assert.deepEqual(issues,[])
   console.log(type.name(),width,' · opening, drag, whole, hover, return, landmarks and shared view passed')
 }finally{await engine.close()}
}
;(async()=>{
 await check(chromium,false)
 await check(chromium,true)
 if(process.env.WEBKIT_PATH)await check(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
