// Start the local reader on port 8763, then run node scroll/tests/music.cjs.
// Uses real Chromium media playback. No saved profile, screenshots or audio.
'use strict'
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const origin='http://127.0.0.1:8763/'
const recordings=[
  {id:'lute',source:'pipa',name:'琵琶音色',seconds:11.42,other:'pipa',start:5.2,end:11.4},
  {id:'stream',source:'liushui',name:'流水',seconds:89.2,other:'qin',start:0,end:5.4},
  {id:'sun',source:'yangguan',name:'阳关三叠',seconds:73,other:'west',start:0,end:8.4}
]
const linked='#work/lute?t=5.2&scope=true&rate=2&loop=true&a=5.2&b=11.4'

// Audio() instances are intentionally detached from the DOM. Observe the
// native calls without replacing playback, the device clock or the source.
function observe(){
  window.mediaProbe={players:new Set(),plucks:0}
  const play=HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play=function(...args){
    const result=play.apply(this,args)
    mediaProbe.players.add(this)
    return result
  }
  const start=OscillatorNode.prototype.start
  OscillatorNode.prototype.start=function(...args){
    const result=start.apply(this,args)
    mediaProbe.plucks++
    return result
  }
}

async function check(browser,record,mobile){
  const {id,name,source,seconds,other,start,end}=record
  const page=await browser.newPage({
    viewport:mobile?{width:390,height:740}:{width:1370,height:835},
    hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'
  })
  const fail=[],files=new Set()
  page.setDefaultTimeout(8000)
  page.on('pageerror',e=>fail.push(String(e)))
  page.on('console',m=>{if(m.type()==='error')fail.push(m.text())})
  page.on('response',r=>{
    const path=new URL(r.url()).pathname
    if(r.status()>=400)fail.push(r.status()+' '+path)
    if(r.ok())files.add(path)
  })
  const reader=page.locator('.listen-room')
  const scope=reader.locator('.listen-scope canvas')
  const key=(cmd,host=reader)=>host.locator('[data-listen="'+cmd+'"]')
  const act=(cmd,host)=>key(cmd,host).click()
  const state=()=>page.evaluate(()=>snapshot().state)
  const stopped=()=>page.waitForFunction(()=>!Listening.isPlaying()&&[...mediaProbe.players].every(a=>a.paused))
  const sound=()=>page.evaluate(()=>{
    const audible=[...mediaProbe.players].filter(a=>!a.paused&&!a.muted&&a.volume>0)
    const a=audible[0]
    return {count:audible.length,rate:a?.playbackRate,duration:a?.duration,t:a?.currentTime}
  })
  try{
    await page.addInitScript(observe)
    await page.goto(origin+(id==='lute'?linked:'#work/'+id))
    await reader.waitFor()
    assert.equal(await reader.locator('h2').textContent(),name)
    assert.equal(await page.evaluate(()=>mediaProbe.players.size),0,'unexpected autoplay')
    if(id==='lute'){
      const saved=await state()
      assert.ok(Math.abs(saved.t-start)<.02,'lost playhead in shared link')
      assert.equal(saved.scope,true)
      assert.equal(saved.loop,true)
      assert.equal(saved.rate,2)
      assert.deepEqual(saved.clip,[start,end])
      assert.equal(await key('cue2').getAttribute('aria-pressed'),'true')
      const encoded=await page.evaluate(()=>new URL(placeURL()).hash)
      const query=hash=>Object.fromEntries(new URLSearchParams(hash.split('?')[1]))
      assert.ok(encoded.startsWith('#work/lute?'))
      assert.deepEqual(query(encoded),query(linked))
    }else{
      assert.ok(!await scope.isVisible())
      await act('scope')
      await act('rate')
      await act('rate')
    }
    await scope.waitFor()
    assert.equal(await key('rate').textContent(),'0.5×')
    assert.ok(await scope.evaluate(c=>{
      const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      let count=0
      for(let i=3;i<pixels.length;i+=4)if(pixels[i]>70)count++
      return count>100
    }),'empty onset diagram')
    await stopped()
    if(id==='lute')await act('play')
    else await act('cue0')
    await page.waitForFunction(start=>Listening.isPlaying()&&snapshot().state.t>start+.09,start)
    const now=await sound()
    assert.equal(now.count,1)
    assert.equal(now.rate,.5)
    assert.ok(Math.abs(now.duration-seconds)<.12,'wrong audio duration')
    assert.ok(files.has('/sound/'+source+'.mp3'),'missing MP3 response')
    assert.deepEqual((await state()).clip,[start,end])
    const frame=await scope.evaluate(c=>c.toDataURL())
    await page.waitForFunction(t=>snapshot().state.t>t+.12,now.t)
    assert.notEqual(await scope.evaluate(c=>c.toDataURL()),frame,'static onset diagram')

    // Seek near the right boundary using the player's public range control.
    // A real traversal of the end must rewind to the custom start, not zero.
    await reader.locator('.listen-strip input').evaluate((input,t)=>{
      input.value=t
      input.dispatchEvent(new Event('input',{bubbles:true}))
    },end-.24)
    assert.ok((await state()).t>end-.35,'seek failed')
    await page.waitForFunction(([a,b])=>{
      const t=snapshot().state.t
      return Listening.isPlaying()&&t>=a-.005&&t<a+.8&&t<b
    },[start,end])
    assert.equal((await state()).loop,true)
    await act('play')
    await stopped()
    await act('scope')
    assert.ok(!await scope.isVisible())
    await act('scope')
    await scope.focus()
    const paused=(await state()).t
    await page.keyboard.press('ArrowRight')
    assert.ok((await state()).t>paused,'next onset key did not seek')
    await stopped()
    if(id==='lute'){
      // Tap the first pearl in the selected dense passage. A plain seek
      // elsewhere on the chart would leave a paused track paused.
      const box=await scope.boundingBox()
      const x=box.x+10+(box.width-20)*.071/(mobile?4.7:end-start)
      const y=box.y+box.height*.48
      if(mobile)await page.touchscreen.tap(x,y)
      else await page.mouse.click(x,y)
    }else await act('play')
    await page.waitForFunction(()=>Listening.isPlaying())
    await page.locator('#bar [data-do="links"]').click()
    await page.locator('#drawer [data-do="obj:'+other+'"]').click()
    await page.waitForFunction(id=>snapshot().id===id,other)
    const mini=page.locator('.listen-mini')
    await mini.waitFor()
    assert.equal(await key('return',mini).textContent(),name)
    const before=await sound()
    assert.equal(before.count,1)
    assert.equal(before.rate,.5)
    await page.waitForFunction(t=>[...mediaProbe.players].some(a=>a.currentTime>t+.1&&!a.paused),before.t)
    if(other==='qin'){
      const strings=page.locator('.qin-strings')
      await strings.waitFor()
      const plucks=()=>page.evaluate(()=>mediaProbe.plucks)
      const count=await plucks()
      if(mobile)await strings.tap()
      else await strings.click()
      await stopped()
      assert.ok(await plucks()>count,'plucking did not start synthesis')
      assert.match(await page.locator('.qin-note').textContent(),/弦散音.*Hz/)
      await act('play',mini)
      await page.waitForFunction(()=>Listening.isPlaying())
      await page.locator('[data-mode="harmonic"]').click()
      await page.keyboard.press('1')
      await stopped()
      assert.match(await page.locator('.qin-note').textContent(),/一弦.*泛音.*Hz/)
      await act('play',mini)
    }
    await act('return',mini)
    await reader.waitFor()
    assert.equal((await sound()).count,1)
    assert.equal(await page.evaluate(()=>mediaProbe.players.size),1,'navigation restarted audio on another element')
    assert.ok(await scope.isVisible())
    const resumed=await state()
    assert.ok(resumed.t>before.t&&resumed.t<end)
    assert.deepEqual(resumed.clip,[start,end])
    assert.equal(resumed.rate,2)
    if(id==='lute'){
      // Drawing a new range while paused should not implicitly start it.
      await act('play')
      await stopped()
      await act('clip')
      await act('clip')
      const wave=await reader.locator('.listen-strip').boundingBox()
      const y=wave.y+wave.height/2
      await page.mouse.move(wave.x+wave.width*.2,y)
      await page.mouse.down()
      await page.mouse.move(wave.x+wave.width*.65,y,{steps:6})
      await page.mouse.up()
      const drawn=await state()
      assert.equal(drawn.loop,true)
      assert.ok(Math.abs(drawn.clip[0]/now.duration-.2)<.01)
      assert.ok(Math.abs(drawn.clip[1]/now.duration-.65)<.01)
      assert.ok(Math.abs(drawn.t-drawn.clip[0])<.03)
      await stopped()
      await act('play')
    }
    await page.locator('#bar [data-do="back"]').click()
    await act('close',mini)
    await stopped()
    assert.ok(!await mini.isVisible())
    assert.deepEqual(fail,[])
    console.log('music · '+name+' · '+(mobile?'mobile':'desktop')+' · passed')
  }finally{await page.close()}
}

async function main(){
  const browser=await chromium.launch()
  try{
    for(const record of recordings)for(const mobile of [false,true]){
      try{await check(browser,record,mobile)}
      catch(error){throw new Error(record.id+' / '+(mobile?'mobile':'desktop'),{cause:error})}
    }
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
