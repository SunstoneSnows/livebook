// A surface inside the scene can carry another view. Both sets of actors
// keep moving. The screen-to-sheet transform is recalculated from the
// physical model, so the same transition works when the paper is off axis,
// the carving is turned, or a phone changes orientation midway through.
window.ShanThrough=(()=>{
 'use strict'
 const {abs,min,max,hypot,cos}=Math
 const ease=(a,b,x)=>{const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
 const mix=(a,b,k)=>a+(b-a)*k
 function make(a,b,world){
   for(const returning of [false,true]){
     const carrier=returning?b:a,place=returning?a:b
     if(carrier.desk&&hypot(place.x-302,place.z-153)<6&&place.span<48&&world.shop?.model?.sheet())
       return {carrier,place,returning,paper:true}
     if(carrier.piece&&carrier.piece.kind!=='clay'&&carrier.grasp>.99&&
       ['all','left'].includes(carrier.piece.name)&&cos(carrier.piece.spin)>.47&&
       abs(carrier.piece.tip)<.93&&hypot(place.x-585,place.z-107)<5&&place.span<23)
       return {carrier,place,returning,paper:false}
   }
 }
 function windowCorners(world){
   const item=world.studio.model.item
   item.updateWorldMatrix(true,false)
   return [[-.176,.227],[.216,.227],[.216,.085],[-.176,.085]].map(([x,y])=>
     new THREE.Vector3(x,y,.175).applyMatrix4(item.matrixWorld).toArray())
 }
 function project(world,corners){
   return corners.map(a=>{const p=world.project(...a);return [p.u,1-p.v]})
 }
 // Compute the exact inverse projective transform for a quadrilateral.
 // Coordinates on the image have their origin at the lower left.
 function inverse(o){
   const [[x3,y3],[x2,y2],[x1,y1],[x0,y0]]=o
   const ax=x1-x2,ay=y1-y2,bx=x3-x2,by=y3-y2
   const dx=x0-x1+x2-x3,dy=y0-y1+y2-y3
   const det=ax*by-bx*ay
   if(abs(det)<1e-9)return null
   const g=(dx*by-bx*dy)/det,h=(ax*dy-dx*ay)/det
   return new THREE.Matrix3().set(x1-x0+g*x1,x3-x0+h*x3,x0,
     y1-y0+g*y1,y3-y0+h*y3,y0,g,h,1).invert()
 }
 function onSheet(world,u,v){
   const box=world.shop?.model?.sheet()
   if(!box)return false
   const matrix=inverse(project(world,box))
   if(!matrix)return false
   const a=new THREE.Vector3(u,1-v,1).applyMatrix3(matrix)
   return abs(a.x/a.z-.5)<.455&&abs(a.y/a.z-.5)<.47
 }
 function frame(p,world,dpr,now,t){
   const f=p.flight,m=f.inlay
   const phase=max(0,min(1,(now-f.start)/f.duration))
   const r=m.returning?1-phase:phase
   const {width:w,height:h}=p
   const site=m.place,approach=ease(.09,1,r)
   const eye={...site,span:site.span*(1+(1-approach)*(m.paper?.31:.29))}
   const width=roundToEven(w,min(1,1376/max(w,h)))
   const height=roundToEven(h,width/w)
   const other=world.pose(eye,0,width,height,dpr*width/w)
   world.render(t,0,other,{ridge:true,force:true,hush:0,moving:true})
   const view=world.pose(m.carrier,p.left,w,h,dpr)
   const vertices=m.paper?world.shop.model.sheet():windowCorners(world)
   if(!vertices)return null
   let points=project(world,vertices)
   const axes=points.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0])
   const camera=world.vision.camera,coeff=camera.projectionMatrix.elements
   const shift=ease(.012,.711,r)
   const ratio=m.paper?2.03:2.49
   const z=1+(ratio-1)*shift
   // Move towards the inscribed face, keeping its own depth and parallax.
   // Both the reflection camera and the composite see this principal point.
   coeff[0]*=z;coeff[5]*=z
   coeff[8]=coeff[8]*z+2*(axes[0]-.5)*(z-1+shift)
   coeff[9]=coeff[9]*z+2*(axes[1]-.5)*(z-1+shift)
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   points=project(world,vertices)
   const spread=ease(m.paper?.355:.236,.95,r)
   const limits=[[0,1],[1,1],[1,0],[0,0]]
   const corners=points.map((pt,i)=>pt.map((v,j)=>mix(v,limits[i][j],spread)))
   const map=inverse(corners)
   if(!map)return null
   const ratioU=(hypot(...edge(corners,0,1,w,h))+hypot(...edge(corners,2,3,w,h)))/
     max(.001,hypot(...edge(corners,0,3,w,h))+hypot(...edge(corners,1,2,w,h)))*h/w
   view.inlay={map,phase:r,fitX:min(1,ratioU),fitY:min(1,1/ratioU),paper:m.paper}
   m.dominant=r>.51?eye:m.carrier
   return view
 }
 function edge(c,a,b,w,h){return [(c[a][0]-c[b][0])*w,(c[a][1]-c[b][1])*h]}
 function roundToEven(n,k){return max(2,Math.round(n*k/2)*2)}
 return {make,frame,inverse,onSheet}
})()
