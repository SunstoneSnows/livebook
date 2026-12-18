'use strict'
// Run node tests/journey.cjs with the reader on 8763 and Playwright on NODE_PATH.
// WEBKIT_PATH may specify an alternate WebKit launcher.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function check(engine,width,stills=false){
 const mobile=width<500,errors=[]
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH||undefined}:{args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width,height:mobile?844:900},reducedMotion:'reduce',hasTouch:mobile})
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 if(stills)await p.addInitScript(()=>{
   const fn=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:fn.call(this,k,...args)}
 })
 const go=hash=>p.goto(base+'#'+hash)
 const ev=s=>p.evaluate(s)
 const cmd=k=>p.locator('[data-do="'+k+'"]:visible').first().click()
 const ready=()=>p.waitForSelector(stills?'.lake-still':'.lake-live canvas')
 await go('map/pipa')
 await p.waitForSelector('.weft')
 // Each additional historical appearance must link back to the same work.
 const appearances={fangshengCast:'fangsheng',dance:'banquet',sunscore:'sun',streamscore:'stream'}
 const measure=await p.evaluate(appearances=>{
   const nodes=Object.keys(Weave.lookup),ok=new Set()
   const next=document.querySelector('.thread-folio')
   for(const key of nodes){
     aux.start=key;aux.other=null;Weave.panel(document.querySelector('.bodyarea'),aux)
     for(let j=0;j<Weave.adjacent(key).length;j++){
       const other=aux.other
       const data=Weave.adjacent(key).find(([k])=>k===other)
       if(!data||document.querySelector('.evidence p').textContent!==data[1])throw Error(key)
       ok.add([key,other].sort().join('/'))
       const pictures=document.querySelectorAll('.rethread [data-thread]')
       pictures[(j+1)%pictures.length].click()
     }
   }
   for(const [key,id] of Object.entries(appearances)){
     if(Weave.lookup[key]?.id!==id||!ok.has([key,id].sort().join('/')))throw Error(key+' / '+id)
   }
   return [nodes.length,ok.size]
 },appearances)
 assert.ok(measure[0]>=38&&measure[1]>=53)
 const extra=Object.keys(appearances).length
 assert.deepEqual(measure,await p.evaluate(n=>[Object.keys(DB).length+n,LINKS.length+n],extra))
 await go('map/dance')
 await p.waitForFunction(()=>aux?.start==='dance')
 await p.click('.south');await p.waitForSelector('.art-ready')
 assert.equal(await ev('snapshot().state.full'),true)
 await cmd('back');await p.click('.reverse')
 assert.equal(await ev('aux.start'),'banquet')
 await p.click('.both');await p.waitForSelector('.paneview .art-ready')
 assert.equal(await p.locator('.art-ready').count(),2)
 await cmd('back');await p.click('#cover [data-do="network"]')
 await p.click('[data-do="net:7"]')
 await p.locator('.where').nth(3).click()
 await p.click('.followstream');await p.click('.voy-open')
 await ready()
 assert.equal(await ev('snapshot().state.glance'),1)
 await p.click('.lake-scroll');await p.waitForSelector('.words')
 assert.equal(await p.locator('mark').textContent(),'舟子喃喃曰')
 await cmd('back');await ready();assert.equal(await ev('snapshot().state.glance'),1)
 await p.click('.lake-turn');assert.equal(await ev('snapshot().state.glance'),0)
 await p.click('[data-bank="4"]');await p.click('.lake-turn')
 assert.equal(await ev('snapshot().state.glance'),1)
 await cmd('save');await cmd('desk');await cmd('recall:0');await ready()
 assert.equal(await ev('snapshot().state.glance'),1)
 await p.click('[data-bank="1"]')
 await p.locator('.lake-stage input').fill('1.72')
 const area=await p.locator('.lake-window').boundingBox()
 await p.mouse.move(width*.6,area.y+area.height*.57)
 await p.mouse.down();await p.mouse.move(width*.31,area.y+area.height*.65,{steps:4});await p.mouse.up()
 await p.mouse.wheel(0,-250)
 await p.waitForFunction(()=>snapshot().state.focal>1)
 const state=await ev('snapshot().state')
 assert.ok(state.yaw>.32&&state.pitch>0)
 await go((await ev('placeURL()')).split('#')[1]);await ready()
 await p.waitForFunction(()=>Math.abs(snapshot().state.bank-1.72)<.001)
 assert.ok(Math.abs((await ev('snapshot().state.yaw'))-state.yaw)<.001)
 await go('book/snow/0')
 await p.waitForSelector('.folio-load:visible')
 assert.equal(await p.locator('.folio-print img[src]').count(),0)
 const imported=await importBook(p,await ev('BOOKS.snow[0].file'),{opener:'.folio-load'})
 const sheet=async()=>{
   if(imported)await p.locator('.folio-print img[src^="blob:"]:visible').evaluate(img=>img.decode())
   else{
     await p.waitForSelector('.folio-load:visible')
     assert.equal(await p.locator('.folio-print img[src]').count(),0)
   }
 }
 await sheet()
 await p.click('.folio-other');await ready()
 assert.equal(await ev('snapshot().state.bank'),0)
 await cmd('back');await sheet()
 await go('work/snow')
 await p.click('.seek-word')
 await p.locator('.echo-panel input').fill('独')
 await p.keyboard.press('Enter')
 // The shared library can grow. Account for each appearance except
 // the one occurrence selected in the source by the reader.
 const references=await ev("Object.values(DB).filter(o=>o.kind==='文').reduce((n,o)=>n+(POEMS[o.id]||o.text).split('独').length-1,0)-1")
 assert.ok(references>=4)
 assert.equal(await p.locator('.echo-hit').count(),references)
 const link=await ev('placeURL()')
 await p.locator('.echo-hit').filter({hasText:'竹里馆'}).click()
 assert.deepEqual(await p.locator('.paneview mark').allTextContents(),['独','独'])
 await cmd('back');await p.waitForSelector('.echo-results')
 await p.goto(link);await p.waitForSelector('.echo-hit')
 assert.equal(await p.locator('.echo-panel input').inputValue(),'独')
 await cmd('save');await cmd('desk')
 assert.equal(await p.locator('.wordcrop span').first().textContent(),'「独」')
 await go('lens/bridges')
 await p.waitForSelector('.optic-load[hidden]',{state:'attached'})
 for(const mode of ['gray','edge','wipe','swap','lens','color'])await p.click('[data-optic="'+mode+'"]')
 assert.equal(await p.locator('.optic-no-read').count(),0)
 assert.deepEqual(errors,[])
 console.log(engine.name(),width,stills?'stills':'3D','PASS',measure[1],'map links, 2 views of the banquet, cross-era voyage, lake, textbook, desk, quote and optics')
 }finally{await browser.close()}
}
;(async()=>{
 await check(chromium,1440)
 await check(chromium,390,true)
 if(process.env.WEBKIT_PATH||process.env.TEST_WEBKIT)await check(webkit,390,true)
})().catch(e=>{console.error(e);process.exitCode=1})
