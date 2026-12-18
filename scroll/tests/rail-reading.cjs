// National network, a train in an imagined landscape, and the energy
// intensity of the national railway are three different points of view.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const {pathToFileURL}=require('node:url')
const url=process.argv[2]?pathToFileURL(process.argv[2]).href:process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1'

async function verify(engine,phone){
 const browser=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1300,height:760},
     hasTouch:phone,isMobile:phone,reducedMotion:'reduce',offline:url.startsWith('file:')})
   page.setDefaultTimeout(13500)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const hit=s=>page.locator(s+':visible').first()[phone?'tap':'click']()
   const body=page.locator('.shan-evidence:visible')
   const plate=i=>body.locator('[data-shan="entry:railway.'+i+'"]')
   const direct=async i=>{
     await page.goto(url+'#book/railway/'+i)
     await page.locator('.folio-go .solid:visible').waitFor()
   }
   async function at(name){
     await page.waitForFunction(name=>{
       const el=document.querySelector('[data-passage="'+name+'"]')
       if(!el)return false
       const h=el.getBoundingClientRect().top-el.parentElement.getBoundingClientRect().top
       return h>=0&&h<48
     },name)
   }
   await direct(7)
   await hit('.folio-go .solid')
   await at('energy')
   assert.equal(await body.locator('img[src]').count(),0)
   const series=body.locator('[data-passage="energy"] button')
   const years=['3.94','4.23','4.08','3.94','3.81','3.86']
   assert.deepEqual(await series.evaluateAll(bs=>bs.map(b=>b.firstChild.textContent)),years)
   for(const [i,change] of [[1,/多 0.29/],[5,/少 0.08/],[3,/和 2019 年一样/]]){
     await series.nth(i)[phone?'tap':'click']()
     assert.equal(await series.nth(i).getAttribute('aria-pressed'),'true')
     assert.match(await body.locator('output').innerText(),change)
   }
   await hit('.shan-proof [data-shan="entry:railway.7"]')
   await page.waitForSelector('.folio-load:visible')
   await page.keyboard.press('Escape')
   await body.waitFor()
   assert.equal(await series.nth(3).getAttribute('aria-pressed'),'true')

   await direct(6)
   const files=await page.evaluate(()=>[1,6,7].map(i=>BOOKS.railway[i].file))
   const opened=[]
   for(const file of files)opened.push(await importBook(page,file))
   await hit('.folio-go .solid')
   await at('network')
   for(const [index,file,note] of [[1,0,/2024 年 12 月/],[6,1,/2025 年 12 月/],
       [5,1,/运营里程达 5 万千米/],[7,2,/蓝色柱/]]){
     assert.match(await plate(index).innerText(),note)
     if(opened[file])await plate(index).locator('img[src^="blob:"]:visible').evaluate(img=>img.decode())
   }
   await at('network')
   await hit('[data-shan="witness:railWalk"]')
   await page.waitForFunction(()=>snapshot().state.views[0].chosen==='railWalk')
   await body.waitFor()
   await hit('.shan-proof [data-shan="entry:railway.7"]')
   await hit('.folio-go .solid')
   await at('energy')
   assert.deepEqual(errors,[])
   console.log(engine.name(),'rail network, year comparison, bookmark and bank OK, local PDFs',opened.filter(Boolean).length)
 }finally{await browser.close()}
}
;(async()=>{
 await verify(chromium,false)
 if(process.env.WEBKIT_PATH)await verify(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
