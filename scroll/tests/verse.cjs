// Start serve.py, then run node tests/verse.cjs. The scene is live while reading.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')

async function check(engine,phone){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const errors=[]
 try{
   const page=await browser.newPage({
     viewport:phone?{width:390,height:844}:{width:1330,height:810},
     hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'
   })
   page.setDefaultTimeout(8500)
   page.on('pageerror',e=>errors.push(e.stack))
   page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/.test(m.text()))errors.push(m.text().slice(0,256))})
   // Observe the actual local pipa AudioBuffer. Short environmental
   // buffers continue playing during the rest.
   await page.addInitScript(()=>{
     const start=AudioBufferSourceNode.prototype.start
     window.plucks=0
     window.ringing=0
     AudioBufferSourceNode.prototype.start=function(...args){
       if(this.buffer?.duration>11&&this.buffer.duration<12){
         window.plucks++
         window.ringing++
         this.addEventListener('ended',()=>window.ringing--,{once:true})
       }
       return start.apply(this,args)
     }
   })
   const snap=()=>page.evaluate(()=>snapshot().state.views[0])
   const body=page.locator('.shan-fragments')
   const line=text=>body.getByText(text).first()
   const verse=text=>page.locator('.shan-verse').getByText(text).first()
   const close=page.locator('[data-shan="closeText"]')
   const press=async el=>{if(phone)await el.tap();else await el.click()}
   const scroll=()=>body.evaluate(e=>e.scrollTop)
   const center=el=>el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
   const unmoved=async (before,action)=>{
     const {at}=await snap()
     for(const key of Object.keys(before))assert(Math.abs(at[key]-before[key])<.0001,action+' changed camera '+key)
   }
   const camera=async label=>{
     await page.waitForFunction(label=>{
       const view=snapshot().state?.views?.[0]
       if(!view)return false
       const {chosen,at}=view
       const dest=ShanPlaces.lookup[chosen]
       return dest&&document.querySelector('.shan-position').textContent.includes(label)&&
         Object.entries(ShanPlaces.pose(dest.view)).every(([k,v])=>Math.abs(at[k]-v)<.00001)
     },label)
     return (await snap()).at
   }
   async function complete(id){
     await body.waitFor()
     const ok=await body.evaluate((el,id)=>el.innerText.replace(/\s/g,'')===POEMS[id].replace(/\s/g,''),id)
     assert(ok,'Incomplete or reordered text: '+id)
   }
   async function turnPage(){
     const initial=await scroll()
     const box=await body.boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.75
     if(phone&&engine===chromium){
       // A real touch scroll catches touch-action or pointer-capture regressions.
       const cdp=await page.context().newCDPSession(page)
       const touch=(type,dy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dy==null?[]:[{x,y:y-dy}]})
       await touch('touchStart',0)
       for(let i=1;i<=8;i++)await touch('touchMove',box.height*.5*i/8)
       await page.waitForTimeout(150)
       await touch('touchEnd')
       await cdp.detach()
     }else{
       await page.mouse.move(x,y)
       await page.mouse.wheel(0,220)
     }
     await page.waitForFunction(y=>document.querySelector('.shan-fragments').scrollTop>y+25,initial)
   }
   await page.goto('http://127.0.0.1:8763/#shan/player')
   const start=await camera('近听')
   const rain='大弦嘈嘈如急雨',poet='同是天涯沦落人',moon='东船西舫悄无言'
   await press(verse(rain))
   await complete('pipa')
   // Check visibility before any click or automatic scroll by Playwright.
   await page.waitForFunction(text=>{
     const paper=document.querySelector('.shan-fragments'),area=paper.getBoundingClientRect()
     const el=[...paper.querySelectorAll('*')].reverse().find(e=>e.textContent.includes(text))
     const rect=el?.getBoundingClientRect()
     return rect&&rect.top>=area.top-1&&rect.bottom<=area.bottom+1
   },rain)
   if(!phone){
     await page.keyboard.press('Home')
     assert.equal(await scroll(),0)
     await page.keyboard.press('End')
     assert(await body.evaluate(e=>e.scrollTop+e.clientHeight>=e.scrollHeight-1))
     await unmoved(start,'Reading with keyboard')
     await center(line(rain))
     await page.waitForFunction(()=>window.ringing===1)
     await press(line('此时无声胜有声'))
     await page.waitForFunction(()=>!window.ringing&&snapshot().state.views[0].hush>.96)
     await unmoved(start,'Resting hands')
     await press(line(rain))
     await page.waitForFunction(()=>window.plucks>=2&&window.ringing===1&&snapshot().state.views[0].hush<.04)
     await center(line(rain))
   }
   await turnPage()
   await center(line(poet))
   await unmoved(start,'Reading')
   await press(line(poet))
   const atPoet=await camera('白居易')
   assert(await body.isVisible(),'The poem closed on a scene change')
   await center(line('门前冷落鞍马稀'))
   const bookmark=await scroll()
   assert(bookmark>0)
   await press(close)
   await body.waitFor({state:'hidden'})
   await unmoved(atPoet,'Closing the poem')
   await press(verse(poet))
   await complete('pipa')
   await page.waitForFunction(y=>Math.abs(document.querySelector('.shan-fragments').scrollTop-y)<=2,bookmark)
   await press(line(moon))
   await camera('江心')
   assert(await body.isVisible())
   await press(close)
   await verse(moon).waitFor()
   await press(verse(moon))
   await press(line('江州司马青衫湿'))
   await camera('白居易')
   await press(close)
   await verse('江州司马青衫湿').waitFor()
   await press(verse('座中泣下谁最多'))
   await complete('pipa')
   await body.locator('[aria-current="location"]').filter({hasText:'江州司马青衫湿'}).waitFor()
   if(phone){
     // Reduced motion puts the camera at its destination on each tap.
     let previous
     for(const key of ['千呼万唤','转轴拨弦','弦弦掩抑','低眉信手','轻拢慢捻','大弦嘈嘈','嘈嘈切切']){
       const cue=body.locator(`[data-cue="${key}"]`)
       await press(cue)
       const {choice,at}=await snap()
       assert.equal(choice?.key,key)
       assert.equal(await cue.getAttribute('aria-current'),'location',key)
       if(previous)assert(['x','z','span','yaw','pitch'].some(k=>Math.abs(at[k]-previous[k])>.0001),key+' did not change camera')
       previous=at
     }
   }

   // A short work uses the same mechanism without needing a long scroll.
   await page.goto('http://127.0.0.1:8763/#shan/he')
   await press(verse('故人西辞黄鹤楼'))
   await complete('tower')
   await press(line('孤帆远影碧空尽'))
   await camera('临江送别')
   await page.keyboard.press('Escape')
   await body.waitFor({state:'hidden'})
   await verse('孤帆远影碧空尽').waitFor()
   assert.deepEqual(errors,[])
   console.log('Passed verse reading and scene changes',engine.name(),phone?'touch':'desktop')
 }finally{await browser.close()}
}
;(async()=>{
 await check(chromium,false)
 await check(chromium,true)
 if(process.env.WEBKIT_PATH)await check(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
