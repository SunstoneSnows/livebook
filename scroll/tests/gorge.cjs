// Start serve.py on port 8763. WEBKIT_PATH adds the WebKit touch path.
// Verify a single live river, two literary viewpoints and their gestures.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
async function visit(engine,phone,live=false){
 const key=[engine.name(),phone?'touch':'wide',live?'moving':'still'].join(' ')
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const w=phone?390:1240,h=phone?844:830
   const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:phone,reducedMotion:live?'no-preference':'reduce'})
   const issues=[]
   p.setDefaultTimeout(15100)
   p.on('pageerror',e=>issues.push(e.stack))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|Shader Error/.test(m.text()))issues.push(m.text().slice(0,400))})
   await p.route('**/expanse/shan.js',async route=>{
     const src=await route.fetch()
     const content=(await src.text()).replace('world=ShanWorld(can)','world=window.testWorld=ShanWorld(can)')
       .replace('let views=opening.map(panel)','let views=opening.map(panel);window.motionInFirst=()=>!!views[0].flight')
     await route.fulfill({response:src,body:content})
   })
   const click=async loc=>{if(phone)await loc.tap();else await loc.click()}
   const control=s=>p.locator('[data-shan="'+s+'"]:visible').first()
   const go=s=>click(control(s))
   const focus=()=>p.evaluate(()=>snapshot().state.views[0])
   const ready=async id=>{
     await p.waitForFunction(id=>snapshot().state.views[0].chosen===id&&
       !window.motionInFirst()&&document.querySelector('.shan-position')?.textContent.includes(ShanPlaces.lookup[id].name),id)
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   }
   const read=async id=>{
     const article=p.locator('.shan-fragments:visible').first()
     await article.waitFor()
     const ok=await article.evaluate((a,id)=>Array.from(a.children,e=>e.textContent).join('\n')===(POEMS[id]||DB[id].text),id)
     assert(ok,'Changed text '+id)
   }
   const choose=async(start,id)=>{
     const b=p.locator('[data-cue^="'+start+'"]:visible').first()
     await b.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
     await click(b);await ready(id)
     assert.equal(await b.getAttribute('aria-current'),'location')
     const local=await p.locator('.shan-position').first().textContent()
     assert(local.startsWith('峡江'),key+local)
   }
   await p.goto('http://127.0.0.1:8763/#shan/baidi')
   await ready('baidi')
   await p.evaluate(()=>{
     window.frameLog=[];window.contexts=new Set()
     const sample=()=>{
       const {vision}=testWorld
       const box=vision.camera.position
       contexts.add(vision.renderer.getContext())
       if(window.motionInFirst())frameLog.push([box.x,box.y,box.z,performance.now()])
       requestAnimationFrame(sample)
     }
     requestAnimationFrame(sample)
   })
   await go('work:whiteKing')
   await read('whiteKing')
   await choose('两岸猿声','skiff')
   await read('whiteKing')
   await go('closeText')
   if(live)await go('boat')
   assert((await focus()).ride.still)
   if(!live)await go('boat')
   if(!live)await p.waitForFunction(()=>snapshot().state.views[0].ride.m>-233)
   const before=(await focus()).ride.m
   const x=w*.65,y=h*.69
   if(phone&&engine===chromium){
     const cdp=await p.context().newCDPSession(p)
     const send=(type,yy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:yy?[{x,y:yy}]:[]})
     await send('touchStart',y)
     for(let i=1;i<=6;i++)await send('touchMove',y+i*11)
     await send('touchEnd')
   }else{
     await p.mouse.move(x,y);await p.mouse.down()
     await p.mouse.move(x,y+66,{steps:6});await p.mouse.up()
   }
   const after=await focus()
   assert(after.ride.still&&after.ride.m>before+4,JSON.stringify([key,before,after.ride]))
   assert.equal(await control('boat').textContent(),'放舟')
   const copy=await p.evaluate(()=>ShanWaymark.encode(snapshot().state))
   assert(copy.includes('boat='))
   await p.goto('http://127.0.0.1:8763/'+copy)
   await ready('skiff')
   assert(Math.abs((await focus()).ride.m-after.ride.m)<.025)
   assert(Math.abs((await focus()).at.yaw-after.at.yaw)<.003)
   await go('spot:tarn');await ready('tarn')
   await go('spot:skiff');await ready('skiff')
   const returned=await focus()
   assert(Math.abs(returned.ride.m-after.ride.m)<4,JSON.stringify([after,returned]))
   await go('spot:tarn');await ready('tarn')
   await go('work:sanxia')
   await read('sanxia')
   for(const [start,id,season] of [['悬泉','tarn',1],['至于夏水','kuimen',2],['有时朝发','balcony',0],['空谷','tarn',3]]){
     await choose(start,id);await read('sanxia')
     const a=(await focus()).at
     assert.equal(a.gorgeSeason,season)
     assert.equal(a.rise,Number(season===2))
     assert.equal(a.chill,Number(season===3))
     assert.equal(a.clearStream,Number(season===1))
   }
   await go('thread:downriver')
   await p.waitForFunction(()=>snapshot().state.views[1]?.chosen==='skiff')
   const twin=await p.evaluate(()=>snapshot().state.views)
   assert(twin[0].at.chill===1&&twin[1].ride&&twin[0].reading==='sanxia')
   const data=await p.evaluate(()=>[window.contexts?.size,window.frameLog||[]])
   if(live){
     assert.equal(data[0],1)
     const samples=data[1]
     assert(samples.length>40)
     assert(samples.every(row=>row.every(Number.isFinite)&&row[1]>.31))
     console.log(key,samples.length,'moving viewpoints on one WebGL context')
   }
   assert.deepEqual(issues,[])
   console.log(key,'complete texts, water level, pause, paddle, restore and folding passed')
 }finally{await browser.close()}
}
;(async()=>{
 await visit(chromium,true)
 if(process.env.WEBKIT_PATH)await visit(webkit,true)
 await visit(chromium,false,true)
})().catch(e=>{console.error(e);process.exitCode=1})
