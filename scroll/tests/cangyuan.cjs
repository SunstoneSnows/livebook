// node tests/cangyuan.cjs [tools/previews/山河人间·随身卷.html]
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
  let step='岩壁'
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
        return !s.art&&s.views?.[0]?.chosen===id&&ShanTime.period(id)===0
      },id)
      await visible('[data-shan="work:cangyuan"]').waitFor()
    }
    const photo=async()=>{
      await visible('.silk-world').waitFor()
      const img=visible('.shan-image')
      await img.evaluate(e=>e.decode())
      const src=await p.evaluate(()=>typeof ShanFile==='function'?ShanFile('art/cangyuan.jpg'):'art/cangyuan.jpg')
      assert.equal(await img.getAttribute('src'),src)
      assert.equal(await p.evaluate(()=>snapshot().state.art?.id),'cangyuan')
    }
    for(const id of ['ya','yaLook']){
      step=id+' → 实拍 → 原处'
      await p.goto(base+'#shan/'+id)
      await site(id);await hit('work:cangyuan');await photo()
      await hit('leave');await site(id)
    }
    step='沿林间往返'
    await hit('spot:ya');await site('ya')
    await hit('spot:yaLook');await site('yaLook')
    if(!phone&&!offline){
      step='走到崖前停步，再推近'
      await p.keyboard.down('Shift');await p.keyboard.down('ArrowUp')
      try{
        await p.waitForFunction(()=>snapshot().state.views[0].at.z< -52)
        await p.waitForTimeout(530)
      }finally{await p.keyboard.up('ArrowUp');await p.keyboard.up('Shift')}
      const readEye=()=>p.evaluate(()=>{
        const {x,z,span,yaw}=snapshot().state.views[0].at
        const reach=span/(2*Math.tan(55*Math.PI/360))*.998
        return {x:x+reach*Math.sin(yaw)+1312.5,z:z+reach*Math.cos(yaw)+50}
      })
      const atWall=await readEye()
      assert(atWall.z>.15&&atWall.z<1.55,JSON.stringify(atWall))
      await p.mouse.move(640,400);await p.mouse.wheel(0,-650);await p.waitForTimeout(540)
      const after=await readEye()
      assert(after.z>.15,JSON.stringify(after))
      await p.goto(base+'#shan/ya');await site('ya')
      await p.goto(base+'#shan/yaLook');await site('yaLook')
    }
    step='指向岩上原迹'
    const x=viewport.width*.48,y=viewport.height*.44
    if(phone)await p.touchscreen.tap(x,y)
    else await p.mouse.click(x,y)
    await photo()
    const where=await p.evaluate(()=>snapshot().state.art)
    assert(where.zoom>3&&where.x>.25&&where.x<.56&&where.y>.2&&where.y<.68)
    await hit('leave');await site('yaLook')
    step='云南岩画与青海彩陶异地并看'
    await hit('fold')
    await p.waitForFunction(()=>snapshot().state.views.some(v=>v.chosen==='bowl'))
    await hit('fold')
    await p.goto(base+'#shan/yaLook')
    await site('yaLook')
    step='直接开画、全幅与局部'
    await p.goto(base+'#shan/cangyuan');await photo()
    await hit('wholeArt')
    await visible('[data-shan="wholeArt"][aria-pressed="true"]').waitFor()
    const rect=await visible('.shan-image').boundingBox()
    assert(rect.width>0&&rect.height>0&&rect.x>=-1&&rect.y>=-1&&
      rect.x+rect.width<=viewport.width+1&&rect.y+rect.height<=viewport.height+1,'全幅仍有裁切 '+JSON.stringify(rect))
    await hit('wholeArt')
    const count=await p.locator('.silk-trace [data-shan^="seek:"]').count()
    assert(count>=3)
    for(let i=count-1;i>=0;i--){
      await hit('seek:'+i)
      await p.waitForFunction(i=>snapshot().state.art?.chosen===i,i)
    }
    step='画中入景与回望'
    await hit('detail:0');await site('yaLook')
    await hit('back');await photo()
    assert.equal(await p.evaluate(()=>snapshot().state.art.chosen),0)
    step='细读与图源'
    await hit('inspect')
    await visible('.art-ready .art-paint').evaluate(e=>e.decode())
    await press('#bar [data-do="sources"]')
    await visible('#drawer .cite a[href="art/SOURCES.md"]').waitFor()
    const credit=/瑞丽江的河水.*CC BY-SA 4\.0/
    assert.match(await visible('#drawer .cite').textContent(),credit)
    await visible('#drawer [data-do="page:cangyuan:0"]').waitFor()
    await press('#drawer [data-do="close"]');await press('#bar [data-do="back"]');await photo()
    step='教材原页往返'
    const imported=new Map()
    async function original(entry){
      const file=await p.evaluate(i=>BOOKS.cangyuan[i].file,entry)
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
    }
    const book=async()=>{
      await original(0)
      assert.match(await visible('.folio-source').textContent(),/教材第 15 页.*PDF 22\b/)
      assert.match(await visible('.folio-extra').textContent(),credit)
      assert.deepEqual(await p.evaluate(()=>{const {type,id,entry}=snapshot();return [type,id,entry]}),['page','cangyuan',0])
    }
    await hit('leave');await hit('entry:cangyuan.0');await book()
    await press('#bar [data-do="back"]');await site('yaLook')
    await p.goto(base+'#book/cangyuan/0');await book()
    await press('.folio-go .solid');await photo()
    await hit('leave');await hit('back');await book()
    step='高中两处图版与陶盆'
    await p.goto(base+'#book/cangyuan/1')
    for(const [page,pdf] of [[2,9],[6,13],[12,19],[6,13]]){
      if(page!==2)await press('.folio-go .folio-other')
      await p.waitForFunction(page=>document.querySelector('.folio-source')?.textContent.includes('第 '+page+' 页'),page)
      assert.match(await visible('.folio-source').textContent(),new RegExp('PDF '+pdf+'\\b'))
      await original(1)
    }
    await p.goto(base+'#work/cangyuan')
    await press('#bar [data-do="sources"]')
    await press('#drawer [data-do="loc:cangyuan"]')
    await site('yaLook')
    step='从实拍溯回沧源'
    await hit('work:cangyuan');await photo();await hit('centuries')
    await p.waitForFunction(()=>{
      const {entire,period,bank}=snapshot().state.views[0]
      return entire&&period===0&&bank===0
    })
    assert.deepEqual(errors,[])
    assert.equal(await p.evaluate(()=>typeof window.ShanYa),'function')
    console.log(device,'沧源两处现场、实拍全幅、'+count+'处取景、折卷、四页教材入口与回望，已读',[...imported.values()].filter(Boolean).length,'册原页')
  }catch(e){throw Error([device,step,e.message,...errors].join(' · '),{cause:e})}
  finally{await browser.close()}
}
;(async()=>{
  await check(chromium,false)
  await check(process.env.WEBKIT_PATH?webkit:chromium,true)
})().catch(e=>{console.error(e);process.exitCode=1})
