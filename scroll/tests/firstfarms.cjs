// Six independent comparisons. A pupil can bring the school's own edition
// or work entirely from the original drawings and accompanying evidence.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1'
async function run(engine,phone){
 const browser=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:720},isMobile:phone,hasTouch:phone,reducedMotion:'reduce'})
   p.setDefaultTimeout(16000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const see=s=>p.locator(s+':visible').first()
   const tap=s=>see(s)[phone?'tap':'click']()
   const go=cmd=>tap('[data-shan="'+cmd+'"]')
   const at=key=>p.waitForFunction(key=>document.querySelector('.shan-evidence[data-farm-leaf]')?.dataset.farmLeaf===key,key)
   const picture=see('.ff-picture')
   await p.goto(base+'#shan/hearth?eye=-1455,13,32,-0.36,-0.04,0&read=banpo')
   await at('houses')
   await p.locator('.shan-loading:visible').waitFor({state:'hidden'})
   assert.equal(await p.locator('.shan-evidence img[src]').count(),0)
   for(const [id,answer] of Object.entries({houses:'干栏式',grain:'炭化粟粒',pottery:'重复',graves:'贫富分化',spread:'九百年',bones:'刃缘'})){
     await tap('[data-farm="'+id+'"]')
     await at(id)
     assert.equal(await picture.getAttribute('aria-pressed'),'false')
     await tap('.ff-picture')
     await at(id+'+')
     assert((await see('.ff-leaves figcaption').innerText()).includes(answer),id)
     assert(await see('.ff-leaves').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
     if(id==='pottery'){
       const {x,y,width,height}=await picture.boundingBox()
       await p.mouse.move(x+width*.31,y+height*.32)
       await p.mouse.down()
       await p.mouse.move(x+width*.57,y+height*.32,{steps:6})
       await p.mouse.up()
       assert(Number(await see('.ff-cut').getAttribute('data-offset'))>40)
       await at('pottery+')
     }
   }
   await go('witness:boneFlute')
   await p.waitForFunction(()=>snapshot().state.views[0].chosen==='boneFlute')
   await p.keyboard.press('Escape')
   await at('bones+')
   await go('closeText')
   await go('work:banpo')
   await at('bones+')
   for(const [i,key] of [[4,'grain'],[5,'spread'],[6,'houses'],[7,'graves'],[1,'pottery'],[0,'houses']]){
     await p.goto(base+'#book/banpo/'+i)
     await tap('.folio-go .solid')
     await at(key)
   }
   await tap('[data-farm="graves"]')
   await tap('.ff-picture')
   await go('entry:banpo.7')
   await see('.folio-load').waitFor()
   const file=await p.evaluate(()=>BOOKS.banpo[7].file)
   const imported=await importBook(p,file,{opener:'.folio-load'})
   if(imported)await see('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
   await p.keyboard.press('Escape')
   await at('graves+')
   await p.goto(base+'#book/jiahu/4')
   await tap('.folio-go .solid')
   await go('work:jiahu');await tap('.ff-bridge')
   await p.waitForFunction(()=>snapshot().state.views[0].chosen==='hearth')
   assert.deepEqual(errors,[])
   console.log(engine.name(),'six evidence comparisons, repeat, six chapter pages, reading restore and Jiahu, PDF',imported)
 }finally{await browser.close()}
}
;(async()=>{await run(chromium,false);if(process.env.WEBKIT_PATH)await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
