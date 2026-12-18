// Run node tools/check.cjs from scroll/. No packages or server required.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const path = require('node:path')
const vm = require('node:vm')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const local = file => assert(fs.statSync(path.join(root, file)).size > 0, file)
const writeCoverage=process.argv.includes('--write-coverage')
const showCoverage=process.argv.includes('--coverage')
let coverage
const scope = {window:{}}
const src = ['src/content/pages.js','src/content/poems.js','src/content/collection.js','src/content/walk.js','src/content/traces.js','src/reader/weave.js'].map(read).join('\n')
const { DB, LINKS, WALKS, SHORES, AGES, PINS, nights, Weave } = vm.runInNewContext(src+'\n;({ DB, LINKS, WALKS, SHORES, AGES, PINS, nights, Weave })',scope)
const {BOOKS, POEMS} = scope.window
const work = id => {
  assert(Object.hasOwn(DB,id),'Unknown work '+id)
  return DB[id]
}
const focus = f => {
  if(!f || f==='full')return
  assert(f[0]>=0&&f[0]<=1&&f[1]>=0&&f[1]<=1&&f[2]>0,'Invalid focus '+f)
}
for(const [file] of read('index.html').matchAll(/(?:href|src)="(?!#)[^"]+"/g))local(file.split('"')[1])
for(const name of fs.readdirSync(path.join(root,'src'),{recursive:true})){
  if(name.endsWith('.js'))new vm.Script(read('src/'+name),{filename:name})
}
for(const [id,o] of Object.entries(DB)){
  assert(AGES[o.era],id)
  assert(BOOKS[id]?.length||BOOKS[o.ref]?.length,'Missing textbook reference for '+id)
  if(o.kind==='画')local('art/'+id+'.jpg')
  if(o.kind==='音')local('sound/'+o.track+'.mp3')
  if(o.kind==='文')assert(POEMS[id]||o.text,id)
  if(o.scene)local('assets/'+o.scene+'.jpg')
  assert(LINKS.some(([a,b])=>[a,b].includes(id)),'Unconnected '+id)
}
for(const [id,pages] of Object.entries(BOOKS)){
  for(const b of pages){
    const o=work(id)
    assert(b.pdf>0 && b.page>0 && b.title && b.subject && b.file.endsWith('.pdf'),b.title)
    if(b.anchor)assert((POEMS[id]||o.text).includes(b.anchor),b.title)
    if(b.target)work(b.target)
    if(b.alternate&&typeof b.alternate[1]==='string'&&b.alternate[1]!=='page')work(b.alternate[1])
    focus(b.focus)
  }
}
for(const [a,b,why] of LINKS){work(a);work(b);assert(why&&a!==b)}
for(const [id,pins] of Object.entries(PINS)){
  assert.equal(work(id).kind,'画')
  for(const [x,y,target] of pins){work(target);focus([x,y,1])}
}
const survey=JSON.parse(read('assets/pass/survey.js').split('window.passageSurvey=')[1])
const art=new Set()
assert.equal(WALKS.length,AGES.length)
for(const era of AGES){
  local('assets/'+era.img+'.jpg')
  const path=WALKS[era.i],o=work(path.id)
  assert.equal(o.era,era.i)
  if(path.extra)work(path.extra[0])
  if(path.anchor)assert.ok((POEMS[path.id]||o.text).includes(path.anchor),path.id)
  if(path.state)focus([path.state.x,path.state.y,path.state.zoom])
  assert.equal(path.focus.length,4)
  assert.equal(path.crop.length,3)
  for(const [x,y] of path.focus)focus([x,y,1])
  for(const x of path.crop)focus([x,.5,1])
  for(const key of path.keys){
    local('assets/pass/'+key+'.jpg')
    assert.equal(Buffer.from(survey.grid[key],'base64').length,survey.width*survey.height,key)
    art.add(key)
  }
  for(const [id,x,y] of SHORES[era.i]){work(id);focus([x,y,1])}
}
assert.equal(art.size,1+3*AGES.length)
console.log('Verified',WALKS.length,'paths and',art.size,'illustrations with depth grids.')
const appearances=Object.values(Weave.lookup)
for(const {id,key} of appearances){
  work(id)
  assert(Weave.adjacent(key).length, 'Unconnected time '+key)
}
for(const [a,b,reason] of Weave.edges)assert(Weave.lookup[a]&&Weave.lookup[b]&&reason, a+' → '+b)
for(const id of Object.keys(DB))assert(appearances.some(o=>o.id===id), 'Off map '+id)
for(const file of ['src/vendor/lake-three.js','src/lake/lake-ink.js','src/lake/lake-pavilion.js','src/lake/lake-boat.js','assets/THREE-LICENSE.txt','assets/oarsman.jpg',...[0,2,3,4].map(i=>'assets/shore'+i+'.jpg')])local(file)
for(const [name,,stops] of nights){
  assert(stops.length>=2,name)
  for(const [id,date,label,detail,view,anchor] of stops){
    const o=work(id)
    assert(date&&label&&detail,name);focus(view)
    if(anchor)assert((POEMS[id]||o.text).includes(anchor),id)
  }
}
console.log('Verified',Object.keys(DB).length,'works,',Object.values(BOOKS).flat().length,'textbook entries,',LINKS.length,'connections,',appearances.length,'appearances,',Weave.edges.length,'map links and',nights.length,'journeys.')


// All world addresses are independent of the order of the teaching materials.
for(const name of fs.readdirSync(path.join(root,'expanse')).filter(n=>n.endsWith('.js'))){
  new vm.Script(read('expanse/'+name),{filename:name})
}
const atlas=vm.runInNewContext(read('expanse/curriculum.js')+';'+read('expanse/places.js')+';window.ShanPlaces',{window:{},DB})
const time=vm.runInNewContext(read('expanse/spacetime.js')+';window.ShanTime',{window:{},ShanPlaces:atlas})
for(const site of Object.values(atlas.lookup)){
  assert(atlas.eras[time.period(site)]&&time.epoch(site),'Missing date or setting '+site.id)
}
assert.equal(time.windows.length,atlas.eras.length)
for(const [i,views] of time.windows.entries()){
  assert.equal(new Set(views.map(r=>r[0])).size,3)
  for(const [id,title,source] of views){
    assert(time.sameEra(id,i)&&title&&source,'Check historical framing '+id)
  }
}
assert(!time.sameEra('salon',4)&&!time.sameEra('salon',5))
assert.equal(time.epoch('salon'),'南唐')
assert(time.sameEra('steppe',3)&&time.sameEra('spring',3)&&time.apart('steppe','spring'))
assert.equal(time.epoch('herd'),'北朝民歌')
assert(!time.apart('steppe','windGrass')&&!time.apart('steppe','herd'))
assert(time.apart('innRain','he')&&time.apart('he','guest')&&time.apart('rail','sky'))
assert(!time.apart('poet','player')&&!time.apart('arch','market'))
assert.equal(atlas.forWork('farm').id,'field')
console.log('Verified setting and date for',Object.keys(atlas.lookup).length,'addresses and',time.windows.flat().length,'views.')
const addresses=new Set()
for(const s of atlas.spots){
  assert(!addresses.has(s.id),'Duplicate address '+s.id)
  addresses.add(s.id)
  assert(s.view[2]>0 && s.view.every(Number.isFinite) && s.pin.every(Number.isFinite),s.id)
  for(const id of s.works)work(id)
}
for(const s of Object.values(atlas.lookup)){
  for(const [id] of s.paths||[])assert(atlas.lookup[id],s.id+' points to missing address '+id)
}
for(const id of Object.keys(DB))assert(atlas.forWork(id),'Missing placement '+id)
console.log('Verified',atlas.eras.length,'time regions and',addresses.size,'spatial addresses.')

const ShanHold=vm.runInNewContext(read('expanse/hold.js')+';window.ShanHold',{window:{}})
const reader=vm.runInNewContext(read('expanse/read.js')+';window.ShanRead',{window:{},DB,POEMS,ShanPlaces:atlas,ShanHold})
for(const s of atlas.spots.filter(s=>s.verse)){
  const entry=reader.inscription(s)
  assert(entry?.cue,'Missing link from inscription '+s.id)
  assert((POEMS[entry.id]||DB[entry.id].text).includes(entry.cue.words),s.id)
}
for(const [id,entries] of Object.entries(reader.cues)){
  let prev=-1
  for(const cue of entries){
    const offset=(POEMS[id]||DB[id].text).indexOf(cue.words)
    assert(offset>prev,'Overlapping or unordered cues '+id+' '+cue.key)
    prev=offset+cue.words.length-1
  }
}
console.log('Verified',Object.values(reader.cues).flat().length,'text links in',Object.keys(reader.cues).length,'works.')

// Verify the path *back* out of each place too. A quotation refers to a
// particular edition and a particular vantage, even within the same poem.
const echoes=vm.runInNewContext(read('expanse/resonance.js')+';window.ShanResonance',{window:{},ShanPlaces:atlas})
const folios=vm.runInNewContext(read('expanse/silk.js')+';window.ShanSilk.folios',{window:{}})
// Cross-period readings need an explanation on both routes to the scene.
// A note is a guard against silent reuse, not proof that the scene is accurate.
{
  const ShanWitness=vm.runInNewContext(read('expanse/witness.js')+';window.ShanWitness',{window:{}})
  const address=vm.runInNewContext(read('expanse/address.js')+';window.ShanAddress',{
    window:{},DB,POEMS,ShanPlaces:atlas,ShanRead:reader,ShanSilk:{folios},ShanWitness
  })
  let defaults=0,lines=0
  const literature=Object.keys(DB).filter(id=>DB[id].kind==='文')
  for(const id of literature){
    const home=DB[id].period??DB[id].era+1
    assert(atlas.eras[home],'Missing period '+id)
    for(const cue of [null,...(reader.cues[id]||[])]){
      const dest=address.destination(id,cue?{key:cue.key}:{})
      if(cue)assert.equal(dest.focus,cue.place,'Incorrect location for '+id+' '+cue.key)
      const site=atlas.lookup[dest.focus]
      if(time.sameEra(site,home))continue
      const note=address.context(id,site,{at:atlas.pose(site.view)})
      assert(note.trim(),'Unmarked cross-period reading '+id+' at '+site.id)
      if(cue)lines++
      else defaults++
      if(showCoverage)console.log(id,cue?.words||'全文',site.name,note)
    }
  }
  console.log('Checked cross-period notes for',defaults,'of',literature.length,'texts and',lines,'passages.')
  if(showCoverage||writeCoverage){
    const regions=atlas.eras.map(([x,name],i)=>{
      const settings=[]
      for(const site of Object.values(atlas.lookup)){
        if(time.period(site)===i&&settings.every(other=>time.apart(site,other)))settings.push(site)
      }
      const spots=atlas.spots.filter(s=>time.period(s)===i).length
      if(showCoverage)console.log(name,settings.length,'处环境',spots,'处位置')
      return {name,settings:settings.length,spots}
    })
    const pages=Object.values(BOOKS).flat()
    const subjects=['语文','历史','音乐','美术']
    const sum=values=>values.reduce((n,v)=>n+v,0)
    const row=(label,values)=>'| '+[label,...values,sum(values)].join(' | ')+' |'
    const levels=['小学','初中','高中'].map(level=>{
      const items=pages.filter(p=>p.file.startsWith(level+'/'))
      const counts=subjects.map(subject=>items.filter(p=>p.subject===subject).length)
      assert.equal(sum(counts),items.length,'Unknown subject in '+level)
      if(showCoverage)console.log(level,Object.fromEntries(subjects.map((s,i)=>[s,counts[i]])))
      return row(level,counts)
    })
    const volumes=new Set(pages.map(p=>p.file)).size
    const sheets=new Set(pages.map(p=>p.file+'#'+p.pdf)).size
    const images=Object.values(folios)
    coverage=[
      '| 卷段 | '+regions.map(r=>r.name).join(' | ')+' | 共计 |',
      '|---|'+'---:|'.repeat(regions.length+1),
      row('连续环境',regions.map(r=>r.settings)),
      row('地点与人物位置',regions.map(r=>r.spots)),
      '',
      '另有 '+(Object.keys(atlas.lookup).length-addresses.size)+' 个操作位置。材料库有 '+Object.keys(DB).length+' 项、'+LINKS.length+' 条关联。'+images.filter(f=>!f.photo).length+' 件书画与 '+images.filter(f=>f.photo).length+' 张现场实拍有 '+sum(images.map(f=>f.points.length))+' 个可细看的局部。',
      '',
      literature.length+' 篇文学文本中，'+defaults+' 篇默认借用其他时段的景。'+Object.keys(reader.cues).length+' 篇设有 '+Object.values(reader.cues).flat().length+' 个移景句段，其中 '+lines+' 个跨时段。',
      '',
      '教材选录来自 '+volumes+' 册、'+sheets+' 个不同 PDF 页。下表按材料入口计数。',
      '',
      '| 学段 | '+subjects.join(' | ')+' | 合计 |',
      '|---|---:|---:|---:|---:|---:|',
      ...levels,
      row('合计',subjects.map(s=>pages.filter(p=>p.subject===s).length))
    ].join('\n')
  }
}

const groupCount=Object.keys(echoes.traces).length
let total=0,branches=0
for(const [group,t] of Object.entries(echoes.traces)){
  const positions=new Set()
  for(const id of t.works.split(' ').filter(Boolean)){
    work(id)
    assert.equal(echoes.recall({reading:id}).id,group,'Work in two default groups '+id)
  }
  for(const id of t.sites.split(' ')){
    assert(Object.hasOwn(atlas.lookup,id),id)
    assert.equal(echoes.recall({chosen:id}).id,group,'Place in two default groups '+id)
  }
  for(const {index,site,kind,key,part} of t.points){
    const item=[group,index,key,part].join(' ')
    assert(site&&atlas.eras[index]&&!positions.has(index),item)
    positions.add(index)
    if(kind==='verse')assert(reader.cues[key]?.some(c=>c.place===site.id&&c.key===part),item)
    else if(kind==='art')assert(folios[key]?.points.some(p=>p[0]===part),item)
    else if(kind==='audio')assert.equal(work(key).kind,'音')
    else if(kind==='read')assert(site.works.includes(key),item)
    else assert(kind==='place'&&(!key||Object.hasOwn(atlas.lookup,key)),item)
    total++
  }
}
for(const [id,alternates] of Object.entries(echoes.fromLine)){
  for(const [phrase,group] of Object.entries(alternates)){
    const choice=reader.cues[id].find(o=>o.key===phrase)
    assert(choice&&echoes.traces[group],[id,phrase,group].join(' '))
    assert.equal(echoes.recall({reading:id,choice}).id,group)
    branches++
  }
}
console.log('Verified',groupCount,'themes,',total,'landings on the scroll and',branches,'phrase-specific links.')

// Only replace the measured inventory, never editorial notes or past test results.
if(coverage){
  const file='docs/coverage.md',doc=read(file)
  const start='<!-- coverage -->',end='<!-- /coverage -->'
  const a=doc.indexOf(start),b=doc.indexOf(end)
  assert(a>=0&&b>a&&a===doc.lastIndexOf(start)&&b===doc.lastIndexOf(end),'检查进度文档中的统计区标记')
  const output=doc.slice(0,a+start.length)+'\n\n'+coverage+'\n\n'+doc.slice(b)
  if(writeCoverage&&doc!==output)fs.writeFileSync(path.join(root,file),output)
  else assert(doc===output,'进度统计已过期。请执行 node tools/check.cjs --write-coverage，再核对 docs/coverage.md。')
  console.log('进度文档统计与当前内容一致。')
  if(showCoverage){require('./ledger.cjs');require('./textbooks.cjs')}
}
