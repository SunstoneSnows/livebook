// Check the view at both sides of the gate, the work, and the route back.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const url=process.argv[2]?pathToFileURL(process.argv[2]).href:'http://127.0.0.1:8763/?source=1'
async function verify(engine,phone){
 const browser=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1232,height:788},hasTouch:phone,reducedMotion:'reduce',offline:url.startsWith('file:')})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|CONTEXT_LOST|Shader Error/.test(m.text()))errors.push(m.text().slice(0,168))})
 p.setDefaultTimeout(11000)
 const click=s=>p.locator(s+':visible').first()[phone?'tap':'click']()
 const hit=key=>click('[data-shan="'+key+'"]')
 const at=id=>p.waitForFunction(id=>typeof snapshot==='function'&&snapshot().state.views?.[0]?.chosen===id,id)
 try{
   await p.goto(url+'#shan/beiping')
   await at('beiping')
   const box=await p.evaluate(()=>{
     const root=new THREE.Group()
     const stage=ShanBeiping(THREE,root)
     stage.update(1,.1,true,null,null,null,{span:4})
     const bounds=new THREE.Box3().setFromObject(root)
     return [bounds.min.toArray(),bounds.max.toArray()].flat()
   })
   assert(box.every(x=>Number.isFinite(x)&&Math.abs(x)<25),'geometry crosses into another setting')
   for(const id of ['hutong','locust','morning','beiping']){
     await hit('spot:'+id);await at(id)
   }
   await hit('work:autumn')
   for(const id of ['hutong','locust','morning']){
     await hit('witness:'+id);await at(id)
   }
   await hit('entry:autumn.0')
   await p.waitForSelector('.folio-load:visible')
   assert.match(await p.locator('.folio-source').innerText(),/106.*113/)
   await click('.folio-go .solid')
   await at('beiping')
   await hit('study:autumn')
   await p.waitForFunction(()=>snapshot().type==='object'&&snapshot().id==='autumn')
   await click('[data-do="back"]')
   await at('beiping')
   assert.deepEqual(errors,[])
   console.log(engine.name(),phone?'portrait':'desktop','roof → gate → tree → flowers, work, textbook and source OK')
 }finally{await browser.close()}
}
;(async()=>{await verify(chromium,false);if(process.env.WEBKIT_PATH)await verify(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
