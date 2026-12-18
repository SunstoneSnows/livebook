// Local reader integration. Run node scroll/tests/beside.cjs against serve.py.
// WEBKIT_PATH adds WebKit desktop and phone layouts. Chromium uses a native
// touch stream on the phone. WebKit combines taps, pointer drags and keys.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'

// Observe completed WebGL passes, including the moving preview. A visible
// label or a second pane alone would not prove the borrowed sight was drawn.
function observe(create){
  return canvas=>{
    const world=create(canvas),draw=world.render
    const log=window.viewsDrawn={pair:[],preview:null,opening:[],loans:0}
    world.render=(time,dt,v,options)=>{
      const result=draw(time,dt,v,options)
      const {x,z,span,rise,clearStream,chill,yaw,pitch,left,bottom,width,height}=v
      const sample={time,x,z,span,rise,clearStream,chill,yaw,pitch,left,bottom,width,height}
      if(options.ridge&&document.querySelector('.shan .offering'))log.preview=sample
      if(v.beside){
        log.loans++
        log.last=v.beside
        if(v.beside.opening>0)log.opening.push(v.beside.opening)
      }
      if(v.split&&!options.ridge){
        if(log.pair.length===2)log.pair=[]
        log.pair.push(sample)
      }
      return result
    }
    return world
  }
}
function sameView(a,b){
  for(const key of ['x','z','span','rise','clearStream','chill','yaw','pitch']){
    assert(Math.abs((a[key]??0)-(b[key]??0))<.01,key+' drifted '+[a[key],b[key]])
  }
}
async function check(engine,phone){
  const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
    {args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const width=phone?390:1160,height=phone?844:680,device=engine.name()+' '+width
  try{
    const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,reducedMotion:'no-preference'})
    const touchClient=phone&&engine===chromium&&await p.context().newCDPSession(p)
    const issues=[]
    p.setDefaultTimeout(9500)
    p.on('pageerror',e=>issues.push(e.stack||e.message))
    p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|CONTEXT_LOST|shader error/i.test(m.text()))issues.push(m.text().slice(0,185))})
    await p.route('**/expanse/world.js',async r=>{
      const response=await r.fetch()
      await r.fulfill({response,body:await response.text()+'\n;window.ShanWorld=('+observe+')(window.ShanWorld)'})
    })
    const state=()=>p.evaluate(()=>snapshot().state)
    const button=cmd=>p.locator('[data-shan="'+cmd+'"]:visible').first()
    const line=words=>p.locator('[data-cue^="'+words+'"]:visible').first()
    const click=b=>phone?b.tap():b.click()
    const frames=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
    const label=p.locator('.shan-lent-name')
    const ready=()=>p.waitForFunction(()=>!document.querySelector('.shan .offering,.shan .lifted-line,.shan-lent-name:not([hidden])'))
    const touch=(type,a)=>touchClient.send('Input.dispatchTouchEvent',{type,touchPoints:a?[{x:a.x,y:a.y,id:0}]:[]})
    async function down(a){
      if(touchClient)return touch('touchStart',a)
      await p.mouse.move(a.x,a.y)
      await p.mouse.down()
    }
    async function move(a,b,n=9){
      if(!touchClient)return p.mouse.move(b.x,b.y,{steps:n})
      for(let j=1;j<=n;j++)await touch('touchMove',{x:a.x+(b.x-a.x)*j/n,y:a.y+(b.y-a.y)*j/n})
    }
    const up=()=>touchClient?touch('touchEnd'):p.mouse.up()
    async function open(id,reading){
      await p.goto(base+'#shan/'+id)
      await p.waitForFunction(id=>{
        const list=snapshot().state.views
        return !!window.viewsDrawn&&list?.length===1&&list[0].chosen===id&&document.querySelector('.shan .mountains')
      },id)
      await p.evaluate(()=>document.fonts.ready.then(()=>true))
      if(reading){
        const imported=reading==='silk'&&await importBook(p,await p.evaluate(()=>BOOKS.silk[0].file))
        await click(button('work:'+reading))
        await p.locator('.shan-fragments:visible').waitFor()
        const plates=p.locator('.shan-facsimile img[src]:visible')
        if(imported){
          await plates.nth(2).waitFor()
          await plates.evaluateAll(images=>Promise.all(images.map(im=>im.decode())))
        }else assert.equal(await plates.count(),0)
      }
      await frames()
      assert.equal((await state()).views[0].reading,reading||'')
    }
    async function hit(b){
      // Inline clauses can wrap. Use an actual painted fragment whose
      // hit target is the selected line, never the empty enclosing box.
      if(await b.evaluate(e=>!!e.closest('.shan-fragments'))){
        await b.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
        await frames()
      }
      const a=await b.evaluate(e=>{
        for(const r of e.getClientRects())for(const t of [.25,.5,.75]){
          const x=r.x+r.width*t,y=r.y+r.height*.5
          if(e.contains(document.elementFromPoint(x,y)))return {x,y}
        }
      })
      assert.ok(a,'unreachable '+await b.textContent())
      return a
    }
    function destination(a){
      const w=p.viewportSize().width
      return {x:w*(a.x<w*.5?.81:.18),y:a.y}
    }
    async function drag(b){
      const a=await hit(b),end=destination(a)
      await p.evaluate(()=>{viewsDrawn.preview=null;viewsDrawn.last=null;viewsDrawn.opening=[];viewsDrawn.pair=[]})
      const source=(await state()).views[0]
      await down(a);await move(a,end)
      await p.waitForFunction(()=>viewsDrawn.preview&&viewsDrawn.last?.opacity>.986&&document.querySelector('.shan-lent-name.land:not([hidden])'))
      assert.equal((await state()).views.length,1,'opened before release')
      assert.equal(await p.locator('.shan .lifted-line').count(),1)
      assert.deepEqual(issues,[])
      return {a,end,source}
    }
    async function beside(b,id,shift=false){
      const cue=await b.getAttribute('data-cue')
      let source
      if(shift){
        const a=await hit(b)
        source=(await state()).views[0]
        await p.keyboard.down('Shift')
        await p.mouse.click(a.x,a.y)
        await p.keyboard.up('Shift')
      }else{
        source=(await drag(b)).source
        const name=await p.evaluate(id=>ShanPlaces.lookup[id].name,id)
        assert.equal(await label.textContent(),name)
        await up()
      }
      await p.waitForFunction(()=>viewsDrawn.pair.length===2&&snapshot().state.views?.length===2)
      await ready();await frames()
      const {activeIndex,views:[first,second]}=await state()
      const {preview,pair,opening}=await p.evaluate(()=>viewsDrawn)
      const [a,z]=pair
      assert.equal(activeIndex,0,'the original reader lost focus')
      assert.equal(first.chosen,source.chosen)
      assert.equal(first.reading,source.reading)
      assert.deepEqual(first.choice,source.choice)
      assert.equal(first.history.length,source.history.length)
      sameView(source.at,first.at);sameView(a,first.at)
      assert.equal(second.chosen,id)
      assert.equal(second.reading,'')
      if(cue)assert.equal(second.choice.key,cue)
      sameView(z,second.at)
      if(!shift){
        sameView(preview,z)
        assert(opening.some(x=>x>0&&x<1),'projection never opened')
      }
      assert.equal(a.time,z.time)
      assert(phone?a.bottom===a.height&&!z.bottom:z.left===a.width&&!a.left)
      if(first.reading){
        const box=await b.evaluate(e=>{
          const body=e.closest('.shan-fragments').getBoundingClientRect(),r=e.getBoundingClientRect()
          return {margin:Math.min(r.top-body.top,body.bottom-r.bottom),room:body.height-r.height}
        })
        assert(box.margin>=Math.min(10,box.room*.31)-1,id+' is hidden under the edge of the reading '+JSON.stringify(box))
        if(first.reading==='pipa'){
          assert.equal(first.mark.row,source.mark.row)
          assert(Math.abs(first.mark.fraction-source.mark.fraction)<.05)
        }
        if(source.mark.end)assert(first.mark.end)
      }
      assert.deepEqual(issues,[])
      return second
    }
    async function cancel(b,mode){
      const {a,end,source}=await drag(b)
      if(mode==='back'){
        await move(end,a)
        assert.equal(await label.evaluate(e=>e.classList.contains('land')),false)
        await up()
      }else if(mode==='cancel'){
        await touch('touchCancel')
      }else if(mode==='escape'){
        await p.keyboard.press('Escape')
        await up()
      }else if(mode==='settling'){
        await up()
        await p.waitForFunction(()=>viewsDrawn.opening.some(t=>t>0))
        await p.keyboard.press('Escape')
      }
      await ready();await frames()
      const current=await state()
      assert.equal(current.views.length,1,mode)
      const now=current.views[0]
      assert.equal(now.reading,source.reading,mode)
      assert.equal(now.chosen,source.chosen,mode)
      assert.deepEqual(now.choice,source.choice,mode)
      assert(Math.abs(now.position-source.position)<2,'cancelled drag moved the reading')
      assert.equal(now.history.length,source.history.length)
      sameView(now.at,source.at)
      return a
    }
    async function vertical(b){
      const a=await hit(b),before=(await state()).views[0]
      const pre=await p.evaluate(()=>viewsDrawn.loans)
      if(touchClient){
        await down(a);await move(a,{x:a.x+5,y:a.y-121},18);await up()
      }else if(phone){
        // Mobile WebKit has no mouse wheel. Exercise the reading keys.
        await p.keyboard.press('ArrowDown')
      }else{
        await p.mouse.move(a.x,a.y)
        await p.mouse.wheel(0,126)
      }
      await p.waitForFunction(y=>snapshot().state.views[0].position>y+23,before.position)
      // Allow the native scroll, including inertial travel, to settle.
      await p.evaluate(()=>new Promise(done=>{
        const body=document.querySelector('.shan-fragments')
        let old=body.scrollTop,last=performance.now()
        function tick(now){
          if(body.scrollTop!==old){old=body.scrollTop;last=now}
          if(now-last>134)done(true);else requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      }))
      const after=await state()
      assert.equal(after.views.length,1)
      sameView(before.at,after.views[0].at)
      assert.equal(after.views[0].reading,before.reading)
      assert.equal(await p.evaluate(()=>viewsDrawn.loans),pre)
      await ready()
    }
    async function independent(){
      const before=await state()
      const a=await p.locator('.shan-pane').nth(1).evaluate(e=>{
        const r=e.getBoundingClientRect()
        for(const t of [.48,.62,.39,.74]){
          const x=r.x+r.width*t,y=r.y+r.height*.48,el=document.elementFromPoint(x,y)
          if(!el?.closest('button,.shan-scroll,.shan-top'))return {x,y}
        }
      })
      assert(a)
      await down(a);await move(a,{x:a.x+44,y:a.y-27});await up()
      await p.waitForFunction(was=>{
        const {at}=snapshot().state.views[1]
        return Math.abs(at.x-was.x)+Math.abs(at.z-was.z)+Math.abs(at.yaw-was.yaw)>.018
      },before.views[1].at)
      const after=await state()
      assert.equal(after.activeIndex,1)
      assert.equal(after.views[0].reading,before.views[0].reading)
      assert(Math.abs(after.views[0].position-before.views[0].position)<2)
      sameView(before.views[0].at,after.views[0].at)
    }
    await open('tarn','sanxia')
    const clear=line('素湍'),summer=line('至于夏水')
    await cancel(clear,'back')
    if(!phone){
      await cancel(clear,'escape')
      await cancel(clear,'settling')
    }
    // A fresh tap immediately after cancellation must not be mistaken for
    // the ghost click generated by the previous drag.
    if(touchClient){
      const a=await cancel(clear,'cancel')
      await p.touchscreen.tap(a.x,a.y)
    }else await click(clear)
    await p.waitForFunction(()=>snapshot().state.views[0]?.at.clearStream===1)
    await frames()
    assert.equal((await state()).views.length,1)
    const other=await beside(summer,'kuimen')
    assert.equal(other.at.rise,1)
    assert.equal(other.at.gorgeSeason,2)
    assert.equal((await state()).views[0].at.clearStream,1)
    assert.equal(await clear.getAttribute('aria-current'),'location')
    await independent()
    await open('desert','silk')
    await beside(button('witness:innRain'),'innRain')
    await open('baidi')
    await beside(button('spot:balcony'),'balcony')
    await open('desert')
    await beside(p.locator('.shan-pins [data-shan="spot:caravan"]:visible').first(),'caravan')
    await open('guest','pipa')
    await vertical(line('大弦嘈嘈'))
    await beside(line('同是天涯'),'poet',!phone)
    if(!phone){
      // At this size the entire original text can fit. After a fold the
      // final line would slip below the fading edge if only y=0 survived.
      await p.setViewportSize({width:1230,height:937})
      await open('tarn','sanxia')
      for(const shift of [false,true]){
        const cold=await beside(line('空谷'),'tarn',shift)
        assert.equal(cold.at.chill,1)
        assert.equal(cold.at.rise,0)
        await click(button('fold'))
        await p.waitForFunction(()=>snapshot().state.views.length===1)
        await frames()
        const original=(await state()).views[0]
        assert.equal(original.reading,'sanxia')
        assert(!original.at.chill)
      }
    }
    assert.deepEqual(issues,[])
    console.log(device,'verse, source, place, native reading, cancellation and independent cameras passed')
  }catch(e){throw Error(device+' • '+e.message,{cause:e})}
  finally{await browser.close()}
}
;(async()=>{
  await check(chromium,false)
  await check(chromium,true)
  if(process.env.WEBKIT_PATH){
    await check(webkit,false)
    await check(webkit,true)
  }
})().catch(e=>{console.error(e);process.exitCode=1})
