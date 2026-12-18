// An address in a surviving painting is independent of a historical place.
// The X/Y coordinates are fractions of this particular scan, including mounts.
// Each mark has its own medium. An unmarked passage is still a place to stay.
window.ShanSilk=(()=>{
 'use strict'
 const folios={
   shenlong:{
     home:[.803,.5,.84],caption:'唐摹本 · 传冯承素　故宫博物院藏',landscape:'orchid',
     // The two 之 retain the size and baseline of the source sheet. The
     // last stop folds the two strips together, without modifying the scan.
     duet:{index:3,parts:[0,2],width:156,height:400},
     points:[
       ['山阴之兰亭',.84955,.48514,4.3,'读序首','read:lanting','右起第二行，山阴之兰亭','山阴之兰亭',[.866,.472]],
       ['流觞曲水',.7366,.8236,2.76,'到曲水边','go:cupBend','从唐代摹本，回到东晋兰亭雅集的拟景',[.752,.743]],
       ['今之视昔',.11567,.26486,4.3,'读末段','read:lanting','话到篇末，再读今人怎样回看前人','今之视昔',[.132,.264]],
       ['两字并看',.803,.5,1]
     ]
   },
   suzhou:{
     home:[.15407,.5662,1.39],caption:'清 · 徐扬　辽宁省博物馆藏',landscape:'gusu',inScene:[.146,.164],
     points:[
       ['山径',.893,.503,1.22],
       ['帆樯',.736,.71,1.59],
       ['桥港',.49167,.5,1.04],
       ['城楼',.203,.527,1.2],
       ['桥市',.15407,.5662,1.95,'走进桥市','go:gusu','取意于高中教材的这一段桥市',[.1594,.565]],
       ['挑担人',.15485,.694,3.14,'下到街上','go:guLane','走到挑担人往来的街道',[.1525,.705]],
       ['塔影',.019,.318,1.36]
     ]
   },
   cangyuan:{
     home:[.413,.508,1.97],caption:'沧源一号点 · 瑞丽江的河水 摄 · CC BY-SA 4.0',landscape:'yaLook',photo:true,
     points:[
       ['岩面',.598,.573,1.18,'回到石壁','go:yaLook','实拍保留岩面原貌，林谷为艺术想象'],
       ['一行人形',.355,.453,4.61],
       ['高低之间',.433,.45,3.98],
       ['石纹',.289,.604,3.67]
     ]
   },
   qingming:{
     home:[.502,.39,1.52],caption:'北宋 · 张择端',landscape:'arch',
     points:[
       ['城门驼队',.161,.63,1.3,'回望汉代河西','go:caravan','隔着千年，回望汉代河西的商旅'],
       ['桥上市声',.491,.383,1.42,'上虹桥','go:market','从画家笔下望进桥上的市集'],
       ['过桥',.513,.39,1.52,'随船入汴河','go:barge','到桥下看船与桥的距离'],
       ['郊外堤柳',.799,.61,1.3,'随行人进城','go:wayfarer','从郊外的路走进城门']
     ]
   },
   qianli:{
     home:[.407,.5,1],caption:'北宋 · 王希孟',landscape:'jade',
     points:[
       ['远浦',.218,.58,1.33,'听《流水》','play:stream','今人琴曲听例，非画作原配乐'],
       ['主峰',.399,.34,1,'走入青绿山间','go:jade','循山势入画，近看青绿山水'],
       ['山腰',.417,.76,1.2,'题西林壁','read:ridge','借苏轼的《题西林壁》看山，画中山峰未必是庐山'],
       ['长桥',.721,.812,1.84,'遥望汴河虹桥','silk:qingming','北宋的两座桥，水面上留下了不同的笔迹']
     ]
   },
   zhiyin:{
     home:[.86,.5,.87],extent:[.778,.95],caption:'元 · 王振朋',landscape:'qinRock',
     points:[
       ['题跋',.484,.5,1],
       ['伯牙',.818,.626,1.67,'试膝上琴','go:playBoya','现代古琴合成示意，依画中琴的位置展开'],
       ['香几',.854,.41,1.16,'入画中','go:qinRock','借元人笔下的五位人物，走入先秦故事'],
       ['子期',.891,.676,1.57,'读听之','read:boya','《吕氏春秋·本味》节选','锺子期听之'],
       ['侍童',.932,.466,1.48,'看他们在听谁','go:attendant','回看子期身旁的侍童']
     ]
   },
   tingqin:{
     home:[.55,.656,2.61],caption:'北宋 · 传赵佶',landscape:'pine',
     points:[
       ['题诗',.51,.157,2.4],
       ['琴弦',.569,.659,2.61,'听《流水》','play:stream','当代演奏，画上未注明此曲'],
       ['松下',.325,.558,2.46,'苏轼的琴问','read:qinPoem','与画中题诗不同，另读苏轼《琴诗》'],
       ['听者',.779,.737,2.34,'入松下琴席','go:pine','从听者的位置望向琴弦']
     ]
   },
   banquet:{
     home:[.7505,.486,.72],caption:'传顾闳中 · 宋摹本　画中为南唐夜宴',landscape:'salon',
     points:[
       ['散宴',.375,.5,1],
       ['清吹',.479,.33,1.04],
       ['暂歇',.58,.5,1],
       ['击鼓',.69,.577,1,'叩鼓','beat:low','触鼓面，听合成的鼓声'],
       ['观舞',.655,.56,1,'《六幺》入诗','read:pipa','回到白居易笔下的《六幺》','六幺'],
       ['听乐',.723,.566,.98,'入席听乐','go:salon','随琵琶声走近，琴声与动作均为今人演绎'],
       ['坐榻',.778,.488,.87,'到榻前','go:hostSeat','隔案看向韩熙载与朱衣客']
     ]
   },
   fuchun:{
     home:[.683,.5,.84],extent:[.648,.718],keepGroup:true,caption:'元 · 黄公望　无用师卷',landscape:'fu',
     points:[
       ['题跋',.296,.5,1.14],['孤峰',.458,.5,1],
       ['平沙',.58,.58,1.27],
       ['松间渔舟',.683,.5,.84,'入画泛舟','go:fu','循近松、渔舟与远山入画，屋舍和舟中动作是创作演绎',[.704,.836]],
       ['重峦',.783,.406,1,'吴均笔下的富春江','read:letter','同一段江山，六朝的文字与元人的笔墨','夹岸高山']
     ]
   },
   chibi:{
     home:[.322,.458,1.15],caption:'北宋 · 乔仲常　十月再游',landscape:'cliff',
     points:[
       ['孤鹤',.335,.28,1.24,'回到七月江岸','go:cliff','孤鹤在十月，回到七月初游的江面'],
       ['横江',.31,.48,1.18,'读七月《赤壁赋》','read:red','图绘十月再游，文写同年七月初游'],
       ['登岸',.635,.676,1,'遥想周郎','read:niannu','另一首写赤壁的词'],
       ['问酒',.77,.53,1.32]
     ]
   },
   xunyang:{
     home:[.497,.71,1.78],caption:'明 · 传仇英　回望唐代的浔阳',landscape:'ripple',
     points:[
       ['远岫',.261,.654,1.32],
       ['听曲',.499,.752,1.78,'回唐代舟中听曲','go:player','从明代画意回到唐诗里的近听'],
       ['白马',.918,.777,1.54,'主人下马客在船','read:pipa','画中人的行止，与诗中如何相照','主人下马']
     ]
   }
 }
 // Rounding a thumbnail to whole pixels changes a long roll's aspect.
 // Keep both the moving aperture and the painting in the scan's coordinates.
 const scans={suzhou:[35311,1010],zhiyin:[14980,1402]}
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 // A reading cue may need both a phrase for the text and a mark in a
 // neighbouring gap on the paper. Never use a character as a coordinate.
 const markAt=([,x,y,,,,,phrase,offset])=>offset||(Array.isArray(phrase)?phrase:[x,y])
 function create(el,holder){
   let img=null,request=null,delay,refine,lastScan
   // Keep the way back available while the painting itself is still hidden.
   // "leave" follows the same route back to a book, another work or the site.
   const arrival=document.createElement('div')
   arrival.className='silk-arrival'
   arrival.innerHTML='<div class="unveil-state"><span role="status"></span><i></i><i></i><i></i></div>'+
     '<div><button type="button" hidden>重试</button><button type="button" data-shan="leave">返回</button></div>'
   const message=arrival.querySelector('[role=status]'),retry=arrival.querySelector('button')
   const stage=document.createElement('div')
   stage.className='silk-world shan-ink'
   stage.innerHTML='<div class="silk-head"><button data-shan="leave">'+icon('back',17)+'<span>山河</span></button><button class="silk-caption" data-shan="centuries"><b></b><i>溯</i></button><small></small><div><button data-shan="wholeArt" aria-pressed="false">全幅</button><button data-shan="wipe">对照</button><button data-shan="inspect">细读</button><button data-shan="link" aria-label="复制此处" title="复制此处"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" width="17" height="17" aria-hidden="true"><path d="M9 15l6-6M6.5 10l-3 3a5.3 5.3 0 0 0 7.5 7.5l3-3M17.5 14l3-3A5.3 5.3 0 0 0 13 3.5l-3 3"/></svg></button></div></div>'+
     '<div class="silk-points"></div><div class="silk-original" hidden role="slider" tabindex="0" aria-label="在全幅中取景" aria-valuemin="0" aria-valuemax="100"><img alt="" draggable="false"><i></i></div><nav class="silk-trace" aria-label="画中位置"></nav><div class="silk-split"></div><div class="shan-scroll" hidden></div>'
   holder.append(stage)
   const marks=stage.querySelector('.silk-points'),trace=stage.querySelector('.silk-trace')
   const strip=stage.querySelector('.silk-original'),whole=stage.querySelector('[data-shan=wholeArt]')
   const aperture=strip.querySelector('i'),original=strip.querySelector('img')
   const page={paper:stage.querySelector('.shan-scroll'),poem:{hidden:true},el:stage,bookmarks:{}}
   let scene=null,bounds=null,anim=0,expires,duet=null
   el.hidden=stage.hidden=true
   function readStrip(e){
     if(!scene||strip.hidden)return
     refine?.()
     cancelAnimationFrame(anim)
     const rect=original.getBoundingClientRect()
     const value=clamp((e.clientX-rect.left)/rect.width,0,1)
     delete scene.chosen
     scene.x=value
     if(rect.height>50&&e.clientY>=rect.top&&e.clientY<=rect.bottom)
       scene.y=clamp((e.clientY-rect.top)/rect.height,0,1)
     draw()
   }
   strip.onpointerdown=e=>{
     e.stopPropagation();e.preventDefault()
     strip.setPointerCapture(e.pointerId);readStrip(e)
   }
   strip.onpointermove=e=>{
     if(!strip.hasPointerCapture(e.pointerId))return
     e.stopPropagation()
     readStrip(e)
   }
   strip.onkeydown=e=>{
     if(!scene||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
     refine?.()
     e.stopPropagation();e.preventDefault();cancelAnimationFrame(anim)
     const step=Math.max(.003,bounds.W/bounds.w*.53)
     delete scene.chosen
     scene.x=e.key==='Home'?1:e.key==='End'?0:scene.x+(e.key==='ArrowLeft'?-step:step)
     draw()
   }
   function labels(){
     const f=folios[scene.id]
     trace.setAttribute('aria-label',f.duet?'帖中位置':'画中位置')
     stage.querySelector('b').textContent=DB[scene.id].name
     const title=stage.querySelector('.silk-caption')
     title.title=f.photo?'回望岩画所在的山谷':'在历史长卷上看《'+DB[scene.id].name+'》的前后'
     title.setAttribute('aria-label',title.title)
     stage.querySelector('small').textContent=f.caption
     stage.querySelector(':scope > .work-refs')?.remove()
     TextbookNotes.mount(stage,scene.id,{after:stage.querySelector('.silk-head')})
     marks.replaceChildren();trace.replaceChildren()
     for(const [i,[name,x,y,k,tag,action,note]] of f.points.entries()){
       const choice=document.createElement('button')
       choice.dataset.shan='seek:'+i;choice.textContent=name
       trace.append(choice)
       if(!action)continue
       const b=document.createElement('button')
       b.dataset.shan='detail:'+i;b.dataset.medium=action.split(':')[0]
       b.setAttribute('aria-label',tag);b.title=note
       b.innerHTML='<i></i><span>'+tag+'</span>';b.hidden=true;marks.append(b)
     }
   }
   // Copy only the two source rectangles at native resolution. A tap goes
   // back to the same physical column, using the normal history and gesture path.
   function foldLetters(f){
     const {width,height,parts}=f.duet
     duet=document.createElement('div')
     duet.className='silk-letters'
     for(const i of parts){
       const [title,x,y]=f.points[i],leaf=document.createElement('button')
       const piece=document.createElement('canvas')
       piece.width=width;piece.height=height
       piece.getContext('2d').drawImage(img,Math.round(img.naturalWidth*x)-width/2,
         Math.round(img.naturalHeight*y)-height/2+8,width,height,0,0,width,height)
       leaf.type='button'
       leaf.setAttribute('aria-label','回到“'+title+'”的原行')
       leaf.append(piece,title)
       leaf.onclick=()=>{trace.children[i].click();trace.children[i].focus({preventScroll:true})}
       duet.append(leaf)
     }
     const note=document.createElement('p')
     note.textContent='同一比例　·　看“之”的末笔伸向哪里'
     duet.append(note)
     el.append(duet)
   }
   function draw(){
     if(!scene||!img||!bounds)return
     const {W,H}=bounds,f=folios[scene.id]
     const open=!!page.reading,stacked=open&&W<=660&&H>530
     const inset=open&&!stacked?Math.min(.39*W,493):0
     const below=stacked?.5*H:0
     const width=W-inset
     const full=!!scene.full&&!open&&scene.reveal===1
     const scan=scans[scene.id]
     const ratio=scan?scan[0]/scan[1]:img.naturalWidth/img.naturalHeight
     const unroll=full&&!f.photo&&width/ratio<H*.42
     const floating=full&&!unroll
     const band=unroll?Math.min(.29*H,Math.max(49,width*.91/ratio+21)):0
     const height=H-below-band
     whole.textContent=full?'局部':'全幅'
     whole.setAttribute('aria-pressed',String(full))
     whole.hidden=open||scene.reveal<1
     strip.hidden=!unroll
     stage.classList.toggle('entire-painting',full)
     stage.classList.toggle('long-painting',unroll)
     el.classList.toggle('entire-painting',full)
     // Fit the same portion of a scroll or hanging work to the uncovered
     // side of the room. The stored centre stays in original-image units.
     const unit=Math.min(H,Math.max(.65*H,height*1.16))
     // Long paintings are composed by the shorter dimension of the opening.
     // On a tall phone retain a whole group of neighbouring figures. The
     // gallery mount can surround the paper instead of cropping its subject.
     let fit=ratio<1?clamp(width/(H*ratio*2.21),.62,1):
       ratio>3?clamp(width/height*1.22,.49,1):1
     if(ratio>3&&(width<height||f.keepGroup)){
       const [centre,,mag]=f.home
       if(f.extent)fit=Math.min(fit,.926*width/(ratio*unit*mag*(f.extent[1]-f.extent[0])))
       const cluster=f.points.map(([,x])=>Math.abs(x-centre)).filter(d=>d<.018)
       // Keep the two adjoining actions clear of a thumb and the edge
       // of the glass. Panning and magnification keep their linear scale.
       const radius=Math.max(0,...cluster)*ratio*unit*mag
       if(cluster.length>1&&radius>1)fit=Math.min(fit,.367*width/radius)
     }
     const h=floating?Math.min(width*.914/ratio,height*.766):unit*scene.zoom*fit,w=ratio*h
     const clampAxis=(v,free,span)=>clamp(v,Math.min(.5,free/(2*span)),Math.max(.5,1-free/(2*span)))
     if(!floating){
       scene.x=clampAxis(scene.x,width,w);scene.y=clampAxis(scene.y,height,h)
     }
     const left=inset+width/2-w*(floating?.5:scene.x),top=height/2-h*(floating?.5:scene.y)
     if(unroll){
       const extent=Math.min(width*.914,ratio*(band-12))
       if(!original.hasAttribute('src'))original.src=img.src
       original.style.aspectRatio=String(ratio)
       strip.style.width=extent+'px'
       strip.setAttribute('aria-valuenow',String(Math.round(scene.x*100)))
       aperture.style.left=(scene.x-.5*width/w)*100+'%'
       aperture.style.top=Math.max(0,scene.y-.5*height/h)*100+'%'
       aperture.style.width=Math.min(1,width/w)*100+'%'
       aperture.style.height=Math.min(1,height/h)*100+'%'
     }
     const backed=top>70&&!open&&!unroll
     el.classList.toggle('hung',backed)
     stage.classList.toggle('hung',backed)
     stage.classList.toggle('with-colophon',backed&&top>129&&scene.reveal===1)
     Object.assign(bounds,{w,h,left,top})
     img.style.width=w+'px';img.style.height=h+'px'
     img.style.transform='translate3d('+left+'px,'+top+'px,0)'
     // A high street in one part of a long scroll must not masquerade
     // as a reconstruction of every place along its length.
     const joined=f.duet&&scene.chosen===f.duet.index&&!open&&!full
     if(joined&&!duet)foldLetters(f)
     if(duet)duet.hidden=!joined
     stage.classList.toggle('ink-duet',!!joined)
     if(joined)stage.classList.remove('with-colophon')
     const beside=!joined&&(!f.inScene||!floating&&scene.x>=f.inScene[0]&&scene.x<=f.inScene[1])
     stage.querySelector('[data-shan="wipe"]').hidden=!beside
     if(!beside)scene.reveal=1
     const partial=scene.reveal<1
     stage.classList.toggle('compare',partial)
     stage.querySelector('[data-shan="wipe"]').textContent=partial?'合看':'对照'
     el.style.setProperty('--expose',scene.reveal*100+'%')
     stage.style.setProperty('--expose',scene.reveal*100+'%')
     const distances=f.points.map(([,x,y],i)=>i===f.duet?.index?Infinity:Math.hypot((x-scene.x)*w,(y-scene.y)*h*.39))
     // A short album leaf can be fully visible, so a selected figure need
     // not be the geometrical centre. Preserve it until a free gesture.
     const current=f.points[scene.chosen]?scene.chosen:distances.indexOf(Math.min(...distances))
     if(f.points[scene.chosen])distances[current]=-1
     for(const [i,b] of Array.from(trace.children).entries())b.setAttribute('aria-current',i===current?'location':'false')
     const used=[]
     for(const b of [...marks.children].sort((a,b)=>distances[a.dataset.shan.split(':')[1]]-distances[b.dataset.shan.split(':')[1]])){
       const point=f.points[b.dataset.shan.split(':')[1]]
       const [x,y]=markAt(point),[,,,,tag,action]=point
       const X=left+x*w,Y=top+y*h
       const missing=action.startsWith('read:')&&!DB[action.slice(5)]
       const hide=floating||open||partial||missing||X<21||X>W-21||Y<67||Y>H-band-78
       b.hidden=hide
       if(hide)continue
       // Human faces are above the hands. Grow the inscription below the
       // sounding object, off its edge when that would cover a listener.
       const up=Y>H*(action.startsWith('play:')||action==='beat:low'||scene.id==='banquet'&&action.startsWith('go:')?.7:.49)
       b.classList.toggle('slant',scene.id==='tingqin'&&action==='go:pine')
       b.classList.toggle('south',!up)
       const reach=tag.length*17+45
       const label=!used.length&&X>33&&X<W-33&&(up?Y-68:H-Y-77)>reach&&!used.some(x=>Math.abs(x-X)<(W<590?118:75))
       b.classList.toggle('quiet',!label)
       if(label)used.push(X)
       b.style.transform='translate3d('+X.toFixed(2)+'px,'+Y.toFixed(2)+'px,0)'
     }
   }
   function resize(W,H){bounds={W,H};draw()}
   function cancelLoad(){
     clearTimeout(delay);refine=null
     if(request){
       request.onload=request.onerror=null
       request.removeAttribute('src');request=null
     }
     arrival.remove();retry.onclick=null
   }
   function mount(next,from){
     const first=!img
     img=next;el.replaceChildren(img)
     draw()
     if(!first)return
     el.classList.add('open');stage.hidden=false
     if(!reduce&&from){
       const {x,y}=from,{W,H}=bounds
       el.animate([{clipPath:'circle(0px at '+x+'px '+y+'px)'},{clipPath:'circle('+Math.ceil(Math.hypot(W,H))+'px at '+x+'px '+y+'px)'}],
         {duration:940,easing:'cubic-bezier(.17,.58,.24,1)'})
     }
   }
   function load(from,proof=false){
     // A detached image per attempt also separates a late decode from a
     // second visit to the very same scan. Only mount the current attempt.
     const next=request=new Image(),f=folios[scene.id]
     next.className=proof?'silk-proof':'shan-image';next.draggable=false
     next.decoding='async'
     next.alt=f.caption+'《'+DB[scene.id].name+'》'
     function notice(failed,paused=false){
       retry.hidden=!failed&&!paused
       retry.textContent=paused?'查看高清':'重试'
       arrival.querySelector('[data-shan=leave]').hidden=!!img
       arrival.classList.toggle('refining',!!img)
       arrival.classList.toggle('failed',failed)
       arrival.classList.toggle('paused',paused)
       const what=img?'高清图':f.photo?'照片':f.duet?'摹本':'原作'
       message.textContent=paused?'预览':what+(failed?'未能载入':'载入中')
       if(!arrival.parentNode)holder.append(arrival)
     }
     function failed(){
       if(request!==next)return
       clearTimeout(delay);request=null
       next.onload=next.onerror=null
       if(proof)return load(from)
       notice(true)
     }
     if(img||arrival.parentNode)notice(false)
     else delay=setTimeout(()=>notice(false),230)
     retry.onclick=()=>{if(!request&&scene)load(from)}
     next.onerror=failed
     next.onload=async()=>{
       try{await next.decode?.()}catch{return failed()}
       if(request!==next)return
       if(!next.naturalWidth)return failed()
       next.onload=next.onerror=null;request=null
       cancelLoad()
       mount(next,from)
       if(proof){
         // A glance need not transfer the whole scroll. Seeking or zooming
         // starts it immediately. With Save-Data leave that choice explicit.
         refine=()=>{clearTimeout(delay);refine=null;load()}
         if(navigator.connection?.saveData){
           retry.onclick=refine;refine=null;notice(false,true)
         }else delay=setTimeout(refine,1100)
       }else if(scans[scene.id]&&typeof WeakRef==='function'){
         // A quick return can reuse the decoded image without pinning it.
         lastScan={id:scene.id,image:new WeakRef(next)}
       }
     }
     next.src=proof?'art/preview/'+scene.id+'.jpg':'art/'+scene.id+'.jpg'
   }
   function show(state,W,H,from){
     clearTimeout(expires);cancelAnimationFrame(anim)
     cancelLoad()
     for(const effect of el.getAnimations())effect.cancel()
     img=duet=null;el.replaceChildren();original.removeAttribute('src')
     const f=folios[state.id]
     // In upright framing, a very wide group would shrink the main
     // figures to the height of the handrail. Lead with the instrument
     // and leave the adjacent hosts a short horizontal pan away.
     if(W/H<1.11&&state.x===f.home[0]&&state.zoom===f.home[2]){
       const subject=f.points.find(p=>p[5]==='go:'+f.landscape)
       if(subject&&Math.abs(subject[1]-state.x)>.02&&Math.abs(subject[1]-state.x)<.05){
         state.x=subject[1];state.y=subject[2];state.zoom=subject[3]
       }
     }
     const chosen=f.points.findIndex(([,x,y,k],i)=>i!==f.duet?.index&&x===state.x&&y===state.y&&k===state.zoom)
     if(state.chosen==null&&chosen>=0)state.chosen=chosen
     stage.querySelector('[data-shan="leave"] span').textContent=state.book?'课本':'山河'
     scene=state;page.stamp='silk-'+scene.id;page.bookmarks={...state.bookmarks}
     bounds={W,H}
     el.hidden=false;el.classList.remove('open')
     holder.classList.add('reading')
     stage.hidden=true;labels()
     const saved=lastScan?.id===scene.id&&lastScan.image.deref()
     if(saved)return mount(saved,from)
     load(from,!!scans[scene.id]&&location.protocol!=='file:'&&typeof ShanFile==='undefined')
   }
   // Only the visible portion goes to the compositor. A full handscroll
   // must never be copied wholesale to a phone's GPU.
   function imprint(uv,density=1){
     if(!scene||!img||!bounds?.w||scene.reveal<1||!stage.isConnected)return
     const {left,top,w,h,W,H}=bounds
     const tile=document.createElement('canvas')
     const ratio=Math.min(1.65,density,Math.sqrt(2360000/(W*H)))
     tile.width=Math.round(W*ratio);tile.height=Math.round(H*ratio)
     const c=tile.getContext('2d',{alpha:false})
     c.scale(tile.width/W,tile.height/H)
     c.fillStyle='#624e35';c.fillRect(0,0,W,H)
     c.drawImage(img,left,top,w,h)
     const wash=c.createLinearGradient(0,0,0,H)
     wash.addColorStop(0,'#150e057d');wash.addColorStop(.16,'#150e0500')
     wash.addColorStop(.77,'#1f150900');wash.addColorStop(1,'#1f1509a6')
     c.fillStyle=wash;c.fillRect(0,0,W,H)
     const u=uv?(left+uv[0]*w)/W:.5,v=uv?(top+uv[1]*h)/H:.5
     return {tile,u:clamp(u,.06,.94),v:clamp(v,.1,.9)}
   }
   function hide(post=false){
     cancelLoad()
     duet=null
     if(post)el.hidden=true
     scene=null;page.reading='';page.body=null;page.paper.hidden=true;page.paper.replaceChildren()
     stage.classList.remove('reading-verse');stage.hidden=true
     cancelAnimationFrame(anim)
     for(const effect of el.getAnimations())effect.cancel()
     el.classList.remove('open');holder.classList.remove('reading')
     expires=setTimeout(()=>{
       if(scene)return
       el.hidden=true;img=null;el.replaceChildren();original.removeAttribute('src')
     },650)
   }
   function full(){
     if(!scene)return
     cancelAnimationFrame(anim)
     if(duet&&!duet.hidden)delete scene.chosen
     scene.full=!scene.full
     draw()
   }
   function approach(i){
     if(!scene)return
     refine?.()
     const pair=folios[scene.id].duet
     if(pair&&i===pair.index){
       cancelAnimationFrame(anim)
       scene.full=false
       if(scene.chosen===i)delete scene.chosen
       else scene.chosen=i
       draw()
       return
     }
     if(strip.hidden)scene.full=false
     scene.chosen=i
     const [,x,y,k]=folios[scene.id].points[i]
     const {x:u,y:v,zoom}=scene
     const start=performance.now()
     cancelAnimationFrame(anim)
     function shift(t){
       if(!scene)return
       const a=reduce?1:clamp((t-start)/Math.min(1720,620+1600*Math.abs(u-x)),0,1)
       const s=a*a*(3-2*a)
       scene.x=u+(x-u)*s;scene.y=v+(y-v)*s;scene.zoom=zoom+(k-zoom)*s
       draw()
       if(a<1)anim=requestAnimationFrame(shift)
       else if(!reduce)trail.settle()
     }
     shift(start)
   }
   function gesture(dx,dy,k=1,u=bounds.W/2,v=bounds.H/2){
     cancelAnimationFrame(anim)
     const {w,h,left,top}=bounds
     if(!scene||!w||!h)return
     refine?.()
     delete scene.chosen
     if(scene.full&&strip.hidden&&!page.reading){
       if(k<=1)return
       scene.full=false
       scene.x=clamp((u-left)/w,0,1);scene.y=clamp((v-top)/h,0,1)
       scene.zoom=1;draw();return
     }
     if(scene.zoom*k<.79&&!page.reading&&scene.reveal===1){scene.full=true;draw();return}
     const z=clamp(scene.zoom*k,.84,7.5),scale=z/scene.zoom
     scene.x+=((u-left)/w-scene.x)*(1-1/scale)-dx/w
     scene.y+=((v-top)/h-scene.y)*(1-1/scale)-dy/h
     scene.zoom=z;draw()
   }
   function hit(x,y){
     if(!scene||page.reading||scene.reveal<1||!bounds?.w||duet&&!duet.hidden)return -1
     const {w,h,left,top}=bounds
     const f=folios[scene.id]
     let best=clamp(h*.087,25,72),index=-1
     f.points.forEach((point,i)=>{
       if(!point[5])return
       const [u,v]=markAt(point)
       const d=Math.hypot(x-left-u*w,y-top-v*h)
       if(d<best){index=i;best=d}
     })
     return index
   }
   function snapshot(){
     return scene&&{...scene,bookmarks:{...page.bookmarks},reading:page.reading||'',mark:page.body&&ShanRead.bookmark(page.body)}
   }
   return {page,show,hide,imprint,draw,resize,full,approach,gesture,hit,snapshot,stop(){cancelAnimationFrame(anim)},
     destroy(){hide();clearTimeout(expires)}}
 }
 return {create,folios}
})()
