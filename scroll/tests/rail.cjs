// Run against serve.py. Observe the real camera and meshes, including two
// successive renders of the same train in different halves of a fold.
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
// The camera probe below intercepts the individual world module.
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1'
;(async()=>{
  const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  try{
    const page=await browser.newPage({viewport:{width:1280,height:780},reducedMotion:'reduce',hasTouch:true})
    const errors=[]
    page.setDefaultTimeout(15000)
    page.on('pageerror',e=>errors.push(e.stack))
    page.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,250))})
    await page.route('**/expanse/world.js',async route=>{
      const response=await route.fetch()
      await route.fulfill({response,body:(await response.text())+`
        ;window.ShanWorld=(create=>canvas=>{
          const w=window.realm=create(canvas),draw=w.render
          window.zone=w.zones.find(a=>a.name==='新桥')
          window.frames=[]
          w.render=(t,dt,view,options)=>{
            draw(t,dt,view,options)
            const train=zone.root.getObjectByName('东行 · 晨光')
            if(!train||!zone.root.visible)return
            window.train=train
            const eye=w.vision.camera.position
            frames.push({eye:eye.toArray(),left:view.left,span:view.span,t,seat:train.position.x+ShanRail.windowX,
              m:options.ride?.id==='train'?options.ride.m:null,within:train.worldToLocal(eye.clone()).toArray()})
            if(frames.length>480)frames.shift()
          }
          return w
        })(ShanWorld)`})
    })
    const view=()=>page.evaluate(()=>snapshot().state.views[0])
    const click=key=>page.locator('[data-shan="'+key+'"]:visible').first().click()
    const open=async hash=>{
      await page.goto(url+hash)
      await page.waitForFunction(()=>window.frames?.length>1)
    }
    await open('#shan/rail')
    const geometry=await page.evaluate(()=>{
      const foot=ShanFoot(realm),bridge=ShanPlaces.lookup.rail.pin[0]
      // Start on the existing promenade, continue through both joints,
      // then try to walk past the outer rail. Run both directions.
      const walks=[]
      for(const x of [bridge-40,bridge+40]){
        const a={x,z:6,span:3,yaw:Math.PI,pitch:0}
        a.z+=realm.frame(a).reach
        const d=foot.move(a,x,24)
        const across=foot.move(a,bridge,24)
        foot.move(a,bridge,32)
        walks.push([d,across,realm.frame(a).eyeZ,realm.frame(a).eyeY])
      }
      let finite=true
      zone.root.traverse(m=>{
        if(m.isMesh)for(const a of Object.values(m.geometry.attributes))if(!a.array.every(Number.isFinite))finite=false
      })
      let clearance=Infinity
      for(const [m,z] of [[0,17.73],[-1,16.82],[-51.53,18.09],[51.53,18.09]]){
        const outer=ShanPlaces.pose(ShanPlaces.lookup.railUnder.view)
        const seat=ShanPlaces.pose(ShanPlaces.lookup.train.view)
        const ride={id:'train',m}
        ShanMotion.attach(ride,seat,0)
        for(let k=810;k<970;k++){
          const state={...seat}
          ShanRail.transfer(state,outer,seat,k/1000,ride,realm.frame,true)
          const {eyeX,eyeZ}=realm.frame(state)
          clearance=Math.min(clearance,Math.hypot(eyeX-bridge-m,eyeZ-z))
        }
      }
      return {walks,finite,clearance,aligned:zone.root.position.x===bridge}
    })
    assert(geometry.aligned,'The bridge mesh and its address must move together')
    assert(geometry.finite)
    assert(geometry.clearance>.23)
    for(const [distance,across,end,eye] of geometry.walks){
      assert(Math.abs(distance-18)<.01&&Math.abs(across-40)<.01&&end>25.66&&end<26.15,JSON.stringify(geometry))
      assert(Math.abs(eye-3.419)<.001)
    }
    await click('spot:railWalk')
    await click('spot:railUnder')
    assert.equal((await view()).chosen,'railUnder')
    await click('spot:train')
    await page.waitForFunction(()=>frames.at(-1).m!=null)
    const cabin=await page.evaluate(()=>{
      const ray=new THREE.Raycaster(),eye=realm.vision.camera.position
      const apertures=[1,-1].map(s=>{
        ray.set(eye,new THREE.Vector3(0,0,s))
        return [...new Set(ray.intersectObject(train,true).map(h=>h.object.name))]
      })
      return {apertures,at:frames.at(-1),start:ShanRail.ride.start,end:ShanRail.ride.end,origin:ShanRail.windowX}
    })
    for(const layers of cabin.apertures)assert.deepEqual(layers,['双层窗 · 淡青玻璃'])
    function aboard(frame){
      assert(Math.abs(frame.seat-frame.m)<.0001)
      assert(Math.hypot(frame.within[0]-cabin.origin,frame.within[1]-2.48,frame.within[2]-.59)<.002,
        JSON.stringify(frame))
    }
    aboard(cabin.at)
    assert(cabin.at.m>=-135&&cabin.at.m<cabin.end)
    await click('boat')
    await page.waitForFunction(m=>frames.at(-1).m>m+2,cabin.at.m)
    const first=await view()
    await page.mouse.move(702,360);await page.mouse.down()
    await page.mouse.move(465,385,{steps:8});await page.mouse.up()
    await page.waitForFunction(y=>Math.abs(snapshot().state.views[0].at.yaw-y)>.37,first.at.yaw)
    await click('boat')
    await page.waitForTimeout(350)
    const stopped=await view()
    assert(stopped.ride.still&&stopped.ride.m>first.ride.m)
    aboard(await page.evaluate(()=>frames.at(-1)))
    await click('fold')
    await page.waitForFunction(()=>snapshot().state.views[1]?.ride?.id==='barge')
    assert.equal((await view()).ride.m,stopped.ride.m)
    await page.evaluate(()=>active.go('train'))
    await page.waitForFunction(()=>frames.at(-1).left>0&&frames.at(-1).m!=null)
    const folded=await page.evaluate(()=>frames.slice(-2))
    assert.equal(folded[0].m,stopped.ride.m)
    assert.equal(folded[1].m,cabin.start)
    folded.forEach(aboard)
    const mark=await page.evaluate(()=>ShanWaymark.encode(snapshot().state))
    await page.goto('about:blank');await open(mark)
    assert(Math.abs((await view()).ride.m-stopped.ride.m)<.00001)
    assert.equal(await page.evaluate(()=>snapshot().state.views[1].ride.id),'train')

    // Touch in a narrow crop, then return to the exact prior river view.
    await page.setViewportSize({width:390,height:844})
    await page.goto('about:blank');await open('#shan/railUnder')
    const back=await view()
    await page.evaluate(()=>active.go('train'))
    await page.waitForFunction(()=>frames.at(-1).m!=null)
    const mobileStart=(await view()).ride.m
    await page.touchscreen.tap(216,271)
    await page.waitForFunction(m=>frames.at(-1).m>m+.5,mobileStart)
    aboard(await page.evaluate(()=>frames.at(-1)))
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>snapshot().state.views[0].chosen==='railUnder')
    assert.deepEqual((await view()).at,back.at)
    console.log('Walking, both open windows, turning, pausing, independent folds, deep links, touch and return passed.')

    // Follow actual moving triangles from the overview, without stepping
    // the clock by hand or setting the observer inside the coach.
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.setViewportSize({width:1200,height:730})
    await page.goto('about:blank');await open('#shan/rail')
    const roof=await page.evaluate(()=>{
      for(const d of [28,24,32,37,20,17,13]){
        const p=realm.project(zone.root.position.x+train.position.x-d,16.57,14.486)
        if(!p.visible||p.u<.09||p.u>.91)continue
        const x=p.u*innerWidth,y=p.v*innerHeight
        if(document.elementFromPoint(x,y).closest('button'))continue
        if(realm.pick(p.u*2-1,1-p.v*2)?.access==='train')return [x,y]
      }
    })
    assert(roof,'The train roof was not pickable')
    await page.mouse.click(...roof)
    await page.waitForFunction(()=>snapshot().state.views[0].ride?.id==='train')
    await page.waitForFunction(()=>frames.at(-1).m!=null&&frames.at(-1).span<2.301)
    await page.waitForTimeout(500)
    const path=await page.evaluate(()=>frames.filter(f=>f.m!=null))
    aboard(path.at(-1))
    assert(path.some(f=>f.eye[2]>16.18&&f.eye[2]<20.4&&Math.abs(f.eye[1]-15.18)<.01))
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>frames.at(-1).m==null&&frames.at(-1).span>=63.99)
    assert.equal((await view()).chosen,'rail')
    assert.deepEqual(errors,[])
    console.log('Boarded by raycasting the moving train, travelled through its window and returned to the bridge.')
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
