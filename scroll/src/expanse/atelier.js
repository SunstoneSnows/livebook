// 舟中展卷。取传仇英《浔阳送别图》中束帘、青边、浅篷的画船作引，
// 想象一位后人的水上书斋。案上并观画卷与核舟，不假定两位作者曾经相遇。
// Metres, deck on Y, audience at +Z. No bobbing of the reference for the miniature.
window.ShanAtelier=function(T,root){
 const steps=window.ShanAtelier.prepare(T,root)
 let next
 do{next=steps.next()}while(!next.done)
 return next.value
}
window.ShanAtelier.prepare=function*(T,root){
 'use strict'
 const {batch,group,light,mix,any,rand}=window.ShanBrush(T,root,13327)
 const {PI,sin,cos,abs,min,max}=Math,tau=PI*2,pair=[-1,1]
 const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j/(n-1),j))
 const V=(...a)=>new T.Vector3(...a)
 const ink=0x201d24,elm=0x966036,teak=0x683525,lac=0x482421,trim=0x361b18,brass=0xbe8843,
   gild=0xe4b963,pith=0xf2d8a8,reed=0xba7d44,viridian=0x206264,jade=0x549c8c,pearl=0xffefd1,
   red=0xbf3920,blue=0x153e69,ware=0xd5eddf,tea=0x774223
 const fittings=group(root,'湘帘与舱格'),inside=group(root,'展卷 · 书案'),hand=group(root,'方寸间')
 for(const o of [fittings,inside,hand])o.raycast=()=>o.visible
 const boat=batch(),fine=batch(),glow=batch(),work=batch(),tiny=batch(),shade=batch()
 const top=1.465
 function deck(x){return .67+max(0,(abs(x)-5.42)/2.48)**2*(x>0?.43:.29)}
 function width(x){return 2.12-.112*(x/7.9)**2-(x>0?.999:.619)*(x/7.9)**6}
 function floor(x,z){return abs(x)<=7.9&&abs(z)<=width(x)?deck(x):null}
 const blocks=[[-1.34,1.34,-.64,.44],[-5.33,-1.94,-1.65,-.49],[-5.33,-1.94,.49,1.69],
   [-1.96,3.14,-1.68,-1.58],[6.72,7.13,.76,1.17]]
 // Grain cut along the boards. Changing the scale keeps the fibres visible
 // at hand distance without adding seams on the cabin or a second image.
 function* grain(){
   const n=256,pixels=new Uint8Array(n*n*4)
   const fibres=seq(n,()=>rand(.71,1))
   for(let x=0;x<n;x++)for(let y=0;y<n;y++){
     if(y===0&&x%32===0)yield
     const u=x*tau/n,v=y+1.3*sin(2*u+.08*y)+.8*cos(3*u-.28*y)+.34*sin(17*u)
     const j=4*(y*n+x),k=(v+n)%n
     const streak=mix(fibres[k|0],fibres[(k+1)%n|0],k%1)
     const b=min(255,255*(streak+.08*cos(v*.57)+.066*sin(v*1.81)+rand(-.08,.08)))
     pixels[j]=b;pixels[j+1]=b*.97;pixels[j+2]=b*.935;pixels[j+3]=255
   }
   const t=new T.DataTexture(pixels,n,n)
   t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.generateMipmaps=true
   t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
   return new T.MeshLambertMaterial({map:t,side:T.DoubleSide,vertexColors:true})
 }
 const timber=yield* grain()
 function wood(b,label,parent=root,unit=1){
   const o=b.finish(label,parent,timber),g=o.geometry,a=g.attributes.position
   const uv=new Float32Array(a.count*2)
   for(let i=0;i<a.count;i++){
     const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
     uv[2*i]=(x+.43*z)*unit
     uv[2*i+1]=(z*2.41+y*1.8+.057*x)*unit
   }
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
   o.castShadow=o.receiveShadow=true
 }
 // The sheer is also the walking surface. Bending the plank ends instead of
 // tilting the group keeps the middle of the deck level for the scholar.
 function strake(s,u,v){
   const x=(u*2-1)*7.9
   return [x*(.919+.081*v),mix(-.54,deck(x),v),s*width(x)*(.745+.255*v)]
 }
 for(const s of pair){
   for(let i=0;i<5;i++)boat.cloth(40,1,(u,v)=>strake(s,u,(i+v)/5),[ink,lac,teak,elm,lac][i],(u,v)=>.53+.4*v)
   boat.cloth(40,1,(u,v)=>{
     const x=(u*2-1)*7.9
     return [x,deck(x),s*width(x)*v]
   },elm)
   boat.cloth(8,1,(u,v)=>strake(2*u-1,(s+1)/2,v),teak)
   for(let j=1;j<9;j++)fine.cord(seq(25,u=>strake(s*j/9,u,1)),.006,trim,.006,4)
   for(const [v,r,c] of [[1,.049,reed],[.811,.042,brass],[.61,.038,lac]]){
     boat.cord(seq(17,u=>strake(s,u,v)),r,c,r,5)
   }
   for(let j=0;j<92;j++){
     const [x,y,z]=strake(s,(j+.5)/92,.906)
     fine.cloth(10,1,(u,v)=>{
       const r=mix(.026,.059,v)
       return [x+r*cos(tau*u),y+r*sin(tau*u),z+s*(.028-v*.017)]
     },brass,(u,v)=>1.26+.48*sin(u*tau))
   }
   const x=s*7.9,h=deck(x)
   boat.box(x,h,0,.15,.126,width(x)*2+.12,lac)
   boat.box(x,h+.067,0,.164,.024,width(x)*2+.16,brass)
   for(const t of pair){
     boat.box(x-s*.56,deck(x-s*.56)+.125,t*.96,.125,.29,.125,teak)
     fine.box(x-s*.56,deck(x-s*.56)+.232,t*.96,.32,.082,.092,lac)
   }
 }
 yield
 // A split bamboo awning with curved hoops. The library sits one step
 // lower than the open bay, as in the little boat inside the painting.
 function roof(a,b,d,h,r){
   const line=(x,v,y=0)=>[x,h+r*(1-v*v)+y,d*v]
   boat.cloth(16,1,(u,v)=>line(mix(a,b,v),u*2-1),reed,u=>.79+.31*sin(PI*u))
   for(const s of pair){
     boat.box((a+b)/2,h-.051,s*d,b-a+.12,.117,.123,viridian)
     fine.box((a+b)/2,h-.112,s*d,b-a+.12,.022,.13,gild)
     for(let i=0;i<16;i++){
       const v=s*(i+.5)/16
       fine.branch(line(a,v),line(b,v),.018,i%2?0xd59758:elm)
     }
   }
   for(let j=0;j<=5;j++){
     const x=mix(a,b,j/5),end=!j||j===5
     const pts=seq(17,u=>line(x,2*u-1))
     const m=end?boat:fine,r=end?.074:.041
     m.cord(pts,r,end?viridian:lac,r,8)
     fine.cord(seq(19,u=>line(x,2*u-1,r*.927)),.012,end?jade:brass)
     for(const s of pair)fine.oval(x,h,s*d,r*1.19,r*1.26,r*1.1,brass)
   }
 }
 roof(-5.69,-1.99,1.838,2.808,.481)
 roof(-2.19,3.464,1.991,3.051,.665)
 yield
 for(const s of pair){
   const z=s*1.61
   for(const x of [-5.32,-1.964,3.16]){
     const y=x<-3?2.806:3.048
     boat.box(x,(y+.67)/2,z,.118,y-.67,.118,lac)
     fine.box(x,y-.134,z,.221,.134,.158,viridian)
     for(const h of [.715,.934,y-.218])fine.box(x,h,z,.137,.044,.136,brass)
     blocks.push([x-.071,x+.071,z-.071,z+.071])
   }
   boat.box(-3.64,1.71,z,3.25,2.07,.064,0xe1bc7f)
   for(const y of [.78,1.317,2.53,2.717])boat.box(-3.64,y,z,3.42,.102,.124,teak)
   // Sliding lattice, lower panels and a round bronze pull on each door.
   for(let i=0;i<6;i++){
     const x=-5.32+(i+.5)*.56
     for(const dx of [-.255,.255])boat.box(x+dx,1.709,z,.047,2.056,.13,teak)
     fine.box(x,1.056,z,.47,.392,.098,elm)
     for(let j=-2;j<=2;j++)fine.box(x+j*.081,1.93,z,.019,1.179,.111,lac)
     for(const y of [1.49,1.585,2.273,2.37])fine.box(x,y,z,.47,.018,.112,teak)
     fine.oval(x,1.048,z+s*.069,.049,.049,.014,brass,8)
     fine.cord(seq(13,v=>[x+.032*cos(v*tau),1.008+.032*sin(v*tau),z+s*.092]),.006,ink)
   }
   // A low rail interrupted at the forward boarding gap.
   for(const [left,right] of s>0?[[-5.42,-1.03],[1.03,4.23]]:[[-5.42,4.23]]){
     const n=Math.ceil((right-left)/1.18),z=s*1.918
     for(const y of [1.031,1.323])boat.box((left+right)/2,y,z,right-left,.045,.052,ink)
     fine.box((left+right)/2,1.354,z,right-left,.019,.06,elm)
     for(let i=0;i<=n;i++){
       const x=mix(left,right,i/n)
       boat.box(x,1.006,z,.061,.691,.063,ink)
       fine.box(x,1.321,z,.09,.045,.09,brass)
       fine.oval(x,1.393,z,.05,.062,.05,teak,8)
       if(i<n)for(let k=1;k<=3;k++)fine.box(x+(right-left)/n*k/4,1.181,z,.021,.293,.026,teak)
     }
     blocks.push([left,right,z-.023,z+.023])
   }
 }
 for(const x of [-5.32,-1.964]){
   for(const s of pair){
     boat.box(x,1.713,s*1.046,.089,2.086,1.033,teak)
     fine.box(x,1.875,s*1.021,.103,1.218,.8,0xd4b678)
     for(let j=-3;j<=3;j++)fine.box(x,1.875,s*1.021+j*.118,.119,1.218,.025,lac)
   }
   boat.box(x,2.663,0,.13,.18,3.26,lac)
 }
 yield
 // Folded and tied back beneath the eaves. Equal handling on both sides
 // leaves the mountains visible through the cabin even at low eye height.
 for(const s of pair)for(const i of pair){
   const x=i<0?-1.963:3.153,z=1.718*s
   function gather(u,v){
     const w=.102+2.488*max(0,1-v*1.805)**3+.13*max(0,v-.556)*3
     const f=cos(u*26+v*1.6)*.57+sin(u*42+v*3.05)*.32
     return [x-i*(u*w-.056),2.972-v*2.204+.057*v*f+.051*sin(u*PI)*v,
       z+s*((.077+.08*w)*f*min(1,v*8)+.116*sin(1.24*PI*v))]
   }
   boat.cloth(21,10,gather,pearl,(u,v)=>.97+.254*sin(u*19-v*3))
   fine.cord(seq(20,v=>gather(1,v)),.013,pith)
   fine.cord(seq(19,v=>gather(0,v)),.012,brass)
   const [,h,w]=gather(.5,.555)
   fine.oval(x,h,z+s*.1,.141,.052,.149,red,10)
   fine.cord([[x,h,w],[x+i*.153,h-.044,z+s*.224],[x+i*.09,h-.263,z+s*.319]],.013,red)
   fine.branch([x+i*.09,h-.263,z+s*.319],[x+i*.09,h-.416,z+s*.319],.021,red,.045,9)
 }
 for(const x of [-1.96,3.16]){
   boat.box(x,2.992,0,.17,.13,3.953,viridian)
   fine.box(x,2.91,0,.12,.038,3.887,brass)
 }
 for(const s of pair){
   boat.box(.604,3.001,s*1.707,5.283,.131,.221,lac)
   for(let j=0;j<15;j++){
     const x=-1.987+j*.346,z=s*1.99
     for(const k of pair)fine.box(x+.168+k*.081,2.899,z,.202,.034,.044,jade,0,-k*.618)
     fine.oval(x+.168,2.903,z,.03,.044,.031,gild,6)
   }
 }
 yield
 // Silk lamps on the corners cast warm marks in the ordinary river reflection.
 function lamp(x,y,z){
   const profile=[[y-.234,.052],[y-.202,.137],[y-.116,.191],[y+.101,.193],[y+.207,.12],[y+.229,.062]]
   glow.cloth(20,5,(u,v,i,j)=>{
     const [h,r]=profile[j]
     return [x+r*cos(tau*u),h,z+r*sin(tau*u)]
   },(u,v,i,j)=>j===0||j===5?0xe0571c:0xffb138,(u,v)=>.6+sin(v*PI)*.47,true)
   for(let j=0;j<10;j++){
     const a=tau*j/10
     fine.cord(profile.map(([h,r])=>[x+r*cos(a),h,z+r*sin(a)]),.0067,red)
   }
   for(const k of pair)fine.rings([[x,y+k*.188,z,.084],[x,y+k*.221,z,.127],[x,y+k*.248,z,.096],[x,y+k*.248,z,0]],lac)
   fine.branch([x,2.998,z],[x,y+.243,z],.013,ink)
   fine.branch([x,y-.215,z],[x,y-.352,z],.014,red)
   fine.oval(x,y-.34,z,.037,.042,.037,gild)
   fine.branch([x,y-.36,z],[x,y-.515,z],.026,red,.047,9)
 }
 for(const z of [-1.818,1.818])for(const x of [-2.174,3.418])lamp(x,2.484,z)
 for(const x of [-6.48,5.258]){
   const z=x>0?1.032:-.516
   fine.cord(seq(154,v=>{
     const r=.115+.282*v,a=42*v
     return [x+r*cos(a),deck(x+r*cos(a))+.022,z+r*sin(a)]
   }),.02,pith)
 }
 yield
 // Bundled scroll cases under the rear windows.
 for(const x of [-3.68,1.971]){
   const z=-1.276
   fine.box(x,1.084,z-.244,1.448,.812,.033,teak)
   for(const k of pair)fine.box(x+k*.731,1.064,z,.045,.793,.49,lac)
   for(let j=0;j<3;j++){
     const h=.713+.357*j
     fine.box(x,h,z,1.473,.055,.527,teak)
     if(j===2)continue
     for(let i=0;i<4;i++){
       const y=h+.06+.075*i
       fine.box(x+.419,y,z,.412,.073,.448,i%2?viridian:blue)
       fine.box(x+.419,y,z+.219,.389,.06,.023,pith)
       for(const s of pair)fine.box(x+.419+s*.139,y,z+.239,.027,.073,.024,i===2?red:lac)
     }
     for(let i=0;i<6;i++){
       const u=x-.624+i*.139,y=h+.094,v=z+rand(.203,.256)
       fine.branch([u,y,v],[u,y,z-.18],.064,any([pith,jade,red,viridian,elm,blue]),.064,9)
       fine.branch([u,y,v],[u,y,v+.002],.062,pearl,.007,9)
       fine.oval(u,y,v+.008,.023,.023,.02,teak,7)
       fine.branch([u,y,v+.001],[u,y,v+.014],.061,i%2?0xa87545:teak,.021,9)
       fine.branch([u,y,v+.013],[u,y,v+.03],.017,brass,.012,7)
       if(i%3){
         fine.branch([u+.071,y+.108,v-.012],[u+.071,y+.108,z-.18],.061,reed,.061,9)
         fine.branch([u+.071,y+.108,v-.012],[u+.071,y+.108,v-.008],.062,pith,.018,9)
         fine.oval(u+.071,y+.108,v,.022,.021,.021,lac,6)
         fine.box(u+.071,y+.044,v+.031,.036,.153,.008,i%2?pith:red,0,.032)
         for(let k=0;k<3;k++)fine.box(u+.071,y+.063-k*.026,v+.037,.019,.006,.006,teak)
       }
     }
   }
   blocks.push([x-.74,x+.74,z-.272,z+.272])
 }
 yield
 // A boatman at the last length of open deck. Move the pole with his grip.
 let boatman,pole
 const bow=6.92,grade=(deck(bow+.08)-deck(bow-.08))/.16
 if(window.cityActor){
   boatman=window.cityActor({T},{role:'sailor',hat:'scarf',pole:true,color:0xcb8444,
     trim:0x864021,skirt:0xc8b083,seed:137,detail:2,name:'篙师'})
   fittings.add(boatman.root)
   boatman.root.position.set(bow,deck(bow),.977)
   boatman.root.rotation.y=.96
   const staff=batch()
   staff.branch([0,-4,0],[0,1.14,0],.027,elm,.018,9)
   for(let j=0;j<14;j++)staff.branch([0,j*.322-3.09,0],[0,j*.322-3.072,0],.027,brass,.026)
   pole=staff.finish('竹篙',fittings)
 }
 function punt(t){
   if(!boatman)return
   boatman.gaze(.113*sin(t*.341),.16+.091*sin(t*.52),grade)
   boatman.pose(.63*t)
   const [a,b]=boatman.hands().map(p=>fittings.worldToLocal(p))
   pole.position.copy(a)
   pole.quaternion.setFromUnitVectors(V(0,1,0),a.sub(b).normalize())
 }
 yield
 // A low-waisted writing table. Let a little of the legs, apron and
 // warm worn edge remain visible when the camera settles at the desk.
 work.box(0,top-.041,-.09,2.699,.082,1.066,0xa96b3b)
 work.box(0,top-.091,-.09,2.652,.032,1.026,lac)
 for(const s of pair){
   work.box(0,top-.023,-.09+s*.535,2.728,.043,.047,teak)
   work.box(0,top-.138,-.09+s*.431,2.318,.134,.064,teak)
   work.box(s*1.34,top-.023,-.09,.045,.042,1.098,teak)
   for(const k of pair){
     const x=s*1.127,z=-.09+k*.431
     work.box(x,1.035,z,.094,.728,.092,teak)
     work.box(x,.701,z,.118,.065,.112,lac)
     work.box(x,1.233,z,.106,.032,.106,lac)
     work.box(x,.933,-.09,.065,.065,.916,teak)
     work.cord(seq(16,v=>[x-s*(.037+.227*(1-cos(v*PI*.5))),1.117+.141*sin(v*PI*.5),z]),.018,teak,.032,6)
   }
 }
 // Desk blotter, with a narrow dark border around the woven silk.
 work.box(0,top+.0025,-.033,1.524,.005,.737,0x443631)
 work.box(0,top+.0056,-.033,1.492,.0016,.706,0xcfac72)
 const mat=top+.0064
 // Two stages of carving: a flared foot spanning the cloth, then a thin
 // black sandalwood lip. Top plane is the seat of the 28.8 mm sculpture.
 const seat=batch()
 const profile=[[mat,.111],[1.479,.114],[1.482,.114],[1.486,.109],[1.487,.101],[1.49,.097],
   [1.491,.082],[1.496,.076],[1.515,.052],[1.521,.05],[1.525,.055],[1.53,.066],
   [1.532,.071],[1.537,.072],[1.54,.07],[1.542,.069],[1.544,.071],[1.548,.071],[1.55,.066]]
 seat.rings(profile.map(([h,r])=>[0,h,0,r,r*.568]),0x512322,64)
 // The underside of the carving darkens the centre of the seat. All
 // ornament stays below the support plane, including the gilt pinstripes.
 seat.cloth(64,8,(u,v)=>[.066*cos(u*tau)*v,1.55,.037488*sin(u*tau)*v],0x321f1e,(u,v)=>.286+.57*min(1,v*4))
 for(const [h,w] of [[1.481,.1144],[1.491,.088],[1.535,.0722],[1.545,.0714]]){
   seat.rings([[0,h-.00051,0,w,w*.57],[0,h+.00051,0,w,w*.57]],gild,64)
 }
 for(const k of pair)for(let n=-6;n<=6;n++){
   // A row of fine cloud heads rising out of the flared base.
   seat.cord(seq(20,v=>{
     const t=2.79*PI*v-.42,d=.0041*(1-.74*v),y=1.504+d*1.61*cos(t)
     const a=n*.214+d*2.31*sin(t)/.068,r=.076-(y-1.496)*(.024/.019)+.00021
     return [r*sin(a),y,k*r*.568*cos(a)]
   }),.00066,brass,.00038,4)
 }
 const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x614635,shininess:28})
 seat.finish('紫檀小座',inside,finish)
 yield
 // A reversible silk-covered stand supports a handscroll, its rolled ends
 // visible on both sides. A crop at the painting's physical paper height
 // contains the blue-green peaks, the farewell boat and the pale shore.
 const painting=group(inside,'传仇英《浔阳送别图》局部',0,1.495,-.307)
 painting.rotation.x=-.461
 const length=1.092,height=.3366
 const silk=batch()
 silk.box(0,.213,-.012,1.308,.434,.02,trim)
 silk.box(0,.213,.001,1.281,.421,.012,viridian)
 silk.box(0,.213,.008,1.104,.352,.004,gild)
 silk.box(0,.213,.011,1.098,.344,.003,ink)
 for(const s of pair){
   const x=s*.625
   silk.rings([[x,-.02,.024,0],[x,-.02,.024,.026],[x,.44,.024,.026],[x,.44,.024,0]],pith,18)
   for(let i=0;i<2;i++){
     const y=i?.441:-.02
     silk.rings([[x,y,.024,.018],[x,y+(2*i-1)*.02,.024,.02],
       [x,y+(2*i-1)*.024,.024,.015],[x,y+(2*i-1)*.024,.024,0]],lac)
   }
   for(let i=0;i<7;i++){
     const h=.04+.057*i
     silk.cord(seq(5,v=>[s*.57+.01*cos(v*tau),h+.014*sin(v*tau),.0076]),.00094,gild,.00094,4)
   }
   silk.box(s*.57,.214,.0075,.0017,.407,.001,gild)
   silk.box(0,.213+s*.191,.008,1.194,.0019,.002,gild)
   work.box(s*.46,1.489,-.449,.058,.036,.328,teak)
   work.branch([s*.46,1.498,-.601],[s*.46,1.79,-.479],.012,brass)
 }
 silk.finish('绫裱与卷轴',painting)
 const paper=new T.MeshBasicMaterial({color:0xe4d3aa})
 const folio=new T.Mesh(new T.PlaneGeometry(length,height),paper)
 folio.name='浔阳 · 画心';folio.userData.folio='xunyang'
 folio.position.set(0,.213,.013);painting.add(folio)
 let loading=false,failed=false
 function open(){
   if(loading||typeof Image==='undefined')return
   loading=true
   const img=new Image()
   img.decoding='async'
   img.onload=()=>{
     const canvas=document.createElement('canvas')
     canvas.width=2048;canvas.height=Math.round(canvas.width*height/length)
     const ctx=canvas.getContext('2d')
     ctx.imageSmoothingQuality='high'
     ctx.drawImage(img,3510,0,img.naturalHeight*length/height,img.naturalHeight,0,0,canvas.width,canvas.height)
     const map=new T.CanvasTexture(canvas)
     map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     paper.color.set(0xffffff);paper.map=map;paper.needsUpdate=true
   }
   img.onerror=()=>{failed=true}
   img.src='art/xunyang.jpg'
 }
 yield
 // A thin contact wash keeps the writing tools seated, even where the
 // directional shadow map is several centimetres per pixel.
 function shadows(){
   const n=64,p=new Uint8Array(n*n*4),uv=[]
   for(let i=0;i<n*n;i++){
     const x=(i%n+.5)*2/n-1,y=((i/n|0)+.5)*2/n-1
     p.set([25,15,17,207*max(0,1-x*x-y*y)**2],i*4)
   }
   const map=new T.DataTexture(p,n,n)
   map.needsUpdate=true;map.magFilter=map.minFilter=T.LinearFilter
   const o=shade.finish('案上投影',inside,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}))
   for(let i=0;i<o.geometry.attributes.position.count;i+=4)uv.push(0,0,0,1,1,1,1,0)
   o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));o.raycast=()=>{}
 }
 function shadow(x,y,z,w,d,angle=0){
   const q=(u,v)=>[x+u*w*cos(angle)+v*d*sin(angle),y+.00029,z+v*d*cos(angle)-u*w*sin(angle)]
   shade.plane(q(-1,-1),q(-1,1),q(1,1),q(1,-1),ink)
 }
 shadow(0,mat,0,.181,.106)
 shadow(.019,mat,.025,.213,.131,-.213)
 shadow(0,.67,-.09,1.74,1.034)
 for(const s of pair){
   shadow(s*.46,mat,-.291,.143,.097)
   for(const k of pair)shadow(s*1.127,.67,-.09+k*.431,.184,.148)
 }
 const clay=batch(),hot=batch(),sticks=batch()
 function turn(B,x,y,z,profile,color,n=24){
   B.rings(profile.map(([h,r,d])=>[x,y+h,z,r,d]),color,n)
 }
 // A dish lamp with a pinched wick.
 const lx=-.824,lz=-.178
 const lampFoot=[[0,.061],[.008,.074],[.02,.071],[.034,.036],[.037,.018],
   [.15,.019],[.161,.023],[.18,.025],[.189,.047],[.202,.056],[.206,.087],[.216,.098],
   [.238,.111],[.247,.114],[.249,.111],[.234,.097],[.227,.074],[.226,0]]
 turn(clay,lx,top,lz,lampFoot,0xc08b40,32)
 turn(clay,lx,top,lz,[[.231,0],[.232,.088]],tea)
 for(const [h,r] of [[.013,.073],[.032,.047],[.049,.022],[.143,.023],[.191,.055],[.239,.112]])
   turn(clay,lx,top,lz,[[h-.003,r],[h,r+.002],[h+.004,r]],brass)
 clay.branch([lx,top+.228,lz],[lx,top+.26,lz],.004,ink)
 hot.rings([[lx,top+.242,lz,.003],[lx,top+.25,lz,.012],[lx,top+.266,lz,.011],[lx-.003,top+.282,lz,.008],[lx+.003,top+.308,lz,0]],0xffcf5b)
 hot.oval(lx,top+.257,lz+.007,.008,.014,.007,pearl)
 shadow(lx,top,lz,.136,.123)
 const flame=group(inside,'灯芯',lx,top+.246,lz)
 hot.finish('灯焰',flame,light).position.set(-lx,-top-.246,-lz)
 const lightAtDesk=new T.PointLight(0xffcc89,2.52,2.62,1.47)
 lightAtDesk.position.set(lx+.059,top+.396,lz+.089)
 inside.add(lightAtDesk)
 yield
 // Brush jar. The blue leaves are painted over the curved porcelain.
 function leaves(x,y,z,r,h,n){
   for(let i=0;i<n;i++){
     const a=tau*i/n
     for(let j=0;j<3;j++){
       const b=j===0?0:j===1?.64:-.71
       tiny.cloth(2,6,(u,v)=>{
         const t=a+b*.65*v+sin(PI*v)*(u-.5)*.208
         return [x+r*cos(t),y+h*v*(1-abs(b)*.52),z+r*sin(t)]
       },blue)
     }
   }
 }
 const pot=-1.127
 turn(clay,pot,top,-.136,[[0,.069],[.007,.074],[.018,.071],[.025,.092],[.238,.092],
   [.242,.09],[.242,.085],[.235,.085],[.082,.084],[.081,0]],ware)
 for(const h of [.029,.04,.213,.219,.23])turn(clay,pot,top,-.136,[[h,.0925],[h+.004,.0925]],blue)
 leaves(pot,top+.054,-.136,.0929,.147,11)
 shadow(pot,top,-.136,.171,.135)
 for(let i=0;i<8;i++){
   const a=2.39*i,r=rand(.042,.067),h=rand(.31,.48)
   const p=t=>[pot+r*cos(a)*t,top+.082+(h-.082)*t*.51,-.136+r*sin(a)*t]
   sticks.branch(p(0),p(2),.008,any([reed,red,teak,elm]),.0095,9)
   sticks.branch(p(1.878),p(2.041),.01,trim,.011,9)
   sticks.branch(p(2.039),p(2.11),.012,pith,.013,9)
   sticks.branch(p(2.1),p(2.293),.013,ink,.0005,10)
 }
 yield
 // A pair of blue-bound volumes with sewn edges and an opened leaf.
 const bookX=1.043,bookZ=.16
 for(let j=0;j<2;j++){
   const x=bookX-j*.023,y=top+.021+.042*j,z=bookZ+j*.021
   work.box(x,y,z,.373,.037,.45,pearl)
   for(const s of pair)sticks.box(x,y+s*.019,z,.385,.004,.457,blue)
   sticks.box(x+.187,y,z,.011,.039,.445,blue)
   for(const s of [-.178,-.07,.07,.178]){
     sticks.cord([[x+.196,y-.021,z+s],[x+.196,y+.024,z+s],[x+.166,y+.024,z+s]],.0019,pith)
   }
   sticks.branch([x+.166,y+.024,z-.178],[x+.166,y+.024,z+.178],.0012,pith)
 }
 shadow(bookX,top,bookZ,.315,.265)
 function verse(){
   if(typeof document==='undefined')return
   const sheet=document.createElement('canvas')
   sheet.width=512;sheet.height=640
   const p=sheet.getContext('2d')
   p.fillStyle='#ffebbc';p.fillRect(0,0,512,640)
   p.font='54px "Kaiti SC",STKaiti,KaiTi,"Songti SC",serif'
   p.textBaseline='middle';p.textAlign='center';p.fillStyle='#392525'
   for(const [i,line] of ['潯陽江頭夜送客','楓葉荻花秋瑟瑟','主人下馬客在船','舉酒欲飲無管絃'].entries()){
     ;[...line].forEach((c,j)=>p.fillText(c,416-94*i,92+j*69+rand(-4,4)))
   }
   p.strokeStyle='#b53d17';p.lineWidth=5;p.strokeRect(49,491,48,48)
   p.fillStyle=p.strokeStyle;p.font='32px serif';p.fillText('讀',73,515)
   const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const page=new T.Mesh(new T.PlaneGeometry(.278,.3475),new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}))
   page.rotation.set(-PI/2,.0,.046)
   page.position.set(bookX-.041,top+.0848,bookZ+.012)
   page.name='诗叶 · 琵琶行';inside.add(page)
 }
 verse()
 yield
 // A plum cutting in a long-necked bottle. Each bud belongs to a twig,
 // and the leading shoot passes above the upper roll without hiding it.
 const vx=1.013,vz=-.288
 turn(clay,vx,top,vz,[[0,.074],[.012,.076],[.024,.067],[.059,.096],[.151,.129],
   [.203,.131],[.24,.109],[.263,.071],[.298,.044],[.322,.034],[.416,.037],
   [.426,.048],[.441,.049],[.446,.036],[.381,.029],[.333,0]],0x63a99e,30)
 for(const [h,r] of [[.012,.077],[.319,.036],[.33,.035],[.431,.05]]){
   turn(clay,vx,top,vz,[[h,r],[h+.004,r]],gild)
 }
 shadow(vx,top,vz,.216,.174)
 function bloom(x,y,z,r){
   const a=rand(0,tau)
   const c=any([0xffb9a1,0xff896f,0xfc462e,0xfdf2d5])
   sticks.oval(x,y,z,r*.55,r*.47,r*.52,red,6)
   for(let i=0;i<5;i++){
     const u=a+tau*i/5
     sticks.oval(x+cos(u)*r*.581,y+sin(u)*r*.581,z+r*.16,r*.49,r*.426,r*.337,c,6,u)
   }
   sticks.oval(x,y,z+r*.454,r*.209,r*.216,r*.139,gild,6)
 }
 for(const [s,knots] of [[-1,[[0,.35],[-.011,.442],[-.084,.533],[-.141,.657],[-.252,.681],
      [-.351,.745],[-.42,.729],[-.569,.821]]],[1,[[0,.351],[.015,.444],[.097,.538],[.183,.542],
      [.255,.586],[.274,.639],[.374,.685]]],[-1,[[0,.35],[.003,.44],[-.006,.595],[-.045,.68],[.013,.851]]]]){
   const fork=knots.map(([x,h],j)=>[vx+x,top+h,vz+(j<2?0:rand(-.07,.046))])
   sticks.cord(fork,.009,lac,.0019)
   for(let j=2;j<fork.length;j++){
     const [x,y,z]=fork[j],dx=s*rand(.012,.12),h=rand(.062,.16)*(j%3===0?-1:1),d=rand(-.03,.094)
     sticks.cord([fork[j],[x+dx*.62,y+.25*h,z+d*.1],[x+dx,y+h,z+d]],.0035,teak,.0013)
     bloom(x+dx,y+h,z+d,rand(.016,.029))
     if(j%2)bloom(x,y,z,rand(.018,.029))
     else sticks.oval(x+.62*dx,y+.25*h,z+d*.1,.009,.012,.012,red,6)
   }
 }
 yield
 // The inkstone has a cut well, an ink stick, a mountain-shaped rest,
 // and a second brush laid down with its tip still wet.
 const ix=-.446,iz=-.088
 turn(clay,ix,mat,iz,[[0,.11,.072],[.009,.124,.082],[.028,.124,.082],[.035,.12,.078],
   [.036,.106,.072],[.032,.088,.051],[.018,.078,.042],[.017,0]],0x2b242b,32)
 turn(clay,ix,mat,iz,[[.024,.082,.045],[.025,0]],0x141219)
 shadow(ix,mat,iz,.192,.137)
 shadow(-.595,mat,.008,.043,.085,-.145)
 for(let i=0;i<4;i++)tiny.cord(seq(13,v=>{
   const a=(v*.225+i*.244)*PI-.019
   return [ix+cos(a)*.112,mat+.0364,iz+sin(a)*.074]
 }),.00083,brass)
 sticks.box(-.595,mat+.008,.008,.032,.016,.124,ink,-.145)
 tiny.box(-.595,mat+.0165,.008,.017,.0006,.091,gild,-.145)
 const stand=[[-.477,0],[-.468,.027],[-.46,.028],[-.446,.015],[-.435,.017],
   [-.419,.04],[-.412,.04],[-.394,.016],[-.38,.016],[-.366,.03],[-.361,.029],[-.352,0]]
 clay.cloth(10,stand.length-1,(u,v,i,j)=>{
   const [x,h]=stand[j],w=.009*cos(tau*u)
   return [x,mat+.006+.54*h+w,.079+.011*sin(tau*u)]
 },0x84bc9e)
 for(let j=0;j<2;j++)clay.oval(stand[j?9:1][0],mat+.018,.079,.008,.009,.01,0x84bc9e,9)
 clay.box(-.414,mat+.003,.079,.138,.006,.03,0x72a888)
 shadow(-.414,mat,.079,.126,.027)
 const handle=t=>[-.388+.088*t,mat+.029-.025*t,.079+.288*t]
 sticks.branch(handle(-.424),handle(.845),.0067,elm,.007,12)
 sticks.branch(handle(-.466),handle(-.347),.0074,trim,.0071,12)
 sticks.branch(handle(-.473),handle(-.454),.0077,gild,.0077,12)
 sticks.branch(handle(.844),handle(.906),.0078,trim,.0079)
 sticks.branch(handle(-.465),handle(-.51),.0088,pith,.0097,12)
 sticks.branch(handle(-.509),[-.442,mat+.019,-.089],.0097,ink,.00023,12)
 sticks.branch(handle(.902),handle(.911),.0078,brass,.0001,12)
 shadow(-.36,mat,.179,.015,.221,.297)
 yield
 // Cinnabar dish, a seal, and its raised cord.
 const sx=.489,sz=-.086
 turn(clay,sx,mat,sz,[[0,.039],[.006,.042],[.009,.051],[.021,.068],[.027,.067],[.028,.06],[.02,.053],[.017,0]],ware,32)
 turn(clay,sx,mat,sz,[[.022,.055],[.028,.038],[.029,0]],0xd92818,28)
 turn(clay,sx,mat,sz,[[.022,.068],[.026,.068]],blue)
 shadow(sx,mat,sz,.106,.101)
 const seal=.674
 sticks.box(seal,mat+.047,.032,.054,.094,.054,0xb47646,.223)
 sticks.box(seal,mat+.003,.032,.055,.006,.055,red,.223)
 sticks.oval(seal,mat+.094,.032,.021,.017,.019,brass,10)
 sticks.cord([[seal,mat+.1,.032],[seal+.031,mat+.095,.06],[seal+.052,mat+.018,.086],
   [seal+.04,mat+.004,.116],[seal-.01,mat+.002,.137]],.0028,red)
 sticks.branch([seal-.01,mat+.005,.137],[seal-.075,mat+.006,.155],.0058,red,.011)
 shadow(seal,mat,.032,.058,.061)
 // The steel edges and locks of peel pick up the lamp from the side.
 for(const [x,z,a] of [[.274,.12,.22],[.338,.089,.301],[.415,.117,.369]]){
   const part=(t,h=0)=>[x+t*sin(a),mat+.007+h,z+t*cos(a)]
   sticks.branch(part(0),part(.126),.0055,teak,.008,10)
   clay.branch(part(-.005),part(.02),.0057,brass,.006,10)
   clay.branch(part(-.028),part(-.004),.0022,0x919383,.0039,8)
   const edge=part(-.058,-.0035)
   clay.branch(part(-.025),edge,.0037,0xbfc8cd,.0018,6)
   clay.plane(edge,part(-.052,.004),part(-.025,.002),part(-.025,-.002),0xd3e2dd)
   clay.branch(part(.126),part(.132),.0081,lac,.0003,10)
   shadow(x+.034*sin(a),mat,z+.034*cos(a),.015,.179,a)
 }
 function stone(x,z,a){
   const r=.009,b=.014
   tiny.cloth(20,12,(u,v)=>{
     const t=u*tau,w=sin(PI*v)**.79*(1.068-.26*v)
     const q=r*w*cos(t),d=b*(2*v-1)
     return [x+q*cos(a)+d*sin(a),mat+.0081+.87*r*sin(t)*w,z+d*cos(a)-q*sin(a)]
   },0xc28854,(u,v)=>.99+.19*cos(44*u+7*v)+.13*sin(21*v-48*u),true)
   shadow(x,mat,z,.018,.026,a)
 }
 stone(-.167,.07,.746);stone(-.184,.107,-1.64);stone(-.2,.047,-.26)
 for(let j=0;j<28;j++){
   const x=rand(-.182,.181),z=rand(.115,.188),w=rand(.001,.004),s=rand(-.002,.002)
   tiny.cloth(6,1,(u,v)=>[x+w*cos(u*PI)+s*v,mat+.00018+w*(.1+.74*v)*sin(u*PI),z+v*.0019],reed)
 }
 wood(boat,'画舫')
 wood(fine,'舷窗细作',fittings)
 yield
 glow.finish('纱灯',root,light)
 wood(work,'榉木案',inside,1.52)
 yield
 sticks.finish('笔墨',inside)
 clay.finish('瓷与铜',inside,finish)
 tiny.finish('文房',hand)
 shadows()
 function update(t,dt,near,camera){
   const d=camera?.position?.distanceTo(root.position)??(near?0:Infinity)
   fittings.visible=d<84;inside.visible=d<52;hand.visible=d<10
   if(d<21)open()
   else if(failed)loading=failed=false
   if(fittings.visible)punt(t)
   lightAtDesk.intensity=2.37+.09*sin(t*9.213)+.06*sin(t*19.31)
   flame.rotation.z=.085*sin(t*8.31)
 }
 update(0)
 return {floor,blocks,update,folio}
}
