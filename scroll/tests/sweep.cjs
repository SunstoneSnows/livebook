// One gesture begins over the landmark in the full scroll. Keep the mouse
// there as it travels towards the centre, across the change of scale.
'use strict'
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(){
 const browser=await chromium.launch({args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 try{
   const width=1280,height=720,errors=[]
   const p=await browser.newPage({viewport:{width,height}})
   p.setDefaultTimeout(9000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,180))})
   await p.route('**/expanse/world.js',async route=>{
     const src=await route.fetch()
     await route.fulfill({response:src,body:await src.text()+
       '\n;window.ShanWorld=(make=>canvas=>window.landscape=make(canvas))(window.ShanWorld)'})
   })
   await p.goto(base+'#shan/all?quiet=1',{waitUntil:'networkidle'})
   const inspect=id=>p.evaluate(id=>{
     const {chosen,at,entire}=snapshot().state.views[0],site=ShanPlaces.lookup[id]
     const pin=landscape.project(...site.pin)
     window.originalCanvas??=landscape.canvas
     return {chosen,at,entire,pin,target:site.view,original:window.originalCanvas===landscape.canvas}
   },id)
   for(const id of ['steppe','spring','desert']){
     await p.waitForFunction(()=>snapshot().state.views[0].entire&&snapshot().state.views[0].at.span>1400)
     const initial=await inspect(id)
     assert(initial.pin.visible,id+' must be visible on the scroll')
     const [x,z,span]=initial.target
     await p.mouse.move(width*initial.pin.u,height*initial.pin.v)
     let sample=initial,n=0,regional=false
     while(n<15&&sample.at.span>span*1.025){
       n++
       const previous=sample.at.span
       await p.mouse.wheel(0,-133)
       await p.waitForFunction(last=>snapshot().state.views[0].at.span<last*.99,previous,{timeout:1400})
       await p.waitForTimeout(385)
       sample=await inspect(id)
       const {pin,at}=sample
       if(process.env.VERBOSE)console.log(id,n,at.x.toFixed(1),at.z.toFixed(1),at.span.toFixed(2),pin.u.toFixed(3),pin.v.toFixed(3),sample.chosen)
       assert(!sample.chosen||sample.chosen===id,id+' switched to '+sample.chosen)
       assert(!sample.entire&&sample.original&&pin.visible,id+' lost during approach at '+at.span)
       assert(at.span<previous&&at.span>previous*.51,id+' changed scale abruptly')
       if(at.span>120&&at.span<270&&Math.hypot(at.x-x,at.z-z)<60)regional=true
     }
     assert(regional,id+' skipped the wider landscape')
     await p.waitForFunction(([id,span])=>{
       const {at,chosen}=snapshot().state.views[0]
       return chosen===id&&Math.abs(at.span-span)<.1
     },[id,span],{timeout:2100})
     const {at,pin}=await inspect(id)
     assert(Math.hypot(at.x-x,at.z-z)<.4,id+' changed destinations')
     assert(pin.visible&&Math.abs(pin.u-.5)<.17,id+' outside the near view')
     console.log(id,'·',n,'wheel movements, same canvas and landmark')
     await p.keyboard.press('Home')
     await p.waitForFunction(s=>Math.abs(snapshot().state.views[0].at.span-s)<.1,initial.at.span)
   }
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
