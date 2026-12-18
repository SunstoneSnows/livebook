// Original study 潮回 · two pentatonic phrases connected by the same mi.
// The score shown in a reader's own PDF is independent of this music.
window.ShanCadence=function(ac,destination){
 'use strict'
 const {min,max,round,sin,cos,PI,exp}=Math,tau=2*PI
 const bpm=80,unit=60/bpm/4,rate=32000,split=32*unit,duration=80*unit+.9
 // Pitch, duration in sixteenths, weight. First a climbing ripple,
 // then a longer arc that comes back to the opening re.
 const bars=[
   [[2,3,87],[3,1,66],[5,2,92],[6,2,72]],
   [[11,4,96],[6,2,67],[5,1,79],[3,1,67]],
   [[5,2,88],[2,2,72],[3,1,63],[5,1,72],[2,2,75]],
   [[3,8,89]],
   [[3,2,88],[5,2,73],[6,3,89],[11,1,69]],
   [[12,4,96],[11,1,66],[6,1,75],[5,2,67]],
   [[6,3,85],[11,1,67],[13,2,92],[12,2,78]],
   [[11,3,87],[6,1,76],[5,2,81],[6,2,69]],
   [[3,2,77],[5,1,71],[6,1,62],[5,2,80],[3,2,68]],
   [[2,8,78]]
 ]
 const notes=[],steps={1:-14,2:-12,3:-10,5:-7,6:-5} // G3 is 14 semitones below A4.
 for(const [i,bar] of bars.entries()){
   let beat=8*i
   for(const [pitch,n,weight] of bar){
     const degree=pitch%10,octave=pitch>10?1:0
     const hz=440*2**((steps[degree]+12*octave)/12)
     const part=beat===24?'tail':beat===32?'head':null
     notes.push({phrase:i<4?0:1,note:degree+(octave?'\u0307':''),degree,octave,hz,
       bar:i+1,at:beat*unit,length:n*unit,weight:weight/100,join:!!part,part})
     beat+=n
   }
 }
 function randomSource(seed){
   return ()=>((seed=seed*16807%2147483647)/1073741823.5)-1
 }
 // Render on first play only. Keep the entire articulation and note clock
 // in one buffer so a slow frame, a suspended context or a seek cannot
 // split the two B3s (4.50–6.00 and 6.00–6.375).
 function perform(){
   const buffer=ac.createBuffer(1,round(rate*duration),rate),x=buffer.getChannelData(0)
   const random=randomSource(469)
   const smooth=t=>{const u=min(1,max(0,t));return u*u*(3-2*u)}
   // Damp the upper modes sooner than the fundamental. Successive fingers
   // touch different points of the string and excite different partials.
   function pluck(t,hz,force,ring,bend=1){
     const offset=round(t*rate),length=round(ring*rate)
     const touch=.177+.033*random(),level=.167*force
     const string=new Float32Array(length+round(rate*.007))
     function mode(f,amp,loss){
       const r=exp(-loss/rate),w=tau*f/rate,k=2*r*cos(w)
       let a=0,b=amp*sin(w)
       const count=min(string.length,round(6*rate/loss))
       for(let j=0;j<count;j++){
         string[j]+=b
         const next=k*b-r*r*a
         a=b;b=next
       }
     }
     for(let h=1;h<=18;h++){
       const f=hz*h*(1+.000018*(h*h-1))
       const spectrum=sin(PI*h*touch)/sin(PI*touch)/h**1.69
       mode(f,level*spectrum*(1+.096*random()),2.08+.37*h+.148*h*h)
     }
     // Soundboard and nail.
     mode(211,level*.116,32);mode(461,level*.124,51)
     mode(743,level*.093,77);mode(1783,level*.053,96)
     // A tiny pitch rise from string tension at release, then the pull
     // of the left hand. Keep the hand stiller on the shared mi.
     const tension=bend*(.01+.006*random()),pulse=bend*random()*.0038
     let pos=0
     for(let j=0;j<length;j++){
       const k=Math.floor(pos),t=j/rate
       const v=string[k]+(pos-k)*(string[k+1]-string[k])
       x[offset+j]+=v*smooth(t/.004)*smooth((ring-t)/.061)
       pos+=1+tension*exp(-t/.029)+pulse*sin(tau*4.47*t)
     }
     let edge=0
     for(let i=0;i<rate*.064;i++){
       edge+=.34*(random()-edge)
       x[offset+i]+=edge*level*.51*min(1,i/27)*exp(-i/(rate*.013))
     }
   }
   // Air starts a little before the stable pitch. Finger changes overlap
   // within a breath. The slow pulse deepens only on the longer tones.
   function blow(n,prev){
     const {hz,at,length,weight,part,bar}=n
     const first=part==='head',last=bar===10
     const tongue=first||prev.hz===hz
     const rise=tongue?.070:.041,release=last?.58:tongue?.098:.069
     const start=at-(first?0:.021)+.006*random()*(first?0:1),end=at+length+(last?.048:.024)
     const bend=first?-.014:tongue?-.043:max(-.051,min(.046,(prev.hz/hz-1)*.23))
     const depth=first?.001:.0078
     let phase=0,air=0,wood=0,drift=0
     const speed=tau*(4.7+random()*.4),startPhase=PI*random()
     for(let j=round(start*rate);j<round(end*rate);j++){
       const t=j/rate-start,left=end-j/rate
       const push=smooth(t/rise)*smooth(left/release)
       const vibrato=sin(speed*t+startPhase+.29*sin(t*13))*smooth(t/.32)
       const pressure=weight*push*(.89+.091*sin(PI*t/length)+.076*vibrato)
       const noise=random()
       air+=.47*(noise-air);wood+=.17*(air-wood);drift+=.014*(noise-drift)
       const pitch=1+bend*exp(-t/.026)+depth*vibrato+.018*drift-(last?.028:0)*exp(-left/.19)
       phase+=tau*hz/rate*pitch
       const a=sin(phase),b=cos(phase),s=2*a*b,c=1-2*a*a
       const body=a+(.036+.184*pressure)*(s+.49*c)
         +.084*(s*b+c*a)+.067*c*s+.018*(2*c*c-1)*a
       const breath=(air-wood)*(.176+.31*exp(-t/.056))*(1+.52*a)
       x[j]+=.157*(pressure*(1+drift*.23)*body+breath*weight*smooth(t/.019)*smooth(left/release))
     }
   }
   for(const [i,n] of notes.entries()){
     const {at,hz,length,weight,part}=n
     if(part==='tail'){
       // One written half note. A soft roll keeps its pitch audible
       // until the next phrase takes it over with a new breath.
       // Re-excite the ringing string on the next whole cycle to
       // preserve its fundamental instead of cancelling it mid-roll.
       const roll=[[0,1],[.137,.63],[.238,.57],[.332,.51],[.42,.54],
         [.506,.59],[.601,.57],[.708,.55],[.81,.51],[.928,.47],[1.05,.41],[1.19,.36]]
       for(const [i,[dt,v]] of roll.entries()){
         const t=round(dt*hz)/hz
         const end=roll[i+1]?roll[i+1][0]+.053:length-.046
         pluck(at+t,hz,v,end-t,.35)
       }
     }else if(n.phrase===0){
       pluck(at+random()*.008*(i?1:0),hz,weight,length+.078)
     }else{
       blow(n,notes[i-1])
       if(n.bar>=8&&at%1.5===0)pluck(at+.014,hz,.51*weight,length+.095)
     }
   }
   return buffer
 }
 // A few early reflections over a soft, decorrelated decay. The gain
 // after both paths is the only connection to the world's shared bus.
 function reflections(){
   const ir=ac.createBuffer(2,round(.78*ac.sampleRate),ac.sampleRate)
   const random=randomSource(8350),level=.018*Math.sqrt(44100/ac.sampleRate)
   for(let ch=0;ch<2;ch++){
     const x=ir.getChannelData(ch)
     let air=0
     for(let j=round(.039*ac.sampleRate);j<x.length;j++){
       air=.62*air+.38*random()
       x[j]=air*level*exp(-7.3*j/ac.sampleRate)
     }
     for(const [time,gain] of [[.027,.115],[.048,-.079],[.091,.061]]){
       x[round((time+.005*ch)*ac.sampleRate)]=gain
     }
   }
   return ir
 }
 let music,ir,active,disposed=false
 function stop(){
   if(!active)return
   const {gate,source,start}=active,now=ac.currentTime
   active=null
   gate.gain.setValueAtTime(1,now)
   gate.gain.linearRampToValueAtTime(0,now+.016)
   source.stop(now<=start?now:now+.016)
 }
 function start(phrase=0){
   if(disposed||ac.state==='closed')return false
   stop()
   music??=perform();ir??=reflections()
   const source=ac.createBufferSource(),wet=ac.createConvolver(),gate=ac.createGain()
   source.buffer=music;wet.normalize=false;wet.buffer=ir
   source.connect(wet).connect(gate);source.connect(gate);gate.connect(destination)
   source.onended=()=>{
     source.disconnect();wet.disconnect();gate.disconnect()
     if(active?.source===source)active=null
   }
   const offset=phrase===1?split:0,start=ac.currentTime
   active={source,gate,start,offset}
   source.start(start,offset)
   return true
 }
 function status(){
   if(!active||ac.state==='closed')return null
   const {start,offset}=active,seconds=max(0,ac.currentTime-start),time=seconds+offset
   if(time>=duration)return null
   let i=notes.length-1
   while(i>0&&notes[i].at>time)i--
   const {at,weight,...note}=notes[i]
   return {...note,onset:at-offset,seconds,duration:duration-offset,bpm}
 }
 return {start,stop,status,dispose(){stop();disposed=true;music=ir=null}}
}
