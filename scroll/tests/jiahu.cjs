// Check the indicated intervals against the emitted waveform. The paper
// gives no target for synthesis of the embouchure or the air noise.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(phone){
 const browser=await (phone?webkit:chromium).launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1376,height:824},hasTouch:phone,reducedMotion:'reduce'})
   if(base.startsWith('file:'))await p.context().setOffline(true)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
   await p.addInitScript(()=>{
     window.notes=[]
     const start=AudioBufferSourceNode.prototype.start
     AudioBufferSourceNode.prototype.start=function(...a){
       if(this.buffer&&Math.abs(this.buffer.duration-1.36)<.0001)notes.push(this.buffer)
       return start.apply(this,a)
     }
   })
   p.setDefaultTimeout(12000)
   const button=k=>p.locator('[data-shan="'+k+'"]:visible').first()
   const hit=async k=>{const b=button(k);if(phone)await b.tap();else await b.click()}
   const proof=async name=>{
     if(process.env.JIAHU_DIR)await p.screenshot({path:process.env.JIAHU_DIR+'/'+name+(phone?'phone':'desk')+'.jpg',quality:93})
   }
   await p.goto(base+'#shan/marshFlute')
   await p.waitForSelector('.shan .mountains')
   await p.locator('#shan-opening').waitFor({state:'detached'})
   await hit('spot:boneFlute')
   await button('bone:pipe').waitFor()
   for(let i=0;i<8;i++){
     await hit(i?'bone:more':'bone:pipe')
     await p.waitForFunction(n=>notes.length===n,i+1)
   }
   await p.waitForFunction(()=>document.querySelector('.bone-note')?.textContent.includes('300 音分'))
   const cents=[0,250,428,580,780,980,1180,1480]
   const measured=await p.evaluate(()=>{
     return notes.map(b=>{
       const x=b.getChannelData(0),r=b.sampleRate
       let start=0,end=0,n=0
       // Find fundamental by an independent FFT-free coarse/fine
       // spectral peak search around zero-crossing counts.
       for(let i=Math.ceil(.19*r);i<.755*r;i++){
         if(x[i-1]<0&&x[i]>=0){n++;if(!start)start=i;end=i}
       }
       const hz=(n-1)*r/(end-start)
       function power(f){
         const d=f*2*Math.PI/r,w=2*Math.cos(d)
         let a=0,c=0
         for(let i=start;i<end;i++){const v=x[i]+w*a-c;c=a;a=v}
         return a*a+c*c-w*a*c
       }
       let left=hz-18,right=hz+18,best=0,level=0
       for(let f=left;f<=right;f+=.25){const mag=power(f);if(mag>level){level=mag;best=f}}
       for(let f=best-.24,stop=best+.24;f<=stop;f+=.01){const mag=power(f);if(mag>level){level=mag;best=f}}
       return [best,Math.max(...x.map(Math.abs))]
     })
   })
   console.log(phone?'WebKit':'Chromium',measured.map(a=>a[0].toFixed(2)).join(', '),'Hz')
   if(!phone&&process.env.JIAHU_DIR){
     const raw=await p.evaluate(()=>{
       const data=new Int16Array(notes.length*notes[0].length)
       notes.forEach((b,i)=>data.set(b.getChannelData(0).map(x=>x*30000),i*b.length))
       return [notes[0].sampleRate,Array.from(data)]
     })
     fs.writeFileSync(process.env.JIAHU_DIR+'/flute'+raw[0]+'.raw',Buffer.from(Int16Array.from(raw[1]).buffer))
   }
   for(const [i,[f,peak]] of measured.entries()){
     assert(Math.abs(1200*Math.log2(f/440)-890-cents[i])<1,'pitch '+i+' '+f)
     assert(peak>.07&&peak<.35)
   }
   await hit('bone:less')
   await hit('bone:port')
   await p.waitForTimeout(470)
   await proof('port')
   await hit('bone:turn')
   await p.waitForFunction(()=>document.querySelector('.bone-note').textContent.includes('背面'))
   await hit('bone:turn');await hit('bone:port')
   await hit('work:jiahu')
   await p.waitForSelector('.shan-fragments')
   await proof('reading')
   await hit('witness:marshFlute')
   await button('spot:boneFlute').waitFor()
   await hit('spot:boneFlute')
   await button('bone:pipe').waitFor()
   await hit('back')
   await button('spot:boneFlute').waitFor()
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run(false).then(()=>run(true)).catch(e=>{console.error(e);process.exitCode=1})
