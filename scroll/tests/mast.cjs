// Browser integration against scroll/serve.py. Read the moving mesh and
// camera directly, without installing any hooks in the public app.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'

function observe(build){
  return canvas=>{
    const world=build(canvas),port=world.zones.find(z=>z.name==='汴京'),render=world.render
    window.logMast=[]
    world.render=(t,dt,v,o)=>{
      render(t,dt,v,o)
      if(!port.root.visible||o.ride?.id!=='barge')return
      const mast=port.root.getObjectByName('桅木枢轴')
      const tie=port.root.getObjectByName('桅索上的缠线')
      const camera=world.vision.camera
      if(!mast||!tie)throw Error('The line and its binding must be aboard')
      const p=tie.getWorldPosition(tie.position.clone()).project(camera)
      const x=(v.left+(p.x+1)*v.width*.5)*innerWidth/canvas.width
      const y=innerHeight-(v.bottom+(p.y+1)*v.height*.5)*innerHeight/canvas.height
      const k=1-2*mast.rotation.x/Math.PI
      logMast.push({t,x,y,k,m:o.ride.m,yaw:v.yaw,pitch:v.pitch,still:o.ride.still,atBow:v.span<3.1,split:v.split})
      if(logMast.length>3600)logMast.shift()
    }
    return world
  }
}

async function run(b,phone,passage=false){
  const viewport=phone?{width:390,height:844}:{width:1080,height:662}
  const p=await b.newPage({viewport,hasTouch:phone,reducedMotion:'reduce'})
  const errors=[],id=b.browserType().name()+' '+viewport.width
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>errors.push(e.stack))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,240))})
  await p.route('**/expanse/world.js',async r=>{
    const response=await r.fetch()
    await r.fulfill({response,body:await response.text()+';window.ShanWorld=('+observe+')(ShanWorld)'})
  })
  const current=()=>p.evaluate(()=>logMast.findLast(r=>r.atBow))
  const fold=()=>p.locator('[data-shan=fold]:visible').first().click()
  const ready=()=>p.waitForFunction(()=>window.logMast?.length>=2)
  const mobile=phone&&b.browserType().name()==='chromium'
  const cdp=mobile?await p.context().newCDPSession(p):null
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x,y}]})
  async function draw(dy,dx=0){
    const {x,y}=await current()
    assert(x>0&&x<viewport.width&&y>0&&y<viewport.height,id+' binding out of frame '+[x,y])
    if(mobile)await touch('touchStart',x,y)
    else {await p.mouse.move(x,y);await p.mouse.down()}
    for(let j=1;j<=8;j++){
      const a=x+dx*j/8,b=y+dy*j/8
      if(mobile)await touch('touchMove',a,b)
      else await p.mouse.move(a,b)
    }
  }
  const drop=()=>mobile?touch('touchEnd'):p.mouse.up()
  const span=Math.min(253,viewport.height*.33)
  try{
    await p.goto(base+'#shan/barge')
    await ready()
    const start=await current()
    assert.equal(start.k,1)
    await draw(span*.38)
    await p.waitForFunction(()=>logMast.at(-1).k<.64)
    await drop()
    await p.waitForTimeout(440)
    const half=await current()
    assert(half.k>.595&&half.k<.645&&half.still,id+' early release '+JSON.stringify(half))
    assert.equal(start.yaw,half.yaw)
    assert.equal(start.pitch,half.pitch)
    // The crew and rigging remain in the same position when seen from the
    // second leaf. Use the real moving rope again, with the new projection.
    await fold()
    await p.waitForFunction(()=>logMast.at(-1).split&&!logMast.at(-1).atBow)
    const pair=await p.evaluate(()=>logMast.slice(-2))
    assert.equal(pair[0].t,pair[1].t)
    assert.equal(pair[0].m,pair[1].m)
    assert.equal(pair[0].k,pair[1].k)
    assert(Math.abs(pair[0].k-half.k)<.025)
    await draw(-Math.min(253,viewport.height*(phone?.5:1)*.33)*.35)
    await p.waitForFunction(()=>logMast.at(-1).k>.94)
    await drop()
    await fold()
    await p.waitForFunction(()=>!logMast.at(-1).split)
    // A sweep on a line should still turn the observer's head.
    await draw(0,75)
    await drop()
    await p.waitForFunction(y=>Math.abs(logMast.at(-1).yaw-y)>.08,start.yaw)
    if(passage){
      await p.reload();await ready()
      await p.locator('[data-shan=boat]:visible').first().click()
      await p.waitForFunction(()=>logMast.at(-1).m<18)
      const auto=await current()
      assert(Math.abs(auto.k-(auto.m-8)/11)<.001,id+' automatic lowering changed')
      // Pull all the way up and hold. The crew can still clear the bridge,
      // and the vessel must not stop while the spar comes down.
      await draw(-span*.72)
      await p.waitForFunction(()=>logMast.at(-1).k>.98)
      await p.waitForFunction(()=>logMast.at(-1).m<5,null,{timeout:27000})
      await drop()
      await p.waitForFunction(()=>logMast.at(-1).m< -17,null,{timeout:35000})
      const frames=await p.evaluate(()=>logMast)
      assert(frames.some(q=>Math.abs(q.m)<.1)&&frames.at(-1).k>.55)
      for(const [j,q] of frames.entries()){
        if(q.m<=8&&q.m>=-10)assert.equal(q.k,0,id+' clearance '+JSON.stringify(q))
        if(j>0)assert(Math.abs(q.k-frames[j-1].k)<=1.18*(q.t-frames[j-1].t)+.003,id+' discontinuity')
      }
    }
    assert.deepEqual(errors,[])
    console.log(id,mobile?'touch':'pointer','lowered and raised without moving camera, horizontal turn',passage?'and continuous bridge clearance':'')
  }finally{await p.close()}
}

;(async()=>{
  const c=await chromium.launch({args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  try{
    await run(c,true)
    await run(c,false,true)
  }finally{await c.close()}
  if(process.env.WEBKIT_PATH){
    const w=await webkit.launch({executablePath:process.env.WEBKIT_PATH})
    try{await run(w,true)}finally{await w.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1})
