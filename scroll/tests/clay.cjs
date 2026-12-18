// Run against serve.py. Observe the live Three scene without replacing its
// camera, picking, gestures, renderer or animation clock.
'use strict'
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
;(async()=>{
 const browser=await chromium.launch({args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 try{
   const page=await browser.newPage({hasTouch:true,reducedMotion:'reduce',viewport:{width:1260,height:750}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.stack))
   page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text().slice(0,420))})
   page.setDefaultTimeout(14000)
   await page.route('**/expanse/world.js',async route=>{
     const source=await route.fetch()
     await route.fulfill({response:source,body:await source.text()+`
       ;window.ShanWorld=(create=>canvas=>{
         const world=window.realm=create(canvas),render=world.render
         window.plates={};window.approach=[]
         world.render=(t,dt,view,opts)=>{
           render(t,dt,view,opts)
           if(view.piece?.kind!=='clay')return
           if(view.grasp>0&&view.grasp<1)approach.push(world.project(...ShanPlaces.lookup.bowl.pin))
           const item=world.hearth.model.item
           const water=item.children.find(o=>o.name==='盆中水影')
           plates[view.left?'right':'left']={name:view.piece.name,wet:!!water?.visible,angle:item.rotation.y}
         }
         return world
       })(ShanWorld)`})
   })
   async function open(hash){
     await page.goto(url+hash)
     await page.waitForFunction(()=>window.realm?.hearth.model?.item&&realm.canvas.width>1)
   }
   const state=()=>page.evaluate(()=>snapshot().state)
   const piece=async(i=0)=>(await state()).views[i].at.piece
   const button=key=>page.locator('[data-shan="'+key+'"]:visible').first()
   const choose=async name=>{
     if(!await button('clay:'+name).count())await button('unroll').tap()
     await button('clay:'+name).tap()
     await page.waitForFunction(name=>plates.left?.name===name,name)
   }
   const fromMat=async()=>{
     const [x,y,access]=await page.evaluate(()=>{
       const {u,v}=realm.project(...ShanPlaces.lookup.bowl.pin)
       return [u*innerWidth,v*innerHeight,realm.pick(2*u-1,1-2*v)?.access]
     })
     assert.equal(access,'bowl')
     await page.touchscreen.tap(x,y)
     await page.waitForFunction(()=>snapshot().state.views[0].at.piece?.kind==='clay')
   }
   await open('#shan/pots')
   await fromMat()
   assert.equal((await piece()).water,0)
   const evidence=await page.evaluate(()=>{
     const {item,pick}=realm.hearth.model,body=item.children[0],camera=realm.vision.camera
     const {geometry,material}=body
     const {position,uv}=geometry.attributes
     const image=material.map.image,ctx=image.getContext('2d')
     // Read the actual slip at the waistline. Only the five silhouettes,
     // not the arcs or joined hands, cross the central part of each band.
     const {data}=ctx.getImageData(0,Math.floor(image.height*803/1344),image.width,1)
     const groups=[]
     for(let i=0;i<3;i++){
       const x=(i+.5)*image.width/3,w=image.width/3
       let length=0,bodies=0
       for(let j=Math.round(x-w*.28);j<x+w*.28;j++){
         if(data[4*j]<133)length++
         else{if(length>w*.014)bodies++;length=0}
       }
       groups.push(bodies)
     }
     return {
       groups,hit:!!pick(camera,.5,.5),miss:!pick(camera,.01,.01),
       finite:Object.values(geometry.attributes).every(a=>a.count===position.count&&a.array.every(Number.isFinite)),
       triangles:geometry.index.count/3,valid:geometry.index.array.every(i=>i<uv.count)
     }
   })
   assert.deepEqual(evidence.groups,[5,5,5])
   assert.ok(evidence.hit&&evidence.miss&&evidence.valid&&evidence.finite)
   assert.ok(evidence.triangles<18000)
   await page.mouse.click(630,375)
   await page.waitForFunction(()=>snapshot().state.views[0].at.piece.water===1&&plates.left.wet)
   await choose('dance')
   assert.equal((await piece()).water,1)
   await choose('side')
   await choose('top')
   assert.ok(await page.evaluate(()=>realm.hearth.model.pick(realm.vision.camera,.5,.5).water))
   const top=await piece()
   await page.mouse.move(620,380);await page.mouse.down()
   await page.mouse.move(834,259,{steps:8});await page.mouse.up()
   await page.mouse.wheel(0,-112)
   await page.waitForFunction(()=>{
     const p=snapshot().state.views[0].at.piece
     return Math.abs(p.spin-214/1260*2*Math.PI)<.001&&p.tip<1.23&&p.scale<.455
   })
   assert.notEqual(top.tip,(await piece()).tip)
   await button('fold').tap()
   await page.waitForFunction(()=>snapshot().state.views.length===2)
   await page.evaluate(()=>active.go('bowl'))
   await page.waitForFunction(()=>plates.right&&!plates.right.wet&&plates.left.wet)
   const before=await piece()
   await page.mouse.move(960,380);await page.mouse.down()
   await page.mouse.move(813,410,{steps:9});await page.mouse.up()
   await page.waitForFunction(()=>Math.abs(snapshot().state.views[1].at.piece?.spin+147/630*2*Math.PI)<.002)
   const link=await page.evaluate(()=>ShanWaymark.encode(snapshot().state))
   const saved=await piece(1)
   assert.equal((await piece()).water,1)
   assert.ok(Math.abs((await piece()).spin-before.spin)<.015)
   await page.goto('about:blank')
   await open(link)
   await page.waitForFunction(()=>plates.left?.wet&&plates.right&&!plates.right.wet)
   const pair=await page.evaluate(()=>plates)
   assert.ok(Math.abs(pair.left.angle-pair.right.angle)>2)
   assert.ok(Math.abs((await piece(1)).spin-saved.spin)<.02)
   assert.equal((await piece(1)).water,0)

   await page.goto('about:blank')
   await page.setViewportSize({width:390,height:844})
   await open('#shan/pots')
   await fromMat()
   await page.touchscreen.tap(195,412)
   await page.waitForFunction(()=>plates.left.wet&&snapshot().state.views[0].at.piece.water===1)
   const client=await page.context().newCDPSession(page)
   const touch=(type,x,gap)=>client.send('Input.dispatchTouchEvent',{
     type,touchPoints:gap==null?[]:(gap?[-1,1]:[0]).map((s,i)=>({id:3+i,x:x+s*gap,y:407}))
   })
   await touch('touchStart',151,0)
   for(let i=0;i<=7;i++)await touch('touchMove',151+i*13,0)
   await touch('touchEnd')
   await touch('touchStart',195,27)
   for(let i=0;i<8;i++)await touch('touchMove',195,27+6*i)
   await touch('touchEnd')
   await page.waitForFunction(()=>{
     const p=snapshot().state.views[0].at.piece
     return p.spin>1.27&&p.scale<.34
   })
   await page.touchscreen.tap(195,407)
   await page.waitForFunction(()=>!plates.left.wet&&snapshot().state.views[0].at.piece.water===0)
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>snapshot().state.views[0].chosen==='pots'&&!snapshot().state.views[0].at.piece)
   // The close walk arcs over the jars. A correct resting view alone would
   // not catch the bowl vanishing below the screen halfway to the mat.
   await page.goto('about:blank')
   await page.emulateMedia({reducedMotion:'no-preference'})
   await page.setViewportSize({width:1200,height:750})
   await open('#shan/pots')
   await button('spot:bowl').click()
   await page.waitForFunction(()=>snapshot().state.views[0].at.grasp===1)
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>!snapshot().state.views[0].at.piece)
   const route=await page.evaluate(()=>approach)
   assert.ok(route.length>2&&route.every(q=>q.visible&&q.depth>.35))
   assert.deepEqual(errors,[])
   console.log('Dance bowl passed. Three groups of five, physical picking, reflection, four views, touch, pinch, independent leaves and reloaded link.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
