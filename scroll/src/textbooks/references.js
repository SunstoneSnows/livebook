// One work may appear in several subjects. Keep page addresses separate from
// the interpretive lines in Weave. A lesson that uses a work is not proof
// that its opening page reproduces that work.
window.TextbookNotes=(()=>{
 'use strict'
 const cache=new Map(),whole=new Map(),marks=new WeakMap()
 const readings={
   bower:['pipa:0'],lake:['snow:0','snow:1'],zhiyin:['boya:0','boya:1','boya:2'],
   tingqin:['qin:1','boya:3','qinPoem:0'],xunyang:['pipa:5','pipa:0'],
   chibi:['nut:1','red:1','red:3','red:0'],lute:['pipa:3','pipa:2','banquet:1']
 }
 const notes={
   'bells:1':'礼乐背景','bells:2':'同类乐器',
   'fuchun:1':'同卷对读','guanJu:1':'同集对读','fangsheng:2':'同类器物','nut:3':'另件核雕',
   'moon:1':'同名古曲','pond:1':'同名乐曲','haichao:3':'对读','haichao:4':'对读',
   'duRed:1':'历史背景','pipa:1':'时代背景','drinking:1':'对读'
 }
 // These pages have independent evidence. Never inherit the bone flute's
 // crop or the numbered edition's layout for a different instrument/score.
 // See art/音乐考古.md and expanse/music-room.js.
 function add(id,key,source,page,pdf,title,caption,kind='整页'){
   const {file,book,subject}=source
   const b={file,book,subject,page,pdf,title,caption,kind,id,entry:key,whole:true,label:'回看'+DB[id].name}
   whole.set(id+':'+key,b)
   return b
 }
 function extras(id){
   const out=[]
   if(id==='bells'){
     for(const [i,edition] of [[2,'jian'],[3,'staff']]){
       const book=BOOKS.jiahu[i]
       out.push(add(id,edition+'48',book,48,53,'曾侯乙编钟与贾湖骨笛','看中间一行，左边是贾湖骨笛，右边是曾侯乙编钟。两件乐器各怎样改变音高？','同页对照'))
       out.push(add(id,edition+'46',book,46,51,'《楚商》与编钟','从《楚商》听编钟。此处提供课堂对读，乐曲录音需自备。','乐曲'))
     }
   }
   const museum={
     qin:[48,53,'九霄环佩琴','在乐器图版中找古琴，和卷中的七弦琴对照。'],
     sun:[50,55,'阳关三叠','对读琴歌与送别诗，卷中听例为当代演奏。'],
     west:[51,56,'送元二使安西','对读王维的诗与戴敦邦的画。']
   }[id]
   if(museum)out.push(add(id,'staff'+museum[0],BOOKS.jiahu[3],...museum))
   return out
 }
 function collect(id){
   if(cache.has(id))return cache.get(id)
   if(!Object.hasOwn(DB,id))return []
   const list=[],seen=new Set()
   function take(key,kind){
     if(seen.has(key))return
     const [owner,n]=key.split(':'),entry=Number(n),b=BOOKS[owner]?.[entry]
     if(!b)return
     list.push({...b,id:owner,entry,kind:kind||notes[key]||''});seen.add(key)
   }
   if(readings[id])for(const key of readings[id])take(key,'拓展对读')
   else BOOKS[id]?.forEach((_,i)=>take(id+':'+i))
   for(const [owner,rows] of Object.entries(BOOKS))rows.forEach((b,i)=>{
     if(b.target===id)take(owner+':'+i,'对读')
   })
   if(id==='bells')take('fangsheng:4')
   list.push(...extras(id))
   if(id==='moon'){
     const b=BOOKS.moon[1],file=b.file.replace('（简谱）','（五线谱）')
     const book=Textbooks.books.find(v=>v.file===file)
     if(book)list.push({...b,file,id,entry:1,staff:book.key,book:b.book.replace('简谱','五线谱'),kind:'同名古曲'})
   }
   // In a few editions only the course is indexed. The route deliberately
   // opens the course start, with no crop and no invented print page number.
   for(const v of Textbooks.books){
     if(list.some(b=>b.file===v.file))continue
     for(const r of v.rows){
       if(!r.works.includes(id)||!r.pdf)continue
       const edition=v.edition.match(/（(?:简谱|五线谱)）/)?.[0]||''
       const source={file:v.file,subject:v.subject,book:v.stage+v.title+edition}
       list.push(add(id,'lesson-'+v.key+'-'+r.pdf,source,r.page,r.pdf,r.title,
         '这里标的是相关课目的起页。'+(r.note||'可与卷中作品对读。'),'课目起页'))
     }
   }
   cache.set(id,list)
   return list
 }
 const page=(id,entry)=>{
   if(typeof entry==='number')return booksFor(id)[entry]
   collect(id)
   return whole.get(id+':'+entry)
 }
 function short(b){
   const grade=b.book.match(/(.)年级(.)册/)
   return grade?grade[1]+grade[2]:'高中'
 }
 function group(list,key){
   const groups=new Map()
   for(const b of list){
     const k=b[key]
     if(!groups.has(k))groups.set(k,[])
     groups.get(k).push(b)
   }
   return groups
 }
 const rank=b=>{const grade=short(b);return grade==='高中'?99:'一二三四五六七八九'.indexOf(grade[0])*2+Number(grade[1]==='下')}
 const print=b=>b.page?'第 '+b.page+' 页':'PDF '+b.pdf
 function summary(id,compact){
   const list=collect(id)
   return [...group(list,'subject')].map(([name,items])=>{
     const volumes=[...new Set(items.sort((a,b)=>rank(a)-rank(b)).map(short))]
     const grade=volumes.join('、')
     return '<span>'+escapeHTML(name)+(compact?'':'<em>'+escapeHTML(grade)+'</em>')+'</span>'
   }).join('')
 }
 function leaf(b,alone){
   const href=BookGuide.destination+'#book/'+b.id+'/'+b.entry+(b.staff?'?score=staff':'')
   const a=make(alone?'a':'button','ref-page','<span>'+(b.kind?'<em>'+escapeHTML(b.kind)+'</em>':'')+
     escapeHTML(b.title)+'</span><strong>'+print(b)+'</strong>')
   a.setAttribute('aria-label',[b.subject,b.book,b.kind,b.title,print(b)].filter(Boolean).join(' · '))
   if(alone){a.href=href;a.target='_blank';a.rel='noopener'}
   else{
     a.type='button'
     if(!b.staff&&!b.whole)a.dataset.do='page:'+b.id+':'+b.entry
     else a.onclick=()=>visit({type:'page',id:b.id,entry:b.entry,title:'课本原页',state:b.staff?{bookKey:b.staff}:{}})
   }
   return a
 }
 function fill(box,id,alone){
   const list=collect(id)
   box.replaceChildren()
   // Give each subject its first volume before filling in further editions.
   // A long series of music scores must not bury the only art reference.
   const subjects=[...group(list,'subject').values()].map(rows=>
     [...group(rows.sort((a,b)=>rank(a)-rank(b)),'file').values()])
   for(let i=0;subjects.some(v=>v[i]);i++)for(const volumes of subjects){
     const rows=volumes[i]
     if(!rows)continue
     const b=rows[0]
     const part=make('div','ref-subject')
     part.append(make('strong','ref-discipline',escapeHTML(b.subject)))
     part.append(make('div','ref-volume',escapeHTML(b.book.replace(/^(小学|初中)/,''))))
     for(const row of rows.sort((a,b)=>Number(!!a.kind)-Number(!!b.kind)||a.pdf-b.pdf))
       part.append(leaf(row,alone))
     box.append(part)
   }
 }
 let serial=0
 function mount(parent,id,{panel,alone=false,after}={}){
   const list=collect(id)
   if(!list.length)return
   const compact=!!panel,box=panel||make('div','ref-leaves')
   const wrap=make('div','work-refs'),single=list.length===1&&!list[0].kind&&list[0].id===id
   const title='<span class="ref-label">'+icon('book',17)+'关联课本</span>'
   const trigger=single?leaf(list[0],alone):make('button')
   trigger.className='ref-turn'
   trigger.innerHTML=title+'<span class="ref-summary">'+summary(id,compact&&!single)+(single?'<em>'+print(list[0])+'</em>':'')+'</span>'
   trigger.setAttribute('aria-label',DB[id].name+' · 关联课本 · '+(single?trigger.getAttribute('aria-label'):[...trigger.querySelector('.ref-summary').children].map(el=>el.textContent).join('、')))
   if(trigger.tagName==='BUTTON')trigger.type='button'
   if(list.length>1&&trigger.querySelector('.ref-summary').textContent.length>13)wrap.classList.add('ref-many')
   wrap.dataset.cites=id
   wrap.append(trigger)
   if(after)after.after(wrap)
   else parent.append(wrap)
   if(single)return
   if(!panel)wrap.append(box)
   if(!box.id)box.id='ref-pages-'+(++serial)
   box.hidden=true
   trigger.setAttribute('aria-expanded','false')
   trigger.setAttribute('aria-controls',box.id)
   const text=wrap.closest('.shan-scroll')?.querySelector('.shan-fragments')
   function close(){
     box.hidden=true
     trigger.setAttribute('aria-expanded','false')
     box.replaceChildren()
     box.dismiss=null
     if(text&&marks.has(text)){
       const mark=marks.get(text)
       marks.delete(text)
       ShanRead.restore(text,mark)
     }
   }
   trigger.onclick=()=>{
     const open=trigger.getAttribute('aria-expanded')==='true'
     box.dismiss?.()
     if(open)return
     box.dismiss=close
     if(text)marks.set(text,ShanRead.bookmark(text))
     const name=DB[id].name+' · 关联课本'
     box.setAttribute('role','region')
     box.setAttribute('aria-label',name)
     fill(box,id,alone)
     if(compact)box.prepend(make('div','ref-running',escapeHTML(name)))
     trigger.setAttribute('aria-expanded','true')
     box.hidden=false
     box.scrollTop=0;box.onkeydown=dismiss
   }
   const dismiss=e=>{
     if(e.key!=='Escape'||!box.dismiss)return
     e.preventDefault();e.stopPropagation()
     box.dismiss();trigger.focus({preventScroll:true})
   }
   trigger.onkeydown=dismiss
 }
 // Only keep the open margin in the in-session return trail. Shared links
 // remain links to the work or page, never to the visitor's private book.
 function remember(){
   const key=(document.querySelector('#cover:not([hidden]) .thread-folio.open')||document).querySelector('.work-refs [aria-expanded=true]')
   if(!key||!key.getClientRects().length)return
   const box=document.getElementById(key.getAttribute('aria-controls'))
   return {id:key.parentElement.dataset.cites,top:box.scrollTop,side:key.closest('.thread-end')?.querySelector('.south')?'south':'north'}
 }
 function resume(mark){
   if(!mark)return
   const scope=document.querySelector('.thread-folio.open .'+mark.side)?.parentElement||document
   const key=scope.querySelector('.work-refs[data-cites="'+mark.id+'"] [aria-expanded=false]')
   if(!key)return
   key.click()
   document.getElementById(key.getAttribute('aria-controls')).scrollTop=mark.top
 }
 return {mount,fill,collect,page,remember,resume,readingMark:body=>marks.get(body)}
})()
