// One catalogue for the scroll, the standalone page and the offline copy.
window.BookGuide=(()=>{
 'use strict'
 const {books,names}=Textbooks,reader=PrivateBooks
 const subjects=['语文','历史','音乐','美术'],stages=['小学','初中','高中']
 const labels={all:'全部',done:'已做',part:'部分完成',none:'未做'}
 const normal=s=>s.replace(/[\s《》·（）()、，。]/g,'').toLowerCase()
 // Build search text only on demand. Books and their rows are immutable.
 const terms=new WeakMap()
 function termsOf(r){
   if(!terms.has(r))terms.set(r,normal([r.title,r.unit,r.note||'',r.works.includes('west')?'送元二使安西 王维':'',...r.works.map(id=>names[id][0])].join(' ')))
   return terms.get(r)
 }
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const index=key=>books.find(b=>b.key===key)
 const first=books.find(b=>b.title==='八年级上册'&&b.subject==='语文')
 const destination=document.getElementById('pdfjs/pdf.min.mjs')?'山河人间·随身卷.html':'index.html'
 // A course may open one activity without repurposing its individual works.
 // Preserve the selected edition even in an all-books search.
 function activity(book,row){
   const {site,music}=row.entry
   const params=new URLSearchParams(),state={focus:site,fromSource:'课本'}
   if(music){
     params.set('music',music);params.set('book',book.key)
     state.museumEntry={tab:music,book:book.key}
   }
   return {href:destination+'#shan/'+site+(music?'?'+params:''),state}
 }
 const rank=b=>b.title.includes('年级')?'一二三四五六七八九'.indexOf(b.title[0])*2+Number(b.title.includes('下')):b.title.startsWith('选择性必修')?20+'上中下'.indexOf(b.title[5]):0
 function available(sub,stage){
   return books.filter(b=>b.stage===stage&&(b.subject===sub||(['音乐','美术'].includes(sub)&&b.subject==='艺术')))
    .sort((a,b)=>(a.subject==='艺术')-(b.subject==='艺术')||rank(a)-rank(b)||Number(a.edition.includes('五线'))-Number(b.edition.includes('五线')))
 }
 // A scope of several volumes lists each one under its own heading; a heading
 // opens and closes its lessons. One volume lists its lessons directly.
 function mount(host,state={},go,update){
   let book=index(state.book)||first
   const many=(state.books||[]).map(index).filter(Boolean)
   const multi=many.length>1,opened=new Set(state.opened||[])
   let picked=false
   let sub=book.subject==='艺术'?(state.sub==='美术'?'美术':'音乐'):book.subject
   // "made" keeps the lessons already made, finished or in part.
   const filter=Object.hasOwn(labels,state.filter)||state.filter==='made'?state.filter:'all'
   host.innerHTML=`<div class="guide">
     <div class="g-top"><label class="g-search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="7.3"/><path d="M15 15l7 7"/></svg><input type="search" placeholder="搜四科课名、作品" aria-label="搜索全部课本"></label><div class="g-private"></div></div>
     <div class="g-results" aria-live="polite"></div>
     <footer>共 ${books.length} 册，含高中综合艺术。每册按篇目或活动计数。导入个人 PDF 不改变进度。<br>“已做”可取用核心材料、开展主要活动，“部分完成”只涵盖注明的内容。语文旧条目按完整篇目收录。进度不代表课标达成或试教结果。</footer>
   </div>`
   const q=sel=>host.querySelector(sel),input=q('input')
   input.value=state.q||''
   function pick(b){
     sub=b.subject==='艺术'?(sub==='美术'?'美术':'音乐'):b.subject
     book=b;input.value='';picked=true;list()
   }
   async function refreshImport(){
     if(multi){q('.g-private').innerHTML='';return}
     const b=book,rec=await reader.record(b)
     if(b!==book||!host.isConnected)return
     q('.g-private').innerHTML=rec?'<button class="g-bind" data-open>打开我的课本</button><button data-remove>移除</button>':'<button class="g-bind" data-bind>＋ 导入我的 PDF</button>'
     for(const btn of host.querySelectorAll('[data-pdf]'))btn.hidden=!rec
   }
   function list(){
     const search=normal(input.value)
     Object.assign(state,{book:book.key,filter,sub,q:input.value,opened:[...opened]})
     update?.(book,picked)
     picked=false
     // Search all four subjects without overwriting the shelf's selected scope.
     const keepRow=r=>!!search||filter==='all'||(filter==='made'?r.status!=='none':r.status===filter)
     const groups=(search?books:multi?many:[book]).map(b=>[b,search?b.rows.filter(r=>termsOf(r).includes(search)):b.rows]).filter(([,rs])=>rs.length)
     const rows=groups.flatMap(([,rs])=>rs)
     const result=groups.map(([b,rs])=>{
       let prev=null,html=''
       if(multi&&!search){
         if(!rs.some(keepRow))return ''
         const open=opened.has(b.key)||filter==='done'||filter==='part'||filter==='made'
         const made=rs.filter(r=>r.status!=='none').length
         const sum=made?'长卷里有 '+made+' 课':''
         html='<button class="g-book" data-toggle="'+b.key+'" aria-expanded="'+open+'"><b>'+b.stage+' · '+escape(reader.name(b))+'</b><small>'+sum+'</small></button>'
         if(!open)return html
       }
       for(const r of rs){
         if(!keepRow(r))continue
         if(!search&&prev!==r.unit)html+='<h3>'+escape(r.unit)+'</h3>'
         prev=r.unit
         const music=!!r.example
         const links=r.works.map((id,i)=>{
           const href=destination+(music?'#shan/moon?listen=cadence':names[id][1])
           return `<a href="${escape(href)}" target="_blank" rel="noopener" data-work="${id}" data-music="${music}">${escape(i||r.entry?names[id][0]:r.title)}<span aria-hidden="true"> ↗</span></a>`
         })
         if(r.entry)links.unshift(`<a href="${escape(activity(b,r).href)}" data-lesson-entry="${b.key}" target="_blank" rel="noopener">${escape(r.title)}<span aria-hidden="true"> ↗</span></a>`)
         const n=b.rows.indexOf(r)
         const page=r.example||r
         const at=b===book&&!multi?`<button data-pdf="${n}" hidden>${music?'原谱 · ':''}第 ${page.page||page.pdf} 页</button>`:''
         html+=`<div class="g-row ${r.status}" data-row="${n}"><div>${links.shift()||escape(r.title)}${links.length?'<div class="g-related">'+links.join('')+'</div>':''}${r.note?'<small>'+escape(r.note)+'</small>':''}${at}</div><span><i aria-hidden="true" class="ink-mark ${r.status}"></i>${labels[r.status]}</span></div>`
       }
       return html&&((search?'<button class="g-group" data-key="'+b.key+'">'+b.stage+' · '+escape(reader.name(b))+'　›</button>':'')+html)
     }).join('')
     q('.g-results').innerHTML=(search?'<button class="g-reset" data-clear>← '+(multi?'返回清单':'返回本册')+'</button>　四科共 '+rows.length+' 项':'')+(result||'<p class="g-empty">'+(rows.length?(filter==='made'?(multi?'长卷里还没有这几册的课。':'长卷里还没有这一册的课。')+'点“连同未做的课”，可以看到全部课目。':'没有符合这项进度的条目'):'没有找到，试试更短的课名')+'</p>')
     refreshImport()
   }
   input.oninput=list
   host.onclick=async e=>{
     const button=e.target.closest('button,a')
     if(!button)return
     const d=button.dataset
     if(d.lessonEntry&&go){
       e.preventDefault()
       const b=index(d.lessonEntry),row=b.rows[+button.closest('[data-row]').dataset.row]
       go(null,false,activity(b,row).state)
       return
     }
     if(d.work&&go){e.preventDefault();go(d.work,d.music==='true')}
     if('clear'in d){input.value='';list()}
     if(d.toggle){opened.has(d.toggle)?opened.delete(d.toggle):opened.add(d.toggle);list()}
     if(d.key)pick(index(d.key))
     if('bind'in d){
       const chosen=await reader.choose(book,book.rows.find(r=>r.example)?.example||book.rows[0],{switchBook:true})
       if(chosen)pick(chosen)
     }
     if('remove'in d){await reader.remove(book);refreshImport()}
     if('open'in d||'pdf'in d){
       const r=book.rows[Number(d.pdf)||0]
       await read(book,r.example||r)
       refreshImport()
     }
   }
   list()
 }
 async function read(book,entry){
   const d=reader.dialog('guide-reader')
   const rec=await reader.record(book)
   if(!rec){d.remove();return}
   d.innerHTML='<header><b></b><button class="paper-close" aria-label="关闭">×</button></header><section><p role="status"></p><img alt="我的课本" hidden></section><nav><button data-prev>上一页</button><label>PDF <input aria-label="PDF 页码" type="number" min="1"></label><span></span><button data-next>下一页</button><button data-zoom>放大</button></nav>'
   const q=sel=>d.querySelector(sel),img=q('img'),status=q('p'),input=q('input')
   q('b').textContent=reader.name(book)
   if(!rec.exact){
     const align=document.createElement('button')
     align.textContent='核对页码'
     align.onclick=async()=>{if(await reader.choose(book,entry,{realign:true})){d.close();read(book,entry)}}
     q('nav').append(align)
   }
   let n=entry.pdf+rec.offset,limit=Infinity,url,abort
   function cancel(){abort?.abort();if(url)URL.revokeObjectURL(url)}
   async function turn(to){
     cancel()
     n=Math.min(Math.max(1,Number.isInteger(to)?to:n),limit)
     input.value=n
     abort=new AbortController()
     const signal=abort.signal
     status.textContent='正在本机打开…';img.hidden=true
     q('[data-prev]').disabled=n<=1;q('[data-next]').disabled=n>=limit
     try{
       const data=await reader.page(book,n-rec.offset,signal)
       if(signal.aborted)return
       limit=data.total+data.offset;input.max=limit
       q('[data-next]').disabled=n>=limit
       q('span').textContent='/ '+limit
       status.textContent=data.exact?'':'页码按所选版本推算，请核对'
       img.src=url=URL.createObjectURL(data.blob);img.hidden=false
       q('section').scrollTo(0,0)
     }catch{if(!signal.aborted)status.textContent='本页打不开，请核对页码或重新导入。'}
   }
   d.onclose=cancel;q('.paper-close').onclick=()=>d.close()
   q('[data-prev]').onclick=()=>turn(n-1);q('[data-next]').onclick=()=>turn(n+1)
   q('[data-zoom]').onclick=e=>e.target.textContent=img.classList.toggle('large')?'适宽':'放大'
   input.onchange=()=>turn(input.valueAsNumber)
   d.showModal();turn(n)
   return new Promise(resolve=>d.addEventListener('close',resolve,{once:true}))
 }
 return {mount,first,available,subjects,stages,labels,index,destination,activity}
})()
