// With serve.py running, follow the actual printed lines in a single view
// and compare independent weather on two halves of a fold.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const scenes=[
 ['inn','fall','夕阳西下，断肠人在天涯',2],
 ['snowfall','snow','天与云与山与水，上下一白',3],
 ['snowfall','snow','长堤一痕、湖心亭一点',3],
 ['steppe','chile','天苍苍，野茫茫',0],
 ['spring','tao','阡陌交通，鸡犬相闻',1]
]
async function run(engine,phone){
 const browser=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:740},hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'})
   p.setDefaultTimeout(10000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text().slice(0,256))})
   await p.route('**/expanse/shan.js*',async route=>{
     const res=await route.fetch()
     await route.fulfill({response:res,body:(await res.text()).replace('world=ShanWorld(can)','world=window.realm=ShanWorld(can)')})
   })
   const root='http://127.0.0.1:8763/#shan/'
   const press=async selector=>phone?p.locator(selector).tap():p.locator(selector).click()
   const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+(phone?'phone':'desk')+'-'+name+'.jpg',quality:95})}
   const wait=async (id,key)=>p.waitForFunction(([id,key])=>{
     const v=snapshot().state.views[0],s=ShanPlaces.lookup[id]
     return v.chosen===id&&(!key||v.choice?.key===key)&&Object.entries(ShanPlaces.pose(key?s.glances[key]:s.view)).every(([k,n])=>Math.abs(v.at[k]-n)<.0001)
   },[id,key])
   // Inspect the final paper, not only climate uniforms. A second wash
   // used to add orange and blue ovals AFTER the local weather faded.
   // Sample the same small piece of ground at either scale and aspect.
   for(const url of ['all?era=4&quiet=1',...(phone?[]:['river?eye=981,8,354,0,0,0'])]){
     await p.goto(root+url)
     await p.waitForFunction(()=>window.realm?.vision.uniforms.scale.value>330)
     const tones=await p.evaluate(()=>new Promise(resolve=>{
       const {vision}=realm,draw=vision.draw,gl=vision.renderer.getContext()
       vision.draw=function(...args){
         vision.draw=draw
         draw.apply(this,args)
         const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
         resolve([803,1170].map(x=>{
           const {u,v}=realm.project(x,0,0)
           const r=Math.max(2,Math.floor((realm.project(x+43,0,0).u-u)*w))
           const pixels=new Uint8Array(16*r*r)
           gl.readPixels(Math.round(u*w)-r,Math.round((1-v)*h)-r,2*r,2*r,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
           let warm=0,light=0
           for(let i=0;i<pixels.length;i+=4){
             warm+=pixels[i]-pixels[i+2]
             light+=pixels[i+1]
           }
           return {warm:warm*4/pixels.length,light:light*4/pixels.length}
         }))
       }
     }))
     assert(tones.every(t=>t.light>35&&t.light<253),'missing ground in '+url)
     assert(Math.abs(tones[0].warm-tones[1].warm)<42,'local wash in '+url+' '+JSON.stringify(tones))
     console.log(engine.name(),url,'road and lake',tones.map(t=>t.warm.toFixed(1)))
   }
   await p.goto(root+'ming')
   await p.waitForFunction(()=>Math.abs(realm.vision.uniforms.scale.value-ShanCourse.era(7).span)<.001)
   const winter=await p.evaluate(()=>[realm.vision.uniforms.snow.value,realm.vision.uniforms.seasons.value.w])
   assert(winter[0]===winter[1]&&winter[0]>0&&winter[0]<.3,'winter at the era view '+winter)
   for(const [i,[id,work,key,axis]] of scenes.entries()){
     await p.goto(root+id)
     await p.locator('canvas.mountains').waitFor()
     await wait(id)
     const verse='.shan-verse[data-shan="verse:'+work+'"]'
     await press(verse)
     const line='.shan-fragments [data-cue="'+key+'"]'
     await p.locator(line).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
     await wait(id)
     await press(line)
     await wait(id,key)
     assert.equal(await p.locator(line).getAttribute('aria-current'),'location')
     await press('[data-shan="closeText"]')
     await p.locator(verse).waitFor()
     await wait(id,key)
     const field=await p.evaluate(()=>realm.vision.uniforms.seasons.value.toArray())
     assert(field[axis]>.86&&field.every((v,j)=>axis===j||v<.01),id+' '+field)
     assert((await p.locator(verse).textContent()).includes(key.slice(0,3)))
     await p.waitForFunction(s=>Number(getComputedStyle(document.querySelector(s)).opacity)>.92,verse)
     if(id==='inn'){
       const subjects=await p.evaluate(()=>{
         const {direction,foreground}=ShanPlaces.lookup.inn.vista
         const eye=realm.vision.camera.position.toArray()
         return [foreground,direction.map((d,j)=>eye[j]+500*d)].map(pos=>realm.project(...pos))
       })
       assert(subjects.every(q=>q.visible&&q.u>.05&&q.u<.95&&q.v>.08&&q.v<.77),'traveller or sun cropped '+JSON.stringify(subjects))
     }
     await shot(id+i)
     await press('[data-shan="back"]')
     await wait(id)
     const close=p.locator('[data-shan="closeText"]')
     if(await close.isVisible())await press('[data-shan="closeText"]')
     console.log(engine.name(),id,key)
   }
   await p.goto(root+'snowfall')
   await wait('snowfall')
   await press('button:not(.shan-pin)[data-shan="spot:fire"]')
   await wait('fire')
   await press('button:not(.shan-pin)[data-shan="spot:snowfall"]')
   await wait('snowfall')
   await press('[data-shan="wide"]')
   await p.waitForFunction(()=>snapshot().state.views[0].entire&&realm.vision.uniforms.seasons.value.length()===0)
   await press('[data-shan="wide"]')
   await wait('snowfall')
   await p.goto(root+'inn?fold=snowfall')
   await p.waitForFunction(()=>snapshot().state.views.length===2)
   const both=await p.evaluate(()=>{
     const seen=new Set()
     return new Promise(resolve=>{
       const a=realm.vision.uniforms.seasons.value,set=a.set
       a.set=function(...v){
         if(v[2]>.95&&v[3]===0)seen.add('sun')
         if(v[3]>.95&&v[2]===0)seen.add('ice')
         return set.apply(this,v)
       }
       let n=0
       function check(){
         if(seen.size===2||++n>45){a.set=set;resolve(seen.size)}
         else requestAnimationFrame(check)
       }
       requestAnimationFrame(check)
     })
   })
   assert.equal(both,2)
   await shot('fold')
   assert.deepEqual(errors,[])
   console.log(engine.name(),'snow lake, fire, return, scroll and two independent views passed')
 }finally{await browser.close()}
}
;(async()=>{await run(chromium,false);await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
