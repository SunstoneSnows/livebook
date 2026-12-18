// The default Chromium render is self-contained. LIVE=1 adds a fold
// and mute check in the actual WebGL reader running on port 8763.
// WEBKIT=1 selects the WebKit implementation of Web Audio.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
async function fold(p){
 await p.addInitScript(()=>{
   // Tap the real master gain, without routing another signal to the speakers.
   let create,last
   Object.defineProperty(window,'ShanSoundscape',{get:()=>create,set:factory=>{
     create=(ac,out,noise)=>{
       const engine=factory(ac,out,noise),meter=ac.createAnalyser()
       meter.fftSize=4096;out.connect(meter)
       window.readField=()=>{
         const a=new Float32Array(meter.fftSize)
         meter.getFloatTimeDomainData(a)
         return {...last,peak:Math.max(...a.map(Math.abs)),rate:ac.sampleRate}
       }
       return {...engine,pose(...args){last=args[0];engine.pose(...args)}}
     }
   }})
 })
 p.setDefaultTimeout(9000)
 await p.goto('http://127.0.0.1:8763/#shan/caravan')
 const click=cmd=>p.locator('[data-shan="'+cmd+'"]:visible').first().click()
 await click('sound')
 await p.waitForFunction(()=>window.readField?.().peak>.001)
 await click('fold')
 for(const side of [1,0]){
   await p.locator('.shan-pane').nth(side).locator('[data-shan=in]').click()
   await p.waitForFunction(s=>{
     const {z,span,river,riverWidth,elapsed,peak}=readField()
     return (s?z>70&&span<3:z<0&&span<10)&&Number.isFinite(river)&&riverWidth>0&&elapsed>0&&peak>.001
   },side)
 }
 await click('sound')
 await p.waitForFunction(()=>readField().peak===0)
 await click('sound')
 await p.waitForFunction(()=>readField().peak>.001)
 console.log('Live fold, mute and return at '+await p.evaluate(()=>readField().rate)+' Hz')
 await p.goto('about:blank')
 await p.goto('http://127.0.0.1:8763/#shan/foam')
 await click('sound')
 await p.waitForFunction(()=>{
   const f=window.readField?.()
   if(!f||f.swell!==1||!Number.isFinite(f.surf)||f.peak<.001)return false
   window.firstWave??=f.surf
   return Math.abs(firstWave-f.surf)>.1
 })
 await click('sound')
 await p.waitForFunction(()=>readField().peak===0)
 await click('sound')
 await p.waitForFunction(()=>readField().peak>.001)
 console.log('Live breakers, motion, mute and return')
 await p.goto('about:blank')
 await p.goto('http://127.0.0.1:8763/#shan/windGrass')
 await click('sound')
 await p.waitForFunction(()=>{
   const f=window.readField?.()
   if(!f||f.peak<.001||Math.hypot(f.x+454,f.z+130)>32)return false
   const wind=ShanMeadow.windAt(f.x,f.z,f.elapsed)
   window.firstGust??=wind
   return Math.abs(firstGust-wind)>.16
 })
 await click('sound')
 await p.waitForFunction(()=>readField().peak===0)
 console.log('Live prairie at the moving grass, explicit mute')
}
async function main(){
 const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT_PATH}):
   await chromium.launch(process.env.LIVE?{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']}:{})
 try{
   const p=await browser.newPage({viewport:{width:1330,height:820},reducedMotion:'reduce'}),errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addScriptTag({path:path.resolve(__dirname,'../src/vendor/lake-three.js')})
   for(const name of ['places','spacetime','weather','course','switchback','street','gusu-boats','soundscape','brush','headland','surf','meadow']){
     await p.addScriptTag({path:path.resolve(__dirname,'../src/expanse/'+name+'.js')})
   }
   const results=await p.evaluate(async()=>{
     async function hear(place,options={}){
       const {duration=3.2,rate=44100,change,quiet,playing,practice}=options
       const ac=new OfflineAudioContext(2,Math.ceil(rate*duration),rate)
       // Same excitation and scheduling across poses, including when turning.
       let seed=3519
       Math.random=()=>(seed=seed*48271%2147483647)/2147483647
       const noise=ac.createBuffer(1,4*rate,rate)
       for(let a=noise.getChannelData(0),i=0;i<a.length;i++)a[i]=Math.random()*2-1
       // With identical timing and random numbers this silences the
       // continuous wind, river and rail bands, leaving discrete actions.
       if(options.actionsOnly)noise.getChannelData(0).fill(0)
       const master=ac.createGain()
       master.gain.value=.79;master.connect(ac.destination)
       const sound=ShanSoundscape(ac,master,noise)
       const view=id=>typeof id==='string'?ShanPlaces.pose(ShanPlaces.lookup[id].view):id
       function pose(){
         const t=ac.currentTime
         const move=change?.(t,sound)
         if(move===false)return
         const pos={elapsed:t,...view(place),...move}
         sound.pose(pos,quiet,ShanWeather.volume(pos.x,pos.z,pos.span),playing,practice)
       }
       pose()
       const jobs=[]
       for(let i=1;i*.08<duration-.01;i++){
         jobs.push(ac.suspend(i*.08).then(()=>{pose();return ac.resume()}))
       }
       const b=await ac.startRendering()
       await Promise.all(jobs)
       sound.dispose()
       const left=b.getChannelData(0),right=b.getChannelData(1)
       function stats(from=.22,to=duration){
         let L=0,R=0,peak=0,treble=0
         const start=Math.floor(from*rate),end=Math.floor(to*rate),count=end-start
         for(let j=start;j<end;j++){
           L+=left[j]**2;R+=right[j]**2
           peak=Math.max(peak,Math.abs(left[j]),Math.abs(right[j]))
           treble+=(left[j]-left[j-1])**2+(right[j]-right[j-1])**2
         }
         const energy=Math.max(1e-30,L+R)
         return {rms:Math.sqrt((L+R)/(2*count)),peak,pan:(R-L)/energy,colour:Math.sqrt(treble/energy)}
       }
       return {stats,left,right}
     }
     // A sounding source isn't necessarily audible. Measure how far the
     // most audible 120 ms rises above its own local background. Keep
     // the rail rumble in that background so even the axles must carry.
     async function presence(place){
       const duration=4,rate=24000
       const full=await hear(place,{duration,rate})
       const actions=await hear(place,{duration,rate,actionsOnly:true})
       const win=.12*rate
       let strongest=0
       for(let i=.16*rate;i+win<duration*rate;i+=.06*rate){
         let direct=0,bed=0
         for(let j=i;j<i+win;j++){
           direct+=actions.left[j]**2+actions.right[j]**2
           bed+=(full.left[j]-actions.left[j])**2+(full.right[j]-actions.right[j])**2
         }
         strongest=Math.max(strongest,direct/Math.max(1e-20,bed))
       }
       return {db:10*Math.log10(Math.max(1e-12,strongest)),peak:full.stats().peak}
     }
     // Ask the same cameras that frame the live valleys for their actual
     // listening positions. No renderer or second roster of poses is needed.
     function preview(period,width,height){
       const p={width,height,period,traceEra:true,bank:1,entire:true,at:ShanCourse.whole(width,height)}
       let eye
       ShanCourse.foldedGaze(p,{pose(v){eye=v},render(){}},1000,1,0,true)
       return eye
     }
     const eras=[]
     for(let period=0;period<ShanPlaces.eras.length;period++){
       eras.push({name:ShanPlaces.eras[period][1],city:await presence(ShanCourse.era(period)),
         ridge:await presence(preview(period,390,844)),life:await presence(preview(period,1440,900))})
     }
     // Skimming an era every frame must neither trigger nine noises
     // in succession nor carry the bronze tone over a hand performance.
     const skim=(await hear(ShanCourse.era(0),{duration:2.2,rate:24000,actionsOnly:true,
       change:t=>ShanCourse.era(Math.round(t/.08)%9)})).stats()
     const rests=[]
     for(const flag of ['quiet','playing','practice']){
       rests.push((await hear(ShanCourse.era(1),{[flag]:true,actionsOnly:true})).stats().peak)
     }
     const facing=[]
     for(const yaw of [0,Math.PI]){
       const heard=await hear({x:2,z:45,span:198,yaw},{duration:2.3,actionsOnly:true})
       facing.push(heard.stats().pan)
     }
     const levels={}
     for(const id of ['flame','pots','metal','caravan','lotus','wine','steppe','windGrass','herd','observer','he','ferry','guest',
       'nightBell','pine','cold','market','cliff','horse','snowfall','fire','rail','commute','switchback','turnout','beiping','locust']){
       levels[id]=(await hear(id)).stats()
     }
     const ring=await hear('commute',{duration:2.6,actionsOnly:true,change:t=>({elapsed:t+(88-ShanStreet.offset(8))/4.14-1.2})})
     const cycle=[ring.stats(.35,1),ring.stats(1.23,1.59)]
     const far=(await hear({x:ShanPlaces.scroll.center,z:15,span:2280})).stats()
     const held={}
     for(const flag of ['quiet','playing','practice'])held[flag]=(await hear('caravan',{[flag]:true})).stats()
     const turn=[]
     for(const yaw of [0,Math.PI]){
       turn.push((await hear({x:-749,z:-67,span:5,yaw},{duration:4.6,rate:48000})).stats())
     }
     const distant=(await hear({x:-749,z:-67,span:180,yaw:0},{duration:4.6,rate:48000})).stats()
     // Crossing each midpoint must neither mute the field nor introduce a
     // step. Compare rendered samples on either side with identical timing.
     const edges=[]
     for(let i=1;i<ShanPlaces.eras.length;i++){
       const x=(ShanPlaces.eras[i-1][0]+ShanPlaces.eras[i][0])/2
       const near=dx=>hear({x:x+dx,z:-240,span:87},{duration:.91})
       const a=await near(-.2),b=await near(.2)
       let delta=0
       for(let j=0;j<a.left.length;j++)delta+=(a.left[j]-b.left[j])**2
       const rms=a.stats().rms
       edges.push({x,rms,ratio:Math.sqrt(delta/a.left.length)/rms})
     }
     const steam=await hear('turnout',{duration:19,rate:24000,actionsOnly:true})
     const reversing=[steam.stats(5,9),steam.stats(12,14),steam.stats(16,18.8)]
     const train=await hear({x:ShanPlaces.lookup.rail.pin[0],z:6,span:12,yaw:0},{duration:16,rate:48000})
     const rail=[train.stats(.5,1.6),train.stats(3.2,4.2),train.stats(10.1,11.4),train.stats(13.7,14.6)]
     // Listen from the default bridge view and one pullback. A passing
     // wheel joint should rise above the river and the steady rail wash.
     const bridge=ShanPlaces.pose(ShanPlaces.lookup.rail.view)
     const crossings=[await presence(bridge),await presence({...bridge,span:140})]
     const jump=await hear('rail',{duration:5,change:(t,sound)=>{
       if(t>=4)sound.dispose()
       else if(t>=2&&t<2.81){sound.stop();return false}
       if(t>1&&t<3)return ShanPlaces.pose(ShanPlaces.lookup.cold.view)
     }})
     const switchSide=[jump.stats(.4,.94),jump.stats(1.6,1.95),jump.stats(2.36,2.77),jump.stats(3.5,3.93),jump.stats(4.48,4.98)]
     // Drive the ear from actual reef positions and wave phases, then
     // compare pressure in each 160 ms interval with the rendered RMS.
     const root=new THREE.Group(),ground={height:()=>0}
     root.position.set(-820,0,265)
     const cape=ShanHeadland(THREE,root,ground)
     const {breaker}=ShanSurf(THREE,root,ground,{uniforms:{},fragmentShader:''},cape)
     const {x,z}=ShanPlaces.pose(ShanPlaces.lookup.foam.view)
     const surge=(extra={},opts={})=>hear('foam',{rate:24000,...opts,
       change:t=>({swell:1,surf:breaker(t,x,z,1),...extra})})
     const storm=await surge({},{duration:10}),sea={storm:storm.stats()}
     const signal=[],level=[],wind=[],rustle=[]
     const grass=ShanPlaces.pose(ShanPlaces.lookup.grass.view)
     const field=await hear('grass',{rate:24000,duration:10,change:t=>({surf:breaker(t,grass.x,grass.z,0)})})
     for(let t=.64;t<9.75;t+=.16){
       signal.push(breaker(t,x,z,1))
       level.push(storm.stats(t+.04,t+.2).rms)
       wind.push(ShanHeadland.gust(t+.053*(grass.x+820)+.123*(grass.z-265)))
       rustle.push(field.stats(t+.04,t+.2).rms)
     }
     const sum=a=>a.reduce((n,v)=>n+v,0)
     function unit(a){
       const mean=sum(a)/a.length,b=a.map(v=>v-mean),norm=Math.hypot(...b)
       return b.map(v=>v/norm)
     }
     function correlation(a,b){
       const v=unit(b)
       return sum(unit(a).map((u,i)=>u*v[i]))
     }
     sea.correlation=correlation(signal,level)
     sea.stems=correlation(wind,rustle)
     // In a complete roll distant actions must be sparse and softer than
     // what one hears at a settlement. Opening a score still takes priority.
     const all=ShanCourse.whole(1440,900)
     const broad=await hear(all,{duration:24,rate:24000,actionsOnly:true})
     const panorama={...broad.stats(),first:broad.stats(.02,1.5).peak,occupied:0}
     for(let i=0;i<24;i++)if(broad.stats(i+.001,i+1).peak>.0001)panorama.occupied++
     panorama.muted=(await hear(all,{playing:true,duration:6,actionsOnly:true})).stats().peak
     // Correlate actual sound pressure with the wave passing the viewer.
     // First isolate the wind, then listen to just the two animals.
     const air=await hear('windGrass',{duration:14,rate:24000,quiet:true})
     const grassEye=ShanPlaces.pose(ShanPlaces.lookup.windGrass.view)
     const pressure=[],gust=[]
     for(let t=.54;t<13.77;t+=.16){
       gust.push(ShanMeadow.windAt(grassEye.x,grassEye.z,t))
       pressure.push(air.stats(t+.045,t+.205).rms)
     }
     const steppe={correlation:correlation(gust,pressure),herd:[],drive:[]}
     for(const yaw of [0,Math.PI]){
       const calls=await hear('windGrass',{rate:24000,duration:10,actionsOnly:true,change:()=>({yaw})})
       steppe.herd.push([calls.stats(.7,3.9),calls.stats(4.15,9.95)])
       const motor=await hear('observer',{change:()=>({yaw})})
       steppe.drive.push(motor.stats().pan)
     }
     steppe.rest=(await hear('windGrass',{rate:24000,duration:10,practice:true,actionsOnly:true})).stats().peak
     // The village is within the audible horizon by distance, but behind
     // a ridge. Its chickens and dogs cannot follow us onto the pasture.
     const upland={...ShanPlaces.pose(ShanPlaces.lookup.steppe.view),span:202}
     const birds=await hear(upland,{rate:24000,duration:1,actionsOnly:true})
     steppe.early=birds.stats().peak
     // Listen across the same scene as the viewpoint settles, approaches
     // the brazier and returns to the silent lake. Check the actual output,
     // not the enabled state of a source or its target gain.
     const snow=await hear('snowfall',{duration:10,rate:24000,
       change:t=>t>2&&t<6?ShanPlaces.pose(ShanPlaces.lookup.fire.view):null})
     const scenes={
       lake:[snow.stats(.5,2),snow.stats(2.7,5.9),snow.stats(6.9,9.8)],
       spark:(await hear('snowfall',{duration:8,rate:24000,actionsOnly:true})).stats().peak,
       dyke:(await hear({x:1166,z:3,span:110,yaw:0},{duration:5,rate:24000,actionsOnly:true})).stats().peak,
       village:[],brook:[],stove:[]
     }
     for(const yaw of [0,Math.PI]){
       const opts={rate:24000,change:()=>({yaw})}
       // Same seed: hens in one courtyard, then a dog across the lane.
       const farm=await hear('spring',{...opts,actionsOnly:true})
       scenes.village.push([farm.stats(.38,1.59).pan,farm.stats(1.86,2.66).pan])
       scenes.stove.push((await hear('fire',{...opts,actionsOnly:true})).stats().pan)
       // Opening the text leaves only moving water and air below it.
       scenes.brook.push((await hear('horse',{...opts,duration:6,quiet:true})).stats().pan)
     }
     scenes.xiao=[]
     for(const highWater of [0,1])scenes.xiao.push((await hear('zhao',{rate:24000,duration:4,change:()=>({highWater})})).stats(.75,3.95))
     sea.outside=(await hear('cold',{change:()=>({surf:1,swell:1,cosmos:1})})).stats()
     sea.calm=(await hear('foam',{rate:24000,change:t=>({surf:breaker(t,x,z,0)})})).stats()
     sea.night=(await surge({cosmos:1})).stats()
     sea.turn=[]
     for(const yaw of [-Math.PI/2,Math.PI/2])sea.turn.push((await surge({yaw})).stats().pan)
     sea.recording=(await surge({},{playing:true})).stats()
     const ebb=await hear('foam',{rate:24000,change:t=>({swell:1,surf:t>.95&&t<1.7?1:0})})
     sea.ebb=[ebb.stats(1.49,1.68),ebb.stats(1.88,2.04),ebb.stats(2.9,3.18)]
     return {levels,cycle,far,turn,distant,held,edges,reversing,rail,crossings,switchSide,eras,skim,rests,facing,sea,panorama,steppe,scenes}
   })
   if(process.env.VERBOSE)console.dir(results,{depth:null})
   const {levels,far,turn,distant,held,edges,reversing,rail,switchSide,eras,skim,rests,facing,sea,panorama,steppe}=results
   const [before,bell]=results.cycle
   assert(bell.peak>.001&&bell.peak<.16&&bell.rms>before.rms*2,'passing bicycle bell '+JSON.stringify(results.cycle))
   for(const {name,city,ridge,life} of eras){
     for(const frame of [city,ridge,life]){
       assert(frame.db>(name==='近现代'?-8:-3)&&frame.db<14&&frame.peak<.12,name+' '+JSON.stringify(frame))
     }
   }
   assert(skim.peak<1e-6,'triggered an event while skimming')
   assert(panorama.peak>.0001&&panorama.peak<levels.wine.peak*.33,'distant sound pressure')
   assert(panorama.occupied<12&&panorama.first===0&&panorama.muted===0,'leave silence in the open roll')
   assert(steppe.correlation>.85,'meadow wind must follow the grass')
   assert(steppe.rest===0&&steppe.early===0,'isolate the meadow from extraneous sounds')
   assert(steppe.drive[0]-steppe.drive[1]>.011,'the telescope mount turns with the ear')
   const {lake,spark,dyke,village,brook,stove,xiao}=results.scenes
   console.log('洨河 RMS 平水、涨水',xiao.map(v=>v.rms.toFixed(6)))
   assert(xiao[0].rms>0&&xiao[1].rms>1.15*xiao[0].rms&&xiao[1].peak<1,'audible current through the shoulders without clipping')
   assert(spark===0&&dyke===0,'no distant stove, drips or birds on the snowy lake')
   assert(Math.max(lake[0].rms,lake[2].rms)*4<lake[1].rms,'quiet returns outside the pavilion')
   assert(stove[0]<-.07&&stove[1]>.07,'brazier bearing')
   assert(brook[0]-brook[1]>.22,'stream should remain on the bridge side')
   assert(village[0][0]<-.12&&village[0][1]>.1&&village[1][0]>.12&&village[1][1]<-.1,
     'the two courtyards should exchange sides')
   console.log('Village calls, stream and brazier turn with the listener · lake / stove / lake RMS',
     lake.map(v=>v.rms.toFixed(6)).join(' / '))
   for(let i=0;i<2;i++){
     const l=steppe.herd[0][i],r=steppe.herd[1][i]
     assert(l.pan<-.23&&r.pan>.23&&l.peak>.001&&r.peak<.09,'turn beside the herd')
   }
   console.log('Prairie wind correlation',steppe.correlation.toFixed(3),'· distant life in',panorama.occupied,'of 24 seconds')
   assert(rests.every(peak=>peak<1e-6),'distant events audible over silence, recording or practice')
   assert(facing[0]>.25&&facing[1]<-.25,'the distant oar should turn with the observer')
   for(const [name,s] of Object.entries(levels)){
     assert(s.rms>1e-5&&s.peak<.23&&s.colour>0,name+' '+JSON.stringify(s))
   }
   assert(far.rms>0&&far.rms<levels.caravan.rms*.42)
   assert(levels.cold.rms<levels.market.rms*.12)
   assert(held.quiet.rms<levels.caravan.rms*.52)
   assert(held.playing.rms<held.quiet.rms*.52)
   assert(held.practice.rms<held.playing.rms*.52)
   assert(turn[0].pan>.07&&turn[1].pan<-.07,'caravan must change side on turning')
   assert(distant.rms<turn[0].rms*.58&&distant.colour<turn[0].colour,'distant caravan')
   for(const edge of edges)assert(edge.rms>1e-4&&edge.ratio<.02,'jump at '+edge.x)
   assert(reversing[0].peak>.0001&&reversing[2].peak>.0001,'wheels arrive and depart')
   assert(reversing[1].peak<1e-5,'no wheel impacts while reversing at the station')
   assert(rail[0].pan<-.08&&rail[1].pan>.08,'train passes from left to right')
   assert(rail[2].pan<-.08,'train on the opposite track heads west')
   assert(rail[3].rms<rail[0].rms*.58,'trains recede')
   for(const pass of results.crossings)
     assert(pass.db>0&&pass.db<10&&pass.peak<.18,'train from the riverbank '+JSON.stringify(pass))
   assert(switchSide[1].rms<switchSide[0].rms*.09,'inactive side still sounding')
   assert(switchSide[2].peak<1e-6&&switchSide[3].rms>switchSide[0].rms*.55,'mute and return')
   assert(switchSide[4].peak<1e-6,'dispose')
   assert(sea.correlation>.72,'audible swell must follow the rocks')
   assert(sea.stems>.7,'rustling must follow the bending grasses')
   for(const metric of Object.keys(sea.outside)){
     assert(Math.abs(sea.outside[metric]-levels.cold[metric])<1e-7,'shore leaked into another scene')
   }
   assert(sea.storm.rms>1.45*sea.calm.rms&&sea.storm.peak<.18,'wind and surf levels')
   assert(sea.turn[0]>.18&&sea.turn[1]<-.18,'reef bearing')
   assert(sea.night.rms<.8*sea.storm.rms&&sea.recording.rms<.23*sea.storm.rms,'night and playback')
   const [crash,spray,drain]=sea.ebb
   assert(crash.rms>spray.rms&&spray.rms>1.2*drain.rms&&spray.colour>drain.colour,'foam tail')
   if(process.env.LIVE)await fold(p)
   assert.deepEqual(errors,[])
   console.log(eras.length+' eras at three scales, '+Object.keys(levels).length+' sites, 8 boundaries, oar, caravan & train direction, skimming, distance, quiet, listening, practice and disposal at 24/44.1/48 kHz. Wave correlation '+sea.correlation.toFixed(3)+', grass '+sea.stems.toFixed(3))
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
