// A cue is a place one may look towards. Reading and scrolling have no
// camera side effects. Only the reader's explicit choice leaves this module.
window.ShanRead=(()=>{
 'use strict'
 const {lookup}=ShanPlaces
 // Locate words in the same edition used in the study. A single location
 // may be mentioned more than once, including different moments in one song.
 const links={
   boya:[['伯牙鼓琴','boPlayer'],['锺子期听之','ziListener'],['方鼓琴而志在太山','boPlayer'],['汤汤乎若流水','qinRock']],
   west:[['渭城朝雨','innRain'],['劝君更尽','farewell']],
   tower:[['故人西辞','he'],['孤帆远影','send']],
   pipa:[
     ['浔阳江头','guest'],['忽闻水上','player'],['移船相近','guest'],
     ['千呼万唤','player'],['转轴拨弦','player'],['弦弦掩抑','guest'],
     ['低眉信手','player'],['轻拢慢捻','player'],['大弦嘈嘈','player'],
     ['嘈嘈切切','player'],['别有幽愁','player',true],
     ['东船西舫','autumn',true],['同是天涯','poet'],['座中泣下','poet']
   ],
   lanting:[['崇山峻岭，茂林修竹','orchid'],['清流激湍，映带左右','orchid'],['引以为流觞曲水','cupBend'],['一觞一咏，亦足以畅叙幽情','cupBend'],['仰观宇宙之大','orchid'],['俯察品类之盛','cupBend']],
   tao:[['武陵人捕鱼为业','nets'],['忽逢桃花林','spring'],['土地平旷，屋舍俨然','field'],['阡陌交通，鸡犬相闻','spring'],['便要还家，设酒杀鸡作食','wine'],['既出，得其船','spring'],['寻向所志，遂迷','spring']],
   farm:[['开荒南野','field'],['暧暧远人','spring']],
   snow:[['独往湖心亭看雪','snowfall'],['天与云与山与水，上下一白','snowfall'],['长堤一痕、湖心亭一点','snowfall'],['到亭上','fire'],['两人铺毡对坐','fire'],['湖中焉得更有此人','fire']],
   jiangnan:[['江南可采莲','lotus'],['鱼戏莲叶间','lotusSong'],['鱼戏莲叶东','fish']],
   fall:[['枯藤老树昏鸦，小桥流水人家','inn'],['古道西风瘦马','horse'],['夕阳西下，断肠人在天涯','inn']],
   red:[
     ['苏子与客泛舟游于赤壁之下','redBoat'],['清风徐来，水波不兴','cliff'],['举酒属客','redBoat'],
     ['月出于东山之上','cliff'],['白露横江，水光接天','cliff'],
     ['扣舷而歌之','redBoat'],['客有吹洞箫者，倚歌而和之','redBoat'],
     ['苏子愀然，正襟危坐','redBoat'],['客亦知夫水与月乎','redBoat'],['惟江上之清风，与山间之明月','cliff'],['耳得之而为声，目遇之而成色','cliff']
   ],
   niannu:[['大江东去','cliff'],['江山如画，一时多少豪杰','redBank'],['一尊还酹江月','cliff']],
   letter:[['风烟俱净，天山共色','fu'],['从流飘荡，任意东西','fuBoat'],['水皆缥碧，千丈见底','fuFish'],['游鱼细石，直视无碍','fuFish'],['夹岸高山，皆生寒树','fu'],['好鸟相鸣，嘤嘤成韵','fu'],['横柯上蔽，在昼犹昏','fuHut'],['疏条交映，有时见日','fuWindow']],
   jianjia:[['蒹葭苍苍','reeds'],['所谓伊人，在水一方','reeds'],['溯洄从之，道阻且长','reedPath'],['溯游从之，宛在水中央','reedIsle']],
   moon:[
     ['春江潮水','moon'],['江流宛转','moon'],['江畔何人','moon'],['谁家今夜','moonSkiff'],
     ['可怜楼上','moonRoom'],['玉户帘中','moonRoom'],['此时相望','moonRoom'],['昨夜闲潭','moonSkiff'],
     ['江水流春','moon'],['斜月沉沉','moon'],['不知乘月','moon']
   ],
   nut:[['大苏泛赤壁','redBoat'],...Object.keys(ShanHold.cue).map(key=>[key,'peach'])]
 }
 const metrical=new Set(['chile','frontier','sea','west','tower','pipa','farm','jiangnan','jianjia','moon'])
 for(const item of Object.values(ShanPlaces.readings)){
   if(item.cues?.length)links[item.id]=item.cues
 }
 const cues={}
 for(const [id,points] of Object.entries(links)){
   const text=POEMS[id]||DB[id].text
   const rows=text.split('\n')
   cues[id]=points.map(([key,place,hush=false])=>{
     const words=metrical.has(id)?rows.find(r=>r.startsWith(key)):key
     if(!words||!text.includes(words)||!lookup[place])throw Error('诗文与位置不符 '+id+' '+key)
     const lines=words.split(/[，。！？]/).filter(Boolean)
     return {id,key,words,lines,place,hush}
   })
 }
 function inscription(spot,choice){
   if(!spot)return null
   const selected=choice?.place===spot.id&&(spot.works.includes(choice.id)||choice.id==='nut'&&spot.id==='redBoat')?choice:null
   const id=selected?.id||spot.works.find(w=>DB[w].kind==='文')
   if(!id)return null
   if(!selected&&!spot.verse)return null
   const lines=spot.verse?.slice(0,-1)||[]
   // A couplet may use two close looks at the same bank. In that case
   // the inscription belongs to the first look, not an unrelated scene.
   const cue=selected||cues[id]?.find(c=>c.lines.join('').includes(lines.join('')))||
     cues[id]?.find((c,i,all)=>lines.length>1&&lines.every((line,j)=>{
       const look=all[i+j]
       return look?.place===spot.id&&look.words===line
     }))
   // Keep a complete source title, including the division in 《诗经·秦风》.
   const tag=DB[id].tag
   const author=tag.startsWith('《')&&tag.endsWith('》')?tag:
     !selected?spot.verse.at(-1):id==='boya'?'吕氏春秋':
     ShanPlaces.readings[id]?.author||tag.split(' · ').at(-1)
   return {id,lines:selected?.lines||lines,author,cue}
 }
 // Measure from the text itself. A saved pixel offset is exact on reopening
 // at the same size. The paragraph and fractional position survive reflow.
 function bookmark(body){
   const place=TextbookNotes.readingMark(body)
   if(place)return place
   const y=body.scrollTop,h=body.clientHeight,mid=y+h*.43
   const rows=Array.from(body.children)
   const row=rows.findLastIndex(r=>r.offsetTop<=mid)
   const item=rows[Math.max(0,row)]
   const aperture=body.querySelector('.shan-aperture')
   return {y,h,w:body.clientWidth,...(aperture?{open:aperture.getAttribute('aria-expanded')==='true'}:{}),
     ...(body.dataset?.farmLeaf?{farmLeaf:body.dataset.farmLeaf}:{}),
     ...(body.dataset?.energyYear?{energyYear:Number(body.dataset.energyYear)}:{}),
     row:Math.max(0,row),fraction:(mid-item.offsetTop)/Math.max(1,item.offsetHeight),end:y>0&&y+h>=body.scrollHeight-1}
 }
 function restore(body,mark){
   if(mark.passage){
     const item=Array.from(body.children).find(r=>r.dataset.passage===mark.passage)
     if(item)body.scrollTop=item.offsetTop-24
     return
   }
   if(mark.h===body.clientHeight&&mark.w===body.clientWidth){body.scrollTop=mark.y;return}
   const item=body.children[mark.row]
   body.scrollTop=mark.end?body.scrollHeight:!mark.y||!item?0:item.offsetTop+mark.fraction*item.offsetHeight-body.clientHeight*.43
 }
 // Reflow only as far as needed to keep a deliberately carried line
 // in sight. The user may have been reading a different stanza above it.
 function expose(body,button){
   if(!button||!body?.contains(button))return
   const line=button.getBoundingClientRect(),area=body.getBoundingClientRect()
   const inset=Math.min(17,Math.max(0,(area.height-line.height)*.32))
   const top=line.top-area.top-inset,bottom=line.bottom-area.bottom+inset
   if(top<0)body.scrollTop+=top
   else if(bottom>0)body.scrollTop+=bottom
 }
 function select(body,cue){
   let target=null
   for(const b of body.querySelectorAll('[data-cue]')){
     if(b.dataset.cue===cue?.key){target=b;b.setAttribute('aria-current','location')}
     else b.removeAttribute('aria-current')
   }
   return target
 }
 // Tuck the outer side bearings of the book-title marks into a line of
 // regulated width, without changing the characters copied from the poem.
 function write(el,words,compact){
   if(!compact||!words.includes('《')){el.append(words);return}
   el.classList.add('song-titles')
   for(const word of words.split(/([《》])/u)){
     if(word==='《'||word==='》'){
       const mark=document.createElement('span')
       mark.className=word==='《'?'open-title':'close-title'
       mark.textContent=word;el.append(mark)
     }else el.append(word)
   }
 }
 // In the school edition 并序 is a smaller annotation to the title.
 function title(id){return id==='harbourLights'?'璀璨的明珠':id==='pipa'?'琵琶行':id==='nanStar'?'南仁东星':DB[id].name}
 function mount(el,id,cue,mark){
   const rec=DB[id],text=POEMS[id]||rec.text
   el.hidden=false
   el.dataset.work=id
   el.innerHTML='<div class="shan-byline"><b>'+title(id)+(id==='pipa'?'<em>并序</em>':'')+'</b><small>'+rec.tag+'</small><button data-shan="closeText" aria-label="收起诗文">'+icon('back',15)+'收起</button></div>'+
    '<div class="shan-fragments" tabindex="0" role="region" aria-label="'+rec.name+'全文"></div>'+
    '<div class="shan-proof"><span>'+(cues[id]?'点句入景<span class="draw-aside"> · 横拖并看</span>':'')+'</span><button data-shan="study:'+id+'">原文与出处</button></div>'
   TextbookNotes.mount(el,id,{after:el.querySelector('.shan-byline')})
   const body=el.querySelector('.shan-fragments')
   for(const paragraph of text.split('\n')){
     const section=document.createElement('p')
     let start=0
     for(const point of cues[id]||[]){
       const index=paragraph.indexOf(point.words,start)
       if(index<0)continue
       section.append(paragraph.slice(start,index))
       // Native buttons are atomic inline boxes in Blink and WebKit.
       // A cue inside prose must share line breaking with the surrounding
       // characters, or a full stop can be pushed onto a line by itself.
       const inProse=point.words!==paragraph
       const line=document.createElement(inProse?'span':'button')
       if(inProse){
         line.setAttribute('role','button')
         line.tabIndex=0
         line.addEventListener('keydown',e=>{
           if(!['Enter',' '].includes(e.key))return
           e.preventDefault();e.stopPropagation()
           if(!e.repeat)line.dispatchEvent(new MouseEvent('click',{bubbles:true,shiftKey:e.shiftKey}))
         })
       }
       line.dataset.shan='look:'+point.place
       line.dataset.cue=point.key
       line.setAttribute('aria-description','望向'+lookup[point.place].name+'。横拖或按住 Shift 点按，留在原处并看。')
       if(index>0)line.classList.add('inline-key')
       write(line,point.words,id==='pipa')
       section.append(line)
       start=index+point.words.length
     }
     write(section,paragraph.slice(start),id==='pipa'&&body.childElementCount>0)
     body.append(section)
   }
   const target=select(body,cue)
   if(mark)restore(body,mark)
   else if(target){
     const r=target.getBoundingClientRect(),area=body.getBoundingClientRect()
     body.scrollTop=r.top+r.height*.5-area.top-area.height*.43
   }
   return body
 }
 return {title,mount,bookmark,restore,expose,select,inscription,cues}
})()
