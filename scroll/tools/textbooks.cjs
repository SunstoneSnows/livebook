// Read verified titles and one-way identifiers only. No page text or thumbnails.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const root=path.join(__dirname,'..')
const {sourceFile}=require('./paths.cjs')
const read=s=>fs.readFileSync(sourceFile(s),'utf8')
const json=s=>JSON.parse(read(s))
const write=process.argv.includes('--write')
const ctx=vm.createContext({URLSearchParams})
ctx.window=ctx
for(const [,src] of read('workshop.html').match(/<!-- model -->[\s\S]*?<!-- \/model -->/)[0].matchAll(/<script src="(.*?)">/g))
  vm.runInContext(read(src),ctx,{filename:src})
const target=ctx.ProgressData.targets,entries={}
for(const [id,links] of Object.entries(ctx.BOOKS))links.forEach((b,i)=>{entries[id+':'+i]=b})
const subjects=['语文','历史','艺术·音乐','艺术·美术','美术','艺术']
const registry='textbooks/editions.json'
if(process.argv.includes('--editions')){
 const manifest=JSON.parse(fs.readFileSync(path.resolve(root,'../../教材库/清单.json'),'utf8'))
 const books=manifest.books.filter(b=>subjects.includes(b.subject)).map(b=>({
  file:b.path.replace(/^课本\//,''),hash:b.sha256
 }))
 fs.writeFileSync(sourceFile(registry),JSON.stringify(books,null,1)+'\n')
}
const books=json(registry),used=new Set()
const source={}
for(const name of ['chinese','music','arts']){
 const f='textbooks/'+name+'.json'
 if(fs.existsSync(sourceFile(f)))Object.assign(source,json(f))
}
const required=process.argv.includes('--partial')?[]:books
for(const b of required)assert(source[b.file]?.length,'缺少目录 '+b.file)
for(const file of Object.keys(source))assert(books.some(b=>b.file===file),'未知版本 '+file)
const names={},published=[]
for(const book of books){
 const rows=source[book.file]
 if(!rows)continue
 const [stage,folder,edition,volume]=book.file.split('/')
 const title=volume.replace(/\.pdf$/,'')
 const subject=folder.replace('艺术·','')
 const contents=rows.map(({evidence,...r})=>{
   assert(r.title&&typeof r.title==='string'&&r.unit!=null,book.file+' '+JSON.stringify(r))
   for(const k of ['page','pdf'])if(r[k]!=null)assert(Number.isInteger(r[k])&&r[k]>0,book.file+' '+JSON.stringify(r))
   const works=new Set(r.works||[])
   for(const link of r.links||[]){
     const b=entries[link]
     assert.equal(b?.file,book.file,link+' '+book.file)
     assert(!used.has(link),'重复归课 '+link)
     used.add(link)
     works.add(b.target||link.split(':')[0])
   }
   for(const id of works){
     assert(target[id],'未知作品 '+id)
     names[id]=target[id]
   }
   const status=r.status||'none'
   assert(['done','part','none'].includes(status))
   assert.equal(status==='none',!works.size,r.title+' 状态与入口不符')
   if(status!=='none')assert(r.note,r.title+' 需要说明')
   if(r.entry){
     const site=ctx.ShanPlaces.lookup[r.entry.site]
     assert(site?.works?.some(id=>works.has(id)),r.title+' 课堂入口与作品不符')
     if(r.entry.music)assert(subject==='音乐'&&r.entry.music==='objects'&&site.id==='marshFlute',r.title+' 未登记的音乐活动')
   }
   // The original Chinese reading list predates task-level reviews.
   // A link alone cannot establish that a classroom activity is ready.
   // Keep editorial evidence in source, outside the public directory.
   if(status==='done'&&(subject!=='语文'||evidence)){
     const label=book.file+' · '+r.title
     for(const key of ['material','task','observe','source']){
       assert(typeof evidence?.[key]==='string'&&evidence[key].trim(),label+' 缺少验收依据 '+key)
     }
     const doc=sourceFile(evidence.source)
     assert(!path.isAbsolute(evidence.source)&&doc.startsWith(root+path.sep)&&doc.endsWith('.md')&&fs.statSync(doc,{throwIfNoEntry:false})?.isFile()
       &&read(evidence.source).trim(),label+' 需提供项目内的核验说明 '+evidence.source)
   }
   // The project begins on p.8. The music example is on p.14 in both editions.
   const example=subject==='音乐'&&works.has('moon')?{example:{title:'春江花月夜',page:14,pdf:19}}:{}
   return {...r,status,...example,works:[...works]}
 })
 published.push({...book,key:book.hash.slice(0,16),stage,subject,edition,title,rows:contents})
}
if(required.length)assert.equal(used.size,Object.keys(entries).length,'未归课 '+Object.keys(entries).filter(k=>!used.has(k)))
const data={books:published,names}
const out='window.Textbooks='+JSON.stringify(data).replaceAll('<','\\u003c')+'\n'
const dest='textbooks/list.js'
if(write)fs.writeFileSync(sourceFile(dest),out)
else assert.equal(read(dest)===out,true,'教材清单有变化，执行 node tools/textbooks.cjs --write')
const rows=published.flatMap(b=>b.rows)
console.log(published.length,'册',rows.length,'项目',rows.filter(r=>r.status==='done').length,'已做',rows.filter(r=>r.status==='part').length,'部分',used.size,'处材料')
