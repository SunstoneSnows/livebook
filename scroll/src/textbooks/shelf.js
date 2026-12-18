// The graph and its fold-out index share one book and one set of rows.
// Only an edition key and public selection are serialised, never private files.
// Under the title a shelf names the four subjects and stands every volume of
// the chosen subject on one board; a slip above a spine marks material. A
// subject and a grade together make one scope, and both can be "all". The
// chart and the catalogue are two arrangements of that scope; one switch adds
// the lessons not made yet to both. The standalone page remembers the choice.
window.LessonShelf=(()=>{
 'use strict'
 const kinds={诗:'诗词',文:'文章',画:'美术',音:'音乐',史:'历史',器:'器物'}
 const mark=status=>'<i class="ink-mark '+status+'" aria-hidden="true"></i>'
 // Each subject keeps its emblem, so the marks on the graph read at a glance.
 const subjectIcon={语文:'语',历史:'史',音乐:'音',美术:'画'}
 const prose=new Set('boya tao sanxia letter huoban snow nut red lanting'.split(' '))
 function kind(node){
   if(node.lesson?.example)return '音'
   if(node.lesson)return LessonProse.has(node.name)?'文':'诗'
   if(node.key==='dance')return '史'
   if(node.key==='autumn'||DB[node.id]?.readingNote)return '文'
   if(node.key==='qin'||node.key==='bells')return '器'
   const k=node.kind||DB[node.id].kind
   if(k==='境')return '入'
   return k==='文'&&!prose.has(node.id)?'诗':k
 }
 function badge(node,size){return WorkEmblem(kind(node),size)}
 function label(node){return kinds[kind(node)]||'入景'}
 // Spine names stay within three characters; the chosen volume shows its full title.
 const named={
   '必修中外历史纲要（上）':'纲要上','必修中外历史纲要（下）':'纲要下','必修美术鉴赏':'鉴赏',
   '必修1艺术与生活':'生活','必修2艺术与文化（上册）':'文化上','必修2艺术与文化（下册）':'文化下','必修3艺术与科学':'科学',
   '中国书画':'书画','现代媒体艺术':'媒体','美术创意实践':'创意','音乐情境表演':'音乐','舞蹈创编与表演':'舞蹈',
   '戏剧创编与表演':'戏剧','影视与数字媒体艺术实践':'影视'
 }
 function spine(b){
   const t=b.title
   if(named[t])return named[t]
   let m=t.match(/^(.)年级(上|下)册$/)
   if(m)return m[1]+m[2]
   m=t.match(/^(选择性必修|必修)(上|中|下)册$/)
   if(m)return (m[1]==='必修'?'必修':'选必')+m[2]
   m=t.match(/^选择性必修(\d)(.+)$/)
   if(m)return b.subject==='历史'?'选必'+m[1]:named[m[2]]||m[2].slice(0,2)
   return t.length>3?t.slice(0,3):t
 }
 const tally=(b,k)=>b.rows.filter(r=>r.status===k).length
 const stateOf=b=>tally(b,'done')?'done':tally(b,'part')?'part':'none'
 const subjectOf=(b,sub)=>b.subject==='艺术'?(sub==='美术'?'美术':'音乐'):b.subject
 const memo='astra.shelf'
 function recall(){try{return JSON.parse(localStorage.getItem(memo))||{}}catch{return {}}}
 function header(host,state,redraw,canExpand){
   const {index,labels,destination,stages,subjects,available}=BookGuide
   const alone=!!state.standalone
   // An address names its own scope. Without one, reopen the scope chosen last time.
   const kept=alone&&!state.book&&!state.sub&&!state.grade?recall():{}
   let book=index(state.book||kept.book)||null
   let sub=book?subjectOf(book,state.sub||kept.sub):[state.sub,kept.sub].find(s=>s==='all'||subjects.includes(s))||'all'
   const titles=new Set(Textbooks.books.map(b=>b.title))
   let grade=book?book.title:[state.grade,kept.grade].find(g=>sub==='all'&&(g==='高中'||titles.has(g)))||'all'
   let edition=book?.edition||kept.edition||''
   // One switch decides whether lessons not made yet are shown, in the chart and in the catalogue alike.
   let unmade=state.none==='1'||state.none===true||(!state.book&&!state.sub&&!!kept.none)
   let listing=false,motion=null,shown=null,graphDirty=false
   const bar=make('header','loom-bar')
   const drawer=make('section','loom-leaf')
   drawer.hidden=true
   host.prepend(bar);host.append(drawer)
   const home=destination+'#shan/all'
   const rankOf=t=>'一二三四五六七八九'.indexOf(t[0])*2+Number(t.includes('下'))
   function sync(){
     state.book=book?.key||'all'
     if(!alone||location.protocol==='file:')return
     const url=new URLSearchParams({book:state.book})
     url.set('sub',sub)
     if(!book&&sub==='all'&&grade!=='all')url.set('grade',grade)
     if(unmade)url.set('none','1')
     if(listing)url.set('directory','1')
     if(state.start)url.set('start',state.start)
     if(state.other)url.set('other',state.other)
     history.replaceState(null,'','?'+url)
   }
   function keep(){
     if(alone)try{localStorage.setItem(memo,JSON.stringify({sub,book:book?.key||null,grade,edition,none:unmade}))}catch{}
   }
   // Two music editions share their rows: count and list only the one in use.
   function single(list){
     const seen=new Map()
     for(const b of list){
       const k=b.subject+'|'+b.stage+'|'+b.title,held=seen.get(k)
       if(!held||b===book||(!held.edition.includes(edition)&&b.edition===edition))seen.set(k,b)
     }
     return [...seen.values()]
   }
   function scopeBooks(){
     if(book)return [book]
     if(sub!=='all')return single(stages.flatMap(t=>available(sub,t)))
     return single(Textbooks.books.filter(b=>grade==='all'||(grade==='高中'?b.stage==='高中':b.title===grade)))
   }
   const count=(list,k)=>list.reduce((n,b)=>n+tally(b,k),0)
   // One spine per title. The two music editions share rows; keep the one in use.
   function volumes(s){
     const groups=[]
     for(const stage of stages){
       for(const art of [false,true]){
         const set=single(available(s,stage).filter(b=>(b.subject==='艺术')===art))
         if(set.length)groups.push([art?stage+'艺术':stage,set.map(b=>({key:b.key,name:spine(b),full:b.title,books:[b],now:b===book,attr:'data-volume'}))])
       }
     }
     return groups
   }
   // Without a subject the shelf holds grades: each spine gathers that volume in every subject.
   function grades(){
     return stages.map(stage=>{
       if(stage==='高中')return [stage,[{key:'高中',name:'各册',full:'高中各科',books:Textbooks.books.filter(b=>b.stage==='高中'),now:grade==='高中',attr:'data-grade'}]]
       const set=[...new Set(Textbooks.books.filter(b=>b.stage===stage).map(b=>b.title))].sort((a,b)=>rankOf(a)-rankOf(b))
       return [stage,set.map(t=>({key:t,name:spine({title:t}),full:t,books:Textbooks.books.filter(b=>b.stage===stage&&b.title===t),now:grade===t,attr:'data-grade'}))]
     })
   }
   const siblings=b=>available(subjectOf(b,sub),b.stage).filter(o=>o.title===b.title&&o.subject===b.subject)
   const allGrades=()=>!book&&grade==='all'
   // Two small drawings for the two views: a handscroll laid out by era, a stitched volume in book order.
   const views={
     graph:'<svg class="view-mark" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6.5v11M19.5 6.5v11M4.5 8h15M4.5 16h15"/><path d="M7.4 13.6c1.6-2.4 3-3.4 4.6-1.8 1.4 1.4 2.8.6 4.4-1.6" stroke-width="1.3"/><path d="M3 6.5h3M3 17.5h3M18 6.5h3M18 17.5h3"/></svg>',
     list:'<svg class="view-mark" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h11.5a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z"/><path d="M8.2 3.5v17M5 7.2h3.2M5 12h3.2M5 16.8h3.2"/><path d="M11.6 7.4h4.2v6.2h-4.2Z" stroke-width="1.3"/></svg>'
   }
   function render(){
     const before=bar.querySelector('.shelf-books')?.scrollLeft||0
     // The scroll's own back: the brush arrow and the word, as at the head of every work.
     const brand=icon('back')+'<span>返回</span>'
     const backLabel=state.fromFind?'返回寻访':'返回长卷'
     const path=alone?'<a class="backBtn" href="'+home+'" title="返回长卷" aria-label="返回长卷">'+brand+'</a>':
       '<button class="backBtn" data-do="'+(state.fromFind?'back':'close')+'" title="'+backLabel+'" aria-label="'+backLabel+'">'+brand+'</button>'
     const story=alone?'<a href="'+destination+'#thread/0/0">故事脉络</a>':'<button data-do="network">故事脉络</button>'
     const list=scopeBooks()
     const tabs='<button class="shelf-all" data-discipline="all" aria-pressed="'+(sub==='all')+'"><span>全部</span></button>'+
       subjects.map(s=>'<button data-discipline="'+s+'" aria-pressed="'+(sub===s)+'">'+WorkEmblem(subjectIcon[s],20)+'<span>'+s+'</span></button>').join('')
     const spineOf=v=>{
       const done=count(v.books,'done'),part=count(v.books,'part')
       const move=motion?.to===v.key?' pulling':motion?.from===v.key?' settling':''
       const tip=v.full+(v.books.length===1?' · '+v.books[0].edition:'')+(done+part?' · 长卷里有 '+(done+part)+' 课的内容':'')
       return '<button class="spine '+(done?'done':part?'part':'none')+move+'" '+v.attr+'="'+escapeHTML(v.key)+'" aria-pressed="'+v.now+'" title="'+escapeHTML(tip)+'">'+
         '<span class="spine-name">'+escapeHTML(v.name)+'</span><span class="spine-full">'+escapeHTML(v.full)+'</span></button>'
     }
     const whole='<button class="spine case'+(motion?.to==='all'?' pulling':motion?.from==='all'?' settling':'')+'" data-grade="all" aria-pressed="'+allGrades()+'" title="'+(sub==='all'?'全部年级':'全部册次')+'"><span class="spine-name">全部</span><span class="spine-full">'+(sub==='all'?'全部年级':'全部册次')+'</span></button>'
     const strip=whole+(sub==='all'?grades():volumes(sub)).map(([name,set])=>'<div class="shelf-stage"><span class="shelf-end'+(name.length>2?' long':'')+'">'+name+'</span>'+set.map(spineOf).join('')+'</div>').join('')
     const twins=book?siblings(book):[]
     const editions=twins.length>1?'<span class="shelf-edition" role="group" aria-label="谱式">'+twins.map(b=>'<button data-volume="'+b.key+'" aria-pressed="'+(b===book)+'">'+escapeHTML(b.edition.replace(/^人教版|[（）]/g,''))+'</button>').join('')+'</span>':''
     // Which lessons the chart and the list hold: those already in the scroll, or those together with the ones not made yet.
     // Two words side by side like the other choices on this page; the one in use carries the vermilion dot.
     const made=count(list,'done')+count(list,'part')
     const pick=!listing&&!canExpand(list)?
       (made?'<div class="shelf-pick"><span class="shelf-tally">长卷里的 <b>'+made+'</b> 课</span></div>':''):
       '<div class="shelf-pick" role="group" aria-label="看哪些课">'+
       (made?'<button class="shelf-tally" data-show-made aria-pressed="'+!unmade+'" title="只看长卷里已经有的课">长卷里的 <b>'+made+'</b> 课</button>':'')+
       '<button data-show-none aria-pressed="'+unmade+'" title="也列出还没有做进长卷的课">连同未做的课</button></div>'
     const viewsHTML='<div class="shelf-view" role="group" aria-label="看法">'+
       '<button '+(listing?'data-fold-guide':'data-view="graph"')+' aria-pressed="'+!listing+'" title="按朝代看作品之间的关联">'+views.graph+'<span>关系图</span></button>'+
       '<button data-catalog aria-pressed="'+listing+'" title="按课本单元看每一课">'+views.list+'<span>清单</span></button></div>'
     bar.innerHTML='<div class="loom-top"><div class="loom-home">'+path+'</div><i class="vline" aria-hidden="true"></i><nav class="loom-titles" aria-label="长卷的两种看法"><h1 aria-current="page">全卷关系</h1>'+story+'</nav>'+viewsHTML+
       '<button data-search-books aria-label="搜索全部课本">'+icon('zoom',21)+'</button>'+(alone?'':btn('close','close','关闭','',true))+'</div>'+
       '<nav class="loom-shelf" aria-label="学科与年级"><div class="shelf-subjects">'+tabs+'</div>'+
       '<div class="shelf-books">'+strip+'</div>'+
       '<div class="shelf-note">'+editions+pick+'</div></nav>'
     host.style.setProperty('--ruler',bar.offsetHeight+'px')
     settle(shown===sub?before:0)
     shown=sub
   }
   // Keep the shelf where it was, unless the chosen spine is out of sight.
   function settle(left){
     const strip=bar.querySelector('.shelf-books')
     const edges=()=>{
       const max=strip.scrollWidth-strip.clientWidth
       strip.dataset.more=max<2?'':(strip.scrollLeft>2?'left ':'')+(strip.scrollLeft<max-2?'right':'')
     }
     strip.scrollLeft=left
     const chosen=strip.querySelector('.spine[aria-pressed=true]')
     if(chosen){
       const x=chosen.offsetLeft,w=chosen.offsetWidth
       if(x<strip.scrollLeft+24||x+w>strip.scrollLeft+strip.clientWidth-24)strip.scrollLeft=x-(strip.clientWidth-w)/2
     }
     edges()
     strip.onscroll=edges
     strip.onwheel=e=>{
       if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||strip.scrollWidth<=strip.clientWidth+1)return
       e.preventDefault()
       strip.scrollLeft+=e.deltaY*(e.deltaMode===1?32:1)
     }
   }
   // Every choice on the shelf changes the scope only; whichever view is open stays open.
   function setScope(nextSub,nextBook,nextGrade){
     const was=book?.key||(sub==='all'?grade:'all'),now=nextBook?.key||(nextSub==='all'?nextGrade:'all')
     const same=nextSub===sub&&(nextBook&&book?nextBook.title===book.title&&nextBook.stage===book.stage:was===now)
     motion=same?null:{from:allGrades()?'all':was,to:!nextBook&&nextGrade==='all'?'all':now}
     requestAnimationFrame(()=>{motion=null})
     sub=nextSub;book=nextBook||null;grade=book?book.title:nextGrade||'all'
     if(book)edition=book.edition
     Object.assign(state,{book:book?.key||'all',sub,q:'',scroll:0})
     keep()
     if(listing){graphDirty=true;catalog()}
     else{render();redraw(true);sync()}
   }
   // A subject keeps the volume when it has one with the same title; otherwise the whole subject.
   function bySubject(s){
     if(s==='all')return setScope('all',null,book?(book.stage==='高中'?'高中':book.title):sub==='all'?grade:'all')
     if(s===sub&&book)return setScope(s,null,'all')
     const title=book?.title||(sub==='all'&&grade!=='all'&&grade!=='高中'?grade:null)
     const stage=book?.stage
     const pool=stages.flatMap(t=>available(s,t)).filter(b=>b.title===title&&(!stage||b.stage===stage))
     setScope(s,pool.find(b=>b.edition===edition)||pool[0]||null,'all')
   }
   function close(){
     listing=false
     state.directory=false;state.q=''
     drawer.hidden=true;drawer.replaceChildren()
     host.classList.remove('unfolded','reading-volume')
     for(const child of host.children)child.inert=false
     render()
     if(graphDirty){graphDirty=false;redraw(true)}
     sync()
   }
   function unfold(name,html){
     const sheet=make('div','loom-page '+name)
     sheet.innerHTML=html
     drawer.replaceChildren(sheet)
     drawer.hidden=false
     host.classList.add('unfolded')
     host.classList.toggle('reading-volume',name.startsWith('volume-guide'))
     for(const child of host.children)if(child!==drawer&&child!==bar)child.inert=true
     return sheet
   }
   // The catalogue is the same scope laid out in book order, not another place.
   function catalog(filter=null,target=null,search=false,restore=false){
     listing=true
     if(filter==='none'&&!unmade){unmade=true;keep();graphDirty=true}
     if(!restore){state.q='';state.scroll=0}
     state.directory=true;state.filter=filter==='done'||filter==='part'?filter:unmade?'all':'made'
     const list=scopeBooks()
     state.book=(book||list[0]||BookGuide.first).key
     state.books=list.length>1?list.map(b=>b.key):null
     const sheet=unfold('volume-guide'+(search?' searching':''),'<div id="book-guide"></div>')
     const guide=sheet.querySelector('#book-guide')
     const go=alone?null:(id,music,entry)=>{
       const dest=entry||ShanAddress.destination(id,music?{cadence:true,reading:false}:{})
       if(dest)visit({type:'shan',state:{...dest,fromSource:'课本'}})
     }
     BookGuide.mount(guide,state,go,(b,picked)=>{
       if(picked&&b&&b!==book){setScope(subjectOf(b,sub),b,null);return}
       sync()
     })
     const current=target&&guide.querySelector('[data-row="'+(book||list[0])?.rows.indexOf(target)+'"]')
     if(current){
       current.classList.add('at-lesson')
       guide.scrollTop=current.offsetTop-guide.offsetTop-guide.clientHeight*.32
     }else if(restore)guide.scrollTop=+state.scroll||0
     guide.onscroll=()=>{state.scroll=guide.scrollTop}
     if(search)guide.querySelector('input').focus()
     render()
     sync()
   }
   bar.onclick=e=>{
     const b=e.target.closest('button')
     if(!b)return
     const d=b.dataset
     if(d.volume){
       const next=index(d.volume)
       if(next!==book)setScope(subjectOf(next,sub),next,null)
       return
     }
     if(d.grade){
       if(d.grade==='all'?!allGrades():d.grade!==grade||book)setScope(sub,null,d.grade)
       return
     }
     if(d.discipline){bySubject(d.discipline);return}
     if(d.showNone!==undefined||d.showMade!==undefined){
       // With both words shown each one picks its side; alone, 连同未做的课 turns itself on and off.
       const next=d.showMade!==undefined?false:bar.querySelector('[data-show-made]')?true:!unmade
       if(next===unmade)return
       unmade=next
       keep()
       if(listing){graphDirty=true;catalog()}
       else{render();redraw(false);sync()}
       return
     }
     if(b.hasAttribute('data-catalog')){if(!listing)catalog();return}
     if(b.hasAttribute('data-fold-guide')){if(listing)close();return}
     if(d.view)return
     if(b.hasAttribute('data-search-books'))catalog('all',null,true)
   }
   // The scroll closes its own panels on Escape; the standalone page has nothing else to close.
   const onKey=e=>{
     if(!bar.isConnected){document.removeEventListener('keydown',onKey);return}
     if(e.key!=='Escape'||document.querySelector('dialog[open]'))return
     if(alone&&listing){e.preventDefault();close()}
   }
   if(alone)document.addEventListener('keydown',onKey)
   else host.onkeydown=onKey
   const watch=new ResizeObserver(()=>{
     if(!bar.isConnected){watch.disconnect();return}
     host.style.setProperty('--ruler',bar.offsetHeight+'px')
   })
   watch.observe(bar)
   const openingVolume=state.directory==='1'||state.directory===true
   host.classList.toggle('reading-volume',!!openingVolume)
   state.book=book?.key||'all'
   // A direct catalogue link needs no chart geometry until the reader unfolds it.
   graphDirty=openingVolume
   if(!openingVolume)render()
   return {
     get book(){return book},
     get scope(){return {all:!book&&sub==='all'&&grade==='all',books:scopeBooks(),unmade}},
     catalog,sync,
     restore(){if(openingVolume)catalog(null,null,false,true);else redraw(true)}
   }
 }
 return {header,label,badge,mark,kind}
})()
