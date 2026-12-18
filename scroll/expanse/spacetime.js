// These are views into the existing landscape. A period is a broad part of
// the scroll. Only the scene itself supplies a date or a place name: nearby
// brushstrokes may represent different cities or even different centuries.
window.ShanTime=(()=>{
 'use strict'
 const {lookup,eras,at}=ShanPlaces
 const windows=[
   [['ya','林间崖画','云南沧源 · 拟景'],['hearth','临水而居','新石器时代'],['pots','河畔制陶','史前聚落']],
   [['metal','击钟试音','钟架示意'],['chime','编钟初鸣','战国 · 乐器示意'],['reeds','在水一方','诗经 · 秦风']],
   [['caravan','河西商旅','汉 · 关塞'],['capes','东临碣石','汉末 · 海滨'],['lotus','江南采莲','汉乐府']],
   [['steppe','阴山下','北朝民歌'],['field','南山下','东晋 · 田园'],['orchid','曲水流觞','东晋 · 兰亭']],
   [['zhao','洨河石桥','隋建 · 赵州桥'],['he','黄鹤送别','唐 · 李白'],['guest','夜送客','唐 · 浔阳']],
   [['pine','松下听琴','北宋 · 画意'],['arch','虹桥市声','北宋 · 汴京'],['westLake','湖上烟波','宋 · 杭州']],
   [['qinRock','画中伯牙','元 · 王振朋'],['horse','古道西风','元 · 散曲'],['fu','富春山居','元 · 黄公望']],
   [['snowfall','独往湖亭','明末 · 西湖'],['gusu','姑苏桥市','清 · 徐扬画意'],['ripple','画中浔阳','明人画唐诗']],
   [['switchback','山间折返','晚清 · 京张铁路'],['beiping','北平槐荫','1934 · 散文拟景'],['rail','列车过江','当代想象']]
 ]

 // One row per continuous setting. The lens may stay at eye level within
 // it, including when turning from a person to the object in their hands.
 // The middle inscription dates the *view*, independent of what is being
 // read or listened to. The third field applies only to the wider view.
 const settings=[
   [0,'崖画·拟景','沧源','ya yaLook'],
   [0,'新石器时代·拟景','舞阳贾湖','marshFlute boneFlute'],
   [0,'新石器','聚落','hearth pots flame bowl'],
   [1,'战国·示意','钟架','chime metal'],
   [1,'诗经','蒹葭水岸','reeds reedPath reedIsle'],
   [2,'秦朝·拟景','秦市粮铺','qinMarket grainMeasure'],
   [2,'汉','河西关塞','desert caravan'],
   [2,'东汉末','海滨','capes compass grass foam stars'],
   [2,'汉乐府','江南水泽','lotus lotusSong fish'],
   [3,'北朝民歌','草原','steppe windGrass herd'],
   [3,'东晋·拟景','山阴兰亭','orchid cupBend'],
   [3,'桃源故事','田园','spring wine nets field'],
   [4,'隋建·示意','赵州洨河','zhao zhaoDeck zhaoArch'],
   [4,'峡江','三峡','kuimen baidi balcony skiff tarn'],
   [4,'唐诗·拟景','塞上','border sandRoad longRiver moonPass'],
   [4,'唐','渭城','innRain farewell road'],
   [4,'唐诗·拟景','黄鹤楼','he gate table ferry send'],
   [4,'唐','浔阳','guest poet player autumn playPipa'],
   [4,'唐诗','春江','moon moonRoom moonSkiff'],
   [4,'唐','枫桥','nightBell'],
   // This grouping follows the surviving Song copy. Its subject is the
   // Southern Tang banquet. Keep the two dates separate throughout.
   [5,'南唐','金陵','lanterns salon luteSeat hostSeat',false],
   [5,'北宋题画诗','竹外春江','warmRiver'],
   [5,'北宋画意','松下琴席','pine pineRed pineGreen playQin'],
   [5,'北宋','汴京','city wayfarer lane print press arch bazaar market bank watch wake barge'],
   [5,'北宋画意','青绿江山','jade jadeBridge jadeWalk'],
   [5,'南宋画意','寒江','cold fisher'],
   [5,'宋','西湖','westLake westBoat westCup westDyke westLotus'],
   [5,'宋','钱塘潮','chao chaoBank'],
   [5,'北宋','黄州','cliff redBoat redBank'],
   [6,'元曲','古道','inn horse'],
   [6,'元人画中','石上知音','qinRock boPlayer ziListener attendant playBoya'],
   [6,'元画','富春江','fu fuBoat fuHut fuFish fuWindow'],
   [6,'元','货埠','wharf'],
   [7,'明末','西湖','snowfall fire'],
   [7,'明人画中','画中浔阳','ripple studio peach'],
   [7,'清·画意','姑苏桥市','gusu guLane guBridge'],
   [8,'晚清·线路示意','关沟','switchback turnout'],
   [8,'民国·依文拟景','北平','beiping hutong locust morning'],
   [8,'当代·原创','乡间影戏','fair curtain wings shadow'],
   [8,'当代想象','山巅','sky observer fast feed loopRim'],
   [8,'2020 年初·拟景','百坭村','baini fruitRoad'],
   [8,'当代想象','街市','commute'],
   [8,'当代香港 · 拟景','维多利亚港','harbour starPier promenade'],
   [8,'当代想象','跨江桥','rail railUnder railWalk train']
 ]
 // Object and performance studies retain their own provenance even when
 // handled inside a different setting.
 const details={
   sky:'拟景',fast:'沙盘',feed:'沙盘',loopRim:'沙盘',
   ya:'沧源·拟景',yaLook:'沧源·拟景',
   bowl:'青海·彩陶拟制',metal:'试音示意',field:'东晋诗意',playBoya:'今拟',player:'唐式参照',playPipa:'示意',playQin:'今制示意',
   boneFlute:'骨笛·拟制',grainMeasure:'商鞅方升·示意',print:'北宋想象',press:'活板示意',peach:'明人笔下'
 }
 const bySite=new Map(),centres=eras.map(()=>[])
 for(const [period,epoch,area,ids,contemporary=true] of settings){
   const scene={period,area,epoch,contemporary}
   for(const id of ids.split(' ')){
     const s=lookup[id]
     if(!s||bySite.has(id))throw Error('请核对长卷中的地点 '+id)
     bySite.set(id,scene)
     // The existing search and the in-world inscription use the same date.
     s.epoch=details[id]||epoch
     if(s.limit>=200||s.r>=8)centres[period].push(s)
   }
 }
 const site=s=>typeof s==='string'?lookup[s]:s
 const setting=s=>bySite.get(site(s)?.id)
 const period=s=>setting(s)?.period??-1
 const epoch=s=>site(s)?.epoch||''
 function sameEra(s,index){
   const scene=setting(s)
   return !!scene&&scene.period===index&&scene.contemporary
 }
 function apart(a,b){
   const from=setting(a),to=setting(b)
   return !!(from&&to&&from!==to)
 }
 function area(eye,era=at(eye.x)){
   const index=eras.indexOf(era)
   let best=Math.min(82,Math.max(16,eye.span*.43)),label=''
   for(const s of centres[index]||[]){
     if(!sameEra(s,index))continue
     const d=Math.hypot(s.pin[0]-eye.x,s.pin[2]-eye.z)
     if(d<best&&(s.limit>=200||d<s.r*2)){best=d;label=setting(s).area}
   }
   return label||era[2]
 }
 // If an observer pans up to an older story that lives in a later
 // painting, the story has its own date even before the final approach.
 const earlier=[...bySite].filter(([,scene])=>!scene.contemporary).map(([id,scene])=>[lookup[id],scene])
 function story(eye){
   for(const [s,scene] of earlier)
     if(Math.hypot(eye.x-s.pin[0],eye.z-s.pin[2])<54)return scene
 }
 return {windows,setting,period,epoch,sameEra,apart,area,story}
})()
