// The pigment wash behind the opening. Run offline with Node and
// @napi-rs/canvas. Everything, including the grain, starts with this seed.
// The lettering, disc of light, birds, boat and wake live in HTML.
'use strict'
const {createCanvas}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path')
const {sin,cos,abs,min,max,exp,floor,pow}=Math
// Both proofs share the same contours, reflections and paper fibres.
const ivory=process.argv.includes('--ivory')
// The hours study moves its own light. Strip the fixed glint from all
// of its washes and export the actual ridgeline for the sun to pass behind.
const night=process.argv.includes('--night')
const moving=night||process.argv.includes('--moving')
const output=process.argv.slice(2).find(arg=>!arg.startsWith('--'))
if(moving&&!output)throw Error('Specify a separate output file for a movable light study')
const W=1920,H=736,horizon=.625
const canvas=createCanvas(W,H),ctx=canvas.getContext('2d')
let seed=38796
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const field=Float32Array.from({length:512*512},()=>random()*2-1)
const mix=(a,b,v)=>a+(b-a)*v
const clip=v=>max(0,min(1,v))
const ramp=v=>v*v*(3-2*v)
const step=(a,b,x)=>ramp(clip((x-a)/(b-a)))
function n(x,y){
 const i=floor(x),j=floor(y),u=ramp(x-i),v=ramp(y-j)
 const a=i&511,b=(i+1)&511,c=(j&511)<<9,d=((j+1)&511)<<9
 return mix(mix(field[c+a],field[c+b],u),mix(field[d+a],field[d+b],u),v)
}
const silk=(x,y)=>n(x,y)*.55+n(x*2.07,y*2.07)*.28+n(x*4.15,y*4.15)*.145+n(x*8.3,y*8.3)*.065
function edge(anchors){
 let i=0
 const at=j=>anchors[min(anchors.length-1,max(0,j))][1]
 return x=>{
   while(i<anchors.length-2&&x>anchors[i+1][0])i++
   const t=(x-anchors[i][0])/(anchors[i+1][0]-anchors[i][0])
   const a=at(i),b=at(i+1)
   const l=(b-at(i-1))*.32,r=(at(i+2)-a)*.32
   return mix(a,b,ramp(t))+t*(1-t)*((1-t)*l-t*r)
 }
}
// A long open air passage between the two banks. Each wash is a ridge,
// a line of water, a pigment, a roughness and a distance through the mist.
const oldInks=[[148,161,154],[128,155,151],[78,124,129],[49,109,110],[59,106,107],[28,84,89],[17,60,61],[13,53,56]]
const nightInks=[[91,117,145],[77,109,137],[56,86,116],[41,81,110],[37,69,96],[22,52,83],[19,39,60],[13,32,54]]
const ridges=[
 [[[0,.32],[.135,.25],[.254,.451],[.35,.5],[.428,.42],[.485,.469],[.523,.486],[.589,.54],[.646,.441],[.69,.36],[.728,.323],[.768,.25],[.833,.16],[1,.25]],.617,[151,158,177],.054,.52],
 [[[0,.225],[.08,.339],[.17,.408],[.234,.495],[.309,.543],[.38,.481],[.466,.535],[.531,.498],[.599,.56],[.684,.474],[.777,.434],[.84,.255],[1,.193]],.622,[117,148,158],.041,.61],
 [[[0,.261],[.131,.349],[.20,.477],[.27,.502],[.38,.569],[.438,.545],[.543,.608],[.63,.64],[1,.9]],.622,[67,115,135],.038,.68],
 [[[0,.89],[.39,.733],[.48,.602],[.56,.588],[.61,.547],[.654,.519],[.693,.42],[.708,.406],[.74,.319],[.751,.307],[.759,.252],[.77,.257],[.778,.207],[.789,.194],[.797,.228],[.81,.239],[.841,.347],[.885,.302],[.94,.235],[1,.211]],.629,[36,105,127],.054,.83],
 [[[0,.346],[.05,.41],[.086,.44],[.12,.423],[.16,.474],[.214,.563],[.274,.557],[.32,.605],[.414,.62],[.52,.739],[1,1]],.632,[36,92,114],.022,.91],
 [[[0,1],[.515,.731],[.578,.623],[.65,.589],[.69,.572],[.725,.525],[.77,.485],[.818,.418],[.853,.375],[.904,.432],[.976,.343],[1,.295]],.639,[27,77,98],.032,.95],
 [[[0,.52],[.024,.505],[.05,.532],[.103,.551],[.155,.601],[.179,.594],[.211,.608],[.26,.626],[.318,.641],[.365,.667],[1,1]],.653,[18,53,67],.010,.99],
 [[[0,1],[.595,.751],[.706,.651],[.775,.612],[.797,.608],[.835,.559],[.89,.549],[.942,.49],[1,.485]],.671,[14,46,59],.016,1]
].map(([points,water,ink,rough,depth],i)=>{
 const line=edge(points)
 const profile=Float32Array.from({length:W},(_,j)=>{
   const x=j/W
   const contour=silk(x*28,17*i)+.32*silk(x*94,14*i)+.085*n(x*400,i)
   // Reserve untouched paper for the inscription and a saddle for the sun.
   const raw=line(x)
   const peak=raw<water?water-(water-raw)*(.74+.20*step(.40,.84,x)):raw
   return peak+rough*contour*step(0,.14,water-peak)
 })
 return {profile,water,ink:night?nightInks[i]:ivory?oldInks[i]:ink,rough,depth}
})
if(moving&&!night&&!ivory){
 const line=[]
 for(let i=0;i<W;i+=4){
   const y=min(...ridges.map(r=>r.profile[i]))
   line.push((i/W*100).toFixed(2)+'% '+(y*100).toFixed(2)+'%')
 }
 fs.writeFileSync(output+'.sky','polygon(0 0,'+line.join(',')+',100% 0)')
}
const frame=ctx.createImageData(W,H),p=frame.data
const strength=[.37,.40,.42,.51,.43,.51,.84,.84]
// A pearl-grey sheet. Keep the vermilion local to the light and its path.
const [sky,pearl,glow,blue,lower]=night
 ?[[103,131,164],[197,211,216],[230,238,240],[42,80,115],[151,177,194]]
 :ivory
 ?[[250,248,238],[250,246,230],[255,207,156],[136,174,165],[247,245,233]]
 :[[230,239,240],[249,248,239],[255,202,155],[95,158,173],[222,236,236]]
const reflection=ivory?[29,14,0]:[43,19,-4]
for(let i=0;i<H;i++){
 const y=i/H
 for(let j=0;j<W;j++){
   const x=j/W,idx=(i*W+j)*4
   const low=silk(x*4,y*6)
   const fibre=silk(42*x,43*y)
   const vapour=silk(x*10,34*y+low*2.8+fibre*.33)
   const dry=n(j*.31,i*.31)
   const wash=step(.016,.576,y+.06*low+.026*vapour)
   const amber=moving?0:exp(-39*(x-.586)**2-18*(y-.499)**2)
   const bright=moving?0:exp(-42*(x-.557)**2-65*(y-.474)**2)
   const distance=y-horizon
   const lake=step(-.005,.006,distance)
   const waves=silk(x*25,i*.51+.81*low)
   const current=silk(x*8.5,i*.143+.98*low)
   const eddy=silk(x*63,i*.38+.47*current)
   const streak=step(.24,.62,eddy*.68+waves*.36+current*.29)
   const reach=step(-.01,.14,distance)
   const shine=moving?0:exp(-56*(x-.574)**2-25*(y-.644)**2)
   const fade=step(.786,1.015,y+.019*current+.027*low)
   const light=bright*2+low*4+fibre*3+vapour*2+dry*2.1
   for(let c=0;c<3;c++){
     const hue=mix(mix(sky[c],pearl[c],wash),glow[c],amber*.44)
     const depth=.8-.23*reach+.16*current+.065*waves+.068*eddy
     const lakeInk=mix(blue[c],pearl[c],depth)
     const river=lakeInk+streak*27+shine*(reflection[c]+waves*9)
     p[idx+c]=mix(hue,river,lake)+light
   }
   p[idx+3]=255
   // Thin, broken accumulations of ink at exposed edges. Long strokes
   // roughly follow the fall of the rock, not the coordinates of the page.
   for(let k=0;k<ridges.length;k++){
     const r=ridges[k]
     const reflect=y>r.water,dy=y-r.water
     const ripple=reflect?(waves+current*.6)*(.006+dy*.24)+eddy*.011:0
     const u=reflect?min(W-1,max(0,j+Math.round(W*ripple))):j
     const summit=r.profile[u],height=r.water-summit
     if(height<0)continue
     const v=reflect?r.water-dy*.97+waves*.031+current*dy*.63:y
     const rim=v-summit+.004*(dry*.6+fibre)
     if(rim<-.005||v>r.water+.001)continue
     const s=step(-.0015,.003,rim)
     const blanket=step(0,.16,height)
     const fall=(v-summit)/max(.01,height)
     const warp=x*112-v*(x<.5?43:-31)+low*5+fibre*.75
     const hatch=silk(warp,v*19+37*k)
     const rock=silk(warp*.22,v*9-27*k)
     const grain=n(warp*3,v*58)
     const mist=step(.08,.95,fall+vapour*.17+rock*.26)
     const shade=(rock*.23+hatch*.22+grain*.065+fibre*.08+dry*.035)*blanket
     const cloud=step(.08,.8,vapour+low*.45+fibre*.13+rock*.09)
     let a=s*r.depth*(1-mist*(1-r.depth*.3)-cloud*.13+shade)*(.57+.43*blanket)
     if(k>=6)a=s*(.95+shade*.72-.14*mist-.028*cloud)
     a=clip(a+(rim>=0&&rim<.0025&&!reflect?.1:0))
     a*=strength[k]
     if(reflect)a*=.49*step(.21,.001,dy)*clip(.68+waves*.77-current*.58-streak)
     for(let c=0;c<3;c++){
       const hue=r.ink[c]+(c===1?7:4)*low+(c===0?12:3)*bright+((k===3||k===5)&&c===1?10+19*rock:0)
       p[idx+c]=mix(p[idx+c],hue,a)
     }
   }
   const fog=exp(-750*(y-.593-.018*vapour-.01*low)**2-9*(x-.38)**2)
   const haze=step(.065,.77,vapour+low*.19)*(1-abs(.52-y)*1.4)*.06
   const pink=moving?0:pow(clip(1-abs(x-.586+waves*.025+current*.034)/(.027+max(0,distance)*.18)),1.7)*step(.943,.68,y)
   const top=step(.085,.005,y)
   for(let c=0;c<3;c++){
     let q=mix(p[idx+c],pearl[c],haze+fog*.31)
     if(lake){
       q=mix(q,[248,157,96][c],pink*(.19+step(.06,.43,waves)*.71))
       q=mix(q,[255,250,223][c],pink*step(.27,.52,eddy)*.97)
     }
     p[idx+c]=mix(mix(q,sky[c],top),lower[c],fade)
   }
 }
}
ctx.putImageData(frame,0,0)
// Scattered silhouettes and their broken reflections, kept small enough
// to read as dots and horizontal strokes from across a classroom.
function stroke(x,y,X,Y,w){
 ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
}
ctx.lineCap='round'
function pine(x,y,h,lean){
 const top=y-h
 stroke(x,y,x+lean,top,h*.047)
 for(let i=0;i<9;i++){
   const stem=i/14
   const side=i%2===1?-1:1
   const xx=x+lean*(1-stem),yy=top+stem*h
   const extent=(.068+stem*.31)*h
   stroke(xx,yy+h*.08,xx+side*extent,yy,h*.033)
   for(let j=0;j<22;j++){
     const t=random()
     const endX=xx+(t-.17)*side*extent*1.6
     const endY=yy+h*(random()-.5)*.072+abs(t-.6)*.048*h
     stroke(endX,endY,endX+h*.04,endY-h*.007,h*.016+.52)
   }
 }
}
for(const [k,start,end,count,Hmax] of [[4,.07,.221,65,8],[5,.73,.98,89,9],[6,.012,.225,83,18],[7,.777,.995,92,22]]){
 const ridge=ridges[k]
 for(let t=0;t<count;t++){
   const x=start+(end-start)*random(),base=H*ridge.profile[floor(x*W)]
   const band=.4+.25*cos(179*x)+.21*sin(332*x)
   const h=Hmax*(.12+pow(random(),2)*band)
   ctx.strokeStyle=k>=6?(ivory?'rgba(27,63,59,.56)':'rgba(22,55,63,.56)'):'rgba(38,74,72,.25)'
   if(h>1.9)pine(x*W,base+2,h,random()*h*.28)
 }
}
ctx.strokeStyle=ivory?'rgba(24,58,57,.8)':'rgba(21,51,59,.8)'
for(const [x,h,lean,k] of [[.161,79,8,6],[.176,43,-4,6],[.196,55,2,6],[.206,31,-3,6],[.764,28,4,7],[.784,58,3,7],[.797,41,-4,7],[.811,88,-12,7],[.820,69,4,7]])
 pine(x*W,ridges[k].profile[floor(x*W)]*H+4,h,lean)
for(let i=0;i<630;i++){
 const x=.66*(random()-.5)+.574
 const y=horizon+random()*.213
 const a=moving?0:exp(-92*(x-.586)**2-43*(y-.62)**2)
 ctx.strokeStyle='rgba(255,251,237,'+a*(random()*.84)+')'
 stroke(x*W,y*H,x*W+pow(random(),3)*38+1,y*H,.6+random()*1.6)
}
// Broken horizontals carry a little of the ink of each shore into the lake.
for(const [x,y,w] of [[.14,.656,.27],[.175,.667,.20],[.313,.675,.12],[.396,.808,.15],[.695,.784,.145],[.631,.828,.20],[.856,.674,.296],[.843,.683,.15]]){
 for(let j=0;j<34;j++){
   const px=(x+w*(random()-.5))*W,py=(y+.012*(random()-.5))*H
   ctx.strokeStyle='rgba(30,73,84,'+(.02+.1*random())+')'
   stroke(px,py,px+(x>.5?-1:1)*w*W*random()*.22,py-.32,random()*1.2+.44)
 }
}
// A thinning seam of broken reflected sunlight below the disc.
if(!moving)for(let i=0;i<210;i++){
 const v=pow(random(),1.6)
 const x=.586+(random()+random()-1)*(.012+.039*v)
 const y=.63+.242*v
 const a=(1-v)*random()
 ctx.strokeStyle=i%3?'rgba(255,254,234,'+a+')':'rgba(220,109,63,'+a*.65+')'
 const l=1+random()*(18+11*v)
 stroke(x*W-l*.5,y*H,x*W+l*.5,y*H-.2,.7+random()*1.5)
}
const dest=output||path.join(__dirname,
 ivory?'previews/山河人间·暖宣底色.webp':'../assets/expanse/dawn-water.webp')
const encoded=canvas.toBuffer('image/webp',79)
fs.writeFileSync(dest,encoded)
console.log(dest,encoded.length)
if(ivory||moving)return

// One tile is applied across the wash and the unwritten margins. Wrap
// each fibre so no join runs down the page. No filters in the reader.
const N=192,tile=createCanvas(N,N),paper=tile.getContext('2d')
const fibres=paper.createImageData(N,N)
for(let y=0;y<N;y++)for(let x=0;x<N;x++){
 const at=(y*N+x)*4
 const fluff=n(x*.5,y*.5)*42+n(x*.15,y*.12)*18
 const tone=149+fluff+96*(random()+random()-1)
 fibres.data.set([tone+1,tone+3,tone,255],at)
}
paper.putImageData(fibres,0,0)
paper.lineCap='round'
for(let i=0;i<862;i++){
 const x=random()*N,y=random()*N,t=random()*6.283
 const len=2+random()**3*15,dx=len*cos(t),dy=len*sin(t)
 const bend=(random()-.5)*len*.33
 paper.strokeStyle=random()>.48?'#fff':'#263d4a'
 paper.lineWidth=.4+random()*.98
 paper.globalAlpha=.12+random()*.51
 for(const cx of [x,x+(x<N*.5?N:-N)])for(const cy of [y,y+(y<N*.5?N:-N)]){
   paper.beginPath()
   paper.moveTo(cx,cy)
   paper.quadraticCurveTo(cx+dx*.48+bend,cy+dy*.5-bend,cx+dx,cy+dy)
   paper.stroke()
 }
}
const grain=tile.toBuffer('image/webp',35)
fs.writeFileSync(path.join(path.dirname(dest),'dawn-paper.webp'),grain)
console.log('paper',grain.length)
