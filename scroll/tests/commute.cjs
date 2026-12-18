// Against serve.py. Follow the visible inscription, then revisit the
// two original pages. Check both the rendering and the evidence boundary.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {importBook}=require('./book-fixture.cjs')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function check(engine,phone){
 const b=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const width=phone?390:1280,errors=[]
   const p=await b.newPage({viewport:{width,height:phone?844:760},hasTouch:phone,isMobile:phone,reducedMotion:'reduce'})
   p.setDefaultTimeout(12000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,120))})
   await p.addInitScript(()=>{
     let make
     Object.defineProperty(window,'ShanWorld',{get:()=>make,set:fn=>{
       make=c=>window.realm=fn(c)
     }})
   })
   const visible=s=>p.locator(s+':visible').first()
   const press=s=>visible(s)[phone?'tap':'click']()
   const hit=id=>press('[data-shan="'+id+'"]')
   const shot=async name=>{
     if(process.env.STREET_SHOTS)await p.screenshot({path:process.env.STREET_SHOTS+'/'+width+name+'.jpg',quality:90})
   }
   const scene=async()=>p.evaluate(()=>snapshot().state.views[0])
   await p.goto(url+'#shan/river?eye=1654,-44,98,0,0,0&east=200')
   const canvas=await p.waitForSelector('canvas.mountains')
   await hit('spot:commute')
   await p.waitForFunction(()=>snapshot().state.views[0].chosen==='commute')
   assert(await canvas.evaluate(el=>el===document.querySelector('canvas.mountains')&&el.isConnected))
   assert.match(await visible('.shan-position').textContent(),/当代想象.*树荫街/)
   const numbers=await p.evaluate(()=>{
     const zone=realm.zones.find(a=>a.name==='树荫街')
     const part=name=>zone.root.getObjectByName(name)
     const wheel=part('辐条与车圈'),leg=part('小腿'),shoe=part('鞋与脚踏')
     const m=new THREE.Matrix4(),v=new THREE.Vector3(),a=new THREE.Vector3()
     let worst=0,position=0
     for(let k=0;k<24;k++){
       zone.model.update(k/24,1/24,true)
       for(let j=0;j<48;j++){
         leg.getMatrixAt(j,m);v.set(0,1,0).applyMatrix4(m)
         shoe.getMatrixAt(j,m);a.setFromMatrixPosition(m)
         worst=Math.max(worst,v.distanceTo(a))
         wheel.getMatrixAt(j,m)
         worst=Math.max(worst,Math.abs(m.elements[13]-.35))
       }
       if(k===0)position=part('穿过林荫的公交车').position.x
     }
     return {worst,delta:part('穿过林荫的公交车').position.x-position,
       riders:zone.root.children.filter(c=>c.name==='骑行者与车架').reduce((n,c)=>n+c.count,0),
       floor:[realm.ground(zone.x,zone.z),realm.ground(zone.x,zone.z+7)]}
   })
   assert.equal(numbers.riders,24)
   assert(numbers.worst<.00001&&numbers.delta>6)
   assert.deepEqual(numbers.floor,[4,4.17])
   await shot('street')
   await hit('work:railway')
   const evidence=visible('.shan-evidence')
   await evidence.waitFor()
   assert.equal(await evidence.locator('img[src]').count(),0)
   assert.equal(await p.locator('.shan-aperture:visible').count(),0)
   await hit('closeText')
   const files=await p.evaluate(()=>BOOKS.railway.map(b=>b.file))
   const imported=new Map()
   for(const file of new Set([files[2],files[4]]))imported.set(file,await importBook(p,file))
   await hit('work:railway')
   await evidence.waitFor()
   const crop=visible('.shan-aperture')
   if(imported.get(files[2])){
     await crop.locator('img[src^="blob:"]').evaluate(i=>i.decode())
     assert.equal(await crop.getAttribute('aria-expanded'),'false')
     const clip=()=>crop.locator('span').evaluate(e=>getComputedStyle(e).clipPath)
     assert.match(await clip(),/46%/)
     await shot('half')
     const y=await crop.evaluate(e=>e.getBoundingClientRect().bottom)
     await press('.shan-aperture')
     await p.waitForFunction(()=>document.querySelector('.shan-aperture')?.getAttribute('aria-expanded')==='true')
     assert.doesNotMatch(await clip(),/46%/)
     assert(Math.abs(y-await crop.evaluate(e=>e.getBoundingClientRect().bottom))<2)
     assert(await p.evaluate(()=>{
       const [name,args]=ShanWaymark.encode(snapshot().state).split('?')
       return ShanWaymark.decode(name.split('/').at(-1),new URLSearchParams(args)).views[0].mark.open
     }))
     assert(await crop.evaluate(b=>b.querySelector('small').getBoundingClientRect().top>=b.querySelector('span').getBoundingClientRect().bottom-.5))
     await shot('full')
   }
   assert.match(await evidence.textContent(),/不能据此认定/)
   for(const [i,page,pdf] of [[2,100,105],[4,39,46],[3,100,105]]){
     const button='.shan-evidence [data-shan="entry:railway.'+i+'"]'
     await visible(button).scrollIntoViewIfNeeded()
     if(i===4)await shot('frames')
     await press(button)
     if(imported.get(files[i]))await visible('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
     else{
       await visible('.folio-load').waitFor()
       assert.equal(await p.locator('.folio-print img[src]').count(),0)
     }
     assert.match(await visible('.folio-source').textContent(),new RegExp('教材第 '+page+' 页.*PDF '+pdf))
     assert.equal(await p.evaluate(()=>snapshot().entry),i)
     await p.keyboard.press('Escape')
     await evidence.waitFor()
     assert.equal((await scene()).chosen,'commute')
     if(imported.get(files[2]))assert.equal(await crop.getAttribute('aria-expanded'),'true')
   }
   await hit('closeText')
   await hit('spot:rail')
   await p.waitForFunction(()=>snapshot().state.views[0].chosen==='rail')
   await p.keyboard.press('Escape')
   await p.waitForFunction(()=>snapshot().state.views[0].chosen==='commute')
   await p.goto(url+'#book/railway/4')
   await press('.folio-other')
   await evidence.waitFor()
   assert.equal((await scene()).chosen,'commute')
   assert.deepEqual(errors,[])
   console.log(engine.name(),width,'street, movement, evidence, return, art to street, books:',[...imported.values()].filter(Boolean).length)
 }finally{await b.close()}
}
;(async()=>{
 await check(chromium,false)
 await check(chromium,true)
 if(process.env.WEBKIT_PATH)await check(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
