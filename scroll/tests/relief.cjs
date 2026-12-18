// Run against scroll/serve.py. Hold time and the projection matrix fixed
// while stepping the renderer across each solid model's scale boundary.
'use strict'
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
;(async()=>{
 const browser=await chromium.launch({args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 try{
   const errors=[],p=await browser.newPage({viewport:{width:960,height:540},reducedMotion:'reduce'})
   p.on('pageerror',err=>errors.push(err.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
   await p.route('**/expanse/world.js',async r=>{
     const src=await r.fetch()
     await r.fulfill({response:src,body:await src.text()+
       '\n;window.ShanWorld=(make=>canvas=>window.landscape=make(canvas))(window.ShanWorld)'})
   })
   await p.clock.install()
   await p.goto(url,{waitUntil:'networkidle'})
   await p.waitForFunction(()=>window.landscape?.vision)
   await p.clock.pauseAt(new Date((await p.evaluate(()=>Date.now()))+1200))
   const cases=await p.evaluate(()=>landscape.zones.filter(a=>a.relief).map(a=>a.name))
   assert(cases.length>0)
   for(const name of cases){
     const result=await p.evaluate(name=>{
       const {canvas,vision,zones,pose,render}=landscape
       const {width,height}=canvas,gl=vision.renderer.getContext()
       const a=zones.find(q=>q.name===name),span=a.relief[0]
       const state={x:a.x,z:a.z,span,yaw:0,pitch:0,seat:0}
       const draw=(size,capture=false)=>{
         const v=pose(state,0,width,height)
         v.span=size
         render(3,0,v,{incline:0,spread:0,moving:false,hush:0,force:true})
         if(!capture)return [a.root.visible,!!a.sketch?.visible]
         const pixels=new Uint8Array(width*height*4)
         gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
         return pixels
       }
       const far=draw(span*1.25),near=draw(span*.77),both=draw(span)
       const A=draw(span+.05,true),B=draw(span-.05,true)
       let total=0,changed=0,sum=0
       for(let y=Math.floor(.26*height);y<height*.66;y++)for(let x=Math.floor(.26*width);x<width*.74;x++){
         const i=(y*width+x)*4
         const d=Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])
         if(d>=48)changed++
         sum+=A[i+1];total++
       }
       return {far,near,both,light:sum/total,change:changed/total}
     },name)
     assert.deepEqual(result.far,[false,true],name)
     assert.deepEqual(result.near,[true,false],name)
     assert.deepEqual(result.both,[true,true],name)
     assert(result.light>4,name+' blank')
     assert(result.change<.025,name+' abrupt model switch '+result.change)
     console.log(name,(100*result.change).toFixed(3)+'%')
   }
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
