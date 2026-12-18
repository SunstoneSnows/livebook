// Local only. Run against serve.py with node tests/step-pad.cjs.
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const bridge='#shan/zhaoDeck?eye=-115.80954,246.3701,4.54917,-1.36134,-.12592,0'
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
async function check(browser){
 let page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 let client=await page.context().newCDPSession(page)
 const wait=t=>page.waitForTimeout(t)
 const send=(type,...points)=>client.send('Input.dispatchTouchEvent',{
   type:'touch'+type,touchPoints:points.map(([x,y,id=1])=>({x,y,id}))
 })
 const down=(...p)=>send('Start',...p),move=(...p)=>send('Move',...p),up=(...p)=>send('End',...p)
 const at=()=>page.evaluate(()=>{const {x,z,yaw,span}=snapshot().state.views[0].at;return {x,z,yaw,span}})
 const pad=()=>page.locator('.step-active').count()
 const go=async (query='')=>{
   await page.goto(base+query+bridge)
   await page.waitForSelector('.shan-works:visible',{timeout:18000})
   await wait(500)
 }
 const left=[87,664],forward=[87,621],right=[260,485,2],look=[323,514,2]
 await go('?walkpad=0')
 assert.equal(await page.locator('.step-pad').count(),0)
 const original=await at()
 await down(left);await move([140,664]);await up();await wait(460)
 assert(Math.abs((await at()).yaw-original.yaw)>.06,'original drag must still look')
 await go()
 assert.equal(await page.locator('.step-guide').count(),1)
 const idle=await at()
 await down(left);await wait(565)
 assert.equal(await pad(),1)
 assert(distance(idle,await at())<.03,'resting the thumb moved the camera')
 await up()
 for(const [dx,dy] of [[0,-43],[0,43],[-43,0],[43,0],[-34,-34]]){
   const v=await at()
   await down(left);await move([left[0]+dx,left[1]+dy]);await wait(340)
   assert.equal(await pad(),1)
   await up();await wait(430)
   const n=await at(),x=n.x-v.x,z=n.z-v.z
   const side=x*Math.cos(v.yaw)-z*Math.sin(v.yaw),back=x*Math.sin(v.yaw)+z*Math.cos(v.yaw)
   assert.equal(await pad(),0)
   assert(Math.abs(n.yaw-v.yaw)<.01&&Math.abs(n.span-v.span)<.01)
   assert((dx?side*dx>2:Math.abs(side)<.04)&&(dy?back*dy>2:Math.abs(back)<.04),'step '+[dx,dy])
 }
 // Lifting either thumb must leave the other one in control of its own axis.
 const start=await at()
 await down(left);await move(forward);await wait(110)
 await down(forward,right);await move(forward,look);await wait(300)
 let now=await at()
 assert(Math.abs(now.yaw-start.yaw)>.06&&Math.abs(now.span-start.span)<.01)
 await up(look);await wait(300)
 assert.equal(await pad(),1)
 assert(distance(now,await at())>.16)
 await down(forward,right);await up(forward);await wait(420)
 assert.equal(await pad(),0)
 now=await at();await wait(300)
 assert(distance(now,await at())<.04,'continued walking after left thumb lifted')
 await move(look);await up();await wait(480)
 assert(Math.abs((await at()).yaw-now.yaw)>.06)
 await down(left);await move(forward);await send('Cancel');await wait(480)
 assert.equal(await pad(),0)
 now=await at();await wait(330)
 assert(distance(now,await at())<.035,'continued walking after system cancellation')
 await down(left);await down(left,right);await move([65,688],look);await wait(360)
 assert.equal(await pad(),0)
 await up();assert(Math.abs((await at()).span-now.span)>.05,'lost pinch zoom')
 // Switch to a mouse and keyboard on the very same touch-enabled page.
 const dragMouse=async(x,y)=>{
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+53,y);await wait(340)
 }
 const beforeMouse=await at()
 await dragMouse(...left)
 assert.equal(await pad(),0)
 await page.mouse.up();await wait(460)
 const beforeKey=await at()
 assert(Math.abs(beforeKey.yaw-beforeMouse.yaw)>.06,'mouse drag must still look on a touch screen')
 await page.keyboard.down('ArrowUp');await wait(380);await page.keyboard.up('ArrowUp');await wait(430)
 assert(distance(beforeKey,await at())>.16,'arrow key must still walk')
 await page.setViewportSize({width:844,height:390})
 await go('?walkpad=1')
 await dragMouse(87,270)
 assert.equal(await pad(),1,'mouse demo')
 await page.mouse.up()
 assert.equal(await pad(),0)
 // A fine primary pointer should not prevent touch from working later.
 await page.close()
 page=await browser.newPage({viewport:{width:844,height:390}})
 page.on('pageerror',e=>errors.push(e.message))
 client=await page.context().newCDPSession(page)
 await go()
 assert.equal(await page.locator('.step-pad').count(),0)
 await client.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2})
 await down([87,270]);await move([87,227]);await wait(340)
 assert.equal(await pad(),1,'first touch after a mouse-only start')
 await up()
 assert.deepEqual(errors,[])
 console.log('PASS: touch default, rest, four directions, diagonal, both release orders, cancel, pinch, mouse, keyboard, demo and opt-out')
}
;(async()=>{
 const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist']})
 try{await check(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
