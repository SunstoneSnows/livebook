// node tests/gusu.cjs [tools/previews/山河人间·随身卷.html]
// A fresh profile starts without a book. Only the reader's picker may attach a PDF.
'use strict'
const assert=require('node:assert/strict')
const {importBook}=require('./book-fixture.cjs')
const {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright')
const offline=!!process.argv[2]
const base=offline?pathToFileURL(process.argv[2]).href:process.env.ASTRA_URL||'http://127.0.0.1:8763/'

async function check(engine,phone){
  const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
    {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  const viewport=phone?{width:390,height:844}:{width:1280,height:800}
  const device=engine.name()+' '+viewport.width,errors=[]
  let step='姑苏桥市'
  try{
    const p=await browser.newPage({viewport,isMobile:phone,hasTouch:phone,offline,reducedMotion:'reduce'})
    p.setDefaultTimeout(14000)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|CONTEXT_LOST|Shader Error/.test(m.text()))errors.push(m.text().slice(0,180))})
    p.on('request',r=>{
      if(/^\/(page|pdf)\//.test(new URL(r.url()).pathname)||
        offline&&/^(https?|file):/.test(r.url())&&r.url().split('#')[0]!==base)errors.push(r.url())
    })
    const visible=s=>p.locator(s+':visible').first()
    const press=s=>visible(s)[phone?'tap':'click']()
    const hit=id=>press('[data-shan="'+id+'"]')
    const site=async id=>{
      await visible('.mountains').waitFor()
      await p.waitForFunction(id=>{
        const s=snapshot().state
        return !s.art&&s.views?.[0]?.chosen===id&&ShanTime.period(id)===7
      },id)
      await visible('[data-shan="work:suzhou"]').waitFor()
    }
    async function scroll(){
      await visible('.silk-world').waitFor()
      const dims=await visible('.shan-image').evaluate(async e=>{await e.decode();return [e.naturalWidth,e.naturalHeight]})
      assert.deepEqual(dims,[35311,1010])
      assert.equal(await p.evaluate(()=>snapshot().state.art.id),'suzhou')
    }
    const imported=new Map()
    async function book(i){
      const [page,pdf]=i?[83,90]:[118,123]
      const file=await p.evaluate(i=>BOOKS.suzhou[i].file,i)
      if(!imported.has(file)){
        await visible('.folio-load').waitFor()
        assert.equal(await p.locator('.folio-print img[src]').count(),0)
        await visible('.folio-go .solid').waitFor()
        imported.set(file,await importBook(p,file,{opener:'.folio-load'}))
        if(!imported.get(file))console.log('SKIP 原页图像 · 缺少',file)
      }
      if(imported.get(file)){
        assert(await visible('.folio-print img').evaluate(async img=>{
          await img.decode()
          return img.src.startsWith('blob:')&&img.naturalWidth>800
        }))
      }else await visible('.folio-load').waitFor()
      assert.match(await visible('.folio-source').textContent(),new RegExp('教材第 '+page+' 页.*PDF '+pdf+'\\b'))
      assert.deepEqual(await p.evaluate(()=>{const {type,id,entry}=snapshot();return [type,id,entry]}),['page','suzhou',i])
    }
    await p.goto(base+'#shan/gusu')
    await site('gusu')
    for(const id of ['guLane','guBridge','guLane','gusu']){
      step='市桥到街巷 '+id
      await hit('spot:'+id);await site(id)
      await hit('work:suzhou');await scroll()
      await hit('leave');await site(id)
    }
    step='桥市到课本'
    await hit('unroll');await hit('entry:suzhou.1');await book(1)
    for(const i of [0,1]){
      await p.goto(base+'#book/suzhou/'+i);await book(i)
      for(const reverse of [false,true]){
        const market=!!i!==reverse
        step=(i?'高中':'七下')+' → '+(market?'桥市':'桥港')
        await press('.folio-go '+(reverse?'.folio-other':'.solid'))
        await scroll()
        const a=await p.evaluate(()=>snapshot().state.art)
        assert(Math.abs(a.x-(market?.15407:.49167))<.0001,JSON.stringify(a))
        assert.equal(await visible('[data-shan="wipe"]').isVisible(),market)
        assert.equal(await visible('[data-shan="detail:4"]').isVisible(),market)
        await hit('leave');await book(i)
      }
    }
    step='完整原卷'
    await p.goto(base+'#shan/suzhou')
    await scroll()
    await hit('wholeArt')
    await visible('[data-shan="wholeArt"][aria-pressed="true"]').waitFor()
    await hit('wholeArt')
    const count=await p.locator('.silk-trace [data-shan^="seek:"]').count()
    assert.equal(count,7)
    for(let i=0;i<count;i++){
      step='原卷取景 '+i
      await hit('seek:'+i)
      await p.waitForFunction(i=>snapshot().state.art?.chosen===i,i)
    }
    for(const [i,id] of [[4,'gusu'],[5,'guLane']]){
      step='入画与回望 '+id
      await hit('seek:'+i);await hit('detail:'+i);await site(id)
      await hit('back');await scroll()
      assert.equal(await p.evaluate(()=>snapshot().state.art.chosen),i)
    }
    step='画回到明清'
    await hit('centuries')
    await p.waitForFunction(()=>{
      const {entire,period,bank}=snapshot().state.views[0]
      return entire&&period===7&&bank===1
    })
    if(!offline&&!phone){
      step='手动从街口走上石桥，停在桥顶'
      await p.goto(base+'#shan/guLane')
      await site('guLane')
      await p.keyboard.down('Shift')
      await p.keyboard.down('ArrowUp')
      try{
        await p.waitForFunction(()=>snapshot().state.views[0].at.z<4.45)
      }finally{await p.keyboard.up('ArrowUp');await p.keyboard.up('Shift')}
      await visible('[data-shan="spot:guLane"]').waitFor()
      await visible('[data-shan="spot:gusu"]').waitFor()
      // Key release leaves a brief ease towards the last commanded
      // position. Compare settled eyes, not two points on that glide.
      await p.waitForFunction(()=>Math.abs(active.snapshot(true).views[0].at.z-snapshot().state.views[0].at.z)<.002)
      const readPosition=()=>p.evaluate(()=>{
        const {x,z,span,yaw}=snapshot().state.views[0].at
        const reach=span/(2*Math.tan(55*Math.PI/360))*.998
        return {x:x+reach*Math.sin(yaw)-1336,z:z+reach*Math.cos(yaw)-8}
      })
      const eye=await readPosition()
      assert(Math.abs(eye.x)<2&&Math.abs(eye.z)<1.65,JSON.stringify(eye))
      await hit('work:suzhou');await scroll();await hit('leave')
      await visible('[data-shan="spot:guLane"]').waitFor()
      const after=await readPosition()
      assert(Math.hypot(eye.x-after.x,eye.z-after.z)<.006,'收卷后离开了桥顶')
    }
    assert.deepEqual(errors,[])
    console.log(device,'姑苏桥市、街巷与桥顶、原卷七处取景、两处教材入口及交叉回望，已读', [...imported.values()].filter(Boolean).length,'册原页')
  }catch(e){throw Error([device,step,e.message,...errors].join(' · '),{cause:e})}
  finally{await browser.close()}
}
;(async()=>{
  await check(chromium,false)
  await check(process.env.WEBKIT_PATH?webkit:chromium,true)
})().catch(e=>{console.error(e);process.exitCode=1})
