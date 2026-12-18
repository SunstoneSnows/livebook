// Run against serve.py with node tests/images-in-verse.cjs. Set WEBKIT=1
// to include a WebKit phone, or MOTION=1 to follow every camera flight.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')

const marks={
 moonlight:[[2,'日月'],[4,'秋月白'],[5,'月出'],[7,'窗上字']],
 lute:[[4,'浔阳弦'],[5,'夜宴图'],[7,'送别图'],[8,'听琵琶']],
 rhythm:[[0,'舞纹'],[1,'编钟'],[4,'夜半钟'],[5,'击鼓'],[8,'影戏']],
 lamplight:[[4,'渔火'],[7,'散作星']]
}

async function check(browser,phone){
 const viewport=phone?{width:390,height:844}:{width:1280,height:800}
 const name=browser.browserType().name()+' '+viewport.width+'×'+viewport.height
 const page=await browser.newPage({viewport,hasTouch:phone,isMobile:phone,
   reducedMotion:process.env.MOTION?'no-preference':'reduce'})
 const base=(process.env.ASTRA_URL||'http://127.0.0.1:8763/')+'#shan/'
 const errors=[]
 page.setDefaultTimeout(12000)
 page.on('pageerror',e=>errors.push(e.stack||e.message))
 page.on('console',m=>{if(/shader error|GL_INVALID|WebGL: CONTEXT_LOST/i.test(m.text()))errors.push(m.text().slice(0,180))})
 const state=()=>page.evaluate(()=>snapshot().state.views[0])
 const button=id=>page.locator('[data-shan="'+id+'"]:visible').first()
 const press=el=>phone?el.tap():el.click()
 const tap=id=>press(button(id))
 const body=page.locator('.shan-fragments:visible')
 const line=key=>body.locator('[data-cue="'+key+'"]')

 async function openWithTour(site){
   await page.goto(base+site)
   const tour=page.locator('[data-shan="tour"]')
   if(await tour.getAttribute('aria-pressed')==='true')return
   await tap('tools');await tap('tour')
   assert.equal(await tour.getAttribute('aria-pressed'),'true')
 }
 async function arrived(id,key,site){
   // Bookmark restoration runs on the final animation frame. Even a pose
   // visually indistinguishable from that frame can show the old offset.
   await page.waitForFunction(([id,key,site])=>{
     const v=snapshot().state.views[0],s=ShanPlaces.lookup[site]
     const dest=ShanPlaces.pose(s.glances?.[key]||s.view)
     return v.chosen===site&&v.choice?.id===id&&v.choice.key===key&&
       ['x','z','span','yaw','pitch'].every(k=>Math.abs(v.at[k]-dest[k])<1e-10)
   },[id,key,site])
 }
 async function reading(id,key,site){
   await arrived(id,key,site)
   await line(key).and(body.locator('[aria-current="location"]')).waitFor()
   const v=await state()
   assert.equal(v.reading,id)
   assert.equal(await body.locator('[aria-current="location"]').count(),1)
   assert.ok(await body.evaluate((el,id)=>el.innerText.replace(/\s/g,'')===(POEMS[id]||DB[id].text).replace(/\s/g,''),id),
     'Incomplete or reordered text in '+id)
   // Measure before any interaction could scroll the selected line into view.
   assert.ok(await line(key).evaluate(el=>{
     const b=el.closest('.shan-fragments').getBoundingClientRect(),r=el.getBoundingClientRect()
     return r.top>=b.top-1&&r.bottom<=b.bottom+1
   }),'Selected line out of view: '+key)
   return v
 }
 async function scroll(id,period){
   await page.waitForFunction(([id,period])=>{
     const v=snapshot().state.views[0]
     return v.entire&&v.inEcho&&v.weft===id&&v.period===period&&
       Math.abs(v.at.span-ShanCourse.whole(innerWidth,innerHeight).span)<1e-10
   },[id,period])
   await button('wide').filter({hasText:'回原处'}).waitFor()
   const shown=await page.locator('.shan-resonance button:visible').evaluateAll(nodes=>nodes.map(b=>{
     const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
     return [Number(b.dataset.shan.slice(5)),b.contains(hit)?b.textContent:'obstructed']
   }))
   assert.deepEqual(shown,marks[id])
 }
 async function moonrise(){
   const moon=button('echo:5')
   assert.match(await moon.getAttribute('aria-label'),/月出.*宋.*苏轼/)
   await press(moon)
   const key='月出于东山之上'
   await arrived('red',key,'cliff')
   const verse=button('verse:red')
   assert.match(await verse.innerText(),/月出于东山之上[\s\S]*苏轼/)
   assert.match(await page.locator('.shan-position').innerText(),/赤壁/)
   await press(verse)
   await reading('red',key,'cliff')
   await tap('closeText')
   await tap('back')
   await scroll('moonlight',5)
 }
 async function roundTrip(id,key,site,echo){
   await line(key).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   await press(line(key))
   const before=await reading(id,key,site)
   await button('wide').filter({hasText:'全卷'}).waitFor()
   await tap('wide')
   await scroll(echo,4)
   if(echo==='moonlight')await moonrise()
   await tap('wide')
   const after=await reading(id,key,site)
   assert.equal(after.mark.row,before.mark.row,'Lost paragraph: '+key)
   assert.ok(Math.abs(after.mark.y-before.mark.y)<=2,'Lost scroll position: '+key+' '+before.mark.y+' → '+after.mark.y)
   console.log(name,key,'→',echo,'→',after.choice.key)
   return after.at.span
 }
 try{
   await openWithTour('player')
   await tap('verse:pipa')
   await roundTrip('pipa','东船西舫','autumn','moonlight')
   await roundTrip('pipa','大弦嘈嘈','player','lute')
   await openWithTour('nightBell')
   await tap('work:maple')
   // Same poem, same landing. Only the line and its framing distinguish them.
   const bell=await roundTrip('maple','姑苏城外寒山寺，夜半钟声到客船','nightBell','rhythm')
   const fire=await roundTrip('maple','月落乌啼霜满天，江枫渔火对愁眠','nightBell','lamplight')
   assert.ok(Math.abs(fire-bell)>.1,'The two lines of 枫桥夜泊 led to the same framing')
   assert.deepEqual(errors,[])
 }catch(error){
   console.error(name,page.url(),await state().then(({chosen,reading,choice,period,weft,at})=>
     ({chosen,reading,key:choice?.key,period,weft,at})).catch(()=>null),errors)
   throw error
 }finally{await page.close()}
}

async function run(engine){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 try{
   if(engine===chromium)await check(browser,false)
   await check(browser,true)
 }finally{await browser.close()}
}

run(chromium).then(()=>{
 if(process.env.WEBKIT||process.env.WEBKIT_PATH)return run(webkit)
}).catch(err=>{console.error(err);process.exitCode=1})
