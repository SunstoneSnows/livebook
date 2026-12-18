// Run with the local service or PORTABLE=1 after tools/portable.cjs.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const offline=process.env.PORTABLE==='1'
const entry=offline?require('node:url').pathToFileURL(process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../tools/previews/山河人间·随身卷.html')).href
 :process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function check(engine,width,height){
 const b=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const mobile=width<800
   const p=await b.newPage({viewport:{width,height},hasTouch:mobile,offline,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
   if(offline)p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   p.setDefaultTimeout(8500)
   const visible=s=>p.locator(s+':visible').first()
   const press=el=>mobile?el.tap():el.click()
   const button=id=>visible('[data-shan="'+id+'"]')
   const choose=id=>press(button(id))
   const view=()=>p.evaluate(()=>snapshot().state.views[0])
   const shot=async id=>{
     const dir=process.env.SAVE_HE
     if(!dir)return
     fs.mkdirSync(dir,{recursive:true})
     await p.screenshot({path:path.join(dir,id+'-'+width+'.jpg'),quality:90})
   }
   await p.goto(entry+'#shan/he')
   await visible('.shan-position').getByText('黄鹤楼').waitFor()
   assert.match(await visible('.shan-position').innerText(),/拟景/)
   await shot('entry')
   await choose('verse:tower')
   await visible('.shan-context').getByText(/模型/).waitFor()
   await shot('poem')
   const poem=await view()
   await choose('thread:craneTower')
   await visible('.shan-leaf').waitFor()
   const images=p.locator('.shan-leaf .shan-record img')
   assert.equal(await images.count(),3)
   assert.deepEqual(await images.evaluateAll(els=>Promise.all(els.map(async el=>{
     await el.decode()
     return [el.naturalWidth,el.naturalHeight]
   }))),[[960,1108],[1595,1400],[960,1440]])
   assert.match(await visible('.shan-leaf').innerText(),/2015[\s\S]*1871[\s\S]*1985[\s\S]*2010/)
   await shot('photos')
   for(let i=0;i<3;i++){
     const control=p.locator('.shan-leaf .shan-record button').nth(i)
     await press(control)
     assert.equal(await control.getAttribute('aria-expanded'),'true')
     assert(await images.nth(i).evaluate(el=>{
       const box=el.getBoundingClientRect()
       return box.width>80&&box.left>=0&&box.right<=innerWidth&&box.top<innerHeight&&box.bottom>0
     }))
     await shot('photo'+i)
     await press(control)
     assert.equal(await control.getAttribute('aria-expanded'),'false')
   }
   await choose('closeLeaf')
   const restored=await view()
   assert.deepEqual(restored.at,poem.at)
   assert.equal(restored.reading,'tower')
   await choose('look:send')
   await button('thread:waitBoat').waitFor()
   await choose('closeText')
   await p.goto(entry+'#shan/he')
   if(!await button('thread:craneTower').isVisible())await choose('unroll')
   await choose('thread:craneTower')
   await p.waitForURL(/leaf=craneTower/)
   if(!offline)console.log(p.url())
   await p.reload()
   await visible('.shan-leaf').waitFor()
   await choose('closeLeaf')
   assert.equal((await view()).chosen,'he')
   if(!await button('work:crane').isVisible())await choose('unroll')
   await choose('work:crane')
   await choose('thread:craneTower')
   await visible('.shan-leaf').waitFor()
   await p.keyboard.press('Escape')
   assert.equal((await view()).reading,'crane')
   assert.deepEqual(errors,[])
   console.log(engine.name(),width,offline?'offline':'online','Two poems and three attributed photos, zoom, return and deep link OK')
 }finally{await b.close()}
}
;(async()=>{await check(chromium,1400,800);await check(process.env.WEBKIT_PATH?webkit:chromium,390,844)})()
