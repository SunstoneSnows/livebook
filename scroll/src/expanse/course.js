// Spatial intent, shared by touch, wheel, labels and the complete scroll.
// At a distance the valleys and rivers lead to times. Closer in, an
// individual roof or a person can hold the gaze across a whole pinch.
window.ShanCourse=(()=>{
 'use strict'
 const {log,min,max,hypot,atan2,sin,cos,abs,exp}=Math
 const sat=v=>max(0,min(1,v))
 const ease=t=>{const a=sat(t);return a*a*(3-2*a)}
 const mix=(a,b,t)=>a+(b-a)*t
 const {scroll,eras,spots,lookup,pose,at}=ShanPlaces
 const keys=['beginning','bronzeAge','han','jin','tang','song','yuan','ming','today']
 const bearings=[
   [-1455,23,197,-.17,.027],[-1058,42,222,-.096,-.044],
   [-710,6,255,.05,.017],[-399,-14,222,-.245,-.074],
   [30,52,217,-.063,.01],[410,12,196,.018,-.014],
   [830,36,215,.18,.027],[1170,11,168,.167,-.038],
   [scroll.bridge,-47,231,-.085,.026]
 ]
 const pair={
   fair:'beiping',curtain:'wings',wings:'shadow',shadow:'wings',
   border:'innRain',sandRoad:'road',longRiver:'moonPass',moonPass:'longRiver',
   beiping:'gusu',hutong:'guLane',locust:'commute',morning:'westLotus',
   gusu:'arch',guLane:'market',guBridge:'bank',
   ya:'bowl',yaLook:'bowl',
   zhao:'arch',zhaoDeck:'market',zhaoArch:'barge',
   steppe:'spring',herd:'field',windGrass:'cold',sky:'fast',observer:'sky',fast:'sky',feed:'fast',loopRim:'feed',
   skiff:'tarn',tarn:'skiff',kuimen:'skiff',baidi:'kuimen',balcony:'skiff',
   lanterns:'he',salon:'player',luteSeat:'player',hostSeat:'poet',
   cold:'snowfall',fisher:'fire',snowfall:'cold',fire:'fisher',
   nightBell:'guest',guest:'ripple',ripple:'guest',pine:'player',qinRock:'pine',boPlayer:'ziListener',ziListener:'boPlayer',attendant:'pineGreen',playBoya:'playQin',pineGreen:'pineRed',pineRed:'pineGreen',
   player:'poet',poet:'player',autumn:'nightBell',moon:'autumn',moonSkiff:'moonRoom',moonRoom:'moonSkiff',
   playQin:'playPipa',playPipa:'playQin',cliff:'ripple',peach:'redBoat',studio:'guest',redBoat:'peach',redBank:'cliff',
   nets:'wharf',wharf:'nets',reedPath:'reedIsle',reedIsle:'reedPath',reeds:'lotus',warmRiver:'spring',fu:'jade',fuFish:'fish',fuBoat:'fuWindow',fuWindow:'fuBoat',fuHut:'fuBoat',jade:'fu',jadeBridge:'arch',jadeWalk:'market',rail:'arch',switchback:'train',turnout:'rail',
   marshFlute:'hearth',boneFlute:'bowl',orchid:'spring',cupBend:'orchid',qinMarket:'market',grainMeasure:'metal',baini:'commute',fruitRoad:'baini',
   capes:'lotus',foam:'stars',stars:'foam',compass:'caravan',desert:'lotus',caravan:'lotusSong',lotus:'desert',lotusSong:'caravan',fish:'caravan',
   bowl:'peach',railUnder:'arch',train:'barge',railWalk:'bank',
   chime:'hearth',metal:'flame',hearth:'chime',flame:'metal',pots:'chime',
   innRain:'caravan',road:'desert',farewell:'send',inn:'spring',horse:'caravan',arch:'he',wayfarer:'caravan',city:'gate',lane:'table',bazaar:'ferry',market:'gate',gate:'market',he:'arch',
   westLake:'snowfall',westBoat:'westBoat',westCup:'westCup',westLotus:'lotus',westDyke:'chaoBank',chao:'arch',chaoBank:'market',bank:'ferry',barge:'watch',watch:'barge',wake:'barge',spring:'inn',wine:'table',table:'wine',field:'lotus',
   send:'ferry',ferry:'send'
 }
 // On an upright sheet keep the full time axis below an eye-level view.
 // Its focus is shared by the river, the name and the pinch target.
 const turn=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t
 // Loosely aligned perspectives within each era. Across the mountains and
 // down to the water the visitor may encounter a different region, social
 // world, or time of day. The river is a composition, not a scale map.
 const windows=ShanTime.windows
 // A narrower view can stand farther back, never in a different place.
 function scene(index,bank=1){
   const [id,title,by]=windows[index][bank]
   return {index,bank,site:lookup[id],title,by,echo:false}
 }
 function bankAt(p,y,old){
   const tall=p.incline>.43
   const near=tall?.688:.638,far=tall?.628:.471
   const pad=tall?.008:.014
   if(y<far+(old===0?pad:-pad))return 0
   if(y>near+(old===2?-pad:pad))return 2
   return 1
 }
 function point(p,index,bank=1,echo=false){
   p.inEcho=echo
   p.bank=bank;p.period=index;p.traceEra=true
 }
 function leafPoint(p,u,v){
   const m=p.glimpse
   if(!m||m.opacity<.57)return false
   const dx=(u-m.x)/.224,dy=(v-.232)/.175
   return dx*dx+dy*dy<1
 }
 // Carry the phase of the water, moon or held object through the join.
 // Otherwise moonlight or rain would appear one frame after the zoom.
 function conditions(eye,from,to,t){
   for(const k of ['seat','wet','rise','chill','clearStream','swell','cosmos','setting','overArch'])
     if(from[k]||to[k])eye[k]=mix(from[k]||0,to[k]||0,t)
   if(from.piece||to.piece)ShanHold.interpolate(eye,to,t,true,from)
   return eye
 }
 function approach(p,from,t){
   const target=p.goal
   return conditions({x:mix(from.x,target.x,t),z:mix(from.z,target.z,t),
     yaw:turn(from.yaw,target.yaw,t),pitch:mix(from.pitch,target.pitch,t),
     span:exp(mix(log(from.span),log(target.span),t))},from,target,t)
 }
 // The cloud bank above a landscape-format handscroll contains a second
 // perspective. It is a living view into this world with its own camera.
 // Dwell briefly before bringing up a new village during rapid travel.
 function trace(p,world,now,dpr,elapsed,reduce,arrive){
   const from=p.flight?.fromLife
   const lead=from||p.peeling?.life
   const seek=p.entire&&!p.flight?(p.traceEra?p.period:null):null
   const bank=p.bank??1
   const echo=!!(p.inEcho&&ShanResonance.find(p.weft,seek))
   let m=p.glimpse
   if(!lead&&(!p.entire||p.flight)){p.glimpse=null;return}
   if(!m&&seek==null)return
   if(!m)m=p.glimpse={opacity:0,last:now,index:null}
   const step=reduce?1:1-exp(-min(.1,(now-m.last)/1000)*8.45)
   m.last=now
   if(m.seek!==seek||m.seekBank!==bank||m.seekEcho!==echo){
     m.seekEcho=echo
     m.seek=seek;m.seekBank=bank;m.since=now
   }
   if(seek!=null&&(reduce||now-m.since>(seek===m.index?254:119))&&(seek!==m.index||bank!==m.bank||echo!==m.echo)){
     const sight=echo?{...ShanResonance.find(p.weft,seek),bank}:scene(seek,bank)
     const site=sight.site,to=echo&&arrive?arrive(sight,p).eye:pose(site.view)
     to.span*=site.id==='arch'?1.095:1.027
     if(!reduce&&m.eye&&m.opacity>.09)m.pan={from:m.eye,to,t:now}
     else {m.eye=to;m.pan=null}
     Object.assign(m,sight)
     m.drawn=-Infinity
     const dest=min(.755,max(.245,.5+(eras[m.index][0]-scroll.center)/scroll.width))
     if(!m.pan)m.x=dest
     m.dest=dest
   }
   if(!m.eye)return
   const t=from?ease((now-p.flight.start)/p.flight.duration):p.peeling?.progress||0
   if(!lead){
     m.opacity=mix(m.opacity,seek==null?0:1,step)
     m.x=mix(m.x,m.dest,step)
     if(m.opacity<.004&&seek==null){p.glimpse=null;return}
   }
   if(lead){
     m.pan=null;m.eye=from?approach(p,from,t):{...p.at}
   }else if(m.pan){
     const {from,to,t}=m.pan
     const j=ease((now-t)/964)
     const height=min(332,hypot(to.x-from.x,to.z-from.z)*.58)
     const move=ease((j-.16)/.68)
     m.eye={x:mix(from.x,to.x,move),z:mix(from.z,to.z,move),yaw:turn(from.yaw,to.yaw,j),
       pitch:mix(from.pitch,to.pitch,j),span:mix(from.span,to.span,j)+sin(3.141593*j)**2*height}
     conditions(m.eye,from,to,j)
     if(j===1)m.pan=null
   }
   m.progress=t
   if(lead||m.pan||now-m.drawn>83){
     const width=min(1024,p.width),height=Math.round(width*p.height/p.width)
     const view=world.pose(m.eye,0,width,height,dpr*width/p.width)
     world.render(elapsed,0,view,{ridge:true,force:true,hush:0})
     m.drawn=now
   }
 }
 function portrait(p){
   if(!p.period&&p.period!==0)p.period=4
   return p.inEcho&&ShanResonance.find(p.weft,p.period)?.site||scene(p.period,p.bank??1).site
 }
 function foldedGaze(p,world,now,dpr,elapsed,reduce,arrive){
   if(!p.traceEra&&!p.peeling&&!p.flight?.fromRidge&&!p.flight?.fromLife){
     p.glimpse=p.panTo=p.ridgeAt=null
     return 0
   }
   if(p.width/p.height>=.936){
     p.panTo=null;p.ridgeAt=null
     trace(p,world,now,dpr,elapsed,reduce,arrive)
     return 0
   }
   p.glimpse=null
   const open=p.peeling
   const approachFrame=p.flight?.fromRidge||open
   const amount=ease((.936-p.width/p.height)/.24)*(approachFrame?1:ease((p.at.span-2170)/1295))
   if(!amount){p.panTo=null;p.ridgeAt=null;return 0}
   const site=portrait(p)
   const sight=p.entire&&p.inEcho&&ShanResonance.find(p.weft,p.period)||null
   const width=Math.min(737,p.width),height=Math.round(width*p.height/p.width)
   const arriving=open?open.progress:p.flight?.fromRidge?ease((now-p.flight.start)/p.flight.duration):0
   if(site!==p.gaze||!p.ridgeAt||sight!==p.gazeMark&&!approachFrame){
     const to=sight&&arrive?arrive(sight,p).eye:pose(site.view)
     p.gazeMark=sight
     to.span=Math.min(119,to.span*1.3)
     const from=p.ridgeAt
     p.gaze=site;p.ridgeAt=to
     p.panTo=!reduce&&from?{from,to,start:now}:null
     p.lastVisit=-Infinity
   }
   if(open)p.ridgeAt={...p.at}
   else if(approachFrame){
     p.ridgeAt=approach(p,approachFrame,arriving)
   }else if(p.panTo){
     const {from,to,start}=p.panTo
     const f=ease((now-start)/690)
     const {x,yaw,z,pitch,span}=from
     p.ridgeAt={x:mix(x,to.x,f),z:mix(z,to.z,f),yaw:turn(yaw,to.yaw,f),pitch:mix(pitch,to.pitch,f),
       span:mix(span,to.span,f)+Math.sin(Math.PI*f)*Math.min(241,hypot(x-to.x,z-to.z)*.38)}
     conditions(p.ridgeAt,from,to,f)
     if(f===1)p.panTo=null
   }
   if(p.lastW!==width||p.lastH!==height||now-p.lastVisit>(p.panTo||approachFrame?0:108)){
     const view=world.pose(p.ridgeAt,0,width,height,dpr*width/p.width,0,.549+.451*arriving)
     world.render(elapsed,0,view,{ridge:true,force:true,hush:0})
     p.lastVisit=now;p.lastW=width;p.lastH=height
   }
   return amount
 }
 const localName=ShanTime.area
 // These are destinations visible at the scale of an era. When the
 // ridge or river continues out of frame, leave one inscription on its
 // bearing. Labels use the same eye and travel in both directions.
 const horizons=spots.filter(s=>s.limit>=260)
 // A picture may date from a different time than the story it depicts.
 // Do not let the nearest city silently supply either of these dates.
 function inPeriod(spot,eye){
   if(eye.span<84)return true
   const d=hypot(spot.pin[0]-eye.x,spot.pin[2]-eye.z)
   if(d<54)return true
   return ShanTime.sameEra(spot,eras.indexOf(at(eye.x)))
 }
 function edges(p,world,shown,taken,width,height){
   const {x,z,yaw,span}=p.at,places=[]
   const enabled=shown&&!p.reading&&span>=95&&span<353&&width>=275&&height>335
   if(enabled){
     const here=at(x),c=cos(yaw),s=sin(yaw)
     for(const a of horizons){
       if(!ShanTime.sameEra(a,eras.indexOf(here))||p.stamp===a.id||taken.some(t=>t.button.dataset.shan==='spot:'+a.id))continue
       const dx=a.pin[0]-x,dz=a.pin[2]-z
       const screen=world.project(...a.pin)
       const visible=screen.visible&&screen.u>.045&&screen.u<.955&&screen.v>.14&&screen.v<.88
       if(visible||hypot(dx,dz)<33)continue
       const u=(dx*c-dz*s)*height/width,v=(dx*s+dz*c)*.84
       // A narrow window magnifies lateral screen distance. Keep the area
       // south of the city discoverable even with both side edges occupied.
       const cross=abs(dx*s+dz*c)>65&&abs(dx*s+dz*c)>.76*abs(dx*c-dz*s)
       const east=!cross&&abs(u)>abs(v)
       const edge=east?(u<0?'west':'east'):(v<0?'north':'south')
       const dist=hypot(dx,dz)
       const x1=east?(u<0?21:width-21):width*min(.7,max(.3,.5+u/max(1,abs(v))*.36))
       const y1=east?height*min(.70,max(.345,.51+v/max(1,abs(u))*.385)):(v<0?99:height-56)
       if(!east&&height<494&&v<0||taken.some(t=>abs(t.X-x1)<(east?43:92)&&
         t.Y+8>y1-(east?62:30)&&t.Y-t.h<y1+(east?54:22)))continue
       places.push({edge,x1,y1,spot:a,cost:dist+(!east&&v<0?45:0)-(cross?178:0)})
     }
   }
   const slots=new Set()
   let i=0
   for(const {spot,x1,y1,edge} of places.sort((a,b)=>a.cost-b.cost)){
     if(i===p.edges.length||slots.has(edge))continue
     const b=p.edges[i++]
     slots.add(edge)
     if(b.dataset.edge!==edge||b.dataset.shan!=='spot:'+spot.id){
       b.dataset.edge=edge;b.dataset.shan='spot:'+spot.id
       b.textContent=spot.name
       b.setAttribute('aria-label',ShanTime.epoch(spot)+' · 去'+spot.name)
     }
     b.style.left=x1.toFixed(1)+'px';b.style.top=y1.toFixed(1)+'px';b.hidden=false
   }
   for(;i<p.edges.length;i++)p.edges[i].hidden=true
 }
 const titles=new Set(['he','guest','arch'])
 function era(i){return pose(bearings[i])}
 function eraId(id){return keys.indexOf(id)}
 function facing(p){
   if(p.ride?.id==='barge'&&p.ride.m<0)return lookup.wake
   return lookup[pair[p.stamp]||pair[p.chosen]||(at(p.at.x)===eras[5]?'he':'arch')]}
 // The eye covers most of the horizontal distance before individual
 // buildings become legible. Its offset from the destination falls faster
 // than the span of the lens. Reverse exactly the same track on departure.
 function approachShare(start,end,t){
   if(t<=0||t>=1||start===end)return t
   const k=1.56*log(min(start,end)/max(start,end))
   const portion=q=>Math.expm1(k*q)/Math.expm1(k)
   return start>end?portion(t):1-portion(1-t)
 }
 function width(w,h){return max(625,min(3650+scroll.extra+scroll.coast,scroll.width*h/w))}
 function whole(w,h){return pose([scroll.center,15,width(w,h)])}
 function frame(W,H){
   const f=sat((W/H-.53)/1.03)
   return {x:mix(21,131,f),z:mix(47,62,f),span:mix(276,378,f),yaw:mix(-.123,.009,f),pitch:mix(-.024,.031,f),seat:0}
 }
 function labelSize(p,rectW,span){
   return span<65?8:max(3,Math.ceil(rectW/(span<120?152:205)))
 }
 // One competition for all inscriptions, no compulsory order of works.
 // Preserve the closest sightline when two labels would touch. Keep these
 // annotations in world coordinates instead of displacing their endpoints.
 // A chosen line may deliberately make a building tiny. Keep its verse
 // and its sightline together until the visitor moves off that bearing.
 function atGlance(p,s){
   const gaze=s?.glances?.[p.choice?.key]
   if(!gaze||s.id!==p.choice.place)return false
   const {span,x,z,yaw,pitch}=p.at
   const turn=yaw-gaze[3]
   return hypot(x-gaze[0],z-gaze[1])<.08*span&&abs(span-gaze[2])<.09*span&&
     abs(atan2(sin(turn),cos(turn)))+abs(pitch-gaze[4])<.11
 }
 function layOut(p,world,s,intro,show,rectW,rectH){
   const {span,x,z}=p.at
   if(atGlance(p,s))show=false
   const list=[]
   const capacity=labelSize(p,rectW,span)
   // On an upright sheet the upper valley has space for one more
   // destination. Let it use that space only if all nearby labels fit.
   const tall=rectH>1.45*rectW&&rectH>730&&span>=144&&span<=340&&!intro
   const inReach=window.ShanChannel?.sites.includes(s?.id)&&span<=s.view[2]*1.08
   const small=rectW<490
   const candidates=(button,pin,length,priority)=>{
     const {visible,u,v}=world.project(...pin)
     if(!visible)return
     const X=u*rectW,Y=v*rectH
     const h=length*(small?16:19)+36
     if(X<21||X>rectW-22||Y<(.5*rectH<175?h-14:h)+((X>rectW-236||X<174)?55:8)||
       Y>rectH-(s?.works?.length?81:58)||s?.verse&&span<81&&X<138||intro&&X<143&&Y<365)return
     const remote=tall&&v<.4&&u>.14&&u<.86&&hypot(pin[0]-x,pin[2]-z)>span*.88
     list.push({X,Y,h,button,remote,cost:priority+hypot(u-.5,(v-.5)*.7)})
   }
   if(show){
     for(let j=0;j<spots.length;j++){
       const spot=spots[j]
       if(!inPeriod(spot,p.at)||inReach&&!ShanChannel.sites.includes(spot.id))continue
       const prominent=titles.has(spot.id)
       if(s?.verse&&span<13||span<7.6&&spot.limit>20||intro&&!prominent||ShanMotion.rides[spot.id]||span>=spot.limit||
          span<39&&spot.limit>200||span<28&&spot.limit>100||
          s===spot&&span<max(90,spot.view[2]*1.06)||
          span<42&&s?.paths?.some(([id])=>id===spot.id)||
          hypot(spot.pin[0]-x,spot.pin[2]-z)>max(span*1.35,28))continue
       candidates(p.labels[j],spot.pin,spot.name.length,prominent?-.23:.16)
     }
     if(!intro&&!inReach)ShanPlaces.worksInView.forEach((f,j)=>{
       if(!inPeriod(lookup[f.site],p.at))return
       if(span>f.range[0]&&span<f.range[1]&&hypot(f.pin[0]-x,f.pin[2]-z)<span*1.29)candidates(p.paintings[j],f.pin,(f.caption||DB[f.id].name).length,0)
     })
   }
   const taken=[]
   for(const c of list.sort((a,b)=>a.cost-b.cost)){
     if(taken.length>=capacity&&!c.remote)continue
     if(taken.some(t=>abs(t.X-c.X)<(small?47:56)&&c.Y>t.Y-t.h-16&&t.Y>c.Y-c.h-16))continue
     c.button.style.transform='translate3d('+c.X.toFixed(2)+'px,'+c.Y.toFixed(2)+'px,0)'
     taken.push(c)
     if(taken.length>=capacity&&(!tall||taken.some(t=>t.remote)))break
   }
   if(p.edges)edges(p,world,show&&!intro&&!inReach,taken,rectW,rectH)
   for(const b of p.inscriptions){
     const hide=!taken.some(t=>t.button===b)
     if(b.hidden!==hide)b.hidden=hide
   }
 }
 // Full-view ties are resolved in the local screen metric. A tall phone
 // must not make neighbouring eras compete for the same finger.
 function region(world,u){
   let distance=Infinity,closest=0
   for(let j=0;j<eras.length;j++){
     const x=world.project(eras[j][0],6,15).u,d=abs(u-x)
     if(d<distance){closest=j;distance=d}
   }
   return closest
 }
 // A date is a way into an era. When pointing into the landscape, the
 // same horizontal position can lead over a pass or down to the coast.
 // Derive both from the surface under the pointer, shared by taps and zoom.
 // Use the footprint of a settlement in the actual projection. At
 // a full arm's length several places can share a date, even a longitude.
 // Restrict a small target's catchment so open country stays open.
 function landmark(world,u,v){
   let best=null,cost=1
   for(const s of horizons){
     const [x,y,z]=s.pin,mark=world.project(x,y,z)
     if(!mark.visible)continue
     const reach=min(76,max(27,s.r))
     const lateral=world.project(x+reach,y,z)
     const near=world.project(x,y,z+reach)
     const rx=min(.115,max(.009,abs(lateral.u-mark.u)))
     const ry=min(.09,max(.011,abs(near.v-mark.v)*1.25))
     const distance=hypot((mark.u-u)/rx,(mark.v-v)/ry)
     if(distance<cost){cost=distance;best=s}
   }
   return best
 }
 function vista(world,u,v,place=landmark(world,u,v)){
   const i=place?ShanTime.period(place):region(world,u),to=era(i)
   if(place){
     const [x,,z]=place.pin
     if(hypot(x-to.x,z-to.z)>.42*to.span){
       to.x=x;to.z=z;to.span=min(252,max(141,place.r*3.23,place.view[2]*1.66))
       to.yaw*=.25;to.pitch*=.25
     }
     return {era:i,to,place}
   }
   const centre=world.project(to.x,0,to.z)
   const delta=v-centre.v
   const band=abs(world.project(to.x,0,to.z+112).v-centre.v)
   if(abs(delta)<band)return {era:i,to}
   const hit=world.pick(2*u-1,1-2*v)
   if(!hit||!Number.isFinite(hit.z)||hit.z< -324||hit.z>501)return {era:i,to}
   const t=ease((abs(delta)-band)/max(.009,band*.78))
   // An outlying field, mountain or sea can be visited on its own.
   // When the eye touches an actual settlement follow its centre.
   let nearest=null,best=Infinity
   for(const s of horizons){
     const [x,,z]=s.pin
     const d=hypot(x-hit.x,z-hit.z)
     if(d<best&&d<max(38,s.r*1.7)){nearest=s;best=d}
   }
   const x=nearest?.pin[0]??hit.x,z=nearest?.pin[2]??hit.z
   to.x=mix(to.x,x,t);to.z=mix(to.z,z,t)
   to.span=mix(to.span,nearest?max(134,nearest.r*3.5):217,t)
   to.yaw*=1-t;to.pitch*=1-t
   return {era:eras.indexOf(at(to.x)),to}
 }
 function destination(p,world,u,v){
   let best=null,score=Infinity
   const span=p.at.span,ratio=p.width/p.height
   const panelWidth=p.el.clientWidth
   const subject=new Set((lookup[p.stamp]?.paths||[]).map(a=>a[0]))
   for(let j=0;j<spots.length;j++){
     const s=spots[j]
     if(!inPeriod(s,p.at)||ShanMotion.rides[s.id]||span>s.limit||span<s.view[2]*1.085)continue
     const pin=world.project(...s.pin)
     if(!pin.visible)continue
     const labelled=!p.labels[j].hidden
     const focus=Math.min(.148,Math.max(.041,s.r*.35/span))
     const range=(labelled||subject.has(s.id)?1:.72)*focus
     const dx=(u-pin.u)*ratio,dy=v-pin.v
     const d=hypot(dx,dy)
     const byCaption=labelled&&v<pin.v&&abs(dx)<(panelWidth<650?17:24)*ratio/panelWidth&&
       -dy<((s.name.length*(panelWidth<650?17:20)+35)/p.el.clientHeight)
     const cost=byCaption?.001:d/range+(labelled?0:.063)
     if(cost>1||cost>=score)continue
     best=s;score=cost
   }
   return best
 }
 // The lens shortens its step as the next subject approaches. No snapping
 // or forced delay is used. A second gesture can still pass the subject.
 function anchorTo(p,world,aim,now,pick,dpr){
   const [u,v]=aim,from={...p.goal}
   world.pose(p.at,p.left,p.width,p.height,dpr)
   let subject=null
   if(p.incline>.75&&p.ridgeAt&&v<.477){
     const site=portrait(p)
     subject={to:pose(site.view),id:site.id}
   }else if(p.at.span>443&&abs(p.at.yaw)<.28){
     const i=region(world,u)
     const pos=world.project(eras[i][0],6,15)
     const site=landmark(world,u,v)
     if(site||pos.visible&&abs(u-pos.u)<.25&&v>.23&&v<.81){
       subject=vista(world,u,v,site)
     }
   }else{
     const s=destination(p,world,u,v)
     if(s)subject={to:pose(s.view),id:s.id}
   }
   // The deck and the river can project to adjacent pixels. Retain the
   // surface touched on the first motion, before the bridge fills the view.
   let landing=null,point=null
   if(from.span<305&&from.span>4.8&&abs(from.x-410)<96&&abs(from.z)<98){
     point=pick(p,u,v)
     const bridge=world.project(410,5.8,0)
     if(point&&abs(point.x-410)<12.8&&abs(point.z)<3.2&&point.y>2.45)landing='market'
     else if(point&&abs(point.x-410)<6.8&&point.z>-16&&point.z<31&&v>bridge.v+.027)landing='barge'
     else if(bridge.visible&&abs(bridge.u-u)*p.width/p.height<.114&&abs(v-bridge.v)<.068)landing='market'
     if(landing&&from.span>35)subject={to:pose(lookup.arch.view),id:'arch'}
   }
   return {from,u,v,time:now,subject,landing,point:subject?null:point||pick(p,u,v)}
 }
 function advance(p,world,k,aim,now,pick,dpr){
   const old=p.goal.span,next=old*k
   const dx=(aim[0]-(p.latch?.u??0))*p.el.clientWidth
   const dy=(aim[1]-(p.latch?.v??0))*p.el.clientHeight
   let a=p.latch
   const subject=a?.subject
   // Keep the chosen settlement under the same gesture as it expands.
   // The pointer is still at its position on the small scroll, while
   // the landmark itself has travelled towards the centre of the screen.
   const carrying=(subject?.place||subject?.holding)&&now-a.time<1050&&hypot(dx,dy)<31
   if(!carrying&&(!a||now-a.time>460||hypot(dx,dy)>31||subject?.era!=null&&old<=subject.to.span*.845)){
     a=p.latch=anchorTo(p,world,aim,now,pick,dpr)
   }
   if(carrying&&subject.place&&old<=subject.to.span*1.001){
     const site=subject.place
     a.from={...p.goal}
     a.subject={id:site.id,to:pose(site.view),holding:true}
   }
   a.time=now
   const v=p.goal
   if(a.landing&&next<=35){
     const to=pose(lookup[a.landing].view)
     if(a.landing==='barge'){
       // Hold this hull in the same local frame throughout the descent.
       // Do not drop the eye to water level before it touches the deck.
       if(!a.vessel)a.vessel=ShanMotion.riverSeat(p.elapsed||0)
       ShanMotion.attach(a.vessel,to,p.elapsed||0)
       v.rampDeck=ease((22-next)/13)
     }
     const source=a.from.span>35?pose(lookup.arch.view):a.from
     const r=ease(log(source.span/next)/max(.06,log(source.span/to.span)))
     const f=1-(1-r)**1.46
     v.x=mix(source.x,to.x,r);v.z=mix(source.z,to.z,f)
     v.yaw=turn(source.yaw,to.yaw,r);v.pitch=mix(source.pitch,to.pitch,r)
     v.overArch=a.landing==='market'?1:0
     if(r>.6)p.chosen=a.landing
     if(r===1){
       if(a.landing==='barge'){
         p.ride={...a.vessel,joining:true}
         v.deckY=to.deckY;v.onDeck=1;v.rampDeck=0
       }
       return to.span
     }
     return next
   }
   if(a.subject&&a.from.span>a.subject.to.span){
     const {from,subject:{to,id}}=a
     const left=sat((next-to.span)/(from.span-to.span))
     const t=1-left**1.49
     const r=ease(log(from.span/next)/max(.089,log(from.span/to.span)))
     v.x=mix(from.x,to.x,t);v.z=mix(from.z,to.z,t)
     v.yaw=from.yaw+atan2(sin(to.yaw-from.yaw),cos(to.yaw-from.yaw))*r
     v.pitch=mix(from.pitch,to.pitch,r)
     v.seat=mix(from.seat||0,to.seat||0,r)
     if(id&&r>.81)p.chosen=id
     if(a.subject.holding&&next<=to.span){
       // Let a further movement choose a detail from the new view.
       p.latch=null
       return to.span
     }
     if(!id&&next<=to.span&&old>to.span)return to.span
   }else if(a.point){
     const t=1-k**1.29
     const bound=(q,u)=>u+max(-old,min(old,q-u))*t
     v.x=bound(a.point.x,v.x);v.z=bound(a.point.z,v.z)
   }
   return next
 }
 return {approachShare,width,whole,frame,localName,eraId,era,portrait,foldedGaze,leafPoint,scene,bankAt,point,windows,facing,titles,region,vista,destination,advance,atGlance,layOut}
})()
