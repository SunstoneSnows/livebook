// No server or speakers required. WEBKIT_PATH may point at a local pw_run.sh.
'use strict'
const path=require('node:path')
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')

// One character per sixteenth. A B C stand for upper 1, 2, 3.
// Original study 潮回. No textbook score required.
const bars=['2--35-6-','A---6-53','5-2-352-','3-------','3-5-6--A',
            'B---A65-','6--AC-B-','A--65-6-','3-565-3-','2-------']
const midi={2:57,3:59,5:62,6:64,A:67,B:69,C:71}
const notes=[]
for(const [i,n] of Array.from(bars.join('')).entries()){
 if(n==='-')notes.at(-1).length+=.1875
 else notes.push({onset:i*.1875,length:.1875,hz:440*2**((midi[n]-69)/12),
   label:({A:'1\u0307',B:'2\u0307',C:'3\u0307'})[n]||n})
}
async function test(engine,options){
 const browser=await engine.launch(options)
 try{
   const p=await browser.newPage(),errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addScriptTag({path:path.resolve(__dirname,'../src/expanse/cadence.js')})
   for(const rate of [44100,48000]){
     const data=await p.evaluate(async({notes,rate})=>{
       async function render(duration,run){
         const ac=new OfflineAudioContext(2,Math.ceil(duration*rate),rate)
         const bus=ac.createGain()
         bus.connect(ac.destination)
         const player=ShanCadence(ac,bus),actions=[]
         function at(t,func){
           actions.push(ac.suspend(t).then(()=>{func();return ac.resume()}))
         }
         run(player,at,bus)
         const buffer=await ac.startRendering()
         await Promise.all(actions)
         const left=buffer.getChannelData(0),right=buffer.getChannelData(1)
         function peak(a,b){
           let high=0
           for(let i=Math.floor(a*rate);i<Math.floor(b*rate);i++)
             high=Math.max(high,Math.abs(left[i]),Math.abs(right[i]))
           return high
         }
         // Fit a parabola to the spectral peak in a Hann window. Require
         // a strong fundamental as well as a small deviation from the score.
         function pitch(t,hz){
           const count=Math.round(.11*rate),offset=Math.round(t*rate)
           const bin=rate/count*.38
           function magnitude(f){
             let a=0,b=0
             for(let j=0;j<count;j++){
               const x=.5*(left[offset+j]+right[offset+j])*(1-Math.cos(2*Math.PI*j/count))
               const arg=2*Math.PI*f*j/rate
               a+=x*Math.cos(arg);b+=x*Math.sin(arg)
             }
             return 2*Math.hypot(a,b)/count
           }
           const low=magnitude(hz-bin),mid=magnitude(hz),high=magnitude(hz+bin)
           const heard=hz+bin*(high-low)/(2*(2*mid-low-high))
           return {cents:1200*Math.log2(heard/hz),heard,mid,harmonic:magnitude(2*hz)/mid}
         }
         return {peak,pitch}
       }
       const frames=[]
       let idle,done,second,stopped,restarted,released
       const song=await render(16.2,(player,at)=>{
         idle=player.status()
         player.start()
         for(const n of notes)at(n.onset+.09,()=>frames.push(player.status()))
         at(16,()=>{done=player.status()})
       })
       const sample=notes.map(n=>song.pitch(n.onset+(n.onset===4.5?.012:.047),n.hz))
       const joint=[4.512,5.73,6.12].map(t=>song.pitch(t,246.94165))
       const cut=await render(2,(player,at,bus)=>{
         player.start()
         at(.3,()=>{player.start(1);second=player.status()})
         at(.68,()=>{player.stop();stopped=player.status()})
         at(.96,()=>player.start())
         at(1.1,()=>{restarted=player.status();bus.gain.value=0})
         at(1.36,()=>{bus.gain.value=1})
         at(1.6,()=>{player.dispose();player.start();released=player.status()})
       })
       return {idle,done,frames,sample,joint,peak:song.peak(0,16),end:song.peak(15.95,16.2),
         second,stopped,restarted,released,reply:cut.pitch(.42,246.94165),
         quiet:[cut.peak(.72,.94),cut.peak(1.15,1.32),cut.peak(1.65,2)],
         back:cut.peak(1.4,1.58)}
     },{rate,notes})
     const {idle,done,frames,sample,joint,peak,end,second,stopped,restarted,released,reply,quiet,back}=data
     assert.deepEqual([idle,done,stopped,released],[null,null,null,null])
     assert(peak>.09&&peak<.76&&end<1e-6)
     assert.equal(frames.length,notes.length)
     for(const [i,n] of notes.entries()){
       const s=frames[i],heard=sample[i]
       assert.equal(s.onset,n.onset)
       assert.equal(s.note,n.label)
       assert.equal(s.length,n.length)
       assert.equal(s.duration,15.9)
       assert.equal(s.phrase,n.onset<6?0:1)
       assert.equal(s.join,n.onset===4.5||n.onset===6)
       assert.equal(s.part,n.onset===4.5?'tail':n.onset===6?'head':null)
       assert(Math.abs(s.seconds-n.onset-.09)<.005)
       assert(Math.abs(s.hz-n.hz)<.01)
       assert(Math.abs(heard.cents)<29&&heard.mid>.024,'Pitch at '+n.onset+' '+JSON.stringify(heard))
     }
     for(const s of [...joint,reply]){
       assert(Math.abs(s.cents)<16&&s.mid>.016&&s.harmonic>.055,JSON.stringify(s))
     }
     assert(Math.abs(joint[1].cents-joint[2].cents)<10,'The two instruments must meet on mi')
     assert.equal(second.part,'head')
     assert.equal(second.note,'3')
     assert.equal(second.duration,9.9)
     assert.equal(second.seconds,0)
     assert.equal(restarted.note,'2')
     assert(quiet.every(x=>x<1e-6)&&back>.03,'Bus, stop, resume or dispose '+quiet+' '+back)
     console.log(engine.name(),rate+' Hz, '+sample.length+' notes, B3 across the join (Hz)',
       joint.map(x=>x.heard.toFixed(2)),'peak',peak.toFixed(3),'silence',quiet)
   }
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
async function main(){
 await test(chromium)
 if(process.env.WEBKIT_PATH)await test(webkit,{executablePath:process.env.WEBKIT_PATH})
}
main().catch(e=>{console.error(e);process.exitCode=1})
