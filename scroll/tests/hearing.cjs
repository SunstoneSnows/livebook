// Serve scroll/ on 8763. WEBKIT=1 selects WebKit. In contrast to the
// deterministic acoustic probes in soundscape.cjs this exercises the live
// reader, gesture activation, master output, interruptions and the camera.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const browserType=process.env.WEBKIT?webkit:chromium
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function hear(){
 const browser=await browserType.launch(browserType===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal','--autoplay-policy=document-user-activation-required']})
 try{
   const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
   page.setDefaultTimeout(13000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{
     let setup,score
     // Listen to the signal that would reach the speakers, before an
     // isolated silent test sink. Leave the system sound settings alone.
     Object.defineProperty(window,'ShanEar',{get:()=>setup,set:make=>{
       setup=(...args)=>window.ear=make(...args)
     }})
     Object.defineProperty(window,'ShanSoundscape',{get:()=>score,set:make=>{
       score=(ac,master,...args)=>{
         window.ctx=ac;window.makeField=make
         const engine=make(ac,master,...args)
         const meter=ac.createAnalyser(),silence=ac.createGain()
         meter.fftSize=4096;silence.gain.value=0
         master.disconnect(ac.destination)
         master.connect(meter).connect(silence).connect(ac.destination)
         const data=new Float32Array(meter.fftSize)
         let peak=0,sum=0,n=0
         function poll(){
           meter.getFloatTimeDomainData(data)
           for(const v of data){
             peak=Math.max(peak,Math.abs(v));sum+=v*v
           }
           n+=data.length
         }
         setInterval(poll,32)
         window.sample=()=>{
           poll()
           const heard={rms:Math.sqrt(sum/n),peak,state:ac.state}
           sum=n=peak=0
           return heard
         }
         return {...engine,pose(pos,...args){
           window.hearing=pos
           engine.pose(pos,...args)
         }}
       }
     }})
   })
   const open=async site=>{
     await page.goto('about:blank')
     await page.goto(url+'#shan/'+site)
     await page.locator('.shan .mountains').waitFor()
   }
   const tap=id=>page.locator('[data-shan="'+id+'"]:visible').first().tap()
   const read=()=>page.evaluate(()=>sample())
   const run=()=>page.waitForFunction(()=>window.ctx?.state==='running'&&window.hearing)
   const pause=async()=>{
     await page.evaluate(()=>ctx.suspend())
     await page.waitForTimeout(115)
   }
   const muted=async label=>{
     await page.waitForTimeout(260)
     await read()
     await page.waitForTimeout(175)
     const {peak}=await read()
     assert(peak<1e-6,label+' audible after mute '+peak)
   }
   await open('nightBell')
   assert(await page.evaluate(()=>!window.ctx),'sound before user input')
   await tap('sound');await run()
   await page.waitForFunction(()=>sample().peak>.029)
   await page.waitForTimeout(240)
   const bell=await read()
   assert(bell.peak<.19&&bell.rms>.002,JSON.stringify(bell))
   await tap('sound');await muted('temple bell')
   await pause()
   // A manually muted reader must not wake because the tools were opened.
   await tap('tools')
   assert.equal(await page.evaluate(()=>ctx.state),'suspended')
   await tap('tools')
   await tap('sound');await run()
   await page.waitForTimeout(325)
   await read()
   await page.waitForTimeout(295)
   assert((await read()).peak<.029,'stale toll resumed')
   // An interruption while enabled must recover on another ordinary touch.
   await pause()
   await tap('tools');await run();await tap('tools')
   console.log('First touch, interruption, explicit mute and bell tail passed')

   await open('redBoat')
   await tap('in');await run()
   await page.evaluate(()=>ear.red('flute'))
   await page.waitForFunction(()=>sample().peak>.038)
   await tap('sound');await muted('flute')
   await tap('sound');await run()
   await page.waitForTimeout(380);await read()
   await page.waitForTimeout(1160)
   assert((await read()).peak<.036,'scheduled flute notes resumed after a mute')

   const levels={}
   for(const site of ['guest','player']){
     await open(site);await tap('sound');await run()
     await page.waitForFunction(()=>sample().peak>.034)
     await page.waitForTimeout(1320)
     levels[site]=await read()
     assert(levels[site].peak<.28,site+' too loud')
   }
   assert(levels.player.rms>levels.guest.rms*.64,'the pipa faded at the player')
   console.log('Flute gate and pipa approach passed',levels)

   // Follow the actual listening position across periods, and independently
   // along the three regions of each period for a portrait and a wide view.
   await open('all')
   await tap('sound');await run()
   const press=key=>page.keyboard.press('Arrow'+key)
   for(const [width,height] of [[390,844],[1216,784]]){
     await page.setViewportSize({width,height})
     await page.waitForTimeout(180)
     for(let i=0;i<8;i++)await press('Left')
     let quietest=1,loudest=0
     for(let i=0;i<9;i++){
       if(i)await press('Right')
       for(const [side,bank] of [['',1],['Up',0],['Down',1],['Down',2],['Up',1]]){
         if(side)await press(side)
         // On the way back to the central region, wait for the camera too.
         await page.waitForFunction(([i,bank])=>{
           const [x,z]=ShanCourse.scene(i,bank).site.view
           return Math.hypot(hearing.x-x,hearing.z-z)<.05
         },[i,bank])
         await read()
         await page.waitForTimeout(237)
         const level=await read()
         quietest=Math.min(quietest,level.rms)
         loudest=Math.max(loudest,level.peak)
         assert(level.rms>2e-5&&level.peak<.3,width+' '+i+' '+bank+' '+JSON.stringify(level))
       }
     }
     console.log(width,'px, nine periods, all three regions passed',{quietest,loudest})
   }
   // Identical wind excitation makes a turn at the riverbank measurable
   // without relying on which events happen to be playing at this moment.
   const field=await page.evaluate(async()=>{
     async function hear(x,z,yaw,open=false){
       let seed=7351
       const before=Math.random
       Math.random=()=>(seed=seed*48271%2147483647)/2147483647
       try{
         const rate=24000,ac=new OfflineAudioContext(2,rate*2,rate)
         const noise=ac.createBuffer(1,4*rate,rate)
         for(let a=noise.getChannelData(0),i=0;i<a.length;i++)a[i]=Math.random()*2-1
         const engine=makeField(ac,ac.destination,noise)
         const pos={x,z,yaw,span:6,river:100,riverWidth:33}
         const climate=ShanWeather.volume(x,z,6)
         if(open)climate.showers=0
         engine.pose(pos,true,climate)
         const b=await ac.startRendering()
         engine.dispose()
         const energy=ch=>b.getChannelData(ch).subarray(9000).reduce((s,n)=>s+n*n,0)
         const L=energy(0),R=energy(1)
         return {pan:(R-L)/(R+L),rms:Math.sqrt((L+R)/78000)}
       }finally{Math.random=before}
     }
     const river=(await hear(-205,63,-Math.PI/2)).pan-(await hear(-205,63,Math.PI/2)).pan
     const canal=(await hear(390,0,0)).pan-(await hear(390,0,Math.PI)).pan
     const dry=await hear(13,-82,0,true),inn=await hear(13,-82,0),road=await hear(13,-76,0)
     return {river,canal,rain:inn.rms/dry.rms,eaves:road.rms/inn.rms}
   })
   console.log('River, canal and shelter',field)
   assert(field.river>.16&&field.canal>.16)
   assert(field.rain>1.17&&field.eaves>1.05)
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
hear().catch(e=>{console.error(e);process.exitCode=1})
