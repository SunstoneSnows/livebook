// Fold the traces of farming into the existing witnesses. All drawings are
// original explanatory diagrams. Coordinates here are NOT excavation data.
window.ShanFirstFarms=(()=>{
 'use strict'
 const ink='#eed7ac', earth='#c18559', light='#ffca7b', reed='#93c4bf', dark='#16272a'
 const range=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('')
 const path=(d,fill='none',stroke=ink,width=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
 const tag=(x,y,text,tone=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+tone+'">'+text+'</text>'
 const layer=(name,content)=>'<g class="ff-'+name+'">'+content+'</g>'
 const at=(pose,content)=>'<g transform="'+pose+'">'+content+'</g>'
 const dash=d=>'<path d="'+d+'" fill="none" stroke="'+reed+'" stroke-dasharray="3 4" stroke-opacity=".84"/>'
 // The soil line is shared, not a shared date or an actual horizon.
 function houses(){
   let thatch=path('M25 60Q54 30 68 8Q100 35 130 60Q82 65 25 60Z','#916238')
   thatch+=range(30,i=>path('M'+(67+i*.14)+' '+(9+(i%4))+' L'+(27+3.47*i)+' '+(59+Math.sin(i*.31)*2+i%3),'none',i%3?'#ce975a':'#f6d087',i%2?1.1:.65))
   thatch+=path('M42 62v16h34v-7q0-10 11-9q9 1 8 16h17V62','#70422d')
   thatch+=path('M194 45l17-31h79l19 31z','#9e6937')
   thatch+=range(35,i=>path('M'+(212+i*2.24)+' '+(15+i%3)+'l'+(i-17)+' '+(29+i%2),'none',i%3?'#d19a5d':'#f6d087',i%2?1.2:.72))
   thatch+=path('M203 45v12h92V45M214 45v10m13 0V45m13 0v10m13 0V46m13 0v10m14 0V45','#7d5031')
   let piers=range(5,i=>at('translate('+(205+i*22)+',58)',path('M0 0v30l3 3V0Z','#b6774b')))
   piers+=path('M204 77l24-18 22 18 22-18 22 18')+path('M202 56h96v3h-96Z','#c19368')
   piers+=path('M201 58l-20 21m27-21-19 21m9-17h6m-10 4h7m-11 4h7m-12 5h7')
   const cut=path('M4 79h38l9 19h54l8-19h42v22H4M168 79h152v22H168','#91593c57','none')
     +path('M4 79h38l9 19h54l8-19h42M168 79h152','none',earth,1.7)
     +range(37,i=>at('translate('+(5+i*8.4)+' '+(83+(i*11)%16)+')',i>=5&&i<=12?'':path('M0 0l4 -2','none','#dda36599',1.2)))
   return cut+piers+path('M47 102V59m58 43V59m-51 43v-4m44 4v-4')+layer('outer',thatch)
     +layer('inner',dash('M11 79H315')+path('M50 97h55M204 57h91','none',light,3)
       +path('M129 81v14m-3-4 3 4 3-4M307 76V60m-3 4 3-4 3 4','none',light,1.6)
       +tag(77,45,'半地穴式',light)+tag(249,36,'干栏式',light))
     +tag(78,119,'西安半坡')+tag(251,119,'余姚河姆渡')
 }
 function grains(){
   const rice=path('M-23 3Q-4-18 22-2Q2 14-23 3Z','#463834','#ecc191',1.3)+path('M-18 3Q4-2 17-2M-7-4Q4-7 12-4','none','#b67949')
   const millet=path('M-9 -3Q-7-11-1-10Q10-10 10 1Q8 11-3 10Q-12 9-9-3Z','#584037','#edbd83',1.25)+path('M1 7Q-7-1-3-6Q-1-5 1-1','none','#d4955a',1.1)
   const front=range(9,i=>at('translate('+(31+(i%3)*47)+' '+(23+Math.floor(i/3)*28)+') rotate('+(i*137%66-33)+') scale(.88)',rice))
      +range(12,i=>at('translate('+(200+(i%4)*30)+' '+(23+Math.floor(i/4)*28)+') rotate('+(i*137%130)+')',millet))
   // Both crops are identified by the field reports, not guessed from silhouettes.
   return layer('outer',front)+layer('inner',tag(78,53,'水稻',light)+tag(245,53,'粟、黍',light))
      +tag(78,117,'浙江桥头')+tag(245,117,'北京东胡林')
 }
 function bones(){
   // Approximate longitudinal positions after the existing M282:20 model.
   const x=mm=>17+mm*(132/227)
   const tube=path('M17 38Q25 31 37 35Q112 48 149 51L147 62Q62 53 32 50Q15 51 17 38Z','#c29c72')
      +path('M18 40Q23 36 31 40M23 47Q82 49 142 60','none','#f7dca6')
      +[48.8,53.2,69.1,84.5,103.1,119.7,137,156.5].map(mm=>
           '<circle cx="'+x(mm)+'" cy="'+(40+mm*.072)+'" r="'+(mm===53.2?.57:1.65)+'" fill="'+dark+'"/>').join('')
   const spade=path('M235 5h15q-1 34 9 48l18 35q-27-4-40 2t-30 1l19-42 2-25Z','#ba7647')
      +path('M228 9l24 3m-24 1 23 3m-20 1 19 3m-22 2 22 4m-22 1 22 3m-23 1 22 3m-22 2 22 3m-24 2 28 4M239 47Q242 71 245 86M223 68l5 14','none','#ffe0a9',1.4)
   return tube+spade+layer('inner',dash('M57 42V18H83M262 83l32-24v-9')+tag(102,21,'音孔',light)+tag(291,42,'刃缘',light))
     +tag(82,117,'贾湖')+tag(242,117,'河姆渡')
 }
 function fish(x,y,scale=1){
   return at('translate('+x+','+y+') scale('+scale+')',path('M-24 1Q-9-18 14 0L26-9 25 9 14 0Q-5 18-24 1ZM-3-8l6-4 2 9M-3 8l4 4 5-9','#221f1c','none')
      +path('M-11-7Q-5 0-11 7M-2-6l-3 10M5-4L2 4','none','#c8865d')
      +'<circle cx="-16" cy="0" r="1.9" fill="#e6a374"/>')
 }
 function pottery(){
   const bowl=path('M68 29Q84 81 131 93Q164 101 193 93Q240 80 256 29Z','#974e36')
     +path('M73 43Q165 60 251 43M78 50Q165 67 246 50M110 83Q166 98 215 83','none','#48302b',2)
     +'<ellipse cx="162" cy="29" rx="94" ry="20" fill="#b56c40" stroke="#e1ac77" stroke-width="3"/><ellipse cx="162" cy="31" rx="66" ry="12" fill="#8d4b34"/>'
     +fish(162,70,1.13)+fish(113,63,.68)+fish(211,63,.68)
   const band=path('M8 36h308v38H8Z','#c47e4e','#e9b47f')
     +path('M9 40H315M9 70H315','none','#2a1d16',2)
     +range(5,i=>fish(40+61*i,55,.91))+'<g class="ff-cut"><rect x="70" y="15" width="61" height="76" fill="#ffdc9a26"/>'+dash('M70 15v76M131 15v76')+'</g>'
   return layer('before',bowl)+layer('inner',band)+tag(162,117,'原创鱼纹练习')
 }
 function graves(){
   const pots=range(14,i=>at('translate('+(24+i%5*25+(i>9?10:0))+' '+(17+Math.floor(i/5)*27)+') scale('+(i%3===2?.81:1)+')',path('M-5 0Q0-2 5 0L4 4Q14 8 6 18H-6Q-14 8-4 4Z',i%4?'#a96946':'#947a57')+path('M-6 0h12M-7 9h14')))
   return path('M9 7H153V99H9ZM172 7H315V99H172Z','#86563822','#dba67988')
      +layer('outer',pots)+layer('inner',tag(81,56,'成套器物',light)+tag(244,56,'未见随葬品',light))
      +tag(162,119,'同一墓地 · 数量示意')
 }
 function spread(){
   const rows=[['淮河上游',9000,7500,'贾湖'],['黄河中游',7000,5000,'仰韶'],['黄河下游等',5900,4400,'大汶口']]
   const pos=n=>81+(9200-n)*.036
   return tag(42,18,'距今约')+[9000,7000,5000].map(n=>tag(pos(n),18,n+'年')).join('')
     +rows.map(([region,start,end,name],i)=>{
       const y=29+i*33
       return tag(42,y+13,region)+path('M'+pos(start)+' '+(y+8)+'H'+pos(end),'none',i===1?earth:reed,10)
       +tag(297,y+13,name)
     }).join('')
     +layer('inner',dash('M'+pos(5900)+' 25v99M'+pos(5000)+' 25v99')+at('translate('+pos(5900)+' 52)','<rect width="32.4" height="71" fill="#ffcf823b"/>'))
 }
 const studies={
   grain:{name:'谷粒',draw:grains,alt:'两处遗址的炭化谷粒，左长右圆，已分别放大',turn:['辨认谷种','隐去谷名'],evidence:'谷粒示意 · 分别放大',
    ask:'两处放大的炭化谷粒，形状哪里不同？',
    see:'桥头出土炭化稻粒，东胡林出土炭化粟粒和黍粒。认定人工栽培，还要结合植物形态、出土环境等证据。',
    note:'距今约两万年，先民开始管理一些野生植物。约一万年前，我国南北已有栽培作物。我国是稻、粟和黍的重要起源地。',
    more:'从采集到生产食物，农业促进了定居，为文明发展打下基础。人们饲养家畜、磨制石器，用陶器储粮、烧煮。在江西仙人洞发现的陶片已约有两万年历史。单凭有火、有陶，能判定当时已种粮吗？',
    links:[[4,'炭化谷粒 · 9 页'],[5,'陶与聚落 · 10 页']]},
   houses:{name:'屋基',draw:houses,alt:'半坡与河姆渡两种房屋的剖面，地面以同一高度为参照',turn:['剖开两座屋','合上屋顶'],evidence:'两地屋式 · 剖面示意',
    ask:'在屋外画一条地面线。屋里人脚下，哪里高，哪里低？',
    see:'半坡的半地穴式房屋向下挖，利于保温。河姆渡的干栏式房屋靠木桩把地板托高，便于通风避潮。环境能解释一部分差异。',
    note:'约六千年前，黄河流域的半坡人种粟、黍，养猪、狗，也捕鱼和采集。陶纺轮和骨针留下纺线、制衣的线索。',
    more:'约七千年前，长江下游的河姆渡人种稻，也养猪、狗。遗址有木构水井、成堆的稻谷遗存。房屋的草顶是依遗迹复原的。',
    links:[[0,'半坡 · 12 页'],[6,'河姆渡 · 11 页']]},
   bones:{name:'骨器',draw:bones,alt:'一根有成排小孔的骨管和一件有宽刃的骨耜',turn:['看加工痕迹','只看器形'],evidence:'器形示意 · 不等比',
    ask:'一件能吹响，一件能翻土。从器形示意中能辨认出来吗？',
    see:'贾湖骨笛有一列音孔。河姆渡骨耜的刃缘宽，装上木柄就能翻土。稻谷和农具在同一遗址出现，更能支持有稻作农业的判断。',
    note:'淮河上游的河南舞阳贾湖遗址距今约九千至七千五百年。炭化稻粒和家猪骨骼是农耕、饲养的线索。龟甲留有刻符，符号的意思还难确定。',
    more:'浙江余姚河姆渡还出土了骨哨和双鸟纹象牙蝶形器。试着说说，哪件能帮助了解音乐，哪件能看出雕刻手艺？',
    links:[['boneFlute','试贾湖骨笛'],['jiahu.4','贾湖 · 11 页'],[6,'河姆渡 · 11 页']]},
   pottery:{name:'彩陶',draw:pottery,alt:'以鱼为题材的原创重复纹样练习',turn:['展开纹带','围回陶盆'],evidence:'纹样演绎',
    ask:'如果只留一个重复的单元，在哪里断开最合适？',
    see:'沿纹带左右拖动虚线。换一个起点，只要留下完整的重复规律，也能再接成一圈。',
    note:'黄河中游的仰韶文化距今约七千至五千年，因河南渑池仰韶村得名。半坡是其中一处遗址。把鱼、鸟、花画在陶坯上，再入窑烧制，便有了彩陶。',
    more:'翻到第 14 页，半坡人面鱼纹陶盆的纹样在内还是在外？试用黏土仿制，配一句说明，标出原件出土地和自己补想的部分。另一个地区的龙山文化还留下了薄如蛋壳的黑陶杯。',
    links:[[1,'仰韶彩陶 · 14 页'],['pots','看制陶'],[7,'黑陶 · 13 页']]},
   graves:{name:'墓地',draw:graves,alt:'同一墓地中两类随葬情况的示意，图中不表示实际墓坑、器物数量或布局',turn:['对照随葬品','再看两处'],evidence:'大汶口文化晚期',
    ask:'只看左边一处，能知道同一群人之间有多大差别吗？',
    see:'有的墓里有成套陶器、玉器，有的没有随葬品。把同一墓地中多处墓葬放在一起看，差异提示群体内部已有贫富分化。',
    note:'仰韶时期，氏族成员有共同的祖先。河南灵宝西坡一组房屋中，居中的大房子超过二百平方米，可能供首领居住或处理事务。位置和面积是证据，用途仍是推测。',
    more:'仰韶早期一些公共墓地中，各墓规模和随葬品相近。晚期差别扩大。在黄河下游、淮河中游的大汶口文化晚期也见到明显分化。不能只凭一件玉器就确定墓主身份。',
    links:[[7,'大房址与随葬品 · 13 页']]},
   spread:{name:'流域',draw:spread,alt:'贾湖遗址、仰韶文化、大汶口文化年代范围的对照，右端年代更近',turn:['找年代交叠处','隐去交叠处'],evidence:'年代示意',
    ask:'仰韶与大汶口两种文化，有没有同时存在过？',
    see:'仰韶文化距今约七千至五千年，大汶口文化约五千九百至四千四百年。两者重叠约九百年，不能排成一个接替另一个的朝代。',
    note:'在第 10 页的地图上，在黄河流域找半坡，在长江下游找河姆渡，再找淮河上游的贾湖。农业的起步和聚落的发展，在各地有不同的节奏。',
    more:'考古学上，像仰韶文化这样依据一组遗存的共同特征起的名字，不能直接当成一个民族的名字。回看眼前的聚落，哪些细节能找到遗址证据？',
    links:[[5,'看遗址分布 · 10 页'],['marshFlute','去贾湖水岸']]}
 }
 function mount(body,id,mark){
   if(id==='jiahu'){
     const bridge=document.createElement('button')
     bridge.className='ff-bridge';bridge.dataset.shan='witness:hearth'
     bridge.textContent='到河畔聚落读史前'
     body.lastElementChild.previousElementSibling.append(bridge)
     return
   }
   if(id!=='banpo')return
   const head=body.parentElement.querySelector('.shan-byline')
   head.querySelector('b').textContent='从半坡读史前'
   head.querySelector('small').textContent='原始农业与史前社会 · 历史七上'
   // Keep the original testimony, plates and paragraph anchors addressable.
   const lead=body.firstElementChild
   const section=document.createElement('section')
   section.className='ff-leaves'
   section.setAttribute('aria-label','原始农业与史前社会 · 遗址对读')
   lead.replaceWith(section)
   section.innerHTML='<div class="ff-turns" role="group" aria-label="看哪组材料"></div><figure><button class="ff-picture" aria-pressed="false"><svg viewBox="0 0 324 126" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"></svg><span></span><small></small></button><figcaption aria-live="polite"></figcaption></figure><div class="ff-note"></div><div class="ff-links"></div>'
   section.append(lead)
   const find=q=>section.querySelector(q)
   const nav=find('.ff-turns'),art=find('.ff-picture'),caption=find('figcaption')
   let active
   for(const [key,item] of Object.entries(studies)){
     const pick=document.createElement('button')
     pick.textContent=item.name
     pick.dataset.farm=key
     pick.onclick=()=>{if(active!==key)choose(key,false)}
     nav.append(pick)
   }
   function reveal(on){
     const study=studies[active]
     body.dataset.farmLeaf=active+(on?'+':'')
     art.setAttribute('aria-pressed',String(on))
     art.setAttribute('aria-label',study.turn[+on]+'。'+study.alt)
     find('.ff-picture span').textContent=study.turn[+on]
     caption.textContent=on?study.see:study.ask
   }
   function choose(key,on){
     active=key
     section.dataset.passage=key
     const item=studies[key]
     for(const pick of nav.children)pick.setAttribute('aria-pressed',String(pick.dataset.farm===key))
     art.querySelector('svg').innerHTML=item.draw()
     find('.ff-picture small').textContent=item.evidence
     find('.ff-note').innerHTML='<p>'+item.note+'</p><p>'+item.more+'</p>'
     const links=find('.ff-links')
     links.replaceChildren()
     for(const [where,caption] of item.links){
       const b=document.createElement('button')
       b.dataset.shan=typeof where==='number'?'entry:banpo.'+where:where.includes('.')?'entry:'+where:'witness:'+where
       b.textContent=caption
       links.append(b)
     }
     reveal(on)
   }
   // Move one repeat across the band. Both ends of the chosen motif
   // travel together. Vertical swipes still belong to the reader.
   let drag,slid=false
   function slide(x){
     const cut=art.querySelector('.ff-cut')
     if(!cut)return
     const offset=Math.max(-61,Math.min(185,x))
     cut.setAttribute('transform','translate('+offset+' 0)')
     cut.dataset.offset=offset
   }
   art.onpointerdown=e=>{
     slid=false
     if(active!=='pottery'||!body.dataset.farmLeaf.endsWith('+'))return
     const svg=art.querySelector('svg')
     const scale=svg.getScreenCTM()?.a
     if(!scale)return
     drag={pointer:e.pointerId,x:e.clientX,scale,offset:+art.querySelector('.ff-cut').dataset.offset||0}
     art.setPointerCapture(e.pointerId)
   }
   art.onpointermove=e=>{
     if(e.pointerId!==drag?.pointer)return
     if(Math.abs(e.clientX-drag.x)>3)slid=true
     if(slid)slide(drag.offset+(e.clientX-drag.x)/drag.scale)
   }
   art.onpointerup=art.onpointercancel=()=>{drag=null}
   art.onkeydown=e=>{
     if(active!=='pottery'||!body.dataset.farmLeaf.endsWith('+')||!['ArrowLeft','ArrowRight'].includes(e.key))return
     e.preventDefault()
     const pos=+art.querySelector('.ff-cut').dataset.offset||0
     slide(pos+(e.key==='ArrowRight'?12:-12))
   }
   art.onclick=e=>{if(!slid||!e.detail)reveal(art.getAttribute('aria-pressed')!=='true')}
   const stored=mark?.passage||mark?.farmLeaf||''
   const key=stored.replace(/\+$/,'')
   choose(Object.hasOwn(studies,key)?key:'houses',stored.endsWith('+'))
 }
 return {mount}
})()
