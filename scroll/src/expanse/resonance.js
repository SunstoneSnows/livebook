// Return from a close reading with one memory of it. The little red
// inscriptions share the time axis. They never replace the nine eras.
// Age is the date of the *source*; 'site' is a visual echo. For example,
// a Yuan painting can look back into a story from the Warring States.
window.ShanResonance=(()=>{
 'use strict'
 const traces={
   // These are comparisons the viewer can make, never claims that
   // a later artist knew or imitated an earlier work.
   horizon:{
     works:'chile frontier',
     sites:'steppe windGrass longRiver border',
     marks:[
       [2,'观海','东临碣石','汉末 · 曹操','capes','verse','sea','东临碣石'],
       [3,'四野','天似穹庐','北朝民歌','windGrass','verse','chile','天似穹庐，笼盖四野'],
       [4,'大漠','长河落日圆','唐 · 王维','longRiver','verse','frontier','大漠孤烟直，长河落日圆'],
       [5,'主峰','青绿群山','北宋 · 王希孟','jade','art','qianli','主峰'],
       [6,'平沙','富春沙岸','元 · 黄公望','fu','art','fuchun','平沙']
     ]},
   emerge:{
     works:'',
     sites:'herd',
     marks:[
       [2,'鱼戏','莲叶之间','汉乐府','fish','verse','jiangnan','鱼戏莲叶东'],
       [3,'草低','风过见牛羊','北朝民歌','herd','verse','chile','风吹草低见牛羊'],
       [4,'闻歌','花叶间有人','唐 · 王昌龄','lotusSong','verse','lotusTune','乱入池中看不见，闻歌始觉有人来'],
       [5,'孤鹤','孤鹤横江','北宋 · 乔仲常','cliff','art','chibi','孤鹤'],
       [7,'满河星','微风中的渔灯','清 · 查慎行','nightBell','verse','lamp','微微风簇浪，散作满河星']
     ]},
   moonlight:{
     works:'',
     sites:'stars autumn',
     marks:[
       [2,'日月','日月之行','汉末 · 曹操','stars','verse','sea','日月之行'],
       [4,'秋月白','江心秋月','唐 · 白居易','autumn','verse','pipa','东船西舫'],
       [5,'月出','东山之上','宋 · 苏轼','cliff','verse','red','月出于东山之上'],
       [7,'窗上字','山高月小，水落石出','明 · 魏学洢','peach','verse','nut','山高月小，水落石出']
     ]},
   apart:{
     works:'jianjia moon paintedSpring',
     sites:'reeds reedPath reedIsle moon moonSkiff moonRoom warmRiver',
     marks:[
       [1,'一方','在水一方','《诗经》 · 秦风','reeds','verse','jianjia','所谓伊人，在水一方'],
       [4,'相望','此时相望','唐 · 张若虚','moonRoom','verse','moon','此时相望'],
       [5,'芦芽','惠崇春江晚景','宋 · 苏轼题画诗','warmRiver','verse','paintedSpring','蒌蒿满地芦芽短'],
       [7,'更有','湖心亭相逢','明末 · 张岱','fire','verse','snow','湖中焉得更有此人']
     ]},
   dwelling:{
     works:'banpo tao farm south drinking',
     sites:'hearth flame spring field wine',
     marks:[
       [0,'聚落','河畔聚落','新石器时代 · 意象','hearth','read','banpo'],
       [2,'采莲','江南采莲','汉乐府','lotus','verse','jiangnan','江南可采莲'],
       [3,'阡陌','田园小路','东晋 · 陶渊明','spring','verse','tao','阡陌交通，鸡犬相闻'],
       [5,'堤柳','郊外堤柳','北宋 · 张择端','wayfarer','art','qingming','郊外堤柳'],
       [6,'平沙','富春江岸','元 · 黄公望','fu','art','fuchun','平沙']
     ]},
   rhythm:{
     works:'danceBasin bells guanJu yingxi',
     sites:'pots bowl chime metal fair curtain wings shadow',
     marks:[
       [0,'舞纹','牵手起舞','新石器时代 · 彩陶','pots','place','bowl'],
       [1,'编钟','击钟听音','战国 · 钟架示意','metal','place'],
       [4,'夜半钟','钟声到客船','唐 · 张继','nightBell','verse','maple','姑苏城外寒山寺，夜半钟声到客船'],
       [5,'击鼓','看鼓与舞','南唐夜宴 · 宋摹本','salon','art','banquet','击鼓'],
       [8,'影戏','灯下鹤舞','当代 · 原创影偶','curtain','place']
     ]},
   parting:{
     works:'tower crane',
     sites:'he table send',
     marks:[
       [4,'孤帆','帆影远去','唐 · 李白','send','verse','tower','孤帆远影'],
       [6,'天涯','古道西风','元 · 马致远','horse','verse','fall','古道西风瘦马'],
       [7,'白马','主人下马客在船','明 · 传仇英','ripple','art','xunyang','白马'],
       [8,'阳关','听阳关三叠','今奏 · 清谱','farewell','audio','sun']
     ]},
   lamplight:{
     works:'maple lamp',
     sites:'nightBell',
     marks:[
       [4,'渔火','江枫渔火','唐 · 张继','nightBell','verse','maple','月落乌啼霜满天，江枫渔火对愁眠'],
       [7,'散作星','风簇浪','清 · 查慎行','nightBell','verse','lamp','微微风簇浪，散作满河星']
     ]},
   lute:{
     works:'pipa banquet xunyang lute bower',
     sites:'poet player guest playPipa salon hostSeat luteSeat lanterns ripple',
     marks:[
       [4,'浔阳弦','江上琵琶','唐 · 白居易','player','verse','pipa','轻拢慢捻'],
       [5,'夜宴图','夜宴听乐','南唐 · 宋摹本','salon','art','banquet','听乐'],
       [7,'送别图','移船相近','明 · 传仇英','ripple','art','xunyang','听曲'],
       [8,'听琵琶','一拨一响','今人录音','luteSeat','audio','lute']
     ]},
   strings:{
     works:'boya qin qinPoem fastPavilion zhiyin tingqin stream bamboo',
     sites:'pine pineRed pineGreen playQin qinRock boPlayer ziListener attendant playBoya',
     marks:[
       [1,'知音','子期听之','吕氏春秋','reeds','read','boya'],
       [5,'松下琴','松下听琴','北宋 · 设色','pine','art','tingqin','听者'],
       [6,'膝上琴','伯牙鼓琴','元 · 王振朋','qinRock','art','zhiyin','伯牙'],
       [8,'听流水','滚拂如水','今奏 · 清谱','boPlayer','audio','stream']
     ]},
   gorges:{
     works:'whiteKing sanxia',
     sites:'baidi balcony kuimen tarn skiff',
     marks:[
       [3,'空谷','空谷传响','北魏 · 郦道元','tarn','verse','sanxia','空谷传响，哀转久绝'],
       [4,'轻舟','轻舟下峡','唐 · 李白','baidi','place','skiff'],
       [6,'泛舟','泛舟富春江','元 · 黄公望','fuBoat','art','fuchun','松间渔舟']
     ]},
   mountains:{
     works:'letter qianli fuchun ridge',
     sites:'jade jadeBridge jadeWalk fu fuBoat fuHut fuWindow fuFish',
     marks:[
       [3,'见游鱼','游鱼细石','南朝梁 · 吴均','fuFish','verse','letter','游鱼细石，直视无碍'],
       [5,'青绿','千里江山','北宋 · 王希孟','jade','art','qianli','主峰'],
       [6,'水墨','富春山居','元 · 黄公望','fu','art','fuchun','松间渔舟']
     ]},
   snowprint:{
     works:'riverSnow huoban',
     sites:'cold fisher print press',
     marks:[
       [4,'江雪','孤舟蓑笠翁','唐 · 柳宗元','cold','verse','riverSnow','孤舟蓑笠翁，独钓寒江雪'],
       [5,'试印','每字为一印','北宋 · 沈括','print','place','press'],
       [7,'一白','湖心亭看雪','明末 · 张岱','snowfall','verse','snow','天与云与山与水，上下一白']
     ]},
   trade:{
     works:'fangsheng suzhou',
     sites:'qinMarket grainMeasure gusu guLane guBridge',
     marks:[
       [2,'量粟','一升粟','秦 · 市肆拟景','qinMarket','place','grainMeasure'],
       [5,'桥市','虹桥市集','北宋 · 张择端','market','art','qingming','桥上市声'],
       [7,'挑担','铺前的挑担人','清 · 徐扬','guLane','art','suzhou','挑担人']
     ]},
   sail:{
     works:'canal qingming riverBridge railway',
     sites:'wharf nets barge ferry arch watch wake market city gate bank wayfarer lane bazaar rail train railUnder railWalk',
     marks:[
       [3,'晒网','武陵渔人','东晋 · 陶渊明','nets','verse','tao','武陵人捕鱼为业'],
       [4,'江上帆','江上行舟','唐 · 渡口','ferry','place'],
       [5,'过虹桥','漕舟落桅','北宋 · 汴京','arch','place','barge'],
       [6,'货埠','舟车相接','元 · 江畔','wharf','place'],
       [8,'桥下听','桥下听江','当代 · 江桥','railUnder','place']
     ]},
   red:{
     works:'red niannu duRed chibi nut sea',
     sites:'cliff redBoat redBank peach studio capes foam compass grass',
     marks:[
       [2,'临碣石','东临碣石','汉末 · 曹操','capes','verse','sea','东临碣石'],
       [4,'怀古','赤壁怀古','唐 · 杜牧','redBank','read','duRed'],
       [5,'听箫','扣舷相和','宋 · 苏轼','redBoat','verse','red','客有吹洞箫者，倚歌而和之'],
       [7,'核舟','方寸赤壁','明 · 核舟记','ripple','place','peach']
     ]},
   lotus:{
     works:'jiangnan pond lotusTune nightMountain westSummer',
     sites:'lotus fish lotusSong westLotus',
     marks:[
       [2,'鱼戏','鱼戏莲叶','汉乐府','fish','verse','jiangnan','鱼戏莲叶东'],
       [4,'采莲','闻歌始觉','唐 · 王昌龄','lotusSong','verse','lotusTune','乱入池中看不见，闻歌始觉有人来'],
       [5,'映日','映日荷花','宋 · 杨万里','westLotus','verse','westSummer','映日荷花别样红']
     ]},
   lake:{
     works:'snow lake haichao westWeather westSpring',
     sites:'snowfall fire westBoat westCup westDyke westLake chao chaoBank',
     marks:[
       [4,'春行','白沙堤','唐 · 白居易','westDyke','verse','westSpring','最爱湖东行不足，绿杨阴里白沙堤'],
       [5,'晴雨','湖上晴雨','宋 · 苏轼','westCup','verse','westWeather','山色空蒙雨亦奇'],
       [7,'看雪','独往湖亭','明 · 张岱','snowfall','verse','snow','独往湖心亭看雪']
     ]},
   pass:{
     works:'west post silk fall chusai sun',
     sites:'desert caravan innRain road farewell inn horse sandRoad moonPass',
     marks:[
       [2,'驼铃','河西驼铃','汉 · 河西','caravan','place'],
       [4,'送别','劝君更尽','唐 · 王维','farewell','verse','west','劝君更尽'],
       [6,'古道','古道西风','元 · 马致远','horse','verse','fall','古道西风瘦马'],
       [8,'听阳关','阳关三叠','今人录音','innRain','audio','sun']
     ]}
 }
 // A sentence can change what one carries out of a work. Keep exact
 // edition keys, not automatic matches on characters such as 月 or 山.
 const fromLine={
   chile:{'风吹草低见牛羊':'emerge'},
   pipa:{'东船西舫':'moonlight'},
   red:{'月出于东山之上':'moonlight','客亦知夫水与月乎':'moonlight','惟江上之清风，与山间之明月':'moonlight'},
   nut:{'山高月小，水落石出':'moonlight'},
   sea:{'日月之行':'moonlight','星汉灿烂':'moonlight'},
   guanJu:{'窈窕淑女，琴瑟友之':'strings','关关雎鸠，在河之洲':'apart'},
   maple:{'姑苏城外寒山寺，夜半钟声到客船':'rhythm'},
   snow:{'天与云与山与水，上下一白':'snowprint','湖中焉得更有此人':'apart'},
   tao:{'武陵人捕鱼为业':'sail'},
   haichao:{'有三秋桂子，十里荷花':'lotus'}
 }
 const byWork=new Map(),bySite=new Map()
 for(const [id,group] of Object.entries(traces)){
   for(const w of group.works.split(' '))if(w)byWork.set(w,id)
   for(const s of group.sites.split(' '))bySite.set(s,id)
   group.points=group.marks.map(([index,name,title,by,s,kind,key,part])=>
     ({index,name,title,by,site:ShanPlaces.lookup[s],kind,key,part,echo:true}))
 }
 const find=(id,i)=>Object.hasOwn(traces,id)&&traces[id].points.find(o=>o.index===i)||null
 function recall(p){
   const s=p.stamp||p.chosen||p.mooring
   const key=p.reading||p.choice?.id
   const carry=key===p.choice?.id&&fromLine[key]?.[p.choice?.key]
   const id=carry||byWork.get(key)||bySite.get(s)
   if(!id)return
   const points=traces[id].points
   const source=p.reading||p.choice?.id||(['salon','luteSeat','hostSeat','lanterns'].includes(s)?'banquet':'')
   const hit=(source&&points.find(o=>o.key===source))||
     points.find(o=>o.kind!=='audio'&&(o.site.id===s||o.key===s))
   return {id,index:hit?.index??p.period}
 }
 function margin(p,full){
   const el=p.margin
   const id=full&&p.weft||''
   if(id!==el.dataset.id){
     el.dataset.id=id
     el.replaceChildren()
     if(id)for(const o of traces[id].points){
       const a=document.createElement('button')
       a.dataset.shan='echo:'+o.index
       a.setAttribute('aria-label',o.name+'，'+o.title+'，'+o.by)
       a.textContent=o.name
       el.append(a)
     }
   }
   el.hidden=!id
   if(!id)return
   const focus=p.inEcho&&p.period
   for(const a of el.children){
     const i=Number(a.dataset.shan.slice(5))
     const date=p.date.children[i]
     if(a.style.left!==date.style.left)a.style.left=date.style.left
     a.hidden=date.hidden
     a.classList.toggle('current',i===focus)
   }
 }
 return {traces,fromLine,find,recall,margin}
})()
