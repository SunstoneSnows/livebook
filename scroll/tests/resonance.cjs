// Without a browser: node tests/resonance.cjs --data
// With serve.py on 8763 and Playwright: node tests/resonance.cjs
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')

function catalogue(){
 const ctx=vm.createContext({URLSearchParams})
 ctx.window=ctx
 for(const id of ['data/content/pages','data/content/poems','data/content/collection','src/expanse/curriculum','src/expanse/places',
   'src/expanse/hold','src/expanse/witness','src/expanse/read','src/expanse/silk','src/expanse/threads','src/expanse/resonance','src/expanse/waymark']){
   const file=path.join(__dirname,'..',id+'.js')
   vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file})
 }
 const DB=vm.runInContext('DB',ctx)
 const {ShanPlaces:map,ShanRead:read,ShanSilk:silk,ShanResonance:links,ShanWaymark:address}=ctx
 const decode=hash=>address.decode('all',new URLSearchParams(hash.split('?')[1])).views[0]
 let count=0
 for(const [id,group] of Object.entries(links.traces)){
   for(const work of group.works.split(' ').filter(Boolean)){
     assert.ok(DB[work],id+' has unknown work '+work)
     assert.equal(links.recall({reading:work})?.id,id,work)
   }
   for(const chosen of group.sites.split(' ')){
     assert.ok(map.lookup[chosen],id+' has unknown place '+chosen)
     assert.equal(links.recall({chosen})?.id,id,chosen)
   }
   let previous=-1
   for(const m of group.points){
     const {index,name,title,by,site,kind,key,part}=m
     const label=id+' '+index+' '+name
     count++
     assert.ok(Number.isInteger(index)&&map.eras[index]&&index>previous,label)
     previous=index
     assert.ok(name&&title&&by&&site,label)
     assert.equal(links.find(id,index),m,label)
     const url=address.encode({views:[{entire:true,period:index,bank:2,weft:id,inEcho:true}]})
     const back=decode(url)
     assert.deepEqual([back.weft,back.period,back.bank,back.inEcho],[id,index,2,true],label)
     if(kind==='place'){
       assert.ok(map.lookup[key||site.id],label)
     }else if(kind==='audio'){
       // The audio belongs to its recording date, not to the period of the poem.
       assert.equal(DB[key]?.kind,'音',label)
       assert.ok(DB[key].track&&DB[key].credit,label)
     }else{
       const work=DB[key]
       assert.ok(work,label)
       assert.equal(work.period??work.era+1,index,label)
       if(kind==='art'){
         assert.equal(work.kind,'画',label)
         const folio=silk.folios[key]
         assert.equal(folio.points.filter(a=>a[0]===part).length,1,label)
       }else{
         if(kind==='read'&&work.kind==='史'){
           assert.ok(ctx.ShanWitness.current(key)&&site.works.includes(key),label)
         }else assert.ok(['read','verse'].includes(kind)&&work.kind==='文',label)
         // The work being read wins over the age implied by the view.
         // In particular, a Yuan painting can hold the much older text.
         for(const s of group.sites.split(' ')){
           if(map.lookup[s].works.includes(key)){
             const recalled=links.recall({stamp:s,reading:key})
             assert.equal(recalled?.index,index,s+' with '+label)
           }
         }
         if(kind==='verse'){
           const cue=read.cues[key].find(c=>c.key===part&&c.place===site.id)
           assert.ok(cue,label)
           assert.equal(read.inscription(site,cue)?.cue,cue,label)
         }
       }
     }
   }
 }
 // A missing work key is not a match against a missing open text.
 for(const [stamp,period] of [['arch',5],['railUnder',8],['farewell',4],['horse',6]])
   assert.equal(links.recall({stamp,period})?.index,period,stamp+' recalled another age')
 for(const stamp of ['luteSeat','hostSeat','lanterns']){
   assert.equal(links.recall({stamp,period:4})?.index,5,stamp+' omitted the Song copy')
 }
 assert.equal(links.recall({stamp:'redBank',choice:{id:'red'}})?.index,5)
 assert.ok(!links.recall({}))
 for(const key of ['constructor','__proto__','unknown']){
   assert.ok(!links.find(key,1))
   const invalid=decode('#shan/all?era=1&trace='+key+'&echo=1')
   assert.ok(!invalid.weft&&!invalid.inEcho)
 }
 assert.ok(!decode('#shan/all?era=0&trace=lute&echo=1').inEcho)
 console.log(Object.keys(links.traces).length,'traces,',count,'dated destinations, exact cues and share links')
 return links
}

async function visit(browser,touch,links){
 const base=(process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1')+'#shan/'
 const viewport=touch?{width:390,height:844}:{width:1200,height:750}
 const device=browser.browserType().name()+' '+viewport.width
 const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
 const errors=[]
 page.setDefaultTimeout(11000)
 page.on('pageerror',e=>errors.push(e.stack||e.message))
 page.on('console',m=>{if(/shader error|GL_INVALID|WebGL: CONTEXT_LOST/.test(m.text()))errors.push(m.text().slice(0,170))})
 const at=()=>page.evaluate(()=>snapshot().state.views[0])
 const button=id=>page.locator('[data-shan="'+id+'"]:visible').first()
 const press=async el=>touch?el.tap():el.click()
 const tap=id=>press(button(id))
 async function enableTour(){
   const mode=page.locator('[data-shan="tour"]')
   if(await mode.getAttribute('aria-pressed')==='true')return
   await tap('tools');await tap('tour')
   assert.equal(await mode.getAttribute('aria-pressed'),'true')
 }
 async function scene(id){
   await page.waitForFunction(id=>snapshot().state.views?.[0]?.chosen===id,id)
   await button('back').waitFor()
 }
 async function open(id){
   await page.goto(base+id)
   await scene(id)
   await enableTour()
 }
 async function marks(id,period){
   await page.waitForFunction(([id,period])=>{
     const a=snapshot().state.views?.[0]
     return a?.entire&&a.weft===id&&a.period===period&&a.inEcho
   },[id,period])
   await button('echo:'+period).waitFor()
   // At each width the timeline and the independent marks must each
   // have a real hit target, directly above and below one another.
   const shown=await page.evaluate(()=>{
     const dates=[...document.querySelectorAll('.shan-dates button')]
     const centre=b=>{
       const r=b.getBoundingClientRect()
       const x=r.x+r.width/2,y=r.y+r.height/2
       return {x,left:r.left,right:r.right,hit:b.contains(document.elementFromPoint(x,y)),
          whole:r.left>=-1&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1}
     }
     const marks=[...document.querySelectorAll('.shan-resonance button')].map(b=>{
       const i=+b.dataset.shan.slice(5)
       return [i,b.textContent,centre(b),centre(dates[i])]
     })
     return {marks,ages:dates.length}
   })
   assert.equal(shown.ages,9)
   assert.deepEqual(shown.marks.map(a=>a.slice(0,2)),Array.from(links.traces[id].points,o=>[o.index,o.name]))
   let edge=0
   for(const [i,text,m,d] of shown.marks){
     assert.ok(m.hit&&m.whole&&d.hit&&Math.abs(m.x-d.x)<1,id+' '+i+' '+text+' '+JSON.stringify([m,d]))
     assert.ok(m.left>=edge-1,'Overlapping touch targets at '+text)
     edge=m.right
   }
 }
 async function painting(id,part){
   await page.waitForFunction(([id,part])=>{
     const a=snapshot().state.art
     const label=document.querySelector('.silk-trace [aria-current="location"]')
     return a?.id===id&&ShanSilk.folios[id].points[a.chosen]?.[0]===part&&label?.textContent===part
   },[id,part])
   await button('leave').waitFor()
 }
 try{
   await page.goto(base+'all')
   await button('era:4').waitFor()
   assert.equal(await page.locator('.shan-resonance button:visible').count(),0)
   await open('player')
   await tap('verse:pipa')
   await press(page.locator('[data-cue="轻拢慢捻"]'))
   await page.waitForFunction(()=>snapshot().state.views[0]?.choice?.key==='轻拢慢捻')
   const book=page.locator('.shan-fragments:visible')
   await book.evaluate(el=>{el.scrollTop=el.scrollHeight*.52})
   const before=await at()
   assert.ok(before.mark.y>0)
   await tap('wide')
   await marks('lute',4)
   assert.equal(await button('wide').innerText(),'回原处')
   await tap('wide')
   await book.waitFor()
   const restored=await at()
   assert.equal(restored.choice.key,'轻拢慢捻')
   assert.equal(restored.reading,'pipa')
   assert.ok(Math.abs(restored.mark.row-before.mark.row)<=1,'Lost place in the poem')
   await tap('wide')
   await marks('lute',4)
   if(!touch){
     const current=await page.evaluate(()=>active.snapshot(true).views[0])
     await button('echo:5').hover()
     await page.waitForTimeout(380)
     assert.deepEqual(await page.evaluate(()=>active.snapshot(true).views[0]),current,
       'Passing over a work must not change the current address')
     assert.equal(await page.locator('.shan-brush-note:not([hidden]) b').first().textContent(),'江上琵琶')
   }
   // The history layer coalesces events within 95 ms into one gesture.
   // Stop over the new mark before making an independent visit.
   await page.waitForTimeout(140)
   await tap('echo:5')
   await painting('banquet','听乐')
   await page.goBack()
   await marks('lute',4)
   await page.goForward()
   await painting('banquet','听乐')
   await tap('leave')
   await scene('salon')
   await tap('back')
   await marks('lute',5)
   await page.reload()
   await marks('lute',5)
   await enableTour()
   assert.equal((await at()).history.length,0,'Shared address included the past browsing trail')
   if(touch){
     // A restored portrait preview must still enter the painting at
     // the given subject, not merely the underlying banquet scene.
     await button('glance').waitFor()
     await page.touchscreen.tap(viewport.width*.5,viewport.height*.24)
     await painting('banquet','听乐')
     await tap('leave')
     await tap('back')
     await marks('lute',5)
   }else{
     // Around square aspect ratios the landscape can fold before the
     // date labels change writing direction. Both layers stay tappable.
     for(const [width,height] of [[320,640],[600,710],[614,558],[667,375],[viewport.width,viewport.height]]){
       await page.setViewportSize({width,height})
       await page.waitForFunction(()=>Math.abs(snapshot().state.views[0].at.span-ShanCourse.whole(innerWidth,innerHeight).span)<.01)
       await marks('lute',5)
     }
   }
   await tap('echo:8')
   await page.waitForFunction(()=>Listening.now()?.id==='lute'&&Listening.isPlaying()&&Listening.pulse().seconds>.09)
   await marks('lute',8)
   await tap('end')
   await tap('echo:4')
   await scene('player')
   assert.equal((await at()).choice?.key,'轻拢慢捻')
   await tap('back')
   await marks('lute',4)
   // A plain era remains freely selectable, including an era with no mark.
   await tap('era:3')
   await page.waitForFunction(()=>!snapshot().state.views[0].entire)
   await page.locator('.shan-resonance button:visible').first().waitFor({state:'hidden'})
   await open('qinRock')
   await tap('wide')
   await marks('strings',6)
   await tap('echo:1')
   await page.waitForFunction(()=>snapshot().state.views[0].reading==='boya')
   assert.ok((await book.innerText()).includes('锺子期听之'))
   await open('arch')
   await tap('wide')
   await marks('sail',5)
   await tap('echo:5')
   await scene('barge')
   assert.equal((await at()).ride?.id,'barge')
   await open('redBoat')
   await tap('wide')
   await marks('red',5)
   await tap('echo:7')
   await scene('peach')
   assert.equal((await at()).at.piece?.name,'all')
   await tap('windows')
   await page.waitForFunction(()=>snapshot().state.views[0].at.piece.windows===255)
   assert.deepEqual(errors,[])
   console.log(device,'poem and bookmark, Song copy, Back/Forward, reload, recording, reading, barge and carving')
 }catch(e){
   const a=await at().catch(()=>null)
   console.error(device,page.url(),a&&[a.chosen,a.period,a.weft,a.inEcho,a.reading],errors)
   throw e
 }finally{await page.context().close()}
}

async function run(){
 const links=catalogue()
 if(process.argv.includes('--data'))return
 const {chromium,webkit}=require('playwright')
 for(const engine of process.env.WEBKIT_PATH?[chromium,webkit]:[chromium]){
   const b=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
     {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
   try{
     if(engine===chromium)await visit(b,false,links)
     await visit(b,true,links)
   }finally{await b.close()}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
