// Chromium, against serve.py at ASTRA_URL. Pass --paired for just the fold.
// Alternate native touch events one finger at a time on the ink and type.
// Looking only after both fingers move can hide opposite jumps.
'use strict'
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'

// Track actual pigment (image coordinates) or a point on the surface of
// the metal type (world coordinates). No calls to the gesture handlers.
function observe([x,y]){
 const img=document.querySelector('.shan-image')
 if(snapshot().state.art){
   const r=img.getBoundingClientRect()
   return {u:(x-r.left)/r.width,v:(y-r.top)/r.height}
 }
 const ray=new THREE.Raycaster()
 ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},realm.vision.camera)
 const face=new THREE.Plane(new THREE.Vector3(0,1,0),-2.145)
 return ray.ray.intersectPlane(face,new THREE.Vector3()).toArray()
}
function locate(pin){
 if(!Array.isArray(pin)){
   const r=document.querySelector('.shan-image').getBoundingClientRect()
   return [r.left+pin.u*r.width,r.top+pin.v*r.height]
 }
 const p=new THREE.Vector3(...pin).project(realm.vision.camera)
 return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
}

async function contacts(p){
 const client=await p.context().newCDPSession(p)
 await p.evaluate(()=>{
   window.releases=[]
   window.moves=0
   addEventListener('pointermove',()=>window.moves++,true)
   addEventListener('pointerup',e=>releases.push([e.clientX,e.clientY]),true)
   addEventListener('pointercancel',()=>releases.push('cancel'),true)
 })
 let moves=0
 return async (type,...touchPoints)=>{
   await client.send('Input.dispatchTouchEvent',{type,touchPoints})
   // CDP can acknowledge a batch before Chromium dispatches the last
   // individual pointermove. Wait for that event before reading the view.
   if(type==='touchMove'){
     moves+=touchPoints.length
     await p.waitForFunction(n=>window.moves>=n,moves)
   }
 }
}

async function visit(browser,site,width,height,lift){
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const errors=[],name=site+' '+width
 p.setDefaultTimeout(13000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/expanse/world.js',async r=>{
   const response=await r.fetch()
   await r.fulfill({response,body:await response.text()+
     ';window.ShanWorld=(make=>canvas=>window.realm=make(canvas))(ShanWorld)'})
 })
 try{
   await p.goto(base+'#shan/'+site)
   if(site==='press')await p.waitForFunction(()=>window.realm?.shop?.model&&document.querySelector('.imprinting'))
   else await p.waitForSelector('.silk-world:visible')
   const frame=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   const magnification=()=>p.evaluate(()=>{
     const s=snapshot().state
     return s.art?.zoom||s.views[0].at.pressZoom||1
   })
   const point=xy=>p.evaluate(observe,xy)
   const status=()=>p.evaluate(()=>realm.shop.model.status())
   await frame()
   const original=site==='press'?await status():null
   const touch=await contacts(p)
   const a={id:0,x:width/2-60,y:height/2},b={id:1,x:width/2+60,y:height/2}
   const centre=()=>[(a.x+b.x)/2,(a.y+b.y)/2]
   const gap=()=>Math.hypot(a.x-b.x,a.y-b.y)
   const unit=await magnification()/gap()
   let maxError=0
   async function check(label,pin,[x,y]){
     await frame()
     const [u,v]=await p.evaluate(locate,pin)
     const drift=Math.hypot(u-x,v-y)
     maxError=Math.max(maxError,drift)
     assert.ok(drift<.65,name+' '+label+' slipped '+drift.toFixed(2)+' px '+JSON.stringify({x,y,u,v}))
     const zoom=await magnification()
     assert.ok(Math.abs(zoom-unit*gap())<.002,name+' '+label+' zoom '+zoom+' vs '+unit*gap())
   }
   await touch('touchStart',a,b)
   const pin=await point(centre())
   // Alternate the resting thumb and the moving finger. Then walk both
   // sideways, move diagonally, and bring the two slightly closer.
   for(const [finger,dx,dy] of [
     [a,-2,0],[b,2,0],[a,-31,0],[b,31,0],[a,-32,0],[b,32,0],
     [a,11,9],[b,11,9],[b,-17,13],[a,-9,7],[a,16,-8],[b,-5,-2]
   ]){
     finger.x+=dx;finger.y+=dy
     await touch('touchMove',finger)
     await check('finger '+finger.id+' moved '+[dx,dy],pin,centre())
   }
   const up=lift?b:a,keep=lift?a:b
   await touch('touchEnd',up)
   await check('lift',pin,centre())
   assert.deepEqual(await p.evaluate(()=>releases),[[up.x,up.y]])
   const remaining=await point([keep.x,keep.y])
   const next={...keep,x:keep.x+(lift?16:-16),y:keep.y+28}
   await touch('touchMove',next)
   await check('one finger left',remaining,[next.x,next.y])
   await touch('touchEnd',next)
   await check('both released',remaining,[next.x,next.y])
   assert.deepEqual(await p.evaluate(()=>releases),[[up.x,up.y],[next.x,next.y]])
   if(original)assert.deepEqual(await status(),original,name+' unintentionally moved type')
   else assert.equal(await p.evaluate(()=>snapshot().state.art?.id),site)
   assert.deepEqual(errors,[])
   console.log(name,'lifted finger '+lift+', maximum drift '+maxError.toFixed(3)+' px')
 }finally{await p.close()}
}

// Two readers can share the vertical fold. Start one contact per pane,
// add a third finger in just one of them, then lift in both possible orders.
async function paired(browser,side){
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[],name=side?'lower pinch':'upper pinch'
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(12000)
 try{
   await p.goto(base+'#shan/arch')
   await p.locator('[data-shan=fold]:visible').first().tap()
   await p.waitForSelector('.shan.stacked')
   await p.evaluate(()=>{
     const advance=ShanCourse.advance
     window.aims=[]
     ShanCourse.advance=function(p,world,k,aim,...args){
       aims.push({top:p.top,u:aim[0],v:aim[1]})
       return advance(p,world,k,aim,...args)
     }
   })
   const touch=await contacts(p)
   const a={id:0,x:145,y:188+422*side},b={id:1,x:145,y:188+422*(1-side)},extra={id:2,x:265,y:a.y}
   function slide(finger,dx){finger.x+=dx;return finger}
   async function read(){
     // Let both independent camera eases finish. Read the first reader
     // first regardless of the order of the panes on the display.
     await p.waitForFunction(()=>{
       const targets=active.snapshot(true).views
       return active.snapshot().views.every(({at:a},i)=>{
         const b=targets[i].at
         return Math.hypot(a.x-b.x,a.z-b.z,a.span-b.span,a.yaw-b.yaw)<.001
       })
     })
     const views=await p.evaluate(()=>snapshot().state.views.map(v=>v.at))
     assert.equal(views.length,2,name+' lost a pane')
     return [views[side],views[1-side]]
   }
   function pan(before,after,dx){
     const step=-dx*before.span/422
     const drift=Math.hypot(after.x-before.x-step*Math.cos(before.yaw),after.z-before.z+step*Math.sin(before.yaw))
     assert.ok(drift<.04&&Math.abs(after.span-before.span)<.02&&Math.abs(after.yaw-before.yaw)<.001,
       name+' incorrect pan '+JSON.stringify({dx,before,after}))
   }
   const [first,other]=await read()
   await touch('touchStart',a,b)
   await touch('touchMove',slide(a,20),slide(b,-20))
   const [forward,backward]=await read()
   pan(first,forward,20);pan(other,backward,-20)
   await touch('touchMove',slide(a,-20))
   const [paused,still]=await read()
   pan(forward,paused,-20);pan(backward,still,0)
   await touch('touchStart',extra)
   await touch('touchMove',slide(a,-20),slide(b,20),slide(extra,20))
   const [zoomed,moved]=await read()
   assert.ok(Math.abs(zoomed.span-paused.span*120/160)<.04,name+' did not zoom its own pane')
   pan(still,moved,20)
   const aims=await p.evaluate(()=>window.aims)
   assert.ok(aims.length&&aims.every(({top,u,v})=>
     !!top===!!side&&u>.47&&u<.57&&Math.abs(v-188/422)<.001),name+' wrong pinch anchor '+JSON.stringify(aims))
   // Leave the hand that pinched in the first trial and the hand that
   // panned in the second. Neither may take ownership of the other pane.
   await touch('touchEnd',side?extra:b)
   await touch('touchEnd',side?a:extra)
   const last=side?b:a
   await touch('touchMove',slide(last,28))
   await touch('touchEnd',last)
   const [one,two]=await read()
   pan(zoomed,one,side?0:28);pan(moved,two,side?28:0)
   assert.equal(await p.locator('.shan.dragging').count(),0)
   assert.deepEqual(errors,[])
   console.log(name,'independent pans, pause, three contacts, single remaining drag passed')
 }finally{await p.close()}
}

;(async()=>{
 const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   if(!process.argv.includes('--paired'))for(const [w,h,lift] of [[390,844,0],[1024,768,1]]){
     for(const site of ['qingming','press'])await visit(browser,site,w,h,lift)
   }
   for(const side of [0,1])await paired(browser,side)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
