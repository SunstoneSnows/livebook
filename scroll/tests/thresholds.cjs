// Run against scroll/serve.py. Normal animation, native wheel input and CDP touch points.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const distance=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)

// Observe every rendered eye position. On a folded phone the lower map and
// the upper live scene are separate passes. Follow the scene as it opens.
function observe(create){
 return canvas=>{
   const world=create(canvas),render=world.render
   window.journey=[]
   window.hitAt=(u,v)=>world.pick(2*u-1,1-2*v)
   world.render=(t,dt,v,o)=>{
     if(o.ridge||!o.incline){
       const {x,y,z}=world.vision.camera.position
       journey.push({x,y,z,span:v.span,aperture:v.aperture,top:!!o.ridge,place:snapshot().state.views?.[0]?.chosen})
     }
     return render(t,dt,v,o)
   }
   return world
 }
}

async function spread(client,y,start,end){
 const send=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
 for(let i=0;i<=16;i++){
   const gap=start+(end-start)*i/16
   await send(i?'touchMove':'touchStart',[-1,1].map((s,id)=>({id,x:195+s*gap/2,y})))
 }
 await send('touchEnd',[])
}

async function run(browser,phone){
 const viewport=phone?{width:390,height:844}:{width:1440,height:900}
 const p=await browser.newPage({viewport,hasTouch:phone,reducedMotion:'no-preference'})
 const errors=[],device=browser.browserType().name()+' '+viewport.width
 p.on('pageerror',e=>errors.push(e.stack))
 p.setDefaultTimeout(11000)
 await p.route('**/expanse/world.js',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+'\n;window.ShanWorld=('+observe+')(window.ShanWorld)'})
 })
 const view=()=>p.evaluate(()=>snapshot().state.views[0])
 const eye=()=>p.evaluate(()=>journey.at(-1))
 const ready=()=>p.waitForFunction(()=>window.journey?.length>=2)
 const button=key=>p.locator('[data-shan="'+key+'"]:visible').first()
 async function open(key){
   await p.goto('about:blank')
   await p.goto(base+'#shan/'+key)
   await ready()
   await p.waitForTimeout(380)
 }
 async function roll(v,count=16){
   await p.mouse.move(720,900*v)
   for(let i=0;i<count;i++){await p.mouse.wheel(0,-143);await p.waitForTimeout(75)}
 }
 async function settled(){
   await p.waitForFunction(()=>{
     const eye=new URLSearchParams(location.hash.split('?')[1]).get('eye')
     return eye&&Math.abs(snapshot().state.views[0].at.span-Number(eye.split(',')[2]))<.001
   })
 }
 async function landing(place,span){
   await settled()
   assert(new URL(p.url()).hash.startsWith('#shan/'+place+'?eye='),device+' expected '+place+' at '+p.url())
   const trace=await p.evaluate(()=>journey)
   const places=trace.map(f=>f.place).filter((key,i,a)=>key&&key!==a[i-1])
   assert.deepEqual(places,place==='arch'?['arch']:['arch',place])
   let step=0
   for(let i=1;i<trace.length;i++){
     const a=trace[i-1],b=trace[i],pair=JSON.stringify([a,b])
     assert(b.span<=a.span+.001,'Scene zoomed back out '+pair)
     assert(b.aperture>=a.aperture,'Phone scene folded back up '+pair)
     if(b.span>16&&b.span<28)assert(b.y-a.y<.5,'Bridge height popped up '+pair)
     if(place==='market'&&a.span<11)assert(Math.abs(b.y-a.y)<1,'Bridge height jumped '+pair)
     if(place==='barge'&&b.span<6){
       step=Math.max(step,distance(a,b))
       assert(step<1&&b.y>2,'Deck discontinuity '+pair)
     }
   }
   const last=trace.at(-1)
   if(place==='barge')assert(step>0)
   assert(!last.top&&Math.abs(last.span-span)<.002)
   assert.equal(trace[0].top,place==='arch')
   console.log(device,places.join(' → '),trace.length,'frames',step?'max deck step '+step.toFixed(3)+' m':'')
   return view()
 }
 await open('song')
 const client=phone&&await p.context().newCDPSession(p)
 if(phone){
   await spread(client,474,59,310)
   await p.waitForFunction(()=>snapshot().state.views[0].at.span<37.4)
   await spread(client,415,40,350)
 }else await roll(.56)
 const market=await landing('market',4.7)
 assert(market.at.overArch>.99&&!market.ride&&Math.abs(market.at.x-413.5)<.01)
 assert.match(await p.locator('.shan-position').innerText(),/桥上人家/)
 if(phone){
   await open('all?era=5')
   await spread(client,259,68,180)
   const bridge=await landing('arch',45.5*68/180)
   assert(!bridge.entire&&Math.abs(bridge.at.x-410)<3)
   await button('back').tap()
   await p.waitForFunction(()=>snapshot().state.views[0].at.span>3649.99)
   assert.equal((await view()).period,5)
   assert.equal(new URL(p.url()).hash,'#shan/all?era=5')
 }else{
   // Leave a clicked journey in flight. Back must restore the previous
   // wheel landing in a single step, including the eye recorded in its URL.
   const url=p.url()
   await button('spot:bank').click()
   await p.waitForFunction(()=>snapshot().state.views[0].at.span>6)
   await p.goBack()
   await p.waitForURL(url)
   const returned=await view()
   assert.equal(returned.chosen,'market')
   assert.equal(returned.at.overArch,1)
   await open('arch')
   const riverV=.76
   const hit=await p.evaluate(v=>hitAt(.5,v),riverV)
   assert(hit&&Math.abs(hit.y)<.01&&Math.abs(hit.x-410)<3&&Math.abs(hit.z)<6,
     'Expected water under the arch at '+riverV+', hit '+JSON.stringify(hit))
   await roll(riverV)
   const boat=await landing('barge',1.18)
   assert(boat.at.onDeck===1&&boat.ride?.id==='barge'&&!boat.ride.still)
   await button('boat').click()
   await p.waitForFunction(()=>/boat=[^&]+,1$/.test(location.hash))
   const stopped=await view()
   await p.reload()
   await button('boat').waitFor()
   const restored=await view()
   assert(restored.ride.still&&restored.at.onDeck===1)
   assert(Math.abs(restored.ride.m-stopped.ride.m)<.001&&Math.abs(restored.at.span-1.18)<.001)

   // The same approach can stop short of the deck. A bookmark at that
   // moment must preserve the moving camera's height without boarding.
   await open('arch')
   await roll(riverV,4)
   await settled()
   const mid=await view(),before=await eye()
   assert(!mid.ride&&!mid.at.onDeck&&mid.at.span>6&&mid.at.span<7,p.url())
   await p.reload()
   await ready()
   const again=await view(),after=await eye()
   assert(!again.ride&&!again.at.onDeck,'Reload put the visitor on board '+p.url())
   assert.equal(again.chosen,mid.chosen)
   assert(distance(before,after)<.02&&Math.abs(before.span-after.span)<.002,JSON.stringify([before,after]))
   console.log(device,'restored both a stopped barge and the approach to it')
 }
 assert.deepEqual(errors,[])
 await p.context().close()
}
;(async()=>{
 for(const engine of process.env.WEBKIT_PATH?[chromium,webkit]:[chromium]){
   const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
     {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
   try{
     await run(browser,false)
     if(engine===chromium)await run(browser,true)
   }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
