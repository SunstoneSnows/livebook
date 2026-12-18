// Start serve.py on 8763. Strike both faces of one bell, then visit the textbook image.
'use strict'
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const url=new URL(process.env.ASTRA_URL||'http://127.0.0.1:8763/')
const offline=url.protocol==='file:'
url.hash='shan/metal'

async function listen(p){
 await p.addInitScript(()=>{
   // Observe both the bundled and portable readers without changing the world builder.
   let world,ear
   Object.defineProperty(window,'ShanWorld',{get:()=>world,set:make=>{
     world=new Proxy(make,{apply:(fn,self,args)=>window.realm=fn.apply(self,args)})
   }})
   window.strikes=[]
   Object.defineProperty(window,'ShanEar',{get:()=>ear,set:make=>{
     ear=(...args)=>{
       const engine=make(...args),strike=engine.strike
       engine.strike=(hz,...rest)=>{
         const result=strike.call(engine,hz,...rest)
         window.strikes.push(hz)
         return result
       }
       return engine
     }
   }})
 })
}

async function play(p,phone){
 const pair=p.locator('.shan-bell-pair:visible')
 const code='M-3-8',hz=[256.4,304.0]
 // The bell swings after the first strike. Project the live mark again.
 const point=mark=>p.evaluate(([code,mark])=>{
   const zone=realm.zones.find(z=>z.name==='金石')
   const bell=zone.model.bells.find(b=>b.code===code)
   const [x,y,z]=bell.marks[mark]
   const {u,v,visible}=realm.project(zone.x+x,zone.y+y,zone.z+z)
   return visible&&[u*innerWidth,v*innerHeight]
 },[code,mark])
 const button=i=>pair.locator('[data-shan="drumFace:'+i+'"]')
 async function check(i){
   await pair.locator('[data-shan="drumFace:'+i+'"][data-sounding="true"]').waitFor()
   assert.notEqual(await button(1-i).getAttribute('data-sounding'),'true')
   const source=await pair.locator('.bell-source').innerText()
   assert(source.includes(code)&&source.includes('合成'),source)
   assert.deepEqual(await p.evaluate(()=>window.strikes.splice(0)),[hz[i]],code+' 每次只响一次')
 }
 for(const mark of [0,phone?2:1]){
   const xy=await point(mark)
   assert(xy,code+' 击点不在视野内')
   if(phone)await p.touchscreen.tap(...xy)
   else await p.mouse.click(...xy)
   await check(mark?1:0)
 }
 for(const i of [0,1]){
   const label=await button(i).innerText()
   assert(label.includes(i?'侧鼓':'正鼓')&&Number(label.match(/([\d.]+)\s*Hz/i)?.[1])===hz[i],label)
   if(phone)await button(i).tap()
   else await button(i).click()
   await check(i)
 }
}

async function main(){
 const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   for(const [width,height] of [[1280,800],[390,844]]){
     const phone=width<height
     const p=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone,offline,reducedMotion:'reduce'})
     p.setDefaultTimeout(9000)
     const errors=[]
     p.on('pageerror',e=>errors.push(e.message))
     const tap=s=>p.locator(s+':visible').first()[phone?'tap':'click']()
     await listen(p)
     await p.goto(url.href)
     const help=p.locator('.shan-help:visible')
     await help.waitFor()
     const hint=await help.textContent()
     for(const term of ['示意钟架','正鼓','侧鼓'])assert(hint.includes(term),term)
     await play(p,phone)
     const imported=await importBook(p,await p.evaluate(()=>BOOKS.bells[0].file))
     await tap('[data-shan="work:bells"]')
     const evidence=p.locator('.shan-evidence:visible')
     await evidence.waitFor()
     assert.equal(await p.locator('.shan-bell-pair:visible').count(),0)
     const text=await evidence.textContent()
     for(const term of ['历史课本第 49 页的原图','三层八组','六十五件','正鼓部和侧鼓部','一钟双音','二十四口钟','合成音','未用出土编钟的录音']) assert(text.includes(term),term)
     assert(!await help.count())
     const plate=evidence.locator('.shan-facsimile img[src]:visible')
     if(imported)await plate.evaluate(img=>img.decode())
     else assert.equal(await plate.count(),0)
     await tap('.shan-facsimile')
     await p.waitForSelector(imported?'.folio-print img':'.folio-load')
     const state=await p.evaluate(()=>snapshot())
     assert.equal(state.id,'bells')
     assert.equal(state.entry,0)
     await p.keyboard.press('Escape')
     await evidence.waitFor()
     await tap('[data-shan="witness:metal"]')
     await tap('[data-shan="closeText"]')
     assert.equal(await p.evaluate(()=>snapshot().state.views[0].chosen),'metal')
     assert.deepEqual(errors,[])
     console.log(width,'试音 → 一钟双音 →',imported?'课本原图':'课本入口','→ 示意钟架')
     await p.close()
   }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
