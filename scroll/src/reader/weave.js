'use strict'
// An appearance has an address in the handscroll independent of the work's
// identifier. The event, the surviving version and its modern performance
// can each be entered without creating duplicate copies of the material.
const Weave=(()=>{
 const rows=[
  ['远古',['jiahu','banpo','danceBasin','cangyuan']],
  ['先秦',['bells','fangshengCast','jianjia','boya']],
  ['秦汉',['fangsheng','silk','jiangnan','sea']],
  ['魏晋南北朝',['south','lanting','tao','farm','letter']],
  ['隋唐',['anji','canal','shenlong','tower','west','pipa','moon','bamboo']],
  ['五代十国',['dance']],
  ['两宋',['qingming','qianli','banquet','tingqin','red','niannu','chibi']],
  ['元',['post','fall','fuchun','zhiyin']],
  ['明清',['xunyang','nut','snow','suzhou','sunscore','streamscore']],
  ['近现代',['autumn','riverBridge','railway','cosmosEdge','nanStar','wenxiu','yingxi','harbourLights']],
  ['今人演绎',['bower','lute','lake','qin','sun','stream']]
 ]
 // Additional catalogue entries use the chronology of the record.
 // Named appearances above keep the more specific dating of each version.
 const placed=new Set(rows.flatMap(([,ids])=>ids))
 for(const o of Object.values(DB)){
   if(!placed.has(o.id))rows[[1,2,3,4,6,7,8][o.era]][1].push(o.id)
 }
 const special={
   fangshengCast:['fangsheng','商鞅方升','秦国 · 前 344 年','秦孝公十八年，商鞅监制这件标准量器。器壁上刻着一升的大小。'],
   fangsheng:['fangsheng','方升加刻诏书','秦朝 · 前 221 年','秦统一六国，旧方升上加刻了统一度量衡的诏书。'],
   dance:['banquet','南唐 · 画中夜宴','画里的人与事','故宫把第二段的舞蹈称作《六幺舞》。这段取景对应画中的南唐夜宴。',nights[1][2][1]],
   banquet:['banquet','夜宴图 · 宋摹本','存世摹本','转到宋代看传本，展开同一卷，注意人物在不同段落重复出现。',nights[1][2][2]],
   sunscore:['sun','阳关三叠 · 谱','清 · 1867 年谱本','演奏者所据《琴学入门》曲谱。进入后可听按此谱本演奏的现代录音。'],
   streamscore:['stream','流水 · 谱','清 · 1876 年谱本','演奏者据《天闻阁琴谱》演奏。进入后可听按此谱本演奏的现代录音。'],
   sun:['sun','阳关三叠 · 录音','2013 年录音'],
   stream:['stream','流水 · 录音','2006 年录音'],
   lake:['lake','雪夜西湖','据张岱作品演绎'],
   bower:['bower','浔阳江夜','据白居易作品演绎'],
   qin:['qin','七弦古琴','正调数字示意']
 }
 const short={nanStar:'南仁东星',tower:'黄鹤楼送别',niannu:'赤壁怀古',farm:'归园田居',pipa:'琵琶行',fall:'天净沙 · 秋思'}
 const nodes=rows.flatMap(([era,ids],column)=>ids.map((key,i)=>{
   const [id=key,name,tag,note,stop]=special[key]||[],o=DB[id]
   const frac=(i+1)/(ids.length+1)
   return {key,id,name:name||short[key]||o.name,tag:tag||o.tag,era,note:note||o.about,stop,x:(column+.5)/rows.length,y:ids.length===1?.43:frac}
 }))
 const lookup=Object.fromEntries(nodes.map(o=>[o.key,o]))
 const edges=LINKS.map(([a,b,why])=>{
   if(a==='banquet')a='dance'
   if(b==='banquet')b='dance'
   if(a==='west'&&b==='sun')b='sunscore'
   if(a==='boya'&&b==='stream')b='streamscore'
   if(a==='fangsheng'&&b==='bells')a='fangshengCast'
   return [a,b,why]
 })
 edges.unshift(
   ['fangshengCast','fangsheng','同一件方升，器壁上先刻下一升的大小。过了一百二十三年，器底和另一侧又刻上秦始皇的诏书。'],
   ['dance','banquet','画中宴饮发生在南唐，传世画卷是宋摹本。看画中人时，可以用这卷画。追问画何时留下，又有了另一个年代。'],
   ['sunscore','sun','同一段《阳关三叠》，谱本与录音相隔一百多年。演奏者在录音资料中注明了他依照的清代琴谱。'],
   ['streamscore','stream','清代琴谱记录弹奏的做法，现代演奏让我们听见一种具体的处理。两者都无法证明伯牙当年的声音。']
 )
 const adjacent=k=>edges.flatMap(([a,b,why])=>a===k?[[b,why]]:b===k?[[a,why]]:[])
 const alias=(key,other)=>{
   const node=lookup[key]
   if(node.stop)return atStop(node.stop)
   if(key==='pipa'&&other==='dance')return atStop(nights[1][2][0])
   if(key==='qingming'&&other==='qianli')return {type:'object',id:key,state:{x:.51,y:.31,zoom:1.58}}
   if(key==='qianli'&&other==='qingming')return {type:'object',id:key,state:{x:.721,y:.79,zoom:2.25}}
   return {type:'object',id:node.id}
 }
 // An icon can show a different detail for each appearance of a handscroll.
 function preview(node){
   const img=({fangsheng:'assets/fangsheng-edict.jpg',bells:'assets/scene-bells.jpg'})[node.key]||relationImage(DB[node.id])
   const x=({shenlong:.81,banquet:.753,dance:.666,zhiyin:.858,qianli:.4,fuchun:.789,tingqin:.5,red:.55,post:.61,silk:.76,tao:.75,snow:.76,lute:.85})[node.key]||.51
   const file='progress/thumbs/'+img.slice(0,-4).replace('/','-')+'-'+Math.round(1000*x)+'.jpg'
   return {file,x,img}
 }
 function face(node){
   const o=DB[node.id],{img,x,file}=preview(node)
   const src=window.GuideImage?.(file)||(typeof ShanFile==='function'?img:file)
   const label=LessonShelf.label(node)+' · '+node.tag
   const brief=label.split(' · ').slice(0,2).join(' · ')
   return '<i style="background-image:url('+src+');background-position:'+100*x+'% 54%"></i><span><small title="'+escapeHTML(label)+'">'+escapeHTML(brief)+(brief===label?'':'<span class="thread-origin">'+escapeHTML(label.slice(brief.length))+'</span>')+'</small><b>'+escapeHTML(o.name)+'</b></span>'
 }
 function pairItems(x,y){
   const a=alias(x,y),b=alias(y,x)
   if(a.id!==b.id&&DB[a.id].kind==='画'&&DB[b.id].kind==='画')a.lens=true
   return [a,b]
 }
 // A lesson is not a work. A modern essay can point to a much earlier bridge.
 // Only date a separate lesson when its own period is known. Elsewhere mark
 // the works it actually uses, and keep all the lesson details in book order.
 // A scope is a set of volumes. A work belongs to it when one of its lessons
 // uses the work; the best status of those lessons is the one marked.
 const lessonTitle=r=>r.title.replace(/^\d+\s*/,'')
 const lessonEra=(book,r)=>book.subject==='语文'&&r.status!=='done'&&window.LessonAnchors[lessonTitle(r)]
 function canExpand(books){
   return books.some(b=>b.rows.some(r=>r.status==='none'&&(lessonEra(b,r)||r.example||r.works.length)))
 }
 function edition(scope){
   const references=new Map(),extra=[],cross=[]
   const books=scope?.rows?[scope]:scope?.books||[]
   const order={done:0,part:1,none:2}
   for(const book of books)book.rows.forEach((r,i)=>{
     const key='lesson-'+book.key+'-'+i
     if(r.example){
       // Only the name is shared with the Tang poem. This audio is a present-day example.
       extra.push({key,era:'今人演绎',name:'鱼咬尾 · 潮回',lesson:r,book})
       cross.push([key,'moon'])
       return
     }
     const era=lessonEra(book,r)
     if(era){
       const name=lessonTitle(r)
       extra.push({key,era,name,lesson:r,book})
       for(const id of r.works)cross.push([key,id])
       return
     }
     for(const id of r.status==='done'&&!r.entry?r.works.slice(0,1):r.works){
       // The reform and the later imperial decree belong to different lessons.
       const work=id==='fangsheng'&&r.links?.includes('fangsheng:0')?'fangshengCast':id
       if(!references.has(work))references.set(work,[])
       references.get(work).push(r)
     }
   })
   for(const list of references.values())list.sort((a,b)=>order[a.status]-order[b.status])
   const first=references.has('letter')?'letter':references.keys().next().value
   return {references,extra,cross,first}
 }
 function panel(body,params){
   const alone=!!params.standalone,frame=make('div','weft'),piece=make('div','cloth')
   const caption=make('div','thread-folio')
   body.classList.add('loom')
   frame.tabIndex=0
   frame.setAttribute('aria-label','按时代横向浏览作品关系')
   frame.append(piece);body.replaceChildren(frame,caption)
   const shelf=LessonShelf.header(body,params,refresh,canExpand)
   const prev=make('button','loom-edge earlier',icon('left',19))
   const next=make('button','loom-edge later',icon('right',19))
   for(const b of [prev,next]){
     b.setAttribute('aria-label',b===prev?'往前看':'往后看')
     b.onclick=()=>frame.scrollBy({left:(b===prev?-1:1)*Math.max(slot,frame.clientWidth-slot),behavior:reduce?'auto':'smooth'})
     body.insertBefore(b,caption)
   }
   let model,slot,primary,secondary,links=[],coords,svg,oldSize,shown=new Map(),moved=false
   caption.setAttribute('aria-hidden','true');caption.inert=true
   // The shelf names the scope. Everything inside it is drawn at full strength;
   // a work outside it stays, fainter, only when a line joins it to the scope.
   function scoped(){
     const scope=shelf.scope,pool=[...nodes,...model.extra]
     const best=n=>n.lesson?n.lesson.status:model.references.get(n.key)?.[0].status
     // Lessons not made yet appear only when the switch asks for them.
     const pass=n=>{
       const s=best(n)
       if(s==='none')return scope.unmade
       return !!s||scope.all&&!n.lesson
     }
     const inside=new Map(pool.filter(pass).map(n=>[n.key,{n,aside:false}]))
     if(!scope.all){
       const join=new Set()
       for(const [a,b] of [...edges,...model.cross]){
         if(inside.has(a)&&lookup[b]&&!inside.has(b))join.add(b)
         if(inside.has(b)&&lookup[a]&&!inside.has(a))join.add(a)
       }
       for(const k of join)inside.set(k,{n:lookup[k],aside:true})
     }
     shown=inside
   }
   function refresh(center){
     model=edition(shelf.scope)
     scoped()
     if(params.start&&!shown.has(params.start)){params.start=null;params.other=null}
     select(center)
   }
   function clear(){
     if(!primary)return
     params.start=null;params.other=null
     select(false)
   }
   function open(node,other){
     const rec=node.lesson?.example
     const scene={bower:'guest',lake:'snowfall',paintedSpring:'warmRiver',fangsheng:'qinMarket'}[node.id]
     if(alone){
       const hash=scene?'#shan/'+scene:rec?'#shan/moon?listen=cadence':node.stop?'#work/'+node.id+'?'+new URLSearchParams(alias(node.key,other).state):Textbooks.names[node.id]?.[1]||'#work/'+node.id
       window.open(BookGuide.destination+hash,'_blank','noopener')
     }else if(!node.stop&&(scene||shelf.book||DB[node.id]?.readingNote||['lanting','shenlong','railway','riverBridge','jiahu','bells'].includes(node.id))&&ShanAddress.open(node.id,rec?{cadence:true,reading:false}:{})){
       return
     }else visit(alias(node.key,other))
   }
   function activate(n){
     if(LessonShelf.kind(n)==='入'){open(n);return}
     if(n.lesson?.example){open({...n,id:'moon'});return}
     if(primary&&n.key===primary.key){if(!n.lesson)open(primary,secondary?.key);return}
     if(primary&&!primary.lesson&&secondary&&n.key===secondary.key){flip();return}
     if(primary&&!primary.lesson&&links.some(([id])=>id===n.key))params.other=n.key
     else {params.start=n.key;params.other=null}
     select(false)
   }
   function flip(){
     params.start=secondary.key;params.other=primary.key
     select(true)
   }
   // Brush strokes in the manner of the scroll's back arrow: tapered, filled, one ink.
   const nibs={
     onward:'M23 12Q18 9 13 4L12 5Q14 8 18 11Q7 9 1 15Q8 11 18 13L12 19Q14 19 23 12Z'
   }
   const nib=k=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="'+nibs[k]+'"/></svg>'
   // Two hanging scrolls side by side, each with its rollers.
   const scrolls='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 5.2h6.8v13.6H3.6zM13.6 5.2h6.8v13.6h-6.8z"/><path d="M2.4 4.2h9.2M2.4 19.8h9.2M12.4 4.2h9.2M12.4 19.8h9.2" stroke-width="2.1"/><path d="M5.6 8.6c1.2-1 2-1.2 2.8-.4M15.6 12.4c1-1.6 2-2 3-1" stroke-width="1.1"/></svg>'
   function lessonFace(n){
     return '<i class="lesson-face">'+LessonShelf.badge(n,30)+'</i><span><small>'+escapeHTML(n.book.stage+' · '+n.book.subject+' · '+n.book.title)+'</small><b>'+escapeHTML(n.lesson.title)+'</b></span>'
   }
   function show(open){
     caption.classList.toggle('open',open)
     caption.setAttribute('aria-hidden',String(!open))
     caption.inert=!open
   }
   function select(center){
     primary=params.start&&shown.get(params.start)?.n||null
     if(!primary){
       secondary=null;links=[]
       show(false)
       draw(center)
       shelf.sync()
       return
     }
     if(primary.lesson){
       // A lesson that is not a work yet: name its place in the book and the works it already uses.
       links=model.cross.filter(([k])=>k===primary.key).map(([,id])=>[id,primary.lesson.note||'这一课用到的作品'])
       secondary=lookup[links[0]?.[0]]||null
       params.other=secondary?.key||null
       const r=primary.lesson
       caption.innerHTML='<div class="thread-ends lesson-ends"><div class="north">'+lessonFace(primary)+'</div><div class="evidence"><small>'+LessonShelf.mark(r.status)+BookGuide.labels[r.status]+(r.unit?' · '+escapeHTML(r.unit):'')+'</small><p>'+escapeHTML(r.note||'这一课还没有做成活页。')+'</p></div>'+
         (secondary?'<button class="south">'+face(secondary)+'</button>':'<span></span>')+'</div><div class="weave-tools"><button class="in-book">'+nib('onward')+'在课本清单里看这一课</button></div>'
       caption.querySelector('.in-book').onclick=()=>shelf.catalog('all',r)
       const south=caption.querySelector('.south')
       if(south)south.onclick=()=>open(secondary,primary.key)
       show(true)
       draw(center)
       shelf.sync()
       return
     }
     links=adjacent(primary.key)
     const [second,why]=links.find(([k])=>k===params.other)||links[0]
     params.other=second
     secondary=lookup[second]
     const a=primary,b=secondary,[pa,pb]=pairItems(a.key,b.key)
     const rows=shelf.book&&model.references.get(a.key)
     const part=rows?.[0].status==='part'
     const detail=rows?.length?'<button class="loom-related" title="查看本册对应课文">'+LessonShelf.mark(rows[0].status)+(part?'相关课目 · ':'')+escapeHTML(rows[0].title)+(rows.length>1?' 等 '+rows.length+' 项':'')+icon('right',12)+'</button>':'<small>'+a.era+'　·　'+b.era+'</small>'
     const relation=WorkRelation(a.key,b.key)
     const end=(side,n)=>'<div class="thread-end"><button class="'+side+'">'+face(n)+'</button></div>'
     caption.innerHTML='<div class="thread-ends">'+end('north',a)+'<div class="evidence">'+
       (relation?'<strong class="thread-relation">'+escapeHTML(relation)+'</strong>':'')+detail+
       '<p>'+why+'</p></div>'+end('south',b)+'</div><div class="ref-leaves" hidden></div>'+
       // The same three controls, drawn with a brush like the scroll's own back and close.
       // Every work this one is linked to, as a small round picture like the two at the ends; the one shown is ringed in vermilion.
       '<div class="weave-tools"><div class="rethread" role="group" aria-label="这件作品的 '+links.length+' 条关联"><span>文脉关联</span>'+links.map(([k],i)=>{
         const n=lookup[k],{file,x,img}=preview(n),src=window.GuideImage?.(file)||(typeof ShanFile==='function'?img:file)
         return '<button data-thread="'+i+'" aria-pressed="'+(k===second)+'" title="'+escapeHTML(n.name)+'" aria-label="'+escapeHTML(n.name)+'" style="background-image:url('+src+');background-position:'+100*x+'% 54%"></button>'
       }).join('')+'</div>'+
       '<button class="reverse">'+nib('onward')+'从「'+b.name+'」继续</button>'+
       (pa.id!==pb.id||a.stop?'<button class="both">'+scrolls+(pa.lens?'叠照':'并置')+'</button>':'')+'</div>'
     const panel=caption.querySelector('.ref-leaves')
     TextbookNotes.mount(caption.querySelector('.north').parentElement,a.id,{panel,alone})
     TextbookNotes.mount(caption.querySelector('.south').parentElement,b.id,{panel,alone})
     caption.scrollTop=0
     caption.querySelector('.north').onclick=()=>open(a,b.key)
     caption.querySelector('.south').onclick=()=>open(b,a.key)
     caption.querySelector('.reverse').onclick=flip
     const lesson=caption.querySelector('.loom-related')
     if(lesson)lesson.onclick=()=>{
       if(rows.length===1&&rows[0].entry){
         const target=BookGuide.activity(shelf.book,rows[0])
         return alone?window.open(target.href,'_blank','noopener'):visit({type:'shan',state:target.state})
       }
       // Highlight the matching rows without silently changing the book's scope.
       shelf.catalog('all',rows[0])
       for(const row of rows)body.querySelector('[data-row="'+shelf.book.rows.indexOf(row)+'"]')?.classList.add('at-lesson')
     }
     const both=caption.querySelector('.both')
     if(both)both.onclick=()=>alone?window.open(BookGuide.destination+'#compare/'+a.key+'/'+b.key,'_blank','noopener'):pair([pa,pb])
     caption.querySelectorAll('.rethread [data-thread]').forEach(el=>{
       el.onclick=()=>{params.other=links[+el.dataset.thread][0];select(true)}
     })
     show(true)
     draw(center)
     shelf.sync()
   }
   function stitch(x,y,kind){
     const a=coords.get(x),b=coords.get(y)
     if(!a||!b)return ''
     const dir=Math.sign(b.x-a.x)||1,same=a.x===b.x
     const x0=a.x+dir*a.r,x1=b.x+(same?1:-dir)*b.r
     const mid=(x0+x1)*.5+(same?slot*.23:0)
     // Try several arcs, keeping the active thread clear of intermediate titles.
     const arch=Math.min(125,Math.abs(x1-x0)*.19)*(a.y+b.y>svg.height?-1:1)
     let d='M'+x0+' '+a.y
     if(kind==='main-line'&&Math.abs(a.x-b.x)>slot*1.1){
       // The red line must not look as if it ends at an unrelated title.
       // Cross each intervening column through an actual gap between rows.
       const steps=Math.round(Math.abs(b.x-a.x)/slot)
       let x=x0,y=a.y
       for(let i=1;i<=steps;i++){
         const t=i/steps
         const cx=i===steps?x1:a.x+i*dir*slot
         const ideal=a.y+(b.y-a.y)*t+Math.sin(Math.PI*t)*arch*.55
         let cy=b.y
         if(i<steps){
           const levels=[42,...Array.from(coords.values()).filter(pt=>Math.abs(pt.x-cx)<1).map(pt=>pt.y),svg.height+13]
           const gaps=levels.slice(1).map((end,j)=>clamp(ideal,levels[j]+22,end-22))
           cy=gaps.sort((l,r)=>Math.abs(l-ideal)-Math.abs(r-ideal))[0]
         }
         const pull=(cx-x)*(.4+.31*clamp(Math.abs(cy-y)/68,0,1))
         d+=' C'+(x+pull)+' '+y+' '+(cx-pull)+' '+cy+' '+cx+' '+cy
         x=cx;y=cy
       }
     }else d+=' C'+mid+' '+(a.y+arch)+' '+mid+' '+(b.y+arch)+' '+x1+' '+b.y
     const tip=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="3.4" fill="#ac3822" stroke="#fff5e1" stroke-width="1"/>'
     return '<path class="'+kind+'" d="'+d+'"/>'+(kind==='main-line'?tip(x0,a.y)+tip(x1,b.y)+
       (!reduce?'<circle r="3.6" fill="#a8321b" stroke="#fffaf2" stroke-width="1.4"><animateMotion path="'+d+'" dur="4.8s" repeatCount="indefinite"/></circle>':''):'')
   }
   function draw(center,glide=true){
     const width=frame.clientWidth,height=frame.clientHeight
     if(!width||!height)return
     oldSize=[width,height]
     // Titles that stay in their column glide to their new height instead of jumping.
     const prior=new Map()
     if(glide&&!reduce)for(const el of piece.querySelectorAll('.thread-node'))prior.set(el.dataset.node,[parseFloat(el.style.left),parseFloat(el.style.top)])
     const scope=shelf.scope
     // Every era stays for the whole scroll. A narrower scope keeps only the eras it reaches.
     const eras=scope.all?rows:rows.filter(([era])=>[...shown.values()].some(({n})=>n.era===era))
     const compact=width<680
     const cols=Math.max(1,Math.min(eras.length||1,Math.round(width/(compact?175:207))))
     slot=Math.max(156,width/cols)
     const fullWidth=slot*Math.max(eras.length,1)
     const step=compact?42:45,top=compact?50:60
     const source=primary?.key,dest=secondary?.key
     const near=new Set(primary?links.map(([x])=>x):[])
     const tone=n=>n.key===source?'source':n.key===dest?'dest':near.has(n.key)?'near':'remote'
     const matched=n=>model.references.get(n.key)
     const pool=[...nodes,...model.extra]
     const columns=eras.map(([era])=>({era,group:pool.filter(n=>n.era===era&&shown.has(n.key))}))
     const maxRows=Math.max(0,...columns.map(c=>c.group.length))
     // The note rises over the foot of the chart. Lay the titles out above it,
     // and when a column is taller than that, leave room to scroll it clear.
     const foot=caption.classList.contains('open')?caption.offsetHeight:0
     const avail=Math.max(height-foot,top+step*3)
     const fullHeight=Math.max(avail,top+step*maxRows+8)
     piece.style.cssText='width:'+fullWidth+'px;height:'+Math.max(height,fullHeight+foot)+'px;--slot:'+slot+'px'
     // The threads keep the chart's own height even when the cloth is lengthened under the note.
     piece.innerHTML='<div class="fibre"></div><svg class="filaments" width="'+fullWidth+'" height="'+fullHeight+'" style="height:'+fullHeight+'px" viewBox="0 0 '+fullWidth+' '+fullHeight+'" aria-hidden="true"></svg>'
     svg={height:fullHeight,el:piece.querySelector('svg')}
     coords=new Map()
     const entries=[]
     if(!shown.size){
       const empty=make('div','loom-empty')
       const what=shelf.book?'长卷里还没有这一册的课。':'长卷里还没有这几册的课。'
       empty.innerHTML='<p>'+what+'</p><button>'+nib('onward')+'看课本清单</button>'
       empty.querySelector('button').onclick=()=>shelf.catalog('none')
       piece.append(empty)
     }
     columns.forEach(({era,group},i)=>{
       const x=slot*(i+.5)
       const title=make('div','thread-era',era)
       title.style.left=x+'px';piece.append(title)
       const size=group.length,zone=fullHeight-top-10
       group.forEach((n,j)=>{
         const y=top+zone*((j+.68)/(size+.36))
         const aside=shown.get(n.key).aside
         const row=aside?null:n.lesson||matched(n)?.[0],status=row?.status
         const details=[era,n.lesson?.example?'原创听例':LessonShelf.label(n),n.lesson?.title||DB[n.id].name,n.tag]
         if(row)details.push(row.title,BookGuide.labels[status],row.note)
         const title=n.lesson?n.name.replace(/（.+）$/,''):n.name
         const badge=LessonShelf.badge(n)
         const words='<span>'+escapeHTML(title)+'</span>'
         const symbol=LessonShelf.kind(n)==='入'?words+'<small class="visit-place">入景'+badge+'</small>':badge+words
         // No status dot beside the emblem: a lesson not made yet is told by lighter ink instead.
         const el=make('button','thread-node',symbol)
         el.dataset.node=n.key;el.dataset.tone=tone(n)
         if(status)el.dataset.status=status
         if(aside)el.dataset.aside=''
         el.title=details.filter(Boolean).join(' · ')
         el.setAttribute('aria-label',el.title)
         el.setAttribute('aria-pressed',String(tone(n)==='source'||tone(n)==='dest'))
         el.style.left=x+'px';el.style.top=y+'px'
         el.onclick=()=>activate(n)
         piece.append(el)
         entries.push({n,el,x,y})
       })
     })
     for(const {n,el,x,y} of entries)coords.set(n.key,{x,y,r:el.offsetWidth/2+2})
     let glided=false
     if(prior.size)for(const {n,el,x,y} of entries){
       const was=prior.get(n.key)
       if(was&&Math.abs(was[0]-x)<1){
         if(Math.abs(was[1]-y)>.5){glided=true;el.animate([{translate:'0 '+(was[1]-y)+'px'},{translate:'0 0'}],{duration:420,easing:'cubic-bezier(.2,.75,.2,1)'})}
       }else el.animate([{opacity:0},{opacity:getComputedStyle(el).opacity}],{duration:340,easing:'ease-out'})
     }
     let paths=''
     for(const [x,y] of edges)if(x!==source&&y!==source)paths+=stitch(x,y,'fine-line')
     for(const [x,y] of model.cross)paths+=stitch(x,y,y===source||x===source?'next-line':'fine-line')
     if(primary&&!primary.lesson)for(const [x] of links)if(x!==dest)paths+=stitch(source,x,'next-line')
     const holes=Array.from(coords.values(),({x,y,r})=>'<rect x="'+(x-r+2)+'" y="'+(y-15)+'" width="'+(r*2-4)+'" height="30" rx="6" fill="black"/>').join('')
     svg.el.innerHTML='<defs><mask maskUnits="userSpaceOnUse" id="thread-ink"><rect width="100%" height="100%" fill="white"/>'+holes+'</mask></defs><g mask="url(#thread-ink)">'+paths+(source&&dest?stitch(source,dest,'main-line'):'')+'</g>'
     // The threads are drawn at the final places; let them appear once the titles arrive.
     if(glided)svg.el.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:620,easing:'ease-out'})
     if(center){
       const p=source&&coords.get(source),q=dest&&coords.get(dest)
       let left=0
       if(p){
         const fit=!q||Math.abs(q.x-p.x)+slot<=width+1
         // Snap to whole columns, keeping both ends of the chosen link on screen.
         let best=-Infinity
         for(let i=0;i<=eras.length-cols;i++){
           const inside=x=>x>=i*slot&&x<(i+cols)*slot
           if(!inside(p.x)||q&&fit&&!inside(q.x))continue
           const score=-Math.abs((i+cols*.5)*slot-(q&&fit?(p.x+q.x)/2:p.x))/slot
           if(score>best){best=score;left=i*slot}
         }
       }
       frame.scrollLeft=left
       frame.scrollTop=0
     }
     const p=source&&coords.get(source)
     if(p&&foot&&(p.y+30>frame.scrollTop+height-foot||p.y-30<frame.scrollTop))
       frame.scrollTo({top:Math.max(0,p.y-(height-foot)/2),behavior:reduce?'auto':'smooth'})
     scrollEdges()
   }
   function scrollEdges(){
     prev.hidden=frame.scrollLeft<3
     next.hidden=frame.scrollWidth-frame.clientWidth-frame.scrollLeft<3
   }
   frame.onscroll=scrollEdges
   frame.onwheel=e=>{
     if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||frame.scrollHeight>frame.clientHeight+2)return
     if(!e.deltaY)return
     e.preventDefault()
     frame.scrollLeft+=e.deltaY*(e.deltaMode===1?32:1)
   }
   let drag
   frame.onpointerdown=e=>{
     if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,y:e.clientY,left:frame.scrollLeft,top:frame.scrollTop}
   }
   frame.onpointermove=e=>{
     if(!drag||!(e.buttons&1)||e.pointerType!=='mouse')return
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y
     if(!drag.moved&&Math.hypot(dx,dy)<6)return
     drag.moved=true;frame.setPointerCapture(e.pointerId)
     frame.scrollTo(drag.left-dx,drag.top-dy)
   }
   frame.onpointerup=frame.onpointercancel=()=>{moved=!!drag?.moved;drag=null}
   // A click on the empty silk puts the note away; dragging the chart does not.
   frame.onclick=e=>{
     if(moved){moved=false;return}
     if(!e.target.closest('.thread-node,button'))clear()
   }
   // On the standalone page Escape puts the note away. In the scroll it closes the panel as before.
   const onKey=e=>{
     if(!frame.isConnected){document.removeEventListener('keydown',onKey);return}
     if(e.key==='Escape'&&!e.defaultPrevented&&primary&&!body.classList.contains('unfolded')&&!document.querySelector('dialog[open]'))clear()
   }
   if(alone)document.addEventListener('keydown',onKey)
   shelf.restore()
   const observer=new ResizeObserver(()=>{
     if(!frame.isConnected){observer.disconnect();return}
     if(body.classList.contains('reading-volume'))return
     if(Math.abs(frame.clientWidth-(oldSize?.[0]??-1))>1||Math.abs(frame.clientHeight-(oldSize?.[1]??-1))>1)draw(true,false)          // 1px 内的抖动不重绘：防「重绘→尺寸微变→再重绘」的反馈振荡（画作背景会被整幅重新缩放）
   })
   observer.observe(frame)
 }
 return {panel,edges,lookup,adjacent,edition,pairItems,preview}
})()
