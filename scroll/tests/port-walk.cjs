// Serve scroll/ on 8763, then run node tests/port-walk.cjs.
// Check the actual ground and bridge approaches without exposing a test API.
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const lane=[
  [318,-1],[376,27],[400,27],[400,4.12],[397.1,4.12],[397.1,0],
  [422.9,0],[422.9,4.12],[420,4.12],[420,15.28],[451,13],[471.9,13],[471.9,-1]
]
;(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'
    ?['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']:['--enable-unsafe-swiftshader']})
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
    const errors=[]
    p.setDefaultTimeout(12000)
    p.on('pageerror',e=>errors.push(e.stack))
    p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,220))})
    async function observe(file,probe){
      await p.route('**/expanse/'+file+'.js',async route=>{
        const src=await route.fetch()
        await route.fulfill({response:src,body:await src.text()+'\n;'+probe})
      })
    }
    await observe('world','window.ShanWorld=(build=>canvas=>window.realm=build(canvas))(window.ShanWorld)')
    await observe('portscape','window.ShanPortscape=(build=>ctx=>{window.portContext=ctx;return build(ctx)})(window.ShanPortscape)')
    await p.goto('http://127.0.0.1:8763/#shan/arch')
    await p.waitForFunction(()=>window.realm&&window.portContext?.portPeople?.length)
    const result=await p.evaluate(points=>{
      const {blocks,ground,frame}=realm
      const {abs,sin,cos,max,atan2}=Math
      const fail=[]
      let count=0,step=0,crown=0
      // Coordinates refer to the feet, not the focus beyond the observer.
      const span=3.6,reach=frame({x:410,z:0,yaw:0,pitch:0,span}).reach
      for(let i=1;i<points.length;i++){
        const [x,z]=points[i-1],[u,v]=points[i]
        const yaw=atan2(x-u,z-v)
        let prev=ground(x,z)
        for(let j=0;j<=120;j++){
          const X=x+(u-x)*j/120,Z=z+(v-z)*j/120,Y=ground(X,Z)
          const view=frame({x:X-reach*sin(yaw),z:Z-reach*cos(yaw),yaw,pitch:0,span})
          if(blocks(X,Z)||!Number.isFinite(Y)||Y<1||
            !(abs(view.eyeY-Y-1.62)<.002&&abs(view.eyeX-X)<.002&&abs(view.eyeZ-Z)<.002)){
            fail.push(['street',i,X,Y,Z,view.eyeY])
          }
          count++;crown=max(crown,Y);step=max(step,abs(Y-prev));prev=Y
        }
      }
      // A straight cut through either railing must not replace the walk
      // around it, and the street next to the woodwork stays at quay height.
      for(const s of [-1,1])for(const x of [400,420]){
        if(!blocks(x,s*2.275)||abs(ground(x,s*3.2)-1.15)>.04)fail.push(['rail',x,s])
      }
      // Check the people at their stalls and along diagonal walking tracks,
      // including the seams where two curved quays meet over the water.
      const {portPeople,scene}=portContext
      for(const {from,to,role} of portPeople){
        for(let j=0;j<=(to?90:0);j++){
          const [x,y,z]=from.map((a,i)=>to?a+(to[i]-a)*j/90:a)
          const X=x+scene.position.x,Z=z+scene.position.z
          if(blocks(X,Z)||!(abs(ground(X,Z)-y-scene.position.y)<.11)){
            fail.push([role,X,y,Z]);break
          }
        }
      }
      return {count,step,crown,people:portPeople.length,fail:fail.slice(0,8)}
    },lane)
    assert.deepEqual(errors,[])
    assert.deepEqual(result.fail,[])
    assert.equal(result.count,(lane.length-1)*121)
    assert(result.crown>5&&result.step<.24,JSON.stringify(result))
    console.log('PASS gate, west alley, bridgeheads, east alley, temple',
      result.count,'walk samples, maximum step',result.step.toFixed(3),'m,',result.people,'people')
    // Construct the same city across multiple animation frames while the
    // original one continues running. Compare at a shared time and viewpoint.
    const staged=await p.evaluate(async()=>{
      const built=realm.zones.find(z=>z.name==='汴京')
      const people=JSON.stringify(portContext.portPeople)
      const root=new THREE.Group()
      root.position.copy(built.root.position)
      const steps=ShanPort.prepare(THREE,root,realm.land),times=[]
      let step
      do{
        if(times.length&&times.length%8===0)await new Promise(requestAnimationFrame)
        const start=performance.now()
        step=steps.next()
        times.push(performance.now()-start)
      }while(!step.done)
      const model=step.value
      if(people!==JSON.stringify(portContext.portPeople))throw Error('Different walking tracks')
      if(JSON.stringify(model.blocks)!==JSON.stringify(built.model.blocks))throw Error('Different collision boxes')
      const meshes=group=>{
        const list=[]
        group.traverse(o=>{if(o.geometry)list.push(o)})
        return list
      }
      const original=meshes(built.root),copy=meshes(root)
      if(!original.length||original.length!==copy.length)throw Error('Different geometry count')
      for(const city of [built.model,model])city.update(42,.016,true,realm.vision.camera)
      for(const [i,a] of original.entries()){
        const b=copy[i]
        if(a.name!==b.name||a.material.type!==b.material.type)throw Error('Different mesh at '+i)
        for(const key of ['index',...Object.keys(a.geometry.attributes)]){
          const x=(key==='index'?a.geometry.index:a.geometry.attributes[key])?.array
          const y=(key==='index'?b.geometry.index:b.geometry.attributes[key])?.array
          if(x?.length!==y?.length||x?.some((v,j)=>v!==y[j]))throw Error('Changed '+key+' on mesh '+i)
        }
      }
      times.sort((a,b)=>a-b)
      return {meshes:original.length,steps:times.length,p95:times[Math.ceil(times.length*.95)-1],max:times.at(-1)}
    })
    assert(staged.steps>1)
    assert.deepEqual(errors,[])
    console.log('PASS staged port',staged.meshes,'geometries,',staged.steps,'steps, p95',
      staged.p95.toFixed(1),'ms, max',staged.max.toFixed(1),'ms')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
