// The live view and the portable edition use the same projection. Do not
// copy book rows through a related work's "ref", or count each lens as a scene.
window.ProgressData=(()=>{
  'use strict'
  const {eras,lookup,spots,pose}=ShanPlaces
  const periods=eras.map(e=>e[1])
  const subjects=['语文','历史','音乐','美术'],levels=['小学','初中','高中']
  const kinds={文:'诗文',史:'历史',画:'图像',音:'声音',器:'器物',境:'意境'}
  const unique=arr=>[...new Set(arr)]
  const positions=new Set(spots.map(s=>s.id))
  const places=new Map(),books=[],works=[],targets={
    all:['看全卷','#shan/all'],pair:['并看两座桥','#shan/arch?fold=guBridge'],books:['看教材索引','?tab=books']
  }
  for(const s of Object.values(lookup)){
    const setting=ShanTime.setting(s)
    if(!places.has(setting))places.set(setting,{...setting,stops:[],items:[],primary:[]})
    const scene=places.get(setting)
    scene.stops.push(s.id)
    scene.items.push(...s.works||[])
    targets['place-'+s.id]=targets[s.id]=[s.name,'#shan/'+s.id]
  }
  const scenes=[...places.values()].sort((a,b)=>a.period-b.period)
  for(const scene of scenes){
    scene.items=unique(scene.items)
    scene.actions=scene.stops.filter(id=>!positions.has(id))
    if(!scene.contemporary)scene.hint='画中故事在南唐，依传世南宋摹本所在卷段收录。'
  }
  for(const d of Object.values(DB)){
    const {id,kind,name,tag,place,about,credit,material}=d
    const dest=ShanAddress.destination(id)
    const spot=lookup[dest.focus],at=pose(spot.view)
    places.get(ShanTime.setting(spot)).primary.push(id)
    const cueCount=ShanRead.cues[id]?.length||0
    const folio=ShanSilk.folios[id]
    const mode=kind==='文'?(cueCount?cueCount+' 处移景':'可读 · 无移景') :
      folio?(d.photo?'实拍':'画作')+' · '+folio.points.length+' 处细读':
      kind==='音'?'当代录音':kind==='器'?'互动示意':kind==='境'?'意境演绎':'史料与拟景'
    // The reading cue is phrased for a text. Its generic era fallback
    // would, for instance, misdate the recording of Flowing Water.
    const note=kind==='文'||kind==='史'?ShanAddress.context(id,spot,{at}).replace('，半坡遗址材料见下方','。'):''
    const related=LINKS.filter(([a,b])=>a===id||b===id).map(([a,b,why])=>[a===id?b:a,why])
    const entries=BOOKS[id]||[]
    entries.forEach(({file,book,title,subject,page,pdf,caption},i)=>{
      const level=file.split('/')[0]
      books.push({id,book,title,subject,level,page,pdf,caption,edition:file.split('/')[2],url:'#book/'+id+'/'+i,file})
    })
    const period=d.period??d.era+1
    // Include the actual reading and image state. A bare site URL only
    // moves the viewer to that place, even when many texts share a scene.
    const url=spot.id==='train'?'#shan/railway':dest.reading||dest.art?
      ShanWaymark.encode({views:[{chosen:spot.id,at,reading:dest.reading,choice:dest.choice}],art:dest.art}):
      '#shan/'+(dest.track||kind==='史'?id:spot.id)
    targets[id]=[name,url]
    const borrowed=kind==='文'&&!ShanTime.sameEra(spot,period)
    works.push({id,kind,name,tag,place,about,credit:credit||material,mode,note,related,period,url,borrowed,
      cueCount,scene:ShanTime.setting(spot).area,ref:entries.length?id:d.ref})
  }
  books.sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level)||subjects.indexOf(a.subject)-subjects.indexOf(b.subject)||a.file.localeCompare(b.file,'zh')||a.pdf-b.pdf)
  works.sort((a,b)=>a.period-b.period)
  for(const s of scenes){
    s.related=s.items.filter(id=>!s.primary.includes(id))
    delete s.items
  }
  const {date,states,rows}=ScrollPlan
  const plan=rows.map(([state,name,summary,detail,group,...links])=>({state,name,summary,detail,group,links}))
  const volumes=unique(books.map(b=>b.file)).length,pages=unique(books.map(b=>b.file+'#'+b.pdf)).length
  return {date,states,plan,scenes,works,books,volumes,pages,periods,subjects,levels,kinds,targets}
})()
