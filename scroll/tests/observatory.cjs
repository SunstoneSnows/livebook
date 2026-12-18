// Distinguish the freely turning summit antennas and the scale model of
// FAST in its depression. Both readings should lead to the right instrument.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const url=process.argv[2]?pathToFileURL(process.argv[2]).href:'http://127.0.0.1:8763/?source=1'
function mechanics(){
 const stage=new THREE.Group(),turn=ShanObservatory.relief(THREE,stage,0,0)
 const dish=stage.getObjectByName('球冠 · 跟踪时局部调形')
 const cabin=stage.getObjectByName('馈源舱')
 const wires=stage.getObjectByName('六根驱动索').geometry.attributes.position
 const {axis,focus}=dish.material.uniforms
 const {position,panelTone}=dish.geometry.attributes
 const span=wires.count/6
 const xyz=i=>new THREE.Vector3().fromBufferAttribute(wires,i)
 const point=i=>xyz(i).lerp(xyz(i+2),.5)
 let outer=0,error=0,radius=0
 for(let j=0;j<position.count;j+=3){
   if(!panelTone.getY(j))outer++
   for(let i=j;i<j+3;i++){
     const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
     radius=Math.max(radius,Math.hypot(x,z))
     error=Math.max(error,Math.abs(Math.hypot(x,300-y,z)-300))
   }
 }
 const poses=[]
 for(const t of [0,7,15,23,31,42,0]){
   turn(t)
   const c=cabin.position
   const f=axis.value.clone().multiplyScalar(focus.value-300)
   f.y+=300
   error=Math.max(error,c.distanceTo(f))
   for(let j=0;j<6;j++){
     const a=point(j*span),b=point((j+1)*span-4)
     const hook=cabin.worldToLocal(cabin.parent.localToWorld(a.clone()))
     error=Math.max(error,Math.abs(hook.y-.246),Math.abs(Math.hypot(hook.x,hook.z)-6.5),
       Math.abs(Math.hypot(b.x,b.z)-298.4),Math.abs(b.y-272))
   }
   poses.push(c.toArray())
 }
 return {error,poses,radius,tri:position.count/3-outer,quad:outer/2}
}
async function verify(engine,phone){
 const browser=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1320,height:790},hasTouch:phone,reducedMotion:'reduce',offline:url.startsWith('file:')})
   p.setDefaultTimeout(11500)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|CONTEXT_LOST|Shader Error/.test(m.text()))errors.push(m.text().slice(0,240))})
   const at=(id,work)=>p.waitForFunction(([id,work])=>{
     const v=snapshot().state.views?.[0]
     return v?.chosen===id&&(!work||work===v.reading)
   },[id,work])
   const hit=key=>p.locator('[data-shan="'+key+'"]:visible').first()[phone?'tap':'click']()
   const onPage=async(key,n,pdf)=>{
     await hit('entry:'+key)
     await p.waitForSelector('.folio-load:visible')
     assert.match(await p.locator('.folio-source').innerText(),new RegExp(n+'.*'+pdf))
     await p.locator('.folio-go .solid').first()[phone?'tap':'click']()
   }
   await p.goto(url+'#shan/sky')
   await at('sky')
   if(!phone){
     const {error,poses,radius,tri,quad}=await p.evaluate(mechanics)
     assert(error<.08&&Math.abs(radius-250)<.01,JSON.stringify({error,radius}))
     assert.equal(tri,4300);assert.equal(quad,150)
     assert.deepEqual(poses[0],poses.at(-1))
     assert(Math.abs(poses[0][0]-poses[3][0])>20)
   }
   await hit('spot:fast');await at('fast')
   await hit('spot:feed');await at('feed')
   await hit('spot:loopRim');await at('loopRim')
   await hit('work:nanStar');await at('loopRim','nanStar')
   for(const id of ['feed','fast','sky']){
     await hit('witness:'+id);await at(id,'nanStar')
   }
   await p.getByText(/山巅是虚构的观测站/).waitFor()
   await onPage('nanStar.5',44,51)
   await at('feed')
   await hit('work:nanStar');await at('feed','nanStar')
   await onPage('nanStar.0',40,47)
   await at('fast','nanStar')
   await hit('study:nanStar')
   await p.waitForFunction(()=>snapshot().type==='object'&&snapshot().id==='nanStar')
   await p.locator('[data-do="back"]:visible').first()[phone?'tap':'click']()
   await at('fast','nanStar')
   await p.goto(url+'#shan/cosmosEdge');await at('sky','cosmosEdge')
   await hit('witness:observer');await at('observer','cosmosEdge')
   await onPage('cosmosEdge.0',98,103);await at('sky','cosmosEdge')
   await hit('witness:stars');await at('stars')
   await p.goto(url+'#shan/nanStar');await at('fast','nanStar')
   assert.deepEqual(errors,[])
   console.log(engine.name(),phone?'portrait':'desktop','sky → basin → cabin → ring, two readings & three books, return and links OK')
 }finally{await browser.close()}
}
;(async()=>{
 await verify(chromium,false)
 if(process.env.WEBKIT_PATH)await verify(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
