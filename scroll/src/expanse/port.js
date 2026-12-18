// Scene adapter for the free-roaming Song reach, no tutorial clock.
window.ShanPort=function ShanPort(T,scene,land){
 const steps=ShanPort.prepare(T,scene,land)
 let state
 do{state=steps.next()}while(!state.done)
 return state.value
}
// The same ordered stream builds a direct visit or a distant approach.
// All random generators, scene transforms and collision boxes are local.
window.ShanPort.prepare=function* prepare(T,scene,land){
 'use strict'
 const era=4,seed=12381,solids=[],vec=(...a)=>new T.Vector3(...a)
 const {max,min,sin,cos,abs}=Math
 let s=seed
 function random(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
 function glow(){}
 function addSolid(...a){solids.push(a)}
 function deck(x){return 1.15+4*max(0,1-(x/12.5)**2)}
 // Keep Three's area weighting and Float32 rounding at shared vertices.
 // A quay has over 200k vertices, so visit its indexed faces in batches.
 function* normalize(src,out,offset){
   for(let i=0;i<src.length;i+=3){
     const x=src[i],y=src[i+1],z=src[i+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1)
     out[offset+i]=x*k;out[offset+i+1]=y*k;out[offset+i+2]=z*k
     if((i+3)%196608===0)yield
   }
 }
 function* normals(g){
   const p=g.attributes.position.array,index=g.index.array
   const n=new Float32Array(p.length)
   // The quay is already a contiguous Float32 mesh. Retain the same
   // winding and per-face rounding as Three's (C - B) cross (A - B).
   for(let i=0;i<index.length;i+=3){
     const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
     const ax=p[a]-p[b],ay=p[a+1]-p[b+1],az=p[a+2]-p[b+2]
     const cx=p[c]-p[b],cy=p[c+1]-p[b+1],cz=p[c+2]-p[b+2]
     const x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax
     n[a]+=x;n[a+1]+=y;n[a+2]+=z
     n[b]+=x;n[b+1]+=y;n[b+2]+=z
     n[c]+=x;n[c+1]+=y;n[c+2]+=z
     if((i+3)%98304===0)yield
   }
   yield* normalize(n,n,0)
   g.setAttribute('normal',new T.BufferAttribute(n,3))
 }
 // Batch repeated architectural details by their *surface*, preserving the
 // original transform of the parent. A single beam costs no draw call.
 function* bake(group){
   const bins=new Map()
   group.updateWorldMatrix(true,true)
   const inverse=group.matrixWorld.clone().invert()
   const m=new T.Matrix4(),identity=new T.Matrix4(),nm=new T.Matrix3(),pos=vec(),normal=vec()
   // Count first, then fill each final attribute directly. The large quay
   // no longer needs several growing JS arrays and a second full copy.
   group.traverse(o=>{
     if(!o.isMesh)return
     const g=o.geometry,mat=Array.isArray(o.material)?o.material[0]:o.material
     const unlit=mat.isMeshBasicMaterial||mat.emissive?.getHex()>0
     const key=[!!unlit,mat.map?.uuid||'',mat.transparent?mat.opacity:1,mat.alphaTest||0].join(':')
     if(!bins.has(key))bins.set(key,{mat,unlit,parts:[],vertices:0,indices:0})
     const b=bins.get(key)
     b.parts.push([o,mat]);b.vertices+=g.attributes.position.count
     b.indices+=g.index?.count??g.attributes.position.count
   })
   group.clear()
   for(const {mat,unlit,parts,vertices,indices} of bins.values()){
     const p=new Float32Array(vertices*3),n=new Float32Array(vertices*3),c=new Float32Array(vertices*3)
     const uv=mat.map?new Float32Array(vertices*2):null
     const idx=vertices>=65536?new Uint32Array(indices):new Uint16Array(indices)
     let base=0,offset=0,budget=0
     for(const [o,material] of parts){
       const g=o.geometry,a=g.attributes
       const street=g.index&&a.position.count>32768&&a.position.array instanceof Float32Array&&!a.normal
       if(!a.normal){
         if(street)yield* normals(g)
         else g.computeVertexNormals()
       }
       m.multiplyMatrices(inverse,o.matrixWorld);nm.getNormalMatrix(m)
       const col=material.color||new T.Color(1,1,1),em=material.emissive,lit=material.emissiveIntensity||1
       const r=col.r+(em?em.r*lit:0),v=col.g+(em?em.g*lit:0),l=col.b+(em?em.b*lit:0)
       const C=a.color
       // Whole streets have already been laid out and painted in this
       // frame. Copy these attributes in bulk, keeping the final unit
       // normal operation (the caller packs them into signed bytes).
       if(street&&m.equals(identity)&&r===1&&v===1&&l===1&&C&&(!uv||a.uv)){
         p.set(a.position.array,base*3);c.set(C.array,base*3)
         if(uv)uv.set(a.uv.array,base*2)
         yield* normalize(a.normal.array,n,base*3)
       }else for(let i=0;i<a.position.count;i++){
         const j=base+i
         pos.fromBufferAttribute(a.position,i).applyMatrix4(m).toArray(p,j*3)
         normal.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm).toArray(n,j*3)
         c[j*3]=C?C.getX(i)*r:r;c[j*3+1]=C?C.getY(i)*v:v;c[j*3+2]=C?C.getZ(i)*l:l
         if(uv){uv[j*2]=a.uv?.getX(i)||0;uv[j*2+1]=a.uv?.getY(i)||0}
         if(++budget===16384){budget=0;yield 'batch'}
       }
       if(g.index&&base===0){idx.set(g.index.array);offset=g.index.count}
       else if(g.index)for(const i of g.index.array)idx[offset++]=base+i
       else for(let j=0;j<a.position.count;j++)idx[offset++]=base+j
       base+=a.position.count
     }
     const g=new T.BufferGeometry()
     for(const [k,arr,len] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])
       if(arr)g.setAttribute(k,new T.BufferAttribute(arr,len))
     g.setIndex(new T.BufferAttribute(idx,1))
     const material=new (unlit?T.MeshBasicMaterial:T.MeshLambertMaterial)({vertexColors:true,side:T.DoubleSide,map:mat.map||null,opacity:mat.opacity,transparent:mat.transparent,alphaTest:mat.alphaTest||0})
     const mesh=new T.Mesh(g,material)
     mesh.castShadow=!unlit&&!mat.transparent;mesh.receiveShadow=!unlit
     group.add(mesh)
   }
   scene.add(group)
   return group
 }
 const uniforms={clock:{value:0},twilight:{value:0},boatZ:{value:22},speed:{value:.5},tap:{value:vec(0,0,-8)},sunDir:{value:vec(-.29,.145,-1).normalize()}}
 const ctx={T,scene,land,era,seed,random,bake,addSolid,glow,deck,solids,uniforms,progressive:true}
 const shore=yield* buildShore.prepare(ctx)
 yield 'shore'
 const houses=yield* buildHouses.prepare(ctx)
 yield 'houses'
 const river=yield* buildRiver.prepare(ctx)
 yield 'river'
 const lives=yield* buildLives.prepare(ctx)
 const cam={position:vec()}
 const tackle=window.ShanMast?.bind(T,river)
 return {blocks:solids, floor(x,z){
   if(shore.floor)return shore.floor(x,z)
   if(abs(z)>130||abs(x)>111)return null
   if(abs(z)<3.55&&abs(x)<12.5)return deck(x)
   return abs(x)>=8.25?1.15:0
 },update(t,dt,near,camera,hush,ride,view){
   uniforms.clock.value=t
   cam.position.copy(camera.position).sub(scene.position)
   const boatZ=ride?.id==='barge'?ride.m:22-t*1.13+Math.floor((t*1.13+60)/164)*164
   const mast=tackle?ShanMast.position(ride,boatZ,t):min(1,max(0,(abs(boatZ+1)-9)/11))
   const story={boatZ,mast,alarm:max(0,1-abs(boatZ-10)/18)}
   uniforms.boatZ.value=boatZ
   shore.update(t);houses.update(t);river.update(t,dt,cam,story);lives.update(t,dt,cam,story)
   tackle?.(camera,ride,view)
 }}
}
