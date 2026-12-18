'use strict'
// Each path is directed towards one particular gesture. Coordinates describe
// the source painting, not a geographic map, and keep a mobile crop on subject.
const WALKS=[
 {id:'bells',name:'楚地',period:'战国',lane:'水岸入城',person:'乐工举槌',work:'曾侯乙编钟',
   lines:['从水边的高台下，走进奏乐的庭院。','庭院里，乐工已经举起了槌。','槌将落下。这些钟，为什么大小各不相同？'],
   focus:[[.067,.438],[.54,.54],[.51,.424],[.648,.63]],crop:[.532,.535,.53]},
 {id:'silk',name:'河西',period:'西汉',lane:'关城里',person:'持节远行',work:'张骞通西域',
   lines:['城门那一头，驼队正沿河西走向远处。','人群往城外走，抬头便能看见使者手里的节。','越过这道关山，远行的人会走到哪里？'],
   focus:[[.241,.482],[.549,.53],[.505,.414],[.617,.352]],crop:[.55,.495,.52]},
 {id:'tao',name:'桃花源',period:'东晋 · 陶渊明',lane:'阡陌间',person:'村人相邀',work:'桃花源记',
   lines:['岸边有一条小船。循着石阶，往桃林深处去。','渔人刚走进村子。迎面来的人，手里端着什么？','便要还家，设酒杀鸡作食。'],
   focus:[[.133,.723],[.468,.549],[.552,.444],[.467,.633]],crop:[.495,.55,.492],anchor:'便要还家'},
 {id:'pipa',name:'浔阳',period:'唐 · 白居易',lane:'江头送客',person:'隔水听弦',work:'琵琶行',
   lines:['江边的酒肆还亮着灯。两个人正往渡口走。','忽闻水上琵琶声，主人忘归客不发。','转轴拨弦三两声，未成曲调先有情。'],
   extra:['bower','入江夜听曲'],focus:[[.505,.47],[.489,.65],[.518,.509],[.506,.65]],crop:[.505,.499,.52],anchor:'转轴拨弦三两声'},
 {id:'qingming',name:'汴京',period:'北宋 · 张择端',lane:'虹桥街市',person:'桥边看客',work:'清明上河图',
   lines:['顺着汴河去虹桥。桥头的市集，刚刚热闹起来。','穿过布棚，蓝衣人正俯身看水。','顺着他的目光，找一找桥下那条船。'],
   focus:[[.799,.651],[.453,.494],[.514,.463],[.599,.452]],crop:[.51,.52,.48],state:{x:.51,y:.374,zoom:1.55,trace:false}},
 {id:'fuchun',name:'富春江',period:'元 · 黄公望',lane:'临江小径',person:'画家落笔',work:'富春山居图',
   lines:['沿着江岸，找到亮灯的那间屋。','推窗见山。画案上，一段江水还未画完。','看他怎样在一片空白里，留下江水。'],
   focus:[[.801,.476],[.55,.69],[.505,.6],[.567,.796]],crop:[.51,.5,.49],state:{x:.782,y:.5,zoom:1.18,trace:false}},
 {id:'snow',name:'西湖',period:'明末清初 · 张岱',lane:'雪巷更定',person:'舟中两人',work:'湖心亭看雪',
   lines:['湖边积了三日雪。沿巷子走到水边。','余拏一小舟，拥毳衣炉火，独往湖心亭看雪。','舟中人两三粒而已。'],
   extra:['lake','登舟看雪'],focus:[[.959,.465],[.526,.663],[.49,.592],[.601,.357]],crop:[.53,.515,.463],anchor:'独往湖心亭看雪'}
]
for(const [i,w] of WALKS.entries()){
 w.keys=['scroll',...['view','lane','near'].map(tag=>AGES[i].img+'-'+tag)]
 w.names=['长卷',w.name,w.lane,w.person,w.work]
}
// Additional works are a quiet, optional layer in an era. The path itself can
// be followed without having any pins in the street or on someone's face.
const SHORES=[
 [['jianjia',.137,.69],['boya',.879,.706],['stream',.67,.284],['qin',.826,.5]],
 [['sea',.194,.63],['jiangnan',.32,.74],['west',.773,.473]],
 [['farm',.192,.6],['letter',.798,.718],['south',.67,.391]],
 [['canal',.365,.525],['tower',.89,.344],['bamboo',.744,.7],['west',.69,.36],['moon',.267,.212],['bower',.26,.72],['sun',.119,.56],['lute',.581,.478]],
 [['tingqin',.122,.629],['qianli',.389,.304],['red',.755,.776],['niannu',.548,.706],['chibi',.36,.749],['banquet',.815,.374]],
 [['fall',.26,.82],['post',.184,.481],['letter',.707,.485]],
 [['nut',.25,.647],['xunyang',.785,.685],['sun',.44,.41],['lake',.806,.322]]
]

