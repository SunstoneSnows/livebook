// Close foliage, wakes of weather, stone stair and wooden ferry landing.
// The trees branch in space. Fine sprays use a cutout atlas instead of
// putting every individual blade into the depth pass.
window.ShanShores=function(T,scene,land,zones){
'use strict'
const {min,max,sin,cos,PI,abs,hypot}=Math,tau=PI*2
let s=12341299
const r=()=>((s=Math.imul(48271,s)>>>0)/4294967296),R=(x,y)=>x+(y-x)*r(),V=(...a)=>new T.Vector3(...a)
const body=new T.Group(),gen=new T.Object3D(),wk=new T.Group()
scene.add(body,wk)
const bank=new T.Group()
body.add(bank)
const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),gBox=new T.BoxGeometry()
function group(root){
 const p=[],norm=[],c=[],idx=[]
 function part(g,position,size,color,rot){
   gen.position.fromArray(position);gen.scale.fromArray(size)
   if(rot?.isQuaternion)gen.quaternion.copy(rot)
   else gen.rotation.set(...(rot||[0,0,0]))
   gen.updateMatrix()
   const v=V(),n=V(),a=g.attributes,b=p.length/3,clr=new T.Color(color),nm=new T.Matrix3().getNormalMatrix(gen.matrix)
   for(let i=0;i<a.position.count;i++){
     v.fromBufferAttribute(a.position,i).applyMatrix4(gen.matrix)
     n.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm)
     p.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z);c.push(clr.r,clr.g,clr.b)
   }
   if(g.index)for(let j of g.index.array)idx.push(b+j)
   else for(let j=0;j<a.position.count;j++)idx.push(b+j)
 }
 function bar(a,b,t,u,col){
   const v=V(...b).sub(V(...a))
   part(new T.CylinderGeometry(u,t,v.length(),6,1,true),a.map((x,i)=>(x+b[i])*.5),[1,1,1],col,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
 }
 function box(x,y,z,w,h,d,col,angle){part(gBox,[x,y,z],[w,h,d],col,angle)}
 function done(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx)
   const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;root.add(m)
 }
 return {bar,box,part,done}
}
const B=group(bank),stone=0xc4a97d,wood=0x684026,dark=0x41271a,red=0xaa4223
// The river wall is cut at the stair instead of an abrupt rectangular cliff.
const tread=z=>9.025-.17*max(0,min(48,Math.floor((z-26)/.368)))
for(let i=0;i<49;i++){
 const z=26.18+i*.368,y=tread(z)
 const tint=new T.Color(stone).multiplyScalar(R(.61,1.04))
 B.box(60,y-.71,z,6.65,1.42,.367,tint)
 for(const a of [-1,1]){
   const x=60+a*3.47
   B.box(x,y-.49,z,.39,1.39,.37,0x867360)
   if(i%4===0){
     B.box(x,y+.513,z,.179,1.108,.176,dark)
     B.box(x,y+1.06,z,.23,.088,.237,wood)
     if(i<48)for(const level of [.53,.93])B.bar([x,y+level,z],[x,y+level-.68,z+1.472],.066,.066,wood)
   }
 }
}
for(let i=0;i<12;i++){
 let z=44.12+.325*i
 B.box(56.87,.73,z,29,.23,.32,new T.Color(wood).multiplyScalar(R(.68,1.34)))
}
for(let i=0;i<17;i++){
 const x=43+i*1.759
 for(const z of [44.18,47.54])B.bar([x,-.48,z],[x,1.41,z],.162,.151,wood)
 if(i%4===0){
   B.bar([x,.65,47.55],[x,3.65,47.55],.09,.07,dark)
   B.box(x,3.48,47.55,.915,.097,.1,wood)
   B.part(new T.SphereGeometry(.29,12,9),[x+.243,3.086,47.54],[1,1.29,1],red)
 }
}
const rock=new T.DodecahedronGeometry(1)
for(let i=0;i<556;i++){
 const x=R(4,114),z=R(29,57)
 if(abs(x-60)<4.4||x>=42&&x<=73&&z>41)continue
 const h=land.height(x,z)
 if(h<-.9||h>9.8)continue
 const k=R(.61,2.23)
 B.part(rock,[x,h-.39*k,z],[k*1.32,k*.97,k*.81],new T.Color(r()<.38?0x725740:0x52645c).multiplyScalar(R(.56,1.24)),[R(-.5,.5),r()*6,R(-.5,.5)])
}
B.done()
const ferry=TradeShip(T,0,1);ferry.position.set(50,0,49.69);bank.add(ferry)
const quay={name:'江津',x:60,y:0,z:38,root:bank,range:34,build(){},model:{floor(x,z){
 return abs(x)<3.4&&z>=-12&&z<=6?tread(z+38):z>6&&z<10&&x>-17.5&&x<11.4?.85:null
}}}
zones.unshift(quay)
// Individual spray shapes are drawn only once. Every tree gets a different
// arrangement of branches, embroidered edges and gaps of light.
const atlas=document.createElement('canvas')
atlas.width=atlas.height=512
const ctx=atlas.getContext('2d')
for(let i=0;i<1600;i++){
 const a=r()*tau,d=232*Math.sqrt(r())*(.91+.09*sin(a*12)),x=256+d*cos(a),y=256+d*sin(a)
 ctx.save();ctx.translate(x,y);ctx.rotate(a+R(-1,1))
 const v=Math.floor(R(134,255))
 ctx.fillStyle='rgb('+v+','+v+','+v+')'
 ctx.beginPath();ctx.moveTo(-7,0);ctx.quadraticCurveTo(6,-12,21,0);ctx.quadraticCurveTo(5,10,-7,0);ctx.fill();ctx.restore()
}
const map=new T.CanvasTexture(atlas)
const leaves=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.41})
const clock={value:0}
leaves.onBeforeCompile=shader=>{
 shader.uniforms.breeze=clock
 shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  vec3 ambientP=(instanceMatrix*vec4(transformed,1.)).xyz;
  transformed.x+=.044*sin(breeze*1.72+.42*ambientP.z+.87*ambientP.x)*uv.y;
  #include <project_vertex>`)
}
const sprays=[],F=group(body)
function branch(x,y,z,size,color){
 const leavesAt=(pos,k)=>{
  for(let a=0;a<24;a++){
   const f=r()*tau,t=Math.sqrt(r()),ox=k*cos(f)*t,oz=k*sin(f)*t
   sprays.push([pos[0]+ox,pos[1]+k*(.58-t*.6+R(-.2,.28)),pos[2]+oz,k*R(.62,1.16),new T.Color(color).multiplyScalar((1.44-.62*t)*R(.84,1.47))])
  }
 }
 let A=[x,y-.4,z],B=[x+.23,y+size*2.64,z-.24],C=[x-.45,y+size*4.91,z]
 F.bar(A,B,.26*size,.161*size,dark);F.bar(B,C,.172*size,.086*size,dark)
 for(let i=0;i<13;i++){
   const h=i/13,a=i*2.4+r(),k=(1-h*.49)*size*1.83
   const start=B.map((x,j)=>x+(C[j]-x)*h)
   const p=[start[0]+cos(a)*k,start[1]+.67*size,start[2]+sin(a)*k]
   F.bar(start,p,.108*size,.064*size,dark)
   for(const sign of [-1,1]){
     const end=[p[0]+cos(a+sign*.83)*k*.62,p[1]+R(.28,.91)*size,p[2]+sin(a+sign*.83)*k*.62]
     F.bar(p,end,.063*size,.017*size,dark);leavesAt(end,k*.54)
   }
 }
}
for(const a of [-1,1]){
 branch(60+a*14.72,9,18,1.27,0xb64618)
 branch(60+a*23,9,23,1.15,0xe7a432)
 branch(60+a*13,9,-10,1.45,0x69752c)
}
F.done()
const foliage=new T.InstancedMesh(new T.PlaneGeometry(),leaves,sprays.length)
sprays.forEach(([x,y,z,k,c],i)=>{
 gen.position.set(x,y,z);gen.scale.set(k*1.41,k,1)
 gen.rotation.set(-R(.23,1.55),r()*tau,R(-.3,.3),'YXZ');gen.updateMatrix()
 foliage.setMatrixAt(i,gen.matrix);foliage.setColorAt(i,c)
})
foliage.receiveShadow=foliage.castShadow=true
body.add(foliage)
// A moving veil of snow in a fixed volume around the pavilion.
const snowGeo=new T.BufferGeometry(),snowfall=new Float32Array(6200*3)
for(let i=0;i<snowfall.length;i+=3){snowfall[i]=R(-54,54);snowfall[i+1]=R(0,62);snowfall[i+2]=R(-38,65)}
snowGeo.setAttribute('position',new T.BufferAttribute(snowfall,3))
const snow=new T.Points(snowGeo,new T.ShaderMaterial({
 uniforms:{time:clock,weight:{value:0}},transparent:true,depthWrite:false,
 vertexShader:`uniform float time,weight;varying float vis;void main(){
  vec3 p=position;
  p.y=mod(p.y-time*(.7+fract(p.x)*1.13),62.);
  p.x+=sin(p.y*.29+time*.73)*.7+time*.013;
  vec4 eye=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*eye;gl_PointSize=clamp(46./(-eye.z),1.,5.);vis=weight*.74*(1.-smoothstep(29.,87.,-eye.z));
 }`,
 fragmentShader:`varying float vis;void main(){gl_FragColor=vec4(1.,.99,.92,vis*(1.-smoothstep(.16,.5,length(gl_PointCoord-.5))));}`
}))
snow.position.set(1170,0,0);scene.add(snow)
return {update(t,dt,v){
 const d=hypot(v.x-60,v.z-15)
 body.visible=d<max(170,v.span*1.53)
 foliage.visible=d<195&&v.span<416
 ferry.position.y=.043*sin(t*1.7)
 const fall=max(0,min(1,(v.snow-.34)/.66))
 snow.visible=fall>0
 snow.material.uniforms.weight.value=fall*fall*(3-2*fall)
 clock.value=t
}}
}
