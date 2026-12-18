// Exercise the real audio elements. An unplayed button is not evidence of a recording.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(phone){
 const b=await (phone?webkit:chromium).launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:720},hasTouch:phone,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',err=>errors.push(err.message))
   p.on('response',res=>{if(res.status()>=400)errors.push(res.url())})
   await p.addInitScript(()=>{
     const play=HTMLMediaElement.prototype.play
     window.clips=[]
     HTMLMediaElement.prototype.play=function(){
       clips.push(this)
       return play.apply(this,arguments)
     }
   })
   p.setDefaultTimeout(8500)
   if(base.startsWith('file:'))await p.context().setOffline(true)
   const btn=k=>p.locator('[data-shan="'+k+'"]:visible').first()
   const hit=k=>phone?btn(k).tap():btn(k).click()
   const enter=async path=>{
     await p.goto(base+'#shan/'+path)
     await p.waitForSelector('.shan canvas.mountains')
     await p.locator('#shan-opening').waitFor({state:'detached'})
   }
   for(const [place,id] of [['playQin','stream'],['playPipa','lute'],['playBoya','stream']]){
     await enter(place)
     await btn('reference').waitFor()
     assert.ok(await p.locator('.wire-modes').evaluate(e=>[...e.children].every(b=>b.getBoundingClientRect().left>=0&&b.getBoundingClientRect().right<=innerWidth)))
     await hit('reference')
     await p.waitForFunction(id=>Listening.now()?.id===id&&Listening.isPlaying()&&clips.at(-1).currentTime>.04,id)
     await hit('pluck:1')
     await p.waitForFunction(()=>!Listening.isPlaying()&&document.querySelector('.has-sound .wire-status')?.textContent.includes('合成'))
     await hit('sample');await hit('reference')
     assert.equal(await btn('sample').getAttribute('aria-pressed'),'false')
     await p.waitForFunction(()=>Listening.isPlaying())
     await hit('reference')
     await p.waitForFunction(()=>!Listening.isPlaying())
     console.log(place,id,'recording, gesture and demonstration passed')
   }
   for(const path of ['pine?eye=266.84,51,6.7,-0.037,0.177,0&read=fastPavilion','redBoat?eye=585.13,107,3.86,-0.145,-0.14,0.12&read=red']){
     await enter(path)
     for(const key of ['dizi','dongxiao']){
       const button='wind:'+key
       await hit(button)
       await p.waitForFunction(()=>clips.at(-1)?.currentTime>.05&&!clips.at(-1).paused)
       assert.ok(await p.evaluate(()=>Math.abs(clips.at(-1).duration-3)<.1))
       assert.equal(await btn(button).getAttribute('aria-pressed'),'true')
       assert.ok(await p.evaluate(()=>clips.filter(a=>!a.paused).length===1))
     }
     await hit('closeText')
     await p.waitForFunction(()=>clips.every(a=>a.paused))
     console.log(path,'bamboo/wind playback, exclusivity and exit passed')
   }
   assert.deepEqual(errors,[])
 }finally{await b.close()}
}
;(async()=>{await run(false);if(process.env.WEBKIT_PATH)await run(true)})().catch(e=>{console.error(e);process.exitCode=1})
