// Run against serve.py. Observe the actual planes, rays and positions in
// Chromium; the camera, gestures and simulation clock are left untouched.
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
;(async()=>{
 const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const page=await browser.newPage({hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.stack))
   page.setDefaultTimeout(11000)
   await page.route('**/expanse/boarding.js',async r=>{
     const source=await r.fetch()
     await r.fulfill({response:source,body:await source.text()+`
       ;window.ShanBoarding=(create=>world=>{
         window.realm=world
         const b=window.passenger=create(world),sync=b.sync
         b.sync=(p,t)=>{window.pane=p;window.clock=t;sync(p,t)}
         window.fleet=[...world.vessels.fleet,...world.decor.fleet]
         window.spot=(i,h=.7)=>{
           const {root}=fleet[i],pos=root.position
           const {u,v}=realm.project(pos.x,pos.y+h*root.scale.y,pos.z)
           return [u*innerWidth,v*innerHeight]
         }
         window.detect=([x,y])=>b.pick(pane,x/innerWidth,y/innerHeight,clock,pane.width/innerWidth)
         return b
       })(ShanBoarding)`})
   })
   const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   const at=()=>page.evaluate(()=>snapshot().state.views[0].at)
   const touch=async key=>{await page.locator('[data-shan="'+key+'"]:visible').first().tap();await frame()}
   const spot=(i,h)=>page.evaluate(([i,h])=>window.spot(i,h),[i,h])
   const tap=async(i,h)=>{await page.touchscreen.tap(...await spot(i,h));await frame()}
   const open=async hash=>{
     await page.goto(url+hash);await page.waitForFunction(()=>window.pane&&realm.canvas.width>1);await frame()
   }
   await open('#shan/all')
   const distant=()=>page.evaluate(()=>{
     let draws=0,actors=0
     for(const boat of fleet)boat.root.traverseVisible(o=>{
       if(o.isSkinnedMesh)actors++
       if(o.isMesh&&boat===fleet[6])draws++
     })
     return {draws,actors}
   })
   const far=await distant()
   assert.equal(far.actors,0)
   assert.equal(far.draws,3,'Far sail, wake and reflection only')
   const client=await page.context().newCDPSession(page)
   const [x,y]=await spot(6)
   const pinch=(type,gap)=>client.send('Input.dispatchTouchEvent',{
     type,touchPoints:gap?[-1,1].map((s,i)=>({x:x+s*gap,y,id:i+2})):[]
   })
   for(let n=0;n<4;n++){
     await pinch('touchStart',16)
     for(let i=0;i<12;i++)await pinch('touchMove',22+i*9)
     await pinch('touchEnd',0);await frame()
   }
   await page.waitForFunction(()=>pane.at.craft===6&&pane.at.onDeck===1)
   const line=()=>page.evaluate(()=>{
     const deck=fleet[6].hull.getObjectByName('舟上人家')
     const lead=deck.getObjectByName('收帆的舟子'),rope=deck.getObjectByName('帆索')
     const bones=lead.children[0].skeleton.bones
     const segment=new THREE.Matrix4()
     rope.getMatrixAt(1,segment)
     const error=[14,8].map((i,j)=>{
       const palm=bones[i].localToWorld(new THREE.Vector3(0,-.071,.008))
       return rope.localToWorld(new THREE.Vector3(0,j-.5,0).applyMatrix4(segment)).distanceTo(palm)
     })
     const face=bones[2].getWorldPosition(new THREE.Vector3())
     const point=realm.project(face.x,face.y,face.z)
     return {error,hit:detect([point.u*innerWidth,point.v*innerHeight]),
       grip:deck.worldToLocal(bones[14].getWorldPosition(new THREE.Vector3())).y}
   })
   const initial=await line()
   assert.equal(initial.hit,6,'The detailed crew is still part of the same vessel')
   assert(initial.error.every(e=>e<.012))
   await page.waitForFunction(y=>{
     const d=fleet[6].hull.getObjectByName('舟上人家')
     const wrist=d.getObjectByName('收帆的舟子').children[0].skeleton.bones[14]
     return Math.abs(d.worldToLocal(wrist.getWorldPosition(new THREE.Vector3())).y-y)>.056
   },initial.grip)
   assert((await line()).error.every(e=>e<.012))
   await touch('wide')
   assert.deepEqual(await distant(),far)
   for(const [width,height] of [[390,844],[844,390],[1240,744]]){
     await page.setViewportSize({width,height});await frame()
     await page.waitForFunction(()=>pane.el.clientWidth===innerWidth&&pane.el.clientHeight===innerHeight)
     const {boats,eras}=await page.evaluate(()=>({
       boats:realm.vessels.fleet.map((_,i)=>detect(spot(i))),
       eras:[...document.querySelectorAll('.shan-dates button')].map(b=>{
         const rect=b.getBoundingClientRect()
         return detect([rect.x+rect.width/2,.524*innerHeight])
       })
     }))
     assert.deepEqual(boats,Array.from({length:11},(_,i)=>i))
     assert.equal(eras.length,9)
     assert(eras.every(i=>i==null),JSON.stringify(eras))
     await tap(6)
     const side=await at()
     assert.equal(side.craft,6)
     assert(side.z>440&&side.span>14&&!side.onDeck)
     await tap(6)
     assert.equal((await at()).onDeck,1)
     await touch('wide')
   }
   // Index zero must also survive a near hit and a change of reference.
   await tap(0);await tap(0,.35)
   assert.equal((await at()).craft,0)
   assert.equal((await at()).onDeck,1)
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>pane.at.craft===0&&!pane.at.onDeck)
   await touch('wide')
   await touch('era:4')
   const river=await page.evaluate(()=>{
     for(let i=realm.vessels.fleet.length;i<fleet.length;i++){
       const a=fleet[i]
       if(!a.root.visible||a.kind!=='sail')continue
       const [x,y]=spot(i)
       if(x>80&&x<innerWidth-80&&y>100&&y<innerHeight-70&&!document.elementFromPoint(x,y).closest('button')&&detect([x,y])===i)return i
     }
   })
   assert(river>=11,'A visible merchant sail in the Tang river')
   await tap(river);await tap(river)
   const before=await at()
   assert.equal(before.craft,river)
   assert.equal(before.onDeck,1)
   await page.mouse.move(700,360);await page.mouse.down()
   await page.mouse.move(571,368,{steps:8});await page.mouse.up()
   await page.waitForTimeout(660)
   const after=await at()
   assert.equal(after.craft,river)
   assert(Math.abs(after.yaw-before.yaw)>.23)
   const local=()=>page.evaluate(()=>{
     const a=pane.at,boat=fleet[a.craft]
     const {eyeX,eyeZ}=realm.frame(a),{x,z,yaw}=boat.course(clock)
     return [(eyeX-x)*Math.cos(yaw)-(eyeZ-z)*Math.sin(yaw),
       (eyeX-x)*Math.sin(yaw)+(eyeZ-z)*Math.cos(yaw)]
   })
   const first=await local()
   await page.waitForTimeout(810)
   const second=await local()
   assert(Math.hypot(first[0]-second[0],first[1]-second[1])<.001)
   const state=await page.evaluate(()=>snapshot().state)
   await touch('fold')
   assert.equal(await page.evaluate(()=>snapshot().state.views[0].at.craft),river)
   await page.evaluate(()=>active.go('barge'));await frame()
   const panes=await page.evaluate(()=>snapshot().state.views)
   assert.equal(panes[0].at.craft,river)
   assert.equal(panes[1].ride.id,'barge')
   const pair=await page.evaluate(()=>ShanWaymark.encode(snapshot().state))
   await page.goto('about:blank');await open(pair)
   assert.equal((await at()).craft,river)
   assert.equal(await page.evaluate(()=>snapshot().state.views[1].ride.id),'barge')
   const bad=await page.evaluate(()=>{
     const at={...pane.at,craft:100000},p={at,goal:{...at}}
     passenger.restore(p,clock)
     return p.at.craft
   })
   assert.equal(bad,undefined)
   const link=await page.evaluate(s=>ShanWaymark.encode(s),state)
   await page.goto('about:blank');await open(link)
   assert.equal((await at()).craft,river)
   assert.equal((await at()).onDeck,1)
   await touch('wide')
   // The pointer remains where the sail first appeared. Even a small pause
   // between strokes must keep the same subject all the way to the deck.
   await page.mouse.move(...await spot(6))
   for(let i=0;i<15;i++){
     await page.mouse.wheel(0,-174)
     await page.waitForTimeout(i===3?550:84)
   }
   await page.waitForFunction(()=>pane.at.craft===6&&pane.at.onDeck===1)
   for(let i=0;i<9;i++)await page.mouse.wheel(0,183)
   await page.waitForFunction(()=>pane.at.span>40&&pane.at.craft==null&&!pane.at.onDeck)
   assert.deepEqual(errors,[])
   console.log('Boarding passed. 11 vessels, 9 era targets, three screens, pinch, wheel, deck turns, fold and links.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
