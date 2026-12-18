// A hand reaches into the same 3-D scene. Only one hand can stop a given
// string, but two observers may look at that string from different sides.
window.ShanPlaying=(()=>{
 'use strict'
 const {min,max,sin,cos,hypot,abs,round}=Math
 const clamp=(n,a,b)=>min(b,max(a,n))
 const mix=(a,b,t)=>a+(b-a)*t
 const forms={
   pipa:{zone:'浔阳',name:'琵琶',study:'playPipa',modes:[['open','空弦'],['stop','按弦'],['roll','轮指']]},
   qin:{zone:'松下听琴',name:'古琴',study:'playQin',modes:[['open','散音'],['stop','按音'],['harmonic','泛音']]}
 }
 // A technique belongs to an instrument family. Vibrating strings and
 // where a hand was left belong to this one instrument in this one place.
 const instruments=[
   ...Object.entries(forms).map(([kind,o])=>({kind,zone:o.zone,study:o.study})),
   {kind:'qin',zone:'石上知音',study:'playBoya'}
 ]
 const seat=state=>instruments.find(o=>o.study===state.instrument)||forms[state.hand]
 // Fit a real piece of wood to an open space, using its string endpoints as
 // a ruler. A long instrument is viewed down its length on a portrait sheet.
 function frame(T,zone,camera,k,kind,detail=0,paneHeight=800){
   const strings=zone.model?.strings
   if(!strings?.length||k<.001)return
   const qin=kind==='qin',V=(...a)=>new T.Vector3(...a)
   const aspect=camera.aspect,narrow=clamp((1.04-aspect)/.49,0,1),c=camera.clone()
   const pts=zone.neutralWires??=strings.map(pair=>pair.map(a=>V(...a).add(zone.root.position)))
   const mid=(a,b,t)=>a.clone().lerp(b,t)
   const ends=[pts[0],pts[pts.length-1]]
   const rod=ends.map(([a,b])=>mid(a,b,.5+detail*.212))
   const origin=mid(...rod,.5)
   // Instrument and camera retain their own world-space orientation.
   const ray=qin?V(-.341*sin(narrow*1.541),1.06,.416*cos(narrow*1.541)):
     V(-.188,.154,.934)
   if(qin){
     const axis=pts[0][1].clone().sub(pts[0][0])
     const angle=Math.atan2(-axis.z,axis.x)
     // Preserve the original direction of the player's right hand.
     const turn=angle>Math.PI*.5?angle-Math.PI:angle< -Math.PI*.5?angle+Math.PI:angle
     ray.applyAxisAngle(V(0,1,0),turn)
   }
   c.position.copy(origin).add(ray)
   c.lookAt(origin)
   c.zoom=1;c.updateProjectionMatrix();c.updateMatrixWorld()
   let w=0,h=0
   for(const [a,b] of ends){
     for(const d of [detail*.456,1-detail*.036]){
       const p=mid(a,b,d).project(c)
       w=max(w,abs(p.x));h=max(h,abs(p.y))
     }
   }
   let fit=min((qin?.81:.756-detail*.047)/max(.001,w),(.612-(qin?.042:.009)*detail)/max(.001,h))
   let aimX=qin?.004*(1-narrow)+narrow*.034:.039*(1-narrow)+narrow*.014
   if(!qin&&narrow>0&&detail<1){
     // On a narrow sheet the strings fit well before the pear-shaped
     // soundbox and the outside tuning pegs do. Bound the whole silhouette
     // in instrument coordinates, leaving the horizon level.
     const nut=mid(ends[0][0],ends[1][0],.5),bridge=mid(ends[0][1],ends[1][1],.5)
     const up=nut.sub(bridge).normalize(),side=ends[1][1].clone().sub(ends[0][1]).normalize()
     const back=up.clone().cross(side)
     let left=0,right=0
     for(const [y,r,depth] of [[.024,.114,.024],[.078,.154,.024],[.148,.162,.024],[.208,.157,.024],[.96,.105,.142]]){
       for(const sign of [-1,1]){
         const x=bridge.clone().addScaledVector(up,y-.093).addScaledVector(side,sign*r).addScaledVector(back,depth).project(c).x
         left=min(left,x);right=max(right,x)
       }
     }
     const full=min(fit,1.81/(right-left)),amount=narrow*(1-detail)
     aimX=mix(aimX,-(left+right)*full*.25,amount)
     fit=mix(fit,full,amount)
   }
   // Leave room for the string names and for the live pitch in the pane
   // itself, including the short half of a vertically folded phone.
   const short=clamp((505-paneHeight)/215,0,1)
   if(!qin)fit*=1-.152*short
   const aimY=qin?-.048*narrow:-.015-.024*short
   const m=camera.projectionMatrix.elements
   const x=mix(m[8],-2*aimX,k),y=mix(m[9],2*aimY,k)
   camera.position.lerp(c.position,k)
   camera.quaternion.slerp(c.quaternion,k)
   camera.zoom=mix(camera.zoom,fit,k)
   camera.updateProjectionMatrix()
   m[8]=x;m[9]=y
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   camera.updateMatrixWorld()
 }
 function create(world,sound){
   const hands=new Map(),mounted=new Set(),pulses=new Map(),keys=new Map()
   let exemplar=null,roll=null,serial=0
   const data=p=>p.at.hand&&forms[p.at.hand]
   function stage(p,kind=p.at.hand,definition=seat(p.at)||forms[kind]){
     return world.zones.find(z=>z.name===definition?.zone)
   }
   function start(p){
     if(p.fret)return
     const el=document.createElement('div')
     el.className='shan-fret shan-ink'
     el.innerHTML='<div class="wire-status" aria-live="polite"></div><div class="wire-help"></div>'+
      '<div class="wire-modes"></div><div class="wire-marks"></div>'
     p.el.append(el)
     p.fret={el,status:el.children[0],hint:el.children[1],menu:el.children[2],marks:el.children[3],seq:0}
     mounted.add(p)
     p.fretMode=p.fretMode||'open'
   }
   function help(p){
     const qin=p.at.hand==='qin',mode=p.fretMode
     if(mode==='roll')return '合成拟声　按住一根弦听连续拨奏'
     if(mode==='harmonic')return '合成泛音　轻点徽位旁的弦'
     if(mode==='stop')return qin?'合成按音　沿弦滑动，听音高变化':'六相二十五品　点按相品听合成音'
     const keys=matchMedia('(pointer:fine)').matches&&p.el.clientWidth>560
     return qin?'正调 · 合成　'+(keys?'轻拨七弦，或按数字键 1 至 7':'轻拨七弦'):
        '现代定弦 · 合成　'+(keys?'横扫四弦，或按 1 子、2 中、3 老、4 缠':'横扫或轻拨四弦')
   }
   function menu(p){
     const f=p.fret,d=data(p)
     if(!d)return
     f.reference=false
     f.kind=p.at.hand
     f.menu.innerHTML=d.modes.map(([id,text])=>'<button data-shan="finger:'+id+'" aria-pressed="'+(p.fretMode===id)+'">'+text+'</button>').join('')+
       '<button data-shan="sample" aria-pressed="false">示奏</button>'+
       '<button data-shan="reference" aria-pressed="false" title="'+(f.kind==='qin'?'《流水》古琴录音节选':'当代琵琶录音')+'">听实录</button>'+
       '<button data-shan="closer" title="改变观察距离">'+(p.at.detail>.5?'看全琴':'近弦')+'</button>'+
       '<button data-shan="release">还琴</button>'
     f.status.textContent=''
     f.hint.textContent=help(p)
     f.el.classList.remove('has-sound')
     f.el.dataset.kind=f.kind
   }
   function setMode(p,mode){
     if(!data(p)?.modes.some(([id])=>id===mode))return
     stop(p)
     p.fretMode=mode
     if(mode!=='open'&&p.at.detail>.5)p.goal.detail=0
     menu(p)
   }
   function coordinates(p,kind=p.at.hand,node=stage(p,kind)){
     const r=p.el.getBoundingClientRect()
     return node.model.strings.map(([a,b],i)=>{
       const points=[a,b].map(([x,y,z])=>{
         const q=world.project(x+node.x,y+node.y,z+node.z)
         return {x:q.u*r.width,y:q.v*r.height,depth:q.depth}
       })
       const from=points[0],to=points[1]
       const dx=to.x-from.x,dy=to.y-from.y,len=hypot(dx,dy)
       return {i,x:from.x,y:from.y,dx,dy,len,w0:from.depth,w1:to.depth}
     })
   }
   function locate(line,x,y){
     const dx=x-line.x,dy=y-line.y
     // A mark half-way along a receding string is not half-way along
     // its shadow. Undo perspective division before measuring pitch.
     const t=(dx*line.dx+dy*line.dy)/(line.len**2)
     const u=t*line.w0/((1-t)*line.w1+t*line.w0)
     return {u,lateral:(dx*line.dy-dy*line.dx)/line.len,i:line.i}
   }
   function point(e,p){
     const b=p.el.getBoundingClientRect()
     return {x:e.clientX-b.left,y:e.clientY-b.top,t:e.timeStamp}
   }
   function find(lines,{x,y},margin=29){
     let near=null
     for(const l of lines){
       const p=locate(l,x,y)
       if(p.u<-.065||p.u>1.067||abs(p.lateral)>margin)continue
       if(!near||abs(p.lateral)<abs(near.lateral))near=p
     }
     return near
   }
   // A fingertip covers more than a string. Project the moving instrument
   // itself in CSS pixels so the tolerance follows viewpoint, roll and DPI.
   function reach(p,e){
     if(p.at.hand||p.at.span>14||e.pointerType!=='touch')return null
     const site=p.stamp||p.chosen
     for(const form of instruments){
       const {kind,study}=form,node=stage(p,kind,form)
       if(!node?.model?.strings||ShanPlaces.lookup[study].source!==site&&!(study==='playBoya'&&site==='qinRock'))continue
       const lines=coordinates(p,kind,node).filter(a=>a.w0>.03&&a.w1>.03&&a.len>24)
       if(find(lines,point(e,p),Math.max(14,Math.min(20,e.width*.65||0))))return form.study
     }
     return null
   }
   function show(p,n){
     const f=p.fret
     const q=n.kind==='qin'
     const rounded=440*2**(round(12*Math.log2(n.f/440))/12)
     const name=(abs(1200*Math.log2(n.f/rounded))>5?'≈':'')+n.name
     const where=n.fret&&p.el.clientWidth<460?n.where.split(' · ')[0]:n.where
     f.status.textContent=n.label+'　'+where+'　'+name+'　'+n.f.toFixed(1)+' Hz　'+(exemplar?'合成示奏':'合成')
     f.hint.textContent=exemplar?'示奏 · '+(q?'散、按、泛':'从大弦到小弦'):help(p)
     f.el.classList.add('has-sound')
     f.last=performance.now()
   }
   function play(p,i,u=.84,velocity=.83,mode=p.fretMode){
     const kind=p.at.hand
     if(!kind||!p.fret)return null
     const z=stage(p)
     if(!z?.model?.strings)return null
     const model=z.model
     const n=ShanStrings.note(kind,i,mode,u)
     if(!n){
       const last=ShanStrings.pipaStops[i]
       const end=ShanStrings.note(kind,i,'stop',ShanStrings.fretAt(last))
       p.fret.status.textContent=end.label+'到'+end.where.split(' · ')[0]+'为止'
       p.fret.el.classList.add('has-sound')
       p.fret.last=performance.now()
       return null
     }
     const pick=mode==='stop'?mix(n.stop,1,.76):mode==='harmonic'?.89:clamp(u,.061,.957)
     const hit=mode==='stop'?n.stop:mode==='harmonic'?n.stop:pick
     const where=projected(p.fret.lines[i],hit)
     const pan=clamp((where.x/p.el.clientWidth-.5)*.8,-.45,.45)
     if(window.Listening?.isPlaying())Listening.close()
     const voice=sound()?.play(n,pick,velocity,pan,undefined,z.name)
     model.press(i,mode==='stop'?n.stop:null)
     model.pluck(i,velocity,pick,n.multiple)
     const mark=document.createElement('i')
     mark.className='wire-note'
     p.fret.el.append(mark)
     positionMark(mark,where)
     const key=z.name+i
     pulses.get(key)?.mark.remove()
     const hitInfo={p,key,model,mark,hit,at:performance.now(),n,voice,serial:++serial}
     pulses.set(key,hitInfo)
     show(p,n)
     return hitInfo
   }
   // Invert locate() in the same pane that supplied the touch. The shared
   // WebGL camera can already be rendering a different fold of the scroll.
   function projected(l,u){
     const t=u*l.w1/(l.w0*(1-u)+u*l.w1)
     return {x:l.x+l.dx*t,y:l.y+l.dy*t}
   }
   function positionMark(mark,{x,y}){
     mark.style.left=x+'px';mark.style.top=y+'px'
   }
   function releaseStop(h){
     if(!h||h.n.mode!=='stop'||h.freed||pulses.get(h.key)!==h)return
     // A quick tap still lets the low fundamental settle. Release the
     // visual contact and its pitch together, even for a very short tap.
     if(performance.now()-h.at<280){h.pendingRelease=true;return}
     h.freed=true
     h.voice?.damp(.024)
     h.model.damp(h.n.i)
   }
   function finish(id){
     const h=hands.get(id)
     if(!h)return
     hands.delete(id)
     if(roll?.id===id)roll=null
     releaseStop(h.played)
   }
   function begin(e,p){
     if(!p.fret||p.fret.el.hidden||e.button!==0)return false
     const r=point(e,p)
     let hit=find(p.fret.lines,r,e.pointerType==='mouse'?25:35)
     const mode=p.fretMode
     const h={p,mode,prev:r,played:null,i:hit?.i}
     hands.set(e.pointerId,h)
     if(exemplar)endSample()
     if(hit){
       const v=e.pointerType==='pen'?clamp(.35+e.pressure,.4,1.19):.88
       h.played=play(p,hit.i,hit.u,v)
       if(mode==='roll')roll={p,id:e.pointerId,i:hit.i,u:hit.u,next:performance.now()+113,count:0}
     }
     return true
   }
   function move(e){
     const h=hands.get(e.pointerId)
     if(!h)return false
     const {p,mode,prev,played}=h,lines=p.fret.lines,now=point(e,p)
     h.prev=now
     if(mode==='stop'){
       if(h.i==null)return true
       if(!played){
         const u=locate(lines[h.i],now.x,now.y).u
         if(ShanStrings.note(p.at.hand,h.i,mode,u))h.played=play(p,h.i,u,.58)
         return true
       }
       if(pulses.get(played.key)!==played)return true
       const {n}=played,where=locate(lines[n.i],now.x,now.y)
       const next=ShanStrings.note(n.kind,n.i,mode,where.u)
       if(!next){releaseStop(played);h.played=null;return true}
       if(abs(n.stop-next.stop)>.0003){
         if(n.kind==='pipa')h.played=play(p,n.i,where.u,.58)
         else{
           played.model.press(n.i,next.stop)
           played.n=next;played.voice?.bend(next.f);played.hit=next.stop
           if(played.faded){p.fret.el.append(played.mark);played.faded=false}
           played.at=performance.now()
           show(p,next)
         }
       }
       return true
     }
     if(mode==='roll'&&roll?.id===e.pointerId){
       const q=find(lines,now)
       if(q){roll.i=q.i;roll.u=q.u}
       else roll=null
       return true
     }
     // Sweep the actual segment since the previous pointer event. A fast
     // flick can cross every string between two browser frames.
     const hits=[]
     for(const line of lines){
       const a=locate(line,prev.x,prev.y),b=locate(line,now.x,now.y)
       if(a.lateral*b.lateral>0||abs(a.lateral-b.lateral)<.004)continue
       const t=a.lateral/(a.lateral-b.lateral),u=locate(line,mix(prev.x,now.x,t),mix(prev.y,now.y,t)).u
       if(u<0||u>1)continue
       if(line.i===played?.n.i&&performance.now()-played.at<107)continue
       hits.push({t,u,i:line.i,speed:abs(a.lateral-b.lateral)/max(5,now.t-prev.t)})
     }
     hits.sort((a,b)=>a.t-b.t)
     for(const k of hits)h.played=play(p,k.i,k.u,clamp(.42+k.speed*.37,.42,1.17))
     return true
   }
   function endSample(){
     const before=exemplar
     exemplar=null
     if(!before)return
     if(before.p.fret){
       const e=before.p.fret.menu.querySelector('[data-shan=sample]')
       e.setAttribute('aria-pressed','false');e.textContent='示奏'
       before.p.fret.hint.textContent=help(before.p)
     }
   }
   function sample(p){
     if(exemplar)return endSample()
     if(window.Listening?.isPlaying())Listening.close()
     const list=p.at.hand==='qin'?[
       [0,1,'open',.82],[664,3,'open',.799],[940,4,'open',.848],[1570,5,'open',.91],
       [2350,3,'stop',.25],[3040,3,'stop',.331],[4230,4,'harmonic',.5],
       [4850,5,'harmonic',.5],[5530,3,'harmonic',1/3],[6400,1,'open',.789]
     ]:[
       [0,0],[345,0],[727,0],[929,1],[1356,0],[1671,1],[2062,2],[2179,3],
       [2291,2],[2391,3],[2514,2],[2640,3],[2986,3],[3197,2],[3680,0],
       [3760,1],[3840,2],[3920,3],[4654,2,'stop',.251],[4920,1],[5570,0]
     ]
     const e=p.fret.menu.querySelector('[data-shan=sample]')
     e.setAttribute('aria-pressed','true');e.textContent='停奏'
     exemplar={p,list,start:performance.now(),j:0}
   }
   function key(p,e){
     if(!p.fret||p.fret.el.hidden)return false
     if(e.key===' '&&!e.target.closest('button')){
       if(!e.repeat)stop(p)
       return true
     }
     const index=Number(e.key)-1
     if(!Number.isInteger(index)||index<0||index>=ShanStrings.tunings[p.at.hand].length)return false
     const i=p.at.hand==='pipa'?3-index:index
     if(!e.repeat){
       endSample()
       const h=play(p,i,p.fretMode==='open'||p.fretMode==='roll'?.82:p.at.hand==='qin'?.5:.25,e.shiftKey?.54:.91)
       if(p.fretMode==='roll')roll={p,id:e.code,i,u:.814,next:performance.now()+107,count:0}
       keys.set(e.code,h)
     }
     return true
   }
   function up(e){
     if(roll?.id===e.code)roll=null
     const q=keys.get(e.code)
     releaseStop(q)
     keys.delete(e.code)
   }
   function stop(p){
     if(!p||exemplar?.p===p)endSample()
     if(!p||roll?.p===p)roll=null
     for(const [id,h] of hands)if(!p||p===h.p)finish(id)
     for(const [id,h] of keys)if(!p||p===h.p)up({code:id})
     for(const [id,h] of pulses)if(!p||p===h.p){
       h.mark.remove();h.voice?.damp()
       h.model.damp(h.n.i)
       pulses.delete(id)
     }
   }
   function prepare(views,now,away){
     let count=0
     for(const form of instruments){
       const zone=world.zones.find(z=>z.name===form.zone)
       if(!zone)continue
       const engaged=views.some(p=>!away&&p.at.hand===form.kind&&seat(p.at)?.zone===form.zone&&p.at.contact>.18)
       if(engaged)count++
       if(!zone.model)continue
       if(zone.held!==engaged){
         zone.model.practice(engaged)
         if(!engaged)zone.model.damp()
         zone.held=engaged
       }
     }
     for(const p of mounted){
       if(views.includes(p)&&data(p)&&!away)continue
       stop(p);p.fret.el.remove();p.fret=null;mounted.delete(p)
       p.el.classList.remove('at-strings')
     }
     if(exemplar){
       const a=exemplar
       while(a.j<a.list.length&&now-a.start>=a.list[a.j][0]){
         const [t,i,m='open',u=.735+.1*sin(a.j*7.7)]=a.list[a.j++]
         if(now-a.start<t+290)play(a.p,i,u,.817+.14*cos(a.j*5.92),m)
       }
       if(now>a.start+a.list.at(-1)[0]+1180)endSample()
     }
     if(roll&&now>=roll.next){
       play(roll.p,roll.i,roll.u,.789+.155*sin(roll.count*2.29))
       roll.next=now+79+8*sin(roll.count++*3.47)
     }
     for(const [id,h] of pulses){
       if(h.pendingRelease&&!h.freed&&now-h.at>280)releaseStop(h)
       if(now-h.at<=720)continue
       if(!h.faded){h.mark.remove();h.faded=true}
       if(!h.freed&&h.n.mode==='stop'&&![...hands.values()].some(a=>a.played===h)&&![...keys.values()].includes(h))releaseStop(h)
       if(now-h.at>6300)pulses.delete(id)
     }
     return count
   }
   function update(p,t){
     const kind=p.at.hand
     if(!kind)return
     start(p)
     const f=p.fret
     f.el.hidden=p.at.contact<.84||!!p.flight
     p.el.classList.toggle('at-strings',p.at.contact>.33)
     if(f.el.hidden)return
     if(f.kind!==kind)menu(p)
     const track=kind==='qin'?'liushui':'pipa'
     const on=window.Listening?.now()?.track===track&&Listening.isPlaying()
     if(f.reference!==on){
       f.reference=on
       const key=f.menu.querySelector('[data-shan=reference]')
       key.textContent=on?'停实录':'听实录'
       key.setAttribute('aria-pressed',String(on))
       f.hint.textContent=on?(kind==='qin'?'《流水》 · 古琴实录节选':'琵琶实录 · 曲名未载'):help(p)
       if(on)f.el.classList.remove('has-sound')
     }
     if(t-f.last>3390)f.el.classList.remove('has-sound')
     f.lines=coordinates(p)
     const line=f.lines[0],d=f.lines.at(-1)
     const count=f.lines.length
     if(f.marks.childElementCount!==count){
       f.marks.innerHTML=f.lines.map((_,i)=>{
         const n=ShanStrings.note(kind,i)
         const hint=n.label+' · 数字键 '+n.number
         return '<button aria-label="拨响'+hint+'" aria-keyshortcuts="'+n.number+'" title="'+hint+'" data-shan="pluck:'+i+'"></button>'
       }).join('')
     }
     const x=kind==='qin'?.941:.842
     const cx=line.x+line.dx*x,cy=line.y+line.dy*x
     const ax=d.x+d.dx*x-cx,ay=d.y+d.dy*x-cy
     const len=max(1,hypot(ax,ay)),vertical=abs(ay)>abs(ax)
     const width=p.el.clientWidth,height=p.el.clientHeight
     const bottom=width<310?134:height<=535?77:109
     // A diagonal row of touch targets must clear its neighbours along
     // at least one axis. Move the row together when it reaches a margin.
     const extra=kind==='qin'?19:11,gap=kind==='qin'?24:25
     const base=vertical?ay:ax,limit=vertical?height-bottom:width-16
     const margin=vertical?44:16
     const pitch=min((limit-margin)/(count-1),max(gap,abs(base)/(count-1)))
     const centre=vertical?cy+ay*.5:cx+ax*.5
     const overhang=((vertical?line.dy:line.dx)*((1-x)+extra/line.len)
       +(vertical?d.dy:d.dx)*((1-x)+extra/d.len))*.5
     const radius=pitch*(count-1)*.5
     const anchor=clamp(centre+overhang,margin+radius,limit-radius)
     for(const l of f.lines){
       const dot=f.marks.children[l.i]
       let tx=l.x+l.dx*(1+extra/l.len),ty=l.y+l.dy*(1+extra/l.len)
       const axis=anchor+(l.i-(count-1)*.5)*pitch*(base<0?-1:1)
       const shift=(axis-(vertical?ty:tx))/(base||len)
       tx=vertical?clamp(tx+ax*shift,16,width-16):axis
       ty=vertical?axis:clamp(ty+ay*shift,44,height-bottom)
       const text=kind==='qin'?'一二三四五六七'[l.i]:'缠老中子'[l.i]
       if(dot.textContent!==text)dot.textContent=text
       dot.style.transform='translate3d('+tx.toFixed(1)+'px,'+ty.toFixed(1)+'px,0)'
       const m=pulses.get(seat(p.at).zone+l.i)
       if(m&&m.p===p&&!m.faded)positionMark(m.mark,projected(l,m.hit))
       dot.classList.toggle('sounding',!!m&&t-m.at<640)
     }
   }
   return {reach,begin,move,finish,play,setMode,sample,key,up,update,prepare,stop,has:id=>hands.has(id)}
 }
 return {frame,forms,create,seat}
})()
