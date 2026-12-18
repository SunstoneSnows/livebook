// The same fractional-delay string model drives the two instruments. The
// nut/tail is 0 and the bridge 1. A player's left hand shortens the string,
// while the contact of the right hand determines the spectrum of the attack.
window.ShanStrings=(()=>{
 'use strict'
 const {abs,min,max,floor,ceil,round,log2,exp,sin,cos,sqrt,PI}=Math,tau=PI*2
 const clamp=(a,b,c)=>min(c,max(b,a))
 const tunings={pipa:[45,50,52,57],qin:[36,38,41,43,45,48,50]}
 const hui=[1/8,1/6,1/5,1/4,1/3,2/5,1/2,3/5,2/3,3/4,4/5,5/6,7/8]
 const partial=[8,6,5,4,3,5,2,5,3,4,5,6,8]
 const names='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
 const positions='一 二 三 四 五 六 七 八 九 十 十一 十二 十三 十四 十五 十六 十七 十八 十九 二十 二十一 二十二 二十三 二十四 二十五 二十六 二十七 二十八 二十九 三十 三十一'.split(' ')
 // Low-to-high storage follows the soundboard in front of the observer.
 // In pipa notation string I is 子, the highest string. Guqin I is the lowest.
 const number=(kind,i)=>kind==='pipa'?4-i:i+1
 // WKU Table 7, 山口 to 廿五品. The board does not carry the lowest two
 // courses to the highest frets. Six xiang precede the numbered pin.
 const pipaStops=[21,24,31,31]
 const fretAt=fret=>1-2**(-fret/12)
 function note(kind,i,mode='open',u=.76){
   const base=440*2**((tunings[kind][i]-69)/12)
   let f=base,where='',stop=0,multiple=1,fret=0
   if(mode==='harmonic'&&kind==='qin'){
     const j=hui.reduce((a,x,b)=>abs(u-x)<abs(u-hui[a])?b:a,0)
     multiple=partial[j];f=base*multiple;stop=hui[j];where=positions[12-j]+'徽泛音'
   }else if(mode==='stop'&&kind==='qin'){
     // Include the first hui. Sliding past it is bounded at the marked
     // position, so the rendered string and the displayed frequency agree.
     const first=hui[hui.length-1]
     stop=clamp(u,0,first);f=base/(1-stop)
     where=u>first?'按音 · 一徽止':'按音'
   }else if(mode==='stop'&&kind==='pipa'){
     fret=max(1,round(-log2(1-clamp(u,0,.999))*12))
     if(fret>pipaStops[i])return null
     stop=fretAt(fret);f=base/(1-stop)
     where='第'+(fret<=6?positions[fret-1]+'相':positions[fret-7]+'品')+' · 升'+positions[fret-1]+'个半音'
   }else if(kind==='pipa'&&mode==='roll'){
     where='轮指拟声'
   }else{
     mode='open';where=kind==='qin'?'散音':'空弦'
   }
   const m=round(69+12*log2(f/440)),name=names[m%12]+(floor(m/12)-1)
   const label=(kind==='qin'?positions[i]:['缠','老','中','子'][i])+'弦'
   return {kind,i,mode,f,stop,where,label,name,multiple,fret,number:number(kind,i)}
 }
 // Radiated partial amplitudes, not samples. Each pair of envelopes is
 // relative to the attack (roughly 27 ms) and its decay at 360 ms.
 // See sound/SOURCES.md for the reference takes. Interpolate across the
 // register rather than transposing one sound over a whole instrument.
 const qinBody=[
   [65,[6,5,8,18,25,70,17,36,21,12,6,14,4,10,12,18],[4,4,7,12,14,48,9,20,11,6,2,7,1,4,5,7]],
   [98,[7,22,36,63,36,38,11,7,5,13,9,9,3,7,4,2],[4,16,25,38,19,21,6,3,3,6,3,3,1,3,2,1]],
   [131,[9,25,76,18,20,7,12,25,11,4,13,4,3,8,8,3],[4,17,52,13,9,4,7,15,8,3,2,2,2,4,3,1]],
   [148,[10,58,64,36,20,9,7,8,5,8,4,5,4,4,4,2],[5,39,39,22,11,4,2,3,2,3,1,1,1,1,1,1]],
   [197,[39,55,31,16,42,26,6,4,4,10,7,4,13,5,2,2],[29,46,25,18,21,11,2,2,1,3,1,1,1,1,0,0]],
   [261,[37,69,17,49,11,4,3,2,7,7,12,3],[30,44,17,22,6,4,2,1,2,2,2,1]],
   [415,[80,42,24,12,8,5,6,5],[51,20,7,4,2,1,1,0]]
 ]
 const pipaBody=[
   [110,[5,4,7,10,21,75,12,6,9,13,16,13,10,11,18,7],[2,2,5,4,12,30,7,4,4,4,4,8,5,4,6,2]],
   [148,[5,4,7,67,43,27,20,34,11,7,5,8,14,4,7,20],[2,2,2,30,19,9,7,6,5,3,3,2,6,1,2,1]],
   [221,[6,20,79,9,11,10,10,6,6,4,5,8,3,3,2,2],[2,7,25,4,5,5,3,2,2,1,1,2,1,1,1,0]],
   [331,[17,80,32,17,12,20,11,9,6,3,3,6,3,4,3,1],[7,29,11,6,4,4,5,2,2,1,1,2,1,1,0,0]],
   [374,[10,59,70,18,16,4,3,7,11,3,4,10,7,8,8,1],[4,15,27,2,4,2,1,1,1,1,1,1,1,1,1,0]],
   [447,[19,81,20,15,8,28,4,10,17,17,10,3,4,1,3,3],[7,23,4,7,2,2,1,1,1,1,1,1,0,0,0,0]],
   [660,[91,19,14,7,6,4,3,3,1,1],[27,5,3,1,1,1,0,0,0,0]]
 ]
 function radiation(f,pipa,v,part,sr,rnd){
   const bank=pipa?pipaBody:qinBody
   let i=1
   while(i<bank.length-1&&bank[i][0]<f)i++
   const a=bank[i-1],b=bank[i]
   const w=clamp(log2(f/a[0])/log2(b[0]/a[0]),0,1)
   const coeff=(row,k)=>(a[row][k]||0)*(1-w)+(b[row][k]||0)*w
   // A few single-cycle tables per pluck. Crossfading their modes keeps
   // the cost per output sample constant even for long open strings.
   const size=512,on=new Float32Array(size+1),carry=new Float32Array(size+1),tail=new Float32Array(size+1)
   const count=min(a[1].length,floor(min(9800,sr*.43)/f))
   let norm=0
   for(let h=1;h<=count;h++){
     const pos=h*PI*part
     const touch=.68+.38*abs(sin(pos))+.085*rnd()
     const edge=clamp(h*f/2400,0,1)
     const gain=touch*(1+edge*((v-.82)*.68+(.18-part)*.67))
     const bright=coeff(1,h-1)*gain
     const held=coeff(2,h-1)*gain*(pipa?1.4:1.25)
     const phase=h===1?PI*.5-pos:PI*rnd()
     const drift=h===1?0:rnd()*(.51+edge*1.54)
     const late=held*(h===1?1:.84+.21*rnd())/(1+edge)
     norm+=bright*bright
     const step=tau*h/size
     for(let j=0;j<size;j++){
       const a=step*j+phase
       on[j]+=bright*sin(a)
       carry[j]+=held*sin(a+drift)
       tail[j]+=late*sin(a+drift*2.3)
     }
   }
   on[size]=on[0];carry[size]=carry[0];tail[size]=tail[0]
   const gain=(pipa?.11:.114)/sqrt(norm)
   const first=exp(-1/(sr*(pipa?.12:.19))),last=exp(-1/(sr*(pipa?.39:.61)))
   const sustain=exp(-1/(sr*(pipa?.4:.82)))
   let t=0,u=1,r=1,s=1,age=0
   const step=size*f/sr
   return ()=>{
     const j=floor(t),k=t-j
     const x=on[j]+k*(on[j+1]-on[j]),y=carry[j]+k*(carry[j+1]-carry[j]),z=tail[j]+k*(tail[j+1]-tail[j])
     const level=x*u+(1-u)*(y*r+(1-r)*z)*s
     t+=step;if(t>=size)t-=size
     u*=first;r*=last
     if(++age>sr*.31)s*=sustain
     return level*gain
   }
 }
 // Unit energy bridge impulse. A closed loop at an integer delay would
 // have an audible tuning staircase. The all-pass supplies the fraction
 // left after compensating for the low-pass in the feedback path.
 function wave(n,pick,velocity,sampleRate,salt=3){
   const fan=n.mode==='harmonic',pipa=n.kind==='pipa',f=n.f
   const period=sampleRate/f
   const v=clamp(velocity,.12,1.36)
   const duration=(fan?3.2:pipa?2.53:4.9)*clamp((187/f)**.16,.61,1.14)
   const data=new Float32Array(ceil(sampleRate*duration))
   let seed=310881+salt*7
   const rnd=()=>((seed=seed*16807%2147483647)/1073741823.5)-1
   const part=fan?.19:clamp((1-pick)/(1-n.stop),.047,.89)
   const omega=tau/period
   const lossRate=fan?2.94:pipa?3.16:2.28
   // Reserve most of the decay for loop gain. Letting a heavily damped
   // low-pass run at a high harmonic otherwise extinguishes it in milliseconds.
   const budget=.53*(exp(lossRate/f)-1)/max(1e-8,2*(1-cos(omega)))
   const maxPole=2*budget/(1+2*budget+sqrt(1+4*budget))
   const filter=min(maxPole,clamp((fan?.44:pipa?.19:.37)*(sampleRate/44100)**.55,.06,.86))
   const loss=exp(-lossRate/f)*sqrt(1+2*filter*(1-cos(omega))/(1-filter)**2)
   const latency=Math.atan2(filter*sin(omega),1-filter*cos(omega))/omega
   const length=floor(period-latency)
   const frac=Math.tan(.5*omega*(period-latency-length))/Math.tan(.5*omega)
   const ap=(1-frac)/(1+frac)
   const delay=new Float32Array(length)
   let lp=0,last=0,all=0,sum=0,energy=0
   const cutoff=clamp((pipa?24:15)*(1.4-.49*v)*length/300,.7,96)
   const spread=clamp(length/(cutoff*(pipa?29:11)),.48,3.9)
   for(let j=0;j<length;j++){
     const k=j/length
     const noise=(pipa?.073:.041)*rnd()*v
     const pulse=clamp(min(j,part*length-j)/spread,0,1)
     const exc=fan?sin(tau*k)+.21*sin(2*tau*k)+.089*sin(3*tau*k):
       pulse+.083*sin(tau*k)+noise
     delay[j]=exc;sum+=exc
   }
   for(let i=0;i<length;i++){delay[i]-=sum/length;energy+=delay[i]**2}
   const scale=.097/sqrt(max(.009,energy/length))*(pipa?.94:.98)*(fan?.88:1)
   // The bridge hears a short, bright nail impulse and a slower,
   // sustained string. The high partials of the onset die first.
   const attack=1/(sampleRate*(fan?.009:pipa?.0018:.0038))
   const fall=exp(-1/((pipa?.018:.024)*sampleRate))
   const transient=exp(-1/(sampleRate*(fan?.037:pipa?.056:.082)))
   const split=1-exp(-tau*(pipa?810:430)/sampleRate)
   let edge=1,rough=0,bed=0,j=0,warm=0,snap=1
   // Two modes of the cavity take a little time to settle. Their
   // frequencies are independent of the stopped length of the string.
   const mode=(freq,seconds)=>{
     const r=exp(-1/(sampleRate*seconds)),w=tau*freq/sampleRate
     return [2*r*cos(w),r*r,sin(w),0,0]
   }
   const a=pipa?mode(542,.038):mode(289,.068)
   const b=pipa?mode(974,.019):mode(569,.032)
   const tap=(m,impulse)=>{
     const y=m[0]*m[3]-m[1]*m[4]+m[2]*impulse
     m[4]=m[3];m[3]=y
     return y
   }
   const strength=(fan?.005:pipa?.048:.037)*v
   const wood=fan?null:radiation(f,pipa,v,part,sampleRate,rnd)
   for(let i=0;i<data.length;i++){
     const y=delay[j]
     lp+= (y-lp)*(1-filter)
     all=ap*(lp-all)+last
     last=lp
     delay[j]=all*loss
     if(++j===length)j=0
     if(i<sampleRate*.197){edge*=fall;rough=.54*rough+.46*rnd()}else edge=0
     let click=rough*edge*(fan?.006:pipa?.097:.072)*v
     if(i<sampleRate*.32){
       const impulse=i===0?1:0
       click+=strength*(tap(a,impulse)+.72*tap(b,impulse))
     }
     const string=fan?scale*y:wood()+scale*y*((pipa?.081:.124)+.073*snap)
     bed+=((string+click)-bed)*(fan?.16:pipa?.75:.491)
     warm+=split*(bed-warm)
     const rise=fan?0:snap*(pipa?.47:.39)*v
     snap*=transient
     data[i]=(bed*(fan?1:.88)+(bed-warm)*rise)*min(1,i*attack,(data.length-i)*.00066)
   }
   return data
 }
 // Wood resonances stay at fixed frequencies when the finger slides.
 function create(ac,out,noise){
   const master=ac.createGain(),limiter=ac.createDynamicsCompressor()
   limiter.threshold.value=-13;limiter.knee.value=9;limiter.ratio.value=4
   limiter.attack.value=.004;limiter.release.value=.23
   master.connect(limiter).connect(out)
   master.gain.value=1.18
   const hall=ac.createConvolver(),wet=ac.createGain()
   const impulse=ac.createBuffer(2,ceil(ac.sampleRate*1.7),ac.sampleRate)
   for(let ch=0;ch<2;ch++){
     // Reusing a fixed room keeps the comparison of adjacent notes
     // repeatable when returning to an instrument.
     const data=impulse.getChannelData(ch)
     let diffuse=0,seed=378471+ch*529
     for(let i=0;i<data.length;i++){
       const t=i/ac.sampleRate
       seed=seed*16807%2147483647
       diffuse=.51*diffuse+.49*(seed/1073741823.5-1)
       data[i]=t<.032?0:diffuse*exp(-5*t)
     }
     for(const delay of [.022,.037,.062,.093])data[round(ac.sampleRate*(delay+ch*.004))]=4
   }
   hall.buffer=impulse;wet.gain.value=.043
   master.connect(hall).connect(wet).connect(limiter)
   const sources={},voices=new Map()
   let count=0
   function body(kind){
     if(sources[kind])return sources[kind]
     const a=ac.createGain(),qin=kind==='qin'
     let last=a
     for(const [f,q,g] of qin?[[100,1,-1],[212,3.3,2.7],[307,3.8,1.25],[488,2.7,2.1],[1860,1.2,1.4]]:
            [[183,1.5,-1.7],[415,3.9,2.75],[572,3.6,2],[806,3,2.91],[1890,1.7,3.3],[3670,2.13,.36]]){
       const b=ac.createBiquadFilter()
       b.type='peaking';b.frequency.value=f;b.gain.value=g;b.Q.value=q
       last.connect(b);last=b
     }
     last.connect(master);sources[kind]=a;return a
   }
   function play(n,pick=.8,v=.84,pan=0,at=ac.currentTime,seat=n.kind){
     if(ac.state!=='running')ac.resume().catch(()=>{})
     const key=seat+':'+n.i
     const data=wave(n,pick,v,ac.sampleRate,++count)
     const buffer=ac.createBuffer(1,data.length,ac.sampleRate)
     buffer.copyToChannel(data,0)
     const string=ac.createBufferSource(),amp=ac.createGain(),side=ac.createStereoPanner()
     const t=max(ac.currentTime,at)
     const prior=voices.get(key)
     if(prior)prior.damp(.018,t)
     string.buffer=buffer
     // The exercise uses a fixed reference pitch even in the attack.
     // Only deliberate motion along a stopped guqin string bends it.
     amp.gain.value=clamp(v,.09,1.23);side.pan.value=clamp(pan,-1,1)
     string.connect(amp).connect(side).connect(body(n.kind));string.start(t)
     let stopped=false,rub,friction,prev=n.f,then=t
     function damp(tau=.011,now=ac.currentTime){
       if(stopped)return
       stopped=true
       amp.gain.cancelScheduledValues(now)
       amp.gain.setTargetAtTime(.00001,now,tau)
       string.stop(now+tau*7);rub?.stop(now+.07)
       if(voices.get(key)?.damp===damp)voices.delete(key)
     }
     function bend(pitch){
       if(stopped)return
       const now=ac.currentTime
       if(!rub){
         rub=ac.createBufferSource();rub.loop=true;rub.buffer=noise
         friction=ac.createGain();friction.gain.value=0
         const f=ac.createBiquadFilter()
         f.type='bandpass';f.frequency.value=720;f.Q.value=1.68
         rub.connect(f).connect(friction).connect(amp);rub.start()
       }
       const speed=abs(log2(pitch/prev))/max(.013,now-then)
       friction.gain.cancelScheduledValues(now)
       friction.gain.setTargetAtTime(min(.057,speed*.013),now,.008)
       friction.gain.setTargetAtTime(.00001,now+.032,.029)
       string.playbackRate.cancelScheduledValues(now)
       string.playbackRate.setTargetAtTime(pitch/n.f,now,.014)
       then=now;prev=pitch
     }
     string.onended=()=>{
       if(!stopped)rub?.stop()
       stopped=true;string.disconnect()
       if(voices.get(key)?.damp===damp)voices.delete(key)
     }
     const voice={bend,damp}
     voices.set(key,voice)
     return voice
   }
   function damp(kind,i){for(const [key,v] of voices)if(!kind||key===kind+':'+i||i==null&&key.startsWith(kind+':'))v.damp()}
   return {play,damp}
 }
 return {tunings,hui,note,wave,create,number,pipaStops,fretAt}
})()
