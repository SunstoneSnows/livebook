'use strict'
window.River=(()=>{
 let modules,atelier,audio
 const {exp,log,hypot,abs,max,min,cos,PI}=Math
 const ease=u=>(1-cos(PI*u))/2
 function prepare(){
   if(!modules)modules=Promise.all(['brush','timber','wings','junks','market','frontier','zhou','banks','silk','water'].map(name=>new Promise((ok,no)=>{
     const s=make('script');s.src='tide/'+name+'.js';s.onload=ok;s.onerror=()=>no(Error(s.src))
     document.head.append(s)
   }))).then(()=>{
     const art=make('canvas','river-art')
     art.setAttribute('aria-label','历史长卷。拖动移卷，滚轮或双指缩放，点画中事物细看。')
     const atlas=JiangBanks()
     atelier={art,atlas,paper:JiangWater(art,atlas)}
   })
   return modules
 }
 function mount(host,state={}){
   const area=make('section','jiang')
   area.setAttribute('aria-label','人文世界 · 江上长卷')
   host.append(area)
   let view,disposed=false
   prepare().then(()=>{if(!disposed)view=run(area,state,atelier)}).catch(e=>{
     console.error(e)
     area.innerHTML='<button class="reopen" onclick="location.reload()">重新展卷</button>'
   })
   return {snapshot:()=>view?.snapshot()||state,back:()=>view?.back(),destroy(){disposed=true;view?.destroy();area.remove()}}
 }
 const verses={
   jianjia:'蒹葭苍苍｜白露为霜｜所谓伊人｜在水一方',
   boya:'巍巍乎若太山｜汤汤乎若流水',sea:'东临碣石｜以观沧海｜水何澹澹｜山岛竦峙',
   jiangnan:'江南可采莲｜莲叶何田田｜鱼戏莲叶间',tao:'忽逢桃花林｜夹岸数百步｜中无杂树｜芳草鲜美｜落英缤纷',
   farm:'暧暧远人村｜依依墟里烟｜狗吠深巷中｜鸡鸣桑树颠',letter:'风烟俱净｜天山共色｜从流飘荡｜任意东西',
   pipa:'浔阳江头夜送客｜枫叶荻花秋瑟瑟｜主人下马客在船｜举酒欲饮无管弦',
   tower:'故人西辞黄鹤楼｜烟花三月下扬州｜孤帆远影碧空尽｜唯见长江天际流',
   bamboo:'独坐幽篁里｜弹琴复长啸｜深林人不知｜明月来相照',
   moon:'春江潮水连海平｜海上明月共潮生｜滟滟随波千万里｜何处春江无月明',
   west:'渭城朝雨浥轻尘｜客舍青青柳色新｜劝君更尽一杯酒｜西出阳关无故人',
   red:'清风徐来｜水波不兴｜举酒属客｜诵明月之诗｜歌窈窕之章',
   niannu:'大江东去｜浪淘尽｜千古风流人物',fall:'枯藤老树昏鸦｜小桥流水人家｜古道西风瘦马｜夕阳西下｜断肠人在天涯',
   snow:'长堤一痕｜湖心亭一点｜与余舟一芥｜舟中人两三粒而已',
   nut:'中轩敞者为舱｜箬篷覆之'
 }
 const short=['先秦','秦汉','魏晋南北朝','隋唐','两宋','元','明清']
 const records=['战国早期　随州','西汉　河西','东晋　武陵','唐　江上','北宋　汴京','元　富春江','明　西湖']
 const headings=['钟鼓','出关','桃源','人文世界','虹桥','富春山居','湖心亭']
 const histories={
   bells:'战国早期，六十五件钟，八组，三层。两千多年后，钟身上的铭文还留着当时的音名。',
   canal:'隋代，运河以洛阳为中心，北抵涿郡，南至余杭。数百年后，南来的粮船驶进了北宋东京。',
   post:'马匹、食宿、文书，沿途的驿站把大都和远方连在一起。',
   south:'北人南迁，和当地人一道开垦土地，兴修水利。江南的稻田渐渐多了起来。',
   silk:'公元前一三八年，张骞从长安出发。等他带着西域的消息回来，已是十二年后。'
 }
 const loans={bells:'礼乐',silk:'出关',tao:'桃源',tower:'黄鹤楼',qingming:'虹桥',lake:'湖心亭',bower:'隔水听弦',banquet:'夜宴',canal:'漕运',red:'泛舟赤壁',chibi:'孤鹤横江',xunyang:'浔阳送别',tingqin:'松下听琴',nut:'核舟',boya:'知音'}
 const echoes={
   pipa:['xunyang','明人画唐夜'],xunyang:['pipa','唐人写下的江夜'],
   fuchun:['letter','南朝人眼中的富春江'],letter:['fuchun','元人的富春江'],
   canal:['qingming','北宋的汴河'],qingming:['canal','隋唐的运河'],
   tower:['canal','扬州与大运河'],silk:['west','唐诗里的阳关'],west:['silk','汉使西行'],
   snow:['fuchun','元人笔下的江水'],boya:['tingqin','宋画中的听者'],tingqin:['boya','伯牙与子期'],
   bamboo:['boya','另一处琴声'],red:['nut','明人刻下的赤壁'],nut:['chibi','宋人画赤壁'],chibi:['nut','明人刻赤壁'],
   sea:['red','苏轼追忆曹操'],fall:['farm','东晋的归人'],farm:['fall','元曲里的旅人'],jiangnan:['south','六朝的江南'],
   south:['jiangnan','汉乐府里的江南'],banquet:['pipa','唐诗里的六幺'],moon:['red','苏轼的江月'],qianli:['fuchun','移步元代山水']
 }
 // A work can leave an inscription on the lower silk at the scale of the entire
 // scroll. Dates describe the individual witness, rather than a reconstructed event.
 const pairs=[
   [['pipa','唐・白居易','琵琶行'],['xunyang','明・传仇英','浔阳送别图']],
   [['letter','南朝梁・吴均','与朱元思书'],['fuchun','元・黄公望','富春山居图']],
   [['canal','隋唐・南北水运','大运河'],['qingming','北宋・张择端','清明上河图']],
   [['red','北宋・苏轼','赤壁赋'],['nut','明・魏学洢','核舟记']],
   [['boya','战国末・吕氏春秋','伯牙鼓琴'],['tingqin','北宋・传赵佶','听琴图']],
   [['silk','西汉・西域','张骞出使'],['west','唐・王维','送元二使安西']],
   [['farm','东晋・陶渊明','归园田居'],['fall','元・马致远','天净沙・秋思']],
   [['jiangnan','汉乐府','江南'],['south','三国至南朝','江南的开发']]
 ]
 const closeBy={pipa:['bower','入江夜'],snow:['lake','舟中看雪'],boya:['qin','抚琴'],west:['sun','听琴歌'],bamboo:['qin','试七弦'],tingqin:['qin','抚琴'],red:['chibi','后赋入画'],tao:['farm','归园田居'],tower:['pipa','浔阳送客'],banquet:['lute','听琵琶'],xunyang:['bower','两船之间']}
 function run(area,state,{art,atlas,paper}){
   const ctl=new AbortController(),on=(node,name,fn,opt)=>track(ctl,node,name,fn,opt)
   const ww=()=>area.clientWidth,hh=()=>area.clientHeight
   const narrow=()=>ww()/hh()<.94
   const base=()=>hh()/1000,fit=()=>ww()/13200/base()
   const start=()=>narrow()?max(.56,ww()/hh()*.88):.96
   const nearby=(i)=>({x:atlas.origin[i]+(narrow()&&i===3?131:0),y:500,z:start()})
   const cam=state.cam?{...state.cam}:{...nearby(state.era??3)}
   const target={...cam},fingers=new Map(),ink=new Float32Array(20).fill(-20)
   const position=()=>({...cam})
   const current=()=>atlas.origin.reduce((a,x,i)=>abs(cam.x-x)<abs(cam.x-atlas.origin[a])?i:a,0)
   const nearest=id=>{
     const x=atlas.origin[DB[id].era]
     return points.filter(p=>p.id===id).sort((a,b)=>abs(a.x-x)-abs(b.x-x))[0]
   }
   const unit=()=>base()*cam.z
   const sx=x=>(x-cam.x)*unit()+ww()/2,sy=y=>(y-cam.y)*unit()+hh()/2
   const toSheet=(x,y)=>[cam.x+(x-ww()/2)/unit(),cam.y+(y-hh()/2)/unit()]
   let t=state.t??0,points=[],backdrop,selection,trail=state.trail||[],marks=false,move,frame,hover,gesture,held=false,skate
   let prev=performance.now(),aimX=0,aimY=0,mx=0,my=0,hintTimer,delay,splash=0,dirty=true
   const title=make('div','jiang-sign hud','<h1>人文世界</h1><div class="jiang-inscription"><b></b><span></span></div>')
   const dates=make('nav','jiang-dates hud')
   dates.setAttribute('aria-label','历史沿革')
   const dateBtns=AGES.map((m,i)=>{
     const a=make('button','',short[i])
     const small=make('small')
     small.textContent=m.date.replace(/ /g,'');a.append(small)
     a.setAttribute('aria-label',m.name+'，'+m.date)
     a.onclick=()=>travel(nearby(i))
     dates.append(a);return a
   })
   const margin=make('div','jiang-margin hud')
   let lastWork=state.lastWork,exposed
   const hint=make('div','jiang-hint hud','横拖移卷　'+(matchMedia('(pointer:coarse)').matches?'双指远近':'滚轮远近')+'　轻点舟楼')
   const label=make('div','jiang-label hud')
   const names=make('div','jiang-names hud')
   const tools=make('nav','jiang-tools hud',
     '<button class="entire" title="展全卷（0）">'+icon('atlas',19)+'<span>全卷</span></button>'+
     '<button class="ear"></button><button class="discover" aria-label="显示画中去处" title="画中去处（M）">'+icon('eye',20)+'</button>'+
     '<button class="seal-index" aria-label="卷目">卷目</button>')
   const focus=make('section','jiang-focus'),index=make('section','jiang-menu')
   focus.hidden=index.hidden=true
   area.append(art,dates,margin,title,hint,label,names,tools,focus,index)
   const q=s=>area.querySelector(s)
   const ear=q('.ear'),entire=q('.entire'),discover=q('.discover')
   function updateEar(){
     ear.innerHTML=icon(silent?'muted':'sound',21)
     ear.title=silent?'听江声':'静音';ear.setAttribute('aria-label',ear.title)
   }
   updateEar()
   function sonic(){
     silent=!silent
     if(!silent&&!audio){
       const ac=new AudioContext(),gain=ac.createGain()
       gain.gain.value=0;gain.connect(ac.destination)
       audio={ac,gain,field:CrossingSound(ac,gain)}
     }
     if(audio&&!silent)audio.ac.resume()
     ambient?.update();updateEar();dirty=true
   }
   function hush(){if(audio){audio.field.stop();audio.gain.gain.setTargetAtTime(0,audio.ac.currentTime,.09)}}
   let songOn=false
   function hear(i){
     if(!audio){if(!silent){silent=true;sonic()}else return}
     const play=!silent&&!document.hidden&&!Listening.isPlaying()&&!area.closest('[inert]')
     if(play!==songOn){
       songOn=play
       if(!play)hush()
       else audio.gain.gain.setTargetAtTime(.21,audio.ac.currentTime,.2)
     }
     if(play)audio.field.pose(i,clamp(cam.z*1.58,.15,3.2),clamp((atlas.origin[i]-cam.x)/650,-1,1))
   }
   function hideHint(){hint.classList.add('gone');dirty=true}
   if(state.cam||state.era!=null)hideHint()
   else hintTimer=setTimeout(hideHint,8200)
   function bound(v){
      v.z=clamp(v.z,fit(),4.7)
      const room=max(0,6760-ww()/(2*base()*v.z))
      v.x=clamp(v.x,-min(room,5670),min(room,5670))
      const drift=clamp((v.z-.64)/.89,0,1)
      v.y=clamp(v.y,504-349*drift,542+218*drift)
      return v
   }
   function stop(){
     move=skate=null;Object.assign(target,cam);dirty=true;hideHint();tip()
   }
   function arrive(v){
     const goal=bound({...v})
     if(reduce){Object.assign(cam,goal);Object.assign(target,goal);return}
     const delta=abs(cam.x-goal.x)
     const valley=delta>1500?max(fit(),min(cam.z,goal.z,ww()/base()/(delta*1.4))):0
     move={from:position(),to:goal,at:performance.now(),ms:delta>1500?1720:980,valley}
   }
   function travel(v){stop();hideFocus();hideIndex();toggleNames(false);arrive(v)}
   function far(){
     if(cam.z<fit()*1.4){travel(backdrop||nearby(current()));return}
     backdrop=position();travel({x:0,z:fit(),y:525})
   }
   function zoom(amount,x,y){
     if(move||skate)stop()
     const z=target.z
     target.z=clamp(z*amount,fit(),4.7)
     target.x+=(x-ww()/2)*(1/z-1/target.z)/base()
     target.y+=(y-hh()/2)*(1/z-1/target.z)/base()
     bound(target);dirty=true;tip();hideHint()
   }
   function center(p){
     const z=narrow()?clamp(ww()/base()/(p.w*1.17),.76,1.67):clamp(505/max(p.h,p.w,155),1.46,2.8)
     return {x:p.x-(narrow()?0:.172)*ww()/(base()*z),y:p.y-(narrow()?203:50)/z,z}
   }
   function toggleNames(flag){
     marks=flag;discover.setAttribute('aria-pressed',String(marks))
     discover.setAttribute('aria-label',marks?'收起画中去处':'显示画中去处')
     names.replaceChildren();tip();dirty=true
   }
   function tip(point){
     hover=point;label.hidden=!point
     if(point)label.textContent=loans[point.id]||DB[point.id].name
     art.style.cursor=point&&point.id?'pointer':'grab'
   }
   function pointing(x,y){
     let best=Infinity,result
     if(cam.z<.48)return
     for(const p of points){
       const dx=abs(x-sx(p.x))/max(19,p.w*unit()*.5),dy=abs(y-sy(p.y))/max(20,p.h*unit()*.56)
       if(dx<=1&&dy<=1&&dx+dy<best){best=dx+dy;result=p}
     }
     return result
   }
   function colophon(all){
     margin.hidden=!all||!lastWork
     if(margin.hidden)return
     if(exposed!==lastWork){
       exposed=lastWork; margin.replaceChildren()
       const pair=pairs.find(set=>set.some(entry=>entry[0]===exposed))
       if(!pair)return
       for(const [id,name,what] of pair){
         const b=make('button','', '<span>'+name+'</span><strong>'+what+'</strong>')
         b.dataset.echo=id
         b.onclick=()=>choose(id,null,true)
         margin.append(b)
       }
     }
     for(const b of margin.children){
        b.style.left=sx(atlas.origin[DB[b.dataset.echo].era])+'px'
        b.style.top=clamp(sy(2030),hh()*.62,hh()*.696)+'px'
     }
   }
   function lay(i){
     const far=cam.z<.48
     dates.classList.toggle('measured',ww()>850&&cam.z<fit()*1.2)
     area.classList.toggle('wide',far)
     dates.inert=!far
     const all=cam.z<fit()*1.4
     colophon(all)
     if(title.dataset.era!==String(i)){
        title.dataset.era=i
        title.querySelector('b').textContent=short[i]
        title.querySelector('span').textContent=records[i].replace('　','・')
        title.querySelector('h1').textContent=headings[i]
     }
     if(entire.dataset.far!==String(all)){
       entire.dataset.far=all;entire.querySelector('span').textContent=all?'归处':'全卷'
       entire.title=(all?'回到原处':'展全卷')+'（0）'
     }
     title.style.opacity=clamp((1.43-cam.z)*3,0,1)*clamp((896-abs(cam.x-atlas.origin[i]))/346,0,1)
     dates.hidden=!far
     if(far)for(const [i,a] of dateBtns.entries()){
       a.style.left=sx(atlas.origin[i])+'px';a.style.top=clamp(sy(-145),min(211,hh()*.41),hh()*.39)+'px'
       a.hidden=sx(atlas.origin[i])<16||sx(atlas.origin[i])>ww()-16
     }
     if(hover&&!marks){
       const p=points.find(p=>p.id===hover.id&&p.kind===hover.kind&&abs(p.y-hover.y)<20)||hover
       label.style.left=clamp(sx(p.x),64,ww()-64)+'px'
       label.style.top=clamp(sy(p.y)-p.h*unit()*.53-12,54,hh()-61)+'px'
     }
     const used=new Set(),places=[]
     if(marks&&!far)for(const p of points){
       const x=sx(p.x),y=sy(p.y)-min(56,p.h*unit()*.38)
       if(x<20||x>ww()-20||y<42||y>hh()-95||used.has(p.id))continue
       used.add(p.id)
       let el=names.querySelector('[data-sight="'+p.id+'"]')
       if(!el){
         el=make('button','',loans[p.id]||DB[p.id].name)
         el.dataset.sight=p.id;el.onclick=()=>choose(p.id,el.sight);names.append(el)
       }
       el.sight=p
       let ty=y,tx=clamp(x,61,ww()-61)
       while(places.some(a=>abs(a[0]-tx)<119&&abs(a[1]-ty)<39))ty-=41
       ty=max(34,ty)
       places.push([tx,ty]);el.style.left=tx+'px';el.style.top=ty+'px'
     }
     for(const e of [...names.children])if(!used.has(e.dataset.sight))e.remove()
   }
   function draw(now){
     frame=requestAnimationFrame(draw)
     if(document.hidden||area.closest('[inert]')){hear(current());return}
     if(reduce&&!dirty&&!move&&!skate){hear(current());return}
     if(!move&&!dirty&&!fingers.size&&!skate&&now-prev<31)return
     const dt=clamp((now-prev)/1000,0,.064);prev=now
     if(!reduce)t+=dt
     dirty=false
     if(move){
       const {from,to,at,ms,valley}=move,a=clamp((now-at)/ms,0,1),f=ease(a)
       cam.x=lerp(from.x,to.x,f);cam.y=lerp(from.y,to.y,f)
       cam.z=valley?exp(lerp(log(a<.5?from.z:valley),log(a<.5?valley:to.z),ease(a<.5?a*2:a*2-1))):exp(lerp(log(from.z),log(to.z),f))
       if(a>=1){Object.assign(target,to);move=null}
     }else if(skate){
       cam.x+=skate.x*dt;cam.y+=skate.y*dt
       skate.x*=exp(-dt*5.4);skate.y*=exp(-dt*5.4)
       if(hypot(skate.x,skate.y)<.75)skate=null
       Object.assign(target,bound(cam))
     }else for(const k of ['x','y','z']){
        const dx=target[k]-cam[k]
        if(abs(dx)<.0001||reduce)cam[k]=target[k]
        else {cam[k]+=dx*(1-exp(-dt*14));dirty=true}
     }
     if(!reduce){
       mx+=(aimX-mx)*(1-exp(-dt*4.5));my+=(aimY-my)*(1-exp(-dt*4.5))
       if(abs(mx-aimX)<.08)mx=aimX
       if(abs(my-aimY)<.08)my=aimY
     }
     points=paper.render({...cam,s:unit(),ox:mx,oy:my},t,ink)
     const i=current()
     lay(i);hear(i)
   }

   let painting
   function dismiss(){
     clearTimeout(delay);painting?.destroy();painting=null;selection=null
     focus.hidden=true;focus.replaceChildren();area.classList.remove('contemplating');tools.inert=false
   }
   function hideFocus(){trail=[];dismiss()}
   function hideIndex(){index.hidden=true;area.classList.remove('show-index');tools.inert=false}
   function returnHere(){
     if(!index.hidden){hideIndex();return true}
     if(selection||trail.length){
       const last=trail.pop()
       dismiss();stop()
       if(last){arrive(last.cam);if(last.id)showPiece(last.id,last.paint)}
       return true
     }
     if(marks){toggleNames(false);return true}
     return false
   }
   function remember(){
     return {id:selection,cam:position(),paint:painting?.snapshot?.()}
   }
   function choose(id,point,across=false){
     if(!DB[id])return
     if(['境','器','音'].includes(DB[id].kind))return openWork(id)
     trail.push(remember())
     stop();hideIndex();dismiss();toggleNames(false)
     const here=point||nearest(id)||{...nearby(DB[id].era),w:285,h:225}
     const next=center(here)
     if(across&&abs(cam.x-next.x)>1180){
       arrive(next)
       delay=setTimeout(()=>{showPiece(id)},reduce?0:1360)
     }else {
       if(DB[id].kind!=='画')arrive(next)
       showPiece(id)
     }
   }
   function showPiece(id,paint){
     const work=DB[id],artwork=work.kind==='画',poem=verses[id]
     selection=lastWork=id
     tools.inert=true;focus.hidden=false;area.classList.add('contemplating')
     focus.classList.toggle('inlay',artwork)
     const credit=work.tag.replace('　｜　','　')
     const title='<strong>'+work.name+'</strong><span>'+credit+'</span>'
     const echo=echoes[id],near=closeBy[id]
     const other=echo?'<button class="across">'+echo[1]+icon('right',14)+'</button>':''
     const local=near?'<button class="nearby">'+near[1]+'</button>':''
     const text=poem?'<div class="verse">'+poem.split('｜').map(s=>'<p>'+s+'</p>').join('')+'</div>':
       '<p class="fragment">'+(histories[id]||work.about)+'</p>'
     const more=artwork?'细看原卷':poem?'展读原文':'查阅史料'
     focus.innerHTML='<button class="unfold-back" aria-label="回到原处">'+icon('back',20)+(trail.length>1?'原处':'回卷')+'</button>'+
       (artwork?'<div class="river-byline">'+title+'</div><div class="real-silk"></div>':
        '<div class="manuscript">'+text+'<div class="river-byline">'+title+'</div></div>')+
        '<div class="river-action"><button class="read-on">'+more+'</button>'+local+other+'</div>'
     if(artwork){
       const place=q('.real-silk')
       painting=ArtView.mount(place,{id,compact:true,state:paint})
     }
     q('.unfold-back').onclick=returnHere
     q('.read-on').onclick=()=>visit({type:'object',id,state:painting?.snapshot?.()})
     if(echo)q('.across').onclick=()=>choose(echo[0],null,true)
     if(near)q('.nearby').onclick=()=>choose(near[0],null,true)
     if(!reduce)focus.animate([{opacity:0},{opacity:1}],{duration:580,easing:'ease-out'})
     dirty=true
   }
   function openIndex(){
     hideHint();stop();toggleNames(false);index.hidden=false;tools.inert=true
     area.classList.add('show-index')
     index.innerHTML='<button class="unfold-back">'+icon('back')+'回卷</button><div class="river-contents">'+
       '<h2>江上长卷</h2><div class="river-ages">'+AGES.map(a=>'<button data-bank="'+a.i+'"><strong>'+a.name+'</strong><span>'+a.motif+'</span></button>').join('')+'</div>'+
       '<div class="river-access">'+btn('books','book','课本')+btn('find','zoom','寻访')+btn('network','path','脉络')+btn('desk','desk','书案')+btn('full','full','全屏')+'</div>'+
       '<p>从右向左，年代渐近。横拖移卷，双指或滚轮调节远近。<br>轻点舟楼，或用眼睛图标查看去处。按 0 看全卷，H 隐去题字，Esc 回到原处。</p>'+
       '<p>七段山水依作品意境相接，疏密不按年数，景物位置与形制皆为想象。<br>江声为合成演绎，琵琶为当代演奏。　<a href="art/SOURCES.md" target="_blank">画作出处</a>　<a href="sound/SOURCES.md" target="_blank">声音出处</a></p></div>'
     q('.jiang-menu .unfold-back').onclick=hideIndex
     for(const button of index.querySelectorAll('[data-bank]'))button.onclick=()=>travel(nearby(+button.dataset.bank))
     if(!reduce)index.animate([{opacity:0},{opacity:1}],{duration:315})
   }
   function finger(){
     const [p,q=p]=fingers.values()
     return p?{x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:hypot(p.x-q.x,p.y-q.y),at:performance.now()}:null
   }
   function ring(x,y){
     if(y<614)return
     ink.set([x,y,t,1],splash*4);splash=(splash+1)%5;dirty=true
   }
   let vx=0,vy=0,lastRing=0
   on(art,'pointerdown',e=>{
     if(e.button!==0)return
     if(selection){returnHere();return}
     if(trail.length)hideFocus()
     stop();fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
     art.setPointerCapture(e.pointerId)
     if(fingers.size===1){held=false;vx=vy=0}else held=true
     gesture=finger()
     ring(...toSheet(e.clientX,e.clientY))
   })
   on(art,'pointermove',e=>{
     if(selection||!index.hidden)return
     const {clientX:x,clientY:y}=e
     if(!fingers.has(e.pointerId)){
       if(e.pointerType==='mouse'&&!move&&!skate){
         aimX=clamp(x/ww()-.5,-.5,.5)*34;aimY=clamp(y/hh()-.5,-.5,.5)*12
         const q=pointing(x,y);tip(q)
       }
       return
     }
     fingers.set(e.pointerId,{x,y})
     const a=finger(),dx=a.x-gesture.x,dy=a.y-gesture.y
     if(!held&&hypot(dx,dy)<5)return
     held=true
     if(a.d&&gesture.d){
       const next=bound({...cam,z:cam.z*a.d/gesture.d})
       cam.x+=(gesture.x-ww()/2)/unit()-(a.x-ww()/2)/(base()*next.z)
       cam.y+=(gesture.y-hh()/2)/unit()-(a.y-hh()/2)/(base()*next.z)
       cam.z=next.z;vx=vy=0
     }else {
       cam.x-=dx/unit();cam.y-=dy/unit()
       const k=1000/(max(10,a.at-gesture.at)*unit())
       vx=lerp(vx,-dx*k,.52);vy=lerp(vy,-dy*k,.52)
       if(t-lastRing>.21){ring(...toSheet(x,y));lastRing=t}
     }
     gesture=a;Object.assign(target,bound(cam));dirty=true
   })
   const release=e=>{
     if(!fingers.delete(e.pointerId))return
     if(!fingers.size&&e.type==='pointerup'){
       if(held){
         if(performance.now()-gesture.at<82&&!reduce)skate={x:clamp(vx,-3580,3580),y:clamp(vy,-660,660)}
       }else{
         const item=pointing(e.clientX,e.clientY)
         if(cam.z<.48&&abs(e.clientY-sy(614))<max(40,760*unit())){
           const [u]=toSheet(e.clientX,e.clientY)
           const i=atlas.origin.reduce((a,x,i)=>abs(u-x)<abs(u-atlas.origin[a])?i:a,0)
           travel(nearby(i))
         }else if(item)choose(item.id,item)
         else if(marks)toggleNames(false)
       }
     }
     gesture=finger()
   }
   for(const ev of ['pointercancel','pointerup','lostpointercapture'])on(art,ev,release)
   on(art,'pointerleave',()=>{tip();aimX=aimY=0})
   on(art,'wheel',e=>{
     e.preventDefault()
     if(selection||trail.length){hideFocus();stop()}
     const n=e.deltaMode?23:1
     if(!e.ctrlKey&&(abs(e.deltaX)>abs(e.deltaY)||e.shiftKey)){
       if(move||skate)stop()
       target.x+=n*(e.deltaX||e.deltaY)/unit();dirty=true;hideHint();tip();bound(target)
     }else zoom(exp(-clamp(e.deltaY*n*(e.ctrlKey?.009:.0019),-.52,.52)),e.clientX,e.clientY)
   },{passive:false})
   on(window,'resize',()=>{stop();Object.assign(cam,bound(target));dirty=true})
   on(window,'keydown',e=>{
     if(selection&&e.key==='0'&&!area.closest('[inert]')&&!e.metaKey&&!e.ctrlKey){far();return}
     if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||area.closest('[inert]')||selection||!index.hidden||e.target.closest('input,textarea'))return
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
       travel(nearby(clamp(current()+(e.key==='ArrowLeft'?1:-1),0,6)))
     }else if(['ArrowUp','ArrowDown','+','=','-'].includes(e.key))zoom(['-','ArrowDown'].includes(e.key)?.71:1.41,ww()/2,hh()/2)
     else if(e.key==='0')far()
     else if(e.key.toLowerCase()==='m')toggleNames(!marks)
     else return
     e.preventDefault()
   })
   on(document,'visibilitychange',()=>{if(document.hidden){hush();songOn=false}dirty=true})
   on(art,'webglcontextrestored',()=>{atelier.paper=JiangWater(art,atlas);paper=atelier.paper;dirty=true})
   entire.onclick=far;discover.onclick=()=>{if(cam.z<.48)travel(nearby(current()));toggleNames(!marks);hideHint()}
   ear.onclick=sonic;q('.seal-index').onclick=openIndex
   if(state.backdrop)backdrop=state.backdrop
   bound(cam);Object.assign(target,cam)
   tip();draw(performance.now())
   if(state.id)showPiece(state.id,state.paint)
   if(state.focus)choose(state.focus,nearest(state.focus))
   return {
     snapshot:()=>({...remember(),t,trail:trail.slice(),backdrop,lastWork}),
     back(){
       if(returnHere())return true
       if(stack.length)return false
       if(cam.z<fit()*1.4){far();return true}
       if(abs(cam.z-start())>.01||move){travel(nearby(current()));return true}
       return false
     },
     destroy(){
       ctl.abort();cancelAnimationFrame(frame);clearTimeout(hintTimer);clearTimeout(delay)
       painting?.destroy();hush();art.remove()
     }
   }
 }
 return {mount}
})()
