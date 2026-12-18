// Start serve.py on 8763. No personal PDF or network asset is needed.
'use strict'
const {chromium}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const assert=require('node:assert/strict')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const offline=base.startsWith('file:')
const guide=new URL(offline?'山河人间·教材清单.html':'progress.html',base)
guide.search='?book=all&start=bells'
const bell='#shan/metal?eye=-1080,0,12.6,0,0.152,0&read=bells'
async function verify(b){
 const errors=[]
 const p=await b.newPage({viewport:{width:1366,height:840}})
 if(offline)await p.context().setOffline(true)
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const tap=s=>p.locator(s+':visible').first().click()
 const wait=s=>p.locator(s+':visible').first().waitFor()
 await p.goto(base+'#map/bells')
 await wait('.ref-turn')
 const audit=await p.evaluate(()=>{
   const bad=[]
   for(const [a,b] of Weave.edges){
     if(!WorkRelation(a,b)||WorkRelation(a,b)!==WorkRelation(b,a))bad.push([a,b])
   }
   for(const id in DB){
     const refs=TextbookNotes.collect(id)
     if(!refs.length)bad.push(id)
     for(const b of refs){
       const owner=TextbookNotes.page(b.id,b.entry)
       if(!owner||!PrivateBooks.byFile(b.file)||!b.pdf||!b.title||!b.book||(!b.staff&&(owner.pdf!==b.pdf||owner.file!==b.file)))bad.push([id,b.entry])
       if(b.whole&&b.area)bad.push([id,'unexpected crop'])
     }
   }
   return {works:Object.keys(DB).length,lines:Weave.edges.length,bad}
 })
 assert.deepEqual(audit.bad,[])
 console.log(audit.works,'works,',audit.lines,'relationships')
 assert.match(await p.locator('.thread-end').first().innerText(),/关联课本[\s\S]*历史[\s\S]*音乐[\s\S]*美术/)
 const threads=p.locator('[data-thread]')
 const titles=new Set()
 for(const t of await threads.all()){
   await t.click()
   titles.add(await p.locator('.thread-relation').textContent())
 }
 assert.equal(titles.size,6)
 await tap('.thread-end .ref-turn')
 const art=await importBook(p,await p.evaluate(()=>BOOKS.fangsheng[4].file))
 await tap('.ref-page[data-do="page:fangsheng:4"]')
 if(art)await wait('.folio-area')
 await wait('.folio-heading')
 assert.match(await p.locator('.folio-heading').innerText(),/美术[\s\S]*编钟铭文[\s\S]*13 页/)
 await tap('#bar [data-do=back]')
 await wait('.ref-leaves .ref-page')
 assert.equal(await p.locator('[data-thread][aria-pressed=true]').getAttribute('data-thread'),'5')
 await tap('.thread-end:last-child .ref-turn')
 assert.match(await p.locator('.ref-running').innerText(),/关雎/)
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('.ref-leaves:visible').count(),0)
 await p.goto(base+'#map/anji')
 await wait('[data-cites="anji"]')
 await tap('[data-cites="anji"] .ref-turn')
 assert.equal(await p.locator('.ref-leaves .ref-page').count(),6)
 assert.match(await p.locator('.ref-leaves').innerText(),/艺术与科学/)
 await p.goto(guide.href)
 await tap('.thread-end .ref-turn')
 const link=await p.locator('.ref-page[aria-label*="五线谱"][aria-label*="48 页"]').getAttribute('href')
 assert(link.endsWith('#book/bells/staff48'))
 if(offline)assert(link.startsWith('山河人间·随身卷.html'))
 await p.goto(new URL(link,guide).href)
 await wait('.folio-heading')
 assert.match(await p.locator('.folio-heading').innerText(),/七年级上册（五线谱）[\s\S]*48 页/)
 const staff=await importBook(p,await p.evaluate(()=>BOOKS.jiahu[3].file))
 if(staff){
   await wait('.folio-print img')
   assert.equal(await p.locator('.folio-area').isVisible(),false)
   assert.equal(await p.evaluate(()=>snapshot().state.pdf),53)
   await tap('[data-do=prior]');await wait('.folio-print img')
   await tap('[data-do=prior]');await wait('.folio-print img')
   assert.match(await p.locator('.folio-heading h1').textContent(),/楚商/)
   await tap('[data-do=next]');await wait('.folio-print img')
   await tap('[data-do=next]');await wait('.folio-print img')
   assert.equal(await p.locator('.folio-area').isVisible(),false)
 }
 console.log('local PDF rendering: art',art,'music',staff)
 console.log('graph, both book margins, grade links, standalone guide and whole-page edition OK')
 await p.close()

 const m=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 m.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 if(offline)await m.context().setOffline(true)
 m.setDefaultTimeout(16000)
 await m.goto(base+bell)
 const body=m.locator('.shan-evidence:visible')
 await body.waitFor()
 const turn=m.locator('.shan-scroll .ref-turn:visible')
 const y=await body.evaluate(el=>(el.scrollTop=119,el.scrollTop))
 assert(y>0)
 await turn.tap()
 const margin=m.locator('.shan-scroll .ref-leaves:visible')
 const subjects=await margin.evaluate(box=>[...box.querySelectorAll('.ref-discipline')].filter(el=>el.getBoundingClientRect().bottom<box.getBoundingClientRect().bottom).map(el=>el.textContent))
 assert.deepEqual(subjects.slice(0,3),['历史','音乐','美术'])
 await margin.locator('[aria-label*="五线谱"][aria-label*="48 页"]').tap()
 await m.locator('.folio-heading').waitFor()
 assert.match(await m.locator('#bar .subtitle').textContent(),/七年级上册（五线谱）/)
 assert.match(await m.locator('.folio-heading').innerText(),/48 页/)
 await m.locator('#bar [data-do=back]').tap()
 await margin.waitFor()
 assert((await margin.evaluate(el=>el.scrollTop))>0)
 await turn.tap()
 await body.waitFor()
 assert(Math.abs(await body.evaluate(el=>el.scrollTop)-y)<3,'lost reading line')
 assert.deepEqual(errors,[])
 await m.close()
 console.log('touch, return to edition and reading line OK')
}
;(async()=>{
 const b=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{await verify(b)}finally{await b.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
