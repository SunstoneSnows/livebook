// History is read from a place, a surviving object, a later image or a document.
// The printed illustrations are viewed in the user's own local books. No
// extract of a textbook is bundled into this catalogue or fetched elsewhere.
window.ShanWitness=(()=>{
 'use strict'
 const streetPhotos=[
       [2,[9.85,40.66,28.4,10.95],'曾经的“自行车王国”'],
       ['近处是密密的车把和车筐。越过骑车人的肩头，几辆公交车也在路上。'],
       [3,[9.8,54.2,28.4,11.85],'汽车进入千家万户'],
 ]
 const streetReading={
   title:'两张街景',era:'历史八下 · 美术六上',
   lines:[
     ['只看前排，能说整条路上都是自行车吗？'],
     streetPhotos[0],
     ['让照片的上半幅也入画。越过骑车人的肩头，远处还有什么车？'],
     streetPhotos[2],
     ['入夜，车灯沿着弯道排成了长队。两张照片都没有注明地点和年份，不能据此认定拍的是同一条街的前后变化。'],
     ['美术课本里，画家在同一处河岸试了两种取景。换成小框，哪些船留在画里，哪些船到了画外？'],
     [4,[8.7,0,85.9,24.8],'美术六上 · 风景写生取景示意图']
   ]
 }
 const railNetwork=['railWalk','到江边看列车','站在岸上，能看清一节节车厢。把目光移到全国高铁图，细细的红线还保留了什么？']
 const railEnergy=['同样完成一百万换算吨公里，哪一年和 2019 年用的能源一样？点年份比一比。']
 const village=['2018 年，黄文秀请来技术员教乡亲们管果树，和大家一起修补路面，又联系果商。八年级下册历史第 117 页写到驻村干部，黄文秀的名字就在其中。']
 const writing=['写一条路，可以写雨天车轮打滑，也可以写收果的大车开进了屯子。要是想写一个人的执着，你会选哪件事？']
 const subjects={
   harbourLights:{
     title:'香港，璀璨的明珠',era:'三年级上册 · 第 19 课',
     editions:[[0,'读课文'],[1,'看港湾'],[2,'读历史']],
     lines:[
       ['当代维港拟景。试着只用一个词说说，天暗下来以后，眼前的海湾有什么不同。'],
       ['starPier','看水里的灯','一盏灯落进水里，变成了多少点光？等一艘船横穿过去，再看看它们。'],
       ['promenade','看岸上的灯','楼里的灯停在一扇扇窗里，马路上的灯却接成了流动的线。写这两种光，你会选一样的动词吗？'],
       ['harbour','退到海面上','课文第 79 页把海湾、道路和大楼写在一起。找出能把这几处景色连起来的关键句。'],
       ['再读第 78 页，圈出写贸易、美食的关键句。白天也能称香港为“璀璨的明珠”吗？'],
       ['文中提到的金紫荆雕塑，纪念的是 1997 年香港回归祖国。今天海湾里的楼群与当年的照片有何不同？']
     ]
   },
   wenxiu:{
     title:'青春之光',era:'祝红蕾 · 2024 年报道',
     editions:[[0,'课文'],[3,'选材'],[4,'历史']],
     passages:{village,writing},
     lines:[
       ['广西百坭村那用屯，砂糖橘熟了。'],
       ['fruitRoad','到橘树下','透过枝叶，顺着山路往下看。过去是砂石路，小商贩每趟收的果子少。如今经销商能开大车进屯了。'],
       village,
       ['2019 年 6 月，黄文秀在返村途中遇山洪殉职。那年冬天，乡亲们等到了这条水泥路。'],
       ['baini','回望果园','读《青春之光》第 103 页。班统茂一见黄文秀就绕道走。后来，他怎么成了带头办合作社的人？'],
       writing
     ]
   },
   jiahu:{
     title:'骨管上的小孔',era:'河南舞阳 · 贾湖遗址',
     editions:[[0,'音乐二上'],[2,'音乐七上'],[4,'历史'],[5,'美术']],
     lines:[
       ['一排骨管可以吹出高低不同的声音。倘若手里只有一根呢？'],
       [0,[5.1,40.6,34.9,13.7],'音乐二上 · 贾湖骨笛'],
       ['boneFlute','拿近看看','这里参照出土编号 M282:20 的骨笛拟制。把较粗的一端朝左，竖屏时朝上。从粗端看过去，第一眼能数到几个孔？'],
       ['研究者从细端给七个主孔编号。第七孔旁还藏着一个小孔。有人推测它与调音有关，它的用途仍有不同解释。'],
       ['先按“筒音”，听主孔都闭着时的声音。再从第七孔起，逐个打开。哪一步的音高变化最小？'],
       ['今天常用的十二平均律把半音分成一百音分。从开第六孔到开第五孔，相差一百五十二音分。最后开第一孔时，音高一下升了三百音分。'],
       ['音高按论文测音表换算，用今天的合成音比较相邻两音。单凭这支骨笛，无法知道当时人们吹过什么曲子。'],
       [2,[8.6,38.8,38,17.8],'音乐七上 · 同页另有曾侯乙编钟'],
       ['marshFlute','回到水岸','眼前的水岸与鸟群是想象。能从遗址中找到哪些证据，了解人们怎样在坚硬的材料上留下痕迹？'],
       [4,[11.6,60.9,81.8,24.5],'历史七上 · 刻符龟甲和骨笛']
     ]
   },
   fangsheng:{
     title:'商鞅方升',era:'战国秦国制 · 秦朝加刻',
     editions:[[0,'变法原页'],[2,'统一原页']],
     lines:[
       ['两个人来买粟。一个装得冒了尖，一个装到与器口齐平。都说自己买了一升，差的那一把粟在哪里？'],
       ['grainMeasure','量一升粟','把多出的粟粒刮去，翻过方升找一找两次刻下的字。'],
       [0,[62.7,49.1,31.5,12.5],'商鞅方升 · 上海博物馆藏'],
       ['器壁的“十八年”指秦孝公十八年，公元前 344 年。商鞅监制这件方升时，在器壁上刻明了一升的大小。实物容积为 202.15 毫升，约为今天一升的五分之一。'],
       ['器底的“廿六年”指秦始皇二十六年，公元前 221 年。“廿”读 niàn，就是二十。两次刻字用不同君主的在位年数纪年，前后相隔一百二十三年。'],
       ['秦统一六国后，要以秦制为基础，在全国统一度量衡。诏书就加刻在这件旧量器的底部和另一侧。'],
       [2,[54,47,39,20],'铜量与铜权 · 这里的铜量是另一件器物'],
       ['若有人说“一粒粟”，伸手就能拈出来。换成“一升粟”，得用什么器具？再换成“一千克粟”呢？'],
       [5,[8.3,47,79,23],'语文七上 · 数词和量词'],
       ['同是青铜器，编钟上的字有的标明音名。想一想，单看器物的形状和花纹，能读出这些信息吗？'],
       [4,[44.3,25,26.3,22.7],'美术四上 · 曾侯乙编钟铭文局部'],
       ['到了北宋，画家笔下的城门内外挤满了车马和行人。货物运到别处，买卖双方要事先约定好什么？'],
       [3,[9.7,39.8,79.6,18.7],'历史选必二 · 《清明上河图》局部'],
       ['market','走上汴京虹桥','到北宋的街市看看，身边有哪些运货的办法。']
     ]
   },
   nanStar:{
     title:'天上有颗“南仁东星”',era:'王宏甲 · 传记导读',
     editions:[[0,'语文原页'],[5,'美术原页']],
     lines:[
       ['贵州平塘，群山里藏着一个洼地。南仁东和同事们在这里，安放了一架口径 500 米的望远镜。'],
       ['fast','拉远看大窝凼','六座塔拉出的索会合在一个小舱上。看这只舱移动时，下面的暖色区域也在移动。'],
       [3,[0,78,100,21.7],'语文八上 · 俯看中国天眼'],
       ['feed','推近看馈源舱','为追踪天体，反射面局部变形。馈源舱跟着焦点移动，接收汇聚来的射电波。'],
       ['回到 2015 年实验舱首次升起的那一刻。南仁东抬起右手。要是你来拍，会把镜头留给舱，还是留给那只手？'],
       [2,[36,27,51,26],'升舱那一刻 · 读人物动作'],
       ['loopRim','沿着圈梁看','次年，南仁东站在圈梁上落了泪。王宏甲设想用电影镜头追着泪滴往下看。哪一句写身边人看见的事，哪一句让想象接了下去？'],
       [4,[35,44,52,28],'圈梁上 · 找出作者设想的镜头'],
       ['sky','另看山巅天线','这座虚构的观测站里，天线整个转动。你能看出两种望远镜怎样望向不同方向吗？']
     ]
   },
   cosmosEdge:{
     title:'宇宙的边疆',era:'卡尔·萨根 · 科普导读',
     lines:[
       ['先把自己放在星系之间，再跟着萨根，一路回到银河系、太阳系，最后看见地球。'],
       ['sky','望向天线','课文写到，有些恒星会发出射电波。肉眼看不见这种波，人们能用射电望远镜接收它。'],
       [1,[25,6,64,23],'恒星的光 · 重读射电波一段'],
       ['往下读一读。从恒星发出的波，写到别的星球上也许有生命，哪些词提醒你，作者已经开始想象？'],
       ['observer','走到人身边','先看脚下的地面，再抬头看天空。为什么从宇宙深处出发，最后却把这么多话留给地球？'],
       [2,[10,36,65,38],'回到地球 · 读课文结尾'],
       ['stars','再看诗中星汉','曹操望海，星汉仿佛从海里涌出。一个“若”字，把眼前所见带到了多远？']
     ]
   },
   banpo:{
     title:'半坡的屋与陶',era:'新石器时代 · 陕西西安',
     lines:[
       ['站在屋外，能看见的是草顶。住在屋里的人，脚下还要往地下走几步。'],
       [0,[5.9,14.8,28.8,18.6],'半地穴式房屋复原图'],
       ['距今约六千年的半坡遗址里，还留下了骨渔叉、渔网坠。'],
       [0,[29.5,50.8,58.9,20.2],'在半坡遗址出土的工具'],
       ['pots','去看制陶人','低头看看盆。鱼离开了河水，又出现在哪儿？'],
       [1,[29.7,57.3,24,14],'半坡出土的人面鱼纹陶盆'],
       [3,[5.5,13.2,42.8,23.5],'半坡出土的变体鱼纹彩陶盆'],
       ['bowl','转一转另一只陶盆','这件器物出土于青海大通。沿内壁找一找牵着手的人。']
     ]
   },
   danceBasin:{
     title:'舞蹈纹彩陶盆',era:'新石器时代 · 青海大通',
     lines:[
       ['手牵手的舞者分成三组。转动陶盆，数一数他们是怎样围成一圈的。'],
       [0,[46,39.5,46,21.9],'舞蹈纹彩陶盆 · 中国国家博物馆藏'],
       ['实物于 1973 年在青海大通县上孙家寨出土。盛水看人影，是美术课本给出的观察方法。'],
       [0,[14.2,49,27.4,14.3],'教材中的盛水示意图'],
       ['bowl','把陶盆捧起来','沿盆口拖动，或轻触盆内观察倒影。'],
       ['pots','回到制陶者身旁','卷中的人物姿态、器物尺寸与色泽经过想象。']
     ]
   },
   anji:{
     title:'赵州桥',era:'隋代始建 · 河北赵县',
     editions:[[0,'语文三下'],[2,'语文八上']],
     lines:[
       ['沿着水面找桥洞，再把目光抬高一点。大拱的两肩，还能透过几处天光？'],
       [0,[0,0,100,32.8],'三下《赵州桥》· 洨河上的石拱'],
       ['zhao','退到岸边','换个距离，把两岸和水中的倒影一起收进眼里。桥面和大拱，哪条线更平缓？'],
       [4,[57.53,13.58,31.99,14.3],'高中《艺术与科学》· 建筑艺术'],
       ['平时，河水从大拱下流过。水涨到小拱时，这四处空当也能过水。岸边的涨落只示意水能从哪里通过，水位与流速均为设想。'],
       [5,[8,49.6,80,29],'八上《中国石拱桥》· 从虹写到洨河'],
       ['zhaoArch','到拱下仰望','从岸边看是一道弧。走到下面，顺着石缝看过去，茅以昇说的二十八道拱圈是怎样并排的？'],
       [2,[12.5,15.6,80,28.5],'八上《中国石拱桥》· 大拱和小拱'],
       ['zhaoDeck','走上桥面','脚下的坡很缓。三年级课本把目光从桥洞移向石栏，写起了龙的动作。'],
       [1,[11.2,4.6,81.5,21.5],'三下《赵州桥》· 栏板上的龙'],
       ['中国国家博物馆藏的一块栏板上，两条龙的前爪碰到了一起。课文里，哪几个字让你看出它们正朝哪里望？'],
       [3,[12.05,31.6,80.15,33.86],'历史七下 · 隋代工匠李春与赵州桥'],
       ['历史课本里，这座桥已有一千四百多年。再看《中国石拱桥》第 109 页的注释，茅以昇写这篇文章时，桥有多老？']
     ]
   },
   yingxi:{
     title:'乡间皮影',era:'当代 · 原创影鹤',
     editions:[[0,'美术三下'],[1,'高中工艺']],
     lines:[
       ['灯在幕后，看戏的人坐在幕前。幕上的鹤，身上哪几处透出了灯光？'],
       ['curtain','到幕前看光与色','镂空处透出原来的灯色。两片染色的皮子叠在一起，颜色怎样变深？'],
       [1,[35,25.2,53.8,26.8],'高中《工艺》· 镂刻'],
       [1,[35,59.4,53.9,23.2],'高中《工艺》· 敷彩'],
       ['wings','绕到幕后','操纵的人看的是背面。拨杆连在鹤的哪几处？每个接头能往哪边转？'],
       [2,[10.9,4.6,54.6,44.2],'高中《工艺》· 缀结与操作杆'],
       ['课本里，三根杆连着孙悟空的两手和脖子。影鹤是为这座戏台新做的，杆和关节另行设计，不照某出戏的人物或演法。'],
       ['shadow','靠近影鹤 · 换纸人','拖一拖颈和翅，转到哪里就转不动了？点「换纸人」接关节、摆动作，在「更多」里取纸样。'],
       [0,[3.7,23.8,43.2,61.2],'美术三下 · 仕女皮影的关节'],
       ['三年级课本用陕西宝鸡的现代仕女皮影讲关节。顺着箭头找到她的关节，再回到影鹤身上数一数。']
     ]
   },
   riverBridge:{
     title:'一座桥连接南北',era:'1957 年 · 武汉',
     lines:[
       ['铁路沿江南北延伸。在武汉，隔江相望的两条路怎样连起来？'],
       [0,[10.1,31.1,75.1,47.2],'第一个五年计划期间工业交通建设主要成就分布图'],
       ['1957 年，武汉长江大桥建成。图中用桥的符号，标出了长江两岸相连的地方。'],
       ['railUnder','走到桥下','换到今天，在桥洞里听一听头顶的列车和江水。'],
       ['barge','从北宋漕船望虹桥','桥上是路，桥下也是路。']
     ]
   },
   autumn:{
     title:'故都的秋',era:'郁达夫 · 1934 年 · 读景',
     editions:[[0,'教材原文']],
     lines:[
       ['从同一座院子里，找两处蓝色。'],
       ['hutong','门外','向亮处看。门框截去了多少院墙，又留下什么？'],
       ['locust','槐荫下','坐低一点，从枝叶之间，抬头去找一角天。'],
       ['morning','墙腰','把目光从天上收回来。几朵牵牛花，也能让人想到高远的天吗？'],
       ['文中设想的清晨与别处秋景，未必同日。这里取意于散文，院落和花木位置是想象。']
     ]
   },
   jingzhang:{
     title:'山间的折返',era:'晚清 · 京张铁路',
     lines:[
       ['沿着下方的铁路线看过去。车身全部进入车站，先进去的一头停在最里面。再开动时，哪一头先出来？'],
       [0,[39,67.1,48.4,17.8],'京张铁路“人”字形线路 · 教材图版'],
       ['照片中有两列车。卷里单独跟随一列，观察两端的机车怎样在车站换向，沿另一条线继续上坡。'],
       ['turnout','从上方看折返','注意哪一段轨道先后走了两次。'],
       [1,[36.8,49.1,53,17.9],'1881 年与 1909 年 · 两条铁路'],
       ['詹天佑主持修建的京张铁路于 1909 年建成。青龙桥附近的山势陡，线路折返能延长爬坡的路程。'],
       [2,[36.8,6.9,53,19.6],'驿传、民信局与近代邮政'],
       ['inn','回到古道','在铁路出现以前，一封信怎样去远方？'],
       ['train','坐到今天的车窗边','桥梁、楼房和山影，哪一样从窗前掠过得最快？']
     ]
   },
   railway:{
     title:'高铁过江',era:'当代 · 中国高速铁路',
     editions:[[0,'历史原页'],[7,'语文原页']],
     passages:{network:railNetwork,energy:railEnergy},
     lines:[
       ['近处的桥柱一根根从窗外闪过。远处的楼房和山，像是陪着我们走了好长一段。'],
       ['train','坐到窗边','听车轮声，看桥上的构件怎样掠过江面。'],
       [0,[53.3,21.6,34.2,18.5],'行驶中的京津城际高速列车'],
       ['2008 年 8 月 1 日，京津城际铁路通车运营。翻开课本，找一找北京和天津。'],
       railNetwork,
       [1,[7.2,5.4,81.4,47.6],'八下历史 · 高铁图截至 2024 年 12 月'],
       [6,[10.6,12.2,50.1,29.8],'高中历史 · 高铁图截至 2025 年 12 月'],
       ['两幅图相隔一年，红线都只画出主要高铁线路。全国高铁一共有多长？答案在高中课本的前一页，留心分辨“高速公路”和“高速铁路”。'],
       [5,[36.4,77.4,53.3,12.8],'高中历史 · 2025 年底高铁运营里程达 5 万千米'],
       ['5 万千米说的是高铁。再看语文课本里的国家铁路，运货的列车也算在内。'],
       railEnergy,
       [7,[24.2,9,62.6,21.4],'八下语文 · 对照上图的蓝色柱'],
       ['这里比较的是单位运输工作量的能耗。从这些数，能知道眼前这一班车用了多少电吗？'],
       ['从远行回到每天出门。课本里还有两张街头照片。先看最前面的人，再把目光移向街道深处。'],
       ...streetPhotos,
       ['入夜，车灯沿着弯道排成了长队。两张照片都没有注明地点和年份，不能据此认定拍的是同一条街的前后变化，也无法把它们定位到窗外的江桥。'],
       ['commute','走到树荫街','到想象中的街边，看车从哪里来、往哪里去。'],
       ['switchback','看晚清京张铁路','看山中一列火车怎样折返。'],
       ['inn','回到元代古道','走一趟远路，马和人在哪里歇脚？']
     ]
   },
   bells:{
     title:'曾侯乙编钟',era:'战国早期 · 随州',
     lines:[
       ['在历史课本第 49 页的原图里，沿曲尺形钟架的转角数过去，三层八组，大钟离地面最近。'],
       [0,[11.9,61.4,80.7,24],'随州出土的整套编钟'],
       ['1978 年出土的这套编钟共有六十五件。铭文里既有钟的编号，也有音名。'],
       ['先敲钟面下部正中，再往旁边敲。正鼓部和侧鼓部敲出的音高不同，听到的分别是正鼓音和侧鼓音。这就是“一钟双音”。'],
       ['从下面看，钟口像两片瓦合在一起。敲在不同位置，容易激起不同的振动。两音常相隔大三度或小三度。'],
       ['metal','走近示意钟架','这里的二十四口钟选用原器中层甬钟的测音数据，按正鼓音从低到高另排。点同一口钟鼓部的两处，再用「正鼓音」「侧鼓音」对听。听到的是合成音，未用出土编钟的录音。'],
       ['试敲示意架最下排从左数第三口。测音表中编号为 M-3-8，正鼓音 256.4 Hz，侧鼓音 304.0 Hz。换到左邻那口，两个音之间的距离有没有变化？'],
       ['编号与频率据西口矶春、内藤孝敏发表于《日本音响学会志》1998 年第 9 期第 672 页的图 2，沿用 1978 年的测音结果。'],
       ['pine','去松下听琴','一口口钟各自悬挂，七根琴弦却共用一块面板。']
     ]
   },
   silk:{
     title:'张骞通西域',era:'西汉 · 河西走廊',
     lines:[
       ['一面是关城留下的土墙，一面是画里正要启程的人。'],
       [0,[47.7,17.7,36.8,16.4],'玉门关遗址'],
       ['公元前 138 年，张骞从长安出发，想联络大月氏。公元前 126 年，他回到长安，带回了西域各地的见闻。'],
       [0,[7.4,55.8,36.7,24.6],'敦煌壁画中的汉使 · 唐人所绘'],
       ['画里的人物来自西汉，画下这个场面的却是数百年后的唐人。'],
       ['caravan','走近驼队','使者出行与沿途商旅，目的各不相同。'],
       [1,[8.2,57.4,78.9,18.2],'丝绸之路示意图'],
       ['innRain','回到渭城','王维写到的阳关，也在河西。劝酒的地方却远在东边。']
     ]
   },
   south:{
     title:'江南的开发',era:'三国至南朝',
     lines:[
       ['水田从何而来？翻开山地，疏通水道，才有了可以耕作的田。'],
       ['field','去田边','西晋末年以来，北方人口大批南迁。迁来的人与当地居民一道开垦、修筑水利，改进稻作。'],
       [0,[24,44.6,64,25.8],'江南地区的开发'],
       ['spring','循溪入桃源','陶渊明让村中人自述先世避秦时乱的往事。故事里的人为什么迁来，与课本记载的迁徙可以分开读。'],
       ['lotusSong','回望汉乐府中的采莲人','在这之前，歌谣里已经有一片江南水泽。']
     ]
   },
   canal:{
     title:'隋唐大运河',era:'洛阳 · 江都 · 余杭',
     lines:[
       ['从洛阳沿水南下，在江都一带，运河与长江相遇。'],
       [0,[13,45.9,51,35.7],'隋朝大运河示意图'],
       ['605 年起，隋朝利用旧河道开挖新渠，北达涿郡，南至余杭。开凿这样的水道，耗费了大量人力。'],
       ['ferry','回到长江渡口','李白送友人去的广陵，就是今天的扬州。诗中的船沿长江东去。'],
       [1,[24.7,30.9,46.1,21.6],'洛阳 · 含嘉仓粮窖遗址'],
       ['河道改变了粮食运往何处。含嘉仓里留下的粮窖，能让人看见水路上运的是什么。'],
       ['barge','到北宋汴河的船上','再往后数百年，张择端笔下，船工正设法让满载的船穿过虹桥。'],
       ['market','从桥上往下看','从岸边和船上看同一条水路，最紧要的地方会变。']
     ]
   },
   post:{
     title:'四方驿路',era:'元代 · 驿站与急递铺',
     lines:[
       ['同一条古道上，有办差的使者，也有赶路的旅人。天色将晚，他们能住进同一家驿站吗？'],
       ['inn','走到驿站前','驿站为公差人员提供交通、食宿和生活用品。紧急公文还可以由急递铺逐站接力。'],
       [0,[11,62,78,22.6],'教材中的驿站与急递铺'],
       ['horse','循马蹄声走近','马致远只写了“古道西风瘦马”。从这句话，还看不出行人的身份。'],
       ['caravan','看河西商旅','换一条路，回到汉代的河西。']
     ]
   }
 }
 function current(id){return Object.hasOwn(subjects,id)}
 // Keep a photograph separate from the local textbook: the subject,
 // capture date and attribution travel with it in the offline edition.
 function photo(item){
   const el=document.createElement('figure'),caption=document.createElement('figcaption')
   const toggle=document.createElement('button'),image=new Image(item.w,item.h)
   el.className='shan-record'
   const source=(href,label)=>{
     const anchor=document.createElement('a')
     anchor.href=href;anchor.textContent=label;anchor.target='_blank';anchor.rel='noopener noreferrer'
     return anchor
   }
   image.alt=item.caption
   image.src='art/'+item.photo+'.jpg'
   toggle.type='button'
   toggle.append(image)
   function zoom(value){
     toggle.setAttribute('aria-expanded',String(value))
     toggle.setAttribute('aria-label',(value?'缩小':'放大')+item.caption)
   }
   zoom(false)
   toggle.onclick=()=>{
     zoom(toggle.getAttribute('aria-expanded')==='false')
     const body=el.parentElement
     body.scrollTop+=el.getBoundingClientRect().top-body.getBoundingClientRect().top-body.clientHeight*.08
   }
   caption.append(item.caption,document.createElement('br'),source(item.url,item.credit),' · ',
     item.terms?source(item.terms,item.license):item.license)
   el.append(toggle,caption)
   return el
 }
 // The print is always fetched directly from the local book. The
 // reader can leave the detail for its original, uncropped page.
 function plate(id,index,box,note){
   const edition=booksFor(id)[index]
   const row=document.createElement('button')
   row.className='shan-facsimile'
   row.dataset.shan='entry:'+id+'.'+index
   row.setAttribute('aria-label',note+'，翻到课本第'+edition.page+'页')
   if(window.PrivateBooks){
     const [x,y,w,h]=box
     const art=document.createElement('span')
     const img=new Image()
     art.style.aspectRatio=(w/h*.707).toFixed(4)
     img.style.width=(10000/w)+'%'
     img.style.left=(-100*x/w)+'%'
     img.style.top=(-100*y/h)+'%'
     img.alt=note
     img.onerror=()=>{art.hidden=true}
     art.hidden=true
     img.onload=()=>{art.hidden=false;art.style.aspectRatio=w/h*img.naturalWidth/img.naturalHeight}
     art.append(img);row.append(art)
     PrivateBooks.plate(img,edition).then(ok=>{if(!ok)img.dispatchEvent(new Event('error'))})
   }
   const caption=document.createElement('small')
   caption.textContent=note+'　·　第 '+edition.page+' 页'
   row.append(caption)
   return row
 }
 // A reversible change of framing on the original print. Preserve image
 // scale and the reader's place. The caption always opens the full source.
 function framing(row,restored){
   const art=row.querySelector('span')
   if(!art)return row
   const figure=document.createElement('figure'),button=document.createElement('button')
   figure.className='shan-framing'
   button.className='shan-aperture';button.type='button'
   const hint=document.createElement('small')
   function reveal(open){
     button.setAttribute('aria-expanded',String(open))
     hint.textContent=open?'只看前排':'展开整张照片'
     button.setAttribute('aria-label',hint.textContent)
   }
   button.onclick=()=>reveal(button.getAttribute('aria-expanded')!=='true')
   button.append(hint,art)
   button.hidden=true
   art.querySelector('img').addEventListener('load',()=>{button.hidden=false})
   art.querySelector('img').addEventListener('error',()=>{button.hidden=true})
   figure.append(button,row)
   reveal(restored?.open??false)
   return figure
 }
 // A single series redrawn from the national railway bulletins. The book
 // also prints a separate series for the main business. Keep them distinct.
 function energyChart(body,restored){
   // Hundredths of a tonne of coal equivalent per million converted t·km.
   const values=[394,423,408,394,381,386]
   const section=document.createElement('section'),figure=document.createElement('figure')
   section.style.marginTop='1.25em'
   figure.style.cssText='margin:.72em auto 0;max-width:365px;text-align:center'
   const prompt=document.createElement('p'),title=document.createElement('figcaption')
   prompt.textContent=railEnergy[0]
   title.style.cssText='margin:.9em 0 .32em;line-height:1.7;font-size:max(.83em,13px);letter-spacing:.055em'
   title.innerHTML='国家铁路单位运输工作量综合能耗<br>吨标准煤／百万换算吨公里'
   const graph=document.createElement('div'),result=document.createElement('output')
   graph.style.cssText='display:flex;position:relative;font-variant-numeric:tabular-nums'
   graph.setAttribute('role','group')
   graph.setAttribute('aria-label','选择年份，与 2019 年比较')
   const peak=Math.max(...values),levels=values.map(n=>28+peak-n)
   const line=levels.map((h,i)=>[50+100*i,h].join(',')).join(' ')
   graph.innerHTML='<svg aria-hidden="true" viewBox="0 0 600 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100px;pointer-events:none">'+
     '<path d="M50 '+levels[0]+'h500" stroke="#fff5d577" stroke-dasharray="5 5"/>'+
     '<polyline fill="none" stroke="#e4d4ac" stroke-width="1.4" vector-effect="non-scaling-stroke" points="'+line+'"/></svg>'
   result.style.cssText='display:block;line-height:1.6;min-height:1.6em;letter-spacing:.04em;font-size:max(.82em,13px);color:#fff1c7'
   const entries=values.map((n,i)=>{
     const button=document.createElement('button')
     button.type='button'
     button.style.cssText='position:relative;display:block;flex:1;height:112px;padding:0;min-width:0;font-size:max(.78em,12px);letter-spacing:0'
     button.setAttribute('aria-label',(2019+i)+' 年，'+(n/100).toFixed(2)+' 吨标准煤／百万换算吨公里')
     button.innerHTML='<span style="position:absolute;inset-inline:0;top:'+(Math.min(levels[0],levels[i])-23)+'px">'+(n/100).toFixed(2)+'</span>'+
       '<i style="position:absolute;top:'+levels[i]+'px;left:50%;width:6px;height:6px;border-radius:50%;background:currentColor;transform:translate(-50%,-50%)"></i>'+
       '<span style="position:absolute;inset-inline:0;bottom:7px">'+(2019+i)+'</span>'
     button.onclick=()=>choose(i)
     graph.append(button)
     return button
   })
   function choose(i){
     entries.forEach((button,j)=>{
       button.setAttribute('aria-pressed',String(i===j))
       button.style.color=i===j?'#ffdb91':''
       button.querySelector('i').style.outline=i===j?'1px solid currentColor':''
       button.querySelector('i').style.outlineOffset='3px'
     })
     const change=values[i]-values[0]
     body.dataset.energyYear=String(2019+i)
     result.value=i===0?'以 2019 年的 3.94 为起点':!change?(2019+i)+' 年和 2019 年一样，都是 3.94':
       (2019+i)+' 年比 2019 年'+(change>0?'多':'少')+' '+(Math.abs(change)/100).toFixed(2)+' 吨标准煤'
   }
   figure.append(title,graph,result)
   section.append(prompt,figure)
   const index=restored?.energyYear-2019
   choose(entries[index]?index:0)
   return section
 }
 function mount(el,id,mark,site){
   const street=id==='railway'&&site==='commute'
   const s=street?streetReading:subjects[id]
   const editions=s.editions||[[street?2:0,street?'历史原页':id==='bells'?'历史七上 · 49 页':'课本原页']]
   el.dataset.work=id
   el.hidden=false
   el.innerHTML='<div class="shan-byline"><b>'+s.title+'</b><small>'+s.era+'</small><button data-shan="closeText" aria-label="收起史料">'+icon('back',15)+'收起</button></div>'+
     '<div tabindex="0" class="shan-fragments shan-evidence" role="region" aria-label="'+s.title+'史料"></div>'+
     '<div class="shan-proof">'+editions.map(([i,label])=>'<button data-shan="entry:'+id+'.'+i+'">'+label+'</button>').join('')+
     (street?'<button data-shan="entry:railway.4">美术原页</button>':'<button data-shan="study:'+id+'">纪年与出处</button>')+'</div>'
   TextbookNotes.mount(el,id,{after:el.querySelector('.shan-byline')})
   const body=el.querySelector('.shan-fragments')
   for(const line of s.lines){
     const [first,text,note]=line
     if(line===railEnergy)body.append(energyChart(body,mark))
     else if(typeof first==='number'){
       const row=plate(id,first,text,note)
       if(street||id==='railway'&&(first===1||first>=5)||id==='anji'||id==='yingxi'||id==='nanStar'||id==='fangsheng'||id==='jiahu')row.classList.add('shan-source-color')
       body.append(street&&first===2?framing(row,mark):row)
     }else{
       const item=document.createElement('p')
       if(text){
         const action=document.createElement('button')
         action.dataset.shan='witness:'+first;action.textContent=text
         item.append(action,'　',note)
       }else item.textContent=first
       body.append(item)
     }
   }
   for(const [key,line] of Object.entries(s.passages||{}))body.children[s.lines.indexOf(line)].dataset.passage=key
   if(id==='harbourLights'){
     const section=document.createElement('section')
     section.className='bay-music';section.dataset.passage='song'
     section.innerHTML='<p>五上音乐 · 《东方之珠》</p><p>听到旋律转折时，记下时间。第二次听时，用手指在桌上轻叩鼓点，想想哪里该把声音放轻。两次转折之间，你会让画面停在海上，还是移向灯火？</p><div data-hear="pearl"></div><p><button data-shan="entry:harbourLights.3">读简谱</button>　<button data-shan="entry:harbourLights.4">读五线谱</button></p>'
     body.append(section)
     window.ShanMusicEar?.mount(section)
     const drawing=document.createElement('p')
     drawing.dataset.passage='together'
     drawing.innerHTML='<button data-shan="entry:harbourLights.5">看美术原页 · 众人拾柴</button>'
     body.append(drawing)
     window.ShanBayStudy?.mount(body)
   }
   if(id==='banpo'||(id==='jiahu'&&site==='marshFlute'))window.ShanFirstFarms?.mount(body,id,mark)
   if(mark)ShanRead.restore(body,mark)
   return body
 }
 return {mount,current,subjects,plate,photo}
})()
