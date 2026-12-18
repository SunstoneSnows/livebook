// Test the released HTML with the real reader held in flight. No substitute
// landscape or synthetic progress. Resume the original request to enter 3D.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function check(engine,phone){
 const b=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 let release
 const pause=new Promise(done=>{release=done})
 try{
   const viewport=phone?{width:390,height:844}:{width:1366,height:768}
   const p=await b.newPage({viewport,deviceScaleFactor:phone?2:1,isMobile:phone,hasTouch:phone})
   p.setDefaultTimeout(15000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.route(/\/reader-[0-9a-f]+\.js$/,async r=>{await pause;await r.continue()})
   await p.goto(url,{waitUntil:'commit'})
   const cover=p.locator('#shan-opening')
   await cover.waitFor()
   const state=cover.locator('.unveil-state')
   const checkQuiet=async()=>{
     assert(await state.isHidden())
     assert(await cover.locator('p').isHidden())
     assert.equal(await p.locator('#first-view,canvas.mountains').count(),0)
   }
   await checkQuiet()
   await p.waitForTimeout(3000)
   await checkQuiet()
   await state.waitFor({timeout:2400})
   assert.equal(await state.evaluate(el=>el.getAnimations()[0].effect.getTiming().delay),4000)
   await p.waitForFunction(()=>getComputedStyle(document.querySelector('.unveil-state')).opacity==='1')
   const ink=state.locator('.ink-wait i')
   const drops=()=>ink.evaluateAll(dots=>dots.map(d=>+getComputedStyle(d).opacity))
   const samples=[await drops()]
   assert.equal(samples[0].length,3)
   for(let i=0;i<7;i++){await p.waitForTimeout(120);samples.push(await drops())}
   for(let i=0;i<3;i++){
     const levels=samples.map(row=>row[i])
     assert(Math.max(...levels)-Math.min(...levels)>.3,'Each ink drop should move')
   }
   assert(samples.some(row=>Math.max(...row)-Math.min(...row)>.45),'Ink drops should be staggered')
   assert.equal(await state.evaluate(el=>getComputedStyle(el).opacity),'1')
   await cover.locator('p button').waitFor({timeout:6500})
   assert(await cover.locator('a').isVisible())
   assert.equal(await p.locator('#first-view,canvas.mountains').count(),0)
   release()
   await cover.waitFor({state:'detached'})
   await p.locator('canvas.mountains').waitFor()
   const {at,entire}=await p.evaluate(()=>active.snapshot().views[0])
   assert.equal(entire,!phone)
   assert(Math.abs(at.x-(phone?-176:280))<.1)
   assert(Math.abs(at.span-(phone?1960:4420*viewport.height/viewport.width))<.1)
   assert.deepEqual(errors,[])
   console.log(engine.name(),viewport.width,'quiet start, delayed ink, slow network, real first view OK')
 }finally{release();await b.close()}
}
Promise.all([check(chromium,false),check(process.env.WEBKIT_PATH?webkit:chromium,true)])
 .catch(e=>{console.error(e);process.exitCode=1})
