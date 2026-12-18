// A book, a line of verse, a remembered passage, and the landscape refer
// to the same work. Only an explicit visit changes the observer's location.
window.ShanAddress=(()=>{
 'use strict'
 const {lookup,forWork,at,eras}=ShanPlaces
 const text=id=>POEMS[id]||DB[id]?.text||''
 function selection(id,options={}){
   const words=text(id),{anchor='',key,mark,span}=options
   const index=Number.isInteger(mark)&&mark>=0&&mark<words.length?mark:anchor?words.indexOf(anchor):-1
   const size=index>=0?Math.min(words.length-index,span>0?span:anchor.length):0
   const q=ShanRead.cues[id]||[]
   const exact=key&&q.find(c=>c.key===key)
   if(exact)return {cue:exact,anchor:exact.words}
   const cue=q.find(c=>{
     const start=words.indexOf(c.words)
     return index>=start&&index<start+c.words.length||index>=0&&index<=start&&index+size>start
   })
   return {cue,anchor:size?words.slice(index,index+size):''}
 }
 function destination(id,options={}){
   if(!Object.hasOwn(DB,id))return null
   const work=DB[id],{cue,anchor}=selection(id,options)
   const lookupId={qin:'playQin',jiahu:'boneFlute',bower:'guest',lake:options.bank===4?'fire':'snowfall'}[id]
   const site=lookup[options.site]
   const place=lookup[cue?.place]||(site?.works?.includes(id)&&site)||lookup[lookupId]||forWork(id)
   if(!place)return null
   const s={focus:place.id}
   if(work.kind==='文'){
     const entry=cue||ShanRead.cues[id]?.find(c=>c.place===place.id)
     if(cue||!place.object&&entry)s.choice=entry
     if(options.reading!==false)s.reading=id
     if(anchor)s.anchor=anchor
   }
   if(options.site?.startsWith('chao'))s.listen='tide'
   if(id==='moon'&&options.cadence)s.cadence=true
   if(ShanWitness.current(id)&&options.reading!==false&&id!=='danceBasin'&&place.id!=='grainMeasure'&&place.id!=='boneFlute')s.reading=id
   if(s.reading&&options.passage)s.mark={passage:options.passage}
   if(work.kind==='音')s.track=id
   if(ShanSilk.folios[id]){
     let [x,y,zoom]=ShanSilk.folios[id].home
     if(Number.isFinite(options.x)&&Number.isFinite(options.y)&&options.zoom>0){
       x=options.x;y=options.y;zoom=options.zoom
     }
     s.art={id,x,y,zoom,reveal:1,full:!!options.full}
   }
   return s
 }
 function open(id,options={}){
   const state=destination(id,options)
   if(!state)return false
   state.fromSource=route.type==='page'?'课本':route.type==='object'?'原文':overlay==='find'?'寻访':'原处'
   if(state.art&&route.type==='page'&&ShanSilk.folios[id].inScene)state.art.book=true
   visit({type:'shan',state})
   return true
 }
 // A note identifies the relationship of a borrowed scene without
 // replacing the place-name on the landscape or dating it by the poem.
 const borrowed={
   letter:'六朝书信，借元人笔下的富春江共读',
   riverSnow:'唐诗，借南宋《寒江独钓图》画意',
   lamp:'清诗，借唐人枫桥的灯影',
   westSpring:'唐诗写早春，借宋时西湖看堤与水',
   nightMountain:'唐诗，借汉乐府中的莲塘',
   lotusTune:'唐诗，借汉乐府中的采莲人',
   pond:'唐诗，借汉乐府中的荷塘',
   duRed:'借北宋苏轼笔下的黄州江岸，读唐代杜牧的怀古诗',
   west:'此处是汉代河西，诗中送别在唐代渭城',
   pipa:'明人画舫，回读唐代浔阳之夜',
   nut:'从明代核舟，遥想北宋苏轼夜游',
   frontier:'唐诗，借汉代河西的关塞',
   fastPavilion:'太和快阁，借松下琴声读典故',
   ridge:'诗写庐山，借青绿山水观山势',
   bamboo:'唐诗写辋川，借宋画中的琴席听琴',
   boya:'先秦文献，借宋人琴席读知音',
   moon:'张若虚笔下的春江，借眼前江水遥想'
 }
 const inPlace={fastPavilion:false,ridge:false}
 // A scene keeps the date of its physical setting. When a different
 // voice is carried into it, put the date beside the voice itself.
 function signature(entry,spot){
   const work=DB[entry.id]
   if(window.ShanChannel?.sites.includes(spot?.id)&&entry.id==='whiteKing')return '唐 · '+entry.author
   const native=eras[work.period??work.era+1]
   if(!spot||!native||at(spot.pin[0])===native)return entry.author
   const tag=work.tag.split('·')[0].trim()
   const author=entry.author
   const when=tag.length<=4&&!tag.includes('《')?tag:native[1]
   return author.startsWith(when)?author:when+' · '+author
 }
 function context(id,spot,p){
   if(!id||!p?.at)return ''
   const native=eras[DB[id].period??DB[id].era+1],here=at(p.at.x)
   if(id==='paintedSpring')return '依题画诗拟景。苏轼从眼前的春色想到，江水暖了，河豚也快要溯江而上了。'
   if(id==='lanting')return spot?.id==='cupBend'?'杯形参照南昌出土的东晋漆耳杯拟制，兰亭当日用器不详。':'课文选自《晋书·王羲之传》。曲水与两岸景物据序文想象。'
   if(id==='shenlong')return '雅集在东晋，所见为传唐冯承素摹本。'
   if(id==='jiahu')return spot?.id==='boneFlute'?'参照 M282:20 拟制。音程据测音数据换算，音色为合成示意。':'贾湖遗址在河南舞阳，眼前水岸为今人拟景。'
   if(id==='tower'||id==='crane')return '楼影参照今人模型，唐楼原貌未详。'
   if(ShanWitness.current(id)){
     if(id==='wenxiu')return '果园据谢洋 2020 年 1 月的走访拟景。'
     if(id==='nanStar')return ['sky','observer'].includes(spot?.id)?'山巅是虚构的观测站。中国天眼在贵州平塘的洼地里。':'天眼沙盘 · 暖色标出调形区域，演示已加快。'
     if(id==='cosmosEdge')return '山巅观测站为当代拟景。天线接收来自宇宙的射电波。'
     if(id==='anji')return '桥经多次修缮。卷中示意拱形，栏板与岸边生活取意于想象。'
     if(id==='banpo')return '卷中合绘两地屋式，非一处遗址原貌'
     if(id==='fangsheng')return '战国秦国制器，秦朝加刻诏书。粮铺与量粟为今人拟景。'
     if(id==='yingxi')return '《鹤舞莲塘》为原创影偶与合成鼓板节奏。'
     if(id==='autumn')return '小院依郁达夫散文拟景，非故居复原。'
     if(id==='jingzhang')return '线路折返按史料示意。里程、坡度和运行时间经压缩，车型与站房取意于旧影。'
     if(id==='railway'&&spot?.id==='commute')return '眼前的街道出于想象，照片拍摄地不详。'
     if(id==='riverBridge'||id==='railway')return '眼前江桥与列车为当代想象'
     if(id==='danceBasin')return '陶盆取意于青海出土器物'
     if(id==='canal')return here===eras[5]?'眼前是北宋汴河，隋代水路见原图':'此处借唐代长江渡口，遥望江都'
     if(id==='bells')return spot?.id==='metal'||spot?.id==='chime'?'眼前是试音用的示意钟架':''
     if(id==='south')return here===eras[3]?'眼前田园取意于陶渊明的诗文':'眼前水泽取意于汉乐府'
     if(id==='silk')return here===eras[2]?'关隘与商旅为今人想象':'此处与张骞出使相隔数百年'
     if(id==='post')return here===eras[6]?'此处借古道想象驿路生活':'元代驿路与此处相隔千年'
   }
   if(id==='frontier'&&['border','sandRoad','longRiver'].includes(spot?.id))return '诗中“长河”指黄河。眼前山河依诗意构图，行程未按实地绘制。'
   if(id==='chusai')return '“秦时”与“汉时”互文。月与关，一同从秦汉写到唐人眼前。'
   if(id==='chile'&&spot?.id==='herd')return '“见”读 xiàn，同“现”，显现。'
   if(id==='sanxia'||id==='whiteKing')return '北魏郦道元与唐代李白笔下的峡江在此相遇。数百里缩作一段，山势、城楼与猿声为今人演绎。'
   if(id==='huoban')return '汴京印坊为今人想象。胶泥活字用简体示意，省去加热、整平与冷却。'
   if(id==='riverSnow'&&spot?.desk)return '在宋代印案上试印唐诗，案上排字由你决定。'
   if(id==='boya'&&['qinRock','boPlayer','ziListener','attendant'].includes(spot?.id))return '先秦故事，元人作画。五人的神态取意于画，动作与琴声为今人演绎。'
   if(id==='boya'&&spot?.id.startsWith('pine'))return '借宋画里两种听琴的姿态，读先秦的知音故事。画中人物另有其人。'
   if(id==='sea'&&spot?.id==='stars')return '两次“若”字，日月星汉从海中升起，都是诗人的想象。'
   if(id==='guanJu'){
     if(spot?.id==='pine')return '借宋画中的琴席读《诗经》。这里能拨琴，诗里还写到瑟。'
     if(spot?.id==='chime')return '借示意钟架听金石声。诗中没有指明哪一套钟。'
   }
   if(spot?.epoch==='南唐'&&id==='pipa')return '从南唐夜宴，回读唐代浔阳江上的琵琶声'
   const borrowedSite=inPlace[id]===false||native!==here||
     id==='moon'&&spot?.id!=='moon'&&!spot?.springMoon
   if(!borrowedSite)return ''
   if(id==='pipa'&&here!==eras[7])return '借此处的声音，回到白居易笔下的浔阳江'
   if(id==='west'&&here!==eras[2])return '诗中送别在渭城，阳关是远方'
   return borrowed[id]||('此处借'+here[1]+'景象，读'+native[1]+'作品')
 }
 function locate(body,anchor){
   if(!body||!anchor)return
   const row=[...body.children].find(p=>p.textContent.includes(anchor))
   if(!row)return
   const target=[...row.querySelectorAll('button')].find(p=>p.textContent.includes(anchor))
   const r=(target||row).getBoundingClientRect(),box=body.getBoundingClientRect()
   body.scrollTop+=r.top+r.height*.5-box.top-box.height*.43
   if(!target){
     const walker=document.createTreeWalker(row,NodeFilter.SHOW_TEXT)
     let n
     while((n=walker.nextNode())){
       const k=n.data.indexOf(anchor)
       if(k<0)continue
       const range=new Range()
       range.setStart(n,k);range.setEnd(n,k+anchor.length)
       const mark=document.createElement('mark')
       range.surroundContents(mark)
       const at=mark.getBoundingClientRect(),area=body.getBoundingClientRect()
       body.scrollTop+=at.top+at.height*.5-area.top-area.height*.43
       break
     }
   }
 }
 // A search for a sound can mean a recording, a sound in a story or
 // touching an instrument. A physical act should have its own address.
 const encounters={
   baini:['百坭村果园','在那用屯读《青春之光》','文史','广西 乐业 黄文秀 祝红蕾 班统茂 砂糖橘 那用屯 驻村 脱贫攻坚 怎样选材'],
   fruitRoad:['在橘树下看山路','沿着山坡找收果的车','文史','青春之光 砂糖橘 沙糖桔 收果 产业路 那用屯 百坭村 黄文秀'],
   sky:['山巅的射电望远镜','看天线转向 · 读《宇宙的边疆》','文器','天文台 当代想象 观天 卡尔 萨根 射电波'],
   fast:['中国天眼沙盘','看山间洼地里的望远镜如何转向','文器画','FAST 南仁东 望远镜 大窝凼 贵州 平塘 射电 观天'],
   feed:['馈源舱','推近镜头，看六根索牵着的小舱','文器画','FAST 中国天眼 射电望远镜 南仁东 推镜头'],
   loopRim:['天眼的边缘','顺着圈梁看一周','文器','FAST 中国天眼 射电望远镜 南仁东 反射面'],
   border:['塞上河山','从沙路到河湾 · 唐诗拟景','文画','王维 王昌龄 边塞 归雁 黄河'],
   longRiver:['长河落日','循河湾看孤烟与落日','文画','大漠 王维 使至塞上 黄河 构图'],
   moonPass:['月下望关','从山口望向明月','文画','出塞 王昌龄 明月 关山 秦汉'],
   gusu:['姑苏桥市','清代苏州 · 徐扬画意','史画','姑苏繁华图 盛世滋生图 清代 乾隆 雕梁 街市 商业'],
   guLane:['沿街看铺','从铺面走向桥头','史画','清代 苏州 徐扬 挑担人 货物 店铺 姑苏繁华图'],
   guBridge:['桥头看船','画中水巷 · 桥上行人和桥下的船','史画','清代 苏州 姑苏繁华图 过桥'],
   ya:['林间崖画','云南沧源 · 入林看岩壁','史画','岩画 一号点 美术 云南 临沧 沧源崖画'],
   yaLook:['岩上的人形','指一处红迹，看原片的同一处','史画','岩画 一号点 美术 沧源崖画 云南 人物 实拍'],
   zhao:['赵州桥','洨河边看四个小拱怎样过水','史','隋 安济桥 河北 赵县 石拱桥 李春 敞肩 涨水'],
   zhaoDeck:['过赵州桥','沿桥背走过洨河','史','安济桥 赵州桥 河北 洨河 石拱桥 石栏'],
   zhaoArch:['在石拱下','从水面仰看并排的拱券','史','赵州桥 安济桥 河北 赵县 洨河 拱券 石拱桥'],
   skiff:['轻舟已过万重山','沿江下峡 · 听两岸猿声','音','早发白帝城 李白 三峡 轻舟'],
   nets:['渔人晒网','到滩头听江水 · 登上武陵人的小舟','史','捕鱼 渔船 桃花源记'],
   wharf:['货埠人家','登上货舟 · 看岸边的行人','史','江岸 货运 古道'],
   press:['排字试印','用胶泥活字印下《江雪》','史器','活板 活字印刷 毕昇 沈括 柳宗元'],
   qinMarket:['秦市粮铺','市口看粮铺 · 商鞅方升','史','秦朝 秦始皇 商鞅变法 统一度量衡 古代的商业贸易'],
   grainMeasure:['量一升粟','刮平粟粒，翻看方升上的两次刻铭','史器','战国 秦国 商鞅方升 秦始皇 诏书 度量衡 数词和量词'],
   orchid:['兰亭雅集','会稽山阴 · 读王羲之的序','文史画','东晋 永和九年 353 兰亭集序 兰亭序 神龙本 冯承素 书法 行书 绍兴 修禊'],
   cupBend:['曲水流觞','在溪边看一只漆耳杯顺流而下','文器','东晋 兰亭集序 王羲之 流觞曲水 羽觞 一觞一咏'],
   marshFlute:['贾湖水岸','河南舞阳 · 寻找骨笛的故乡','史器','新石器时代 淮河 贾湖遗址 音乐考古 中州古乐 刻符龟甲'],
   boneFlute:['试贾湖骨笛','比较音孔与音高 · 合成示意','器音史','河南舞阳 贾湖 M282:20 骨管 七孔 音程 音色 试奏 音乐考古 寄情乐舞'],
   playBoya:['试膝上琴','元人笔下的伯牙 · 近看琴弦','器音','伯牙鼓琴 弹琴 琴弦'],
   playPipa:['试拨琵琶','现代琵琶 · 合成试奏','器音','弹琴 弹奏 试奏 白居易 琵琶行 扫弦 按品 按弦 轮指'],
   playQin:['试抚古琴','七弦 · 散音、按音、泛音','器音','弹琴 弹奏 试奏 松下听琴'],
   metal:['敲响编钟','示意钟架 · 亲手试音','器音史','曾侯乙编钟 奏乐 音乐'],
   redBoat:['赤壁舟中听箫','苏轼与客 · 叩舷、洞箫','音','赤壁赋 吹箫 扣舷而歌'],
   moon:['鱼咬尾 · 潮回','原创听例 · 弹拨与吹奏','音','春江花月夜 鱼咬尾 句尾 句首 古曲 潮回'],
   nightBell:['枫桥夜半钟声','月落江枫 · 寒山寺','音','张继 夜泊 听钟'],
   caravan:['河西驼铃','汉代商旅 · 近听驼铃','史音','丝绸之路 骆驼 张骞'],
   barge:['漕船过虹桥','汴河 · 随船行至桥下','史','汴京 漕运 清明上河图'],
   peach:['掌中核舟','开合小窗 · 翻看题款','器','核舟记 船底 赤壁 魏学洢'],
   pots:['河畔制陶','陶土与火 · 看手的动作','器','陶器 聚落'],
   chaoBank:['钱塘江听潮','一线潮 · 堤上听水声由远及近','音','观潮 钱塘秋潮图 钱塘江 望海潮 怒涛卷霜雪 涨潮 海宁 盐官镇'],
   train:['临窗过江','坐上列车 · 看两岸相随而过','史音文','高铁 铁路 车窗 车厢 列车 音乐 绿水青山 低碳生活 能耗 路网 运营里程'],
   bowl:['捧起彩陶盆','转看舞蹈纹 · 盛水看倒影','器','舞蹈纹彩陶盆 陶器 青海'],
   commute:['树荫街','街边看骑车人和公交车 · 读两张街头照片','','自行车 公共汽车 交通 车流 街市'],
   rail:['大江飞虹','桥上列车 · 听车轮随远近变化','音','铁路 高铁 列车 火车']
 }
 function directory(){
   const records=[]
   for(const site of Object.values(lookup)){
     const [name,description,kinds='',tags='']=encounters[site.id]||[site.name]
     const when=site.epoch||at(site.pin[0])[1]
     const context=description||site.works.slice(0,2).map(id=>DB[id].name).join('　·　')||site.name
     const item={name,kind:kinds.includes('音')?'音':kinds.includes('器')?'器':'境'}
     const desc=when+'　·　'+context
     const filter=[...kinds].map(k=>mediaLabel[k]).filter(Boolean)
     records.push({str:[name,desc,site.name,tags,...filter].join(' '),filter,
       label:name,html:objectLine(item,desc,'site:'+site.id)})
   }
   return records
 }
 function encounter(id){
   if(!Object.hasOwn(lookup,id))return
   const state={focus:id,fromSource:'寻访'}
   if(id==='moon')state.cadence=true
   if(id==='redBoat')state.listen='flute'
   if(id==='chaoBank')state.listen='tide'
   if(id==='nightBell')state.listen='bell'
   visit({type:'shan',state})
 }
 return {selection,destination,open,context,signature,locate,directory,encounter}
})()
