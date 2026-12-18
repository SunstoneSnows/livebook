// A reference contains local catalogue keys and viewing geometry only.
// No saved work, search text, audio permission, or browsing trail leaves the tab.
window.ShanWaymark=(()=>{
 'use strict'
 const {pose,lookup,scroll}=ShanPlaces
 const num=n=>Number((n||0).toFixed(5))
 const pack=(...items)=>items.map(num).join(',')
 const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k)
 const name=p=>p.entire?'all':p.chosen||'river'
 // Keep published line numbers independent of later additions in reading order.
 const frontierKeys=['征蓬出汉塞，归雁入胡天','大漠孤烟直，长河落日圆']
 function serial(id){
   const lines=ShanRead.cues[id]
   if(id==='frontier'&&lines)return [
     ...frontierKeys.map(key=>lines.find(c=>c.key===key)),
     ...lines.filter(c=>!frontierKeys.includes(c.key))
   ]
   if(id!=='snow')return lines
   const added=lines.find(c=>c.key==='长堤一痕、湖心亭一点')
   return added?[...lines.filter(c=>c!==added),added]:lines
 }
 const index=c=>serial(c.id)?.findIndex(x=>x?.key===c.key)??-1
 const moved=new Set(['sky','observer','rail','railUnder','railWalk','train'])
 function encode(state){
   const args=new URLSearchParams()
   function text(p,key){
     if(!p.reading)return
     args.set(key+'read',p.reading)
     const m=p.mark
     if(p.reading==='banpo'&&m?.farmLeaf)args.set(key+'farm',m.farmLeaf)
     if(m?.open)args.set(key+'uncrop','1')
     if(m&&m.y>0)args.set(key+'row',pack(m.row,m.fraction,m.end?1:0))
   }
   for(const [i,p] of state.views.entries()){
     const key=i?'b':'',a=p.at
     const set=(k,v)=>args.set(key+k,v)
     if(i)args.set('fold',name(p))
     if(p.entire){
       set('era',p.period)
       if(!p.traceEra)set('quiet',1)
       if(p.weft)set('trace',p.weft)
       if(p.inEcho)set('echo',1)
       if(p.bank!=null&&p.bank!==1)set('bank',p.bank)
     }
     else {
       if(a.ribbon)set('pan',1)
       set('eye',pack(a.x,a.z,a.span,Math.atan2(Math.sin(a.yaw),Math.cos(a.yaw)),a.pitch,a.seat))
       if(a.x>scroll.oldBank||moved.has(p.chosen))set('east',scroll.extra)
       if(a.piece){
         const v=a.piece
         set('object',v.name)
         set('detail',pack(Math.atan2(Math.sin(v.spin),Math.cos(v.spin)),v.tip,v.scale,v.kind==='clay'?v.water:v.windows))
       }
       if(a.desk&&a.pressZoom>1)set('typecase',pack(a.pressZoom,a.pressX,a.pressZ))
       if(a.hand)set('near',num(a.detail))
       if(a.craft!=null)set('sail',pack(a.craft,a.keel,a.beam))
       if(a.rampDeck||a.overArch)set('approach',pack(a.rampDeck,a.overArch))
       if(p.ride)set('boat',pack(p.ride.m,Number(p.ride.still)))
       if(a.setting||a.wet)set('sky',pack(a.setting,a.wet))
       if(p.chosen==='zhao'&&a.highWater>.5)set('flood',1)
       if(a.gorgeSeason)set('reach',a.gorgeSeason)
       if(a.swell||a.cosmos)set('sea',pack(a.swell,a.cosmos))
     }
     if(p.choice&&index(p.choice)>=0)set('cue',p.choice.id+'.'+index(p.choice))
     if(p.leaf)set('leaf',p.leaf)
     text(p,key)
   }
   if(state.activeIndex===1)args.set('side','1')
   const a=state.art
   if(a){
     args.set('art',a.id)
     args.set('crop',pack(a.x,a.y,a.zoom,a.reveal,Number(!!a.full)))
     if(Number.isInteger(a.chosen))args.set('subject',a.chosen)
     text(a,'a')
   }
   return '#shan/'+name(state.views[0])+'?'+args.toString().replace(/%2C/g,',')
 }
 function decode(id,args){
   // Only these two explicit line links belonged to the old Hexi view.
   // A visitor can still read Wang Wei over a saved view of the Han road.
   const oldVerse=(name,key)=>name==='desert'&&/^frontier\.[01]$/.test(args.get(key+'cue'))
   // A named pair can open at its two authored views. A copied view still
   // restores the exact camera and takes precedence over any defaults.
   const pair=own(lookup,id)&&own(lookup,args.get('fold'))&&
     !args.has('eye')&&!args.has('beye')&&!args.has('era')&&!args.has('bera')
   if(!pair&&!args.has('eye')&&!args.has('era')&&!oldVerse(id,''))return
   function raw(k){return args.get(k)||''}
   function tuple(k,...limits){
     const text=raw(k)
     if(!text||text.length>140)return
     const parts=text.split(',')
     if(parts.length!==limits.length||parts.some((v,i)=>!/^[-]?\d+(\.\d+)?$/.test(v)||+v<limits[i][0]||+v>limits[i][1]))return
     return parts.map(Number)
   }
   function text(p,key){
     const id=raw(key+'read')
     if(!own(DB,id)||DB[id].kind!=='文'&&!ShanWitness.current(id))return
     p.reading=id
     const row=tuple(key+'row',[0,9999],[-.1,1000],[0,1])
     if(row)p.mark={row:Math.floor(row[0]),fraction:row[1],end:!!row[2],y:1}
     if(id==='banpo'&&/^(grain|houses|bones|pottery|graves|spread)\+?$/.test(raw(key+'farm')))p.mark={...p.mark,farmLeaf:raw(key+'farm')}
     if(id==='railway'&&raw(key+'uncrop')==='1')p.mark={...p.mark,open:true}
   }
   const unit=[0,1],whole=[0,8]
   function view(name,key){
     if(name!=='all'&&name!=='river'&&!own(lookup,name))return
     const spot=own(lookup,name)?lookup[name]:null
     const named=pair||(!args.has(key+'eye')&&oldVerse(name,key))
     const eye=named?spot.view:tuple(key+'eye',[-1701,scroll.east+1],[-301,491],[.8,3750+scroll.extra+scroll.coast],[-3.142,3.142],[-.9,1.1],[-1,1])
     const p={chosen:spot?.id||''}
     if(name==='all'){
       p.entire=true;p.period=Math.floor(tuple(key+'era',whole)?.[0]??4)
       p.bank=Math.floor(tuple(key+'bank',[0,2])?.[0]??1)
       p.traceEra=raw(key+'quiet')!=='1'
       const group=raw(key+'trace')
       if(own(ShanResonance.traces,group)){
         p.weft=group
         p.inEcho=raw(key+'echo')==='1'&&!!ShanResonance.find(group,p.period)
       }
     }else if(!eye)return
     else{
       const a=p.at=pose(eye)
       // A copied view can predate the new valley. Keep the eye with
       // its bridge, window or telescope, including in a second fold.
       if(!pair&&(moved.has(name)||!spot&&a.x>scroll.oldBank)){
         const offset=tuple(key+'east',[0,scroll.extra])?.[0]??0
         if(a.x<=scroll.east-scroll.extra+offset+1)a.x+=scroll.extra-offset
       }
       const approach=tuple(key+'approach',unit,unit)
       if(approach)[a.rampDeck,a.overArch]=approach
       else if(name==='market')a.overArch=1
       // A model observed from millimetres away has its own frame of reference.
       if(spot?.object==='nut'){
         const name=raw(key+'object'),values=tuple(key+'detail',[-100,100],[-1.58,1.58],[.02,4],[0,255])
         ShanHold.compose(a)
         if(values&&Object.values(ShanHold.cue).includes(name)){
           const [spin,tip,scale,windows]=values
           a.piece={...ShanHold.view(name,Math.round(windows)),spin,tip,scale}
         }
       }
       if(spot?.object==='clay'&&window.ShanClay){
         const name=raw(key+'object'),values=tuple(key+'detail',[-20,20],[.059,1.566],[.29,1.57],unit)
         ShanClay.compose(a)
         if(values&&['all','top','side','dance'].includes(name)){
           const [spin,tip,scale,water]=values
           a.piece={...ShanClay.view(name,water),spin,tip,scale}
         }
       }
       if(spot?.desk){
         a.desk=1;a.deskName=spot.id
         const lens=tuple(key+'typecase',[1,3],[-1,1],[-1,1])
         if(lens)[a.pressZoom,a.pressX,a.pressZ]=lens
       }
       if(spot?.hand)Object.assign(a,{hand:spot.hand,instrument:spot.id,contact:1,detail:tuple(key+'near',unit)?.[0]||0})
       const track=own(ShanMotion.rides,name)&&ShanMotion.rides[name]
       if(track){
         const ride=tuple(key+'boat',[name==='train'?-135:Math.min(track.start,track.end),Math.max(track.start,track.end)],unit)
         if(ride){
           p.ride={m:ride[0],still:!!ride[1]}
           // In a shared link the yaw is an absolute bearing at this bend.
           if(name==='skiff')a.channelYaw=ShanChannel.heading(ride[0])
         }
       }
       if(!spot&&raw(key+'pan')==='1'&&a.span>=65)a.ribbon=1
       const sail=tuple(key+'sail',[0,499],[-20,20],[-20,20])
       if(sail&&Number.isInteger(sail[0])&&!spot&&!p.ride)[a.craft,a.keel,a.beam]=sail
       const sky=tuple(key+'sky',unit,unit)
       if(name==='zhao'&&raw(key+'flood')==='1'&&a.span>=12&&a.span<=48)a.highWater=1
       if(sky){a.setting=sky[0];a.wet=sky[1]}
       if(window.ShanChannel?.sites.includes(name)){
         const season=tuple(key+'reach',[0,3])?.[0]||0
         ShanChannel.setLevel(a,['','素湍','至于夏水','空谷'][season])
       }
       const sea=tuple(key+'sea',unit,unit)
       if(sea)[a.swell,a.cosmos]=sea
     }
     const [id,n]=raw(key+'cue').split('.')
     if(own(ShanRead.cues,id)&&/^\d{1,3}$/.test(n)){
       const c=serial(id)[+n]
       if(c?.place===p.chosen)p.choice=c
       else if(c&&oldVerse(name,key)&&own(lookup,c.place)){
         const target=lookup[c.place]
         p.chosen=c.place
         p.at=pose(target.glances?.[c.key]||target.view)
         p.choice=c
       }
       else if(c?.id==='westWeather'&&p.chosen==='westBoat')p.choice={...c,place:p.chosen}
     }
     if(own(ShanThreads.leaves,raw(key+'leaf')))p.leaf=raw(key+'leaf')
     text(p,key)
     return p
   }
   const main=view(id,''),other=view(raw('fold'),'b')
   if(!main)return
   const state={views:other?[main,other]:[main],activeIndex:other&&raw('side')==='1'?1:0,silent:true}
   const art=raw('art'),crop=tuple('crop',unit,unit,[.6,8],unit,unit)
   if(own(ShanSilk.folios,art)&&crop){
     const [x,y,zoom,reveal,full]=crop
     state.art={id:art,x,y,zoom,reveal,full:!!full}
     const subject=tuple('subject',[0,ShanSilk.folios[art].points.length-1])?.[0]
     if(Number.isInteger(subject))state.art.chosen=subject
     text(state.art,'a')
   }
   return state
 }
 async function copy(state,host){
   const url=new URL(location.href)
   url.hash=encode(state)
   try{
     await navigator.clipboard.writeText(url.href)
     toast(placeLinkMessage())
   }catch{
     const field=document.createElement('input')
     field.value=url.href;field.className='shan-url';field.readOnly=true
     field.setAttribute('aria-label','长卷位置链接')
     host.querySelector('.shan-url')?.remove()
     host.append(field);field.select()
     field.onblur=()=>field.remove()
     toast('链接已选中，可直接复制')
   }
 }
 return {encode,decode,copy}
})()
