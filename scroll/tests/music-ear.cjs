// Check both vocal parts and local audio on a real score tab. ASTRA_URL can be a file URL.
const {chromium,webkit}=require("playwright"),assert=require("node:assert/strict"),path=require('node:path')
;(async()=>{
for(const mobile of (process.env.WEBKIT_PATH?[false,true]:[false])){
 const b=await (mobile?webkit:chromium).launch(mobile?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:768},reducedMotion:'reduce',hasTouch:mobile,offline:process.env.ASTRA_URL?.startsWith('file:')||false})
 p.setDefaultTimeout(11000)
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('request',q=>{if(q.method()!=='GET')errors.push('unexpected request '+q.method())})
 await p.addInitScript(()=>{window.freqs=[];const proto=OscillatorNode.prototype;const orig=proto.start;proto.start=function(...a){window.freqs.push(this.frequency.value);return orig.apply(this,a)}})
 await p.goto((process.env.ASTRA_URL||'http://127.0.0.1:8763/')+'#shan/innRain?music=song')
 await p.locator('#shan-opening').waitFor({state:'detached'})
 const box=p.locator('[data-hear=yangguan]')
 await box.locator('[data-note=pair]').click()
 await p.waitForFunction(()=>ShanMusicEar.active())
 const info=await p.evaluate(()=>freqs.slice(-16).filter((_,i)=>i%4===0))

 assert(info.length===4&&info.every((f,i)=>Math.abs(f-[587.330,493.883,587.330,493.883][i])<.01))
 // Switching to an embedded performance must leave this local picker usable.
 await p.locator('.mr-hear [data-shan="play:sun"]').click()
 await box.locator('input').setInputFiles(path.resolve(__dirname,'../assets/sound/yangguan.mp3'))
 await box.locator('audio').evaluate(a=>a.play())
 await p.waitForFunction(()=>document.querySelector('[data-hear] audio')?.currentTime>.08)
 await p.locator('.mr-hear [data-shan="play:sun"]').click()
 assert(await box.locator('audio').evaluate(a=>a.paused&&a.src.startsWith('blob:')))
 await p.locator('[data-muse="tab:drums"]').click()
 await p.locator('[data-hear=chushang] input').waitFor({state:'attached'})
 assert(!await p.evaluate(()=>ShanMusicEar.active()))
 await p.locator('[data-muse="tab:song"]').click()
 await box.locator('audio').waitFor({state:'attached'})
 await p.locator('[data-muse=close]').click()
 assert(!await p.evaluate(()=>ShanMusicEar.active()))
 assert.deepEqual(errors,[])
 console.log(mobile?'WebKit portrait':'Chromium desktop','D5/B4, local playback, switching, close passed')
 }finally{await b.close()}
}
})().catch(e=>{console.error(e);process.exitCode=1})
