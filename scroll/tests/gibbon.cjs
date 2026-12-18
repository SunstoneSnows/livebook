// Playwright with an offline stereo render. WEBKIT_PATH adds WebKit.
// LIVE=1 also checks the real reader, served with serve.py on port 8763.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const path=require('node:path')

async function render(){
 const still={x:-104,z:-110,yaw:0,span:6.4,gorgeSeason:3,channelSpeed:0}
 async function hear(seconds,rate,move){
   const ac=new OfflineAudioContext(2,Math.ceil(rate*seconds),rate)
   const g=ShanGibbon(ac,ac.destination)
   const calls=[]
   function update(){
     const t=ac.currentTime
     const v=move?.(t)||{}
     if(v.stop){g.stop();return}
     g.pose({...still,elapsed:t,...v},v.on!==false)
     if(v.call)calls.push(g.call())
   }
   update()
   const jobs=[]
   if(move)for(let i=1;i*.08<seconds-.01;i++){
     jobs.push(ac.suspend(i*.08).then(()=>{update();return ac.resume()}))
   }
   const buffer=await ac.startRendering()
   await Promise.all(jobs)
   const L=buffer.getChannelData(0),R=buffer.getChannelData(1)
   function stats(from=0,to=seconds){
     const start=Math.floor(from*rate),end=Math.floor(to*rate)
     let l=0,r=0,lr=0,peak=0,detail=0
     for(let i=start;i<end;i++){
       l+=L[i]*L[i];r+=R[i]*R[i];lr+=L[i]*R[i]
       peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]))
       if(i)detail+=(L[i]-L[i-1])**2+(R[i]-R[i-1])**2
     }
     const power=Math.max(l+r,1e-30)
     return {rms:Math.sqrt((l+r)/2/(end-start)),pan:(r-l)/power,peak,
       coherence:lr/Math.sqrt(Math.max(1e-30,l*r)),brightness:Math.sqrt(detail/power)}
   }
   return {stats,calls}
 }

 const banks=await hear(8.7,44100)
 const close=banks.stats(.33,2.7)
 const tail=[[3.5,4.1],[4.65,5.1],[5.85,6.18],[8.25,8.7]].map(t=>banks.stats(...t))
 const reverse=await hear(2,44100,()=>({yaw:Math.PI}))
 const far=await hear(2,44100,()=>({span:125}))
 const spring=await hear(5,44100,()=>({gorgeSeason:1}))

 // Follow the same heading and arc-length integration as the actual skiff.
 let m=ShanChannel.ride.start,last=0
 const sail=await hear(12.5,48000,t=>{
   m=ShanChannel.along(m,(t-last)*ShanChannel.cruise(m))
   last=t
   return {x:ShanChannel.axis(m),z:m,yaw:Math.PI+ShanChannel.heading(m),
     channelSpeed:ShanChannel.cruise(m),span:2.26,gorgeSeason:0}
 })
 const turns=[[.3,1],[2.38,3.08],[5.18,5.9],[7.74,8.82],[10.12,10.88]].map(t=>sail.stats(...t))

 // Cut a ringing call, try to summon it while muted, return, leave, stop
 // repeatedly, then listen to the space between two deliberate calls.
 const cycle=await hear(11,24000,t=>{
   if(t<1.2)return {}
   if(t<1.76)return {on:false,call:t>=1.35&&t<1.43}
   if(t<2.8)return {}
   if(t<3.36)return {z:107,x:-58}
   if(t<4.08)return {gorgeSeason:2}
   if(t<4.64)return {stop:true}
   if(t>=10.64)return {stop:true}
   return {call:t>=8.71&&t<8.79}
 })
 const gaps=[[1.37,1.75],[1.77,1.84],[2.98,3.34],[3.54,4.02],[4.18,4.62],[10.8,11]].map(t=>cycle.stats(...t).peak)
 const audible=[[.55,1.15],[2.34,2.75],[5.46,6.5],[9.5,10.51]].map(t=>cycle.stats(...t).rms)
 return {close,tail,turns,quietStart:banks.stats(0,.075).peak,
   reversed:reverse.stats(.32,.98).pan,first:banks.stats(.32,.98).pan,
   near:banks.stats(.32,1.81).rms,far:far.stats(.32,1.81).rms,
   spring:spring.stats(3.5,4.1).rms,peak:sail.stats().peak,
   gaps,audible,calls:cycle.calls}
}

async function live(p){
 await p.addInitScript(()=>{
   // Meter the contribution going into the mixer, independently of the
   // waterfall and wind. Do not connect a second path to the speakers.
   let factory
   Object.defineProperty(window,'ShanGibbon',{get:()=>factory,set:create=>{
     factory=(ac,out)=>{
       const meter=ac.createAnalyser(),tap=ac.createGain()
       meter.fftSize=2048;tap.connect(meter);tap.connect(out)
       const g=create(ac,tap),arr=new Float32Array(meter.fftSize)
       let last
       window.gorgeLevel=()=>{
         meter.getFloatTimeDomainData(arr)
         return {speed:last?.channelSpeed||0,peak:Math.max(...arr.map(Math.abs))}
       }
       return {...g,pose(pos,on){last=pos;g.pose(pos,on)}}
     }
   }})
 })
 for(const id of ['tarn','skiff']){
   await p.goto('about:blank')
   await p.goto((process.env.ASTRA_URL||'http://127.0.0.1:8763/')+'#shan/'+id)
   const toggle=()=>p.locator('[data-shan=sound]:visible').first().click()
   await toggle()
   await p.waitForFunction(moving=>{
     const meter=window.gorgeLevel?.()
     return meter?.peak>.008&&moving===(meter.speed>0)
   },id==='skiff')
   await toggle()
   await p.waitForFunction(()=>gorgeLevel().peak<.000001)
   await toggle()
   await p.waitForFunction(()=>gorgeLevel().peak>.008)
 }
}

async function check(engine){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({reducedMotion:'no-preference'})
   p.setDefaultTimeout(9000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.stack||e.message))
   for(const id of ['channel','gibbon'])await p.addScriptTag({path:path.resolve(__dirname,'../src/expanse/'+id+'.js')})
   const r=await p.evaluate(render)
   const {close,tail,turns}=r
   assert.ok(close.rms>.009&&close.peak<.26&&r.peak<.26,JSON.stringify(close))
   assert.ok(close.brightness<.3&&r.quietStart===0,'A click or sharp edge in the onset')
   assert.ok(r.first>.16&&r.reversed<-.16&&r.near>r.far*2.5&&r.far>0,JSON.stringify(r))
   assert.ok(tail[0].rms>r.spring*1.15&&tail[0].rms>tail[1].rms&&tail[1].rms>tail[2].rms&&
     tail[2].rms>.00012&&tail[3].peak<.00001,JSON.stringify(tail))
   assert.ok(Math.abs(tail[0].coherence)<.8,'Expected a diffuse stereo return')
   for(const [i,w] of turns.entries())assert.ok(w.pan*(i%2?1:-1)>.12&&w.rms>.004,JSON.stringify(turns))
   assert.deepEqual(r.calls,[false,true])
   assert.ok(r.gaps.every(a=>a<1e-6),JSON.stringify(r.gaps))
   assert.ok(r.audible.every(a=>a>.004),JSON.stringify(r.audible))
   console.log(engine.name(),'3.5–8.7s decay',tail.map(w=>w.rms.toFixed(5)),
     'alternating banks',turns.map(w=>w.pan.toFixed(2)),'mute and restart passed')
   if(process.env.LIVE){
     await live(p)
     console.log(engine.name(),'tarn and skiff live gain checks passed')
   }
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
;(async()=>{
 await check(chromium)
 if(process.env.WEBKIT_PATH)await check(webkit)
})().catch(e=>{console.error(e);process.exitCode=1})
