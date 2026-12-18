'use strict';
function asset(o){
 if(o.photo)return 'art/'+o.id+'.jpg' 
 const motif={sea:'yuan',jiangnan:'jin',moon:'night',letter:'yuan',red:'yuan',niannu:'yuan',bamboo:'qin',fall:'han',nut:'yuan'}
 return 'assets/'+(o.scene||motif[o.id]||AGES[o.era].img)+'.jpg'
}
// The enterable locations show the actual camera, distinct from their poems.
function relationImage(o){
 if(o.id==='bower')return 'assets/scene-guest.jpg'
 if(o.id==='lake')return 'assets/scene-snowfall.jpg'
 return o.kind==='画'?'art/'+o.id+'.jpg':asset(o)
}
function viewObject(host,o,state={},compact=false){
  const s=state||{},id=o.id
  host.classList.toggle('compact',compact)
  host.classList.add('object')
  if(o.kind==='画')return ArtView.mount(host,{id,state:s.zoom||s.full?s:null,compact,pins:compact?[]:(PINS[id]||[]).map(([x,y,id,label])=>({x,y,id,label})),open:openWork})
  if(id==='qin')return {destroy:Qin.mount(host)}
  if(o.kind==='音')return Listening.mount(host,o,s,compact)
  if(id==='lake')return SnowLake.mount(host,s)
  if(o.id==='bower')return Night.mount(host,{state:s,open:(id,anchor)=>visit({type:'object',id,state:anchor?{anchor}:{}})})
  const history=!!o.events,plain=o.text||POEMS[id]||''
  const [primary,verb]=({
    pipa:['bower','进入江夜'],boya:['stream','听《流水》'],west:['sun','听《阳关三叠》'],bamboo:['qin','走近古琴'],red:['chibi','看后赋图'],nut:['chibi','展开画卷'],letter:['fuchun','展开画卷'],tower:['pipa','移舟浔阳'],tao:['farm','归园田居'],snow:['lake','入湖看雪'],moon:['pipa','同一江月']
  }[id]||[])
  const cont=history?o.events.map(([date,title,body])=>'<section><small>'+date+'</small><h3>'+title+'</h3><p>'+body+'</p></section>').join(''):
      plain.split('\n').map(line=>'<p>'+line+'</p>').join('')
  const inWorld=!compact&&(o.kind==='文'||!!o.events)&&!!ShanPlaces.forWork(id)
  const pagebutton=inWorld?'<button type="button" class="readlink" data-visit="landscape">入景　→</button>':history?btn('page:'+id+':0','book','展开课本'):primary?btn('obj:'+primary,null,verb+'　→','readlink'):''
  host.innerHTML='<div class="library '+(history?'history':'')+'" style="--pic:url('+asset(o)+')"><div class="leaf"><div class="leafhead"><small>'+(history?o.readingNote||(o.kind==='器'?'器物 · 据教材整理':'史事 · 据教材整理'):(o.text?'古籍节选':'课本选文'))+'</small><h1>'+o.name+'</h1><div>'+o.tag+'　·　'+o.place+'</div></div><article class="words '+(plain.split('\n').some(v=>v.length>32)?'prose':'')+'">'+cont+'</article></div><div class="readTools hud">'+(!history?btn('writing',null,'竖排'):'')+btn('bigger',null,'字号')+(!history&&!compact?'<button class="seek-word" title="在卷内找相同字词" aria-pressed="false">寻字</button>':'')+(compact?'':pagebutton)+'</div></div>'
  const leaf=host.querySelector('.leaf'),lib=leaf.parentElement,button=host.querySelector('[data-do=writing]')
  if(!compact)TextbookNotes.mount(leaf,id,{after:leaf.querySelector('.leafhead')})
  let echo,size=s.size||0,vert=!!s.vert
  function format(){
    lib.style.setProperty('--pt',size+'px');lib.classList.toggle('vertical',vert)
    if(button) button.textContent=vert?'横排':'竖排'
  }
  if(button)button.onclick=()=>{vert=!vert;format();leaf.scrollTop=leaf.scrollLeft=0;echo?.center()}
  host.querySelector('[data-do=bigger]').onclick=()=>{size=(size+4)%16;format();echo?.center()}
  format();leaf.scrollTop=s.top||0;leaf.scrollLeft=s.left||0
  if(Number.isInteger(s.line)&&(!s.top||s.w!==leaf.clientWidth||s.h!==leaf.clientHeight)){
    const line=leaf.querySelectorAll('p')[s.line]
    if(line)leaf.scrollTop=Math.max(0,line.offsetTop-leaf.clientHeight*.36)
  }else if(s.anchor&&!s.top){
    const node=[...leaf.querySelectorAll('p')].find(line=>line.textContent.includes(s.anchor))
    if(node)leaf.scrollTop=Math.max(0,node.offsetTop-leaf.clientHeight*.36)
  }
  if(!history)echo=Echo.mount(lib,id,s,compact)
  if(inWorld)lib.querySelector('[data-visit=landscape]').onclick=()=>{
    const picked=echo?.state()||s
    const selected=ShanAddress.selection(id,picked)
    if(selected.cue||selected.anchor)return ShanAddress.open(id,{...picked,reading:true})
    const axis=leaf.getBoundingClientRect(),centre=vert?axis.x+.54*axis.width:axis.y+.45*axis.height
    const candidates=[...leaf.querySelectorAll('[data-cue]')].flatMap(n=>{
      const box=n.getBoundingClientRect()
      if(box.bottom<axis.top||box.top>axis.bottom||box.right<axis.left||box.left>axis.right)return []
      return [{key:n.dataset.cue,distance:Math.abs(centre-(vert?box.x+box.width/2:box.y+box.height/2))}]
    })
    const cue=candidates.sort((a,b)=>a.distance-b.distance)[0]
    ShanAddress.open(id,{key:cue?.key,reading:true})
  }
  leaf.onwheel=e=>{if(vert&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();leaf.scrollLeft-=e.deltaY}}
  return {snapshot:()=>({top:leaf.scrollTop,left:leaf.scrollLeft,vert,size,...echo?.state()})}
}

function pageView(host,{id,entry=0,state={},home=state},compact=false){
  const original=TextbookNotes.page(id,entry)
  // These editions share the lesson and its page number, not the layout
  // of the notation. Keep the two folios separate from the new study.
  const song=BOOKS.moon[1],numbered=PrivateBooks.byFile(song.file)
  const staff=PrivateBooks.byFile(song.file.replace('（简谱）','（五线谱）'))
  const staffView=id==='moon'&&entry===1&&staff&&state.bookKey===staff.key
  const start=staffView?{
    id,entry,title:song.title,subject:song.subject,page:14,pdf:19,file:staff.file,
    book:'初中八年级上册（五线谱）',label:'到江上读诗',
    caption:'五线谱版可看整页。古曲与张若虚的唐诗同名，未见二者原配的依据。'
  }:original
  const book=PrivateBooks.byFile(start.file)
  const contents=staffView?[start]:Object.entries(BOOKS).flatMap(([owner,list])=>list.map((b,index)=>({...b,id:owner,entry:index})))
    .filter(b=>b.file===start.file).sort((a,b)=>a.pdf-b.pdf)
  if(original.whole){
    // Page through this edition from the same work's point of view. The
    // original instrument crops remain available in the page selector.
    contents.unshift(...TextbookNotes.collect(id).filter(b=>b.whole&&b.file===start.file))
    contents.sort((a,b)=>a.pdf-b.pdf)
  }
  // Several pieces can share one physical page. Preserve the selected piece
  // through page turns, desk comparisons and browser history.
  const token=b=>b.pdf+'|'+b.id+'|'+b.entry
  const first=contents.find(b=>b.pdf===start.pdf&&b.id===id&&b.entry===entry)||contents.find(b=>b.pdf===start.pdf&&b.title===start.title)
  const choices=new Map()
  for(const b of contents)if(b===first)choices.set(b.pdf,b)
  const selectedEntry=contents.find(b=>token(b)===state.occurrence)
  if(selectedEntry)choices.set(selectedEntry.pdf,selectedEntry)
  const find=n=>choices.get(n)||contents.find(b=>b.pdf===n)
  const life=new AbortController(),q=k=>host.querySelector(k),points=new Map()
  let num=state.pdf??start.pdf,total=Infinity,scale=state.scale||1,url=null,ctrl=null,busy=false
  let offset=0,manual=false
  let ratio=.71,ready=false,selection=state.selection!==false
  const turns=new Map(),inset=compact?8:12
  let pending=state,view=null
  const edition=start.file.split('/')[2].split('（')[0]
  host.innerHTML=`<section class="reading folio-reader${compact?' folio-compact':''}" aria-label="${start.subject} · ${start.book}">
    <div class="bookview">
      <div class="sheet" tabindex="0" aria-label="教材原页，双击缩放，左右键翻页">
        <div class="folio-print" hidden><img draggable="false" alt="教材原页">
          <button class="folio-area hud" type="button" hidden><i></i></button>
        </div><div class="folio-status" role="status"></div>
      </div>
      <div class="folio hud" aria-label="阅读工具">
        ${btn('prior','left','上一页','',true)}<span class="folio-count" aria-live="polite"></span>${btn('next','right','下一页','',true)}
        <i class="vline"></i>${btn('shrink','minus','缩小','',true)}
        <button class="folio-fit" title="适合整页" aria-label="适合整页"></button>
        ${btn('resize','add','放大','',true)}<i class="vline"></i>
        ${compact?btn('indexpg','locate','回到并置时的原页','',true):btn('indexpg',null,'原页')+btn('markarea','locate','标记原页局部','',true)}
      </div>
    </div>
    ${compact?'':`<aside class="booknotes hud">
      <div class="folio-editions" role="group" aria-label="选择记谱版本" hidden></div>
      <div class="folio-heading"></div>
      <div class="folio-local" hidden>
        <button type="button" class="folio-realign">重新核对页码</button>
        <button type="button" class="folio-change">更换 PDF</button>
      </div>
      <div class="folio-list"><label for="folio-chapters">本册收录</label>
        <select id="folio-chapters" aria-label="本册已核教材页"><option value="">选择篇目或原页</option>
          ${contents.map(b=>'<option value="'+token(b)+'">'+(b.page||'PDF '+b.pdf)+'　'+b.title+'</option>').join('')}
        </select>
      </div>
    </aside>`}
  </section>`
  const frame=q('.folio-print'),pic=q('.sheet img'),sheet=q('.sheet'),status=q('.folio-status')
  const notes=q('.booknotes'),intro=q('.folio-heading'),hot=q('.folio-area'),choice=q('select')
  const key=k=>q('[data-do="'+k+'"]')
  const editions=q('.folio-editions'),local=q('.folio-local')
  if(!compact){
    q('.folio-list').hidden=contents.length<2
    local.querySelector('.folio-change').onclick=()=>choose()
    local.querySelector('.folio-realign').onclick=()=>choose(true)
    if(staff&&numbered&&original.file===song.file){
      for(const [version,name] of [[numbered,'简谱'],[staff,'五线谱']]){
        const button=make('button','',name)
        button.setAttribute('aria-pressed',book===version)
        button.onclick=()=>{
          if(book!==version)visit({type:'page',title:'课本原页',id:'moon',entry:1,state:{bookKey:version.key}})
        }
        editions.append(button)
      }
    }
  }
  function choose(realign=false){
    PrivateBooks.choose(book,find(num)||start,{realign})
  }
  function label(){
    const b=find(num),sub=$('#bar .subtitle')
    if(compact){
      const top=host.closest('.pane').querySelector('.panetop')
      top.querySelector('b').textContent=b?.title||'课本原页'
      top.querySelector('span').textContent=start.subject+' · '+start.book
      top.title=(b?.title||'课本原页')+' · '+start.subject+' · '+start.book
      return
    }
    if(sub){
      sub.querySelector('strong').textContent=start.subject+' · '+start.book
      sub.querySelector('span').textContent=manual||!b?.page?'PDF 第 '+(num+offset)+' 页':'教材第 '+b.page+' 页'
    }
  }
  const titleObserver=new MutationObserver(label)
  if(!compact)titleObserver.observe($('#bar'),{childList:true})
  function marker(){
    if(compact)return
    const b=find(num),area=ready&&!manual&&b?.area
    const unavailable=!area||!ready||busy||!!(b.detail&&scale>1)
    hot.hidden=unavailable||!selection
    key('markarea').disabled=unavailable
    key('markarea').setAttribute('aria-pressed',hot.hidden?'false':'true')
    if(!area){
      hot.removeAttribute('style')
      hot.removeAttribute('aria-label')
      hot.removeAttribute('title')
      hot.onclick=null
      return
    }
    const [x,y,w,h]=area
    hot.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'
    hot.classList.toggle('at-right',x<7)
    hot.setAttribute('aria-label',b.label||'展开'+DB[b.id]?.name)
    hot.title=hot.ariaLabel||b.title
  }
  function go(b,target=b.target||b.id,focus=b.focus,alongside=false){
    if(!DB[target])return
    const s=focus==='full'?{x:.5,y:.5,zoom:1,mono:false,full:true}:
      Array.isArray(focus)?{x:focus[0],y:focus[1],zoom:focus[2],full:false,mono:false}:{}
    if(!alongside&&b.site&&target===b.id){s.site=b.site;if(!b.passage)s.reading=false}
    if(!alongside&&b.passage&&target===b.id)s.passage=b.passage
    if(b.anchor&&target===b.id)s.anchor=b.anchor
    if(target==='lake')s.bank=b.anchor==='到亭上'?4:0
    if(focus==='full')s.trace=false
    if(alongside){
      const page=snapshot()
      pair([{...page,home:page.state},{id:target,state:s}])
    }
    else if((['文','画','器','史','音'].includes(DB[target].kind)||target==='autumn'||DB[target].readingNote)&&ShanAddress.open(target,s))return
    else visit({type:'object',id:target,state:s,origin:{...b}})
  }
  function describe(){
    const b=find(num)
    if(choice)choice.value=b?token(b):''
    key('prior').disabled=!ready||num+offset<=1
    key('next').disabled=!ready||num>=total
    q('.folio-count').textContent=b?.page&&!manual?'教材 '+b.page+' 页':'PDF '+(num+offset)
    marker();label()
    if(compact)return
    const isSong=b?.id==='moon'&&b.entry===1
    editions.hidden=!isSong||!editions.childElementCount
    local.hidden=!ready
    local.querySelector('.folio-realign').hidden=!manual
    key('markarea').hidden=!!staffView||!!b?.whole||manual
    const meta='<small>'+edition+' · '+start.subject+'　'+start.book+'</small>'
    const page='PDF '+(num+offset)+(isFinite(total)?' / '+(total+offset):'')
    if(!b){
      intro.innerHTML=meta+'<h1>PDF 第 '+(num+offset)+' 页</h1><p>本页没有标注作品。</p><button type="button" class="solid">回到「'+start.title+'」</button>'
      intro.querySelector('button').onclick=()=>key('indexpg').click()
      return
    }
    const target=b.target||b.id,o=DB[target],art=o?.kind==='画'&&!b.detail
    const detail=b.detail&&ready&&!manual
    const alternate=isSong&&manual?null:b.alternate
    const main=!b.detail||detail||!alternate||alternate[1]==='page'
    const act=b.detail&&!detail?'走进长卷':b.label||(o?.kind==='史'?'在现场对读':o?.kind==='音'?'听演奏':'读《'+o?.name+'》')
    const image=art?'<div class="folio-art'+(o.photo?' site-photo':'')+'" style="--image:url(art/'+target+'.jpg);--x:'+((Array.isArray(b.focus)?b.focus[0]:.5)*100)+'%"></div>':''
    const note=manual?'篇目来自参考教材。其他页码按你确认的那一页推算，遇到排版变化可重新核对。':b.caption||o?.about||''
    const credit=manual?'手动校页 · 请核对原文':b.whole?b.kind:staffView?'古曲 · 五线谱':o?.photo?o.material:art?(b.id==='banquet'?'南唐题材 · 故宫藏宋摹本':o.tag)+'　·　数字图像':
      b.detail?(ready?'电子教材 · 原页局部':'教材索引'):b.passage==='energy'?'语文 · 图表阅读':o?.kind==='史'?'史事 · 据教材整理':
      o?.kind==='音'?(target==='lute'?'当代演奏 · 音色听例':'当代演奏 · 录音节选'):o?.kind==='器'?(o.id==='qin'?'数字合成 · 试奏':'据图版演绎'):
      o?.text?'文献节选':b.id==='nut'?'教材删节本':'教材选文'
    intro.innerHTML=meta+'<h1>'+b.title+'</h1><div class="folio-source">'+(b.page?(manual?'参考':'')+'教材第 '+b.page+' 页　·　':'')+page+'</div>'+image+
      '<div class="folio-extra">'+credit+'</div><p>'+note+'</p><div class="folio-go">'+
      (main?'<button type="button" class="solid">'+act+icon(detail?'zoom':'right',17)+'</button>':'')+
      (!b.detail&&o&&ready&&!manual&&!staffView?'<button type="button" class="folio-pair" title="将'+o.name+'与课本原页并置">'+icon('compare',17)+'与原页并置</button>':'')+
      (alternate?'<button type="button" class="folio-other'+(main?'':' solid')+'">'+alternate[0]+' ↗</button>':'')+'</div>'
    const action=intro.querySelector('.solid')
    const alongside=intro.querySelector('.folio-pair')
    if(alongside)alongside.onclick=()=>go(b,target,b.focus,true)
    if(main)hot.onclick=action.onclick=()=>{
      if(!detail)return go(b)
      const [x,y,w,h]=b.area
      const fit=scale*Math.min((sheet.clientWidth-12)/frame.offsetWidth/w,(sheet.clientHeight-12)/frame.offsetHeight/h)*100
      magnify(fit,(x+w/2)/100,(y+h/2)/100)
    }
    if(alternate)intro.querySelector('.folio-other').onclick=()=>{
      const [,alt,x,y,z]=alternate
      if(x?.site||x?.cadence)ShanAddress.open(alt,{reading:false,...x})
      else if(alt==='page')showPage(x)
      else if(typeof alt==='string')go(b,alt,null)
      else go(b,b.id,[alt,x,y])
    }
    action.onmouseenter=()=>hot.classList.add('lit')
    action.onmouseleave=()=>hot.classList.remove('lit')
  }
  function layout(){
    const width=Math.max(1,Math.min(sheet.clientWidth-2*inset,(sheet.clientHeight-2*inset)*ratio))*scale
    frame.style.width=width+'px'
    frame.style.height=width/ratio+'px'
    q('.folio-fit').textContent=Math.round(scale*100)+'%'
    key('resize').disabled=scale>=5;key('shrink').disabled=scale<=1
    sheet.classList.toggle('zoomed',scale>1)
    marker()
  }
  // Absolute offsets give exact restoration at the original size. A centre on the
  // page follows the same passage across full, split and rotated viewports.
  function position(){
    if(!ready)return pending||{}
    const left=sheet.scrollLeft,top=sheet.scrollTop,w=sheet.clientWidth,h=sheet.clientHeight
    const cx=(left+w/2-frame.offsetLeft)/frame.offsetWidth
    const cy=(top+h/2-frame.offsetTop)/frame.offsetHeight
    return {left,top,w,h,cx,cy,scale,manual,notes:notes?.scrollTop??state.notes??0}
  }
  function restore(at){
    layout()
    if(Number.isFinite(at?.cx)&&Number.isFinite(at.cy)&&(at.w!==sheet.clientWidth||at.h!==sheet.clientHeight)){
      sheet.scrollTo(frame.offsetLeft+frame.offsetWidth*at.cx-sheet.clientWidth/2,
        frame.offsetTop+frame.offsetHeight*at.cy-sheet.clientHeight/2)
    }else sheet.scrollTo(at?.left||0,at?.top||0)
    view=position()
  }
  sheet.onscroll=()=>{
    if(ready&&(!view||(view.w===sheet.clientWidth&&view.h===sheet.clientHeight)))view=position()
  }
  function magnify(z,x,y,px,py){
    if(!ready)return
    const rect=sheet.getBoundingClientRect(),paper=frame.getBoundingClientRect()
    px??=sheet.clientWidth/2;py??=sheet.clientHeight/2
    x??=(rect.left+px-paper.left)/paper.width;y??=(rect.top+py-paper.top)/paper.height
    scale=clamp(z,1,5);layout()
    sheet.scrollTo(frame.offsetLeft+frame.offsetWidth*x-px,frame.offsetTop+frame.offsetHeight*y-py)
    view=position()
  }
  function noPage(error){
    ready=busy=false
    frame.hidden=true;status.hidden=false
    describe()
    const badOffset=manual&&error instanceof RangeError
    const reason=badOffset?'推算的页码超出了这本书，请重新核对。':
      error?'这一页未能打开，请核对文件或换一本书。':'选取自己的 PDF，在本机翻阅原页。'
    sheet.classList.add('folio-empty')
    status.innerHTML='<div class="folio-missing">'+icon('book',36)+'<h2>'+start.subject+' · '+start.book+'</h2>'+
      '<p>'+reason+'</p><button type="button" class="folio-load solid">'+(badOffset?'重新核对页码':'打开我的课本')+'</button>'+
      '<small>文件不会上传'+(compact?'。':'，也可以直接进入长卷。')+'</small></div>'
    status.querySelector('.folio-load').onclick=()=>choose(badOffset)
  }
  async function showPage(n,restoreAt){
    if(ready)turns.set(num,position())
    pending=restoreAt||turns.get(n)||{}
    scale=pending.scale||scale
    ctrl?.abort();ctrl=new AbortController()
    const signal=ctrl.signal
    num=n;busy=true;ready=false;points.clear();hot.classList.remove('lit')
    frame.hidden=true;status.hidden=false;status.textContent='正在展页…'
    sheet.classList.remove('folio-empty','zoomed')
    if(url){pic.removeAttribute('src');URL.revokeObjectURL(url);url=null}
    if(notes)notes.scrollTop=0
    describe()
    try{
      const rec=await PrivateBooks.record(book)
      if(signal.aborted)return
      manual=!!rec&&!rec.exact
      offset=rec?.offset||0
      if(!rec)return noPage()
      const page=await PrivateBooks.page(book,n,signal)
      if(signal.aborted)return
      if(!page)return noPage()
      total=page.total;offset=page.offset;manual=!page.exact
      if(manual&&!pending.manual){scale=1;pending={}}
      url=URL.createObjectURL(page.blob);pic.src=url
      await pic.decode()
      if(signal.aborted)return
      ratio=pic.naturalWidth/pic.naturalHeight
      ready=true;busy=false;frame.hidden=false;status.hidden=true
      pic.alt=start.book+' '+start.subject+' · '+(!manual&&find(num)?.title||'PDF 第 '+page.actual+' 页')
      describe()
      if(notes)notes.scrollTop=pending.notes||0
      restore(pending)
    }catch(e){
      if(signal.aborted)return
      noPage(e)
    }
  }
  track(life,window,'bookchange',e=>{
    if(e.detail!==book.key)return
    turns.clear()
    ready=manual=false;total=Infinity;offset=0
    showPage(num,{scale:1})
  })
  if(choice)choice.onchange=()=>{
    const b=contents.find(v=>token(v)===choice.value)
    if(b){choices.set(b.pdf,b);showPage(b.pdf,{scale:1})}
  }
  key('prior').onclick=()=>showPage(num-1)
  key('next').onclick=()=>showPage(num+1)
  key('indexpg').onclick=()=>{
    const b=compact&&home.occurrence?contents.find(b=>token(b)===home.occurrence):first
    if(b)choices.set(b.pdf,b)
    showPage(compact?home.pdf??start.pdf:start.pdf,compact?{scale:1,...home}:{scale:1})
  }
  if(!compact)key('markarea').onclick=()=>{selection=!selection;marker()}
  key('resize').onclick=()=>magnify(scale*1.45)
  key('shrink').onclick=()=>magnify(scale/1.45)
  q('.folio-fit').onclick=()=>magnify(1)
  frame.ondblclick=e=>{
    if(e.target===pic){
      const r=sheet.getBoundingClientRect()
      magnify(scale>1?1:2.2,null,null,e.clientX-r.left,e.clientY-r.top)
    }
  }
  sheet.onwheel=e=>{
    if(e.ctrlKey||e.metaKey){
      e.preventDefault()
      const r=sheet.getBoundingClientRect()
      magnify(scale*Math.exp(-e.deltaY*.009),null,null,e.clientX-r.left,e.clientY-r.top)
    }
  }
  function gesture(){
    const [a,b]=points.values()
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(b.x-a.x,b.y-a.y)||1}:{...a,d:1}
  }
  sheet.onpointerdown=e=>{
    if(e.button||points.size>=2||!ready||e.target.closest('button'))return
    if(compact)sheet.focus({preventScroll:true})
    points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  }
  sheet.onpointermove=e=>{
    if(!points.has(e.pointerId))return
    const prev=gesture()
    points.set(e.pointerId,{x:e.clientX,y:e.clientY})
    const now=gesture(),bounds=sheet.getBoundingClientRect()
    if(points.size===2)magnify(scale*now.d/prev.d,null,null,prev.x-bounds.left,prev.y-bounds.top)
    if(scale>1){sheet.setPointerCapture(e.pointerId);sheet.scrollBy(prev.x-now.x,prev.y-now.y)}
  }
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])track(life,window,ev,e=>points.delete(e.pointerId))
  track(life,compact?host:document,'keydown',e=>{
    if(host.closest('[inert]')||busy||e.metaKey||e.altKey||e.ctrlKey||e.target.matches('input,select,textarea'))return
    const actions={ArrowLeft:'prior',ArrowRight:'next','+':'resize','=':'resize','-':'shrink'}
    if(actions[e.key]){e.preventDefault();key(actions[e.key]).click()}
  })
  const resize=new ResizeObserver(()=>{if(ready)restore(view)})
  resize.observe(sheet);showPage(num,state)
  return {snapshot:()=>({...position(),pdf:num,scale,selection,manual,bookKey:book.key,occurrence:find(num)?token(find(num)):undefined}),
    destroy(){ctrl?.abort();life.abort();resize.disconnect();titleObserver.disconnect();if(url)URL.revokeObjectURL(url)}}
}

function compare(host,items){
  const paired=items.some(item=>item.type==='page')
  const root=make('div','comparison'+(paired?' folio-split':''))
  host.replaceChildren(root)
  // Mount both panes before measuring either viewport.
  const panes=items.map((item,i)=>{
    const page=item.type==='page',o=DB[item.id]
    const title=page?'课本原页':o.name,tag=page?'':o.tag
    const pane=make('section','pane'+(page?' pane-page':''),
      '<div class="panetop hud"><div><b>'+title+'</b>　<span>'+tag+'</span></div>'+
      btn('expand:'+i,'full','单独看','',true)+'</div><div class="paneview"></div>')
    root.append(pane)
    return pane.lastChild
  })
  let share=items.find(it=>it.type==='page')?.share||50
  let resize
  if(paired){
    const grip=make('div','folio-divider hud','<i></i>')
    grip.tabIndex=0
    grip.setAttribute('role','separator')
    grip.setAttribute('aria-label','调整两个视窗的比例')
    grip.title='拖动调整，双击平分'
    root.append(grip)
    let stacked=false,limit=30
    function set(value){
      share=clamp(Math.round(value),limit,100-limit)
      root.style.setProperty('--folio-share',share+'%')
      grip.setAttribute('aria-valuenow',share)
    }
    function measure(){
      stacked=getComputedStyle(root).flexDirection==='column'
      limit=clamp(Math.ceil(100*(stacked?275:314)/(stacked?root.clientHeight:root.clientWidth)),28,47)
      grip.classList.toggle('stacked',stacked)
      grip.setAttribute('aria-orientation',stacked?'horizontal':'vertical')
      grip.setAttribute('aria-valuemin',limit)
      grip.setAttribute('aria-valuemax',100-limit)
      set(share)
    }
    measure()
    resize=new ResizeObserver(measure)
    resize.observe(root)
    grip.onpointerdown=e=>{if(e.button===0)grip.setPointerCapture(e.pointerId)}
    grip.onpointermove=e=>{
      if(!grip.hasPointerCapture(e.pointerId))return
      const rect=root.getBoundingClientRect()
      set(100*(stacked?(e.clientY-rect.top)/rect.height:(e.clientX-rect.left)/rect.width))
    }
    grip.ondblclick=()=>set(50)
    grip.onkeydown=e=>{
      const delta=({ArrowLeft:-4,ArrowRight:4,ArrowUp:-4,ArrowDown:4,Home:50-share})[e.key]
      if(delta!=null){e.preventDefault();set(share+delta)}
    }
  }
  const views=items.map((item,i)=>item.type==='page'
    ?pageView(panes[i],item,true):viewObject(panes[i],DB[item.id],item.state,true))
  const lens=!paired&&items.length===2&&items.every(item=>DB[item.id].kind==='画')
    ?window.CompareLens?.mount(root,items,views):null
  return {
    snapshot:()=>({items:views.map((v,i)=>{
      const item=items[i],state=v.snapshot?.()||{}
      if(i===0&&lens?.active)return {id:item.id,state,lens:lens.snapshot()}
      return item.type==='page'
        ?{type:'page',id:item.id,entry:item.entry||0,title:'课本原页',home:item.home||item.state,share,state}
        :{id:item.id,state}
    })}),
    destroy(){lens?.destroy();resize?.disconnect();views.forEach(v=>v.destroy?.())}
  }
}
