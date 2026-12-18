// The current page, the chosen passage and the location reached all survive
// a round trip. Interact with the book's real controls, not a route mock.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function check(engine,width,height){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 const errors=[]
 try{
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'})
   page.on('pageerror',e=>errors.push(e.stack))
   page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
   page.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_OPERATION'))errors.push(m.text().slice(0,200))})
   page.setDefaultTimeout(13000)
   const next=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   const loc=selector=>page.locator(selector+':visible').first()
   const touch=async sel=>{await loc(sel).tap();await next()}
   const shot=()=>page.evaluate(()=>snapshot())
   const key=cmd=>'[data-shan="'+cmd+'"]'
   let imported=false
   const empty=async()=>{
     await loc('.folio-load').waitFor()
     assert.equal(await page.locator('.folio-print img[src]').count(),0)
   }
   const loaded=async()=>{
     if(imported)await loc('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
     else await empty()
     await next()
   }
   const viaBook=async(id,i)=>{
     await page.goto(base+'#book/'+id+'/'+i)
     await loc('.folio-reader').waitFor()
     const file=await page.evaluate(([id,i])=>BOOKS[id][i].file,[id,i])
     imported=await page.evaluate(async file=>!!await PrivateBooks.record(PrivateBooks.byFile(file)),file)
     if(!imported){
       await empty()
       imported=await importBook(page,file,{opener:'.folio-load'})
     }
     await loaded()
     const source=await shot()
     if(source.type!=='page'||source.id!==id||source.entry!==i)throw Error('wrong book '+id)
     await touch('.folio-go .solid')
     await loc('.mountains').waitFor();await next()
     return source
   }
   const cases=[
     ['pipa',4,'poet','座中泣下'],['tao',1,'spring','既出'],['nut',2,'peach','细若蚊足'],
     ['red',2,'cliff','耳得之而为声'],['moon',2,'moon','斜月沉沉'],['snow',1,'fire','到亭上'],
     ['west',0,'innRain','渭城朝雨']
   ]
   for(const [id,i,place,words] of cases){
     const s=await viaBook(id,i)
     const view=(await shot()).state.views[0]
     assert.equal(view.chosen,place,id);assert.equal(view.reading,id)
     const at=await page.evaluate(()=>{
       const d=document.querySelector('.shan-fragments'),b=d.querySelector('[aria-current]')
       const area=d.getBoundingClientRect(),box=b?.getBoundingClientRect()
       return {text:b?.textContent,visible:box?.bottom>area.top&&box?.top<area.bottom,
         complete:[...d.children].map(p=>p.textContent).join('\n')===POEMS[snapshot().state.views[0].reading]}
     })
     assert(at.complete&&at.visible&&at.text?.includes(words),JSON.stringify({id,at}))
     if(id==='pipa'){
       await touch(key('closeText'))
       await touch(key('verse:pipa'))
       assert.match(await loc('.shan-fragments [aria-current]').textContent(),/江州司马青衫湿/)
     }
     if(id==='tao'){
       await touch('[data-cue^="便要还家"]')
       assert.equal((await shot()).state.views[0].chosen,'wine')
       await touch(key('back'))
       assert.equal((await shot()).state.views[0].chosen,'spring')
     }
     if(id==='nut')assert.equal(view.at.piece.name,'base')
     await touch(key('back'));await loaded()
     const out=await shot()
     assert.equal(out.type,'page');assert.equal(out.id,s.id)
     assert.deepEqual(out.state,s.state)
   }
   for(const [id,place,target,n] of [['silk','desert','caravan',3],['bells','metal','metal',1],['canal','ferry','barge',2],['post','inn','horse',1],['south','field','spring',1]]){
     const src=await viaBook(id,0)
     const ev=loc('.shan-evidence');await ev.waitFor()
     const proof=ev.locator('.shan-facsimile')
     assert.equal(await proof.count(),n,id)
     if(imported){
       for(let i=0;i<n;i++)await proof.nth(i).locator('img[src^="blob:"]:visible').evaluate(img=>img.decode())
     }else assert.equal(await proof.locator('img[src]').count(),0,id)
     assert.equal((await shot()).state.views[0].chosen,place)
     await touch(key('witness:'+target))
     const from=await shot()
     assert.equal(from.state.views[0].chosen,target)
     assert.equal(from.state.views[0].reading,id)
     if(id==='silk'){
       await touch('.shan-facsimile:last-of-type')
       await loaded()
       assert.equal((await shot()).entry,1)
       await page.keyboard.press('Escape');await ev.waitFor();await next()
       assert.equal((await shot()).state.views[0].chosen,target)
     }
     await touch(key('back'))
     assert.equal((await shot()).state.views[0].chosen,place)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [id,idx,track,place] of [['stream',0,'stream','pine'],['sun',0,'sun','innRain'],['pipa',2,'lute','player']]){
     const choice=await page.evaluate(id=>BOOKS[id].findIndex(a=>a.target==='lute'),id)
     const src=await viaBook(id,id==='pipa'?choice:idx)
     await loc(key('play:'+track)).waitFor()
     await page.waitForFunction(()=>Listening.isPlaying())
     assert.equal((await shot()).state.views[0].chosen,place)
     await touch(key('play:'+track))
     assert.equal(await page.evaluate(()=>Listening.isPlaying()),false)
     await touch(key('end'));await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   const scroll=await viaBook('qingming',0)
   await page.waitForSelector('.shan-art.open')
   assert.equal((await shot()).state.art.id,'qingming')
   assert.equal((await shot()).state.art.full,true)
   const thumb=loc('.silk-original')
   await thumb.waitFor()
   const map=await thumb.boundingBox()
   assert(map.width>width*.6&&map.width<width&&map.height<height*.38)
   await page.mouse.move(map.x+map.width*.51,map.y+map.height*.48)
   await page.mouse.down()
   await page.mouse.move(map.x+map.width*.788,map.y+map.height*.48,{steps:5})
   await page.mouse.up()
   await next()
   const atRiver=(await shot()).state.art
   assert(atRiver.full&&Math.abs(atRiver.x-.788)<.01,JSON.stringify(atRiver))
   const cursor=await loc('.silk-original i').boundingBox()
   assert(Math.abs(cursor.x+cursor.width/2-(map.x+map.width*.788))<3)
   await thumb.press('ArrowLeft');await next()
   assert((await shot()).state.art.x<atRiver.x)
   await touch(key('wholeArt'))
   assert.equal((await shot()).state.art.full,false)
   await touch(key('leave'));await touch(key('back'));await loaded()
   assert.deepEqual((await shot()).state,scroll.state)
   const q=await viaBook('qin',0)
   assert.equal((await shot()).state.views[0].at.hand,'qin')
   await touch(key('release'));await loaded()
   assert.deepEqual((await shot()).state,q.state)
   assert.deepEqual(errors,[])
   console.log('PASS',engine.name(),width,'7 passages, 5 histories, 3 recordings, scroll navigation, strings and return')
 }finally{await browser.close()}
}
;(async()=>{
 await check(chromium,1300,801);await check(chromium,390,844)
 if(process.env.WEBKIT_PATH)await check(webkit,390,844)
})().catch(e=>{console.error(e);process.exitCode=1})
