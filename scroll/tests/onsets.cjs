// Start serve.py on port 8763. The probes read native audio time and
// independent decoded samples, leaving playback rate and seeking to the app.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const tracks=[
  {id:'lute',track:'pipa',first:.163,t:.7,part:'起音',blank:2.06,clip:2,at:7.2},
  {id:'stream',track:'liushui',first:.197,t:.7,part:'疏声',blank:18,clip:1,at:8.2},
  {id:'sun',track:'yangguan',first:.406,t:1.02,part:'起音',blank:8.8,clip:1,at:8.2}
]
async function run(browser,record){
  const p=await browser.newPage({reducedMotion:'reduce'})
  p.setDefaultTimeout(9500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const state=()=>p.evaluate(()=>snapshot().state)
  const key=k=>p.locator('.listen-room [data-listen="'+k+'"]').click()
  const ready=()=>p.waitForFunction(()=>!probe.audio.seeking&&probe.audio.readyState>=2)
  const seek=async t=>{
    await p.locator('.listen-strip input').evaluate((bar,t)=>{
      bar.value=t
      bar.dispatchEvent(new Event('input',{bubbles:true}))
    },t)
    await ready()
  }
  const pause=async()=>{
    await key('play')
    await p.waitForFunction(()=>!Listening.isPlaying())
    const sample=await p.evaluate(()=>Listening.pulse())
    assert.deepEqual([sample.playing,sample.level,sample.hit,sample.tail],[false,0,0,0])
  }
  const replay=async()=>{
    const before=await state()
    const {at,now}=await p.evaluate(()=>{
      const now=Listening.pulse().seconds
      return {at:Listening.again(),now}
    })
    const start=before.clip?.[0]||0
    assert(at>=start-.001&&at<=now+.001)
    assert(now-at<=5.001&&now-at>=Math.min(2,now-start)-.001,'replay length')
    await ready()
    await p.waitForFunction(at=>Listening.pulse().playing&&Listening.pulse().seconds>at+.026,at)
    const next=await state()
    assert(Math.abs(next.t-at)<.4,'rewind did not land on the requested passage')
    for(const k of ['rate','clip','scope','loop'])assert.deepEqual(next[k],before[k],'altered '+k)
    assert.equal(await p.evaluate(()=>probe.audio.playbackRate),.5)
    return at
  }
  try{
    await p.addInitScript(()=>{
      window.probe={starts:0}
      const play=HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play=function(...args){
        probe.starts++;probe.audio=this
        return play.apply(this,args)
      }
    })
    await p.goto(base+'#work/'+record.id)
    await p.locator('.listen-room').waitFor()
    assert.deepEqual(await p.evaluate(()=>[Listening.pulse(),Listening.again(),probe.starts]),[null,null,0])
    await p.evaluate(id=>Listening.arrive(DB[id]),record.id)
    assert.deepEqual(await p.evaluate(()=>[Listening.pulse().id,Listening.pulse().stamp,probe.starts]),[record.id,null,0])
    await key('rate');await key('rate')
    await p.evaluate(()=>{
      probe.samples=[]
      const tick=()=>{
        const s=Listening.pulse()
        if(s?.playing&&!probe.audio.seeking&&probe.audio.readyState>=2){
          probe.samples.push({...s,time:probe.audio.currentTime})
          if(s.seconds>1.1)return
        }
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await key('play')
    await p.waitForFunction(()=>probe.samples.at(-1)?.seconds>1.1)
    await pause()
    const frames=await p.evaluate(()=>probe.samples)
    for(const s of frames){
      assert(Math.abs(s.time-s.seconds)<.012,'pulse drift')
      assert(s.stamp===null||s.stamp<=s.seconds)
      for(const v of [s.level,s.hit,s.tail])assert(v>=0&&v<=1)
    }
    const onset=frames.find(s=>s.stamp!==null)
    assert(onset&&Math.abs(onset.stamp-record.first)<.002,'wrong first onset')
    assert(onset.hit>.05,'missing attack')
    const late=frames.find(s=>s.seconds>=record.t)
    assert.equal(late.part,record.part)
    assert(late.tail>.05&&late.hit<onset.hit,'missing decay')
    // Decode the actual bundled MP3, independently of the score, so a
    // replacement file with a shifted performance cannot silently pass.
    const fit=await p.evaluate(async track=>{
      const wav=new OfflineAudioContext(1,2048,22050)
      const data=await (await fetch('/sound/'+track+'.mp3')).arrayBuffer()
      const buf=await wav.decodeAudioData(data)
      const pcm=buf.getChannelData(0)
      const pairs=probe.samples.map(({seconds,level})=>{
        const end=Math.round(seconds*buf.sampleRate)+128
        let sum=0
        for(let i=Math.max(0,end-1536);i<end;i++)sum+=pcm[i]*pcm[i]
        return [Math.pow(sum/1536,.25),level]
      })
      const mean=i=>pairs.reduce((n,q)=>n+q[i],0)/pairs.length
      const a=mean(0),b=mean(1)
      let xy=0,xx=0,yy=0
      for(const [l,r] of pairs){xy+=(l-a)*(r-b);xx+=(l-a)**2;yy+=(r-b)**2}
      return xy/Math.sqrt(xx*yy)
    },record.track)
    assert(fit>.65,'recording/envelope mismatch '+fit)
    await seek(record.blank)
    assert.equal(await p.evaluate(()=>Listening.pulse().part),'')
    await seek(record.at)
    const at=await replay()
    await pause()
    await seek(at+.075)
    assert(Math.abs((await p.evaluate(()=>Listening.pulse().stamp))-at-.04)<.002,'cut into an attack')
    await key('cue'+record.clip);await ready()
    const [a,b]=(await state()).clip
    await seek(b-.83)
    const starts=await p.evaluate(()=>probe.starts)
    await replay()
    assert.equal(await p.evaluate(()=>probe.starts),starts,'second player started')
    await pause()
    await seek(a+.42)
    assert.equal(await replay(),a,'escaped clipped start')
    await pause();await key('loop')
    await seek(await p.evaluate(()=>probe.audio.duration-.24));await key('play')
    await p.waitForFunction(()=>probe.audio.ended)
    await replay()
    await p.evaluate(()=>Listening.close())
    assert.deepEqual(await p.evaluate(()=>[Listening.again(),Listening.pulse(),probe.audio.paused]),[null,null,true])
    assert.deepEqual(errors,[])
    console.log(browser.browserType().name(),record.id,'onset',onset.stamp.toFixed(3),'s, envelope fit',fit.toFixed(3),'synchronised')
  }finally{await p.close()}
}
;(async()=>{
  for(const engine of [chromium,webkit]){
    const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
    try{for(const record of tracks)await run(browser,record)}finally{await browser.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1})
