// node scroll/tests/terrain.cjs — real mesh, mixed resolutions and picking.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const env=vm.createContext({})
env.window=env
for(const file of ['src/vendor/lake-three.js','src/expanse/land.js','src/expanse/horizon.js','src/expanse/channel.js','src/expanse/border.js','src/expanse/places.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),env,{filename:file})
}
const {THREE:T,ShanLand}=env
const uniforms={focus:{value:new T.Vector3()},scale:{value:1}}
// Exercise the same interruptible construction as opening the panorama.
const build=ShanLand.steps(T,new T.Scene(),uniforms)
let result=build.next(),slices=0
while(!result.done){
 slices++
 result=build.next()
}
const land=result.value,tiles=land.terrain.children
assert(slices>=tiles.length/2,'terrain must yield between small batches')
// The panorama extends only to the east. The coarse rows end on the next
// 400-unit tile, so the two shorelines no longer have mirror-image edges.
const east=2200+env.ShanPlaces.scroll.extra,farEast=(Math.floor(east/400)+1)*400
const extent=width=>{
 const xs=tiles.filter(o=>o.geometry.parameters.width===width)
   .map(o=>o.geometry.attributes.position.getX(0))
 return [Math.min(...xs),Math.max(...xs)+width]
}
assert.deepEqual(extent(200),[-2200,east])
assert.deepEqual(extent(400),[-2400,farEast])
// A scenic ridge must not bury the boat or doorway a visitor can approach.
for(const {pin:[x,y,z],id} of env.ShanPlaces.spots){
 const ground=land.height(x,z)
 assert(ground<=y-.18, id+' hidden by terrain at '+[x,z]+': '+ground+' vs '+y)
}
// The large peaks stay put as the eye descends, including an interrupted
// flight and return. Only the air between eye and crest can change.
const beyond=new T.Scene(),horizon=env.ShanHorizon(T,beyond,land)
const ridges=['山外 · 前岭','山外 · 分水岭'].map(name=>beyond.getObjectByName(name))
const brush=ridges[0].children[0].material
assert.notEqual(brush,tiles[0].material)
function bounds(span,eye,snow=0){
 horizon.update(0,{span,night:0,snow},{position:{y:eye}})
 return ridges.map(r=>{
   assert.equal(r.visible,brush.opacity>0)
   return new T.Box3().setFromObject(r).getSize(new T.Vector3()).toArray()
 })
}
const heights=bounds(2250,2400)
assert(heights.every(a=>a.every(x=>x>0&&Number.isFinite(x))))
assert(heights[1][1]>330)
for(const span of [640,275,112,58,34,196,2250]){
 assert.deepEqual(bounds(span,span*.55),heights)
 if(span===58)assert(brush.opacity>0&&brush.opacity<1)
 if(span===34)assert.equal(brush.opacity,0)
}
bounds(180,120,1)
assert.equal(brush.opacity,0)
assert.equal(tiles[0].material.opacity,1)
bounds(2250,2400)
assert.equal(brush.opacity,1)
// Downstream forests, homes and boats all consume this sequence.
assert.deepEqual(Array.from({length:3},land.random),[.6576507207937539,.30209719599224627,.5712269665673375])
const original=new Map(),boundaries=new Map(),arrays=new Set()
for(const o of tiles){
 const g=o.geometry,p=g.attributes.position
 const {width,height,widthSegments:w,heightSegments:h}=g.parameters
 original.set(o,g.index)
 arrays.add(g.index.array)
 assert.equal(p.count,(w+1)*(h+1))
 if(width===200){
   const x=p.getX(0),z=p.getZ(0)
   assert.equal(w,Math.abs(x)<600&&z>=-200&&z<200?128:64)
 }
 for(const a of Object.values(g.attributes)){
   arrays.add(a.array)
   assert(a.array.every(Number.isFinite))
 }
 for(let i=0;i<p.count;i+=79){
   assert.equal(p.getX(i),p.getX(0)+width*(i%(w+1))/w)
   assert.equal(p.getZ(i),p.getZ(0)+height*Math.floor(i/(w+1))/h)
   assert.equal(p.getY(i),Math.fround(land.height(p.getX(i),p.getZ(i))))
 }
}
// Find unpaired edges along the four sides, including the vertical
// triangles that join a fine edge to its neighbour's coarser chord.
function boundary(g){
 if(boundaries.has(g.index))return boundaries.get(g.index)
 const {widthSegments:w,heightSegments:h}=g.parameters,row=w+1,n=row*(h+1)
 const edges=new Map(),a=g.index.array
 function edge(i,j){
   if(i>j){const t=i;i=j;j=t}
   if(j>=row&&i<row*h&&!(i%row===0&&j%row===0)&&!(i%row===w&&j%row===w))return
   const k=i*n+j
   if(!edges.delete(k))edges.set(k,[i,j])
 }
 for(let i=0;i<a.length;i+=3){
   const b=a[i],c=a[i+1],d=a[i+2]
   assert(b<n&&c<n&&d<n)
   edge(b,c);edge(c,d);edge(d,b)
 }
 const sides=Array.from(edges.values())
 boundaries.set(g.index,sides)
 return sides
}
function survey(x,z,span){
 const joins=new Set()
 uniforms.focus.value.set(x,0,z);uniforms.scale.value=span
 let triangles=0
 for(const o of tiles){
   const g=o.geometry,p=g.attributes.position
   o.onBeforeRender()
   arrays.add(g.index.array)
   triangles+=g.index.count/3
   for(const [a,b] of boundary(g)){
     if(p.getY(a)<-.03&&p.getY(b)<-.03)continue
     const X=(p.getX(a)+p.getX(b))/2,Z=Math.abs((p.getZ(a)+p.getZ(b))/2)
     if(Z===1400||Z>600&&(X===-2400||X===farEast))continue
     if(Z<600&&(X===-2200||X===east)||Z===600&&(X< -2200||X>east))continue
     const key=[p.getX(a),p.getY(a),p.getZ(a),p.getX(b),p.getY(b),p.getZ(b)].join(',')
     if(!joins.delete(key))joins.add(key)
   }
   o.onAfterRender()
   assert.equal(g.index,original.get(o),'A render pass changed the pick mesh')
 }
 assert.equal(joins.size,0,'Open seam '+joins.values().next().value)
 return triangles
}
const ray=new T.Raycaster(new T.Vector3(143.15,400,-163.42),new T.Vector3(0,-1,0))
const pick=()=>ray.intersectObject(land.terrain,true)[0].point.y
const before=pick(),near=survey(60,6,56),far=survey(0,0,2400)
survey(-735,-88,15)
survey(env.ShanPlaces.scroll.bridge,6,64)
survey(env.ShanPlaces.scroll.sky,-224,46)
assert.equal(survey(60,6,56),near)
assert.equal(pick(),before)
assert(far<460000&&far<near)
const bytes=Array.from(arrays).reduce((sum,a)=>sum+a.byteLength,0)
assert(bytes<34*1024*1024)
console.log('Terrain passed.',{tiles:tiles.length,near,far,bytes})
