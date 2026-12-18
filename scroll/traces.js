'use strict';
// Each appearance can place a different date and a different local view on the same record.
const nights=[
 ['一夜千年','唐人听见的声音，怎样被后世画家看见？',[
 ['pipa','唐 · 816 年','白居易的诗序','送客、移船、听曲、交谈。诗人用文字记下了先后。江上两个人究竟隔了多远，诗中没有数字。'],
 ['xunyang','明代','后人画唐人','在《浔阳送别图》中，画家用一段江水和两只船重新安放人物。画能帮助想象那一晚，也保留了画家自己的时代。',[.494,.739,1.48]],
 ['bower','今日 · 意境演绎','两船之间','以“移船相近”为线索，让观察位置和声音的远近相连。船、月光与人物形象属于今天的艺术想象。'],
 ['lute','2023 年录音','声音的质地','把听到的起音、衰减和连缀，与“大珠小珠落玉盘”放在一起。这里只能辨听当代音色，无法复原诗中的两支曲子。']]],
 ['一曲六幺','一处曲名，跨过唐诗、南唐夜宴与宋人摹本。',[
 ['pipa','唐 · 816 年','诗里留下曲名','“轻拢慢捻抹复挑，初为《霓裳》后《六幺》。”名字前面是手指的动作。',null,'六幺'],
 ['banquet','五代 · 南唐','画中人的夜宴','故宫将第二段的舞者解作王屋山，舞作《六幺舞》。顺着她的身姿，找到一旁起身击鼓的韩熙载。画面无法给出当夜的节拍。',[.666,.51,1.01]],
 ['banquet','宋代','留下来的摹本','同一卷，换到作品流传的时间。今天看到的是故宫藏宋摹本。展开全卷，找一找韩熙载在不同段落中如何反复出现。','full']]],
 ['阳关以西','诗里还在劝酒，琴声已走过千年。',[
 ['silk','西汉','关隘以西','课本将阳关、玉门关以西放在汉人理解的西域范围里。汉使经过的地方，后来也成了唐诗的远方。'],
 ['west','唐代','渭城的送别','和友人说话的地方在渭城，话里却出现了遥远的阳关。一起读“客舍青青柳色新”和“西出阳关无故人”。'],
 ['sun','清 · 1867 年谱','《琴学入门》','琴歌在后世有多种传谱。这里登记的是演奏者注明使用的谱本年代，听到的声音来自下一处的现代录音。'],
 ['sun','2013 年','一段古琴实录','Charlie Huang 在伯明翰录下自己的演奏。诗、谱本与演奏各有年代。听同一旋律如何延续、回转或停顿。']]],
 ['谁在听琴','弹琴的人与听琴的人，相隔多远？',[
 ['boya','战国末文献','文字里的知音','《吕氏春秋·本味》让锺子期用两句话说出他听见的形象。传说的情节与文献成书的时间要分开看。'],
 ['bamboo','唐代','独坐幽篁里','竹林里只有一个人。王维写“人不知”，末句却写来相照的月。'],
 ['tingqin','北宋','听者的姿态','松下有操琴者、听者、侍童。画面可与知音故事比较，图中人物并未被认定为伯牙和锺子期。',[.5,.663,.93]],
 ['stream','2006 年录音','后世的《流水》','川派演奏，依据 1876 年《天闻阁琴谱》。文献里的流水意象与后世琴曲的不同演奏可以分别追寻。']]],
 ['一江两岸','沿着同一条富春江，看看文字和笔墨各留下了什么。',[
 ['letter','南朝梁','船上的视线','吴均先交代“从流飘荡”，才说水色和山势。水清到什么程度？他写的是人从船上能看见的东西。'],
 ['qianli','北宋 · 对照','青绿山水','这卷山水没有被认定为同一地。先看山水之间的青绿层次，再切换明暗，观察山形如何从水面升起。',[.398,.5,1.03]],
 ['fuchun','元 · 1350 年题识','富春山水入画','同是富春江，画家的长卷让人不必沿一只船的视线往前走。把江边的树和远山并在眼前，看深浅怎样拉开距离。',[.78,.5,1.05]]]],
 ['汴水通城','江都在一张交通图上，也在一首送别诗里。',[
 ['canal','隋 · 605 年起','南北水路','在历史教材的示意图上找出长江与运河相接的地方。这里靠近江都，也就是今天的扬州。'],
 ['tower','唐代','顺江去扬州','孟浩然从黄鹤楼往广陵去。七个字里，李白留下了季节、方向和目的地。'],
 ['qingming','北宋','汴河的漕船','在北宋东京的桥下，桅杆、船工、看客挤在一起。从原画看水运如何穿过一座城市。',[.512,.42,1.37]]]],
 ['重游赤壁','同一片江岸，两次夜游，后来又被画进手卷、刻入桃核。',[
 ['niannu','北宋 · 黄州','词中三国','“人道是”留下想象的余地。沿着这个地名，词人从眼前江水回望三国。'],
 ['red','1082 年七月','前赋','清风、水波、箫声、主客的问答。先听声音怎样改变船上人的心境。'],
 ['chibi','同年十月的故事','后赋入画','这一次“水落石出”，一只鹤横过江面。画家将不同片刻放进一卷，鹤和船只隔了几笔水纹。',[.319,.475,1.06]],
 ['nut','明代','窗里与窗外','魏学洢写到核舟两边的窗，一边是“清风徐来”，另一边是“山高月小”。两次泛舟在一枚果核上相遇。']]],
 ['同舟有谁','诗人说“客不发”，张岱说“独往”。谁还在船上？',[
 ['pipa','唐 · 白居易','江头送客','“主人忘归客不发”，谁本来要走？是什么让他停下？',null,'主人忘归客不发'],
 ['bower','浔阳江上','江上的听者','把视点移近另一只船，听声音如何越过水面。诗里说“东船西舫悄无言”，弹奏的那个人有多少听众？'],
 ['snow','明末清初 · 张岱','一个人去看雪','先读“独往”，再往下找，谁说了这篇文章的最后一句话？回到开头，“独”还有哪些读法？',null,'独往湖心亭看雪'],
 ['lake','西湖舟中','回身见舟子','从舟中转身，迎面是一直摇橹的人。把“莫说相公痴”换成张岱自己说，再读一遍，语气有什么不同？',null,null,{bank:2,glance:1}]]]
]
function atStop(step){
 const [id,,,,focus,anchor,view]=step
 let state={...view}
 if(focus==='full')state={x:.5,y:.5,zoom:1,full:true,trace:false}
 else if(focus)state={x:focus[0],y:focus[1],zoom:focus[2]}
 if(anchor)state.anchor=anchor
 return {type:'object',id,state}
}
function openWork(id){
 const start=route.id,work={type:'object',id}
 if(overlay==='find'&&DB[id]?.kind==='文'&&aux.q?.trim()){
   const text=POEMS[id]||DB[id].text
   const phrase=aux.q.trim().split(/\s+/).sort((a,b)=>b.length-a.length).find(q=>text.includes(q))
   if(phrase)work.state={anchor:phrase}
 }
 if((id==='bower'||id==='lake'||overlay==='find'&&route.type==='shan')&&ShanAddress.open(id,work.state))return
 if(id==='banquet'&&start==='pipa')return visit(atStop(nights[1][2][1]))
 if(id==='pipa'&&start==='banquet')work.state={anchor:'六幺'}
 if(id==='qingming'&&start==='qianli')work.state={x:.508,y:.36,zoom:1.08}
 if(id==='qianli'&&start==='qingming')work.state={x:.724,y:.73,zoom:1.46}
 visit(work)
}
function traceOf(id){
 const index=nights.findIndex(path=>path[2].some(stop=>stop[0]===id))
 if(index<0){if(route.id===id)return side('links');return openWork(id)}
 show('network',{index,step:nights[index][2].findIndex(stop=>stop[0]===id)})
}
function network(body){
 const idx=aux.index||0,[title,text,stops]=nights[idx],si=aux.step||0
 const [id,when,label,info]=stops[si],o=DB[id]
 let previous=stops[si===0?1:si-1],pairable=previous&&o.kind!=='境'&&DB[previous[0]].kind!=='境'
 const imageFor=id=>relationImage(DB[id])
 const flat=stops.map(([id,when,label,,focus],n)=>{
   const x=Array.isArray(focus)?focus[0]:.5
   return '<button class="where '+(si===n?'active':'')+'" data-index="'+n+'" aria-pressed="'+(si===n)+'"><span>'+when+'</span><div class="roundel" style="--img:url('+imageFor(id)+');--x:'+x*100+'%">'+LessonShelf.badge({key:id,id})+'</div><b>'+label+'</b></button>'
 }).join('')
 body.innerHTML='<div class="threadtabs">'+nights.map(([n],i)=>btn('net:'+i,null,n,idx===i?'chosen':'')).join('')+'</div><div class="riverflow"><h3>'+text+'</h3><div class="trail">'+flat+'</div></div>'+
 '<div class="flyleaf"><div><small>'+when+'　·　'+o.tag+'</small><h2>'+o.name+'</h2><p>'+info+'</p></div><div class="look">'+btn('follow','right','进入此处','solid')+btn('voyage','boat','乘舟循迹','quiet followstream')+(pairable?btn('two','compare','与'+(si===0?'后一':'前一')+'处并置','quiet'):'')+'</div></div>'
 const tabs=body.firstChild,selected=tabs.children[idx]
 tabs.scrollLeft=selected.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-selected.offsetWidth)/2
 tabs.onclick=e=>{const k=e.target.closest('button')?.dataset.do;if(k){aux.index=+k.split(':')[1];aux.step=0;network(body)}}
 body.querySelector('.trail').onclick=e=>{const k=e.target.closest('button')?.dataset.index;if(k!==undefined){aux.step=+k;network(body)}}
 body.querySelector('[data-do=follow]').onclick=()=>visit(atStop(stops[si]))
 if(pairable)body.querySelector('[data-do=two]').onclick=()=>pair([atStop(previous),atStop(stops[si])])
}
