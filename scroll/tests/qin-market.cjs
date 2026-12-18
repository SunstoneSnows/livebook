// Run against serve.py with node tests/qin-market.cjs [--webkit].
// Observe the live geometry, leaving the camera, gestures and clock alone.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const url=new URL(process.env.ASTRA_URL||'http://127.0.0.1:8763/index.html')
url.searchParams.set('source','1')
url.hash='shan/qinMarket'
const kit=process.argv.includes('--webkit')
;(async()=>{
 const path=process.env.ASTRA_WEBKIT||process.env.WEBKIT_PATH
 const browser=await (kit?webkit:chromium).launch(kit?path?{executablePath:path}:{}:
   {args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 try{
   const viewport=kit?{width:393,height:852}:{width:1360,height:768}
   const page=await browser.newPage({viewport,hasTouch:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.stack))
   page.on('console',m=>{if(m.type()==='error'||/shader error|GL_INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))})
   page.setDefaultTimeout(14000)
   await page.route('**/expanse/world.js*',async route=>{
     const response=await route.fetch()
     await route.fulfill({response,body:(await response.text()).replace('return {vision,approach','return window.realm={vision,approach')})
   })
   await page.goto(url.href)
   const action=key=>page.locator('[data-shan="'+key+'"]:visible').first()
   const at=phase=>page.waitForFunction(p=>window.realm?.grain?.model?.status().phase===p&&document.querySelector('.measuring'),phase)
   const click=async key=>kit?action(key).tap():action(key).click()
   const caption=piece=>page.locator('.grain-note:visible').filter({hasText:piece}).waitFor()
   const proof=async key=>{
     if(process.env.QIN_SHOTS)await page.screenshot({path:process.env.QIN_SHOTS+'-'+key+'.png'})
   }
   await page.locator('#shan-opening').waitFor({state:'detached'})
   await action('spot:grainMeasure').waitFor()
   await page.waitForFunction(()=>window.realm?.grain?.model)
   const point=async(x=0,z=0)=>page.evaluate(([x,z])=>{
     const g=realm.grain
     const p=realm.project(g.x+x,g.y+.75688,g.z+z)
     if(!p.visible)throw Error('Rim outside frame '+[p.u,p.v])
     return [p.u*innerWidth,p.v*innerHeight]
   },[x,z])
   await proof('stall')
   const tapAt=(x,y)=>kit?page.touchscreen.tap(x,y):page.mouse.click(x,y)
   await tapAt(...await point())
   await at('heaped')
   await caption('刮去')
   const study=async()=>page.evaluate(()=>{
     const group=realm.grain.root,plate=group.getObjectByName('商鞅方升 · 方槽与空心短柄')
     const {position:v}=plate.geometry.attributes
     const bounds=new THREE.Box3().setFromBufferAttribute(v)
     const vertices=Array.from({length:v.count},(_,i)=>new THREE.Vector3().fromBufferAttribute(v,i))
     // Read the flat inside wall, then find its bottom in the mesh.
     const corner=vertices.find(p=>p.z>0&&Math.abs(p.x-.062387)<1e-6)
     const floor=vertices.find(p=>p.x===0&&p.z===0&&p.y>bounds.min.y+.001)
     const extent=2*corner.x,width=2*vertices.find(p=>Math.abs(p.z-.034871)<1e-6).z
     const depth=bounds.max.y-floor.y
     const surface=group.getObjectByName('粟粒下的粟层').geometry.attributes.position
     let lo=Infinity,hi=-Infinity,triangles=0,calls=0
     for(let i=0;i<surface.count;i++){
       lo=Math.min(lo,surface.getY(i))
       hi=Math.max(hi,surface.getY(i))
     }
     group.traverseVisible(obj=>{
       if(!obj.isMesh)return
       if(!obj.matrixWorld.elements.every(Number.isFinite))throw Error('Invalid transform '+obj.name)
       const g=obj.geometry
       if(!g.attributes.position.array.every(Number.isFinite))throw Error('Invalid vertex '+obj.name)
       if(obj.instanceMatrix&&!obj.instanceMatrix.array.every(Number.isFinite))throw Error('Invalid kernel '+obj.name)
       triangles+=(g.index?.count||g.attributes.position.count)/3*(obj.isInstancedMesh?obj.count:1)
       calls++
     })
     return {length:bounds.max.x-bounds.min.x,extent,width,depth,ml:extent*width*depth*1e6,mound:hi-lo,triangles,calls}
   })
   const initial=await study()
   assert(Math.abs(initial.length-.187)<1e-6)
   assert(Math.abs(initial.extent-.124774)<1e-6&&Math.abs(initial.width-.069742)<1e-6)
   assert(Math.abs(initial.depth-.02323)<1e-6&&Math.abs(initial.ml-202.15)<.1)
   assert(initial.mound>.018)
   await proof('heaped')
   // Follow the moving wooden strike in two separate strokes. Reversing
   // the pointer cannot push already removed grain back into the measure.
   await page.mouse.move(...await point(-.067))
   await page.mouse.down()
   await page.mouse.move(...await point(.004),{steps:7})
   await page.mouse.move(...await point(-.034),{steps:4})
   await page.mouse.up()
   await page.waitForFunction(()=>realm.grain.model.status().swept>.42)
   const swept=await page.evaluate(()=>realm.grain.model.status().swept)
   assert(swept<.61)
   await proof('sweeping')
   if(kit){
     await page.mouse.move(...await point(.005))
     await page.mouse.down()
     await page.mouse.move(...await point(.075),{steps:7})
     await page.mouse.up()
   }else{
     const session=await page.context().newCDPSession(page)
     for(let i=0;i<=7;i++){
       const [x,y]=await point(.005+i*.01)
       await session.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]})
     }
     await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
     await session.detach()
   }
   await at('level');await caption('202.15')
   assert((await study()).mound<1e-6)
   await proof('level')
   await click('grain:side')
   await at('side');await caption('344')
   await proof('side')
   await click('grain:base')
   await at('base');await caption('221')
   await proof('base')
   await click('grain:fill');await at('heaped')
   assert((await study()).mound>.018)
   await click('grain:level');await at('level')
   await click('work:fangsheng')
   await action('witness:grainMeasure').waitFor()
   await page.locator('.grain-note').waitFor({state:'hidden'})
   await click('witness:grainMeasure')
   await caption('202.15')
   await click('spot:qinMarket')
   await action('spot:grainMeasure').waitFor()
   await click('spot:grainMeasure')
   await caption('202.15')
   await page.keyboard.press('Escape')
   await action('spot:grainMeasure').waitFor()
   assert.equal(await page.locator('.measuring').count(),0)
   assert.deepEqual(errors,[])
   console.log(kit?'WebKit phone viewport':'Chromium desktop',initial,'drag, level, rotate, refill, read and return passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
