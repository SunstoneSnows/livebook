// Follow the same person from the same place on the paper by different
// input methods. The era name must still lead to the wider region.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const url=(process.env.ASTRA_URL||'http://127.0.0.1:8763/')+'#shan/all'
async function visit(engine,touch){
 const kit=engine===webkit
 const b=await engine.launch(kit?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 try{
   const issues=[],width=touch?915:1380,height=touch?450:806
   const p=await b.newPage({viewport:{width,height},hasTouch:touch})
   p.on('pageerror',e=>issues.push(e.stack))
   p.setDefaultTimeout(11000)
   await p.goto(url)
   const state=()=>p.evaluate(()=>snapshot().state.views[0])
   const song=p.locator('[data-shan="era:5"]:visible').first()
   await song.waitFor()
   const box=await song.boundingBox(),x=box.x+box.width/2,y=height*.415
   async function choose(){
     if(touch){
       const dev=await p.context().newCDPSession(p)
       const send=(type,u)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:u?[{x:u,y}]:[]})
       await send('touchStart',x-111)
       await p.waitForTimeout(480)
       for(let i=1;i<=11;i++)await send('touchMove',x-(11-i)*10)
       await send('touchEnd')
       await dev.detach()
     }else{
       await p.mouse.move(x-111,y)
       await p.mouse.down()
       await p.waitForTimeout(480)
       await p.mouse.move(x,y,{steps:11})
       await p.mouse.up()
     }
     await p.locator('.shan-brush-note[data-era="pine"]:visible').waitFor()
     await p.waitForTimeout(540)
   }
   async function land(mode){
     try{
       await p.waitForFunction(()=>{
         const v=snapshot().state.views[0]
         return v.chosen==='pine'&&!v.entire&&Math.abs(v.at.x-267)<.35&&v.at.span<30
       })
     }catch(e){
       const v=await state()
       console.log(mode,v.chosen,v.at,v.period,v.bank)
       throw e
     }
     const v=await state(),start=v.history.at(-1)
     assert.ok(start.entire)
     assert.deepEqual([start.period,start.bank],[5,0])
     await p.waitForTimeout(1500)
     await p.keyboard.press('Escape')
     await p.waitForFunction(()=>snapshot().state.views[0].entire)
     await p.locator('.shan-brush-note[data-era="pine"]:visible').waitFor()
   }
   await choose()
   if(touch)await p.touchscreen.tap(x,y)
   else await p.mouse.click(x,y)
   await land('tap')
   if(!touch){
     await choose()
     await p.mouse.wheel(0,-67)
     await land('wheel')
   }
   if(touch)await song.tap()
   else await song.click()
   await p.waitForFunction(()=>{
     const v=snapshot().state.views[0]
     return !v.entire&&v.at.span<205&&Math.abs(v.at.x-410)<.01
   })
   assert.deepEqual(issues,[])
   console.log(engine.name(),width,'Pine from the mountain, Kaifeng from the period inscription.')
 }finally{await b.close()}
}
;(async()=>{
 await visit(chromium,false)
 await visit(chromium,true)
 if(process.env.WEBKIT_PATH)await visit(webkit,false)
})().catch(e=>{console.error(e);process.exitCode=1})
