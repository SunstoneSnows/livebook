// Run with the local reader on port 8763: node scroll/tests/browser.cjs
// Requires Playwright with Chromium. Optional suites: works desk pages reading.
// Each suite has a fresh temporary profile. ASTRA_BOOKS can point to a
// personal 课本 directory. No PDF or page image is written to the project.
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {available,importBook}=require('./book-fixture.cjs')
const origin='http://127.0.0.1:8763/'
const errors=new Set()

async function run(browser,name,test){
  const page=await browser.newPage({viewport:{width:1370,height:835},reducedMotion:'reduce'})
  page.setDefaultTimeout(10000)
  let step=name
  const fail=error=>{
    const detail=String(error).trim().split('\n').slice(0,4).join(' ')
    const line=error.stack?.match(/browser\.cjs:(\d+)/)?.[1]
    errors.add(step+(line?' (line '+line+')':'')+' · '+detail)
  }
  page.on('pageerror',fail)
  page.on('request',r=>{
    const u=new URL(r.url())
    if(/^\/(page|pdf)\//.test(u.pathname)||/^https?:$/.test(u.protocol)&&(!r.url().startsWith(origin)||r.method()!=='GET'))fail('unexpected request '+u.pathname)
  })
  page.on('response',r=>{if(r.status()>=400)fail(r.status()+' '+decodeURI(r.url()))})
  page.on('console',m=>{if(m.type()==='error')fail(m.text())})
  const where=s=>{step=name+' / '+s}
  const click=(cmd,container='')=>page.locator(container+' [data-do="'+cmd+'"]:visible').first().click()
  const shot=()=>page.evaluate(()=>snapshot())
  const world=()=>page.waitForFunction(()=>route.type==='world'&&room.hidden&&!stack.length&&!overlay&&!drawerOn)
  const ready=async(...ids)=>{
    await page.waitForFunction(ids=>{
      const paired=ids.length===2
      if(room.hidden||route.type!==(paired?'pair':'object'))return false
      const panes=paired?[...room.querySelectorAll('.paneview')]:[room]
      if(panes.length!==ids.length)return false
      const items=paired?route.state.items:[route]
      return ids.every((id,i)=>{
        if(items[i].id!==id)return false
        const rec=DB[id],pane=panes[i]
        if(!paired&&document.querySelector('#bar .subtitle strong')?.textContent!==rec.name)return false
        const selector=items[i].type==='page'?'.folio-print:not([hidden]) img':
          id==='lake'?'.lake-live canvas,.lake-still .lake-window':
          rec.events?'.words section':
          {文:'.words p',画:'.art-ready .art-paint',器:'.qin-strings',音:'.listen-keys',境:'.night-image'}[rec.kind]
        const el=pane.querySelector(selector)
        if(!el||!el.offsetHeight||!el.offsetWidth)return false
        if(el.tagName==='IMG')return !!el.naturalWidth
        if(rec.events&&pane.querySelectorAll('.words section').length!==rec.events.length)return false
        if(rec.kind==='文'||rec.events)return pane.querySelector('h1')?.textContent===rec.name&&!!el.textContent.trim()
        return true
      })
    },ids)
  }
  try{
    await page.goto(origin+'#scroll')
    await world()
    const summary=await test({page,where,click,shot,ready,world})
    console.log(name+' · '+summary)
  }catch(e){fail(e)}
  finally{await page.close()}
}

// Decode and sample every referenced page through PDF.js. Release a volume
// before opening the next one, keeping at most one document in this context.
async function pages({page,where}){
  const files=await page.evaluate(()=>{
    const entries=Object.values(BOOKS).flat()
    for(const b of entries)if(!PrivateBooks.byFile(b.file))throw Error('missing edition '+b.file)
    return [...new Set(entries.map(b=>b.file))]
  })
  assert(files.length,'empty textbook catalogue')
  const missing=files.filter(f=>!available(f))
  if(missing.length)console.log('SKIP pages · missing '+missing.length+' local textbooks'+(missing.length===files.length?'':': '+missing.join(', ')))
  let count=0,decoded=0
  for(const file of files.filter(available)){
    where(file)
    assert(await importBook(page,file))
    const result=await page.evaluate(async file=>{
      const entries=Object.values(BOOKS).flat().filter(b=>b.file===file),issues=[]
      const book=PrivateBooks.byFile(file)
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=96
      const g=canvas.getContext('2d',{willReadFrequently:true})
      let pages
      for(const {pdf,title} of entries){
        let image
        try{
          const {blob,total,actual,exact}=await PrivateBooks.page(book,pdf,AbortSignal.timeout(30000))
          if(!exact||actual!==pdf||!Number.isInteger(total)||total<pdf||pages&&pages!==total)throw Error('invalid edition or page')
          if(!/^image\/(jpeg|png)\b/.test(blob.type))throw Error('invalid MIME type')
          pages=total
          image=await createImageBitmap(blob)
          if(Math.min(image.width,image.height)<800)throw Error('image too small')
          g.drawImage(image,0,0,96,96)
          const pixels=g.getImageData(0,0,96,96).data
          let min=255,max=0
          for(let j=0;j<pixels.length;j+=4){min=Math.min(min,pixels[j]);max=Math.max(max,pixels[j])}
          if(max-min<16)throw Error('blank page')
        }catch(e){issues.push(file+' #'+pdf+' '+title+' '+e.message)}
        finally{image?.close()}
      }
      await PrivateBooks.remove(book)
      return {count:entries.length,issues}
    },file)
    for(const issue of result.issues)errors.add('pages / '+issue)
    count+=result.count;decoded+=result.count-result.issues.length
  }
  return count?decoded+'/'+count+' references decoded in '+(files.length-missing.length)+' textbooks':'skipped PDF rendering'
}

async function works({page,where,click,shot,ready,world}){
  const list=await page.evaluate(()=>Object.values(DB).map(({id,name})=>({id,name})))
  assert.ok(list.length,'empty work catalogue')
  let count=0
  for(const {id,name} of list){
    where(id)
    await click('find','#bar')
    await click('obj:'+id,'#cover')
    if(id==='autumn'){
      // The old #shan/autumn is still the moon over the boats. The essay
      // opens in Beiping and its explicit source opens the dated account.
      await page.waitForURL(/#shan\/beiping(?:\?|$)/)
      assert.equal((await shot()).state.views[0].reading,id)
      await page.locator('[data-shan="study:autumn"]:visible').click()
    }
    if(id==='bower'){
      // Find opens the live boats. Check the archived illustration's
      // sources and comparison controls separately via its explicit URL.
      await page.waitForURL(/#shan\/guest(?:\?|$)/)
      await page.locator('.shan-position [data-shan="back"]:visible').click()
      await page.locator('#cover.find').waitFor()
      await click('close','#cover')
      await world()
      await page.goto(origin+'#work/bower')
    }
    await ready(id)
    await page.keyboard.press('h')
    assert.ok(await page.locator('#resume').isVisible())
    await page.keyboard.press('h')
    await click('sources','#bar')
    assert.equal(await page.locator('#drawer .note h2').textContent(),name)
    assert.ok(await page.locator('#drawer [data-do^="page:"]').count())
    await click('links','#drawer')
    const related=page.locator('#drawer [data-do^="pair:"]').first()
    const other=(await related.getAttribute('data-do')).split(':')[1]
    where(id+' + '+other)
    await related.click()
    await ready(id,other)
    assert.deepEqual((await shot()).state.items.map(it=>it.id),[id,other])
    await click('back','#bar')
    await ready(id)
    await click('back','#bar')
    if(id==='autumn'){
      await page.locator('.shan-evidence:visible').waitFor()
      assert.equal((await shot()).state.views[0].chosen,'beiping')
      await page.locator('.shan-position [data-shan="back"]:visible').click()
    }
    if(id!=='bower'){
      await page.locator('#cover.find').waitFor()
      await click('close','#cover')
    }
    await world()
    count++
  }
  return count+' works, sources, related pairs and return paths'
}

async function desk({page,where,click,shot,ready,world}){
  for(const id of ['peaks','bridges']){
    where('lens '+id)
    await click('desk','#bar')
    await click('lens:'+id,'#cover')
    await page.locator('.optic-load').waitFor({state:'hidden'})
    await page.waitForFunction(()=>document.querySelectorAll('.optic-sample small').length===2&&
      [...document.querySelectorAll('.optic-sample small')].every(s=>s.textContent.startsWith('L* ')))
    for(const k of ['wipe','edge','swap'])await page.locator('[data-optic="'+k+'"]').click()
    const lens=(await shot()).state.items[0].lens
    assert.deepEqual([lens.mode,lens.tone,lens.flipped],['wipe','edge',true])
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('.optic').count(),0)
    await click('back','#bar')
    await click('close','#cover.desk')
    await world()
  }
  const pairs=[['xunyang','pipa'],['tingqin','qin'],['fuchun','qianli'],['banquet','lute']]
  for(const [left,right] of pairs){
    where(left+' + '+right)
    for(const id of [left,right]){
      await page.evaluate(id=>dispatch('obj:'+id),id)
      await ready(id)
      if(id===left)await page.locator('.art-zoomIn').click()
      await click('save','#bar')
      await click('back','#bar')
      await world()
    }
    await page.reload()
    await world()
    await click('desk','#bar')
    await click('select:1','#cover')
    await click('select:0','#cover')
    await click('match','#cover')
    await ready(left,right)
    const before=(await shot()).state.items[0].state
    await click('expand:0')
    await ready(left)
    assert.equal((await shot()).state.zoom,before.zoom)
    await click('back','#bar')
    await ready(left,right)
    assert.equal((await shot()).state.items[0].state.zoom,before.zoom)
    await click('back','#bar')
    assert.equal(await page.locator('.deskgrid .chosen').count(),2)
    await click('close','#cover')
    await world()
  }
  return pairs.length+' saved pairs after reload, expansion and return, 2 lens examples'
}

async function reading({page,where,click,shot,ready,world}){
  where('mobile search')
  await page.setViewportSize({width:390,height:844})
  await click('find','#bar')
  const search=page.locator('#cover .searchline input')
  await search.fill('大珠小珠')
  await click('obj:pipa','#cover')
  await ready('pipa')
  await click('back','#bar')
  assert.equal(await search.inputValue(),'大珠小珠')
  await click('close','#cover')
  await world()

  where('mobile textbook search')
  const entry=await page.evaluate(()=>BOOKS.qingming.findIndex(b=>b.title==='梦回繁华'))
  assert.ok(entry>=0)
  await click('books','#bar')
  await page.locator('#cover.books [data-catalog]').click()
  const guide=page.locator('#cover.books .g-search input')
  await guide.fill('梦回繁华')
  const work=page.locator('#cover.books [data-work=qingming]').filter({hasText:'梦回繁华'}).first()
  await work.click()
  await page.locator('[data-shan=leave]:visible').waitFor()
  assert.equal((await shot()).state.art.id,'qingming')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await guide.waitFor()
  assert.equal(await guide.inputValue(),'梦回繁华')
  await click('close','#cover.books')
  await world()

  // The directory now leads straight to the work. Open its separate
  // source route to exercise page controls and the comparison desk.
  where('mobile textbook')
  const [chinese,score]=await page.evaluate(i=>[BOOKS.qingming[i].file,BOOKS.moon[1].file],entry)
  const sheet=()=>page.locator('#room .folio-print:not([hidden]) img').waitFor({state:'visible'})
  const openSource=async(id,index)=>{
    await click('find','#bar')
    await click('obj:'+id,'#cover')
    await ready(id)
    await click('sources','#bar')
    await click('page:'+id+':'+index,'#drawer')
    await page.locator('.folio-load').waitFor()
  }
  const closeSource=async id=>{
    await click('back','#bar')
    await ready(id)
    await click('back','#bar')
    await click('close','#cover.find')
    await world()
  }
  await openSource('qingming',entry)
  // Explicitly opt in inside this suite's disposable browser profile,
  // so the reader can reopen its own file after the reload below.
  if(!await importBook(page,chinese,{opener:'.folio-load',save:true})){
    await page.locator('.folio-go .solid').click()
    await page.waitForFunction(()=>snapshot().state.art?.id==='qingming')
    return 'mobile search and artwork without PDF. SKIP page reading and pairs · missing '+chinese
  }
  await sheet()
  await click('resize','.folio')
  await page.locator('.sheet').evaluate(el=>el.scrollTop=91)
  const source=(await shot()).state
  assert.equal(source.pdf,132)
  assert.ok(source.top>0&&source.scale>1)
  await click('save','#bar')
  await page.locator('.folio-pair').click()
  await ready('qingming','qingming')
  const [book,art]=(await shot()).state.items
  assert.equal(book.type,'page')
  assert.equal(book.state.scale,source.scale)
  assert.equal(art.state.x,.509)
  await click('next','.folio')
  await sheet()
  assert.equal((await shot()).state.items[0].state.pdf,133)
  await click('expand:0')
  await sheet()
  assert.equal((await shot()).state.pdf,133)
  await click('back','#bar')
  await ready('qingming','qingming')
  assert.equal((await shot()).state.items[0].state.pdf,133)
  await click('indexpg','.folio')
  await sheet()
  assert.equal((await shot()).state.items[0].state.pdf,132)
  await click('back','#bar')
  await sheet()
  assert.deepEqual((await shot()).state,source)
  await closeSource('qingming')

  where('saved page')
  await page.reload()
  await world()
  await click('desk','#bar')
  await click('recall:0','#cover')
  await sheet()
  const recalled=await shot()
  assert.equal(recalled.type,'page')
  assert.deepEqual(recalled.state,source)
  await click('back','#bar')
  await click('close','#cover.desk')
  await world()

  where('independent textbook panes')
  await openSource('moon',1)
  if(!await importBook(page,score,{opener:'.folio-load'})){
    return 'mobile search, textbook zoom, page/art pair and saved page. SKIP page/page pair · missing '+score
  }
  await sheet()
  const music=(await shot()).state
  await click('save','#bar')
  await closeSource('moon')
  await click('desk','#bar')
  await click('select:1','#cover')
  await click('select:0','#cover')
  await click('match','#cover')
  await ready('qingming','moon')
  assert.deepEqual((await shot()).state.items.map(i=>i.state.pdf),[source.pdf,music.pdf])
  await page.locator('.folio [data-do=next]').nth(1).click()
  await ready('qingming','moon')
  assert.deepEqual((await shot()).state.items.map(i=>i.state.pdf),[source.pdf,music.pdf+1])
  await click('back','#bar')
  await click('remove:0','#cover')
  await click('remove:0','#cover')
  await page.locator('.emptydesk').waitFor()
  await click('close','#cover')
  await world()
  return 'mobile search, textbook zoom, turns, page/art and page/page pairs, saved reading position'
}

async function main(){
  const suites={works,desk,pages,reading}
  const names=process.argv.slice(2)
  if(!names.length)names.push(...Object.keys(suites))
  for(const name of names)assert.ok(Object.hasOwn(suites,name),'invalid suite '+name)
  // The library now also opens the live 3D landscape. Use the same
  // hardware path as the other landscape checks on macOS.
  const args=process.platform==='darwin'?['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']:[]
  const browser=await chromium.launch({args})
  try{await Promise.all(names.map(name=>run(browser,name,suites[name])))}
  finally{await browser.close()}
  if(errors.size){
    for(const issue of errors)console.error('FAIL',issue)
    process.exitCode=1
  }else console.log('PASS')
}
main().catch(e=>{console.error(e);process.exitCode=1})
