// node tests/anji.cjs [tools/previews/山河人间·随身卷.html]
// A fresh profile starts without a book. Only the reader's picker may attach a PDF.
'use strict'
const assert=require('node:assert/strict')
const {importBook}=require('./book-fixture.cjs')
const {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright')
const offline=!!process.argv[2]
const base=offline?pathToFileURL(process.argv[2]).href:process.env.ASTRA_URL||'http://127.0.0.1:8763/'

// Keep this independent of BOOKS. A valid image of the next page is still wrong.
// Each printed page, PDF page and return site belongs to one edition.
const sources=[
  ['小学/语文/统编版/三年级下册.pdf',50,55,'zhao'],
  ['小学/语文/统编版/三年级下册.pdf',51,56,'zhaoDeck'],
  ['初中/语文/统编版/八年级上册.pdf',109,116,'zhaoArch'],
  ['初中/历史/统编版/七年级下册.pdf',41,46,'zhao'],
  ['高中/艺术/人教版/必修3艺术与科学.pdf',18,25,'zhao'],
  ['初中/语文/统编版/八年级上册.pdf',108,115,'zhao']
]
// Local plates and full pages are rendered at different scales. Compare
// averaged tones in the uncropped images instead of comparing blob URLs.
async function sheet(img){
  await img.decode()
  if(!img.src.startsWith('blob:')||img.naturalWidth<800)throw Error('未读到原页图像')
  const canvas=document.createElement('canvas')
  canvas.width=48;canvas.height=64
  const g=canvas.getContext('2d')
  g.imageSmoothingQuality='high'
  g.drawImage(img,0,0,48,64)
  const tones=Array.from(g.getImageData(0,0,48,64).data.filter((_,i)=>i%4===1))
  if(Math.max(...tones)-Math.min(...tones)<16)throw Error('原页空白')
  return tones
}
async function check(engine,phone){
  const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
    {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  const viewport=phone?{width:390,height:844}:{width:1280,height:800}
  const device=engine.name()+' '+viewport.width,errors=[]
  let step='洨河'
  try{
    const p=await browser.newPage({viewport,isMobile:phone,hasTouch:phone,offline,reducedMotion:'reduce'})
    p.on('request',r=>{
      if(/^\/(page|pdf)\//.test(new URL(r.url()).pathname)||
        offline&&/^(https?|file):/.test(r.url())&&r.url().split('#')[0]!==base)errors.push(r.url())
    })
    p.setDefaultTimeout(14000)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    p.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION|CONTEXT_LOST|Shader Error/.test(m.text()))errors.push(m.text().slice(0,200))})
    const visible=s=>p.locator(s+':visible').first()
    const key=cmd=>'[data-shan="'+cmd+'"]'
    const press=async s=>{
      const el=visible(s)
      if(phone)await el.tap()
      else await el.click()
    }
    const evidence='.shan-evidence'
    async function at(site,reading=true){
      await visible('.mountains').waitFor()
      // Follow the live pose, so camera tuning does not change the contract.
      await p.waitForFunction(([site,reading])=>{
        const v=snapshot().state?.views?.[0],target=ShanPlaces.pose(ShanPlaces.lookup[site].view)
        return v?.chosen===site&&v.period===4&&(reading?v.reading==='anji':!v.reading)&&
          ['x','z','span','pitch','yaw'].every(k=>Math.abs(v.at[k]-target[k])<1e-4)
      },[site,reading])
      await visible(evidence).waitFor({state:reading?'visible':'hidden'})
    }
    async function original(i,reference){
      const [,page,pdf]=sources[i]
      if(reference){
        const shown=await visible('.folio-print img').evaluate(sheet)
        const delta=shown.reduce((s,v,k)=>s+Math.abs(v-reference[k]),0)/reference.length
        assert(delta<8,'原页图像与史料来源不符 '+delta)
      }else{
        await visible('.folio-load').waitFor()
        assert.equal(await p.locator('.folio-print img[src]').count(),0)
        await visible('.folio-go .solid').waitFor()
      }
      assert.deepEqual(await p.evaluate(()=>{const {type,id,entry}=snapshot();return [type,id,entry]}),['page','anji',i])
      assert.match(await visible('.folio-source').textContent(),new RegExp('教材第 '+page+' 页.*PDF '+pdf+'\\b'))
    }
    await p.goto(base+'#shan/anji')
    await at('zhao')
    assert.deepEqual(await p.evaluate(()=>BOOKS.anji.map(b=>[b.file,b.page,b.pdf,b.site])),sources)
    assert.equal(await p.evaluate(()=>ShanAnji.rings),28)
    await press(key('closeText'))
    await at('zhao',false)
    step='涨水与退水'
    const flood=key('flood')
    await press(flood)
    await p.waitForFunction(()=>snapshot().state.views[0].at.highWater===1&&location.hash.includes('flood=1'))
    assert.equal(await visible(flood).textContent(),'看水落')
    await p.reload()
    await at('zhao',false)
    assert.equal(await visible(flood).getAttribute('aria-pressed'),'true')
    await press(flood)
    await p.waitForFunction(()=>!snapshot().state.views[0].at.highWater&&!location.hash.includes('flood='))
    await press(key('work:anji'))
    await at('zhao')
    assert.equal(await p.locator(evidence+' .shan-facsimile').count(),sources.length)
    for(const site of ['zhaoDeck','zhaoArch','zhao']){
      step='史料 → '+site
      await press(key('witness:'+site))
      await at(site)
    }
    const sheets=[],imported=new Map()
    assert.equal(await p.locator(evidence+' img[src]').count(),0)
    for(const [i,[file,page,pdf,site]] of sources.entries()){
      step=file+' 第 '+page+' 页'
      const selector=evidence+' '+key('entry:anji.'+i)
      const plate=p.locator(selector)
      assert((await plate.locator('small').textContent()).endsWith('第 '+page+' 页'))
      if(!imported.has(file)){
        await press(selector)
        await original(i)
        imported.set(file,await importBook(p,file,{opener:'.folio-load'}))
        if(!imported.get(file))console.log('SKIP 原页图像 · 缺少',file)
        await press('[data-do="back"]')
        await at('zhao')
      }
      if(imported.get(file))sheets[i]=await plate.locator('img:visible').evaluate(sheet)
      else assert.equal(await plate.locator('img[src]').count(),0)
      await press(selector)
      await original(i,sheets[i])
      step+=' → '+site
      await press('.folio-go .solid')
      await at(site,false)
      await press(key('back'))
      await original(i,sheets[i])
      await press('[data-do="back"]')
      await at('zhao')
    }
    assert.equal(new Set(sheets.filter(Boolean).map(t=>t.join(','))).size,sources.filter(([file])=>imported.get(file)).length)
    for(const i of [0,2]){
      step='语文原页快捷入口 '+i
      await press('.shan-proof '+key('entry:anji.'+i))
      await original(i,sheets[i])
      await press('[data-do="back"]')
      await at('zhao')
    }
    step='过桥时保持桥面视点'
    await press(key('closeText'))
    await press(key('spot:zhaoDeck'))
    await at('zhaoDeck',false)
    // Start in the centre of the road. Move until the gaze crosses the
    // water-level pin. It must never offer a change of water level here.
    if(!phone){
      await p.keyboard.down('Shift')
      await p.keyboard.down('ArrowUp')
      try{
        await p.waitForFunction(()=>snapshot().state.views[0].at.x>-107)
        assert.equal(await visible(key('flood')).count(),0)
        assert.equal(await visible(key('spot:zhaoArch')).count(),1)
        await p.waitForFunction(()=>snapshot().state.views[0].at.x>-76)
      }finally{
        await p.keyboard.up('ArrowUp')
        await p.keyboard.up('Shift')
      }
      assert.equal(await visible(key('flood')).count(),0)
      await press(key('spot:zhao'))
      await at('zhao',false)
    }
    step='赵州桥封面'
    assert(await p.evaluate(async()=>{
      const img=new Image();img.src=asset(DB.anji);await img.decode()
      return img.getAttribute('src')===(typeof ShanFile==='function'?ShanFile('assets/anji.jpg'):'assets/anji.jpg')
    }))
    assert.deepEqual(errors,[])
    console.log(device,'洨河 → 赵州桥三处现场 → 六处教材入口往返与封面，已核',sheets.filter(Boolean).length,'页图像')
  }catch(e){throw Error([device,step,e.message,...errors].join(' · '),{cause:e})}
  finally{await browser.close()}
}
;(async()=>{
  await check(chromium,false)
  if(process.env.WEBKIT_PATH)await check(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
