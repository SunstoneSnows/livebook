const {chromium}=require('playwright')
;(async()=>{const b=await chromium.launch({args:process.platform==='darwin'&&!process.env.SOFTWARE?['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1440,height:900}})
p.on('pageerror',e=>console.log(e.stack));p.on('console',m=>console.log(m.type(),m.text().slice(0,140)))
await p.goto('http://127.0.0.1:8763/city/index.html')
console.log(await p.evaluate(async()=>{
 const {ctx,driver}=bian,{renderer:r}=ctx
 const gl=r.getContext(),name=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 let draws=0;const actual=ctx.draw;ctx.draw=(...a)=>{draws++;actual(...a)};const pass=async (q)=>{
    driver.reposition(q,true)
    await new Promise(done=>setTimeout(done,1100))
    draws=0;let t=performance.now(),n=0
    while(performance.now()-t<2500){await new Promise(requestAnimationFrame);n++}
    const {width,height}=r.domElement
    return [q,width,height,draws*1000/(performance.now()-t)]
 }
 const results=[await pass(0),await pass(1),await pass(2),await pass(4)]
 r.info.autoReset=false;r.info.reset();bian.render(.016)
 return {name,low:ctx.low,results,budget:r.info.render,mem:r.info.memory}
}))
}finally{await b.close()}})()
