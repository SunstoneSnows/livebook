// A single metric surface. All maps, walking, ray intersections and settlements
// share this height function. Water is 0. The river is a composition, not a GIS map.
window.ShanLand=function(T,scene,uniforms){
'use strict'
// Mesh studies need the same terrain immediately. During opening the caller
// can instead yield to the browser between tiles, using the same generator.
const build=window.ShanLand.steps(T,scene,uniforms)
let step
do{step=build.next()}while(!step.done)
return step.value
}
window.ShanLand.steps=function*(T,scene,uniforms){
'use strict'
const {max,min,sin,cos,abs,floor,sqrt,pow,hypot,exp}=Math,TAU=Math.PI*2
const sat=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t
function ramp(a,b,v){
 const t=(v-a)/(b-a)
 return t<=0?0:t>=1?1:t*t*(3-2*t)
}
// Mesh studies of individual sites may load the terrain without the atlas.
const {extra,bridge,cuttingEnd,oldBridge,street}=window.ShanPlaces?.scroll||
  {extra:0,bridge:1570,oldBridge:1570}
let seed=680543
const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
const table=new Float32Array(65536)
for(let i=0;i<table.length;i++)table[i]=random()*2-1
function n(x,y){
 const i=floor(x),j=floor(y),k=(i+(j<<8))&65535,u=x-i,v=y-j
 const a=u*u*(3-2*u),b=v*v*(3-2*v)
 const p=table[k],q=table[k+256&65535]
 const low=p+(table[k+1&65535]-p)*a,high=q+(table[k+257&65535]-q)*a
 return low+(high-low)*b
}
const effect=(x,z,a,b,r,w=r)=>{let d=((x-a)/r)**2+((z-b)/w)**2;return d>=1?0:(1-d)**2}
function waterAxis(x){return 100+29*sin(.0104*x-.1)+17*cos(.021*x+.76)+11*n(.024*x,71)+54*effect(x,0,410,0,169)}
function waterBreadth(x){return 44+20*sin(x*.016+1)+12*n(x*.009,16)+23*effect(x,0,-65,0,95)}
// A mesh column shares one river cross-section and the same mountain masks.
function column(x){
 const gap=max(ramp(-1180,-932,x)*ramp(-375,-566,x),ramp(1360,1515,x),
   effect(x,0,-1447,0,296,1)*.8,effect(x,0,1010,0,312,1)*.91,
   effect(x,0,373,0,153,1)*.68)
 // Keep the two long sweeps behind the settlements asymmetrical.
 // Each pass through the skyline is wide enough to admit a whole valley.
 const spine=.27+.62*effect(x,0,-1490,0,292)+.31*effect(x,0,-1010,0,239)
   +.97*effect(x,0,-453,0,391)+.63*effect(x,0,156,0,265)
   +.37*effect(x,0,554,0,196)+1.08*effect(x,0,828,0,267)
   +.22*effect(x,0,1346,0,174)
 return {gap,spine,river:waterAxis(x),width:waterBreadth(x),sine:53*sin(x/123)}
}
// River terraces extend under the architecture. At the Song port a tributary
// passes under the arched bridge. The Ming lake opens out in a mountain basin.
// Leave the pass and its cutting intact. The city carries its own ground
// survey east, including the foundations of the bridge and radio telescope.
// Join them in a fresh valley, using the same samples for the mesh and feet.
function terrainColumn(x){
 const u=extra?ramp(bridge-180,bridge-103,x):0
 const left=u<1?column(x):null,right=u>0?column(x-extra):null
 return {left,right,u}
}
function waterAt(x,f){
 const t=extra?ramp(bridge-180,bridge-103,x):0
 return t===0?f(x):lerp(f(x),f(x-extra),t)
}
const river=x=>waterAt(x,waterAxis),width=x=>waterAt(x,waterBreadth)
// The timber wharves, arch and water gate all follow this cut. The
// channel flares into shoals on the right and a longer strand to the west.
// x here is measured from the bridge crown, not the origin of the scroll.
function channel(side,z){
 const d=max(0,z-64),back=max(0,-z-91)
 return 8.39+(.013+.003*side)*d*d+.005*back*back+
   ramp(62,95,z)*(sin(.18*z+side*1.92)*1.94+sin(.54*z)*.47)
}
function seaward(x){
 const strand=109+10*sin(x*.052+.41)+5.1*sin(x*.107)+2.5*n(x*.16,12)
 return strand-.21*max(0,abs(x)-62)+effect(x,0,98,0,27)*11.5-
   27*ramp(102,137,x)+ramp(40,100,abs(x))*1.46*n(x*.43,82)
}
function port(x,z,h){
 const a=abs(x),s=x<0?-1:1,d=a-channel(s,z),end=seaward(x)-z
 const patch=n(x*.047,z*.058),seed=n(x*.14,z*.18)
 // The dressed stone quay takes over from the slope along the city
 // street. Keep the paving just above the uniform clay beneath it.
 const trim=ramp(60,78,z)+ramp(-89,-105,z)
 const turf=ramp(90,117,a)*ramp(-113,-82,z)
 const rise=turf*(.34*seed+.81*patch+.42)
 const street=1.124+rise+.05*trim*seed
 const cut=lerp(d<0?-3:street,min(street,max(-4,(d-.31)*.39)),trim)
 // The east landing turns outward onto the first timber pier at z=78.
 const approach=ramp(68,73,z)*ramp(84,79,z)*ramp(9,12.4,x)*ramp(18,14,x)
 const bank=lerp(max(-3,end*.23),lerp(cut,1.124,approach),ramp(0,6.4,end))
 // Keep the slopes in the main valley. Both shoulders run into the
 // same terrain, with no seam or straight upright face at the port.
 const edge=a+(3*seed+6*patch)*ramp(93,121,a)
 const join=ramp(147,106,edge)*ramp(-167,-121,z)*ramp(139,121,z)
 return lerp(h,bank,join)
}
function surface(x,z,line){
 let h=valley(x,z,line)
 // The last turn of the ridge divides the estuary from a second waterway.
 // Cut both shores in the same triangles used for walking and picking.
 if(x>1935&&extra){
   const a=x-2160,f=n(x*.024,z*.03),g=n(x*.066,z*.071)
   const bank=-52+5*sin(a*.041)+3*sin(a*.075)
   const shore=bank-z,foot=ramp(-2,4,shore)
   const k=z-115-11*sin(.038*a)-12*f
   // Two uneven ridgelines behind the buildings. Let the saddle open
   // between the trussed tower and the IFC, leaving sky around both crowns.
   const ridge=14+23*exp(-((a-68)**2)/6100)+19*exp(-((a+63)**2)/3800)
              +10*exp(-((a-24)**2)/1250)-9*exp(-((a+8)**2)/730)
   const stone=ramp(54,124+12*sin(a*.057),shore)*ramp(285,160,shore)*ridge
   const peak=stone*(.78+.27*f+.13*g+.046*sin(.19*a+.031*z+f*2))
   const west=effect(x+7*f,z,1974,-67,59,89)*41*(.7+.36*f+.11*g)
   const east=effect(x+6*g,z,2331,-135,69,110)*22*(.73+.31*f+.13*g)
   const head=effect(x,z,1992,191,63,82)*31+effect(x,z,2288,212,89,99)*39
   const city=1.02+.05*f+ramp(28,62,shore)*(.74+1.78*f)+peak
   const bed=lerp(-4,city,foot)+west+east+ramp(-3,13,k)*(6+head+4*f+1.5*g)
   h=lerp(h,bed,ramp(1935,2008,x)*ramp(-550,-330,z)*ramp(524,325,z))
   // The rail portal faces west at x = bridge + 260, z = 12. Carry its
   // roof north into the ridge, then break towards the water in two ribs.
   // The land, collisions, reflection and shoreline all sample this field.
   const dx=x-(bridge+260),v=z-12
   if(dx> -99&&dx<61&&v> -63&&v<111){
     const seam=n(x*.113+g,z*.089)
     const spine=12-.64*v-.0041*v*v+4.3*f+1.8*sin(.234*v)
     const crest=24.2+8.5*exp(-((v-26)**2)/206)+8.4*exp(-((v-69)**2)/313)
       -6.4*exp(-((v-48)**2)/113)+2.3*f+1.68*g+.95*seam
     const tail=ramp(-62,-6,v)*ramp(110,72,v)
     const u=dx-spine
     const ridge=crest*tail-abs(u)*(.56+.18*g)-.0046*u*u
     const ledge=13.8+2.6*g+1.35*seam-.51*abs(u-18+5*g)-.24*abs(v-19)
     const toe=6.4+1.8*seam+1.3*g-.45*abs(u-29+3*f)-.143*abs(v-8)
     const roof=23.82-.266*abs(dx-10)-.49*max(0,abs(v)-6)
     const face=max(ridge,ledge,toe,roof)
     // Taper the parapet into narrow shelves on the seaward side. Keep
     // the stone lining behind the arch clear of the two train paths.
     const rough=n(.169*x-.041*z,.148*z)+.51*n(x*.36,z*.31)
     const shelf=ramp(17,34,dx)*(.69+1.18*ramp(6,25,abs(v)))
     const cape=face+shelf*(rough+1.08*sin(.29*v+.11*x+seam))
     // The first two mesh columns behind the arch close its rear.
     // Ahead of it keep the full double-track opening and cover the
     // exposed sides of the abutments as the shore turns out of view.
     const cut=lerp(ramp(0,6.2,dx),1,ramp(8.9,16.5,abs(v)))
     const join=ramp(-99,-75,dx)*ramp(58+1.82*g,36+2.53*seam,dx)*ramp(-62,-40,v)*ramp(110,91,v)
     h=lerp(h,max(h,cape),cut*join)
   }
 }
 // The two surveys overlap here after opening a wider stretch of country.
 // Keep the western summit, but let the eastern spur turn away from it.
 // A low, winding saddle opens the view to the bridge between the two.
 // Stay clear of the orchard watershed and of both working quays.
 if(extra&&x>1330&&x<bridge+163&&z>147&&z<657&&h>0){
   const u=x-bridge
   const fold=n(x*.012,z*.01),stone=n(x*.036,z*.027)
   const reach=ramp(1330,1490,x)*ramp(163,62,u)*ramp(657,539,z)
   const rest=ramp(147,284,z)*ramp(25,-87,u)+ramp(259,347,z)*ramp(-87,25,u)
   const vein=u+101+.47*(z-346)+29*fold+8*stone
   const flank=ramp(-163,-34,vein)
   const notch=ramp(144,19,abs(vein))*(.76+.15*fold)
   const knoll=effect(u+18*fold,z+11*stone,23,398,113,105)
   const lift=.98-.51*flank+.085*stone+.17*fold+.24*knoll
   h=lerp(h,2.2+h*lift*(1-notch),reach*rest*ramp(0,27,h))
 }
 if(abs(x-410)<157&&z> -167&&z<139)h=port(x-410,z,h)
 // The grain stall occupies an earthen terrace north of the caravan road.
 // Leave the old road surface and the horses' path intact.
 if(abs(x+868)<20&&abs(z+56)<13)h=lerp(h,3.6,ramp(20,14,abs(x+868))*ramp(13,9,abs(z+56)))
 if(z< -123&&x>-48&&x<196&&window.ShanBorder)h=ShanBorder.relief(x,z,h,n,ramp)
 // The bridge joins inhabited banks. Carry the canal past the stone
 // quay, around a wooded bend, without remodelling the railway terrace.
 if(abs(x-1336)<91&&z>-33&&z<85){
   const u=x-1336,v=z-8,r=abs(u)
   const bend=ramp(34,79,r)*(u>0?16:-9)
   const cut=abs(v+bend)-10.1+.57*sin(u*.26)
   // From the south, one arm of the canal emerges between a low
   // willow spit and the steps at the end of the shopping street.
   const curve=4.6*ramp(32,55,v)
   const basins=abs(r-13.72-curve)-3.42+(u>0?ramp(32,43,v)*9:0)+ramp(11,5,v)*8
   const margin=min(cut,basins)
   const soil=n(x*.1,z*.073),rough=n(x*.25,z*.27)
   const shore=ramp(48,72,r)+ramp(34,51,v)*ramp(11,21,r)
   const low=1.34+.077*sin(x*.64+z*.41)+shore*(.61+.58*soil)
   const quay=lerp(-3.36,low,ramp(-2.1,2.1,margin))
   const point=14*effect(u,0,-31,0,17)+7*effect(u,0,-53,0,13)
   const bank=44+point+4*soil+1.45*rough+6*sin(u*.15)*ramp(9,21,r)
   const edge=min(bank-v,67+5*soil+3*rough-r)
   const slip=4*ramp(8,2,r)*ramp(37,45,v)
   const bed=lerp(quay,min(quay-slip,.23*edge+.06*rough),ramp(31,38,v)*ramp(15,1,u))
   const k=ramp(91,57,r)*ramp(-41,-29,v)*ramp(77,42,v)
   h=lerp(h,bed,k)
 }
 // A side valley for the winding channel. The fine banks above it join
 // the same water plane and rise into the existing foothills.
 if(abs(x+1524)<59&&abs(z-143)<66)
   h=lerp(h,-.46,ramp(59,29,abs(x+1524))*ramp(66,32,abs(z-143)))
 // Keep a low saddle on the approach to Jiahu. Only lower the ridge,
 // leaving the reed beds and their shallow channel exactly in place.
 if(abs(x+1524)<112&&z>156&&z<302){
   const v=z-143,grain=n(x/8,z/9),swell=n(x/22,z/19)
   const r=abs(x+1524+6*swell+3*grain-6*sin(v*.052))
   const flank=max(0,r-13-.105*v),rise=max(0,v-33)
   const crest=.12*rise+.001*rise*rise+.019*flank*flank+2.4*swell+1.2*grain
   h=lerp(h,min(h,max(.45,crest)),ramp(95,26,r)*ramp(156,175,z)*ramp(302,249,z))
 }
 // The stilt houses sit on a terrace, with a curving foreshore below.
 if(abs(x+1455)<82&&z>41&&z<82){
   const u=x+1455,rough=57.7+4.7*sin(u*.081+.15)+2.6*sin(.172*u+2.1)+2.7*n(x*.081,7)+1.58*n(x*.21,83)
   // Leave a shallow mooring parallel to each dugout's long axis.
   let edge=lerp(rough,58+2.1*sin((u+4)*.088),ramp(19,11,abs(u+4)))
   edge=lerp(edge,56-.082*(u+32),ramp(11,5,abs(u+32)))
   const slope=lerp(2.1,-3.5,ramp(-9,12,z-edge))
   h=lerp(h,slope,ramp(78,47,abs(u+3*n(x*.1,z*.1)))*ramp(41,47,z)*ramp(82,65,z))
 }
 // Wrap the bank around the bronze court landing.
 if(abs(x+1080)<72&&z>36&&z<92){
   const u=x+1080,edge=52+5*sin(u*.122-.4)+2.4*n(x*.14,16)+3.3*n(x*.063,64)
   const head=ramp(68,39,abs(u))*ramp(36,45,z)*ramp(91,68,z)
   h=lerp(h,lerp(2.37,-3.8,ramp(-13,16,z-edge)),head)
 }
 // Lanting is a gully cut into the eastern ridge. Its upper end closes
 // against the hills and its lower bend opens westward into the river.
 if(abs(x+302)<83&&abs(z-139)<74){
   const u=x+302,v=z-139
   const reach=ramp(19,42,v),bend=9.2*reach
   const shoulder=n(x/18,z/12),grit=n(x/6,z/7)
   const lip=ramp(4,19,abs(u+bend))
   const west=ramp(-4,-19,u)*ramp(-30,7,v)
   const flank=abs(u+bend)-lip*(5.1*shoulder+2.2*grit+west*6.3)
   const crown=max(0,-v-21+2.7*shoulder)
   const foot=hypot(flank,crown*.95)
   const rise=max(0,foot-5)
   const bed=-.58+.022*rise*rise+(.97*shoulder+.31*grit)*ramp(5,14,foot)
   const cut=ramp(57,16,foot)*ramp(69,41,v)*ramp(-74,-55,v)
   h=lerp(h,min(h,bed),cut)
 }
 // Seat the lakeside pagoda on a shoulder. Both the octagonal foot and
 // the grid triangles under its downhill rim need a level bed.
 if(abs(x-1319)<22&&abs(z+143)<22)h=lerp(h,46.1,ramp(22,9.5,hypot(x-1319,z+143)))
 // The orchard and the ferry wharf lie on opposite slopes of one
 // watershed. Keep the quay open, and let the road cut across the
 // lower saddle. There is no second floor on top of these triangles.
 if(extra&&window.ShanOrchard&&abs(x-1870)<108&&z>114&&z<262){
   const u=x-1870,v=z-184
   const broad=n(x/23,z/18),grit=n(x/7,z/8),veer=3*broad+1.5*grit
   const bank=v-ShanOrchard.lane(u),r=abs(u)
   const apron=ramp(98,62,r)*ramp(262,219,z)
   const quay=max(ramp(1859,1838,x),ramp(1880,1908,x))
   const crest=effect(u+veer,v,-38,-27,42,18)*22+
     effect(u-veer,v,36,-29,46,17)*17+effect(u,v,-6,-40,38,24)*14
   const cut=ramp(13,31,-bank+veer*.42)
   const hill=21+crest*(.9+.11*grit)+3.2*broad+1.4*grit
   // A rounded tongue of land between the two ends of the quay.
   const tip=145-(21+2*veer)*(1-quay)
   const approach=ramp(tip,tip+19+2.2*grit,z)
   const terrace=ramp(3.4,15,bank)
   const roll=sin(bank*.94+.16*u+1.4*broad)
   const rise=.123*max(0,bank-3.6)+terrace*(.31*roll+1.2*broad+.55*grit)*ramp(1,12,r)
   const spur=effect(u+veer,v,-49,11,28,36)*11+effect(u,v,48,4,24,33)*7
   const lip=ramp(3,14,bank)
   const floor=21+rise+lip*spur+.068*max(0,-bank-4)+ramp(8,24,-bank)*grit
   const plot=lerp(floor,hill,cut)
   const grade=lerp(plot,hill,max(ramp(29,63,v+veer),ramp(56,88,r+veer)))
   h=lerp(h,grade,apron*approach)
   // Under the two piers all the way to the back edge of their decks.
   h=lerp(h,min(h,1.81),quay*ramp(114,121,z)*ramp(151,144,z)*ramp(108,97,r))
 }
 // The threshing floor and the footpath are part of the ridge. Round
 // off the shoulders beyond the last houses, leaving the aisle level.
 if(extra&&abs(x-1724)<42&&abs(z+117)<42){
   const u=x-1724,v=z+117
   const shoulder=pow(u**6+v**6,1/6)
   h=lerp(h,21.5,ramp(35+4*n(.081*x,.094*z),21,shoulder))
 }
 // Short terrace behind the low road, with a soft shoulder into the fields.
 if(extra&&abs(x-1522)<18&&abs(z+56)<15)h=lerp(h,4.46,ramp(18,13,abs(x-1522))*ramp(15,10,abs(z+56)))
 if(!street||abs(x-street)>57||abs(z+49)>23)return h
 // Keep the clay below the asphalt, tapering under the sidewalks.
 // The street mesh and its walking surface stay at y=4.
 const dx=abs(x-street),dz=abs(z+49)
 const bed=4-.08*ramp(52,48,dx)*ramp(9.3,5.6,dz)
 return lerp(h,bed,ramp(57,50,dx)*ramp(23,16,dz))
}
function valley(x,z,line){
 const {left,right,u}=line
 if(!extra||x<=cuttingEnd)return sample(x,z,left)
 if(!left)return sample(x-extra,z,right,false,x)
 let h=sample(x,z,left,false,x)
 if(right)h=lerp(h,sample(x-extra,z,right,false,x),u)
 // Two offset spurs open on a low stretch of fields. Keep the skyline
 // broken, but leave an unobstructed sight line following the road.
 const a=n(x/37,z/41),b=n(x/14,z/19),c=n(x/7,z/7)
 const dx=x+9*a+4*b,dz=z+12*b+4*c
 const rise=effect(dx,dz,1512,-148,77,83)*63+effect(dx,dz,1575,-216,135,116)*61+
   effect(dx,dz,1639,-119,54,74)*49
 const opening=ramp(cuttingEnd,cuttingEnd+16,x)*(1-u)
 const level=3.65-.026*(z+28)+.84*a+.31*b+.13*c
 h=lerp(h,level,opening*ramp(-95,-59,z)*ramp(12,-7,z))
 // The modern line emerges from the foot of a spur. Tuck the tunnel
 // shell into the land, leaving the arch and both tracks unobstructed.
 const headland=effect(dx,dz,bridge-211,16,49,26)*14*ramp(bridge-175,bridge-192,x)
 return h+opening*(rise*(.67+.39*a+.15*b+.06*c)+headland*(.87+.24*a+.14*b+.08*c))
}
function height(x,z){return surface(x,z,terrainColumn(x))}
// An open, sloping fold between the wooded valley and the mountain wall.
// Keep the forest's seeded sequence independent of a change in the ground.
function treeSeedHeight(x,z){return sample(x,z,column(x),true)}
function pasture(x,z){
 if(abs(x+462)>145||abs(z+135)>78)return 0
 const u=(x+462)/145,v=(z+135)/78
 return ramp(1,.39,u*u+v*v)
}
function sample(x,z,line,seedSurface=false,worldX=x){
 const ax=abs(x-410),az=abs(z),lake=((x-1170)/185)**2+((z-30)/205)**2
 const camp=max(abs(x+1455)-48,abs(z-12)-29),inn=max(abs(x-803)-58,az-40),lotus=max(abs(x+638)-46,abs(z-107)-24)
 if(camp<=0)return 2.1
 if(inn<=0)return 2.7
 if(lotus<=0)return -3
 const rail=max(abs(worldX-(seedSurface?oldBridge:bridge))-65,abs(z+18.5)-26.5)
 const bronze=max(abs(x+1080)-42,az-26),pass=max(abs(x+735)-68,abs(z+88)-37)
 const rain=max(abs(x-12)-26,abs(z+82)-19)
 const court=max(abs(x-218)-16,abs(z-6)-13)
 if(court<=0)return 5
 if(rain<=0)return 3.3
 if(rail<=0)return 1.7
 if(bronze<=0)return 3
 if(pass<=0)return 4
 if(ax<108&&az<129)return -3
 if(lake<.8)return -4
 const cliff=max(abs(x-60)-53,abs(z+5)-31),valley=max(abs(x+385)-66,az-43)
 if(cliff<0)return 9
 if(valley<0)return 1.55
 const dist=abs(z-line.river)-line.width+n(x*.056,z*.065)*2.35
 const a=n(x/84,z/74),b=n(x/36,z/35),c=n(x/11,z/15),d=n(x/4,z/6)
 let h=2.7+a*3.8+b*1.36+c*.44+d*.17
 const back=ramp(-63,-375,z-59*a-41*b)
 // cliffs cut by parallel fissures and cross-valleys
 const ux=x-23*a-5*c-2.3*d, uz=z+17*b+4*c
 const wall=1-abs(n(ux/58,uz/98)),crest=.61*wall+.28*(1-abs(n((ux+120)/27,uz/45)))+.11*(1-abs(c))
 const ridge=pow(sat(.38+.37*a+.29*b+.22*crest),1.85)
 // Each bound is the union of the ellipses below, in warped coordinates.
 const peaks=uz>116||uz< -376||ux< -519||ux>1460?0:
   effect(ux,uz,173,-155,146,171)*143+effect(ux,uz,-201,-103,116,127)*96+
   effect(ux,uz,-351,-207,168,139)*101+effect(ux,uz,571,-86,112,202)*131+
   effect(ux,uz,753,-160,143,144)*67+effect(ux,uz,1311,-177,149,142)*103+
   effect(ux,uz,-86,-240,49,70)*52+effect(ux,uz,320,-240,70,136)*85
 const foothill=ramp(147,346,z+62*a+19*b)
 const knolls=uz< -22||uz>294||ux< -256||ux>285?0:
   effect(ux,uz,-114,25,47,47)*21+effect(ux,uz,136,56,52,58)*35+
   effect(ux,uz,-10,231,74,63)*32+effect(ux,uz,195,197,90,52)*39+effect(ux,uz,-188,210,68,68)*28
 const distance=ramp(-133,-247,z)
 const mass=1+(line.spine-1)*distance
 const sum=knolls+peaks+ridge*(back*198+foothill*106)+back*16+foothill*8
 h+=sum*max(.1,.34+.63*crest+.21*c+.085*d)*mass
 if(distance>0&&z> -584){
   // A mountain has a broad shoulder, a break and a summit. Avoid
   // repeating a row of peaks along the horizon. Small summits grow
   // out of the same warped rock strata as the lower slopes.
   const bed=.71+.28*crest+.059*c+.044*d
   const top=effect(ux,uz,-1376,-302,150,225)*102+
     effect(ux,uz,-1192,-219,61,112)*56+
     effect(ux,uz,-495,-272,230,213)*131+
     effect(ux,uz,-475,-251,99,157)*113+
     effect(ux,uz,-345,-254,79,155)*60+
     effect(ux,uz,150,-247,134,125)*29+
     effect(ux,uz,848,-321,241,204)*89+
     effect(ux,uz,809,-329,134,138)*79+
     effect(ux,uz,982,-261,64,120)*85
   h+=distance*bed*top
 }
 // Alternate long open plains and concentrated mountain masses.
 const upland=ramp(-36,-179,z)+ramp(134,254,z)
 const gap=line.gap
 if(gap*upland>0){
   const hillLine=6.7+4.9*a+3.2*b+8.2*(1+sin(.019*x+z*.022))
   h=lerp(h, hillLine+13*pow(sat(.6+.5*a),2),gap*upland)
 }
 h=lerp(max(-4,dist*.35),h,ramp(.1,13,dist))
 if(cliff<26)h=lerp(9,h,ramp(1.6,20+5*b,cliff))
 if(valley<33)h=lerp(1.55,h,ramp(1,25,valley))
 h=lerp(-3,h,ramp(0,20,max(ax-108,az-129)))
 if(lake<2.3)h=lerp(-4,h,ramp(.8,1.8,lake+.13*b+.06*c))
 // a second inlet and a shallow reach to the south
 if(z>195)h=lerp(-3,h,ramp(0,38,abs(z-312-line.sine+19*b)-32))
 if(court<15)h=lerp(5,h,ramp(1.2,14,court))
 if(rain<21)h=lerp(3.3,h,ramp(0,20,rain))
 if(rail<37)h=lerp(1.7,h,ramp(2,26,rail))
 if(bronze<36)h=lerp(3,h,ramp(2,32,bronze))
 if(pass<48)h=lerp(4,h,ramp(2,44,pass))
 if(x>1370)h=lerp(h,-4,ramp(1370,1480,x)*ramp(8,16,z)*ramp(123,85,z))
 if(x < -490 && x > -985 && (z<0||!seedSurface&&x< -550&&z<34)){
   // The caravan plain runs out in broken banks, away from the road.
   const lip=7+7*b+3*c
   const join=seedSurface?0:ramp(-550,-630,x)
   const edge=lerp(z<0?1:0,ramp(lip+15,lip-13,z),join)
   h=lerp(h,4+2*a+b*.47,edge*ramp(-245,-120,z)*ramp(-985,-887,x)*ramp(-490,-630,x))
 }
 if(abs(x-60)<8&&z>26&&z<49)h=lerp(h,min(h,8.65-(z-26)*.482),ramp(7.75,3.25,abs(x-60)))
 if(camp<28)h=lerp(2.1,h,ramp(2,23,camp))
 if(inn<25)h=lerp(2.7,h,ramp(2,21,inn))
 if(lotus<21)h=lerp(-3,h,ramp(2,19,lotus))
 if(z>190){
   const inner=312+line.sine-19*b
   const margin=(z-inner)+15*c
   h=lerp(h,-4,ramp(-58,-9,margin)*ramp(310,193,margin))
   h*=1-.76*ramp(370,500,z)
 }
 h*=1-ramp(314,710,abs(z))*.69
 // Raised divides separate the coastal inlets and the inland basins.
 // These are permanent relief, shared by walking, trees and watercraft.
 // Keep the terraces of the farm, pass and the trading docks untouched.
 if(z>7&&z<640){
   const flank=ramp(7,72,z),rock=max(.16,.46+.4*crest+.18*a+.09*c+.06*d)
   const lip=effect(ux,uz,-1282,154,163,234)*87+effect(ux,uz,-853,138,86,104)*16+
     effect(ux,uz,-273,115,96,115)*60+
     // Turn the shoulder east of the Fuchun boat, shoal and hut.
     // Keep the previous seeding surface so a new pass doesn't replant
     // every distant grove or move a boat on another river.
     effect(ux,uz,1001,116,100,152)*117*(seedSurface?1:ramp(969,1024,x+3*c))+
     effect(ux,uz,1414,210,133,231)*131
   const cape=effect(ux,uz,-1795,399,377,302)*151+effect(ux,uz,-1422,504,381,163)*68+
     effect(ux,uz,-1023,374,78,159)*73+effect(ux,uz,-1071,489,261,159)*88+
     effect(ux,uz,-773,489,195,92)*42+effect(ux,uz,-342,362,154,41)*15+
     effect(ux,uz,925,331,73,159)*82+effect(ux,uz,1522,418,278,289)*191+
     effect(ux,uz,1384,464,172,154)*99+effect(ux,uz,1130,539,269,132)*88
   // Preserve the narrow strait where the dugout crosses.
   const channel=abs(x+1514)<139&&abs(z-363)<139/1.42?ramp(35,139,hypot(x+1514,(z-363)*1.42)):1
   const raised=flank*rock*(lip+cape)*channel
   if(raised>0)h=max(h,-3+raised)
 }
 // Draw a continuous channel through the northern mountains. At every
 // resolution it shares the water plane with the river in the foreground.
 if(z>-312&&z<60&&abs(x+112)<86&&window.ShanChannel){
   const dx=x-ShanChannel.axis(z),bank=abs(dx)-ShanChannel.width(z)
   const seam=ramp(-312,-267,z)*(1-ramp(24,59,z))
   const cliffs=ramp(-298,-229,z)*(1-ramp(-39,15,z))
   const spine=.67+.65*ridge+.12*c+.14*crest+.33*n(z*.043,(dx<0?31:85)+.004*dx)
   const e=bank-1.2+c*.56
   const bed=-4+ramp(-3,2.7,e)*5
   const toes=ramp(0,9,e)*16+ramp(1,31,e)*31+ramp(13,46,e)*13
   const divide=max(-4,bed+cliffs*spine*toes+max(.0,e)*.081)
   const gap=cliffs*ramp(14,48,bank)+(1-cliffs)*ramp(3,18,bank)
   const head=dx>0?1.04:.92
   const cuts=max(0,h-14)*ramp(5,57,bank)*.35
   h=lerp(h,divide*head+cuts,seam*(1-gap))
   if(z< -70)h=max(h,divide*.86*cliffs*(1-ramp(26,62,bank)))
   // Terrace for the upstream town, only on the east wall.
   if(dx>0&&bank>1&&abs(z+208)<39){
     const ledge=14+bank*.98
     h=lerp(h,min(ledge,h),ramp(1,6,bank)*ramp(39,12,abs(z+208))*(1-ramp(25,44,bank)))
   }
 }
 if(abs(x-782)<27&&abs(z-218)<27)h=lerp(4,h,ramp(11,26,Math.hypot(x-782,z-218)))
 if(!seedSurface&&z< -57&&z> -226&&x< -299&&x> -607){
   const u=x+454,v=z+132
   // Broad contour lines, broken by the hollow where the herd is grazing.
   // The old watershed rises back into the skyline beyond the shoulder.
   const roll=1.8*sin(.071*u+.13*v)+1.48*sin(.081*u-.042*v+.61*b)+.72*c
   const swell=ramp(4,27,hypot(u*.91,v))
   const bank=effect(u,v,-30,12,28,25)*2.4+effect(u,v,-51,-33,39,22)*5.2
   const plain=10.3-.019*u-.044*v+.09*sin(.47*v-.28*u)+swell*(roll+bank+.27*d)
   const field=pasture(x,z)
   const fold=effect(x+8*c,z,-422,-187,112,39)
   const furrow=effect(x+3*c,z,-425,-174,123,36)
   h=lerp(h,plain,field)
   h+=fold*(6.63*c+.4*d+12*(.52-.44*b))+furrow*(3.5*b+.32*d+5.6*wall)
 }
 if(!seedSurface&&z< -69&&z> -229&&x< -477&&x> -634){
   // A curved spur between the pastures and the separate scene at the
   // pass. Keep the summit open. Only the saddle hides the next valley.
   const divide=effect(x+9*b+5*c,z,-546,-153,55,72)
   const pool=effect(x+5*b,z,-550,-112,61,41)
   const kite=effect(x+9*c,z,-569,-183,56,44)
   h+=max(divide,pool,kite)*max(0,22.6+2.7*b+1.3*c+.43*d+8.5*kite-h)
 }
 if(!seedSurface&&abs(worldX-1404)<85&&abs(z+94)<68){
   // A dry, stepped cutting for the two inclined branches, away from the
   // plate of the contemporary bridge. The outcrops occlude both exits.
   const u=x-1404,v=z+94,r=max(0,u),d=r*r/(9+r)
   const width=8+d*.31+9*ramp(10,-18,u)
   const wall=ramp(width,width+21,abs(v))
   const t=ramp(-76,-52,u)*ramp(80,54,u)*ramp(64,width+14,abs(v))
   const border=ramp(2.2,7,abs(abs(v)-d*.31))
   const bench=9.84-.152*max(-d*.31,min(d*.31,v))+border*(1.5*c+.9*b+.45*a-.55+.34*max(0,-v-d*.31-4))
   
   const rim=(16+12*b+9*c+5*d/60)*(v>0?.32:1)
   h=lerp(h,bench+wall*rim,t)
   h+=ramp(52,60,u)*ramp(81,65,u)*ramp(42,20,abs(v))*(26+8*b+7*c)
   h+=ramp(-46,-55,u)*ramp(-83,-58,u)*ramp(35,18,abs(v))*(18+5*c)
 }
 // Two alluvial banks frame a north-plain crossing. Keep the old sampling
 // surface for deterministic placement of trees throughout the scroll.
 // A shallow shelf at the foot of the Cangyuan cliff. Clear the line
 // of sight, retain the old ridge above and the forest seed elsewhere.
 if(!seedSurface&&abs(worldX+1312.5)<55&&abs(z+50)<41){
   const u=worldX+1312.5,v=z+50
   const terrace=5.6+(.67*c+.26*d+.06*abs(u)-max(0,v-7)*.15)*ramp(6,19,max(abs(u),abs(v)))
   h=lerp(h,terrace,ramp(55,16,abs(u))*ramp(-8,-.5,v)*ramp(37,14,v))
 }
 if(!seedSurface&&abs(worldX+109.375)<112&&abs(z-243.75)<105){
   const u=worldX+109.375,v=z-243.75
   const k=ramp(112,70,abs(u))*ramp(105,60,abs(v))
   const bend=(6.6*sin(v*.074)+7.2*b+2*c)*ramp(6,39,abs(v))
   const bank=abs(u-bend)-(19.7+2.6*c*ramp(6,21,abs(v)))
   const shore=-2.5+4.2*ramp(-4,5,bank)+ramp(4,31,bank)*(2.52+1.5*a+1.24*b+.57*c+.31*d)
   const grade=6.318-.234*max(0,abs(u)-26)
   const rampart=ramp(22,26.1,abs(u))*ramp(44,32,abs(u))*ramp(22,4.6,abs(v))
   h=lerp(h,lerp(shore,grade-.13,rampart),k)
 }
 return h
}
const clay=new T.Color(0xe2ba79),grass=new T.Color(0x8b944b),steep=new T.Color(0x294f4d),hill=new T.Color(0x436c54),jade=new T.Color(0x15716e),blue=new T.Color(0x144763),stone=new T.Color(0xb58e61),green=new T.Color(0x759c6e)
const temp=new T.Color(),meadow=new T.Color(0x788643)
const straw=new T.Color(0xdab767),sward=new T.Color(0x859047),shade=new T.Color(0x436755),grassInk=new T.Color()
const earth=new T.Color(0xb09263),sandbar=new T.Color(0xbfb481),reed=new T.Color(0x4b744f)
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
paint.onBeforeCompile=shader=>{
 shader.uniforms.bayDusk=uniforms?.blueHour||{value:0}
 shader.vertexShader='varying vec3 ridgeP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ridgeP = position;')
 shader.fragmentShader=`
 varying vec3 ridgeP;
 uniform float bayDusk;
 float hsh(vec2 st){vec3 p=fract(vec3(st.xyx)*.1031); p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float stain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+1.),f.x),f.y);}
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 slab=vec2(ridgeP.x+.59*ridgeP.z+ridgeP.y*.24,ridgeP.y+ridgeP.z*.49);
 float px=max(length(dFdx(slab)),length(dFdy(slab)));
 // @ridge-strokes
 if(ridgeP.y<-.03)discard;
 float fac=smoothstep(1.,16.,ridgeP.y);
 float chalk=mix(.50,stain(slab*.81),1.-smoothstep(.48,1.51,px));
 float vein=mix(.50,stain(slab*vec2(4.1,.42)+chalk*(.8+.52*fac)),1.-smoothstep(.13,.67,px));
 float grain=mix(.50,stain(slab*vec2(22.,12.)),1.-smoothstep(.028,.105,px));
 // On the gently rolling modern uplands the rock projection compresses
 // long veins into stripes. Print broken flecks into the top plane here,
 // and keep the long dry strokes on the distant mountain walls.
 float upland=smoothstep(1530.,1785.,ridgeP.x)*(1.-smoothstep(390.,640.,abs(ridgeP.z)));
 if(upland>0.){
   vec2 soil=vec2(ridgeP.x+.19*ridgeP.z+ridgeP.y*.12,ridgeP.y*.5+ridgeP.z*.96);
   float pocket=stain(soil*.284);
   float crumb=stain(soil*vec2(1.6,1.43)+pocket);
   float coarse=.66*pocket+.34*crumb;
   vein=mix(vein,.5+.62*(crumb-.5),upland);
   chalk=mix(chalk,coarse,upland);
 }
 // Weathered slate at the western entrance to the harbour. Dry folds
 // catch a little sky, while the water darkens the lowest shelf.
 if(ridgeP.x>1930.&&ridgeP.x<2094.&&ridgeP.z> -52.&&ridgeP.z<123.){
   float coast=smoothstep(1931.,1966.,ridgeP.x)*(1.-smoothstep(2075.,2093.,ridgeP.x))
              *smoothstep(-52.,-22.,ridgeP.z)*(1.-smoothstep(96.,122.,ridgeP.z));
   float ledge=stain(vec2(ridgeP.x*.23+ridgeP.z*.19,ridgeP.y*.59+ridgeP.x*.06)+vein*.39);
   vec3 slate=mix(vec3(.052,.079,.124),vec3(.207,.248,.291),clamp(.41*ledge+.33*vein+.26*grain,0.,1.));
   vec3 bush=mix(vec3(.019,.053,.053),vec3(.076,.164,.141),.53*chalk+.47*grain);
   vec3 ink=mix(slate,bush,smoothstep(2.,9.,ridgeP.y+4.*chalk-2.*ledge));
   diffuseColor.rgb=mix(diffuseColor.rgb,ink*(.43+.57*smoothstep(.3,2.7,ridgeP.y)),coast);
 }
 // Grade the actual shore before the reflection pass, too. Otherwise
 // daylight in the hills reads as a broad yellow lamp in the harbour.
 if(bayDusk>0.&&ridgeP.x>1935.){
   float bay=bayDusk*smoothstep(1935.,2030.,ridgeP.x)*(1.-smoothstep(280.,410.,abs(ridgeP.z)));
   vec3 rock=vec3(.013,.044,.092)*(.38+.56*chalk+.32*grain+.33*vein);
   diffuseColor.rgb=mix(diffuseColor.rgb,rock,bay);
 }
 // The stone flags give way to a worn path. Tint the terrain itself
 // so the shoulders, two ruts and fields continue across triangle edges.
 vec2 sand=ridgeP.xz-vec2(50.,-225.);
 if(sand.y<102.&&sand.y> -338.&&abs(sand.x-24.)<122.){
   float w=(1.-smoothstep(61.,102.,sand.y))*smoothstep(-338.,-222.,sand.y)*smoothstep(-98.,-64.,sand.x)*(1.-smoothstep(87.,146.,sand.x));
   float path=-42.+.42*(sand.y+17.)+21.*smoothstep(-7.,23.,sand.y)-44.*smoothstep(25.,64.,sand.y)-14.*sin(.058*(sand.y+28.))*(1.-smoothstep(-60.,-23.,sand.y));
   float lane=abs(sand.x-path+.11*(vein-.5));
   float ruts=(1.-smoothstep(.052,.21,abs(lane-.73)))*(1.-smoothstep(.037,.18,px));
   float crust=stain(sand*vec2(.17,.315))*.41+.27*grain+.24*vein+.08*chalk;
   float ripple=sin(22.*sand.y+14.*sand.x+6.*chalk+2.*vein)*(1.-smoothstep(.02,.194,px));
   vec3 earth=mix(vec3(.276,.109,.049),vec3(.795,.494,.222),crust+.084*ripple);
   earth=mix(earth,vec3(.833,.55,.29)*(.87+.26*grain-.26*ruts),(1.-smoothstep(1.46,2.36,lane+.38*(chalk-.5)))*smoothstep(-113.,-41.,sand.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,earth,w);
 }
 vec2 bank=ridgeP.xz-vec2(-109.375,243.75);
 if(abs(bank.x)<91.&&abs(bank.x)>24.&&abs(bank.y)<42.){
   float off=max(0.,abs(bank.x)-36.);
   float lane=abs(bank.y+sin(off*.09)*.086*off*sign(bank.x)+.27*(vein-.5)+.19*(grain-.5));
   float road=1.-smoothstep(2.18,3.42,lane+.75*(chalk-.5));
   float well=smoothstep(25.,31.,abs(bank.x))*(1.-smoothstep(65.,86.,abs(bank.x)));
   float rut=(1.-smoothstep(.09,.49,abs(lane-.76)))*(1.-smoothstep(.04,.18,px));
   float furrow=sin(bank.x*9.4+bank.y*.63+.57*vein)*.5+.5;
   vec3 field=mix(vec3(.139,.215,.054),vec3(.47,.39,.092),smoothstep(0.,1.,.52+.48*sin(bank.y*.54+bank.x*.073)+.26*(chalk-.5)));
   float farmland=smoothstep(6.,10.,lane)*(1.-smoothstep(24.,42.,lane));
   diffuseColor.rgb=mix(diffuseColor.rgb,field*(.81+.28*furrow*(1.-smoothstep(.11,.53,px))),farmland*well*.66);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.535,.354,.168)*(.932+.19*chalk-.19*rut),road*well);
 }
 // Warm, swept earth under the shadow theatre. The entry lane
 // turns across the slope on its way down to the town.
 vec2 yard=ridgeP.xz-vec2(1724.,-117.);
 if(abs(yard.x)<48.&&abs(yard.y)<71.){
   float tuft=stain(yard*.52),patches=stain(yard*.155);
   float edge=.25*(patches-.5)+.09*(tuft-.5)+.03*(grain-.5);
   float court=length(vec2((yard.x+.09*yard.y)*.069,(yard.y+.8)*.063))+edge;
   float run=clamp(yard.y-10.,0.,28.);
   float turn=run*(.59-.58*cos(.18*run));
   float spur=mix(9.5,29.,smoothstep(39.,67.,yard.y));
   float path=abs(yard.x+.48*sin(yard.y*.47)+mix(turn,spur,smoothstep(33.,41.,yard.y)));
   float lane=(1.-smoothstep(.88,2.25,path+2.*edge))*smoothstep(4.,10.,yard.y)*(1.-smoothstep(60.,68.,yard.y));
   float dust=max(1.-smoothstep(.54,1.2,court),lane);
   float field=1.-smoothstep(.83,1.08,length(vec2(yard.x+.12*yard.y,yard.y)/27.)+edge);
   // Let cooler ground colour collect between the wooded shoulders.
   float shoulder=1.-smoothstep(.64,1.,length((yard-vec2(-1.,24.))/vec2(44.,42.))+edge);
   field=max(field,shoulder*(.43+.42*patches));
   vec3 moss=mix(vec3(.045,.092,.049),vec3(.263,.218,.107),.7*patches+.3*tuft);
   vec3 clay=vec3(.385,.202,.098)*(.73+.17*tuft+.34*grain+.16*chalk);
   float pool=1.-smoothstep(.0,5.6,length(vec2(yard.x*.82,yard.y-1.35)));
   diffuseColor.rgb=mix(mix(diffuseColor.rgb,moss,.77*field),clay*(.69+.31*pool+.23*lane),dust);
 }
 // Expose the soil between planted rows. The pale lane and its dusty
 // shoulders are pigment on the hillside, even at panorama distance.
 vec2 farm=ridgeP.xz-vec2(1870.,184.);
 if(abs(farm.x)<75.&&abs(farm.y)<51.){
   float u=farm.x, z=farm.y;
   float turn=sin((u+3.)*.09);
   float road=-8.+1.42*sin((u+2.)*.13)+4.45*turn*turn
     +.02*pow(max(0.,-u-23.),2.)-.009*pow(max(0.,u-24.),2.);
   float bank=z-road;
   float tuft=stain(farm*.73),silt=stain(farm*.157);
   float field=length(vec2((u+.23*z)/55.,(z-2.)/37.))+.32*(silt-.5)+.09*(tuft-.5);
   float furrow=sin(bank*.94+.16*u+1.6*silt);
   vec3 green=mix(vec3(.061,.115,.048),vec3(.284,.269,.104),smoothstep(.0,1.,.61*silt+.42*tuft+.15*furrow));
   float trail=-.35+.17*sin(.8*z)-.47*pow(max(0.,z-3.4),2.)-1.6*pow(max(0.,-2.35-z),2.);
   float track=abs(u-trail+.24*(tuft-.5)+.06*(grain-.5));
   float worn=(1.-smoothstep(.53,1.12,track))*(1.-smoothstep(6.,9.,abs(z)));
   float carry=abs(u+9.4+.63*sin(.51*z)+.27*(tuft-.5));
   float back=abs(z+4.11+.39*sin(.72*u)+.22*(tuft-.5));
   worn=max(worn,.62*(1.-smoothstep(.24,.89,carry))*smoothstep(-5.,-2.9,z)*(1.-smoothstep(5.,8.7,z)));
   worn=max(worn,.63*(1.-smoothstep(.34,1.03,back))*smoothstep(-10.,-8.4,u)*(1.-smoothstep(-2.5,-.6,u)));
   vec3 earth=vec3(.482,.245,.102)*(.68+.44*chalk+.19*grain);
   green=mix(green,earth,worn);
   diffuseColor.rgb=mix(diffuseColor.rgb,green,1.-smoothstep(.47,1.12,field));
   float d=abs(bank)+.115*(tuft-.5)+.043*(grain-.5);
   float taper=1.-smoothstep(46.,57.,abs(u)+3.*(silt-.5));
   float joint=(1.-smoothstep(.005,.027,abs(fract(.25*u+.5)-.5)))*(1.-smoothstep(.025,.19,px));
   float tracks=1.-smoothstep(.08,.42,abs(d-.88));
   vec3 cement=vec3(.476,.456,.397)*(.94+.095*tuft+.077*grain-.119*joint-.058*tracks);
   vec3 bare=mix(cement,earth*.74,smoothstep(1.96,2.22,d));
   diffuseColor.rgb=mix(diffuseColor.rgb,bare,taper*(1.-smoothstep(2.34,3.28,d+.64*(silt-.5))));
 }
 // Forest floor under the painted cliff. Let clay show through a
 // winding gap between the ferns without laying a road on the rock.
 vec2 grove=ridgeP.xz-vec2(-1312.5,-50.);
 float shade=1.-smoothstep(.49,1.,length((grove-vec2(0.,6.))/vec2(37.,26.)));
 if(shade>0.){
   float trace=abs(grove.x-.76*sin(.38*grove.y)+.68*(vein-.5));
   float litter=.38*grain+.62*stain(grove*3.34);
   vec3 peat=mix(vec3(.048,.047,.033),vec3(.207,.126,.051),smoothstep(.31,.69,litter));
   float growth=smoothstep(.57,3.1,trace+1.13*chalk);
   vec3 soil=mix(peat,vec3(.068,.099,.023)*(.42+grain),growth*smoothstep(.22,.82,chalk));
   soil*=.44+.63*smoothstep(.26,.68,chalk+.56*(vein-.5));
   diffuseColor.rgb=mix(diffuseColor.rgb,soil,shade);
 }
 float lines=(1.-smoothstep(.04,.19,abs(vein-.32)))*(.09+.15*chalk);
 diffuseColor.rgb*=(.78+.28*grain+.18*chalk+fac*(.35*(vein-.44)-lines)*(1.-.53*upland));
 // On the shaded cliff the dry tip picks up the local mineral colour.
 vec3 fleck=mix(vec3(.12,.1,.048),diffuseColor.rgb*vec3(.34,.22,.16),fac);
 diffuseColor.rgb+=fleck*smoothstep(.75,.94,chalk+.06*grain);
 `)
}
const terrain=new T.Group();scene.add(terrain)
// The full grid is also the survey used by trees, tracks and ray casting.
// Only the render pass uses coarser indices. Keep every boundary vertex
// on each level so a change of scale never opens a hole between two tiles.
const grids=new Map()
// The fragment shader clips below -.03 even in reflections. Omit a face
// only if all three corners are submerged. Reuse the shared index where
// a private shoreline index would save less than a tenth of the work.
function dry(index,p){
 const a=index.array,visible=i=>p[1+3*a[i]]>=-.03||p[1+3*a[i+1]]>=-.03||p[1+3*a[i+2]]>=-.03
 let count=0
 for(let i=0;i<a.length;i+=3)if(visible(i)){
   count+=3
   if(count>.9*a.length)return index
 }
 const r=new Uint16Array(count)
 for(let i=0,j=0;i<a.length;i+=3){
   if(!visible(i))continue
   r[j++]=a[i];r[j++]=a[i+1];r[j++]=a[i+2]
 }
 return new T.BufferAttribute(r,1)
}
function grid(w,h,edges){
 const key=[w,h,...edges].join(',')
 if(grids.has(key))return grids.get(key)
 const row=w+1,levels=[]
 for(const d of w===128?[1,2,4]:w===64?[1,2]:[1]){
   const elements=[]
   for(let j=0;j<h;j+=d)for(let i=0;i<w;i+=d){
     const a=j*row+i,b=a+d*row,c=a+d,e=b+d
     if(d===1||i>0&&j>0&&i+d<w&&j+d<h){elements.push(a,b,c,b,e,c);continue}
     const centre=(a+e)/2
     const left=i===0?1:d,right=i+d===w?1:d,top=j===0?1:d,bottom=j+d===h?1:d
     for(let u=0;u<d;u+=left)elements.push(centre,a+u*row,a+(u+left)*row)
     for(let u=0;u<d;u+=bottom)elements.push(centre,b+u,b+u+bottom)
     for(let u=0;u<d;u+=right)elements.push(centre,e-u*row,e-(u+right)*row)
     for(let u=0;u<d;u+=top)elements.push(centre,c-u,c-u-top)
   }
   // The two grids meet along the same X/Z line. Join each fine
   // midpoint to the coarser chord, without moving a single survey point.
   function seam(start,stride,count,ratio){
     for(let d=1;d<ratio;d*=2)for(let k=0;k<count;k+=2*d){
       const i=start+stride*k
       elements.push(i,i+d*stride,i+2*d*stride)
     }
   }
   seam(0,1,w,edges[0])
   seam(row*h,1,w,edges[1])
   seam(0,row,h,edges[2])
   seam(w,row,h,edges[3])
   levels.push(new T.Uint16BufferAttribute(elements,1))
 }
 grids.set(key,levels)
 return levels
}
// Plane triangles have fixed horizontal spacing. Accumulate their two
// slope vectors directly, with the same area weighting as computeVertexNormals.
function slopes(p,w,h,step){
 const a=new Float32Array(p.length),row=3*(w+1)
 for(let j=0;j<h;j++)for(let i=j*row;i<j*row+w*3;i+=3){
   const b=i+row,c=i+3,e=b+3
   const x=(p[i+1]-p[c+1])*step,z=(p[i+1]-p[b+1])*step
   const u=(p[b+1]-p[e+1])*step,v=(p[c+1]-p[e+1])*step,y=step*step
   a[i]+=x;a[i+1]+=y;a[i+2]+=z
   a[b]+=x+u;a[b+1]+=2*y;a[b+2]+=z+v
   a[c]+=x+u;a[c+1]+=2*y;a[c+2]+=z+v
   a[e]+=u;a[e+1]+=y;a[e+2]+=v
 }
 for(let i=0;i<a.length;i+=3){
   const x=a[i],y=a[i+1],z=a[i+2],k=1/sqrt(x*x+y*y+z*z)
   a[i]=x*k;a[i+1]=y*k;a[i+2]=z*k
 }
 return a
}
function shadeTile(p,colors,w,h,step){
 const a=slopes(p,w,h,step)
 for(let i=0;i<p.length;i+=3){
   const x=p[i],z=p[i+2],y=p[i+1]
   const f=n(x/38,z/35),v=n(x/5,z/8),j=n(x/14,z/18)
   const hi=sat((y-3+f*3+v*3)/22)
   temp.copy(clay).lerp(grass,sat(.32+.79*f+.34*j+.19*v+.24*hi))
   temp.lerp(meadow,.91*ramp(17,-1,max(abs(x+385)-64.8,abs(z)-41.2)+v*3.5+j*3))
   if(abs(x-1336)<90&&abs(z-8)<70){
     const low=ramp(90,48,abs(x-1336)+7*j)*ramp(70,40,abs(z-8)+8*v)*ramp(16,3,y)
     grassInk.copy(shade).lerp(sward,sat(.45+.39*j+.39*v)).lerp(earth,sat(.17+.24*f+.19*j))
     grassInk.lerp(sandbar,.52*ramp(1.16,.14,y+.42*j))
     temp.lerp(grassInk,low*.94)
   }
   if(x<-538)temp.lerp(stone,ramp(-538,-897,x)*.54)
   if(y>2)temp.lerp(hill,hi).lerp(jade,ramp(9,60,y+j*14)*.84).lerp(blue,ramp(28,96,y+f*40))
   if(y<1.2)temp.lerp(stone,.52)
   if(z<28&&z>-40&&abs(x-60)<55)temp.lerp(clay,.49)
   temp.multiplyScalar(1+.17*j+.14*v+.11*n(x,z))
   if(a[i+1]<.8)temp.lerp(steep,.7-a[i+1]*.69)
   else if(y>12)temp.lerp(green,ramp(.8,1,a[i+1])*.39)
   if(y>0&&a[i]<-.36)temp.multiplyScalar(1.14)
   if(z>29&&z<82&&(abs(x+1455)<85||abs(x+1080)<74)){
     const shore=max(ramp(85,48,abs(x+1455)),ramp(74,40,abs(x+1080)))
     grassInk.copy(earth).lerp(shade,ramp(-.34,.62,j+.77*v+.3*f)).lerp(sandbar,ramp(1.08,.06,y+.34*j))
     temp.lerp(grassInk,.76*shore*ramp(29,46,z)*ramp(82,64,z))
   }
   if(abs(x+109.375)<107&&abs(z-243.75)<80){
     const k=ramp(107,52,abs(x+109.375))*ramp(80,44,abs(z-243.75))
     grassInk.copy(shade).lerp(sward,sat(.43+.51*v+.3*f+.4*j))
     temp.lerp(grassInk,k*.88)
   }
   // Carry the bamboo greens up Lanting’s slope. The higher peaks keep
   // their blue mineral wash, even before the bamboo model is in range.
   if(abs(x+302)<64&&abs(z-139)<70){
     const band=hypot(x+302+9.2*ramp(19,42,z-139),.76*(z-139))+5*j+2*v
     grassInk.copy(shade).lerp(sward,sat(.48+.37*v+.39*j+.16*f))
     temp.lerp(grassInk,.96*ramp(44,15,band)*ramp(27,9,y))
   }
   if(abs(x-410)<166&&z> -170&&z<146){
     // Warm light catches the road from the west gate and the worn
     // quays. Uneven patches of reeds break up the last strip of sand.
     const u=x-410,r=abs(u),sea=seaward(u)-z
     const d=r-channel(u<0?-1:1,z)
     const lane=max(ramp(8,1,abs(z-u*.482-43.4))*ramp(-28,-38,u),
       ramp(9,2,abs(u-62))*ramp(-5,11,z)*ramp(65,51,z))
     const town=ramp(159,105,r+7*j+4*v)*ramp(-164,-115,z)*ramp(29,4,y)
     const open=max(ramp(20,82,r),ramp(45,92,z),ramp(-64,-109,z))
     const grove=ramp(-.59,.57,.67*j+.45*v+.5*f+.41)*open*(1-lane)
     const shadeLine=ramp(14,27,r)*ramp(94,68,r)
     const yard=ramp(-.09,.6,.86*v+.53*j+.27*f+.16)*shadeLine*(1-lane)
     const shadeBank=ramp(18,11,d)*ramp(3,9,d)*ramp(83,63,z)
     const water=min(sea,d+32*ramp(83,61,z))
     const beach=ramp(24,3,water+4*v+3*j)
     grassInk.copy(earth).lerp(shade,grove*.8).lerp(reed,beach*ramp(-.8,.33,j+.35*v))
     grassInk.lerp(sandbar,ramp(3,1.1,water+2*j)).lerp(shade, .49*yard+.29*shadeBank)
     grassInk.multiplyScalar(.82+.1*f+.15*j+.15*v+.23*lane-.19*shadeLine)
     temp.lerp(grassInk,town)
   }
   const plain=pasture(x,z)
   if(plain>0){
     const patch=.71*n(x/14+37,z/22)+.46*n(x/12,7+z/5)+.23*v
     grassInk.copy(sward).lerp(straw,ramp(-.12,.65,patch)).lerp(shade,ramp(.04,-.67,patch))
     temp.lerp(grassInk,.93*plain)
   }
   temp.toArray(colors,i)
 }
 return a
}
function* tile(x0,z0,step,sw=200,sh=200){
 const w=sw/step,h=sh/step,row=3*(w+1)
 const p=new Float32Array(row*(h+1)),colors=new Float32Array(p.length)
 // Ratios to adjacent coarser grids, north, south, west and east.
 const edges=[1,1,1,1]
 if(step===1.5625){
   edges[z0===-200?0:1]=2
   if(x0===-400||x0===400)edges[x0===-400?2:3]=2
 }
 if(z0===-600||z0===-1000)edges[0]=2
 if(z0===400)edges[1]=4
 const g=new T.BufferGeometry(),levels=grid(w,h,edges)
 g.parameters={width:sw,height:sh,widthSegments:w,heightSegments:h}
 for(let i=0;i<=w;i++){
   // These tiles have four times as many samples. Keep each slice
   // near a regular tile and publish only complete meshes to the scene.
   if(w===128&&i>0&&i%32===0)yield
   const x=x0+i*step,line=terrainColumn(x)
   for(let j=0;j<=h;j++){
     const z=z0+j*step,k=j*row+i*3
     p[k]=x;p[k+1]=surface(x,z,line);p[k+2]=z
   }
 }
 const a=shadeTile(p,colors,w,h,step)
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('normal',new T.BufferAttribute(a,3))
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 g.setIndex(levels[0])
 const section=new T.Mesh(g,paint);section.receiveShadow=true
 if(levels.length>1&&uniforms?.focus&&uniforms.scale){
   const shore=sw===200&&z0>=-200&&z0<=200?dry(levels[0],p):levels[0]
   section.onBeforeRender=()=>{
     const {x,z}=uniforms.focus.value,span=uniforms.scale.value
     const dx=max(0,abs(x-x0-sw/2)-sw/2),dz=max(0,abs(z-z0-sh/2)-sh/2)
     const far=span>920||sw===200&&dx*dx+dz*dz>440*440
     g.setIndex(far?levels[w===128&&span>1450?2:1]:shore)
   }
   // Picking may occur between either side of a fold or after a mirror pass.
   section.onAfterRender=()=>g.setIndex(levels[0])
 }
 terrain.add(section)
}
const east=2200+extra
for(let x=-2200;x<east;x+=200)for(let z=-600;z<600;z+=200){
 yield* tile(x,z,abs(x)<600&&z>=-200&&z<200?1.5625:3.125)
 yield
}
// Keep the northern skyline behind the opening view sharp. The farther
// wash and the southern margin are beyond the walking bounds.
for(let x=-2400;x<=east;x+=400){
 yield* tile(x,-1400,12.5,400,400)
 yield* tile(x,-1000,6.25,400,400)
 yield* tile(x,600,12.5,400,800)
 yield
}
// Each newly raised divide also interrupts the river sound. Sample the
// current itself, since a listener may be standing on a high bank.
function reach(x){
 const z=river(x),w=width(x)
 const bed=max(0,min(height(x,z),height(x,z+w*.45),height(x,z-w*.45)))
 return {river:z,riverWidth:w,riverLevel:1-ramp(0,7,bed)}
}
// Interpolate in the very same two triangles as the render and pick
// passes. Foliage, walkers and crop boundaries also use these tile tints.
const tiles=new Map()
for(const {geometry:g} of terrain.children){
 const {width,height,widthSegments:n}=g.parameters
 if(width!==200||height!==200)continue
 const a=g.attributes.position.array
 tiles.set(Math.round(a[0]/200)+32*Math.round(a[2]/200),{a,n,paper:g.attributes.color})
}
function ground(x,z,tint){
 const i=floor(x/200),j=floor(z/200),tile=tiles.get(i+32*j)
 if(!tile)return height(x,z)
 const {a,n}=tile,row=(n+1)*3
 const u=(x-i*200)*n/200,v=(z-j*200)*n/200,p=u-floor(u),q=v-floor(v)
 const k=1+3*floor(u)+row*floor(v)
 if(tint){
   const c=tile.paper.array
   for(let l=0;l<3;l++){
     const m=k-1+l
     tint[l]=p+q<1?c[m]*(1-p-q)+c[m+3]*p+c[m+row]*q:
       c[m+row+3]*(p+q-1)+c[m+row]*(1-p)+c[m+3]*(1-q)
   }
 }
 return p+q<1?a[k]*(1-p-q)+a[k+3]*p+a[k+row]*q:
   a[k+row+3]*(p+q-1)+a[k+row]*(1-p)+a[k+3]*(1-q)
}
return {extra,height,ground,tiles,channel,seaward,treeSeedHeight,pasture,terrain,river,width,reach,n,random,ramp,effect}
}
