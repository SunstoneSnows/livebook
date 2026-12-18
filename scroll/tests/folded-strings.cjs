// The layout follows the height of each fold, not the full browser window.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const entry=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function check(engine){
  const b=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
    {args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  try{
    const p=await b.newPage({hasTouch:true,reducedMotion:'reduce'})
    p.setDefaultTimeout(7500)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    for(const [id,n] of [['playPipa',4],['playQin',7],['playBoya',7]]){
      await p.goto(entry+'#shan/'+id+'?fold=player',{waitUntil:'networkidle'})
      for(const [width,height] of [[319,787],[340,608],[390,844]]){
        await p.setViewportSize({width,height})
        await p.waitForFunction(n=>document.querySelectorAll('.stacked .wire-marks button').length===n,n)
        await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
        const clashes=await p.evaluate(()=>{
          const errors=[],el=document.querySelector('.at-strings')
          const names=el.querySelector('.shan-position span')
          if(names.clientWidth<names.scrollWidth)errors.push('clipped '+names.textContent)
          const boxes=[...el.querySelectorAll('.wire-marks button,.wire-help,.wire-modes,.shan-position'),document.querySelector('.shan-top')]
          for(const [i,q] of boxes.entries()){
            const a=q.getBoundingClientRect()
            for(const r of boxes.slice(i+1)){
              const b=r.getBoundingClientRect()
              if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+.5&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+.5)
                errors.push([q.textContent,r.textContent])
            }
          }
          return errors
        })
        assert.deepEqual(clashes,[],[engine.name(),id,width,JSON.stringify(clashes)].join(' '))
      }
    }
    assert.deepEqual(errors,[])
    console.log(engine.name(),'9 portrait folds, instrument names, marks, mode buttons and instructions clear')
  }finally{await b.close()}
}
check(chromium).then(()=>check(webkit)).catch(e=>{console.error(e);process.exitCode=1})
