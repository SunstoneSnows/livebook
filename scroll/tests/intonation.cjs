// No HTTP or playback. Measure the rendered Web Audio output of the
// complete teaching voice, including body filters, room and compressor.
const {chromium}=require('playwright')
const path=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
  const b=await chromium.launch({headless:true})
  try{
    const p=await b.newPage()
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.addScriptTag({path:path.join(__dirname,'../src/expanse/strings.js')})
    const observations=await p.evaluate(async()=>{
      // Frequencies from the open-string tables and uncomplicated intervals.
      // Keep this independent of the instrument's own caption values.
      const notes=[
        ['pipa',0,'open',.82,110],['pipa',1,'open',.82,146.832384],
        ['pipa',2,'open',.82,164.813778],['pipa',3,'open',.82,220],
        ['pipa',0,'stop',1-2**(-5/12),146.832384],['pipa',3,'stop',.5,440],
        ['pipa',0,'stop',1-2**(-21/12),369.994423],['pipa',1,'stop',.75,587.329536],
        ['pipa',2,'stop',1-2**(-31/12),987.766603],['pipa',3,'stop',1-2**(-31/12),1318.510228],
        ['qin',0,'open',.85,65.406391],['qin',1,'open',.85,73.416192],
        ['qin',2,'open',.85,87.307058],['qin',3,'open',.85,97.998859],
        ['qin',4,'open',.85,110],['qin',5,'open',.85,130.812783],['qin',6,'open',.85,146.832384],
        ['qin',4,'harmonic',.5,220],['qin',4,'harmonic',.2,550],['qin',4,'stop',1/3,165]
      ]
      const results=[]
      for(const rate of [44100,48000])for(const [kind,i,mode,u,hz] of notes){
        const ac=new OfflineAudioContext(2,Math.ceil(.46*rate),rate)
        const n=ShanStrings.note(kind,i,mode,u)
        const synth=ShanStrings.create(ac,ac.destination,ac.createBuffer(1,rate,rate))
        synth.play(n,mode==='stop'?n.stop+(1-n.stop)*.76:.84,.85)
        const data=(await ac.startRendering()).getChannelData(0)
        const energy=(start,duration)=>{
          let peak=0
          for(let j=Math.floor(start*rate);j<(start+duration)*rate;j++)peak+=data[j]**2
          return Math.sqrt(peak/(duration*rate))
        }
        // A Hann-weighted spectrum at the expected fundamental, locating
        // its peak to within one tenth of a cent, including the attack.
        const magnitude=f=>{
          let a=0,b=0
          for(let j=0;j<data.length;j++){
            const v=data[j]*(1-Math.cos(2*Math.PI*j/data.length))
            const w=2*Math.PI*f*j/rate
            a+=v*Math.cos(w);b+=v*Math.sin(w)
          }
          return Math.hypot(a,b)/data.length
        }
        let l=-26,r=26
        for(let t=0;t<17;t++){
          const a=(2*l+r)/3,b=(l+2*r)/3
          if(magnitude(hz*2**(a/1200))>magnitude(hz*2**(b/1200)))r=b
          else l=a
        }
        results.push({kind,i,mode,hz,rate,cents:(l+r)/2,level:magnitude(hz),attack:energy(.01,.08),tail:energy(.27,.08)})
      }
      return results
    })
    for(const row of observations){
      assert(row.attack>.003&&row.tail>.001&&row.level>.001,'Missing fundamental '+JSON.stringify(row))
      assert(Math.abs(row.cents)<2,'Pitch drift '+JSON.stringify(row))
    }
    assert.deepEqual(errors,[])
    console.log(observations.length,'post-mix pitches at 44.1/48 kHz. Max measured deviation',
      Math.max(...observations.map(row=>Math.abs(row.cents))).toFixed(2),'cents.')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
