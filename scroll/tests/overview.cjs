// With serve.py running, use NODE_PATH to locate Playwright and WEBKIT_PATH
// for the optional WebKit executable. No production clocks or lenses mocked.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=(process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1')+'#shan/all'

// Observe the real camera submitted to the renderer. The full scroll keeps
// being rendered on a separate pass while its smaller living view expands.
function observe(create){
 return (...args)=>{
   const world=create(...args),render=world.render
   window.gazes=[]
   world.render=(t,dt,v,o)=>{
     if(o.ridge||(!o.incline&&!v.second)){
       const camera=world.vision.camera
       const {x,y,z}=camera.position
       gazes.push({x,y,z,gap:y-world.ground(x,z),aimX:v.x,aimZ:v.z,
         yaw:camera.rotation.y,span:v.span,aperture:v.aperture,upper:!!o.ridge})
     }
     return render(t,dt,v,o)
   }
   return world
 }
}
// Record the listener poses sent to the live sound engine. A pointer can
// cross a landscape without moving the listener or selecting a new era.
function observeEar(create){
 window.listenersSeen=[]
 return (...args)=>{
   const ear=create(...args),pose=ear.pose
   ear.pose=(at,...rest)=>{
     listenersSeen.push([at.x,at.z,at.span])
     return pose.call(ear,at,...rest)
   }
   return ear
 }
}
const arc=a=>Math.atan2(Math.sin(a),Math.cos(a))
function checkTrace(frames){
 assert.ok(frames.length>1,'No camera motion captured')
 for(const f of frames){
   assert.ok([f.x,f.y,f.z,f.span,f.yaw,f.aperture].every(Number.isFinite)&&f.span>0)
   assert.ok(f.gap>.08,'Eye touched the ground '+JSON.stringify(f))
 }
 const turn=frames.slice(1).reduce((s,f,i)=>s+Math.abs(arc(f.yaw-frames[i].yaw)),0)
 const short=Math.abs(arc(frames.at(-1).yaw-frames[0].yaw))
 assert.ok(turn<=short+.022,'A long turn through '+turn+' radians, expected '+short)
 return turn
}
function checkOpening(frames){
 checkTrace(frames)
 assert.ok(frames[0].upper&&!frames.at(-1).upper,'Must cross from upper scene to live camera')
 for(let i=1;i<frames.length;i++){
   const a=frames[i-1],b=frames[i]
   assert.ok(b.span<=a.span+.001&&b.aperture>=a.aperture-.001,'The framing slipped back')
   assert.ok(Math.hypot(b.aimX-a.aimX,b.aimZ-a.aimZ)<.01,'The point of interest jumped')
   if(a.upper&&!b.upper)assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)/b.span<.12,
     'The camera jumped at the join '+JSON.stringify([a,b]))
 }
}
async function test(browser,narrow=false,reduced=false){
 const viewport=narrow?{width:390,height:844}:{width:1200,height:750}
 const {width:w,height:h}=viewport
 const p=await browser.newPage({viewport,hasTouch:narrow,isMobile:narrow,reducedMotion:reduced?'reduce':'no-preference'})
 const engine=browser.browserType().name()
 const device=engine+' '+w+(reduced?' reduced motion':'')
 const errors=[]
 p.setDefaultTimeout(13500)
 p.on('pageerror',e=>errors.push(e.stack||e.message))
 p.on('console',m=>{if(/shader error|GL_INVALID|WebGL: CONTEXT_LOST/.test(m.text()))errors.push(m.text().slice(0,200))})
 await p.route('**/expanse/world.js',async route=>{
   const response=await route.fetch()
   // Keep ShanWorld.steps and forward its prepared scene to the observer.
   await route.fulfill({response,body:await response.text()+'\n;window.ShanWorld=Object.assign(('+observe+')(window.ShanWorld),window.ShanWorld)'})
 })
 await p.route('**/expanse/sound.js',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+'\n;window.ShanEar=('+observeEar+')(window.ShanEar)'})
 })
 const state=()=>p.evaluate(()=>snapshot().state.views[0])
 const frames=()=>p.evaluate(()=>gazes)
 const reset=()=>p.evaluate(()=>{gazes.splice(0,gazes.length-1)})
 const button=key=>p.locator('[data-shan="'+key+'"]:visible').first()
 const key=k=>p.keyboard.press(k)
 async function enableTour(){
   const mode=p.locator('[data-shan="tour"]')
   assert.equal(await mode.getAttribute('aria-pressed'),'false')
   for(const id of ['tools','tour'])await (narrow?button(id).tap():button(id).click())
   assert.equal(await mode.getAttribute('aria-pressed'),'true')
 }
 const dates=()=>p.locator('.shan-dates button').evaluateAll(list=>list.map(q=>{
   const r=q.getBoundingClientRect()
   return r.x+r.width/2
 }))
 async function see(id){
   // Wait for the actual eye to arrive. A newly requested label can be
   // on screen before the lens has covered the distance across the sheet.
   await p.waitForFunction(([id,portrait])=>{
     const [x,z,span]=ShanPlaces.lookup[id].view
     const frame=window.gazes?.at(-1)
     const note=document.querySelector('.shan-brush-note')
     return frame?.upper&&Math.hypot(frame.aimX-x,frame.aimZ-z)<.01&&
       Math.abs(frame.span/span-1)<.36&&(portrait||(!note.hidden&&note.dataset.era===id))
   },[id,narrow])
 }
 async function position(period,bank){
   const expected='#shan/all?era='+period+(bank===1?'':'&bank='+bank)
   await p.waitForFunction(hash=>location.hash===hash,expected)
   const s=await state()
   assert.deepEqual([s.entire,s.period,s.bank],[true,period,bank])
 }
 async function enter(id){
   await p.waitForFunction(id=>{
     const a=snapshot().state.views[0],f=gazes.at(-1)
     return a.chosen===id&&f&&!f.upper&&Math.abs(f.span-ShanPlaces.lookup[id].view[2])<.001
   },id)
   assert.ok(new URL(p.url()).hash.startsWith('#shan/'+id+'?eye='),p.url())
 }
 try{
   await p.goto(base)
   await p.waitForFunction(()=>window.gazes?.length>=2)
   await button('era:5').waitFor()
   const xs=await dates()
   const windows=await p.evaluate(()=>ShanCourse.windows.map(row=>row.map(a=>a[0])))
   assert.equal(windows.length,9)
   for(const row of windows)assert.equal(new Set(row).size,3,JSON.stringify(row))
   const initialAddress=await p.evaluate(()=>active.snapshot(true).views[0])
   assert.ok(initialAddress.entire&&!initialAddress.traceEra)
   assert.equal(await button('glance').count(),0)
   assert.ok(!(await frames()).some(f=>f.upper),'A preview opened before an era was selected')
   if(!narrow){
     const muted=await p.evaluate(()=>snapshot().state.silent)
     await p.mouse.move(xs[1],h*.55)
     await p.waitForTimeout(450)
     assert.equal(await p.evaluate(()=>snapshot().state.silent),muted)
     if(muted)await button('sound').click()
     await p.waitForFunction(()=>listenersSeen.length>1)
     await p.mouse.move(xs[7],h*.415)
     await p.waitForTimeout(550)
     assert.equal(await button('glance').count(),0)
     assert.ok(!(await frames()).some(f=>f.upper),'A passing mouse opened a second camera')
     assert.deepEqual(await p.evaluate(()=>active.snapshot(true).views[0]),initialAddress)
     assert.ok(await p.evaluate(()=>listenersSeen.every(a=>a.every((n,i)=>n===listenersSeen[0][i]))),
       'A passing mouse moved the listener')
   }
   await enableTour()
   const select=async(i,v)=>{
     const offset=i===0?34:-34
     await p.mouse.move(xs[i]+offset,h*v)
     await p.mouse.down()
     if(!(await state()).traceEra)await p.waitForTimeout(480)
     await p.mouse.move(xs[i],h*v)
     await p.mouse.up()
   }
   if(reduced){
     // An intentional drag can select all 27 addresses, including the
     // margins of the sheet, without making the camera leave the overview.
     const seen=[]
     for(const [i,row] of windows.entries())for(const [j,id] of row.entries()){
       await select(i,[.418,.546,.701][j])
       await see(id)
       const note=button('glance')
       assert.ok((await note.getAttribute('aria-label')).includes(await note.locator('b').innerText()))
       const r=await note.boundingBox()
       assert.ok(r.x>=0&&r.y>=0&&r.x+r.width<=w&&r.y+r.height<=h,id+' note clipped')
       const f=await p.evaluate(()=>gazes.at(-1))
       assert.ok(f.gap>.08,id+' below ground')
       seen.push(id)
     }
     assert.ok((await state()).entire)
     console.log(device,seen.length,'views without leaving the overview')
   }else if(narrow){
     // Chromium supports multi-event touchscreen drags through CDP.
     // WebKit uses its real pointer recognizer for the same drag and a
     // native touchscreen tap for opening the site and going back.
     const session=engine==='chromium'?await p.context().newCDPSession(p):null
     async function drag(x,y,u,v){
       if(session){
         const send=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
         for(let i=0;i<=10;i++)await send(i?'touchMove':'touchStart',[
           {id:1,x:x+(u-x)*i/10,y:y+(v-y)*i/10}
         ])
         await send('touchEnd',[])
       }else{
         await p.mouse.move(x,y)
         await p.mouse.down()
         await p.mouse.move(u,v,{steps:10})
         await p.mouse.up()
       }
     }
     // Choose a first landscape explicitly. After that the lower part
     // of the portrait fold remains available for moving across time.
     await key('ArrowLeft');await see(windows[3][1])
     await key('ArrowRight');await see('he')
     await drag(xs[3],h*.66,xs[5],h*.66)
     await see('arch');await position(5,1)
     // A mouse moving to the start of a gesture now also selects an era
     // in guided mode. Keep a vertical sweep over the same date.
     const sweepX=session?w*.67:xs[5]
     await drag(sweepX,h*.3,sweepX,h*.15)
     await see('pine');await position(5,0)
     await drag(sweepX,h*.15,sweepX,h*.455)
     await see('westLake');await position(5,2)
     await reset()
     await p.touchscreen.tap(w*.5,h*.26)
     await enter('westLake')
     const opening=await frames()
     checkOpening(opening)
     await button('back').tap()
     await position(5,2);await see('westLake')
     await p.reload()
     await see('westLake');await position(5,2)
     await enableTour()
     await drag(xs[5],h*.66,xs[2],h*.66)
     await see('capes');await position(2,1)
     await reset()
     await drag(xs[2],h*.66,xs[2],h*.727)
     await see('lotus');await position(2,2)
     const turn=checkTrace(await frames())
     console.log(device,session?'touch drag':'pointer drag','and touch open',opening.length,'frames, turn',turn.toFixed(3))
   }else{
     await select(5,.415);await see('pine')
     await select(5,.55);await see('arch')
     await select(5,.7);await see('westLake')
     await reset()
     await p.mouse.click(xs[5],h*.228)
     await enter('westLake')
     const opening=await frames()
     checkOpening(opening)
     await p.goBack()
     await position(5,2);await see('westLake')
     await p.reload()
     await see('westLake');await position(5,2)
     await enableTour()
     await key('ArrowUp');await see('arch');await position(5,1)
     await key('ArrowLeft');await see('he');await position(4,1)
     await p.mouse.wheel(w*.09,0)
     await see('arch');await position(5,1)
     await select(2,.55);await see('capes')
     await reset()
     await select(8,.695);await see('rail')
     const turn=checkTrace(await frames())
     await select(5,.55);await see('arch')
     // Enter can follow an arrow before the new view has settled.
     await key('ArrowUp');await key('Enter')
     await enter('pine')
     const back=(await state()).history.at(-1)
     assert.deepEqual([back.period,back.bank],[5,0])
     await p.goBack()
     await position(5,0);await see('pine')
     console.log(device,'passive hover, drag, wheel, keyboard, browser Back',opening.length,'frames, turn',turn.toFixed(3))
   }
   assert.deepEqual(errors,[],device)
 }catch(e){
   console.error(device,p.url(),await state().then(v=>[v.period,v.bank,v.chosen]).catch(()=>''),errors)
   throw e
 }finally{await p.context().close()}
}
;(async()=>{
 for(const engine of process.env.WEBKIT_PATH?[chromium,webkit]:[chromium]){
   const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
     {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
   try{await test(browser,false,true);await test(browser);await test(browser,true)}
   finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
