// 《鹤舞莲塘》 · an original modern shadow play. All parts are cut in
// their own coordinates, pinned along z and projected from one lamp.
// Both sides of a fold see the same hinges, handles and pulse.
window.ShanShadow=(()=>{
'use strict'
const {min,max,sin,cos,hypot,PI,abs,exp,pow}=Math,tau=2*PI
const clamp=(a,l,h)=>max(l,min(h,a)),mix=(a,b,t)=>a+(b-a)*t
const sites=['fair','curtain','shadow','wings']
const X=1724,Y=21.5,Z=-117,cy=1.68,W=3.16,H=1.58
const lamp=[0,2.47,-2.64]
const red='#ad281b',carmine='#811e1a',gold='#ef9c29',tea='#883f1d',jade='#126257',
  dark='#28171c',ink='#35191a',leaf='#235047',amber='#efb94b',straw='#ffda73'
function draught(g){
 g.lineCap='round';g.lineJoin='round'
 function paint(p,fill,line,l=2){
   if(fill==='cut'){
     g.save();g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.fill(p);g.restore()
   }else if(fill){g.fillStyle=fill;g.fill(p)}
   if(line){g.lineWidth=l;g.strokeStyle=line;g.stroke(p)}
 }
 const path=(d,...args)=>paint(new Path2D(d),...args)
 function at(x,y,a,fx,fy,f){g.save();g.translate(x,y);g.rotate(a);g.scale(fx,fy);f();g.restore()}
 function oval(x,y,w,h,...args){const p=new Path2D();p.ellipse(x,y,w,h,0,0,tau);paint(p,...args)}
 function flower(x,y,w,n=8){
   at(x,y,.1,w,w,()=>{
     for(let i=0;i<n;i++)at(0,0,tau*i/n,1,1,()=>{
       path('M0 -3 Q-10 -14 0 -21 Q10 -14 0 -3','cut',ink,1.9)
     })
     oval(0,0,5,5,gold,ink,1.7);oval(0,0,2,2,ink)
   })
 }
 function pin(x,y){
   oval(x,y,14,14,ink);oval(x,y,10,10,gold,tea,2)
   oval(x,y,6,6,dark);oval(x-2,y-2,2,2,straw)
 }
 return {path,oval,at,flower,pin}
}
// The lake and flowers are fixed set pieces on the screen. All lines
// are authored in millimetres. Openings in the moving cutwork have no pigment.
function lotusCloth(g){
 const {path,oval,at}=draught(g)
 let c=g.createRadialGradient(8,-73,50,0,0,1730)
 for(const [t,col] of [[0,'#ffefb4'],[.43,'#ffce75'],[.73,'#e98f43'],[1,'#9f3922']])c.addColorStop(t,col)
 g.fillStyle=c;g.fillRect(-1580,-790,3160,1580)
 const ripples=(x,y,w)=>{
   for(let j=0;j<5;j++){
     const r=w*(1-j*.149),a=sin(j)*67
     oval(x+a,y+j*17,r,5+j%2*4,null,j%2?'#bd6733':'#ffdf85',3)
   }
 }
 function bloom(x,y,s,angle){
   at(x,y,angle,s,s,()=>{
     for(let i=-4;i<=4;i++){
       const j=i%2===0?i/2:Math.sign(i)*(5-(abs(i)+1)/2)
       at(0,0,j*.32,1,1-abs(j)*.064,()=>{
         path('M0 0 Q-76 -54 -27 -126 Q-9 -147 0 -183 Q13 -139 31 -123 Q67 -51 0 0Z',j%2?red:carmine,ink,3.6)
         path('M-2 -12 Q-48 -78 0 -156 Q41 -91 -2 -12Z',j%2?'#db4a14':'#e56722',gold,2.7)
         for(let k=-2;k<=2;k++)path('M0 -13 Q'+(k*18)+' -73 0 -144',null,straw,1.7)
       })
     }
     path('M-69 -18 Q-16 -23 0 -7 Q30 -33 63 -18 Q4 40 -69 -18Z',leaf,ink,4)
   })
 }
 function pad(x,y,s,a){
   at(x,y,a,s,s,()=>{
     path('M-8 2 L-197 -14 Q-232 -61 -165 -72 Q-156 -105 -111 -92 Q-73 -130 -14 -94 Q44 -114 74 -91 Q114 -103 164 -72 Q214 -64 198 -18 Q226 12 178 21 Q150 61 84 40 Q29 73 -28 43 Q-93 70 -118 38 Q-188 35 -210 4Z',jade,ink,6)
     for(let i=0;i<19;i++){
       let a=i*.31+.13,x=168*cos(a),y=63*sin(a)-19
       path('M0 0 Q'+(x*.55-16)+' '+(y*.31)+' '+x+' '+y,null,gold,3)
       oval(x,y,5,3,amber)
     }
   })
 }
 for(const side of [-1,1])at(0,0,0,side,1,()=>{
   let r=side>0?0:96
   // Auspicious cloud scrolls, with the centre left open.
   const cloud='M-122 -10 C-29 -46 105 -12 148 -53 C117 -98 174 -135 217 -101 C256 -192 373 -146 363 -65 C414 -82 481 -67 451 -7 C372 24 94 2 24 23 Q-136 39 -213 62 Q-141 18 111 -6Z'
   for(const [x,y,s] of [[969,-466+r,.72],[659,-307+r,.32],[1171,-219+r,.58],[-136,-571,.33]]){
     at(x,y,0,s,s,()=>{
       path(cloud,'#e78b41','#b44924',6)
       path('M-103 34 Q-5 8 313 -7 C508 5 424 -85 339 -42 C371 -104 262 -168 239 -81 C215 -34 300 -27 291 -66 C287 -85 254 -71 267 -55 M58 -15 Q254 -30 214 -76 Q169 -106 171 -58 Q180 -43 196 -57',null,straw,7)
     })
   }
   for(let i=0;i<18;i++){
     let x=1090+463*sin(i*8.62),y=711-i*20
     path('M'+(x-309)+' '+y+' q85 -6 129 0 t96 0 t86 0 t300 0',null,i%3?'#d77a37':straw,i%4+1)
   }
   ripples(1274,489,482)
   for(let j=0;j<12;j++){
     const x=1270+35*j,a=(j%4-2)*200,h=390+166*sin(j*1.76)
     path('M'+x+' 526 q'+a+' -280 '+(a-48)+' -'+h+' q-18 67 20 165 Q'+x+' 378 '+x+' 526Z',j%3?leaf:tea,ink,2)
   }
   for(const [x,y,k] of [[1440,47+r,.86],[914,304-r,1.1],[1172,195+r*.5,.66],[685,434+r,.53]]){
     const a=sin(x)*.49
     path('M'+(x+78)+' 648 Q'+(x+107)+' 380 '+x+' '+y,null,ink,10)
     path('M'+(x+78)+' 648 Q'+(x+107)+' 380 '+x+' '+y,null,jade,5)
     bloom(x,y,k,a)
   }
   pad(1126,365+r*.5,1.16,-.13);pad(1530,320,1.04,.26)
   pad(862,525,.89,.18);pad(1362,578,1.43,-.075);pad(618,635,.54,-.26)
   ripples(907,693,375)
 })
 ripples(-67,585,365)
 // Alternating weft, warp and small inclusions catch the light.
 for(let j=-788;j<790;j+=3){
   g.fillStyle=j%2?'#7936130d':'#fffac117';g.fillRect(-1580,j,3160,1)
 }
 g.fillStyle='#7b4a190d'
 for(let j=-1576;j<1580;j+=4)g.fillRect(j,-790,1,1580)
}
function plumage(g){
 const {path,oval,at,flower,pin}=draught(g)
 // Slender overlapping flight feathers. The thin veins and punched
 // windows continue into the fan when the operator lifts the wrist.
 for(let i=0;i<9;i++){
   const a=.58-i*.132, w=1.1-.046*abs(3-i)-.023*i*i/5
   at(-112,-12,a,w,1,()=>{
     path('M14 -7 Q-96 -87 -220 -52 Q-363 -20 -486 -59 Q-376 28 -198 30 Q-70 49 14 -7Z',i%3===0?jade:dark,ink,6)
     path('M-87 -11 Q-254 29 -446 -40 Q-362 -21 -243 -39 Q-172 -56 -87 -11Z',i%2?jade:'#99321f',amber,3.7)
     path('M-162 -14 Q-319 3 -425 -37 Q-300 -17 -162 -14Z','cut')
     for(let k=0;k<6;k++)oval(-212-k*28,-22-k*k*.31,7.8,3.1,'cut')
   })
 }
 path('M7 21 Q-85 112 -247 55 Q-279 41 -259 3 Q-287 -31 -251 -53 Q-259 -96 -210 -111 Q-160 -157 -97 -123 Q-8 -94 7 21Z',red,dark,7)
 path('M-3 7 C-89 77 -225 66 -234 -12 Q-232 -90 -157 -98 Q-43 -95 -3 7Z',gold,dark,4)
 for(let i=0;i<5;i++)at(-62,-12,.67-i*.347,.94,1,()=>{
   path('M25 8 Q-126 -63 -171 -15 Q-142 36 25 8Z',i%2?red:jade,ink,4)
   path('M-32 3 Q-129 -30 -155 -14 Q-124 8 -32 3Z','cut')
 })
 oval(-44,-15,48,45,red,ink,5);flower(-44,-15,1.7)
 pin(0,0)
}
function body(g){
 const {path,oval,at,flower,pin}=draught(g)
 for(let j=0;j<5;j++)at(-136,14,-.13-j*.104,1-j*.048,1,()=>{
   path('M45 3 Q-68 -111 -265 -29 Q-206 -23 -244 41 Q-135 1 45 41Z',dark,ink,5)
   path('M6 6 Q-98 -67 -235 -21 Q-106 -39 6 26Z','cut')
 })
 path('M139 -67 C100 -134 -47 -141 -162 -88 Q-226 -41 -267 -21 Q-222 22 -158 69 C-73 131 85 162 177 58 Q215 12 197 -42 Z',straw,ink,9)
 path('M-224 -14 Q-71 129 100 65 Q177 42 180 -65 C245 70 53 185 -128 83Z',jade,ink,4)
 for(let i=0;i<14;i++){
   let a=.26+i*.173
   oval(163*cos(a),8+96*sin(a),6,7,'cut')
 }
 for(let j=-2;j<=2;j++)flower(j*56,27+26*cos(j),1.04)
 path('M67 -86 Q109 -11 190 -4 L173 -82Z',red,ink,6)
 for(let j=0;j<6;j++)oval(99+j*14,-55+j*5,4,13,'cut')
 pin(133,-39)
}
function neck(g){
 const {path,oval,pin}=draught(g)
 path('M-32 9 C-52 -90 99 -92 91 -172 C88 -224 10 -281 85 -352 Q113 -375 147 -363 L148 -325 C80 -282 178 -205 142 -139 Q126 -91 58 -50 Q29 -34 26 9 Q5 51 -32 9Z',ink,dark,7)
 path('M-21 4 C-26 -61 112 -99 104 -163 C104 -223 28 -293 100 -341 L114 -338 C48 -267 150 -216 117 -137 C100 -91 11 -53 7 6Z',straw)
 path('M-18 -12 C-12 -46 111 -108 109 -157 C124 -103 30 -67 -18 -12Z','cut')
 path('M78 -331 Q86 -356 126 -358 Q80 -323 93 -269 Q68 -287 78 -331','cut')
 for(let i=0;i<8;i++)oval(130-43*sin(i*.54),-201-17*i,4,5,'cut')
 pin(0,0);pin(133,-341)
}
function head(g){
 const {path,oval,pin}=draught(g)
 path('M52 -17 L297 11 L56 15Z',gold,ink,5)
 path('M74 1 L269 10',null,ink,3)
 path('M-32 11 Q-32 -60 49 -59 Q91 -54 103 1 Q73 40 -5 34 Q-35 33 -32 11Z',straw,ink,6)
 path('M-27 3 Q24 -20 48 -17 L96 -5 Q59 20 -16 30Z',dark)
 path('M-12 -43 C12 -80 65 -76 84 -37 Q23 -54 -12 -21Z',red,dark,4)
 oval(54,-19,18,15,'cut',ink,2);oval(60,-18,10,10,dark);oval(61,-21,3,3,'cut')
 pin(0,0)
}
function leg(g){
 const {path,oval}=draught(g)
 path('M-11 0 L-19 176 Q-33 190 -18 207 L5 405 Q6 430 42 430 L106 432 L34 414 L71 404 Q39 407 24 400 L-1 204 Q11 194 0 175 L13 0Z',ink,ink,4)
 path('M0 30 L-10 176 M-8 210 L16 397',null,gold,5);oval(-10,193,6,6,'cut')
}
// One cycle, in seconds. Attack times are also the motion accents. This is
// an original, wordless study, not a reconstruction of a regional score.
const period=14
const beats=[[0,0,.83],[.45,0,.52],[1.22,1,.78],[2.27,0,.46],[2.58,0,.64],[2.89,1,.95],[3,2,.44],
 [5.29,0,.46],[5.66,0,.67],[6.3,1,.67],[7.74,0,.4],[8.03,0,.64],[8.32,0,.42],[8.64,1,.98],[8.69,2,.55],[10.15,1,.44],[11.37,0,.45],[11.83,1,.58]]
const poses=[[0,.03,.08],[.45,.18,.11],[1.22,.52,.65],[1.88,.19,.38],[2.24,.18,.19],[2.54,.33,.4],[2.89,1,.04],
 [3.82,.91,.02],[4.96,.24,.16],[5.29,.3,.5],[5.66,.12,.78],[6.3,.04,1],[6.71,.07,.86],[7.64,.13,.99],
 [8.03,.5,.63],[8.33,.29,.72],[8.64,.94,.17],[9.33,.52,.11],[10.15,.78,.08],[11.37,.14,.23],[11.83,.27,.36],[13,.03,.09],[period,.03,.08]]
function dance(t){
 const a=(t+period)%period,k=poses.findIndex(b=>b[0]>a)
 const p=poses[k-1],q=poses[k],u=(a-p[0])/(q[0]-p[0]),v=u*u*(3-2*u)
 return [mix(p[1],q[1],v),mix(p[2],q[2],v)]
}
// 《小莲逐风》 · a contemporary paper figure cut from ten separate pieces.
// Local coordinates are in mm, with y pointing down on the pattern sheet.
// Every rotation centre used in the theatre is punched on the same pattern.
const suit=[
 ['#c33a20','#721e20','#106359','#174047'],
 ['#13766a','#164345','#da4a22','#8a181a'],
 ['#ee9127','#b62621','#254f7c','#23263e']
]
const pieces={
 face:[-248,-288,400,324],body:[-173,-50,346,360],
 arm:[-83,-58,166,292],hand:[-85,-48,172,310],
 thigh:[-90,-55,180,324],foot:[-64,-46,204,350]
}
const pins={body:[[-35,15],[35,15],[-38,220],[38,220]],arm:[[0,177]],thigh:[[0,215]],hand:[],foot:[],face:[]}
function pattern(g,id,palette,far){
 const {path,oval,pin,at,flower}=draught(g)
 const [verm,lac,green,pine]=suit[palette]
 const coat=far?lac:verm,trouser=far?pine:green
 const silk='#ffd180'
 function hem(y,w,col){
   path('M'+(-w)+' '+y+' Q0 '+(y+17)+' '+w+' '+y+' v17 Q0 '+(y+33)+' '+(-w)+' '+(y+17)+'Z',col,ink,4)
   for(let j=-3;j<=3;j++)oval(w*j*.27,y+16-j*j*.72,3.2,3.2,straw)
 }
 if(id==='face'){
   // A seedpod hairpin and two silk streamers. The eyebrow, nose, lips
   // and chin share one continuous profile, cut through to the lamp.
   path('M2 -133 Q-32 -53 -104 -100 T-219 -51 L-230 -28 Q-167 -102 -100 -60 Q-16 -11 15 -122Z',verm,ink,5)
   path('M-56 -129 Q-117 -165 -167 -119 T-245 -92 Q-203 -51 -134 -101 T-29 -94Z',lac,ink,4)
   path('M-209 -87 C-139 -85 -158 -142 -63 -125 M-170 -79 Q-134 -101 -80 -69 T-20 -70',null,straw,4)
   path('M-23 13 L-25 -50 Q-112 -114 -55 -185 C-30 -218 68 -214 87 -157 Q102 -141 96 -110 L118 -84 Q119 -76 102 -74 L103 -64 L108 -56 L103 -49 Q110 -24 88 -22 L38 -24 L24 13 Q-2 37 -23 13Z',silk,ink,6)
   path('M-22 -63 Q-38 -42 -61 -55 C-119 -92 -98 -153 -59 -188 Q-20 -220 58 -198 Q105 -190 100 -149 Q52 -135 17 -158 L6 -103 Q-21 -118 -18 -93Z',dark,ink,4)
   path('M-28 -211 Q-81 -176 -103 -213 C-150 -289 -6 -301 0 -235 Q0 -218 -28 -211Z',dark,ink,4)
   path('M-70 -213 Q-125 -255 -69 -262 Q-20 -266 -13 -234 M-61 -84 C-96 -162 -50 -195 8 -188 M-56 -101 Q-65 -161 -19 -181 Q27 -193 84 -163',null,tea,5)
   path('M-93 -185 Q-44 -228 -8 -213 L-19 -188 Q-41 -185 -70 -162Z',green,ink,4)
   path('M-30 -194 Q46 -246 10 -275 Q-42 -252 -30 -194 M-33 -199 Q-46 -249 -79 -248 Q-86 -215 -33 -199Z',green,ink,4)
   path('M-33 -202 L4 -259 M-32 -205 L-66 -236',null,amber,4)
   for(let i=0;i<8;i++)at(-32,-196,i*tau/8,1,1,()=>oval(0,-23,11,18,verm,ink,3))
   oval(-32,-196,15,15,gold,ink,3)
   for(let i=-1;i<=1;i++)oval(-32+i*6,-196+abs(i)*3,2.5,2.5,dark)
   for(let i=0;i<4;i++)oval(-67-4*i,-176+i*18,6,6,gold,ink,2)
   path('M27 -125 Q54 -148 87 -125 Q62 -131 30 -117Z M28 -107 Q55 -119 89 -107 Q74 -82 28 -107Z',dark)
   path('M43 -105 Q69 -111 84 -105 Q72 -89 43 -105Z','#fff1bf')
   oval(73,-103,6,7,ink);oval(75,-106,2,2,straw)
   path('M87 -61 Q97 -68 105 -62 L98 -58 L104 -53 Q96 -48 87 -61Z',red)
   path('M0 -84 Q-24 -103 -20 -82 Q-11 -56 7 -69 M16 -89 Q36 -84 30 -76 Q25 -68 15 -73',null,tea,3)
   oval(-5,-60,7,8,gold,ink,3);oval(-5,-42,6,10,verm,ink,3)
 }else if(id==='body'){
   path('M-54 0 L-10 -33 Q22 -55 66 -1 L90 118 Q90 173 140 239 Q95 272 34 270 L-1 225 L-20 282 L-145 257 Q-77 177 -83 101Z',coat,ink,6)
   path('M-54 0 L-10 -33 L55 -12 Q30 41 -63 95 L-76 65 Q-36 45 1 8 Z',trouser,ink,5)
   path('M-68 79 Q-21 53 23 6 M-50 -1 L0 23 M-40 259 L-116 244 M51 248 L108 232',null,amber,5)
   path('M-82 121 Q-9 146 86 120 L90 151 Q8 177 -81 151Z',trouser,ink,4)
   oval(45,142,14,14,amber,ink,4)
   flower(26,80,1.63);flower(-39,101,.85)
   for(let k=0;k<5;k++)flower(-86+43*k,208-abs(2-k)*9,.92)
   path('M-36 143 Q-33 200 -102 169 Q-157 136 -164 204 Q-142 172 -124 197 Q-25 231 -36 143Z',trouser,ink,4)
   path('M-123 180 Q-61 209 -42 158',null,straw,4)
 }else if(id==='arm'){
   path('M-39 -14 Q-12 -54 29 -25 Q64 12 54 68 L68 191 L-57 212 Q-30 153 -55 67Z',coat,ink,5)
   path('M-40 46 Q-3 88 53 35 L53 62 Q6 104 -43 64Z',trouser,ink,4)
   flower(0,114,1.8)
   path('M-47 163 L65 149 M-48 186 L65 172',null,straw,5)
 }else if(id==='hand'){
   path('M-22 128 L22 132 L24 171 Q49 202 36 217 Q32 220 17 200 Q22 243 6 246 Q-3 252 -6 244 L-18 234 L-23 221 L-26 189Z',silk,ink,4)
   path('M-2 242 L-6 209 M-15 231 L-17 216',null,tea,2)
   path('M-27 -18 Q2 -46 32 -14 L65 153 Q24 177 -63 155Z',coat,ink,5)
   path('M-24 32 Q0 109 23 30 L47 129 L-46 129Z',trouser,ink,4)
   flower(0,94,1.14);hem(130,59,green)
 }else if(id==='thigh'){
   path('M-45 -22 Q13 -61 53 -5 L67 152 L49 246 L-52 244 L-76 76Z',trouser,ink,5)
   path('M-45 75 Q8 144 49 72 Q25 152 -44 133Z',coat,ink,4)
   path('M-55 55 Q-15 128 46 51 M-51 136 Q20 177 57 128',null,gold,4)
   flower(0,61,1.35);hem(169,52,coat)
 }else if(id==='foot'){
   path('M-36 -6 Q-7 -53 31 -21 L26 221 L-26 235Z',trouser,ink,5)
   for(let y=39;y<158;y+=32)path('M-27 '+y+' l54 21 v12 l-54 -20Z',amber,ink,3)
   path('M-35 164 Q-2 147 33 169 L33 212 C61 224 111 200 105 172 Q136 181 117 227 Q103 259 70 259 L-40 259Z',coat,ink,5)
   path('M-39 252 Q85 267 120 223 Q113 269 72 271 L-41 270Z',ink,ink,3)
   path('M-31 188 L28 187 Q-19 231 41 242 L-31 245Z',green,ink,4)
   flower(60,233,.69)
 }
 pin(0,0)
 for(const [x,y] of pins[id])pin(x,y)
}
// All nine joints share their marks with the paper pattern.
function sheet(palette){
 const canvas=document.createElement('canvas')
 canvas.width=2100;canvas.height=2970
 const c=canvas.getContext('2d')
 c.fillStyle='#ffffff';c.fillRect(0,0,canvas.width,canvas.height)
 c.fillStyle=ink;c.font='bold 84px serif';c.fillText('小莲逐风',112,150)
 c.font='44px serif';c.fillText('活 动 纸 影　 ·　 山 河 人 间 原 创',1080,145)
 c.font='40px serif';c.fillText('在纸板上描出轮廓，添上自己的花纹。剪下各片，同号圆心叠在一起，用纸铆钉连好。',112,258)
 c.fillText('请老师协助打孔。试摆两个动作，给故事配一个场景。',112,330)
 c.fillRect(112,384,1876,3)
 function piece(id,x,y,label,numbers,far=false){
   c.save();c.translate(x,y);c.scale(2,2);pattern(c,id,palette,far)
   c.fillStyle='white';c.strokeStyle=ink;c.lineWidth=1.5;c.textAlign='center';c.font='bold 17px sans-serif'
   ;[[0,0],...pins[id]].forEach(([u,v],i)=>{
     c.beginPath();c.arc(u,v,12,0,tau);c.stroke();c.fill()
     c.save();c.fillStyle=ink;c.fillText(numbers[i],u,v+6);c.restore()
   })
   c.restore();c.fillStyle=ink;c.font='38px serif';c.textAlign='center'
   c.fillText(label,x+(id==='face'?-100:0),y+(pieces[id][1]+pieces[id][3])*2+52)
 }
 piece('face',716,1050,'头', '1')
 piece('body',1570,542,'身', '12345')
 piece('arm',288,1430,'后臂','26',true);piece('arm',766,1430,'前臂','37')
 piece('hand',1250,1430,'后手','6',true);piece('hand',1710,1430,'前手','7')
 piece('thigh',288,2210,'后腿','48',true);piece('thigh',766,2210,'前腿','59')
 piece('foot',1185,2210,'后脚','8',true);piece('foot',1635,2210,'前脚','9')
 c.globalCompositeOperation='destination-over';c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height)
 canvas.toBlob(blob=>{
   if(!blob)return
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob);a.download='小莲逐风·活动纸影.png';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 },'image/png')
}
function paperFigure(T,root,screen,holder,paint,cut,rod,pull,project,projection,cloth){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 const word=['头','身','臂','袖','腿','靴']
 let palette=0,outlined=false,split=false,sky=false,grip=null,previous=-1,reset=-1
 const slots=new Map(),all=[],rig=new T.Group(),actor=new T.Group()
 holder.add(actor,rig);rig.visible=false
 const clothes=new Map()
 const colour=(piece,far,g)=>pattern(g,piece,palette,far)
 function make(id,d,far=false){
   const name='小莲 · '+(far?'后':'')+word[Object.keys(pieces).indexOf(id)]
   const piece=cut(name,g=>colour(id,far,g),...pieces[id],d,actor)
   all.push({piece,id,far});clothes.set(piece,piece.material.map)
   return piece
 }
 const face=make('face',.054),body=make('body',.05),pole=rod(rig)
 const chains=[]
 for(const side of [1,-1])for(const arm of [true,false]){
   const d=side===1?.058:.037
   const base=make(arm?'arm':'thigh',d,side<0),end=make(arm?'hand':'foot',d+side*.003,side<0)
   const [x,y]=pins.body[(arm?0:2)+(side===1?1:0)]
   chains.push({side,arm,base,end,x:x/1000,y:-y/1000,r:arm?.177:.215,s:arm?.19:.21,rod:arm?rod(rig):null})
 }
 const swing=[.56,1.54,.84,-1.05,-1.32,.71,-.16,-.92,.12,-.22]
 let angles=swing.slice()
 const parts=[...chains.map(x=>x.end),face]
 const loose=[[.48,.255,.28],[.414,-.145,.04],[-.48,.25,-.45],[-.49,-.137,-.4],[-.012,.395,.07]]
 let clouds
 function scenery(){
   if(!sky){screen.material.map=cloth;return}
   clouds??=paint(g=>{
     const {path,oval,at}=draught(g)
     const sky=g.createRadialGradient(-32,-94,34,0,0,1489)
     for(const [t,k] of [[0,'#fff7c3'],[.45,'#f6da97'],[.75,'#7c9484'],[1,'#15353a']])sky.addColorStop(t,k)
     g.fillStyle=sky;g.fillRect(-1580,-790,3160,1580)
     oval(-552,-366,128,128,'#ffecd1','#f2ba74',8)
     for(const side of [-1,1])at(0,0,0,side,1,()=>{
       for(let i=0;i<5;i++){
         const h=575+i*48,r=598+i*124
         path('M-6 830 L-6 '+h+' Q'+(r-336)+' '+(h-15)+' '+r+' '+(h-260)+' T1690 '+(h-234)+' L1690 830Z',['#e1a859','#c77241','#947054','#465b53','#234443'][i])
       }
       for(let i=0;i<8;i++){
         const x=697+73*i,y=410-74*i
         at(x,y,-.26+sin(i)*.14,1,1,()=>{
           path('M-4 719 Q31 423 -6 0',null,tea,13)
           for(let j=1;j<=7;j++)at(j*2,13+j*73,0,j%2?1:-1,1,()=>{
             path('M0 0 Q34 -94 120 -126 Q81 -47 0 0Z',j%3?jade:leaf,ink,4)
             path('M0 0 L91 -97',null,gold,3)
           })
         })
       }
       for(let j=0;j<15;j++)path('M-4 '+(649+7*j)+' q321 -65 710 9 t906 -138',null,j%3?amber:tea,3)
     })
     for(let i=-785;i<790;i+=3){g.fillStyle=i%2?'#7936130d':'#fffac117';g.fillRect(-1580,i,3160,1)}
   },-1580,-790,3160,1580,.65)
   screen.material.map=clouds
 }
 // One alternate view uses the same moving parts to draw geometric outlines,
 // accented by a continuous line through each pair of linked segments.
 function dress(){
   for(const {piece,id,far} of all){
     const map=clothes.get(piece),canvas=map.image,c=canvas.getContext('2d'),[x,y,w,h]=pieces[id]
     c.save();c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);c.scale(canvas.width/w,canvas.height/h);c.translate(-x,-y)
     if(outlined){
       const {path,oval,pin}=draught(c)
       const fade='#f9e3ab',line=far?tea:ink
       if(id==='face')oval(14,-111,87,111,fade,line,5)
       else if(id==='body')path('M-68 -12 L64 -12 L83 244 L-77 244Z',fade,line,5)
       else{
         let length={arm:177,hand:190,thigh:215,foot:210}[id]
         const r=id==='thigh'?47:32
         path('M-'+r+' -24 L'+r+' -24 L'+(r-11)+' '+(length+21)+' L'+(11-r)+' '+(length+21)+'Z',fade,line,5)
       }
       if(id==='face')path('M0 0 L14 -111 L87 -111',null,red,10)
       else if(id==='body')path('M0 0 L0 220 M-35 15 L35 15 M-38 220 L38 220',null,red,10)
       else path('M0 0 V'+({arm:177,hand:190,thigh:215,foot:210})[id],null,far?jade:red,10)
       pin(0,0)
     }else colour(id,far,c)
     c.restore();map.needsUpdate=true
   }
 }
 function attach(q,base,x,y,angle){
   const point=V(x,y).applyQuaternion(base.quaternion).add(base.position)
   q.position.set(point.x,point.y,q.position.z);q.rotation.z=angle
 }
 function locate(j){
   const part=parts[j]
   if(!open.has(j))return
   const [x,y,a]=loose[j]
   part.position.set(x,cy+y,part.position.z);part.rotation.z=a
   if(grip?.index===j)part.position.add(grip.by)
 }
 const open=new Set()
 function update(t,clock,paused){
   if(!paused&&!grip&&!split){
     const [a,b]=dance(clock),k=reset<0?1:1-exp(-clamp(t-previous,0,.1)*6)
     const next=[.43+1.36*a-.32*b,1.42-.73*a,.49+.66*b,-.48-.53*b,-1.45+.51*b+.22*a,.46+.96*b,-.31+.27*b,-.1-.82*a,.04+.34*b-.23*a,.24*b-.35*a]
     angles=angles.map((v,i)=>mix(v,next[i],k))
   }else reset=t
   previous=t
   const anchor=split?0:angles[8]
   const rise=split?0:.218*cos(anchor)+.216*max(...[1,3].map(i=>cos(angles[2*i])+cos(angles[2*i]+angles[2*i+1])))-.64
   body.position.set(-.023+.15*sin(anchor),cy+.225+max(-.104,rise),body.position.z)
   body.rotation.z=-anchor
   attach(face,body,0,0,-angles[9]);locate(4)
   for(let j=0;j<4;j++){
     const l=chains[j],a=split?[.76,.36,-.89,-.24][j]:angles[j*2]
     attach(l.base,body,l.x,l.y,a)
     attach(l.end,l.base,0,-l.r,a+angles[j*2+1]);locate(j)
     if(l.arm&&!split)pull(l.rod,l.end,0,-l.s,1.31,l.end.position.x+.19*l.side,-.61)
   }
   rig.visible=!split&&!outlined
   if(rig.visible)pull(pole,body,0,-.07,1.36,-.117,-.57)
   project(actor)
 }
 function step(t,view,camera,clock,paused){
   if(previous!==t)update(t,clock,paused)
   if(view.span>8)return
   const key=view.left+':'+(view.bottom||0)
   const targets=[]
   const toCamera=p=>(camera.position.z>Z?projection(p):p.clone()).add(root.position).project(camera)
   function dot(piece,x,y,index,base=false){
     const p=V(x,y).applyQuaternion(piece.quaternion).add(piece.position)
     const q=toCamera(p)
     if(q.z>1||q.z< -1)return
     targets.push({q,index,base,u:toCamera(p.clone().add(V(.01,0))).sub(q),v:toCamera(p.clone().add(V(0,.01))).sub(q)})
   }
   for(let j=0;j<4;j++){
     if(split&&!open.has(j))continue
     const {end,base,s,r}=chains[j]
     for(let i=0;i<4;i++)dot(end,0,-s*i/3,j)
     if(!split)for(let i=1;i<4;i++)dot(base,0,-r*i/4,j,true)
   }
   if(!split||open.has(4))dot(face,0,.123,4)
   if(!split)dot(body,0,-.112,5)
   if(slots.size>6)slots.clear()
   slots.set(key,targets)
 }
 function begin(p,e){
   if(p.at.span>7||p.reading||p.leaf||grip||hypot(p.at.x-X,p.at.z-Z)>6)return
   const b=p.el.getBoundingClientRect(),group=slots.get(p.left+':'+(p.bottom||0))
   let best=max(clamp(b.height/(p.at.span*21),17,43),e.pointerType==='touch'?28:20),target
   for(const mark of group||[]){
     const {q}=mark
     const dist=hypot(e.clientX-b.left-(q.x+1)*b.width*.5,e.clientY-b.top-(1-q.y)*b.height*.5)
     if(dist<best){best=dist;target=mark}
   }
   if(!target)return
   const {index:j,base,u,v}=target,k=j*2,link=chains[j]
   const det=u.x*v.y-u.y*v.x
   if(abs(det)<1e-9)return
   const start=angles.slice(),by=V()
   grip={index:j,by}
   return {
     drag(event){
       if(!grip)return
       const dx=2*(event.clientX-e.clientX)/b.width,dy=-2*(event.clientY-e.clientY)/b.height
       by.set(clamp(.01*(dx*v.y-dy*v.x)/det,-.9,.9),clamp(.01*(dy*u.x-dx*u.y)/det,-.8,.8),0)
       if(split)return
       if(j===4){angles[9]=clamp(start[9]-by.y*4,-.6,.68);return}
       if(j===5){angles[8]=clamp(start[8]+by.x*2,-.31,.46);return}
       const {r,s,arm}=link
       if(base){angles[k]=clamp(start[k]+by.x*5,arm?-2:-.51,arm?1.89:1.6);return}
       // Two-link inverse kinematics. Elbows and knees bend to opposite sides.
       const a=start[k],c=start[k+1]
       const x=r*sin(a)+s*sin(a+c)+by.x,y=r*cos(a)+s*cos(a+c)-by.y
       const flex=(arm?1:-1)*min(arm?2.45:2.1,Math.acos(clamp((x*x+y*y-r*r-s*s)/(2*r*s),-1,1)))
       const raw=Math.atan2(x,y)-Math.atan2(s*sin(flex),r+s*cos(flex))
       const near=a+Math.atan2(sin(raw-a),cos(raw-a))
       angles[k]=clamp(near,arm?-2:-.51,arm?1.89:1.6)
       angles[k+1]=flex
     },
     release(tap){
       if(!grip)return
       if(split){
         const base=link?.base||body
         const pin=V(0,-(link?.r||0)).applyQuaternion(base.quaternion).add(base.position)
         // A quick pointer-up may arrive before the renderer consumes the
         // last movement. Resolve the pin from the pointer displacement.
         const [x,y]=loose[j]
         if(tap||hypot(pin.x-x-by.x,pin.y-cy-y-by.y)<.116)open.delete(j)
         if(!open.size)split=false
       }else if(tap){
         if(j===4)angles[9]=start[9]>.1?-.29:.42
         else if(j===5)angles[8]=start[8]>.1?-.21:.32
         else if(base)angles[k]=start[k]>.18?-.24:.97
         else angles[k+1]=link.arm?(start[k+1]>1.2?.39:1.74):(start[k+1]<-.77?-.27:-1.42)
       }
       grip=null
     }
   }
 }
 return {
   step,begin,
   release(){split=false;open.clear();grip=null},
   scenery,outlined:()=>outlined,split:()=>split,
   hint:()=>split?'点散开的纸片，或拖到接头上':outlined?'转一转纸人的手脚，看动态线怎么变':'拖手脚摆动作　·　拖头部看俯仰',
   act(cmd){
     if(cmd==='split'){
       split=!split
       if(split){for(let i=0;i<5;i++)open.add(i)}
       else open.clear()
     }
     if(cmd==='line'){outlined=!outlined;dress()}
     if(cmd==='robe'){palette=(palette+1)%suit.length;outlined=false;dress()}
     if(cmd==='sky'){sky=!sky;scenery()}
     if(cmd==='sheet')sheet(palette)
   }
 }
}
function actions(p){
 const toggle=document.createElement('button')
 toggle.textContent='换纸人';toggle.dataset.shan='paperActor:swap'
 p.works.insertBefore(toggle,p.works.children[1])
}
function syncPaper(p,using,figure){
 const bar=p.works,swap=bar.querySelector('[data-shan="paperActor:swap"]')
 if(!swap)return
 if(swap.dataset.role!==(using?'child':'bird')){
   const book=bar.querySelector('[data-shan="work:yingxi"]')
   swap.dataset.role=using?'child':'bird'
   swap.textContent=using?'换影鹤':'换纸人'
   if(p.stamp==='shadow'&&p.current.querySelector('span')){
     const name=using?'小莲逐风':'鹤舞莲塘'
     p.current.querySelector('span').textContent=name
     p.current.title='当代原创 · '+name
   }
   if(using){
     for(const [code,caption] of [['split','拆开拼'],['line','看动势'],['robe','换花衣'],['sky','换布景'],['sheet','取纸样']]){
       const b=document.createElement('button')
       b.dataset.shan='paperActor:'+code;b.textContent=caption
       if(code==='sheet')b.title='下载原创活动纸人图样，按 A4 纸打印'
       bar.insertBefore(b,code==='split'||code==='line'?bar.querySelector('[data-shan="holdCrane"]'):book)
     }
     bar.insertBefore(bar.firstElementChild,book)
     bar.insertBefore(swap,book)
   }else{
     for(const button of bar.querySelectorAll('[data-shan^="paperActor:"]'))if(button!==swap)button.remove()
     bar.insertBefore(bar.querySelector('[data-shan^="spot:"]'),bar.firstElementChild)
     bar.insertBefore(swap,bar.children[1])
   }
   bar.classList.remove('expanded')
   const more=bar.querySelector('.shan-unroll')
   if(more){more.textContent='更多';more.setAttribute('aria-expanded','false');more.setAttribute('aria-label','看这里还能去哪里、读什么')}
 }
 if(using&&figure){
   for(const [code,name] of [['line',figure.outlined()?'看彩影':'看动势'],['split',figure.split()?'合起来':'拆开拼']]){
     const button=bar.querySelector('[data-shan="paperActor:'+code+'"]')
     if(button.textContent!==name)button.textContent=name
   }
 }
}
function puppet(T,root,screen){
 const vec=(...a)=>new T.Vector3(...a)
 const set=new T.Group();root.add(set)
 function paint(fn,x,y,w,h,res=1.24){
   const canvas=document.createElement('canvas')
   canvas.width=Math.ceil(w*res);canvas.height=Math.ceil(h*res)
   const c=canvas.getContext('2d')
   c.scale(canvas.width/w,canvas.height/h);c.translate(-x,-y)
   fn(c)
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
   tex.anisotropy=4
   return tex
 }
 screen.material.map=paint(lotusCloth,-1580,-790,3160,1580,.65)
 screen.material.color.setHex(0xffffff);screen.material.needsUpdate=true
 const crane=new T.Group(),cloth=screen.material.map
 set.add(crane)
 const projected=[]
 // Front pieces lie on the curtain and attenuate transmitted light.
 // The camera behind sees the original separated cut-outs, never a
 // second mirrored copy. All dimensions are this puppet's own.
 function shade(map){
   const mat=new T.ShaderMaterial({
     uniforms:{silhouette:{value:map},paper:{value:!!map}},
     vertexShader:`varying vec2 fine; varying vec2 localXY;
      void main(){fine=uv;localXY=(modelMatrix*vec4(position,1.)).xy-vec2(1724.,23.18);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 fine;varying vec2 localXY;uniform bool paper;uniform sampler2D silhouette;
      void main(){ if(abs(localXY.x)>1.578||abs(localXY.y)>.788)discard;
      vec4 ink=texture2D(silhouette,fine);
      vec3 colour=paper?mix(vec3(1.),.016+.96*ink.rgb,ink.a):vec3(.53,.46,.4);
      gl_FragColor=vec4(colour,1.);}`,
     transparent:true,depthWrite:false,blending:T.CustomBlending,
     blendSrc:T.DstColorFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor
   })
   return mat
 }
 const rods=shade(screen.material.map);rods.uniforms.paper.value=false
 const control=new T.MeshBasicMaterial({color:0x5d341b})
 function rod(owner=crane){
   const wood=new T.Mesh(new T.CylinderGeometry(.004,.007,1,7),control)
   const sh=new T.Mesh(new T.PlaneGeometry(.007,1),rods)
   owner.add(wood,sh);sh.userData.noTouch=true
   const grip=new T.Mesh(new T.CylinderGeometry(.014,.012,.187,12),new T.MeshBasicMaterial({color:0x80361a}))
   const ring=new T.Mesh(new T.CylinderGeometry(.015,.015,.014,12),new T.MeshBasicMaterial({color:0xe99f39}))
   owner.add(grip,ring)
   return {wood,sh,grip,ring}
 }
 function cut(name,fn,x,y,w,h,d,owner=crane){
   const map=paint(fn,x,y,w,h)
   const shape=new T.PlaneGeometry(w/1000,h/1000).translate((x+w*.5)/1000,-(y+h*.5)/1000,0)
   const item=new T.Mesh(shape,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.46,color:0xffda96}))
   const shadow=new T.Mesh(shape,shade(map))
   item.name=name;shadow.name=name+' · 投影'
   item.position.z=-d;owner.add(item,shadow);shadow.userData.noTouch=true
   projected.push({item,shadow})
   return item
 }
 const back= cut('远足',leg,-50,-4,170,459,.032)
 const near= cut('近足',leg,-50,-4,170,459,.04)
 const wing= cut('展翼',plumage,-645,-409,705,770,.066)
 const chest=cut('躯干',body,-438,-170,680,375,.047)
 const throat=cut('曲颈',neck,-69,-403,255,462,.075)
 const beak=cut('丹顶',head,-56,-100,371,153,.084)
 const mast=rod(),feather=rod(),jaw=rod(),unit=vec(0,1,0)
 function projection(p){
   const s=lamp[2]/(lamp[2]-p.z)
   return vec(p.x*s,lamp[1]+(p.y-lamp[1])*s,.002)
 }
 function pull(handle,part,x,y,reach,handleX,handleZ){
   const joint=vec(x,y,0).applyQuaternion(part.quaternion).add(part.position)
   joint.z-=.004
   // A rigid rod can pivot but never telescope. Solve for the lower end
   // once the hinge and the operator's lateral reach are known.
   const drop=Math.sqrt(reach**2-(handleX-joint.x)**2-(handleZ-joint.z)**2)
   const end=vec(handleX,joint.y-drop,handleZ)
   const {wood,sh}=handle,dir=end.clone().sub(joint)
   wood.position.lerpVectors(joint,end,.5);wood.scale.y=dir.length()
   wood.quaternion.setFromUnitVectors(unit,dir.normalize())
   handle.grip.position.lerpVectors(end,joint,.06)
   handle.ring.position.lerpVectors(end,joint,.116)
   handle.ring.quaternion.copy(wood.quaternion)
   handle.grip.quaternion.copy(wood.quaternion)
   const a=projection(joint),b=projection(end)
   sh.position.lerpVectors(a,b,.5)
   sh.scale.y=a.distanceTo(b)
   sh.rotation.z=Math.atan2(a.x-b.x,b.y-a.y)
 }
 function project(owner){
   for(const {item,shadow} of projected){
     if(item.parent!==owner)continue
     shadow.position.copy(projection(item.position))
     shadow.scale.setScalar(lamp[2]/(lamp[2]-item.position.z))
     shadow.rotation.z=item.rotation.z
   }
 }
 let figure
 const paper=new T.Group()
 set.add(paper);paper.visible=false
 const marks=new Map()
 let grip=null,pause=-40,last=-1,wingLift=0,nod=0
 function step(t,view,camera,clock,paused){
   if(paper.visible)return figure.step(t,view,camera,clock,paused)
   if(last!==t){
     const dt=clamp(t-last,0,.1)
     last=t
     const pose=dance(clock)
     if(grip||paused||t<pause+.9){
       wingLift=grip?.lift??wingLift;nod=grip?.nod??nod
     }else{
       const k=t>pause+2?1:1-exp(-dt*5.5)
       wingLift=mix(wingLift,pose[0],k);nod=mix(nod,pose[1],k)
     }
     const bob=wingLift*.007-nod*.009
     function place(item,x,y,angle=0){item.position.x=x;item.position.y=y;item.rotation.z=angle}
     const u=-.022, v=cy-.103+bob, poseAngle=wingLift*.07-nod*.18
     place(chest,u,v,poseAngle)
     place(back,u-.075,v-.023,-.235-.028*wingLift)
     place(near,u+.027,v-.021,.087+.026*wingLift)
     function join(item,anchor,x,y,ang){
       let q=vec(x,y,0).applyQuaternion(anchor.quaternion).add(anchor.position)
       place(item,q.x,q.y,ang)
     }
     join(wing,chest,.048,.005,-.04-1.02*wingLift)
     join(throat,chest,.133,.039,-1.78*nod+.032*wingLift)
     join(beak,throat,.133,.341,-.16-.98*nod+.075*wingLift)
     project(crane)
     pull(mast,chest,.009,-.031,1.28,-.119,-.55)
     pull(feather,wing,-.235,.008,1.33,-.48-.18*(1-wingLift),-.61)
     pull(jaw,beak,0,0,1.26,.51+nod*.29,-.6)
   }
   if(view.span>8)return
   const key=view.left+':'+(view.bottom||0)
   const group=[]
   function mark(part,x,y,which){
     const p=vec(x,y,0).applyQuaternion(part.quaternion).add(part.position)
     const q=(camera.position.z>Z?projection(p):p).add(root.position).project(camera)
     if(q.z<1&&q.z>-1)group.push({point:q,which})
   }
   for(let i=0;i<=10;i++){
     mark(wing,-.035-i*.043,.014,0)
     mark(throat,.075+.045*sin(i*.39),.035+i*.029,1)
   }
   mark(beak,.056,.02,1);mark(beak,.14,.004,1)
   for(const [index,p] of [feather,jaw].entries()){
     for(let i=-9;i<=9;i++){
       // At the front a hand can only take hold of the projected part.
       if(camera.position.z>Z&&p.wood.position.y+i/18*p.wood.scale.y<cy-H/2)continue
       mark(p.wood,0,i/18*p.wood.scale.y,index)
     }
     if(camera.position.z<Z)mark(p.grip,0,0,index)
   }
   if(marks.size>6)marks.clear()
   marks.set(key,group)
 }
 function begin(p,e){
   if(p.at.span>7||p.reading||p.leaf||grip||hypot(p.at.x-X,p.at.z-Z)>6)return
   const group=marks.get(p.left+':'+(p.bottom||0))
   const b=p.el.getBoundingClientRect(),dx=e.clientX-b.left,dy=e.clientY-b.top
   const reach=clamp(b.height/(p.at.span*3.3),57,228)
   let best=max(reach*.42,e.pointerType==='touch'?30:18)
   let which
   for(const {point:q,which:i} of group||[]){
     let d=hypot(dx-(q.x+1)*b.width*.5,dy-(1-q.y)*b.height*.5)
     if(d<best){best=d;which=i}
   }
   if(which==null)return
   const start=which?nod:wingLift
   grip={lift:wingLift,nod}
   return {
     drag(e){
       const delta=(e.clientY-b.top-dy)/reach
       if(which)grip.nod=clamp(start+delta,0,1)
       else grip.lift=clamp(start-delta,0,1)
     },
     release(tap){
       if(!grip)return
       if(tap){
         if(which)grip.nod=+!!(start<.5)
         else grip.lift=+!!(start<.5)
       }
       wingLift=grip.lift;nod=grip.nod
       grip=null;pause=last
     }
   }
 }
 return {
   set,step,begin:(p,e)=>paper.visible?figure.begin(p,e):begin(p,e),
   resume(t){pause=t-.9;if(paper.visible)figure.release()},
   manual:()=>!paper.visible&&(!!grip||last<pause+1),
   paper:()=>paper.visible,
   hint:()=>paper.visible?figure.hint():null,
   sync:p=>syncPaper(p,paper.visible,figure),
   act(cmd){
     if(cmd==='swap'){
       figure??=paperFigure(T,root,screen,paper,paint,cut,rod,pull,project,projection,cloth)
       paper.visible=!paper.visible;crane.visible=!paper.visible
       if(paper.visible)figure.scenery()
       else screen.material.map=cloth
     }else if(paper.visible)figure.act(cmd)
   }
 }
}
// Hand-place the trees along the slope, with a gap for the path
// and a second opening at the back of the stage for the moon.
function woodland(plant){
 for(const [x,z,k,kind=5] of [
   [-19,-8,1.03],[-21,-12,1.4,1],[-16,-5,.81,0],[-19,-2,.59,7],[-16.9,-1,1.27,1],
   [-20,8,1.32,0],[-19,12,.79],[-16,9.5,.95,1],[-23,14,1.54],[-21,16,.76,7],
   [-15.7,15.6,1.19],[-14.5,18.1,1,1],[-12.1,16.9,.78,7],[-8.1,20,.91],[-10,20,.95,7],
   [-24,-18,1.27],[-18,-17.5,1.34,0],[-14,-20,1.65],[-12,-18,.89,1],[-8,-22,1.08,1],
   [-9,-25,1.43],[-5,-21.8,.85],[2,-19,.7,7],[5.4,-17.5,.93,0],[8,-22,1.24,1],
   [10,-19,1.48],[13,-23,1.33,0],[17,-20,1.28],[18,-16.5,.87,1],[15.6,-11,1.1,1],
   [22,-14,1.54],[20,-10.4,1.12],[22,-6,1.04,1],[17.4,-.4,1.22,0],[16.6,4.8,.78,1],
   [20.8,3.2,1.23],[23,4.6,.74,7],[19.7,13.7,1.01],[15.9,16,1.31,1],[12.2,15,.84],
   [12,18,.92,7],[7.3,11,.89,1],[6.7,14,.82,7],[8.4,16,1.04],[9,19,.57,7],
   [18,21,1.23],[21,17,1.32,0],[24,19,.96,1],[25,24,1.1],[-22,21,1.23,1],[-18,22,.96],
   [-7,15.8,.86,7],[-5.7,17,.55,7],[-4,15,.74,7],[4.5,12.5,.73,7]
 ]){
   const yaw=x*2.19+z*.69
   plant(kind,x,z,k,yaw,.88+.14*sin(yaw),.054*cos(yaw))
 }
}
// The painted approach in land.js is a switchback, not a straight climb.
// Two neighbours come from the shaded end of the street, watch from behind
// the last bench and walk back down. No extra paving or landmark is needed.
function walkers(T,scene,land){
 const {ground,ramp}=land
 const {atan2,acos,sqrt}=Math
 const step=.15,foot=58,top=9
 function centre(v){
   const r=clamp(v-10,0,28),turn=r*(.59-.58*cos(.18*r))
   const spur=mix(9.5,29,ramp(39,67,v))
   const track=-.48*sin(v*.47)-mix(turn,spur,ramp(33,41,v))
   // Pass to the right of the last willow, then leave the viewing aisle clear.
   return mix(track,-2.5-.23*(v-top),ramp(14.8,10,v))+.62*exp(-((v-20.5)**2)/5)
 }
 function path(lane){
   const line=[]
   let length=0
   for(let v=foot;v>top-.05;v-=.05){
     const x=X+centre(v)+lane*(.34+.28*ramp(16,10,v)),z=Z+v
     const p=new T.Vector3(x,ground(x,z),z),last=line[line.length-1]
     if(last)length+=p.distanceTo(last.p)
     line.push({p,length})
   }
   // Sample once in surface distance, to shorten the horizontal stride
   // on the steep pitches. Both soles on each lane use the same survey.
   const samples=[]
   for(let i=1,d=0;d<length;d+=step){
     while(line[i].length<d)i++
     const a=line[i-1],b=line[i]
     samples.push(a.p.clone().lerp(b.p,(d-a.length)/(b.length-a.length)))
   }
   function at(d){
     const k=clamp(d/step,0,samples.length-1),j=min(samples.length-2,Math.floor(k))
     return samples[j].clone().lerp(samples[j+1],k-j)
   }
   return {at,length:(samples.length-1)*step}
 }
 function neighbour(child){
   const {at,length}=path(child?-1:1)
   const size=child?.782:1.016,cloth=child?0xd74825:0x306273,trim=child?0xffc06a:0x96b5ad
   const jeans=child?0x343849:0x2d393b,skin=child?0xe2a57a:0xbf855e,hair=0x291f20
   const {batch,paint}=ShanBrush(T,scene)
   const bones=[],parts=[]
   function joint(parent,x,y,z){
     const b=new T.Bone()
     b.position.set(x,y,z);parent?.add(b);bones.push(b)
     return b
   }
   function bind(piece,a,b=a,weight){
     const g=piece.finish('',new T.Group()).geometry
     parts.push({g,a:bones.indexOf(a),b:bones.indexOf(b),weight})
   }
   // Continuous trouser folds and cuffs shade across two joints. Each
   // neighbour, including the cap, is a single draw in the live world.
   const hip=joint(null,0,.88,0),back=joint(hip,0,.035,0),neck=joint(back,0,.51,.012)
   const coat=batch(),head=batch()
   coat.rings([[0,.75,0,.168,.127],[0,.775,0,.185,.144],[0,.81,0,.19,.144],
     [0,.88,0,.181,.139],[0,.933,0,.19,.134],[0,1.05,0,.164,.126],
     [0,1.205,0,.191,.14],[0,1.305,0,.213,.121],[0,1.36,0,.177,.102],[0,1.397,0,.069,.076]],cloth,14)
   coat.rings([[0,1.34,0,.141,.118],[0,1.39,0,.113,.103],[0,1.411,0,.082,.079]],trim)
   coat.cord([[0,.76,.14],[0,1.05,.128],[0,1.204,.143],[0,1.36,.103]],.005,trim)
   if(child)coat.oval(0,1.256,-.132,.146,.094,.075,0x9b2c1a)
   coat.oval(0,.791,0,.154,.087,.105,jeans)
   bind(coat,hip,back,y=>ramp(.78,.99,y))
   const k=child?1.18:1
   head.rings([[0,1.38,.012,.058,.052],[0,1.438,.017,.057,.056],
     [0,1.448,.04,.053*k,.072*k],[0,1.508,.024,.081*k,.095*k],
     [0,1.565,.021,.083*k,.097*k],[0,1.63,.018,.077*k,.08*k]],skin)
   head.oval(0,1.589,-.007,.097*k,.101*k,.11*k,hair,12)
   head.oval(0,1.518,.118*k,.012,.016,.012,skin,6)
   head.oval(0,1.477,.113*k,.018,.002,.003,0x8c4837,6)
   for(const s of [-1,1]){
     head.oval(.033*s*k,1.544,.111*k,.012,.004,.004,0x362325,6)
     head.oval(.081*s*k,1.522,.005,.014,.025,.019,skin,6)
   }
   if(child){
     head.rings([[0,1.588,0,.122,.131],[0,1.611,0,.126,.135],[0,1.68,0,.107,.119],
       [0,1.713,0,.071,.078],[0,1.726,0,0,0]],trim)
     head.oval(0,1.59,.119,.105,.008,.081,trim)
   }else head.oval(0,1.525,-.116,.063,.076,.057,hair)
   bind(head,neck)
   const legs=[]
   for(const s of [-1,1]){
     const x=.083*s,thigh=joint(hip,x,0,0),knee=joint(thigh,0,-.408,0),shoe=joint(knee,0,-.402,0)
     const leg=batch(),boot=batch(),arm=batch(),shoulder=joint(back,.187*s,.39,0)
     leg.rings([[x,.106,0,.057,.055],[x,.156,0,.066,.064],[x,.18,0,.059,.058],
       [x,.395,-.005,.065,.069],[x,.465,.003,.07,.077],[x,.53,0,.073,.077],
       [x,.683,0,.082,.085],[x,.77,0,.081,.089],[x,.845,0,.062,.073]],jeans,10)
     bind(leg,thigh,knee,y=>ramp(.565,.38,y))
     boot.rings([[x,0,.047,.049,.114],[x,.028,.047,.05,.117]],0xe3d5b2,10)
     boot.rings([[x,.027,.047,.051,.116],[x,.066,.036,.05,.104],
       [x,.095,0,.045,.067],[x,.149,0,.05,.05]],0x282429,10)
     bind(boot,shoe)
     const a=.234*s
     arm.rings([[a,.823,.113,.042,.043],[a,.862,.101,.055,.057],[a,.944,.063,.052,.059],
       [a,1.084,-.006,.069,.064],[a,1.131,-.01,.063,.069],[.208*s,1.287,0,.076,.077],
       [.188*s,1.344,0,.051,.056],[.175*s,1.362,0,0,0]],cloth,10)
     arm.oval(a,.79,.129,.033,.061,.041,skin,8)
     arm.rings([[a,.826,.117,.044,.05],[a,.852,.104,.05,.055]],trim,10)
     bind(arm,shoulder)
     legs.push({s,thigh,knee,shoe,shoulder})
   }
   const pos=[],norm=[],rgb=[],indices=[],ids=[],weights=[]
   for(const {g,a,b,weight} of parts){
     const start=pos.length/3
     for(const f of g.index.array)indices.push(start+f)
     const {position,normal,color}=g.attributes
     for(let i=0;i<position.count;i++){
       const w=weight?weight(position.getY(i)):0
       ids.push(a,b,0,0);weights.push(1-w,w,0,0)
     }
     pos.push(...position.array);norm.push(...normal.array);rgb.push(...color.array)
     g.dispose()
   }
   const geo=new T.BufferGeometry()
   for(const [name,data] of [['position',pos],['normal',norm],['color',rgb],['skinWeight',weights]])
     geo.setAttribute(name,new T.Float32BufferAttribute(data,name==='skinWeight'?4:3))
   geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
   geo.setIndex(indices)
   const mesh=new T.SkinnedMesh(geo,paint)
   mesh.name=child?'看戏 · 前头的孩子':'看戏 · 同行'
   mesh.add(hip);mesh.bind(new T.Skeleton(bones))
   mesh.castShadow=mesh.receiveShadow=mesh.userData.noTouch=true
   mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.86,0),1.16)
   mesh.scale.setScalar(size)
   scene.add(mesh)
   const stride=.932*size,rotation=new T.Quaternion()
   return (t,show)=>{
     mesh.visible=show
     if(!show)return
     const seconds=83,rest=29,cycle=seconds*2+rest+9
     // Slow before turning at the edge of the yard. The child's shorter,
     // quicker steps lead the way up the slope.
     const time=(t+41+(child?1.7:0))%cycle
     const u=time<seconds?time:seconds-max(0,time-seconds-rest)
     const edge=clamp(min(u,seconds-u),0,1)
     const walk=ramp(0,1,edge)
     const travel=max(0,min(u,seconds-u)-1)+edge**3*(1-edge*.5)
     const d=length*(u<seconds/2?travel/(seconds-1):1-travel/(seconds-1))
     const turn=ramp(seconds+rest-2.2,seconds+rest-.2,time)-ramp(cycle-2.2,cycle-.2,time)
     const dir=time<seconds+rest?1:-1
     const p=at(d),ahead=at(d+.44).sub(at(d-.44))
     const yaw=atan2(ahead.x,ahead.z)+PI*turn
     const grade=dir*ahead.y/ahead.length()*walk
     mesh.position.copy(p);mesh.rotation.y=yaw
     const phi=dir*d/stride+(child?.14:0),sway=walk*sin(tau*phi)
     hip.position.set(.017*sway,.873-walk*(.033+.013*cos(2*tau*phi))-.083*abs(grade),0)
     back.rotation.set(.048+.27*grade,.048*sway,-.024*sway)
     // Behind the last bench the child points towards the lit screen,
     // then looks up at the companion, whose gaze follows a beat later.
     const wait=time-seconds-(child?1.7:0)
     const point=ramp(5,6.1,wait)*ramp(8.2,7,wait)
     const look=wait-(child?0:.4)
     const glance=max(ramp(.61,.99,sin(t*.67))*walk,ramp(0,1,look)*ramp(3.1,1.9,look),
       ramp(7,8,look)*ramp(10,9,look))
     neck.rotation.set(-.032-.21*grade+.02*cos(.98*t)+(child?-.09:.064)*glance,
       .097*sin(t*.71)+(child?-.31:.27)*glance*cos(PI*turn),0)
     for(const leg of legs){
       const {s,shoulder}=leg
       shoulder.rotation.x=-.29*s*walk*cos(tau*phi-.19)-.08-.18*grade
       if(child&&s<0)shoulder.rotation.x-=1.42*point
       const pivot=turn>0&&turn<1
       const phase=(pivot?turn*2:phi)+(s>0?.5:0),q=phase-Math.floor(phase)
       const swing=clamp((q-.57)/.43,0,1),lift=sin(PI*swing)**2*(pivot?.43:walk)
       const reach=stride*(.284-q+ramp(0,1,swing))*walk
       const sole=at(d+dir*reach),x=.083*s
       const sx=sin(yaw),sz=cos(yaw)
       sole.x+=size*x*sz;sole.z-=size*x*sx
       const y=ground(sole.x,sole.z)
       const floor=(a,b)=>ground(sole.x+sz*a+sx*b,sole.z-sx*a+sz*b)
       const bank=atan2(floor(.05,0)-floor(-.05,0),.1)
       const pitch=-atan2((floor(0,.15)-floor(0,-.064))*cos(bank),.214)
       leg.dx=(sz*(sole.x-p.x)-sx*(sole.z-p.z))/size-x-hip.position.x-.07*cos(pitch)*sin(bank)
       leg.z=(sx*(sole.x-p.x)+sz*(sole.z-p.z))/size+.07*sin(pitch)
       leg.height=(y-p.y)/size+.07*cos(pitch)*cos(bank)+lift*(.091+.055*abs(grade))
       leg.shoe.rotation.set(pitch,0,bank,'ZXY')
       // The outer foot can be much lower than the inner one on a bend.
       // Bring the shared hips within reach of both ankles before bending.
       hip.position.y=min(hip.position.y,leg.height+sqrt(max(0,.809**2-leg.dx**2-leg.z**2)))
     }
     for(const {thigh,knee,shoe,dx,z,height} of legs){
       const dy=hip.position.y-height,down=hypot(dx,dy)
       const bend=acos(clamp((down*down+z*z-.408**2-.402**2)/(2*.408*.402),-1,1))
       thigh.rotation.set(-atan2(z,down)-atan2(.402*sin(bend),.408+.402*cos(bend)),0,atan2(dx,dy),'ZXY')
       knee.rotation.x=bend
       shoe.quaternion.premultiply(rotation.multiplyQuaternions(thigh.quaternion,knee.quaternion).invert())
     }
   }
 }
 let pair
 return (t,view,camera)=>{
   const show=land.extra&&view.span<275&&hypot(camera.position.x-1710,camera.position.z+84)<102+view.span*2.5
   if(show&&!pair)pair=[neighbour(false),neighbour(true)]
   if(pair)for(const move of pair)move(t,show)
 }
}
function build(T,root){
 const {material,batch}=ShanRail.meshKit(T,root)
 const stage=batch(),{box,panel,spar,oval}=stage
 // Grain in the stage timbers, uneven highlights in the swept clay.
 material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 fairP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fairP=position;')
   shader.fragmentShader=`varying vec3 fairP;
    float fairNoise(vec2 p){
      vec2 u=floor(p),v=fract(p);v=v*v*(3.-2.*v);
      vec4 a=fract(sin(dot(u,vec2(47.3,7.3))+vec4(0.,47.3,7.3,54.6))*4133.14);
      return mix(mix(a.x,a.y,v.x),mix(a.z,a.w,v.x),v.y);
    }\n`+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 uvYard=fairP.xz+fairP.y*vec2(-.52,1.);
     float soil=1.-smoothstep(.01,.08,abs(fairP.y));
     vec2 fibre=mix(vec2(uvYard.x*5.,uvYard.y),vec2(uvYard.x,uvYard.y*1.7),soil);
     float fine=fairNoise(fibre*68.);
     float stain=fairNoise(fibre*8.+.39*fine);
     diffuseColor.rgb*=.68+.33*fine+.23*stain+.12*fairNoise(uvYard*1.65);
     float pool=1.-smoothstep(0.,5.6,length(vec2(fairP.x*.82,fairP.z-1.35)));
     diffuseColor.rgb*=1.-.37*soil*(1.-pool);
    `)
 }
 const night=batch(),lamps=batch(),spark=batch(),blocks=[]
 let seed=32879
 const r=(a,b)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647
 const pick=list=>list[Math.floor(r(0,list.length))]
 const tile=0x415161,roof=0x354054,wood=0x743629,walnut=0x4e2826,paint=0xb32e1c,red=0xd64121,brass=0xe7aa45
 const lin=0x472924,ochre=0xaf7344,ash=0x707477
 const both=[-1,1]
 // Roof courses have an upturned edge and split along the crest.
 function eaves(x,z,y,w,d,h,b,detail=false){
   const step=detail?9:4
   for(const s of both){
     const at=(k,j)=>[x+(j-.5)*w,y+h*(pow(1-k,1.71)+.19*pow(2*j-1,6)),z+s*k*d*.5]
     for(let i=0;i<step;i++)for(let j=0;j<12;j++)
       b.panel(at(i/step,j/12),at(i/step,(j+1)/12),at((i+1)/step,(j+1)/12),at((i+1)/step,j/12),pick([tile,roof,0x2f3a46]))
     const n=Math.ceil(w/(detail?.105:.34))
     for(let j=0;j<=n;j++){
       const u=j/n
       for(let i=0;i<(detail?3:1);i++){
         const m=detail?3:1
         b.spar(at(i/m,u),at((i+1)/m,u),detail?.026:.06,0x64737c,detail?.037:.071)
       }
       if(detail)b.oval(...at(1,u),.044,.045,.017,brass,7)
     }
     for(let k=0;k<18;k++){
       let a=at(1,k/18),c=at(1,(k+1)/18)
       b.spar(a,c,.065,detail?wood:tile,.065)
     }
   }
   b.box(x,y+h+.037,z,w+.12,.16,.135,tile)
   for(const side of both){
     for(let j=0;j<5;j++)b.spar([x+side*(w/2-.45+.14*j),y+h+.07+j*j*.013,z],
       [x+side*(w/2-.31+.14*j),y+h+.07+(j+1)**2*.013,z],.12-j*.017,roof,.105-j*.019)
   }
 }
 // Two side halls turn into the yard. The roof, lit openings and
 // the walking boundary all use the same local frame.
 function cottage(x,z,w,d,h,turn=false){
   const at=([a,b,c])=>turn?[x-c,b,z+a]:[x+a,b,z+c]
   const wall=(u,y,v,a,b,c,t,batch=stage)=>batch.box(...at([u,y,v]),turn?c:a,b,turn?a:c,t)
   const gable={
     panel:(a,b,c,d,t)=>panel(at(a),at(b),at(c),at(d),t),
     spar:(a,b,...args)=>spar(at(a),at(b),...args),box:wall
   }
   const plaster=pick([0xcb9f76,0xe4cfad,0xafa7a0,0xbba585])
   const rise=.22*d+.13
   wall(0,h*.5-.28,0,w,h+.56,d,plaster)
   wall(0,.18,0,w+.15,.87,d+.14,0x777570)
   eaves(0,0,h,w+.68,d+.83,rise,gable)
   const a=(turn?d:w)/2,b=(turn?w:d)/2
   blocks.push([x-a,x+a,z-b,z+b])
   for(const s of both){
     // Match each gable to the actual four roof courses, including
     // the interpolated curl between the two outermost rafters.
     const curl=.19*mix(1,pow(5/6,6),6*.68/(w+.68))
     const pt=(j,top)=>[s*w/2,h+(top?rise*(curl+pow(1-abs(j)/4,1.71)):0),j*(d+.83)/8]
     for(let j=-4;j<4;j++)gable.panel(pt(j),pt(j+1),pt(j+1,true),pt(j,true),plaster)
     const v=s*(d/2+.01)
     wall(0,h-.07,v,w+.18,.17,.19,walnut)
     for(let i=-1;i<2;i++){
       const u=w*.311*i
       if(!i){
         wall(0,1.27,v,1.49,2.54,.16,walnut)
         wall(0,1.19,v+.092*s,1.28,2.27,.04,wood)
         wall(0,1.19,v+.118*s,.034,2.27,.028,lin)
         wall(0,.085,v+.25*s,1.83,.17,.49,ash)
         continue
       }
       wall(u,1.59,v,1.54,1.78,.15,walnut)
       wall(u,1.69,v+.09*s,1.32,1.24,.012,pick([0x975325,0xffab53,0xd67a30,0x633222]),night)
       for(let k=-2;k<=2;k++)wall(u+k*.22,1.69,v+.108*s,.043,1.29,.056,wood)
       for(let k=-1;k<=1;k++)wall(u,1.68+k*.35,v+.111*s,1.43,.04,.035,walnut)
     }
   }
 }
 for(const home of [
   [-11.7,-13.2,7.8,4.7,3.23],[-1.5,-14.3,10.68,5.18,4.3],[9.4,-12.6,7.24,4.68,3.39],
   [-10.3,-5.1,8.74,4.62,3.85,true],[13.7,-5,7.48,4.65,3.06],
   [-13.5,4.4,7.62,5.14,3.09],[10.4,2.23,7.21,4.3,3.69,true],
   [-10.2,12.31,6.45,4.62,3.32],[13.88,9.86,6.83,4.69,3.03]
 ])cottage(...home)
 for(const s of both){
   for(let i=0;i<4;i++){
     const x=s*r(5.1,6.39),z=-8+i*5.99+r(-1,1)
     spar([x,0,z],[x+.36,3.99,z-.48],.187,0x493831,.109,8)
     blocks.push([x-.17,x+.17,z-.17,z+.17])
     for(let j=0;j<12;j++){
       const a=j*2.398,v=r(.47,1.6),pt=[x+v*sin(a),r(4.03,6.7),z+v*cos(a)]
       spar([x+.31,2.41,z-.32],pt,.085,walnut,.027)
       const palette=[0x193a39,0x334d39,0x516339,0x655c34],w=r(.85,1.21)
       oval(...pt,w,r(.51,.97),w,pick(palette),8)
       // Break the contour up into sprays and tips. Narrow gaps admit
       // the lanterns behind the trees as the viewer moves down the aisle.
       for(let i=0;i<47;i++){
         const u=r(0,tau),e=r(-1.38,1.47),k=r(.77,1.22)*w
         const px=pt[0]+sin(u)*cos(e)*k,py=pt[1]+sin(e)*k*.78,pz=pt[2]+cos(u)*cos(e)*k
         const l=r(.12,.33),c=pick(palette)
         panel([px-l,py,pz],[px+.05,py+l*.54,pz-.67*l],[px+l,py-.14*l,pz+.14*l],[px,py-l*.57,pz+.57*l],c)
       }
     }
   }
   for(let j=0;j<4;j++){
     const x=s*1.79,z=3.97+j*1.16
     box(x,.423,z,1.81,.084,.31,ochre)
     for(const d of both){
       for(const k of both)spar([x+.68*d,0,z+.143*k],[x+.657*d,.43,z+.083*k],.037,wood)
       box(x+.68*d,.19,z,.068,.07,.276,wood)
     }
     box(x,.27,z,1.45,.052,.05,wood)
     blocks.push([x-.905,x+.905,z-.155,z+.155])
   }
 }
 // Lacquered portable frame. The central opening is kept empty all
 // the way around to the operator's side, including the approach path.
 box(0,.428,.007,3.42,.868,.132,paint)
 blocks.push([-1.78,1.78,-.27,.29])
 for(let j=-13;j<=13;j++){
   const x=j*.122
   box(x,.42,.084,.102,.76,.04,j%2?0x922115:0xb82b19)
   box(x,.753,.11,.074,.08,.019,brass)
 }
 for(let i=0;i<2;i++)for(const y of [.096,.81,2.567,2.814])box(0,y,.082,3.48,.094-i*.068,.1+i*.013,i?brass:walnut)
 for(const s of both){
   const x=s*1.716
   box(x,.1,0,.34,.2,1.08,walnut)
   spar([x,.09,0],[x,2.99,0],.138,paint,.114,14)
   for(const y of [.257,.855,2.46,2.71,2.857])spar([x,y,0],[x,y+.043,0],.158,brass,.156,16)
   box(s*1.599,1.65,0,.066,1.78,.13,walnut)
   box(s*1.58,1.65,.076,.021,1.78,.02,brass)
   for(const h of [.83,2.528])spar([x,h,0],[s*1.02,h,0],.07,walnut)
   for(let j=0;j<7;j++){
     const a=[s*(1.777-.045*j),2.77,.138],b=[s*(1.71-.053*j),2.02+j*.064,.131]
     spar(a,b,.067,j%2?paint:0x8d1e1a,.059)
     oval(...b,.056,.051,.058,brass)
   }
 }
 for(let j=-17;j<18;j++){
   const x=j*.091,a=.07*cos(j*PI/6)
   box(x,2.666+a,.049,.112,.29,.163,j%2?red:paint)
   oval(x,2.523+a,.11,.059,.052,.043,brass)
   spar([x,2.52+a,.102],[x,2.425+a,.102],.006,brass,.017)
 }
 box(0,2.944,-.93,4.17,.154,2.65,walnut)
 eaves(0,-.93,3.02,4.5,3.07,.718,stage,true)
 for(const s of both){
   box(1.71*s,1.48,-2.12,.133,2.96,.133,wood)
   blocks.push([1.71*s-.07,1.71*s+.07,-2.19,-2.05])
 }
 // A single high lamp throws the coloured silhouette. Its position
 // is the same one used to project the pins and rods onto the muslin.
 spar([0,3.54,-1.31],[0,2.96,lamp[2]],.025,lin)
 spar([0,2.96,lamp[2]],lamp,.016,lin)
 oval(0,2.49,lamp[2]-.084,.165,.171,.106,0x504235)
 lamps.oval(...lamp,.14,.14,.122,0xffe1a2,12)
 function lantern(x,y,z,k,big=false){
   const light=big?0xff4c17:0xff7322
   lamps.grid(10,16,(a,b)=>{
     const t=a*PI,p=b*tau,v=sin(t)**.71*.22*k
     const hot=sin(t)**2*(.79+.21*cos(p*8))
     lamps.point([x+v*cos(p),y+.268*k*cos(t),z+v*sin(p)],
       hot>.65?0xffb638:hot>.35?light:0x932014,.62+.65*hot)
   })
   for(const s of both){
     const y1=y+.252*k*s
     spar([x,y1-.023*k,z],[x,y1+.023*k,z],.135*k,brass,.13*k,12)
   }
   for(let j=0;j<8;j++){
     const t=j*PI/4
     const at=v=>[x+k*.223*cos(t)*pow(sin(v*PI),.71),y+.268*k*cos(v*PI),z+k*.223*sin(t)*pow(sin(v*PI),.71)]
     for(let i=1;i<9;i++)spar(at(i*.1),at((i+1)*.1),.0039*k,paint)
   }
   spar([x,y-.26*k,z],[x,y-.56*k,z],.017*k,red,.046*k)
   for(let j=0;j<4;j++)spar([x+(j-2)*k*.018,y-.46*k,z],[x+(j-2)*k*.027,y-.611*k,z],.009*k,brass,.009*k)
 }
 function light(x,y,z,intensity,range){
   const b=new T.PointLight(0xffa24a,intensity,range,1.56)
   b.position.set(x,y,z);root.add(b)
 }
 for(const s of both){
   lantern(s*1.982,2.169,.43,1.02,true)
   spar([1.982*s,2.42,.43],[1.982*s,2.96,.43],.009,lin)
   light(s*1.982,2.15,.532,3.3,4.36)
   // A silk ribbon wraps the cap, and fine gilt rings continue the cord.
   for(let j=0;j<5;j++){
     const y=1.66-j*.031
     spark.spar([s*1.982,y,.43],[s*1.982,y-.011,.43],.043,brass,.042,14)
   }
   for(const z of [-6,8]){
     blocks.push([s*3.35-.054,s*3.35+.054,z-.054,z+.054])
     const wire=t=>[s*(3.35+t*4.25),4.24-.74*sin(t*PI),z+.37*t]
     spar([s*3.35,0,z],wire(0),.048,wood)
     spar([s*7.6,0,z+.37],wire(1),.061,wood)
     blocks.push([s*7.6-.061,s*7.6+.061,z+.31,z+.43])
     for(let j=0;j<16;j++)spar(wire(j/16),wire((j+1)/16),.012,lin)
     for(let j=1;j<=5;j++){
       const [x,y,b]=wire((j-.55)/5)
       lantern(x,y-.172,b,.68)
     }
   }
 }
 light(0,1.4,.58,3.5,5);light(...lamp,4,4)
 // Long draped lantern chains repeat under both lines of eaves.
 for(let j=-5;j<=5;j++){
   let y=4.8+.033*j*j
   lantern(j*1.35,y,-8,.73)
   if(j<5)spar([j*1.35,y+.166,-8],[(j+1)*1.35,4.966+.033*(j+1)**2,-8],.013,lin)
   if(abs(j)===5){
     spar([j*1.35,0,-8],[j*1.35,y+.166,-8],.065,wood)
     blocks.push([j*1.35-.065,j*1.35+.065,-8.065,-7.935])
   }
 }
 // Folded, dyed cloth in front of the beam. The scalloped hem
 // has individual gold stitches. Keep the upper screen light-tight.
 box(0,2.698,-.01,3.38,.49,.074,walnut)
 for(let j=-3;j<=3;j++){
   const x=j*.525
   for(let k=0;k<15;k++){
     function at(i,t){
       let a=i/15-.5,v=cos(a*PI)
       return [x+a*.524,2.82-t*(.245+.145*v),.187+.023*sin(i*3.32)+v*.036]
     }
     panel(at(k,0),at(k+1,0),at(k+1,1),at(k,1),k%2?0x942315:0x6b1820)
     for(const t of [.81,.94])spar(at(k,t),at(k+1,t),.005,brass)
     if(k%2){
       let [x,y,z]=at(k,1)
       spar([x,y+.002,z],[x,y-.062,z],.003,brass,.009)
     }
   }
 }
 // An ochre-and-gold border, pierced diamonds and edge cords.
 for(let j=-8;j<=8;j++){
   const cx=j*.18
   for(const side of both){
     const a=[cx,.621,.124],b=[cx+.078*side,.436,.124],c=[cx,.253,.124]
     spar(a,b,.009,brass);spar(b,c,.009,brass)
     oval(cx,.437,.125,.027,.049,.014,brass)
   }
 }
 spark.build('穗上金线',root,new T.MeshBasicMaterial({vertexColors:true}))
 stage.build('院落 · 屋脊与木戏台')
 night.build('窗灯',root,new T.MeshBasicMaterial({vertexColors:true}))
 lamps.build('彩灯',root,new T.MeshBasicMaterial({vertexColors:true}))
 // Point highlights enter and leave the frustum with their lanterns.
 const glints=[]
 for(const x of [-1.982,1.982])glints.push([x,2.17,.43,1.7])
 for(const s of both)for(const z of [-6,8])for(let i=1;i<=5;i++){
   const u=(i-.55)/5
   glints.push([s*(3.35+4.25*u),4.07-.74*sin(u*PI),z+.37*u,.97])
 }
 for(let i=-5;i<=5;i++)glints.push([1.35*i,4.8+.033*i*i,-8,1.32])
 const halos=new T.BufferGeometry()
 halos.setAttribute('position',new T.Float32BufferAttribute(glints.flatMap(a=>a.slice(0,3)),3))
 halos.setAttribute('halo',new T.Float32BufferAttribute(glints.map(a=>a[3]),1))
 const sheen=new T.Points(halos,new T.ShaderMaterial({
   uniforms:{extent:{value:800}},
   vertexShader:`uniform float extent;attribute float halo;
     void main(){vec4 pt=modelViewMatrix*vec4(position,1.);pt.z+=.18*halo;
     gl_Position=projectionMatrix*pt;gl_PointSize=clamp(halo*extent*projectionMatrix[1][1]/max(.3,-pt.z),1.,500.);}`,
   fragmentShader:`void main(){
     float d=length(gl_PointCoord-.5)*2.;
     float v=pow(max(0.,1.-d),3.2);
     gl_FragColor=vec4(vec3(1.,.28,.042),v*.52);}`,
   blending:T.AdditiveBlending,depthWrite:false,transparent:true
 }))
 sheen.renderOrder=5;root.add(sheen)
 const screen=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({color:0xffbb54,side:T.DoubleSide}))
 screen.name='影窗';screen.position.y=cy;root.add(screen)
 let play,heldAt=null,offset=0,lastSeen=0
 const clock=t=>(heldAt??t)-offset
 return {
   blocks,floor:(x,z)=>abs(x)<16&&abs(z)<16?0:null,
   update(t,dt,near,camera,hush,ride,view){
     sheen.visible=near&&view.span<45
     sheen.material.uniforms.extent.value=view.height*.67
     const close=near&&view.span<54&&hypot(view.x-X,view.z-Z)<49
     if(play)play.set.visible=close
     if(close){
       play??=puppet(T,root,screen)
       lastSeen=t;play.step(t,view,camera,clock(t),heldAt!=null)
     }
   },
   clock,paused:()=>heldAt!=null,
   toggle(t){
     if(heldAt==null)heldAt=t
     else{offset+=t-heldAt;heldAt=null;play?.resume(t)}
   },
   act(cmd,t){
     if(!play)return
     if(cmd==='split'||cmd==='line')heldAt??=t
     play.act(cmd)
   },
   hint:()=>play?.hint(),sync:p=>play?.sync(p),
   begin(...args){
     const contact=play?.begin(...args)
     if(contact&&play.paper())heldAt??=lastSeen
     return contact
   },manual:()=>heldAt!=null||play?.manual()||false
 }
}
// Keep one eye-height orbit round the open end of the screen. Reverse
// travel traces the same side of the stage and never passes through it.
function transit(world,f,a,b){
 const p=world.frame(a),q=world.frame(b)
 if(max(a.span,b.span)>27||hypot(p.eyeX-X,p.eyeZ-Z)>30)return
 const phi=r=>Math.atan2(r.eyeX-X,r.eyeZ-Z)
 const ang=phi(p),to=phi(q)
 const arc=(cos(ang)*cos(to)<0)
 const aisle=arc&&max(a.span,b.span)>8
 f.theatre={p,q,ang,to,arc,aisle,yaw:b.yaw}
 f.peak=max(a.span,b.span)
 f.duration=aisle?5310:arc?3680:max(a.span,b.span)>9?2950:1520
}
function travel(world,a,f,t){
 const {p,q,ang,to,arc,aisle,yaw}=f.theatre
 // On the long crossing walk down the aisle before turning the corner.
 // Round the front edge at a radius that clears the lamps and roof posts.
 const dist=r=>hypot(r.eyeX-X,r.eyeZ-Z),s=x=>x*x*(3-2*x)
 const reverse=dist(p)<dist(q),u=reverse?1-t:t
 let v=t, r=mix(dist(p),dist(q),t)+(arc?1.91*sin(t*PI)**1.23:0)
 if(aisle){
   const h=s(clamp((u-.32)/.68,0,1))
   v=reverse?1-h:h
   const distance=mix(max(dist(p),dist(q)),4.13,s(min(1,u/.427)))
   r=mix(distance,min(dist(p),dist(q)),h)+.84*sin(h*PI)
 }
 const theta=mix(ang,to,v),start=f.from.yaw
 a.yaw=theta+mix(Math.atan2(sin(start-ang),cos(start-ang)),Math.atan2(sin(yaw-to),cos(yaw-to)),t)
 // The fly-over preset supplies a lift. Measure from the real walking plane.
 a.lift=0
 const {reach}=world.frame(a)
 a.x=X+r*sin(theta)-reach*sin(a.yaw)
 a.z=Z+r*cos(theta)-reach*cos(a.yaw)
 a.lift=mix(p.eyeY,q.eyeY,t)-world.frame(a).eyeY
}
// Keep the paper's colour and give the lantern light its own falloff.
// Full-scroll and regional views never acquire the close-up blue hour.
const wash=`
 float fair=(1.-smoothstep(19.,46.,length(focus.xz-vec2(1724.,-117.))))*(1.-smoothstep(22.,98.,scale));
 if(fair>.001){
   vec3 dusk=vec3(.031,.057,.103)+rawSea*vec3(.72,.82,1.05);
   float nearSky=smoothstep(29.,110.,d);
   dusk+=vec3(.11,.08,.057)*nearSky*exp(-12.*abs(ray.y-.18));
   float light=smoothstep(.09,.53,rawSea.r-rawSea.b*.33);
   dusk=mix(dusk,rawSea*vec3(1.14,1.06,1.03),light);
   float airD=smoothstep(22.,94.,d);
   rgb=mix(rgb,mix(dusk,rgb,airD),fair*.94);
 }
`
return {sites,build,travel,transit,period,beats,wash,woodland,walkers,actions}
})()
