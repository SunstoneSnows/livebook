// Local server on 8763. Examine only the actual rendered instrument geometry
// and AudioBuffers, not hard-coded screen positions or a second UI keyboard.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
async function check(engine,width,height,touch){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce',deviceScaleFactor:touch?2:1})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.stack))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,256))})
  p.setDefaultTimeout(7200)
  await p.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start
    window.tones=[]
    AudioBufferSourceNode.prototype.start=function(...args){
     const a=this.buffer
     if(a&&a.numberOfChannels===1&&!this.loop&&a.duration>1.41&&a.duration<6){
       let rms=0
       for(const x of a.getChannelData(0).subarray(0,9300))rms+=x*x
       if(rms>1)tones.push(rms)
     }
     return start.apply(this,args)
    }
  })
  await p.route('**/expanse/shan.js',async r=>{
    const res=await r.fetch()
    await r.fulfill({response:res,body:(await res.text()).replaceAll('world=ShanWorld(','world=window.realm=ShanWorld(')})
  })
  const click=async id=>{
    const button=p.locator('[data-shan="'+id+'"]:visible').first()
    if(touch)await button.tap()
    else await button.click()
    await p.waitForTimeout(162)
  }
  const heard=()=>p.evaluate(()=>tones.length)
  const status=()=>p.locator('.wire-status').textContent()
  for(const [place,name,inside,count] of [['player','浔阳','playPipa',4],['pine','松下听琴','playQin',7],['boPlayer','石上知音','playBoya',7]]){
    await p.goto((process.env.ASTRA_URL||'http://127.0.0.1:8763/?source=1')+'#shan/'+place)
    await p.waitForSelector('.shan .mountains')
    await click('spot:'+inside)
    await p.waitForSelector('.wire-modes:visible')
    await p.waitForTimeout(550)
    const pt=async(i,u=.785)=>p.evaluate(([name,i,u])=>{
      const zone=realm.zones.find(z=>z.name===name)
      const [a,b]=zone.model.strings[i]
      const [x,y,z]=a.map((t,j)=>t+(b[j]-t)*u)
      const pt=realm.project(x+zone.x,y+zone.y,z+zone.z)
      return [pt.u*innerWidth,pt.v*innerHeight]
    },[name,i,u])
    const hit=async (i,u)=>{
      const pos=await pt(i,u)
      assert(pos[0]>=0&&pos[1]>=0&&pos[0]<=width&&pos[1]<=height,'invisible wire '+name+' '+pos)
      if(touch)await p.touchscreen.tap(...pos)
      else await p.mouse.click(...pos)
    }
    const mark=await heard()
    for(let i=0;i<count;i++){
      await hit(i)
      const caption=await status()
      assert(caption.startsWith((count===4?'缠老中子':'一二三四五六七')[i]+'弦'),name+' '+i+' '+caption)
    }
    assert.equal(await heard(),mark+count,'every string sounded exactly once')
    await click('finger:stop')
    await hit(0,.249)
    const stopped=await status()
    if(count===4){
      assert.match(stopped,/缠弦.*第五相.*D3.*146.8 Hz/)
      if(width>=460)assert(stopped.includes('升五个半音'),stopped)
    }else assert(stopped.includes('按音'),stopped)
    if(count===7){
      await click('finger:harmonic')
      await hit(4,.5);assert.match(await status(),/七徽泛音.*220.0 Hz/)
      await hit(4,.2);assert.match(await status(),/十一徽泛音.*≈C♯5.*550.0 Hz/)
    }else{
      for(const [i,last,frets,hz] of [[0,21,'十五',370],[1,24,'十八',587.3],[2,31,'二十五',987.8],[3,31,'二十五',1318.5]]){
        await hit(i,1-2**(-last/12))
        const lastNote=await status()
        assert(lastNote.includes('第'+frets+'品')&&lastNote.includes(hz.toFixed(1)+' Hz'),lastNote)
      }
      const prior=await heard()
      await hit(0,.8)
      assert.match(await status(),/缠弦到第十五品为止/)
      assert.equal(await heard(),prior,'an unavailable fret sounded')
      await click('finger:roll')
      const start=await heard()
      await p.mouse.move(...await pt(2))
      await p.mouse.down()
      await p.waitForTimeout(780)
      await p.mouse.up()
      const end=await heard()
      assert(end>=start+3,'held roll')
      await p.waitForTimeout(300)
      assert.equal(await heard(),end,'roll stopped on release')
    }
    await click('finger:open')
    await click('closer')
    await hit(1,.82)
    assert((await status()).startsWith(count===4?'老弦':'二弦'))
    for(let n=1;n<=count;n++){
      await p.keyboard.press(String(n))
      const label=await status()
      assert(label.startsWith((count===4?'子中老缠':'一二三四五六七')[n-1]+'弦'))
      assert(label.includes('合成'))
    }
    await click('sample');await p.waitForTimeout(200)
    assert.equal(await p.locator('[data-shan=sample]').textContent(),'停奏')
    await click('sample')
    await click('release')
    await p.waitForFunction(place=>snapshot().state.views[0].chosen===place,place)
    await p.waitForSelector('.shan-fret',{state:'detached'})
    await p.waitForTimeout(320)
    const end=await heard()
    await p.waitForTimeout(430)
    assert.equal(await heard(),end,'orphaned demo')
    console.log(engine.name(),width,height,name,end,'rendered sounds')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
;(async()=>{
 const list=[[chromium,1350,807,false],[chromium,390,844,true],[webkit,390,844,true]]
 for(const params of list)if(!process.env.ONLY||params[0].name()===process.env.ONLY)await check(...params)
})().catch(e=>{console.error(e);process.exitCode=1})
