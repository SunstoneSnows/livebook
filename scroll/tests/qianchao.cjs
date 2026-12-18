// Run against serve.py. Expose the existing renderer on the test page only.
// Sample the actual WebGL colour buffer, separately from the sound envelope.
'use strict'
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 const errors=[]
 try{
   const page=await browser.newPage({viewport:{width:1100,height:670},reducedMotion:'reduce'})
   page.setDefaultTimeout(14000)
   page.on('pageerror',e=>errors.push(e.stack))
   page.on('console',msg=>{
     if(msg.type()==='error'||/GL_INVALID|VALIDATE_STATUS|Shader Error/.test(msg.text()))errors.push(msg.text().slice(0,500))
   })
   await page.route('**/expanse/shan.js',async route=>{
     const source=await route.fetch()
     await route.fulfill({response:source,body:(await source.text())
       .replace('world=ShanWorld(can)','world=window.realm=ShanWorld(can)')})
   })
   await page.goto('http://127.0.0.1:8763/#shan/chao')
   await page.waitForFunction(()=>window.realm?.zones.find(a=>a.name==='钱塘')?.model?.tide)
   assert.equal(await page.evaluate(()=>snapshot().state.views[0].chosen),'chao')
   const stat=await page.evaluate(()=>{
     const stage=realm.zones.find(a=>a.name==='钱塘'),model=stage.model
     const check=document.createElement('canvas')
     check.width=220;check.height=134
     const ctx=check.getContext('2d',{willReadFrequently:true})
     const at=ShanPlaces.pose(ShanPlaces.lookup.chao.view)
     function frame(t){
       const view=realm.pose(at,0,realm.canvas.width,realm.canvas.height)
       realm.render(t,1/60,view,{force:true})
       ctx.drawImage(realm.canvas,0,0,220,134)
       // Crop to the open channel. Exclude the sky, people and balustrade.
       const w=102,h=55,pixels=ctx.getImageData(104,49,w,h).data
       let count=0,y=0
       for(let i=0;i<w*h;i++)if(pixels[i*4]>193&&pixels[i*4+1]>199&&pixels[i*4+2]>179){
         count++;y+=Math.floor(i/w)
       }
       return {count,y:y/Math.max(1,count),after:model.surface(410,286),
         quay:model.surface(410,257),lake:model.surface(305,346),
         arm:stage.root.getObjectByName('指潮的手').rotation.x}
     }
     const quiet=frame(24),early=frame(6.5),close=frame(8.4),late=frame(11.7)
     const samples=Array.from({length:311},(_,i)=>realm.waterSound(i/10,{x:410,z:261}))
     const sound=samples.every(m=>['swell','impact','level','phase'].every(k=>m[k]>=0&&m[k]<=1))
     const bottom=samples.findIndex(m=>m.impact>.96)
     const crest=samples.findIndex(m=>m.swell>.98)
     const cross=samples.findIndex(m=>m.front<410)
     const geometry=[]
     stage.root.traverseVisible(o=>{
       if(!o.geometry)return
       for(const [name,attr] of Object.entries(o.geometry.attributes)){
         if(!attr.array.every(Number.isFinite))geometry.push(o.name+' '+name)
       }
     })
     return {quiet,early,close,late,bottom,crest,cross,sound,geometry,first:samples[0],repeat:samples.at(-1)}
   })
   assert.deepEqual(stat.geometry,[])
   assert(stat.sound)
   assert.deepEqual(stat.first,stat.repeat)
   assert(stat.cross>0&&stat.cross<stat.bottom&&Math.abs(stat.crest-stat.bottom)<8,JSON.stringify(stat))
   for(const k of ['quiet','early','close','late']){
     assert.equal(stat[k].quay,0)
     assert.equal(stat[k].lake,0)
   }
   assert(stat.quiet.after<.2&&stat.late.after>1.5)
   assert(stat.close.arm<.34&&stat.late.arm>1.1)
   assert(stat.early.count>stat.quiet.count+135&&stat.close.count>stat.early.count,JSON.stringify(stat))
   assert(stat.close.y>stat.early.y+5,JSON.stringify(stat))
   console.log('The white line expands and approaches. Sound, gestures, spray and higher water follow.')
   const button=key=>page.locator('.shan-works [data-shan="'+key+'"]:visible').first()
   if(!await button('spot:chaoBank').isVisible())await button('unroll').click()
   await button('spot:chaoBank').click()
   await page.waitForFunction(()=>snapshot().state.views[0].chosen==='chaoBank')
   const position=()=>page.evaluate(()=>{
     const {eyeX:x,eyeY:y,eyeZ:z}=realm.frame(snapshot().state.views[0].at)
     return {x,y,z,free:!realm.blocks(x,z),floor:realm.ground(x,z)}
   })
   const start=await position()
   assert(start.free&&start.floor>3&&start.y>=start.floor+1.6)
   await page.keyboard.down('w')
   await page.waitForTimeout(470)
   await page.keyboard.up('w')
   await page.waitForTimeout(510)
   const end=await position()
   assert(end.x>start.x+.28&&end.z>start.z+.28&&Math.abs(end.floor-start.floor)<.16)
   await page.setViewportSize({width:390,height:844})
   await page.waitForTimeout(360)
   await button('spot:chao').click()
   await page.waitForFunction(()=>snapshot().state.views[0].chosen==='chao')
   await page.locator('.shan-verse[data-shan="verse:haichao"]:visible').waitFor()
   assert.deepEqual(errors,[])
   console.log('The embankment is walkable. Portrait navigation returns to 柳永《望海潮》.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
