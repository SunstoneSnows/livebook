// The margin follows the selected phrase. It never interrupts reading.
// An independent address can point to another site, two simultaneous views,
// a coordinate on silk, or a detail in a locally held printed source.
window.ShanThreads=(()=>{
 'use strict'
 const leaves={
   craneTower:{title:'诗人看见哪座楼',by:'黄鹤楼 · 三幅影像',hint:'点照片放大，图下注明出处',items:[
     '唐人《黄鹤楼记》写“下临江流”。李白送友、崔颢望乡，眼前都有一片江水。那时的楼究竟怎样？',
     {photo:'he-tang',w:960,h:1108,caption:'今人制作的唐楼模型',credit:'Wuchernchau 摄于 2015 年',
       url:'https://commons.wikimedia.org/wiki/File:Yellow_Crane_Tower(Tang_Dynasty).jpg',
       license:'CC BY-SA 4.0',terms:'https://creativecommons.org/licenses/by-sa/4.0/'},
     '这件模型把主楼做成两层，外有回廊，上覆歇山顶。卷中楼影取意于它。模型是一种推想，楼的尺寸、色彩和周围街市也经过想象。',
     {photo:'he-1871',w:1595,h:1400,caption:'清代的黄鹤楼',credit:'John Thomson 摄于 1871 年',
       url:'https://commons.wikimedia.org/wiki/File:HuangHe_Tower2.jpg',license:'公有领域'},
     '顺着城墙望过去，楼顶的轮廓有什么不同？这张照片留下的是清代楼影，距离两位诗人写诗的年代已有千余年。',
     {photo:'he-today',w:960,h:1440,caption:'1985 年落成的黄鹤楼',credit:'Gary Todd 摄于 2010 年',
       url:'https://commons.wikimedia.org/wiki/File:Yellow_Crane_Tower,_Wuhan_(10160289433).jpg',
       license:'CC0 1.0',terms:'https://creativecommons.org/publicdomain/zero/1.0/'},
     '今天的黄鹤楼以清代同治年间的楼为蓝本，在蛇山另址重建。从底层往上数，能看见五重飞檐。',
     ['crane',0,[53,7.3,35,16.55],'《黄鹤楼》注释 · 旧址与今楼']
   ]},
   willow:{title:'柳下送别',by:'戴敦邦 · 中国画',items:[
     ['west',2,[23,4,58,59],'《送元二使安西》'],
     '柳条垂到两人中间。看看伸出去的手，你觉得他们正要分开，还是又挽留了一回？',
     ['sun',1,[8,23,81,41],'音乐课本中的《阳关三叠》'],
     '王维的诗传到后世，添入了新的唱词。卷中琴声由 Charlie Huang 于 2013 年录制，采用清代《琴学入门》1867 年谱本。'
   ]},
   bridgeMoon:{title:'钟声落在何处',by:'华三川 · 中国画',items:[
     ['maple',1,[10.4,16.1,38.2,42.5],'《唐人诗意图·枫桥夜泊》'],
     '江面上的小舟，岸上的屋檐。把目光从船移向岸边，想一想那声钟要穿过什么，才到船上。',
     ['maple',3,[43.9,35.4,46.6,9.4],'徐振民《枫桥夜泊》中的钟琴'],
     '徐振民用钟琴写庙宇的钟声。此处江面上的钟声由程序合成。'
   ]},
   pingtan:{title:'江上有人唱',by:'苏州弹词',items:[
     ['maple',2,[10,38.2,78,30.2],'徐丽仙等演出剧照与张继的诗'],
     '这页课本把诗句放在了弹词演员身旁。看她们手里的乐器，和夜宴画中人抱着的琵琶，有哪些相似的地方？',
     '照片记录了演出，未标明当时演唱的曲目。'
   ]},
   blank:{title:'留白处是江',by:'南宋 · 马远',items:[
     ['riverSnow',1,[11.4,17.3,82.1,28.8],'《寒江独钓图》　绢本水墨'],
     '先看船边的水纹，再把目光移远。画家用几笔交代了水，又把多大的江面留给了你？',
     ['riverSnow',4,[12.6,20.8,77.7,21.9],'课本中的唐诗与宋画'],
     '柳宗元写“独”，马远画出了孤舟。两件作品相隔数百年，卷中的舟与雪是据此想象的相遇。'
   ]},
   types:{title:'从字印到印张',by:'《梦溪笔谈》 · 胶泥活字',items:[
     ['huoban',2,[15,64,74,20],'历史课本里的泥活字版模型'],
     '朝上看字面时，哪一边是“山”字的第一笔？揭起纸来，刚才的左边到了哪里？',
     ['huoban',0,[11,24,81,14],'沈括笔下的制字和排板'],
     '案上演示的是排已经烧好的胶泥字、刷墨、覆纸、拂印和揭纸。字形改用简体。松脂熔固和拆板的前后，仍要回到原文里看。'
   ]},
   scoreSnow:{title:'雪落有声吗',by:'朱践耳 · 交响曲',items:[
     ['riverSnow',3,[9.3,41.6,83.2,51.7],'第十交响曲《江雪》　谱例'],
     '先看开头的慢板，再找弦乐声部标出的 pp。这个力度记号让演奏者奏得很轻。轻到怎样的程度，你还听得见雪？',
     ['riverSnow',2,[19.8,17.7,72.5,23.4],'柳宗元的诗与马远笔下的水纹'],
     '这里展示音乐课本中的谱例。江边的风声是现场合成的环境音。'
   ]},
   cliffs:{title:'诗里与图上的赤壁',by:'杜牧 · 黄州怀古',items:[
     '在黄州江边读“人道是”，先留意是谁在说。杜牧也借同名的赤壁，遥想三国往事。',
     ['duRed',0,[52.5,7,36.8,14.45],'语文课本《赤壁》注①'],
     '语文课本写明杜牧诗中的赤壁在今湖北黄冈，战地有不同说法。',
     ['duRed',1,[7.4,46.3,81.1,36.3],'历史课本《赤壁之战示意图》'],
     '历史课本在这一页采用嘉鱼一说。卷中所见是黄州的文学想象。'
   ]},
   tide:{title:'一线白',by:'钱塘江 · 秋潮',items:[
     ['haichao',2,[10.8,35.9,79.7,26],'南宋佚名《钱塘秋潮图》局部'],
     '看一看，画家把最亮的一线白留在了哪里？',
     ['haichao',4,[0,3.6,100,26.8],'沈达摄　《观潮》跨页照片右幅'],
     '柳永写“怒涛卷霜雪”，《观潮》写海宁盐官的潮。回到江堤，等一等白线慢慢升高。'
   ]},
   tideText:{title:'听见，再看见',by:'《观潮》 · 海宁盐官',items:[
     ['haichao',3,[6.9,62.3,83.3,21.1],'赵宗成、朱明元《观潮》　潮来之前'],
     ['haichao',4,[10.6,30.8,86.1,32.7],'潮头与余波'],
     '再到江堤上听一次，试试看，闭着眼睛能听出潮水离你多近吗？'
   ]}
 }
 // Mark only a connection which is actually available from this place.
 // The short title is printed in the margin, never appended to a poem.
 const ties={
   snowPeaks:['并看《江雪》','fold','cold','riverSnow','千山鸟飞绝，万径人踪灭'],
   bluePeak:['看画里的主峰','art','qianli','主峰'],
   lotusVoice:['并看荷间的采莲人','fold','lotusSong','lotusTune','乱入池中看不见，闻歌始觉有人来'],
   downriver:['随李白下峡','fold','skiff','whiteKing','两岸猿声啼不住，轻舟已过万重山'],
   ravine:['听郦道元笔下的回声','fold','tarn','sanxia','空谷传响，哀转久绝'],
   cliffsAbove:['看两岸连山','fold','kuimen','sanxia','自三峡七百里中，两岸连山，略无阙处'],
   willow:['画里的柳下送别','leaf'],
   liuyao:['看夜宴中的舞者','art','banquet','观舞'],
   dancers:['再看夜宴的舞者','art','banquet','观舞'],
   poemLute:['听南唐席间','site','salon'],
   onQin:['试一根琴弦','site','playQin'],
   onBells:['走近敲一口钟','site','metal'],
   waitBoat:['并看浔阳的留舟','fold','player','pipa','忽闻水上'],
   partBoat:['并看送别的孤帆','fold','send','tower','孤帆远影'],
   bridgeMoon:['画里找钟声','leaf'],
   craneTower:['看历代楼影','leaf'],
   pingtan:['看苏州弹词','leaf'],
   blank:['马远的水纹','leaf'],
   scoreSnow:['看《江雪》入乐','leaf'],
   types:['看泥活字版','leaf'],
   setType:['到印案上排字','site','press'],
   cliffs:['辨认两处赤壁','leaf'],
   tide:['宋人画秋潮','leaf'],
   tideText:['读《观潮》','leaf'],
   ripple:['到画舫看核舟','site','peach'],
   stone:['看元画里的子期','art','zhiyin','子期'],
   master:['看画上听琴人','art','tingqin','听者']
 }
 const margins={
   chile:{'天似穹庐，笼盖四野':'bluePeak','风吹草低见牛羊':'lotusVoice','*':'snowPeaks'},
   whiteKing:{'两岸猿声啼不住，轻舟已过万重山':'ravine','*':'cliffsAbove'},
   sanxia:{'*':'downriver'},
   west:{'劝君更尽':'willow'},
   pipa:{'轻拢慢捻':'liuyao','忽闻水上':'partBoat'},
   tower:{'孤帆远影':'waitBoat','*':'craneTower'},
   crane:{'*':'craneTower'},
   guanJu:{'窈窕淑女，琴瑟友之':'onQin','窈窕淑女，钟鼓乐之':'onBells'},
   qinPoem:{'*':'onQin'},boya:{'锺子期听之':'stone','*':'master'},
   niannu:{'*':'cliffs'},duRed:{'*':'cliffs'},
   red:{'苏子与客泛舟游于赤壁之下':'ripple'},
   maple:{'月落乌啼霜满天，江枫渔火对愁眠':'pingtan','*':'bridgeMoon'},
   riverSnow:{'千山鸟飞绝，万径人踪灭':'scoreSnow','孤舟蓑笠翁，独钓寒江雪':'setType','*':'blank'},
   huoban:{'每字为一印':'types','乃密布字印，满铁范为一板':'setType','*':'types'},
   haichao:{'*':'tide'}
 }
 function lookup(id){return Object.hasOwn(ties,id)?ties[id]:null}
 function button(key){
   const [title]=ties[key],el=document.createElement('button')
   el.className='shan-thread';el.dataset.shan='thread:'+key;el.textContent=title
   return el
 }
 function offer(p,other){
   if(!p.reading||!p.body)return
   const margin=margins[p.reading]
   if(!margin)return
   const chosen=p.body.querySelector('[data-cue][aria-current]')
   let key=margin[chosen?.dataset.cue]||margin['*']||''
   const target=lookup(key)
   if(other&&target?.[1]==='fold'&&other.chosen===target[2]&&(other.choice?.key||ShanRead.inscription(ShanPlaces.lookup[other.chosen])?.cue?.key)===target[4])key=''
   const proof=p.paper.querySelector('.shan-proof')
   if(!proof||key===proof.dataset.link)return
   proof.dataset.link=key
   proof.querySelector('.shan-thread')?.remove()
   const hint=proof.querySelector('span')
   if(hint)hint.hidden=!!key
   if(key)proof.prepend(button(key))
 }
 function insert(p,key,position=1){
   if(!p.works.querySelector('[data-shan="thread:'+key+'"]'))
     p.works.insertBefore(button(key),p.works.children[position]||null)
 }
 // The poem keeps its exact layout, selection, and scroll offset while
 // the reader examines the image. A single action uncovers it again.
 function close(p,focus=false){
   if(!p.leaf)return
   const {el,returnFocus}=p.leaf
   el.remove();p.leaf=null
   p.paper.inert=false;p.paper.style.visibility=''
   p.el.classList.toggle('reading-verse',!!p.reading)
   if(focus&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true})
 }
 function unfold(p,id){
   if(!Object.hasOwn(leaves,id))return
   close(p)
   const spec=leaves[id]
   const el=document.createElement('section')
   el.className='shan-scroll shan-leaf'
   el.innerHTML='<div class="shan-byline"><b>'+spec.title+'</b><small>'+spec.by+'</small><button data-shan="closeLeaf">'+icon('back',14)+'收起</button></div>'+
     '<div class="shan-fragments shan-evidence" role="region" tabindex="0" aria-label="'+spec.title+'"></div>'+
     '<div class="shan-proof"><span>'+(spec.hint||'轻触图文，翻到原页')+'</span><button data-shan="closeLeaf">'+(p.reading?'回到原文':'回到眼前')+'</button></div>'
   const body=el.children[1]
   for(const item of spec.items){
     if(typeof item==='string'){
       const para=document.createElement('p')
       para.textContent=item;body.append(para)
     }else if(item.photo)body.append(ShanWitness.photo(item))
     else body.append(ShanWitness.plate(...item))
   }
   p.leaf={id,el,body,returnFocus:document.activeElement}
   p.paper.style.visibility='hidden';p.paper.inert=true
   p.el.classList.add('reading-verse')
   p.el.append(el)
   body.focus({preventScroll:true})
 }
 return {offer,leaves,lookup,insert,button,close,unfold}
})()
