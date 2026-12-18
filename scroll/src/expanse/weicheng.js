// 渭城 · 岁久的客舍，朝雨刚歇。The road passes the open gallery and
// bends out of sight. The cups, eaves and willow tips share that street.
window.ShanWeicheng=function(T,root,land){
 'use strict'
 const {abs,min,max,cos,sin,PI,hypot,atan2,exp,sqrt}=Math,tau=PI*2
 const {batch,group,any,rand,mix,tween,paint,light}=ShanBrush(T,root,72105)
 const line=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const sides=[-1,1],sat=x=>min(1,max(0,x))
 function ease(a,b,t){const k=sat((t-a)/(b-a));return k*k*(3-2*k)}
 const blocks=[],street=group(root,'柳下客舍'),fine=group(street,'檐下'),far=group(root,'远村')
 const roof=batch(),wood=batch(),room=batch(),lit=batch(),silhouette=batch()
 const ash=0x3c4140,tile=0x435657,ink=0x2c2a28,old=0x53382d,elm=0x814e35,
   bronze=0xa87743,oxblood=0x92432b,reed=0xbe985c,lime=0xdac3a0,slate=0x69665a
 const cx=1.15,deck=.264
 const horseX=-7.308,horseZ=6.754,heading=2.035
 const lane=x=>4.83+.46*sin(x*.38)-.043*x-.048*min(0,x+4)**2
 const surface=(x,z)=>land.height(x+root.position.x,z+root.position.z)-root.position.y
 // The stain runs continuously across neighbouring pieces of timber.
 const grain=`
 float seed(vec2 p){
   vec3 q=fract(vec3(p.xyx)*.1031);
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float wash(vec2 p){
   vec2 i=floor(p),k=fract(p);
   k=k*k*(3.-2.*k);
   return mix(mix(seed(i),seed(i+vec2(1,0)),k.x),mix(seed(i+vec2(0,1)),seed(i+1.),k.x),k.y);
 }
 `
 const patina=paint.clone()
 patina.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 pos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npos=position;')
   shader.fragmentShader='varying vec3 pos;\n'+grain+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q=vec2(pos.x+.63*pos.z,pos.y+.29*pos.z);
    float a=wash(q*5.);
    float b=wash(q*vec2(86.,9.)+.86*a);
    float c=wash(q*vec2(63.,127.));
    diffuseColor.rgb*=.53+.31*a+.38*b+.36*c;
    diffuseColor.rgb+=vec3(.043,.032,.018)*smoothstep(.66,.94,b+.18*(a-c));
   `)
 }
 function solid(b,name,parent=street,material=patina){
   const mesh=b.finish(name,parent,material)
   mesh.castShadow=mesh.receiveShadow=true
   return mesh
 }
 function vessel(b,x,y,z,profile,c,n=16){
   b.rings(profile.map(([h,r])=>[x,y+h,z,r]),c,n)
 }
 function cover(x,z,w,d,h,peak,main=false){
   const top=(u,v,s,y=0)=>[x+w*u,h+peak*(1-v)**1.52+.27*u**8*v+y,z+s*(d*v+.14*v*u**6)]
   for(const s of sides){
     for(const b of [roof,silhouette])b.cloth(b===roof?24:6,b===roof?8:2,(u,v)=>top(2*u-1,v,s),tile,()=>rand(.75,1.15),s>0)
     const eave=line(20,t=>top(t*2-1,1,s,-.064))
     roof.cord(eave,.097,old,.097,7)
     for(const j of sides)roof.cord(line(7,t=>top(j,t,s,.072)),.098,ash,.072,7)
     const n=Math.round(w*(main?10:7))
     for(let i=0;i<=n;i++){
       const u=i/n*2-1,c=any([0x394647,0x455756,tile,0x485854,0x374342])
       const a=top(u,1,s,.032)
       const tiles=line(main?9:4,t=>top(u,t,s,.021))
       const b=main?wood:roof
       if(!main&&i%2)continue
       b.cord(tiles,main?.061:.081,c,main?.064:.086,5)
       if(!main||s<0)continue
       b.oval(a[0],a[1]-.006,a[2]+.035,.072,.077,.036,ash,8)
       b.oval(a[0],a[1]-.006,a[2]+.066,.03,.03,.007,0x79786a,6)
       b.branch(top(u,.6,s,-.196),top(u,1,s,-.157),.056,old,.056,7)
       const [xx,yy,zz]=top(u,1,s,-.16)
       b.box(xx,yy,zz+.01,.092,.087,.03,bronze)
     }
   }
   roof.cord(line(17,t=>[x+(t*2-1)*w,h+peak+.094+.14*(t*2-1)**8,z]),.114,ash,.114,8)
   for(const s of sides){
     const u=x+s*w
     roof.cord([[u-.62*s,h+peak+.18,z],[u-.19*s,h+peak+.233,z],[u+.022*s,h+peak+.44,z]],.153,tile,.045,6)
     if(main)for(let j=0;j<3;j++)wood.branch([u-s*.04,h+peak+.23,z+j*.014],[u-s*(.25+j*.05),h+peak+.42+j*.064,z],.04,ash,.008)
   }
 }
 function house(x,z,w,d,h){
   const W=w/2,D=d/2
   for(const b of [roof,silhouette])b.box(x,h*.483,z,w,h*.976,d,any([0xb19c7b,0xc5ac80,0xac9670]))
   roof.box(x,.304,z,w+.08,.698,d+.05,slate)
   for(const s of sides){
     for(const k of [-1,0,1])roof.box(x+k*W,h*.5,z+s*D,.17,h,.171,old)
     roof.box(x,h-.22,z+s*D,w+.3,.28,.28,old)
     const u=x+W*.49*s,f=z+D+.02
     roof.box(u,.86,f,w*.297,1.71,.136,ink)
     roof.box(u,1.12,f+.07,w*.246,.85,.05,0xc79f5a)
     for(let j=-3;j<=3;j++)roof.box(u+j*w*.035,1.12,f+.105,.051,.88,.061,old)
     roof.plane([x+s*W,h-.18,z-D],[x+s*W,h+1.63,z],[x+s*W,h+1.63,z],[x+s*W,h-.18,z+D],slate)
   }
   cover(x,z,W+.69,D+.73,h,1.54)
   blocks.push([x-W,x+W,z-D,z+D])
 }
 function lattice(x,z,w){
   const y=1.72
   room.box(x,.795,z,w,1.05,.128,old)
   room.box(x,1.68,z,w-.145,2.51,.118,elm)
   room.box(x,y+.19,z+.079,w-.178,1.167,.095,ink)
   lit.box(x,y+.19,z+.13,w-.23,1.056,.017,0xc59b5c)
   for(const j of [1.355,1.48,2.32,2.47])room.box(x,j,z+.164,w-.11,.041,.049,old)
   for(let j=-4;j<=4;j++)room.box(x+j*(w-.257)/8,y+.19,z+.169,.025,1.107,.037,old)
   for(const s of sides){
     room.box(x,1.701+s*.997,z+.131,w,.062,.078,old)
     room.box(x+s*(w*.5-.054),1.615,z+.124,.086,2.48,.096,old)
   }
   const low=w-.34
   room.box(x,1,z+.145,low,.326,.048,old)
   room.box(x,1,z+.168,low-.075,.245,.022,elm)
 }
 function shade(x,z,w,h){
   const y=2.944
   for(const s of sides)room.branch([x+s*.334*w,y+.045,z],[x+s*.334*w,y-h-.08,z],.008,ink)
   const slats=Math.ceil(h/.033)
   for(let j=0;j<slats;j++)room.box(x,y-j*h/slats,z,w,.027,.021,any([reed,bronze,0x9f7544]))
   room.branch([x-w*.51,y-h,z],[x+w*.51,y-h,z],.073,reed,.073,9)
   for(const s of sides)room.branch([x+s*.33*w-.028,y-h,z],[x+s*.33*w+.028,y-h,z],.081,old,.081,9)
 }
 function lamp(x,y,z){
   room.branch([x,y+.205,z],[x,3.058,z],.014,ink)
   vessel(lit,x,y,z,[[-.207,.09],[-.172,.165],[-.092,.212],[.108,.212],[.177,.163],[.208,.09]],0xf1ac51,16)
   for(const s of sides){
     room.branch([x,y+s*.24,z],[x,y+s*.195,z],.104,ink,.145,12)
     room.branch([x,y+s*.211,z],[x,y+s*.19,z],.148,bronze,.148,12)
   }
   for(let i=0;i<12;i++){
     const a=tau*i/12
     room.cord([[-.195,.135],[-.105,.213],[.113,.213],[.197,.133]].map(([v,r])=>[x+r*cos(a),y+v,z+r*sin(a)]),.006,elm,.006,3)
   }
   room.branch([x,y-.249,z],[x,y-.49,z],.021,oxblood,.038,8)
   room.oval(x,y-.266,z,.034,.042,.034,bronze,8)
 }
 function inn(){
   const L=cx-5.4,R=cx+5.4
   cover(cx,-3.42,6.49,5.1,3.36,2.019,true)
   silhouette.box(cx,1.55,-3.7,10.8,3.14,6.7,old)
   roof.box(cx,.069,-3.067,11.34,.282,8.316,slate)
   for(let i=0;i<31;i++)wood.box(cx,.216, .928-i*.267,11.262,.096,.262,any([0x986446,0x956143,0x8a5a3c,0x84553c]))
   for(let j=0;j<2;j++){
     roof.box(cx,.044+j*.07,1.44-j*.23,11.42,.115+j*.041,.437,slate)
     for(let i=0;i<10;i++)wood.box(cx+(i-4.5)*1.139,.109+j*.084,1.46-j*.23,1.128,.029,.423,any([0x857e6f,0x878270,0x77766b]))
   }
   const masonry=(x,z,w,d)=>{
     blocks.push([x-w/2,x+w/2,z-d/2,z+d/2])
     roof.box(x,1.83,z,w,3.21,d,lime)
     roof.box(x,.555,z,w+.069,.608,d+.054,slate)
   }
   for(const s of sides){
     const x=cx+5.4*s
     masonry(x,-4.46,.191,5.26)
     roof.plane([x,3.1,-7.15],[x,5.375,-3.42],[x,5.375,-3.42],[x,3.1,.81],0x76563b)
     for(const z of [-6.82,-4.5,-1.986])wood.box(x,1.96,z,.29,3.73,.19,old)
     masonry(cx+s*3.24,-6.96,4.318,.18)
     masonry(cx+s*4.58,-1.907,1.543,.156)
     for(const k of [1.327,2.34,3.35])lattice(cx+k*s,-1.91,.994)
     blocks.push([min(cx+.788*s,x),max(cx+.788*s,x),-2.04,-1.736])
     for(const u of [.84,3.83])wood.box(cx+u*s,1.98,-1.79,.154,3.56,.182,old)
     // Open door leaves face the inside of the room.
     for(let i=0;i<6;i++)room.box(cx+.88*s,1.509,-1.982-i*.135,.067,2.5,.13,any([elm,old,0x75452f]))
     for(const y of [.573,1.64,2.533])room.box(cx+s*.84,y,-2.292,.076,.093,.87,old)
     blocks.push([cx+s*.88-.08,cx+s*.88+.08,-2.73,-1.864])
     shade(cx+3.46*s,.493,2.904,s<0?.68:.97)
     shade(cx+1.72*s,-1.489,1.617,s<0?.514:.283)
     lamp(cx+1.29*s,2.285,.716)
     lamp(cx+3.01*s,2.034,-4.188)
   }
   roof.box(cx,3.29,-1.92,10.934,.99,.186,old)
   roof.box(cx,3.356,-6.96,10.934,.588,.184,old)
   roof.box(cx,3.042,.712,11.871,.219,.236,old)
   for(const y of [2.918,3.08])wood.box(cx,y,.843,11.793,.037,.042,bronze)
   for(let i=-1.5;i<2;i++){
     const x=cx+3.6*i,z=.713
     blocks.push([x-.12,x+.12,z-.12,z+.12])
     vessel(wood,x,deck,z,[[0,.177],[.128,.177],[.172,.148],[.2,.112]],slate,12)
     roof.branch([x,.414,z],[x,3.165,z],.117,oxblood,.109,13)
     for(let j=0;j<3;j++){
       const y=2.728+j*.132,w=.347+.258*j
       wood.box(x,y,z,w,.125,.294,old)
       wood.box(x,y+.028,z,.254,.137,w*.94,elm)
       for(const s of sides)wood.box(x+s*(.176+.151*j),y,z,.126,.126,.218,oxblood)
     }
   }
   // A shelf of sealed jars and a second, empty place in the open room.
   for(const s of sides){
     const x=cx+3.721*s
     room.box(x,1.285,-6.744,2.583,2.169,.243,ink)
     for(let j=0;j<3;j++){
       room.box(x,.435+j*.63,-6.52,2.749,.109,.61,old)
       for(let k=-2;k<=2;k++)jar(x+k*.483,.491+j*.63,-6.465,rand(.46,.69))
     }
     blocks.push([x-1.44,x+1.44,-6.91,-6.167])
   }
   for(let j=0;j<4;j++)jar(cx+4.14+j%2*.676,deck,-1.279+.77*(j>>1),rand(.83,1.16))
   blocks.push([cx+3.8,cx+5.17,-1.66,-.154])
   table(cx-2.81,-4.106)
   table(cx,-.04)
 }
 function jar(x,y,z,k){
   const shape=[[0,.153],[.051,.172],[.364,.261],[.556,.243],[.647,.146],[.69,.106],[.74,.134]]
   vessel(room,x,y,z,shape.map(([h,r])=>[h*k,r*k]),any([0x584533,0x483627,0x594737]),12)
   vessel(room,x,y,z,[[.639*k,.145*k],[.662*k,.126*k],[.688*k,.159*k],[.76*k,.148*k],[.77*k,0]],any([oxblood,0x973b22,0x8d6942]),12)
 }
 function table(x,z){
   const y=deck+.773
   const lacquer=0x612e22
   blocks.push([x-.408,x+.408,z-.373,z+.376])
   room.box(x,y-.042,z,.801,.084,.743,lacquer)
   room.box(x,y-.027,z,.81,.012,.754,bronze)
   for(const s of sides){
     room.box(x,y-.126,z+s*.276,.708,.098,.089,old)
     room.box(x+s*.309,y-.126,z,.079,.098,.721,old)
     for(const k of sides)room.box(x+s*.315,y-.41,z+k*.274,.071,.733,.074,lacquer)
   }
   const X=x-.096,Z=z-.16,celadon=0xb3c8aa
   vessel(room,X,y,Z,[[0,.063],[.026,.068],[.058,.106],[.174,.122],[.22,.103],[.248,.047],[.325,.041],[.339,.061],[.351,.064],[.354,.051],[.299,.03]],celadon,24)
   room.cord([[X+.085,y+.216,Z],[X+.143,y+.277,Z],[X+.177,y+.308,Z]],.029,celadon,.018,9)
   room.cord(line(9,t=>[X-.031-.125*sin(t*PI*.861),y+.299-.194*t,Z]),.009,celadon,.014,8)
   for(const [a,b] of [[.129,.067],[-.196,.132]]){
     vessel(room,x+a,y,z+b,[[0,.044],[.024,.081],[.045,.122],[.048,.117],[.022,.049],[.022,0]],0xbfb696)
     for(let i=0;i<7;i++)room.oval(x+a+(i===6?0:.058*sin(i*1.047)),y+.047+.032*(i===6),z+b+(i===6?0:.059*cos(i*1.047)),.029,.028,.03,any([0xcb722c,0x9b4427,0xbe9039]),7)
   }
   for(const s of sides)room.branch([x+.305+s*.013,y+.005,z+.201],[x+.277+s*.018,y+.005,z-.112],.005,0xcdaa6e,.003)
 }
 const breeze={value:0}
 function sway(shader){
   shader.uniforms.breeze=breeze
   shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float swing=breeze*1.36+position.x*.73+position.y*1.25;
    float end=1.-uv.y;
    transformed.x+=end*(.13*sin(swing)+.042*cos(breeze*2.91+position.z));
    transformed.z+=end*.068*sin(.78*swing+position.z*.21);
    transformed.y+=end*.043*cos(1.68*swing);
   `)
 }
 function willowBank(){
   const branches=batch(),roots=batch()
   const map=ShanBrush.willowInk(T,rand)
   const options={map,side:T.DoubleSide,alphaTest:.258}
   const foliage=new T.MeshBasicMaterial({...options,vertexColors:true,alphaToCoverage:true})
   foliage.onBeforeCompile=sway
   const depth=new T.MeshDepthMaterial({...options,depthPacking:T.RGBADepthPacking})
   depth.onBeforeCompile=sway
   const close=batch(),wide=batch(),uv=[],small=[]
   function tree(x,z,scale,lean,main=false){
     const turn=rand(0,tau)
     const base=surface(x,z)
     const pt=(u,v,w)=>[x+u*scale,base+v*scale,z+w*scale]
     blocks.push([x-.258*scale,x+.258*scale,z-.258*scale,z+.258*scale])
     const bark=0x46392a
     const trunk=[pt(0,-.12,0),pt(.028,.34,.06),pt(.27*lean,1.02,-.08),
       pt(.39*lean,1.856,.04),pt(.831*lean,2.374,.13),pt(.913*lean,3.438,.31),pt(1.21*lean,4.51,.18)]
     const widths=[.488,.32,.261,.201,.17,.123,.083]
     branches.rings(trunk.map((p,i)=>[...p,widths[i]*scale]),bark,12)
     silhouette.cord([trunk[0],trunk[3],trunk[6]],.241*scale,bark,.081*scale,4)
     for(let i=0;i<11;i++){
       const a=turn+i*tau/11
       if(!main&&i%2)continue
       const r=rand(.55,1.08)
       roots.cord([trunk[1],pt(cos(a)*.455,.075,sin(a)*.46),pt(cos(a)*r,-.013,sin(a)*r)],
         .153*scale,bark,.015,6)
       const cut=trunk.slice(0,5).map(([a1,h,b],k)=>{
         const f=a+sin(k*1.01+a)*.246,R=widths[k]*scale*.962
         return [a1+R*cos(f),h,b+R*sin(f)]
       })
       roots.cord(cut,rand(.016,.043)*scale,any([0x716044,0x42392f,0x534932]),.006,4)
     }
     const reach=(p,a,w,y)=>[p[0]+scale*cos(a)*w,p[1]+scale*y,p[2]+scale*sin(a)*w]
     function brush(tip,angle,w,l,index){
       const colour=any([0x739956,0x8caf60,0x86a959,0xb2c861,0xbcd765,0xdbe981])
       const c=tip[1]>scale*5.1?colour:any([colour,0x648c4f,0x739f54,0xa6bc56])
       const hollow=index%3===2
       function stroke(b,coords,n,m){
         b.cloth(n,m,(u,v)=>{
           coords.push((+hollow+u*.99+.005)*.5,1-v)
           const q=2*u-1
           const across=q*w*(1+.114*sin(v*PI)),out=l*(.224*sin(v*1.81)-.124*q*q)
           return [tip[0]+across*sin(angle)+out*cos(angle)+v*l*.084,
             tip[1]-v*l-.133*q*q*w,tip[2]-across*cos(angle)+out*sin(angle)]
         },c,(u,v)=>.70+.23*(1-v)+.17*sin(PI*u))
       }
       stroke(close,uv,main?3:2,main?4:2)
       if(index===0||index===3)stroke(wide,small,1,1)
     }
     const n=main?13:9
     for(let j=0;j<n;j++){
       const a=turn+2.422*j,from=trunk[j<3?3:j<6?4:j<8?5:6]
       const radius=j<8?rand(1.952,3.565):rand(.915,2.282)
       const up=rand(1.271,2.291)
       const joint=reach(from,a+.27,radius*.26,up*.68)
       const knuckle=reach(joint,a-.168,radius*.414,up*.224)
       const end=reach(knuckle,a+.086,radius*.329,up*.133)
       const woodline=[from,tween(from,joint,.676),joint,knuckle,end]
       woodline[1][0]-=.162*scale
       branches.cord(woodline,.103*scale,bark,.028*scale,7)
       for(let i=0;i<(main?7:4);i++){
         const k=(i+1)/(main?7:4)
         const stem=k<.5?tween(joint,knuckle,k*2):tween(knuckle,end,2*k-1)
         const b=a+(i%2?1:-1)*rand(.42,1.396)
         const middle=reach(stem,b,rand(.247,.476),rand(.096,.443))
         const tip=reach(middle,b-.16,rand(.143,.532),rand(-.389,.023))
         if(main||i%2===0)branches.cord([stem,middle,tip],.032*scale,bark,.007*scale,4)
         const clear=abs(tip[2]-lane(tip[0]))<2.281?1.817:.24
         const len=max(.64,min(tip[1]-base-clear,rand(1.645,3.89)*scale))
         if(z>0&&tip[2]<1.75&&tip[0]>-5.53&&tip[0]<7.72)continue
         brush(tip,b,rand(.443,.964)*scale,len,i)
         if(i%2===0)brush(middle,b+.919,rand(.794,1.027)*scale,rand(1.05,2.25)*scale,3)
       }
     }
   }
   tree(-5.88,2.035,1.28,1.17,true)
   tree(5.32,7.812,1.185,.49,true)
   tree(-8.314,7.659,1.134,-.736,true)
   tree(8.029,1.503,1.026,-.531)
   tree(1.29,-10.022,1.212,.743)
   tree(-12.154,.382,.822,-.468)
   tree(-14.78,5.19,1.148,.648)
   tree(-19.124,-2.961,.834,-.73)
   tree(-23.74,-7.979,1.134,.71)
   tree(-14.029,-13.92,1.224,-.859)
   tree(14.88,6.632,1.246,-.93)
   tree(.202,13.491,1.221,.92)
   solid(branches,'老柳虬枝')
   solid(roots,'柳根',fine)
   const hanging=close.finish('嫩柳长丝',street,foliage)
   hanging.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   hanging.castShadow=true
   hanging.customDepthMaterial=depth
   hanging.userData.noTouch=true
   const grove=wide.finish('柳色',far,foliage)
   grove.geometry.setAttribute('uv',new T.Float32BufferAttribute(small,2))
   grove.userData.noTouch=true
 }
 // A thin, stained slip over the world's terrain. Reflecting the gallery
 // and trees against an approximate vertical plane avoids another offscreen
 // render for every eye, including both sides of a folded scroll.
 function rainRoad(){
   const ground=batch(),stones=batch(),garden=batch()
   const mat=paint.clone()
   mat.onBeforeCompile=shader=>{
     shader.uniforms.now=breeze
     shader.uniforms.place={value:root.position}
     shader.vertexShader='varying vec3 pos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npos=position;')
     shader.fragmentShader='varying vec3 pos;uniform float now;uniform vec3 place;\n'+grain+
     shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 p=pos.xz;
       float q=min(0.,p.x+4.);
       float lane=4.83+.46*sin(.38*p.x)-.043*p.x-.048*q*q;
       float road=(p.y-lane)/length(vec2(1.,.088*q));
       float jasper=wash(p*1.72);
       float chalk=wash(p*vec2(6.,15.)+.71*jasper);
       float dust=wash(p*vec2(57.,76.));
       float soil=.45*jasper+.31*chalk+.24*dust;
       float track=abs(abs(road)-.813)+.039*chalk;
       float courtyard=1.-smoothstep(.0,1.42,max(abs(p.x-1.15)-5.59,p.y-3.56));
       float route=max(1.-smoothstep(2.13,2.93,abs(road)+1.64*(soil-.5)),courtyard);
       vec3 clay=mix(vec3(.153,.115,.079),vec3(.389,.316,.219),soil);
       clay*=.681+.43*soil+.215*smoothstep(.04,.158,track);
       vec3 moss=mix(vec3(.047,.086,.044),vec3(.27,.31,.098),soil);
       diffuseColor.rgb=mix(moss,clay,route)*(.61+.735*soil);
       float trench=abs(p.y-1.836)+.36*smoothstep(5.6,6.,abs(p.x-1.15));
       float pool=max(1.-smoothstep(.139,.25,trench+.16*(chalk-.5)),route*smoothstep(.43,.56,.52*wash(p*vec2(.64,1.18))+.35*soil+.1*jasper));
       pool*=smoothstep(1.59,1.694,p.y)+step(7.34,abs(p.x-1.15))*(1.-smoothstep(1.59,1.694,p.y));
       diffuseColor.rgb*=1.-.5*pool;
     `).replace('#include <opaque_fragment>',`
       vec3 eye=cameraPosition-place;
       vec3 ray=normalize(pos-eye);
       vec2 ripple=p*vec2(1.75,34.);
       float stripe=wash(ripple+vec2(now*.37,0.))-.52;
       vec2 refl=vec2(p.x+ray.x*(p.y-.7)/max(.085,-ray.z),-ray.y*(p.y-.7)/max(.085,-ray.z));
       refl+=vec2(stripe*.59,stripe*.74+.14*chalk);
       float edge=abs(refl.x-1.15);
       float inn=(1.-smoothstep(5.46,6.66,edge))*(1.-smoothstep(3.06,4.99,refl.y))*step(ray.z,0.);
       float pillar=1.-smoothstep(.057,.189,abs(mod(edge,3.6)-1.8));
       float lantern=exp(-6.*length(vec2(abs(refl.x-1.15)-1.29,(refl.y-2.26)*.63)));
       vec2 green=p+ray.xz*(3.15+.31*stripe)/max(.072,-ray.y);
       float tree=min(min(length(green-vec2(-5.94,2.21)),length(green-vec2(5.51,7.79))),length(green-vec2(8.,1.46)));
       float leaves=1.-smoothstep(2.12,5.74,tree+2.39*(wash(green*2.26)-.51));
       vec3 mirror=mix(vec3(.575,.649,.58),vec3(.12,.187,.101)*(.75+jasper),leaves);
       mirror=mix(mirror,vec3(.132,.087,.059)*(1.-pillar*.61)+vec3(.89,.366,.054)*lantern,inn);
       float shine=pow(1.-clamp(-ray.y,0.,1.),2.);
       float glint=smoothstep(.27,.49,stripe+.186*(dust-.5));
       mirror+=vec3(.21,.27,.232)*glint;
       float wet=(.265+.393*shine)*pool+.116*route*shine;
       outgoingLight=mix(outgoingLight,mirror,wet);
       #include <opaque_fragment>`)
   }
   ground.cloth(98,72,(u,v)=>{
     const x=(u-.5)*49,z=(v-.5)*36
     const fade=ease(.831,1,max(abs(u-.5),abs(v-.5))*2)
     return [x,surface(x,z)+.034-.048*fade,z]
   },0xffffff,1,true)
   ground.finish('朝雨浥轻尘',street,mat).receiveShadow=true
   // Edges of the stone drip course are chipped individually. A narrow
   // exposed water channel catches the drops between the two stone rows.
   for(let row=0;row<2;row++){
     let x=-4.68
     while(x<6.74){
       const w=rand(.43,.99)
       const z=2.248+row*.447+rand(-.023,.027)
       const c=any([0x7a776a,0x837f6f,0x6f7064,0x757463])
       stones.box(x+w*.5,.045,z,w-.031,rand(.024,.048),.417,c,rand(-.032,.032))
       x+=w
     }
   }
   for(let i=0;i<670;i++){
     const x=rand(-22,23),s=i%2?1:-1
     const d=rand(2.364,7.13),z=lane(x)+s*d
     if(z< -15||z>15||x>-4.69&&x<7.659&&z<6.98)continue
     const r=rand(.106,.327)
     const c=any([0x699242,0x819352,0x8f9b49,0x53825a,0x9da952])
     for(let j=0;j<7;j++){
       const a=rand(0,tau),b=rand(0,r*1.24)
       const u=x+b*cos(a),v=z+b*sin(a),h=r*rand(.44,1.16),k=sin(a)*h
       garden.plane([u,.024,v],[u+.019,.021,v+.015],[u+.019+k*.298,h*.623,v+h*.19],
         [u+k*.766,h,v+h*.61],c,rand(.55,1.223))
     }
   }
   for(let i=0;i<741;i++){
     const x=rand(-19,18),z=lane(x)+rand(-2.411,2.587)
     if(z< -14||z>15)continue
     const k=rand(.014,.087)
     if(i%3===0)stones.oval(x,.03,z,k,k*.432,k*.66,any([slate,0x574e3e,0x726350]),5)
     else{
       const a=rand(0,tau),u=k*cos(a),v=k*sin(a)
       garden.plane([x,.039,z],[x+.71*u-v*.156,.043,z+v*.62+u*.136],[x+u*1.679,.04,z+v*1.746],
         [x+.641*u+.15*v,.049,z+.602*v-.163*u],any([0x788141,0x394f36,0x949945,0xb4ab54]))
     }
   }
   solid(stones,'檐沟石板',fine)
   garden.finish('湿草与落叶',street).castShadow=false
 }
 // Water collects on individual tile ends. Each drop accelerates until
 // impact; the two broken rings start at the same time and place.
 function afterRain(){
   const drops=batch(),rings=batch(),haze=batch()
   const beads=[]
   for(let i=0;i<65;i++){
     const u=i/32-1
     if(abs(u)<.117||abs(u)>.886||rand()>.71)continue
     const x=cx+6.49*u,y=3.25+u**8*.27,z=1.73+.14*u**6
     beads.push({x,y,z,cycle:rand(1.39,3.97),phase:rand(0,4)})
     drops.oval(0,0,0,.005,.012,.005,0xc6dccc,6)
     for(const s of sides)rings.cloth(23,1,(u,v)=>{
       const a=u*tau*(s<0?.88:.92)+1.286*i*s,r=(s<0?.66:1)+.054*v
       return [cos(a)*r,0,sin(a)*r]
     },s<0?0x729790:0xc5ccc3)
   }
   const clear=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:.66})
   const points=drops.finish('檐滴',fine,clear)
   const ripples=rings.finish('檐下涟漪',fine,clear)
   for(const o of [points,ripples]){o.frustumCulled=false;o.userData.noTouch=true}
   const a=points.geometry.attributes.position,b=ripples.geometry.attributes.position
   const p=a.array.slice(),q=b.array.slice(),n=a.count/beads.length,m=b.count/beads.length
   // The tail of the shower passes over the road, never inside the inn.
   for(let j=0;j<470;j++){
     const x=rand(-16,14),y=.25*Math.floor(rand(0,36)),z=rand(2.32,11.94),l=rand(.064,.147)
     haze.plane([x,y,z],[x+.006,y,z+.002],[x+.009,y+l,z],[x+.007,y+l,z],0xd1e4e4)
   }
   const damp=clear.clone()
   damp.onBeforeCompile=shader=>{
     shader.uniforms.now=breeze
     shader.vertexShader='uniform float now;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       float startY=floor(position.y*4.)*.25;
       transformed.y=mod(startY-now*5.8,9.)+(position.y-startY);
       transformed.x+=(transformed.y-position.y)*.049;
     `)
   }
   const drizzle=haze.finish('余雨',fine,damp)
   drizzle.userData.noTouch=true
   return t=>{
     damp.opacity=.122+.071*sin(t*.436)
     beads.forEach(({x,y,z,cycle,phase},i)=>{
       const u=(t+phase)%cycle,d=sqrt((y-.037)/4.9)
       const h=max(.037,y-4.9*u*u),f=min(u/d,1)
       const k=1-ease(d-.016,d,u)
       for(let j=n*i;j<n*(i+1);j++)a.setXYZ(j,x+p[j*3]*k,h+p[j*3+1]*k*(.9+3.45*f),z+.054*f+p[j*3+2]*k)
       const r=sat((u-d)/.577),s=.149*sqrt(r)
       for(let j=m*i;j<m*(i+1);j++)b.setXYZ(j,x+q[j*3]*s,.04-.008*r**4,z+.054+q[j*3+2]*s)
     })
     a.needsUpdate=b.needsUpdate=true
   }
 }
 // Broad contact washes remain visible under the deep roof where sunlight
 // and the main shadow map cannot reach.
 function footShadows(){
   const tint=batch()
   const alpha=[]
   function shadow(x,y,z,w,d,weight=.61){
     tint.cloth(16,3,(u,v)=>{
       alpha.push(.012,.009,.007,weight*(1-v)**2)
       return [x+w*v*cos(u*tau),y,z+d*v*sin(u*tau)]
     },ink)
   }
   for(const s of sides){
     const x=cx+.651*s,z=-.12-.063*s
     shadow(x,deck+.001,z,.372,.398,.77)
     for(const k of sides)shadow(x+.053*s*k,deck+.002,z+.08*k,.16,.093,.87)
     for(const k of sides)shadow(cx+.315*s,deck+.001,-.04+.274*k,.14,.14,.83)
     shadow(cx+1.8*s,deck+.001,.714,.448,.416)
     shadow(cx+5.4*s,deck+.001,.714,.356,.336)
   }
   shadow(horseX,.036,horseZ,.716,1.397,.72)
   for(const side of sides)for(const x of [.48+.101*side,-.703-.073*side]){
     const z=.142*side
     shadow(horseX+x*cos(heading)+z*sin(heading),.036,horseZ+z*cos(heading)-x*sin(heading),.184,.207,.99)
   }
   shadow(cx,deck+.001,-.059,.841,.724)
   shadow(cx-.096,deck+.774,-.20,.208,.171)
   shadow(cx+.129,deck+.774,.027,.174,.182)
   shadow(cx-.196,deck+.774,.092,.184,.162)
   for(let j=0;j<4;j++)shadow(cx+4.14+j%2*.676,deck+.001,-1.279+.77*(j>>1),.387,.358)
   for(const [x,z] of [[-5.88,2.035],[5.32,7.812],[-8.314,7.659],[8.029,1.503],[-12.154,.382],[-14.78,5.19]])shadow(x,.036,z,1.82,1.404,.89)
   const shade=tint.finish('檐影',fine,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,transparent:true}))
   shade.geometry.setAttribute('color',new T.Float32BufferAttribute(alpha,4))
   shade.userData.noTouch=true
 }
 // Single painted 酒, tied at the top. Lower threads answer the same
 // gust as the leaves. Keeping ink in the cloth avoids font loading.
 function pennant(){
   const cloth=batch(),sheet=document.createElement('canvas')
   sheet.width=256;sheet.height=448
   const p=sheet.getContext('2d')
   p.fillStyle='#c69f58';p.fillRect(0,0,256,448)
   for(const j of [0,1,2]){
     p.fillStyle=['#863d28','#e1b666','#263b3b'][j]
     for(const a of [j*12,244-j*12])p.fillRect(a,0,12,448)
     for(const y of [j*12,436-j*12])p.fillRect(0,y,256,12)
   }
   p.translate(36,121)
   function mark(x,y,u,v,a,b,r,w){
     p.beginPath();p.moveTo(x,y)
     p.quadraticCurveTo(u,v,a,b)
     p.quadraticCurveTo(u+w,v+w*.58,x-r,y+r*.35)
     p.fillStyle='#302724';p.fill()
   }
   mark(21,35,62,47,42,65,4,26)
   mark(11,83,42,86,26,107,4,21)
   mark(22,144,36,138,55,94,14,17)
   mark(26,128,31,140,22,161,5,19)
   mark(54,47,105,37,169,28,2,34)
   mark(59,77,54,126,64,171,5,22)
   mark(64,80,124,71,168,64,4,24)
   mark(162,66,163,130,151,170,1,29)
   mark(93,47,100,101,71,122,6,27)
   mark(116,44,103,125,147,107,7,24)
   mark(76,134,113,125,146,128,4,16)
   mark(63,158,117,147,156,149,5,24)
   const x=-3.785,z=1.55
   wood.branch([x-.56,2.97,z],[x+.521,2.97,z],.024,old)
   wood.branch([x-.45,2.86,.695],[x-.45,2.989,z+.082],.037,elm)
   const uv=[]
   cloth.cloth(12,21,(u,v)=>{
     uv.push(u,1-v)
     return [(u-.5)*.695,-v*1.227,.029*sin(9*u-2*v)]
   },0xf9e6ca,(u,v)=>.83+.18*cos(9*u-2*v))
   const map=new T.CanvasTexture(sheet)
   map.colorSpace=T.SRGBColorSpace
   const sign=cloth.finish('酒旗',fine,new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide}))
   sign.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   sign.position.set(x,2.95,z);sign.rotation.y=-.269
   const a=sign.geometry.attributes.position
   const from=a.array.slice()
   return t=>{
     for(let i=0;i<a.count;i++){
       const u=uv[2*i],v=1-uv[2*i+1],k=v*(.091+.039*cos(t*1.2))
       const wave=sin(2.86*t-7.9*v-5*u)
       a.setXYZ(i,from[i*3]+k,from[i*3+1]+k*(.27+.22*wave),from[i*3+2]+k*(.43+.43*wave))
     }
     a.needsUpdate=true
   }
 }
 function baggage(){
   const x=cx+2.925,z=-.791
   blocks.push([x-.646,x+.649,z-.324,z+.318])
   for(const s of sides){
     for(const k of sides)room.box(x+s*.486,.49,z+k*.168,.073,.469,.059,old)
     room.box(x,.591,z+.17*s,1.18,.07,.053,elm)
   }
   room.box(x,.706,z,1.256,.086,.529,old)
   room.oval(x-.169,.903,z,.331,.213,.216,0x4c5d64,16)
   for(const s of sides){
     const u=x-.169+s*.155
     room.cord([[u,.782,z+.193],[u,.975,z+.21],[u,1.108,z+.094],[u,1.087,z-.125],[u,.809,z-.191]],.016,reed)
   }
   for(const y of [.805,.92]){
     const u=x+.314
     room.branch([u,y,z-.198],[u,y,z+.184],.062,0xd4b684,.062,12)
     room.oval(u,y,z+.186,.061,.061,.012,lime,12)
     room.branch([u,y,z],[u,y,z+.046],.065,oxblood,.065,12)
     room.cord(line(15,t=>[u+.053*t*cos(t*tau*2),y+.053*t*sin(t*tau*2),z+.198]),.003,old,.002,3)
   }
 }
 // The packed horse waits off the road, sheltered below the far willow.
 function horse(){
   const frame=group(fine,'系马柳下',horseX,.035,horseZ)
   frame.rotation.y=heading
   blocks.push([horseX-.75,horseX+.623,horseZ-1.192,horseZ+.85])
   const body=batch(),neck=batch(),tail=batch()
   const coat=0xb98e6a,haunch=0xad7a50,mane=0x463424,boot=0x51372a
   function section(b,stations,c){
     b.cloth(18,stations.length-1,(u,v,i,j)=>{
       const [x,h,w,y]=stations[j]
       return [x,h+cos(u*tau)*y,w*sin(u*tau)]
     },c,u=>.841+.176*cos(tau*u))
   }
   section(body,[[-.955,1.15,.032,.022],[-.879,1.18,.167,.206],[-.744,1.187,.247,.281],
     [-.57,1.187,.251,.295],[-.386,1.148,.197,.254],[-.25,1.103,.221,.258],
     [-.019,1.106,.265,.306],[.205,1.125,.257,.352],[.46,1.174,.196,.339],
     [.591,1.23,.13,.224],[.658,1.286,.046,.074]],coat)
   for(const s of sides){
     const leg=(stations,c)=>body.rings(stations.map(([x,y,r,d],i)=>[x,y,s*(.142+.009*sin(i)),r,d||r]),c,12)
     for(const k of sides){
       const front=k>0
       const x=front?.48+.101*s:-.703-.073*s
       leg([[x+.035,.001,.072,.058],[x+.028,.057,.071,.059],[x,.11,.039]],boot)
       leg([[x,.08,.043],[x-.029,.157,.044],[x-.012,.367,.034],[x+.017*k,.491,.056],
         [x+.027*k,.521,.051],[x+.034*k,.577,.041]],mane)
       if(front)leg([[x+.032,.54,.043],[x+.015,.728,.061],[.381+.064*s,.926,.09],[.435,1.123,.143,.105],
         [.423,1.316,.088,.064],[.429,1.377,.025]],haunch)
       else leg([[x-.031,.54,.043],[x+.041,.713,.083],[x+.147,.866,.11],[-.606,1.063,.171,.106],
         [-.672,1.177,.147,.084],[-.659,1.373,.032]],haunch)
     }
     const drape=(u,v)=>[-.454+.658*u,.973+.461*v+.145*(u-.431)**2,s*(.224+.067*u+.013*sin(v*PI)-.141*v**4)]
     body.cloth(12,8,drape,0x8a3221,(u,v)=>.942+.121*cos(19*u+v))
     for(const t of [.032,.088,.162])body.cord(line(9,u=>drape(u,t)),t<.1?.011:.005,t<.1?reed:lime)
     body.cord([[.121,1.409,.13*s],[.126,1.291,.254*s],[.135,.977,.261*s],[.133,.839,.192*s],[.132,.801,0]],.019,old)
     body.cord([[-.102,1.451,s*.155],[-.117,1.216,s*.302],[-.128,.966,s*.317]],.017,boot)
     body.cord(line(14,t=>[-.137+.061*sin(t*tau),.921+.062*cos(t*tau),.317*s]),.008,bronze)
     body.oval(-.566,1.295,.218*s,.139,.169,.101,old,12)
     body.oval(-.573,1.389,.205*s,.166,.084,.127,elm,12)
   }
   body.oval(-.141,1.454,0,.322,.082,.22,boot,16)
   for(const k of [-.396,.093])body.oval(k,1.494,0,.051,.131,.195,old,12)
   body.branch([-.581,1.547,-.256],[-.581,1.547,.256],.089,reed,.089,12)
   for(const s of sides){
     body.oval(-.581,1.547,s*.253,.09,.089,.017,reed,12)
     body.cord(line(23,t=>[-.581+.076*t*cos(2*t*tau),1.547+.076*t*sin(2*t*tau),s*.269]),.004,old)
     body.cord(line(17,t=>[-.581+.098*cos(t*tau),1.547+.098*sin(t*tau),s*.157]),.012,boot)
   }
   solid(body,'鞍与鞯',frame,paint)
   section(neck,[[-.137,-.041,.129,.146],[0,-.018,.158,.214],[.159,.067,.144,.206],
     [.319,.143,.114,.166],[.467,.221,.102,.12],[.583,.218,.089,.094]],coat)
   for(let j=0;j<26;j++){
     const k=j/25,x=.604*k-.119,y=.173+.196*k+.026*sin(k*PI)
     neck.cord([[x,y-.03,0],[x-.015,y+.044,.026],[x-.086,y-.025,.089],[x-.119,y-.139+.037*sin(j),.146]],.026,mane,.008,6)
   }
   section(neck,[[.383,.216,.062,.05],[.446,.172,.118,.153],[.567,.169,.128,.177],
     [.659,.135,.101,.149],[.717,.053,.097,.118],[.816,-.048,.086,.104],[.848,-.083,.069,.066]],haunch)
   neck.oval(.823,-.066,0,.102,.097,.098,boot,14)
   for(const s of sides){
     neck.cord([[.509,.268,.069*s],[.477,.364,.089*s],[.489,.467,.102*s]],.041,mane,.007,9)
     neck.oval(.629,.198,.118*s,.022,.016,.01,ink,12)
     neck.oval(.635,.202,.127*s,.005,.005,.004,lime,6)
     neck.oval(.886,-.057,.079*s,.026,.016,.01,ink,7)
     neck.cord([[.508,.314,.077*s],[.541,.144,.132*s],[.619,.083,.124*s],[.806,-.088,.101*s]],.011,old,.01,6)
     neck.cord([[.484,.271,.082*s],[.482,.066,.109*s],[.499,.007,.064*s],[.525,-.015,0]],.014,boot)
     neck.cord([[.809,-.085,.101*s],[.828,.029,.096*s],[.851,.055,0]],.013,oxblood)
   }
   neck.cord([[.462,.367,0],[.569,.336,.023],[.648,.256,.071]],.037,mane,.004,7)
   neck.cord([[.652,.272,0],[.733,.172,0],[.809,.081,0]],.012,lime,.021,7)
   const nod=solid(neck,'马首',frame,paint)
   nod.position.set(.439,1.286,0)
   for(let i=0;i<15;i++){
     const a=tau*i/15
     tail.cord([[0,0,0],[-.106,-.14,.069*sin(a)],[-.152+.053*cos(a),-.321,.063*sin(a)],
       [-.163+.097*cos(a),-.857-.089*cos(i),.072*sin(a)]],.036,mane,.014,5)
   }
   const swish=solid(tail,'长尾',frame,paint)
   swish.position.set(-.871,1.286,0)
   const bridle=batch()
   const anchor=new T.Vector3(-8.495,1.006,7.594).sub(frame.position).applyQuaternion(frame.quaternion.clone().invert())
   bridle.cord(line(19,t=>tween([.823,-.084,-.098],anchor.toArray(),t)),.008,reed)
   const rope=solid(bridle,'缰绳',frame,paint)
   const a=rope.geometry.attributes.position
   const hook=new T.Vector3()
   return t=>{
     nod.rotation.z=-.061+.087*cos(1.32*t)+.034*sin(t*2.51)
     swish.rotation.x=.173*sin(1.815*t)+.169*cos(5*t)*max(sin(.766*t),0)**4
     hook.set(.823,-.084,-.098).applyQuaternion(nod.quaternion).add(nod.position)
     for(let i=0;i<a.count;i++){
       const u=(Math.floor(i/12)+Math.floor(i%12/6))/19,q=i%6*tau/5
       a.setXYZ(i,mix(hook.x,anchor.x,u)+.008*cos(q),mix(hook.y,anchor.y,u)-.273*sin(u*PI)+.008*sin(q),mix(hook.z,anchor.z,u))
     }
     a.needsUpdate=true
   }
 }
 let last=0,start=-100
 function toast(t=last){start=t}
 function companion(s){
   const host=s<0
   const p=window.cityActor({T,era:3},{role:'scholar',sitter:host?'wang':'yuan',name:host?'王维':'元二',detail:2,seed:host?727:748,
     scale:host?.992:1.021,hat:host?'scarf':'cap',hatColor:host?0x273434:0x39302e,skin:host?0xe6ae7e:0xda9e78,
     color:host?0x568889:0xb65a37,skirt:host?0x477273:0x974930,trim:host?0x21434e:0x633623,sash:host?0x49342c:0x392c2b})
   const x=cx+.686*s,z=-.159-.058*s,b=p.mesh.skeleton.bones
   p.root.position.set(x,deck,z);p.root.rotation.y=-s*1.137;fine.add(p.root)
   blocks.push([x-.218,x+.212,z-.191,z+.184])
   const q=batch()
   vessel(q,0,0,0,[[-.052,.029],[-.036,.029],[-.026,.046],[.019,.061],[.021,.055],[-.022,.036],[-.029,0]],0xd6e4bb,24)
   vessel(q,0,0,0,[[.013,.061],[.018,.062],[.021,.061]],0xc8a15b,24)
   vessel(q,0,0,0,[[.009,.054],[.009,0]],0xad6225,24)
   const cup=q.finish(host?'劝酒':'接盏',b[1])
   cup.scale.setScalar(1.22)
   return (t,d)=>{
     const u=t-start-(host?0:.605)
     const lift=ease(0,1.64,u)*(1-ease(3,5.41,u))
     const nod=ease(.85,1.574,u)*(1-ease(1.7,2.34,u))
     const idle=t*.756+(host?.2:2.52)
     const h=1.157+(host?.061:.01)+.204*lift+.013*cos(idle)
     const reach=.381+(host?.05:0)+.116*lift+.014*sin(idle)
     // Both wrists target the sides of the cup in the chest frame. The
     // left figure offers first; the departing friend answers with a nod.
     p.gaze(-s*(.215+.105*sin(idle*.73))*(1-lift*.53),.076+.137*nod+.082*cos(idle)-.117*lift)
     p.pose(t)
     // Watch the other man first, then follow the rim and return his nod.
     const cupGaze=ease(-.31,.59,u)*(1-ease(2.82,4.52,u))
     p.attend?.(d<14,-s*(1.87-1.42*cupGaze),.32-3.42*cupGaze+.49*nod,.21+.34*lift)
     b[1].rotation.x+=.046*lift
     b[1].rotation.y*=(1-lift*.48)
     for(const k of sides){
       const i=k<0?6:12
       const dx=k*(.069-.198),dy=1.343-h,d=hypot(reach,dx)
       const bend=Math.acos(max(-.996,min(.999,(dy*dy+d*d-.285**2-.328**2)/(.57*.328))))
       const theta=atan2(d,dy)-atan2(.328*sin(bend),.285+.328*cos(bend))
       b[i].rotation.set(-theta,atan2(dx,reach),0,'YXZ')
       b[i+1].rotation.set(-bend,0,0)
       b[i+2].rotation.set(.05,0,-k*.066)
     }
     cup.position.set(0,h-.975,reach+.042)
     cup.rotation.x=-b[1].rotation.x
   }
 }
 function pedestrian(i,z,color){
   const role=i===1?'porter':'hand',speed=i===1?.89:1.034
   const p=window.cityActor({T,era:3},{role,name:'西行客',hat:'straw',color,detail:1,seed:135+i,roaming:true,pace:5*speed})
   street.add(p.root)
   return t=>{
     const travel=(t*speed+39-i*3.25)%68
     // Shorten the x step as the road bends into the distance.
     const beyond=max(0,travel-31)
     const x=27-travel+beyond*(1-1/sqrt(1+.00122*beyond*beyond))
     p.root.visible=x>-25&&x<26
     if(!p.root.visible)return
     const a=lane(x)+z
     p.root.rotation.y=-PI/2-Math.atan((lane(x+.1)-lane(x-.1))*5)
     p.root.position.set(x,.04+surface(x,a),a)
     p.pose(t,1)
   }
 }
 function floor(x,z){
   if(abs(x-cx)<5.68&&z>=-7.225&&z<1.676){
     if(z<1.065)return deck
     return z<1.367?.206:.124
   }
   if(abs(x)<24&&abs(z-lane(x))<2.3)return surface(x,z)+.036
   return null
 }
 inn()
 willowBank()
 rainRoad()
 for(const args of [[-10.93,-5.53,8.39,5.42,2.71],[13.18,-3.87,9.54,6.67,2.795],
   [-5.87,-13.34,9.43,5.79,3.33],[9.54,-13.07,10.93,5.618,3.179],
   [-20.1,3.91,7.54,5.278,2.697],[20.54,10.84,8.89,4.59,2.5]])house(...args)
 footShadows()
 baggage()
 const flag=pennant()
 solid(roof,'瓦屋与院墙')
 solid(wood,'前廊与垂瓦',fine)
 solid(room,'竹帘与酒案',fine)
 lit.finish('窗纸透光',fine,light)
 silhouette.finish('渭城街巷',far)
 const motions=[horse(),flag,afterRain(),companion(-1),companion(1)]
 const travellers=[pedestrian(0,.716,0xb69263),pedestrian(1,-.26,0x5b6b62)]
 function update(t,dt,near,camera){
   const d=camera?camera.position.distanceTo(root.position):near?1:600
   street.visible=d<106
   fine.visible=d<51
   far.visible=!street.visible
   if(!street.visible)return
   breeze.value=t
   last=t
   if(fine.visible)for(const step of motions)step(t,d)
   for(const walk of travellers)walk(t)
 }
 update(0,0,true)
 return {toast,update,blocks,floor}
}
