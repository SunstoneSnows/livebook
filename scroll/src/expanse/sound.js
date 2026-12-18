// Distance and orientation govern level and pan. Contemporary performance,
// synthetic ambience and freely struck chimes have separate gain paths.
window.ShanEar=function(ringAt=()=>{},ac=new AudioContext()){
 const out=ac.createGain(),bed=ac.createGain()
 out.gain.value=0;out.connect(ac.destination);bed.connect(out);bed.gain.value=.19
 const cross=CrossingSound(ac,bed)
 let fingers=null,playingByHand=false,duet=null
 // Heard from the open courtyard and from either seat. Scene breathing
 // and synthesized plucks share the phrase clock, not fingering. A short
 // lookahead schedules the attacks between frames, including quick rolls.
 const room=ac.createGain(),direction=ac.createStereoPanner(),wall=ac.createBiquadFilter()
 room.gain.value=0;wall.type='lowpass'
 room.connect(wall).connect(direction).connect(out)
 let players,through=-1
 function chamber(pos,amount,muted){
   const score=window.ShanNightMusic?.phrase
   if(!score||!amount||muted){
     if(through>=0){players?.damp();through=-1;room.gain.setTargetAtTime(0,ac.currentTime,.071)}
     return
   }
   const {x,z,yaw,span,elapsed}=pos,{max,min,hypot,cos,sin,floor}=Math
   const dx=216.05-x,dz=5.45-z,distance=hypot(dx,dz)
   const near=1/max(1,.115*span+.32*distance)
   const inside=min(1,max(0,(18-span)*.1))*min(1,max(0,(10-distance)*.21))
   const acoustic=amount*(.15+.36*near)*(.69+.31*inside)
   const pan=(dx*cos(yaw)-dz*sin(yaw))/max(1.9,distance)
   approach(direction.pan,pan*.73)
   approach(wall.frequency,1040+8650*near*(.23+.77*inside))
   approach(room.gain,acoustic)
   const {period,notes}=score
   if(!Number.isFinite(elapsed))return
   if(through<elapsed-.14||through>elapsed+.36)through=elapsed-.018
   const end=elapsed+.118,now=ac.currentTime
   for(let lap=floor(through/period);lap<=floor(end/period);lap++){
     for(const [second,index,weight] of notes){
       const when=lap*period+second
       if(when<through||when>=end)continue
       players??=ShanStrings.create(ac,room,noise)
       const tone=ShanStrings.note('pipa',index)
       players.play(tone,.75+.068*Math.sin(2.57*second),weight,0,now+when-elapsed)
     }
   }
   through=end
 }
 function cadence(){return duet??=ShanCadence(ac,out)}
 let last=-1,alive=true,enabled=false
 // Touch-down and a wheel turn can arrive before the browser grants
 // playback. Only while blocked, try again in the release/key gesture.
 // A system interruption can return an already-enabled context to this
 // state. Never take a later gesture as permission to undo a manual mute.
 const gestures=['pointerup','touchend','keydown','click']
 let armed=false
 function watch(){
   const pending=alive&&enabled&&(ac.state==='suspended'||ac.state==='interrupted')
   if(pending===armed)return
   armed=pending
   for(const event of gestures){
     if(armed)document.addEventListener(event,unlock,{capture:true,passive:true})
     else document.removeEventListener(event,unlock,true)
   }
 }
 function unlock(){
   if(alive&&enabled&&ac.state!=='running'&&ac.state!=='closed'){
     ac.resume().then(watch,watch)
   }
 }
 ac.addEventListener('statechange',watch)
 // Long resonances and scheduled notes should not start up again a
 // second after a mute. Only this ear's gestures belong to this set.
 const voices=new Set()
 function launch(src,...args){
   voices.add(src)
   src.onended=()=>voices.delete(src)
   src.start(...args)
 }
 const noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 const score=ShanSoundscape(ac,out,noise)
 // The engine and churn move with the double-decker, independently of the
 // local surf. Build the voices only on first entry and release on leaving.
 let harbour=null
 function crossing(pos,amount){
   if(!amount){
     if(harbour){
       const {gain,sources}=harbour
       approach(gain.gain,0,.043)
       for(const src of sources)src.stop(ac.currentTime+.24)
       harbour=null
     }
     return
   }
   if(!harbour){
     const gain=ac.createGain(),pan=ac.createStereoPanner(),sources=[]
     gain.gain.value=0;gain.connect(pan).connect(out)
     for(const [freq,v] of [[46,.19],[92,.34],[138,.15],[185.6,.045],[0,.83]]){
       const src=freq?ac.createOscillator():ac.createBufferSource()
       const amp=ac.createGain();amp.gain.value=v
       if(freq){src.frequency.value=freq;src.connect(amp)}
       else{
         const foam=ac.createBiquadFilter();foam.type='bandpass'
         foam.frequency.value=690;foam.Q.value=.61
         src.buffer=noise;src.loop=true;src.connect(foam).connect(amp)
       }
       amp.connect(gain);src.start();sources.push(src)
     }
     harbour={gain,pan,sources}
   }
   const {x,z,yaw=0,elapsed=0}=pos,boat=ShanHarbour.crossing(elapsed)
   const dx=ShanPlaces.scroll.bay+boat.x-x,dz=boat.z-z,d=Math.max(8,Math.hypot(dx,dz))
   approach(harbour.pan.pan,.86*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/d)
   approach(harbour.gain.gain,amount*Math.min(.113,2.41/d)*(.94+.051*Math.sin(27*elapsed)))
 }
 let valley=null,pendingCall=-1,water=null
 // The central current is diffuse, while the fall is a fixed source on
 // one wall. Spray near the listener moves with the speed of the skiff.
 function makeWater(){
   const bands=[]
   for(const [type,hz,q,offset] of [['lowpass',193,.64,.2],['bandpass',650,.54,1.43],['highpass',1940,.41,2.86],['bandpass',3190,.74,.974]]){
     const src=ac.createBufferSource(),band=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner()
     src.buffer=noise;src.loop=true;src.start(0,offset)
     band.type=type;band.frequency.value=hz;band.Q.value=q
     g.gain.value=0
     src.connect(band).connect(p).connect(g).connect(out)
     bands.push({src,band,p,g})
   }
   return {
     pose(pos,k){
       const {x,z,yaw=0,channelSpeed=0,rise=0,chill=0,clearStream=0}=pos
       const {sin,cos,max,min,hypot}=Math,t=ac.currentTime
       const dx=ShanChannel.axis(-114)+6.4-x,dz=-114-z,d=hypot(dx,dz)
       const pan=(dx*cos(yaw)-dz*sin(yaw))/max(2,d)
       const fall=10.5/hypot(8.2,d),r=channelSpeed/7
       const turn=sin(1.47*t+.7*sin(2.1*t))
       const flow=.705+.105*sin(.83*t)+rise*1.52-.2*chill-.35*clearStream
       const crest=.85+.24*turn
       const levels=[.201*(flow+.48*fall),.033*(flow+fall+.54*r*crest),.012*fall*(.89+.142*sin(2.06*t)),.012*r*crest]
       const pans=[-.24,.32+.46*fall*pan,.93*pan,.72*turn]
       approach(bands[0].band.frequency,182+32*turn+73*rise)
       approach(bands[3].band.frequency,2500+981*crest+750*sin(t*7.14))
       bands.forEach(({p,g},i)=>{
         approach(p.pan,Math.min(1,Math.max(-1,pans[i])))
         approach(g.gain,k*levels[i])
       })
     },
     stop(){for(const {src,g} of bands){approach(g.gain,0,.05);src.stop(ac.currentTime+.35)}}
   }
 }
 function stillValley(){
   pendingCall=-1
   valley?.stop()
   water?.stop();water=null
 }
 function riverside(pos,k){
   if(k<.001||!window.ShanChannel){if(water)stillValley();return}
   if(!valley&&window.ShanGibbon)valley=ShanGibbon(ac,out)
   water??=makeWater()
   water.pose(pos,k)
   valley?.pose(pos,true)
   if(pendingCall>ac.currentTime&&k>.3){valley?.call();pendingCall=-1}
 }
 function echoValley(){pendingCall=ac.currentTime+.59}
 // Split modes continue beating after the higher partials of the
 // temple bell disappear. The delayed arrival comes from the far bank.
 const templeBus=ac.createGain(),direct=ac.createStereoPanner(),bank=ac.createStereoPanner()
 const delay=ac.createDelay(.7),cliffs=ac.createBiquadFilter(),bounce=ac.createGain()
 delay.delayTime.value=.267;cliffs.frequency.value=468;bounce.gain.value=.247
 const tail=ac.createGain()
 tail.gain.value=0;templeBus.gain.value=.43
 templeBus.connect(direct).connect(tail).connect(out)
 templeBus.connect(delay).connect(cliffs).connect(bounce).connect(bank).connect(tail)
 let lastChime=-40,nextChime=-1
 function toll(){
   if(!enabled||!alive||lastChime>ac.currentTime-1.46)return false
   lastChime=ac.currentTime;nextChime=lastChime+28+Math.random()*16
   const t=lastChime+.081
   const bronze=[
     [84.18,.163,12.7],[84.58,.067,11.3],[170.12,.088,9.4],
     [171.08,.051,8.6],[217.3,.033,6.28],[302.26,.021,4.93],
     [354.62,.034,4.4],[493.32,.026,3.65],[634.1,.021,2.6],
     [720.5,.009,1.44],[963.4,.008,.92],[1247,.003,.62]
   ]
   for(const [f,level,len] of bronze){
     const o=ac.createOscillator(),g=ac.createGain(),rise=.014+Math.min(.056,4.68/f)
     o.frequency.value=f
     g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(level,t+rise)
     g.gain.exponentialRampToValueAtTime(.00003,t+len)
     o.connect(g).connect(templeBus);launch(o,t);o.stop(t+len+.018)
   }
   const knock=ac.createBufferSource(),band=ac.createBiquadFilter(),v=ac.createGain()
   band.type='lowpass';band.frequency.value=327;band.Q.value=1.23
   v.gain.setValueAtTime(.012,t);v.gain.linearRampToValueAtTime(.39,t+.016)
   v.gain.exponentialRampToValueAtTime(.0001,t+.31)
   knock.buffer=noise;knock.connect(band).connect(v).connect(templeBus)
   launch(knock,t,.2,.36)
   return true
 }
 const approach=(p,v,lag=.108)=>p.setTargetAtTime(v,ac.currentTime,lag)
 // An original percussion miniature. Neither a sample of a troupe nor
 // a transcription of a local pattern. Its accents share the joint clock.
 let pit=null,scheduled=-1
 function shadowBeat(pos,weight,muted){
   const scene=window.ShanShadow
   if(!scene||muted||!weight||pos.manualShadow||!Number.isFinite(pos.shadowTime)){
     if(pit&&scheduled>=0)approach(pit.bus.gain,0,.021)
     scheduled=-1;return
   }
   if(!pit){
     const bus=ac.createGain(),pan=ac.createStereoPanner(),tone=ac.createBiquadFilter()
     bus.gain.value=0;tone.type='lowpass'
     bus.connect(tone).connect(pan).connect(out)
     // Precompute the skin's quick pitch drop, woody attack, and slow
     // beat between very close pairs of inharmonic metal resonances.
     function sample(type){
       const rate=ac.sampleRate
       const buf=ac.createBuffer(1,Math.round(rate*[.18,.79,2.07][type]),rate)
       const data=buf.getChannelData(0)
       const partials=[
         [[816,1,34],[1338,.81,59],[1940,.36,64],[2839,.51,65]],
         [[141,1,7.8],[217,.66,10.8],[297,.35,15],[326,.18,19],[481,.21,25],[830,.11,34]],
         [[427,.44,3.3],[431,.265,3.3],[675,.34,2.82],[1136,.25,3.9],[1313,.21,4.6],[1817,.17,5.6],[2409,.16,6],[2416,.185,6.2],[3704,.214,8.3],[4820,.1,12]]
       ][type]
       const {sin,exp,PI}=Math
       let v=0,slow=0
       for(let j=0;j<data.length;j++){
         const t=j/rate
         let sum=0
         const phase=type===1?t+.0057*(1-exp(-t*67)):type===2?t-.008*(1-exp(-t*6)):t
         for(const [hz,g,d] of partials)sum+=g*sin(2*PI*hz*phase)*exp(-t*d)
         v+=.42*(a[j]-v);slow+=.08*(v-slow)
         data[j]=.37*(1-exp(-t*1750))*(sum+(v-slow)*[2.31,1.48,.72][type]*exp(-t*[112,97,12][type]))
       }
       return buf
     }
     pit={bus,pan,tone,buffers:[0,1,2].map(sample)}
   }
   const {span,x,z,yaw,shadowTime:clock}=pos
   const {cos,sin,max,hypot,floor}=Math
   const dx=1722.4-x,dz=-118-z,reach=hypot(dx,dz),near=1/max(1,.082*span+.074*reach)
   approach(pit.pan.pan,.56*(dx*cos(yaw)-dz*sin(yaw))/max(3.1,reach))
   approach(pit.bus.gain,weight*near*.59,.05)
   approach(pit.tone.frequency,1400+near*7450)
   const horizon=clock+.128,now=ac.currentTime
   if(scheduled<clock-.115||scheduled>clock+.3)scheduled=clock-.031
   for(let j=floor(scheduled/scene.period);j<=floor(horizon/scene.period);j++){
     for(const [start,type,power] of scene.beats){
       const time=j*scene.period+start
       if(time<scheduled||time>=horizon)continue
       const source=ac.createBufferSource(),hit=ac.createGain()
       hit.gain.value=power*[.58,.85,.83][type]
       source.buffer=pit.buffers[type]
       source.playbackRate.value=1+.026*sin(time*5.46)
       source.connect(hit).connect(pit.bus)
       launch(source,now+max(0,time-clock))
     }
   }
   scheduled=horizon
 }
 function enable(on){
   if(!alive&&on)return
   enabled=on;watch()
   const t=ac.currentTime
   out.gain.cancelScheduledValues(t)
   if(on){
     unlock()
     // The environment has its own slow entrance. A deliberate first
     // tap on a bell must still have an attack.
     approach(out.gain,.79,.003)
   }else{
     approach(out.gain,0,.008)
     out.gain.setValueAtTime(0,t+.076)
     for(const source of voices)source.stop(t+.071)
     voices.clear()
     grain(null)
     last=-1
     crossing(null,0);cross.stop();score.stop();shadowBeat(null,0,true);stillValley();duet?.stop();chamber(null,0,true);red('end')
   }
 }
 function pose(pos,quiet){
   if(!alive||!enabled||armed)return
   const t=ac.currentTime
   if(t-last<.076)return
   last=t
   const {x,z,span,yaw=0}=pos,{hypot,sin,cos,min,max,log}=Math
   const boats=hypot(x+58,z-110)
   const stage=max(0,min(1,(78-boats)/47))*max(0,min(1,(170-span)/99))
   const bx=-58-x,bz=107-z
   const bearing=(bx*cos(yaw)-bz*sin(yaw))/max(6,hypot(bx,bz))
   // Keep moving toward the pipa without crossing the far side of
   // CrossingSound's depth curve. At the musician's elbow its travel
   // should settle, not fade as if the listener had left the boat.
   const near=max(.21,min(3.17,1+log(123/span)*.82))
   const climate=ShanWeather.volume(x,z,span)
   const veil=playingByHand?0:1-Math.max(climate.frost,climate.midnight*.95,climate.grove*.92,climate.cliff)
   const recording=window.ShanMusicEar?.active()||pos.wind||!!window.Listening?.isPlaying()
   if(duet&&(recording||playingByHand))duet.stop()
   const playing=recording||!!duet?.status()
   riverside(pos,(climate.gorge||0)*(playing||playingByHand||pos.paper||quiet?0:1))
   shadowBeat(pos,climate.lantern,playing||playingByHand||pos.paper||quiet)
   chamber(pos,climate.banquet,playing||playingByHand||pos.paper||quiet)
   if(voice&&climate.cliff<.002)red('end')
   const facing=(dx,dz)=>(dx*cos(yaw)-dz*sin(yaw))/max(.85,hypot(dx,dz))
   approach(under.pan,facing(584.32-x,107.24-z)*.62)
   approach(over.pan,facing(585.86-x,106.85-z)*.62)
   approach(cove.gain,climate.cliff*(playing?.19:1)*min(1,8/max(1,hypot(585-x,107-z))))

   const sourceX=174-x,sourceZ=92.5-z
   const range=hypot(sourceX,sourceZ)
   const angle=(sourceX*cos(yaw)-sourceZ*sin(yaw))/max(1,range)
   approach(direct.pan,angle*.89);approach(bank.pan,-.52*angle)
   approach(tail.gain,climate.midnight*((playing||playingByHand)?.13:1)*min(1.38,44/max(24,range)))
   if(climate.midnight<.06)nextChime=-1
   else if(!playing&&!playingByHand&&!quiet&&climate.midnight>.61){
     if(nextChime<0)nextChime=t+.4
     if(t>=nextChime&&toll())ringAt(t)
   }
   const bay=window.ShanHarbour&&x>1950?max(0,min(1,(185-hypot(x-ShanPlaces.scroll.bay,z-12))/90,(274-span)/175)):0
   crossing(pos,quiet||playing||playingByHand?0:bay)
   score.pose(pos,quiet,climate,playing,playingByHand)
   approach(bed.gain,(playing?0:.31)*veil*stage)
   if(stage<.001||veil<.001)cross.stop()
   else cross.pose(3,max(.29,near*Math.min(1,26/max(1,boats))),bearing,quiet||playing)
 }
 function strike(f,pan=0,other){
   if(!enabled)enable(true)
   const t=ac.currentTime,p=ac.createStereoPanner()
   p.pan.value=pan;p.connect(out)
   // Alternate the two measured fundamentals on one resonator. The upper
   // partials and envelopes are synthetic, shared by both blows on this bell.
   const base=Math.min(f,other),decay=Math.pow(390/base,.31)
   for(const [hz,level,d] of [[f,.161,2.85],[other,.009,.42],[base*1.93,.067,1.32],
     [base*2.73,.043,.89],[base*4.08,.052,.67],[base*6.17,.035,.39],
     [base*8.61,.026,.23]]){
     if(hz>=ac.sampleRate*.46)continue
     const o=ac.createOscillator(),g=ac.createGain()
     o.frequency.value=hz;o.connect(g).connect(p)
     g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.58*level,t+.003)
     g.gain.exponentialRampToValueAtTime(.0001,t+d*decay)
     launch(o,t);o.stop(t+d*decay+.01)
   }
   // A short wooden impact precedes the much longer ring.
   const tap=ac.createBufferSource(),wood=ac.createBiquadFilter(),gain=ac.createGain()
   tap.buffer=noise;wood.type='bandpass';wood.frequency.value=Math.min(4400,base*7+640)
   wood.Q.value=.91
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.067,t+.001)
   gain.gain.exponentialRampToValueAtTime(.0001,t+.037)
   tap.connect(wood).connect(gain).connect(p);launch(tap,t,.3,.04)
 }
 function drum(){
   if(!enabled)enable(true)
   const now=ac.currentTime
   for(const [f,amp,len] of [[82,.28,1.27],[123,.15,.82],[180,.077,.62],[289,.047,.36],[535,.029,.13]]){
     const o=ac.createOscillator(),g=ac.createGain()
     o.frequency.setValueAtTime(f*1.38,now);o.frequency.exponentialRampToValueAtTime(f,now+.046)
     g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.56*amp,now+.002)
     g.gain.exponentialRampToValueAtTime(.0001,now+len)
     o.connect(g).connect(out);launch(o,now);o.stop(now+len+.02)
   }
 }
 let lastGust=-10
 function rustle(){
   if(!enabled||!alive)return
   const now=ac.currentTime
   if(now-lastGust<1.3)return
   lastGust=now
   const source=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain()
   source.buffer=noise;source.loop=true;f.type='bandpass';f.frequency.value=690;f.Q.value=.86
   source.connect(f).connect(v).connect(tail)
   v.gain.setValueAtTime(0,now)
   v.gain.linearRampToValueAtTime(.078,now+.93);v.gain.exponentialRampToValueAtTime(.00001,now+4.71)
   launch(source,now,Math.random()*noise.duration);source.stop(now+4.72)
 }
 // The reply is a contemporary sketch for this boat, without a claim
 // about the tune in the rhapsody. A reflected breath reaches the bank.
 const cove=ac.createGain(),walls=ac.createDelay(.5),echo=ac.createGain(),low=ac.createBiquadFilter()
 cove.gain.value=0;walls.delayTime.value=.142;echo.gain.value=.217;low.frequency.value=1360
 cove.connect(out);cove.connect(walls).connect(low).connect(echo).connect(out)
 const under=ac.createStereoPanner(),over=ac.createStereoPanner()
 over.connect(cove);under.connect(cove)
 let voice=null,lastHit=-1
 function red(which){
   const t=ac.currentTime
   if(which!=='knock'&&voice){
     voice.gain.setTargetAtTime(0,t,.057)
     const old=voice
     setTimeout(()=>old.disconnect(),520)
     voice=null
   }
   if(which==='end'||!alive||!enabled)return
   function hiss(bus,start,len,freq,amp,q){
     const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
     src.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=q
     g.gain.setValueAtTime(.00001,start);g.gain.exponentialRampToValueAtTime(amp,start+Math.min(.044,len*.12))
     g.gain.exponentialRampToValueAtTime(.00001,start+len)
     src.connect(f).connect(g).connect(bus);launch(src,start,.1+Math.random(),len)
   }
   if(which==='knock'){
     if(t-lastHit<.113)return
     lastHit=t
     for(const [f,amp,len] of [[112,.233,.28],[223,.11,.187],[317,.064,.212],[558,.038,.088],[735,.043,.061]]){
       const o=ac.createOscillator(),g=ac.createGain()
       o.frequency.setValueAtTime(f*1.09,t);o.frequency.exponentialRampToValueAtTime(f,t+.019)
       g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(amp,t+.004)
       g.gain.exponentialRampToValueAtTime(.00001,t+len)
       o.connect(g).connect(under);launch(o,t);o.stop(t+len)
     }
     hiss(under,t,.047,1644,.137,.94)
     return
   }
   voice=ac.createGain();voice.gain.value=.39;voice.connect(over)
   const tune=[[0,.89,392],[1.07,.44,440],[1.62,1.28,587.33],[3.51,.25,659.26],[3.82,.67,587.33],[4.53,1.76,440],[6.68,1.87,392]]
   for(const [begin,duration,hz] of tune){
     const start=t+begin+.033,end=start+duration
     const vibrato=ac.createOscillator(),depth=ac.createGain()
     vibrato.frequency.value=4.35+Math.random()*.6
     depth.gain.setValueAtTime(.33,start)
     depth.gain.linearRampToValueAtTime(8.9,start+duration*.7)
     depth.gain.linearRampToValueAtTime(1,end+.18)
     vibrato.connect(depth);launch(vibrato,start);vibrato.stop(end+.24)
     const harmonic=[[1,.193],[2,.028],[3,.012],[4,.003],[5,.0014]]
     for(const [k,level] of harmonic){
       const o=ac.createOscillator(),amp=ac.createGain()
       depth.connect(o.detune)
       o.frequency.setValueAtTime(hz*k*(begin>0?.971:.936),start)
       o.frequency.exponentialRampToValueAtTime(hz*k,start+.082)
       o.frequency.setValueAtTime(hz*k,end-.058)
       o.frequency.exponentialRampToValueAtTime(hz*k*.967,end+.189)
       amp.gain.setValueAtTime(.00001,start)
       amp.gain.linearRampToValueAtTime(level,start+Math.min(.175,duration*.32))
       amp.gain.linearRampToValueAtTime(level*.66,end-.06)
       amp.gain.exponentialRampToValueAtTime(.00001,end+.201)
       o.connect(amp).connect(voice);launch(o,start);o.stop(end+.22)
     }
     hiss(voice,start-.018,duration+.094,hz*3,.066,3.2)
     hiss(voice,start,.13,2394,.033,.87)
   }
 }
 function footstep(pan,timber){
   if(!enabled||!alive||playingByHand||window.Listening?.isPlaying())return
   const now=ac.currentTime,p=ac.createStereoPanner()
   p.pan.value=pan;p.connect(out)
   const k=.93+Math.random()*.14
   for(const [time,freq,dur,q,level] of timber?
     [[0,139,.144,3.6,.127],[.025,410,.117,4,.041],[.048,1130,.082,.65,.018]]:
     [[0,255,.086,.92,.086],[.051,1640,.119,.67,.038]]){
     const t=now+time,src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
     src.buffer=noise;f.type='bandpass';f.frequency.value=freq*k;f.Q.value=q
     g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(level,t+.012)
     g.gain.exponentialRampToValueAtTime(.00001,t+dur)
     src.connect(f).connect(g).connect(p);launch(src,t,Math.random()*2,dur)
   }
 }
 // A single breath per gesture. The study supplies reference intervals,
 // not an impulse response. Keep the sustained pitch fixed for comparison.
 let windNote=null
 function flute(hz){
   if(!alive||!enabled||!(hz>0))return
   unlock()
   const now=ac.currentTime,rate=ac.sampleRate
   if(windNote){
     windNote.gain.setTargetAtTime(0,now,.009)
     windNote=null
   }
   const buffer=ac.createBuffer(1,Math.ceil(rate*1.36),rate)
   const wave=buffer.getChannelData(0),{sin,cos,PI,exp,random}=Math
   const step=2*PI*hz/rate,res=.968,pole=2*res*cos(step),shine=2*.89*cos(3.33*step)
   // The sustained parts of the public Xiao Bai Cai test have very
   // little upper partial energy, particularly above the upper D.
   // Follow a smooth register trend, not the 8-bit recording's hiss.
   const upper=Math.max(0,Math.min(1,(hz-945)/695))
   const h2=.022*exp(-1.26*upper),h3=.0059*exp(-1.11*upper),h4=.0039*exp(-1.27*upper)
   let p=0,prev=0,v=0,u=0,z=0,phase=0
   for(let i=0;i<wave.length;i++){
     const t=i/rate,n=random()-.5
     // Breath at the lip and a softer air resonance in the bore.
     const low=pole*p-res*res*prev+(n-z)*.19,high=shine*v-.89*.89*u+(n-z)*.39
     prev=p;p=low;u=v;v=high;z=n
     const air=(1-exp(-62*t))*exp(-Math.max(0,t-.834)*14)
     const x=Math.max(0,t-.022),strike=exp(-x*25)
     const breath=air*(1-strike)*(1-strike)*(.945+.029*sin(27*t)+.017*sin(35*t))
     phase+=step*(1-.013*strike)
     const harmonics=sin(phase)+(h2+.031*strike)*sin(phase*2+.56)+h3*sin(phase*3+.33)+h4*sin(phase*4)
     wave[i]=.098*(breath*harmonics+air*(.255*low+.042*high)*(.76+1.88*strike))
   }
   const src=ac.createBufferSource()
   src.buffer=buffer;windNote=ac.createGain()
   src.connect(windNote).connect(out);launch(src,now)
 }
 // Grains bounce separately. The scrape follows the edge, including
 // pauses half-way through a drag. Turning an empty vessel stays quiet.
 let sweep=null,spill='',nextGrain=0
 const kernels=new Map()
 function handful(kind){
   if(kernels.has(kind))return kernels.get(kind)
   const rate=ac.sampleRate,hit=kind==='rim'
   const buf=ac.createBuffer(1,Math.ceil(rate*(hit?.22:.123)),rate)
   const data=buf.getChannelData(0)
   const {exp,PI,sin,random}=Math
   for(let j=0;j<(hit?3:kind==='sweep'?48:85);j++){
     const start=hit?0:Math.floor(rate*.079*random())
     const f=hit?[259,711,1739][j]:780+random()*(kind==='fill'?3600:2800)
     const strength=hit?.021-j*.006:.008+.019*random()
     const decay=hit?.042-j*.01:.0007+random()*.0027
     for(let i=start;i<Math.min(start+rate*decay*6,data.length);i++){
       const t=(i-start)/rate
       const grain=sin(2*PI*f*t)+.41*(random()-.5)
       data[i]+=strength*exp(-t/decay)*grain
     }
   }
   kernels.set(kind,buf)
   return buf
 }
 function grain(state){
   if(!state||!enabled||!alive||armed||playingByHand||window.Listening?.isPlaying()){
     sweep=null;spill='';nextGrain=0;return
   }
   const {swept,flowing,phase}=state,now=ac.currentTime
   const rim=sweep!==null&&sweep<1&&phase==='level'
   const moving=sweep!==null&&swept>sweep&&phase==='sweeping'
   const kind=rim?'rim':flowing||(moving?'sweep':'')
   sweep=swept
   if(!kind){spill='';return}
   if(now<nextGrain&&kind===spill)return
   nextGrain=now+.063;spill=kind
   const src=ac.createBufferSource(),pan=ac.createStereoPanner()
   src.buffer=handful(kind)
   src.playbackRate.value=.87+.23*Math.random()
   pan.pan.value=flowing?-.17:(swept-.5)*.76
   src.connect(pan).connect(out);launch(src,now)
 }
 // A wet brush crossing the form is dark and slow. Lighter, sharper
 // bands follow the curled edge of paper; a dropped sort rings briefly.
 function paper(move){
   if(!alive||!enabled)return
   const now=ac.currentTime
   const strikes=({ink:3,rub:4,couplet:6,swap:2})[move]||1
   const hard=['pick','couplet','swap'].includes(move)
   for(let i=0;i<strikes;i++){
     const t=now+i*({ink:.33,rub:.187,couplet:.143,swap:.26}[move]||0)+(move==='lift'?.16:0)
     const duration=hard?.063:move==='lift'?.59:move==='paper'?.41:move==='ink'?.24:.143
     const pitch=hard?1400:move==='lift'?3600:move==='ink'?640:1770
     const src=ac.createBufferSource(),band=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner()
     src.buffer=noise;band.type='bandpass';band.Q.value=hard?5.8:.98
     band.frequency.setValueAtTime(pitch*(.8+.26*Math.random()),t)
     band.frequency.exponentialRampToValueAtTime(pitch*(move==='lift'?1.66:.64),t+duration)
     p.pan.value=move==='lift'?-.4:move==='pick'?.26:.18*(2*(i%2)-1)
     g.gain.setValueAtTime(.0001,t)
     g.gain.exponentialRampToValueAtTime(hard?.44:.084,t+duration*(hard?.06:.32))
     g.gain.linearRampToValueAtTime(.001,t+duration)
     src.connect(band).connect(g).connect(p).connect(out)
     launch(src,t,Math.random()*2,duration+.006)
   }
 }
 function drop(pan){
   if(!enabled||!alive)return
   const now=ac.currentTime
   const p=ac.createStereoPanner()
   p.pan.value=pan;p.connect(out)
   for(const [f,len,level] of [[488,.127,.065],[793,.081,.031],[1415,.029,.017]]){
     const o=ac.createOscillator(),g=ac.createGain()
     o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(f*1.81,now+len*.839)
     g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(level,now+.006)
     g.gain.exponentialRampToValueAtTime(.0001,now+len)
     o.connect(g).connect(p);launch(o,now);o.stop(now+len+.04)
   }
 }
 function strings(){
   fingers??=ShanStrings.create(ac,ac.destination,noise)
   return fingers
 }
 function practice(on){
   // Do not let the river recording or the banquet phrase carry over
   // into a comparison of two isolated pitches between pose updates.
   if(on&&!playingByHand){
     cross.stop();chamber(null,0,true);shadowBeat(null,0,true);duet?.stop()
     approach(bed.gain,0,.009)
   }
   if(!on&&playingByHand)fingers?.damp()
   playingByHand=on
 }
 return {echoValley,cadence,cadenceNow:()=>duet?.status(),strings,practice,enable,paper,grain,flute,footstep,red,pose,strike,drum,drop,toll,rustle,invite:cross.invite,dispose(){
   alive=false;ac.removeEventListener('statechange',watch)
   duet?.dispose();practice(false);enable(false);score.dispose()
   setTimeout(()=>ac.close().catch(()=>{}),700)
 }}
}
