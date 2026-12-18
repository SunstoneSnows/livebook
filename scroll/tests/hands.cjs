// With serve.py on 8763. Reach into the scene itself, including the small
// instrument at a distance. No shortcut buttons or navigation calls.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
async function check(engine,mobile){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 const viewport=mobile?{width:390,height:844}:{width:1300,height:801}
 try{
   const p=await browser.newPage({viewport,hasTouch:mobile,deviceScaleFactor:mobile?2:1,
     reducedMotion:mobile?'reduce':'no-preference'})
   p.setDefaultTimeout(22000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.stack))
   p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,180))})
   // Capture the same prepared world in both bundled and source builds.
   await p.addInitScript(()=>{
     Object.defineProperty(window,'ShanWorld',{configurable:true,set(factory){
       const bound=new Proxy(factory,{apply(target,self,args){
         return window.realm=Reflect.apply(target,self,args)
       }})
       Object.defineProperty(window,'ShanWorld',{value:bound,writable:true,configurable:true})
     }})
   })
   // Observe actual, non-silent Web Audio sources and their release.
   await p.addInitScript(()=>{
     window.voices=[]
     const start=AudioBufferSourceNode.prototype.start
     AudioBufferSourceNode.prototype.start=function(...args){
       const result=start.apply(this,args),b=this.buffer
       if(b&&!this.loop&&b.numberOfChannels===1&&b.duration>2&&
          (args.length===1||b.duration>15)&&b.getChannelData(0).subarray(0,8000).some(x=>Math.abs(x)>.02)){
         const v={ac:this.context,ended:false}
         voices.push(v)
         this.addEventListener('ended',()=>v.ended=true)
       }
       return result
     }
   })
   const goto=hash=>p.goto((process.env.ASTRA_URL||'http://127.0.0.1:8763/')+'#'+hash)
   const click=s=>p.locator(s)[mobile?'tap':'click']()
   const view=()=>p.evaluate(()=>snapshot().state.views[0])
   const sound=n=>p.waitForFunction(n=>voices.length===n&&voices.at(-1).ac.state==='running',n)
   const quiet=()=>p.waitForFunction(()=>voices.every(v=>v.ended),null,{timeout:4000})
   const scene=async id=>{
     await goto('shan/'+id)
     await p.waitForFunction(id=>!!window.realm&&snapshot().state.views?.[0]?.chosen===id,id)
     return view()
   }
   const restore=async (before,action)=>{
     await click('[data-shan="'+action+'"]')
     await p.waitForFunction(id=>{
       const {chosen,at}=snapshot().state.views[0]
       return chosen===id&&!at.hand&&!at.piece
     },before.chosen)
     const {at,...after}=await view(),{at:origin,...state}=before
     assert.deepEqual(after,state)
     for(const [k,x] of Object.entries(origin))assert(Math.abs(at[k]-x)<1e-8,before.chosen+' '+k)
   }
   async function hit(id,index,dy=0){
     const [x,y,canvas]=await p.evaluate(([id,index,dy])=>{
       const qin=id==='pine',v=new THREE.Vector3()
       if(id==='studio'){
         const {item,model}=realm.studio.model
         if(index==null)item.getWorldPosition(v)
         else item.localToWorld(v.fromArray(model.anchors.windows[index]))
       }else{
         const zone=realm.zones.find(z=>z.name===(qin?'松下听琴':'浔阳'))
         if(index!=null){
           const [a,b]=zone.model.strings[index]
           v.fromArray(a).lerp(new THREE.Vector3(...b),.78).add(zone.root.position)
         }else if(qin)new THREE.Box3().setFromObject(zone.root.getObjectByName('髹漆琴身')).getCenter(v)
         else zone.root.getObjectByName('曲项 · 四柱与捍拨').localToWorld(v.set(0,.164,.002))
       }
       const q=realm.project(...v.toArray()),r=realm.canvas.getBoundingClientRect()
       const x=Math.round(r.left+r.width*q.u),y=Math.round(r.top+r.height*q.v)+dy
       return [x,y,q.visible&&document.elementFromPoint(x,y)===realm.canvas]
     },[id,index,dy])
     assert(canvas,'Obstructed target '+[id,index,x,y])
     if(mobile)await p.touchscreen.tap(x,y)
     else await p.mouse.click(x,y)
   }
   const tag=engine.name()+' '+viewport.width
   for(const [id,kind,labels] of [['pine','qin','一二三四五六七'],['player','pipa','缠老中子']]){
     const before=await scene(id)
     for(const offset of mobile&&kind==='qin'?[0,8,-8]:[0]){
       await hit(id,null,offset)
       await p.waitForSelector('.wire-modes:visible')
       assert.equal((await view()).at.hand,kind)
       let count=await p.evaluate(()=>voices.length)
       for(let i=0;i<(offset?1:labels.length);i++){
         await hit(id,i)
         await sound(++count)
         assert((await p.locator('.wire-status').textContent()).startsWith(labels[i]+'弦'))
       }
       await restore(before,'release')
       await quiet()
     }
     console.log(tag,id,'body, strings and return')
   }
   const studio=await scene('studio')
   await hit('studio')
   await p.waitForFunction(()=>snapshot().state.views[0].at.grasp===1&&realm.studio.model.model.windows[1].children.length)
   await hit('studio',1)
   await p.waitForFunction(()=>Math.abs(realm.studio.model.model.windows[1].rotation.y)>1.4)
   assert.equal((await view()).at.piece.windows,2)
   await restore(studio,'back')
   console.log(tag,'carving, single shutter and return')

   await goto('book/moon/1')
   const imported=await importBook(p,await p.evaluate(()=>BOOKS.moon[1].file),{opener:'.folio-load'})
   const book=async()=>{
     await p.waitForSelector(imported?'.folio-print img':'.folio-load')
     return p.evaluate(()=>snapshot())
   }
   const source=await book()
   assert.deepEqual([source.id,source.entry,source.state.pdf],['moon',1,19])
   assert.match(await p.locator('.folio-other').textContent(),/到江上听原创示例/)
   let n=await p.evaluate(()=>voices.length)
   await click('.folio-other')
   const score='.shan-sounding[data-work=cadence]'
   await p.waitForSelector(score+' span')
   await sound(++n)
   const river=await view()
   assert.equal(river.chosen,'moon')
   assert.equal(river.reading,'')
   await click(score+' [data-shan="entry:moon.1"]')
   assert.deepEqual(await book(),source)
   await quiet()
   await click('#bar [data-do=back]')
   await p.waitForSelector('.mountains')
   assert.deepEqual(await view(),river)
   const tune='.shan-works [data-shan=tune]'
   if(!await p.locator(tune).isVisible())await click('.shan-works [data-shan=unroll]')
   assert.equal(await p.locator(tune).textContent(),'听鱼咬尾')
   await click(tune)
   await sound(++n)
   // At normal speed both phrases should light the same degree on the river.
   if(!mobile)for(const phrase of ['句尾3','句首3']){
     await p.waitForFunction(text=>{
       const {x,y}=realm.vision.river.material.uniforms.reed.value
       const mark=document.querySelector('.shan-sounding .unison')
       return x===3&&y>0&&mark?.textContent.replace(/\s/g,'')===text
     },phrase)
   }
   await click(score+' [data-shan=tune]')
   await p.waitForSelector(score,{state:'hidden'})
   await quiet()
   assert.equal(await p.evaluate(()=>realm.vision.river.material.uniforms.reed.value.y),0)
   assert.deepEqual(await view(),river)
   await click('[data-shan=back]')
   assert.deepEqual(await book(),source)
   assert.deepEqual(errors,[])
   console.log(tag,'score, river, replay, stop and',imported?'original page':'book prompt')
 }finally{await browser.close()}
}
;(async()=>{
 await check(chromium,false)
 await check(chromium,true)
 if(process.env.WEBKIT_PATH)await check(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
