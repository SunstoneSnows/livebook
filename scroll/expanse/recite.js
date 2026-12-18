// Each reading is a single local take. Time follows the media clock, even
// after buffering or seeking. The existing text and its scene links survive.
window.ShanRecite=(before,toast)=>{
 'use strict'
 let current=null
 const han=/\p{Script=Han}/gu
 function controls(p,id){
   const poem=Object.hasOwn(ShanRecitations,id)
   const preface=id==='pipa'&&Object.hasOwn(ShanRecitations,'pipa-preface')
   if(!poem&&!preface)return
   const bar=document.createElement('div')
   bar.className='shan-recital'
   const button=(track,name)=>{
     const b=document.createElement('button')
     b.type='button';b.dataset.shan='recite:'+track
     b.dataset.rest=name
     b.title='豆包合成朗读 · '+(track==='pipa-preface'?'小序':ShanRead.title(id))
     b.setAttribute('aria-label',name+' · 合成朗读')
     b.innerHTML='<i aria-hidden="true"></i><span>'+name+'</span>'
     bar.append(b)
   }
   if(poem)button(id,id==='pipa'?'听诗':'朗读')
   if(preface)button('pipa-preface','听序')
   const label=document.createElement('small')
   label.textContent='合成'
   bar.append(label)
   const proof=p.paper.querySelector('.shan-proof')
   proof.insertBefore(bar,proof.lastElementChild)
 }
 function characterMap(body){
   const chars=[]
   const walk=document.createTreeWalker(body,NodeFilter.SHOW_TEXT)
   for(let t=walk.nextNode();t;t=walk.nextNode()){
     for(const m of t.nodeValue.matchAll(han))chars.push([t,m.index,m[0].length])
   }
   return chars
 }
 function mark(s,i){
   if(i===s.index)return
   s.index=i
   const a=s.chars[s.table[i+1]],b=s.chars[s.table[i+3]-1]
   if(!a||!b)return
   const range=document.createRange()
   range.setStart(a[0],a[1]);range.setEnd(b[0],b[1]+b[2])
   if(window.Highlight&&CSS.highlights)CSS.highlights.set('shan-voice',new Highlight(range))
   else{
     s.row?.classList.remove('reading-aloud')
     s.row=a[0].parentElement.closest('p')
     s.row?.classList.add('reading-aloud')
   }
   // Reading aloud never drives the camera. A reader scrolling ahead
   // takes precedence over automatic following until they resume.
   if(s.browse)return
   const line=range.getBoundingClientRect(),box=s.body.getBoundingClientRect()
   const padding=Math.min(box.height*.16,27)
   if(line.top<box.top+padding||line.bottom>box.bottom-padding){
     const dy=line.top-box.top-Math.max(padding,(box.height-line.height)*.37)
     s.body.scrollBy({top:dy,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   }
 }
 function sync(s){
   if(s.pending!=null)return
   let i=0
   const time=s.audio.currentTime*1000+55
   while(i+4<s.table.length&&s.table[i+2]<=time)i+=2
   mark(s,i)
 }
 function state(s,name){
   if(current!==s)return
   const button=s.button
   const text=({paused:'续读',playing:'暂停',waiting:'载入'})[name]||button.dataset.rest
   button.dataset.voice=name
   button.querySelector('span').textContent=text
   button.setAttribute('aria-label',text+' · '+button.title)
   if(name==='waiting')button.setAttribute('aria-busy','true')
   else button.removeAttribute('aria-busy')
   s.playing=name==='playing'||name==='waiting'
 }
 function stop(p){
   const s=current
   if(!s||p&&p!==s.page)return
   state(s,'')
   current=null
   s.listeners.abort()
   s.audio.pause()
   s.audio.removeAttribute('src');s.audio.load()
   if(s.local)URL.revokeObjectURL(s.local)
   s.row?.classList.remove('reading-aloud')
   CSS.highlights?.delete('shan-voice')
   s.button.parentElement.classList.remove('in-voice')
 }
 function play(s){
   state(s,'waiting')
   if(s.loading)return
   s.audio.play().catch(err=>{if(s===current&&!(err.name==='AbortError'&&(!s.playing||s.loading)))s.fail()})
 }
 function seek(s){
   const a=s.audio
   if(s.pending==null||!a.readyState||s.loading)return
   // Some plain static hosts always answer a byte range with 200.
   // Chromium plays the entire file but silently seeks to zero. Keep
   // streaming normally unless a reader actually jumps in such a file.
   if(!s.local&&/^https?:/.test(a.src)&&(!a.seekable.length||!a.seekable.end(0))){
     s.loading=true
     a.pause()
     if(s.playing)state(s,'waiting')
     fetch(a.src,{signal:s.listeners.signal}).then(response=>{
       if(!response.ok)throw Error('朗读载入失败')
       return response.blob()
     }).then(blob=>{
       if(s!==current)return
       s.local=URL.createObjectURL(blob)
       a.src=s.local
       s.loading=false
       if(s.playing)play(s)
       else a.load()
     }).catch(s.fail)
     return
   }
   a.currentTime=s.pending
   s.pending=null
 }
 function toggle(p,button,key){
   if(!Object.hasOwn(ShanRecitations,key)||!p.paper.contains(button))return
   if(current?.button===button&&current.playing){
     current.audio.pause()
     state(current,'paused')
     return
   }
   if(current?.button!==button)stop()
   before()
   if(!current){
     const table=ShanRecitations[key],audio=new Audio()
     const s=current={audio,table,button,page:p,body:p.body,chars:characterMap(p.body),listeners:new AbortController()}
     const listen=(el,ev,fn)=>el.addEventListener(ev,fn,{signal:s.listeners.signal})
     const browse=()=>{s.browse=true}
     listen(p.body,'wheel',browse);listen(p.body,'touchmove',browse)
     listen(p.body,'keydown',e=>{if(/Arrow|Page|Home|End/.test(e.key))browse()})
     s.fail=()=>{
       if(s!==current)return
       stop()
       toast('朗读未能打开，点按可重试')
     }
     listen(audio,'error',s.fail)
     listen(audio,'ended',()=>stop())
     listen(audio,'waiting',()=>{if(!audio.paused)state(s,'waiting')})
     listen(audio,'playing',()=>{state(s,'playing');sync(s)})
     listen(audio,'pause',()=>{if(!audio.ended&&audio.paused&&!s.loading)state(s,'paused')})
     listen(audio,'loadedmetadata',()=>seek(s))
     listen(audio,'timeupdate',()=>{if(s.playing)sync(s)})
     button.parentElement.classList.add('in-voice')
     const path='sound/readings/'+key+'.mp3'
     audio.src=typeof ShanFile==='function'?ShanFile(path):path
   }
   const s=current
   s.browse=false;s.index=-1
   play(s)
 }
 function point(p,button){
   const s=current
   if(!s||s.page!==p)return
   const k=s.chars.findIndex(([t])=>button.contains(t))
   if(k<s.table[1]||k>=s.table.at(-1)){stop();return}
   let i=0
   while(i+4<s.table.length&&s.table[i+3]<=k)i+=2
   s.pending=Math.max(0,s.table[i]/1000-.055)
   seek(s)
   s.browse=false;s.index=-1;mark(s,i)
 }
 function tick(){
   const s=current
   if(!s)return false
   if(!s.button.isConnected||s.page.paper.inert||s.page.paper.hidden||window.Listening?.isPlaying()){stop();return false}
   return s.playing
 }
 return {controls,stop,toggle,point,tick}
}
