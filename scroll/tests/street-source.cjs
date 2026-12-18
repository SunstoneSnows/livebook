// Start serve.py on 8763. From the high-speed rail reading, follow the two street
// photographs to the textbook page and back. WEBKIT_PATH adds a WebKit phone.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
// Entry, crop of the photograph alone, printed caption, zoom button on the page.
const photos=[
  [2,[9.85,40.66,28.4,10.95],'曾经的“自行车王国”','放大骑车的人群'],
  [3,[9.8,54.2,28.4,11.85],'汽车进入千家万户','放大夜里的车流']
]

// The crop must land on the printed photograph: no white page margin on any
// edge and a photograph's spread of tones. Measured on the rendered plate.
async function tones(b64){
  const shot=new Image();shot.src='data:image/png;base64,'+b64;await shot.decode()
  const c=document.createElement('canvas'),g=c.getContext('2d'),W=c.width=shot.width,H=c.height=shot.height
  g.drawImage(shot,0,0)
  const d=g.getImageData(0,0,W,H).data,at=(i,j)=>{const k=(j*W+i)*4;return (d[k]+d[k+1]+d[k+2])/3}
  const m=3,line=(n,f)=>{let t=0;for(let k=m;k<n-m;k++)t+=f(k);return t/(n-2*m)}
  let s=0,s2=0,white=0,n=0
  for(let j=m;j<H-m;j++)for(let i=m;i<W-m;i++){const v=at(i,j);s+=v;s2+=v*v;white+=v>245;n++}
  return {sd:Math.sqrt(s2/n-(s/n)**2),white:white/n,size:[W,H],
    edges:[line(W,i=>at(i,m)),line(W,i=>at(i,H-1-m)),line(H,j=>at(m,j)),line(H,j=>at(W-1-m,j))]}
}

async function check(engine,phone){
  const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
    {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  const width=phone?390:1280,height=phone?844:800,device=engine.name()+' '+width
  try{
    const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:true,reducedMotion:'reduce'})
    p.setDefaultTimeout(12000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    const tap=s=>p.locator(s+':visible').first().tap()
    const heading=()=>p.locator('.folio-heading h1:visible').textContent()
    // Earlier links keep their positions.
    for(const [i,title] of [[0,'京津城际铁路通车运营'],[1,'中国高速铁路分布图']]){
      await p.goto(base+'#book/railway/'+i)
      assert.equal(await heading(),title)
      await p.waitForSelector('.folio-load:visible')
      assert.equal(await p.locator('.folio-print img[src]').count(),0)
    }
    const file=await p.evaluate(()=>BOOKS.railway[2].file)
    assert.equal(file,'初中/历史/统编版/八年级下册.pdf')
    const imported=await importBook(p,file,{opener:'.folio-load'})
    if(imported)await p.locator('.folio-print img[src^="blob:"]:visible').evaluate(img=>img.decode())
    await p.goto(base+'#shan/train')
    await tap('[data-shan="work:railway"]')
    const evidence=p.locator('.shan-evidence:visible')
    await evidence.waitFor()
    const text=await evidence.textContent()
    for(const term of ['从远行回到每天出门','几辆公交车也在路上','没有注明地点和年份','不能据此认定拍的是同一条街','无法把它们定位到窗外的江桥'])assert(text.includes(term),term)
    for(const term of ['取代','替代','换成'])assert(!text.includes(term),term)
    for(const [i,box,caption,zoom] of photos){
      const plate=evidence.locator('[data-shan="entry:railway.'+i+'"]')
      assert.equal(await plate.locator('small').textContent(),caption+'　·　第 100 页')
      if(imported){
        const img=plate.locator('img[src^="blob:"]:visible')
        await img.evaluate(e=>e.decode())
        const [x,y,w,h]=box
        const crop=await img.evaluate(e=>({style:[e.style.width,e.style.left,e.style.top].map(parseFloat),
          ratio:e.parentElement.offsetWidth/e.parentElement.offsetHeight,page:e.naturalWidth/e.naturalHeight}))
        ;[10000/w,-100*x/w,-100*y/h].forEach((v,k)=>assert(Math.abs(crop.style[k]-v)<1e-3,'style '+k))
        assert(Math.abs(crop.ratio/(w/h*crop.page)-1)<.03,'crop ratio '+crop.ratio)
        const seen=await p.evaluate(tones,(await img.locator('..').screenshot()).toString('base64'))
        assert(seen.sd>40&&seen.white<.1&&seen.edges.every(v=>v<220),caption+' '+JSON.stringify(seen))
      }else assert.equal(await plate.locator('img[src]').count(),0)
      await plate.tap()
      await p.waitForSelector(imported?'.folio-print img[src^="blob:"]:visible':'.folio-load:visible')
      const state=await p.evaluate(()=>snapshot())
      assert.equal(state.type,'page');assert.equal(state.id,'railway');assert.equal(state.entry,i)
      assert.equal(await heading(),caption)
      assert.match(await p.locator('.folio-source:visible').textContent(),/教材第 100 页.*PDF 105/)
      if(imported){
        await p.locator('.folio-print img').evaluate(e=>e.decode())
        const before=await p.locator('.folio-print').evaluate(e=>e.offsetWidth)
        assert.match(await p.locator('.folio-go .solid:visible').textContent(),new RegExp(zoom))
        await tap('.folio-go .solid')
        await p.waitForFunction(w=>document.querySelector('.folio-print').offsetWidth>w*1.5,before)
      }else assert.equal(await p.locator('.folio-print img[src]').count(),0)
      await p.keyboard.press('Escape')
      await evidence.waitFor()
      assert.equal(await p.evaluate(()=>snapshot().type),'shan')
    }
    // Arriving from the textbook index, the page leads back into the reading.
    await p.goto(base+'#book/railway/2')
    assert.equal(await heading(),photos[0][2])
    await tap('.folio-other')
    await evidence.waitFor()
    assert.equal(await evidence.locator('[data-shan="entry:railway.3"]').count(),1)
    assert.deepEqual(errors,[])
    console.log(device,imported?'高铁史料 → 两张街景裁切 → 课本第 100 页放大 → 返回':'无本地教材 · 仅核对街景出处与返回')
  }catch(e){throw Error(device+' • '+e.message,{cause:e})}
  finally{await browser.close()}
}
;(async()=>{
  await check(chromium,false)
  await check(chromium,true)
  if(process.env.WEBKIT_PATH)await check(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
