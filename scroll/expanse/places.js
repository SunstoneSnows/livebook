// A work can have several addresses. An address can hold several works.
// Views store an aim point in metres, the height of the frame, yaw and pitch.
// No predecessor or successor is needed to enter any place.
window.ShanPlaces=(()=>{
 // The two railway models used to overlap in x. Allow the cutting to end
 // and a stretch of country to pass before the first modern tunnel.
 // Measure independent reaches once, regardless of their number of works.
 const pass=1404,oldBridge=1570,tile=200
 const cuttingEnd=pass+84,country=106,approach=175
 const deficit=cuttingEnd+country+approach-oldBridge
 const extra=tile*Math.max(0,Math.ceil(deficit/tile))
 const bridge=oldBridge+extra,sky=bridge+108
 // A new coastal reach after the old end. The railway offset is also a
 // published coordinate transform: do not translate existing addresses again.
 const coast=320,bay=sky+282
 const scroll=Object.freeze({
   extra,coast,bay,bridge,sky,street:bridge-116,end:sky+12+coast,east:bridge+210+coast,
   center:20+(extra+coast)/2,width:3900+extra+coast,
   modernStart:1370,pass,cuttingEnd,oldBridge,oldBank:1476
 })
 const eras=[
  [-1455,'远古','聚落',17],[-1080,'先秦','山野',0],[-735,'秦汉','山河',-74],
  [-385,'魏晋南北朝','山野',3],[30,'隋唐','山河',52],[410,'两宋','山河',10],
  [803,'元','山野',15],[1170,'明清','湖山',8],[oldBridge+extra/2,'近现代','山河',0]
 ]
 const spots=[
 // id, inscription, pin x y z, range, nearby gaze, works, words and attribution
 ['fair','乡间皮影',[1724,25,-117],29,[1724,-115,11.6,.018,.103],['yingxi'],null,349],
 ['curtain','灯下看戏',[1724,23.2,-116.9],6,[1724,-117,3.63,.021,.077],['yingxi'],null,46],
 ['wings','影窗背后',[1724.3,23.21,-117.45],4,[1724,-117.13,2.38,2.564,-.06],['yingxi'],null,9],
 ['shadow','鹤舞莲塘',[1724,23.19,-117],3,[1724,-117,1.63,0,.093],['yingxi'],null,5],
 ['border','塞上河山',[50,7,-225],57,[50,-226,57,.071,.176],['frontier','chusai'],null,376],
 ['sandRoad','雁过沙路',[41,8,-210],16,[41,-210,16,-.105,.309],['frontier'],['征蓬出汉塞','归雁入胡天','王维'],109],
 ['longRiver','长河落日',[55,6,-239],19,[55,-239,27,-.02,.123],['frontier','chusai'],['大漠孤烟直','长河落日圆','王维'],120],
 ['moonPass','关山月色',[15,10,-227],19,[15,-227,19,.399,.257],['chusai','frontier'],['秦时明月汉时关','万里长征人未还','王昌龄'],133],
 ['gusu','姑苏桥市',[1336,4.5,8],39,[1336,9,39,.668,-.194],['suzhou'],null,270],
 ['guLane','沿街看铺',[1336,3.24,25],14,[1336,25.6,4.08,.016,.129],['suzhou'],null,68],
 ['guBridge','桥头看船',[1336,6.4,8],10,[1340.91,8.494,3.4,-1.723,-.308],['suzhou'],null,47],
 ['ya','沧源崖画',[-1312.5,9.03,-49.89],31,[-1312.5,-47.55,14.2,.095,.221],['cangyuan']],
 ['yaLook','岩上的人形',[-1313.24,9.08,-49.82],6.25,[-1313.28,-49.75,4.23,.022,.442],['cangyuan'],null,41],
 ['zhao','赵州桥',[-109.375,9,243.75],47,[-109.375,263.75,20,.06,.071],['anji']],
 ['zhaoDeck','洨河桥上',[-119,10.1,243.75],14,[-119.375,243.75,3.55,-1.571,.126],['anji'],null,73],
 ['zhaoArch','石拱之下',[-109.375,5,247.25],12,[-112.75,243,3.46,1,.39,.12],['anji'],null,72],
 ['kuimen','三峡',[-111,48,-138],90,[-109,-139,125,.058,-.152],['sanxia','whiteKing'],['两岸连山','略无阙处','郦道元']],
 ['baidi','白帝城',[-91,34,-208],23,[-113,-208,23,-1.649,.355],['whiteKing','sanxia'],['朝辞白帝彩云间','千里江陵一日还','李白'],143],
 ['balcony','白帝临江台',[-106.7,30,-202],10,[-108.6936,-199.5758,3.56,2.623,-.317],['sanxia','whiteKing'],['有时朝发白帝','暮到江陵','郦道元'],51],
 ['tarn','潭边听峡',[-104,3,-112],17,[-108,-130,7.1,-2.84,.196],['sanxia','whiteKing'],['空谷传响','哀转久绝','郦道元'],108],
 ['skiff','峡中轻舟',[-100.5,2,-235],9,[-101,-233,2.26,2.99,.039],['whiteKing','sanxia'],['两岸猿声啼不住','轻舟已过万重山','李白'],51],
 ['he','黄鹤楼',[60,29,0],54,[60,6,50,-.185,.067],['tower','moon','canal'],['故人西辞黄鹤楼','烟花三月下扬州','李白']],
 ['guest','江头夜送客',[-58,3,110],24,[-58,109,11.25,.542,.152],['pipa','xunyang','lute'],['浔阳江头夜送客','枫叶荻花秋瑟瑟','白居易']],
 ['arch','汴河虹桥',[410,7,0],43,[410,3,35,.11,-.035],['qingming','canal']],
 ['nets','晒网滩',[-377.16,2.32,266.70],8,[-377.52,267.20,3.62,-.15,.059],['tao'],['武陵人捕鱼为业','陶渊明'],57],
 ['wharf','货埠',[703.03,2.41,247.87],9,[702.65,248.54,6.05,1.5,-.03],['fuchun'],null,59],
 ['steppe','敕勒川',[-454,14,-130],53,[-454,-130,48,1.21,.037],[],['敕勒川','阴山下','北朝民歌']],
 ['windGrass','草间仰望',[-448.5,11.15,-129],9,[-448.5,-129,5.8,1.369,.112],[],['天似穹庐','笼盖四野','北朝民歌'],83],
 ['herd','牛羊',[-454,11,-132],7,[-454,-132,4.4,1.17,-.136],[],['风吹草低见牛羊','北朝民歌'],62],
 ['orchid','兰亭雅集',[-302,2,139],24,[-301.6,136.1,9.2,.094,-.17],['lanting','shenlong'],['崇山峻岭','茂林修竹','王羲之'],246],
 ['cupBend','曲水流觞',[-302,.36,139],5,[-302,139,1.18,.18,-.48],['lanting','shenlong'],['一觞一咏','亦足以畅叙幽情','王羲之'],45],
 ['spring','武陵溪',[-385,6,16],70,[-385,13,52,-.18,-.11],['tao','farm','south'],['阡陌交通','鸡犬相闻','陶渊明']],
 ['snowfall','湖心亭',[1170,7,0],57,[1168.7,6,32,.246,-.1],['snow','lake','nut'],['天与云与山与水','上下一白','张岱']],
 ['qinMarket','秦市粮铺',[-868,5,-51],20,[-868,-51,4.36,-.44,.015],['fangsheng'],null,270],
 ['desert','河西走廊',[-735,13,-88],66,[-735,-80,55,.065,-.06],['silk','west','post']],
 ['chime','江汉钟声',[-1080,6,0],47,[-1080,1,22,.23,-.005],['bells','boya','qin']],
 ['marshFlute','贾湖水岸',[-1524,1,143],23,[-1524,140.8,5.12,.04,-.167],['jiahu'],null,183],
 ['hearth','河畔聚落',[-1455,6,17],49,[-1455,13,32,-.36,-.04],['banpo']],
 ['sky','山巅天线',[sky,50.6,-224],46,[sky,-224,40,.35,.116],['cosmosEdge','nanStar']],
 ['observer','观测员',[sky-4.6,39.5,-216.9],6,[sky-4.02,-216.7,4.4,-1.32,-.005],['cosmosEdge','nanStar'],null,58],
 ['fast','中国天眼',[sky+5.85,39.1,-217.5],2.9,[sky+5.85,-218.19,2.9,0,-.84],['nanStar'],null,23],
 ['feed','馈源舱',[sky+5.85,39.165,-217.5],.65,[sky+5.85,-218.0,1.22,0,-.581],['nanStar'],null,3.9],
 ['loopRim','圈梁',[sky+5.85,39.11,-216.29],1.47,[sky+5.85,-217.35,1.62,0,-.489],['nanStar'],null,4.1],
 ['train','临窗过江',[bridge-47,15.18,16],4,[bridge-46.64,17.25,2.3,-2.85,-.115],['railway'],null,5],
 ['railUnder','桥下听江',[bridge-40,2.6,12],7,[bridge-37.25,13.3,3.1,-1.74,.153],['riverBridge'],null,32],
 ['railWalk','江边步道',[bridge-40,3,24],11,[bridge-37.3,24,3.5,-1.15,.257],['riverBridge','railway'],null,77],
 ['switchback','京张铁路',[scroll.pass,13,-94],61,[scroll.pass,-94,55,.052,-.077],['jingzhang'],null,410],
 ['turnout','折返处',[1406,12.2,-94],8,[1407,-94,29.4,.194,.013],['jingzhang'],null,66],
 ['beiping','北平院落',[1522,7,-56],23,[1522,-54,28,.346,.061],['autumn'],null,348],
 ['hutong','巷口望院',[1523.9,5.6,-49.5],5,[1523.9,-50.6,3.42,0,.083],['autumn'],null,58],
 ['locust','槐荫下',[1521.25,6,-55],5,[1521.73,-55,3.85,-.74,.426],['autumn'],null,39],
 ['morning','墙腰牵牛',[1526.91,5.49,-55.3],3,[1526.78,-55.38,2.22,-1.505,-.067],['autumn'],null,24],
 ['baini','百坭村果园',[1870,22,184],27,[1870,181.1,15.8,-.05,.063],['wenxiu'],null,279],
 ['fruitRoad','橘树下',[1870,22.5,186],6,[1870,185.8,4.47,.03,-.094],['wenxiu'],null,74],
 ['harbour','维多利亚港',[bay,18,-45],92,[bay+7,62,26,-.025,.293],['harbourLights'],null,550],
 ['starPier','渡轮经过',[bay-9,3,76],19,[bay-9,78,5.4,-.062,.203],['harbourLights'],null,103],
 ['promenade','沿岸灯火',[bay-28,3,-64],13,[bay-28,-63,18.5,-1.23,-.09],['harbourLights'],null,75],
 ['commute','树荫街',[scroll.street,6,-49],24,[scroll.street,-43.98,4.2,-1.085,.056],['railway'],null,181],
 ['rail','大江飞虹',[bridge,18,12],81,[bridge,6,64,-.31,-.02],['riverBridge','railway']],
 ['inn','古道',[803,7,0],60,[803,1,22,-.37,.048],['fall','post','fuchun'],['枯藤老树昏鸦','小桥流水人家','马致远']],
 ['jade','青绿江山',[576,103,-70],95,[597,-68,94,1.36,.286],['qianli']],
 ['jadeBridge','水上长桥',[594,76,-65],29,[591,-70,38,2.17,-.095],['qianli','ridge'],null,115],
 ['jadeWalk','湖上行人',[594,74,-54],8,[594,-57,3.4,0,.088],['qianli','ridge'],null,42],
 ['innRain','渭城朝雨',[12,6.23,-82],21,[12.8,-82,13,-.305,.228],['west','sun','frontier'],['渭城朝雨浥轻尘','客舍青青柳色新','王维'],294],
 ['farewell','客舍送别',[13.15,4.85,-82],4.6,[13.11,-82,2.65,-.085,-.086],['west','sun'],['劝君更尽一杯酒','西出阳关无故人','王维'],18],
 ['road','西行路',[9,5,-77.4],6.1,[9,-77.4,5.71,1.44,.034],['west','frontier','sun'],null,21],
 ['lanterns','金陵灯火',[218,9.8,8],21,[218,9,18,-.12,.175],['banquet'],null,142],
 ['salon','夜宴听乐',[218,6.78,5.67],5.5,[218,5.67,4.38,0,-.095],['banquet','lute'],null,32],
 ['luteSeat','琵琶声起',[216.05,6.75,5.45],3,[216.89,5.42,3.5,-.537,-.218],['banquet','lute','pipa'],null,12],
 ['hostSeat','榻前听客',[219.79,6.84,5.33],3,[219.25,5.14,3.25,-.49,-.181],['banquet'],null,12],
 ['nightBell','枫桥夜泊',[184,3,130],40,[184,130,15.4,.17,.06],[],null],
 ['qinRock','石上知音',[782,5,218],23,[782,218,3.78,0,-.153],['zhiyin','boya','stream','qin']],
 ['boPlayer','伯牙抚琴',[780.75,5.23,217.9],4,[780.98,218.03,2.17,.355,-.307],['zhiyin','boya','stream','qin'],null,14],
 ['ziListener','子期静听',[782.94,5.14,218.4],3,[782.93,218.4,2.12,-.78,-.33],['boya','zhiyin','stream'],null,14],
 ['attendant','侍童',[783.83,5.25,217.84],3,[783.81,217.91,2.45,-.349,-.142],['zhiyin','boya','tingqin'],null,14],
 ['pine','松下听琴',[267,6,51],19,[266.84,51,6.7,-.037,.177],['tingqin','stream','qin','bamboo','boya']],
 ['pineGreen','仰听',[265.67,4.7,51.85],3,[266.21,51.41,2.2,.82,-.19],['boya','stream','tingqin','qin'],null,4],
 ['pineRed','垂目',[268.27,4.7,51.96],3,[267.83,51.72,2.18,-.975,-.158],['boya','stream','tingqin','qin'],null,4],
 ['fisher','舟中人',[303,1.37,153],6,[303,153,2.57,.56,-.134],['riverSnow'],null,32],
 ['cold','寒江独钓',[302,2,153],31,[302,153,18.6,-.106,.054],[],null],
 ['westLake','西湖',[305,3,346],43,[302,345.5,17.2,.988,.029],['haichao'],['重湖叠𪩘清嘉','柳永']],
 ['westDyke','柳堤',[311,2,348],9,[311,348,3.5,0,-.015],['westSpring'],['最爱湖东行不足','绿杨阴里白沙堤','白居易'],42],
 ['westBoat','湖上饮',[301,1.45,346],7,[301,346,2.83,.78,-.068],['westWeather'],['水光潋滟晴方好','苏轼'],30],
 ['westCup','凭舷望湖',[300.19,1.51,345.91],2,[300.19,345.91,1.47,1.164,-.144,.12],['westWeather'],['水光潋滟晴方好','苏轼'],8],
 ['westLotus','映日荷花',[307,1.26,355],5,[307,355,1.6,1.06,-.27],['westSummer'],['映日荷花别样红','杨万里'],23],
 ['chao','钱塘潮',[422,6,261],55,[426,268,28.3,-2.09,-.055],['haichao'],['云树绕堤沙','怒涛卷霜雪','天堑无涯','柳永']],
 ['chaoBank','堤上候潮',[410,5.5,257],8,[412,258.5,4.46,-2.346,.018],['haichao'],null,62],
 ['cliff','黄州赤壁',[585,3,107],45,[585,107,17,-.13,.144],['red','niannu','chibi','nut'],['清风徐来','水波不兴','苏轼']],
 ['redBoat','七月既望',[585.1,1.37,107],5.2,[585.13,107,3.86,-.145,-.14,.12],['red','niannu','chibi','nut'],['客有吹洞箫者','倚歌而和之','苏轼'],24],
 ['redBank','临江石上',[575.11,2.4,88.41],5.8,[575.11,88.41,5,-2.68,-.34],['niannu','red','chibi'],['江山如画','一时多少豪杰','苏轼'],48],
 ['warmRiver','竹外春江',[480,1.74,164],14,[480,164,4.2,-2.12,-.207],[],['竹外桃花三两枝','春江水暖鸭先知','苏轼'],114],
 ['reeds','在水一方',[-960,2.6,130],39,[-960,129,18.9,.093,-.157],['jianjia','boya','stream'],['蒹葭苍苍','白露为霜','诗经']],
 ['reedPath','溯洄',[-962,1.56,135.4],6,[-961.35,135,3.74,-.107,-.108],['jianjia'],['溯洄从之','道阻且长','诗经'],24],
 ['reedIsle','水中洲',[-958.8,1.74,124.7],6,[-958.8,124.7,5,.4,-.085],['jianjia'],['溯游从之','宛在水中央','诗经'],24],
 ['capes','东临碣石',[-820,22,265],41,[-819.48,265.04,6.21,3.08,.115],['sea'],['东临碣石','以观沧海','曹操']],
 ['compass','临海人',[-820,22.32,265],7,[-819.7,265.28,2.8,1.97,-.095],['sea'],['水何澹澹','山岛竦峙','曹操'],35],
 ['grass','风过草木',[-817.2,21.24,264],6,[-817.2,264,2.26,2.8,-.53],['sea'],['树木丛生','百草丰茂','曹操'],24],
 ['foam','洪波涌起',[-821,21.54,268],8,[-821.31,271.85,4,2.89,-.611],['sea'],['秋风萧瑟','洪波涌起','曹操'],26],
 ['stars','海上星河',[-821,22.43,267],7,[-820.33,266.3,4.81,3.007,.269],['sea'],['星汉灿烂','若出其里','曹操'],18],
 ['lotus','江南水泽',[-638,3,107],53,[-638.28,107.38,10.1,-.29,-.122],['jiangnan'],['江南可采莲','莲叶何田田','汉乐府']],
 ['fu','富春江',[946,5,72],65,[928,87,45,-.142,.072],['fuchun','letter','stream']],
 ['fuBoat','富春渔舟',[942.76,1.41,78],9,[942.1,78,3.9,-.216,-.061],['fuchun','letter'],null,36],
 ['fuFish','游鱼细石',[943,.04,79],4,[943,79,2,.37,-.84],['letter','fuchun'],['游鱼细石','直视无碍','吴均'],12],
 ['fuHut','松间茅舍',[953,4,58],10,[953,58,11,.17,.18],['fuchun','letter'],null,29],
 ['fuWindow','倚门望江',[953.65,3.85,58.15],4,[952.52,60.48,2.8,2.623,-.112],['fuchun','letter'],null,13],
 ['moon','春江',[32,4,315],53,[32,315,24,1.153,.076],['moon'],['春江潮水连海平','海上明月共潮生','张若虚']],
 ['moonRoom','明月楼',[38.585,5.28,306.57],5,[38.49,306.48,2.19,1.395,-.119],['moon'],['此时相望不相闻','愿逐月华流照君','张若虚'],37],
 ['moonSkiff','扁舟子',[8.14,1.30,293.88],8,[8.13,293.88,2.43,-1.95,-.092],['moon'],['谁家今夜扁舟子','何处相思明月楼','张若虚'],55],
 ['ripple','湖上画舫',[1285,3.18,69],30,[1285,69,13.5,.23,.015],['xunyang','pipa','nut']],
 ['studio','画中浔阳',[1285,1.61,69],3.2,[1285,69,1.67,.075,-.055,.12],['xunyang','nut','pipa'],null,19],
 ['lotusSong','采莲人',[-638.4,1.38,107],13,[-638.4,107.25,3.4,-.25,-.16],['jiangnan','south'],['鱼戏莲叶间','汉乐府'],44],
 ['fish','莲叶间',[-638,.17,109],6,[-638,109,1.53,.2,-.64],['jiangnan'],['鱼戏莲叶间','汉乐府'],7],
 ['table','江上茶肆',[82,10.65,15.2],7,[82,15.2,3.16,-.67,0],['tower','canal'],null,22],
 ['pots','制陶',[-1462,3,20],12,[-1462,20,4.8,.28,-.15],['banpo','danceBasin'],null,47],
 ['flame','火塘',[-1455,3,16],12,[-1455,16,7,-.04,-.12],['banpo'],null,49],
 ['ferry','渡口',[59,3,46],16,[59,44,13.5,.33,.17],['tower','moon','canal'],['孤帆远影碧空尽','唯见长江天际流','李白'],108],
 ['send','临江送别',[60,10.9,22],13,[59,23,3.4,-2.92,.017],['tower','west','sun'],['孤帆远影碧空尽','唯见长江天际流','李白'],48],
 ['gate','楼下人家',[81,12,12],15,[82,14.75,4.3,-.57,-.014],['tower','canal'],null,60],
 ['player','近听',[-58,1.73,107.37],5,[-58.139,107.44,1.46,-.062,-.038,.12],['pipa','lute','xunyang'],['大弦嘈嘈如急雨','小弦切切如私语','白居易'],20],
 ['autumn','江心秋月',[-61,.12,118],18,[-64,112.6,20.2,.211,.002],['pipa','xunyang','lute'],['东船西舫悄无言','唯见江心秋月白','白居易'],30],
 ['poet','白居易',[-57.47,1.9,112.84],5,[-57.66,112.92,1.25,-2.34,-.041,.12],['pipa','moon','xunyang'],['同是天涯沦落人','相逢何必曾相识','白居易'],20],
 ['wine','设酒杀鸡作食',[-383.3,3.1,10.08],11,[-383.4,10,3.2,-.47,-.09],['tao','farm'],['便要还家','设酒杀鸡作食','陶渊明'],47],
 ['field','南山下',[-398,3,17],13,[-398,17,7.2,.6,-.05],['farm','tao'],['暧暧远人村','依依墟里烟','陶渊明'],55],
 ['city','城门里外',[347,11,13],29,[358,18,23,1.17,.23],['qingming','canal'],null,236],
 ['wayfarer','入城',[339,2.58,9.14],13,[337,8.18,3.6,-2.02,.10],['qingming'],null,38],
 ['print','汴京印坊',[382.263,2.46,30.64],5.3,[382.263,30.64,4.4,-2.704,.011],['huoban','qingming'],['每字为一印','沈括'],20],
 ['lane','西市',[381,2.86,27],14,[377,27,3.6,-1.57,.04],['qingming'],null,69],
 ['bazaar','东巷',[431,2.53,14.5],13,[429.7,14.54,3.67,-1.498,.034],['qingming'],null,76],
 ['market','桥上人家',[417,5,0],13,[413.5,0,4.7,1.56,-.06],['qingming'],null,53],
 ['watch','凭栏候舟',[412.6,7,2.4],4.6,[412,6.76,4.6,2.98,-.22],['qingming','canal'],null,9],
 ['wake','回身望舟',[410,7,-2.35],4.6,[410,-7.05,5.2,0,-.24],['qingming','canal'],null,9],
 ['barge','漕船过桥',[410,3,20],6,[410.57,18.59,3,.03,.071],['qingming','canal'],null,49],
 ['bank','汴河码头',[400,2,13],15,[400,14,5.2,-.67,-.02],['qingming','canal'],null,47],
 ['fire','炉火正红',[1170,2,0],9,[1170,0,4.3,.048,-.16],['snow','lake'],['湖中焉得更有此人','张岱'],30],
 ['caravan','驼铃',[-735,6,-72],24,[-735,-73,13,.56,0],['silk','west','sun'],null,75],
 ['horse','古道西风',[801.7,4.2,3.68],18,[802.1,3.55,5.201,-.289,-.082],['fall','post'],['古道西风瘦马','马致远'],61],
 ['metal','击钟',[-1080,6,1],17,[-1080,0,12.6,0,.152],['bells','stream','qin'],null,52]
 ].map(([id,name,pin,r,view,works,verse,limit=420])=>({id,name,pin,r,view,works,verse,limit}))
 const lookup=Object.fromEntries(spots.map(p=>[p.id,p]))
 lookup.fast.framing=1.05
 lookup.feed.framing=.93
 lookup.loopRim.framing=.87
 lookup.curtain.framing=1.18
 lookup.wings.framing=.93
 lookup.shadow.framing=1.12
 // Sight lines lead to people and actions. Sources, distant echoes and
 // further readings remain reachable without being printed over a person.
 const paths={
   fair:[['curtain','坐到幕前'],['wings','绕到幕后']],
   curtain:[['shadow','走近试影'],['wings','绕到幕后'],['fair','回到院里']],
   shadow:[['wings','看操杆'],['curtain','退看全台']],
   wings:[['shadow','到幕前'],['curtain','退看全台']],
   border:[['longRiver','去看落日'],['moonPass','月下望关'],['sandRoad','听风看雁']],
   sandRoad:[['longRiver','到河边'],['moonPass','望关山'],['road','回望渭城']],
   longRiver:[['sandRoad','仰看归雁'],['moonPass','月下望关'],['border','退看河山']],
   moonPass:[['longRiver','看长河落日'],['border','退看河山']],
   gusu:[['guLane','下到街上'],['guBridge','上桥看船']],
   guLane:[['guBridge','走上石桥'],['gusu','回望桥市']],
   guBridge:[['guLane','回到街边'],['gusu','看桥市']],
   ya:[['yaLook','走近岩壁']],yaLook:[['ya','退到林间']],
   zhao:[['zhaoDeck','走上桥面'],['zhaoArch','仰看拱圈']],
   zhaoDeck:[['zhao','看全桥'],['zhaoArch','到拱下去']],
   zhaoArch:[['zhao','看全桥'],['zhaoDeck','走上桥面']],
   kuimen:[['baidi','望白帝城'],['skiff','下峡'],['tarn','听空谷']],
   baidi:[['skiff','登上轻舟'],['balcony','倚栏看江'],['kuimen','俯看两岸']],
   balcony:[['skiff','登上轻舟'],['baidi','看白帝城'],['kuimen','俯看两岸']],
   skiff:[['tarn','听回声'],['baidi','回望白帝']],
   tarn:[['skiff','随舟东下'],['kuimen','俯看两岸']],
   lanterns:[['salon','入席听乐']],salon:[['luteSeat','到她身旁'],['hostSeat','看听客']],
   luteSeat:[['hostSeat','回望听客'],['playPipa','试拨现代琵琶']],hostSeat:[['luteSeat','循声望去'],['salon','看全席']],
   westLake:[['westDyke','去柳堤'],['westBoat','到船上'],['westLotus','入荷深处'],['chao','去钱塘观潮']],
   westDyke:[['westBoat','到船上'],['westLake','回望全湖']],westBoat:[['westCup','坐到舟中'],['westLotus','近看荷花'],['westLake','回望全湖']],
   westCup:[['westBoat','回望画舫'],['westLake','遥望西湖']],
   westLotus:[['westBoat','回到船上'],['westDyke','看柳堤']],
   chao:[['westLake','去西湖'],['chaoBank','走上长堤'],['arch','去北宋东京']],chaoBank:[['chao','看潮头']],
   jade:[['jadeBridge','到山间长桥']],jadeBridge:[['jadeWalk','步入桥亭'],['jade','仰观群峰']],jadeWalk:[['jadeBridge','看全桥']],
   fu:[['fuBoat','下到舟中'],['fuHut','去松间']],fuBoat:[['fuFish','俯看游鱼'],['fuHut','望向茅舍']],fuFish:[['fuBoat','回到渔舟']],fuHut:[['fuWindow','到檐下望江']],fuWindow:[['fuBoat','去江心']],
   reeds:[['reedPath','走到岸边'],['reedIsle','望向水中洲']],reedPath:[['reedIsle','望向水中洲']],reedIsle:[['reedPath','回望来路']],
   moon:[['moonRoom','登明月楼'],['moonSkiff','到舟中']],
   moonRoom:[['moonSkiff','望向扁舟'],['moon','俯瞰春江']],moonSkiff:[['moonRoom','回望楼上'],['moon','随月望江']],
   ripple:[['studio','走近书案']],studio:[['peach','掌中核舟']],
   cliff:[['redBoat','坐到舟中'],['redBank','临江回望']],redBank:[['redBoat','江上听箫']],
   cold:[['fisher','近看渔翁'],['press','印下江雪']],fisher:[['cold','看江面'],['press','去排诗句']],
   sky:[['fast','看天眼沙盘'],['observer','到观测员身旁'],['stars','望诗中星汉']],
   observer:[['sky','看天线转向'],['fast','看天眼沙盘'],['stars','望诗中星汉']],
   fast:[['feed','推近看舱'],['loopRim','俯看圈梁'],['sky','回望山巅']],
   feed:[['fast','拉远看山势'],['loopRim','俯看圈梁']],
   loopRim:[['feed','近看馈源舱'],['fast','拉远看山势'],['sky','回望山巅']],
   switchback:[['turnout','俯看折返'],['beiping','去北平小院'],['rail','看今天的列车']],turnout:[['switchback','回望山间'],['train','坐上今天的列车']],
   beiping:[['hutong','下到巷中'],['locust','坐到槐荫下']],
   hutong:[['locust','进门看天'],['beiping','回望屋顶']],
   locust:[['morning','近看牵牛花'],['hutong','到巷里去']],
   morning:[['locust','抬头望槐荫'],['beiping','看整座院落']],
   baini:[['fruitRoad','到橘树下'],['commute','到城里去']],
   fruitRoad:[['baini','回望果园']],
   commute:[['baini','到山里收果'],['fair','去看皮影'],['beiping','回望北平'],['rail','望向江桥'],['train','坐到车窗边']],
   harbour:[['starPier','临水看渡轮'],['promenade','走到对岸'],['rail','回望江桥']],
   starPier:[['harbour','看两岸暮色'],['promenade','看车灯']],
   promenade:[['harbour','看海湾'],['starPier','望向港岛']],
   rail:[['harbour','到维港看灯'],['railWalk','沿江走走'],['train','上车过江'],['commute','到街上去'],['switchback','遥望京张']],railWalk:[['railUnder','到桥下'],['train','乘车过江'],['rail','回望全桥']],
   railUnder:[['railWalk','回到岸边'],['train','到列车上']],train:[['railWalk','回到江边'],['rail','看全桥']],
   pots:[['bowl','看青海彩陶'],['flame','围坐火塘']],flame:[['pots','看人制陶'],['hearth','看整个聚落']],
   marshFlute:[['boneFlute','近看骨笛'],['hearth','去河畔聚落']],
   hearth:[['flame','围坐火塘'],['pots','看制陶'],['marshFlute','往贾湖水岸']],inn:[['horse','近看人马']],
   snowfall:[['fire','到亭上去']],fire:[['snowfall','回望雪湖']],
   lotusSong:[['fish','俯看游鱼'],['desert','去河西关塞']],lotus:[['lotusSong','看鱼戏莲叶']],
   innRain:[['farewell','檐下话别'],['road','望西去的路']],farewell:[['road','望西去的路']],road:[['border','去唐诗里的塞上'],['caravan','回望汉代河西'],['innRain','回客舍']],
   caravan:[['innRain','唐人渭城送别'],['border','唐诗里的塞上']],
   qinMarket:[['grainMeasure','量一升粟']],
   desert:[['lotus','去江南采莲'],['capes','去碣石看海'],['qinMarket','回到秦市量粟']],
   capes:[['compass','走到他身边'],['foam','望惊涛'],['desert','去河西关塞']],
   compass:[['grass','俯看百草'],['foam','临海听风'],['stars','望星河']],
   grass:[['foam','听风看海'],['compass','回望故人']],
   foam:[['stars','仰看星汉'],['capes','回望碣石']],
   stars:[['foam','俯看洪波'],['sky','看今人观天'],['compass','回到身旁']],
   guest:[['player','循声近听']],
   arch:[['market','上桥'],['barge','乘船'],['city','望城门']],
   city:[['wayfarer','随行人入城'],['lane','转入西市']],wayfarer:[['lane','去西市']],lane:[['print','走进印坊'],['bank','到河边']],print:[['press','排字试印'],['lane','回西市']],bazaar:[['market','到桥上']],
   market:[['bank','到岸边'],['watch','凭栏看船'],['bazaar','去东巷']],
   watch:[['wake','转向桥那边'],['market','入市']],wake:[['watch','转回身来'],['market','入市']],barge:[['bank','上岸'],['market','到桥上']],bank:[['barge','上船'],['lane','入西市']],he:[['send','临江送别'],['gate','楼下茶肆']],
   steppe:[['windGrass','入草间'],['herd','循风望去']],
   windGrass:[['herd','近看牛羊'],['steppe','回望四野']],
   herd:[['windGrass','仰望天空'],['steppe','回望四野']],
   chime:[['metal','走到钟前']],spring:[['wine','入村'],['nets','寻渔人'],['orchid','往山阴']],
   orchid:[['cupBend','坐到水边'],['spring','寻武陵溪']],cupBend:[['orchid','回望竹林']],
   nets:[['spring','缘溪行']],wharf:[['horse','上古道']],horse:[['wharf','到货埠']],
   qinRock:[['ziListener','到子期身旁'],['boPlayer','看伯牙抚琴'],['playBoya','试膝上琴']],
   boPlayer:[['playBoya','试膝上琴'],['ziListener','回望子期'],['qinRock','退看五人']],
   ziListener:[['boPlayer','望向伯牙'],['attendant','回看侍童'],['qinRock','退看五人']],
   attendant:[['ziListener','看子期'],['qinRock','退看五人'],['pine','松下琴席']],
   pine:[['playQin','试今制七弦'],['pineGreen','看听琴人']],
   pineGreen:[['pineRed','转向朱衣客'],['playQin','试今制七弦'],['pine','望松下']],
   pineRed:[['pineGreen','转向绿衣客'],['playQin','试今制七弦'],['pine','望松下']],
   player:[['playPipa','试拨现代琵琶'],['poet','到诗人身旁']],autumn:[['player','回到舟中']],poet:[['player','回到琴边']]
 }
 for(const [id,options] of Object.entries(paths))lookup[id].paths=options
 // Empty room is part of a site too. Keep procedurally scattered trunks,
 // dwellings and passing hulls outside these ellipses, in world metres.
 const clearings=[
   ['marshFlute',44,45],['qinMarket',20,11,0,-3],
   ['harbour',162,93,0,-42],['orchid',41,47],['baini',46,32],['fair',29,31],['border',108,157,6,-58],['gusu',67,49],['ya',47,35],['zhao',58,42],
   ['beiping',15.6,12.5],['commute',65,22],['cliff',30,25],['cliff',24,19,-3,-34],['ripple',20,17],['pine',17,16],['nightBell',28,26],['cold',30,20],['guest',20,18],
   ['lotus',21,13],['ferry',23,11],['nightBell',28,29,-7,-40],
   ['sky',19,19],['sky',13,13,-36,-3],['sky',11,11,27,-29]
 ].map(([id,w,h,dx=0,dz=0])=>[lookup[id].pin[0]+dx,lookup[id].pin[2]+dz,w,h])
 clearings.push([-462,-135,112,61],[782,218,36,33],[-820,253,36,27],[218,6,21,17],[287,351,69,53],[243,323,43,42],[12,-82,34,26],[32,315,55,34],[941,74,46,40],[923,34,19,16],[966,39,31,24],[-960,131,37,29],[592,-65,58,78],[419,258,51,19],[460,316,122,67],[522,259,62,43])
 function reserved(x,z,margin=0){
   if(window.ShanChannel&&z>-284-margin&&z<12+margin&&Math.abs(x-ShanChannel.axis(z))<ShanChannel.width(z)+21+margin)return true
   for(const [u,v,w,h] of clearings){
     if(Math.abs(x-u)<w+margin&&Math.abs(z-v)<h+margin&&
       ((x-u)/(w+margin))**2+((z-v)/(h+margin))**2<1)return true
   }
   return false
 }
 // Let selected paintings lead when the landscape and the work coincide.
 // The city can also be entered on foot, without having to open the scroll.
 lookup.press={id:'press',name:'印案',source:'print',desk:true,works:['huoban','riverSnow'],view:[382.263,30.64,1.28,3.139,-.727],pin:[382.263,2.145,30.64],limit:6,r:1}
 lookup.boneFlute={id:'boneFlute',name:'贾湖骨笛',source:'marshFlute',desk:true,works:['jiahu'],view:[-1524,143,1.28,0,-.83],pin:[-1524,.499,143],limit:6,r:.55}
 lookup.grainMeasure={id:'grainMeasure',name:'一升粟',source:'qinMarket',desk:true,works:['fangsheng'],view:[-868,-51,1.28,0,-.83],pin:[-868,4.36,-51],limit:6,r:.55}
 const worksInView=[
   {id:'zhiyin',pin:[782,6,218],site:'qinRock',range:[21,340]},
   {id:'banquet',caption:'南唐夜宴 · 南宋摹本',pin:[218,10,5],site:'salon',range:[41,295]},
   {id:'qingming',pin:[376,10,-24],site:'arch',range:[74,375]},
   {id:'qianli',pin:[558,47,-32],site:'jade',range:[124,386]}
 ]
 const readings=Object.fromEntries((window.ShanCurriculum||[]).map(item=>[item.id,item]))
 for(const item of Object.values(readings)){
   for(const place of item.places){
     const s=lookup[place]
     if(!s)throw Error('找不到'+item.id+'的地点 '+place)
     if(!s.works.includes(item.id))s.works.push(item.id)
   }
 }
 const homes={harbourLights:'harbour',jiahu:'boneFlute',lanting:'orchid',shenlong:'orchid',wenxiu:'baini',nanStar:'fast',cosmosEdge:'sky',yingxi:'curtain',autumn:'beiping',suzhou:'gusu',cangyuan:'yaLook',anji:'zhao',jingzhang:'switchback',chile:'steppe',banpo:'hearth',danceBasin:'bowl',railway:'train',riverBridge:'rail',nut:'peach',pipa:'guest',bower:'guest',tower:'he',tao:'spring',farm:'field',moon:'moon',qingming:'arch',qianli:'jade',
   fangsheng:'qinMarket',fuchun:'fu',tingqin:'pine',chibi:'cliff',xunyang:'ripple',banquet:'salon',qin:'pine',stream:'pine',sun:'innRain',
   haichao:'chao',post:'inn',silk:'desert',south:'field',lute:'player',letter:'fu',bamboo:'pine',west:'innRain',bells:'metal',lake:'snowfall',boya:'qinRock',zhiyin:'qinRock',canal:'ferry'}
 function at(x){
  // Sliding the inscription to the middle of a longer passage must not
  // reassign the late Qing cutting to the neighbouring era.
  if(x>=scroll.modernStart)return eras[8]
  return eras.reduce((a,b)=>Math.abs(x-a[0])<Math.abs(x-b[0])?a:b)
 }
 function forWork(id){
  const home=homes[id]||readings[id]?.places[0]
  if(home)return lookup[home]
  if(!Object.hasOwn(DB,id))return null
  const x=eras[DB[id].period??DB[id].era+1][0]
  return spots.filter(p=>p.works.includes(id)).sort((a,b)=>Math.abs(a.view[0]-x)-Math.abs(b.view[0]-x))[0]
 }
 // Seats in a conversation give the lens a common subject, at every
 // viewport size. Their positions are world coordinates, not screen crops.
 lookup.westLake.glances={'接天莲叶无穷碧':[302,355,8,1.13,.043]}
 lookup.westLake.vista={min:7,direction:[-.91,.147,-.416]}
 for(const id of ['salon','hostSeat','luteSeat','lanterns'])lookup[id].epoch='南唐'
 lookup.windGrass.seats=lookup.herd.seats=[[-456,11.38,-130],[-453.73,11.07,-133.94]]
 lookup.salon.seats=[[216.05,6.75,5.45],[219.79,6.84,5.33]]
 lookup.hostSeat.seats=[[219.11,6.85,4.38],[219.79,6.84,5.33]]
 lookup.westBoat.seats=[[300.17,1.54,346.815],[301.71,1.54,345.07]]
 lookup.farewell.seats=[[12.52,4.91,-82],[13.78,4.91,-82]]
 lookup.poet.seats=[lookup.poet.pin]
 lookup.redBoat.seats=[[584.22,1.33,107.32],[585.89,1.35,106.88]]
 lookup.studio.seats=[[1284.46,1.67,68.61],[1285.54,1.67,68.61]]
 lookup.qinRock.seats=[[780.01,5.36,217.24],[784.25,5.3,218.17]]
 lookup.ziListener.seats=[lookup.ziListener.pin]
 lookup.boPlayer.seats=[lookup.boPlayer.pin]
 lookup.attendant.seats=[lookup.attendant.pin]
 lookup.capes.seats=[lookup.compass.pin]
 lookup.stars.seats=[lookup.compass.pin]
 lookup.pine.seats=[lookup.pineGreen.pin,lookup.pineRed.pin]
 lookup.innRain.seats=lookup.farewell.seats
 lookup.kuimen.glances={'至于夏水襄陵，沿溯阻绝':[-107,-132,67,.017,-.196]}
 lookup.tarn.glances={
   '重岩叠嶂，隐天蔽日':[-105,-114,4.72,.179,.869],
   '素湍绿潭，回清倒影':[-104,-108,4.82,-.077,-.16],
   '悬泉瀑布，飞漱其间':[-106,-115,8.4,-1.17,.36],
   '空谷传响，哀转久绝':[-104,-119,7.6,-3.091,.148]
 }
 lookup.farewell.glances={'劝君更尽':[13.15,-82,2.35,.08,-.082]}
 lookup.spring.glances={
   '阡陌交通，鸡犬相闻':[-385,27,10,.03,.115],
   '既出，得其船':[-385,33,30,2.96,.04],
   '寻向所志，遂迷':[-385,50,19,2.24,.15]
 }
 lookup.steppe.glances={'天苍苍，野茫茫':[-455,-130,25,1.369,.16]}
 lookup.gusu.seats=[[1325,3,8],[1347,3,8]]
 lookup.guLane.seats=[[1333.1,3.29,20],[1338.9,3.29,20]]
 lookup.ya.seats=[[-1316,8.7,-50],[-1309,8.7,-50]]
 lookup.yaLook.seats=[[-1314.45,8.91,-50],[-1312,9.18,-50]]
 lookup.zhao.seats=[[-133.5,6.6,247.8],[-85.25,6.6,247.8]]
 lookup.steppe.vista={min:20,direction:[-.98,.115,-.2]}
 lookup.inn.glances={'夕阳西下，断肠人在天涯':[799,.65,15.4,2.091,.167]}
 lookup.inn.vista={min:12,direction:[-1,.134,.243],foreground:[803.087,3.8,4.33]}
 lookup.snowfall.glances={
   '天与云与山与水，上下一白':[1166,3,110,.03,.012],
   '长堤一痕、湖心亭一点':[1164,5,84,-.246,.059]
 }
 lookup.reedPath.seats=[[-962.11,1.88,135.34],[-958.88,1.9,124.75]]
 // The two paths on the water, not the pin above the tree, set the
 // visible centre on a narrow screen with the poem open.
 lookup.warmRiver.seats=[[479.116,.13,163.89],[479.18,.14,164.84]]
 lookup.warmRiver.glances={
   '竹外桃花三两枝':lookup.warmRiver.view,
   '春江水暖鸭先知':[479.34,164.03,2.51,-2.12,-.481],
   '蒌蒿满地芦芽短':[480,165.21,2.23,-2.014,-.487],
   '正是河豚欲上时':[480.67,163.06,4.48,-1.397,-.176]
 }
 lookup.reeds.glances={'关关雎鸠，在河之洲':[-959.6,127.4,5,.028,-.213]}
 // Eye-height passages. An offset describes the centre of the doorway
 // in the horizontal plane, keeping both directions on the same path.
 lookup.compass.glances={'水何澹澹':[-819.9,265.19,1.87,1.91,-.141]}
 lookup.stars.glances={'日月之行':[-820.33,266.3,4.81,3.007,.105]}
 for(const id of ['capes','compass','grass','foam','stars'])lookup[id].epoch='东汉末'
 const passages=[
   ['locust','morning',-.17,-.45],
   ['boPlayer','ziListener',0,.22],['ziListener','attendant',0,.25],['qinRock','boPlayer',0,0],['qinRock','ziListener',0,0],['qinRock','attendant',0,0],
   ['pineGreen','pineRed',0,.24],['pine','pineGreen',0,0],['pine','pineRed',0,0],
   ['windGrass','herd',0,0],
   ['compass','grass',0,.21],['grass','foam',.18,0],['compass','foam',.18,0],
   ['compass','stars',.18,0],['foam','stars',0,0],
   ['print','press',0,0],['lane','print',-.08,-.15],['qinMarket','grainMeasure',0,0],['marshFlute','boneFlute',0,0],
   ['watch','wake',.34,0],['watch','market',0,.69],['wake','market',0,-.39],
   ['salon','luteSeat',0,.23],['salon','hostSeat',0,.19],['hostSeat','luteSeat',0,.48],
   ['fuWindow','fuHut',-.69,0],['fuWindow','fuBoat',0,0]
 ]
 function passage(from,to){
   return passages.find(([a,b])=>a===from&&b===to||b===from&&a===to)
 }
 lookup.fuBoat.glances={'从流飘荡，任意东西':[942.75,76.95,2.4,-.81,-.046]}
 lookup.fu.vista={min:7,direction:[.57,.075,-1],foreground:[924,8,87]}
 lookup.fu.glances={'夹岸高山，皆生寒树':[944,66,9,-.072,.508],'好鸟相鸣，嘤嘤成韵':[947,70,15,-.035,.407]}
 lookup.moon.vista={min:6,direction:[-1,.144,-.3]}
 lookup.moonRoom.springMoon=lookup.moonSkiff.springMoon=true
 lookup.moon.glances={
   '江流宛转':[36,316.7,6.29,1.13,.195],
   '江畔何人':[24,308,13.46,1.464,.16],
   '江水流春':[11,300,13,1.12,.095],
   '斜月沉沉':[28,317,14.5,1.36,.036],
   '不知乘月':[33,315,17.6,.986,.107]
 }
 lookup.moonRoom.glances={'可怜楼上':[39,304.9,2.21,-.024,-.235],'玉户帘中':[38.53,306.56,1.96,3.104,-.138]}
 lookup.moonSkiff.glances={'昨夜闲潭':[8.13,293.88,1.89,2.26,-.18]}
 lookup.redBoat.glances={
   '举酒属客':[584.24,107.36,1.31,.606,-.448,.12],
   '扣舷而歌之':[584.25,107.28,1.23,.681,-.405,.12],
   '客有吹洞箫者，倚歌而和之':[585.9,106.99,1.33,-.62,-.49,.12],
   '苏子愀然，正襟危坐':[584.24,107.36,1.31,.606,-.448,.12],
   '客亦知夫水与月乎':[585.13,107,3.86,-.145,-.14,.12]
 }
 lookup.cliff.glances={
   '月出于东山之上':[584.3,106,14.4,-.239,.19],
   '耳得之而为声，目遇之而成色':[585.16,108.21,9.1,-.146,.15],
   '白露横江，水光接天':[584,107.5,10.67,-.226,.062],
   '大江东去':[585,107,24.6,.174,.097],
   '一尊还酹江月':[585,107,15,-.21,.137]
 }
 lookup.nightBell.glances={
   '月落乌啼霜满天，江枫渔火对愁眠':[184,130,11.24,.062,.149],
   '姑苏城外寒山寺，夜半钟声到客船':[185.418,127.04,3.22,.328,.138],
   '微微风簇浪，散作满河星':[185.74,132.05,6.87,-.281,-.23]
 }
 lookup.cold.glances={
   '千山鸟飞绝，万径人踪灭':[302,153,34,.121,.06],
   '孤舟蓑笠翁，独钓寒江雪':[303,153,6.81,.257,-.024]
 }
 lookup.longRiver.vista={min:6,direction:[.138,.112,-1],foreground:[36,17,-285]}
 lookup.moonPass.vista={min:6,direction:[-.143,.347,-1],foreground:[7,14,-242]}
 lookup.moonPass.glances={'但使龙城飞将在，不教胡马度阴山':[8.3,-239.35,3.56,.068,.139]}
 // 隔舟望帘、近看弦轴，再从客舟听。琴架是形制参照，帘影不作指法示范。
 lookup.guest.glances={'弦弦掩抑':[-58.29,110.29,5.14,.018,-.34,.12]}
 lookup.player.glances={
   '千呼万唤':[-58.45,107.06,2.9,-.32,.018,.12],
   '转轴拨弦':[-58.14,107.02,1.18,.08,.28,.12],
   '低眉信手':[-58.58,107.15,1.5,-.29,.034,.12],
   '轻拢慢捻':[-58.28,107.25,1.18,.27,-.32,.12],
   '嘈嘈切切':[-58.37,107.36,2.25,.65,-.18,.12]
 }
 // Reach for an object already at this location. These addresses are
 // available for direct return but do not add new map pins or nearby titles.
 for(const [id,source,name,hand,view] of [
   ['playPipa','player','现代琵琶','pipa',[-58.036,107.637,.996,-.276,-.122,.12]],
   ['playBoya','boPlayer','膝上琴','qin',[781.13,218.05,1.22,.628,-.7]],
   ['playQin','pine','七弦古琴','qin',[267,50.74,1.18,0,-.734]]
 ]){
   lookup[id]={id,source,name,hand,view,works:[],limit:10,r:2,pin:lookup[source].pin}
 }
 lookup.bowl={id:'bowl',source:'pots',name:'舞蹈纹彩陶盆',object:'clay',view:[-1461.48,20.78,1.54,-.34,-.48],
   works:['danceBasin'],limit:12,r:1,pin:[-1461.48,2.50,20.78]}
 lookup.peach={id:'peach',source:'studio',name:'核舟',object:'nut',view:[1285,69,1.53,.04,-.095,.12],
   works:['nut'],limit:12,r:1,pin:[1285,1.55,69]}
 // A visit, return or fold always refers to the same physical point.
 // The lens is fitted to each pane separately by ShanFraming.
 function pose([x,z,span,yaw=0,pitch=0,seat=0]){
   return {x,z,span,yaw,pitch,seat}
 }
 return {scroll,eras,spots,lookup,at,forWork,pose,readings,reserved,worksInView,passage}
})()
