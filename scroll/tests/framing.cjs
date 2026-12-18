// With serve.py running on 8763: node tests/framing.cjs
// Observe the real renderer only in this page. No debug hooks ship in the app.
'use strict'
const assert=require('node:assert/strict')
const {chromium}=require('playwright')

async function main(){
 const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,
     deviceScaleFactor:2,reducedMotion:'reduce'})
   p.setDefaultTimeout(8000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.stack))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,300))})
   // The reader may preload one bundle and build the world in steps.
   await p.addInitScript(()=>{
     let world
     Object.defineProperty(window,'ShanWorld',{get:()=>world,set:make=>{
       world=new Proxy(make,{apply:(fn,self,args)=>window.realm=fn.apply(self,args)})
     }})
   })
   await p.goto('http://127.0.0.1:8763/#shan/player')
   await p.waitForFunction(()=>window.realm&&active?.go&&document.querySelector('.shan-verse:not([hidden])'))
   const wait=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   const go=async id=>{await p.evaluate(id=>active.go(id),id);await wait()}
   const state=()=>p.evaluate(()=>snapshot().state.views.map(s=>s.at))
   const matrix=()=>p.evaluate(()=>realm.vision.camera.projectionMatrix.toArray())
   const tap=async selector=>{await p.locator(selector).first().tap();await wait()}
   await wait()

   const initial=await state(),projection=await matrix()
   await tap('.shan-verse')
   await p.locator('.shan-fragments').evaluate(el=>el.scrollTop=el.scrollHeight)
   await p.waitForTimeout(140)
   assert.deepEqual(await state(),initial)
   assert.deepEqual(await matrix(),projection,'Opening or scrolling the poem moved the lens')
   await tap('[data-shan=closeText]')
   await p.setViewportSize({width:844,height:390});await wait()
   assert.deepEqual(await state(),initial)
   assert.notDeepEqual(await matrix(),projection)
   await tap('[data-shan=fold]')
   const pair=await state()
   assert.equal(pair.length,2)
   assert.deepEqual(pair[0],initial[0])
   await p.setViewportSize({width:390,height:844});await wait()
   assert.deepEqual(await state(),pair,'Rotating a fold changed a physical viewpoint')
   await tap('[data-shan=fold]')
   await go('player')
   assert.deepEqual(await matrix(),projection,'The second pane leaked into the first')
   const eye=()=>p.evaluate(()=>realm.vision.camera.position.y)
   const seated=await eye()
   await tap('[data-shan=in]')
   await p.waitForFunction(()=>snapshot().state.views[0].at.span<1.181)
   assert(Math.abs(await eye()-seated)<.02,'Zooming into a seated view changed eye height')
   await go('player')
   await p.mouse.move(191,397);await p.mouse.down()
   await p.mouse.move(248,410,{steps:6});await p.mouse.up()
   await p.waitForFunction(y=>Math.abs(snapshot().state.views[0].at.yaw-y)>.08,initial[0].yaw)
   assert(Math.abs(await eye()-seated)<.02,'Turning rose from the seat')
   await p.keyboard.down('w');await p.waitForTimeout(250);await p.keyboard.up('w')
   await p.waitForFunction(()=>snapshot().state.views[0].at.seat<.01)
   console.log('Reading, rotation, split, seated close-up, turning and walking verified.')

   await go('metal')
   const bells=await p.evaluate(()=>{
     const a=realm.zones.find(z=>z.model?.bells)
     window.struck=[]
     return a.model.bells.map((m,i)=>{
       const [x,y,z,,ring]=m
       const s=realm.project(a.x+x,a.y+y,a.z+z)
       if(!s.visible)throw Error('Offscreen bell '+i)
       m[4]=t=>{struck.push(i);ring(t)}
       return [s.u*innerWidth,s.v*innerHeight]
     })
   })
   assert.equal(bells.length,24)
   for(const point of bells)await p.touchscreen.tap(...point)
   assert.deepEqual(await p.evaluate(()=>struck),bells.map((_,i)=>i),'A mobile strike hit a neighbouring bell')
   console.log('All 24 touch targets sounded in order on a 390px display.')

   const count=await p.evaluate(()=>{
     const {camera}=realm.vision
     const {spots,lookup,pose}=ShanPlaces
     const sizes=[[320,568],[360,915],[390,844],[428,926],[640,840],[768,1024],[844,390],
       [1366,768],[195,844],[384,1024],[683,768],[660,531],[661,531],[660,530]]
     const views=spots.flatMap(s=>[s.view,...Object.values(s.glances||{})].map(view=>[s,view]))
     for(const zone of realm.zones)zone.build()
     let checks=0
     // A narrow fold should still show both sides of a valley. Between
     // the full scroll and street level, focal length stays monotonic.
     const pairs={2:['desert','lotus'],3:['spring','steppe'],8:['sky','rail']}
     for(let i=0;i<ShanPlaces.eras.length;i++){
       const centre=ShanCourse.era(i)
       for(const [w,h] of sizes){
         const where='era '+i+' '+w+' × '+h
         realm.pose(centre,0,w,h,1)
         if(w>=320)for(const id of pairs[i]||[]){
           const q=realm.project(...lookup[id].pin)
           if(!q.visible||q.u<.06||q.u>.94||q.v<.15||q.v>.92)throw Error(where+' lost '+id+' '+[q.u,q.v])
         }
         let previous=Infinity
         for(let span=47;span<795;span*=1.04){
           realm.pose({...centre,span},0,w,h,1)
           if(!(camera.zoom/span<previous))throw Error(where+' zoom reversed at '+span)
           previous=camera.zoom/span
         }
         checks++
       }
     }
     for(const [spot,view] of views){
       const at=pose(view),saved=JSON.stringify(at)
       const eye=realm.frame(at)
       for(const [w,h] of sizes){
         const check=(ok,msg)=>{if(!ok)throw Error(spot.id+' '+w+' × '+h+' '+msg)}
         realm.pose(at,w,w,h,1)
         const m=camera.projectionMatrix.toArray()
         check(m.every(Number.isFinite)&&Math.abs(m[0]*w/h-m[5])<1e-8,'stretched projection')
         check(Math.abs(camera.position.y-eye.eyeY)<1e-8&&
           Math.hypot(camera.position.x-eye.eyeX,camera.position.z-eye.eyeZ)<1e-8,'eye moved')
         const v=new THREE.Vector3(...spot.pin),before=v.clone()
         check(v.project(camera).unproject(camera).distanceTo(before)<1e-6,'incorrect inverse')
         realm.pose(at,0,w*2,h*2,2)
         check(camera.projectionMatrix.elements.every((n,i)=>Math.abs(n-m[i])<1e-9),'device pixel ratio changed view')
         if(w>=320&&['player','poet','guest','autumn'].includes(spot.id)){
           for(const person of ['guest','autumn'].includes(spot.id)?[lookup.player,lookup.poet]:[spot]){
             const q=realm.project(...person.pin)
             check(q.visible&&q.u>.075&&q.u<.925,'person outside frame')
             if(w<=660&&h>=531)check(q.v<.47,'person beneath the reading area')
           }
         }
         if(w>=320&&spot.id==='metal'){
           const zone=realm.zones.find(z=>z.model?.bells)
           for(const [x,y,z] of zone.model.bells){
             const q=realm.project(zone.x+x,zone.y+y,zone.z+z)
             check(q.visible,'unreachable bell')
           }
         }
         if(w===390||w===195||w===768){
           // For a fixed subject the image scale is proportional to zoom/span.
           // A dynamic crop must never reverse a pinch or a wheel movement.
           let previous=Infinity
           for(let i=-25;i<=35;i++){
             const span=at.span*Math.exp(i*.05)
             if(span<1.18)continue
             realm.pose({...at,span},0,w,h,1)
             check(camera.zoom/span<previous,'reversed zoom at '+span)
             previous=camera.zoom/span
           }
         }
         check(JSON.stringify(at)===saved,'a lens modified the saved viewpoint')
         checks++
       }
     }
     return checks
   })
   assert.deepEqual(errors,[])
   console.log(count+' view and pane combinations verified, including optical scale and inverse projection.')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
