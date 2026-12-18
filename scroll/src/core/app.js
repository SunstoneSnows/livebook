'use strict';
const room=$('#room'),cover=$('#cover'),drawer=$('#drawer'),veil=$('#veil')
let route={type:'world'},stack=[],active,overlay='',aux=null,silent=true,drawerOn=false,ambient=null
const desk=getLocal('desk',[]).filter(i=>DB[i.id])
function head(){
 const world=route.type==='world'
 const brand=(stack.length&&world?btn('origin','back','原处','backorigin'):'')+'<button data-do="about" class="brand" title="关于人文长卷"><img src="assets/seal.svg" alt="">让课本活起来</button>'
 const rec=route.type==='object'?DB[route.id]:null
 const roomHead=btn('back','back','返回','backBtn')+'<i class="vline"></i><div class="subtitle"><strong>'+(rec?.name||route.title||'')+'</strong><span>'+(rec?.tag||'')+'</span></div>'
 let controls=world?btn('voyage','boat','乘舟','set-sail')+btn('find','zoom','寻访')+btn('network','path','脉络')+btn('books','book','课本'):btn('links','path','关联')+btn('sources','book','关联课本')+btn('save','pin','留存')
 if(!world&&route.type!=='object')controls=btn('find','zoom','寻访')+btn('books','book','课本')
 if(route.type==='river'||route.type==='shan'||route.type==='index'){$('#bar').replaceChildren();return}
 if(route.type==='voyage')controls=btn('network','path','脉络')+btn('books','book','课本')
 if(route.type==='page')controls+=btn('save','pin','留存')
 $('#bar').innerHTML='<div class="barleft">'+(world?brand:roomHead)+'</div><div class="barcontrols">'+controls+btn('desk','desk','书案').replace('</button>',(desk.length?'<b>'+desk.length+'</b>':'')+'</button>')+'<i class="vline"></i><div class="icongroup">'+(world||route.type==='voyage'?btn('sound',silent?'muted':'sound',silent?'开启环境声':'关闭环境声','',true):'')+btn('zen','eye','隐藏界面','',true)+btn('full',document.fullscreenElement?'small':'full',document.fullscreenElement?'退出全屏':'全屏','',true)+'</div></div>'
}
let atlasReady=false
function ensureAtlas(){
 if(atlasReady)return
 Atlas.init();atlasReady=true
}
head()

const snapshot=()=>({...route,state:route.type==='world'?Atlas.snapshot():active?.snapshot?.()||{}})
function reveal(to,unfold=false){
 window.Shore?.reset()
 room.getAnimations().forEach(a=>a.cancel())
 Atlas.freeze();closeAll();setZen(false);active?.destroy?.();active=null;room.replaceChildren()
 route=to;const w=to.type==='world'
 document.body.dataset.view=w?'world':to.type==='object'?DB[to.id].kind:to.type
 if(w)ensureAtlas()
 Atlas.pause(!w);ambient?.update();room.hidden=w;$('#world').inert=!w
 head()
 if(w){if(to.state)Atlas.restore(to.state);window.Listening?.update(to);return}
 if(to.type==='object')active=viewObject(room,DB[to.id],to.state)
 if(to.walk!=null)Shore.finish(to.walk)
 if(to.type==='shan')active=Shan.mount(room,to.state)
 if(to.type==='river')active=River.mount(room,to.state)
 if(to.type==='voyage')active=Voyage.mount(room,to.state)
 if(to.type==='page')active=pageView(room,to)
 if(to.type==='pair')active=compare(room,to.state.items)
 window.Listening?.update(to)
 if(to.type==='shan')return
 if(!reduce&&unfold){
   const r=Math.ceil(Math.hypot(innerWidth,innerHeight)*.61)
   room.animate([{clipPath:'circle(8px at 50% 48%)',opacity:.45},{clipPath:'circle('+r+'px at 50% 48%)',opacity:1}],{duration:720,easing:'cubic-bezier(.24,.48,.22,1)'})
 }else if(!reduce) room.animate([{opacity:.15},{opacity:1}],{duration:490,easing:'ease-out'})
}
// Explicit visits make browser stops. Dragging, panning, paging through
// verse, and playing an instrument never fill the browser's Back list.
// We keep the short in-session return trail in memory. On reload only
// the numeric view and known work references in the fragment survive.
const trail=(()=>{
 const cache=new Map(),seed=performance.timeOrigin
 let serial=0,depth=0,restoring=false,skip='',last=-1
 function capture(){
   const here=route.type==='shan'?{...route,state:active?.snapshot?.(true)}:snapshot()
   if(overlay)here.layer={type:overlay,data:aux,top:cover.querySelector('.resultbox,.deskgrid,.books .bodyarea')?.scrollTop||0}
   const margin=TextbookNotes.remember()
   if(margin)here.margin=margin
   return {here,back:stack.slice(-24)}
 }
 function url(item){
   const {here:r}=item
   // A story opened over the live scroll belongs to its original camera.
   // Its selected stop is retained in the in-session layer snapshot.
   if(r.type==='shan'&&r.state?.views)return ShanWaymark.encode(r.state)
   if(r.layer?.type==='network'){
     const {index=0,step=0}=r.layer.data
     return '#thread/'+index+'/'+step
   }
   if(r.layer?.type==='weave'&&r.layer.data.start)return '#map/'+r.layer.data.start
   if(r.type==='voyage')return '#voyage/'+(r.state.index<0?'all':r.state.index)+'/'+Math.round(r.state.pos)
   if(r.type==='world')return '#scroll'
   if(r.type==='page'){
     const other=r.id==='moon'&&r.entry===1&&r.state?.bookKey!==PrivateBooks.byFile(BOOKS.moon[1].file)?.key
     return '#book/'+r.id+'/'+r.entry+(other?'?score=staff':'')
   }
   if(r.type==='object')return '#work/'+r.id+(r.id==='autumn'?'?study=true':'')
   return ''
 }
 function remember(method,item,hash){
   if(!hash)return
   const n=++serial
   try{
     const record=structuredClone(item)
     history[method]({seed,n},'',hash)
     cache.set(n,record)
     if(cache.size>84)cache.delete(cache.keys().next().value)
   }catch{/* A sandboxed embed may disallow editing the current URL. */}
 }
 function step(action,replace=false){
   if(depth||restoring)return action()
   const before=capture()
   depth++
   let result
   try{result=action()}finally{depth--}
   const storyVoyage=before.here.layer?.type==='network'&&route.type==='voyage'||
     before.here.type==='voyage'&&overlay==='network'
   const bookTurn=before.here.type==='page'&&route.type==='page'||
     (before.here.type==='page'||route.type==='page')&&(before.here.layer?.type==='weave'||overlay==='weave'||before.here.type==='object'||route.type==='object')
   if(!storyVoyage&&!bookTurn&&before.here.type!=='shan'&&route.type!=='shan')return result
   const after=capture(),a=url(before),b=url(after)
   if(!b||a===b)return result
   const t=performance.now()
   if(replace||t-last<95){remember('replaceState',after,b)}
   else{
     remember('replaceState',before,a||location.hash)
     remember('pushState',after,b)
   }
   last=t
   return result
 }
 function load(e){
   const entry=e.state?.seed===seed&&cache.get(e.state.n)
   if(!entry)return
   skip=location.href
   const {here,back}=structuredClone(entry)
   const layer=here.layer;delete here.layer
   try{
     restoring=true;stack=back
     reveal(here)
     if(layer){
       show(layer.type,layer.data)
       const box=cover.querySelector('.resultbox,.deskgrid,.books .bodyarea')
       if(box)box.scrollTop=layer.top
     }
     TextbookNotes.resume(here.margin)
     delete here.margin
   }finally{restoring=false}
 }
 function hash(e){
   const was=skip;skip=''
   if(was===e.newURL&&history.state?.seed===seed&&cache.has(history.state.n))return
   fromURL()
 }
 function settle(){
   if(restoring||route.type!=='shan'||!active?.snapshot)return
   const after=capture(),next=url(after)
   if(next&&next!==location.hash)remember('replaceState',after,next)
 }
 return {step,load,hash,settle}
})()
// A reader may start in a book or the relationships view. Build the
// landscape on their first visit, keeping the source and its Back stop
// intact until the terrain is ready. A newer navigation takes priority.
let entering=null
async function firstLandscape(enter,state){
 if(entering)return
 const start=entering={route,url:location.href}
 try{
   ShanOpening.resume()
   await Shan.prepare(ShanOpening.step,state)
   if(route===start.route&&location.href===start.url)enter()
   else if(location.href!==start.url&&route===start.route)fromURL()
   requestAnimationFrame(()=>ShanOpening.finish())
 }catch(error){
   console.error(error)
   ShanOpening.fail('画卷未能展开')
 }finally{entering=null}
}
function visit(to,from=snapshot(),unfold=false){
 // New visits share the moonlit boats. Explicit #work links, saved
 // illustration frames and history restores still open the original view.
 if(to.type==='object'&&((to.id==='bower'&&to.state?.verse==null)||(to.id==='autumn'&&!to.state?.study))){
   const state=ShanAddress.destination(to.id)
   state.fromSource=overlay==='network'?'故事脉络':from.type==='voyage'?'舟中':'原处'
   to={type:'shan',state}
 }
 if(to.type==='shan'&&!Shan.ready)return firstLandscape(()=>visit(to,from,unfold),to.state)
 return trail.step(()=>visitView(to,from,unfold))
}
function visitView(to,from,unfold){
 if(overlay)from.layer={type:overlay,data:aux,top:cover.querySelector('.resultbox,.deskgrid,.books .bodyarea')?.scrollTop||0}
 if(to.type==='page')from.margin=TextbookNotes.remember()
 stack.push(from);reveal(to,unfold)
}
function back(){
 if(route.type==='page'||route.type==='shan'||stack.at(-1)?.type==='shan'||route.type==='voyage'&&stack.at(-1)?.layer?.type==='network')return trail.step(goBack,true)
 return goBack()
}
function goBack(){
 if(document.body.classList.contains('zen'))return setZen(false)
 if(overlay==='weave'&&aux.fromFind){
   const {data,top}=aux.fromFind
   show('find',data)
   cover.querySelector('.resultbox').scrollTop=top
   return
 }
 if(drawerOn||overlay)return dismiss()
 if(['river','shan'].includes(route.type)&&active?.back?.())return
 if(Shore.retreat())return
 if(route.type==='world'&&Atlas.back())return
 return resumeSource()
}
function resumeSource(){
 if(!stack.length)return false
 if(stack.at(-1).type==='shan'&&!Shan.ready)return firstLandscape(()=>trail.step(resumeSource,true),stack.at(-1).state)
 const last=stack.pop(),layer=last.layer;delete last.layer;reveal(last)
 if(layer){show(layer.type,layer.data);const el=cover.querySelector('.resultbox,.deskgrid,.books .bodyarea');if(el)el.scrollTop=layer.top}
 TextbookNotes.resume(last.margin)
 delete last.margin
 return true
}
// A shared index has no landscape behind it. Leave it in place until the
// new view is ready and preserve the index as a browser Back stop.
function dismiss(){
 if(route.type!=='index')return closeAll()
 const state={focus:'all'}
 const enter=()=>trail.step(()=>reveal({type:'shan',state}))
 return Shan.ready?enter():firstLandscape(enter,state)
}
function closeAll(){
 overlay='';aux=null;drawerOn=false;cover.hidden=drawer.hidden=veil.hidden=true
 drawer.replaceChildren();cover.replaceChildren();$('#bar').inert=room.inert=false;$('#world').inert=route.type!=='world'
}
function setZen(val){
 document.body.classList.toggle('zen',val);$('#resume').hidden=!val
}
function shelve(){
 let item=snapshot()
 if(!['object','page'].includes(item.type))return
 const page=item.type==='page'
 let index=desk.findIndex(d=>d.id===item.id&&(d.type==='page')===page&&d.entry===item.entry&&JSON.stringify(d.state)===JSON.stringify(item.state))
 if(index!==-1)return show('desk')
 desk.unshift(page?item:{id:item.id,state:item.state});saveLocal('desk',desk);head()
 toast(page?'已将这页课本留在书案':DB[item.id].kind==='画'?'已把此处画面留在书案':'已留在书案')
}
const mediaLabel={文:'诗文',音:'声音',史:'历史',器:'器物',画:'美术'}
const chevron=icon('right',16)
function objectLine(o,desc='',action='obj:'+o.id){
 const node={...o,key:o.id}
 const visual=LessonShelf.kind(node)==='入'?'<span class="visit-place">入景</span>':'<span class="entryicon">'+LessonShelf.badge(node,24)+'</span>'
 return '<button class="entry" data-do="'+action+'">'+visual+'<span class="itemwords"><b>'+o.name+'</b><small>'+(desc||oneLine(o.id))+'</small></span>'+chevron+'</button>'
}
function aLink(href,text){return '<a href="'+href+'" target="_blank" rel="noopener">'+text+' '+icon('external',14)+'</a>'}
function side(which){
 closeAll();drawerOn=true;drawer.hidden=veil.hidden=false
 $('#bar').inert=room.inert=$('#world').inert=true
 let o=DB[route.id],links=which==='links'
 const sources='<h3>关联课本</h3><div class="ref-leaves"></div>'
 let details=o.readingNote?o.readingNote+' · 三维示意，原文见课本':o.photo?o.material:o.kind==='画'?(o.id==='shenlong'?'唐摹本数字图像 · ':'古画数字图像 · ')+o.material:o.kind==='史'?'教材史实整理':o.kind==='音'?o.credit:o.kind==='器'?o.material||(o.id==='qin'?'数字合成 · 取音示意':'数字模型 · 纹饰演绎'):['lake','autumn'].includes(o.id)?'意境演绎 · 三维场景与合成环境声':o.kind==='境'?'意境演绎 · AI 插画':o.text?'文献节选':'教材选文'
 const reference='<div class="cite"><p>'+details+'</p>'+(o.source?aLink(o.source,o.sourceName):'')+((o.kind==='音'||o.id==='qin')?aLink('sound/SOURCES.md','版本、节选与授权'):'')+(o.kind==='画'?aLink('art/SOURCES.md',o.photo?'实拍图源、测年与许可':'画作图源与尺寸'):'')+'</div>'
 const items=connected(o.id).map(({id,why})=>'<div class="related">'+objectLine(DB[id],why)+btn('pair:'+id,'compare','并置','tiny')+'</div>').join('')
 drawer.innerHTML='<div class="toprow"><div class="tabrow">'+btn('links',null,'文脉关联',links?'chosen':'')+btn('sources',null,'课本与出处',links?'':'chosen')+'</div>'+btn('close','close','关闭','',true)+'</div><div class="paperbody"><div class="note"><small>'+o.tag+'　·　'+o.place+'</small><h2>'+o.name+'</h2><p>'+o.about+'</p>'+btn('loc:'+o.id,'locate',['器','音','境'].includes(o.kind)?'故事所在时代':'长卷定位','tiny')+(nights.some(t=>t[2].some(s=>s[0]===o.id))?btn('pathof:'+o.id,'path','跨越年代','tiny'):'')+btn('copylink','copy','复制此处链接','tiny')+'</div>'+(links?btn('weave:'+o.id,'path','在全卷里看关系','chart-jump')+items+sources:reference+sources+'<div class="subnote">山河人间为历史与文学意象的三维演绎，地域、尺度、建筑与乐音均有创作取舍。江上长卷为程序绘景，旧版长卷与浔阳江夜使用 AI 意境插画，虹桥现场和雪夜西湖为实时三维创作。实物与作品请以教材和馆藏为准。</div>')+'</div>'
 TextbookNotes.fill(drawer.querySelector('.ref-leaves'),o.id)
 if(o.id==='qingming'){
   const bridge=make('a','chart-jump',icon('boat',18)+'走入虹桥现场 · 落桅过桥')
   bridge.href='city/index.html';drawer.querySelector('.note').after(bridge)
 }
 if(!reduce)drawer.animate([{transform:'translateX(100%)'},{transform:'translateX(0)'}],{duration:280,easing:'ease-out'})
 drawer.querySelector('[data-do=close]').focus({preventScroll:true})
}
function show(type,params){
 Atlas.freeze();closeAll();overlay=type;aux=params||{};cover.hidden=false;room.inert=$('#bar').inert=$('#world').inert=true
 cover.className=type
 const title={find:'寻访',network:'千年脉络',books:'教材清单',desk:'我的书案',about:route.type==='shan'?'题记与作者':'人文长卷'}[type]
 const link=type==='find'?relationshipLink():''
 cover.innerHTML='<div class="coverbar">'+btn('close','back','返回')+'<h2>'+title+'</h2>'+link+btn('close','close','关闭','',true)+'</div><div class="bodyarea"></div>'
 const body=cover.lastChild
 if(type==='find')indexPanel(body)
 if(type==='weave'||type==='books'){
   cover.firstChild.remove()
   cover.classList.add('weave')
   if(type==='books'&&aux.book==null)aux.book=BookGuide.first.key
   Weave.panel(body,aux)
   return
 }
 if(type==='desk')deskPanel(body)
 if(type==='network'){
   const switcher=cover.querySelector('h2')
   switcher.className='chart-switch'
   switcher.innerHTML=btn('network',null,'故事脉络','chosen')+btn('weave',null,'全卷关系')+btn('books',null,'查课本','ledger')
   network(body)
 }
 if(type==='about'&&route.type==='shan'){
   body.classList.add('shan-page')
   body.innerHTML=Shan.notes()
 }else if(type==='about'){
   body.innerHTML='<section class="aboutbody"><div class="seal"><img alt="" src="assets/seal.svg"></div><h1>人文世界</h1><p>走进一首诗，生活在一幅画里，听见一个时代的声音。</p><p>点「走进汴京」，沿汴河去虹桥，和船工一起落桅过桥。也可以点朝代，沿街巷走到画中人的身旁。滚轮、上下方向键或单指上下滑动都能进退。左右拖动环顾。点「入卷漫游」随镜头前行，途中随时停下。点「乘舟」沿时间游历。「脉络」里可循一段故事跨越时代，也可到「全卷关系」查看画中故事、传本、谱本与录音的年代。</p><p>在「课本」中选册查进度，导入个人 PDF 后可翻原页，也可以直接「寻访」。读诗文时点「寻字」，找找同一个字还在哪些句子里。听曲时点「看起音」可逐处回听。留存感兴趣的局部，在「书案」里并置，两幅画还可以叠照。从「关联」复制此处链接，下次可直接回到这里。按 H 隐去界面，Esc 逐层返回。</p><p>长卷选取七段历史，时间间距不等，朝代有交叠。景物按意境排布，位置不作地理依据。长卷、街巷、人物近景和浔阳江夜为 AI 情境插画，虹桥现场与西湖为实时三维创作，环境声为合成，古画数字图像和演奏录音均单列出处。</p><div class="actionline">'+aLink('books.md','课本')+aLink('art/SOURCES.md','画作')+aLink('sound/SOURCES.md','声音')+aLink('assets/OFL.txt','马善政字体')+'</div></section>'
 }
 if(!reduce)cover.animate([{opacity:0},{opacity:1}],{duration:260})
}
function relationshipLink(){
 return '<button type="button" class="find-weave" data-do="weave" aria-label="打开全卷关系图">'+
   '<svg viewBox="0 0 30 20" aria-hidden="true" fill="currentColor">'+
     '<path fill="none" stroke="currentColor" stroke-width="1.15" d="M2 6Q7 3 12 3C18 3 18 15 26 15M2 6C10 6 10 16 16 16Q22 16 26 15M5 15C13 15 16 5 27 5"/>'+
     '<circle cx="2" cy="6" r="1.8"/><circle cx="12" cy="3" r="1.65"/><circle cx="16" cy="16" r="1.9"/>'+
     '<circle cx="5" cy="15" r="1.65"/><circle cx="27" cy="5" r="1.75"/><circle cx="26" cy="15" r="1.7"/></svg>'+
   '<span>全卷关系图</span></button>'
}
function indexPanel(body){
 const filters=['全部',...Object.values(mediaLabel)]
 const data=Object.values(DB).map(o=>{
   const kind=LessonShelf.kind({...o,key:o.id})
   const filter=mediaLabel[kind==='诗'?'文':kind]
   return {label:o.name,str:[o.name,filter,o.tag,o.place,o.about,o.when||AGES[o.era].name,POEMS[o.id]||o.text||'',...booksFor(o.id).map(b=>b.title)].join(' '),filter,html:objectLine(o,o.kind==='音'?'实录节选　·　'+o.tag:'')}
 })
 if(route.type==='shan')data.push(...ShanAddress.directory())
 body.innerHTML='<div class="searchline">'+(route.type==='shan'?'':icon('zoom',23))+'<input aria-label="查找" autocomplete="off" placeholder="输入作品、人物、地点或一句诗…">'+btn('clear','close','清空','',true)+'</div><div class="filters">'+filters.map(f=>btn('filter:'+f,null,f)).join('')+'</div><div class="resultbox"></div>'
 const input=body.querySelector('input'),list=body.lastChild,params=aux
 input.value=params.q||''
 function update(){
   params.q=input.value
   const f=params.filter||'全部',q=params.q.trim().toLowerCase().split(/\s+/)
   body.querySelectorAll('.filters button').forEach(b=>b.classList.toggle('chosen',b.textContent===f))
   const matches=data.filter(r=>(f==='全部'||(Array.isArray(r.filter)?r.filter.includes(f):r.filter===f))&&q.every(k=>r.str.toLowerCase().includes(k)))
   if(params.q.trim()){
     const query=params.q.trim()
     const priority=r=>r.label===query?0:r.label?.includes(query)?1:2
     matches.sort((a,b)=>priority(a)-priority(b))
   }
   list.innerHTML=matches.map(r=>r.html).join('')||'<p class="empty">没有找到，试试作品名或作者。</p>'
 }
 body.querySelector('.filters').onclick=e=>{if(e.target.closest('button')){params.filter=e.target.textContent;update();list.scrollTop=0}}
 body.querySelector('[data-do=clear]').onclick=()=>{input.value='';update();input.focus()}
 input.oninput=update;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)list.querySelector('button')?.click()}
 update();if(innerWidth>760)input.focus({preventScroll:true})
}
function lookThrough(key){
 const pairOf=(id,x,y,zoom)=>({id,state:{x,y,zoom}})
 const views=key==='bridges'?[pairOf('qianli',.721,.79,2.25),pairOf('qingming',.510,.31,1.58)]:
    [pairOf('qianli',.4,.5,1),pairOf('fuchun',.789,.5,1.08)]
 views[0].lens=true;pair(views)
}
function deskPanel(body){
 if(!desk.length){
  const choices=[
   ['lens:peaks','青绿与水墨','千里江山图　×　富春山居图','art/qianli.jpg','art/fuchun.jpg','40%','79%','移镜看山色'],
   ['lens:bridges','两座长桥','千里江山图　×　清明上河图','art/qianli.jpg','art/qingming.jpg','72.8%','51%','叠照两桥'],
   ['example','两船之间','琵琶行　×　浔阳送别图','assets/night.jpg','art/xunyang.jpg','28%','49%','对读诗与画']
  ]
  body.innerHTML='<div class="emptydesk"><h2>把相隔千年的作品，放在一张书案上。</h2><p>在作品或课本上点「留存」，就能把那一页、那一笔，带到这里。</p><div class="deskstudies">'+choices.map(([cmd,title,works,a,b,x,y,label])=>'<button data-do="'+cmd+'"><div class="studypair"><i style="background-image:url('+a+');background-position:'+x+' 64%"></i><i style="background-image:url('+b+');background-position:'+y+' 64%"></i></div><strong>'+title+'</strong><small>'+works+'</small><span>'+label+icon('right',14)+'</span></button>').join('')+'</div><div class="actionline">'+btn('find','zoom','寻访作品')+btn('books','book','翻开课本')+'</div></div>';return
 }
 aux.sel=aux.sel||[]
 const s=aux.sel
 body.innerHTML='<div class="deskbar"><span>选择两件并置　·　仅存于此浏览器</span><div class="lenslinks">'+btn('lens:peaks','art','看山色','tiny')+btn('lens:bridges','compare','叠照两桥','tiny')+'</div>'+btn('match','compare','并置','solid')+'</div><div class="deskgrid">'+desk.map(({id,state},i)=>{
   const o=DB[id],isArt=o.kind==='画',item=desk[i]
   if(item.type==='page'){
     const original=TextbookNotes.page(id,item.entry),edition=Textbooks.books.find(b=>b.key===state.bookKey)
     const start=edition&&edition.file!==original.file?{...original,file:edition.file,book:edition.stage+edition.title+' '+edition.edition}:original
     const [,owner,entry]=state.occurrence?.split('|')||[]
     const saved=BOOKS[owner]?.[entry]
     const page=[saved,start].find(b=>b?.file===start.file&&b.pdf===state.pdf)||
       Object.values(BOOKS).flat().find(b=>b.file===start.file&&b.pdf===state.pdf)
     const thumb=icon('book',48)
     return '<div class="kept"><button data-do="recall:'+i+'"><div class="crop bookcrop">'+thumb+'</div><b>'+(page?.title||start.book)+'</b><small>'+start.subject+' · '+start.book+'　'+(page?.page?'第 '+page.page+' 页':'PDF '+state.pdf)+'</small></button><div class="actionline">'+btn('select:'+i,'check','选取')+btn('remove:'+i,'close','移出')+'</div></div>'
   }
   const quote=Echo.snippet(id,state)
   const pic=quote?'<div class="crop wordcrop"><span>「'+quote.slice(0,27)+(quote.length>27?'…':'')+'」</span></div>':isArt?'<div class="crop" style="background-image:url(art/'+id+'.jpg);background-size:'+(state.full?'contain':(id==='tingqin'?'cover':'auto '+Math.max((state.zoom||1)*100,100)+'%'))+';background-position:'+(state.x??.5)*100+'% '+(state.y??.5)*100+'%"></div>':'<div class="crop dim" style="background-image:url('+asset(o)+')">'+icon(kindIcon[o.kind],34)+'</div>'
   return '<div class="kept"><button data-do="recall:'+i+'">'+pic+'<b>'+o.name+'</b><small>'+o.tag+'</small></button><div class="actionline">'+btn('select:'+i,'check','选取')+btn('remove:'+i,'close','移出')+'</div></div>'
 }).join('')+'</div>'
 const update=()=>{$$('.kept').forEach((el,i)=>el.classList.toggle('chosen',s.includes(i)));body.querySelector('[data-do=match]').disabled=s.length!==2}
 body.onclick=e=>{
   const [a,j]=e.target.closest('button')?.dataset.do?.split(':')||[],i=+j
   if(a==='select'){const pos=s.indexOf(i);if(pos<0){if(s.length>1)s.shift();s.push(i)}else s.splice(pos,1);update()}
   if(a==='remove'){desk.splice(i,1);saveLocal('desk',desk);head();show('desk')}
   if(a==='match')pair(s.map(k=>desk[k]))
 }
 update()
}
function pair(items){visit({type:'pair',title:'并置',state:{items}})}
function soundscape(){
 const ac=new AudioContext(),gain=ac.createGain(),filter=ac.createBiquadFilter(),src=ac.createBufferSource()
 const b=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 src.buffer=b;src.loop=true;filter.type='lowpass';filter.frequency.value=520
 gain.gain.value=0;const wind=ac.createGain(),localGain=ac.createGain()
 localGain.gain.value=1.84;localGain.connect(gain)
 const crossing=window.CrossingSound(ac,localGain)
 src.connect(filter).connect(wind).connect(gain).connect(ac.destination);src.start()
 let enabled=false,lastDepth=-1
 window.passSound=(i,q,x)=>{
   if(!enabled||route.type!=='world')return
   if(q!==lastDepth)wind.gain.setTargetAtTime(Math.max(.04,1-q*1.14),ac.currentTime,.15)
   crossing.pose(i,q,x);lastDepth=q
 }
 let timer
 function wake(){
   if(!document.querySelector('.voy-sailing')||room.inert)return
   const t=ac.currentTime,node=ac.createBufferSource(),swell=ac.createGain(),water=ac.createBiquadFilter()
   water.type='bandpass';water.Q.value=.64
   water.frequency.setValueAtTime(460,t)
   water.frequency.exponentialRampToValueAtTime(1390,t+.22)
   water.frequency.exponentialRampToValueAtTime(320,t+1.26)
   swell.gain.setValueAtTime(.001,t)
   swell.gain.linearRampToValueAtTime(.7,t+.22)
   swell.gain.exponentialRampToValueAtTime(.03,t+1.48)
   node.buffer=b;node.connect(water).connect(swell)
   if(ac.createStereoPanner){
     const pan=ac.createStereoPanner(),x=$('.voy-keel').getBoundingClientRect().x
     pan.pan.value=clamp(x/innerWidth*1.6-.7,-.8,.8);swell.connect(pan).connect(gain)
   }else swell.connect(gain)
   node.start(t,Math.random()*2);node.stop(t+1.5)
 }
 function call(){
   if(silent||document.hidden)return
   if(route.type==='voyage')return wake()
   if(route.type!=='world'||Atlas.depth>.72)return
   const t=ac.currentTime
   filter.frequency.setTargetAtTime([760,280,620,530,650,420,250][Atlas.current]+Math.random()*170,t,.8)
   if(Math.random()>.54)return
   for(let i=0;i<3;i++){
     let voice=ac.createOscillator(),g=ac.createGain(),start=t+.18*i
     const f=1100+Math.random()*650
     voice.frequency.setValueAtTime(f,start);voice.frequency.exponentialRampToValueAtTime(f*1.48,start+.065)
     voice.frequency.exponentialRampToValueAtTime(f*.86,start+.14)
     g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(.027,start+.045);g.gain.exponentialRampToValueAtTime(.0001,start+.21)
     voice.connect(g).connect(gain);voice.start(start);voice.stop(start+.23)
   }
 }
 return {update(){const on=!silent&&['world','voyage'].includes(route.type)&&!document.hidden&&!window.Listening?.isPlaying();clearInterval(timer);enabled=!!on
   if(!on||route.type!=='world'){crossing.stop();lastDepth=-1;wind.gain.setTargetAtTime(1,ac.currentTime,.2)}
   if(on){ac.resume();window.passSound(Atlas.current,Atlas.depth,0);timer=setInterval(call,route.type==='voyage'?2200:3100)}gain.gain.setTargetAtTime(on?.121:0,ac.currentTime,.21)}}
}
function sail(index,pos){visit({type:'voyage',title:index<0?'一叶千年':nights[index][0],state:{index,pos,play:!reduce}})}
function jump(i){closeAll();if(route.type!=='world'){stack=[];reveal({type:'world'})}Atlas.goto(i)}
function dispatch(cmd){
 const [op,arg,index]=cmd.split(':')
 switch(op){
 case 'voyage':{
   const index=overlay==='network'?aux.index??0:-1
   const pos=index>=0?aux.step||0:Atlas.snapshot().z<.2?0:Atlas.current
   sail(index,pos);break
 }
 case 'back':back();break
 case 'origin':if(stack.length)reveal(stack.pop());break
 case 'close':dismiss();break
 case 'find':case 'about':case 'desk':case 'books':show(op);break
 case 'weave':{
   if(overlay==='weave'&&!arg)break
   if(overlay==='find'&&!arg){
     // Start with the whole chart and keep the reader's place in the results.
     show('weave',{fromFind:{data:aux,top:cover.querySelector('.resultbox').scrollTop}})
     break
   }
   const choice=overlay==='network'?nights[aux.index||0][2][aux.step||0][0]:route.id
   show('weave',{start:arg||choice||'pipa',index:aux?.index,step:aux?.step})
   break
 }
 case 'network':if(overlay!=='network')show('network',overlay==='weave'||overlay==='books'?{index:aux.index,step:aux.step}:null);break
 case 'links':case 'sources':side(op);break
 case 'pair':pair([snapshot(),{id:arg}]);break
 case 'lens':lookThrough(arg);break
 case 'example':pair([{id:'pipa'},{id:'xunyang'}]);break
 case 'recall':visit({type:'object',...desk[+arg]});break
 case 'expand':visit({type:'object',...snapshot().state.items[+arg]});break
 case 'obj':openWork(arg);break
 case 'site':ShanAddress.encounter(arg);break
 case 'pathof':traceOf(arg);break
 case 'enter':{
   const from=snapshot();Atlas.enter(arg,()=>visit({type:'object',id:arg==='pipa'?'bower':arg==='snow'?'lake':arg},from,true));break
 }
 case 'page':visit({type:'page',title:'课本原页',id:arg,entry:+index});break
 case 'save':shelve();break
 case 'copylink':copyPlace();break
 case 'era':jump(+arg);break
 case 'loc':{
   const place=window.ShanSilk?.folios[arg]?.landscape
   if(place&&window.ShanPlaces?.lookup[place])visit({type:'shan',state:{focus:place}})
   else if(stack.some(r=>r.type==='shan'))visit({type:'shan',state:{focus:arg}})
   else if(stack.some(r=>r.type==='river'))visit({type:'river',state:{era:DB[arg].era,focus:arg}})
   else {visit({type:'world'});Atlas.locate(arg)}
   break
 }
 case 'wide':Atlas.wide();break
 case 'home':Atlas.goto(Atlas.current);break
 case 'plus':case 'minus':Atlas.zoom(op==='plus'?1.5:.67,undefined,undefined,true);break
 case 'sound':silent=!silent;ambient??=soundscape();ambient.update();head();if(!silent)toast(route.type==='voyage'?'合成环境声 · 风与桨声':'合成场景声 · 琵琶为当代录音');break
 case 'zen':setZen(true);break
 case 'full':{
   const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
   p?.catch(()=>toast('此浏览器未启用全屏，可以使用隐藏界面。'));if(!p)toast('此浏览器未启用全屏，可以使用隐藏界面。')
   break
 }
 }
}
$('#resume').onclick=()=>setZen(false)
veil.onclick=closeAll
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b||!b.isConnected)return
 dispatch(b.dataset.do)
})
document.addEventListener('keydown',e=>{
 if(document.body.dataset.view==='boot'||entering)return
 if(e.key==='Escape'){
   if(document.querySelector('dialog[open]'))return
   const fold=cover.querySelector('[data-fold-guide]')
   if(fold){fold.click();return}
   back();return
 }
 if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,select,textarea,[contenteditable]'))return
 if(overlay||drawerOn)return
 if(e.key.toLowerCase()==='h'){setZen(!document.body.classList.contains('zen'));return}
 if(e.key==='/'){e.preventDefault();show('find');return}
 if(route.type!=='world')return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')Atlas.goto(Atlas.current+(e.key==='ArrowLeft'?-1:1))
 if(['+','=','-','0'].includes(e.key))dispatch(e.key==='-'?'minus':e.key==='0'?'home':'plus')
})
document.addEventListener('fullscreenchange',head)
document.addEventListener('visibilitychange',()=>ambient?.update())


// Address a place in a work, independent of how this visitor arrived.
// Only local catalogue keys and numeric or Boolean view parameters are accepted.
function placeURL(){
 const {id,state}=snapshot()
 const url=new URL(location.href),args=new URLSearchParams()
 const keep=(key,value)=>args.set(key,typeof value==='number'?Number(value.toFixed(6)):value)
 if(DB[id].kind==='文'&&!state.vert){
   const leaf=room.querySelector('.leaf'),lines=[...leaf.querySelectorAll('p')]
   const y=leaf.getBoundingClientRect().top+.36*leaf.clientHeight
   const line=lines.findIndex(p=>p.getBoundingClientRect().bottom>=y)
   if(line>=0&&leaf.scrollTop>0){keep('line',line);keep('w',leaf.clientWidth);keep('h',leaf.clientHeight)}
 }
 for(const [key,value] of Object.entries(state)){
   if(typeof value==='number'||typeof value==='boolean')keep(key,value)
   if(key==='clip'&&value){keep('a',value[0]);keep('b',value[1])}
 }
 url.hash='work/'+id+(args.size?'?'+args:'')
 return url.href
}
function placeLinkMessage(){
 const local=location.protocol==='file:'||/^(?:localhost|127(?:\.\d+){3}|\[::1\])$/.test(location.hostname)
 return local?'已复制本机链接，仅限这台设备使用':'已复制此处的链接'
}
async function copyPlace(){
 const url=placeURL()
 try{
   await navigator.clipboard.writeText(url)
   toast(placeLinkMessage())
 }catch{
   const field=document.createElement('input')
   field.type='text';field.readOnly=true;field.value=url;field.className='place-url'
   drawer.querySelector('.place-url')?.remove()
   drawer.querySelector('.note').append(field);field.select()
   toast('链接已选中，可直接复制')
 }
}
function openLandscape(state){
 const enter=()=>reveal({type:'shan',state})
 return Shan.ready?enter():firstLandscape(enter,state)
}
function fromURL(){
 const [path,data]=location.hash.slice(1).split('?')
 const [type,id,index='0']=path.split('/')
 const params=new URLSearchParams(data)
 if(!path||type==='shan'){
   stack=[]
   if(id==='moon'&&params.get('listen')==='cadence'){
     return openLandscape(ShanAddress.destination(id,{cadence:true,reading:false}))
   }
   const view=ShanWaymark.decode(id,params)
   if(view)return openLandscape(view)
   const authored=id==='all'||id==='unroll'||ShanCourse.eraId(id)>=0||Object.hasOwn(ShanPlaces.lookup,id)
   const work=!authored&&Object.hasOwn(DB,id)
   const where=work&&(['音','史'].includes(DB[id].kind)||DB[id].readingNote)?ShanAddress.destination(id):null
   return openLandscape(where||{focus:!path?'first':!id?'all':authored||work||id==='river'?id:null})
 }
 if(path==='scroll'){stack=[];reveal({type:'world'});Atlas.fly(Atlas.overview(),0);return}
 if(type==='river'){
   stack=[];reveal({type:'river',state:/^[0-6]$/.test(id)?{era:Number(id)}:{}});return
 }
 if(path==='walk/4'||path==='city'){
   location.replace('city/index.html'+(path==='walk/4'?'#tour':''))
   return
 }
 const valid=n=>/^\d{1,3}$/.test(n)
 const has=Object.hasOwn(DB,id)
 let target
 if(type==='walk'&&valid(id)&&AGES[+id]){
   stack=[];const q=valid(index)?clamp(+index,0,3):0
   reveal({type:'world',state:{i:+id,q,u:0,v:0}})
   if(!q)Atlas.flow()
   return
 }
 if(type==='compare'&&Object.hasOwn(Weave.lookup,id)&&Weave.adjacent(id).some(([key])=>key===index)){
   stack=[];reveal({type:'index'})
   show('weave',{start:id,other:index})
   pair(Weave.pairItems(id,index));return
 }
 if(type==='map'&&Object.hasOwn(Weave.lookup,id)){
   stack=[];reveal({type:'index'});show('weave',{start:id,book:params.get('book'),other:params.get('with')});return
 }else if(type==='lens'&&['peaks','bridges'].includes(id)){
   stack=[];reveal({type:'world',state:Atlas.overview()});show('desk');lookThrough(id);return
 }else if(type==='voyage'&&(id==='all'||valid(id)&&nights[+id])&&valid(index)){
   stack=[];reveal({type:'world',state:Atlas.overview()});sail(id==='all'?-1:+id,+index);return
 }else if(type==='work'&&has){
   const state={}
   function num(k,min,max){
     const n=Number(params.get(k))
     if(params.has(k)&&Number.isFinite(n)&&n>=min&&n<=max)return n
   }
   for(const k of ['full','trace','mono','vert','loop','opening','scope','seeking','study']){
     if(params.has(k))state[k]=params.get(k)==='true'
   }
   const bounds={mark:[0,32000],span:[1,32000],matchScroll:[0,1000000],bank:[0,4],glance:[0,1],yaw:[-3.15,3.15],pitch:[-1.2,1.2],focal:[.75,3.1],flakes:[0,1e7],verse:[0,6],x:[0,1774],y:[0,887],zoom:[.001,32],z:[1,5],line:[0,500],w:[0,32000],h:[0,32000],size:[0,12],top:[0,1000000],left:[-1000000,1000000],t:[0,600],rate:[0,3]}
   for(const [k,range] of Object.entries(bounds)){
     const n=num(k,...range)
     if(n!==undefined)state[k]=n
   }
   const a=num('a',0,600),b=num('b',0,600)
   if(a<b&&b-a>.04)state.clip=[a,b]
   target=id==='autumn'&&!state.study?{type:'shan',state:ShanAddress.destination(id)}:{type:'object',id,state}
 }else if(type==='book'&&has&&TextbookNotes.page(id,valid(index)?+index:index)){
   const entry=valid(index)?+index:index
   const file=TextbookNotes.page(id,entry).file
   const staff=id==='moon'&&+index===1&&params.get('score')==='staff'
   const book=PrivateBooks.byFile(staff?file.replace('（简谱）','（五线谱）'):file)
   target={type:'page',title:'课本原页',id,entry,state:{bookKey:book.key}}
   // A direct classroom link has no previous location. Go back to the
   // correct book over the live scroll, not the legacy illustrated page.
   stack=[{type:'shan',state:{focus:'all'},layer:{type:'books',data:{book:book.key},top:0}}]
   reveal(target);return
 }else if(type==='era'&&valid(id)&&AGES[+id]){
   stack=[];reveal({type:'world'});Atlas.goto(+id);return
 }else if(type==='thread'&&valid(id)&&valid(index)&&nights[+id]?.[2][+index]){
   stack=[];reveal({type:'index'});show('network',{index:+id,step:+index});return
 }
 if(!target){
   toast('这处位置未收录，可以在长卷中寻访。')
   if(document.body.dataset.view==='boot')return openLandscape({focus:'first'})
   return
 }
 stack=[{type:'shan',state:{focus:'all'}}]
 if(target.type==='shan')return openLandscape(target.state)
 reveal(target)
}
async function openReader(){
 try{
   await fromURL()
   window.addEventListener('popstate',trail.load)
   window.addEventListener('hashchange',trail.hash)
   requestAnimationFrame(()=>ShanOpening.finish())
 }catch(error){
   console.error(error)
   ShanOpening.fail('画卷未能展开')
 }
}
openReader()
