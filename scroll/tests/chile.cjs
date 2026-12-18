// node tests/chile.cjs [tools/previews/山河人间·随身卷.html]
// A fresh profile starts without a book. Only the reader's picker may attach a PDF.
'use strict'
const assert=require('node:assert/strict')
const {importBook}=require('./book-fixture.cjs')
const {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright')
const offline=!!process.argv[2]
const base=offline?pathToFileURL(process.argv[2]).href:process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const poem=['敕勒川，阴山下，','天似穹庐，笼盖四野。','天苍苍，野茫茫，','风吹草低见牛羊。']
const sites=['steppe','windGrass','steppe','herd']
async function check(engine,mobile){
 const b=await engine.launch(mobile?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const issues=[]
 try{
   const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},hasTouch:mobile,offline,reducedMotion:'reduce'})
   p.on('request',r=>{
     if(/^\/(page|pdf)\//.test(new URL(r.url()).pathname)||
       offline&&/^(https?|file):/.test(r.url())&&r.url().split('#')[0]!==base)issues.push(r.url())
   })
   p.setDefaultTimeout(12000)
   p.on('pageerror',e=>issues.push(e.stack))
   p.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())})
   const show=s=>p.locator(s+':visible').first()
   const press=s=>show(s)[mobile?'tap':'click']()
   const hit=id=>press('[data-shan="'+id+'"]')
   const line=i=>'[data-cue="'+poem[i].slice(0,-1)+'"]'
   const views=()=>p.evaluate(()=>snapshot().state.views)
   async function verify(i){
     await p.waitForFunction(([id,words])=>{
       const view=snapshot().state.views?.[0]
       const choice=document.querySelector('[data-work="chile"] [aria-current="location"]')
       return view?.chosen===id&&view.reading==='chile'&&choice?.textContent===words
     },[sites[i],poem[i]])
     const lines=await show('[data-work="chile"] .shan-fragments').evaluate(el=>[...el.children].map(row=>row.textContent))
     assert.deepEqual(lines,poem)
   }
   const imported=new Map()
   async function source(n){
     await p.goto(base+'#book/chile/'+n)
     await show('.folio-go .solid').waitFor()
     const file=await p.evaluate(n=>BOOKS.chile[n].file,n)
     if(!imported.has(file)){
       await show('.folio-load').waitFor()
       assert.equal(await p.locator('.folio-print img[src]').count(),0)
       imported.set(file,await importBook(p,file,{opener:'.folio-load'}))
       if(!imported.get(file))console.log('SKIP 原页图像 · 缺少',file)
     }
     if(imported.get(file)){
       assert(await show('.folio-print img').evaluate(async img=>{
         await img.decode()
         return img.src.startsWith('blob:')&&img.naturalWidth>800
       }))
     }else await show('.folio-load').waitFor()
     const meta=await show('.folio-source').textContent()
     assert(meta.includes((82+n)+' 页')&&meta.includes('PDF '+(87+n)),meta)
     if(!n)assert.match(await show('.folio-heading').textContent(),/北朝民歌.*xiàn/)
     await press('.folio-go .solid')
     await verify(n?3:0)
   }
   await source(0)
   await hit('thread:snowPeaks')
   await show('[data-shan="verse:riverSnow"]').waitFor()
   assert.equal((await views())[1].chosen,'cold')
   await source(1)
   await hit('thread:lotusVoice')
   await show('[data-shan="verse:lotusTune"]').waitFor()
   assert.equal((await views())[1].chosen,'lotusSong')
   await p.goto(base+'#shan/steppe')
   await hit('verse:chile')
   await verify(0)
   for(const i of [1,2,3,0,1]){
     await press(line(i))
     await verify(i)
   }
   await hit('thread:bluePeak')
   await show('.shan-art.open img').evaluate(img=>img.decode())
   assert.equal(await show('.silk-trace [aria-current="location"]').textContent(),'主峰')
   await hit('leave')
   await verify(1)
   await hit('tools');await hit('tour')
   assert.equal(await p.locator('[data-shan="tour"]').getAttribute('aria-pressed'),'true')
   for(const [i,theme] of [[1,'horizon'],[3,'emerge']]){
     await press(line(i))
     await verify(i)
     await hit('wide')
     await show('[data-shan="echo:3"]').waitFor()
     assert.equal((await views())[0].weft,theme)
     await hit('wide')
     await verify(i)
   }
   assert.deepEqual(issues,[])
   console.log(engine.name(),'textbook pp. 82–83, four lines, two paired scenes, painting and two return paths OK')
 }finally{await b.close()}
}
;(async()=>{
 await check(chromium,false)
 if(process.env.WEBKIT_PATH)await check(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
