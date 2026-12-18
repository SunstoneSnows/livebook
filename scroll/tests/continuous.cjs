// End-to-end interactions measured against a running scroll/serve.py.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
async function run(engine){
 const b=await engine.launch(engine===chromium?
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']}:{executablePath:process.env.WEBKIT_PATH})
 const errors=[]
 try{
   const p=await b.newPage({viewport:{width:800,height:500},hasTouch:true,reducedMotion:'reduce'})
   p.on('pageerror',e=>errors.push(e.stack))
   p.setDefaultTimeout(7800)
   await p.route('**/expanse/world.js',async r=>{
     const src=await r.fetch()
     await r.fulfill({response:src,body:await src.text()+'\n;window.ShanWorld=(f=>canvas=>window.realm=f(canvas))(window.ShanWorld)'})
   })
   const next=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   const photo=()=>p.evaluate(()=>snapshot().state.views[0])
   const loc=key=>p.locator('[data-shan="'+key+'"]:visible').first()
   const touch=async key=>{await loc(key).tap();await next()}
   await p.goto('http://127.0.0.1:8763/#shan/all')
   await loc('era:5').waitFor()
   for(const [width,height] of [[390,844],[844,390],[800,500],[2240,672],[1024,720],[1330,810]]){
     await p.setViewportSize({width,height});await next()
     assert((await photo()).entire)
     assert.equal(await p.locator('.shan-dates button:visible').count(),9)
     // Sample the real ridgeline. A change of orientation should leave
     // air above the central summit, even on a panoramic wall display.
     const crest=await p.evaluate(()=>{
       const ridge=realm.vision.scene.getObjectByName('山外 · 分水岭')
       let top=1
       for(const part of ridge.children){
         const pos=part.geometry.attributes.position
         for(let i=0;i<pos.count;i++){
           if(pos.getY(i)<280)continue
           const q=realm.project(pos.getX(i),pos.getY(i),pos.getZ(i))
           if(q.u>.05&&q.u<.95)top=Math.min(top,q.v)
         }
       }
       return top
     })
     assert(crest>.018&&crest<.48,JSON.stringify({width,height,crest}))
     const label=await loc('era:5').boundingBox()
     // On the untouched overview no period has taken the foreground.
     // Tap the landscape directly without depending on a preview.
     const landscapeY=(await photo()).traceEra&&width/height<.87?.662:.542
     await p.touchscreen.tap(label.x+label.width*.5,height*landscapeY);await next()
     const at=(await photo()).at
     assert(Math.abs(at.x-410)<.1,JSON.stringify([width,at]))
     await loc('spot:arch').waitFor()
     await loc('unfold:qingming').waitFor()
     await touch('wide')
   }
   await touch('era:5');await touch('spot:city');await touch('spot:wayfarer')
   assert.equal((await photo()).chosen,'wayfarer')
   const check=await p.evaluate(()=>{
     const f=ShanFoot(realm),a=snapshot().state.views[0].at
     const travel=f.start(a)
     const record={stone:0,wood:0,far:0,failed:null}
     for(let i=0;i<6000;i++){
       const step=f.tick(travel,a,.032)
       const {eyeX:x,eyeZ:z}=realm.frame(a)
       record.far=Math.max(record.far,x)
       if(step)record[step[1]?'wood':'stone']++
       if(x>471.88&&z<-.81)break
       if(!travel.course||realm.blocks(x,z)||realm.ground(x,z)<.54||i===5999){
         record.failed=[i,x,z,realm.ground(x,z),a.yaw,travel.course?.d]
         break
       }
     }
     return record
   })
   assert(!check.failed&&check.stone>120&&check.wood>20&&check.far>471,JSON.stringify(check))
   await p.mouse.move(618,415);await p.mouse.down()
   await p.waitForTimeout(1360)
   const mid=await photo()
   assert(mid.at.x>337.5,JSON.stringify(mid.at))
   await p.mouse.move(810,421,{steps:8});await p.mouse.up();await p.waitForTimeout(620)
   const last=await photo()
   assert(Math.abs(mid.at.yaw-last.at.yaw)>.04)
   await p.waitForTimeout(440)
   assert(Math.abs(last.at.x-(await photo()).at.x)<.012)
   await p.keyboard.press('Escape');await next()
   assert(Math.abs((await photo()).at.x-337)<.05)
   await touch('work:qingming')
   await p.waitForSelector('.shan-art.open')
   await p.keyboard.press('Escape');await next()
   assert.equal((await photo()).chosen,'wayfarer')
   assert.deepEqual(errors,[])
   console.log(engine.name(), 'Whole landscape, six screen shapes, tap into the city, hold to walk and return from art',check)
 }finally{await b.close()}
}
;(async()=>{await run(chromium);if(process.env.WEBKIT_PATH)await run(webkit)})().catch(e=>{console.error(e);process.exitCode=1})
