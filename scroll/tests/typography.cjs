// Check the actual line boxes, including breaks inside a clickable phrase.
// A comparison with the source catches accidental spaces or duplicate stops.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const url=(process.env.ASTRA_URL||'http://127.0.0.1:8763/')+'#shan/tarn'
async function layout(engine){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:{args:['--ignore-gpu-blocklist','--use-angle=metal']})
 const issues=[]
 try{
   const page=await browser.newPage({reducedMotion:'reduce'})
   page.on('pageerror',e=>issues.push(e.message))
   await page.goto(url)
   await page.locator('.shan-position:visible').first().waitFor()
   await page.evaluate(()=>document.fonts.ready.then(()=>true))
   for(const [width,height] of [[848,936],[320,693],[390,844],[1440,843]]){
     await page.setViewportSize({width,height})
     const results=await page.evaluate(()=>{
       const pane=document.querySelector('.shan-pane')
       pane.classList.add('reading-verse')
       const text=pane.querySelector('.shan-scroll')
       const r=document.createRange(),bad=[],corrupt=[]
       let n=0,units=0
       for(const [id,cues] of Object.entries(ShanRead.cues)){
         const b=ShanRead.mount(text,id)
         const original=POEMS[id]||DB[id].text
         const paras=Array.from(b.children)
         if(paras.map(el=>el.textContent).join('\n')!==original)corrupt.push(id)
         if(b.querySelectorAll('[data-cue]').length!==cues.length)corrupt.push(id)
         for(const para of paras){
           const w=document.createTreeWalker(para,NodeFilter.SHOW_TEXT)
           let y=-Infinity,prev=''
           while(w.nextNode()){
             const e=w.currentNode
             for(let i=0;i<e.length;){
               const ch=String.fromCodePoint(e.data.codePointAt(i))
               r.setStart(e,i);i+=ch.length;r.setEnd(e,i)
               const box=r.getBoundingClientRect()
               if(box.y-y>10){
                 n++
                 if(/[，。！；：？、”）》」』]/.test(ch)||/[（“《「『]/.test(prev))bad.push([id,prev+'|'+ch])
               }
               prev=ch;y=box.y;units++
             }
           }
         }
       }
       return {bad,corrupt,n,units}
     })
     console.log(engine.name(),width,results.n,'lines,',results.units,'characters')
     assert.deepEqual(results.corrupt,[])
     assert.deepEqual(results.bad,[])
   }
   await page.reload()
   await page.locator('[data-shan="verse:sanxia"]:visible').first().click()
   const line=page.locator('[data-cue^="至于夏水"]:visible')
   await line.focus()
   await page.keyboard.press('Enter')
   await page.waitForFunction(()=>snapshot().state.views[0].at.rise===1)
   assert.deepEqual(issues,[])
 }finally{await browser.close()}
}
;(async()=>{
 await layout(chromium)
 if(process.env.WEBKIT_PATH)await layout(webkit)
})().catch(e=>{console.error(e);process.exitCode=1})
