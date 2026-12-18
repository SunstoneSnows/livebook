// Start the local reader, then run node scroll/tests/walk.cjs
// Playwright + Chromium. No browser profile, screenshots or report files.
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const origin='http://127.0.0.1:8763/'
const works=['bells','silk','tao','pipa','qingming','fuchun','snow']
const failures=new Set()

async function walk(browser,viewport,eras,hash=''){
  const page=await browser.newPage({viewport,reducedMotion:'reduce'})
  page.setDefaultTimeout(8000)
  const label=viewport.width+'px'
  let step='load',hits=0,done=0
  const fail=message=>failures.add(label+' '+step+' · '+message)
  page.on('pageerror',error=>fail(error.message))
  page.on('response',res=>{if(res.status()>=400)fail(res.status()+' '+res.url())})

  // Wait for the actual view state, not a hard-coded animation duration.
  async function world(i,q){
    step='era '+i+' → depth '+q
    await page.waitForFunction(([i,q])=>{
      if(typeof snapshot!=='function'||route.type!=='world')return false
      const s=snapshot().state
      return (q===0||s.i===i)&&Math.abs(s.q-q)<.001
    },[i,q])
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  }

  // Test physical centre points before clicking. A nested icon is fine, a
  // sibling or an off-screen centre is not. Never force a click past a cover.
  async function controls(next){
    const results=await page.locator('#ruler [data-depth]').evaluateAll(nodes=>nodes.flatMap(el=>{
      const rect=el.getBoundingClientRect(),style=getComputedStyle(el)
      if(!rect.width||!rect.height||style.visibility==='hidden'||Number(style.opacity)===0)return []
      const x=rect.left+rect.width/2,y=rect.top+rect.height/2
      const target=document.elementFromPoint(x,y)
      return [{depth:Number(el.dataset.depth),x:Math.round(x),y:Math.round(y),
        covered:!target||!el.contains(target),
        by:target?target.tagName+'#'+target.id+'.'+[...target.classList].join('.'):'outside viewport'}]
    }))
    if(next!==undefined)assert.ok(results.some(r=>r.depth===next),'depth '+next+' button missing or hidden')
    for(const r of results){
      if(r.covered)fail('depth '+r.depth+' centre ('+r.x+','+r.y+') covered by '+r.by)
      else hits++
    }
  }
  async function visitEra(i,direct){
    if(!direct){
      await world(i,0)
      step='select era '+i
      await page.locator('.far[data-do="era:'+i+'"]').click()
    }
    for(let q=1;q<=3;q++){
      await world(i,q)
      await controls(q+1)
      step='era '+i+' · click depth '+(q+1)
      await page.locator('#ruler [data-depth="'+(q+1)+'"]:visible').click()
    }
    step='open '+works[i]
    await page.waitForFunction(()=>route.type==='object')
    assert.equal(await page.evaluate(()=>route.id),works[i])
    await page.locator('#bar [data-do="back"]').click()
    for(let q=3;q>=1;q--){
      await world(i,q)
      await controls(q+1)
      await page.keyboard.press('Escape')
    }
    await world(i,0)
    done++
  }

  try{
    await page.goto(origin+(hash||'#scroll'))
    for(const [index,i] of eras.entries())await visitEra(i,index===0&&!!hash)
    console.log(label+' · '+done+' eras ('+eras.join(', ')+'), '+hits+' unobstructed button centres')
  }catch(error){
    const current=await page.evaluate(()=>{
      const {type,id,state}=snapshot()
      return {type,id,i:state.i,q:state.q}
    }).catch(()=>null)
    fail(error.message.split('\n').slice(0,4).join(' ')+' · current '+JSON.stringify(current))
  }finally{await page.close()}
}

async function main(){
  const browser=await chromium.launch()
  try{
    await walk(browser,{width:1440,height:880},works.map((_,i)=>i))
    // Follow the direct Song link once, then walk back to the panorama
    // and enter Tang by clicking its visible era marker.
    await walk(browser,{width:390,height:844},[4,3],'#era/4')
  }finally{await browser.close()}
  if(failures.size){
    for(const message of failures)console.error('FAIL',message)
    process.exitCode=1
  }else console.log('PASS')
}
main().catch(error=>{console.error(error);process.exitCode=1})
