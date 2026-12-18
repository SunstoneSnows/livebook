// A margin inside a place, never a required itinerary. The ink studies
// identify objects, with no claim to physical scale or historic sound.
window.ShanMusicRoom=(()=>{
 'use strict'
 const places={marshFlute:'objects',chime:'drums',metal:'drums',pine:'script',innRain:'song',farewell:'song'}
 const tabs={objects:'辨器',drums:'观鼓',script:'读谱',song:'送别'}
 const walks={drums:['chime','去钟架前'],objects:['marshFlute','去贾湖'],script:['pine','去松下'],song:['innRain','去渭城']}
 const pages=['鼓、磬与钟','鼓的演变','六件乐器文物','碣石调·幽兰','阳关三叠','送元二使安西']
 const records=new WeakMap()
 let current=null
 const params=new URLSearchParams(location.hash.split('?')[1])
 const museum=params.get('music')
 let direct=location.hash.match(/^#shan\/(\w+)\?/)?.[1]
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 const face=(cx,cy,r)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'"/><circle class="mr-halo" cx="'+cx+'" cy="'+cy+'" r="'+(r*.79)+'"/>'
 const figure={
   flute:'<g transform="rotate(-34 40 40)"><path d="M0 35Q34 36 73 35L79 34V44Q31 42 0 44Z"/>'+[17,23,30,37,43,49,55].map(x=>'<circle class="mr-hole" cx="'+x+'" cy="39.4" r="1.65"/>').join('')+'</g>',
   xun:'<path d="M12 44C9 22 38 15 52 22Q59 26 60 31L69 34 68 42 59 42C53 60 18 68 12 44Z"/><path d="M20 32Q15 48 36 52M62 32Q67 35 64 40"/><ellipse class="mr-hole" cx="39" cy="37" rx="3" ry="2.3"/>',
   zhong:'<path d="M37 5H43V26H37ZM34 15H46M35 17H45M18 66L23 25Q40 20 57 25L62 66Q40 56 18 66Z"/><path d="M22 29H58M21 41H59M20 46H60M19 61Q40 52 61 61M35 24V57M45 24V57"/>'+repeat(3,i=>repeat(4,j=>'<circle class="mr-dot" cx="'+(26+j*5+(j>1?12:0))+'" cy="'+(32+i*3.4)+'" r="1"/>')),
   bells:'<path d="M5 67L7 13H73L75 67M38 13V67M42 13V67M6 27H74M5 43H75M2 67H12M35 67H45M68 67H78"/>'+[10,8,6].map((n,i)=>repeat(n,j=>{const x=10+j*60/n+(j>=n/2?4:0),y=[14,28,44][i],w=(60/n-2)*.5;return '<path d="M'+(x+w)+' '+y+'v4m-1 -1l-'+(w-1)+' '+(7+i*4)+'q'+w+' -2 '+(2*w)+' 0l-'+(w-1)+' -'+(7+i*4)+'Z"/>'})).join(''),
   qin:'<g transform="rotate(-33 40 40)"><path d="M4 32H15Q19 36 25 34L55 35Q62 37 68 35L76 35V45H67Q61 43 54 45L25 46Q19 44 15 48H4Z"/><path d="M7 37L74 38M7 40H74M7 43L74 42"/><path d="M7 35V45M71 36V44"/></g>',
   lute:'<g transform="rotate(29 40 40)"><path d="M37 4H43V30C44 40 59 44 57 60C56 77 24 77 23 60C21 44 36 40 37 30Z"/><path d="M36 31H44M36 34H44M35 37H45M34 40H46M32 61H48M31 9H37M43 12H49M31 15H37M43 18H49M31 21H37M38 22V61M42 22V61"/><path class="mr-dot" d="M34 50q-8 -4 -2 -7q0 5 2 7M46 50q8 -4 2 -7q0 5 -2 7"/></g>',
   pot:'<path d="M19 10Q31 24 31 37L30 61 25 69H55L50 61 49 37Q49 24 61 10Z"/><ellipse cx="40" cy="10" rx="21" ry="3"/><path d="M32 35H48M30 59H50M25 22L35 28 40 19 47 27 55 21M31 40L49 55M31 55L49 40"/>',
   bronze:'<path d="M23 20Q18 23 16 38T23 56H57Q67 37 57 20ZM28 20V11H52V20M34 11V20M46 11V20M28 56V67H34V56M46 56V67H52V56M25 20V56M55 20V56M40 20V56"/><path d="M31 30H36V39H29V33H32M49 30H44V39H51V33H48M30 43L36 50M44 50L50 43"/>',
   post:'<path d="M39 5V64M42 5V64M16 71Q40 53 64 71Z"/><path d="M17 17Q40 11 63 17V42Q40 48 17 42Z"/><ellipse cx="17" cy="29.5" rx="3" ry="12.5"/><path d="M24 20V42M56 20V42M27 26L34 35 41 24 48 34 54 25"/>',
   birds:'<path d="M8 59Q4 35 9 20L20 8 12 6 27 5 19 14Q7 28 13 47L18 61M11 36L6 18M17 15L29 11M72 59Q76 35 71 20L60 8 68 6 53 5 61 14Q73 28 67 47L62 61M69 36L74 18M63 15L51 11M17 16L30 23M63 16L50 23M13 44L24 42M67 44L56 42"/>'+face(40,36,17)+'<path d="M4 69V60L8 58 14 62Q29 58 37 68L35 70ZM76 69V60L72 58 66 62Q51 58 43 68L45 70Z"/>',
   hand:'<g transform="rotate(-26 40 40)"><ellipse cx="39" cy="41" rx="23" ry="15"/><path d="M16 40V48C16 67 62 67 62 48V40M20 50V56M31 55V61M45 56V62M57 51V58"/><path d="M40 37L68 13M41 37L69 14"/><circle cx="41" cy="36" r="3"/></g>'
 }
 const drawing=id=>'<svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">'+figure[id]+'</svg>'
 const relics={
   lute:['琵琶','螺钿紫檀五弦琵琶','唐',4,'沿着长颈找弦轴。正仓院所藏这一件有五根弦，和卷中能试奏的四弦琵琶分开看。','player','看四弦琵琶'],
   xun:['陶埙','姜寨一孔陶埙','新石器时代 · 仰韶文化',1,'陕西姜寨的陶埙有一个鼓起的空腔。比一比，河南贾湖的骨笛把气息送进了怎样的空间？','boneFlute','看骨笛管身'],
   flute:['骨笛','贾湖骨笛','新石器时代 · 早于姜寨仰韶遗存',0,'从粗端依次打开指孔。听相邻两音的距离，哪一步最小？卷中用合成音示意一支骨笛的测音结果。','boneFlute','试七孔'],
   bells:['编钟','曾侯乙编钟','战国早期',3,'看课本原图，六十五件钟怎样分三层八组悬挂？到示意钟架，敲同一口钟的正鼓部和侧鼓部，听两个音高。合成音取自中层甬钟的测音数据。','metal','去击钟'],
   qin:['琴','九霄环佩琴','唐',4,'看图上琴身两侧的收放，再留意七根弦。卷中可弹今制示意琴，原器形状请对照书上照片。','playQin','试今制七弦'],
   zhong:['甬钟','中义钟','西周晚期',2,'在课本原图里找一找，中义钟顶端哪一部分像柄？这就是“甬”。甬钟使用时斜挂，卷中的示意钟架只供试音。']
 }
 const drums=[
   ['pot','仰韶','内乡朱岗陶鼓','上端张开，腰部收窄。把手沿外缘走一圈，哪里容易握住？'],
   ['bronze','商','崇阳饕餮纹铜鼓','在鼓身上找饕餮纹。这面铜鼓也提醒我们，听见鼓字，未必就能断定它是皮做的。'],
   ['post','战国','建鼓','从鼓座向上看，竖柱支起鼓身。试一试，站在哪一面挥槌才顺手？'],
   ['birds','战国','虎座鸟架鼓','两虎伏在底下，两鸟支起鼓架，鼓悬在中间。与同为战国的建鼓相比，承重的地方变了。'],
   ['hand','东汉','击鼓说唱俑怀里的扁鼓','课外补入一例。中国国家博物馆藏陶俑左臂抱着扁鼓，右手举槌。你能边做这个动作边说唱吗？']
 ]
 const chars=[['食指','用哪根手指？','先找手。这个词告诉弹琴人用食指。'],['挑','用什么动作？','指的是右手食指向外拨弦。'],['商','落在哪根弦？','这里以商指第二弦。弦名无法单独告诉我们当时的绝对音高。']]
 const roles=[
   ['送行人','劝君更尽一杯酒','从哪一个字开始挽留？把杯子举起来，等同行者回应，再唱下一句。'],
   ['远行人','西出阳关无故人','试着接过这句。换成即将出关的人来唱，语气和停顿会怎样变？'],
   ['同行者','客舍青青柳色新','给两个人留一句沉默。听见琴音渐弱时，读出柳色，再用动作示意启程。']
 ]
 const names=Object.keys(relics)
 const el=(tag,cls,txt='')=>{const a=document.createElement(tag);a.className=cls;a.innerHTML=txt;return a}
 const cmd=(action,label,pressed,disabled=false)=>'<button type="button" data-muse="'+action+'"'+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+(disabled?' disabled':'')+'>'+label+'</button>'
 const visit=(target,title)=>'<button type="button" data-shan="'+target+'">'+title+'<span aria-hidden="true">  ↝</span></button>'
 const strip=(keys,sel,kind,render)=>'<div class="mr-row">'+keys.map((k,i)=>cmd(kind+':'+k,render(k,i),sel===k)).join('')+'</div>'
 const line=(title,context='')=>'<h3>'+title+'</h3>'+(context?'<p class="mr-aside">'+context+'</p>':'')
 const detail=txt=>'<p class="mr-detail">'+txt+'</p>'
 const actions=(...items)=>'<div class="mr-actions">'+items.join('')+'</div>'
 const note=txt=>'<p class="mr-foot">'+txt+'</p>'
 const page=(n,label)=>cmd('page:'+n,label||'翻到第 '+n+' 页')
 function comparison(order){
   const idx=order.findIndex((k,i)=>i&&relics[order[i-1]][3]>relics[k][3])
   if(idx<0)return '顺着年代可以读通。两件唐代乐器并列，谁在前面都可以。'
   const before=relics[order[idx-1]],after=relics[order[idx]]
   return after[1]+'比'+before[1]+'早。把它向前挪一挪，或先看各自的年代。'
 }
 function objects(a){
   const [short,name,age,,text,dest,go]=relics[a.item],i=a.order.indexOf(a.item)
   const silhouettes=strip(a.order,a.item,'item',id=>drawing(id)+'<span>'+relics[id][0]+'</span>')
   return line('这支骨笛，比哪几件更早？','点选一件，往前或往后移。从左到右排出先后。')+
     silhouettes+actions(cmd('earlier','往前移',undefined,i===0),cmd('later','往后移',undefined,i===5),cmd('dates',a.dates?'藏起年代':'看年代',a.dates),cmd('verify','核对排列'))+
     '<div class="mr-label" aria-live="polite"><strong>'+name+'</strong>'+(a.dates?'<em>'+age+'</em>':'')+detail(a.check?comparison(a.order):text)+'</div>'+
     actions(dest?visit('spot:'+dest,go):'',page(48,dest?'对照六件原图':'看课本第 48 页原图'))+note('图形只示轮廓。两件唐代乐器按朝代并列。')
 }
 function beat(a){
   const [,,name,text]=drums[a.drum]
   return line('鼓，怎样站起来？','金有铜钟，石有磬，革有皮鼓。鼓也能用铜做吗？')+
     '<div data-hear="chushang"></div>'+
     strip(drums.map((_,i)=>i),a.drum,'drum',i=>drawing(drums[i][0])+'<span>'+drums[i][1]+'</span>')+
     '<div class="mr-label"><strong>'+name+'</strong>'+detail(text)+'</div>'+
     '<label class="mr-writing">我的解说 <input maxlength="56" placeholder="给这件展品写一句话" autocomplete="off"></label>'+
     actions(cmd('project','展给同学'),visit('spot:metal','试敲钟'),page(46,'钟鼓'),page(47,'鼓的演变'))+note('轮廓示意 · 解说只留在这次漫游里')
 }
 function exhibit(a){
   return line('鼓的演变','同一时代也可以有不同的鼓架。')+
     '<div class="mr-exhibit">'+drums.map(([id,age,name],i)=>'<div>'+drawing(id)+'<span>'+age+'</span><div><strong>'+name+'</strong><p data-label="'+i+'"></p></div></div>').join('')+'</div>'+actions(cmd('project','继续写解说'))+note('东汉一例据击鼓说唱俑补入。各器轮廓为示意。')
 }
 function writing(a){
   const [,title,text]=chars[a.char]
   return line('四个字，能留住一声琴吗？','《碣石调·幽兰》文字谱　·　唐代抄本')+
     '<div class="mr-chars">'+chars.map(([name],i)=>cmd('char:'+i,name,a.char===i)).join('')+'</div>'+
     '<div class="mr-label" aria-live="polite"><strong>'+title+'</strong>'+detail(text)+'</div>'+
     detail('在第二弦上连拨两声。再试一次，等第一声快消失才拨下一声。只凭这四个字，能知道古人等了多久吗？')+
     actions(visit('spot:playQin','试今制七弦'),page(49,'看谱卷'))+
     note('取谱中一处读法。卷中七弦只供比较，未据此谱演奏《幽兰》。')
 }
 function song(a){
   const [,sentence,hint]=roles[a.part]
   return line('一首送别诗，怎样唱成一叠？','《阳关三叠》以变化复唱得名，七上选了其中一叠。')+
     '<div class="mr-hear">'+visit('play:sun','听古琴节选')+note('2013 年演奏，据清代《琴学入门》')+'</div>'+
     '<div data-hear="yangguan"></div>'+
     detail('照谱分声部，听清同伴唱到“远行”时，自己要停几拍。再听琴声的停顿，商量哪句可以唱得更轻。')+
     actions(page(50,'看合唱谱'),page(51,'看送别画'),visit('verse:west','读王维原诗'))+
     '<div class="mr-role">'+roles.map(([who],i)=>cmd('part:'+i,who,a.part===i)).join('')+'</div>'+
     '<div class="mr-label"><strong>'+sentence+'</strong>'+detail(hint)+'</div>'+
     actions(visit(a.place==='farewell'?'raise':'spot:farewell',a.place==='farewell'?'举杯':'到檐下话别'))+
     note('分角色试演，互换后再听语气的变化。琴曲节选与合唱谱版本不同，不逐拍对应。')
 }
 function paper(a){
   return '<div class="mr-bookhead">'+cmd('leavePage','收起书页')+'<span>七上 · '+a.page+' 页</span>'+cmd('edition',a.edition==='简谱'?'换五线谱':'换简谱')+'</div>'+
    '<div class="mr-leaf" tabindex="0" role="region" aria-label="我的音乐课本"><p role="status"></p></div>'+
    '<div class="mr-controls">'+cmd('prev','上一页',undefined,a.page===46)+cmd('zoom','放大')+cmd('next','下一页',undefined,a.page===51)+'</div>'
 }
 function release(a){
   a.job?.abort();a.job=null
   if(a.url)URL.revokeObjectURL(a.url)
   a.url=null
 }
 async function openPage(a,pick=false){
   release(a)
   const host=a.root.querySelector('.mr-leaf')
   if(!host)return
   const {signal}=a.job=new AbortController()
   const b=PrivateBooks.byFile('初中/艺术·音乐/人教版（'+a.edition+'）/七年级上册.pdf')
   const entry={page:a.page,pdf:a.page+5,title:pages[a.page-46]}
   const status=host.querySelector('p')
   const invite=(label,action='choose')=>host.append(el('div','mr-invite',cmd(action,label)))
   try{
    status.textContent='正在本机翻书…'
    if(!b)throw Error()
    if(pick){
      const picked=await PrivateBooks.choose(b,entry)
      if(signal.aborted)return
      if(!picked){openPage(a);return}
    }
    const result=await PrivateBooks.page(b,entry.pdf,signal,1550)
    if(signal.aborted)return
    if(!result){
      status.textContent='人教版七年级上册（'+a.edition+'） · '+entry.title+'。打开自己的教材即可看原页，文件只在本机读取。'
      invite('打开我的课本')
      const other=a.edition==='简谱'?'五线谱':'简谱'
      const alt=PrivateBooks.byFile(b.file.replace(a.edition,other))
      if(await PrivateBooks.record(alt)&&!signal.aborted)invite('看已导入的'+other,'edition')
      return
    }
    const img=new Image()
    img.alt=entry.title+' · '+a.edition+' · 教材第 '+a.page+' 页'
    img.src=a.url=URL.createObjectURL(result.blob)
    status.textContent=result.exact?'':a.edition+' · 其他版本，请自行核实第 '+result.actual+' 个 PDF 页。'
    host.append(img)
    a.root.querySelector('[data-muse=zoom]').disabled=false
   }catch{
     if(signal.aborted)return
     status.textContent='本机无法显示这一页。请核对教材版本和页码。'
     invite('重选课本')
   }
 }
 function close(p){
   const a=records.get(p)
   if(!a?.root)return false
   window.ShanMusicEar?.stop(a.root)
   release(a)
   a.root.remove();a.root=null;a.page=0;a.project=false
   p.el.classList.remove('in-museum')
   if(current===p)current=null
   return true
 }
 function render(a){
   const root=a.root
   if(!root)return
   if(a.started)window.ShanMusicEar?.stop(root)
   a.started=true
   release(a)
   const key=a.tab
   const [dest,label]=walks[key]
   const move=places[a.place]===key?'':'<button data-shan="spot:'+dest+'" data-amble="'+dest+'">'+label+'</button>'
   root.classList.toggle('with-page',!!a.page)
   root.innerHTML='<div class="mr-cover"><div class="mr-title"><span>中国音乐考古博物馆</span>'+move+cmd('close','收起')+'</div>'+
      '<nav aria-label="音乐考古">'+Object.keys(tabs).map(id=>cmd('tab:'+id,tabs[id],id===key)).join('')+'</nav>'+
      '<div class="mr-leaves" tabindex="0">'+(a.project?exhibit(a):({drums:beat,objects,script:writing,song})[key](a))+'</div></div>'+
      (a.page?'<div class="mr-paper">'+paper(a)+'</div>':'')
   const input=root.querySelector('.mr-writing input')
   if(input){
     input.value=a.labels[a.drum]||''
     input.oninput=()=>a.labels[a.drum]=input.value
   }
   root.querySelectorAll('[data-label]').forEach(e=>{e.textContent=a.labels[e.dataset.label]||''})
   if(a.page){
     root.querySelector('[data-muse=zoom]').disabled=true
     openPage(a)
   }
   if(root.querySelector('[data-hear]'))window.ShanMusicEar?.mount(root)
 }
 function handle(a,p,e){
   const ext=e.target.closest('[data-shan]')
   if(ext){
     if(ext.dataset.amble)a.next=ext.dataset.amble
     if(ext.dataset.shan==='play:sun')window.ShanMusicEar?.pause()
     else queueMicrotask(()=>close(p))
     return
   }
   const button=e.target.closest('[data-muse]')
   if(!button)return
   const [key,val]=button.dataset.muse.split(':')
   const pos=a.order.indexOf(a.item)
   const leaf=a.root.querySelector('.mr-leaves')
   const scroll=leaf.scrollTop
   switch(key){
     case 'close':close(p);return
     case 'tab':a.tab=val;a.page=0;a.project=false;break
     case 'item':a.item=val;a.check=false;break
     case 'earlier':case 'later':{
       const j=pos+(key==='later'?1:-1)
       if(j<0||j>=a.order.length)return
       ;[a.order[pos],a.order[j]]=[a.order[j],a.order[pos]]
       a.check=false
       break
     }
     case 'dates':a.dates=!a.dates;a.check=false;break
     case 'verify':a.check=true;break
     case 'char':a.char=+val;break
     case 'drum':a.drum=+val;break
     case 'part':a.part=+val;break
     case 'project':a.project=!a.project;break
     case 'page':a.page=+val;break
     case 'leavePage':a.page=0;break
     case 'edition':a.edition=a.edition==='简谱'?'五线谱':'简谱';break
     case 'prev':case 'next':a.page+=key==='next'?1:-1;break
     case 'choose':openPage(a,true);return
     case 'zoom':{
       const zoom=a.root.querySelector('.mr-leaf').classList.toggle('magnify')
       button.textContent=zoom?'全页':'放大'
       return
     }
     default:return
   }
   render(a)
   if(!['project','tab'].includes(key))a.root.querySelector('.mr-leaves').scrollTop=scroll
   if(e.detail===0){
     const next=[...a.root.querySelectorAll('[data-muse]')].find(b=>b.dataset.muse===button.dataset.muse&&!b.disabled)
     next?.focus({preventScroll:true})
   }
 }
 function open(p,place,tab,bookKey){
   if(current)close(current)
   let a=records.get(p)
   if(!a){
     a={order:[...names],item:'flute',dates:false,drum:0,labels:[],char:0,part:0,check:false,edition:'简谱'}
     records.set(p,a)
   }
   if(bookKey){
     const book=window.BookGuide?.index(bookKey)
     if(book?.subject==='音乐'&&book.title==='七年级上册')a.edition=book.edition.includes('五线谱')?'五线谱':'简谱'
   }
   a.root=el('aside','mr-study')
   a.root.setAttribute('aria-label','中国音乐考古博物馆')
   a.started=false;a.tab=tab;a.place=place;current=p
   a.root.addEventListener('click',e=>handle(a,p,e))
   for(const type of ['pointerdown','wheel'])a.root.addEventListener(type,e=>e.stopPropagation())
   a.root.addEventListener('keydown',e=>{
     if(e.key==='Escape'){e.stopPropagation();close(p)}
     else if(/^(?:Arrow|Page|End|Home| )/.test(e.key))e.stopPropagation()
   })
   p.el.classList.add('in-museum');p.el.append(a.root);render(a)
 }
 function attach(p,s){
   const tab=places[s?.id]
   if(!tab)return
   const b=el('button','mr-enter','音乐考古')
   b.setAttribute('aria-label','中国音乐考古博物馆')
   b.onclick=()=>open(p,s.id,tab)
   p.works.insertBefore(b,p.works.children[2]||null)
   const a=records.get(p)
   if(p.museumEntry&&Object.hasOwn(tabs,p.museumEntry.tab)&&!p.reading){
     const entry=p.museumEntry
     p.museumEntry=null
     open(p,s.id,entry.tab,entry.book)
   }else if(a?.next){
     const target=a.next
     a.next=null
     if(target===s.id&&!p.reading)open(p,s.id,tab)
   }else if(direct===s.id&&Object.hasOwn(tabs,museum)&&!p.reading){
     direct=null
     open(p,s.id,museum,params.get('book'))
   }
 }
 return {attach,close}
})()
