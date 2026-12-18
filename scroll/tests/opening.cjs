// Run against the web build. The only artificial frame gaps used here are
// for testing the quality policy, never for reporting performance.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {chromium,webkit}=require('playwright')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const make=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/expanse/quality.js'),'utf8'),{window:{}})
const quality=make()
let time=1
function feed(count,gap,active=true){
 for(let i=0;i<count;i++)quality.sample(time+=gap,active)
}
feed(120,32);feed(1,310);feed(110,17)
feed(100,90,false);feed(25,50);feed(1,900);feed(22,60)
assert.equal(quality.tier,0)
feed(32,60)
assert.equal(quality.tier,1)
feed(130,60)
assert.equal(quality.tier,2)
feed(1800,17)
assert.equal(quality.tier,0)
quality.choose('full')
feed(200,100)
assert.equal(quality.tier,0)
quality.choose('light')
feed(1200,17)
assert.equal(quality.tier,2)
quality.choose('auto')
assert.equal(quality.tier,0)
console.log('Automatic quality, cooldown, sustained recovery and manual overrides OK')

async function check(engine){
 const phone=engine===webkit
 const browser=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const options={viewport:phone?{width:390,height:844}:{width:1280,height:800},hasTouch:phone}
   const p=await browser.newPage(options),errors=[],old=[]
   p.setDefaultTimeout(12000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text().slice(0,160))})
   p.on('request',r=>{if(/assets\/pass\/(scroll\.jpg|survey\.js)/.test(r.url()))old.push(r.url())})
   const script=/\/reader-[a-f0-9]+\.js$/
   let release
   const gate=new Promise(resolve=>{release=resolve})
   await p.route(script,async r=>{await gate;await r.continue()})
   await p.goto(url,{waitUntil:'commit'})
   const intro=p.locator('#shan-opening')
   await intro.waitFor()
   const state=intro.locator('.unveil-state')
   assert(await state.isHidden(),'First show only the river, boat and title')
   await intro.locator('img.unveil-paper.ready').waitFor({timeout:4000})
   await intro.locator('img.ink-skiff.ready').waitFor({timeout:4000})
   assert.equal(await intro.locator('[data-at],[data-rain]').count(),0)
   const skiff=intro.locator('.ink-boat')
   await skiff.waitFor({timeout:4000})
   assert(!await p.locator('#world').isVisible())
   const boat=()=>skiff.evaluate(el=>{
     const hull=el.querySelector('.ink-skiff').getBoundingClientRect()
     return {x:hull.left,width:hull.width,t:el.getAnimations()[0].currentTime,
       ripple:getComputedStyle(el.querySelector('.wake path:last-child')).transform}
   })
   const a=await boat()
   await p.waitForTimeout(320)
   const b=await boat()
   const speed=(b.x-a.x)/a.width*1000/(b.t-a.t)
   assert(speed>.01&&speed<.06,'Opening drift in hull lengths per second: '+speed)
   assert.notEqual(b.ripple,a.ripple)
   assert.equal(await state.locator('.ink-wait i').count(),3)
   assert.equal(await p.locator('#first-view').count(),0)
   release()
   await intro.waitFor({state:'detached'})
   assert.equal(await p.evaluate(async()=>{
     const letters=await document.fonts.load('18px ShanMargin','远古先秦秦汉魏晋南北朝隋唐两宋元明清近现代')
     return letters.filter(font=>font.status==='loaded').length
   }),1)
   assert.deepEqual(old,[])
   const canvas=p.locator('.mountains')
   const width=()=>canvas.evaluate(el=>el.width)
   const initial=await width()
   const at=()=>p.evaluate(()=>active.snapshot().views[0].at)
   const start=await at()
   const open=()=>p.locator('[data-shan=tools]').click()
   const select=async mode=>{
     await open();await p.locator('.shan-quality select').selectOption(mode)
     await p.waitForTimeout(100)
   }
   await select('balanced')
   const medium=await width()
   assert(medium<initial)
   await select('light')
   assert(await width()<medium)
   await select('full')
   assert.equal(await width(),initial)
   assert.deepEqual(await at(),start)
   await select('auto')
   const go=key=>p.goto(url+'#shan/'+key)
   await go('tang')
   await p.waitForFunction(()=>active?.snapshot?.()?.views[0]?.at.span<350)
   await go('all')
   await p.waitForFunction(()=>active?.snapshot?.()?.views[0]?.entire)
   assert.deepEqual(old,[])
   assert.deepEqual(errors,[])
   if(!phone){
     // Make sure the reader actually samples frame times and surfaces the
     // change. Use a separate clock here, not a benchmark.
     await p.evaluate(()=>{
       const next=window.requestAnimationFrame.bind(window)
       let then=performance.now(),last=then
       window.requestAnimationFrame=fn=>next(t=>{
         if(last!==t){then+=63;last=t}
         fn(then)
       })
     })
     await p.waitForSelector('.shan[data-quality="1"]')
     assert.match(await p.locator('#toast').innerText(),/均衡/)
     await select('full')
     assert.equal(await width(),initial)
     await canvas.evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
     await p.locator('.shan-alt .retry').waitFor()
     assert.deepEqual(errors,[])
     const missing=await browser.newPage()
     await missing.addInitScript(()=>{
       const original=HTMLCanvasElement.prototype.getContext
       HTMLCanvasElement.prototype.getContext=function(name,...args){
         return /webgl/.test(name)?null:original.call(this,name,...args)
       }
     })
     await missing.goto(url)
     await missing.locator('.shan-alt .retry').waitFor({timeout:6000})
     await missing.locator('.shan-alt a').click()
     await missing.waitForFunction(()=>document.body.dataset.view==='river')
   }
   // A failed preload can remain in WebKit's memory cache on reload.
   // Block the first request in a clean context and use the offered retry.
   for(const directory of [false,true]){
     const urlToOpen=directory?new URL('progress.html?book=818068db3c20fa33&sub=语文&directory=1&start=letter&other=fuchun',url).href:url+'#shan/tang'
     // Pages injects a deferred analytics tag. A content blocker can reject
     // it before window.load, while the real reader is still only preloaded.
     const blocked=await browser.newPage(options)
     const beacon='https://static.cloudflareinsights.com/beacon.min.js'
     let rejected=false
     await blocked.route('**/*',async route=>{
       if(route.request().url()===beacon){
         rejected=true
         return route.abort('blockedbyclient')
       }
       if(!route.request().isNavigationRequest())return route.continue()
       const response=await route.fetch()
       const body=(await response.text()).replace('</body>',`<script defer src="${beacon}"></script></body>`)
       return route.fulfill({response,body})
     })
     await blocked.goto(urlToOpen)
     assert(rejected,'The analytics request must actually be blocked')
     await blocked.locator(directory?'[data-bind]':'.mountains').first().waitFor({timeout:15000})
     await blocked.locator(directory?'#guide-opening':'#shan-opening').waitFor({state:'detached'})
     await blocked.close()

     const retry=await browser.newPage(options)
     retry.setDefaultTimeout(12000)
     retry.on('pageerror',e=>errors.push(e.message))
     const files=[]
     retry.on('request',r=>{if(r.url().endsWith('.jpg'))files.push(r.url())})
     const bundle=directory?/\/guide-[a-f0-9]+\.js$/:script
     // If the pigment wash and reader both fail, fallback hills and
     // the reader retry must still be available.
     if(!directory)await retry.route('**/expanse/dawn*.webp',r=>r.abort())
     await retry.route(bundle,r=>r.abort())
     await retry.goto(urlToOpen,{waitUntil:'commit'})
     const reload=retry.locator(directory?'#guide-opening[role=alert] button':'#shan-opening[aria-busy=false] button')
     await reload.waitFor({timeout:5000})
     if(!directory){
       await retry.locator('.unveil-distance').waitFor()
       await retry.locator('.ink-boat svg>path').first().waitFor()
       assert(await retry.locator('.unveil-state').isVisible(),'Show a failure without waiting for the caption')
       assert(await retry.locator('.ink-wait').isHidden())
     }
     await retry.unroute(bundle)
     await reload.click()
     if(directory){
       await retry.locator('[data-bind]').waitFor()
       const selected=retry.locator('.shelf-books [data-volume][aria-pressed=true]')
       assert.equal(await selected.getAttribute('data-volume'),'818068db3c20fa33')
       assert.equal(await selected.locator('.spine-full').textContent(),'八年级上册')
       assert(files.every(s=>s.endsWith('/progress/range.jpg')))
       await retry.locator('[data-fold-guide]').click()
       await retry.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('thumbs/art-fuchun-')))
       assert(!files.some(s=>s.endsWith('/art/fuchun.jpg')))
     }else{
       await retry.locator('.mountains').waitFor()
       await retry.waitForFunction(()=>active.snapshot().views[0].at.span<350)
     }
     await retry.close()
     // An old tab may point to a bundle removed by a new deployment.
     // After one failed cache-busting retry, re-read HTML at the same URL.
     const stale=await browser.newPage(options)
     stale.setDefaultTimeout(12000)
     const outdated=directory?'guide-expired.js':'reader-expired.js'
     const target=new URL(urlToOpen)
     let navigations=0
     await stale.route('**/*',async route=>{
       const req=route.request()
       if(new URL(req.url()).pathname.endsWith('/'+outdated))return route.abort()
       if(req.isNavigationRequest()&&++navigations===1){
         const response=await route.fetch()
         const body=(await response.text()).replace(/(reader|guide)-[a-f0-9]{24}\.js/g,outdated)
         return route.fulfill({response,body})
       }
       return route.continue()
     })
     await stale.goto(urlToOpen,{waitUntil:'commit'})
     const recover=stale.locator(directory?'#guide-opening[role=alert] button':'#shan-opening[aria-busy=false] button')
     await Promise.all([stale.waitForRequest(r=>r.url().includes(outdated+'?retry=')),recover.click()])
     await recover.click()
     await stale.locator(directory?'[data-bind]':'.mountains').first().waitFor()
     assert.equal(navigations,2)
     assert.equal(new URL(stale.url()).hash,target.hash)
     assert.equal(new URL(stale.url()).searchParams.get('book'),target.searchParams.get('book'))
     await stale.close()
   }
   // Reading the shared index should allocate neither landscape. The
   // first visit to the scroll remains reversible through browser Back.
   const index=await browser.newPage(options)
   index.setDefaultTimeout(15000)
   index.on('pageerror',e=>errors.push(e.message))
   index.on('request',r=>{if(/assets\/pass\/(scroll\.jpg|survey\.js)/.test(r.url()))old.push(r.url())})
   await index.addInitScript(()=>{
     // A host may temporarily decline audio. Pan/zoom must remain usable.
     window.AudioContext=class{constructor(){throw Error('Audio blocked')}}
   })
   await index.goto(url+'#map/pipa')
   await index.locator('.thread-node').first().waitFor()
   assert.equal(await index.locator('.mountains,#land canvas').count(),0)
   await index.locator('#cover [data-do=close]:visible').first().click()
   await index.locator('.mountains').waitFor()
   await index.locator('#shan-opening').waitFor({state:'detached'})
   await index.locator('[data-shan="era:4"]:visible').first().click()
   await index.waitForFunction(()=>active.snapshot().views[0].at.span<350)
   await index.locator('[data-shan="sound"]').click()
   assert.match(await index.locator('#toast').innerText(),/声音/)
   await index.goto(url+'#map/pipa')
   await index.locator('.thread-node').first().waitFor()
   await index.locator('#cover [data-do=close]:visible').first().click()
   await index.waitForURL(/#shan/)
   await index.goBack()
   await index.locator('.thread-node').first().waitFor()
   assert.deepEqual(old,[])
   assert.deepEqual(errors,[])
   console.log(engine.name(),'opening, delayed download, quality, shared index, denied audio and return OK')
 }finally{await browser.close()}
}
check(chromium).then(()=>process.env.WEBKIT_PATH&&check(webkit)).catch(e=>{console.error(e);process.exitCode=1})
