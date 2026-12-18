// From the mainland bridge to the present-day bay. The three reading stops
// are different perspectives on the same place, on the same canvas.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1'
async function check(engine,mobile){
 const browser=await engine.launch(mobile?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:720},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
   page.setDefaultTimeout(14000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const hit=selector=>page.locator(selector+':visible').first()[mobile?'tap':'click']()
   const tap=cmd=>hit('[data-shan="'+cmd+'"]')
   async function arrived(name){
     await page.waitForFunction(name=>{
       const p=snapshot()?.state?.views?.[0],goal=active.snapshot(true)?.views?.[0]
       return p?.chosen===name&&Math.abs(p.at.x-goal.at.x)<.1&&Math.abs(p.at.z-goal.at.z)<.1&&Math.abs(p.at.span-goal.at.span)<.1
     },name)
   }
   await page.goto(base+'#shan/harbour')
   await page.locator('.mountains:visible').waitFor()
   await arrived('harbour')
   const canvas=await page.$('.mountains')
   await tap('work:harbourLights')
   for(const id of ['starPier','promenade','harbour']){
     await tap('witness:'+id)
     await arrived(id)
     assert.equal(await page.evaluate(()=>snapshot().state.views[0].reading),'harbourLights')
   }
   await tap('closeText')
   async function walk(to){
     const link='.shan-works [data-shan="spot:'+to+'"]'
     if(!await page.locator(link).first().isVisible())await tap('unroll')
     await hit(link)
     await arrived(to)
   }
   await walk('rail')
   assert(await page.evaluate(()=>snapshot().state.views[0].at.x<ShanPlaces.scroll.sky))
   await walk('harbour')
   assert(await page.evaluate(()=>snapshot().state.views[0].at.x>ShanPlaces.scroll.sky))
   await tap('wide')
   await page.waitForSelector('.shan-dates button:visible')
   assert(await page.evaluate(()=>{const p=snapshot().state.views[0];return p.entire&&!p.traceEra}))
   assert(await canvas.evaluate(c=>c.isConnected&&document.querySelector('.mountains')===c))
   await tap('wide')
   await arrived('harbour')
   const entries=await page.evaluate(()=>BOOKS.harbourLights.map(({site,passage,file})=>({site,passage,file})))
   const imported=new Set()
   for(const [i,{site,passage,file}] of entries.entries()){
     await tap('work:harbourLights')
     await tap('entry:harbourLights.'+i)
     await page.waitForSelector('.folio-go .solid:visible')
     const target=await page.evaluate(()=>snapshot())
     assert.equal(target.id,'harbourLights')
     assert.equal(target.entry,i)
     if(!imported.has(file)){
       assert.equal(await page.locator('.folio-print img[src]').count(),0)
       if(process.env.LOCAL_BOOKS==='1'&&await importBook(page,file,{opener:'.folio-load'}))imported.add(file)
     }
     if(imported.has(file))await page.locator('.folio-print img[src^="blob:"]:visible').evaluate(img=>img.decode())
     await hit('.folio-go .solid')
     await arrived(site||'harbour')
     if(passage){
       const section=page.locator('.shan-evidence [data-passage="'+passage+'"]')
       await section.waitFor()
       assert(await section.evaluate(el=>{
         const a=el.getBoundingClientRect(),b=el.closest('.shan-evidence').getBoundingClientRect()
         return a.top<b.bottom&&a.bottom>b.top
       }),passage+' should be on screen')
       if(passage==='together'){
         // Capture the native print request without opening an OS dialog.
         await page.evaluate(()=>{window.print=()=>{
           const roll=document.querySelector('#shan-bay-triptych')
           window.sheets=roll.querySelectorAll('svg').length
           window.photos=roll.querySelectorAll('image,img,canvas').length
           dispatchEvent(new Event('afterprint'))
         }})
         await hit('.bay-print')
         assert.deepEqual(await page.evaluate(()=>[window.sheets,window.photos,!!document.querySelector('#shan-bay-triptych')]),[3,0,false])
       }
       await tap('closeText')
     }
   }
   assert.deepEqual(errors,[])
   console.log(engine.name(),'harbour, reading stops, rail, whole roll, book entries and print OK, imported',imported.size)
 }finally{await browser.close()}
}
;(async()=>{await check(chromium,false);if(process.env.WEBKIT_PATH)await check(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
