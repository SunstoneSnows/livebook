'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const env=vm.createContext({})
env.window=env
for(const f of ['places','spacetime','unroll','switchback','course'])
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/expanse',f+'.js'),'utf8'),env,{filename:f})
const sheet=env.ShanUnroll,sites=Object.values(env.ShanPlaces.lookup)
const {lookup,eras,scroll}=env.ShanPlaces
// No unrelated village should pass across the lens on the last leg of
// a flight from the whole roll. The same landmark stays put on retreat.
for(const aspect of [16/9,390/844,3.6]){
  const wide=env.ShanCourse.width(aspect,1)
  for(const site of sites){
    const [x,z,end]=site.view
    if(end>=165)continue
    let previous=-1
    for(let i=0;i<=100;i++){
      const t=i/100,u=env.ShanCourse.approachShare(wide,end,t)
      assert(u>=previous&&u>=0&&u<=1)
      previous=u
      assert(Math.abs(u+env.ShanCourse.approachShare(end,wide,1-t)-1)<1e-10)
      const span=wide**(1-t)*end**t
      const drift=Math.hypot(x-scroll.center,z-15)*(1-u)
      if(span<=85)assert(drift<span*.47,site.id+' moved too far at street height')
    }
  }
}
const start=lookup.hearth.pin[0],pass=lookup.switchback.pin[0]
const bridge=lookup.rail.pin[0],summit=lookup.sky.pin[0]
// A longer journey must come from more terrain, not smaller camera steps.
// Keep the old west end and mountain pass, moving the two present-day
// settings together without stretching the bridge, carriage or summit.
assert.equal(start,-1455)
assert.equal(pass,1404)
assert.equal(scroll.extra,200)
assert.equal(bridge-pass,166+scroll.extra)
assert.equal(summit-bridge,108)
const oldEnd=summit+12,coast=['harbour','starPier','promenade']
assert.equal(scroll.coast,320)
assert.equal(scroll.end-oldEnd,scroll.coast)
assert.equal(lookup.harbour.pin[0],scroll.bay)
for(const key of coast)assert(oldEnd<lookup[key].pin[0]&&lookup[key].pin[0]<scroll.end)
assert(Math.abs(sheet.depth(scroll.bay)-lookup.harbour.view[1])<sheet.view(scroll.bay,16/9).span*.5)
assert.equal(scroll.center-scroll.width/2,20-3900/2)
assert.equal(scroll.center+scroll.width/2,20+3900/2+scroll.extra+scroll.coast)
for(const id of ['switchback','turnout','commute','rail','train','railUnder','railWalk','sky','observer']){
  assert.equal(env.ShanTime.period(id),8)
  assert.equal(env.ShanPlaces.at(lookup[id].pin[0]),eras[8],id+' fell outside the modern period')
}
assert.equal(lookup.railWalk.pin[0],bridge-40)
assert.equal(lookup.train.pin[0],bridge-47)
assert.equal(sheet.lengths[8].count,8)
const old=sheet.layout(sites.filter(s=>s.id!=='commute'))
assert.equal(old[8].count,7)
assert(Math.abs(sheet.depth(scroll.street)-lookup.commute.pin[2])<6)
assert(sheet.lengths[8].width<old[8].width)
assert.deepEqual(sheet.lengths.slice(0,8),old.slice(0,8))
const withoutRail=sheet.layout(sites.filter(s=>!['switchback','turnout'].includes(s.id)))
assert(withoutRail[8].width>sheet.lengths[8].width)
assert.deepEqual(sheet.layout(sites.concat(sites)),sheet.lengths)

// One setting can have many viewpoints. Each viewpoint on its own must
// yield the same spacing as the complete group, changing only its era.
function checkSetting(ids,period,previousCount){
  const before=sites.filter(s=>!ids.includes(s.id))
  const prior=sheet.layout(before)
  assert.equal(prior[period].count,previousCount)
  assert.equal(sheet.lengths[period].count,prior[period].count+1)
  assert(sheet.lengths[period].width<prior[period].width)
  for(const id of ids){
    assert.equal(env.ShanTime.period(id),period,id)
    assert.equal(env.ShanPlaces.at(lookup[id].pin[0]),eras[period],id)
    assert(!env.ShanTime.apart(ids[0],id),id)
    assert.deepEqual(sheet.layout([...before,lookup[id]]),sheet.lengths,id)
  }
  for(const i of eras.keys())if(i!==period)assert.deepEqual(sheet.lengths[i],prior[i])
}
const crossing=['zhao','zhaoDeck','zhaoArch'],cliff=['ya','yaLook'],market=['gusu','guLane','guBridge']
const courtyard=['beiping','hutong','locust','morning'],frontier=['border','sandRoad','longRiver','moonPass']
checkSetting(crossing,4,7)
checkSetting(cliff,0,2)
checkSetting(market,7,2)
const play=['fair','curtain','wings','shadow'],warm=['warmRiver']
const grain=['qinMarket','grainMeasure']
const jiahu=['marshFlute','boneFlute'],lanting=['orchid','cupBend'],baini=['baini','fruitRoad']
checkSetting(jiahu,0,2)
checkSetting(lanting,3,2)
checkSetting(baini,8,7)
checkSetting(grain,2,3)
assert.equal(sheet.depth(lookup.qinMarket.pin[0]),lookup.qinMarket.pin[2])
assert(env.ShanTime.apart('qinMarket','caravan'))
checkSetting(courtyard,8,7)
checkSetting(play,8,7)
checkSetting(coast,8,7)
checkSetting(frontier,4,7)
checkSetting(warm,5,8)
assert(env.ShanTime.apart('hearth','ya'))
// The Ming painting, Qing market and late Qing mountain railway share
// one descending pan. No detours or stops at the two close-up views.
const boat=lookup.ripple.pin[0],town=lookup.gusu.pin[0]
assert(boat<town&&town<scroll.modernStart&&scroll.modernStart<pass)
for(const id of ['ripple','gusu','switchback']){
  const [x,,z]=lookup[id].pin
  assert(Math.abs(sheet.depth(x)-z)<2,id+' off the centre of the pan')
}
for(let x=boat;x<pass;x++){
  const descent=sheet.depth(x)-sheet.depth(x+1)
  assert(descent>0&&descent<2,'Unexpected turn or jump near '+x)
}

// Replay identical drags on successive editions using the real pan code.
function without(ids){
  const entries=sites.filter(s=>!ids.includes(s.id)).map(s=>[s.id,s])
  return vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/expanse/unroll.js'),'utf8'),{
    window:{},ShanTime:env.ShanTime,
    ShanPlaces:{eras,scroll,lookup:Object.fromEntries(entries)}
  })
}
// Reconstruct each earlier edition by omitting *all* subsequent settings.
// Otherwise new scenes silently alter the old measurements used as controls.
const editions=[crossing,cliff,market,courtyard,frontier,play,warm,grain,baini,lanting,jiahu,coast]
const [beforeCrossing,beforeCliff,beforeMarket,beforeCourtyard,beforeFrontier,beforePlay,beforeWarm,beforeGrain,beforeBaini,beforeLanting,beforeJiahu,beforeCoast]=
  editions.map((_,i)=>without(editions.slice(i).flat()))
function traverse(sheet,aspect,finish=oldEnd){
  const a=sheet.view(start,aspect)
  const m=sheet.begin(a,aspect,.5)
  // A new inlet lengthens the physical world. Stop earlier editions at
  // their own shore as well as testing the wider lens of their period.
  let n=0,oldEndStep,preCoastStep
  while(a.x<finish&&n<5000){
    const x=a.x
    sheet.slide(a,m,1/64,0,aspect)
    assert(a.x>x&&a.span>=64.999)
    n++
    if(a.x>=oldEnd-scroll.extra)oldEndStep??=n
    if(a.x>=oldEnd)preCoastStep??=n
  }
  assert(n<5000)
  return {a,m,n,oldEndStep,preCoastStep}
}
for(const aspect of [16/9,390/844,3.6]){
  const {a,m,n,oldEndStep,preCoastStep}=traverse(sheet,aspect,scroll.end)
  const baseline=traverse(beforeCrossing,aspect),withBridge=traverse(beforeCliff,aspect)
  const withCliff=traverse(beforeMarket,aspect),withMarket=traverse(beforeCourtyard,aspect)
  const withCourtyard=traverse(beforeFrontier,aspect),withFrontier=traverse(beforePlay,aspect)
  const withPlay=traverse(beforeWarm,aspect),withWarm=traverse(beforeGrain,aspect)
  const atBridge=sheet.view(bridge,aspect)
  const withJiahu=traverse(beforeCoast,aspect)
  const withGrain=traverse(beforeBaini,aspect),withBaini=traverse(beforeLanting,aspect),withLanting=traverse(beforeJiahu,aspect)
  assert(withGrain.n>=withWarm.n&&withBaini.n>=withGrain.n&&withLanting.n>=withBaini.n&&withJiahu.n>=withLanting.n&&n>withJiahu.n)

  assert.equal(atBridge.span,sheet.view(summit,aspect).span)
  assert(withBridge.n>=baseline.n,'Adding a place shortened the journey')
  assert(withCliff.oldEndStep>withBridge.oldEndStep&&withCliff.n>withBridge.n,'Missing Cangyuan cliff length')
  assert(withMarket.oldEndStep>withCliff.oldEndStep&&withMarket.n>withCliff.n,'Missing Suzhou market length')
  // Ultra-wide screens can reach the minimum span before a new setting.
  assert(withCourtyard.n>=withMarket.n&&withFrontier.n>=withCourtyard.n&&withPlay.n>=withFrontier.n&&withWarm.n>=withPlay.n&&n>=withWarm.n)
  if(aspect<=16/9){
    assert(withCourtyard.n>withMarket.n,'Missing Beiping courtyard length')
    assert(withFrontier.n>withCourtyard.n,'Missing Tang frontier length')
  }
  assert.equal(env.ShanTime.area(sheet.view(town,aspect)),'姑苏桥市')
  if(aspect===16/9){
    assert(Math.abs(sheet.width(bridge,aspect,without([...courtyard,...play,...baini,...coast,'commute']).lengths)-191.21043)<.0001)
    assert(Math.abs(beforeCourtyard.width(bridge,aspect)-174.5466)<.0001)
    assert(Math.abs(beforePlay.view(bridge,aspect).span*aspect-160.55441)<.0001)
    assert(Math.abs(beforeBaini.view(bridge,aspect).span*aspect-148.63905)<.0001)
    assert(baseline.oldEndStep/64>17.53&&baseline.oldEndStep/64<17.56)
    assert(withBridge.oldEndStep>baseline.oldEndStep&&withBridge.n>baseline.n,'Missing Sui crossing length')
    assert.equal(withBridge.oldEndStep/64,17.75)
    assert.equal(withBridge.n/64,18.890625)
    assert.equal(withCliff.n/64,18.984375)
    assert.equal(withMarket.n/64,19.1875)
    assert.equal(withCourtyard.n/64,19.4375)
    assert.equal(withFrontier.n/64,19.625)
    assert.equal(withPlay.n/64,19.875)
    assert(withWarm.n>withPlay.n,'Missing Song spring river length')
    assert.equal(withWarm.n/64,20.0625)
    assert(withGrain.n>withWarm.n,'Missing Qin market length')
    assert.equal(withGrain.n/64,20.234375)
    assert.equal(withBaini.n/64,20.484375)
    assert.equal(withLanting.n/64,20.6875)
    assert.equal(withJiahu.n/64,20.78125)
    assert(Math.abs(beforeCoast.view(bridge,aspect).span*aspect-138.37008)<.0001)
    assert.equal(n/64,23.5)
    assert(Math.abs(atBridge.span*aspect-129.42831)<.0001)
  }
  const added=(preCoastStep-oldEndStep)/64
  assert(Math.abs((n-preCoastStep)/64-scroll.coast/(atBridge.span*aspect))<1/64,'The coast is new ground at the same scale')
  assert(Math.abs(added-scroll.extra/(atBridge.span*aspect))<1/64,'The additional terrain must be traversable at the same scale')
  for(let j=0;j<n;j++)sheet.slide(a,m,-1/64,0,aspect)
  assert(Math.abs(a.x-start)<.001)
  const eye={span:Math.min(3650,scroll.width/aspect),x:scroll.center,z:15,yaw:0,pitch:0}
  const opening=sheet.begin(eye,aspect,.5)
  for(let j=0;j<67;j++){
    const x=eye.x
    sheet.slide(eye,opening,.01,0,aspect)
    assert(eye.x>x,'pull reversed')
  }
  assert(eye.ribbon)
  console.log(aspect.toFixed(3),'viewport widths',n/64,'before coast',withJiahu.n/64,'before marshFlute',withLanting.n/64,'before orchid',withBaini.n/64,'before baini',withGrain.n/64,'before qinMarket',withWarm.n/64,'before warmRiver',withPlay.n/64,'before fair',withFrontier.n/64,'before frontier',withCourtyard.n/64,'before courtyard',withMarket.n/64,'before market',withCliff.n/64,'before cliff',withBridge.n/64,'before crossing',baseline.n/64,'added terrain',added)
}
const {track,run}=env.ShanSwitchback
assert(run(10).speed<0&&run(16).speed>0)
for(let i=0;i<=32;i++){
  const {x,speed}=run(11.4+i*.1)
  assert.equal(Math.abs(speed),0)
  for(const offset of [-16,0,16]){
    assert(x+offset<0)
    assert(track(x+offset,1).every((q,j)=>q===track(x+offset,-1)[j]))
  }
}
assert(track(42,1)[1]<0&&track(42,-1)[1]>0)
console.log('Both engines clear the turnout before reversal.')

if(process.argv.includes('--data'))return
const {chromium,webkit}=require('playwright')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function input(type,width,height){
  const mobile=type===webkit,errors=[]
  const b=await type.launch(mobile?{executablePath:process.env.WEBKIT_PATH}:
    {args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  try{
    const p=await b.newPage({viewport:{width,height},hasTouch:mobile,reducedMotion:'reduce'})
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(6500)
    await p.goto(url+'#shan/unroll')
    await p.waitForSelector('canvas.mountains')
    await p.locator('#shan-opening').waitFor({state:'detached'})
    const read=()=>p.evaluate(()=>snapshot().state.views[0].at)
    const canvas=await p.$('canvas')
    assert((await read()).ribbon)
    // These links were copied before the valley was added. A new address
    // inside the valley can have the very same x as the old bridge.
    const restoredViews=await p.evaluate(()=>{
      const read=(name,query)=>ShanWaymark.decode(name,new URLSearchParams(query))
        .views.map(p=>p.at.x)
      return [
        read('rail','eye=1570,6,64,-0.31,0,0&fold=sky&beye=1678,-224,40,0,0,0'),
        read('switchback','eye=1404,-94,55,0,0,0'),
        read('river','eye=1570,-66,107,0,0,0&pan=1&east='+ShanPlaces.scroll.extra),
        read('rail','fold=sky'),
        read('rail','eye=1770,6,64,-0.31,0,0&east=200&fold=sky&beye=1878,-224,40,0,0,0&beast=200'),
        read('river','eye=2160,43,71,0,0,0&pan=1&east=200')
      ]
    })
    assert.deepEqual(restoredViews,[[bridge,summit],[pass],[1570],[bridge,summit],[bridge,summit],[scroll.bay]])
    await p.keyboard.press('h')
    let x=start
    const drag=async dx=>{
      await p.mouse.move((.5+dx/2)*width,height*.52)
      await p.mouse.down()
      await p.mouse.move((.5-dx/2)*width,height*.52,{steps:5})
      await p.mouse.up()
      await p.waitForFunction(([x,dx])=>(snapshot().state.views[0].at.x-x)*Math.sign(dx)>20,[x,dx])
      x=(await read()).x
    }
    for(let j=0;j<60&&x<scroll.bay;j++)await drag(.8)
    assert(x>=scroll.bay)
    // Let the forward glide settle so the reversal is measured from the
    // position at rest even on a WebKit device with slower redraws.
    await p.waitForFunction(()=>Math.abs(active.snapshot(true).views[0].at.x-snapshot().state.views[0].at.x)<1)
    // This address lies beyond the old URL validation bound. Verify both
    // the coordinate and horizontal mode before travelling back.
    const {actual,restored}=await p.evaluate(()=>{
      const state=snapshot().state
      const [name,args]=ShanWaymark.encode(state).split('?')
      return {actual:state.views[0].at.x,
        restored:ShanWaymark.decode(name.split('/').at(-1),new URLSearchParams(args))?.views[0].at}
    })
    x=actual
    assert(restored?.ribbon&&Math.abs(restored.x-x)<.00001,'Lost the eastern end in a shared link')
    await drag(-.75)
    await p.waitForTimeout(250)
    assert(await canvas.evaluate(c=>document.querySelector('canvas')===c&&c.isConnected))
    assert.match(await p.evaluate(()=>ShanWaymark.encode(snapshot().state)),/pan=1/)
    assert.deepEqual(errors,[])
    console.log(type.name(),width,'traversed into the present and back on the same canvas')
  }finally{await b.close()}
}
input(chromium,1280,720).then(()=>input(webkit,390,844)).catch(e=>{console.error(e);process.exitCode=1})
