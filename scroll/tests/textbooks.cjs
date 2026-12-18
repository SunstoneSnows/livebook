// Start serve.py on 8763 and run with Playwright on NODE_PATH.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright')
const base='http://127.0.0.1:8763/'
const portable=pathToFileURL(process.env.ASTRA_GUIDE||path.resolve(__dirname,'../tools/previews/山河人间·教材清单.html')).href
const library=path.resolve(__dirname,'../../../教材库/课本')

// Follow the actual standalone catalogue links. A row marked ready must
// lead to the corresponding activity, even without the user's book.
async function readyLessons(p){
  await p.locator('[data-search-books]').click()
  const guide=p.locator('#book-guide')
  const covered=[['原始农业与史前社会','banpo'],['皮影的生命力','yingxi'],
    ['中国音乐考古博物馆','music','简谱'],['中国音乐考古博物馆','music','五线谱']]
  for(const [title,id,notation] of covered){
    await guide.getByRole('searchbox').fill(title)
    const row=guide.locator('.g-row.done').filter({hasText:title})
    let link=id==='banpo'?row.locator('a[data-work="banpo"]'):row.locator('a[data-lesson-entry]')
    if(notation){
      const key=await p.evaluate(n=>Textbooks.books.find(b=>b.subject==='音乐'&&b.title==='七年级上册'&&b.edition.includes(n)).key,notation)
      link=row.locator('a[data-lesson-entry="'+key+'"]')
      assert.equal(new URL(await link.getAttribute('href'),p.url()).hash,'#shan/marshFlute?music=objects&book='+key)
    }
    if(id==='yingxi')assert.equal(await row.locator('a[data-work="yingxi"]').count(),1)
    const [scene]=await Promise.all([p.context().waitForEvent('page'),link.click()])
    try{
      const errors=[]
      scene.on('pageerror',e=>errors.push(e.message))
      if(id==='banpo'){
        await scene.locator('[data-farm="houses"]').click()
        await scene.locator('.ff-picture').click()
        await scene.locator('[data-farm-leaf="houses+"]').waitFor()
        assert.match(await scene.locator('.ff-leaves figcaption').innerText(),/干栏式/)
      }else if(id==='yingxi'){
        await scene.locator('[data-shan="paperActor:swap"]').click()
        await scene.locator('[data-shan="paperActor:line"]').click()
        await scene.locator('[data-shan="paperActor:line"]').filter({hasText:'看彩影'}).waitFor()
      }else{
        await scene.locator('[data-muse="item:flute"]').waitFor()
        await scene.locator('[data-muse="tab:song"]').click()
        await scene.locator('[data-muse="page:50"]').click()
        await scene.locator('[data-muse="choose"]').waitFor()
        assert((await scene.locator('.mr-leaf').innerText()).includes(notation),notation)
      }
      assert.deepEqual(errors,[])
    }finally{await scene.close()}
  }
  await p.locator('[data-fold-guide]').click()
}

async function readScore(p,book,offline){
  const file=path.join(library,book.file)
  if(!fs.existsSync(file)){console.log('跳过本机导入，缺少',book.file);return}
  const at=p.locator('.g-row.part').filter({hasText:'春江花月夜'}).locator('[data-pdf]')
  assert.equal(await at.isVisible(),false)
  await p.locator('[data-bind]').click()
  const save=p.locator('.paper-save input')
  assert.equal(await save.isVisible(),!offline)
  assert.equal(await save.isChecked(),false)
  await p.locator('.paper-file').setInputFiles(file)
  await p.locator('.paper-accept:enabled').waitFor()
  const message=await p.locator('.paper-message').textContent()
  assert(message.startsWith('已识别')&&message.includes(book.edition),message)
  await p.locator('.paper-accept').click()
  await at.click()
  assert.match(await at.textContent(),/第 14 页/)
  assert.equal(await p.getByLabel('PDF 页码').inputValue(),'19')
  const img=p.locator('.guide-reader img:visible')
  // Inspect the decoded page in memory. Never write PDFs, images or traces.
  assert(await img.evaluate(async el=>{
    await el.decode()
    const ctx=document.createElement('canvas').getContext('2d')
    ctx.drawImage(el,0,0,128,144)
    const data=ctx.getImageData(0,0,128,144).data
    const ink=data.filter((v,i)=>i%4===0&&v<160).length
    return el.src.startsWith('blob:')&&el.naturalWidth>500&&ink>30&&ink<128*144/2
  }),'谱页未实际渲染')
  await p.locator('.paper-close').click()
  await p.locator('[data-remove]').click()
  await p.locator('[data-bind]').waitFor()
  assert.equal(await p.locator('[data-pdf]:visible').count(),0)
  assert.equal(await p.evaluate(async b=>!!await PrivateBooks.record(b),book),false)
}

async function check(engine,width,mode){
  const offline=mode==='断网'
  const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  try{
    const ctx=await browser.newContext({viewport:{width,height:844},hasTouch:width<500,reducedMotion:'reduce',offline})
    ctx.setDefaultTimeout(20000)
    const errors=[]
    ctx.on('request',r=>{
      const url=r.url()
      if(/^\/(page|pdf)\//.test(new URL(url).pathname))errors.push(url)
      if(/^https?:/.test(url)&&(offline||!url.startsWith(base)||r.method()!=='GET'))errors.push(url)
    })
    const p=await ctx.newPage()
    p.on('pageerror',e=>errors.push(e.message))
    if(mode==='主卷'){
      await p.goto(base)
      await p.locator('[data-shan="tools"]:visible').click()
      await p.locator('.shan-tools [data-do=books]').click()
    }else await p.goto(offline?portable:base+'progress.html')
    const directory=p.locator('#book-guide')
    if(mode==='本机'){
      await readyLessons(p)
      assert.deepEqual(errors,[])
      console.log(engine.name(),width,'历史、美术与两版音乐清单入口通过')
      if(process.argv.includes('--entries'))return
    }
    let books
    for(const subject of ['语文','历史','美术','音乐']){
      await p.locator('.shelf-subjects [data-discipline="'+subject+'"]').click()
      // The main scroll loads the catalogue on demand. Wait for the volume
      // picker to render before reading the data used by its controls.
      await p.locator('.shelf-books [data-volume]').first().waitFor()
      books??=await p.evaluate(()=>Textbooks.books.filter(b=>b.stage==='初中'))
      const book=books.find(b=>b.subject===subject&&b.title===(subject==='历史'?'七年级下册':'八年级上册'))
      const volume=p.locator('.shelf-books [data-volume="'+book.key+'"]')
      await volume.click()
      assert.equal(await volume.getAttribute('aria-pressed'),'true')
      // The catalogue is the same scope in book order. It opens only when asked for.
      const counts=await p.locator('.shelf-tally b').allTextContents()
      assert.deepEqual(counts.map(Number),[book.rows.filter(r=>r.status!=='none').length])
      await p.locator('[data-catalog]').click()
      // One switch adds the lessons not made yet, here and on the chart.
      const toggle=p.locator('[data-show-none]')
      for(const unmade of [false,true]){
        if(await toggle.getAttribute('aria-pressed')!==String(unmade))await p.locator(unmade?'[data-show-none]':'[data-show-made]').click()
        const rows=book.rows.filter(r=>unmade||r.status!=='none')
        await directory.waitFor()
        const titles=await directory.locator('.g-row').allTextContents()
        assert.equal(titles.length,rows.length)
        assert(rows.every((r,i)=>titles[i].includes(r.title)))
      }
      assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),'清单超出屏宽')
    }
    await p.locator('[data-search-books]').click()
    await directory.getByRole('searchbox').fill('《春江花月夜》')
    assert(await p.locator('.g-group').filter({hasText:'高中 · 语文'}).count())
    assert(await p.locator('.g-group').filter({hasText:'初中 · 音乐'}).count())
    await p.locator('[data-clear]').click()
    for(const notation of ['简谱','五线谱']){
      const book=books.find(b=>b.subject==='音乐'&&b.title==='八年级上册'&&b.edition.includes(notation))
      await p.locator('.shelf-edition [data-volume="'+book.key+'"]').click()
      await readScore(p,book,offline)
    }
    assert.deepEqual(errors,[])
    console.log(engine.name(),width,mode,'教材清单通过')
  }finally{await browser.close()}
}
;(async()=>{
  await check(chromium,1380,'本机')
  if(!process.argv.includes('--entries')){
    if(!process.argv.includes('--local'))await check(chromium,360,'断网')
    await check(chromium,1360,'主卷')
  }
  if(process.env.WEBKIT_PATH)await check(webkit,390,'本机')
})().catch(e=>{console.error(e);process.exitCode=1})
