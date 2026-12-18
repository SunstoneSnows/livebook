// A borrowed scene needs its note inside the visible reading pane.
const {chromium,webkit}=require('playwright')
const assert = require('node:assert/strict')
async function test(engine,phone) {
  const b=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  try{
    const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1400,height:800},hasTouch:phone,reducedMotion:'reduce'})
    const err=[]
    p.on('pageerror',e=>err.push(e.message))
    await p.goto(process.env.ASTRA_URL||'http://127.0.0.1:8763/')
    await p.waitForSelector('.shan-pane')
    const options=await p.evaluate(()=>{
      const groups=[]
      for(const [id,work] of Object.entries(DB)){
        if(work.kind!=='文')continue
        for(const cue of [null,...ShanRead.cues[id]||[]]){
          const opt=cue?{key:cue.key}:{},site=ShanPlaces.lookup[ShanAddress.destination(id,opt).focus]
          if(ShanTime.sameEra(site,work.period??work.era+1))continue
          const note=ShanAddress.context(id,site,{at:ShanPlaces.pose(site.view)})
          groups.push({id,opt,note,place:site.id})
        }
      }
      return groups
    })
    assert(options.length>0)
    const issues=[]
    for(const row of options){
      await p.evaluate(({id,opt})=>ShanAddress.open(id,opt),row)
      try{
        await p.waitForFunction(({id,place,note})=>{
          const v=snapshot().state.views?.[0]
          if(v?.reading!==id||v.chosen!==place)return false
          const el=document.querySelector('.reading-verse .shan-context')
          if(!el||el.hidden||!note||el.textContent!==note)return false
          const r=el.getBoundingClientRect()
          return r.height>0&&r.width>0&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
        },row,{timeout:2400})
      }catch(e){
        const status=await p.evaluate(()=>{
          const v=snapshot().state.views?.[0],el=document.querySelector('.reading-verse .shan-context')
          return [v?.reading,v?.chosen,el?.textContent,el?.getBoundingClientRect().toJSON()]
        })
        issues.push([row.id,row.place,status])
        console.error(JSON.stringify(issues.at(-1)))
        if(issues.length>=3)break
      }
    }
    console.log(engine.name(),phone,options.length,issues.length,err.slice(0,2))
    assert.equal(err.length+issues.length,0)
  }finally{await b.close()}
}
;(async()=>{await test(chromium,false);await test(process.env.WEBKIT_PATH?webkit:chromium,true)})()
