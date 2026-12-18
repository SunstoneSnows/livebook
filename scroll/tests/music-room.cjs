// Interactive archaeology in the same panorama. Optional local copies of
// each music book are exercised only through the browser's file picker.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function entries(browser,phone){
 const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1334,height:801},hasTouch:phone,reducedMotion:'reduce'})
 const errors=[]
 context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
 const guide=await context.newPage()
 context.setDefaultTimeout(15000)
 const click=btn=>phone?btn.tap():btn.click()
 async function checkBook(p,edition){
   await p.locator('#shan-opening').waitFor({state:'detached'})
   await p.locator('[data-muse="item:flute"]').waitFor()
   await click(p.locator('[data-muse="tab:song"]'))
   await click(p.locator('[data-muse="page:50"]'))
   await p.locator('[data-muse="choose"]').waitFor()
   assert.match(await p.locator('.mr-leaf').innerText(),new RegExp(edition))
 }
 try{
   await guide.goto(base+'progress.html')
   await guide.locator('[data-search-books]').click()
   const guideBox=guide.locator('#book-guide')
   await guideBox.getByRole('searchbox').fill('中国音乐考古博物馆')
   const choices=await guide.locator('.g-row a[data-lesson-entry]').evaluateAll(rows=>rows.map(r=>{
     const key=r.dataset.lessonEntry
     return {key,edition:BookGuide.index(key).edition,href:r.href,links:[...r.closest('.g-row').querySelectorAll('a[data-work]')].map(a=>a.dataset.work)}
   }))
   assert.equal(choices.length,2)
   for(const row of choices){
     const edition=row.edition.includes('五线')?'五线谱':'简谱'
     assert.deepEqual(row.links,['qin','sun','west','jiahu'])
     assert.match(row.href,new RegExp('#shan/marshFlute[?]music=objects&book='+row.key+'$'))
     const [lesson]=await Promise.all([context.waitForEvent('page'),click(guide.locator('[data-lesson-entry="'+row.key+'"]'))])
     try{await checkBook(lesson,edition)}finally{await lesson.close()}
     const scene=await context.newPage()
     try{
       await scene.goto(base+'#map/qin?book='+row.key)
       const related=scene.locator('.loom-related')
       await related.waitFor()
       assert.match(await related.innerText(),/中国音乐考古博物馆/)
       if((phone&&edition==='五线谱')||(!phone&&edition==='简谱')){
         await click(related)
       }else{
         await click(scene.locator('[data-catalog]'))
         await click(scene.locator('#book-guide [data-lesson-entry="'+row.key+'"]'))
       }
       await checkBook(scene,edition)
     }finally{await scene.close()}
   }
   assert.deepEqual(errors,[])
   console.log(phone?'WebKit':'Chromium','独立目录及主卷两版音乐项目直达通过')
 }finally{await context.close()}
}
async function check(phone){
 const browser=await (phone?webkit:chromium).launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
  if(!base.startsWith('file:'))await entries(browser,phone)
  if(process.argv.includes('--entries'))return
  const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1334,height:801},hasTouch:phone,reducedMotion:'reduce'})
  const errors=[]
  const hit=async s=>{const btn=p.locator(s+':visible').first();if(phone)await btn.tap();else await btn.click()}
  const act=k=>hit('[data-muse="'+k+'"]')
  const tr=k=>hit('.mr-study [data-shan="'+k+'"]')
  const visible=s=>p.locator(s+':visible').first().waitFor()
  const gone=s=>p.locator(s+':visible').first().waitFor({state:'hidden'})
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  if(base.startsWith('file:'))await p.context().setOffline(true)
  await p.goto(base+'#shan/marshFlute?music=objects')
  await p.locator('#shan-opening').waitFor({state:'detached'})
  await visible('.mr-study')
  const canvas=await p.locator('.mountains').first().elementHandle()
  const verify=async()=>{
   assert.equal(await canvas.evaluate(c=>c===document.querySelector('.mountains')),true)
   assert.equal(await p.locator('.mr-study').count(),1)
   assert.equal(await p.locator('.mr-leaves').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true)
  }
  await verify()
  await act('item:zhong')
  assert.match(await p.locator('.mr-label').textContent(),/中义钟.*原图.*斜挂.*只供试音/)
  assert.equal(await p.locator('.mr-leaves [data-shan]').count(),0)
  await act('page:48')
  await visible('[data-muse="choose"]')
  assert.match(await p.locator('.mr-leaf').textContent(),/六件乐器文物/)
  await act('leavePage')
  await act('item:bells')
  await visible('.mr-leaves [data-shan="spot:metal"]')
  await act('verify')
  assert.match(await p.locator('.mr-label').textContent(),/早/)
  // The two Tang items are peers. Test the less obvious reverse order.
  const order=['flute','xun','zhong','bells','qin','lute']
  for(const [i,id] of order.entries()){
   const list=await p.locator('.mr-row button').evaluateAll(items=>items.map(b=>b.dataset.muse))
   await act('item:'+id)
   for(let n=list.indexOf('item:'+id);n>i;n--)await act('earlier')
  }
  await act('verify')
  assert.match(await p.locator('.mr-label').textContent(),/读通/)
  await act('dates')
  assert.match(await p.locator('.mr-label').textContent(),/唐/)
  await act('tab:drums')
  await act('drum:4')
  const label='东汉 · <b>说唱</b>'
  await p.locator('.mr-writing input').fill(label)
  await act('project')
  assert.equal(await p.locator('[data-label="4"]').textContent(),label)
  assert.equal(await p.locator('[data-label="4"] b').count(),0)
  await act('project')
  await verify()
  await act('tab:script')
  await act('char:2')
  assert.match(await p.locator('.mr-label').textContent(),/第二弦/)
  await act('tab:song')
  await tr('spot:innRain')
  await visible('[data-muse="part:0"]')
  assert.match(await p.locator('.shan-position').first().textContent(),/渭城/)
  await act('part:1')
  assert.match(await p.locator('.mr-label').textContent(),/西出阳关/)
  await verify()
  await act('page:50')
  await visible('[data-muse="choose"]')
  assert.equal(await p.locator('.mr-leaf img').count(),0)
  for(const edition of ['简谱','五线谱']){
   if(edition==='五线谱'){
     await act('edition')
     await visible('[data-muse="choose"]')
   }
   assert.match(await p.locator('.mr-leaf').textContent(),new RegExp(edition))
   if(!phone&&await importBook(p,'初中/艺术·音乐/人教版（'+edition+'）/七年级上册.pdf',{opener:'[data-muse="choose"]'})){
     await visible('.mr-leaf img')
     assert.match(await p.locator('.mr-leaf img').getAttribute('alt'),new RegExp(edition+'.*50'))
     await act('zoom')
     assert.equal(await p.locator('.mr-leaf').evaluate(el=>el.scrollWidth>el.clientWidth),true)
     await act('next')
     await visible('.mr-leaf img')
     assert.match(await p.locator('.mr-leaf img').getAttribute('alt'),/51/)
     await act('prev')
     await visible('.mr-leaf img')
     await act('tab:objects')
     await act('item:zhong')
     await act('page:48')
     await p.locator('.mr-leaf img').evaluate(img=>img.decode())
     assert.match(await p.locator('.mr-leaf img').getAttribute('alt'),new RegExp('六件乐器文物.*'+edition+'.*48'))
     await act('tab:song')
     await act('page:50')
     await visible('.mr-leaf img')
   }
  }
  await act('leavePage')
  await tr('play:sun')
  await visible('.shan-sounding[data-work=sun]')
  await hit('[data-shan="end"]')
  await tr('verse:west')
  await gone('.mr-study')
  await visible('.shan-pane.reading-verse')
  await hit('[data-shan="closeText"]')
  if(!await p.locator('.mr-enter').isVisible())await hit('[data-shan="unroll"]')
  await hit('.mr-enter')
  await visible('.mr-study')
  await hit('.shan-position [data-shan="back"]')
  await gone('.mr-study')
  assert.match(await p.locator('.shan-position').first().textContent(),/渭城/)
  if(!await p.locator('.mr-enter').isVisible())await hit('[data-shan="unroll"]')
  await hit('.mr-enter')
  await act('tab:objects')
  await act('item:flute')
  await tr('spot:boneFlute')
  await visible('[data-shan="bone:pipe"]')
  await gone('.mr-study')
  assert.deepEqual(errors,[])
  console.log(phone?'WebKit · 390':'Chromium · 1334','排序、展签、文字谱、切景、两谱本、听例、原诗、返回、试骨笛通过')
 }finally{await browser.close()}
}
;(async()=>{await check(false);await check(true)})().catch(e=>{console.error(e);process.exitCode=1})
