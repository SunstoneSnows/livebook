// Run against serve.py with Playwright. No reduced motion or simulated zoom.
// Chromium sends native wheel and CDP pinch gestures. WEBKIT_PATH adds WebKit wheel.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1'
const visits=[
 ['player','lute',4,5,'salon'],
 ['qinRock','strings',6,1,'reeds'],
 ['barge','sail',5,8,'railUnder']
]

// Only sample the camera rendering the scroll. The independently rendered
// preview above the fold has its own viewpoint, often in another century.
function observe(create){
 return (...args)=>{
   const w=create(...args),render=w.render
   window.receding=[]
   w.render=(t,dt,v,o)=>{
     if(!o.ridge){
       const {x,y,z}=w.vision.camera.position
       receding.push({x,y,z,span:v.span,yaw:v.yaw,incline:o.incline})
     }
     return render(t,dt,v,o)
   }
   return w
 }
}

function checkCamera(path){
 assert.ok(path.length>10,'No continuous journey captured')
 let step=0
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   const pair=()=>JSON.stringify([a,b])
   assert.ok([b.x,b.y,b.z,b.span,b.yaw].every(Number.isFinite))
   assert.ok(b.span+.001>=a.span&&b.incline+.001>=a.incline,'Reversed mid-gesture '+pair())
   assert.ok(b.span/a.span<2.5,'Skipped a scale '+pair())
   if(b.span<11){
     const dy=Math.abs(a.y-b.y)
     step=Math.max(step,dy)
     assert.ok(dy<.4+.3*(b.span-a.span),'Eye height jumped '+pair())
   }
 }
 return step
}

async function pinch(client,width,site){
 const send=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
 const [y,gapAtStart]=site==='player'?[266,304]:site==='barge'?[397,322]:[388,322]
 for(let j=0;j<=16;j++){
   const gap=gapAtStart+(35-gapAtStart)*j/16
   // A pinching hand often has one resting finger. The two coordinates
   // arrive separately, so a tiny drift must not reverse the camera.
   const left=site==='qinRock'?43-.23*j:(width-gap)*.5
   await send(j?'touchMove':'touchStart',[{id:0,x:left,y},{id:1,x:left+gap,y}])
 }
 await send('touchEnd',[])
}

async function run(browser,phone){
 const viewport=phone?{width:390,height:844}:{width:1440,height:900}
 const {width,height}=viewport
 const p=await browser.newPage({viewport,isMobile:phone,hasTouch:phone,reducedMotion:'no-preference'})
 const client=phone&&await p.context().newCDPSession(p)
 const errors=[],device=browser.browserType().name()+' '+width
 p.setDefaultTimeout(10500)
 p.on('pageerror',e=>errors.push(e.stack||e.message))
 p.on('console',m=>{if(/shader error|GL_INVALID|WebGL: CONTEXT_LOST/.test(m.text()))errors.push(m.text().slice(0,150))})
 await p.route('**/expanse/world.js',async r=>{
   const response=await r.fetch()
   // Preserve the incremental loader and its prepared scene.
   await r.fulfill({response,body:await response.text()+'\n;window.ShanWorld=Object.assign(('+observe+')(window.ShanWorld),window.ShanWorld)'})
 })
 const view=()=>p.evaluate(()=>snapshot().state.views[0])
 const button=key=>p.locator('[data-shan="'+key+'"]:visible').first()
 const press=key=>phone?button(key).tap():button(key).click()
 async function open(hash){
   await p.goto('about:blank')
   await p.goto(base+hash)
   await p.waitForFunction(()=>window.receding?.length>=4&&snapshot().state.views?.length===1)
   assert.equal(await p.locator('.shan-resonance button:visible').count(),0)
   assert.ok(!(await view()).weft)
 }
 async function roll(site){
   await p.evaluate(()=>receding.splice(0,receding.length-1))
   if(phone){
     // Include a finger starting on the floating verse and a later
     // pinch straddling two map labels. Neither contact should steal
     // the gesture, activate a button, or rotate the camera instead.
     if(site==='player')assert.ok(await p.evaluate(()=>!!document.elementFromPoint(43,266)?.closest('.shan-verse')))
     for(let i=0;i<4;i++){
       await pinch(client,width,site)
       await p.waitForTimeout(120)
     }
   }else{
     await p.mouse.move(width*.5,height*.47)
     for(let i=0;i<22;i++){
       await p.mouse.wheel(0,144)
       await p.waitForTimeout(65)
     }
   }
   await whole()
   const path=await p.evaluate(()=>receding)
   const a=await view()
   assert.deepEqual(a.history.map(s=>s.chosen),[site],'One gesture should retain exactly its starting point')
   if(site==='barge')assert.equal(a.history[0].ride?.id,'barge')
   assert.ok(!a.ride&&!a.reading&&!a.chosen)
   console.log(device,site,path.length,'frames, maximum near-eye step',checkCamera(path).toFixed(3),'m')
 }
 async function whole(){
   await p.waitForFunction(()=>{
     const {entire,at}=snapshot().state.views[0]
     const full=ShanCourse.whole(innerWidth,innerHeight)
     return entire&&Math.hypot(at.x-full.x,at.z-full.z,at.span-full.span)<.01
   })
 }
 async function marks(id,period){
   await whole()
   await button('echo:'+period).waitFor()
   const state=await view()
   assert.deepEqual([state.weft,state.inEcho,state.period],[id,true,period])
   const result=await p.evaluate(id=>{
     const dates=[...document.querySelectorAll('.shan-dates button')]
     const marks=[...document.querySelectorAll('.shan-resonance button')]
     function centre(el){
       const {x,y,width,height}=el.getBoundingClientRect()
       const u=x+width/2,v=y+height/2
       return {x,u,end:x+width,hit:el.contains(document.elementFromPoint(u,v)),
         whole:x>=-1&&y>=0&&x+width<=innerWidth+1&&y+height<=innerHeight+1}
     }
     return {dates:dates.map(centre),expected:ShanResonance.traces[id].points.map(m=>m.index),
       marks:marks.map(b=>({i:+b.dataset.shan.slice(5),...centre(b)}))}
   },id)
   assert.deepEqual(result.marks.map(m=>m.i),result.expected)
   assert.equal(result.dates.length,9)
   assert.ok(result.dates.every(d=>d.hit&&d.whole),'A period is off the sheet or obscured')
   let edge=0
   for(const m of result.marks){
     const d=result.dates[m.i]
     assert.ok(m.hit&&m.whole&&d.hit&&Math.abs(d.u-m.u)<1&&m.x>=edge-1,JSON.stringify([m,d]))
     edge=m.end
   }
   assert.equal(await button('wide').innerText(),'回原处')
 }
 async function arrived(id){
   await p.waitForFunction(id=>{
     const a=snapshot().state.views[0]
     const span=ShanPlaces.lookup[id].view[2]
     return a.chosen===id&&!a.entire&&Math.abs(a.at.span-span)<.001
   },id)
   await button('back').waitFor()
   assert.equal(await p.locator('.shan-resonance button:visible').count(),0)
 }
 try{
   for(const hash of ['','#shan/all']){
     await open(hash)
     if(!hash){
       assert.equal((await view()).entire,!phone)
       if(phone)await p.keyboard.press('0')
     }
     await whole()
     await button('era:4').waitFor()
     assert.equal(await p.locator('.shan-resonance button:visible').count(),0)
   }
   for(const [site,id,period,other,to] of visits){
     await open('#shan/'+site)
     await arrived(site)
     await press('tools');await press('tour')
     assert.equal(await p.locator('[data-shan="tour"]').getAttribute('aria-pressed'),'true')
     const start=await view()
     await roll(site)
     await marks(id,period)
     if(site==='barge'&&phone){
       // Keep the trace after rotating across the folded-view threshold.
       for(const [w,h] of [[844,390],[320,568],[width,height]]){
         await p.setViewportSize({width:w,height:h})
         await marks(id,period)
       }
     }
     await press('echo:'+other)
     if(site==='player'){
       await p.waitForFunction(()=>{
         const a=snapshot().state.art
         return a?.id==='banquet'&&ShanSilk.folios[a.id].points[a.chosen]?.[0]==='听乐'
       })
       await press('leave')
     }
     await arrived(to)
     if(site==='qinRock'){
       assert.equal((await view()).reading,'boya')
       await press('closeText')
     }
     await press('back')
     await marks(id,other)
     await press('wide')
     await arrived(site)
     const end=await view()
     assert.equal(end.history.length,0)
     assert.equal(end.ride?.id,start.ride?.id)
     if(!end.ride)assert.ok(Math.hypot(end.at.x-start.at.x,end.at.z-start.at.z)<.01)
     assert.ok(Math.abs(end.at.yaw-start.at.yaw)<.002)
     console.log(device,site,'→',to,'→',id,'→',site)
   }
   assert.deepEqual(errors,[])
 }catch(e){
   const v=await view().catch(()=>null)
   console.error(device,p.url(),v&&[v.chosen,v.at.span,v.weft,v.period,v.inEcho,v.history.map(s=>s.chosen)],errors.slice(0,3))
   throw e
 }finally{await p.context().close()}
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
