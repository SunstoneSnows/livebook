// Start serve.py first. Run node tests/performance.cjs > /tmp/astra.jsonl
// PERF_DEVICE=desktop|phone|both, ASTRA_URL=http://127.0.0.1:8763/
// PERF_RUSH=1 skips the initial idle period to test immediate input.
// PERF_NETWORK=1 runs just opening and a first drag (defaults to phone).
// Optional PERF_CPU=4 slows the Chromium main thread in CDP.
// It uses 60ms latency, 1.5 MB/s down, 1 MB/s up in a fresh browser context.
// Run serially on the same hardware. Repeat for a warm driver shader cache.
// Timing covers actual world submissions, not monitor presentation or GPU time.
// Retain the normal motion, renderer, resources, frame scheduling and network.
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const network=process.env.PERF_NETWORK==='1'
const cpuRate=Number(process.env.PERF_CPU||1)
assert(Number.isFinite(cpuRate)&&cpuRate>=1)
const device=process.env.PERF_DEVICE||(network?'phone':'both')
const round=x=>Math.round(x*10)/10
const sum=values=>values.reduce((a,b)=>a+b,0)
const report=data=>console.log(JSON.stringify(data))

// Install at document creation rather than intercepting script requests.
// No continuous RAF observer: a sleeping page must remain asleep.
function instrument(){
 const now=()=>performance.now()
 const metrics=window.__perf={start:0,frames:[],models:[],tasks:[],init:{},steps:{}}
 performance.setResourceTimingBufferSize(1500)
 let batch=null,world
 const reset=()=>Object.assign(metrics,{links:0,syncMs:0,framebuffers:0,freed:0,audioContextMs:0,mainPasses:0,sceneUpdates:0})
 reset()
 // The first click can also open a system audio device.
 if(window.AudioContext)window.AudioContext=new Proxy(AudioContext,{construct(target,args,self){
   const start=now(),context=Reflect.construct(target,args,self)
   metrics.audioContextMs+=now()-start
   return context
 }})
 const observer=new PerformanceObserver(entries=>{
   for(const entry of entries.getEntries())metrics.tasks.push([entry.startTime,entry.duration])
 })
 observer.observe({type:'longtask',buffered:true})
 const gl=WebGL2RenderingContext.prototype
 for(const [method,key] of Object.entries({linkProgram:'links',createFramebuffer:'framebuffers',deleteFramebuffer:'freed'})){
   const original=gl[method]
   gl[method]=function(...args){metrics[key]++;return original.apply(this,args)}
 }
 // Time only the status queries made by the app. Do not issue any extra
 // shader queries or gl.finish() calls that would serialize GPU and CPU.
 for(const method of ['getProgramInfoLog','getProgramParameter','getShaderInfoLog']){
   const original=gl[method]
   gl[method]=function(...args){
     const start=now(),value=original.apply(this,args)
     metrics.syncMs+=now()-start
     return value
   }
 }
 // Generator creation is lazy. Time the actual next() calls, never the
 // browser turns between batches. World includes its nested builders.
 function timedSteps(name,iterator){
   const next=iterator.next,times=[]
   iterator.next=function(...args){
     const start=now(),item=next.apply(this,args),end=now()
     if(!times.length){
       metrics.steps[name]={start,times}
       metrics.init[name]=0
       if(name==='ShanWorld')metrics.init.worldStart=start
     }
     times.push(end-start)
     metrics.init[name]+=end-start
     if(item.done)metrics.steps[name].end=end
     return item
   }
   return iterator
 }
 for(const name of ['ShanVision','ShanLand','ShanDecor','ShanHabitat','ShanCountryside','ShanWaterways','ShanWorld']){
   Object.defineProperty(window,name,{configurable:true,set(factory){
     const observed=new Proxy(factory,{
       get(target,key,receiver){
         const value=Reflect.get(target,key,receiver)
         if(key!=='steps'||typeof value!=='function')return value
         return function(...args){return timedSteps(name,Reflect.apply(value,this,args))}
       },
       apply(target,self,args){
         const start=now(),result=Reflect.apply(target,self,args)
         // ShanWorld(canvas,prepared) only hands back the finished world.
         // Older readers and synchronous studies still build it here.
         if(!metrics.steps[name]){
           metrics.init[name]=now()-start
           if(name==='ShanWorld')metrics.init.worldStart=start
         }
         if(name==='ShanWorld'&&result!==world)watchWorld(result)
         return result
       }
     })
     Object.defineProperty(window,name,{configurable:true,writable:true,value:observed})
   }})
 }
 function watchWorld(w){
   world=w
   const {renderer,scene,camera}=world.vision
   const render=renderer.render,draw=world.render
   const update=scene.updateMatrixWorld
   scene.updateMatrixWorld=function(...args){
     if(batch)metrics.sceneUpdates++
     return update.apply(this,args)
   }
   for(const zone of w.zones){
     let building=false
     for(const op of ['build','prepare']){
       const original=zone[op]
       if(!original)continue
       zone[op]=function(...args){
         if(zone.model||building)return original.apply(this,args)
         building=true
         const start=now(),value=original.apply(this,args)
         building=false
         metrics.models.push({zone:zone.name,op,ms:now()-start})
         const update=zone.model?.update
         if(update)zone.model.update=function(...params){
           const start=now(),value=update.apply(this,params),ms=now()-start
           if(ms>4)metrics.models.push({zone:zone.name,op:'update',ms,span:params[6]?.span})
           return value
         }
         return value
       }
     }
   }
   renderer.render=function(s,c,...args){
     const info=renderer.info
     const calls=info.autoReset?0:info.render.calls,triangles=info.autoReset?0:info.render.triangles
     const start=now(),value=render.call(this,s,c,...args)
     if(batch){
       batch.calls+=info.render.calls-calls
       batch.triangles+=info.render.triangles-triangles
       if(s===scene&&c===camera)metrics.mainPasses++
       if(s===scene&&c!==camera){batch.mirrors++;batch.mirrorMs+=now()-start}
     }
     return value
   }
   // Both halves, plus any portrait inset, are one animation frame.
   world.render=function(t,dt,view,opts){
     if(!batch){
       batch={start:now(),calls:0,triangles:0,mirrors:0,mirrorMs:0,ridges:0,links:metrics.links,syncMs:metrics.syncMs}
       queueMicrotask(()=>{
         batch.links=metrics.links-batch.links
         batch.syncMs=metrics.syncMs-batch.syncMs
         if(batch.links>=4){
           batch.pointLights=0
           scene.traverseVisible(o=>{if(o.isPointLight&&o.layers.test(camera.layers))batch.pointLights++})
         }
         metrics.frames.push(batch)
         batch=null
       })
     }
     if(opts.ridge)batch.ridges++
     else if(!view.left){batch.span=view.span;batch.x=view.x}
     const value=draw.apply(this,arguments)
     batch.end=now()
     return value
   }
 }
 metrics.take=()=>{
   const {renderer}=world.vision,info=renderer.info
   const {start,links,syncMs,framebuffers,freed,audioContextMs}=metrics
   const frames=metrics.frames.splice(0),models=metrics.models.splice(0),tasks=metrics.tasks.splice(0)
   const {mainPasses,sceneUpdates}=metrics
   const end=metrics.start=now()
   reset()
   return {start,end,frames,models,tasks,links,syncMs,framebuffers,freed,audioContextMs,mainPasses,sceneUpdates,
     loaded:world.zones.filter(z=>z.model).length,programs:info.programs.length,...info.memory}
 }
}

function summary(data){
 const {frames,models,tasks,links,syncMs,framebuffers,freed,audioContextMs,start,end,...resources}=data
 const elapsed=end-start,n=frames.length
 const gaps=frames.slice(1).map((f,i)=>f.end-frames[i].end).sort((a,b)=>a-b)
 const cpu=frames.map(f=>f.end-f.start).sort((a,b)=>a-b)
 const quantile=(list,q)=>list.length?round(list[Math.ceil(list.length*q)-1]):null
 const heavy=frames.filter(f=>f.links>=4||f.end-f.start>33.34)
   .sort((a,b)=>(b.end-b.start)-(a.end-a.start)).slice(0,6)
   .map(f=>({span:round(f.span),cpuMs:round(f.end-f.start),links:f.links,syncMs:round(f.syncMs),
     lights:f.pointLights,mirrorMs:round(f.mirrorMs)}))
 const work=models.filter(m=>m.ms>4&&m.op!=='prepare').sort((a,b)=>b.ms-a.ms)
   .map(m=>({...m,ms:round(m.ms),span:m.span==null?undefined:round(m.span)}))
 const preparation=models.filter(m=>m.op==='prepare')
 for(const zone of new Set(preparation.map(m=>m.zone))){
   const times=preparation.filter(m=>m.zone===zone).map(s=>s.ms).sort((a,b)=>a-b)
   work.push({zone,op:'prepare',steps:times.length,ms:round(sum(times)),p95:quantile(times,.95),max:quantile(times,1)})
 }
 return {ms:round(elapsed),frames:n,submitsPerSec:round(n*1000/elapsed),
   gapMs:{p50:quantile(gaps,.5),p95:quantile(gaps,.95),max:quantile(gaps,1),over50:gaps.filter(x=>x>50).length},
   worldCpuMs:{p95:quantile(cpu,.95),max:quantile(cpu,1),perSec:round(sum(cpu)*1000/elapsed)},
   callsPerFrame:n?round(sum(frames.map(f=>f.calls))/n):null,
   trianglesPerFrame:n?Math.round(sum(frames.map(f=>f.triangles))/n):null,
   mirrors:sum(frames.map(f=>f.mirrors)),ridges:sum(frames.map(f=>f.ridges)),
   framebuffers,freed,links,syncMs:round(syncMs),audioContextMs:round(audioContextMs),
   longTasks:tasks.length,longestTaskMs:Math.max(0,...tasks.map(t=>t[1])),heavy,work,...resources}
}

async function run(browser,phone){
 const device=phone?'phone':'desktop'
 const viewport=phone?{width:390,height:844}:{width:1280,height:800}
 const page=await browser.newPage({viewport,hasTouch:phone,isMobile:phone,deviceScaleFactor:phone?3:1})
 const errors=[]
 page.setDefaultTimeout(20000)
 page.on('pageerror',e=>errors.push(e.stack))
 page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|context lost/i.test(m.text()))errors.push(m.text().slice(0,280))})
 const cdp=await page.context().newCDPSession(page)
 const wait=ms=>page.waitForTimeout(ms)
 const readCpu=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
 let previous
 const mark=async phase=>{
   const data=await page.evaluate(()=>__perf.take())
   assert.equal(data.sceneUpdates,data.mainPasses,phase+' should update the scene once per view, including reflections')
   const current=await readCpu()
   const taskMsPerSec=round(1000*(current.TaskDuration-previous.TaskDuration)/(current.Timestamp-previous.Timestamp))
   previous=current
   const heap=await cdp.send('Runtime.getHeapUsage')
   report({device,phase,...summary(data),taskMsPerSec,heapMiB:round(heap.usedSize/1048576),backingMiB:round(heap.backingStorageSize/1048576)})
   assert.deepEqual(errors,[])
 }
 const click=cmd=>page.locator('[data-shan="'+cmd+'"]:visible').first().click()
 async function arrive(phase){
   await page.waitForFunction(()=>{
     const targets=active.snapshot(true).views
     return active.snapshot().views.every(({at},i)=>['x','z','span','yaw','pitch'].every(k=>Math.abs(at[k]-targets[i].at[k])<.0001))
   })
   await wait(150)
   await mark(phase)
 }
 async function firstDrag(){
   const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:342,id:1}]:[]})
   const startX=await page.evaluate(()=>active.snapshot().views[0].at.x)
   const input=await page.evaluate(()=>performance.now())
   await touch('touchStart',232)
   // Measure through the first changed world submission, not just a target
   // or a snapshot that may still be waiting for the next animation frame.
   const move=await page.evaluate(()=>performance.now())
   await touch('touchMove',176)
   const changed=await page.waitForFunction(({startX,move})=>
     __perf.frames.find(f=>f.start>=move&&Math.abs(f.x-startX)>1),{startX,move},{timeout:3200})
   const {x,end}=await changed.jsonValue()
   await touch('touchEnd')
   report({device,phase:'drag',startX,x,dragMs:round(end),downToSubmitMs:round(end-input),moveToSubmitMs:round(end-move)})
   assert.deepEqual(errors,[])
 }
 try{
   await page.addInitScript(instrument)
   await cdp.send('Performance.enable')
   if(cpuRate>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpuRate})
   if(network){
     await cdp.send('Network.enable')
     await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:60,
       downloadThroughput:1500000,uploadThroughput:1000000,connectionType:'cellular4g'})
   }
   previous=await readCpu()
   await page.goto(url,network?{timeout:45000,waitUntil:'domcontentloaded'}:{})
   await page.waitForFunction(()=>window.__perf.frames.length>=2&&!document.querySelector('#shan-opening:not(.unveiled)'),
     null,{timeout:network?45000:20000})
   const start=await page.evaluate(()=>{
     const canvas=document.querySelector('canvas.mountains')
     const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
     const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
     const init=Object.fromEntries(Object.entries(__perf.init).map(([k,v])=>[k,Math.round(v)]))
     const fcp=performance.getEntriesByName('first-contentful-paint')[0]
     const initSteps={}
     for(const [name,{start,end,times}] of Object.entries(__perf.steps)){
       const sorted=times.slice().sort((a,b)=>a-b)
       const ms=v=>Math.round(v*10)/10
       initSteps[name]={startMs:ms(start),wallMs:ms(end-start),cpuMs:ms(__perf.init[name]),steps:sorted.length,
         p95Ms:ms(sorted[Math.ceil(.95*sorted.length)-1]),maxMs:ms(sorted.at(-1))}
     }
     // Encoded body bytes of completed subresources at this point. Count
     // the document separately and exclude inline data and blob URLs.
     const doc=performance.getEntriesByType('navigation')[0]
     const http={document:doc.encodedBodySize,total:0,by:{},domMs:Math.round(doc.domInteractive),
       firstGap:Math.round(__perf.frames[1].end-__perf.frames[0].end)}
     for(const resource of performance.getEntriesByType('resource')){
       if(!/^https?:/.test(resource.name))continue
       const ext=new URL(resource.name).pathname.match(/\.([a-z0-9]+)$/i)?.[1]||'other'
       const row=http.by[ext]??=[0,0]
       row[0]++;row[1]+=resource.encodedBodySize
       http.total+=resource.encodedBodySize
     }
     return {gpu,buffer:[canvas.width,canvas.height],dpr:devicePixelRatio,initMs:init,
       initSteps,http,fcpMs:fcp?Math.round(fcp.startTime):null,
       firstSubmitMs:Math.round(__perf.frames[0].end)}
   })
   report({device,phase:'navigation',viewport,network,cpuRate,chromium:browser.version(),...start})
   assert(!/swiftshader|llvmpipe|software rasterizer/i.test(start.gpu),'Hardware WebGL 2 required')
   if(start.initSteps.ShanWorld)assert(start.initMs.ShanWorld>0,'Missing world builder time')
   await mark('startup')
   if(network){
     if(phone)await firstDrag()
     return
   }
   if(process.env.PERF_RUSH!=='1'){
     await wait(6000);await mark('warming')
     await wait(1600);await mark('idle')
   }
   const cropped=viewport.width/viewport.height<1.1
   const opening=await page.evaluate(()=>active.snapshot().views[0])
   assert.equal(opening.entire,!cropped)
   assert.equal(await page.locator('[data-shan="wide"]:visible').count(),Number(cropped))
   // Start the desktop round trip from an actual period. A panorama with
   // no history has no previous view to return to.
   if(!cropped){
     assert.equal(await page.locator('.shan-dates button:visible').count(),9)
     await click('era:4');await arrive('tang')
   }
   const first=await page.evaluate(()=>active.snapshot().views[0])
   assert.equal(first.entire,false)
   await click('wide');await arrive('unfold')
   assert(await page.evaluate(()=>active.snapshot().views[0].entire))
   await click('wide');await arrive(cropped?'returnToOpening':'returnToTang')
   const restored=await page.evaluate(()=>active.snapshot().views[0])
   assert.equal(restored.entire,false)
   assert.ok(Math.hypot(restored.at.x-first.at.x,restored.at.z-first.at.z,restored.at.span-first.at.span)<.01)
   await click('wide');await arrive('unfoldAgain')
   assert(await page.evaluate(()=>active.snapshot().views[0].entire))
   assert.equal(await page.locator('.shan-dates button:visible').count(),9)
   await wait(1250);await mark('whole')
   await click('era:5');await arrive('song')
   await click('spot:arch');await arrive('arch')
   await click('spot:market');await arrive('market')
   await click('work:qingming')
   await page.locator('.shan-art.open .shan-image').evaluate(img=>img.decode())
   await wait(1500);await mark('painting')
   await wait(3600);await mark('paintingSettling')
   await wait(1350);await mark('paintingIdle')
   await click('leave')
   await click('fold');await arrive('fold')
   assert.equal(await page.evaluate(()=>active.snapshot().views.length),2)
   await wait(1350);await mark('paired')
   await click('fold')
   await page.evaluate(()=>active.go('player'))
   await arrive('player')
   await click('verse:pipa')
   await page.locator('.shan-fragments').waitFor()
   await wait(1350);await mark('poem')
   await wait(3800);await mark('poemSettling')
   await wait(1350);await mark('poemIdle')
   await click('closeText')
   // Real two-finger pinch on touch screens and continuous desktop wheel input.
   const span=()=>page.evaluate(()=>active.snapshot().views[0].at.span)
   const before=await span()
   if(phone){
     const [x,y]=await page.evaluate(()=>{
       // A touch near a button can be retargeted even when a mouse at
       // the same pixel hits the canvas. Keep both pads clear of controls.
       const rects=[...document.querySelectorAll('.shan button,.shan-scroll')].map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height)
       for(let y=innerHeight*.28;y<innerHeight*.77;y+=12){
         const x=innerWidth/2
         if([-95,95].every(d=>rects.every(r=>x+d<r.left-28||x+d>r.right+28||y<r.top-28||y>r.bottom+28)))return [x,y]
       }
       throw Error('Pinch origin is obscured')
     })
     const pinch=(type,gap)=>cdp.send('Input.dispatchTouchEvent',{type,
       touchPoints:gap?[-1,1].map((s,id)=>({x:x+s*gap,y,id})):[]})
     await pinch('touchStart',95)
     for(let i=1;i<=24;i++)await pinch('touchMove',95-i*3)
     await pinch('touchEnd')
   }else{
     await page.mouse.move(viewport.width*.5,viewport.height*.48)
     for(let i=0;i<24;i++)await page.mouse.wheel(0,26)
   }
   await wait(500)
   assert(await span()>before*1.5,'Gesture failed to zoom out')
   await mark(phone?'pinch':'wheel')
   // Collect only after all timed interactions. These are V8 counters, not GPU memory.
   await cdp.send('HeapProfiler.collectGarbage')
   const heap=await cdp.send('Runtime.getHeapUsage')
   report({device,phase:'afterGC',heapMiB:round(heap.usedSize/1048576),backingMiB:round(heap.backingStorageSize/1048576)})
 }finally{await page.context().close()}
}

;(async()=>{
 assert(['desktop','phone','both'].includes(device),'Expected PERF_DEVICE=desktop|phone|both')
 const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   if(device!=='phone')await run(browser,false)
   if(device!=='desktop')await run(browser,true)
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
