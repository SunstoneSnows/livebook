// Run serve.py first. All navigation and playback use on-screen controls.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const places={sun:'innRain',stream:'pine',lute:'player'}

async function run(browser,id,viewport){
 const phone=viewport.width<600
 const p=await browser.newPage({viewport,hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'})
 const device=[browser.browserType().name(),viewport.width,id].join(' '),errors=[]
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 const visible=s=>p.locator(s+':visible').first()
 const button=k=>visible('[data-shan="'+k+'"]')
 const press=b=>phone?b.tap():b.click()
 const choose=k=>press(button(k))
 const state=()=>p.evaluate(()=>snapshot().state)
 let previous=0
 async function continuing(){
   const now=await p.evaluate(()=>{
     const pulse=Listening.pulse(),a=probe.audio
     return [pulse?.id,pulse?.playing,a===probe.first,probe.starts,a?.paused,a?.currentTime]
   })
   assert.deepEqual(now.slice(0,5),[id,true,true,1,false],device+' interrupted')
   assert(now[5]>=previous-.002,device+' restarted at '+now[5]+' from '+previous)
   previous=now[5]
 }
 // A touch in the lower part of a header button must not start a recording.
 // Checking only the centres misses overlapping hit areas on short screens.
 async function controls(response,playing=true){
   const bar=visible('.shan-sounding[data-work="'+id+'"]')
   await bar.waitFor()
   await p.waitForFunction(([response,playing])=>{
     const follow=document.querySelector('.shan-sounding [data-shan=respond]')
     return follow&&(response?follow.textContent===response&&!follow.hidden:follow.hidden)&&
       document.querySelector('.shan-sounding button')?.getAttribute('aria-pressed')===String(playing)
   },[response,playing])
   const result=await bar.evaluate(el=>{
     const top=snapshot().state.art?'.silk-head button,.silk-head b':
       '.shan-top button,.shan-position,.shan-verse,.shan-byline button'
     const buttons=[...el.querySelectorAll('button')].filter(b=>b.offsetWidth)
     const errors=[]
     for(const b of buttons){
       const r=b.getBoundingClientRect(),k=b.dataset.shan
       if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||
          !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))errors.push('hidden '+k)
       for(const other of [...document.querySelectorAll(top),...buttons]){
         if(b===other)continue
         const t=other.getBoundingClientRect()
         if(Math.min(r.right,t.right)-Math.max(r.left,t.left)>.5&&
            Math.min(r.bottom,t.bottom)-Math.max(r.top,t.top)>.5)
           errors.push(k+' intersects '+(other.dataset.shan||other.className))
       }
     }
     return {errors,keys:buttons.map(b=>b.dataset.shan)}
   })
   assert.deepEqual(result.errors,[],device)
   assert.deepEqual(result.keys,['play:'+id,'again',...(response?['respond']:[]),'study:'+id,'end'])
   if(playing)await continuing()
 }
 async function arrived(place){
   await p.waitForFunction(place=>{
     const view=snapshot().state?.views?.[0],goal=active.snapshot(true)?.views?.[0]
     return view?.chosen===place&&document.querySelector('.shan-position')?.textContent.includes(ShanPlaces.lookup[place].name)&&
       ['x','z','span','pitch','yaw'].every(k=>Math.abs(view.at[k]-goal.at[k])<.00001)
   },place)
 }
 async function text(work,key){
   const area=visible('.shan-scroll[data-work="'+work+'"] .shan-fragments')
   await area.waitFor()
   assert(await area.evaluate((el,id)=>[...el.children].map(row=>row.textContent).join('\n')===(POEMS[id]||DB[id].text),work))
   if(!key)return
   const cue=area.locator('[data-cue="'+key+'"][aria-current="location"]')
   await cue.waitFor()
   assert(await cue.evaluate(el=>{
     const r=el.getBoundingClientRect(),box=el.closest('.shan-fragments').getBoundingClientRect()
     return r.top>=box.top-1&&r.bottom<=box.bottom+1&&r.height>0
   }),device+' selected line out of view '+key)
 }
 async function replay(){
   await p.waitForFunction(()=>probe.audio.currentTime>2.4)
   await choose('again')
   await p.waitForFunction(()=>probe.jump&&!probe.audio.seeking&&probe.audio.currentTime>probe.jump.to+.025)
   const {from,to}=await p.evaluate(()=>probe.jump)
   assert(from-to>1.95&&from-to<5.05,device+' replay '+from+' to '+to)
   previous=to
   await continuing()
 }
 try{
   // Observe native playback without replacing the clock, audio or seeking.
   await p.addInitScript(()=>{
     window.probe={starts:0}
     const play=HTMLMediaElement.prototype.play
     HTMLMediaElement.prototype.play=function(...args){
       probe.starts++;probe.audio=this;probe.first??=this
       return play.apply(this,args)
     }
     document.addEventListener('click',e=>{
       if(e.target.closest('[data-shan=again]'))probe.jump={from:probe.audio.currentTime}
     },true)
     document.addEventListener('click',e=>{
       if(e.target.closest('[data-shan=again]'))probe.jump.to=probe.audio.currentTime
     })
   })
   await p.goto(base+'#shan/'+id)
   await p.waitForSelector('.shan canvas.mountains')
   await arrived(places[id])
   const entries=[['west',2],['sun',1]],imported={}
   if(id==='sun')for(const [work,index] of entries){
     const file=await p.evaluate(([w,i])=>BOOKS[w][i].file,[work,index])
     imported[work]=await importBook(p,file)
   }
   const response={sun:'举杯送别',stream:'看听者',lute:'望江心'}[id]
   await controls(response,false)
   if(phone){
     await p.setViewportSize({width:viewport.height,height:viewport.width})
     await controls(response,false)
     await p.setViewportSize(viewport)
     await arrived(places[id])
   }
   assert.deepEqual(await p.evaluate(()=>[probe.starts,Listening.pulse()?.id,Listening.isPlaying()]),[0,id,false])
   await choose('play:'+id)
   await p.waitForFunction(()=>probe.audio?.currentTime>.12)
   await controls(response)
   await choose('respond')
   if(id==='sun'){
     await arrived('farewell')
     assert.match(await button('verse:west').textContent(),/劝君更尽一杯酒/)
     await controls('看柳下')
     await replay()
     await p.goBack()
     await arrived('innRain')
     await controls(response)
     await p.goForward()
     await arrived('farewell')
     await controls('看柳下')
     await choose('respond')
     for(const [work,index] of entries){
       await controls(null)
       assert.equal((await state()).views[0].leaf,'willow')
       await choose('entry:'+work+'.'+index)
       if(imported[work])await visible('.folio-print img').evaluate(img=>img.decode())
       else await visible('.folio-load').waitFor()
       assert.equal(new URL(p.url()).hash,'#book/'+work+'/'+index)
       await continuing()
       await press(visible('#bar [data-do="back"]'))
       await arrived('farewell')
     }
     await controls(null)
     await choose('closeLeaf')
     await controls('看柳下')
     await choose('back')
     await arrived('innRain')
     await controls(response)
   }else if(id==='stream'){
     await arrived('pineGreen')
     await controls('看原画')
     await choose('respond')
     await visible('.shan-art.open img').evaluate(img=>img.decode())
     assert.equal((await state()).art.id,'tingqin')
     assert.equal(await visible('.silk-trace [aria-current=location]').textContent(),'听者')
     await controls('看听者')
     await replay()
     await choose('respond')
     await p.locator('.shan-art').waitFor({state:'hidden'})
     await arrived('pineGreen')
     await controls('看原画')
     await choose('work:boya')
     await text('boya')
     assert.match(await visible('.shan-fragments').textContent(),/锺子期死，伯牙破琴绝弦/)
     for(const [key,place] of [['伯牙鼓琴','boPlayer'],['锺子期听之','ziListener'],['方鼓琴而志在太山','boPlayer'],['汤汤乎若流水','qinRock']]){
       await press(visible('[data-cue="'+key+'"]'))
       await arrived(place)
       await text('boya',key)
       await continuing()
     }
     await choose('thread:master')
     await visible('.shan-art.open img').evaluate(img=>img.decode())
     await controls('看听者')
     await choose('leave')
     await p.locator('.shan-art').waitFor({state:'hidden'})
     await text('boya','汤汤乎若流水')
     await controls('看原画')
     await choose('study:stream')
     await visible('.listen-room').waitFor()
     await continuing()
     await press(visible('#bar [data-do="back"]'))
     await arrived('qinRock')
     await text('boya','汤汤乎若流水')
     await controls('看原画')
   }else{
     await arrived('poet')
     await controls('听琵琶')
     await choose('verse:pipa')
     await text('pipa','同是天涯')
     await replay()
     await choose('respond')
     await arrived('player')
     await text('pipa','轻拢慢捻')
     await controls(response)
     await choose('closeText')
     await choose('back')
     await arrived('poet')
     await controls('听琵琶')
   }
   await choose('end')
   await p.locator('.shan-sounding').waitFor({state:'hidden'})
   assert.deepEqual(await p.evaluate(()=>[Listening.pulse(),probe.audio.paused]),[null,true])
   assert.deepEqual(errors,[])
   console.log(device,'scene, replay, return and controls passed')
 }catch(e){
   console.error(device,p.url(),errors)
   throw e
 }finally{await p.context().close()}
}
;(async()=>{
 for(const engine of [chromium,webkit]){
   const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
     {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
   try{
     const sizes=engine===chromium?[{width:1366,height:860},{width:360,height:640}]:[{width:320,height:568}]
     for(const size of sizes)for(const id of Object.keys(places))await run(browser,id,size)
   }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
