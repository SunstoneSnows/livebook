// Start serve.py, then run node tests/destinations.cjs. Available PDFs are
// selected in this browser only, just as for the travelling edition.
// Set PORTABLE=1 to repeat offline using the single-file edition.
// resonance.cjs checks the catalogue. Here every visit starts with a real
// click on the timeline and ends by returning to the same group of marks.
'use strict'
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const portable=process.env.PORTABLE==='1'
const file=require('node:url').pathToFileURL(require('node:path').join(__dirname,'../tools/previews/山河人间·随身卷.html')).href
const base=(portable?file:process.env.ASTRA_URL||'http://127.0.0.1:8763/')+'#shan/all'

async function run(page){
  const errors=[],counts={},visited=new Set(),imported=new Map()
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>errors.push(e.stack||e.message))
  page.on('console',m=>{
    if(/shader error|GL_INVALID|CONTEXT_LOST/i.test(m.text()))errors.push(m.text().slice(0,200))
  })
  if(portable)page.on('request',r=>{
    if(/^https?:/.test(r.url())||r.url().startsWith('file:')&&r.url().split('#')[0]!==file)errors.push(r.url().slice(0,144))
  })
  page.on('response',r=>{
    if(r.status()>=400&&/\/(art|sound|textbooks)\//.test(r.url()))errors.push(r.status()+' '+decodeURI(r.url()))
  })
  const button=id=>page.locator('[data-shan="'+id+'"]:visible').first()
  const tap=id=>button(id).click()
  const state=()=>page.evaluate(()=>snapshot().state.views[0])

  async function margin(group,index){
    await page.waitForFunction(([group,index])=>{
      const p=snapshot().state.views?.[0]
      return p?.entire&&p.weft===group&&p.inEcho&&p.period===index&&!p.reading
    },[group,index])
    await page.locator('.shan-resonance[data-id="'+group+'"] [data-shan="echo:'+index+'"]:visible').waitFor()
  }

  async function site(mark){
    const {target,pose,name}=mark
    await page.waitForFunction(id=>{
      const p=snapshot().state.views[0]
      return p.chosen===id&&!p.entire
    },target)
    const p=await state()
    if(target==='skiff'||target==='barge'){
      assert.equal(p.ride?.id,target,name)
      assert.equal(p.at.onDeck,1,name)
      if(p.ride.still)await tap('boat')
      await page.waitForFunction(start=>Math.abs(snapshot().state.views[0].ride.m-start)>.05,p.ride.m)
      await tap('boat')
      assert.ok((await state()).ride.still,name+' did not pause')
    }else{
      // A poem can have multiple framings of exactly the same site.
      for(const k of ['x','z','span','yaw','pitch'])
        assert.ok(Math.abs(p.at[k]-pose[k])<1e-6,name+' '+k+' '+p.at[k]+' vs '+pose[k])
    }
    if(target==='peach'){
      assert.equal(p.at.grasp,1)
      assert.equal(p.at.piece.name,mark.kind==='verse'?'right':'all')
      if(mark.kind==='place'){
        await tap('windows')
        await page.waitForFunction(()=>snapshot().state.views[0].at.piece.windows===255)
      }
    }
    if(target==='bowl'){
      assert.equal(p.at.piece.kind,'clay')
      assert.equal(p.at.grasp,1)
      await tap('water')
      await page.waitForFunction(()=>snapshot().state.views[0].at.piece.water>.99)
    }
    if(target==='press'){
      assert.equal(p.at.desk,1)
      await page.locator('.imprinting [data-shan="press:print"]:visible').waitFor()
      await tap('press:ink')
      await button('press:paper').waitFor()
    }
    if(mark.kind==='place'){
      const title=page.locator('.shan-position:visible span')
      await title.waitFor()
      assert.equal(await title.textContent(),mark.location)
    }
  }

  async function sources(key){
    const files=await page.evaluate(key=>{
      const lines=ShanWitness.subjects[key]?.lines||[]
      return lines.filter(([index])=>typeof index==='number').map(([index])=>BOOKS[key][index].file)
    },key)
    for(const file of new Set(files)){
      if(!imported.has(file))imported.set(file,await importBook(page,file))
    }
  }

  async function reading({kind,key,part,target}){
    if(kind==='verse'){
      const choice=(await state()).choice
      assert.deepEqual([choice?.id,choice?.key,choice?.place],[key,part,target])
      const verse=button('verse:'+key)
      await verse.waitFor()
      assert.deepEqual(await verse.locator('span').allTextContents(),choice.lines)
      await verse.click()
    }
    const body=page.locator('[data-work="'+key+'"] .shan-fragments:visible')
    await body.waitFor()
    assert.equal((await state()).reading,key)
    if(await body.evaluate(el=>el.classList.contains('shan-evidence'))){
      const notes=await body.evaluate((el,key)=>{
        const expected=ShanWitness.subjects[key]
        // A study may live inside a paragraph (the two houses) or add
        // separate, addressable passages after the original source text.
        const additions=key==='harbourLights'?['song','together']:[]
        if(!expected||el.children.length!==expected.lines.length+additions.length||!el.textContent.includes(expected.lines[0][0]))return null
        if(additions.some((name,i)=>el.children[expected.lines.length+i].dataset.passage!==name))return null
        if(key==='banpo'&&!el.querySelector('.ff-leaves .ff-picture'))return null
        if(key==='harbourLights'&&!el.querySelector('[data-passage="together"] .bay-print'))return null
        return expected.lines.filter(([index])=>typeof index==='number').map(([index,,note])=>{
          const {file,page}=BOOKS[key][index]
          return {file,page,note}
        })
      },key)
      assert.ok(notes,key+' missing evidence')
      const plates=body.locator('.shan-facsimile')
      assert.equal(await plates.count(),notes.length,key)
      for(const [i,{file,page:folio,note}] of notes.entries()){
        const plate=plates.nth(i)
        assert.equal(await plate.locator('small').textContent(),note+'　·　第 '+folio+' 页')
        if(imported.get(file)){
          const img=plate.locator('img[src^="blob:"]:visible')
          assert.ok(await img.evaluate(async e=>{await e.decode();return e.naturalWidth>0}))
          assert.equal(await img.getAttribute('alt'),note)
        }else assert.equal(await plate.locator('img[src]').count(),0,file)
      }
    }else{
      assert.ok(await body.evaluate((el,key)=>el.innerText.replace(/\s/g,'')===
        (POEMS[key]||DB[key].text).replace(/\s/g,''),key),'Incomplete text '+key)
      if(kind==='verse'){
        const line=body.locator('[aria-current="location"]')
        assert.equal(await line.count(),1)
        assert.equal(await line.getAttribute('data-cue'),part)
        assert.ok(await line.evaluate(el=>{
          const clip=el.closest('.shan-fragments').getBoundingClientRect(),r=el.getBoundingClientRect()
          return r.top>=clip.top-1&&r.bottom<=clip.bottom+1
        }),part+' not visible on opening')
      }
    }
    await tap('closeText')
  }

  async function painting({key,part}){
    await button('leave').waitFor()
    // The preview already has working controls. Verify the original as well.
    await page.locator('.shan-art.open .shan-image').waitFor()
    const details=await page.evaluate(key=>{
      const a=snapshot().state.art,point=ShanSilk.folios[key].points[a.chosen]
      const img=document.querySelector('.shan-image')
      const r=img.getBoundingClientRect(),x=r.left+r.width*point[1],y=r.top+r.height*point[2]
      const active=document.querySelector('.silk-trace [aria-current="location"]')
      return [a.id,point[0],active?.textContent,a.reveal,img.complete&&img.naturalWidth>0&&
        (location.protocol==='file:'?img.src===ShanFile('art/'+key+'.jpg'):img.src.endsWith('/art/'+key+'.jpg')),x>0&&x<innerWidth&&y>0&&y<innerHeight]
    },key)
    assert.deepEqual(details,[key,part,part,1,true,true])
    await tap('leave')
  }

  async function recording({key}){
    await page.waitForFunction(id=>Listening.now()?.id===id&&Listening.isPlaying(),key)
    const start=await page.evaluate(()=>Listening.pulse().seconds)
    await page.waitForFunction(([id,t])=>Listening.now()?.id===id&&Listening.isPlaying()&&
      Listening.pulse().seconds>t+.12,[key,start])
    await page.locator('.shan-sounding[data-work="'+key+'"] [aria-pressed="true"]:visible').waitFor()
    await tap('end')
    await page.waitForFunction(()=>!Listening.isPlaying())
  }

  await page.goto(base)
  await button('era:4').waitFor()
  const groups=await page.evaluate(()=>Object.entries(ShanResonance.traces).map(([id,t])=>({
    id,points:t.points.map(({index,name,kind,site,key,part})=>{
      const s=kind==='place'&&key?ShanPlaces.lookup[key]:site
      const pose=ShanPlaces.pose(s.glances?.[part]||s.view)
      return {index,name,kind,key,part,target:s.id,location:s.name,pose}
    })
  })))
  for(const {id,points} of groups){
    await page.goto(base+'?era='+points[0].index+'&trace='+id+'&echo=1')
    await margin(id,points[0].index)
    // A shared link opens its marks once. Keeping them on return is opt-in.
    const tour=page.locator('[data-shan="tour"]')
    if(await tour.getAttribute('aria-pressed')!=='true'){
      await tap('tools');await tap('tour')
      assert.equal(await tour.getAttribute('aria-pressed'),'true')
    }
    for(const m of points){
      const tag=id+' '+m.index+' '+m.name
      try{
        if(m.kind==='read')await sources(m.key)
        const label=button('echo:'+m.index)
        assert.equal(await label.textContent(),m.name)
        await label.click()
        if(m.kind==='audio')await recording(m)
        else{
          await site(m)
          if(m.kind==='art')await painting(m)
          else if(m.kind==='verse'||m.kind==='read')await reading(m)
          else assert.equal(m.kind,'place')
          await tap('back')
        }
        await margin(id,m.index)
        assert.deepEqual(errors,[])
        counts[m.kind]=(counts[m.kind]||0)+1
        visited.add(id+'/'+m.index)
      }catch(e){
        const p=await state().catch(()=>null)
        console.error(tag,page.url(),p&&[p.chosen,p.reading,p.choice?.key,p.weft,p.period],errors)
        throw e
      }
    }
    console.log(id,points.map(m=>m.name).join(' · '))
  }
  assert.equal(visited.size,groups.reduce((n,t)=>n+t.points.length,0))
  assert.ok(visited.size>=59,'Missing destinations')
  console.log('Chromium',groups.length,'traces,',visited.size,'round trips',counts)
}

;(async()=>{
  const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  try{
    const page=await browser.newPage({viewport:{width:1200,height:750},reducedMotion:'reduce',offline:portable})
    await run(page)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
