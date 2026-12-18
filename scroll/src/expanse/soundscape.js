// The wind crosses the entire scroll. Short actions belong to positions on
// the ground and keep their bearings while the visitor turns. No recording,
// timer or second audio clock is needed here. These are invented sounds.
window.ShanSoundscape=function(ac,out,noise){
 'use strict'
 const {abs,sin,cos,PI,hypot,exp,max,min,floor,random}=Math,tau=2*PI
 const vary=(lo,hi)=>lo+(hi-lo)*random()
 const fade=(a,b,v)=>{const k=min(1,max(0,(v-a)/(b-a)));return k*k*(3-2*k)}
 const mix=(a,b,k)=>a+(b-a)*k
 const approach=(p,v,lag=.09)=>p.setTargetAtTime(v,ac.currentTime,lag)

 // Make brief mono sounds on first use. Ringing modes, filtered friction
 // and a flexible voiced contour share the same real-time spatial path.
 const samples=new Map(),rate=24000
 function sample(name){
   if(samples.has(name))return samples.get(name)
   const length={ember:.23,fire:1.24,alloy:2.63,drip:.55,clay:.61,reed:.92,wood:.36,strap:1.32,hoof:.29,
     blade:.76,splash:.91,lap:1.29,pour:.87,creak:.81,song:.57,hen:.38,dog:.31,
     crow:.51,gull:.93,stone:.31,patter:1.59,snort:.76,street:1.688,footfall:.21,axle:.18,cycle:.94,
     wing:1.88,bleat:.86,low:1.79,simmer:1.86}[name]
   const buf=ac.createBuffer(1,Math.ceil(length*rate),rate),data=buf.getChannelData(0)
   function ring(t,f,amp,decay,rise=.002,bend=0){
     const start=floor(t*rate),n=min(data.length-start,7*decay*rate)
     let phase=vary(0,tau),step=f*tau/rate
     const d=exp(-1/(rate*decay))
     for(let i=0;i<n;i++){
       data[start+i]+=sin(phase)*amp*min(1,i/(rise*rate))
       phase+=step;step+=bend*tau/(rate*rate);amp*=d
     }
   }
   function rub(t,len,amp,lo,hi,rise=.17){
     const start=floor(t*rate),n=min(data.length-start,len*rate)
     const k=1-exp(-tau*hi/rate),j=1-exp(-tau*lo/rate)
     let a=0,b=0
     for(let i=0;i<n;i++){
       const u=i/n
       a+=k*(2*random()-1-a);b+=j*(a-b)
       data[start+i]+=(a-b)*amp*min(1,u/rise)*(1-u)**2
     }
   }
   // A rising and falling breath with a separate, irregularly pulsed source.
   function call(t,len,hz,end,bow,amp,rough){
     const start=floor(t*rate),n=min(data.length-start,len*rate)
     let tone=0,jitter=0
     for(let i=0;i<n;i++){
       const s=i/rate,u=i/n
       jitter+=.18*(random()*2-1-jitter)
       const freq=mix(hz,end,u)+bow*sin(PI*u)+hz*(.015*sin(81*s)+rough*(jitter+.09*sin(168*s)))
       tone+=freq*tau/rate
       const air=sin(PI*u)*(1-.36*u)*(1+rough*(sin(s*121)*.32+jitter))
       data[start+i]+=amp*air*(sin(tone)+rough*(.8*sin(2*tone)+.64*sin(3*tone)+.41*sin(5*tone)))
     }
   }
   // An irregular train of breath pulses excites two vocal resonances.
   // Keep a speaker's register for a few syllables without generating
   // intelligible words or trying to reproduce a historical dialect.
   function murmur(t,len,hz,amp,f1,f2){
     const start=floor(t*rate),n=min(data.length-start,len*rate)
     const bend=vary(-.2,.26),arch=vary(-.14,.02),period=rate/hz
     const vowel=vary(-.27,.27),breath=vary(.053,.105)
     let x=0,y=0,m=0,l=0,next=0,a,b
     for(let i=0;i<n;i++){
       const u=i/n
       if(!(i%32)){
         // The mouth opens towards the vowel and closes again, changing
         // the resonances independently of the speaker's breath and pitch.
         const k=(u-.5)*vowel
         a=1.961*cos(tau*f1/rate*(1+k))
         b=1.937*cos(tau*f2/rate*(1-k*.61))
       }
       let air=breath*(random()-.5)
       if(i>=next){
         next+=period*(1+bend*u+arch*4*u*(1-u)+vary(-.055,.055))
         air+=vary(.52,1)
       }
       const v=a*x-.96138*y+air,w=b*m-.93799*l+air
       y=x;x=v;l=m;m=w
       data[start+i]+=amp*(x+.94*m)*min(1,8*u,4-4*u)
     }
   }
   // The throat opens, then closes on the tail. Ring the changing oral
   // and nasal cavities with a single, slightly irregular train of pulses.
   // Invented animal sounds, independent of the folk song or its melody.
   function grazing(sheep){
     let slow=0,phase=0,breath=0,drift=0
     const modes=(sheep?
       [[490,267,89,1],[1280,137,152,.51],[2210,246,238,.36]]:
       [[170,216,84,1],[538,148,137,.47],[1190,160,219,.16]]
     ).map(([f,bend,width,amp])=>({f,bend,amp,k:exp(-PI*width/rate),x:0,y:0}))
     for(let i=0;i<data.length;i++){
       const t=i/rate,u=i/data.length
       const open=sheep?fade(0,.27,u)*fade(.98,.67,u):
         (.32*fade(.03,.21,u)+.68*fade(.19,.35,u))*fade(.89,.47,u)
       const wobble=sin(t*(sheep?39:24)+.52*sin(t*17))
       const pulse=sheep?.84+.16*wobble:.89+.055*wobble+.074*sin(6.11*t)+.116*sin(19.2*t+.43)
       drift+=.021*(random()-.5-drift)
       const hz=sheep?222+103*open+23*wobble-64*u:
         98+31*open-32*u+6*wobble*(1-open)+23*fade(.2,.31,u)*fade(.46,.34,u)+6*sin(8.6*t)
       phase+=hz*(1+(.21+.39*(1-open))*drift)/rate
       let hit=0
       if(phase>=1){phase--;hit=.87+.22*random()}
       breath=.81*breath+.19*hit
       slow=.87*slow+.13*breath
       const air=(breath-.53*slow)+(.016-.011*open)*(random()-.5)
       let value=0
       for(const m of modes){
         if(i%32===0)m.a=2*m.k*cos(tau*(m.f+open*m.bend+17*wobble)/rate)
         const v=air+m.a*m.x-m.k*m.k*m.y
         m.y=m.x;m.x=v
         value+=m.amp*(v-m.y)
       }
       data[i]=value*pulse*fade(0,.15,u)*fade(1,.7,u)
     }
     rub(0,.18,.031,133,1071,.17)
     rub(length-.34,.34,.034,93,1654,.41)
   }
   switch(name){
     case 'bleat':case 'low':
       grazing(name==='bleat')
       break
     case 'ember':
       rub(0,.035,.84,900,5700,.034);rub(.008,.139,.44,100,1500)
       ring(.002,189,.22,.022,.001,-1150)
       for(let i=0;i<8;i++)rub(vary(.01,.19),.017,vary(.03,.16),570,4400)
       break
     case 'simmer':
       // Bubbles rising under the lid, with brief escapes of steam.
       // Leave gaps between clusters rather than looping a boiling hiss.
       for(let j=0;j<8;j++){
         const t=j*.20+vary(.01,.12),pressure=vary(.31,1)*sin(PI*t/length)
         rub(t,.29,.21*pressure,310,2490,.35)
         for(let i=0;i<28;i++){
           const f=vary(381,1840),start=t+vary(0,.19)
           ring(start,f,pressure*vary(.02,.155),vary(.002,.008),.0008,4.3*f)
           ring(start,292,pressure*.029,.008,.001)
         }
       }
       break
     case 'fire':
       // A little collapse of coals carries farther than a single spark.
       rub(0,1.17,.51,125,1860,.34)
       for(let i=0;i<88;i++){
         const t=vary(.017,1.16),heat=sin(PI*t/1.18)*(.25+.75*random()**3)
         rub(t,.029,heat,490,6150,.04)
         ring(t,vary(510,2150),heat*.46,.004,.0007,-8720)
       }
       break
     case 'alloy':
       // Distant, imagined bronze ambience, independent of the measured
       // pairs in the hands-on court. Its attack is lost across the valley.
       for(const [ratio,amp,d] of [[1,.76,.55],[1.52,.43,.39],[2.028,.34,.32],
         [2.7,.19,.19],[4.08,.29,.13],[6.17,.19,.081]]){
         ring(0,261.626*ratio,amp,d,.016)
       }
       ring(.006,262.94,.19,.47,.024)
       rub(0,.12,.44,160,1370,.092)
       break
     case 'drip':
       rub(.006,.165,.71,346,3830,.048)
       ring(.009,483,.58,.035,.005,3700)
       ring(.022,947,.25,.042,.002,5520)
       ring(.094,703,.14,.047,.002,1840)
       break
     case 'patter':
       // Irregular contacts on tiles, dust and water. The drop attacks
       // remain separate from the diffuse high band of the downpour.
       for(let i=0;i<247;i++){
         const t=vary(.01,1.47),f=vary(753,3810)
         const w=(.2+.8*random()**4)*sin(PI*t/1.48)
         rub(t,vary(.013,.074),w,530,f*1.8,.061)
         ring(t+.003,f,.21*w,vary(.001,.007),.001,f*vary(-.69,8))
       }
       break
     case 'stone':
       // Dripping tiles: a broad strike on the stone channel, a thinner
       // bubble as the little cavity closes, then a scatter of droplets.
       rub(0,.045,.32,618,4350,.038);rub(.012,.148,.28,185,1670,.114)
       ring(.003,635,.43,.018,.002,4950)
       ring(.012,1381,.36,.011,.001,11930)
       ring(.019,861,.19,.007,.001,6130)
       for(let i=0;i<9;i++)rub(vary(.021,.154),.024,vary(.043,.145),1370,4650,.044)
       break
     case 'clay':
       rub(0,.064,.76,140,3100,.031)
       for(const [f,a,d] of [[312,.2,.052],[724,.48,.104],[1128,.16,.064],[2014,.22,.061],[3611,.12,.029]])ring(.001,f,a,d)
       break
     case 'wood':
       ring(0,134,.69,.047,.002,-85);ring(.002,280,.43,.034);ring(.002,491,.31,.02)
       rub(0,.139,.91,120,1780,.035);rub(.027,.18,.27,710,3700)
       break
     case 'reed':
       rub(.002,.82,.35,210,1380,.38);rub(.33,.53,.18,870,3720,.3)
       for(let i=0;i<91;i++){
         const t=vary(.02,.79)
         rub(t,vary(.004,.079),vary(.01,.13)*sin(PI*t/.8),780,4500)
       }
       break
     case 'strap':
       // Unequal clapper contacts and a close pair of modes in the shell.
       for(const [f,a,d] of [[537,.27,.13],[843,.72,.214],[850,.19,.18],[1490,.32,.14],
         [2130,.34,.12],[3192,.22,.058],[4571,.1,.069]])ring(0,f,a,d)
       rub(0,.047,.57,620,4800,.047)
       break
     case 'hoof':
       rub(0,.147,1.49,42,413,.062);rub(.023,.157,.38,220,1320,.075)
       ring(.001,119,.49,.034,.006,-212);ring(.017,339,.184,.027)
       ring(.005,764,.096,.018,.002,-1280);ring(.027,511,.092,.014)
       for(let i=0;i<31;i++)rub(vary(.016,.141),vary(.009,.042),vary(.026,.123),430,2640)
       break
     case 'pour':
     case 'splash':
     case 'lap':{
       const stream=name==='pour',lap=name==='lap'
       rub(0,length,lap?.64:.46,60,stream?772:316,lap?.36:.12)
       rub(.06,length*.77,lap?.28:.16,280,1490,stream?.49:.135)
       // A pocket of air rings faster as it shrinks. A pour breaks into
       // many smaller bubbles, a wave leaves just a few along the bank.
       for(let i=0;i<(lap?174:stream?434:87);i++){
         const size=random(),u=random(),f=(stream?1510:682)*(.64+2.31*size*size)
         const time=.052+u*length*.79
         const force=stream?.37+.68*sin(u*PI):lap?.43*sin(PI*u):1-u*.8
         ring(time,f,force*vary(.025,.113)/(1+size),vary(.002,.008),.001,f*vary(3,19))
       }
       if(name==='splash'){
         ring(.021,325,.37,.026,.003,3190)
         ring(.103,671,.21,.021,.004,6010)
         ring(.379,919,.14,.015,.001,11010)
       }
       break
     }
     case 'blade':
       // A short eddy at the reversal, then small, scattered bubbles.
       // The submerged blade does not strike the surface like a paddle.
       rub(.012,.68,.54,94,711,.32)
       rub(.042,.51,.18,342,1810,.22)
       for(let j=0;j<47;j++){
         const t=vary(.013,.61),hz=vary(413,2187)
         rub(t,vary(.01,.065),vary(.022,.108)*(1-t),.65*hz,hz*1.85,.048)
         ring(t,hz,(1-t)*vary(.005,.023),vary(.002,.006),.001,hz*vary(1,3))
       }
       break
     case 'creak':
       rub(0,.73,.48,150,920,.29)
       ring(.04,489,.146,.059,.004,-76);ring(.058,139,.238,.038)
       for(let i=0;i<19;i++){
         const u=i/19,f=179+106*sin(PI*u)+27*sin(21*u)
         ring(.022+u*.67+vary(0,.016),f,.18*sin(PI*u),.023,.003,-812)
         ring(.023+u*.67,2.81*f,.058*sin(PI*u),.012,.003,-1843)
       }
       break
     // A passing flock, interpreted as a few pulses of filtered air and
     // a very soft pair of gliding tones. No historical recording implied.
     case 'wing':
       for(let i=0;i<12;i++){
         const t=.138*i,g=sin((i+.5)*PI/12)
         rub(t,.112,.28*g,430,2490,.28)
         rub(t+.08,.052,.09*g,770,4700,.25)
       }
       call(.16,1.53,724,617,94,.088,.09)
       call(.27,1.32,906,815,73,.05,.08)
       break
     case 'song':
       call(0,.122,2300,2910,205,.46,.061);call(.144,.196,3140,1860,379,.52,.04)
       call(.387,.134,2090,2570,593,.32,.052)
       break
     case 'hen':
       call(0,.078,578,429,115,.64,.56);call(.098,.072,523,413,158,.57,.52)
       call(.232,.123,596,414,243,.69,.54)
       rub(0,.303,.59,430,1750)
       break
     case 'dog':
       call(0,.176,228,159,136,.64,.87);call(.051,.24,212,151,-5,.23,.76)
       rub(0,.251,.93,261,1920,.121)
       break
     case 'crow':
       call(.022,.433,497,397,81,.6,.78);call(0,.469,462,414,94,.38,.72)
       rub(0,.5,.95,430,2310,.4)
       break
     case 'gull':
       // A wind-broken cry, a soft second upper voice and a falling reply.
       call(.013,.473,856,606,182,.72,.297)
       call(.022,.342,907,762,184,.26,.54)
       call(.593,.243,816,618,136,.384,.39)
       rub(0,.489,1.13,570,3340,.41)
       rub(.516,.35,.68,620,3160,.267)
       break
     case 'snort':
       rub(0,.731,1.36,79,880,.27)
       for(let i=0;i<13;i++){
         const t=i*.023+.00114*i*i+.037,pressure=sin(i*PI/13)
         rub(t,.113,.41*pressure,170,1320,.16);ring(t,105-t*56,.086*pressure,.023,.006)
       }
       break
     case 'cycle':
       for(const start of [0,.118]){
         ring(start,1245,.31,.132);ring(start,2074,.15,.111)
         ring(start,2086,.13,.097);ring(start,3470,.057,.045)
         rub(start,.026,.14,2100,7100,.18)
       }
       break
     case 'street':
       for(let i=0;i<23;i++){
         let t=vary(0,.83)
         const hz=vary(98,226),register=.81+hz*.00124,amp=vary(.05,.17)
         for(let j=0;j<4;j++){
           const len=vary(.106,.277)
           rub(t,.092,amp,1100,4460,.29)
           murmur(t+.021,len,hz*vary(.89,1.13),amp,register*vary(334,783),register*vary(956,2140))
           t+=len+vary(.019,.086)
         }
       }
       for(let i=0;i<data.length;i++)data[i]*=min(1,i/5830,(data.length-i)/6740)
       break
     case 'footfall':
       rub(0,.085,.65,163,1220,.048)
       ring(.006,127,.28,.034,.004)
       rub(.039,.138,.47,640,3740,.26)
       for(let i=0;i<16;i++)rub(vary(.031,.16),.013,.27,421,3200,.22)
       break
     case 'axle':
       rub(0,.127,1.17,99,2100,.061);ring(0,108,.42,.027)
       ring(.006,267,.41,.046);ring(.003,865,.19,.017);ring(.006,1306,.15,.037)
       break
   }
   let peak=1e-6
   for(const x of data)peak=max(peak,abs(x))
   for(let i=0;i<data.length;i++)data[i]*=min(1,(data.length-i)/380)/peak
   samples.set(name,buf)
   return buf
 }

 // One space for all places. Keep early returns off the direct bearing.
 // Only use this short return on individual sounds, never on the wind.
 const main=ac.createGain(),events=ac.createGain()
 main.gain.value=0;main.connect(out);events.connect(main)
 for(const side of [-1,1]){
   const d=ac.createDelay(.2),low=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner()
   d.delayTime.value=side<0?.061:.102;low.frequency.value=1630
   g.gain.value=side<0?.19:.12;p.pan.value=side*.73
   events.connect(d).connect(low).connect(g).connect(p).connect(main)
 }
 let dead=false,air=null,nextAction=0
 const sources=new Set()
 function channel(bus){
   const g=ac.createGain(),p=ac.createStereoPanner(),low=ac.createBiquadFilter()
   low.frequency.value=7600;low.Q.value=-3
   g.gain.value=0;g.connect(low).connect(p).connect(bus)
   const members=new Set()
   let closing=false
   function start(buf,level,delay,speed,band){
     const s=ac.createBufferSource(),v=ac.createGain()
     s.buffer=buf;s.loop=!!band;s.playbackRate.value=speed
     v.gain.value=level;s.connect(v).connect(band||g)
     sources.add(s);members.add(s)
     s.onended=()=>{
       s.disconnect();v.disconnect();members.delete(s);sources.delete(s)
       if(closing&&!members.size)p.disconnect()
       if(dead&&!sources.size)main.disconnect()
     }
     s.start(ac.currentTime+delay,band?random()*buf.duration:0)
     return v.gain
   }
   function band(q){
     const f=ac.createBiquadFilter()
     f.type='bandpass';f.Q.value=q;f.connect(g)
     const v=start(noise,0,0,vary(.814,1.163),f)
     return (freq,level,lag=.1)=>{approach(f.frequency,freq,.13);approach(v,level,lag)}
   }
   function close(decay=.018){
     closing=true
     approach(g.gain,0,decay)
     for(const s of members)s.stop(ac.currentTime+6*decay)
     if(!members.size)p.disconnect()
   }
   return {band,close,gain:g.gain,pan:p.pan,cutoff:low.frequency,
     hit:(name,level,delay=0,speed=1)=>start(sample(name),level,delay,speed)}
 }

 // Colour changes interpolate between neighbours, including across the
 // midpoint used for the era caption. The river has its own course in z.
 const winds=[
   [221,955,.065],[185,826,.062],[303,1376,.083],[258,1470,.052],[184,877,.064],
   [239,1004,.058],[266,1210,.074],[139,532,.042],[197,841,.061]
 ]
 const {eras,scroll}=ShanPlaces
 function breathe(pos,shore,near,snow,desert,grove,cape,shelter,bank,steppe,crag){
   if(!air)air=[-1,1].map(side=>{
     const ch=channel(main)
     ch.pan.value=side*.76
     const water=channel(main)
     return {side,ch,wind:ch.band(.87),leaves:ch.band(1.31),water,wash:water.band(.92)}
   })
   const t=ac.currentTime,{x,z,elapsed=t,yaw=0}=pos
   // Local coordinates and phase of the wind through the seed heads.
   // Their dry rustle is closest when looking down among the grasses.
   const grass=cape*fade(11,2,hypot(x+820,z-265))*fade(14,3,pos.span)*fade(.08,-.48,pos.pitch||0)
   const phase=elapsed+.053*(x+820)+.123*(z-265)
   let i=0
   while(i<eras.length-2&&x>eras[i+1][0])i++
   const k=fade(eras[i][0],eras[i+1][0],x)
   const [low,high,strength]=winds[i].map((v,j)=>mix(v,winds[i+1][j],k))
   for(const {side,ch,wind,leaves,water,wash} of air){
     const windward=.78+.25*sin(.527*t+side)+.18*sin(.23*t-2*side)+.09*sin(1.26*t+side)
     const stems=cape?(window.ShanHeadland?.gust?.(phase+.07*side)??.55):0
     // Listen to two patches of moving grass. When the listener turns,
     // the same wave of bending stems passes through the ears in reverse.
     const dx=side*1.9*cos(yaw),dz=-side*1.9*sin(yaw)
     const bending=steppe?(window.ShanMeadow?.windAt?.(x+dx,z+dz,elapsed)??.5):0
     const dry=steppe*fade(69,7,pos.span)
     const gust=mix(mix(windward,.39+.92*stems+.23*(pos.swell||0),cape),.38+.85*bending,steppe)
     const wave=.77+.18*sin(1.17*t+side)+.12*sin(2.57*t-.79*side)
     const reach=.54+.46*near
     const level=(.31+.69*near)*(1-.56*shelter)
     const canopy=crag*fade(2,16,z+65)*(.69+.28*sin(.65*t+side*1.35))
     const colour=(775+1020*gust+1410*canopy+570*shore+1860*grass+dry*(610+1270*bending))*reach
     approach(ch.gain,level,.17)
     approach(ch.cutoff,colour,.21)
     // Wind surrounds the listener. Water is broad at the river centre
     // and gathers on the river-facing side when we step onto the bank.
     approach(water.gain,level,.17)
     approach(water.cutoff,colour,.21)
     approach(water.pan,side*(.76-.49*abs(bank))+.61*bank,.096)
     wind(low*(.83+.14*gust+.135*side)*reach,strength*gust*(.78+.22*near+.17*desert))
     leaves((high*(.8+.3*gust-.14*side)+970*grass+911*canopy+dry*(430+810*bending))*reach,
       (.007+.006*desert+.009*grove+.021*canopy+.036*grass*stems+.016*dry*bending)*gust*near*(1-.81*snow))
     wash((676+side*305)*(.63+.53*wave)*reach,(.032-.018*snow)*wave*shore)
   }
 }

 // A point carries a radius in metres, an interval between visits and a
 // little score. Phrases are not restarted on every crossing of a boundary.
 const points=[]
 function point(x,z,r,minGap,maxGap,phrase,carry=0){
   const a={x,z,r,minGap,maxGap,phrase,carry,next:0}
   points.push(a);return a
 }
 const ember=h=>{
   h('ember',vary(.034,.081),0,vary(.68,1.21))
   if(random()<.67)h('ember',.029,vary(.08,.31),vary(1,1.67))
 }
 const leaves=h=>h('reed',.052,0,vary(.68,1.17))
 const swallow=h=>h('song',.024,0,vary(.85,1.22))
 const oar=h=>{
   // The thole takes the weight before the blade sweeps the water.
   const pace=vary(.85,1.13)
   h('wood',.027,0,.83*pace);h('creak',.032,.079,.91*pace)
   h('lap',.041,.46/pace,pace);h('drip',.015,1.39/pace,1.27)
 }
 const tea=h=>{
   h('clay',.044,0,vary(.83,1.37));h('pour',.034,.26,vary(.82,1.22))
 }
 const step=h=>{
   const speed=vary(.75,1.12)
   const pace=vary(.36,.52)
   h('hoof',.043,0,speed);h('hoof',.031,pace*.87,speed*1.09)
   h('hoof',.049,pace*2,speed*.93);h('hoof',.027,pace*2.76,speed*1.04)
 }
 const chatter=h=>{
   h('street',.047,0,vary(.84,1.08));h('street',.033,.98,vary(.92,1.21))
 }
 // Only a few actions can be heard across an entire settlement. A zero
 // local radius leaves the very nearest layer to the visitor's hands.
 point(1520,-57,9.4,4.4,10.2,leaves)
 point(1524,-55,13,12,22,h=>h('wing',.063,0,vary(.93,1.06)))
 point(-1455,16,11,.38,1.47,ember)
 point(-1455,16,0,2.9,6.7,h=>h('fire',.074,0,vary(.79,1.18)),.56)
 point(-1462,20,8,3,6.8,h=>{h('reed',.031,0,.57);h('clay',.079,.48,.65);h('clay',.042,.74,.69)},.24)
 point(-1083,0,0,7.6,16,h=>h('alloy',.036,0,random()<.7?1:.74915),.53)
 point(-1086,0,19,2.4,6,leaves)
 point(-1074,1,14,4,8,h=>{h('creak',.042,0,.82);h('wood',.041,.56,.68)})
 point(-961,125,28,1.8,5.2,leaves)
 const caravan=point(0,0,26,2.7,6,h=>{
   const f=vary(.83,1.05)
   h('strap',.059,.052,f);h('strap',.024,.21,f*.993)
   if(random()<.63)h('strap',.031,.83,f*.78)
 },.59)
 const pads=point(0,0,21,2.4,5.7,step)
 const riders=point(0,0,14,1.4,2.8,step,.29)
 const loneHorse=point(0,0,8,1.3,2.1,step)
 const gull=point(0,0,29,15,29,h=>h('gull',.064,0,vary(.865,1.06)))
 point(-638,109,16,2.4,5.1,h=>h('splash',.07,0,vary(.91,1.51)))
 point(-642,105,18,4.6,9.2,leaves)
 // Keep the herd behind the saddle. It does not graze in the painted
 // peach grove, even when the two valleys are visible in one wide view.
 const flock=point(-457.66,-130.22,24,9,19,h=>h('bleat',.026,0,vary(.82,1.07)),.43)
 const cattle=point(-461.23,-134.8,38,14,32,h=>h('low',.023,0,vary(.83,1.03)),.36)
 // Water runs between the seats. No ensemble at the gathering.
 point(-302,138,17,.46,1.1,h=>h('lap',.029,0,vary(1.09,1.36)))
 point(-300.8,135,14,.72,1.5,h=>h('pour',.022,0,vary(.87,1.04)))
 point(-307,140,19,2,5,leaves)
 point(-297,131,23,6.8,12,swallow)
 point(-389,9,18,5.3,11,h=>{h('hen',.032,0,vary(.82,1.1));h('hen',.022,.57,1.12)},.61)
 point(-381.8,2.49,18,13,24,h=>{h('dog',.034);if(random()<.6)h('dog',.029,.41,.92)},.37)
 const meal=point(-383,10,8,6,12,tea)
 point(-405,21,31,8,16,swallow)
 point(-378,267,16,4.2,9.5,h=>{
   h('reed',.041,0,.77);h('lap',.038,.28,.89);h('drip',.012,1.06,1.28)
 })
 // The shower trails off above the road. Under the inn's deep eaves
 // drops still break in the two stone channels on either side of the door.
 for(const x of [10.1,15.54])point(x,-80.21,9,1.4,4.4,h=>{
   const rate=vary(.72,1.39)
   h('stone',.042,0,rate)
   if(random()<.63)h('stone',.019,vary(.08,.29),rate*1.13)
 })
 point(4.69,-75.25,8,12.4,21,h=>{h('snort',.029,0,.98);h('hoof',.031,.83,1.11)})
 point(47,1,36,7,14,swallow)
 point(82,15,12,4.5,9,tea)
 point(91,23,22,2.4,5.2,chatter)
 point(59,45,23,3.8,8.1,oar,.68)
 point(9,295,17,5.4,12,oar)
 point(36,312,23,4.7,11,h=>h('lap',.048,0,.72))
 point(265,49,16,3,8,leaves)
 point(300,348,16,3.4,7.9,h=>h('lap',.045,0,vary(.8,1.04)))
 point(308,354,10,4.7,8,leaves)
 point(340,9,23,2.3,5,step)
 point(378,27,22,2,5,chatter)
 point(418,0,22,1.8,4.4,chatter,.73)
 point(431,15,15,3,6,tea)
 point(400,13,17,2.4,5.1,h=>{
   h('wood',.083,0,.89);h('wood',.046,.27,1.07);h('creak',.041,.37,.84)
 },.254)
 point(410,19,19,3,6.8,oar)
 point(561,-21,42,8,17,swallow)
 point(702,248,18,4,8.4,oar)
 point(789,-11,27,8,17,h=>{h('crow',.036);if(random()<.7)h('crow',.026,.62,.91)},.31)
 // The traveller has stopped. The horse breathes but its feet are planted.
 point(801,3.9,13,7.3,14.2,h=>h('snort',.033,0,vary(.74,1.12)),.62)
 point(798.44,.65,9,5.4,12.9,h=>h('reed',.021,0,vary(1.18,1.56)))
 point(948,77,24,6,12,oar)
 // Match the brazier in lake-pavilion.js and the boat off the steps.
 const stove=point(1169.759,-.635,5,2.5,5.9,h=>{
   h('simmer',.029,0,vary(.91,1.09))
   h('ember',vary(.029,.048),vary(.27,1.23),vary(.71,1.24))
 })
 const skiff=point(1168,17,12,7,14,h=>{h('lap',.034,0,.68);h('drip',.036,.67,vary(.72,.98))},.48)
 point(1285,69,19,5,10,oar)
 // 姑苏桥市, with the scene origin of world.js. Along the market street:
 // shop boards, pots set on a counter, tea. No voices. Along both quays
 // the moored boats of gusu-boats.js now and then slap against the stone.
 const gusuX=1336,gusuZ=8
 point(1331,30,7,3.6,8.4,h=>{
   const r=vary(.88,1.16)
   h('wood',.046,0,r);h('wood',.028,vary(.19,.27),r*1.09)
 })
 point(1342,35,7,4.4,9.6,h=>{
   h('clay',.041,0,vary(.86,1.17))
   if(random()<.55)h('clay',.026,vary(.24,.4),vary(.9,1.24))
 })
 point(1334,41,6,6.2,12.5,tea)
 for(const [,x,z] of window.ShanGusuBoats?.moorings||[]){
   point(gusuX+x,gusuZ+z,5.2,6,14,h=>{
     h('lap',.031,0,vary(.74,.96))
     if(random()<.35)h('wood',.012,vary(.2,.45),vary(.62,.74))
   })
 }

 // Same circuit and spacing as the first and third camels in pass.js.
 function herd(a,t,index){
   const half=55+6*PI,d=t*.716+35.4-3.71-index*4.314
   const side=d%(2*half)<half?1:-1,p=d%half,turn=max(0,(p-55)/6)
   a.x=-735+side*(27.5-min(55,p)-6*sin(turn))
   a.z=-88+15.31+6*side*cos(turn)
 }
 function release(a,decay){
   a.ch?.close(decay);a.ch=null;a.audible=false
 }
 let lastPosition=null,holdUntil=0
 function actions(pos,t,detail,horizon,steppe,white){
   const {x,z,span,yaw=0}=pos
   herd(caravan,t,0);herd(pads,t,2)
   if(pos.hooves){riders.x=pos.hooves.x;riders.z=pos.hooves.z}
   const lone=pos.hooves?.single
   if(lone){loneHorse.x=lone.x;loneHorse.z=lone.z}
   // Same inner orbit and angular speed as the birds above the headland.
   // At night and with our attention down amongst the grasses they recede.
   gull.x=-826+13*cos(t*.177);gull.z=279+8*sin(t*.177)
   const flight=fade(-.43,-.01,pos.pitch||0)*(1-(pos.cosmos||0))*(1-.86*(pos.swell||0))
   const now=ac.currentTime
   // An opening now includes the whole settlement. The sounds at its
   // edges can still reach the listener, with their original bearings.
   // A roll passing the eye quickly has no succession of sound cues.
   // Do not drain a queue of local phrases when coming back down either.
   const open=fade(348,1090,span)
   if(lastPosition){
     const step=hypot(x-lastPosition.x,z-lastPosition.z)
     if(step>max(43,span*.074)||max(span/lastPosition.span,lastPosition.span/span)>1.57)
       holdUntil=now+.34
     if(span<318&&lastPosition.span>=318)nextAction=min(nextAction,now+.53)
   }
   lastPosition={x,z,span}
   const width=39+176*fade(29,180,span)+177*fade(319,531,span)+open*358
   let due=null
   for(const a of points){
     if((a===riders&&!pos.hooves)||(a===loneHorse&&!lone)){release(a);continue}
     const dx=a.x-x,dz=a.z-z,d=hypot(dx,dz)
     const distance=hypot(d,span*.39)
     const close=a.r?detail*fade(4.4,1.8,d/a.r)/hypot(1,distance/a.r):0
     // As a valley opens, widen the reach along each bank. Project the
     // near and remote sound from the very same point and clock. A single
     // oar stroke can start in the distance and end at the listener's feet.
     const reach=a.carry*horizon
     const distant=reach?reach*fade(1.2,.11,hypot(dx,dz*.65)/width):0
     // A cup or a coal can't carry across a whole village or lake.
     // At regional scale the boat can be heard from the bank. On
     // entering the snowy scene, let even its drips fall away until near.
     let local=a===flock||a===cattle?steppe:1-steppe
     if(a===riders)local*=pos.hooves.pace??1
     if(a===loneHorse)local*=lone.pace*.68
     if(a===meal)local*=fade(11,5,distance)
     if(a===stove)local*=fade(7,3,distance)
     if(a===skiff)local*=max(fade(12,5,distance),1-white)
     const strength=max(close,distant)*local*(a===gull?flight:1)
     if(strength<.03){
       release(a,horizon&&a.carry ? .069 : .018);continue
     }
     if(!a.audible){
       // The first gesture may still be several metres away. Leave a
       // little air before it, particularly on fast journeys over a town.
       const lag=distant>close?vary(.24,.39)+min(.68,d/187):vary(.22,.53)+min(1.54,d/24)
       const rest=a===flock?vary(.73,1.86):a===cattle?vary(4.2,6.8):0
       a.next=max(a.next,now+rest+lag+open*(1.57+min(1,d/420)))
       a.audible=true
     }
     // A village in a distant opening may remain in view for a minute
     // without making a sound. Do not allocate a Web Audio graph for
     // every household while crossing a valley or on first activation.
     if(!a.ch){
       if(now+.19<max(holdUntil,a.next,nextAction))continue
       a.ch=channel(events)
     }
     const pan=(dx*cos(yaw)-dz*sin(yaw))/hypot(d,1.61,span*.26)
     const behind=fade(0,1,(dx*sin(yaw)+dz*cos(yaw))/max(d,1))
     const bright=7590/hypot(1,distance/15)
     approach(a.ch.cutoff,570+max(bright,distant*2150)*(1-.47*behind),.14)
     approach(a.ch.pan,.87*pan,.061)
     approach(a.ch.gain,strength,.084)
     if(now>=a.next&&(!due||a.next<due.next))due=a
   }
   // A single, distant action occasionally emerges from the wind. Leave
   // enough space after it for the entire phrase and its return to die.
   if(due&&now>=nextAction&&now>=holdUntil){
     due.phrase(due.ch.hit)
     due.next=now+vary(due.minGap,due.maxGap)
     nextAction=now+(due.minGap<1?.38:vary(.87,1.62))*(1+open*5.4)
   }
 }

 // Local drive motors at the base of the first dish. Use its two rates
 // of rotation from observatory.js. Nothing heard here represents radio
 // waves or a reconstruction of a sound from the sky.
 const drive={}
 function tracking(pos,t,amount){
   const {x,z,span,yaw=0}=pos,dx=scroll.sky-x,dz=-224-z
   const d=hypot(dx,dz,4,span*.49)
   const gain=amount*fade(64,21,d)/hypot(1,d/15)
   if(gain<.009){release(drive);return}
   if(!drive.ch){
     drive.ch=channel(events)
     drive.turn=drive.ch.band(12);drive.tilt=drive.ch.band(8.6)
   }
   const slew=abs(cos(t*.098)),tilt=abs(cos(.14*t+.2))
   approach(drive.ch.pan,.8*(dx*cos(yaw)-dz*sin(yaw))/d)
   approach(drive.ch.gain,gain,.21)
   drive.turn(154+85*slew,.055*slew,.24)
   drive.tilt(394+73*tilt,.021*tilt,.24)
 }

 // At the switchback, listen to the locomotive ends. Exhaust follows
 // distance travelled. Only the soft hiss remains during the reversal.
 // These are synthetic cues, not a recording of an identified engine.
 const steam=[{end:-1},{end:1}]
 function mountainRail(pos,t,amount){
   const line=window.ShanSwitchback
   if(!line)return
   const {x,z,span,yaw=0}=pos
   const state=line.run(t),k=min(1,abs(state.speed)/6.9)
   for(const a of steam){
     const u=state.x+a.end*13.16
     const dx=1404+u-x,dz=line.track(u,state.side)[2]-94-z
     const d=hypot(dx,dz,8,span*.44)
     const gain=amount*fade(61,48,u)*fade(116,27,d)/hypot(1,d/34)
     if(gain<.009){release(a);continue}
     if(!a.ch){
       a.ch=channel(events)
       a.hiss=a.ch.band(.95);a.roll=a.ch.band(1.3)
       a.beat=null
     }
     const beat=floor(u/1.79)
     const puff=((1+cos(tau*u/1.79))*.5)**4
     a.hiss(925+430*puff,.021+.106*k*puff,.038)
     a.roll(127+49*k,(.153+.046*puff)*k,.068)
     if(a.beat!=null&&a.beat!==beat&&k>.12&&ac.currentTime>=holdUntil)
       a.ch.hit('axle',.043*k,0,.77)
     a.beat=beat
     approach(a.ch.pan,.89*(dx*cos(yaw)-dz*sin(yaw))/d)
     approach(a.ch.gain,gain,.084)
     approach(a.ch.cutoff,810+3550*gain,.134)
   }
 }
 // As a train enters the two portals only the exposed length radiates.
 // Track its nearest section and its centre, so the noise glides past
 // instead of jumping from left to right when the leading car passes.
 const coaches=[{},{}],bell={},lorry={},basket={}
 function boulevard(pos,t,detail){
   if(!window.ShanStreet)return
   const {x,z,span,yaw=0}=pos
   function track(a,dx,dz,strength){
     const d=hypot(dx,dz,2.5,span*.31)
     const gain=detail*strength*fade(49,13,d)/(1+(d/14)**2)
     if(gain<.007){release(a);return false}
     if(!a.ch)a.ch=channel(events)
     approach(a.ch.pan,.91*(dx*cos(yaw)-dz*sin(yaw))/d,.058)
     approach(a.ch.gain,gain,.061)
     approach(a.ch.cutoff,1060+5300*gain,.094)
     return true
   }
   // The same two sources move along the bend and the earthen track.
   // Use the time of the feet, not the turn of the camera, for contacts.
   const field=pos.grove
   if(field&&abs(x-field.x)<58&&abs(z-field.z)<50){
     const {clock,carrier,truck}=field
     if(!lorry.ch){lorry.tyre=null;lorry.motor=null}
     if(track(lorry,field.x+truck.x-x,field.z+truck.z-z,fade(27,16,abs(truck.x)))){
       lorry.tyre??=lorry.ch.band(.74);lorry.motor??=lorry.ch.band(3.4)
       const moving=fade(0,4,abs(truck.x-.38))
       lorry.motor(109+42*moving,.073+.071*moving+.022*sin(clock*36))
       lorry.tyre(613+200*moving,.004+.028*moving)
     }
     const step=floor(clock/.6)
     if(track(basket,field.x+carrier.x-x,field.z+carrier.z-z,1)&&basket.step+1===step&&ac.currentTime>=holdUntil)
       basket.ch.hit('footfall',.068,0,vary(.91,1.13))
     basket.step=step
   }else if(lorry.ch||basket.ch){release(lorry);release(basket);basket.step=null}
   for(const [i,a] of coaches.entries()){
     const p=ShanStreet.coach(t,i),dx=scroll.street+p.x-x,dz=p.z-49-z
     if(!a.ch){a.hiss=null;a.roll=null}
     if(!track(a,dx,dz,fade(45,36,abs(p.x))))continue
     a.roll??=a.ch.band(2.3);a.hiss??=a.ch.band(1.2)
     const approach=dx*p.side/hypot(dx,dz,3)
     a.roll(133-17*approach,.126+.019*sin(t*13))
     a.hiss(942-88*approach,.019)
   }
   // A single rider coming down the near lane. Trigger once on crossing,
   // never on opening the page or on a silent jump to a different place.
   const u=ShanStreet.rider(t,ShanStreet.offset(8))
   const chime=bell.last<0&&u>=0&&u-bell.last<2
   bell.last=u
   if(track(bell,scroll.street+u-x,-45.08-z,fade(8,3,abs(u)))&&chime&&ac.currentTime>=holdUntil)
     bell.ch.hit('cycle',.066,0,1)
 }
 const trains=[{side:1,speed:32.31,start:188},{side:-1,speed:27.43,start:77}]
 function traffic(pos,t,detail,horizon){
   const {x,z,span,yaw=0}=pos,pitch=24.55,length=pitch*6
   for(const a of trains){
     const {side,speed,start}=a
     const inside=pos.rail&&side===1
     const run=inside?pos.rail.m-(window.ShanRail?.windowX??-60)+175:(t*speed+start)%(435+length+18)
     const front=(side>0?-175:260)+run*side,rear=front-length*side
     const l=scroll.bridge+max(-175,min(front,rear)),r=scroll.bridge+min(260,max(front,rear))
     const dx=mix(min(r,max(l,x)),(l+r)/2,.36)-x,dz=12+side*2.486-z
     const d=hypot(dx,dz,11,span*.42)
     const field=detail*fade(142,55,d)/(1+(d/46)**2)
     const across=horizon*.267*fade(253+215*fade(310,521,span),69,hypot(dx,dz,11,min(span*.42,201)))
     const pass=fade(0,39,r-l)*max(field,across)
     if(pass<.009){release(a);continue}
     if(!a.ch){
       a.ch=channel(events);a.roll=a.ch.band(1.3);a.hiss=a.ch.band(1.1)
       a.car=-1
     }
     if(inside){
       // The listener shares a carriage with these wheels. Low rail noise
       // comes through its floor, while the other train passes the windows.
       const axle=floor(pos.rail.m/9.46)
       const active=!pos.rail.still
       const pulse=.87+.12*cos(.67*pos.rail.m)+.14*sin(pos.rail.m*1.7)
       a.roll(114,active?.288*pulse:.017)
       a.hiss(1175,active?.017:.004)
       approach(a.ch.cutoff,845,.3)
       approach(a.ch.pan,.08*sin(t*.53))
       approach(a.ch.gain,pass,.18)
       if(active&&a.car!==axle){
         a.ch.hit('axle',.046,0,.77);a.ch.hit('axle',.027,.086,.71)
       }
       a.car=axle
       continue
     }
     const doppler=1-side*speed*dx/(343*d)
     const pulse=.94+.09*cos(tau*run/pitch)+.06*cos(tau*run*2/pitch)
     // From the bank the wheels used to blend into the water. Bring
     // out the paired impacts more than the continuous rush. Do not
     // carry that extra sound into the carriage or the distant scroll.
     const crossing=pos.rail?0:fade(160,66,d)*fade(285,146,span)*fade(110,38,abs(dz))
     a.roll(146*doppler,.224*pulse);a.hiss(1274*doppler,.037*pulse)
     approach(a.ch.cutoff,740+4160*pass,.14)
     approach(a.ch.pan,.87*(dx*cos(yaw)-dz*sin(yaw))/d,.1)
     approach(a.ch.gain,pass*(1+.68*crossing),.128)
     const car=floor((front+scroll.bridge-x)*side/pitch)
     if(ac.currentTime>=holdUntil&&car!==a.car&&car>=0&&car<6){
       const knock=(.036+.033*horizon)*(1+1.14*crossing)
       a.ch.hit('axle',knock,0,doppler);a.ch.hit('axle',knock*.731,2.42/speed,doppler)
     }
     a.car=car
   }
 }

 // The covered boat of gusu-boats.js crosses under the bridge. Same
 // crossing and stroke: the loom reverses where sin(2.27t) is ±1 and the
 // blade sweeps fastest in between. The stern pivot sits 3.48 m aft of the
 // hull centre. Canal water broadens on the span and is muffled behind the
 // shops. Invented cues, not a recording of a Suzhou boat or street.
 const canalBed={},sculler={}
 function gusu(pos,t,amount,live){
   const {x,z,span,yaw=0}=pos,lx=x-gusuX,lz=z-gusuZ
   const facing=(dx,dz,d)=>(dx*cos(yaw)-dz*sin(yaw))/d
   const lane=fade(8.6,15,lz)*fade(13,10,abs(lx))
   const arch=fade(3.4,1.4,abs(lx))*fade(10,6,abs(lz))
   let wake=0
   if(amount*live>.004&&window.ShanGusuBoats){
     const {x:bx,z:bz,oar,arrival,stroke,rate}=ShanGusuBoats.crossing(t)
     const dx=oar-lx,dz=bz-lz,d=hypot(dx,dz,1.3,span*.3)
     wake=arrival*fade(26,5,abs(bx-lx))
     const gain=amount*live*arrival*fade(52,9,d)/hypot(1,d/8)*(1-.55*lane)
     if(gain<.006){release(sculler);sculler.turn=null}
     else{
       const k=Math.ceil(stroke/PI-.5),lead=(PI*(k+.5))/rate-t
       if(!sculler.ch){
         // Let the first stroke heard be the one after the arrival.
         sculler.ch=channel(events);sculler.turn=k
         sculler.sweep=sculler.ch.band(.94);sculler.bow=sculler.ch.band(.95)
       }
       const speed=abs(cos(stroke)),behind=fade(0,1,(dx*sin(yaw)+dz*cos(yaw))/d)
       sculler.sweep(581+176*speed+82*sin(t*3.24),.012*speed*speed,.09)
       sculler.bow(318+46*sin(1.3*t),.015,.2)
       approach(sculler.ch.pan,.9*facing(dx,dz,hypot(d,1.6)),.06)
       approach(sculler.ch.gain,gain,.08)
       approach(sculler.ch.cutoff,(760+5400/(1+d/7))*(1-.42*behind)*(1-.3*arch*fade(2.8,.6,abs(dx))),.12)
       // Each reversal is scheduled once, just ahead of time. A jump onto
       // the bridge or a fast skim waits for the coming stroke.
       if(lead<.13&&k!==sculler.turn){
         if(ac.currentTime>=holdUntil){
           // A distant view needs the short onset. At the rail, let
           // the sustained water come through between the two strokes.
           const touch=.58+.42*fade(7,19,span)
           const pace=vary(.92,1.14)*(k%2?.93:1.08)
           sculler.ch.hit('wood',touch*vary(.029,.044),lead,.72*pace)
           sculler.ch.hit('blade',touch*vary(.041,.062),lead+.023,pace)
           if(random()<.53)sculler.ch.hit('creak',vary(.005,.012),lead+.036,pace)
           if(random()<.44)sculler.ch.hit('lap',.018,lead+.31,vary(.8,1.08))
         }
         sculler.turn=k
       }
     }
   }else{release(sculler);sculler.turn=null}
   // Water against both quays: straight across, broad on the span.
   const across=hypot(lz,4.5,span*.4),bed=amount*(1-.68*lane)*min(1,10/across)**1.87
   if(bed<.004){release(canalBed);return}
   if(!canalBed.ch){
     canalBed.ch=channel(main)
     canalBed.slosh=canalBed.ch.band(.8);canalBed.lap=canalBed.ch.band(1.25)
   }
   const surge=.8+.14*sin(.9*t)+.1*sin(2.3*t+1.1)+.5*wake
   approach(canalBed.ch.gain,bed,.16)
   approach(canalBed.ch.pan,.7*facing(0,-lz,across)*(1-arch),.12)
   approach(canalBed.ch.cutoff,(2900-2150*lane)*(.75+.25*min(1,9/across)),.18)
   canalBed.slosh(232+60*surge,.028*surge*(1+.36*arch),.12)
   canalBed.lap(980+260*sin(1.7*t),(.011+.008*wake)*(1-.5*lane),.12)
 }

 // At the river mouth low frequencies carry over the water well before
 // the crest arrives. The foam breaks on a diagonal, so the two banks of
 // filters move independently around the listener as the crest passes.
 let surf=null,medium=''
 function silenceSurf(){
   if(!surf)return
   for(const wave of surf)wave.ch.close()
   surf=null
 }
 function water(pos,climate,t){
   const w=pos.tide,wet=(climate.lake||0)*(pos.wet||0)
   const mass=w?(climate.bore||0):0,cape=climate.shore||0,rain=climate.showers||0
   const brook=fade(38,14,hypot(pos.x-809,pos.z-3))*fade(62,24,pos.span)
   // Switching folds can jump directly from a shower to the sea. Leave
   // scheduled drops behind instead of routing them through the new reef.
   const riverbank=climate.xiao||0
   const next=riverbank>.001?'xiao':cape>.001?'cape':rain>.001?'rain':mass>.001?'bore':wet>.001?'lake':brook>.001?'brook':''
   if(next!==medium){silenceSurf();medium=next}
   if(!next)return
   if(!surf)surf=[-1,1].map(side=>{
     const ch=channel(main)
     return {side,ch,roll:ch.band(.91),hiss:ch.band(.65),foam:ch.band(.93),last:-4}
   })
   const {x,z,yaw=0}=pos
   for(const a of surf){
     const {ch,side,roll,hiss,foam}=a
     const bank=side===1
     const swirl=.88+.112*sin(2.97*t+side*4)+.109*sin(t*3.87-.63*side)
     const breath=.92+.18*sin(11.3*t+side)*sin(9.1*t-side)+.069*sin(17.53*t)
     if((rain>.01||wet>.09)&&t>a.last){
       ch.hit('patter',rain>.01?.014:.021,0,vary(.87,1.19))
       a.last=t+vary(1.03,1.46)
     }
     if(next==='cape'){
       // Two reaches of reef below the cliff. The pressure envelope from
       // ShanSurf already includes the journey from each impact to the ear.
       // Low water hits first, then the aerated wash hisses and drains away.
       const {surf:crest=0,swell=0,cosmos=0,pitch=0}=pos
       const dx=(bank?-809.6:-835.2)-x,dz=(bank?276.2:277.2)-z
       const distance=hypot(dx,dz,17,pos.span*.46)
       const angle=(dx*cos(yaw)-dz*sin(yaw))/distance
       const behind=fade(0,.64,(dx*sin(yaw)+dz*cos(yaw))/distance)
       const spray=fade(.16,.84,crest),look=fade(.2,-.52,pitch)
       const near=min(1,22/distance)*(1-.52*cosmos)
       approach(ch.pan,.89*angle,.078)
       approach(ch.gain,cape*near*(.74+.26*look),.113)
       approach(ch.cutoff,970+near*(1-.65*behind)*(970+1050*look+1680*spray),.15)
       roll(89+39*swirl+36*crest,swirl*(.041+.029*swell+.239*crest),bank?.048:.099)
       hiss(343+119*breath+176*crest,breath*(.017+.011*swell+.083*crest),bank?.106:.17)
       foam(1600+435*swirl+670*spray,breath*(.003+.019*crest+.033*spray),bank?.287:.423)
     }else if(next==='xiao'){
       // Two shoulders, two audible outlets. Listen from the centre of
       // the deck or turn below it. This is a procedural river, not a field recording.
       const dx=-109.375+side*17.3-x,dz=248.3-z
       const d=hypot(dx,dz,4,pos.span*.45),level=pos.highWater||0
       const wash=fade(.26,.58,level)*.61+fade(.84,.99,level)*.39
       approach(ch.pan,.93*(dx*cos(yaw)-dz*sin(yaw))/d,.127)
       approach(ch.gain,riverbank/hypot(1,d/20),.173)
       approach(ch.cutoff,1050+1270*wash+730/(1+d/13),.18)
       roll(118+54*swirl,swirl*(.032+.139*level))
       hiss(377+126*breath,breath*(.009+.049*wash))
       foam(1420+512*swirl,swirl*(.003+.024*wash))
     }else if(next==='brook'){
       // Two rippling reaches either side of the humpback bridge. Their
       // centres follow the bend of the narrow stream in inn.js.
       const dx=(bank?811.3:807.75)-x,dz=(bank?7.3:0)-z
       const d=hypot(dx,dz,2,pos.span*.45)
       const behind=fade(0,.86,(dx*sin(yaw)+dz*cos(yaw))/d)
       const eddy=.73+.21*sin(t*1.39+side)+.09*sin(t*3.61+2*side)
       approach(ch.pan,.89*(dx*cos(yaw)-dz*sin(yaw))/d,.082)
       approach(ch.gain,brook/hypot(1,d/6),.164)
       approach(ch.cutoff,(1380+4280/(1+d/11))*(1-.44*behind),.112)
       roll(275+109*swirl,.023*swirl)
       hiss(804+436*eddy,.019*eddy)
       foam(2070+1035*breath,.008*eddy*breath)
     }else if(next==='rain'){
       // The last drops of the Wei River shower fall along the road, not
       // inside the inn. Keep their two patches anchored as we turn,
       // crossing the eaves onto the damp street in front of the horse.
       const dx=12+side*6-x,dz=-76.5-z
       const d=hypot(dx,dz,3.8,pos.span*.39)
       const behind=fade(0,.87,(dx*sin(yaw)+dz*cos(yaw))/d)
       const outside=fade(-81.2,-77.5,z)
       const rainlet=(.78+.25*sin(.436*t)+.086*sin(1.77*t+side))*breath
       approach(ch.pan,.82*(dx*cos(yaw)-dz*sin(yaw))/d,.095)
       approach(ch.gain,rain*min(1,9/d)*(.63+.37*outside),.146)
       approach(ch.cutoff,(3170+2180*outside)*(1-.47*behind),.163)
       roll(364+64*swirl,.034*rainlet)
       hiss(1325+335*swirl,.024*rainlet)
       foam(3130+360*breath,.013*rainlet)
     }else if(next==='bore'){
       const {swell,impact,level,front}=w
       const dx=front-x+(bank?6:1),dz=bank?5:40
       const angle=(dx*cos(yaw)-dz*sin(yaw))/max(hypot(dx,dz),1)
       const wind=swell**.7
       approach(ch.pan,angle*(bank?.73:.54),.2)
       approach(ch.gain,mass*(bank?1:.72),.15)
       approach(ch.cutoff,780+3970*swell+1780*level+390*impact,.14)
       roll(91+48*swirl+22*impact,swirl*(.024+.47*wind+.16*impact+.074*level))
       hiss(380+123*swell+154*breath,breath*(.018+.123*swell+.11*impact+.039*level))
       foam(1510+780*impact+421*swirl,swirl*(.067*swell+.099*impact+.023*level))
       if(bank&&impact>.44&&t>a.last+.26){
         ch.hit('splash',.129*impact,0,vary(.68,1.27));a.last=t
       }
     }else{
       approach(ch.pan,.74*side)
       approach(ch.gain,wet,.13)
       approach(ch.cutoff,6440)
       roll(317+122*swirl,.041*swirl)
       hiss(1770+333*swirl,.029*breath)
       foam(3620+666*breath,.038*swirl)
     }
   }
 }
 function pose(pos,quiet,climate={},playing=false,practice=false){
   if(dead||ac.state==='closed')return
   const {x,z,span,elapsed=ac.currentTime,river=100,riverWidth=44}=pos
   const {frost=0,cliff=0,midnight=0,grove=0}=climate
   const near=1/(1+(span/142)**1.4),detail=fade(264,42,span)
   const at=(u,v,w,h)=>fade(1,.34,hypot((u-x)/w,(v-z)/h))
   const snow=at(1170,0,209,228),desert=at(-735,-88,257,129)
   const boat=at(-58,110,72,68)*detail
   const current=(pos.riverLevel??1)*fade(67,0,abs(z-river)-riverWidth),canal=at(410,0,66,103)
   const shore=max(current,climate.xiao||0,snow,at(-638,107,56,51),canal,at(scroll.bridge,49,276,77),
     at(59,45,28,31),.82*(climate.lake||0),.78*(climate.springMoon||0))
   // The Bian canal crosses the main current at a right angle. Its own
   // banks, rather than the far river behind the city, orient the sound.
   const yaw=pos.yaw||0
   const border=climate.border||0
   const streamX=border&&window.ShanBorder?50+ShanBorder.river(z+225)-x:0
   const bend=border*fade(48,7,abs(streamX))
   const bank=mix(current*(z-river)*sin(yaw)/hypot(z-river,riverWidth*.55,span*.51),
     (410-x)*cos(yaw)/hypot(x-410,5.6,span*.47),canal)
   // Give the Xunyang performance, the night bell and hand-played strings
   // their own space. Water remains beneath a silent verse. The fisherman
   // hears neither merchants nor birds through the snow.
   // The long dyke is still part of the silent lake. Sound opens out
   // again above that view on the way back to the regional roll.
   const white=at(1170,0,104,83)*fade(166,110,span)
   const fire=fade(10,3,hypot(x-stove.x,z-stove.z,span*.39))
   const still=1-max(.956*frost,.52*midnight,.3*grove,.35*cliff,.68*boat,.91*(climate.banquet||0),
     white*(.86-.77*fire))
   approach(main.gain,still*(practice?.061:playing?.153:quiet?.39:1),.107)
   // The same wind remains outside the windows. Let it fall away under
   // roofs, inside the city and behind the screen at the printing table.
   const shelter=fade(126,8,span)*max(.72*at(1522,-56,11,10),at(13,-83,9,5),at(382,31,7,4),.55*at(393,15,62,39),
     .68*at(803,0,19,19),.85*at(82,15,10,8),.63*at(1170,0,8,7),.49*at(-383,10,8,7),.6*at(gusuX,gusuZ+27,13,15))
   const steppe=at(-462,-135,112,61)
   const waterSide=mix(bank,cos(yaw)*streamX/hypot(streamX,5.6,span*.42),bend)
   breathe(pos,max(shore*(1-desert),bend*.86),near,snow,max(desert,border),grove,climate.shore||0,shelter,waterSide,steppe,climate.crag||0)
   const live=quiet||playing||practice?0:1-max(frost,midnight,boat,climate.banquet||0)
   const horizon=live*fade(13,28,span)*(.16+.84*fade(824,247,span))
   water(pos,climate,elapsed)
   actions(pos,elapsed,live*detail,horizon,steppe,white)
   const highland=at(scroll.sky,-224,139,121)
   tracking(pos,elapsed,highland*live*detail)
   const pass=(1-at(1522,-56,32,26))*at(1404,-94,145,94)*fade(208,95,span)
   mountainRail(pos,elapsed,live*detail*pass)
   boulevard(pos,elapsed,live*detail)
   traffic(pos,elapsed,live*detail*(1-pass),horizon*(1-highland)*(1-pass))
   gusu(pos,elapsed,(climate.gusu||0)*detail,live)
 }
 function stop(){
   approach(main.gain,0,.022)
   if(air)for(const a of air){a.ch.close();a.water.close()}
   air=null;silenceSurf()
   lastPosition=null;holdUntil=nextAction=0
   for(const a of points)release(a)
   for(const a of trains)release(a)
   for(const a of coaches)release(a)
   release(lorry);release(basket);basket.step=null
   release(bell);bell.last=undefined
   for(const a of steam)release(a)
   release(drive)
   release(canalBed);release(sculler);sculler.turn=null
 }
 function dispose(){
   dead=true;stop();samples.clear()
   if(!sources.size)main.disconnect()
 }
 return {pose,stop,dispose}
}
