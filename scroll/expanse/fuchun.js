// 富春江 · A continuous reach between the wooded shore, the boat and the shoal.
window.ShanFuchun=function ShanFuchun(T,root,land,water){
 'use strict'
 const {group,batch,rand,any,mix,paint}=ShanBrush(T,root,716003)
 const {n,ramp}=land
 const {PI,min,max,cos,sin,hypot,abs,pow,floor,sqrt,atan2}=Math,tau=2*PI,both=[-1,1]
 const seq=(count,fn)=>Array.from({length:count},(_,i)=>fn(i/(count-1),i))
 const blocks=[],stairs=[]
 const ink=0x1b2121,cedar=0x452e20,oak=0x785031,cane=0xad783a,rush=0xe1b975,
   reed=0xb49761,chalk=0xf2e7c9,oxide=0x9b3d1d,jade=0x467167
 const V=(...a)=>new T.Vector3(...a)
 const far=group(root,'江山远意'),middle=group(root,'山腰与水脚')
 const bank=group(root,'松间'),hut=group(bank,'结庐'),boat=group(root,'荡舟'),deck=group(boat,'一橹')
 const shoal=group(root,'碧潭'),flock=group(root,'相鸣')
 hut.userData.access='fuHut';boat.userData.access='fuBoat';shoal.userData.access='fuFish'
 // Study from the pine bank and boat, left of the large mass of hills
 // in the Wuyong scroll. Metres serve movement, not a survey of Zhejiang.
 // Overlapping spurs bend towards the water instead of radiating from
 // a single height maximum. Each one carries its own grain down the slope.
 const x0=-34,z0=-66,w=88,d=56,H=2.38
 const shoulders=[
   // x, z, width, depth, elevation, slope direction, curvature
   [29,-46,21,19,36,-.39,2.8],[39,-46,14,19,30,.16,1.9],
   [31,-49,17,16,35,-.54,2.81],[40,-35,12,20,22,.01,2.75],
   [18,-48,15,17,28,-.61,1.6],[8,-51,14,14,20,-.72,1.8],
   [-1,-54,15,11,10,-.9,.4],[-12,-53,12,10,10,-.64,.7],
   [-9,-46,14,14,9,-.72,1.4],[-18,-45,10,12,13,-.34,.87],
   [-23,-42,8,10,10,-.07,.71],[-27,-38,6,13,8,.08,1.33],
   [23,-39,15,17,19,-.9,1.3],[29,-34,15,18,15,-.55,1.7],
   [21,-29,10,12,9,-.6,1.3],[34,-24,10,12,7,-.48,1],
   [8,-26,21,14,5,-.34,.92],[-7,-32,15,9,3,-.76,.63],
   [22,-22,17,11,5,-.23,.7],[2,-22,13,8,2,.19,.28]
 ]
 function relief(x,z){
   const u=x+.79*n(x*.21,z*.17)+.16*n(x*1.02,z*.72)
   const v=z+.87*n(x*.17,z*.22)
   let h=0,total=0
   for(const [a,b,r,s,y,k,c] of shoulders){
     const along=v-b,t=along/s
     if(abs(t)>=1)continue
     const f=(u-a-k*along+c*sin(t*4))/r
     const q=f*f+t*t
     if(q>=1)continue
     const a1=y*pow(1-pow(q,.76),1.36)
     h=max(h,a1);total+=a1
   }
   h=(.925*h+.075*total)*(1+.039*n(.31*u,.24*v)+.021*n(.89*u,.53*v))
   h+=.29*n(x*.56,z*.41)+.102*n(x*1.3,z*1.71)-1.28
   // A field of low, overlapping ledges screens the landing at river level.
   h+=2.46*max(0,1-((x-16)/8)**2-((z+16)/4.81)**2)
   h+=1.91*max(0,1-((x-5)/9)**2-((z+17)/5)**2)
   const court=max(abs(x-12)-4.47,abs(z+20)-2.75)
   h=mix(H-.29+.067*n(x*.6,z*.6),h,ramp(-.12,2.93,court))
   if(z>=-18){
     const limit=H-.47-(z+17.54)*.465
     h=mix(min(h,limit),h,ramp(1.2,1.94,abs(x-12)))
   }
   return min(h,1.73*(x-x0)-.78)
 }
 // A separate low tongue reaches in from the near bank. Its raised lip
 // is narrow enough to see water on both sides of the trees.
 const bar={x:-52,z:-4,w:46,d:26}
 function sand(x,z){
   const u=x+.55*n(x*.62,z*.51),v=z+.46*n(x*.29,z*.41)
   const ledge=(a,b,w,d,h)=>h*max(0,1-((u-a)/w)**2-((v-b)/d)**2)
   return max(ledge(-31,8,20,7,2.77),ledge(-18,11,9.8,5,2.34),ledge(-16,14,9.61,2.76,1.44),
     ledge(-35,13,15,5,1.96),ledge(-12,10,5,2.36,1.4))+.14*n(.87*x,.88*z)+.29*n(.26*x,.25*z)-.94
 }
 function pointBar(step,parent){
   const b=batch()
   b.cloth(bar.w/step,bar.d/step,(u,v)=>{
     const x=bar.x+u*bar.w,z=bar.z+v*bar.d
     return [x,sand(x,z),z]
   },0xb19d75,(u,v)=>.88+.32*n(25*u,15*v),true)
   return b.finish('近汀',parent,stone)
 }

 function ridge(step,parent){
   const nx=w/step,nz=d/step,b=batch()
   let height
   b.cloth(nx,nz,(u,v)=>{
     const x=x0+u*w,z=z0+v*d
     height=relief(x,z)
     return [x,height,z]
   },(u,v)=>height<.4?0x938164:height<3?0xbbb079:0xd8c19a,
    (u,v)=>.98+.19*n(22*u,21*v)+.09*n(63*u,53*v),true)
   return b.finish('披麻皴',parent,stone)
 }
 // Dry strokes travel down the rock, opening out at the feet of the ridges.
 // Paint in local space so the veins stay on the mountain under a moving eye.
 const stone=paint.clone()
 stone.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 hill;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhill=position;')
   shader.fragmentShader=`
   varying vec3 hill;
   float dotInk(vec2 p){
     vec3 r=fract(p.xyx*.1031);r+=dot(r,r.yzx+33.33);
     return fract((r.x+r.y)*r.z);
   }
   float stain(vec2 p){
     vec2 q=floor(p),f=fract(p); f=f*f*(3.-2.*f);
     return mix(mix(dotInk(q),dotInk(q+vec2(1.,0.)),f.x),mix(dotInk(q+vec2(0.,1.)),dotInk(q+1.),f.x),f.y);
   }
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 p=hill;
    // Sweep a broken, tapered line across each fold. Noise is evaluated
    // on the solid itself, including the back, never on the screen plane.
    float pool=stain(p.xz*vec2(.44,.38));
    float bank=stain(p.xz*.21+.055*p.y);
    float y=p.y-.51*p.z;
    float run=(p.x-28.)*(1.+.026*p.y)+.28*p.z-.44*p.y*(1.-smoothstep(19.,36.,p.x));
    run+=1.78*sin(.17*y+.084*p.x)+.65*bank+.39*pool;
    vec2 q=vec2(run,y);
    float wash=stain(q*vec2(.43,.094)+.08*pool);
    float thread=stain(q*vec2(2.1,.19)+.24*wash);
    float tooth=stain(q*vec2(9.17,1.51)+.74*thread);
    float thin=1.-smoothstep(.015,.087,abs(thread-.53));
    float broad=1.-smoothstep(.024,.101,abs(wash-.372));
    float dry=smoothstep(.19,.61,bank+.18*pool-.28*tooth);
    float line=(.39*thin+.27*broad+.237*(.62-tooth))*dry;
    float ridge=1.-smoothstep(.009,.074,abs(stain(q*vec2(.79,.13)+.18*thread)-.41));
    line+=.48*ridge*smoothstep(.37,.67,pool);
    float gravel=stain(vec2(p.x*.73,p.z*5.3+p.y*.78)+.53*pool);
    float bankLine=(1.-smoothstep(.011,.116,abs(gravel-.51)))*smoothstep(.26,.68,bank);
    float shelf=1.-smoothstep(1.9,5.1,p.y);
    line=mix(line,.26*bankLine+.19*(.63-gravel)+.29*(.55-tooth),shelf);
    float spot=stain(p.xz*vec2(3.63,2.19)+.32*p.y);
    float dark=smoothstep(.69,.84,spot+.08*tooth)*smoothstep(.66,.84,pool+.11*wash);
    float lip=1.-smoothstep(.04,.54,p.y+.14*spot);
    float earth=(1.-smoothstep(1.8,6.8,p.y))*smoothstep(.18,.85,pool+.21*thread);
    float light=clamp(.98+.11*wash+.12*bank-.22*pool-.12*earth-line-.36*dark-.205*lip,.23+.26*shelf,1.16);
    vec3 body=mix(vec3(.63,.51,.34),outgoingLight,.23);
    float pale=1.-smoothstep(-20.,2.,p.x);
    float scuff=stain(vec2(p.x+p.z*.34,p.z*.93+p.y*2.2)*vec2(2.41,3.52));
    float trace=(1.-smoothstep(.014,.079,abs(scuff-.57)))*smoothstep(.32,.79,pool);
    float tint=clamp(mix(light,.98-.22*(1.-dry)-.42*lip-.32*trace+.14*(.5-tooth),pale*shelf*.92),.19,1.12);
    outgoingLight=body*tint*tint;

    #include <opaque_fragment>`)
 }
 ridge(2,far);pointBar(2,far)
 // On the irregular land/water seam interpolate the triangles actually drawn.
 let terrain,foreland
 function surface(grid,x,z,x0,z0,w,d){
   if(!grid||x<x0||z<z0||x>=x0+w||z>=z0+d)return -Infinity
   const u=(x-x0)*2,v=(z-z0)*2,i=floor(u),j=floor(v),s=w*2+1,k=i+j*s
   const a=u-i,b=v-j,y=q=>grid.getY(k+q)
   return a+b<1?y(0)*(1-a-b)+y(1)*a+y(s)*b:y(s+1)*(a+b-1)+y(s)*(1-a)+y(1)*(1-b)
 }
 const onBar=(x,z)=>surface(foreland,x,z,bar.x,bar.z,bar.w,bar.d)
 const landY=(x,z)=>surface(terrain,x,z,x0,z0,w,d)
 function ground(x,z){
   if(abs(x)<=3.64&&abs(z)<beam(x))return deckY(x)
   if(x>=bar.x&&x<bar.x+bar.w&&z>=bar.z&&z<bar.z+bar.d){
     if(!foreland)plant()
     const shore=onBar(x,z)
     if(shore>=0)return shore
   }
   if(z<z0+d&&z>=z0&&x>x0&&x<x0+w){
     if(!terrain)plant()
     if(abs(x-12)<4.04&&abs(z+20)<=2.46)return H
     if(z>-17.54&&z<-13.14){
       const t=stairs[floor((z+17.54)/.44)]
       if(t&&abs(x-12-t.offset)<=t.width*.5)return t.h
     }
     const h=landY(x,z)
     if(h>=0)return max(h,land.height(x+root.position.x,z+root.position.z))
   }
   return null
 }
 // A doorway across the water. The high roof rests on two open frames.
 // Broken reed ends carry the curve of the thatch over the eaves.
 function house(){
   const b=batch(),o=batch(),k=batch(),door=batch()
   hut.position.set(12,H,-20)
   const roof=(u,v,s)=>[(u-.5)*9.33,4.38-1.93*pow(v,.79)+.22*pow(abs(2*u-1),4)*v+.024*sin(u*51),s*2.98*v]
   b.box(0,-.37,0,8.08,.69,4.92,0x77654b)
   for(let i=-12;i<=12;i++)b.box(.322*i,-.046,0,.314,.092,4.93,any([cedar,oak,0x98683f]))
   for(const s of both){
     for(let j=0;j<6;j++){
       const a=j/6
       b.cloth(66,2,(u,v)=>roof(u,a+.19*v,s),j%2?reed:0xad8b55,(u,v)=>rand(.77,1.21)*(.61+.46*v))
     }
     b.cloth(18,3,(u,v)=>{
       const [x,y,z]=roof(u,v,s)
       return [x,y-.16,z]
     },cedar)
     const edge=t=>roof(t,1.023,s)
     for(let i=0;i<414;i++){
       const [x,y,z]=edge(i/413)
       k.branch([x,y+.12,z-.23*s],[x+rand(-.019,.019),y-rand(.056,.24),z+rand(.009,.11)*s],
         rand(.009,.021),any([rush,reed,oak,cane]),.004,3)
     }
     for(let i=-8;i<=8;i++){
       const x=i*.525
       const e=roof(.5+x/9.33,.99,s)
       k.cord([[x,4.12,0],[x,3.042,1.49*s],[x,e[1]-.218,e[2]]],.051,oak)
     }
     b.box(0,2.367,2*s,8.77,.22,.154,cedar)
     for(const x of [-3.63,-1.21,1.21,3.63]){
       b.branch([x,0,2*s],[x,2.61,2*s],.114,cedar,.098,10)
       b.branch([x,0,2*s],[x,.146,2*s],.151,0x978c74,.151,10)
       b.branch([x,1.83,2*s],[x,2.33,2.74*s],.054,oak)
     }
     b.box(s*3.63,1.235,0,.118,2.47,4.01,chalk)
     for(const z of [-1,0,1])b.box(3.63*s,1.32,z,.194,2.64,.114,oak)
     b.plane([s*3.63,2.44,-2],[s*3.63,4.16,0],[s*3.63,4.16,0],[s*3.63,2.44,2],chalk)
     blocks.push([12+s*3.63-.09,12+s*3.63+.09,-22,-18])
     blocks.push([12+s*2.42-1.21,12+s*2.42+1.21,-18.09,-17.91])
     const x=2.42*s
     b.box(x,.41,2,2.42,.82,.11,chalk)
     b.box(x,.837,2,2.36,.14,.177,oak)
     b.box(x,2.108,2,2.36,.28,.117,chalk)
     for(let j=-6;j<=6;j++)k.box(x+j*.161,1.38,2,.044,1.24,.058,cedar)
     for(const y of [1.05,1.71,1.84,1.95])k.box(x,y,2,2.29,.043,.09,cedar)
     b.box(x,1.2,-2,2.43,2.41,.123,chalk)
     for(let j=0;j<7;j++)door.box(s*1.137,1.067,-.95+.41*j,.059,2.134,.395,oak)
     for(const y of [.25,1.17,1.97])door.box(s*1.129,y,.32,.115,.09,2.53,cedar)
     blocks.push([12+s*1.125-.067,12+s*1.125+.067,-21.2,-18.13])
   }
   b.box(0,4.34,0,9.61,.218,.32,cedar)
   b.box(0,.44,-2,2.49,.88,.117,chalk)
   b.box(0,.88,-2,2.48,.096,.21,oak)
   blocks.push([8.38,15.62,-22.1,-21.89])
   for(let i=0;i<10;i++){
     const z=2.68+i*.44,h=H-.2*(1+i)
     const width=rand(1.39,1.93),offset=rand(-.116,.127)
     stairs.push({width,offset,h})
     b.box(offset,-H+h*.5,z,width,h,.44,any([0x9c8967,0x94836c,0x766345]))
     for(const side of both)o.oval(offset+side*width*.47,-H+h*.6,z,rand(.22,.4),h*.44,.374,0x65553d,5,rand(-.18,.18))
     if(i%3===0)for(const s of both)o.oval(1.287*s,-H+h*.36,z,.317,h*.66,.343,0x746551,7)
   }
   // A low painted table against the rear sill. Keep the passage open.
   for(const s of both){
     for(const z of [-1.7,-1.16])o.box(.81*s,.376,z,.073,.752,.074,cedar)
     o.box(.81*s,.41,-1.43,.045,.052,.59,oak)
     o.branch([.498*s,.86,-1.176],[.498*s,.86,-1.725],.048,reed,.048,12)
     o.branch([.498*s,.86,-1.139],[.498*s,.86,-1.746],.017,cedar)
     for(const y of [.64,1.54])door.box(1.116*s,y,1.75,.177,.055,.151,cedar)
   }
   o.box(0,.727,-1.43,1.729,.116,.61,cedar)
   o.box(0,.793,-1.43,1.949,.041,.712,oak)
   o.box(0,.818,-1.45,1,.006,.542,chalk)
   o.box(.644,.831,-1.398,.14,.033,.222,ink)
   o.branch([.173,.839,-1.346],[.438,.838,-1.277],.005,cane,.007)
   o.rings([[-.702,.811,-1.529,.053],[-.702,.908,-1.529,.076],[-.702,.907,-1.529,.064],
     [-.702,.834,-1.529,.048]],jade)
   for(let i=0;i<6;i++){
     const x=-.702+.051*sin(i*1.43),z=-1.529+.043*cos(i*1.43)
     o.branch([x,.83,z],[x+.047*sin(i*2.1),1.081+.034*sin(i),z+.016*cos(i)],.008,i%2?reed:ink)
   }
   blocks.push([11.027,12.973,-21.79,-21.071])
   b.finish('茅檐',hut);k.finish('疏棂与草梢',hut);o.finish('石础与窗边笔砚',hut)
   door.finish('虚掩的柴门',hut).userData.access='fuWindow'
 }
 // Clouds of needles grow in offset tiers along the trunk. The fine tips
 // are individual tapered strokes, carried by their branches in three axes.
 function plant(){
   foreland=pointBar(.5,middle).geometry.attributes.position
   terrain=ridge(.5,middle).geometry.attributes.position
   middle.getObjectByName('披麻皴').castShadow=true
   house()
   const b=batch(),tips=batch(),needles=batch(),uv=[]
   // The light gaps in the crown are as important as the needle clusters.
   // Short fan strokes grow from kinked boughs. The trees by the viewer
   // have tapering bark, parted forks and fine, exposed twigs.
   function pine(x,z,h,lean,close=false,seat=landY(x,z),bare=false){
     if(seat<0)return
     const twist=rand(-.11,.09),seed=rand(0,60)
     const trunk=u=>[x+h*u*(lean+.048*sin(u*6+seed)),seat+h*u-.12,z+h*u*(twist+.021*cos(u*10+seed))]
     const colour=any([0x291f15,0x342a20,0x201f19,0x493727])
     const count=bare?6:close?8:5,wide=close?.012:.018
     const path=[trunk(-.06),...seq(close?12:5,trunk)]
     b.cord(path,wide*h,colour,.002*h,4)
     if(close){
       blocks.push([x-.14,x+.14,z-.14,z+.14])
       b.cord(path.map(([a,y,c],j)=>[a-h*.003,y,c+h*(.01-.00074*j)]),h*.0051,0xaa9269,.0007*h,3)
       for(const s of both)b.branch(trunk(.051),[x+s*.041*h,seat-.17,z+h*.019],h*.009,colour,h*.013,3)
     }
     for(let i=0;i<count;i++){
       const t=.27+.69*(i+rand(-.21,.21))/count,a=seed+i*2.39
       const dx=cos(a),dz=sin(a),r=(1.23-t*.86)*h*rand(.245,.413),start=trunk(t)
       const p=(u,v,dy)=>[start[0]+r*(u*dx+v*dz),start[1]+dy*h,start[2]+r*(u*dz-v*dx)]
       const lift=bare?rand(.13,.35):rand(.061,.139)
       const end=p(1,0,lift)
       if(close)b.cord([start,p(.36,.043,.045),p(.62,-.088,lift*.54),p(.86,.024,lift*.65),end],h*.0056,colour,h*.0013,3)
       else b.branch(start,end,h*.007,colour,h*.003,3)
       for(let j=0;j<(close?5:3);j++){
         const u=j?rand(.47,1.14):1,v=j?rand(-.38,.38):0
         const point=j?p(u,v,lift+rand(-.027,.059)):end
         if(close&&j)b.branch(p(.61,-.08,lift*.54),point,h*.0027,colour,h*.001,3)
         if(bare){
           b.branch(point,p(u+.13,v+.13,lift+.09),.012,colour,.003,3)
           continue
         }
         const [X,Y,Z]=point,q=h*rand(.059,.122)
         const tint=any([0x131c16,0x09130e,0x253422,0x151b11,0x40462a])
         // An open fan with several brush tips, no stacked discs.
         for(let k=0;k<(close?10:4);k++){
           const alpha=k*2.4+seed,ax=cos(alpha),az=sin(alpha),reach=rand(.44,1.18)*q
           const cx=X+ax*reach,cz=Z+az*reach,cy=Y+q*rand(-.13,.15)
           const thick=close?.354:.56,l=q*rand(.34,.58)
           const bx=cx+.24*q*ax,bz=cz+.24*q*az,dx=q*az*thick,dz=-q*ax*thick
           const start=[cx,cy,cz]
           tips.plane([X-q*.053,Y,Z],[X+q*.055,Y,Z],start,start,tint)
           needles.plane([cx-dx*.061,cy,cz-dz*.061],[cx+dx*.061,cy,cz+dz*.061],
             [bx+dx,cy+l,bz+dz],[bx-dx,cy+l*.89,bz-dz],tint,rand(.68,1.63))
           uv.push(0,0,1,0,1,1,0,1)
         }

       }
     }
   }
   for(const p of [[-24,7,12.5,-.11],[-21,6,14.2,.02],[-20,8,10.1,.09],[-16.4,9,12.7,.22],[-15,10,11.1,.26],
     [-12.5,12.4,4.6,.22],[-37,10,7.9,-.1]])pine(...p,true,onBar(...p))
   for(const p of [[-26,10,6.6,.12],[-19.8,10,5.8,-.14],[-14.7,12,4.5,.14],[-30,9,8.5,-.08]])
     pine(...p,true,onBar(...p),true)
   for(const p of [[6.4,-18.9,6.9,.09],[4.6,-21.4,9.2,-.14],[7,-21.2,5.6,.137],
     [16.58,-17.88,9.8,-.14],[15.49,-15.9,7.9,-.27],[18.67,-16.8,7.1,-.134],[22,-18,6.9,.24]])pine(...p,true)
   // Groups of dark accents define successive shoulders and water edges.
   for(const [u,v,size,trees] of [[-3,-29,3.1,8],[-14,-53,2.24,4],[-18,-38,2.3,4],[-24,-33,2.61,5],[1,-44,2.5,7],[14,-31,2.2,6],[18,-25,3.4,9],
     [28,-22,3.6,8],[30,-39,2.5,6],[29,-47,1.7,5],[18,-46,1.9,5],[37,-21,3,8],[7,-27,2.8,4]]){
     for(let i=0;i<trees;i++)pine(u+rand(-3.3,3.3),v+rand(-1.6,1.6),size*rand(.54,1.23),rand(-.18,.19))
   }
   for(let j=0;j<54;j++){
     const x=rand(-37,-9),z=rand(7,16),y=onBar(x,z)
     if(y<.12)continue
     const r=rand(.21,.68)
     b.oval(x,y-.12,z,r*1.47,r*.41,r*.76,any([0x544837,0x86755a,0x4b4b32]),4,rand(-.27,.18))
     for(let k=0;k<6;k++){
       const l=rand(-.29,.44),q=rand(-.28,.28),tip=[x+l,y+rand(.26,.66),z+q]
       tips.plane([x-.041,y-.18,z],[x+.044,y-.18,z],tip,tip,0x393522)
     }
   }

   // The dark commas in the Wuyong hills come in groups along the crest,
   // then resume much lower down. They mark foreshortening, not a texture
   // scattered evenly across every exposed face.
   for(const [x0,z0,x1,z1,height] of [
     [8,-27,18,-33,2.6],[18,-24,26,-25,1.9],[21,-33,27,-36,2.2],
     [31,-38,36,-39,1.7],[12,-42,16,-43,1.86],[1,-46,8,-46,1.45],
     [-15,-39,-7,-37,1.5],[-28,-35,-22,-36,1.61],[23,-46,30,-45,1.7],
     [24,-20,33,-19,2.3],[2,-28,7,-26,1.8],[13.6,-15.9,17,-17,2.65]
   ]){
     for(let i=0;i<16;i++){
       const u=rand(),x=mix(x0,x1,u),z=mix(z0,z1,u)+rand(-.6,.6)
       const y=landY(x,z),size=height*rand(.47,1.22),tilt=rand(-.16,.16)
       if(y<.27)continue
       const c=any([0x372c1f,0x231e16,0x3f3b2d,0x26271f])
       const at=t=>[x+tilt*size*t,y+size*t,z+.034*size*t]
       tips.branch(at(-.125),at(1),.029*size,c,.006*size,3)
       for(let j=0;j<4;j++){
         const a=rand(0,tau),t=.36+.157*j,r=size*(1.35-t)*rand(.16,.34)
         const [X,Y,Z]=at(t),U=r*cos(a),V=r*sin(a)
         tips.plane([X-U,Y,Z-V],[X,Y-r*.36,Z],[X+U,Y,Z+V],at(t+.14),c)
       }
     }
   }

   // Thin shore contours taper at both ends. Sample the same triangles
   // the walker uses, so the marks stay embedded when seen from the side.
   for(let j=0;j<39;j++){
     const u=rand(-29,-11),v=rand(5,16),width=rand(.018,.084),run=rand(1.34,6.3)
     const side=rand(-.32,.32)
     tips.cloth(13,1,(t,l)=>{
       const x=u+run*(t-.5),z=v+side*t*run+.21*n(x*.44,v)+(2*l-1)*width*sin(t*PI)
       return [x,onBar(x,z)+.035,z]
     },any([0x605744,0x79664c,0x2f2920,0x3a3221]))
   }
   // Broken folds of rock and a fringe of rushes follow the waterline.
   for(let i=0;i<62;i++){
     const x=rand(-10,39)
     if(abs(x-12)<1.63)continue
     let z=-10
     while(z>-33&&landY(x,z)<.21)z-=.38
     z+=rand(-.93,1.11)
     const y=max(-.14,landY(x,z)),r=rand(.18,.77)
     if(z<-32||y>1.26)continue
     b.oval(x,y-.08,z,r*1.56,.43*r,r*.74,any([0x4b5243,0x787466,0x514c42,0x8d8879]),5,rand(-.46,.53))
     if(i%2===0)for(let j=0;j<12;j++){
       const v=x+rand(-.29,.29),u=z+rand(-.18,.27)
       const h=rand(.41,1.27),a=rand(-.44,.29),tip=[v+a,y+h,u+.15*a]
       tips.plane([v-.034,y-.31,u],[v+.036,y-.31,u],tip,tip,any([0x465537,0x5b633f,0x969055]))
       if(j%5===0)tips.oval(...tip,.039,.174,.043,reed,4,-a)
     }
   }
   for(const s of both)for(let i=0;i<67;i++){
     const x=12+s*rand(1.19,5.8),z=rand(-18,-13.8),y=landY(x,z)
     if(y<-.087)continue
     b.oval(x,y-.03,z,rand(.152,.54),rand(.16,.43),rand(.18,.49),
       any([0x535b42,0x705b42,0x595441,0x655948,0x414836]),4,rand(-.5,.51))
     for(let j=0;j<11;j++){
       const h=rand(.19,.58),t=rand(-.4,.4),u=rand(-.37,.34)
       tips.plane([x-.026,y,z],[x+.027,y,z],[x+t*.31,y+h*.68,z+u*.71],[x+t,y+h,z+u],
           any([0x677544,0x444e30,0x2a4534,0x896d3f]))
     }
   }
   // Each fan shares the direction of its own shoot. Vary the lengths
   // within one sheaf and integrate the needles into a wash at distance.
   const tuft=paint.clone()
   tuft.onBeforeCompile=s=>{
     s.vertexShader='attribute vec2 sprig;varying vec2 shoot;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshoot=sprig;')
     s.fragmentShader='varying vec2 shoot;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float x=shoot.x,y=shoot.y;
       float shift=x*8.7+.15*sin(6.*y+3.*x);
       float prick=abs(fract(shift)-.5);
       float lengthScale=.71+.27*fract(sin(floor(shift)*24.6)*72.13);
       float taper=(.418-.23*y)*(1.-.34*abs(2.*x-1.));
       float blend=smoothstep(.38,1.98,fwidth(shift));
       float edge=mix(prick-taper,y+.49*abs(x-.5)-.83,blend);
       if(edge>0.||y>lengthScale+.17*blend)discard;
       outgoingLight=(outgoingLight+.011)*(1.+1.15*blend+1.32*y);
       #include <opaque_fragment>`)
   }
   const leaf=needles.finish('松针',bank,tuft)
   leaf.userData.noTouch=true
   leaf.geometry.setAttribute('sprig',new T.Float32BufferAttribute(uv,2))

   b.finish('虬干层松',bank)
   tips.finish('苇叶和小枝',bank).userData.noTouch=true
 }
 const beam=x=>.84-.73*(x/3.64)**4
 const deckY=x=>.253+.223*(x/3.64)**4
 // This reach alone has a bed. A second water surface shares the sky,
 // light, roughness and reflected camera of the main river. The opening
 // in the opaque pass closes before the bed leaves the scene.
 function shallows(){
   const clock={value:0},bed=batch(),gravel=batch()
   const stream=paint.clone()
   stream.onBeforeCompile=shader=>{
     shader.uniforms.flow=clock
     shader.vertexShader='varying vec3 pebble;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npebble=position;')
     shader.fragmentShader='varying vec3 pebble;uniform float flow;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 p=pebble.xz*16.;
       float u=sin(p.x+1.8*sin(.72*p.y+flow*1.8)+flow);
       float v=sin(p.y*1.6+1.9*cos(.56*p.x-1.36*flow)-flow);
       float glitter=pow(max(.0,1.-abs(u+.71*v)),4.);
       vec3 haze=vec3(.03,.25,.218);
       outgoingLight=mix(outgoingLight*vec3(.54,.98,.97),haze,.33);
       outgoingLight+=vec3(.079,.16,.113)*glitter;
       #include <opaque_fragment>`)
   }
   function depth(x,z){
     return -.638-.048*n(x*1.5,z*1.5)-.047*n(x*4,z*4)
   }
   bed.cloth(32,32,(u,v)=>[8*u-2,depth(8*u-2,8*v-3),8*v-3],0x777654,()=>rand(.52,1.05),true)
   for(let i=0;i<431;i++){
     const a=rand(0,tau),r=sqrt(rand())*3.24,x=2+r*cos(a),z=1+r*sin(a)
     const h=rand(.046,.168),q=h*rand(.55,1.38)
     gravel.oval(x,depth(x,z),z,h*1.52,.69*q,q,any([0x769490,0x9b794b,0xbd9f7d,0x627167,0x383a32,0x576d59]),6,rand(-.52,.58))
   }
   for(const g of [bed.finish('浅滩',shoal,stream),gravel.finish('细石',shoal,stream)])g.layers.set(3)
   if(water){
     const surface=new T.ShaderMaterial({
       uniforms:water.uniforms,defines:{FUCHUN_SHOAL:1},transparent:true,depthWrite:true,
       vertexShader:`varying vec3 spot;
         void main(){
           vec4 world=modelMatrix*vec4(position,1.);
           spot=world.xyz;
           gl_Position=projectionMatrix*viewMatrix*world;
         }`,
       fragmentShader:water.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
         float r=length(a-vec2(943.,79.));
         if(r>3.21)discard;
         float clear=(1.-smoothstep(1.54,3.117,r+(.5-wave)*.17))
                    *(1.-smoothstep(10.,27.,distance(eye,vec3(943.,0.,79.))))
                    *smoothstep(.09,.52,dir.y);
         float flash=smoothstep(.78,.91,wave+ripple*.33);
         c=mix(c,vec3(.056,.46,.424),.45*clear)+flash*.27*clear;
         gl_FragColor=vec4(c,1.-(.808-.17*ripple-.31*flash)*clear);`)
     })
     const film=new T.Mesh(new T.PlaneGeometry(6.44,6.44).rotateX(-PI*.5),surface)
     film.name='水皆缥碧';film.position.set(2,0,1);film.layers.set(3)
     film.renderOrder=2;film.userData.noTouch=true;shoal.add(film)
     // Layer 3 is excluded from the mirror and ordinary picking. A small
     // region just above the global plane opens the view from beside the boat.
     const hit=new T.Mesh(new T.CircleGeometry(1.46,28).rotateX(-PI*.5),
       new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}))
     hit.name='潭面';hit.position.set(2,.003,1.52);shoal.add(hit)
   }
   // Tailward waves travel through the whole body and both tail lobes.
   const fishes=batch(),school=[]
   for(let j=0;j<8;j++){
     const tone=[0x334344,0x724824,0x294243,0x394a49,0x2f484d,0x874923,0x203f44,0x51605a][j]
     let count=0
     const size=rand(.82,1.16)
     function pt(x,y,z){count++;return [x*size,y*size,z*size]}
     fishes.cloth(12,18,(u,v)=>{
       const a=u*tau,b=pow(sin(PI*v),.48),q=(1-v)**3
       return pt(.258-.427*v,.091*b*(.82+.39*q-.46*v)*cos(a),
           .054*b*(.85+.38*q-.47*v)*sin(a))
     },(u,v,i)=>abs(i-6)<=2?0xcab77c:tone,(u,v)=>rand(.81,1.34))
     for(const s of both){
       fishes.cloth(4,4,(u,v)=>pt(-.134-v*(.095+.046*u),s*(u*.014+v*(.074*u-.01)),.005*sin(PI*v)),tone)
       // Flared pectoral fins.
       fishes.cloth(3,4,(u,v)=>pt(.121-u*.055-.094*v,-.008-.025*v,s*(.027+.061*v)),tone)
       fishes.oval(.176*size,.018*size,s*.041*size,.012,.012,.008,ink,6)
       fishes.oval(.177*size,.026*size,s*.044*size,.004,.004,.004,chalk,4)
       count+=7*4+5*3
     }
     fishes.cloth(3,3,(u,v)=>pt(.026-.104*u-.05*v,.027+v*(.075-.041*u),0),tone)
     school.push({count,j})
   }
   const fish=fishes.finish('游鱼',shoal)
   fish.layers.set(3);fish.frustumCulled=false;fish.castShadow=false
   const geom=fish.geometry,p=geom.attributes.position,base=p.array.slice(),normal=geom.attributes.normal
   const facing=normal.array.slice()
   p.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
   return function swim(t){
     clock.value=t
     let offset=0
     for(const {count,j} of school){
       const sign=j<5?1:-1,angle=t*(.43+.021*j)*sign+j*2.37
       const r=.48+.79*(j%5)/4
       const x=2+r*cos(angle),z=1.34+.49*r*sin(angle)+(j-3)*.075,y=-.226-.021*j+.019*sin(t*2+j)
       const heading=atan2(.49*sign*cos(angle),-sign*sin(angle)),c=cos(heading),s=sin(heading)
       const move=t*(8.61+j*.29)+j*3.1
       for(let i=offset;i<offset+count;i++){
         const u=base[3*i],v=base[3*i+2]+(.012+.27*(.23-u)**2)*sin(move+u*11)
         p.setXYZ(i,x+u*c-v*s,y+base[3*i+1],z+u*s+v*c)
         const nx=facing[i*3],nz=facing[i*3+2]
         normal.setXYZ(i,c*nx-s*nz,facing[i*3+1],nx*s+nz*c)
       }
       offset+=count
     }
     p.needsUpdate=normal.needsUpdate=true
   }
 }
 // Bent ribs carry a weathered cover. The stern scull turns on a single
 // pin so the palms and the submerged end move in opposite directions.
 const outline=group(boat,'远舟'),eddies=group(root,'回水')
 function vessel(fine){
   const b=batch(),h=fine?deck:outline
   const side=(t,u,s)=>{
     const x=7.28*(t-.5)
     return [x*(.947+.053*u),deckY(x)-.405+.63*u,s*beam(x)*(.64+.36*u)]
   }
   const canopy=(t,v,g=0)=>{
     const a=v*PI
     return [-2.08+1.84*t,.515+(1.06+g)*sin(a)+.021*cos(t*tau*3),(.833+g)*cos(a)]
   }
   for(const s of both){
     b.cloth(fine?35:14,fine?6:1,(u,v)=>side(u,v,s),ink)
     if(fine){
       for(let j=0;j<5;j++){
         b.cloth(34,1,(u,v)=>side(u,(j+v*.963)/5,s*1.004),j%2?cedar:0x563225,(u,v)=>.73+.26*v)
       }
       for(const v of [.69,.96,1.02])b.cord(seq(32,t=>side(t,v,s)),v===.96?.041:.018,v===1.02?cane:ink)
       for(let j=2;j<=23;j+=2)b.branch(side(j/25,.4,s*.94),side(j/25,.99,s*.95),.035,oak)
     }
     const end=s<0?0:1
     b.plane(side(end,0,-1),side(end,0,1),side(end,1,1),side(end,1,-1),cedar)
   }
   const boards=fine?26:7
   for(let j=0;j<boards;j++)b.cloth(2,1,(u,v)=>{
     const x=7.06*((j+.981*u)/boards-.5)
     return [x,deckY(x),.889*(2*v-1)*beam(x)]
   },j%2?oak:0x644124)
   b.cloth(fine?53:5,fine?24:9,(u,v)=>canopy(u,v),fine?0x7a5b37:0x5d4d35,(u,v,i,j)=>.76+.18*sin(4.4*j)+.14*cos(5.1*i))
   if(!fine){
     b.branch([1.77,.26,0],[1.77,1.9,0],.18,cedar,.144)
     b.rings([[1.77,1.89,0,.334],[1.77,2.076,0,.024]],cane,8)
     b.branch([1.32,1.43,.34],[5.1,-.259,.34],.051,oak,.084)
     b.finish('一点孤篷',outline);return
   }
   for(let j=0;j<=6;j++){
     const v=j/6
     for(const s of both){
       b.cord(seq(21,u=>canopy(v,u,.015*s)),j===0||j===6?.034:.022,cedar)
     }
   }
   for(const v of [.04,.244,.5,.756,.96])b.cord(seq(25,t=>canopy(t,v,-.037)),.016,cane)
   // A low thwart, coil of hemp, and a wrapped bundle inside the canopy.
   b.box(-.09,.435,0,.238,.065,1.56,oak)
   b.box(-1.4,.277,.07,1.04,.052,.948,reed)
   b.oval(-1.65,.443,-.098,.21,.168,.329,0x634830,12)
   b.oval(-1.64,.614,-.1,.067,.051,.074,cedar)
   for(let j=0;j<7;j++)b.cord(seq(19,a=>[.514+.242*cos(a*tau),.265+.019*j,.353+.186*sin(a*tau)]),.012,reed,.012,4)
   b.box(2.74,.521,0,.173,.079,1.18,cedar)
   b.branch([2.74,.536,.373],[2.74,.876,.373],.059,oak,.039,9)
   for(let i=0;i<8;i++)b.oval(2.74,.629+.019*i,.373,.067,.014,.067,reed,8)
   // Exposed end grain, lashings and the long fine lines of the woven mat.
   for(let j=1;j<57;j++){
     const v=j/57
     b.cord(seq(9,t=>canopy(t,v,.004)),.004,j%3?0x785b33:reed,.004,3)
   }
   for(const s of both){
     for(let j=3;j<23;j+=3){
       const [x,y,z]=side(j/25,1.04,s)
       b.oval(x,y,z,.019,.011,.017,ink,5)
     }
   }
   b.finish('乌篷竹骨与舷板',h)
   blocks.push([-2.12,-.21,-.8,.8],[1.55,1.97,-.16,.16],[2.67,2.82,-.51,.51])
   const scull=group(deck,'摇橹',2.74,.819,.373),o=batch()
   const pole=x=>[x,-.434*x,0]
   o.branch(pole(-1.43),pole(2.56),.027,oak,.053,10)
   o.branch(pole(-1.45),pole(-1.43),.032,cedar,.032,10)
   o.oval(...pole(-1.45),.024,.032,.032,cedar,8,-.409)
   for(let i=0;i<3;i++)o.branch(pole(-1.17+i*.43),pole(-1.131+i*.43),.038,cedar,.036,9)
   o.cloth(10,12,(u,v)=>{
     const a=tau*u,x=1.43+v*1.26
     const w=min(1,.28+v*4)*(.81+.3*v)
     return [x,-.434*x+.027*cos(a),.158*w*sin(a)]
   },oak)
   o.finish('橹叶',scull)
   const man=cityActor({T,era:3},{name:'舟人',role:'sailor',seed:15265,detail:2,hat:'straw',
     pole:true,beard:true,color:0x75412b,skirt:0x34413e,trim:0x342b24,sash:oxide,skin:0xc48d5e})
   h.add(man.root);man.root.position.set(1.76,deckY(1.76)-.007,0)
   const joints=man.mesh.skeleton.bones,chest=joints[1],head=joints[2]
   const cover=batch()
   for(let j=0;j<76;j++){
     const a=tau*j/76
     cover.branch([.038*cos(a),.297,.005+.038*sin(a)],[.286*cos(a),.171,.004+.29*sin(a)],.0033,j%3?cane:rush,.0041,3)
   }
   cover.cord(seq(37,u=>[.277*cos(tau*u),.167,.003+.284*sin(tau*u)]),.008,cedar)
   cover.finish('雨笠',head)
   const point=V()
   // Two-link reach in each shoulder's own frame, from the known pin.
   function arm(s){
     const i=s===1?12:6,shoulder=joints[i]
     point.fromArray(pole(-.98+s*.212)).applyMatrix4(scull.matrixWorld)
     chest.worldToLocal(point).sub(shoulder.position)
     const a=.285,b=.328,r=hypot(point.x,point.z)
     const bend=Math.acos(min(.999,max(-.999,(point.lengthSq()-a*a-b*b)/(2*a*b))))
     const theta=atan2(r,-point.y)-atan2(b*sin(bend),a+b*cos(bend))
     shoulder.rotation.set(-theta,atan2(point.x,point.z),0,'YXZ')
     joints[i+1].rotation.set(-bend,0,0)
     joints[i+2].rotation.set(0,0,0)
   }
   const trails=batch()
   for(let i=0;i<5;i++)trails.cloth(56,1,(u,v)=>[u,v,i],i%2?0xfff9cf:0x507772)
   const marks=trails.finish('橹痕',eddies,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.67,depthWrite:false}))
   marks.renderOrder=4;marks.userData.noTouch=true;marks.frustumCulled=false
   const p=marks.geometry.attributes.position
   p.setUsage(T.DynamicDrawUsage)
   const stroke=t=>.151*sin(t*1.796)
   return function row(t){
     const turn=stroke(t)
     scull.rotation.set(.04*cos(t*1.796),turn,0,'YXZ')
     man.pose(t)
     chest.rotation.set(.146+.69*turn,.092*cos(t*1.796),-.02)
     head.rotation.set(.162+.046*cos(.67*t),-.48+.26*sin(.47*t),.01)
     scull.updateWorldMatrix(true,false)
     arm(-1);arm(1)
     let k=0
     for(let j=0;j<5;j++){
       const age=(t+j*.39)%1.95,r=.177+.65*age,angle=stroke(t-age)
       for(let s=0;s<=1;s++)for(let i=0;i<=56;i++){
         const a=tau*i/56+j,h=r+s*.046*sin(PI*age/1.95)*pow(.5+.5*sin(a*3),.66)
         p.setXYZ(k++,2.74+1.89*cos(angle)+h*cos(a),.012,.373-1.89*sin(angle)+.76*h*sin(a))
       }
     }
     p.needsUpdate=true
   }
 }
 vessel(false)
 // The flock banks into a curve. Elbows lead the longer primaries, whose
 // outer tips lag a downstroke and fold in during the recovery.
 function flight(){
   const birds=[]
   for(let i=0;i<4;i++){
     const body=group(flock,'掠过松梢'),wings=[],b=batch(),tint=i===1?0xf5edce:0x333b37
     b.oval(0,0,0,.24,.061,.069,tint,8,.02)
     b.cord([[.08,.047,0],[.227,.058,0],[.15,.159,0],[.252,.193,0]],.048,tint,.031)
     b.oval(.264,.186,0,.066,.042,.041,tint,8)
     b.branch([.302,.182,0],[.456,.172,0],.021,0x975d24,.002)
     for(const s of both){
       b.branch([-.173,0,.024*s],[-.527,-.067,.037*s],.009,ink,.004)
       const shoulder=group(body,'振翅',.045,.035,.028*s),elbow=group(shoulder,'折翼',.026,0,.32*s)
       const upper=batch(),lower=batch()
       upper.cloth(5,3,(u,v)=>[.026*u+.078-.303*v,.026*sin(PI*v),s*(.32*u+.045)],tint)
       lower.cloth(3,4,(u,v)=>[.061-.098*u-v*(.247-.131*u),.036*sin(PI*v),s*.361*u],tint)
       for(let j=0;j<8;j++){
         const p=.074-.035*j,k=.49-.009*j
         lower.plane([.05,.005,.099*s],[p,.017,k*s],[p-.047,.004,(k+.007)*s],[-.233,.008,.127*s],tint,1-j*.063)
       }
       upper.finish('覆羽',shoulder)
       lower.finish('飞羽',elbow)
       wings.push({shoulder,elbow,s})
     }
     b.finish('长喙与折颈',body)
     body.scale.setScalar(.91+i*.087)
     birds.push({body,wings,i})
   }
   return function cross(t){
     for(const {body,wings,i} of birds){
       const a=.38*t+.22*i-.57,z=(i%2)*1.33
       body.position.set(5.71+9.45*sin(a),8.98+1.57*cos(a*1.74)+i*.36,-10.5-5.76*cos(a)+z)
       body.rotation.set(.26*sin(a),atan2(-5.76*sin(a),9.45*cos(a)),-.14*sin(a*1.74),'YXZ')
       const phase=14.6*t+1.27*i,lift=ramp(-.71,-.21,sin(1.47*t-.73*i))
       for(const {shoulder,elbow,s} of wings){
         shoulder.rotation.x=-s*(.226+lift*.84*sin(phase))
         elbow.rotation.x=s*(.286+.53*lift*cos(phase-.45))
         elbow.rotation.y=-s*(.073+.13*lift*(1+cos(phase)))
       }
     }
   }
 }
 let boatman,tide,birds
 function update(t,dt,near,camera,hush,ride,view){
   const distance=camera?.position?.distanceTo(root.position)??(near?0:Infinity)
   far.visible=distance>=249
   middle.visible=bank.visible=!far.visible
   if(middle.visible&&!terrain)plant()
   deck.visible=eddies.visible=distance<62
   outline.visible=!deck.visible
   boat.rotation.set(.022*sin(1.13*t),.018*sin(.41*t),.011*sin(1.42*t))
   boat.position.y=.018*sin(t*1.52)
   if(deck.visible){boatman??=vessel(true);boatman(t)}
   flock.visible=distance<111
   if(flock.visible){birds??=flight();birds(t)}
   shoal.visible=distance<38
   if(shoal.visible){tide??=shallows();tide(t)}
 }
 return {update,floor:ground,blocks}
}
