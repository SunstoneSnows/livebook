// Opening vignette, painted in short strokes. The pale gaps are the
// water and sky of the page itself. Run with Node + @napi-rs/canvas.
'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const path=require('node:path'),fs=require('node:fs')
const W=480,H=144,S=3
const sheet=createCanvas(W*S,H*S),ink=sheet.getContext('2d')
let seed=6209
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const {sin,cos,hypot,min,max,floor}=Math
ink.scale(S,S)
ink.lineCap='round'
// Each point carries the weight of the brush. Split the hairs when
// lifting, pooling ink at a turn, without a solid enclosing outline.
function brush(col,opacity,points,grain=.4){
 const p=points,edges=[]
 let n=0
 for(let i=0;i<p.length-1;i++){
   const a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[min(p.length-1,i+2)]
   const steps=max(6,Math.ceil(hypot(b[0]-c[0],b[1]-c[1])*.88))
   for(let j=0;j<=steps;j++){
     const k=j/steps
     const [x,y,r]=b.map((v,l)=>v+.5*k*(c[l]-a[l]+k*(2*a[l]-5*v+4*c[l]-d[l]+k*(3*(v-c[l])+d[l]-a[l]))))
     const prev=edges.at(-1)
     if(prev&&hypot(x-prev.x,y-prev.y)<.03)continue
     const angle=prev?Math.atan2(y-prev.y,x-prev.x):Math.atan2(c[1]-b[1],c[0]-b[0])
     n=max(n,r)
     edges.push({x,y,r:r*.5,nx:-sin(angle),ny:cos(angle)})
   }
 }
 const hairs=12+Math.round(3*n)
 ink.strokeStyle=col
 for(let i=0;i<hairs;i++){
   const u=2*random()-1,phase=random()*12
   ink.lineWidth=.29+.97*random()+.033*n
   ink.globalAlpha=opacity*(.14+.49*random())*(1-.41*u*u)
   ink.beginPath()
   for(let k=0;k<edges.length;k++){
     const {x,y,r,nx,ny}=edges[k]
     const wobble=(.76*sin(k*.16+phase)+.47*sin(k*.47+phase)+(random()-.5)*1.55)
     const f=r*u+grain*wobble
     if(k===0||random()<grain*.046)ink.moveTo(x+f*nx,y+f*ny)
     else ink.lineTo(x+f*nx,y+f*ny)
   }
   ink.stroke()
 }
}
const deep='#16283b',slate='#344857',dusk='#494451',silk='#dbc9ad'
// A broken dry stroke for the far gunwale, a broader wet one for its shadow.
brush(slate,.22,[[76,115,.1],[91,118,5],[123,120,12],[179,119,11],[213,116,9],[235,106,2]],1.7)
brush(dusk,.5,[[86,114,.1],[95,116,2],[130,115,3],[166,113,4],[208,112,3],[237,105,.1]])
brush(silk,.14,[[95,114,1],[112,116,4],[144,118,4],[176,117,5],[215,112,.2]])
brush(deep,.41,[[67,113,.1],[87,119,4],[108,125,8],[137,129,11],[178,127,10],[209,120,9],[228,111,5],[239,98,.1]],1.25)
brush('#202c3d',.46,[[85,121,.1],[99,128,3],[120,132,4],[168,132,4],[208,126,.12]],.67)
brush(deep,.24,[[64,111,.1],[79,117,3],[100,123,.1]],.6)
brush(deep,.38,[[208,122,.1],[219,116,4],[229,106,5],[236,97,.1]],.42)
brush(slate,.35,[[82,117,.1],[100,120,4],[145,124,4],[174,123,2],[211,119,.1]],.82)
brush(silk,.16,[[87,117,.08],[102,120,1.3],[132,122,.1]],.36)
brush('#876348',.43,[[168,122,.1],[205,116,2.4],[232,107,.4]],.5)
// Paint the arched reed hood, leaving an open end toward the bow.
const ochre='#9e6741',reed='#d1ac75',blue='#233e49'
for(let i=0;i<25;i++){
 const v=i/24,u=1-v
 brush(i%4?blue:ochre,.21,[[129+v*46,116,1],[131+v*46,99,5],[138+v*48,89,4],[150+v*46,86+u,3],[161+v*46,93,4],[166+v*46,114,2]],.56)
}
brush(deep,.54,[[176,116,3],[181,103,7],[186,98,9],[194,93,11],[202,99,10],[209,112,6]],.65)
brush(deep,.55,[[180,111,6],[192,104,13],[200,109,15],[206,113,5]],1)
brush(reed,.61,[[180,113,1],[183,102,4],[189,96,1],[188,104,5],[189,112,5]],.45)
brush(reed,.4,[[132,97,.2],[143,88,3],[158,86,2],[196,86,1],[207,95,.1]],.42)
for(let i=0;i<4;i++){
 const x=128+i*15.5
 brush(i===3?reed:ochre,.52,[[x+1,115,1],[x+4,99,2],[x+10,90,1.6],[x+20,86,1]],.36)
 brush(deep,.5,[[x-1,115,1],[x+2,99,2],[x+8,90,1.6],[x+18,86,1]],.45)
}
brush(ochre,.38,[[128,112,.2],[153,110,2],[178,109,.8]])
brush(silk,.37,[[114,119,.1],[178,118,1.6],[204,115,1],[225,111,.1]])
// Planted feet stay on the thwart throughout the stroke.
brush(deep,.84,[[91,116,.3],[99,115,4],[103,104,7],[107,97,9],[113,107,6],[118,115,3],[125,116,.3]],.62)
// Separate pieces on the same sheet. Torso pivots about the belt at
// (320,102). Keep the hat and the folds of the coat as broken strokes.
brush(deep,.73,[[306,102,.2],[314,91,10],[316,79,16],[322,71,13],[326,76,8],[324,92,10],[333,104,.1]],1.4)
brush('#883f2b',.63,[[301,99,.2],[310,94,8],[316,79,10],[324,73,7],[331,79,6],[328,91,6],[333,101,.5]],.81)
brush('#c47442',.54,[[303,95,.4],[314,83,2],[318,76,5],[325,72,3],[332,77,.4]],.65)
brush(deep,.49,[[301,104,.1],[314,92,3],[320,79,.8]],1.12)
brush(deep,.64,[[311,92,1],[321,91,3],[329,91,.4]])
brush(deep,.78,[[319,74,6],[321,66,12],[324,62,8],[327,68,5],[326,71,1]],.36)
brush(ochre,.53,[[326,65,3],[328,68,3],[327,71,1]],.41)
brush(blue,.75,[[300,65,.5],[311,60,5],[320,55,6],[331,61,4],[340,65,.3]],.42)
brush(deep,.66,[[299,64,.2],[310,64,3],[326,64,5],[341,65,.1]])
brush(reed,.51,[[305,62,.2],[316,55,3],[321,54,2],[334,62,.25]],.34)
// A short, broad paddle. A straight shaft and a weighted blade distinguish
// it even at phone size. The top grip is at (431,18).
brush(ochre,.76,[[427,18,.35],[431,18,4],[435,19,.5]])
brush(deep,.72,[[431,18,2.4],[431,41,2.8],[431,68,3],[431,83,4]])
brush(blue,.81,[[431,67,2],[431,75,6],[431,85,9],[431,96,7],[431,99,1]],.44)
brush(reed,.45,[[430,19,.3],[430,48,.75],[430,67,.5],[429,90,1]])
const leaf=createCanvas(W,H),g=leaf.getContext('2d')
g.imageSmoothingQuality='high'
g.drawImage(sheet,0,0,W,H)
const pic=g.getImageData(0,0,W,H)
for(let i=0;i<pic.data.length;i+=4){
 const x=i/4%W,y=floor(i/4/W)
 const bloom=6*sin(.23*x+.37*y)+5*sin(.27*x-.05*y)+29*(random()-.5)
 for(let j=0;j<3;j++)pic.data[i+j]+=bloom
 pic.data[i+3]*=min(1,(135-y+.7*sin(x*.6))*.32)*(.88+.16*random())
}
g.putImageData(pic,0,0)
const dest=process.argv[2]||path.join(__dirname,'../assets/expanse/dawn-ferry.webp')
const encoded=leaf.toBuffer('image/webp',89)
fs.writeFileSync(dest,encoded)
console.log(path.basename(dest),encoded.length)
