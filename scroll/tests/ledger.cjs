// With serve.py on 8763 and Playwright on NODE_PATH, run node tests/ledger.cjs.
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {chromium,webkit}=require('playwright')
const base='http://127.0.0.1:8763/'
const portable=pathToFileURL(path.join(__dirname,'../tools/previews/山河人间·创作清单.html')).href
const guide=pathToFileURL(process.env.ASTRA_GUIDE||path.join(__dirname,'../tools/previews/山河人间·教材清单.html')).href

// Several works can belong to one lesson, and the two musical notations
// belong to different editions. Check the actual volume totals in each.
async function checkReadyCounts(page,directory){
  const milestones=[
    ['历史','七年级上册','原始农业与史前社会',1,'[data-farm="houses"]'],
    ['美术','三年级下册','皮影的生命力',1,'[data-shan="paperActor:swap"]'],
    ['音乐','七年级上册','中国音乐考古博物馆',2,'[data-muse="item:flute"]']
  ]
  for(const [subject,title,lesson,n,control] of milestones){
    const books=await page.evaluate(([subject,title])=>Textbooks.books.filter(b=>b.subject===subject&&b.title===title),[subject,title])
    assert.equal(books.length,n,title+subject)
    await page.locator('.shelf-subjects [data-discipline="'+subject+'"]').click()
    await page.locator(books.map(b=>'.shelf-books [data-volume="'+b.key+'"]').join(',')).click()
    for(const b of books){
      if(n>1)await page.locator('.shelf-edition [data-volume="'+b.key+'"]').click()
      const spine=page.locator('.shelf-books [data-volume][aria-pressed=true]')
      assert.equal(await spine.getAttribute('data-volume'),b.key)
      const ready=b.rows.filter(r=>r.status==='done')
      assert.equal(ready.filter(r=>r.title.includes(lesson)).length,1,lesson+' · '+b.edition)
      const made=ready.length+b.rows.filter(r=>r.status==='part').length
      assert.equal(Number(await page.locator('.shelf-tally b').textContent()),made)
      assert.match(await spine.getAttribute('title'),new RegExp('长卷里有 '+made+' 课'))
      await directory.waitFor()
      assert.equal(await directory.locator('.g-row').count(),b.rows.length)
      for(const status of ['done','part','none']){
        assert.equal(await directory.locator('.g-row.'+status).count(),b.rows.filter(r=>r.status===status).length)
      }
      const row=directory.locator('.g-row.done').filter({hasText:lesson})
      assert.equal(await row.count(),1,lesson)
      const link=row.locator('a').first()
      assert.match(await link.textContent(),new RegExp(lesson))
      if(subject==='历史')assert.equal(await link.getAttribute('data-work'),'banpo')
      else assert.equal(await link.getAttribute('data-lesson-entry'),b.key)
      if(n>1)assert.equal(new URL(await link.getAttribute('href'),page.url()).hash,'#shan/marshFlute?music=objects&book='+b.key)
      const [scene]=await Promise.all([page.context().waitForEvent('page'),link.click()])
      try{
        await scene.locator(control).waitFor()
      }finally{await scene.close()}
    }
  }
}

// The public directory and the internal production ledger have different
// counts. A directory entry is a lesson or activity within a specific book.
async function checkGuide(page,offline){
  const catalog=page.locator('[data-catalog]')
  await page.locator('.shelf-subjects [data-discipline="语文"]').click()
  const first=await page.evaluate(()=>Textbooks.books.find(b=>b.subject==='语文'&&b.title==='八年级上册').key)
  await page.locator('.shelf-books [data-volume="'+first+'"]').click()
  await catalog.click()
  const directory=page.locator('#book-guide')
  await directory.locator('[data-bind]').waitFor()
  assert.match(await page.title(),/教材清单/)
  assert.equal(await page.locator('#tabs,#matrix,[data-pdf]:visible').count(),0)
  const current=page.locator('.shelf-books [data-volume][aria-pressed=true]')
  const key=await current.getAttribute('data-volume')
  const rows=await page.evaluate(k=>Textbooks.books.find(b=>b.key===k).rows,key)
  // Made lessons by default; the switch adds the rest.
  const made=rows.filter(r=>r.status!=='none').length
  assert.equal(await directory.locator('.g-row').count(),made)
  assert.deepEqual((await page.locator('.shelf-tally b').allTextContents()).map(Number),[made])
  // Global search must not leave the original book showing a different scope.
  await page.locator('[data-search-books]').click()
  await directory.getByRole('searchbox').fill('琵琶行')
  assert(await directory.locator('[data-work="pipa"]').count())
  await directory.locator('[data-clear]').click()
  assert.equal(await directory.locator('.g-row').count(),made)
  assert.equal(await page.locator('[data-show-made]').getAttribute('aria-pressed'),'true')
  await page.locator('[data-show-none]').click()
  assert.equal(await directory.locator('.g-row').count(),rows.length)
  assert.equal(await directory.locator('.g-row.none').count(),rows.length-made)
  await page.locator('.shelf-subjects [data-discipline="音乐"]').click()
  const editions=await page.evaluate(()=>Textbooks.books.filter(b=>b.stage==='初中'&&b.subject==='音乐'&&b.title==='八年级上册'))
  for(const version of ['简谱','五线谱']){
    const b=editions.find(b=>b.edition.includes(version))
    const project=b.rows.find(row=>row.example?.title==='春江花月夜')
    assert.equal(project.example.page,14)
    assert.match(project.note,/原创.*《潮回》.*《春江花月夜》谱例/)
    await page.locator('.shelf-edition [data-volume="'+b.key+'"]').click()
    assert.equal(await current.getAttribute('data-volume'),b.key)
    assert.equal(await page.locator('.g-row').count(),b.rows.length)
    const link=directory.locator('[data-work="moon"][data-music="true"]').first()
    assert.equal(new URL(await link.getAttribute('href'),page.url()).hash,'#shan/moon?listen=cadence')
    assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),'public directory overflow')
  }
  if(!offline){
    await page.reload()
    assert.equal(await current.getAttribute('data-volume'),editions.find(b=>b.edition.includes('五线谱')).key)
    await directory.waitFor()
  }
  await checkReadyCounts(page,directory)
  await page.locator('[data-search-books]').click()
  await directory.getByRole('searchbox').fill('琵琶行')
  assert(await directory.locator('[data-work="pipa"]').count())
  await page.locator('[data-clear]').click()
  await page.locator('[data-bind]').click()
  assert(await page.locator('.paper-picker .paper-file').count())
  assert.equal(await page.locator('.paper-save').isVisible(),!offline)
  await page.locator('.paper-close').click()
}
async function check(engine,width,offline=false){
  const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH||undefined}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  const errors=[]
  try{
    const context=await browser.newContext({viewport:{width,height:844},hasTouch:width<500,reducedMotion:'reduce',offline})
    context.setDefaultTimeout(12000)
    context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
    context.on('request',r=>{if(offline&&/^https?:/.test(r.url())||/^\/(page|pdf)\//.test(new URL(r.url()).pathname))errors.push(r.url())})
    context.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    const p=await context.newPage()
    const popup=async(p,locator)=>{
      const [page]=await Promise.all([p.waitForEvent('popup'),locator.click()])
      await page.waitForLoadState()
      await page.waitForSelector('body:not([data-view="boot"])')
      return page
    }
    if(offline){
      await p.goto(guide)
      await checkGuide(p,true)
      await p.goto(portable)
    }
    else {
      await p.goto(base+'#map/pipa')
      await p.locator('.thread-node').first().waitFor()
      assert.equal(await p.locator('.thread-node:has(.work-emblem)').count(),await p.locator('.thread-node').count())
      // The four subjects carry their emblems; they are the key to the marks on the chart.
      assert.equal(await p.locator('.shelf-subjects [data-discipline] .work-emblem').count(),4)
      assert.deepEqual(await p.evaluate(()=>['pipa','autumn','banquet','sun','dance','bells'].map(k=>LessonShelf.label(Weave.lookup[k]))),
        ['诗词','文章','美术','音乐','历史','器物'])
      for(const key of ['lake','bower'])assert.match(await p.locator('[data-node='+key+']').textContent(),/入景/)
      await p.locator('.shelf-subjects [data-discipline="语文"]').click()
      const key=await p.evaluate(()=>Textbooks.books.find(b=>b.subject==='语文'&&b.title==='八年级上册').key)
      await p.locator('.shelf-books [data-volume="'+key+'"]').click()
      assert.equal(await p.locator('[data-node=letter] [data-kind=文]').count(),1)
      assert.equal(await p.locator('[data-node=crane] [data-kind=诗]').count(),1)
      // Lessons not made yet stay in the catalogue, not on the chart.
      assert.equal(await p.locator('.thread-node[data-status=none]').count(),0)
      assert.equal(await p.locator('.loom-leaf:not([hidden])').count(),0)
      const pick=await p.locator('.shelf-books').boundingBox()
      const catalog=await p.locator('[data-catalog]').boundingBox()
      assert(pick&&catalog&&(pick.x+pick.width<=catalog.x||catalog.x+catalog.width<=pick.x||
        pick.y+pick.height<=catalog.y||catalog.y+catalog.height<=pick.y),'relation navigation overlaps')
      await p.locator('[data-catalog]').click()
      await p.locator('[data-fold-guide]').click()
      assert(await p.locator('.weft').isVisible())
      // A direct catalogue shouldn't build a hidden chart while switching scopes.
      await p.goto(base+'progress.html?directory=1&sub=all')
      await p.locator('#book-guide').waitFor()
      await p.locator('[data-discipline="历史"]').click()
      assert.equal(await p.locator('.thread-node').count(),0)
      await p.locator('[data-fold-guide]').click()
      await p.locator('.thread-node').first().waitFor()
      assert.equal(await p.locator('[data-show-none]').count(),0)
      await p.locator('[data-discipline="语文"]').click()
      const madeNodes=await p.locator('.thread-node').count()
      await p.locator('[data-show-none]').click()
      assert(await p.locator('.thread-node').count()>madeNodes)
      await p.locator('[data-catalog]').click()
      await p.locator('[data-show-made]').click()
      await p.locator('[data-fold-guide]').click()
      assert.equal(await p.locator('.thread-node').count(),madeNodes)
      await p.goto(base+'progress.html?sub=all')
      await checkGuide(p,false)
      await p.goto(base+'workshop.html')
    }
    const rows=p.locator('article')
    const click=s=>p.locator(s).click()
    const query=t=>p.locator('#query').fill(t)
    const choose=tab=>click('#tabs [data-tab="'+tab+'"]')
    const stats=async()=>{if(width<=860)await click('#stats')}
    const fit=async()=>assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),'horizontal overflow')
    const sizes=await p.evaluate(()=>Object.fromEntries(['plan','scenes','works','books'].map(k=>[k,ProgressData[k].length])))
    assert.equal(await rows.count(),sizes.plan)
    const stateCounts=await p.evaluate(()=>Object.keys(ProgressData.states).map(s=>[s,ProgressData.plan.filter(r=>r.state===s).length]))
    for(const [state,n] of stateCounts){
      await click('[data-filter="'+state+'"]')
      assert.equal(await rows.count(),n)
      await fit()
    }
    await click('[data-filter=""]')
    await query('姑苏')
    const bridgeMarket=rows.filter({has: p.locator('summary').filter({hasText:'姑苏桥市'})})
    await bridgeMarket.locator('summary').first().click()
    assert.match(await bridgeMarket.textContent(),/高中/)
    await query('')
    await stats()
    await click('#chart [data-value="7"]')
    assert.equal(await rows.count(),await p.evaluate(()=>ProgressData.scenes.filter(s=>s.period===7).length))
    await click('[data-filter=""]')
    assert.equal(await rows.count(),sizes.scenes)
    await rows.first().locator('summary').first().click()
    await fit()
    await stats()
    await click('#matrix [data-value="音乐"][data-level="初中"]')
    assert.equal(await rows.count(),await p.evaluate(()=>ProgressData.books.filter(b=>b.level==='初中'&&b.subject==='音乐').length))
    if(!offline){
      await p.reload()
      assert(await p.locator('[data-filter="音乐"][aria-pressed=true]').count())
    }
    await choose('books')
    assert.equal(await rows.count(),sizes.books)
    await fit()
    await query('盛世滋生图')
    assert.match(await rows.first().textContent(),/第 83 页/)
    if(!offline&&width>860){
      const page=await popup(p,rows.first().locator('.quick'))
      await page.waitForFunction(()=>snapshot().type==='page'&&snapshot().id==='suzhou'&&snapshot().entry===1)
      await page.waitForSelector('.folio-source')
      assert.match(await page.locator('.folio-source').first().textContent(),/教材第 83 页.*PDF 90/)
      await page.locator('.folio-load').waitFor()
      await page.locator('.folio-go .solid').click()
      await page.waitForFunction(()=>snapshot().type==='shan')
      await page.close()
    }
    if(offline)assert.equal(await p.locator('a[href*="#book/"]').count(),0)
    await query('')
    await choose('works')
    assert.equal(await rows.count(),sizes.works)
    await query('竹里馆')
    assert.match(await rows.first().textContent(),/跨期借景/)
    await rows.first().locator('summary').first().click()
    await fit()
    await query('琵琶行并序')
    if(width>860){
      const page=await popup(p,rows.filter({hasText:'琵琶行并序'}).first().locator('.quick'))
      await page.waitForFunction(()=>snapshot().state?.views[0].reading==='pipa')
      await page.waitForSelector('.reading-verse')
      await page.close()
    }
    await query('无此条目')
    assert.equal(await rows.count(),0)
    await click('[data-reset]')
    assert.equal(await rows.count(),sizes.works)
    assert.deepEqual(errors,[])
    console.log(engine.name(),width,offline?'断网':'本机','完成',sizes)
  }finally{await browser.close()}
}
;(async()=>{
  await check(chromium,1380)
  await check(chromium,320)
  await check(webkit,390)
  if(!process.argv.includes('--local')){
    await check(chromium,1280,true)
    await check(webkit,390,true)
  }
})().catch(e=>{console.error(e);process.exitCode=1})
