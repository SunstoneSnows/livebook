// node tools/portable.cjs && node tests/portable.cjs
// A file URL, no server, no network. WEBKIT_PATH adds a portrait touch check.
// ASTRA_BOOKS may point to a personal 课本 folder to exercise real imports.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const src=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../tools/previews/山河人间·随身卷.html'))).href
const library=process.env.ASTRA_BOOKS||path.join(__dirname,'../../../教材库/课本')
async function check(engine,mobile){
 const b=await engine.launch(mobile?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const issues=[]
 try{
   const page=await b.newPage({hasTouch:mobile,viewport:mobile?{width:390,height:844}:{width:1280,height:800},reducedMotion:'reduce',offline:true})
   page.setDefaultTimeout(9000)
   page.on('pageerror',e=>issues.push(e.message))
   // Keep external requests blocked (and counted below) even across renderer swaps.
   await page.route(/^https?:/,route=>route.abort('internetdisconnected'))
   page.on('request',r=>{if(/^https?:/.test(r.url())||r.url().startsWith('file:')&&r.url().split('#')[0]!==src)issues.push(r.url().slice(0,120))})
   page.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))issues.push(m.text().slice(0,170))})
   const visible=css=>page.locator(css+':visible').first()
   const press=css=>visible(css)[mobile?'tap':'click']()
   const hit=id=>press('[data-shan="'+id+'"]')
   const go=id=>page.goto(src+'#shan/'+id)
   await page.goto(src)
   // Chromium can reset the navigator flag on the first navigation from
   // about:blank to file: while the context is still offline. Reapply the
   // browser setting to the file renderer, with the network guard still on.
   if(await page.evaluate(()=>navigator.onLine)){
     await page.context().setOffline(false)
     await page.context().setOffline(true)
   }
   assert.equal(await page.evaluate(()=>navigator.onLine),false)
   const {width,height}=page.viewportSize(),cropped=width/height<1.1
   await visible(cropped?'[data-shan="wide"]':'.shan-dates button').waitFor()
   assert.equal(await page.evaluate(()=>snapshot().state.views[0].entire),!cropped)
   assert.equal(await visible('[data-shan="wide"]').count(),Number(cropped))
   if(cropped)await hit('wide')
   // Wait for the entire view's projection before counting.
   const periods=await page.evaluate(()=>ShanPlaces.eras.length)
   await page.locator('.shan-dates button:visible').nth(periods-1).waitFor()
   assert.equal(await page.evaluate(()=>snapshot().state.views[0].entire),true)
   assert.equal(await page.locator('.shan-dates button:visible').count(),periods)
   await go('qingming')
   await page.waitForFunction(()=>snapshot().state.art?.id==='qingming')
   await hit('seek:1')
   await hit('detail:1')
   await page.waitForFunction(()=>snapshot().state.views[0].chosen==='market')
   await go('tarn')
   await hit('verse:sanxia')
   await press('[data-cue^="至于夏水"]')
   await page.waitForFunction(()=>snapshot().state.views[0].at.rise===1)
   await go('steppe?fold=spring')
   await page.waitForFunction(()=>snapshot().state.views[1]?.chosen==='spring')
   await go('steppe')
   await hit('verse:chile')
   await press('[data-cue="风吹草低见牛羊"]')
   await page.waitForFunction(()=>snapshot().state.views[0].chosen==='herd')
   for(const [place,work,key] of [['inn','fall','夕阳西下，断肠人在天涯'],['snowfall','snow','天与云与山与水，上下一白']]){
     await go(place)
     await hit('verse:'+work)
     await press('[data-cue="'+key+'"]')
     await page.waitForFunction(([id,k])=>{
       const v=snapshot().state.views[0]
       return v.choice?.key===k&&Math.abs(v.at.span-ShanPlaces.lookup[id].glances[k][2])<.001
     },[place,key])
     await hit('closeText')
     assert.match(await visible('.shan-verse').textContent(),new RegExp(key.split('，')[0]))
   }
   await go('zhao')
   await hit('flood')
   await page.waitForFunction(()=>snapshot().state.views[0].at.highWater===1)
   await hit('spot:zhaoDeck')
   await hit('spot:zhaoArch')
   await hit('work:anji')
   assert.equal(await visible('.shan-evidence').locator('img[src],img:visible').count(),0)
   assert.match(await visible('.shan-evidence').textContent(),/二十八道拱圈/)
   await hit('entry:anji.5')
   assert.match(await visible('.folio-source').textContent(),/教材第 108 页/)
   await go('commute')
   await hit('work:railway')
   assert.equal(await visible('.shan-evidence').locator('img[src],img:visible,.shan-aperture:visible').count(),0)
   assert.match(await visible('.shan-evidence').textContent(),/风景写生取景示意图/)
   await hit('entry:railway.4')
   assert.match(await visible('.folio-source').textContent(),/教材第 39 页/)
   await press('.folio-go .folio-other')
   await page.waitForFunction(()=>snapshot().state?.views?.[0]?.chosen==='commute')
   await go('playPipa')
   await hit('pluck:2')
   await go('guest')
   await hit('verse:pipa')
   assert.match(await visible('.shan-fragments').textContent(),/同是天涯沦落人/)
   await page.goto(src+'#book/moon/1')
   const note=await visible('.folio-missing').textContent()
   assert.match(note,/本机.*不会上传/)
   assert.doesNotMatch(note,/undefined|NaN/)
   assert.match(await visible('.folio-source').textContent(),/教材第 14 页.*PDF 19/)
   const index=visible('#folio-chapters')
   const sibling=await index.evaluate(el=>[...el.options].find(o=>o.value&&!o.selected)?.value)
   assert(sibling)
   await index.selectOption(sibling)
   assert.equal(await index.inputValue(),sibling)
   const [,owner,entry]=sibling.split('|')
   const label=await page.evaluate(([id,i])=>BOOKS[id][i].title,[owner,entry])
   assert.equal(await visible('.folio-heading h1').textContent(),label)
   // Every location should offer both the local file picker and a usable
   // work in the scroll, even in a fresh profile without any textbooks.
   const items=await page.evaluate(()=>Object.entries(BOOKS).flatMap(([id,list])=>
     list.map((b,i)=>({hash:'#book/'+id+'/'+i,title:b.title,n:b.page,key:[b.pdf,id,i].join('|'),
       next:b.alternate?.[1]==='page'?b.alternate[2]:null}))))
   for(const {hash,title,n,key,next} of items){
     await page.goto(src+hash)
     await page.waitForFunction(key=>document.querySelector('#folio-chapters')?.value===key&&
       document.querySelector('.folio-load')?.offsetWidth,key)
     const ok=await page.evaluate(([t,n])=>{
       const load=document.querySelector('.folio-load')
       const sheet=load.closest('.sheet'),s=sheet.getBoundingClientRect(),r=load.getBoundingClientRect()
       return document.querySelector('.folio-heading h1').textContent===t&&
         document.querySelector('.folio-source').textContent.includes('教材第 '+n+' 页')&&
         !document.querySelector('.folio-print img[src]')&&
         r.top>=s.top-1&&r.bottom<=s.bottom+1&&sheet.scrollWidth<=sheet.clientWidth+1&&
         [...document.querySelectorAll('.folio-go button')].some(el=>el.offsetWidth&&!el.disabled)
     },[title,n])
     assert.ok(ok,hash+' '+title)
     if(next){
       await press('.folio-other')
       assert.equal(await page.evaluate(()=>snapshot().state.pdf),next)
     }
   }
   console.log(items.length,'offline references')
   // Use only a reader-selected file. Missing private fixtures do not block
   // the standalone checks. No page image or PDF goes into this repository.
   await page.goto(src+'#book/moon/1')
   await visible('.folio-load').waitFor()
   const numbered=await page.evaluate(()=>BOOKS.moon[1].file)
   let imported=0
   for(const version of ['简谱','五线谱']){
     const staff=version==='五线谱'
     if(staff)await page.locator('.folio-editions button',{hasText:version})[mobile?'tap':'click']()
     const file=path.join(library,numbered.replace('简谱',version))
     if(!fs.existsSync(file))continue
     await press('.folio-load')
     const picker=page.locator('.paper-picker')
     assert.equal(await picker.locator('.paper-save').isVisible(),false)
     await picker.locator('.paper-file').setInputFiles(file)
     await picker.locator('.paper-accept:enabled').waitFor({timeout:20000})
     assert.match(await picker.locator('.paper-message').textContent(),/已识别/)
     assert(!await picker.locator('.paper-check').isVisible())
     await press('.paper-accept')
     const image=visible('.folio-print img')
     await image.waitFor({timeout:20000})
     assert(await image.evaluate(img=>img.src.startsWith('blob:')&&img.naturalWidth>500))
     assert.match(await visible('.folio-source').textContent(),/教材第 14 页.*PDF 19/)
     assert.equal(await visible('.folio-area').count(),Number(!staff))
     if(staff){
       assert.doesNotMatch(await visible('.folio-heading').textContent(),/简谱|合成|听例|放大古曲谱例/)
       assert.match(await visible('.folio-heading').textContent(),/五线谱/)
     }else{
       await press('.folio-go .solid')
       assert(await page.evaluate(()=>snapshot().state.scale>1))
       // An otherwise valid PDF with a new hash needs manual alignment.
       // Change only an in-memory copy. Never reuse the earlier zoom or crop.
       await press('.folio-change')
       await picker.locator('.paper-file').setInputFiles({
         name:'unregistered.pdf',mimeType:'application/pdf',
         buffer:Buffer.concat([fs.readFileSync(file),Buffer.from('\n% edition check\n')])
       })
       await picker.locator('.paper-accept:enabled').waitFor({timeout:20000})
       assert(await picker.locator('.paper-check canvas').isVisible())
       assert.equal(await picker.locator('.paper-check input').inputValue(),'19')
       await press('.paper-accept')
       await visible('.folio-realign').waitFor()
       assert.equal(await visible('.folio-area').count(),0)
       assert.equal(await page.evaluate(()=>snapshot().state.scale),1)
       assert.doesNotMatch(await visible('.folio-heading').textContent(),/合成|听例|放大古曲谱例/)
     }
     imported++
   }
   console.log(engine.name(),imported,'local music editions verified',imported<2?'(missing fixtures skipped)':'')
   // Include the fallback river and the legacy artwork. Two different
   // pictures in the package have the same basename, scroll.jpg.
   if(!mobile){
     for(const [hash,css] of [['river','.jiang-sign'],['work/lake','.lake-live canvas'],
        ['work/bower','.night-image'],['walk/3','.pass-relief'],['shan/all','.shan-dates button']]){
       await page.goto(src+'#'+hash)
       await page.locator(css).first().waitFor({state:hash==='walk/3'?'attached':'visible'})
       await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
     }
   }
   assert.deepEqual(issues,[])
   console.log(engine.name(),mobile?'portrait':'landscape','offline,',periods,'periods, bridge, text, water level, pipa, book reference OK')
 }finally{if(issues.length)console.error(issues);await b.close()}
}
;(async()=>{await check(chromium,false);if(process.env.WEBKIT_PATH)await check(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
