// Build a self-contained, read-only snapshot without textbook files or WebGL.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const file=name=>path.join(__dirname,'..',name)
const read=name=>fs.readFileSync(file(name),'utf8')
let html=read('workshop.html')
const ctx=vm.createContext({URLSearchParams})
ctx.window=ctx
const marker=/<!-- model -->[\s\S]*?<!-- \/model -->/
for(const [,name] of html.match(marker)[0].matchAll(/<script src="(.*?)">/g))
  vm.runInContext(read(name),ctx,{filename:name})
for(const name of ["expanse/motion.js","expanse/threads.js"])vm.runInContext(read(name),ctx,{filename:name})
const d=ctx.ProgressData
for(const r of d.plan){
  assert(Object.hasOwn(d.states,r.state),r.name)
  if(r.state==='ready')assert(r.links.length,r.name)
  for(const k of r.links)assert(d.targets[k],k)
}
for(const w of d.works){
  if(w.borrowed)assert(w.note.trim(),'跨期借景缺少说明 '+w.name)
  if(w.url.includes('?')){
    const [p,args]=w.url.split('?')
    const view=ctx.ShanWaymark.decode(p.slice(6),new URLSearchParams(args))
    assert(view,w.name)
    if(w.kind==='文')assert.equal(view.views[0].reading,w.id)
    if(w.kind==='画')assert.equal(view.art.id,w.id)
  }
}
for(const b of d.books)assert(d.levels.includes(b.level)&&d.subjects.includes(b.subject),b.title)
assert.equal(d.works.length,vm.runInContext('Object.keys(DB).length',ctx))
assert.equal(d.books.length,vm.runInContext('Object.values(BOOKS).flat().length',ctx))
assert.equal(new Set(d.scenes.flatMap(s=>s.primary)).size,d.works.length)
assert.equal(d.scenes.flatMap(s=>s.stops).length,Object.keys(ctx.ShanPlaces.lookup).length)
console.log('清单',d.plan.length,'项计划',d.scenes.length,'处场景',d.works.length,'项内容',d.books.length,'个选区',d.volumes,'册',d.pages,'页')
const css=read('progress/ledger.css').replace(/url\(([^)]+)\)/g,(_,src)=>{
  const mime={'.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'}[path.extname(src)]
  assert(mime,src)
  return 'url(data:'+mime+';base64,'+fs.readFileSync(file('progress/'+src)).toString('base64')+')'
})
// Keep data and code out of replacement-string interpolation.
html=html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-portable>')
 .replace('<link rel="stylesheet" href="progress/ledger.css">',()=>'<style>'+css+'</style>\n<!-- '+read('expanse/OFL-ZhiMangXing.txt')+' -->')
 .replace(marker,()=>'<script>window.ProgressData='+JSON.stringify(d).replaceAll('<','\\u003c')+'</script>')
 .replace('<script src="progress/ledger.js"></script>',()=>'<script>'+read('progress/ledger.js')+'</script>')
 .replace(/<a class="download".*?<\/a>/,'')
assert(!html.includes('<script src='))
const out='previews/山河人间·创作清单.html'
if(require.main===module&&process.argv.includes('--write'))fs.writeFileSync(file(out),html)
else assert(fs.existsSync(file(out))&&read(out)===html,'清单有变化，运行 node tools/ledger.cjs --write 后核对。')
