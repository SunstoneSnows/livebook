// Local server with Playwright. TEST_WEBKIT=1 also exercises WebKit.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const host='http://127.0.0.1:8763/'
const url=host+'city/index.html'
async function check(browser,mobile){
 const viewport=mobile?{width:390,height:844}:{width:1440,height:900}
 const p=await browser.newPage({viewport,hasTouch:mobile})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])})
 p.setDefaultTimeout(16000)
 const see=fn=>p.waitForFunction(fn)
 try{
   await p.goto(host+'#scroll')
   await p.locator('.follow-path').click()
   await p.waitForURL(url+'#tour')
   await see(()=>!!window.bian||document.querySelector('#load p')?.textContent.includes('WebGL'))
   if(!await p.evaluate(()=>!!window.bian)){
     assert.ok(await p.locator('#load a').isVisible())
     if(browser.browserType().name()==='chromium')throw Error(errors.join(' '))
     console.log('WebGL 2 unavailable in headless WebKit. Return to the scroll is visible.');return
   }
   await see(()=>bian.driver.info().q>.095)
   await p.locator('#go').click()
   const still=await p.evaluate(()=>bian.driver.info().q)
   await p.waitForTimeout(350);assert.equal(await p.evaluate(()=>bian.driver.info().q),still)
   await p.locator('#audio').click()
   await p.locator('#free').click()
   await see(()=>bian.driver.info().free)
   const z=await p.evaluate(()=>bian.driver.info().walk.z)
   if(mobile){
     await p.locator("#pad").waitFor({state:"visible"})
     const pad=await p.locator('#pad').boundingBox()
     await p.mouse.move(pad.x+pad.width*.5,pad.y+pad.height*.51)
     await p.mouse.down();await p.mouse.move(pad.x+pad.width*.5,pad.y+4,{steps:6})
     await p.waitForTimeout(650);await p.mouse.up()
   }else{
     await p.keyboard.down('w');await p.waitForTimeout(700);await p.keyboard.up('w')
   }
   const dz=z-await p.evaluate(()=>bian.driver.info().walk.z)
   assert.ok(dz>.4,'Walking should change the viewer position')
   await p.locator('[data-at="2"]').click()
   await see(()=>bian.driver.info().q===2)
   await p.locator('[data-at="4"]').click()
   await see(()=>bian.driver.info().q===4)
   await see(()=>bian.driver.story.blocked)
   const high=await p.evaluate(()=>bian.driver.story.boatZ)
   assert.ok(Math.abs(high-4.06)<.04)
   await p.locator('#rope').fill('42')
   await see(()=>bian.driver.story.mast<.48)
   await see(()=>bian.driver.story.blocked)
   const partial=await p.evaluate(()=>bian.driver.story.boatZ)
   assert.ok(high-partial>2&&partial>1.3)
   await p.keyboard.press('t')
   await p.locator('#lower').click()
   await p.waitForTimeout(330)
   assert.ok(await p.evaluate(()=>bian.driver.story.mast>.45),'freeze time')
   await p.keyboard.press('t')
   await see(()=>bian.driver.story.height<3.95)
   await p.locator('#cycle').click()
   await see(()=>bian.ctx.getDark()>.8)
   await see(()=>bian.driver.story.passed)
   await p.locator('#peek').click()
   await p.locator('#cut').fill('79')
   assert.equal(await p.locator('#folio').evaluate(x=>x.style.getPropertyValue('--portion')),'79%')
   const at=await p.evaluate(()=>bian.driver.story.boatZ)
   await p.waitForTimeout(220)
   assert.equal(await p.evaluate(()=>bian.driver.story.boatZ),at)
   await p.locator('#return').click()
   await p.locator('#reset').click()
   await see(()=>bian.driver.story.mast===1&&!bian.driver.story.passed)
   const check=await p.evaluate(()=>{
     const bad=[]
     bian.ctx.scene.traverse(m=>{
       if(!m.geometry)return
       for(const [k,attribute] of Object.entries(m.geometry.attributes))
         if(!attribute.array.every(Number.isFinite))bad.push([m.name,k])
     })
     return [bad,performance.getEntriesByType('resource').filter(r=>/assets\/pass|\.(?:jpg|png)(?:$|\?)/.test(r.name)&&!r.name.includes('/art/qingming.jpg')).length]
   })
   assert.deepEqual(check,[[],0])
   await p.locator('#peek').click()
   await p.locator('#folio a').first().click()
   await see(()=>typeof route!=='undefined'&&route.id==='qingming')
   await p.locator('[data-do=links]').first().click()
   await p.locator('a[href="city/index.html"]').click()
   await p.waitForURL(url)
   await p.locator('a.brand').click()
   await p.waitForURL(/index.html#scroll$/)
   await see(()=>typeof Atlas!=='undefined'&&Atlas.depth===0)
   assert.deepEqual(errors,[])
   console.log('PASS',browser.browserType().name(),viewport.width,'street, mast, obstruction, clock, passage, night, comparison, scroll, geometry')
 }catch(e){console.log(errors);throw e}
 finally{await p.close()}
}
;(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']:['--enable-unsafe-swiftshader']})
 try{await Promise.all([check(browser,false),check(browser,true)])}finally{await browser.close()}
 if(process.env.TEST_WEBKIT){
    const b=await webkit.launch({executablePath:process.env.WEBKIT_PATH||undefined})
    try{await check(b,true)}finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
