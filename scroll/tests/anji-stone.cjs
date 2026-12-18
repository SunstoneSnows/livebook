// From scroll/: node tests/anji-stone.cjs. Only test the actual static stone mesh.
'use strict'
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const env=vm.createContext({});env.window=env
const base=require('node:path').resolve(__dirname,'..')
for(const file of ['src/vendor/lake-three.js','src/expanse/places.js','src/expanse/brush.js','src/expanse/land.js','src/expanse/anji.js'])
  vm.runInContext(fs.readFileSync(base+'/'+file,'utf8'),env,{filename:file})
const {THREE:T,ShanLand,ShanAnji}=env,root=new T.Group(),scene=new T.Scene()
root.position.set(-109.375,0,243.75)
ShanAnji(T,root,ShanLand(T,scene,{}))
const stone=root.getObjectByName('洨河 · 敞肩石拱与石栏')
assert(stone)
const {attributes:{position:p},index:idx}=stone.geometry
const {min,max,abs,sqrt,sin,asin}=Math
const bins=new Map()
for(let i=0;i<idx.count;i+=3){
  const tri=[0,1,2].map(k=>{const j=idx.getX(i+k);return [p.getX(j),p.getY(j),p.getZ(j)]}).sort((a,b)=>a[0]-b[0])
  const [a,b,c]=tri
  for(let j=Math.floor(a[0]*4);j<=Math.floor(c[0]*4);j++){
    if(!bins.has(j))bins.set(j,[])
    bins.get(j).push(tri)
  }
}
// Slice the triangle soup at x. The projections of the resulting segments
// are precisely the blocked rays along Z (holes) or along Y (soffit).
function cut(x){
  const lines=[]
  function lerp(a,b){
    const t=(x-a[0])/(b[0]-a[0])
    return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
  }
  for(const [a,b,c] of bins.get(Math.floor(x*4))){
    if(a[0]>x||c[0]<=x)continue
    const q=lerp(a,c),r=x<b[0]?lerp(a,b):lerp(b,c)
    lines.push(q[0]<r[0]?[q,r]:[r,q])
  }
  return lines
}
function merge(raw){
  const result=[]
  for(const [a,b] of raw.sort((m,n)=>m[0]-n[0])){
    const last=result.at(-1)
    if(!last||a>last[1]+1e-6)result.push([a,b])
    else last[1]=max(b,last[1])
  }
  return result
}
function holes(lines){
  const covered=merge(lines.map(([a,b])=>[a[0],b[0]]))
  const gaps=[]
  let top=0
  for(const [l,r] of covered){
    if(l>top+.00001)gaps.push([top,l])
    top=max(top,r)
  }
  return gaps
}
function under(lines,h){
  const raw=[]
  for(const [[y,z],[v,w]] of lines){
    if(y>h||v<=0)continue
    const t=v<=h?w:z+(h-y)*(w-z)/(v-y)
    raw.push([min(z,t),max(z,t)])
  }
  return merge(raw)
}
const R=37.02**2/(8*7.23)+7.23/2,cy=7.84-R,theta=asin(18.51/R)
const crown=x=>cy+sqrt(R*R-x*x)
const half=x=>4.5+.3*(x/18.51)**2
const spans=[[-19.65,3.81,3.5],[-14.46,2.85,1.60],[0,37.02,7.7],[14.46,2.85,1.60],[19.65,3.81,3.5]]
const waterGap=[],sight=[],cracks=[]
for(const [x,w,h] of spans){
  const openings=holes(cut(x)),hit=openings.find(([lo,hi])=>hi-lo>h&&(x===0?lo===0:lo>0))
  assert(hit,'No opening at x='+x)
  console.log('Transverse clearance at x='+x,(hit[1]-hit[0]).toFixed(4),'m')
  if(!x)assert(abs(hit[1]-7.84)<.01,'Main crown height')
}
for(let i=0;i<5000;i++){
  const x=-25+(i+.5)*.01,lines=cut(x),aperture=holes(lines)
  const gap=aperture.find(([lo,hi])=>lo===0&&hi>.5)
  if(gap)waterGap.push(x)
  for(const [lo,hi] of aperture){
    if(lo===0||hi-lo<.0001||hi>ShanAnji.deck(x)-.32)continue
    if(abs(x)>13.03&&abs(x)<15.89&&lo>4||abs(x)>17.74&&abs(x)<21.56&&lo>1){
      sight.push([x,lo,hi])
    }else cracks.push([x,lo,hi])
  }
  if(abs(x)>=18.51)continue
  const limit=half(x)
  const covered=under(lines,crown(x)+.05)
  assert(covered.some(([l,r])=>l<=-limit&&r>=limit),'uncovered underside '+x+' '+JSON.stringify(covered.slice(0,3)))
}
console.log('Main opening',waterGap[0]-.005,waterGap.at(-1)+.005,'width',waterGap.length*.01)
const widest=cracks.reduce((n,[,lo,hi])=>max(n,hi-lo),0)
console.log('Largest unexpected transverse opening below the road', (widest*1e3).toFixed(2),'mm')
for(const [x,w] of spans.filter(([x])=>x)){
  const xs=sight.filter(([u,l,h])=>abs(x-u)<w*.5&&h-l>.01).map(q=>q[0])
  const width=max(...xs)-min(...xs)+.01
  console.log('Side arch at',x,'clear from',min(...xs)-.005,'to',max(...xs)+.005,'width',width)
  assert(Math.abs(width-w)<.05)
}

for(let i=0;i<41;i++){
  const x=R*sin(theta*((i+.5)*2/41-1))
  const bands=under(cut(x),crown(x)+.01)
  const marks=bands.filter(([a,b])=>b-a>.25)
  assert.equal(marks.length,28,'visible block strips at x='+x)
  const joints=marks.slice(1).map(([a],k)=>a-marks[k][1])
  assert(min(...joints)>.012&&max(...joints)<.016)
  if(i===20)console.log('Crown soffit width',marks.length,'strips;',min(...joints)*1000,max(...joints)*1000,'mm joints')
}
console.log('Verified all 41 x 28 stone faces and 3702 transverse sections from below')
assert(widest<.01,'unexpected side slit over 1 cm')
assert(abs(waterGap.length*.01-37.02)<.01,'main span at waterline')
