// node scroll/tests/printshop.cjs
// Add --live for pointer, print registration and camera checks in the
// handscroll served at ASTRA_URL. Add --webkit to use WebKit there.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm'),path=require('node:path'),fs=require('node:fs')
const source=fs.readFileSync(path.join(__dirname,'../src/expanse/printshop.js'),'utf8')
const env=vm.createContext({window:{}})
vm.runInContext(source,env,{filename:'expanse/printshop.js'})
const {ShanPrint}=env.window
const a='千山鸟飞绝万径人踪灭',b='孤舟蓑笠翁独钓寒江雪'
const m=ShanPrint.form(),status=m.status
function inventory(){
  const s=status()
  assert.equal(s.plate.length,10);assert.equal(s.reserve.length,10)
  assert.deepEqual([...(s.plate+s.reserve)].sort(),[...(a+b)].sort())
}
function doPress(key){assert(m.press(key),key+' refused')}
function finish(){m.advance(8);assert.equal(status().busy,false);inventory()}
assert.equal(status().plate,a)
assert.equal(status().phase,'dry')
assert(!m.press('type:20')&&!m.press('type:-1')&&!m.press('any'))
assert(!m.press('compare'))
doPress('type:0')
assert.equal(status().letter,'千')
doPress('cancel')
assert.equal(status().selected,-1)
doPress('ink')
assert(m.guide('ink',.52));assert(m.guide('ink',null))
assert.equal(status().phase,'dry')
for(const [key,phase] of [['ink','inked'],['paper','laid'],['rub','rubbed'],['lift','dry']]){
  doPress(key)
  m.advance(.16)
  assert(status().busy&&status().action===key)
  assert(!m.press('type:4')&&!m.press('print'))
  finish()
  assert.equal(status().phase,phase)
  assert.equal(status().count,key==='lift'?1:0)
  if(phase==='laid'||phase==='rubbed')assert(!m.press('type:4'))
}
assert.equal(status().printed,a)
doPress('ink');finish()
doPress('type:0');doPress('type:10');finish()
assert.equal(status().phase,'dry')
assert.equal(status().plate,'孤'+a.slice(1))
assert.equal(status().reserve,'千'+b.slice(1))
assert.equal(status().printed,a,'Moving type changed an old impression')
doPress('print');finish()
assert.equal(status().count,2)
assert.equal(status().previous,a)
assert.equal(status().printed,'孤'+a.slice(1))
doPress('compare');assert(status().comparing)
doPress('compare');assert(!status().comparing)
doPress('couplet');finish()
assert.equal(status().plate,a)
doPress('couplet');finish()
assert.equal(status().plate,b)
doPress('print');m.advance(3.25)
assert.equal(status().action,'lift')
doPress('reset');finish()
assert.equal(status().printed,'')
assert.equal(status().plate,a)
for(let i=0;i<20;i++){
  doPress('type:'+i);doPress('type:'+((i+7)%20));finish()
}
doPress('couplet');finish();assert.equal(status().plate,a)
console.log('Type inventory, transfer, cancellation, replacement and reprinting passed')

async function live(){
  const kit=process.argv.includes('--webkit')
  const {chromium,webkit}=require('playwright')
  const browser=await (kit?webkit:chromium).launch(kit?
    (process.env.ASTRA_WEBKIT?{executablePath:process.env.ASTRA_WEBKIT}:{}):
    {args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  try{
    const page=await browser.newPage({hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.stack))
    page.on('console',m=>{if(m.type()==='error'||/shader error|GL_INVALID/i.test(m.text()))errors.push(m.text().slice(0,500))})
    page.setDefaultTimeout(16000)
    await page.route('**/expanse/world.js',async r=>{
      const response=await r.fetch()
      await r.fulfill({response,body:await response.text()+
        ';window.ShanWorld=(make=>canvas=>window.realm=make(canvas))(ShanWorld)'})
    })
    await page.goto((process.env.ASTRA_URL||'http://127.0.0.1:8763/')+'#shan/press')
    await page.waitForFunction(()=>window.realm?.shop?.model&&document.querySelector('.imprinting'))
    const read=()=>page.evaluate(()=>realm.shop.model.status())
    const finished=()=>page.waitForFunction(()=>!realm.shop.model.status().busy)
    const imagePoint=([x,z])=>page.evaluate(([x,z])=>{
      const p=realm.project(382.263-x,2.145,30.64-z)
      if(!p.visible)throw Error('Outside table '+[x,z])
      return [innerWidth*p.u,innerHeight*p.v]
    },[x,z])
    const drag=async(points,query)=>{
      await page.mouse.move(...await imagePoint(points[0]))
      await page.mouse.down()
      for(const p of points.slice(1))await page.mouse.move(...await imagePoint(p),{steps:5})
      if(query)await query()
      await page.mouse.up()
      await finished()
    }
    const choose=async key=>{
      await page.locator('[data-shan="press:'+key+'"]:visible').first().click()
      await finished()
    }
    const check=async()=>{
      const info=await page.evaluate(()=>{
        const root=realm.shop.root,sorts=[]
        let triangles=0,calls=0
        root.traverseVisible(o=>{
          if(!o.isMesh)return
          const g=o.geometry
          if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Invalid transform '+o.name)
          for(const attr of Object.values(g.attributes)){
            if(!attr.array.every(Number.isFinite))throw Error('Invalid attribute '+o.name)
          }
          if(!g.index.array.every(i=>i<g.attributes.position.count))throw Error('Invalid index '+o.name)
          if(o.userData.glyph)sorts.push(o.userData.glyph)
          triangles+=g.index.count/3;calls++
        })
        const points=[]
        for(let i=0;i<20;i++){
          const s=i<10?.094:.106
          const x=(i<10?0:.308)+s*(Math.floor(i%10/5)-.5),z=s*(i%5-2)
          const {u,v}=realm.project(382.263-x,2.145,30.64-z)
          const hit=realm.shop.model.hit(realm.vision.camera,u,v)
          if(hit!=='type:'+i||!(u>0&&u<1&&v>0&&v<1))throw Error('Missed sort '+i)
          points.push([u*innerWidth,v*innerHeight])
        }
        const pitch=Math.min(...points.slice(0,4).map(([x,y],i)=>Math.hypot(x-points[i+1][0],y-points[i+1][1])))
        return {triangles,calls,pitch,sorts}
      })
      assert.deepEqual(info.sorts.sort(),[...(a+b)].sort())
      assert(info.triangles<150000&&info.calls<50)
      assert(info.pitch>26,'Tightly packed mobile type '+info.pitch)
      return info
    }
    const sheet=()=>page.evaluate(()=>realm.shop.model.sheet())
    assert.equal(await sheet(),null)
    const phone=await check()
    const first=[-.047,-.188],spare=[.255,-.212]
    await page.touchscreen.tap(...await imagePoint(first))
    assert.equal((await read()).letter,'千')
    await page.touchscreen.tap(...await imagePoint(first))
    assert.equal((await read()).selected,-1)
    // Move the actual brush over both columns, fold the sheet across the
    // plate, rub and pause halfway through the turn to check arc length.
    await drag([[.219,.389],[0,.187],[0,-.212]],async()=>assert.equal((await read()).action,'ink'))
    assert.equal((await read()).phase,'inked')
    await drag([[-.286,0],[.028,0]])
    assert.equal((await read()).phase,'laid')
    await drag([[-.226,.389],[-.041,.152],[-.041,-.154],[.041,-.154],[.041,.163]])
    assert.equal((await read()).phase,'rubbed')
    await drag([[.065,.025],[-.076,.025]],async()=>{
      const bend=await page.evaluate(()=>{
        const g=realm.shop.root.getObjectByName('揭纸 · 墨迹').geometry
        const p=g.attributes.position,uv=g.attributes.uv
        let length=0
        for(let i=1;i<p.count&&uv.getY(i)===uv.getY(0);i++){
          length+=Math.hypot(p.getX(i)-p.getX(i-1),p.getY(i)-p.getY(i-1),p.getZ(i)-p.getZ(i-1))
        }
        g.computeBoundingBox()
        return {length,h:g.boundingBox.max.y-g.boundingBox.min.y}
      })
      assert(Math.abs(bend.length-.282)<.003&&bend.h>.132,JSON.stringify(bend))
    })
    assert.equal((await read()).printed,a)
    const corners=await sheet()
    assert.equal(corners.length,4)
    assert(corners[0][0]>corners[1][0]&&corners[0][2]>corners[3][2])
    assert(Math.abs(corners[0][0]-corners[1][0]-.282)<.0001)
    assert(Math.abs(corners[0][2]-corners[3][2]-.568)<.0001)
    // Sample the ink at the reflected centres of the actual raised runs.
    // A sign error in either the cut face or the paper UVs fails this check.
    const coverage=await page.evaluate(()=>{
      const root=realm.shop.root
      const paper=root.getObjectByName('揭纸 · 墨迹').material.map.image
      const ctx=paper.getContext('2d'),w=paper.width,h=paper.height
      const image=ctx.getImageData(0,0,w,h).data
      let dark=0,all=0
      root.traverseVisible(mesh=>{
        if(!mesh.userData.glyph||mesh.position.x>.1)return
        const p=mesh.geometry.attributes.position
        for(let i=0;i<p.count;i+=4){
          if([0,1,2,3].some(j=>p.getY(i+j)<.058))continue
          const x=mesh.position.x+(p.getX(i)+p.getX(i+2))*.5
          const z=mesh.position.z+(p.getZ(i)+p.getZ(i+2))*.5
          const u=Math.floor((.5-x/.282)*w),v=Math.floor((.5+z/.568)*h)
          all++
          dark+=image[(v*w+u)*4]<152
        }
      })
      return {all,dark}
    })
    assert(coverage.all>180&&coverage.dark/coverage.all>.84,JSON.stringify(coverage))
    await drag([first,spare])
    assert.equal((await read()).plate,'孤'+a.slice(1))
    await choose('print')
    assert.equal((await read()).previous,a)
    await choose('compare')
    assert((await read()).comparing)
    await page.waitForFunction(left=>realm.shop.model.sheet()[0][0]<left-.28,corners[0][0])
    await choose('compare')
    const stable=await read()
    await page.evaluate(()=>reveal({type:'shan',state:{focus:'lane'}}))
    await page.waitForTimeout(420)
    await page.evaluate(()=>reveal({type:'shan',state:{focus:'press'}}))
    await page.waitForFunction(()=>document.querySelector('.imprinting'))
    assert.deepEqual(await read(),stable)
    await page.setViewportSize({width:1160,height:720})
    await page.waitForTimeout(390)
    const desktop=await check()
    const pinch=await page.evaluate(()=>{
      const model=realm.shop.model,camera=realm.vision.camera.clone()
      const s={},W=innerWidth,H=innerHeight,p=new THREE.Vector3(382.31,2.145,30.828)
      const anchor=()=>p.clone().project(camera)
      const before=anchor()
      model.pan(s,0,0,W,H,2.43,(before.x+1)/2,(1-before.y)/2)
      model.lens(s,camera,W,H)
      const after=anchor()
      model.pan(s,26,15,W,H,1,(after.x+1)/2+26/W,(1-after.y)/2+15/H)
      model.lens(s,camera,W,H)
      const moved=anchor()
      return {drift:Math.hypot(before.x-after.x,before.y-after.y),dx:(moved.x-after.x)*W/2,dy:(after.y-moved.y)*H/2}
    })
    assert(pinch.drift<.00005&&Math.abs(pinch.dx-26)<.0001&&Math.abs(pinch.dy-15)<.0001,JSON.stringify(pinch))
    assert.deepEqual(errors,[])
    console.log(kit?'WebKit':'Chromium','passed',{mobilePitch:phone.pitch,triangles:desktop.triangles,calls:desktop.calls,coverage})
  }finally{await browser.close()}
}
if(process.argv.includes('--live'))live().catch(e=>{console.error(e);process.exitCode=1})

