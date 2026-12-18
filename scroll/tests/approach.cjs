// A first trip from the tower to the full scroll used to build an entire
// neighbouring city in one frame. Exercise the real cameras and buttons.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1'

function observe(){
 Object.defineProperty(window,'ShanWorld',{configurable:true,set(factory){
   const wrapped=new Proxy(factory,{apply(target,self,args){
     const world=Reflect.apply(target,self,args)
     const port=world.zones.find(a=>a.name==='汴京')
     const trace=window.journey={steps:{},builds:[],missing:[],times:[],port}
     for(const a of world.zones){
       if(!a.prepare)continue
       const prepare=a.prepare,build=a.build
       a.prepare=()=>{
         trace.steps[a.name]=(trace.steps[a.name]||0)+1
         return prepare()
       }
       a.build=()=>{
         if(!a.model)trace.builds.push(a.name)
         return build()
       }
     }
     const render=world.render
     world.render=(t,dt,v,opts)=>{
       render(t,dt,v,opts)
       if(opts.ridge)return
       trace.times.push(performance.now())
       for(const a of world.zones){
         if(a.root.visible&&!a.model)trace.missing.push('unfinished '+a.name)
         if(!a.root.visible&&!a.sketch?.visible&&world.project(a.x,a.y,a.z).visible&&
           (a.relief||a.prepare)&&Math.hypot(v.x-a.x,v.z-a.z)<a.range+v.span*.6)trace.missing.push('absent '+a.name)
       }
     }
     return world
   }})
   Object.defineProperty(window,'ShanWorld',{configurable:true,writable:true,value:wrapped})
 }})
}

async function check(engine,phone){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1400,height:820},
     deviceScaleFactor:phone?3:1,isMobile:phone,hasTouch:phone})
   if(process.env.CPU_RATE&&engine===chromium){
     const cdp=await page.context().newCDPSession(page)
     await cdp.send('Emulation.setCPUThrottlingRate',{rate:Number(process.env.CPU_RATE)})
   }
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(/GL_INVALID|context lost|shader error/i.test(m.text()))errors.push(m.text().slice(0,140))})
   await page.addInitScript(observe)
   await page.goto(base,{waitUntil:'domcontentloaded'})
   await page.waitForFunction(()=>window.journey?.times.length>1&&!document.querySelector('#shan-opening:not(.unveiled)'))
   const click=cmd=>page.locator('[data-shan="'+cmd+'"]:visible').first()[phone?'tap':'click']()
   const gaps=[]
   async function visit(cmd){
     await page.evaluate(()=>journey.times.length=0)
     await click(cmd)
     await page.waitForFunction(cmd=>{
       const v=active.snapshot().views[0],goal=active.snapshot(true).views[0]
       return journey.times.length>1&&!!v.entire===(cmd==='wide')&&
         (!cmd.startsWith('spot:')||v.chosen===cmd.slice(5))&&
         ['x','z','span','yaw','pitch'].every(k=>Math.abs(v.at[k]-goal.at[k])<.001)
     },cmd)
     gaps.push(await page.evaluate(()=>{
       const a=journey.times
       return Math.round(Math.max(...a.slice(1).map((n,i)=>n-a[i])))
     }))
   }
   if(phone){
     await visit('wide')
     const steps=await page.evaluate(()=>journey.steps)
     for(const name of ['画舫','关沟','北平','新桥','树荫街','观天台'])assert(steps[name]>1,name)
   }
   await visit('era:4')
   await visit('spot:he')
   await visit('wide')
   assert(await page.evaluate(()=>!journey.steps.汴京&&!journey.port.model&&journey.port.sketch?.visible))
   await click('era:5')
   await page.waitForFunction(()=>journey.steps.汴京>=2)
   await visit('wide')
   assert(await page.evaluate(()=>!journey.port.model&&journey.port.sketch?.visible),'diversion should suspend construction')
   await visit('era:5')
   await visit('spot:arch')
   const probe=await page.evaluate(()=>{
     const {port,missing,builds}=journey
     return {missing,builds,ready:port.root.visible&&port.field.value.w===1&&!port.sketch.visible,
       floor:port.model.floor(0,0),lost:document.querySelector('canvas.mountains').getContext('webgl2').isContextLost()}
   })
   assert(!probe.builds.includes('汴京')&&!probe.builds.includes('鹤楼'),probe.builds.join(','))
   assert.deepEqual(probe.missing,[])
   assert.deepEqual(errors,[])
   assert(probe.ready&&!probe.lost&&probe.floor>5)
   console.log(engine.name(),phone?'portrait':'desktop','tower, diversion, bridge OK. Max gaps (ms)',gaps.join(','))
 }finally{await browser.close()}
}
;(async()=>{
 await check(chromium,false)
 await check(chromium,true)
 if(process.env.WEBKIT_PATH)await check(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
