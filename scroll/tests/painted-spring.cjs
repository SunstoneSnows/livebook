// The two medallions refer to different texts, places, seasons and actions.
// Run with serve.py on 8763. WEBKIT=1 also taps all four lines on a phone.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1'
async function check(engine,phone){
 const browser=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1200,height:742},hasTouch:phone,isMobile:phone,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(13000)
   await p.goto(base+'#map/paintedSpring?with=tao')
   const pair=p.locator('.thread-ends')
   await pair.waitFor()
   assert.match(await pair.textContent(),/意象对读.*三两枝.*夹岸数百步/)
   const images=await pair.locator('button i[style]').evaluateAll(icons=>icons.map(el=>el.style.backgroundImage))
   assert.equal(images.length,2)
   assert.match(images[0],/spring-bank/)
   assert.notEqual(images[0],images[1])
   const press=el=>phone?el.tap():el.click()
   await press(pair.locator('.north'))
   const read=p.locator('.shan-pane .shan-scroll[data-work="paintedSpring"] .shan-fragments:visible')
   await read.waitFor()
   const lines=await read.locator('[data-cue]').allTextContents()
   assert.deepEqual(lines,['竹外桃花三两枝','春江水暖鸭先知','蒌蒿满地芦芽短','正是河豚欲上时'])
   assert.deepEqual(await p.evaluate(()=>['paintedSpring','tao','jianjia'].map(id=>ShanAddress.destination(id).focus)),['warmRiver','spring','reedPath'])
   assert.equal(await p.evaluate(()=>ShanPlaces.lookup.reeds.works.includes('paintedSpring')),false)
   for(const key of lines){
     await press(read.locator('[data-cue="'+key+'"]'))
     await p.waitForFunction(k=>{
       const s=snapshot().state.views[0]
       const goal=ShanPlaces.pose(ShanPlaces.lookup.warmRiver.glances[k])
       return s.chosen==='warmRiver'&&s.choice?.key===k&&s.reading==='paintedSpring'&&
         ['x','z','span','yaw','pitch'].every(a=>Math.abs(s.at[a]-goal[a])<1e-5)
     },key)
   }
   if(!phone){
     const volumes=await p.evaluate(()=>Textbooks.books.filter(b=>b.rows.some(r=>r.works.includes('paintedSpring')))
       .map(b=>({key:b.key,links:b.rows.find(r=>r.works.includes('paintedSpring')).links})))
     assert.deepEqual(volumes.flatMap(b=>b.links).sort(),['paintedSpring:0','paintedSpring:1'])
     for(const {key,links} of volumes){
       await p.goto(base+'#map/paintedSpring?book='+key)
       await p.locator('[data-catalog]').click()
       const link=p.locator('.g-row a[data-work="paintedSpring"]')
       const href=await link.getAttribute('href')
       assert.match(href,/#shan\/warmRiver\?.*read=paintedSpring/)
       if(links.includes('paintedSpring:0')){
         assert.equal(await p.locator('.g-row:has(a[data-work="paintedSpring"]) small').textContent(),'可读全诗，点句看桃花、游鸭与短芦')
       }
       await link.click()
       await read.waitFor()
       assert.equal(await p.evaluate(()=>snapshot().state.views[0].chosen),'warmRiver')
       const index=links[0].split(':')[1]
       await p.goto(base+'#book/paintedSpring/'+index)
       await p.locator('.folio-go .solid').click()
       await read.waitFor()
       assert.equal(await p.evaluate(()=>snapshot().state.views[0].chosen),'warmRiver')
     }
   }
   assert.deepEqual(errors,[])
   console.log(engine.name(),'春江与桃源分图，四句移景，蒹葭另址')
 }finally{await browser.close()}
}
;(async()=>{await check(chromium,false);if(process.env.WEBKIT)await check(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
