// Lightweight solid modelling in metres. A tool shares its surfaces and
// materials across the whole room, but leaves articulated parts separate.
window.ShanBrush=function(T,root,seed){
 'use strict'
 seed??=301
 const {cos,sin,PI,hypot,abs,min,max}=Math,tau=PI*2,V=(...a)=>new T.Vector3(...a)
 const mix=(a,b,k)=>a+(b-a)*k
 const tween=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 const rand=(a=0,b=1)=>mix(a,b,(seed=seed*48271%2147483647)/2147483647)
 const any=options=>options[Math.floor(rand()*options.length)]
 const colors=new Map()
 const paint=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const light=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 function group(parent=root,name='',x=0,y=0,z=0){
   const g=new T.Group();parent.add(g);g.name=name;g.position.set(x,y,z);return g
 }
 function batch(){
   const pos=[],col=[],faces=[]
   function pen(p,c,k=1){
     if(!colors.has(c))colors.set(c,new T.Color(c))
     const q=colors.get(c)
     pos.push(...p);col.push(q.r*k,q.g*k,q.b*k)
   }
   function cloth(n,m,fn,c,k=1,flip=false){
     const from=pos.length/3
     for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
       const u=i/n,v=j/m,o=from+j*(n+1)+i
       pen(fn(u,v,i,j),typeof c==='function'?c(u,v,i,j):c,typeof k==='function'?k(u,v,i,j):k)
       if(i&&j){
         if(flip)faces.push(o,o-n-1,o-1,o-n-1,o-n-2,o-1)
         else faces.push(o,o-1,o-n-1,o-n-1,o-1,o-n-2)
       }
     }
   }
   function plane(a,b,d,e,c,k=1){
     const j=pos.length/3
     pen(a,c,k);pen(b,c,k);pen(d,c,k);pen(e,c,k)
     faces.push(j,j+1,j+2,j,j+2,j+3)
   }
   function box(x,y,z,w,h,d,c,angle=0,tilt=0){
     const a=cos(angle),b=sin(angle),s=sin(tilt),t=cos(tilt)
     const p=(i,j,l)=>{
       const u=(w*i*t-h*j*s)*.5
       return [x+u*a+d*l*.5*b,y+(h*j*t+w*i*s)*.5,z+d*l*.5*a-u*b]
     }
     for(const l of [-1,1]){
       plane(p(-l,-1,l),p(l,-1,l),p(l,1,l),p(-l,1,l),c)
       plane(p(l,-1,l),p(l,-1,-l),p(l,1,-l),p(l,1,l),c,.91)
       plane(p(-l,l,1),p(l,l,1),p(l,l,-1),p(-l,l,-1),c,l>0?1.06:.68)
     }
   }
   function branch(a,b,r,c,end=r,n=6){
     const q=V(...b).sub(V(...a)),dir=q.clone().normalize()
     if(q.lengthSq()<1e-10)return
     const s=V(...(abs(dir.y)>.92?[0,0,1]:[0,1,0])).cross(dir).normalize(),t=dir.clone().cross(s)
     cloth(n,1,(u,v)=>{
       const R=mix(r,end,v),x=R*cos(tau*u),y=R*sin(tau*u)
       return [a[0]+q.x*v+s.x*x+t.x*y,a[1]+q.y*v+s.y*x+t.y*y,a[2]+q.z*v+s.z*x+t.z*y]
     },c)
   }
   function cord(points,r,c,end=r,n=5){
     const l=points.length-1
     for(let i=0;i<l;i++)branch(points[i],points[i+1],mix(r,end,i/l),c,mix(r,end,(i+1)/l),n)
   }
   function oval(x,y,z,a,b,d,c,n=10,tilt=0){
     const s=sin(tilt),t=cos(tilt)
     cloth(n,Math.ceil(n/2),(u,v)=>{
       const f=sin(v*PI),dx=a*f*cos(tau*u),dy=-b*cos(PI*v)
       return [x+dx*t-dy*s,y+dx*s+dy*t,z+d*f*sin(tau*u)]
     },c,1,true)
   }
   function rings(stations,c,n=14){
     cloth(n,stations.length-1,(u,v,i,j)=>{
       const [x,y,z,r,d=r,lean=0]=stations[j]
       return [x+r*cos(u*tau),y+lean*cos(u*tau),z+d*sin(u*tau)]
     },c,1,true)
   }
   function finish(name,parent=root,material=paint){
     if(!pos.length)return null
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
     geo.setIndex(faces);geo.computeVertexNormals();geo.computeBoundingSphere()
     const model=new T.Mesh(geo,material);model.name=name
     model.receiveShadow=model.castShadow=material===paint;parent.add(model)
     return model
   }
   return {plane,box,branch,cord,oval,cloth,rings,finish}
 }
 return {batch,group,rand,any,mix,tween,paint,light}
}

 // A brushful of new leaves. Draw each blade from a midrib and two
 // unequal edges, gathering the blades along bowed, thinning shoots.
ShanBrush.willowInk=function(T,rand){
   const {sin,cos,abs,exp,sqrt,atan2}=Math,tau=2*Math.PI,sides=[-1,1]
   const canvas=document.createElement('canvas')
   canvas.width=1024;canvas.height=512
   const p=canvas.getContext('2d')
   function leaf(x,y,size,a,w){
     p.save();p.translate(x,y);p.rotate(a)
     const gain=rand(.55,1.07)
     const colour=k=>'rgb('+Math.floor(211*gain*k)+','+Math.floor(254*gain*k)+','+Math.floor(225*gain*k)+')'
     const dx=size*rand(-.32,.28)
     for(const s of sides){
       p.beginPath();p.moveTo(0,0)
       p.quadraticCurveTo(dx*.565+w*s,size*.39,dx,size)
       p.quadraticCurveTo(dx*.565,size*.52,0,0)
       p.fillStyle=colour(s===1?1:.81);p.fill()
     }
     p.restore()
   }
   p.lineCap='round'
   for(let j=0;j<2;j++){
     p.save();p.translate(j*512,0)
     const n=j?7:15
     for(let i=0;i<n;i++){
       const spread=(i/(n-1)-.5)*392
       const h=rand(345,480)-abs(spread)*rand(.13,.56)
       const seed=rand(0,tau)
       const count=Math.round(h/rand(8,14))
       const stem=t=>[256+spread*(1-exp(-6*t))+(17*sin(t*9+seed)+6*cos(17*t-seed))*sqrt(t),3+t*h]
       for(let k=0;k<count;k++){
         const t=k/count,[x,y]=stem(t),[a,b]=stem((k+1)/count)
         p.lineWidth=(j?2.18:3.06)-1.33*t
         p.beginPath();p.moveTo(x,y);p.lineTo(a,b);p.strokeStyle='#829045';p.stroke()
         if(k<1)continue
         const dir=k%2?1:-1
         leaf(x,y,rand(18,43)*(1.13-t*.31),dir*rand(.243,1.059)-atan2(a-x,b-y)*.47,rand(3,8))
       }
     }
     p.restore()
   }
   const tex=new T.CanvasTexture(canvas)
   tex.colorSpace=T.SRGBColorSpace
   tex.anisotropy=4
   return tex
 }
