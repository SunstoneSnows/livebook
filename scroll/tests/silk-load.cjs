// With serve.py running, node tests/silk-load.cjs. The travelling edition
// reads embedded originals directly and is covered by tests/gusu.cjs.
'use strict'
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'

async function run(browser){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 page.setDefaultTimeout(15000)
 const errors=[],files=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{
   const file=new URL(r.url()).pathname
   if(/\/art\/(preview\/)?(suzhou|zhiyin)\.jpg$/.test(file))files.push(file)
 })
 const tap=id=>page.locator('[data-shan="'+id+'"]:visible').first().tap()
 const proof=page.locator('.shan-art.open .silk-proof')
 const original=page.locator('.shan-art.open .shan-image')
 const retry=page.locator('.silk-arrival button:visible').first()
 const shape=img=>img.evaluate(e=>[e.naturalWidth,e.naturalHeight])
 const view=()=>page.evaluate(()=>{
   const {x,y,zoom,chosen,reveal}=snapshot().state.art
   const r=document.querySelector('.shan-art.open img').getBoundingClientRect()
   return [x,y,zoom,chosen,reveal,r.left,r.top,r.width,r.height]
 })
 const start=async site=>{
   await page.goto(base+'#shan/'+site)
   await page.waitForFunction(()=>document.querySelector('.mountains')&&!document.querySelector('#shan-opening:not(.unveiled)'))
 }

 await start('gusu')
 await tap('work:suzhou');await proof.waitFor()
 assert.deepEqual(await shape(proof),[12288,351])
 await tap('leave')
 await page.waitForTimeout(1300)
 assert.equal(await page.evaluate(()=>!!snapshot().state.art),false)
 assert.deepEqual(files.map(s=>s.split('/art/').pop()),['preview/suzhou.jpg'])

 // A slow original must not freeze the navigator, interrupt comparison
 // or overwrite a different point chosen while the bytes were arriving.
 let release
 const wait=new Promise(resolve=>{release=resolve})
 await page.route('**/art/suzhou.jpg',async route=>{await wait;await route.continue()})
 await tap('work:suzhou');await proof.waitFor()
 await tap('wholeArt')
 await page.locator('.silk-original:visible').press('End')
 await tap('seek:4');await tap('wipe')
 await page.locator('.silk-arrival.refining:visible').waitFor()
 const before=await view()
 assert.deepEqual(before.slice(3,5),[4,.5])
 release()
 await original.waitFor()
 assert.deepEqual(await shape(original),[35311,1010])
 assert.deepEqual(await view(),before)
 await tap('wipe')
 await tap('wholeArt')
 await tap('leave')
 assert.equal(files.filter(f=>f.endsWith('/art/suzhou.jpg')).length,1)

 // Save-Data must not start the large request even after a user gesture.
 await page.evaluate(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true},configurable:true}))
 await page.route('**/art/zhiyin.jpg',r=>r.abort(),{times:1})
 await start('zhiyin');await proof.waitFor()
 assert.deepEqual(await shape(proof),[6144,575])
 await tap('seek:1')
 await page.waitForTimeout(1300)
 assert.equal(files.some(f=>f.endsWith('/art/zhiyin.jpg')),false)
 await retry.tap()
 await page.locator('.silk-arrival.refining.failed').waitFor()
 await tap('seek:3')
 const current=await view()
 assert.equal(current[3],3)
 await retry.tap()
 await original.waitFor()
 assert.deepEqual(await shape(original),[14980,1402])
 assert.deepEqual(await view(),current)
 await tap('leave')

 // Corrupt preview: fall back to the full scan. Even if that fails the
 // normal return and retry controls must remain reachable.
 await page.route('**/art/preview/suzhou.jpg',r=>r.fulfill({contentType:'image/jpeg',body:'broken'}))
 await page.unroute('**/art/suzhou.jpg')
 await page.route('**/art/suzhou.jpg',r=>r.abort(),{times:1})
 await page.goto(base+'?fresh#shan/suzhou')
 await page.locator('.silk-arrival.failed:not(.refining) [data-shan=leave]:visible').waitFor()
 await retry.tap()
 await original.waitFor()
 assert.deepEqual(await shape(original),[35311,1010])
 assert.equal(await page.locator('.silk-arrival').count(),0)
 assert.deepEqual(errors,[])
 console.log('原画加载通过 · 提前返回、取景与对照、高清原卷、省流量、两级失败与恢复')
}
;(async()=>{
 const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{await run(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
