// Start the reader on port 8763. Exercise the actual source and landscape.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
async function check(engine,phone){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 try{
   const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},hasTouch:phone,reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(10000)
   const shot=()=>page.evaluate(()=>snapshot().state)
   const press=(el,position)=>phone?el.tap({position}):el.click({position})
   const cue=key=>page.locator('article [data-cue="'+key+'"]')
   const seek=page.locator('.seek-word')
   const query=page.locator('.echo-panel input')
   const close=page.locator('.echo-panel [type=button]')
   async function trip(line,place,enter){
     const before=await shot(),key=await line.getAttribute('data-cue'),text=await line.textContent()
     await enter()
     const paper=page.locator('.shan-fragments')
     await paper.waitFor()
     const view=(await shot()).views[0]
     assert.equal(view.chosen,place)
     assert.equal(view.choice.key,key)
     assert.equal(await paper.locator('[aria-current=location]').textContent(),text)
     assert(await paper.evaluate((el,id)=>[...el.children].map(p=>p.textContent).join('\n')===(POEMS[id]||DB[id].text),view.reading))
     await press(page.locator('[data-shan=back]'))
     await line.waitFor()
     assert.deepEqual(await shot(),before)
   }
   await page.goto('http://127.0.0.1:8763/#work/tao')
   const grove=cue('忽逢桃花林')
   await grove.waitFor()
   if(!phone){
     // A saved range can cross several links and paragraph boundaries.
     const invalid=await page.evaluate(()=>{
       const host=document.createElement('div')
       return Object.keys(ShanRead.cues).filter(id=>{
         const cues=ShanRead.cues[id],text=POEMS[id]||DB[id].text
         viewObject(host,DB[id],{mark:0,span:text.length})
         const rows=[...host.querySelectorAll('article p')],links=[...host.querySelectorAll('article [data-cue]')]
         const ink=p=>[...p.querySelectorAll('mark')].map(m=>m.textContent).join('')
         return rows.map(p=>p.textContent).join('\n')!==text||rows.map(ink).join('\n')!==text||
           links.length!==cues.length||links.some((e,i)=>e.dataset.cue!==cues[i].key||e.textContent!==cues[i].words)
       })
     })
     assert.deepEqual(invalid,[])
     const box=await grove.boundingBox(),y=box.y+box.height/2
     await page.mouse.move(box.x+2,y);await page.mouse.down()
     await page.mouse.move(box.x+box.width*.8,y,{steps:10});await page.mouse.up()
     assert.equal(await page.evaluate(()=>getSelection().toString()),'忽逢桃花')
     await seek.click()
     assert.equal(await query.inputValue(),'忽逢桃花')
     await query.fill('远近。忽逢');await query.press('Enter')
     assert.equal((await page.locator('article mark').allTextContents()).join(''),'远近。忽逢')
     await close.click()
     await trip(grove,'spring',()=>grove.press('Enter'))
   }else{
     const wine=cue('便要还家，设酒杀鸡作食')
     await wine.evaluate(e=>e.scrollIntoView({block:'center'}))
     assert((await shot()).top>0)
     await trip(wine,'wine',()=>press(wine))
   }

   const mark=await page.evaluate(()=>POEMS.pipa.indexOf('江州司马青衫湿'))
   await page.goto('http://127.0.0.1:8763/#work/pipa?mark='+mark+'&span=7')
   const last=cue('座中泣下'),ink=last.locator('mark')
   assert.equal(await ink.textContent(),'江州司马青衫湿')
   await trip(last,'poet',()=>press(ink))
   await trip(last,'poet',()=>press(last,{x:7,y:9}))
   await press(seek)
   await press(ink,{x:5,y:8})
   assert.equal(await query.inputValue(),'江')
   assert.equal((await shot()).mark,mark)
   const searching=await shot()
   await press(page.locator('.echo-hit').first())
   await page.locator('.paneview').first().waitFor()
   assert.equal(await page.locator('.compact .echo-cue').count(),0)
   assert.deepEqual(await page.locator('.compact article mark').allTextContents(),['江','江'])
   await press(page.locator('#bar [data-do=back]'))
   await query.waitFor()
   assert.deepEqual(await shot(),searching)
   await press(close)
   await press(page.locator('[data-do=writing]'))
   await press(page.locator('[data-do=bigger]'))
   assert((await shot()).vert)
   await trip(last,'poet',()=>press(ink))
   assert.deepEqual(errors,[])
   console.log('Passed original text, scene, exact return, search, comparison and vertical text',engine.name(),phone?'touch':'desktop')
 }finally{await browser.close()}
}
;(async()=>{
 await check(chromium,false)
 await check(chromium,true)
 if(process.env.WEBKIT_PATH)await check(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
