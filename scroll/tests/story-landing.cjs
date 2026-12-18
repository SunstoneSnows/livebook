// Follow the actual story controls, including the return to the selected stop.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const entry=process.env.ASTRA_URL||'http://127.0.0.1:8763/'

async function check(engine,mobile){
 const b=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await b.newPage({hasTouch:mobile,reducedMotion:'reduce',
     viewport:mobile?{width:390,height:844}:{width:1400,height:800}})
   p.setDefaultTimeout(10000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const press=selector=>p.locator(selector+':visible')[mobile?'tap':'click']()
   async function selected(story,label){
     const current=p.locator('.trail [aria-pressed="true"] b')
     await current.waitFor()
     assert.equal(await current.textContent(),label)
     assert.equal(await p.locator('.threadtabs .chosen').textContent(),story)
   }
   async function guest(label){
     await p.locator('canvas.mountains:visible,.night-image:visible').first().waitFor()
     assert.equal(await p.locator('.night-image:visible').count(),0,label+' 仍打开旧插画')
     await p.waitForURL(/#shan\/guest(?:\?|$)/)
     assert.equal(await p.evaluate(()=>snapshot().state.views[0].chosen),'guest')
   }
   for(const [path,story,label] of [['0/2','一夜千年','两船之间'],['7/1','同舟有谁','江上的听者']]){
     const url=entry+'#thread/'+path
     await p.goto(url)
     await selected(story,label)
     await press('[data-do="follow"]')
     await guest(label)
     if(path==='0/2'){
       await p.goBack()
       await selected(story,label)
       assert.equal(p.url(),url)
       await p.goForward()
       await guest(label)
     }
     await press('.shan-position [data-shan="back"]')
     await selected(story,label)
     assert.equal(p.url(),url)
   }
   await press('.followstream')
   await press('.voy-open')
   await guest('乘舟循迹')
   await press('.shan-position [data-shan="back"]')
   await p.locator('.voy-verse h1').waitFor()
   assert.equal(await p.locator('.voy-verse h1').textContent(),'江上的听者')
   assert.equal(p.url(),entry+'#voyage/7/1')
   await press('#bar [data-do="back"]')
   await selected('同舟有谁','江上的听者')
   assert.equal(p.url(),entry+'#thread/7/1')
   // The boatman requires a specific backwards-facing view on the lake.
   await press('.trail [data-index="3"]')
   await selected('同舟有谁','回身见舟子')
   await press('[data-do="follow"]')
   await p.locator('.lake-live canvas').first().waitFor()
   assert.match(await p.locator('.lake-scroll').textContent(),/舟子喃喃曰/)
   assert.deepEqual(await p.evaluate(()=>{const {bank,glance}=snapshot().state;return [bank,glance]}),[2,1])
   // If the same story was opened from a different location in the
   // live scroll, closing it must reveal that location, including its URL.
   await p.goto(entry+'#shan/rail')
   await press('[data-shan="tools"]')
   await press('.shan-tools [data-do="network"]')
   await press('.trail [data-index="2"]')
   await press('[data-do="follow"]')
   await guest('文脉')
   await press('.shan-position [data-shan="back"]')
   await selected('一夜千年','两船之间')
   await p.locator('#cover [data-do="close"]:visible').first()[mobile?'tap':'click']()
   assert.match(p.url(),/#shan\/rail(?:\?|$)/)
   assert.equal(await p.evaluate(()=>snapshot().state.views[0].chosen),'rail')
   // Explicit legacy links and retained frames still honour their verse.
   await p.goto(entry+'#work/bower?verse=2')
   await p.locator('.night-image').first().waitFor()
   if(!mobile){
     await press('#bar [data-do="save"]')
     await p.goto(entry+'#scroll')
     await press('#bar [data-do="desk"]')
     await press('[data-do="recall:0"]')
     await p.locator('.night-image').first().waitFor()
   }
   assert.equal(await p.locator('.night-verse').getAttribute('data-anchor'),'醉不成欢惨将别')
   assert.deepEqual(errors,[])
   console.log(engine.name(),p.viewportSize().width,'story, browser and voyage returns, boatman view and legacy bower OK')
 }finally{await b.close()}
}
;(async()=>{await check(chromium,false);await check(process.env.WEBKIT_PATH?webkit:chromium,true)})()
