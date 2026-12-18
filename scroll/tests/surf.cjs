// Run against serve.py. The only instrumentation exposes the existing world
// to Playwright. Read back the ocean mask before the landscape ink pass.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')

async function check(engine,phone){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:process.platform==='darwin'?['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']:['--enable-unsafe-swiftshader']})
 const problems=[]
 try{
   const page=await browser.newPage({hasTouch:phone,reducedMotion:'reduce',
     viewport:phone?{width:390,height:844}:{width:944,height:590}})
   page.on('pageerror',e=>problems.push(e.stack))
   page.on('console',e=>{
     if(e.type()==='error'||/GL_INVALID|Shader Error|VALIDATE_STATUS/i.test(e.text()))problems.push(e.text().slice(0,500))
   })
   await page.route('**/expanse/shan.js',async route=>{
     const response=await route.fetch()
     await route.fulfill({response,body:(await response.text())
       .replace('world=ShanWorld(can)','world=window.realm=ShanWorld(can)')})
   })
   await page.goto('http://127.0.0.1:8763/#shan/foam')
   await page.waitForFunction(()=>window.realm?.zones.find(z=>z.name==='海浪')?.root.getObjectByName('礁边飞沫'))
   const report=await page.evaluate(()=>{
     const zone=realm.zones.find(z=>z.name==='海浪')
     const water=zone.root.getObjectByName('沧海 · 洪波')
     const spray=zone.root.getObjectByName('礁边飞沫')
     const {renderer,uniforms}=realm.vision
     const {width,height}=realm.canvas
     const pose=ShanPlaces.pose(ShanPlaces.lookup.foam.view)
     const samples=[]
     const {setRenderTarget}=renderer
     let target
     renderer.setRenderTarget=function(o,...rest){
       if(o?.texture===uniforms.tex.value)target=o
       return setRenderTarget.call(this,o,...rest)
     }
     function frame(t,swell,cosmos=0,shore){
       const view=realm.pose({...pose,swell,cosmos},0,width,height)
       if(shore!=null)view.shore=shore
       realm.render(t,1/60,view,{force:true})
       const data=new Uint8Array(width*height*4)
       renderer.readRenderTargetPixels(target,0,0,width,height,data)
       let sea=0,white=0,dark=0,luma=0
       for(let i=0;i<data.length;i+=4){
         if(data[i+3]>32)continue
         sea++
         luma+=data[i]*.27+data[i+1]*.63+data[i+2]*.1
         if(data[i]>123&&data[i+1]>154&&data[i+2]>125)white++
         if(data[i]+data[i+1]+data[i+2]===0)dark++
       }
       return {data,sea,white,dark,luma:luma/Math.max(1,sea),patch:view.seaPatch}
     }
     function delta(a,b){
       let changed=0,diff=0
       for(let i=0;i<a.data.length;i+=4)for(let k=i;k<i+3;k++){
         const d=Math.abs(a.data[k]-b.data[k])
         if(d>6)changed++
         diff+=d
       }
       return {changed,mean:diff/(width*height*3)}
     }
     const calm=frame(2.75,0),storm=frame(2.75,1)
     spray.material.visible=false
     const still=frame(2.75,1)
     spray.material.visible=true
     const later=frame(3.47,1),night=frame(2.75,1,1)
     // Same eye and same instant, opposite sides of the moving mesh cutoff.
     const before=frame(2.75,1,0,.015),after=frame(2.75,1,0,.019)
     renderer.setRenderTarget=setRenderTarget
     const distant=realm.pose({...pose,span:148},0,width,height)
     realm.render(2.75,1/60,distant,{force:true})
     const hidden=!zone.root.visible&&!uniforms.seaPatch.value
     let invalid=0
     for(const o of [water,spray])for(const attr of Object.values(o.geometry.attributes)){
       if(!attr.array.every(Number.isFinite))invalid++
     }
     const {bank}=water.geometry.attributes
     for(let i=0;i<bank.count;i++)if(bank.getW(i)<0||bank.getW(i)>1)invalid++
     for(let i=0;i<360;i++){
       const t=i*.08
       const level=realm.surfSound(t,{...pose,swell:1})
       const quiet=realm.surfSound(t,{...pose,swell:0})
       if(Math.abs(quiet-level*.22)>1e-6)invalid++
       samples.push(level)
     }
     return {invalid,hidden,triangles:water.geometry.index.count/3,drops:spray.geometry.attributes.position.count,
       coverage:storm.sea/(width*height),dark:night.dark+storm.dark,foam:[calm.white,storm.white],
       luminance:[storm.luma,night.luma],movement:delta(storm,later),mist:delta(storm,still),
       edge:delta(before,after),patch:[before.patch,after.patch],
       sound:[Math.min(...samples),Math.max(...samples)],silence:realm.surfSound(1,{...pose,x:0,swell:1})}
   })
   console.log(engine.name(),phone?'portrait':'landscape',report)
   assert.deepEqual(problems,[])
   assert.equal(report.invalid,0)
   assert(report.triangles>0&&report.triangles<140000&&report.drops>0&&report.drops<24000)
   assert(report.coverage>.19&&report.coverage<.99&&report.dark<10)
   assert(report.foam[1]>report.foam[0]*1.4)
   assert(report.luminance[0]>2*report.luminance[1])
   assert(report.movement.mean>4&&report.mist.changed>30)
   assert.deepEqual(report.patch,[0,1])
   assert(report.hidden&&report.edge.mean<1.3)
   assert(report.sound[0]>=0&&report.sound[1]<1&&report.sound[1]-report.sound[0]>.33)
   assert.equal(report.silence,0)
 }finally{await browser.close()}
}
;(async()=>{
 await check(chromium,false)
 await check(process.env.WEBKIT_PATH?webkit:chromium,true)
})().catch(error=>{console.error(error);process.exitCode=1})
