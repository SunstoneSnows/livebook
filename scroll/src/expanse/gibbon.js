// 三峡 · a vocal and acoustic interpretation of the two texts.
// The voices and the valley impulse are synthesized here. No field recordings.
window.ShanGibbon=function(ac,destination){
 'use strict'
 const {sin,cos,abs,max,min,PI,hypot,exp,round}=Math,TAU=2*PI
 const river=window.ShanChannel
 const clip=t=>min(1,max(0,t))
 function smooth(t){t=clip(t);return t*t*(3-2*t)}
 const fade=(a,b,x)=>smooth((x-a)/(b-a))

 // One row is a breath position in seconds, fundamental in Hz, pressure,
 // opening of the mouth and roughness. Silence between breaths belongs to
 // the phrase. Two banks use separate vocal ranges and different cadences.
 const contours=[
   // A broken ascent, a very long crest and a catch as the breath runs out.
   [[0,306,0,.08,.64],[.12,344,.085,.15,.63],[.23,401,.28,.23,.45],
    [.3,363,.07,.15,.63],[.41,437,.16,.21,.67],[.52,591,.62,.46,.32],
    [.585,754,.86,.81,.16],[.7,794,.96,.87,.14],[.845,723,.69,.76,.12],
    [1.07,776,.88,.83,.15],[1.28,725,.75,.72,.11],[1.44,744,.68,.67,.16],
    [1.61,698,.73,.62,.25],[1.71,663,.56,.53,.28],[1.8,516,.31,.35,.65],
    [1.86,477,.08,.26,.67],[1.96,552,.42,.42,.32],[2.11,556,.46,.46,.18],
    [2.27,488,.22,.24,.52],[2.42,378,.09,.15,.78],[2.62,327,0,.03,.83]],
   // Far ridge, two breaths separated by an open interval.
   [[0,365,0,.14,.68],[.125,488,.18,.24,.6],[.16,621,.61,.48,.18],
    [.22,633,.56,.38,.21],[.29,516,.26,.25,.49],[.4,390,0,.1,.78],
    [.62,454,0,.11,.62],[.76,552,.17,.24,.41],[.825,805,.7,.59,.24],
    [.95,837,.91,.73,.05],[1.15,882,.87,.82,.09],[1.29,846,.69,.75,.22],
    [1.37,712,.18,.59,.62],[1.42,791,.67,.69,.13],[1.6,712,.48,.43,.21],
    [1.67,581,.23,.27,.53],[1.84,446,0,.12,.73]],
   // Nearer, lower, with a brief split register on the turn.
   [[0,294,0,.1,.68],[.12,353,.2,.19,.63],[.23,443,.55,.35,.37],
    [.36,421,.14,.32,.46],[.445,611,.93,.65,.27],[.58,657,.87,.78,.09],
    [.73,636,.69,.67,.11],[.86,684,.84,.74,.21],[.985,619,.76,.67,.16],
    [1.09,578,.45,.48,.33],[1.17,406,.26,.21,.78],
    [1.29,421,.19,.24,.63],[1.49,319,0,.07,.86]],
   // The answering animal does not sustain a full cry every time.
   [[0,423,0,.07,.65],[.08,518,.31,.26,.48],[.135,641,.58,.45,.26],
    [.23,588,.29,.31,.42],[.32,407,0,.11,.61],[.385,445,0,.12,.59],
    [.46,579,.45,.36,.32],[.523,706,.54,.51,.22],[.59,674,.33,.41,.3],
    [.73,466,0,.1,.54],[.967,442,0,.13,.61],[1.061,588,.3,.26,.53],
    [1.18,819,.89,.65,.11],[1.325,798,.77,.71,.13],[1.431,826,.61,.69,.19],
    [1.52,652,.32,.44,.39],[1.659,525,.19,.26,.55],[1.79,474,0,.12,.78]],
   [[0,329,0,.05,.74],[.15,368,.13,.17,.56],[.21,465,.26,.29,.41],
    [.31,401,0,.16,.57],[.62,444,0,.23,.59],[.69,604,.61,.43,.27],
    [.84,651,.79,.59,.14],[1.02,722,.81,.73,.08],[1.19,701,.65,.65,.14],
    [1.29,568,.43,.56,.36],[1.44,626,.74,.53,.19],
    [1.56,633,.68,.51,.23],[1.65,524,.34,.34,.56],[1.87,380,.07,.12,.72],
    [2.09,340,0,.09,.83]]
 ]
 const samples=[],rate=22050
 function breath(id){
   if(samples[id])return samples[id]
   const points=contours[id],buf=ac.createBuffer(1,Math.ceil(points.at(-1)[0]*rate),rate)
   const wave=buf.getChannelData(0)
   let seed=53917+id*17303
   const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648)
   let phase=0,irregular=0,wind=0,air=0,previous=0,peak=0,step=0,quiver=0
   let l=0,ll=0,m=0,mm=0,h=0,hh=0,a,b,c
   let pitch=0,open=0,power=0,rough=0,flutter=0,target=0
   for(let i=0;i<wave.length;i++){
     const t=i/rate
     if(i%16===0){
       while(t>points[step+1][0])step++
       const p=points[step],q=points[step+1],u=(t-p[0])/(q[0]-p[0])
       const k=.39*u+.61*smooth(u)
       pitch=p[1]+(q[1]-p[1])*k
       power=p[2]+(q[2]-p[2])*k
       open=p[3]+(q[3]-p[3])*k
       rough=p[4]+(q[4]-p[4])*k
       // Broad, moving resonances. The first follows the voice only
       // partly, so the timbre thins out just past the crest.
       a=1.951*cos(TAU*(375+.25*pitch+227*open)/rate)
       b=1.917*cos(TAU*(1055+463*open+93*rough)/rate)
       c=1.854*cos(TAU*(2310+492*open)/rate)
       wind+=.063*(noise()-wind)
       target+=.18*(noise()-target)
       quiver=.008*sin(31*t+1.45*sin(9*t))
     }
     flutter+=.009*(target-flutter)
     irregular+=.116*(noise()-irregular)
     const bend=.072*wind+(.059+.098*rough)*flutter+(.035+.123*rough)*irregular
     phase+=PI*pitch/rate*(1+bend+quiver)
     if(phase>TAU)phase-=TAU
     const split=sin(phase),pulse=2*split*cos(phase),swing=1-2*split*split
     const third=.89*pulse*(3-4*pulse*pulse)+.45*swing*(4*swing*swing-3)
     // Alternate cycles weaken on a strained attack. Aspiration passes
     // through the same vocal tract even when the periodic source fails.
     const hiss=noise()
     air+=.37*(hiss-air)
     const throat=(pulse+(.6+.42*open)*pulse*swing+.153*third)*
       (1+rough*.91*split+.61*wind+.66*flutter)+rough*.72*split
     const excitation=throat+(.87+rough*3.8)*hiss
     const low=a*l-.9516*ll+.0088*excitation
     const mid=b*m-.9187*mm+.029*excitation
     const high=c*h-.8593*hh+.089*excitation
     ll=l;l=low;mm=m;m=mid;hh=h;h=high
     const voice=.73*low+.51*mid+.162*high+.15*throat+(.064+rough*.21)*air
     previous+=.064*(power-previous)
     const x=previous*voice
     wave[i]=x/(1+.29*abs(x))
     peak=max(peak,abs(wave[i]))
   }
   const gain=1/max(.001,peak)
   for(let i=0;i<wave.length;i++)wave[i]*=gain
   return samples[id]=buf
 }

 // One irregular, stereo reflection field for the gorge. The first
 // opposing wall is a separate path below. Distant inlets return a few
 // distinct syllables, then increasingly dense, darker, diffuse sound.
 let impulse
 function walls(){
   if(impulse)return impulse
   const hz=ac.sampleRate
   impulse=ac.createBuffer(2,Math.ceil(hz*4.86),hz)
   for(let ch=0;ch<2;ch++){
     const a=impulse.getChannelData(ch)
     let seed=317+ch*741,lo=0,g=0,alpha=0
     for(let i=0;i<a.length;i++){
       if(!(i%128)){
         const t=i/hz
         alpha=1-exp(-TAU*(634+1710*exp(-t*.97))/hz)
         g=fade(.117,.32,t)*exp(-.81*(t-.22))*fade(4.85,4.31,t)*
           (1+.22*sin(11*t+ch)+.11*cos(24*t-ch))*.94/Math.sqrt(hz)
       }
       seed=Math.imul(1664525,seed)+1013904223|0
       lo+=alpha*(seed/2147483648-lo)
       a[i]=g*lo
     }
     for(const [delay,level] of [[.253,.19],[.456,.26],[.71,.182],[1.086,.148],[1.51,.094],[1.93,.071],[2.38,.053],[2.91,.041],[3.55,.023]]){
       const j=round(hz*(delay+.017*sin(delay*32+ch*2.1)))
       const polarity=sin(delay*43+ch)>0?1:-1
       a[j]+=polarity*level*.51;a[j+1]+=polarity*level*.33;a[j+2]+=polarity*level*.16
     }
   }
   return impulse
 }
 let scene=null,last=null,serial=0
 const set=(param,n,t,initial)=>initial?param.value=n:param.setTargetAtTime(n,t,.084)
 function enter(){
   const bus=ac.createGain(),tail=ac.createConvolver(),send=ac.createGain(),gate=ac.createGain()
   tail.normalize=false;tail.buffer=walls()
   send.connect(tail).connect(bus);bus.connect(gate).connect(destination)
   scene={bus,send,gate,voices:new Set(),next:0,free:0,side:serial%2?-1:1}
 }
 function orient(v,listener,initial=false){
   const {x,z,yaw,speed}=listener,t=ac.currentTime
   const dx=v.x-x,dz=v.z-z,d=hypot(dx,dz,v.height)
   // Direct and reflected paths turn with the listener, even during
   // a head turn against the boat's direction of travel.
   const bearing=u=>(u*cos(yaw)-dz*sin(yaw))/max(12,hypot(u,dz))
   const rx=v.mirror-x,echo=hypot(rx,dz,v.height)
   const along=river.heading(z)
   const radial=speed*(dx*sin(along)+dz*cos(along))/d
   const far=fade(27,84,d)
   set(v.src.playbackRate,v.rate*(1+radial/343),t,initial)
   set(v.level.gain,.091*v.strength*35/hypot(d,21),t,initial)
   set(v.air.frequency,2510-1530*far,t,initial)
   set(v.direct.pan,.77*bearing(dx),t,initial)
   set(v.returning.pan,.69*bearing(rx),t,initial)
   set(v.lag.delayTime,max(.048,(echo-d)/343+.036),t,initial)
 }
 function call(){
   if(!scene||!last||ac.state==='closed')return false
   const now=ac.currentTime,s=scene
   if(now<s.free)return false
   const {x,z,speed,autumn}=last,moving=speed>.45
   const side=s.side
   const id=moving?[2,1,4,3,0,1,2,3][serial%8]:autumn||serial%2===0?0:4
   // An occasional short response begins on the second breath.
   const skip=moving&&serial%8===5?.55:0
   const ahead=moving?14+8*sin(2.38*serial):side===1?-14:20
   const reach=max(-240,min(-5,z+ahead))
   const offset=river.width(reach)+8+2.1*cos(1.8*serial)
   const src=ac.createBufferSource(),level=ac.createGain(),air=ac.createBiquadFilter()
   const direct=ac.createStereoPanner(),returning=ac.createStereoPanner()
   const lag=ac.createDelay(.35),stone=ac.createBiquadFilter(),reflection=ac.createGain()
   const v={src,level,air,direct,returning,lag,x:river.axis(reach)+side*offset,z:reach,
     mirror:river.axis(reach)-side*(offset+2*river.width(reach)),
     height:20.5+6.1*sin(1.71*serial+.4),strength:.932+.143*sin(serial*2.77+.65),
     rate:(autumn?.878:moving?1.019:.965)+.046*sin(1.717*serial)}
   src.buffer=breath(id)
   const d=hypot(v.x-x,v.z-z,v.height)
   air.type=stone.type='lowpass';air.Q.value=stone.Q.value=-2
   stone.frequency.value=1580;reflection.gain.value=autumn?.53:.396
   src.connect(air).connect(level).connect(direct).connect(s.bus)
   level.connect(lag).connect(stone).connect(reflection).connect(returning).connect(s.bus)
   level.connect(s.send)
   orient(v,last,true)
   s.voices.add(v)
   src.onended=()=>s.voices.delete(v)
   src.start(now+d/343+.038,skip)
   const duration=(src.buffer.duration-skip)/v.rate
   const gap=.18+.76*(1-cos(serial*2.13+.56*sin(.481*serial)))
   s.side=-side
   s.free=now+max(1.28,duration*.71)
   // On shore leave room for the entire tail. Under way, a new call
   // can begin on the other wall before the previous echo has faded.
   s.next=now+(moving?duration*.89+gap:16.2+5.7*cos(serial*2.32))
   serial++
   return true
 }
 function stop(){
   if(!scene)return
   // Mute after all the paths. A new visit gets a clean delay line
   // and convolver, so stopping and immediately returning cannot replay
   // a previous bend's tail. Only the immutable buffers are reused.
   const t=ac.currentTime
   scene.gate.gain.setValueAtTime(1,t)
   scene.gate.gain.linearRampToValueAtTime(0,t+.031)
   for(const v of scene.voices)v.src.stop(t+.033)
   scene=null;last=null
 }
 function pose(pos,on=true){
   if(!on||!pos||!river||ac.state==='closed')return stop()
   const {x,z,span,yaw=0,gorgeSeason=0,channelSpeed=0}=pos
   const season=round(gorgeSeason)
   if(!Number.isFinite(x+z+span+yaw+channelSpeed+gorgeSeason)||season===2||span>=174||z< -270||z>6)return stop()
   const level=fade(174,20,span)*fade(-270,-232,z)*fade(6,-9,z)*
     fade(29,7,abs(x-river.axis(z))-river.width(z))
   if(level<.0001)return stop()
   const speed=min(22,abs(channelSpeed)),autumn=season===3
   const fresh=!scene,now=ac.currentTime
   if(fresh)enter()
   if(last&&(last.speed>.45)!==(speed>.45))scene.next=now+(speed>.45?.1:13)
   if(last&&last.autumn!==autumn)scene.next=now+.14
   last={x,z,yaw,speed,autumn}
   set(scene.bus.gain,level,now,fresh)
   set(scene.send.gain,autumn?1.24:speed>.45?.85:.98,now,fresh)
   for(const v of scene.voices)orient(v,last)
   if(now>=scene.next)call()
 }
 return {pose,call,stop}
}
