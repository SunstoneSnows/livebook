// Play the real camera timeline. Start the local server before this test.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const root='http://127.0.0.1:8763/'
async function move(engine,phone=false){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH||undefined}:{args:['--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},hasTouch:phone,reducedMotion:'no-preference'})
   page.setDefaultTimeout(23000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   await page.goto(root+'#walk/3')
   await page.waitForFunction(()=>Atlas.depth>.78)
   const play=page.locator('.follow-path')
   await play.click()
   await page.waitForTimeout(850)
   const q=await page.evaluate(()=>Atlas.depth)
   await page.waitForTimeout(400)
   assert.equal(await page.evaluate(()=>Atlas.depth),q)
   assert.ok(q>.75&&q<2.5)
   await play.click()
   await page.waitForFunction(()=>route.id==='pipa')
   assert.equal(await page.locator('article mark').first().textContent(),'转轴拨弦三两声')
   await page.locator('#bar [data-do="back"]').click()
   await page.waitForFunction(()=>route.type==='world'&&Atlas.depth===3)
   console.log(engine.name(),phone?'portrait':'desktop','· pause, resume, enter original line, return to musician')
   await page.mouse.move(phone?89:410,300)
   await page.mouse.down()
   await page.mouse.move(phone?160:475,299,{steps:6})
   await page.mouse.up()
   const portrait=await page.evaluate(()=>Atlas.snapshot().u)
   assert.ok(Math.abs(portrait)>.012)
   await page.locator('[data-depth="4"]').click()
   await page.waitForFunction(()=>route.id==='pipa')
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>route.type==='world'&&Atlas.depth===3)
   assert.ok(Math.abs(await page.evaluate(()=>Atlas.snapshot().u)-portrait)<.0001)
   console.log(engine.name(),'· exact return after dragging the portrait')
   if(!phone){
     await page.goto(root+'#scroll')
     await page.waitForFunction(()=>Atlas.depth===0)
     const far=page.locator('.far[data-do="era:4"]')
     const b=await far.boundingBox()
     assert.ok(b)
     await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
     for(let i=0;i<22;i++){
       if(await page.evaluate(()=>route.type!=='world'))break
       await page.mouse.wheel(0,-130);await page.waitForTimeout(95)
     }
     await page.waitForFunction(()=>route.id==='qingming')
     console.log(engine.name(),'· wheel from the scroll to the original painting')
   }
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
;(async()=>{
 await move(chromium)
 if(process.env.TEST_WEBKIT)await move(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
