// Each reading is a single local take. Time follows the media clock, even
// after buffering or seeking. The existing text and its scene links survive.
window.ShanRecite=(before,toast,stage)=>{
 'use strict'
 let current=null
 const han=/\p{Script=Han}/gu
 // Changes of viewpoint, not a cut at every comma. Durations are travel
 // times in seconds. The recording supplies the actual start of each line.
 // A plain location may be used between the poem's clickable quotations.
 const phrasing={
   pipa:[
     ['浔阳江头',2],['忽闻水上',3.4],['移船相近',2.8],
     ['千呼万唤',2.6],['转轴拨弦',2],['低眉信手',2.5],['轻拢慢捻',2.1],
     ['嘈嘈切切',3.3],['别有幽愁',1.4],['银瓶乍破',1.4,'player'],
     ['东船西舫',3.8],['自言本是',4,'player'],['门前冷落',4,'guest'],
     ['夜深忽梦',3.5,'autumn'],['我闻琵琶',3.6,'player'],['同是天涯',3.5],
     ['住近湓江',4,'guest'],['感我此言',3.3,'player'],['座中泣下',2.7]
   ],
   westWeather:[['水光潋滟晴方好',1.65],['山色空蒙雨亦奇',2.5],['欲把西湖',4.2,'westBoat',{wet:1}]],
   moon:[
     ['春江潮水',2.6],['江流宛转',5.6],['江畔何人',5.4],
     ['谁家今夜',4.4],['可怜楼上',4.6],['此时相望',4.8],['昨夜闲潭',4.3],
     ['江水流春',4.9],['斜月沉沉',5.3],['不知乘月',4.6]
   ]
 }
 function sequence(key,chars,table){
   const cues=ShanRead.cues[key]
   if(!cues?.length)return
   const words=chars.map(([t,i,n])=>t.data.slice(i,i+n)).join('')
   const shots=[]
   // Default to every existing scene in text order. Only a few readings
   // have extra directions. All timings come from the current recording.
   for(const [line,seconds,place,pose] of phrasing[key]||cues.map(c=>[c.key])){
     const cue=cues.find(c=>c.key===line)
     const quote=(cue?.words||line).match(han)?.join('')
     if(!quote||(!cue&&!place))continue
     const start=words.indexOf(quote,table[1])
     if(start<0||start>=table.at(-1))continue
     let i=0
     while(table[i+3]<=start)i+=2
     // A prose quotation can start mid-passage. Estimate its onset
     // between the two recorded boundaries rather than changing early.
     const ms=table[i]+(table[i+2]-table[i])*(start-table[i+1])/(table[i+3]-table[i+1])
     if(shots.length&&ms-shots.at(-1).ms<1600)continue
     shots.push({ms,seconds,place:place||cue.place,cue:cue||null,pose})
   }
   if(!shots.length)return
   for(const [i,shot] of shots.entries()){
     const span=((shots[i+1]?.ms??table.at(-2))-shot.ms)/1000
     shot.seconds??=Math.min(4.2,Math.max(1.2,span*.45),span*.68)
   }
   return shots
 }
 function shotAt(s,ms){
   return s.shots?.findLast(shot=>shot.ms<=ms)
 }
 function tracking(p){
   return current?.page===p&&!!current?.shots&&!current.resume
 }
 function release(p){
   const s=current
   if(!tracking(p))return
   stage.cancel(p,s.audio)
   const b=s.resume=document.createElement('button')
   b.type='button';b.dataset.shan='followVoice';b.textContent='随诗入景'
   b.title='回到正在朗读的这一句，继续跟随画面'
   s.button.parentElement.before(b)
 }
 function follow(p){
   const s=current
   if(!s?.resume||s.page!==p)return
   s.resume.remove();s.resume=null
   s.browse=false;s.index=-1;s.shot=null;s.manualUntil=0
   sync(s)
 }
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
   // The same view can accompany several lines. Do not mark a different
   // quotation simply because it is the default caption at this location.
   if(tracking(s.page)){
     const line=a[0].parentElement.closest('[data-cue]')
     ShanRead.select(s.body,line?.dataset.cue?{key:line.dataset.cue}:null)
   }
   const range=document.createRange()
   range.setStart(a[0],a[1]);range.setEnd(b[0],b[1]+b[2])
   if(window.Highlight&&CSS.highlights)CSS.highlights.set('shan-voice',new Highlight(range))
   else{
     s.row?.classList.remove('reading-aloud')
     s.row=a[0].parentElement.closest('p')
     s.row?.classList.add('reading-aloud')
   }
   // Scrolling the text and steering the camera are independent.
   if(s.browse)return
   const line=range.getBoundingClientRect(),box=s.body.getBoundingClientRect()
   const padding=Math.min(box.height*.16,27)
   if(line.top<box.top+padding||line.bottom>box.bottom-padding){
     const dy=line.top-box.top-Math.max(padding,(box.height-line.height)*.37)
     s.body.scrollBy({top:dy,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   }
 }
 function sync(s){
   if(s.pending!=null||s.audio.seeking)return
   let i=0
   const time=Math.round(s.audio.currentTime*1000)+55
   while(i+4<s.table.length&&s.table[i+2]<=time)i+=2
   mark(s,i)
   if(!s.shots||s.resume||time<s.manualUntil)return
   const shot=shotAt(s,time)
   if(shot&&shot!==s.shot){
     s.shot=shot
     stage.move(s.page,shot,s.audio)
   }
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
   s.resume?.remove()
   if(s.shots)stage.cancel(s.page,s.audio)
   s.listeners.abort()
   s.audio.pause()
   s.audio.removeAttribute('src');s.audio.load()
   if(s.local)URL.revokeObjectURL(s.local)
   s.row?.classList.remove('reading-aloud')
   CSS.highlights?.delete('shan-voice')
   if(s.hint)s.hint.data=s.oldHint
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
     const s=current={audio,table,button,page:p,body:p.body,chars:characterMap(p.body),listeners:new AbortController(),manualUntil:0}
     if(stage?.available(p))s.shots=sequence(key,s.chars,table)
     if(s.shots){
       // Keep the controls in place as the button changes to pause.
       const hint=p.paper.querySelector('.shan-proof > span')?.firstChild
       if(hint?.nodeType===Node.TEXT_NODE){
         s.hint=hint;s.oldHint=hint.data;hint.data='点句跳读'
       }
     }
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
     listen(audio,'seeked',()=>{if(s.playing)sync(s)})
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
   // The explicit tap already owns this transition, even when paused.
   s.resume?.remove();s.resume=null
   // Seeking to a phrase starts the containing recorded passage. Hold
   // its chosen view even if the phrase is midway through the passage.
   s.manualUntil=s.table[i+2]
   s.shot=shotAt(s,s.manualUntil-1)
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
 return {controls,stop,toggle,point,tick,release,follow,tracking}
}
