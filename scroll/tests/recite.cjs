// Verify the spoken edition separately from the behaviour of a real player.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
function edition(){
 const scope=vm.createContext({});scope.window=scope
 // Match serve.py --readings-from without copying recordings into Git.
 const media=path.resolve(process.env.ASTRA_READINGS||path.join(__dirname,'..'))
 const legacy=fs.existsSync(path.join(media,'expanse/recitations.js'))
 for(const f of ['data/content/poems.js','data/content/collection.js','src/expanse/recitations.js','src/expanse/recite.js'])
   vm.runInContext(fs.readFileSync(f.endsWith('recitations.js')?path.join(media,legacy?'expanse/recitations.js':f):path.resolve(__dirname,'..',f),'utf8'),scope)
 const texts={...scope.POEMS,boya:vm.runInContext('DB.boya.text',scope)}
 const {ShanRecitations:tables}=scope,han=s=>[...s.matchAll(/\p{Script=Han}/gu)]
 const start=han(texts.pipa.split('浔阳江头夜送客')[0]).length
 assert.equal(start,138)
 let count=0
 const player=scope.ShanRecite(()=>assert.fail('unlisted reading'),()=>{})
 // No DOM or media mocks. Creating a hidden control or Audio would also fail here.
 for(const key of Object.keys(texts)){
   if(Object.hasOwn(tables,key)||key==='pipa'&&Object.hasOwn(tables,'pipa-preface'))continue
   player.controls({},key)
   player.toggle({},null,key)
 }
 assert.equal(player.tick(),false)
 for(const key of Object.keys(tables)){
   const s=texts[key==='pipa-preface'?'pipa':key],chars=han(s),t=tables[key]
   assert(t&&t.length%2===0&&t[0]===0&&t[1]===(key==='pipa'?start:0),key)
   assert.equal(t.at(-1),key==='pipa-preface'?start:chars.length,key)
   for(let i=0;i<t.length-2;i+=2){
     const [ms,a,end,b]=t.slice(i,i+4)
     assert(end>ms&&b>a&&b<=chars.length,key+' '+ms)
     const prev=chars[b-1]
     assert(/[。、，？！；：…—\n]/.test(s.slice(prev.index+prev[0].length,chars[b]?.index)),key+' '+ms)
     count++
   }
   // CBR 80 kbps. Account for the ID3 header, encoder delay and final frame.
   const bytes=fs.statSync(path.join(media,legacy?'sound/readings':'assets/sound/readings',key+'.mp3')).size
   assert(Math.abs(bytes-t.at(-2)*10)<1800,key)
 }
 console.log(Object.keys(texts).length,'works,',Object.keys(tables).length,'listed tracks,',count,'aligned passages')
 return tables
}
async function run(phone){
 const {chromium,webkit}=fs.existsSync(path.resolve(__dirname,'../../tools/qa-deps.mjs'))
   ?(await import('../../tools/qa-deps.mjs')).requireTool('playwright-core'):require('playwright')
 const b=await (phone?webkit:chromium).launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await b.newPage({viewport:phone?{width:375,height:812}:{width:1280,height:760},hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'})
   const errors=[],requested=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(r.url().includes('/sound/readings/'))requested.push(r.url())})
   p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
   await p.addInitScript(()=>{
     const play=HTMLMediaElement.prototype.play
     window.clips=[]
     HTMLMediaElement.prototype.play=function(){clips.push(this);return play.apply(this,arguments)}
   })
   p.setDefaultTimeout(15000)
   if(base.startsWith('file:'))await p.context().setOffline(true)
   const button=key=>p.locator('[data-shan="'+key+'"]:visible').first()
   const hit=loc=>phone?loc.tap():loc.click()
   const play=async key=>{
     const btn=button('recite:'+key)
     await hit(btn)
     await p.waitForFunction(k=>document.querySelector('[data-shan="recite:'+k+'"]')?.dataset.voice==='playing'&&clips.at(-1).currentTime>.07,key)
     assert(await p.evaluate(k=>Math.abs(clips.at(-1).duration*1000-ShanRecitations[k].at(-2))<180,key))
     assert(await p.evaluate(()=>new Set(clips.filter(c=>!c.paused)).size===1))
   }
   const active=async s=>p.waitForFunction(s=>window.Highlight&&CSS.highlights?
     Array.from(CSS.highlights.get('shan-voice')||[]).some(r=>r.toString().includes(s)):
     document.querySelector('.reading-aloud')?.textContent.includes(s),s)
   const open=async (h,id)=>{
     await p.goto(base+'#shan/'+h+'&read='+id)
     await p.locator('[data-work="'+id+'"] .shan-fragments:visible').first().waitFor()
     const tracks=id==='pipa'?['pipa','pipa-preface']:[id]
     for(const key of tracks)assert.equal(await button('recite:'+key).count(),Number(Object.hasOwn(tables,key)),key)
     if(!Object.keys(tables).length)assert.equal(await p.locator('.shan-recital').count(),0)
     await p.locator('#shan-opening').waitFor({state:'detached'})
     assert(await p.locator('.shan-proof:visible').first().evaluate(el=>[...el.querySelectorAll('button')].every(b=>{
       const r=b.getBoundingClientRect();return r.right<=innerWidth+1&&r.left>=-1&&r.bottom<=innerHeight+1
     })))
   }
   await open('guest?eye=-57,108,3.8,-0.1,-0.3,0','pipa')
   assert.equal(requested.length,0,'Reading media requested before play')
   if(base.startsWith('file:')){
     const embedded=await p.locator('[id^="volume-sound/readings/"]').evaluateAll(nodes=>nodes.map(n=>n.id).sort())
     assert.deepEqual(embedded,Object.keys(tables).map(key=>'volume-sound/readings/'+key+'.mp3').sort())
   }
   if(tables.pipa){
     await play('pipa')
     await active('浔阳江头')
     await hit(button('recite:pipa'))
     await p.waitForFunction(()=>clips.at(-1).paused)
   }
   const cue=p.locator('.shan-fragments:visible [data-cue]').filter({hasText:'同是天涯'}).first()
   await hit(cue)
   assert.equal(await cue.getAttribute('aria-current'),'location')
   if(tables.pipa){
     await p.waitForFunction(()=>clips.at(-1).currentTime>130&&clips.at(-1).paused)
     await play('pipa')
     await active('同是天涯')
   }
   if(tables['pipa-preface']){
     await play('pipa-preface')
     await active('元和十年')
   }
   await hit(button('closeText'))
   await p.waitForFunction(()=>clips.every(c=>c.paused)&&!CSS.highlights?.has('shan-voice'))
   if(tables.westWeather){
     await open('westBoat?eye=301,346,2.83,0.78,-0.068,0','westWeather')
     await play('westWeather')
     const view=()=>p.evaluate(()=>snapshot().state.views[0])
     await p.waitForFunction(()=>snapshot().state.views[0].chosen==='westCup')
     assert.equal(await button('followVoice').count(),0)
     await p.mouse.move(phone?184:860,240)
     await p.mouse.down()
     await p.mouse.move(phone?253:955,260,{steps:5})
     await p.mouse.up()
     await button('followVoice').waitFor()
     await active('山色空蒙')
     const manual=await view()
     assert.equal(manual.at.wet,0)
     assert(!await p.evaluate(()=>clips.at(-1).paused))
     await hit(button('followVoice'))
     await p.waitForFunction(()=>snapshot().state.views[0].at.wet>.97)
     const back=await view()
     assert.equal(back.history.length,manual.history.length)
     assert(Math.abs(back.at.x-300.19)<.1)
     await p.waitForFunction(()=>snapshot().state.views[0].chosen==='westBoat')
     assert.equal(await button('followVoice').count(),0)
     await hit(button('closeText'))
   }
   if(tables.fall){
     await open('inn?eye=803,1,22,-0.37,0.048,0','fall')
     await play('fall')
     const historySize=()=>p.evaluate(()=>snapshot().state.views[0].history.length)
     const before=await historySize()
     await active('古道西风瘦马')
     await p.waitForFunction(()=>snapshot().state.views[0].chosen==='horse')
     await p.waitForFunction(()=>snapshot().state.views[0].chosen==='inn')
     assert.equal(await historySize(),before)
     await hit(button('closeText'))
   }
   await open('redBoat?eye=585.13,107,3.86,-0.145,-0.14,0.12','red')
   if(tables.red)await play('red')
   await hit(button('wind:dongxiao'))
   await p.waitForFunction(()=>clips.at(-1).currentTime>.04&&clips.at(-1).duration<4)
   if(tables.red)await play('red')
   await hit(button('closeText'))
   await p.waitForFunction(()=>clips.every(c=>c.paused))
   if(!Object.keys(tables).length)assert.deepEqual(requested,[])
   assert.deepEqual(errors,[])
   console.log(phone?'Mobile WebKit':'Chromium','poem, scene selection, wind comparison and exit passed, reading requests:',requested.length)
 }finally{await b.close()}
}
const tables=edition()
if(!process.argv.includes('--text'))run(false).then(()=>run(true)).catch(e=>{console.error(e);process.exitCode=1})
