// A physical viewpoint can be visited in a whole screen or either fold.
// Measure the authored composition in frame heights, then fit one undistorted
// lens to the space available for people, their surroundings, and the verse.
window.ShanFraming=function(places,frame,zones){
 'use strict'
 const {spots,pose}=places
 const {min,max,abs,sin,cos,tan,log,hypot,exp}=Math
 const clamp=(v,a,b)=>max(a,min(b,v))
 function ramp(a,b,v){
   const k=clamp((v-a)/(b-a),0,1)
   return k*k*(3-2*k)
 }
 const gazes=spots.flatMap(spot=>[spot.view,...Object.values(spot.glances||{})]
   .map(view=>({spot,at:pose(view),read:+!!(spot.verse||spot.works.some(id=>DB[id]?.kind==='文'||DB[id]?.readingNote))})))
 // Project a held instrument together with the body carrying it. Use its
 // actual outline once; following every breath or note would move the lens.
 function outline(item,zone,project){
   let left=Infinity,right=-Infinity,top=Infinity,base=-Infinity
   const body=item.parent
   const v=new THREE.Vector3(),local=new THREE.Matrix4(),basis=new THREE.Matrix4()
   body.updateWorldMatrix(true,true)
   // A fold may just have rendered the other pane at civilisation scale.
   // Measure in stage coordinates, free of distant landmark exaggeration.
   basis.copy(zone.root.matrixWorld).invert()
   body.traverse(mesh=>{
     const points=mesh.geometry?.attributes?.position
     if(!points)return
     local.multiplyMatrices(basis,mesh.matrixWorld)
     for(let i=0;i<points.count;i++){
       v.fromBufferAttribute(points,i).applyMatrix4(local).add(zone.root.position)
       const p=project(v.x,v.y,v.z)
       if(!p)continue
       left=min(left,p[0]);right=max(right,p[0]);top=min(top,p[1])
       if(mesh.parent===item)base=max(base,p[1])
     }
   })
   return isFinite(base)?{cx:(left+right)/2,cy:.5,top,h:base-top,extent:(right-left)*1.16+.075}:null
 }
 // A person leading an animal, a companion or a boatman may be just
 // outside a narrow crop. Keep the nearby figures together at street level.
 function companions(zone,pin,span,project){
   const people=[],v=new THREE.Vector3()
   zone.root.traverse(mesh=>{
     if(!mesh.isSkinnedMesh)return
     mesh.getWorldPosition(v)
     zone.root.worldToLocal(v).add(zone.root.position)
     if(hypot(v.x-pin[0],v.z-pin[2])>.85*span)return
     const p=project(v.x,v.y+1,v.z)
     if(p&&abs(p[0])<.8&&abs(p[1]-.5)<.32)people.push(p[0])
   })
   return people
 }
 // Evaluate pins in the authored view, not in the moving camera. Turning
 // one's head must still be able to move a figure out of the picture.
 function measure(gaze){
   const {spot,at,read}=gaze
   const {x,z,span,yaw}=at
   const {eyeX,eyeY,eyeZ,tilt,fov}=frame(at)
   const unit=2*tan(fov*Math.PI/360)
   function project(px,py,pz){
     const dx=px-eyeX,dy=py-eyeY,dz=pz-eyeZ
     const along=-dx*sin(yaw)-dz*cos(yaw)
     const depth=unit*(along*cos(tilt)-dy*sin(tilt))
     if(depth<span*.16)return null
     return [(dx*cos(yaw)-dz*sin(yaw))/depth,.5-(dy*cos(tilt)+along*sin(tilt))/depth]
   }
   // Authored bounds include adjacent landmarks that need to remain
   // visible together (for example the two ends of a puppet's wing).
   if(spot.framing)return {cx:0,cy:.5,extent:spot.framing,read}
   // Interactive objects are composed as a whole, including the outermost
   // touch targets. Model coordinates are local to the containing stage.
   for(const zone of zones){
     if(!zone.model)continue
     const {instrument,player,bells}=zone.model
     if(instrument?.parent&&player&&hypot(spot.pin[0]-zone.x-player[0],spot.pin[1]-zone.y-player[1],
                                         spot.pin[2]-zone.z-player[2])<.5){
       gaze.outline??=outline(instrument,zone,project)
       if(gaze.outline)return {...gaze.outline,read}
     }
     if(!bells?.length||hypot(x-zone.x,z-zone.z)>span)continue
     const marks=bells.map(([a,b,c])=>project(zone.x+a,zone.y+b,zone.z+c)).filter(Boolean)
     if(!marks.length)continue
     const right=max(...marks.map(m=>m[0])),left=min(...marks.map(m=>m[0]))
     return {cx:(left+right)/2,cy:.5,extent:max(.9,right-left+.14),read:0}
   }
   // For an open vista a distant subject and the empty water around it
   // matter as much as the nearby people. Grouping the latter alone would
   // force a sky or a horizon off the edge of a portrait frame.
   if(spot.vista&&at.span>=spot.vista.min){
     const [a,b,c]=spot.vista.direction
     const p=project(eyeX+a*500,eyeY+b*500,eyeZ+c*500)
     if(p&&abs(p[0])<.54){
       // Frame the horizon and any foreground witness as a pair. A
       // sunset without the traveller loses its scale on a narrow leaf.
       const mark=spot.vista.foreground&&project(...spot.vista.foreground)
       if(mark&&abs(mark[0])<.65&&abs(mark[1]-.5)<.38){
         return {cx:(mark[0]+p[0])*.5,cy:.4,extent:max(.79,abs(mark[0]-p[0])+.28),read}
       }
       return {cx:p[0]*.51,cy:.46,extent:max(.79,abs(p[0])*2+.41),read}
     }
   }
   if(spot.seats?.length){
     const seats=spot.seats.map(p=>project(...p))
     if(seats.every(p=>p&&abs(p[0])<.73&&p[1]>.08&&p[1]<.97)){
       const L=min(...seats.map(p=>p[0])),R=max(...seats.map(p=>p[0]))
       const eye=seats.reduce((n,p)=>n+p[1],0)/seats.length
       return {cx:(L+R)*.5,cy:clamp(eye,.37,.56),
         extent:max(.625,(R-L)*1.15+.58/span),read}
     }
   }
   // Prefer the people in a group over the sign above the whole place.
   const group=spots.filter(s=>s.view[2]<span*.45&&hypot(s.pin[0]-x,s.pin[2]-z)<span*.64)
     .map(s=>project(...s.pin)).filter(p=>p&&abs(p[0])<.63&&abs(p[1]-.5)<.32)
   const [px,py]=project(...spot.pin)||[0,.5]
   const k=group.length?ramp(44,24,span):0
   const mid=i=>group.reduce((v,p)=>v+p[i],0)/max(1,group.length)
   let cx=px*ramp(.43,.215,abs(px))*(1-k)+mid(0)*k
   const cy=clamp(py,.38,.55)*(1-k)+mid(1)*k
   let extent=.74-ramp(4,2,span)*.14-(group.length>1?k*.18:0)
   if(!k&&span>3.5&&span<14){
     const stage=zones.find(a=>a.model&&hypot(a.x-x,a.z-z)<a.range)
     if(stage){
       const people=gaze.people??=companions(stage,spot.pin,span,project)
       const left=min(cx,...people),right=max(cx,...people),spread=right-left
       cx+=(.5*(left+right)-cx)*.7
       extent=max(extent,.6+1.13*spread)
     }
   }
   return {cx,cy,extent,read}
 }
 const neutral={zoom:1,dx:0,dy:0}
 // Keep the nearest pair of distinct settings together on a narrow page.
 // Project them once at the resting bearing, never in a camera that is
 // being dragged. Otherwise the composition would fight a visitor's hand.
 const valleys=[]
 function valley(i){
   const at=ShanCourse.era(i)
   const {x,z,span,yaw}=at,{eyeX,eyeY,eyeZ,tilt,fov}=frame(at)
   const unit=2*tan(fov*Math.PI/360),marks=[]
   for(const s of spots){
     if(s.limit<260||!ShanTime.sameEra(s,i))continue
     const [px,py,pz]=s.pin
     const distance=hypot(px-x,pz-z)
     if(distance>span)continue
     const dx=px-eyeX,dy=py-eyeY,dz=pz-eyeZ
     const along=-dx*sin(yaw)-dz*cos(yaw)
     const depth=unit*(along*cos(tilt)-dy*sin(tilt))
     if(depth<span*.32)continue
     const u=(dx*cos(yaw)-dz*sin(yaw))/depth
     const v=.5-(dy*cos(tilt)+along*sin(tilt))/depth
     if(v>.18&&v<1.04&&abs(u)<.66)marks.push({s,u,v,distance})
   }
   // Preserve the foreground and distant subjects selected on the full
   // scroll. A new valley off to one side must not evict either from a
   // narrow opening. A traveller may still turn freely to its bearing.
   const anchors=new Set(ShanTime.windows[i].map(([key])=>key))
   marks.sort((a,b)=>Number(anchors.has(b.s.id))-Number(anchors.has(a.s.id))||a.distance-b.distance)
   const a=marks[0],b=a&&marks.find(m=>ShanTime.apart(a.s,m.s))
   return {at,a,b}
 }
 function panorama(state,aspect){
   if(aspect>=1.3||state.span<=51||state.span>=760)return neutral
   const i=places.eras.indexOf(places.at(state.x))
   const {at,a,b}=valleys[i]??=valley(i)
   if(!b)return neutral
   const reach=hypot((state.x-at.x)/at.span,(state.z-at.z)/at.span,
     1.15*(state.yaw-at.yaw),state.pitch-at.pitch)
   if(reach>.61)return neutral
   const range=abs(a.u-b.u)/aspect
   // A distant headland may still belong beyond the edge of a small
   // screen. Preserve the primary settlement at a recognisable scale.
   const fit=clamp(.69/range,.59,1)
   const strength=ramp(.61,.028,reach)*ramp(1.30,.65,aspect)*ramp(1.37,1.16,range)
   const difference=log(state.span/at.span)
   const zoom=exp(-max(0,-log(fit)*strength-release(difference)))
   const slide=strength*ramp(.79,.03,abs(difference))
   const edge=max(abs(a.u),abs(b.u))/aspect
   const dx=clamp(-(a.u+b.u)*.5*zoom/aspect,-.32,.32)*slide*ramp(.27,.47,edge)
   return {zoom,dx,dy:0}
 }
 // Bound the change in log focal length to less than the change in log
 // distance. Even at a transition between two very different compositions,
 // a pinch inward must keep drawing the subject closer. Taking the strongest
 // request preserves this slope bound, including the return to 1 at 200 m.
 const release=distance=>.62*(hypot(distance,.16)-.16)
 return function lens(state,width,height){
   const {x,z,span,yaw,pitch}=state
   const aspect=width/height
   const distant=panorama(state,aspect)
   if(span>=200)return distant
   // Reserve the same space when the poem is closed, open, or scrolling.
   // Use CSS pane dimensions including the overlap around the paper's
   // change of direction. A fold can be tall even on a landscape display.
   const lower=ramp(734,640,width)*ramp(450,535,height)*ramp(100,300,width)
   const side=ramp(1200,760,width)*(1-ramp(685,566,width)*ramp(480,609,height))
   const narrow=ramp(1.25,.52,aspect)
   const margin=max(.111,48/height)
   const limit=release(log(200/span))
   let widen=-log(clamp(aspect/.56,.435,1))
   // For a moving group the authored world-space pin is left behind.
   // Measure the interval between the figures in the vehicle's own
   // coordinates. Apply a lens shift, never a change to the saved gaze.
   const subject=window.ShanMotion?.subject?.(state)
   if(subject){
     const {track,heading}=subject
     const [u,,v]=track.offset
     const a=yaw-heading,c=cos(a),s=sin(a)
     let anchor=0,angle=0,weight=0
     for(const [cx,cz] of track.sight){
       const px=cx-u,pz=cz-v
       const z=-s*px-c*pz
       if(z<.36)continue
       const lateral=(c*px-s*pz)/(1.041*z)
       anchor+=lateral;weight++
       angle=max(angle,abs(lateral))
     }
     const fit=weight?ramp(.61,.24,angle)*ramp(1,.62,abs(pitch)):0
     const zoom=exp(-min(limit,max(widen,log(.613/aspect)*fit)))
     const dx=weight?-clamp(anchor/weight,-.162,.162)*narrow*zoom*fit/aspect:0
     return {zoom,dx,dy:-.026*narrow}
   }
   // Blend neighbouring compositions while approaching or leaving them.
   // Zoom, walk and fly all use this same continuous field.
   let cx=0,cy=0,read=0,total=0,match=0,body=0,top=0
   for(const gaze of gazes){
     const a=gaze.at
     if(abs(x-a.x)>a.span||abs(z-a.z)>a.span)continue
     const spatial=((x-a.x)**2+(z-a.z)**2)/a.span**2+
       2*(1-cos(yaw-a.yaw))+(pitch-a.pitch)**2
     const distance=log(span/a.span)
     if(spatial>=1||abs(distance)>2)continue
     const guide=measure(gaze)
     const horizontal=aspect*(1-.315*guide.read*side)/guide.extent
     const vertical=guide.h?(.931-.37*lower-margin)/guide.h:1
     // A broad span needs room for both ends, even on a tall phone.
     const fit=clamp(min(horizontal,vertical),guide.extent>1.15?.262:.355,1)
     widen=max(widen,-log(fit)*ramp(1,.025,spatial)-release(distance))
     const d=spatial+distance*distance
     const proximity=ramp(.85,.04,d)
     if(!proximity)continue
     const w=proximity/(.002+d*d)
     cx+=w*guide.cx;cy+=w*guide.cy;read+=w*guide.read
     if(guide.top!=null){body+=w;top+=w*guide.top}
     total+=w;match=max(match,proximity)
   }
   const influence=match/(total||1)
   cx*=influence;cy=cy*influence+.5*(1-match)
   read*=influence;top/=body||1;body*=influence
   const amount=ramp(200,80,span)
   const zoom=min(distant.zoom,exp(-min(widen,limit)))
   const center=max(narrow,side,body*ramp(1.93,1.14,aspect))
   const dx=(read*max((.057-.034*body)*lower,.194*side)-cx*center*zoom/aspect)*amount
   const floor=-.028*narrow-read*lower*(.118+(cy-.5)*zoom)
   const head=margin-.5-(top-.5)*zoom
   const dy=(floor*(1-body)+body*clamp(head,-.2,.24))*amount
   return {zoom,dx:dx+distant.dx,dy}
 }
}
