'use strict'
// Positions are UTF-16 offsets into the unmodified local text, including
// newlines. A bookmark never needs to serialize arbitrary user input.
const Echo=(()=>{
 const poems=Object.values(DB).filter(o=>o.kind==='文').map(o=>({...o,words:POEMS[o.id]||o.text}))
 const wordsOf=id=>POEMS[id]||DB[id]?.text||''
 const has=(words,s)=>Number.isInteger(s.mark)&&Number.isInteger(s.span)&&s.mark>=0&&s.span>0&&s.mark+s.span<=words.length
 function snippet(id,state={}){
   const words=wordsOf(id)
   if(!has(words,state))return ''
   return words.slice(state.mark,state.mark+state.span).replaceAll('\n','　')
 }
 // Keep each cue inline so the original text still wraps, copies and selects
 // across its boundaries. The key can be shorter than the line it addresses.
 function linkScenes(rows,id){
   const cues=window.ShanRead?.cues[id]
   if(!cues?.length||!window.ShanAddress?.open)return
   const links=[]
   let enabled
   for(const row of rows){
     const text=row.textContent,parts=[]
     let start=0
     for(const cue of cues){
       const at=text.indexOf(cue.words,start)
       if(at<0)continue
       const line=make('span','echo-cue')
       line.dataset.cue=cue.key
       line.textContent=cue.words
       const open=()=>window.ShanAddress.open(id,{anchor:cue.words,key:cue.key,reading:true})
       line.onmousedown=()=>{
         if(!enabled)return
         // A focusable inline can swallow a drag starting on its first
         // character in Chromium. Leave the initial caret to the browser.
         line.removeAttribute('tabindex')
         requestAnimationFrame(()=>{if(enabled)line.tabIndex=0})
       }
       line.onclick=()=>{if(enabled&&getSelection().isCollapsed)open()}
       line.onkeydown=e=>{
         if(!enabled||!['Enter',' '].includes(e.key))return
         e.preventDefault();open()
       }
       links.push([line,'移步 · '+ShanPlaces.lookup[cue.place].name])
       parts.push(text.slice(start,at),line)
       start=at+cue.words.length
     }
     if(parts.length)row.replaceChildren(...parts,text.slice(start))
   }
   return on=>{
     enabled=on
     for(const [line,title] of links){
       if(enabled){
         line.setAttribute('role','button');line.tabIndex=0;line.title=title
       }else{
         for(const attr of ['role','tabindex','title'])line.removeAttribute(attr)
       }
     }
   }
 }
 function mount(lib,id,s,compact){
   const leaf=lib.querySelector('.leaf'),article=lib.querySelector('article')
   const rows=[...article.querySelectorAll('p')],words=wordsOf(id)
   const offsets=[];let n=0
   for(const p of rows){offsets.push(n);n+=p.textContent.length+1}
   const tool=lib.querySelector('.seek-word')
   const scenes=!compact&&tool?linkScenes(rows,id):null
   scenes?.(true)
   let pick,hot,reading=false,aside,box,matches,head
   const clear=()=>{
     for(const m of article.querySelectorAll('mark')){
       const p=m.parentNode;m.replaceWith(document.createTextNode(m.textContent));p.normalize()
     }
     pick=hot=undefined
   }
   function center(){
     if(!hot)return
     const el=hot.getBoundingClientRect(),box=leaf.getBoundingClientRect()
     if(lib.classList.contains('vertical'))leaf.scrollLeft+=el.right-box.left-.67*box.width
     else leaf.scrollTop+=el.top-box.top-.27*box.height
   }
   function mark(at,len,move=true){
     if(!has(words,{mark:at,span:len}))return
     clear();pick={mark:at,span:len}
     // Mark the exact occurrence, including repeated phrases in the same work.
     rows.forEach((row,i)=>{
       const a=Math.max(0,at-offsets[i]),b=Math.min(row.textContent.length,at+len-offsets[i])
       if(b<=a)return
       // A selection may start outside a cue and end within it. Keep the
       // inline elements intact and ink just the intersecting text runs.
       let pos=0
       for(const part of [...row.childNodes]){
         const node=part.nodeType===3?part:part.firstChild
         const from=Math.max(0,a-pos),to=Math.min(node.length,b-pos)
         pos+=node.length
         if(to<=from)continue
         const ink=make('mark','ink-word')
         ink.textContent=node.data.slice(from,to)
         node.replaceWith(node.data.slice(0,from),ink,node.data.slice(to))
         if(!hot)hot=ink
       }
     })
     if(move)center()
   }
   // Restore only once the inline text is laid out. Scrolling before that
   // can clamp a bookmark near the end of a long poem in WebKit.
   function restore(){
     const sameSize=s.w===leaf.clientWidth&&s.h===leaf.clientHeight
     if(pick&&(!sameSize||s.top===undefined))return center()
     if(!sameSize&&Number.isInteger(s.line))return // viewObject already chose the paragraph
     leaf.scrollTop=s.top||0;leaf.scrollLeft=s.left||0
   }
   if(has(words,s)){
     mark(s.mark,s.span,false);restore()
   }else if(s.anchor){
     const at=words.indexOf(s.anchor)
     if(at!==-1)mark(at,s.anchor.length)
   }else if(scenes&&(s.top||s.left))restore()
   const state=()=>pick?{...pick,w:leaf.clientWidth,h:leaf.clientHeight,...(reading?{seeking:true,matchScroll:matches.scrollTop}:{})}:{}
   if(compact||!tool)return {state,center}
   const ch=/[\u3400-\u9fff]/
   // Choose a shared word in the visible passage when no selection was made.
   const common='独声月江人水舟山天风远云客心酒行春夜林海故归花白玉明雪'
   function seed(){
     const bounds=leaf.getBoundingClientRect()
     let visible=rows.find(p=>{
       const r=p.getBoundingClientRect()
       return r.bottom>bounds.top+36&&r.top<bounds.bottom-70&&r.left<bounds.right&&r.right>bounds.left
     })||rows[0]
     const i=rows.indexOf(visible)
     for(const k of common){
       const at=visible.textContent.indexOf(k)
       if(at>=0&&poems.some(o=>o.id!==id&&o.words.includes(k)))return offsets[i]+at
     }
     return offsets[i]+Math.max(0,visible.textContent.search(ch))
   }
   function query(needle,at,move){
     needle=needle.trim()
     if(!needle||!words.includes(needle)){
       head.textContent='在本篇里选一个字或词';matches.replaceChildren();return
     }
     if(at==null||words.slice(at,at+needle.length)!==needle)at=words.indexOf(needle)
     box.value=needle
     mark(at,needle.length,move)
     matches.replaceChildren();matches.scrollTop=0
     const found=new Set()
     for(const o of poems){
       for(let m=o.words.indexOf(needle);m!==-1;m=o.words.indexOf(needle,m+needle.length)){
         if(o.id===id&&m===at)continue
         const line=make('button','echo-hit'),tag=make('small',''),phrase=make('span','')
         const text=o.words,k=m+needle.length
         let a=m,b=k
         while(a>0&&a>m-15&&!/[。！？；\n]/.test(text[a-1]))a--
         while(b<text.length&&b<k+15&&!/[。！？；\n]/.test(text[b]))b++
         if(b<text.length&&/[。！？；]/.test(text[b]))b++
         const mark=make('b','');mark.textContent=needle
         phrase.append((a===m-15&&a?'…':'')+text.slice(a,m),mark,text.slice(k,b))
         tag.textContent=AGES[o.era].name+'　·　'+o.name
         line.append(tag,phrase,make('i','',icon('compare',16)))
         line.title='与此处并读'
         line.onclick=()=>pair([{id,state:{mark:at,span:needle.length}},{id:o.id,state:{mark:m,span:needle.length}}])
         matches.append(line);found.add(o.id)
       }
     }
     head.textContent=found.size?'另有 '+matches.childElementCount+' 处相同字词　·　点一句并读':'卷内其余诗文未见相同字词'
   }
   function offset(container,off){
     const p=(container.nodeType===3?container.parentElement:container).closest('p')
     const i=rows.indexOf(p)
     if(i<0)return -1
     const range=document.createRange();range.selectNodeContents(p);range.setEnd(container,off)
     return offsets[i]+range.toString().length
   }
   function selection(){
     const sl=getSelection()
     if(!sl.rangeCount||sl.isCollapsed)return
     const r=sl.getRangeAt(0),a=offset(r.startContainer,r.startOffset),b=offset(r.endContainer,r.endOffset)
     if(a>=0&&b>a&&b-a<=36&&!words.slice(a,b).includes('\n'))return {mark:a,span:b-a}
   }
   function listen(){
     reading=true;tool.textContent='收起';tool.setAttribute('aria-pressed','true')
     scenes?.(false)
     lib.classList.add('reading-echo')
     aside=make('aside','echo-panel hud','<form><label>寻字</label><input aria-label="检索本篇字词" maxlength="36" autocomplete="off"><button title="在卷内查找相同字词">'+icon('zoom')+'</button><button type="button" title="收起寻字">'+icon('close')+'</button></form><small>点选原文一字，或划选一段短语</small><div class="echo-stat"></div><div class="echo-results"></div>')
     lib.append(aside)
     box=aside.querySelector('input');head=aside.querySelector('.echo-stat');matches=aside.lastChild
     aside.firstChild.onsubmit=e=>{e.preventDefault();box.blur();query(box.value,null,true)}
     aside.querySelector('button[type="button"]').onclick=hide
   }
   function hide(){
     reading=false;tool.textContent='寻字';tool.setAttribute('aria-pressed','false');aside?.remove()
     scenes?.(true)
     lib.classList.remove('reading-echo')
   }
   tool.onmousedown=e=>e.preventDefault()
   tool.onclick=()=>{
     if(reading){hide();return}
     const range=selection()||pick||{mark:seed(),span:1}
     listen();query(snippet(id,range),range.mark,true)
   }
   article.onclick=e=>{
     if(!reading)return
     const range=selection()
     if(range){query(snippet(id,range),range.mark,false);return}
     const x=e.clientX,y=e.clientY
     const pos=document.caretPositionFromPoint?.(x,y)||document.caretRangeFromPoint?.(x,y)
     if(!pos)return
     const node=pos.offsetNode||pos.startContainer,at=pos.offset??pos.startOffset
     if(!node||node.nodeType!==3||!article.contains(node))return
     for(const j of [at,at-1]){
       if(j<0||j>=node.length)continue
       const r=document.createRange();r.setStart(node,j);r.setEnd(node,j+1)
       const rect=r.getBoundingClientRect()
       if(rect.left-1>x||rect.right+1<x||rect.top>y||rect.bottom<y)continue
       const m=offset(node,j)
       if(m>=0&&ch.test(words[m]))query(words[m],m,false)
       break
     }
   }
   if(s.seeking&&pick){
     listen();query(snippet(id,pick),pick.mark,false)
     restore()
     matches.scrollTop=s.matchScroll||0
   }
   return {state,center}
 }
 return {mount,snippet}
})()
