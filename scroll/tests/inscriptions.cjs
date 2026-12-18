// Read the public captions through their normal entry points.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'

async function check(engine,phone){
 const browser=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1334,height:801},hasTouch:phone,reducedMotion:'reduce'})
   p.setDefaultTimeout(15000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   if(base.startsWith('file:'))await p.context().setOffline(true)
   const press=selector=>p.locator(selector+':visible').first()[phone?'tap':'click']()
   for(const [pair,text] of [
     ['riverBridge?with=tower',/顺江东下.*横跨两岸/],
     ['boya?with=zhiyin',/伯牙与子期身后共有三位侍童/]
   ]){
     await p.goto(base+'#map/'+pair)
     await p.locator('.thread-ends .evidence').filter({hasText:text}).waitFor()
   }
   await p.goto(base+'#work/nut')
   await press('#bar [data-do="links"]')
   assert.match(await p.locator('#drawer .note p').innerText(),/两侧窗上的文字/)
   await p.goto(base+'#thread/7/0')
   assert.equal(await p.locator('.trail [aria-pressed="true"] b').innerText(),'江头送客')
   assert.match(await p.locator('.flyleaf p').innerText(),/主人忘归客不发.*谁本来要走.*是什么让他停下/)

   await p.goto(base+'#shan/reeds')
   const verse=p.locator('.shan-verse:visible small')
   await verse.waitFor()
   assert.match(await verse.innerText(),/《诗经·秦风》/)
   await press('.shan-verse')
   await press('[data-cue="所谓伊人，在水一方"]')
   await press('[data-shan="closeText"]')
   assert.match(await verse.innerText(),/《诗经·秦风》/)
   const credits=await p.evaluate(()=>Object.fromEntries(Object.entries(ShanRead.cues).map(([id,list])=>
     [id,Array.from(new Set(list.map(cue=>ShanRead.inscription(ShanPlaces.lookup[cue.place],cue)?.author)))])))
   for(const [id,authors] of Object.entries(credits)){
     for(const author of authors)assert(author&&author.includes('《')===author.includes('》'),id+' 署名不全')
   }
   assert.deepEqual(credits.guanJu,['《诗经·周南》'])
   assert.deepEqual(credits.jianjia,['《诗经·秦风》'])
   assert.deepEqual(credits.tower,['李白'])
   assert.deepEqual(credits.boya,['吕氏春秋'])
   assert.deepEqual(errors,[])
   console.log(engine.name(),'两组关联、核舟窗、送客诗、诗经题签与选句署名通过')
 }finally{await browser.close()}
}
;(async()=>{await check(chromium,false);await check(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
