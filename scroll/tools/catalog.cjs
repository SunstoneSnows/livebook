// Run from any directory. Only --write changes the two generated sections.
// --local checks the editions against the existing offline library manifest.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const assert=require('node:assert/strict')
const home=path.resolve(__dirname,'..')
const file=path.join(home,'docs/books.md')
const input=fs.readFileSync(path.join(home,'data/content/pages.js'),'utf8').split(/window\.BOOKS\s*=\s*/)[1]
assert(input,'pages.js 中找不到 window.BOOKS。')
const books=JSON.parse(input.trim().replace(/;$/,''))
const stages=['小学','初中','高中'],subjects=['语文','历史','音乐','美术']
const rows=Object.entries(books).flatMap(([owner,links])=>links.map((record,i)=>{
  const {file,page,pdf,area,subject,title}=record
  const [stage,folder,,name]=file.split('/')
  assert(stages.includes(stage)&&subjects.includes(subject),file+' '+subject)
  assert(Number.isInteger(pdf)&&pdf>0&&Number.isInteger(page)&&page>0,file+' '+title)
  const [x,y,w,h]=area
  assert(area.length===4&&area.every(Number.isFinite)&&x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100,title)
  // The reader expects the original array position, including on a shared page.
  return {...record,stage,folder,name,url:'http://127.0.0.1:8763/#book/'+owner+'/'+i}
}))
function by(data,key){
  const map=new Map()
  for(const r of data){
    const k=key(r)
    if(!map.has(k))map.set(k,[])
    map.get(k).push(r)
  }
  return map
}
const volumes=data=>by(data,r=>r.file)
const pages=data=>by(data,r=>r.file+'#'+r.pdf)
const areas=by(rows,r=>r.file+'#'+r.pdf+'#'+r.area)
const shared=[...pages(rows).values()].filter(group=>group.length>1)
function summary(){
  const repeated=shared.length?' 其中 '+shared.length+' 页各有'+(shared.every(group=>group.length===2)?'两':'多')+'处可点开的材料。':''
  const lines=[
    '**'+volumes(rows).size+' 册教材，'+pages(rows).size+' 页，'+rows.length+' 个材料入口。**'+repeated,
    '',
    '| 学段 | 册数 | 原页 | 语文 | 历史 | 音乐 | 美术 | 入口合计 |',
    '|---|---:|---:|---:|---:|---:|---:|---:|'
  ]
  for(const stage of [...stages,'合计']){
    const list=stage==='合计'?rows:rows.filter(r=>r.stage===stage)
    const counts=subjects.map(s=>list.filter(r=>r.subject===s).length)
    lines.push('| '+[stage,volumes(list).size,pages(list).size,...counts,list.length].join(' | ')+' |')
  }
  lines.push('','[书目](../data/content/pages.js)按作品或专题分成 '+Object.keys(books).length+' 组，各入口共标出 '+areas.size+' 个不同的原页选区。')
  return lines.join('\n')
}
function order(row){
  const grade='一二三四五六七八九'.indexOf(row.name[0])
  const folder=['语文','历史','艺术·音乐','艺术·美术','美术','艺术'].indexOf(row.folder)
  const term=grade<0?Number(row.name.startsWith('选择'))*10+Number(row.name.match(/\d/)?.[0]||0):grade*2
  return folder*100+term+Number(row.name.includes('下册'))
}
function index(){
  const lines=[]
  for(const stage of stages){
    const data=rows.filter(r=>r.stage===stage).sort((a,b)=>order(a)-order(b)||a.file.localeCompare(b.file,'zh')||a.pdf-b.pdf)
    lines.push('## '+stage,'','| 教材文件 | 印刷页 · PDF 页　　篇目、图版或关联材料 |','|---|---|')
    for(const [file,records] of volumes(data)){
      const links=[]
      for(const entries of pages(records).values()){
        const {page,pdf}=entries[0]
        assert(entries.every(b=>b.page===page),'Conflicting page numbers in '+file)
        const titles=entries.map(r=>'['+r.title.replaceAll('|','&#124;')+']('+r.url+')')
        links.push(page+' · '+pdf+'　'+titles.join('／'))
      }
      lines.push('| `'+file+'` | '+links.join('<br>')+' |')
    }
    lines.push('')
  }
  return lines.join('\n').trimEnd()
}
if(process.argv.includes('--local')){
  const dir=path.resolve(home,'../../教材库')
  const manifest=JSON.parse(fs.readFileSync(path.join(dir,'清单.json'),'utf8'))
  const known=new Map(manifest.books.map(record=>[record.path,record]))
  for(const file of volumes(rows).keys()){
    const name='课本/'+file,record=known.get(name)
    assert(record,'Missing manifest entry '+file)
    const data=fs.readFileSync(path.join(dir,name))
    assert.equal(data.length,record.bytes,file)
    assert.equal(crypto.createHash('sha256').update(data).digest('hex'),record.sha256,file)
  }
  console.log('本机 PDF 与清单中的文件大小、SHA-256 相符。')
}
const original=fs.readFileSync(file,'utf8')
let output=original
for(const [section,content] of [['summary',summary()],['pages',index()]]){
  const start='<!-- catalog:'+section+' -->',end='<!-- /catalog:'+section+' -->'
  const a=output.indexOf(start),b=output.indexOf(end)
  assert(a>=0&&b>a,'Missing books.md markers for '+section)
  output=output.slice(0,a+start.length)+'\n\n'+content+'\n\n'+output.slice(b)
}
if(original!==output){
  if(process.argv.includes('--write'))fs.writeFileSync(file,output)
  else {console.error('教材索引有变动，请运行 node tools/catalog.cjs --write 后检查对读与版本说明。');process.exitCode=1}
}
console.log(Object.keys(books).length+' 个键，'+volumes(rows).size+' 册，'+pages(rows).size+' 页，'+rows.length+' 个入口，'+areas.size+' 个选区。')
