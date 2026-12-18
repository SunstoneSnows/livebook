// Run against python3 serve.py --no-open, with Playwright available in Node.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
async function check(engine,small){
  const w=small?390:1440,h=small?844:900
  const options=engine===webkit?{executablePath:process.env.WEBKIT_PATH}:{args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}
  const browser=await engine.launch(options),errors=[]
  try{
    const page=await browser.newPage({viewport:{width:w,height:h},hasTouch:small,reducedMotion:'reduce'})
    page.setDefaultTimeout(6000)
    page.on('pageerror',e=>errors.push(e.stack))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())})
    await page.goto('http://127.0.0.1:8763/index.html#river')
    const loc=s=>page.locator(s)
    const click=async s=>small?await loc(s).tap():await loc(s).click()
    const snap=()=>page.evaluate(()=>snapshot().state)
    const wait=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
    const key=async k=>{await page.keyboard.press(k);await wait()}
    await loc('.jiang-sign').waitFor()
    const first=await snap()
    await click('.ear');await wait()
    assert.equal(await page.evaluate(()=>silent),false)
    await click('.ear')
    const px=small?140:710,py=small?257:318
    await page.mouse.click(px,py);await wait()
    assert.equal((await snap()).id,undefined,'empty space should not open anything')
    await page.mouse.move(px,py);await page.mouse.wheel(0,-228);await wait()
    assert((await snap()).cam.z>first.cam.z)
    await page.mouse.down()
    await page.mouse.move(px+174,py,{steps:6});await page.mouse.up();await wait()
    assert.notEqual((await snap()).cam.x,first.cam.x)
    const saved=(await snap()).cam
    await click('.entire');await wait()
    assert.equal(await loc('.jiang-dates button:visible').count(),7)
    await click('.entire');await wait()
    assert.deepEqual((await snap()).cam,saved)
    for(const [i,id] of ['bells','silk','tao','tower','qingming','fuchun','snow'].entries()){
      await click('.entire');await click('.jiang-dates button:nth-child('+(i+1)+')');await wait()
      const cam=(await snap()).cam
      await click('.discover');await click('[data-sight="'+id+'"]');await wait()
      assert.equal((await snap()).id,id)
      if(i===3){
        await click('.nearby');await wait();assert.equal((await snap()).id,'pipa')
        const tang=(await snap()).cam
        await click('.across');await wait();assert.equal((await snap()).id,'xunyang')
        assert((await snap()).cam.x<-4150)
        await key('Escape');assert.deepEqual((await snap()).cam,tang)
        await key('Escape')
      }
      if(i===4){
        const stage=loc('.real-silk .art-stage')
        await stage.waitFor()
        await page.mouse.move(w*.52,h*.49);await page.mouse.wheel(0,-217);await page.waitForTimeout(320)
        const detail=(await snap()).paint
        await click('.across');await wait();assert.equal((await snap()).id,'canal')
        await key('Escape');await page.waitForTimeout(300)
        const next=(await snap()).paint
        for(const k of ['x','y','zoom'])assert(Math.abs(detail[k]-next[k])<.01,k+' '+JSON.stringify({detail,next}))
      }
      if(i===5){
        await click('.across');await wait()
        assert.equal((await snap()).id,'letter')
        assert((await snap()).cam.x>1000)
        await key('Escape')
      }
      if(i===6){
        await click('.read-on');await loc('#room .leaf').waitFor()
        await click('.backBtn');await loc('.jiang-focus .verse').waitFor()
        assert.equal((await snap()).id,'snow')
      }
      await click('.unfold-back');await wait()
      assert.deepEqual((await snap()).cam,cam)
    }
    await click('.seal-index');await click('.river-access [data-do=books]')
    await click('#cover.books [data-catalog]')
    await loc('#cover.books .g-search input').waitFor()
    await click('#cover.books [data-fold-guide]')
    await key('Escape');await key('Escape')
    assert.equal(await loc('.jiang-menu').isVisible(),false)
    console.log(engine.name(),w,'pass')
  }finally{
    await browser.close()
    assert.equal(errors.length,0,errors.join('\n'))
  }
}
;(async()=>{
  await check(chromium,false)
  await check(chromium,true)
  if(process.env.WEBKIT_PATH)await check(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
