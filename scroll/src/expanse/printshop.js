// 汴京西市 · A living illustration of 活板. This is an invented workshop.
// The workspace uses enlarged simplified characters to make the reversal
// legible. The sorts have already been fired. Warming, levelling and cooling
// the type bed are condensed. The visitor can keep printing the same form.
;(()=>{
 'use strict'
 const first='千山鸟飞绝万径人踪灭',second='孤舟蓑笠翁独钓寒江雪'
 const full=first+second
 const {PI,sin,cos,min,max,exp,abs,floor,ceil,hypot,atan2}=Math,tau=2*PI
 const clamp=t=>min(1,max(0,t))
 const sm=t=>{t=clamp(t);return t*t*(3-2*t)}
 const ease=(a,b,t)=>sm((t-a)/(b-a))
 const stages=['ink','paper','rub','lift'],phases=['dry','inked','laid','rubbed']
 const times={ink:1.38,paper:.8,rub:1.04,lift:1.16,swap:.85,couplet:1.39}
 // The case and the iron frame contain the very same twenty pieces throughout.
 // Store impressions independently of the current type and the camera.
 function form(){
   let order=full,selected=-1,stage=0,motion=null,printed='',previous='',count=0
   let queue=[],comparing=false
   function status(){
     return {
       plate:order.slice(0,10),reserve:order.slice(10),
       printed,previous,count,selected,comparing,letter:order[selected]||'',
       phase:phases[stage],next:stages[stage],busy:!!motion,
       action:motion?.action||'',progress:motion?.p||0
     }
   }
   function begin(action,goal=order){
     selected=-1
     motion={action,p:0,goal}
   }
   function press(cmd){
     if(cmd==='reset'){
       order=full;stage=0;selected=-1;motion=null;queue=[]
       count=0;printed=previous='';comparing=false
       return true
     }
     if(motion)return false
     if(cmd==='compare'){
       if(count<2||stage!==0||selected>=0)return false
       comparing=!comparing
       return true
     }
     comparing=false
     if(cmd==='cancel'){selected=-1;return true}
     if(/^type:(?:[0-9]|1[0-9])$/.test(cmd)){
       const i=+cmd.slice(5)
       if(stage>=2)return false
       if(selected<0){selected=i;return true}
       if(i===selected){selected=-1;return true}
       const a=[...order]
       const old=a[i];a[i]=a[selected];a[selected]=old
       begin('swap',a.join(''))
       return true
     }
     if(cmd==='couplet'){
       if(stage>=2)return false
       const front=order.slice(0,10)
       begin('couplet',front===first?second+first:full)
       return true
     }
     const i=cmd==='print'?3:stages.indexOf(cmd)
     if(i<stage)return false
     queue=stages.slice(stage,i+1)
     begin(queue.shift())
     return true
   }
   function advance(dt){
     while(motion&&dt>0){
       const {action,p,goal}=motion
       const duration=times[action],left=(1-p)*duration
       if(dt<left){
         motion.p=p+dt/duration
         break
       }
       dt-=left
       if(goal!==order){
         if(goal.slice(0,10)!==order.slice(0,10))stage=0
         order=goal
       }else if(action==='lift'){
         previous=printed;printed=order.slice(0,10);count++;stage=0
       }else stage++
       motion=null
       if(queue.length)begin(queue.shift())
     }
   }
   // A hand may take over one operation. Cancelling a gesture (for
   // example when a second finger joins a pinch) restores the prior stage.
   function guide(action,p){
     if(!motion||action!==motion.action||queue.length)return false
     if(p==null)motion=null
     else motion.p=clamp(p)
     return true
   }
   return {status,press,advance,guide,get goal(){return motion?.goal||order}}
 }
 function ShanPrint(T,root){
   const {batch,group,rand:R,any,mix,tween,paint}=ShanBrush(T,root,8310611)
   const machine=form(),status=machine.status
   const P=(...a)=>new T.Vector3(...a)
   const wood=0x854d2a,cedar=0xaf7144,tea=0x5f3423,walnut=0x46271e
   const sap=0xce9b62,honey=0xe4b575,hemp=0xd8b882,linen=0xe7cf9c,cream=0xf7e6bf
   const seal=0xa7331d,rust=0xb84b2b,red=0x7e221e,beryl=0x638673,blue=0x315063
   const indigo=0x203644,black=0x1f1b1a,iron=0x393940,ironLight=0x736756,jade=0x314f4c
   const stage=group(root,'西市书坊')
   stage.rotation.y=PI
   const distant=group(stage,'招幌'),front=group(stage,'坊间'),desk=group(stage,'印案')
   const blocks=[[-1.58,1.58,-.679,.53],[-1.17,-.36,.43,1.01],[-2.66,2.66,1.32,2.31],
     [-2.75,-1.95,-.95,.87],[1.98,2.75,-.95,.87]]
   const table=.918,bed=table+.018,face=bed+.059
   const dx=.094,dz=.094,caseX=.308,caseDX=.106,caseDZ=.106
   const paperWidth=.282,paperDepth=.568,hinge=-paperWidth*.5
   const inkX=.219,padX=-.226,toolRow=.389
   const slot=i=>{
     const column=floor((i%10)/5)-.5,row=(i%5)-2
     return i<10?[dx*column,bed,row*dz]:[caseX+caseDX*column,table+.014,row*caseDZ]
   }
   // Draw text on objects in the shop's own coordinate system. No text or
   // controls are overlaid on the viewer. The same glyph masks cut the clay
   // and print the paper, including any characters the visitor has moved.
   function canvas(w,h){
     const el=document.createElement('canvas')
     el.width=w;el.height=h
     return el
   }
   const font=px=>px+'px "STKaiti","KaiTi","Kaiti SC","Songti SC","Noto Serif CJK SC",serif'
   function texture(el){
     const map=new T.CanvasTexture(el)
     map.colorSpace=T.SRGBColorSpace
     map.anisotropy=4
     return map
   }
   function notice(text,x,y,z,w,h,vertical,frontColor,back,angle=0){
     const c=canvas(vertical?228:640,vertical?704:206),ctx=c.getContext('2d')
     ctx.fillStyle=back;ctx.fillRect(0,0,c.width,c.height)
     ctx.lineWidth=4;ctx.strokeStyle=frontColor
     ctx.strokeRect(11,11,c.width-22,c.height-22)
     ctx.lineWidth=1;ctx.strokeRect(18,18,c.width-36,c.height-36)
     ctx.fillStyle=frontColor;ctx.textAlign='center';ctx.textBaseline='middle'
     const size=vertical?min(158,630/text.length):min(151,540/text.length)
     ctx.font=font(size)
     for(let i=0;i<text.length;i++){
       const shift=(i-(text.length-1)*.5)*size*1.024
       ctx.fillText(text[i],c.width*.5+(vertical?0:-shift),c.height*.52+(vertical?shift:0))
     }
     const mat=new T.MeshLambertMaterial({map:texture(c),side:T.DoubleSide})
     const o=new T.Mesh(new T.PlaneGeometry(w,h),mat)
     o.position.set(x,y,z);o.rotation.y=angle;o.name=text
     o.userData.access='print';front.add(o)
   }
   function grain(){
     const m=paint.clone()
     m.onBeforeCompile=s=>{
       s.vertexShader='varying vec3 timber;\n'+s.vertexShader.replace('#include <begin_vertex>',
         '#include <begin_vertex>\n timber=position;')
       s.fragmentShader='varying vec3 timber;\n'+
         'float flux(vec2 q){vec3 v=fract(q.xyx*vec3(.113,.17,.227));v+=dot(v,v.zyx+41.11);return fract((v.x+v.y)*v.z);}\n'+
         'float fleck(vec2 q){vec2 a=floor(q),b=fract(q);b=b*b*(3.-2.*b);return mix(mix(flux(a),flux(a+vec2(1.,0.)),b.x),mix(flux(a+vec2(0.,1.)),flux(a+vec2(1.)),b.x),b.y);}\n'+
         'float shade(vec2 p,vec2 r){vec2 q=max(vec2(0.),abs(p)-r);return exp(-65.*length(q));}\n'+
         s.fragmentShader.replace('#include <color_fragment>',[
           '#include <color_fragment>',
           'vec2 w=vec2(timber.x+.31*timber.y,timber.z+.139*timber.y);',
           'float d=fleck(w*vec2(2.,9.));',
           'w.y+=.021*d+.003*sin(9.*w.x+4.*d);',
           'float vein=fleck(w*vec2(4.,143.));',
           'float fibre=fleck(w*vec2(19.,485.));',
           'float flecks=fleck(w*vec2(214.,317.));',
           'diffuseColor.rgb*=.69+.24*d+.23*vein+.19*fibre+.133*flecks;',
           'diffuseColor.rgb*=.8+.2*smoothstep(.045,.18,fibre);',
           'if(abs(timber.y-.92)<.003){',
           '  vec2 p=timber.xz;',
           '  float mask=shade(p,vec2(.121,.26));',
           '  mask+=shade(p-vec2(.308,0.),vec2(.127,.294));',
           '  mask+=shade(p-vec2(-.282,0.),vec2(.152,.298));',
           '  mask+=shade(p-vec2(.219,.389),vec2(.149,.082));',
           '  mask+=shade(p-vec2(-.226,.389),vec2(.09,.052));',
           '  mask+=shade(p-vec2(-.855,-.091),vec2(.129,.224));',
           '  mask+=shade(p-vec2(-1.247,-.046),vec2(.215,.158));',
           '  diffuseColor.rgb*=1.-min(.644,.467*mask);',
           '  float wear=1.-smoothstep(.17,.32,length(p-vec2(.216,.392)));',
           '  float ink=pow(fleck(172.*p),6.)*wear;',
           '  diffuseColor.rgb*=1.-.62*ink;',
           '}'
         ].join('\n'))
     }
     return m
   }
   const timber=grain()
   function join(b,name,parent,mat=paint,access='print'){
     const o=b.finish(name,parent,mat)
     o.userData.access=access
     o.castShadow=o.receiveShadow=true
     return o
   }
   {
     const b=batch()
     for(const s of [-1,1]){
       for(const z of [-2.121,.78]){
         const x=s*2.48,y=z<0?3.35:2.761
         b.rings([[x,0,z,.132],[x,.164,z,.123],[x,.238,z,.088],[x,y,z,.073]],tea,10)
         b.rings([[x,.01,z,.155],[x,.12,z,.143],[x,.168,z,.118]],ironLight,8)
         b.branch([x,1.96,.78],[x,2.74,.089],.049,cedar,.048)
         b.branch([x,2.04,.78],[s*1.93,2.54,.78],.051,wood,.045)
       }
       b.branch([s*2.698,3.229,-2.24],[s*2.698,2.577,.96],.056,tea)
     }
     for(const z of [-2.19,.81]){
       b.branch([-2.78,z<0?3.185:2.528,z],[2.78,z<0?3.185:2.528,z],.063,wood)
     }
     const canopy=(u,v)=>[(u-.5)*5.489,3.25-.61*v-.148*sin(PI*v)+.031*sin(tau*11*u),-2.267+3.191*v]
     b.cloth(54,6,canopy,jade,(u,v)=>.76+.28*v+.163*sin(tau*u*11))
     b.cloth(54,3,(u,v)=>{
       const [x,y,z]=canopy(u,1)
       return [x,y-.063*v,z+.032*v]
     },hemp)
     b.box(0,table-.08,.084,3.16,.156,1.194,wood)
     b.box(0,1.111,-1.95,4.73,2.16,.346,tea)
     join(b,'苇篷与坊架',distant,timber)
   }

   let built=false,detailed=false,printer,sample,leaf,brush,rubber,reader
   const pieces=[]
   function book(b,x,y,z,w,c,n=4,tilt=0){
     const h=.116*w,l=w*.754
     const p=(a,r)=>[x+cos(tilt)*a+sin(tilt)*r,z+cos(tilt)*r-sin(tilt)*a]
     b.box(x,y+.47*h,z,w*.978,h*.84,l*.978,linen,tilt)
     b.box(x,y+.08*h,z,w,h*.108,l,c,tilt)
     b.box(x,y+.96*h,z,w,h*.107,l,c,tilt)
     const [a,r]=p(-w*.36,-.03*l)
     b.box(a,y+1.025*h,r,w*.11,.0012,l*.63,cream,tilt)
     for(let i=0;i<n;i++){
       const [a,r]=p(.443*w,(i/(n-1)-.5)*.76*l)
       b.box(a,y+h*.506,r,w*.133,h*1.127,.0094,hemp,tilt)
     }
   }
   function bowl(b,x,y,z,r,h,c){
     b.rings([[x,y,z,.45*r],[x,y+.064*h,z,.52*r],[x,y+.228*h,z,.83*r],
       [x,y+.654*h,z,r],[x,y+.9*h,z,.786*r],[x,y+h,z,.83*r],[x,y+h,z,.749*r],
       [x,y+.63*h,z,.853*r],[x,y+.32*h,z,.04*r]],c,19)
   }
   function shop(){
     built=true
     const beams=batch(),boards=batch(),goods=batch(),flags=batch(),paper=batch()
     // Shallow cupboards stand in front of the existing lattice facade.
     for(let i=0;i<8;i++)beams.box((i-3.5)*.636,1.22,-1.653,.051,2.424,.448,cedar)
     const cover=[0x42665f,indigo,0x8e4533,jade,blue,walnut,0x696346]
     for(let j=0;j<6;j++){
       const y=.151+.405*j
       beams.box(0,y,-1.629,4.65,.049,.495,wood)
       for(let k=0;k<7;k++){
         const x=(k-3)*.636
         if(j===5)continue
         const pile=['0524110','1243202','4051331','1512403','0235104'][j][k]
         if(pile==='0'){
           for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){
             const a=x+(i-(3-r)*.5)*.126,h=y+.086+.105*r,z=R(-1.51,-1.414)
             paper.branch([a,h,-1.765],[a,h,z],.061,any([linen,cream,hemp]),.061,9)
             paper.branch([a,h,z-.01],[a,h,z+.028],.029,wood,.029,9)
             paper.oval(a,h,z+.029,.028,.028,.007,tea,6)
           }
         }else if(pile==='1'||pile==='3'){
           // Stacks in dyed wrappers, closed with narrow linen ties.
           const tint=pile==='1'?indigo:any([rust,jade,wood]),w=R(.396,.509)
           const n=pile==='1'?2:3
           for(let i=0;i<n;i++){
             const a=x+R(-.021,.021),h=y+.079+i*.109,z=R(-1.545,-1.518)
             goods.box(a,h,z,w,.099,.339,i===1?any(cover):tint)
             for(const side of [-1,1]){
               goods.box(a+side*.322*w,h,z,.014,.104,.342,hemp)
             }
             goods.box(a+.055*w,h,z+.171,.112,.053,.003,linen)
           }
         }else if(pile==='2'){
           const w=R(.378,.457),n=4+floor(R(0,3))
           for(let i=0;i<n;i++){
             const c=i%3===1?linen:cream,h=y+.046+i*.05
             const a=x+R(-.033,.033),z=R(-1.6,-1.527)
             const angle=R(-.127,.075)
             goods.box(a,h,z,w,.04,.342,c,angle)
             goods.box(a,h+.023,z,w+.01,.007,.346,any(cover),angle)
           }
         }else if(pile==='4'){
           // A few shelves occupied by jars of paste and bound paper.
           bowl(goods,x-.133,y+.024,-1.52,.118,.231,any([jade,beryl,tea]))
           for(let i=0;i<3;i++){
             goods.box(x+.129,y+.057+i*.064,-1.554,.208,.061,.366,any([hemp,cream,linen]))
           }
         }else{
           for(let i=0;i<2;i++){
             goods.box(x+(i?1:-1)*.192,y+.178,-1.516,.152,.307,.329,any(cover))
           }
           for(let i=0;i<7;i++){
             const c=any([hemp,cream,linen,blue,walnut])
             goods.box(x+R(-.021,.021),y+.042+i*.044,-1.476,.24,.043,.249,c,R(-.073,.073))
           }
         }
       }
     }
     beams.box(0,2.379,-1.65,4.77,.09,.502,walnut)
     for(const s of [-1,1]){
       beams.box(s*2.302,1.84,-.79,.062,1.69,1.487,wood)
       beams.box(s*2.302,1.34,-.042,.103,2.68,.109,wood)
       beams.box(s*2.302,.877,-.79,.133,.073,1.514,tea)
       for(let j=0;j<12;j++){
         const x=2.288*s,z=-1.49+j*.129
         beams.box(x,1.76,z,.121,1.763,.025,cedar)
       }
       for(const x of [-1.32,1.32]){
         const z=s*.379+.08
         beams.box(x,.423,z,.143,.846,.143,walnut)
         beams.box(x,.081,z,.167,.153,.171,wood)
         beams.box(x,.687,z,.186,.264,.191,tea)
         beams.branch([x,.474,z],[x-Math.sign(x)*.351,.857,z],.039,cedar)
       }
       beams.box(0,.714,s*.382+.08,2.771,.164,.098,tea)
       beams.box(0,.814,s*.434+.08,2.866,.032,.026,cedar)
       beams.box(0,.169,s*.381+.08,2.673,.092,.087,wood)
     }
     // End grain, narrow joints and rounded edges of the planed worktop.
     for(let i=0;i<7;i++){
       boards.box(0,table-.009,(i-2.5)*.17,3.174,.023,.168,i%2?0x9a6036:0x9a6039)
     }
     boards.box(0,table-.046,.684,3.154,.077,.033,cedar)
     for(let i=0;i<7;i++)book(goods,-1.247+R(-.052,.043),table+i*.052,-.046,.449,any(cover),4,R(-.079,.079))
     for(let i=0;i<4;i++){
       const x=-1.372+i*.113
       paper.branch([x,table+.063,.223],[x,table+.063,.449],.055,linen,.055,13)
       paper.oval(x,table+.063,.449,.055,.055,.006,cream,13)
       paper.branch([x,table+.063,.31],[x,table+.063,.346],.058,red,.058,13)
     }
     // A folded ream, a block of wood for levelling the form and trays
     // with other repeated sorts, beyond the twenty working characters.
     for(let i=0;i<17;i++){
       paper.box(-.867+R(-.008,.008),table+.004+i*.0062,-.091,.239,.006,.432,i%3?cream:linen,R(-.032,.031))
     }
     beams.box(.919,table+.018,.247,.284,.033,.448,cedar,-.11)
     beams.box(.917,table+.044,.247,.249,.027,.374,wood,-.11)
     beams.box(.917,table+.073,.247,.101,.042,.241,tea,-.11)
     for(let j=0;j<2;j++){
       const X=1.341,Y=table+j*.089
       beams.box(X,Y+.014,-.026,.373,.026,.743,tea)
       for(const s of [-1,1]){
         beams.box(X+s*.18,Y+.042,-.026,.016,.083,.745,wood)
         beams.box(X,Y+.042,-.026+s*.369,.368,.083,.018,wood)
       }
       if(j===1){
         for(let col=0;col<5;col++)for(let row=0;row<11;row++){
           const x=X+(col-2)*.065,z=-.026+(row-5)*.064
           goods.box(x,Y+.051,z,.06,.054,.059,any([honey,hemp,0xc88853]))
           for(let l=0;l<3;l++)goods.box(x+R(-.011,.011),Y+.079,z+R(-.014,.011),.011,.004,.035,tea,R(-.77,.75))
         }
       }
     }
     bowl(goods,.928,table,-.207,.106,.221,beryl)
     for(let i=0;i<8;i++){
       const x=.932+R(-.056,.057),p=[x+R(-.13,.148),table+R(.286,.514),-.214+R(-.156,.163)]
       beams.branch([x,table+.118,-.212],p,.0088,sap,.0088,7)
       goods.branch(p,[p[0],p[1]+.043,p[2]],.011,black,.002,7)
     }
     bowl(goods,-.768,table,.316,.101,.091,jade)
     goods.oval(-.768,table+.076,.316,.079,.004,.079,0x1d2224,24)
     for(const s of [-1,1]){
       const x=s*1.868
       beams.branch([x,2.585,.803],[x,2.315,.803],.011,tea)
       const y=1.998
       flags.rings([[x,y-.229,.803,.074],[x,y-.208,.803,.127],[x,y-.139,.803,.161],
         [x,y+.139,.803,.161],[x,y+.208,.803,.127],[x,y+.229,.803,.074]],rust,22)
       for(let i=0;i<9;i++){
         const d=(i-4)*.041,r=.162-.054*abs(i-4)**2/16
         flags.rings([[x,y+d,.803,r],[x,y+d+.006,.803,r]],red,18)
       }
       for(const a of [-1,1]){
         beams.rings([[x,y+a*.227,.803,.086],[x,y+a*.265,.803,.086]],tea,12)
       }
       flags.branch([x,y-.263,.803],[x,y-.514,.803],.008,red,.036,6)
     }
     // Separate hanging signs mark the open frontage from both approaches.
     beams.box(.17,2.444,-.687,1.742,.494,.084,tea)
     beams.box(.17,2.451,-.633,1.711,.464,.035,walnut)
     for(const s of [-1,1]){
       beams.branch([.17+s*.67,2.656,-.695],[.17+s*.67,2.91,-.695],.018,walnut)
     }
     notice('書坊',.17,2.453,-.613,1.676,.443,false,'#f6d892','#54251b')
     const x=2.466,z=1.122
     beams.branch([x,2.413,.612],[x,2.413,1.481],.029,tea)
     flags.box(x,1.661,z,.023,1.458,.526,red)
     notice('刊印詩文',x+.015,1.665,z,.518,1.429,true,'#f7ce88','#953323',PI*.5)
     notice('刊印詩文',x-.015,1.665,z,.518,1.429,true,'#f7ce88','#953323',-PI*.5)
     join(beams,'窗棂、书架与榫卯',front,timber)
     join(boards,'案面',front,timber,'press')
     join(goods,'案头器物',front)
     join(paper,'书卷与纸捆',front)
     join(flags,'灯笼和幌子',front)
     printer=window.cityActor({T,era:4},{seed:568201,role:'scholar',scale:1.034,girth:1.054,
       detail:2,name:'书坊印工',skin:0xc48c66,color:0x416367,sash:0x69412d,
       trim:0x263e47,hat:'scarf',hatColor:0x393234,beard:true,grey:true})
     printer.root.position.set(.746,0,-.769)
     printer.root.rotation.y=-.36
     printer.mesh.userData.access='print'
     front.add(printer.root)
     // The printer holds a folded sample up to the light. Keep it attached
     // to the hand throughout the breathing and turning of the figure.
     const leaf=batch()
     for(const side of [-1,1]){
       const fold=(u,v)=>[
         .098+.102*side*u,-.055+.249*v-.013*u*u,
         .041*u*u+.032*v*v-.011*sin(PI*v)+.006*sin(PI*u)]
       leaf.cloth(7,6,fold,side>0?linen:cream,(u,v)=>.856+.144*sin(.812*PI*u))
       for(let i=0;i<5;i++){
         const x=.13+i*.165
         const a=fold(x,.083),b=fold(x,.92)
         a[2]-=.002;b[2]-=.002
         leaf.branch(a,b,.0021,walnut,.0021,4)
       }
     }
     sample=join(leaf,'校样',front)
   }

   const masks=new Map(),N=128
   function matrix(ch){
     const sample=canvas(N,N),c=sample.getContext('2d',{willReadFrequently:true})
     c.font=font(.89*N);c.fillStyle='#181512'
     const m=c.measureText(ch)
     const w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
     const h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
     const k=min(1.11,.865*N/max(w||N,h||N))
     c.translate(N/2,N/2);c.scale(k,k)
     c.fillText(ch,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5,
       (m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5)
     const a=c.getImageData(0,0,N,N).data
     masks.set(ch,sample)
     return (u,v)=>u>=0&&u<N&&v>=0&&v<N&&a[(v*N+u)*4+3]>86?1:0
   }
   function type(ch,index){
     const b=batch(),hit=matrix(ch)
     const x=i=>(.5-i/N)*.089,z=j=>(j/N-.5)*.089,y=.05,raised=.059
     const bisque=any([0xdbac71,0xe1b683,0xd7a869,0xd69861]),burnt=0x572b19
     const w=.0459
     for(const s of [-1,1]){
       const a=(X,Y,Z)=>[X,Y,Z*s]
       b.plane(a(-w,.001,w),a(w,.001,w),a(w,.047,w),a(-w,.047,w),bisque,.61)
       b.plane(a(-w,.047,w),a(w,.047,w),a(.043,y,.043),a(-.043,y,.043),bisque,.84)
       const p=(X,Y,Z)=>[s*Z,Y,X]
       b.plane(p(-w,.001,w),p(w,.001,w),p(w,.047,w),p(-w,.047,w),bisque,.73)
       b.plane(p(-w,.047,w),p(w,.047,w),p(.043,y,.043),p(-.043,y,.043),bisque,.91)
     }
     b.plane([-.043,y,-.043],[-.043,y,.043],[.043,y,.043],[.043,y,-.043],bisque)
     b.plane([-w,.001,-w],[w,.001,-w],[w,.001,w],[-w,.001,w],0x8d4d2f)
     // Raster runs make a real cut face. Join adjoining runs along both
     // axes, including the counters. Opposite x direction gives the
     // raised reverse character. Its walls are independent of the ink.
     function runs(row,draw){
       let first=0,old=row(0)
       for(let i=1;i<=N;i++){
         const next=i<N?row(i):0
         if(next!==old){
           if(old)draw(first,i,old)
           old=next;first=i
         }
       }
     }
     for(let j=0;j<N;j++){
       runs(i=>hit(i,j),(l,r)=>{
         b.plane([x(l),raised,z(j)],[x(r),raised,z(j)],
           [x(r),raised,z(j+1)],[x(l),raised,z(j+1)],burnt)
       })
       runs(i=>hit(i,j)-hit(i,j-1),(l,r)=>{
         b.plane([x(l),y,z(j)],[x(r),y,z(j)],[x(r),raised,z(j)],[x(l),raised,z(j)],0x98502c)
       })
       runs(i=>hit(j,i)-hit(j-1,i),(l,r)=>{
         b.plane([x(j),y,z(l)],[x(j),y,z(r)],[x(j),raised,z(r)],[x(j),raised,z(l)],0x813e27)
       })
     }
     const mesh=join(b,'胶泥字 · '+ch,desk,paint,'press')
     const {position,color}=mesh.geometry.attributes
     const top=[]
     for(let i=0;i<color.count;i++){
       if(position.getY(i)>raised-.00001&&color.getX(i)<.13)top.push(i)
     }
     let value=-1
     const brown=new T.Color(burnt),black=new T.Color(0x10121b),c=new T.Color()
     function wet(u){
       if(value===u)return
       value=u;c.copy(brown).lerp(black,u)
       for(const i of top)color.setXYZ(i,c.r,c.g,c.b)
       color.needsUpdate=true
     }
     mesh.position.set(...slot(index));mesh.userData.glyph=ch
     return {mesh,ch,wet}
   }
   function tools(){
     const frame=batch(),casework=batch(),mount=batch(),ink=batch(),bristle=batch(),felt=batch()
     frame.box(0,table+.01,0,.24,.018,.519,iron)
     frame.box(0,bed,0,.203,.008,.491,0x76513c)
     for(const s of [-1,1]){
       frame.box(s*.103,table+.039,0,.013,.064,.497,iron)
       frame.box(0,table+.039,s*.242,.219,.064,.013,iron)
       frame.box(s*.103,table+.071,0,.012,.0018,.493,ironLight)
       frame.box(0,table+.071,s*.243,.219,.0018,.013,ironLight)
       frame.box(s*.116,table+.014,0,.007,.012,.512,ironLight)
       for(const q of [-1,1]){
         frame.oval(s*.103,table+.072,q*.242,.004,.0016,.004,sap,7)
         frame.oval(s*.085,table+.018,q*.252,.003,.002,.003,walnut,7)
       }
     }
     casework.box(caseX,table+.009,0,.255,.017,.574,tea)
     for(const s of [-1,1]){
       casework.box(caseX+s*.117,table+.038,0,.013,.074,.556,cedar)
       casework.box(caseX,table+.038,s*.27,.244,.074,.013,cedar)
       casework.box(caseX+s*.121,table+.073,0,.005,.003,.55,sap)
       for(const q of [-1,1]){
         casework.box(caseX+s*.117,table+.074,q*.257,.012,.003,.034,honey)
         casework.box(caseX+s*.103,table+.074,q*.27,.029,.003,.012,honey)
         frame.oval(caseX+s*.116,table+.077,q*.269,.0033,.001,.0033,iron,6)
       }
     }
     casework.box(caseX,table+.032,0,.009,.054,.543,wood)
     for(let i=0;i<4;i++)casework.box(caseX,table+.032,(i-1.5)*caseDZ,.223,.054,.008,wood)
     mount.box(-paperWidth,table+.006,0,paperWidth+.022,.012,paperDepth+.025,tea)
     for(let j=0;j<12;j++){
       mount.box(-paperWidth+R(-.004,.004),table+.0125+.0021*j,R(-.004,.004),
         paperWidth,.0021,paperDepth,any([cream,linen,hemp]),R(-.011,.011))
     }
     // Shallow ink-well and the tool at rest on its lip.
     ink.box(0,table+.019,0,.168,.034,.299,0x252321)
     ink.box(0,table+.031,.012,.152,.014,.275,0x15191a)
     for(const s of [-1,1]){
       ink.box(0+s*.081,table+.029,0,.012,.032,.29,iron)
       ink.box(0,table+.029,s*.147,.17,.032,.014,iron)
       ink.box(0+s*.081,table+.045,0,.012,.002,.304,ironLight)
     }
     ink.oval(0,table+.039,0,.068,.002,.121,0x0b0e17,36)
     for(let i=0;i<14;i++){
       ink.oval(0+R(-.052,.055),table+.041,R(-.119,.117),.002,.001,R(.003,.023),0x393339,7)
     }
     join(frame,'铁板与铁范',desk,paint,'press')
     join(casework,'木格',desk,timber,'press')
     join(mount,'纸垛',desk,paint,'press')
     const tray=join(ink,'盛墨石池',desk,paint,'press')
     tray.position.set(inkX,0,toolRow);tray.rotation.y=PI*.5+.031
     const head=.195
     bristle.box(0,.047,0,head,.029,.048,cedar)
     bristle.box(0,.063,0,head-.027,.004,.044,honey)
     for(let i=0;i<68;i++){
       const x=(i/67-.5)*head
       bristle.box(x,.017,R(-.001,.001),.003,.037,.041,any([black,0x231921,0x36241e,0x48372f]))
     }
     const handle=[[0,.058,0],[0,.082,.014],[0,.117,.068],[0,.157,.127]]
     bristle.cord(handle,.021,wood,.014,12)
     bristle.branch([0,.086,.018],[0,.095,.032],.021,red,.021,13)
     bristle.oval(0,.155,.127,.015,.016,.017,tea,12)
     for(const s of [-1,1]){
       bristle.box(.065*s,.043,0,.011,.044,.052,red)
       bristle.box(.065*s,.064,0,.003,.004,.054,honey)
     }
     brush=join(bristle,'墨刷',desk,paint,'press')
     // Rubbing pad shaped from a tied bundle of palm fibres.
     felt.box(0,.011,0,.112,.02,.18,tea)
     felt.box(0,.027,0,.109,.021,.179,wood)
     for(let i=0;i<32;i++){
       const x=(i-15.5)*.0034
       felt.branch([x,.039,-.089],[x,.04,.089],.0022,any([sap,honey,cedar,0xaf7748]),.0022,5)
     }
     felt.cord([[0,.026,-.066],[0,.069,-.046],[0,.081,.013],[0,.069,.046],[0,.026,.066]],.016,tea,.016,12)
     for(const s of [-1,1])felt.box(0,.029,s*.054,.114,.031,.019,jade)
     rubber=join(felt,'棕拂',desk,paint,'press')
     for(const [i,ch] of [...full].entries())pieces.push(type(ch,i))
   }

   function paperFibre(){
     const sheet=canvas(534,1074),c=sheet.getContext('2d')
     const a=c.createImageData(sheet.width,sheet.height)
     let seed=5151
     for(let i=0;i<a.data.length;i+=4){
       seed=(Math.imul(seed,1664525)+1013904223)>>>0
       const y=floor(.25*i/sheet.width),x=.25*i%sheet.width
       const edge=min(x,sheet.width-x,y,sheet.height-y)
       const f=(seed>>>24)*.082-10-14*exp(-edge*.086)
       a.data[i]=249+f;a.data[i+1]=234+f;a.data[i+2]=198+f;a.data[i+3]=255
     }
     c.putImageData(a,0,0)
     for(let i=0;i<8500;i++){
       const x=R(0,sheet.width),y=R(0,sheet.height)
       c.strokeStyle=any(['#86492319','#fffcdf99','#915a2d1a'])
       c.lineWidth=R(.33,.81)
       c.beginPath();c.moveTo(x,y);c.lineTo(x+R(-4.16,7.61),y+R(-3.68,4.94));c.stroke()
     }
     return sheet
   }
   function sheetSurface(base){
     const image=canvas(base.width,base.height)
     const ctx=image.getContext('2d'),map=texture(image)
     let key
     function write(text,copy){
       const id=text+'@'+copy
       if(key===id)return
       key=id
       ctx.drawImage(base,0,0)
       if(text){
         const w=.089*base.width/paperWidth
         for(let i=0;i<10;i++){
           const [x,,z]=slot(i),sample=masks.get(text[i])
           // After turning the sheet around its left edge, x is mirrored
           // again. The reading order runs down the right column first.
           const l=(.5-x/paperWidth)*base.width-w/2
           const t=(.5+z/paperDepth)*base.height-w/2
           ctx.globalAlpha=.18
           ctx.drawImage(sample,l-.93,t+.41,w+2,w+2)
           ctx.globalAlpha=.86+.093*sin(i*7.83+copy)
           ctx.drawImage(sample,l,t,w,w)
         }
         ctx.globalAlpha=1
         // Tiny unprinted fibres differ between impressions of one forme.
         let seed=451+copy
         for(let i=0;i<11724;i++){
           seed=(Math.imul(seed,1664525)+1013904223)>>>0
           ctx.fillStyle=i%4?'#f5d79c4d':'#fff4d689'
           ctx.fillRect((seed&65535)%base.width,(seed>>>16)%base.height,1+i%2,1)
         }
       }
       map.needsUpdate=true
     }
     return {write,map}
   }
   let sheet=()=>null
   function sheets(){
     const fibre=paperFibre()
     const proof=sheetSurface(fibre),previous=sheetSurface(fibre)
     const n=32,m=17
     const geom=new T.BufferGeometry(),xyz=[],uv=[],tri=[]
     for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
       const k=j*(n+1)+i
       xyz.push(0,0,0);uv.push(1-i/n,1-j/m)
       if(i<n&&j<m)tri.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
     }
     const position=new T.Float32BufferAttribute(xyz,3)
     geom.setAttribute('position',position)
     geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     geom.setIndex(tri)
     const printed=new T.MeshLambertMaterial({map:proof.map})
     const back=new T.MeshLambertMaterial({map:proof.map,side:T.BackSide})
     const stain={value:new Float32Array(10)}
     back.onBeforeCompile=s=>{
       s.uniforms.paste=stain
       s.fragmentShader='uniform float paste[10];\n'+s.fragmentShader.replace('#include <map_fragment>',[
         '#include <map_fragment>',
         'int column=vMapUv.x>.5 ? 0 : 5;',
         'int row=int(clamp(floor(2.5+(.5-vMapUv.y)*6.04),0.,4.));',
         'float wet=paste[column+row];',
         'diffuseColor.rgb=mix(vec3(.925,.814,.552),diffuseColor.rgb,.064+.196*wet);'
       ].join('\n'))
     }
     leaf=new T.Mesh(geom,printed)
     const reverse=new T.Mesh(geom,back)
     leaf.name='揭纸 · 墨迹';reverse.name='纸背'
     const prior=new T.Mesh(new T.PlaneGeometry(paperWidth,paperDepth),
       new T.MeshLambertMaterial({map:previous.map}))
     prior.name='上一印';prior.position.set(-paperWidth-.017,table+.039,-.012)
     prior.rotation.order='YXZ';prior.rotation.x=-PI/2;prior.rotation.y=.057
     for(const mesh of [leaf,reverse,prior]){
       mesh.userData.access='press';mesh.receiveShadow=true
       desk.add(mesh)
     }
     leaf.castShadow=reverse.castShadow=true
     // Integrate arc length along each transverse strip: the free corner
     // begins to lift first and the fibres bend without stretching.
     let old=-10,lastRub=-1
     function curl(open,rub){
       if(open===old&&lastRub===rub)return
       old=open;lastRub=rub
       const ds=paperWidth/n
       for(let j=0;j<=m;j++){
         const v=j/m,z=(v-.5)*paperDepth
         let x=hinge,y=mix(face+.0028,table+.045,ease(.59,.976,open))
         for(let i=0;i<=n;i++){
           const u=i/n
           if(i){
             const angle=PI*sm(open*1.37-.229*(1-u)-.141*v)
             x+=cos(angle)*ds;y+=sin(angle)*ds
           }
           const lift=.0048*sin(PI*v)*sin(PI*u)+.0016*sin(PI*v*3.6+u*2.8)
           const press=rub>0?exp(-(((v-rub)*9)**2)):0
           position.setXYZ(j*(n+1)+i,x,y+lift*(1-.81*press),z)
         }
       }
       position.needsUpdate=true
       geom.computeVertexNormals();geom.computeBoundingSphere()
     }
     // Read corners from the actual exposed face, even after another
     // blank has been laid down or the last two sheets have slid apart.
     function corners(mesh){
       const {position,uv}=mesh.geometry.attributes
       const ids=[0,0,0,0]
       for(let i=0;i<uv.count;i++){
         const u=uv.getX(i),v=uv.getY(i)
         if((u===0||u===1)&&(v===0||v===1))ids[v===1?u:3-u]=i
       }
       return ()=>{
         mesh.updateWorldMatrix(true,false)
         return ids.map(i=>P().fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld).toArray())
       }
     }
     const latest=corners(leaf),below=corners(prior)
     sheet=()=>{
       const s=status()
       if(!s.printed||s.busy)return null
       return s.phase==='laid'||s.phase==='rubbed'?below():latest()
     }
     let slide=0
     return (s,dt)=>{
       const p=s.progress
       let text=s.printed,under=s.previous,open=1,transfer=0,copy=s.count
       if(s.action==='paper'){
         text='';under=s.printed;open=1-p
       }else if(s.phase==='laid'||s.phase==='rubbed'){
         text=s.action==='rub'||s.phase==='rubbed'?s.plate:''
         under=s.printed;copy++
         open=s.action==='lift'?p:0
         transfer=s.action==='rub'?clamp((p-.146)/.523):Number(s.phase==='rubbed')
       }
       proof.write(text,copy)
       prior.visible=!!under
       if(under)previous.write(under,(s.action==='paper'||s.phase==='laid'||s.phase==='rubbed')?s.count:s.count-1)
       slide=s.comparing?min(1,slide+dt*2.2):max(0,slide-dt*5.64)
       const x=sm(slide)
       // If two successive sheets make the poem, keep its first column
       // on the right. Lift the top sheet while slipping the older one out.
       const topRight=!(s.previous===first&&s.printed===second)
       const free=topRight?x:0,draw=topRight?0:x
       leaf.position.set(free*.292,.038*free+.084*sin(PI*x),-.021*sin(PI*x))
       prior.position.set(-paperWidth-.017+.31*draw,table+.039+.047*draw+.031*sin(PI*draw),-.012*(1-draw))
       prior.rotation.y=.057*(1-draw)
       reverse.position.copy(leaf.position)
       for(let i=0;i<10;i++){
         const row=(i%5+.5)/5
         const auto=tool?.manual&&s.action==='rub'?0:ease(row-.094,row+.062,transfer)
         stain.value[i]=tool?.kind==='rub'&&tool.covered[i]?1:auto
       }
       curl(open,transfer)
     }
   }

   function compose(){
     if(detailed)return
     detailed=true
     tools()
     reader=sheets()
   }
   let held=null,drop=null,tool=null
   function display(s,dt=0){
     const order=s.plate+s.reserve,p=s.progress
     if(s.action!=='swap')drop=null
     if(tool?.kind!==s.action)tool=null
     const swapping=s.action==='swap'||s.action==='couplet'
     for(const {mesh,ch,wet} of pieces){
       const i=order.indexOf(ch),a=slot(i),b=machine.goal.indexOf(ch)
       mesh.position.set(...a);mesh.rotation.set(0,0,0)
       if(swapping&&b!==i){
         const delay=s.action==='swap'?0:.049*(i%10)
         const t=ease(delay,delay+(s.action==='swap'?1:.542),p)
         const q=slot(b),lift=sin(t*PI)
         const span=hypot(q[0]-a[0],q[2]-a[2])
         const shift=s.action==='swap'?.076*lift:0
         const h=(i<b?.219:.114)*lift
         const pos=tween(a,q,t)
         mesh.position.set(pos[0]+shift*(a[2]-q[2])/span,pos[1]+h,pos[2]+shift*(q[0]-a[0])/span)
         mesh.rotation.z=(i<b?.186:-.158)*lift
         if(drop?.i===i){
           const travel=ease(.17,1,p)
           const pos=tween(drop.pos,q,travel)
           mesh.position.set(pos[0],pos[1]+.051*lift,pos[2])
           mesh.rotation.x=.164*(1-travel)
         }
       }else if(s.selected===i){
         if(held)mesh.position.set(...held.pos)
         else mesh.position.y+=.079
         mesh.rotation.x=.211
       }else if(held?.target===i){
         mesh.position.y+=.012
       }
       let black=i>=10?0:Number(s.phase!=='dry')
       if(i<10&&s.action==='ink'){
         const row=(i%5+.49)/5
         black=tool?.covered[i]?1:tool?.manual?0:ease(row-.089,row+.07,(p-.185)/.367)
       }else if(swapping&&machine.goal.slice(0,10)!==s.plate)black*=1-ease(.03,.3,p)
       wet(black)
     }
     brush.position.set(inkX,table+.047,toolRow)
     brush.rotation.set(0,.466,0)
     rubber.position.set(padX,table+.001,toolRow)
     rubber.rotation.set(0,PI*.5-.064,0)
     if(s.action==='ink'){
       const reach=ease(0,.189,p)-ease(.831,1,p)
       const t=ease(.166,.553,p)-ease(.535,.843,p)
       const h=.245*4*reach*(1-reach)
       brush.position.set(mix(inkX,.004*sin(19*p),reach),mix(table+.047,face+.001,reach)+h,
         mix(toolRow,-.211+.418*t,reach))
       brush.rotation.y=mix(.466,0,reach)
       brush.rotation.x=-.139*sin(p*tau)*reach
     }
     if(s.action==='rub'){
       const reach=ease(0,.169,p)-ease(.837,1,p)
       const t=ease(.14,.504,p)-ease(.494,.85,p)
       const x=mix(-.043,.043,ease(.4,.571,p))+.008*sin(tau*4*p)
       rubber.position.set(mix(padX,x,reach),mix(table+.002,face+.006,reach)+.19*4*reach*(1-reach),
         mix(toolRow,-.154+.309*t,reach))
       rubber.rotation.y=mix(PI*.5-.064,-.11*cos(tau*p),reach)
     }
     if(tool&&(tool.kind==='ink'||tool.kind==='rub')){
       const isInk=tool.kind==='ink',o=isInk?brush:rubber
       const f=tool.manual?1:1-ease(tool.at,tool.at+.121,p)
       const touching=abs(tool.x)<.147&&abs(tool.z)<.265
       const h=face+(touching?(isInk?.001:.006):.07)
       o.position.lerp(P(tool.x,h,tool.z),f)
       o.rotation.x*=1-f
       o.rotation.y=mix(o.rotation.y,isInk?.036:-.033,f)
     }
     reader(s,dt)
   }
   function at(camera,u,v){
     const ray=new T.Raycaster()
     ray.setFromCamera({x:2*u-1,y:1-2*v},camera)
     stage.updateWorldMatrix(true,false)
     const point=ray.ray.intersectPlane(new T.Plane(P(0,1,0),-root.position.y-face),P())
     if(!point)return null
     return stage.worldToLocal(point)
   }
   function hit(camera,u,v){
     const p=at(camera,u,v)
     if(!p)return null
     const {x,z}=p,s=status()
     if(s.comparing&&x>-.449&&x<.177&&abs(z)<.325)return 'compare'
     if(abs(z-toolRow)<.114&&abs(x-padX)<.15)return 'rub'
     if(abs(z-toolRow)<.134&&abs(x-inkX)<.197)return 'ink'
     if((s.phase==='laid'||s.phase==='rubbed')&&abs(x)<.164&&abs(z)<.307)return s.next
     if(abs(x)<.104&&abs(z)<.247)return 'type:'+((x>=0?5:0)+max(0,min(4,Math.round(z/dz)+2)))
     if(abs(x-caseX)<.119&&abs(z)<.282)return 'type:'+((x>=caseX?15:10)+max(0,min(4,Math.round(z/caseDZ)+2)))
     if(x<-.123&&x>-.457&&abs(z)<.316)return s.phase==='dry'&&s.count>1?'compare':'paper'
     if(abs(x)<.155&&abs(z)<.292)return s.next
     return 'cancel'
   }
   function press(cmd){
     const i=status().selected
     const changed=machine.press(cmd)
     if(changed&&status().action==='swap'&&i>=0){
       const pos=slot(i);pos[1]+=.079
       drop={i,pos:held?.pos||pos}
     }
     if(cmd==='reset'||cmd==='cancel')held=null
     if(changed&&detailed)display(status())
     return changed
   }
   function tap(camera,u,v){
     const cmd=hit(camera,u,v)
     return cmd?press(cmd):false
   }
   // Touching a tool moves the actual object in the plane of the forme.
   // Sweep between samples so even a fast swipe touches each intervening row.
   function handle(p,kind){
     const a=tool.kind
     if(kind==='cancel'){
       machine.guide(a,null);tool=null
       if(detailed)display(status())
       return true
     }
     if(p){
       const x=min(.512,max(-.51,p.x)),z=min(.452,max(-.354,p.z))
       if(a==='ink'||a==='rub'){
         const steps=ceil(hypot(x-tool.x,z-tool.z)/.024)
         for(let n=0;n<=steps;n++){
           const t=n/max(1,steps),u=mix(tool.x,x,t),v=mix(tool.z,z,t)
           for(let i=0;i<10;i++){
             const [l,,r]=slot(i)
             if(abs(l-u)<(a==='ink'?.105:.068)&&abs(r-v)<(a==='ink'?.046:.094))tool.covered[i]=true
           }
         }
         tool.done=tool.covered.filter(Boolean).length/10
         machine.guide(a,.155+.467*tool.done)
       }else{
         tool.done=clamp((x-tool.start)/(a==='paper'?paperWidth:-paperWidth))
         machine.guide(a,tool.done)
       }
       tool.x=x;tool.z=z
     }
     if(kind==='end'){
       if(tool.done<.059)return handle(null,'cancel')
       tool.manual=false
       if(a==='ink'||a==='rub'){
         tool.at=tool.done===1?.816:.149
         machine.guide(a,tool.at)
       }
     }
     if(detailed)display(status())
     return true
   }
   function drag(camera,u,v,kind){
     if(tool?.manual)return handle(kind==='cancel'?null:at(camera,u,v),kind)
     if(kind==='cancel'){
       if(held)press('cancel')
       held=null
       return true
     }
     const cmd=hit(camera,u,v)
     const i=cmd?.startsWith('type:')?+cmd.slice(5):-1
     if(kind==='start'){
       const s=status()
       if(s.busy)return false
       if(cmd===s.next&&s.selected===-1&&!s.comparing){
         const p=at(camera,u,v)
         if(cmd==='ink'&&p.z<.274)return false
         if(!machine.press(cmd))return false
         tool={kind:cmd,x:p.x,z:p.z,start:p.x,manual:true,done:0,covered:Array(10).fill(false)}
         return true
       }
       if(i<0||s.phase==='laid'||s.phase==='rubbed')return false
       if(s.selected!==i){
         machine.press('cancel');machine.press(cmd)
       }
       const pos=slot(i);pos[1]+=.079
       held={i,pos,target:-1}
     }else if(!held)return false
     const p=at(camera,u,v)
     if(kind==='move'&&p){
       held.pos=[min(.516,max(-.477,p.x)),face+.093,min(.391,max(-.35,p.z))]
       held.target=i
     }
     if(kind==='end'){
       press(i<0||i===held.i?'cancel':cmd)
       held=null
     }
     if(detailed)display(status())
     return true
   }

   const phi=1.216,d=1.114,shift=.014
   const extent=(ratio,zoom)=>max(1.123,.984/ratio)/zoom
   // The pan is measured on the plane of the type, not on the screen.
   // Recover the same physical point beneath the fingers after a pinch.
   function pan(state,dx,dy,width,height,scale=1,u=.5,v=.5){
     if(!(width>0&&height>0))return
     const ratio=width/height,old=state.pressZoom||1
     const zoom=min(2.6,max(1,old*scale))
     function contact(x,y,z){
       const k=extent(ratio,z)*.5/d,a=(x*2-1)*ratio*k,b=(1-2*y+shift)*k
       const l=d*sin(phi)/(sin(phi)-b*cos(phi))
       return [a*l,-b*l/sin(phi)]
     }
     const a=contact(u-dx/width,v-dy/height,old),b=contact(u,v,zoom)
     const bound=(pos,n)=>min(n,max(-n,pos))
     const limit=1-1/zoom
     state.pressX=bound((state.pressX||0)+a[0]-b[0],limit*.587)
     state.pressZ=bound((state.pressZ||0)+a[1]-b[1],limit*.514)
     state.pressZoom=zoom
   }
   function lens(state,camera,width,height,amount=1){
     const k=sm(amount),ratio=width/height
     const target=P(root.position.x-(state.pressX||0),root.position.y+face,root.position.z-.109-(state.pressZ||0))
     const end=target.clone().add(P(0,d*sin(phi),-d*cos(phi)))
     const q=camera.quaternion.clone(),m=camera.projectionMatrix.elements
     const dx=m[8]*(1-k),dy=mix(m[9],shift,k)
     camera.position.lerp(end,k)
     camera.lookAt(target);camera.quaternion.slerp(q,(1-k)**3)
     camera.near=mix(camera.near,.032,k)
     const size=extent(ratio,state.pressZoom||1)
     camera.fov=mix(camera.fov,min(123,atan2(size*.5,d)*360/PI),k)
     camera.zoom=mix(camera.zoom,1,k)
     camera.updateProjectionMatrix()
     m[8]=dx;m[9]=dy
     camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
     camera.updateMatrixWorld()
   }
   let clock=-1
   function update(t,dt,near,camera,hush,ride,view={}){
     const d=camera.position.distanceTo(root.position)
     distant.visible=d<118
     front.visible=d<47
     desk.visible=d<16
     if(!desk.visible&&(held||tool?.manual))drag(null,0,0,'cancel')
     if(!front.visible)return
     if(!built)shop()
     if(desk.visible)compose()
     const s=status()
     const step=t===clock?0:dt
     if(s.busy&&!tool?.manual)machine.advance(step)
     clock=t
     printer.gaze(-.256+.269*sin(.58*t),s.busy?.36:.154+.125*sin(.411*t))
     printer.pose(t)
     sample.position.copy(front.worldToLocal(printer.hands()[1]))
     sample.rotation.set(.25+.044*sin(1.2*t),-.423+.09*sin(.58*t),-.155+.081*cos(.71*t),'YXZ')
     if(desk.visible)display(status(),step)
   }
   return {blocks,hit,tap,pan,drag,press,status,lens,update,sheet:()=>sheet()}
 }
 ShanPrint.form=form
 window.ShanPrint=ShanPrint
})()

