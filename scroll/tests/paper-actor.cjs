// node tests/paper-actor.cjs — use the real puppet in the running scroll.
// Inspect both sides without injecting a second canvas, a fake timer, or a camera.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function check(engine,phone){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const viewport=phone?{width:390,height:844}:{width:1120,height:660}
   const p=await browser.newPage({viewport,hasTouch:phone,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(14500)
   await p.addInitScript(()=>{
     Object.defineProperty(window,'ShanShadow',{configurable:true,set(api){
       Object.defineProperty(window,'ShanShadow',{value:api,writable:true})
       const make=api.build
       api.build=function(T,root){
         const model=make(T,root),update=model.update
         model.update=function(...a){window.observer=a[3];return update.apply(this,a)}
         window.paperRoot=root
         return model
       }
     }})
   })
   const tick=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   const el=cmd=>p.locator('[data-shan="'+cmd+'"]:visible').first()
   async function act(cmd){if(phone)await el(cmd).tap();else await el(cmd).click();await tick()}
   const status=()=>p.evaluate(()=>{
     const mesh=(name)=>paperRoot.getObjectByName('小莲 · '+name)
     const point=(name,down=.094)=>{
       const item=mesh(name),v=item.position.clone().set(0,-down,0).applyMatrix4(item.matrixWorld).project(observer)
       return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
     }
     const body=mesh('身')
     const head=mesh('头')
     const lengths=['','后'].flatMap(w=>[['臂','袖'],['腿','靴']].map(([a,b])=>{
       const end=mesh(w+a).position.clone(),other=mesh(w+b).position
       return Math.hypot(end.x-other.x,end.y-other.y)
     }))
     return {x:head.rotation.z,spine:body.position.y,arm:mesh('袖').rotation.z,
       hand:point('袖 · 投影'),elbow:point('臂 · 投影',.177),pin:point('袖 · 投影',0),
       lengths,role:document.querySelector('.shan-position span')?.textContent,
       detached:Math.abs(body.position.y-head.position.y)>.001}
   })
   await p.goto(base+'#shan/shadow')
   await p.waitForFunction(()=>window.observer&&window.paperRoot?.getObjectByName('展翼'))
   await act('holdCrane')
   await act('paperActor:swap')
   const subject=await status()
   assert.equal(subject.role,'小莲逐风')
   assert(!subject.detached)
   const [x,y]=subject.hand
   if(phone)await p.touchscreen.tap(x,y)
   else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+22,y-65,{steps:5});await p.mouse.up()}
   await tick()
   const moved=await status()
   assert.notEqual(subject.arm,moved.arm,'hand is reachable')
   const linked=({lengths})=>lengths.every((v,i)=>Math.abs(v-(i%2?.215:.177))<.0001)
   assert(linked(moved))
   await act('paperActor:line')
   assert.equal((await status()).arm,moved.arm,'contours follow actual pose')
   await act('paperActor:line')
   await act('paperActor:split')
   assert((await status()).detached)
   const loose=await status()
   if(phone)await p.touchscreen.tap(...loose.hand)
   else{
     await p.mouse.move(...loose.hand);await p.mouse.down()
     await p.mouse.move(...loose.hand.map((v,i)=>v+loose.elbow[i]-loose.pin[i]))
     await p.mouse.up()
   }
   await tick()
   assert(Math.abs((await status()).lengths[0]-.177)<.0001,'the forearm reconnected')
   await act('paperActor:split')
   assert(linked(await status()))
   await act('unroll')
   await act('paperActor:robe')
   await act('paperActor:sky')
   if(!phone){
     const wait=p.waitForEvent('download')
     await act('paperActor:sheet')
     const file=await wait
     const png=await fs.readFile(await file.path())
     assert.equal(png.readUInt32BE(16),2100)
     assert.equal(png.readUInt32BE(20),2970)
     await file.delete()
   }
   await act('spot:wings')
   await p.waitForFunction(()=>snapshot().state.views[0].chosen==='wings')
   await tick()
   assert.equal((await status()).arm,moved.arm,'front and back share a pose')
   await act('unroll')
   await act('paperActor:swap')
   assert.equal(await p.locator('[data-shan="paperActor:split"]').count(),0)
   await act('holdCrane')
   await act('spot:shadow')
   await p.waitForFunction(()=>document.querySelector('.shan-position span')?.textContent==='鹤舞莲塘')
   assert.deepEqual(errors,[])
   console.log(engine.name(),viewport,'hand, pose, joints, layers, backdrop, backstage and return OK')
 }finally{await browser.close()}
}
;(async()=>{await check(chromium,false);await check(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
