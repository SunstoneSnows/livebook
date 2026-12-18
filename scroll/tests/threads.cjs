// Start scroll/serve.py first. All visits use visible controls on the live page.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1'

async function run(browser,phone){
 const viewport=phone?{width:390,height:844}:{width:1440,height:900}
 const p=await browser.newPage({viewport,hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'})
 const errors=[],device=browser.browserType().name()+' '+viewport.width
 p.on('pageerror',e=>errors.push(e.stack))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 p.setDefaultTimeout(12000)
 // Read the live bell positions for the pointer test, including on a narrow phone.
 await p.route('**/expanse/world.js',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+
     '\n;window.ShanWorld=(make=>Object.assign((...args)=>window.realm=make(...args),{steps:make.steps}))(window.ShanWorld)'})
 })
 const state=()=>p.evaluate(()=>snapshot().state)
 const visible=s=>p.locator(s+':visible').first()
 const button=key=>visible('[data-shan="'+key+'"]')
 const press=loc=>phone?loc.tap():loc.click()
 const choose=key=>press(button(key))
 const cue=key=>press(visible('[data-cue="'+key+'"]'))
 async function arrived(place,index=0){
   await p.waitForFunction(([id,i])=>{
     const current=snapshot().state.views?.[i],goal=active.snapshot(true).views?.[i]
     const label=document.querySelectorAll('.shan-pane .shan-position')[i]
     return current?.chosen===id&&label?.textContent.includes(ShanPlaces.lookup[id].name)&&
       ['x','z','span','pitch','yaw'].every(k=>Math.abs(current.at[k]-goal.at[k])<.00001)
   },[place,index])
 }
 async function open(place){
   await p.goto(base+'#shan/'+place)
   await p.waitForSelector(".shan canvas.mountains")
   await arrived(place)
 }
 // A selected line has to be readable inside its scroll area without the
 // test moving it into view. This also checks both halves after a reflow.
 async function reading(work,key){
   const body=visible('.shan-pane .shan-scroll[data-work="'+work+'"] .shan-fragments')
   await body.locator('[data-cue][aria-current="location"]').waitFor({timeout:3500})
   const result=await body.evaluate((el,work)=>{
     const label=el.querySelector('[data-cue][aria-current="location"]')
     const box=el.getBoundingClientRect(),r=label?.getBoundingClientRect()
     return {key:label?.dataset.cue,top:el.scrollTop,
       complete:[...el.children].map(row=>row.textContent).join('\n')===POEMS[work],
       visible:r&&r.top>=box.top-1&&r.bottom<=box.bottom+1&&r.height>0}
   },work)
   assert.equal(result.key,key,device+' '+work)
   assert(result.visible&&result.complete,device+' '+JSON.stringify(result))
   return result.top
 }

 await open('player')
 await choose('verse:pipa')
 await cue('轻拢慢捻')
 await arrived('player')
 const y=await reading('pipa','轻拢慢捻')
 assert(y>0)
 await choose('thread:liuyao')
 await visible('.shan-art.open img').evaluate(img=>img.decode())
 assert.equal((await state()).art.id,'banquet')
 assert.equal(await visible('.silk-trace [aria-current="location"]').innerText(),'观舞')
 await choose('leave')
 await p.locator('.shan-art').waitFor({state:'hidden'})
 assert(Math.abs(await reading('pipa','轻拢慢捻')-y)<2)

 await open('reeds')
 await choose('unroll')
 await choose('work:guanJu')
 for(const [phrase,place,key,target] of [['琴瑟友之','pine','onQin','playQin'],['钟鼓乐之','chime','onBells','metal']]){
   const line='窈窕淑女，'+phrase
   await cue(line)
   await arrived(place)
   const top=await reading('guanJu',line)
   await choose('thread:'+key)
   await arrived(target)
   assert.equal((await state()).views[0].reading,'')
   if(key==='onQin'){
     await choose('pluck:2')
     assert.match(await visible('.wire-status').textContent(),/三弦/)
     await choose('release')
   }else{
     const point=await p.evaluate(()=>{
       const stage=realm.zones.find(z=>z.name==='金石')
       for(const bell of stage.model.bells){
         const [x,y,z,,strike]=bell
         const {u,v,visible}=realm.project(stage.x+x,stage.y+y,stage.z+z)
         if(!visible||u<.2||u>.8||v<.22||v>.78)continue
         if(document.elementFromPoint(u*innerWidth,v*innerHeight)?.closest('button'))continue
         bell[4]=t=>{window.struck=true;strike(t)}
         return [u*innerWidth,v*innerHeight]
       }
     })
     assert(point,'No playable bell in view')
     if(phone)await p.touchscreen.tap(...point)
     else await p.mouse.click(...point)
     assert(await p.evaluate(()=>window.struck),'Missed the bell')
     await choose('back')
   }
   await arrived(place)
   assert(Math.abs(await reading('guanJu',line)-top)<2)
 }

 await open('nightBell')
 const imported=await importBook(p,await p.evaluate(()=>BOOKS.maple[1].file),{save:true})
 if(!await button('thread:bridgeMoon').isVisible())await choose('unroll')
 await choose('thread:bridgeMoon')
 async function leaf(){
   await visible('.shan-leaf').waitFor()
   assert.equal((await state()).views[0].leaf,'bridgeMoon')
   assert.match(p.url(),/[?&]leaf=bridgeMoon/)
   assert.equal(await p.locator('.shan-leaf .shan-facsimile').count(),2)
   const plates=p.locator('.shan-leaf .shan-facsimile img[src]:visible')
   if(imported){
     await plates.nth(1).waitFor()
     await plates.evaluateAll(list=>Promise.all(list.map(img=>img.decode())))
   }else assert.equal(await plates.count(),0)
 }
 await leaf()
 await choose('entry:maple.1')
 if(imported)await visible('.folio-print img').evaluate(img=>img.decode())
 else await visible('.folio-load').waitFor()
 assert.equal(new URL(p.url()).hash,'#book/maple/1')
 await press(visible('#bar [data-do="back"]'))
 await leaf()
 await p.reload()
 await leaf()
 await choose('closeLeaf')
 assert(!(await state()).views[0].leaf)

 await open('send')
 await choose('verse:tower')
 await choose('thread:waitBoat')
 await arrived('player',1)
 assert.match(await button('verse:pipa').textContent(),/忽闻水上/)
 await choose('verse:pipa')
 async function pair(){
   await reading('tower','孤帆远影')
   await reading('pipa','忽闻水上')
   assert.deepEqual((await state()).views.map(v=>v.reading),['tower','pipa'])
   assert.equal(await p.locator('[data-shan="thread:waitBoat"]:visible,[data-shan="thread:partBoat"]:visible').count(),0)
 }
 await pair()
 await p.reload()
 await pair()
 assert.deepEqual(errors,[])
 await p.context().close()
 console.log(device,'banquet, qin and bell, textbook page and paired poems passed')
}
;(async()=>{
 for(const engine of process.env.WEBKIT_PATH?[chromium,webkit]:[chromium]){
   const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
     {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
   try{
     if(engine===chromium)await run(browser,false)
     await run(browser,true)
   }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
