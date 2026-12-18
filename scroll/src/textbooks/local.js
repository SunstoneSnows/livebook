// A book is selected by the reader. Only known edition hashes and lesson
// locations travel with the scroll. File bytes never enter a link or a fetch.
window.PrivateBooks=(()=>{
 'use strict'
 const registry=()=>Textbooks.books
 const byFile=file=>registry().find(b=>b.file===file)
 const memory=new Map(),opening=new Map(),loaded=new Map()
 const offline=!!document.getElementById('pdfjs/pdf.min.mjs')
 const canSave=location.protocol!=='file:'&&'indexedDB' in window
 let dbPromise,engine
 function store(method,key,arg){
   if(!canSave)return Promise.resolve(null)
   dbPromise??=new Promise((resolve,reject)=>{
     const request=indexedDB.open('shan.books',1)
     request.onupgradeneeded=()=>request.result.createObjectStore('books')
     request.onsuccess=()=>resolve(request.result)
     request.onerror=()=>reject(request.error)
   })
   return dbPromise.then(db=>new Promise((resolve,reject)=>{
     const t=db.transaction('books',method==='get'?'readonly':'readwrite')
     const object=t.objectStore('books')
     const request=method==='put'?object.put(arg,key):object[method](key)
     t.oncomplete=()=>resolve(request.result)
     t.onabort=()=>reject(t.error)
   }))
 }
 // Private WebKit contexts may accept IndexedDB but reject File or Blob
 // values. Retry only that case, in the same store and only after consent.
 async function persist(key,rec){
   try{await store('put',key,rec)}
   catch(error){
     if(error.name!=='DataCloneError'&&!(error.name==='UnknownError'&&/blob|file data/i.test(error.message)))throw error
     await store('put',key,{...rec,file:await rec.file.arrayBuffer()})
   }
 }
 async function record(book){
   if(!book)return null
   if(memory.has(book.key))return memory.get(book.key)
   const item=await store('get',book.key).catch(()=>null)
   if(item?.file instanceof ArrayBuffer)item.file=new Blob([item.file],{type:'application/pdf'})
   if(item&&!memory.has(book.key))memory.set(book.key,item)
   return memory.get(book.key)
 }
 // Load PDF.js only when a reader requests their own book. Resources are
 // limited to local packaged fonts, CMaps and codecs, including under file:.
 function asset(name){
   if(!offline)return new URL('textbooks/pdfjs/'+name,document.baseURI).href
   if(!loaded.has(name)){
     const el=document.getElementById('pdfjs/'+name)
     if(!el)throw Error('未找到阅读组件')
     const s=atob(el.textContent),bytes=new Uint8Array(s.length)
     for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i)
     loaded.set(name,URL.createObjectURL(new Blob([bytes],{type:el.dataset.mime})))
   }
   return loaded.get(name)
 }
 class LocalResources{
   async fetch({kind,filename}){
     const dir={cMapUrl:'cmaps',standardFontDataUrl:'standard_fonts',wasmUrl:'wasm'}[kind]
     if(!dir||!/^[a-zA-Z0-9_-]+[.](bcmap|ttf|pfb|wasm)$/.test(filename))throw Error('未知的字形或解码器')
     const response=await fetch(asset(dir+'/'+filename))
     if(!response.ok)throw Error('未找到字形或解码器')
     return new Uint8Array(await response.arrayBuffer())
   }
 }
 async function openPDF(file){
   engine??=import(asset('pdf.min.mjs')).then(async api=>{
     // file: blobs have an opaque origin in WebKit. Use the packaged worker inline.
     if(offline)await import(asset('pdf.worker.min.mjs'))
     api.GlobalWorkerOptions.workerSrc=asset('pdf.worker.min.mjs')
     return api
   })
   const api=await engine
   const task=api.getDocument({data:await file.arrayBuffer(),useWorkerFetch:false,BinaryDataFactory:LocalResources,
     isEvalSupported:false,enableXfa:false,disableAutoFetch:true,disableStream:true,
     cMapUrl:'cmaps/',standardFontDataUrl:'standard_fonts/',wasmUrl:'wasm/'})
   task.onPassword=()=>task.destroy()
   try{return await task.promise}
   catch(error){task.destroy().catch(()=>{});throw error}
 }
 function close(key){
   const doc=opening.get(key)
   opening.delete(key)
   doc?.then(d=>d.destroy()).catch(()=>{})
 }
 async function documentFor(book,rec){
   if(!opening.has(book.key)){
     const request=openPDF(rec.file)
     opening.set(book.key,request)
     request.catch(()=>{if(opening.get(book.key)===request)opening.delete(book.key)})
   }
   return opening.get(book.key)
 }
 async function draw(doc,num,width,signal){
   const page=await doc.getPage(num)
   signal?.throwIfAborted()
   const base=page.getViewport({scale:1})
   const scale=Math.min(width/base.width,3300/base.height,Math.sqrt(5700000/(base.width*base.height)))
   const viewport=page.getViewport({scale})
   const canvas=document.createElement('canvas')
   canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
   const job=page.render({canvas,viewport,annotationMode:0,background:'#fff'})
   const cancel=()=>job.cancel()
   signal?.addEventListener('abort',cancel,{once:true})
   try{await job.promise}
   finally{signal?.removeEventListener('abort',cancel)}
   signal?.throwIfAborted()
   return canvas
 }
 async function page(book,n,signal,width=1850){
   const rec=await record(book)
   if(!rec)return null
   const doc=await documentFor(book,rec)
   const actual=n+rec.offset
   if(!Number.isInteger(actual)||actual<1||actual>doc.numPages)throw RangeError('请重新对齐页码')
   const canvas=await draw(doc,actual,width,signal)
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.955))
   canvas.width=canvas.height=1
   if(!blob)throw Error('无法显示此页')
   return {blob,total:doc.numPages-rec.offset,actual,exact:rec.exact,offset:rec.offset}
 }
 async function plate(img,entry){
   const book=byFile(entry.file)
   try{
     const rec=await record(book)
     if(!rec?.exact||!img.isConnected)return
     const pageData=await page(book,entry.pdf,null,1380)
     if(!pageData?.exact||!img.isConnected)return
     const url=URL.createObjectURL(pageData.blob)
     img.src=url
     try{await img.decode()}finally{URL.revokeObjectURL(url)}
     return true
   }catch{return false}
 }
 const name=b=>b.subject+' · '+b.title+'　'+b.edition
 function dialog(cls){
   const d=document.createElement('dialog')
   d.className='paper-dialog '+cls
   d.addEventListener('keydown',e=>e.stopPropagation())
   d.addEventListener('click',e=>e.stopPropagation())
   document.body.append(d)
   d.addEventListener('close',()=>d.remove(),{once:true})
   return d
 }
 const channel=canSave&&typeof BroadcastChannel==='function'?new BroadcastChannel('shan.books'):null
 function notify(key){
   channel?.postMessage(key)
   window.dispatchEvent(new CustomEvent('bookchange',{detail:key}))
 }
 if(channel)channel.onmessage=e=>{
   if(memory.get(e.data)?.saved){close(e.data);memory.delete(e.data)}
   window.dispatchEvent(new CustomEvent('bookchange',{detail:e.data}))
 }
 async function remove(book){
   const rec=await record(book)
   if(rec?.saved)await store('delete',book.key)
   close(book.key);memory.delete(book.key);notify(book.key)
 }
 // Unknown copies always require a visible page check. Never project a
 // known scan's crop rectangle onto another typesetting.
 function choose(book,entry,{switchBook=false,realign=false}={}){
   const d=dialog('paper-picker')
   d.innerHTML='<button class="paper-close" aria-label="关闭"><svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 3Q12 9 21 21Q10 11 4 5ZM3 21Q11 11 19 3L20 5Q11 15 3 21Z"/></svg></button><h2 id="paper-title">打开我的课本</h2><p class="paper-edition"></p>'+
    '<label class="paper-drop">选择 PDF<input class="paper-file" type="file" accept=".pdf,application/pdf"></label>'+
    '<p class="paper-message" role="status"></p>'+
    '<div class="paper-check" hidden><p class="paper-match"></p><canvas></canvas><label>对应 PDF 第 <input type="number" value="1" min="1" step="1"> 页</label></div>'+
    '<label class="paper-save"><input type="checkbox"> 保存在此浏览器，下次直接打开</label>'+
    '<button class="paper-accept" hidden>确认使用这本书</button><small>请选择你有权使用的教材。文件仅在本机读取，不会上传。</small>'
   const q=k=>d.querySelector(k)
   const status=q('.paper-message'),save=q('.paper-save input'),check=q('.paper-check'),accept=q('.paper-accept')
   const field=q('input[type=number]'),file=q('.paper-file'),drop=q('.paper-drop')
   q('.paper-save').hidden=!canSave
   q('.paper-edition').textContent=name(book)
   q('.paper-close').onclick=()=>d.close()
   let chosen,imported,doc,anchor,exact,selected,preview,sequence=0,accepted=false
   function message(s){status.textContent=s}
   async function show(){
     const n=field.valueAsNumber
     accept.disabled=true
     preview?.abort();preview=new AbortController()
     const signal=preview.signal
     if(!Number.isInteger(n)||n<1||n>doc.numPages){message('请填 1 至 '+doc.numPages+' 的页码。');return}
     try{
       const canvas=await draw(doc,n,540,signal)
       if(signal.aborted||!d.open)return
       check.querySelector('canvas').replaceWith(canvas)
       message('此版本需核对页码。其他页按同一偏移推算，不标注局部。')
       accept.disabled=false
     }catch{if(!signal.aborted)message('无法显示此页，请更换页码或文件。')}
   }
   field.oninput=show
   async function inspect(f){
     if(!f)return
     const ticket=++sequence
     preview?.abort();doc?.destroy();doc=null
     check.hidden=accept.hidden=true;accept.disabled=true
     message('正在本机识别版本…')
     try{
       if(!f.size||f.size>512*1024*1024){message('请选择小于 512 MB 的教材 PDF。');return}
       const hash=crypto.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join(''):''
       if(ticket!==sequence)return
       const found=registry().find(b=>b.hash===hash)
       if(found&&found!==book&&!switchBook){message('这是'+name(found)+'，请换成上方指定的课本。');return}
       const pdf=await openPDF(f)
       if(!d.open||ticket!==sequence){pdf.destroy();return}
       doc=pdf;imported=f;chosen=found||book;exact=!!found
       accept.hidden=false
       if(exact){
         message('已识别 '+name(chosen)+'，共 '+doc.numPages+' 页。')
         accept.disabled=false;accept.textContent='打开这本书'
       }else{
         anchor=entry?.pdf?entry:book.rows.find(r=>r.page&&r.pdf)||{pdf:1,title:'封面'}
         check.hidden=false
         q('.paper-match').textContent='找到「'+anchor.title+'」'+(anchor.page?'（教材第 '+anchor.page+' 页）':'')+'，核对下方预览。'
         field.max=doc.numPages
         field.value=Math.max(1,Math.min(doc.numPages,anchor.pdf+(realign?memory.get(book.key)?.offset||0:0)))
         accept.textContent='页码正确，使用此版本'
         await show()
       }
     }catch{if(ticket===sequence)message('无法读取，请选择未加密且完整的 PDF。')}
   }
   file.onchange=()=>inspect(file.files[0])
   drop.ondragover=e=>e.preventDefault()
   drop.ondrop=e=>{e.preventDefault();inspect(e.dataTransfer.files[0])}
   accept.onclick=async()=>{
     if(!doc||accept.disabled)return
     const key=chosen.key
     const rec={file:imported,exact,offset:exact?0:field.valueAsNumber-anchor.pdf,saved:save.checked}
     accept.disabled=true;field.disabled=file.disabled=true
     try{
       if(rec.saved){message('正在保存到此浏览器…');await persist(key,rec)}
       else if(canSave)await store('delete',key)
     }catch{
       if(rec.saved){message('本机存储不可用，请取消保存后打开。');accept.disabled=false;field.disabled=file.disabled=false;return}
     }
     close(key)
     memory.set(key,rec);opening.set(key,Promise.resolve(doc))
     accepted=true;selected=chosen;notify(key);d.close()
   }
   d.setAttribute('aria-labelledby','paper-title')
   d.showModal()
   if(realign)record(book).then(rec=>{if(rec){save.checked=rec.saved;inspect(rec.file)}})
   return new Promise(resolve=>d.addEventListener('close',()=>{
     sequence++;preview?.abort()
     if(!accepted)doc?.destroy()
     resolve(selected)
   },{once:true}))
 }
 return {byFile,record,page,choose,plate,remove,dialog,name}
})()
