// Playwright against serve.py. WEBKIT_PATH adds WebKit desktop.
// The phone uses Chromium's native touch stream, including a second finger
// joining an existing drag. All journeys run at normal animation speed.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'

// Capture actual scene passes. A caption alone does not prove that both
// live views were rendered or that they correspond to their eventual panes.
function observe(create){
 return canvas=>{
   const world=create(canvas),draw=world.render
   window.duet={eyes:[],fold:[],split:[]}
   world.render=(t,dt,v,o)=>{
     const result=draw(t,dt,v,o)
     const {x,z,span,left,width,height,bottom=0}=v
     if(o.diptych)duet.eyes.push({t,mode:o.diptych,x,z,span,left,width,height,bottom})
     if(v.fan)duet.fold.push({...v.fan})
     if(v.split&&!o.ridge)duet.split.push({t,x,z,span,left,width,height,bottom})
     return result
   }
   return world
 }
}
const close=(a,b)=>Math.abs(a-b)<.002
function compare(a,b){
 for(const k of ['x','z','span','pitch','yaw'])assert.ok(close(a[k],b[k]),k+' '+JSON.stringify([a,b]))
}

async function run(browser,phone){
 const viewport=phone?{width:390,height:844}:{width:1440,height:900}
 const device=browser.browserType().name()+' '+viewport.width
 const p=await browser.newPage({viewport,isMobile:phone,hasTouch:phone,reducedMotion:'no-preference'})
 const client=phone&&await p.context().newCDPSession(p)
 const errors=[]
 p.setDefaultTimeout(8500)
 p.on('pageerror',e=>errors.push(e.stack||e.message))
 p.on('console',m=>{if(/shader error|GL_INVALID|WebGL: CONTEXT_LOST/.test(m.text()))errors.push(m.text().slice(0,160))})
 await p.route('**/expanse/world.js',async r=>{
   const response=await r.fetch()
   await r.fulfill({response,body:await response.text()+'\n;window.ShanWorld=('+observe+')(window.ShanWorld)'})
 })
 await p.addInitScript(()=>{
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{window.shared=url}}})
   window.dateClicks=[]
   document.addEventListener('click',e=>{
     const key=e.target.closest('button')?.dataset.shan
     if(key?.startsWith('era:'))dateClicks.push(key)
   })
 })
 const state=()=>p.evaluate(()=>snapshot().state)
 const ready=n=>p.waitForFunction(n=>snapshot().state.views?.length===n&&document.querySelectorAll('.shan-pane').length===n,n)
 const button=id=>p.locator('[data-shan="'+id+'"]:visible').first()
 const press=id=>phone?button(id).tap():button(id).click()
 const coords=i=>button('era:'+i).evaluate(b=>{
   const {x,y,width,height}=b.getBoundingClientRect()
   const u=x+width/2,v=y+height/2
   if(!b.contains(document.elementFromPoint(u,v)))throw Error('Obscured era '+b.textContent)
   return {x:u,y:v}
 })
 const touch=(type,points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(({x,y},id)=>({id,x,y}))})
 async function down(a){
   if(phone)return touch('touchStart',[a])
   await p.mouse.move(a.x,a.y)
   await p.mouse.down()
 }
 const up=()=>phone?touch('touchEnd',[]):p.mouse.up()
 async function move(a,b,n=10){
   if(!phone)return p.mouse.move(b.x,b.y,{steps:n})
   for(let j=1;j<=n;j++)await touch('touchMove',[{x:a.x+(b.x-a.x)*j/n,y:a.y+(b.y-a.y)*j/n}])
 }
 async function open(){
   await p.goto('about:blank')
   await p.goto(base+'#shan/all')
   await ready(1)
   await button('era:8').waitFor()
   await p.waitForFunction(()=>snapshot().state.views[0].entire)
   await p.waitForTimeout(140)
 }
 async function preview(first,second,bank){
   // Wait for two renders of the same target and for the wash to clear.
   await p.waitForFunction(([i,j,k])=>{
     const frames=duet.eyes.slice(-4)
     const a=ShanCourse.scene(i,1),b=ShanCourse.scene(j,k)
     return duet.fold.at(-1)?.opacity>.99&&frames.length===4&&frames.every((f,n)=>{
       const [x,z,span]=(n%2?b:a).site.view
       return Math.hypot(f.x-x,f.z-z,f.span-span)<.001
     })
   },[first,second,bank])
   const report=await p.evaluate(([i,j,k])=>{
     const expected=[ShanCourse.scene(i,1),ShanCourse.scene(j,k)]
     const labels=[...document.querySelectorAll('.shan-ribbon span')].map(el=>{
       const r=el.getBoundingClientRect()
       return {text:el.textContent.trim(),u:(r.x+r.width/2)/innerWidth,v:(r.y+r.height/2)/innerHeight,
         whole:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&getComputedStyle(el).visibility==='visible'}
     })
     const dx=[...document.querySelectorAll('.shan-ribbon circle')].map((dot,n)=>{
       const button=document.querySelectorAll('.shan-dates button')[n?j:i]
       const a=dot.getBoundingClientRect(),b=button.getBoundingClientRect()
       return Math.abs(a.x+a.width/2-b.x-b.width/2)
     })
     return {labels,dx,clicks:dateClicks,targets:expected.map(s=>s.site.id),
       titles:expected.map(s=>ShanPlaces.eras[s.index][1]+'　'+s.title),eyes:duet.eyes.slice(-2)}
   },[first,second,bank])
   assert.deepEqual(report.labels.map(o=>o.text),report.titles)
   assert.ok(report.dx.length===2&&report.dx.every(d=>d<2),'Misaligned dates '+JSON.stringify(report.dx))
   const [a,b]=report.eyes
   assert.equal(a.t,b.t)
   assert.equal(a.mode,phone?'rows':'columns')
   assert.ok(phone?a.bottom===a.height&&!b.bottom:b.left===a.width&&!a.left)
   for(const [i,l] of report.labels.entries()){
     assert.ok(l.whole&&Math.abs(l.u-(phone?.5:i?.75:.25))<.05&&
       Math.abs(l.v-(phone?i?.51:.24:.43))<.055,'Misplaced title '+JSON.stringify(l))
   }
   const s=await state()
   assert.ok(s.views.length===1&&s.views[0].entire&&!s.art)
   assert.deepEqual(report.clicks,[])
   return report.targets
 }
 async function gather(first,second,banks=[]){
   const a=await coords(first),b=await coords(second)
   await down(a)
   await move(a,b)
   let targets=await preview(first,second,1),last=b
   for(const bank of banks){
     // An untouched portrait scroll has no upper preview. Only a real
     // fold shifts the three selectable bands into the lower landscape.
     const folded=await p.locator('.shan.tall-scroll').count()
     const v=(folded?[.575,.661,.719]:[.423,.552,.701])[bank]
     const goal={x:b.x,y:v*p.viewportSize().height}
     await move(last,goal)
     targets=await preview(first,second,bank)
     last=goal
   }
   await up()
   await ready(2)
   await p.waitForTimeout(280)
   const s=await state()
   assert.deepEqual(s.views.map(o=>o.chosen),targets)
   assert.deepEqual(s.views.map(o=>o.bank),[1,banks.at(-1)??1])
   assert.deepEqual(s.views.map(o=>o.period),[first,second])
   assert.equal(s.activeIndex,1)
   assert.ok(s.views.every(o=>!o.entire&&o.history.at(-1)?.entire))
   const track=await p.evaluate(()=>({clicks:dateClicks,eyes:duet.eyes.slice(-2),split:duet.split.slice(0,2),
     progress:duet.fold.map(o=>o.progress),gone:!document.querySelector('.shan.dipping,.shan.joining,.gathering')}))
   assert.deepEqual(track.clicks,[])
   assert.ok(track.gone&&track.progress.some(q=>q>.3&&q<.9))
   assert.equal(track.split.length,2)
   for(let i=0;i<2;i++){
     const l=track.eyes[i],r=track.split[i]
     assert.ok(Math.hypot(l.x-r.x,l.z-r.z,l.span-r.span)<.002,'Preview changed at release')
   }
   console.log(device,first,'→',second,banks.join(','),targets.join(' | '),track.progress.length,'preview frames')
   return targets
 }
 async function refold(ids,side,esc){
   const before=await state()
   assert.equal(before.activeIndex,side)
   if(esc)await p.keyboard.press('Escape')
   else await press('fold')
   await ready(1)
   const one=await state()
   assert.equal(one.views[0].chosen,ids[side])
   compare(before.views[side].at,one.views[0].at)
   await press('fold')
   await ready(2)
   const restored=await state()
   assert.equal(restored.activeIndex,side)
   assert.deepEqual(restored.views.map(o=>o.chosen),ids)
   restored.views.forEach((o,i)=>compare(before.views[i].at,o.at))
 }
 async function changeSide(i){
   const {width:w,height:h}=p.viewportSize()
   const a={x:w*(phone?.51:.24+i*.5),y:h*(phone?.245+i*.5:.54)}
   const before=await state()
   await down(a)
   await move(a,{x:a.x+32,y:a.y+9})
   await up()
   await p.waitForTimeout(940)
   const after=await state()
   assert.equal(after.activeIndex,i)
   compare(before.views[1-i].at,after.views[1-i].at)
   const old=before.views[i].at,next=after.views[i].at
   assert.ok(Math.hypot(next.x-old.x,next.z-old.z,next.yaw-old.yaw)>.03,'Selected pane did not move')
 }
 async function share(){
   const previous=await state()
   await press('tools')
   await press('link')
   await p.waitForFunction(()=>window.shared?.includes('fold='))
   const url=await p.evaluate(()=>shared)
   await p.goto('about:blank')
   await p.goto(url)
   await ready(2)
   await p.waitForTimeout(200)
   const fresh=await state()
   assert.equal(fresh.activeIndex,previous.activeIndex)
   fresh.views.forEach((v,i)=>{
     assert.equal(v.chosen,previous.views[i].chosen)
     assert.equal(v.history.length,0)
     compare(previous.views[i].at,v.at)
   })
 }
 async function cancel(){
   const a=await coords(0),b=await coords(8)
   await down(a);await move(a,b)
   await p.locator('.shan.dipping').waitFor()
   await p.keyboard.press('Escape')
   await up()
   await down(b);await move(b,a);await move(a,b);await up()
   await p.waitForTimeout(1150)
   assert.ok((await state()).views[0].entire)
   assert.deepEqual(await p.evaluate(()=>dateClicks),[])
   assert.equal(await p.locator('.shan.dipping,.shan.split').count(),0)
 }
 async function pinch(){
   const a=await coords(0),b=await coords(8),c=await coords(3),d=await coords(5)
   // Add a second contact while carrying a date. Both fingers now move
   // towards each other, so the scroll should remain at its widest.
   await down(c);await move(c,b)
   await touch('touchStart',[b,a])
   for(let i=1;i<=13;i++)await touch('touchMove',[{x:b.x-i*4,y:b.y},{x:a.x+i*4,y:a.y}])
   await up()
   await p.waitForTimeout(480)
   assert.ok((await state()).views[0].entire,'A stale finger position reversed the pinch')
   await touch('touchStart',[c,d])
   for(let i=1;i<=15;i++)await touch('touchMove',[{x:c.x-i*7,y:c.y},{x:d.x+i*7,y:d.y}])
   await up()
   await p.waitForFunction(()=>snapshot().state.views[0].at.span<1200)
   await p.waitForTimeout(960)
   const s=await state()
   assert.ok(s.views.length===1&&!s.views[0].entire&&!s.views[0].chosen)
   assert.deepEqual(await p.evaluate(()=>dateClicks),[])
 }
 try{
   await open()
   const pair=await gather(phone?8:0,phone?0:8)
   await refold(pair,1,true)
   await changeSide(0)
   await refold(pair,0,false)
   await changeSide(1)
   await share()
   await changeSide(0)
   await share()
   for(const banks of [[2,1,0],[1],[0,1,2]]){
     if(phone&&banks.at(-1)===2)await p.setViewportSize({width:320,height:568})
     await open()
     await gather(4,5,banks)
   }
   if(phone)await p.setViewportSize(viewport)
   await open()
   await cancel()
   if(phone)await pinch()
   for(const index of [0,8]){
     await open()
     await press('era:'+index)
     await p.waitForFunction(index=>{
       const v=snapshot().state.views[0]
       return !v.entire&&Math.abs(v.at.span-ShanCourse.era(index).span)<.01
     },index)
     assert.equal((await state()).views.length,1)
   }
   assert.deepEqual(errors,[])
   console.log(device,'folds, independent views, sharing, cancellation and single-tap dates passed')
 }catch(e){
   console.error(device,p.url(),await state().catch(()=>null).then(s=>s?.views?.map(v=>[v.chosen,v.bank,v.period,v.at.span])),
     await p.locator('.shan-ribbon span').allTextContents(),errors.slice(0,2))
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
