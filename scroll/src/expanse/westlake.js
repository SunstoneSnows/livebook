// 钱塘门外。绕堤穿柳、舟上对饮、就水看花，眼前水与大江共用一面倒影。
// The Song lake is an imagined landscape. Sight lines run past a low
// causeway to two overlapping ridges, an octagonal stupa and an open shore.
window.ShanWestlake=function ShanWestlake(T,root,land,riverMaterial){
 'use strict'
 const {group,batch,paint,rand,any,mix,tween}=ShanBrush(T,root,910023)
 const {n,ramp}=land,{PI,cos,sin,abs,min,max,floor,hypot,atan2,sqrt,pow}=Math
 const tau=PI*2,pair=[-1,1],V=(...v)=>new T.Vector3(...v)
 const seq=(length,fn)=>Array.from({length},(_,i)=>fn(i/(length-1),i))
 const ink=0x172728,slate=0x274448,clay=0x76432a,bark=0x402d25,
  gilt=0xedac45,pale=0xf3dec0,red=0xa4391a,lacquer=0x782617,stone=0xaf9873
 const far=group(root,'缥缈湖山'),banks=group(root,'重湖'),coarse=group(root,'遥望长堤')
 const trees=group(root,'风荷岸柳'),embank=group(trees,'柳堤'),buds=group(trees,'十里荷花')
 const boat=group(trees,'湖上饮',-3,0,2),blocks=[]
 banks.userData.access='westLake'
 embank.userData.access='westDyke'
 boat.userData.access='westBoat'
 buds.userData.access='westLotus'
 const breeze={value:0}
 // A single travelling gust reaches the stems before the willow tips.
 // Stiff stems scarcely yield at the waterline. Petals, veins and dew
 // drops on a leaf all sample the same displacement in space.
 function swaying(willow){
   const m=paint.clone()
   m.customProgramCacheKey=()=>willow?'lake-willow':'lake-lotus'
   m.onBeforeCompile=shader=>{
     shader.uniforms.lakeTime=breeze
     shader.vertexShader='uniform float lakeTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float w=lakeTime*1.41+position.x*.71-position.z*.36;
       float wind=sin(w)*.67+sin(1.87*w+position.y*2.1+lakeTime*.39)*.33;
       float bend=${willow?'(.029+.28*(1.-smoothstep(1.,5.8,position.y)))':'(.047*max(0.,position.y))'};
       transformed+=vec3(.52,.041,1.)*(wind+.38)*bend;`)
   }
   return m
 }
 const willowInk=swaying(true),lotusInk=swaying(false)
 // Keep the low hills under the temple independent of the global height
 // function. Interpolate their actual triangles for footsteps and trees.
 const margin=-100,width=96,north=-48,depth=90,step=1.5
 const tower=[-53,-16]
 const peaks=[[-77,-37,27,19,15],[-66,-31,24,18,11],[-84,-15,15,16,8],
  [-80,7,19,27,6],[-70,25,26,16,9],[-53,29,22,14,8],
  [-54,-16,18,12,7],[-40,-19,18,9,3.9],[-30,-31,24,11,5],[-15,-31,10,7,3.7]]
 function hill(x,z){
   const u=x+.81*n(x*.23,z*.33)+1.51*n(x*.11,z*.16),v=z+2*n(x*.21,z*.17)
   let h=0,s=0
   for(const [a,b,rx,rz,y] of peaks){
     const q=((u-a)/rx)**2+((v-b)/rz)**2
     if(q<1){
       const k=y*pow(1-q,1.73)
       h=max(h,k);s+=k
     }
   }
   const p=.82*h+.18*s
   return (p*(1+.12*n(u*.37,v*.23)+.054*n(u*.82,v*.57))+
         .42*n(x*.45,z*.77))*ramp(0,5,min(x-margin,margin+width-x,z-north,north+depth-z))-.81
 }
 let heightGrid
 function surface(x,z){
   const u=(x-margin)/step,v=(z-north)/step
   if(u<0||v<0||u>=width/step||v>=depth/step)return -Infinity
   if(!heightGrid)return hill(x,z)
   const i=floor(u),j=floor(v),a=u-i,b=v-j,row=1+width/step
   const y=k=>heightGrid.getY(i+row*j+k)
   return a+b<1?y(0)*(1-a-b)+y(1)*a+y(row)*b:y(row)*(1-a)+y(1)*(1-b)+y(row+1)*(a+b-1)
 }
 function heights(b,fine){
   let y
   b.cloth(fine?width/step:32,fine?depth/step:24,(u,v)=>{
     const x=margin+u*width,z=north+depth*v
     y=hill(x,z)
     return [x,y,z]
   },()=>y<.66?0x867857:y<3?0x557044:y<7?0x2a6756:0x1e535c,
     (u,v)=>1.09+.34*n(u*27,v*11)+.24*n(u*45,v*55),true)
 }
 // Each corner lifts independently of the shallow sweep in the roof.
 function roof(b,x,y,z,r,h,count,fine){
   const node=(a,f,dy=0)=>[x+r*f*cos(a),y+dy,z+r*f*sin(a)]
   const d=tau/count
   for(let i=0;i<count;i++){
     const edge=(u,v)=>{
       const a=d*(i-.5),k=.11+.89*v,l=h*((1-v)**1.57+.26*pow(abs(2*u-1),4)*v*v)
       return tween(node(a,k,l),node(a+d,k,l),u)
     }
     b.cloth(fine?6:2,fine?3:1,edge,slate,(u,v,j)=>j%2?.87:1.18)
     if(!fine)continue
     b.cord(seq(7,u=>edge(u,1)),r*.014,ink,r*.014,4)
     b.cord(seq(5,v=>edge(0,v)),r*.019,ink,r*.011,4)
     const tip=edge(0,1)
     b.branch(tip,[tip[0],tip[1]+r*.047,tip[2]],r*.013,gilt,r*.004,4)
   }
 }
 function pagoda(b,fine){
   const [x,z]=tower,base=surface(x,z)
   b.rings([[x,base-3,z,2.64],[x,base+.45,z,2.41],[x,base+.45,z,0]],stone,8)
   for(let i=0;i<5;i++){
     const k=1-i*.079,r=1.99*k,y=base+.45+i*2.39
     b.rings([[x,y-.15,z,r],[x,y+2.18,z,r*.95]],0xe3be84,8)
     b.rings([[x,y+1.47,z,r*1.19],[x,y+1.69,z,r*1.26]],lacquer,8)
     if(fine)for(let j=0;j<8;j++){
       const a=tau*j/8,dx=cos(a),dz=sin(a)
       b.box(x+.929*r*dx,y+.73,z+.929*r*dz,.049,1.28,.51*k,ink,-a)
       b.box(x+1.075*r*dx,y+.15,z+1.075*r*dz,.096,.39,.86*r,red,-a)
       for(const t of pair){
         const l=a+t*PI/8,u=x+cos(l)*.998*r,v=z+sin(l)*.998*r
         b.branch([u,y,v],[u,y+1.61,v],.082,red,.078,4)
       }
     }
     roof(b,x,y+1.66,z,3.38*k,i<4?1.06:1.65,8,fine)
   }
   const y=base+13.2
   b.branch([x,y-.65,z],[x,y+2.44,z],.215,bark,.032)
   for(let j=0;j<6;j++)b.oval(x,y+j*.344,z,.53-j*.079,.13,.53-j*.079,j===5?gilt:slate,6)
 }
 function temple(b,x,z,w,h){
   const y=surface(x,z)
   b.box(x,y-1.78,z,w*2.08,4.03,w*1.19,stone)
   b.box(x,y+.24+h*.44,z,w*1.83,h*.88,w*.94,pale)
   for(const s of pair){
     b.box(x,y+h*.56,z+s*w*.49,w*1.79,h*.56,.081,ink)
     for(let i=-3;i<=3;i++)b.box(x+i*w*.308,y+.18+h*.51,z+s*w*.53,.17,h*1.02,.17,red)
     for(const end of pair){
       b.cloth(6,4,(u,v)=>{
         const dx=mix(w*.758,w*1.23,v)*(end>0?2*u-1:s),dz=w*.791*v*(end>0?s:2*u-1)
         return [x+dx,y+h+.96*(1-v)**1.59+.31*pow(abs(2*u-1),6)*v*v,z+dz]
       },slate,(u,v,i)=>i%2?.81:1.19)
     }
     b.box(x,y+h-.011,z+s*w*.75,w*2.42,.15,.13,bark)
   }
   for(const s of pair){
     b.box(x+s*w*.925,y+h*.55,z,.066,h*.49,w*.88,0x5e4333)
     for(let i=-2;i<=2;i++)b.box(x+s*w*.95,y+h*.56,z+i*w*.222,.093,h*.78,.085,red)
   }
   b.box(x,y+h+1,z,w*1.7,.17,.22,ink)
 }
 function shoreline(){
   const mountain=batch(),b=batch(),green=batch()
   heights(mountain,true)
   const m=mountain.finish('两岸山脚',banks,sand)
   heightGrid=m.geometry.attributes.position
   m.castShadow=false
   pagoda(b,true)
   const courts=[[-44,-15,3.4,2],[-49,-11,3.6,2.5],[-56,-10,2.7,2.1],
    [-34,-18,2.5,1.9],[-27,-28,3.5,2.4],[-59,19,2.6,1.9],[-65,17,3.2,2.4],[-16,-31,3.1,2.2]]
   for(const p of courts)temple(b,...p)
   // Group trees in short ink-dark strokes, interrupted by pale buildings.
   for(let i=0;i<496;i++){
     const x=rand(-95,-9),z=rand(-43,38),y=surface(x,z)
     if(y<.14||hypot(x+53,z+16)<3||courts.some(([a,c,w])=>hypot(a-x,c-z)<w*1.22))continue
     const h=rand(1.89,4.8)*(y>7?.71:1),d=rand(-.49,.48)
     const tone=any([0x173c34,0x234e39,0x295343,0x173c3b,0x537344,0x375e3c,0x374b36])
     green.branch([x,y-1.06,z],[x+.8*d,y+h*.77,z],.121,bark,.042,3)
     for(let j=0;j<3;j++){
       const c=j*2.4+x,a=sin(c)*h*.176
       const X=x+d+a,Y=y+h*(.54+.167*j),Z=z+cos(c)*h*.194
       green.cloth(5,3,(u,v)=>{
         const t=tau*u+c,r=(.89+.14*sin(t*3+c))*sin(PI*v)*h*(.64-.078*j)
         return [X+r*cos(t),Y+h*(v-.5)*(.21+.13*sin(x))+r*.226*sin(t*2+x),Z+r*sin(t)]
       },tone,(u,v)=>.47+.68*v+.22*cos(u*11))
     }
   }
   for(let i=0;i<101;i++){
     const x=rand(-39,14),z=rand(-43,-31),y=land.height(root.position.x+x,root.position.z+z)
     if(y<.25||abs(x-7)<3.41)continue
     const h=rand(1.97,4.3)
     green.branch([x,y-2,z],[x,y+h,z],.115,bark,.047,4)
     const tone=any([0x3a5a32,0x204436,0x2a4c3c,0x496934])
     for(let j=0;j<3;j++)green.oval(x+cos(j*2.4)*.76,y+h*(.63+.134*j),z+.66*sin(j*2.4),1.43,.55,1.09,tone,5,.091)
   }
   // Broken lines of rocks and bushes soften the abrupt building bases.
   for(let i=0;i<134;i++){
     const x=-64+i*.426,z=-16+cos(x*.192)*5.14,y=surface(x,z)
     if(y<.081||y>4)continue
     const k=.47+.447*sin(i*1.443)
     green.oval(x,y+.21,z,1.11,.36+k,1.18,0x3d6539,5,.28*cos(i))
   }
   for(let i=0;i<208;i++){
     const x=-63+i*.247,z=-7-i*.061+sin(i*.17)*3
     const y=surface(x,z)
     if(y<.022||y>4.1)continue
     const r=.52+.28*cos(i*1.84)
     green.oval(x,y,z,1.22*r,.93*r,r,i%3?0x405335:0x6d7759,5,.19*sin(i))
   }
   b.finish('塔院与山门',banks)
   green.finish('黛林',banks).castShadow=false
 }
 // Dry sand, darker worn strokes in the stone and moss below the coping.
 // The brushwork follows local coordinates, including inside the arch.
 const sand=paint.clone()
 sand.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 grainPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n grainPos=position;')
   shader.fragmentShader=`
    varying vec3 grainPos;
    float dots(vec2 p){
      vec3 a=fract(p.xyx*.11369);
      a+=dot(a,a.yzx+19.19);
      return fract((a.x+a.y)*a.z);
    }
    float inkNoise(vec2 p){
      vec2 q=floor(p),v=fract(p);
      v=v*v*(3.-2.*v);
      return mix(mix(dots(q),dots(q+vec2(1.,0.)),v.x),
                 mix(dots(q+vec2(0.,1.)),dots(q+1.),v.x),v.y);
    }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=grainPos;
      vec2 uv=p.xz+p.y*vec2(.79,.23);
      float mottled=inkNoise(uv*vec2(9.1,2.3));
      float stipple=inkNoise(uv*vec2(2.8,.92));
      float fleck=inkNoise(uv*vec2(54.,29.));
      float ridge=1.-smoothstep(.04,.19,abs(mottled+.28*fleck-.82));
      float moss=smoothstep(.55,.95,stipple+.21*fleck)*smoothstep(.63,1.75,abs(p.x-7.));
      diffuseColor.rgb*=.66+.36*fleck+.24*mottled+.17*stipple-.26*ridge*stipple;
      diffuseColor.rgb*=mix(vec3(.31,.48,.39),vec3(1.),smoothstep(.05,.81,p.y+.21*stipple));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.41,.66,.44),moss*.71);
    `)
 }
 // The bridge rises above a navigable opening. The swept rail follows
 // its crown. A pedestrian can go from the south landing to the north bank.
 const first=-43,last=33,bridge=-3,rise=2.01,half=7,widthTop=1.83
 const profile=z=>.83+rise*max(0,1-((z-bridge)/half)**2)**2
 function arch(z){return -.32+2.46*sqrt(max(0,1-((z-bridge)/3.78)**2))}
 // Both margins of the white path turn into spits of grass. The west
 // one reaches past the landing, leaving a notch for the three steps.
 // Use the same outline at all distances, including the open arch.
 function shoals(b,distant){
   for(const s of pair){
     const edge=(z,v)=>{
       const lobe=(c,r)=>ramp(r,0,abs(z-c))
       const grain=n(z*.63,s*71),turn=n(z*.19,s*16)
       const run=s<0?5:2
       const bow=s<0?5.6*lobe(31,9)+2.7*lobe(-25,13):4.3*lobe(23,14)+6*lobe(-39,13)
       const w=(1.62+.49*grain+.86*turn+bow)*ramp(5.4,9.6,abs(z-bridge))*(s<0?1-.57*lobe(11,5):1)
       const curl=ramp(last,last+run,z),lip=ramp(last-.3,last+1.54,z)
       const x=7+s*(widthTop+w*(v+(1-v)*.51*curl))
       const y=min(.79,.71+.12*grain+.19*turn)-(1.03+.16*grain)*v*v
       return [x,y-.98*curl-.84*lip*(1-v)**3,z]
     }
     for(const [a,c] of [[first-3,bridge-5],[bridge+5,last+(s<0?5:2)]]){
       const steps=c-a
       b.cloth(distant?Math.ceil(steps/3):steps,distant?2:4,
         (u,v)=>edge(a+steps*u,v),
         (u,v)=>v>.76?0x605b44:v>.5?0x8b9451:v>.1?0x719341:0x505d38,
         (u,v)=>1+.33*n(u*33,v*5)+.16*cos(u*36),s<0)
       if(distant)continue
       for(let j=1;j<steps;j++){
         const z=a+j,phase=j*3.81+s,q=sin(phase)
         if(abs(z-bridge)<8||z>last+1||n(z*.34,s*37)<-.26)continue
         const [x,y,t]=edge(z,.64+.14*q)
         const r=.34+.18*cos(phase)
         b.oval(x,y-.12,t,r,.66*r,1.42*r,q>.3?0x635c43:0x817857,4,.18*q)
         for(let i=0;i<6;i++){
           const u=sin(2.4*i+phase),v=cos(2.4*i+phase)
           const tip=[x+.34*u,y+.49+.24*v,t+.45*v]
           b.plane([x-.052,y-.32,t+.16*v],[x+.052,y-.32,t+.16*v],tip,tip,
             i%2?0x9ea34e:0x587242)
         }
       }
     }
   }
 }
 function road(b,fine,distant=false){
   const length=last-first,N=fine?length*4:distant?length/2:length
   shoals(b,distant)
   b.cloth(1,N,(u,v)=>{
     const z=first+length*v
     return [7+(2*u-1)*widthTop,profile(z),z]
   },(u,v,i,j)=>abs(first+length*v-bridge)<half?0xb6ad94:0xb59763,
     (u,v,i,j)=>.97+.063*sin(j*4.64)+.043*cos(v*317),true)
   for(const s of pair){
     const x=7+widthTop*s
     b.cloth(N,1,(u,v)=>{
       const z=first+length*u
       return [x,mix(arch(z),profile(z),v),z]
     },0x7e7360,(u,v)=>.48+.46*v)
     if(s>0)b.cloth(distant?8:52,1,(u,v)=>{
       const z=bridge+4*(2*u-1)
       return [7+(2*v-1)*widthTop,arch(z),z]
     },0x514a3f)
     if(!fine)continue
     // Recessed radial joints, coping stones and a clay towpath.
     for(let j=0;j<33;j++){
       b.cloth(2,1,(u,v)=>{
         const a=PI*(j+.977*u)/33
         return [x+s*.027,-.30+(2.47+.294*v)*sin(a),bridge+(3.78+.41*v)*cos(a)]
       },j%3?0xb3a78d:0x898373)
     }
     for(let i=0;i<length;i++){
       const z=first+i+.5,a=abs(z-bridge)
       if(a>half)b.box(x-.118*s,.715,z,.246,.26,.987,any([0xa19877,0x8d8067,0xaf9d7a]))
       if(a<5)continue
       for(let j=0;j<2;j++)b.box(x-.094*s,.182+.303*j,z,.29,.281,.984,any([0x5a5847,0x776c5c,0x504e3d,0x7e7669]))
     }
     for(let i=0;i<=12;i++){
       const z=bridge-half+2*half*i/12,X=x-.198*s,y=profile(z)
       b.box(X,y+.306,z,.145,.836,.151,0xb9aa8d)
       b.box(X,y+.687,z,.202,.102,.214,0x9f927d)
       b.rings([[X,y+.736,z,.045],[X,y+.782,z,.095],[X,y+.84,z,.069],[X,y+.883,z,.013]],0xc8ba9d,8)
       if(i===12)continue
       for(const h of [.116,.536])b.cord(seq(6,u=>{
         const t=z+u*half/6
         return [X,profile(t)+h,t]
       }),h>.5?.067:.044,h>.5?0xab987b:0x8b8371)
       for(const q of [.25,.75]){
         const t=z+q*half/6
         b.box(X,profile(t)+.31,t,.068,.412,.064,stone)
       }
     }
     blocks.push([x-.21*s-.093,x-.21*s+.093,bridge-half,bridge+half])
   }
   // At the south end three stone steps meet the water.
   b.box(7,.347,first,widthTop*2,.934,.192,0x867455)
   b.box(7,.347,last-.08,widthTop*2,.934,.16,0x867455)
   for(let i=0;i<3;i++){
     const h=.83-.198*(i+1)
     b.box(7,h-.543,last+.224+i*.448,widthTop*2,1.086,.448,stone)
   }
   if(!fine){
     for(const x of [5.63,8.37])for(const z of [-24.44,-21.56])
       b.branch([x,.81,z],[x,4.29,z],.16,red,.135,4)
     roof(b,7,4.18,-23,3.52,1.31,4,false)
     return
   }
   for(let i=0;i<35;i++){
     const z=bridge-half+i*.4
     b.cloth(1,3,(u,v)=>{
       const t=z+.392*v
       return [7+(2*u-1)*1.75,profile(t)+.013,t]
     },i%3?0xaca188:0xbab39a,(u,v)=>.87+.12*v,true)
   }
   for(let j=0;j<1341;j++){
     const z=rand(first,last)
     if(abs(z-bridge)<half)continue
     const x=7+rand(-1.46,1.46),q=rand(.013,.083)
     b.plane([x-q,.834,z],[x,.834,z-q],[x+.91*q,.834,z+.48*q],[x,.834,z+.67*q],
       any([0xa68960,0xb6a176,0x9f8658,0xdbc085]))
   }
   // The endpoint is a pavilion, open on every side.
   for(const x of [5.63,8.37])for(const z of [-24.44,-21.56]){
     b.branch([x,.81,z],[x,4.29,z],.119,red,.106,10)
     b.branch([x,.75,z],[x,1.1,z],.175,stone,.128,8)
     b.box(x,4.07,z,.717,.19,.32,lacquer)
     b.box(x,4.19,z,.44,.18,.894,clay)
     blocks.push([x-.118,x+.118,z-.118,z+.118])
   }
   for(const x of [5.63,8.37])b.box(x,3.9,-23,.17,.26,3.66,lacquer)
   for(const z of [-24.44,-21.56])b.box(7,3.89,z,3.82,.243,.14,lacquer)
   roof(b,7,4.18,-23,3.52,1.31,4,true)
   b.rings([[7,5.46,-23,.27],[7,5.7,-23,.154],[7,5.79,-23,.202],[7,6.04,-23,.011]],gilt)
   const fringe=batch()
   for(let i=0;i<630;i++){
     const s=any(pair),z=rand(first,last),x=7+s*rand(1.14,1.62)
     if(abs(z-bridge)<half+.1)continue
     for(let j=0;j<5;j++){
       const h=rand(.083,.49),b=rand(-.17,.18),a=rand(-.14,.15),tip=[x+a,.8+h,z+b]
       fringe.plane([x-.025,.79,z],[x+.025,.79,z],tip,tip,any([0x879743,0x557339,0xacac49,0x486237]))
     }
   }
   fringe.finish('堤草',embank).castShadow=false
 }
 const willows=[[5.6,12.53,6.46],[8.41,4.41,6.67],[8.49,15.75,6.73],[5.58,21.73,5.47],
   [8.49,23.67,7.75],[5.54,30,6.18],[8.46,31,5.43],[5.62,-11.13,6.46],
   [8.49,-12.62,6.75],[5.58,-17.33,6.11],[8.48,-19.94,5.65],[5.54,-27.02,5.63],
   [8.39,-30.4,6.68],[5.6,-35.82,6.7],[8.46,-38,5.82]]
 // Each crown breaks into sprays. Let their tips descend much further
 // over the lake than over the path, like the close-up willow threads.
 function willowWash(b,distant){
   for(const [x,z,h] of willows){
     const s=x<7?-1:1,X=x+s*.09*h,Z=z+.27*sin(z)
     b.branch([x,.74,z],[X,.71*h,Z],.24,bark,.068,3)
     for(let i=0;i<(distant?5:9);i++){
       const a=z+i*2.4,dx=cos(a),dz=sin(a),l=h*(.29+.14*cos(2.63*a))
       const y=h*(.78+.14*sin(a*1.6))+.42
       const tone=[0x52723c,0x698343,0x809443,0x637f3e][i%4]
       if(!distant)b.branch([X,.48*h,Z],[X+dx*l,y,Z+dz*l],.095,bark,.026,3)
       const count=distant?1:5
       for(let k=0;k<count;k++){
         const f=(k-(count-1)/2)*.52,span=l+.77*sin(2*k+a)
         const drop=(.19+.17*cos(k*3.7+a)+(s*dx>0?.27:.02))*h
         b.cloth(distant?3:4,1,(u,v)=>{
           const along=span*(1-(1-u)**4)+.46*u
           const across=f*u+(v-.5)*(distant?2.58:.82)*(1-.86*u**2)
           return [X+dx*along+dz*across+.39*u*u,y+sin(u*PI)*.59-drop*u*u-.27*v+.19*f,
             Z+dz*along-dx*across+.23*u]
         },tone,(u,v)=>1.28-.51*u+.31*cos(a+f+v*3))
       }
     }
   }
 }
 function willowing(){
   const wood=batch(),twigs=batch(),leaves=batch()
   for(const [x,z,h] of willows){
     const s=x<7?-1:1,lean=s*rand(.074,.223),tilt=rand(-.092,.079),phase=rand(0,6)
     const trunk=u=>[x+h*u*(lean+.044*sin(8*u)),.72+h*u,z+h*u*(tilt+.057*sin(phase+8*u))]
     blocks.push([x-.173,x+.173,z-.18,z+.18])
     wood.cord(seq(9,u=>trunk(u*.59)),.041*h,bark,.033,8)
     const close=abs(z)<14
     for(let i=0;i<9;i++){
       const p=trunk(.23+.042*i),a=i*2.4+phase,l=rand(.21,.44)*h,dx=cos(a),dz=sin(a)*(z===4.41&&sin(a)>0?.48:1)
       const y=h*rand(.61,.83)+.69
       const curve=(u,k=0)=>[p[0]+dx*u*l+dz*k,mix(p[1],y,u)+.46*sin(PI*u),p[2]+dz*u*l-dx*k]
       wood.cord([p,curve(.36,.25),curve(.73,-.132),curve(1)],.016*h,bark,.028)
       for(let k=-1;k<=1;k++){
         const q=curve(k===0?1:.74+.13*k,k*.74)
         wood.cord([curve(.46),curve(.53,k*.37),q],.046,bark,.013,4)
         const base=any([0x567831,0x759341,0x819239,0x5d843a,0x64822e,0x82a24d])
         for(let j=0;j<(close?4:2);j++){
           const off=rand(-.69,.67),r=rand(.59,1.39)
           const X=q[0]+dx*r+dz*off,Z=q[2]+dz*r-dx*off
           const trim=z===12.53&&X<5.49&&Z<12.9
           const drop=min(rand(.25,.82)*h,q[1]-(trim?2.93:abs(X-7)<1.79?3.35:.36))
           const tassel=u=>[X-dx*r*(1-u)**6+.14*sin(u*4+j)*u,
             q[1]-.051+sin(PI*min(1,u*2))*.28-drop*u*u,
             Z-dz*r*(1-u)**6+.27*sin(u*3+i)*u]
           const m=close?10:5
           twigs.cloth(m,1,(u,v)=>{
             const [x,y,z]=tassel(u),w=(v-.5)*(close?.018:.21+.13*sin(a+u*12+j))*(1-.88*u)
             return [x+w*dz,y+w*.33,z-w*dx]
           },close?0x656635:base,(u,v)=>1.36-.47*u-.27*v)
           if(!close&&!k&&!j)leaves.cloth(3,2,(u,v)=>{
             const [x,y,z]=tassel(.61*u),f=(v-.5)*(.32+1.21*sin(PI*u))
             return [x+dz*f,y-.54*f*f+.17*sin(a+v*4)*u,z-dx*f]
           },base,(u,v)=>1.43-.53*u-.29*v)
           for(let k=0;k<m;k++){
             const u=(k+.11)/m,[x,y,z]=tassel(u),sign=k%2?1:-1
             const w=rand(.013,.036)*(close?1:1.62),d=rand(.152,.331)
             const b=sign*.087+dx*.073,a=.068*dz-.063*sign
             if(close){
               const u1=(k+.57)/m,[uX,uY,uZ]=tassel(u1)
               const top=[uX-b*.47,uY-d*.52,uZ-a*.53]
               leaves.plane([uX,uY,uZ],[top[0]+w*.86,top[1],top[2]],[uX-b,uY-d,uZ-a],[top[0]-w*.86,top[1],top[2]+w],base,1.62)
             }
             leaves.plane([x,y,z],[x+b*.57-dz*w,y-d*.34,z+a*.55+dx*w],
                [x+b,y-d,z+a],[x+b*.44+dz*w,y-d*.29,z+a*.49-dx*w],base,rand(.71,1.53))
           }
         }
       }
     }
   }
   wood.finish('柳骨',embank)
   twigs.finish('千丝',embank,willowInk).castShadow=false
   leaves.finish('垂杨',embank,willowInk).castShadow=true
 }
 // A leaf opens from one central point. The last ring turns back down
 // and its ribs divide repeatedly, making the highlights run to the rim.
 const pools=[[1.4,12.4,3.42,3.8,89],[-4.8,15,4.08,4.34,77],[-11,17.1,5.12,3.88,51],
   [-19,13.4,6.91,5.1,79],[2.52,-7,2.34,5.78,41],[1,-14,4,5,53],
   [13,2,3.67,10,67],[13,17,3.7,8,61],[1.71,22,3.32,8.73,72]]
 function garden(){
   const pads=batch(),petals=batch(),veins=batch()
   function leaf(x,z,h,r,angle,near){
     const a=rand(0,tau),tilt=rand(.22,.59),tone=any([0x398038,0x317c4c,0x659b3b,0x266e43,0x589640,0x7ba338])
     const point=(u,v)=>{
       const f=u*tau+a
       const wave=.097*sin(f*5)+.067*sin(3*f)+.047*cos(f*8)
       const k=r*v*(1+v*wave*.51)
       return [x+k*cos(f),h+k*(tilt*sin(f+angle)+.19+.17*sin(v*PI)+wave*v),z+k*sin(f)]
     }
     pads.branch([x-.13,-.14,z-.053],[x,h,z],near?.018:.021,0x54752a,.011,near?5:3)
     pads.cloth(near?30:10,near?5:1,point,tone,
       (u,v,i)=>.66+.53*v+(near&&i%2?.17:.05)+.086*cos(u*28))
     if(!near)return
     for(let i=0;i<16;i++)veins.cloth(1,5,(u,v)=>{
       const [x,y,z]=point((2*i+(u-.5)*.089)/32,v)
       return [x,y+.0028,z]
     },0x8dba64)
     for(let i=0;i<3;i++){
       const [X,Y,Z]=point(rand(),rand(.07,.48)),rr=rand(.007,.017)
       veins.oval(X,Y+rr*.42,Z,rr,rr*.68,rr,0xc0e6dc,5)
     }
   }
   function bloom(x,z,h,r,open,near){
     const f=rand(0,tau),bend=rand(-.21,.27)
     const stem=u=>[x+bend*(1-u)**2,mix(-.12,h,u),z+.08*sin(PI*u)]
     pads.cord(seq(near?7:3,stem),.016,0x55762f,.012,near?6:3)
     const m=near?open>.6?19:10:7
     for(let j=0;j<m;j++){
       const a=j*2.39996+f,c=cos(a),s=sin(a),p=j/m
       const aperture=open*(.535+.451*p)
       const len=r*rand(.855,1.057)
       const rows=near?8:2
       const tint=any([0xff7887,0xee5467,0xeb335b,0xf54670])
       petals.cloth(near?5:2,rows,(u,v)=>{
         const w=2*u-1
         const k=len*(.011+.039*p+(aperture*.892+.107)*v+(.29-.09*open)*sin(PI*v)
           -.155*w*w*sin(PI*v)-.131*(1-open)*v)
         const q=len*.284*w*pow(sin(v*PI),.737)
         const height=len*(v*(1.18-.708*aperture)+.073*sin(PI*v)+.09*w*w*sin(PI*v))
         const dx=k*c-q*s,dz=k*s+q*c,tilt=.282*open
         return [x+dx*cos(tilt)+height*sin(tilt),h+height*cos(tilt)-dx*sin(tilt)-.117*open*dz,z+dz]
       },(u,v)=>v<.2?0xffc285:v<.42?0xffd8c9:v<.65?0xff889c:tint,
        (u,v,i)=>1.06+.31*v+(.07*p)+.113*sin(i*3.9))
     }
     if(!near||open<.49)return
     const cx=x+.21*r
     petals.rings([[x,h,z,.014],[cx,h+r*.594,z,r*.173],[cx,h+r*.603,z,0]],0xffdc35,12)
     for(let i=0;i<7;i++)petals.oval(cx+.112*r*cos(i*2.39),h+r*.606,z+r*.112*sin(i*2.39),.006,.004,.006,0xae6b13,4)
     for(let i=0;i<27;i++){
       const a=i*2.4,q=r*rand(.19,.32),X=cx+q*cos(a),Y=h+r*rand(.58,.68)-q*.27*cos(a),Z=z+q*sin(a)
       petals.branch([x,h+.04,z],[X,Y,Z],.003,gilt,.002,3)
       petals.oval(X,Y,Z,.006,.012,.006,0xffb314,4)
     }
   }
   bloom(3,11,1.088,.354,1,true)
   bloom(3.229,10.433,.973,.24,.061,true)
   bloom(2.327,11.572,.784,.284,.85,true)
   bloom(1.02,9.85,.544,.249,.834,true)
   leaf(3.21,11.51,.568,.481,1.01,true)
   leaf(3.86,10.855,.464,.432,-.46,true)
   leaf(2.65,10.68,.711,.49,1.73,true)
   for(const [cx,cz,rx,rz,count] of pools){
     for(let i=0;i<count;i++){
       const a=rand(0,tau),k=sqrt(rand()),x=cx+rx*k*cos(a),z=cz+rz*k*sin(a)
       const d=hypot(x-3,z-11)
       if(d<1.08||abs(x-7)<2.07||hypot(x-4.96,z-12.06)<1.12)continue
       const near=d<2.14
       const h=rand(.072,.78)
       leaf(x,z,h,rand(.264,.558),rand(0,tau),near)
       if(i%7===2&&!(d<3.2&&abs(z-11)<.65))bloom(x-.18,z+.23,rand(.788,1.27),rand(.169,.279),rand(.216,1),near)
     }
   }
   pads.finish('接天莲叶',buds,lotusInk)
   petals.finish('层瓣与花蕊',buds,lotusInk)
   veins.finish('叶脉上的水珠',buds,lotusInk).userData.noTouch=true
   // One red dragonfly pauses above the unopened flower.
   const fly=group(buds,'蜻蜓'),thorax=batch(),wings=[]
   thorax.oval(0,0,0,.025,.011,.013,0xbc4313,8)
   thorax.branch([0,0,0],[-.11,.009,0],.008,0xd5320e,.003,7)
   for(const s of pair){
     thorax.oval(.022,.003,.009*s,.009,.008,.008,ink,6)
     const p=group(fly,'薄翅',0,.007,s*.011),w=batch()
     for(const n of pair){
       w.cloth(3,6,(u,v)=>[n*(.004+.026*v)+.023*(u-.5)*sin(v*PI)**.7,.006*sin(PI*v),s*v*.103],0xdacfa2)
       w.branch([0,0,0],[.034*n,0,.093*s],.0017,clay,.00068,3)
     }
     const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.54,depthWrite:false})
     w.finish('金翅',p,m)
     wings.push({p,s})
   }
   thorax.finish('赤衣',fly)
   animate.push(t=>{
     const a=.57*t,h=ramp(-.42,.32,sin(a))
     fly.position.set(3.253+.43*h*cos(a),1.316+.08*h+.038*sin(t*3.8),10.43+.48*h*sin(2*a))
     fly.rotation.set(.07,.76+h*cos(a*2),.034*sin(t*4))
     for(const {p,s} of wings)p.rotation.x=s*(.11+.354*sin(t*39.8))
   })
 }
 // Guests share a low table in the open centre bay. The curved line of
 // the gunwale continues under the lattice at both ends of the boat.
 function chine(u,v,s){
   const x=(2*u-1)*4.44
   return [x*(.89+.11*v),deckY(x)-.74+.96*v,s*hullWidth(x)*(.59+.41*v)]
 }
 const awning=(u,v,s)=>[5.89*(u-.5),2.374+.512*(1-v)**1.33+.203*pow(abs(2*u-1),7)*v+.028*sin(PI*u*10),1.258*v*s]
 function barge(){
   const b=batch(),trim=batch()
   for(const s of pair){
     for(let j=0;j<5;j++)b.cloth(40,1,(u,v)=>chine(u,(j+.993*v)/5,s),[ink,ink,bark,lacquer,red][j],(u,v)=>.56+.46*v)
     for(const v of [.58,.794,1])b.cord(seq(33,u=>chine(u,v,s)),v===1?.044:.023,v===.794?gilt:bark)
     const u=s>0?1:0
     b.plane(chine(u,0,-1),chine(u,0,1),chine(u,1,1),chine(u,1,-1),bark)
     // A boarded passage and narrow, pierced side screens.
     for(let i=0;i<2;i++){
       const z=(2*i-1)*1.03,x=s*2.06
       for(const y of [.64,.934])b.box(x,y,z,1.04,.058,.064,lacquer)
       for(let j=-3;j<=3;j++)b.box(x+j*.147,.77,z,.031,.247,.044,clay)
       for(const j of [-1,1]){
         const p=x+j*.46
         b.branch([p,.4,z],[p,2.449,z],.052,red,.048,8)
         for(const y of [.503,.905,2.26])b.branch([p,y,z],[p,y+.053,z],.063,gilt,.063,7)
       }
       b.box(x,1.97,z,.934,.558,.054,0xcf964d)
       for(let j=0;j<14;j++)b.box(x,1.69+.04*j,z,.917,.009,.068,0xf5c976)
       for(const t of [-.321,.321])b.box(x+t,1.962,z,.034,.544,.086,red)
       b.box(x,1.664,z,1.008,.048,.085,lacquer)
       if(s>0){
         b.box(0,2.241,z,5.16,.199,.101,lacquer)
         for(const y of [2.155,2.295])b.box(0,y,z,5.35,.021,.114,gilt)
       }
       // Paired silk ties on the raised blinds.
       const side=s*(i?.023:-.026),X=x-s*.46
       trim.cloth(8,13,(u,v)=>[X-s*(.032+.209*(u-.5)*(.67+cos(tau*v)*.364)+.092*cos(v*4)),
         2.16-v*1.314,z-side*.86+.035*cos(u*19+v*3)],0xc95934,(u,v,j)=>.68+.53*(j%2))
     }
     b.box(2.474*s,1.541,0,.067,1.39,2.05,0x9b753f)
     for(let j=-9;j<=9;j++)b.box(2.484*s,1.5,j*.103,.097,1.491,.046,clay)
     for(const y of [.759,1.136,1.948,2.22])b.box(2.484*s,y,0,.12,.066,2.06,bark)
     b.box(s*.972,.804,-.034,.488,.076,.851,bark)
     for(const t of pair)for(const u of pair)b.box(s*.972+u*.177,.603,t*.326-.034,.059,.421,.052,bark)
   }
   b.cloth(35,1,(u,v)=>{
     const x=8.54*(u-.5)
     return [x,deckY(x)-.042,(v*2-1)*hullWidth(x)*.937]
   },bark)
   for(let j=0;j<24;j++)b.cloth(2,1,(u,v)=>{
     const x=8.54*((j+.984*u)/24-.5)
     return [x,deckY(x),hullWidth(x)*.917*(2*v-1)]
   },j%2?0x8c4f28:0x734224)
   for(const s of pair){
     b.cloth(41,8,(u,v)=>awning(u,v,s),0x23756d,(u,v,i,j)=>.79+.46*(i%2))
     for(const v of [1,.926])b.cord(seq(34,u=>awning(u,v,s)),v===1?.031:.018,v===1?lacquer:gilt)
     for(let j=0;j<=12;j++)b.cord(seq(8,v=>awning(j/12,v,s)),.017,j%3?ink:gilt)
     for(const x of [-2.727,2.727]){
       const z=s*1.159
       b.branch([x,2.425,z],[x,1.936,z],.012,bark)
       b.oval(x,2.03,z,.116,.16,.116,0xed6623,12)
       for(let i=-2;i<=2;i++)b.oval(x,2.03+i*.061,z,.114*(1-i*i*.066),.011,.117*(1-i*i*.066),gilt,8)
       b.branch([x,1.918,z],[x,1.714,z],.024,red,.037,7)
     }
   }
   b.box(0,2.884,0,6.09,.061,.092,lacquer)
   // Lacquered wine tray, ewer, shallow bowls and a handful of plums.
   b.box(0,.892,0,.936,.056,.724,lacquer)
   b.box(0,.921,0,.948,.013,.741,gilt)
   b.box(0,.936,0,.925,.029,.709,0x5a271b)
   for(const s of pair)for(const t of pair)b.box(s*.382,.647,t*.273,.073,.51,.075,bark)
   const celadon=0x9ed0b4
   b.rings([[.188,.945,-.116,.076],[.188,1.069,-.116,.106],[.188,1.168,-.116,.044],
     [.188,1.223,-.116,.036],[.188,1.246,-.116,.05],[.188,1.29,-.116,0]],celadon)
   b.cord([[.129,1.048,-.116],[.041,1.119,-.116],[.018,1.207,-.116],[-.012,1.232,-.116]],.036,celadon,.014,8)
   b.cord(seq(12,u=>[.263+.077*sin(PI*u),1.111+.081*cos(PI*u),-.116]),.013,celadon)
   b.rings([[-.083,.952,.151,.105],[-.083,.998,.151,.168],[-.083,1,.151,.155],[-.083,.964,.151,0]],pale)
   for(let j=0;j<8;j++)b.oval(-.083+.098*cos(j*2.8),1.012+j*.003,.151+.083*sin(j*2.8),.041,.039,.041,j%3?0xc13c1d:0xfb8c33,7)
   b.finish('朱舷碧篷',boat)
   const ties=trim.finish('帘角',boat)
   animate.push(t=>{ties.rotation.x=.012*sin(1.3*t)})
   for(const s of pair){
     const guest=cityActor({T,era:3},{name:s<0?'青衫客':'白衣客',role:'scholar',
       color:s<0?0x197285:0xe2cea2,trim:s<0?0xbed8bd:0x6d3024,sash:0xaa5934,hat:s<0?'cap':'scarf',
       hatColor:s<0?0x132b32:0x372e28,grey:s>0,seated:true,detail:2,seed:4445+s,skin:0xe8ad7f})
     boat.add(guest.root)
     guest.root.position.set(.983*s,.411,-.086)
     guest.root.rotation.y=-s*1.263
     const cup=group(guest.root,'举盏'),c=batch()
     c.rings([[0,0,0,.032],[0,.009,0,.031],[0,.052,0,.063],[0,.067,0,.064],
       [0,.067,0,.056],[0,.049,0,.054],[0,.012,0,.014]],celadon,18)
     c.rings([[0,.051,0,.053],[0,.051,0,0]],0x9a632c,16)
     c.finish('青瓷',cup)
     const bones=guest.mesh.skeleton.bones,id=s<0?12:6,hand=bones[id+2],palm=V()
     animate.push(t=>{
       const phase=t*.813+s*.74,raise=ramp(-.391,.891,sin(phase))
       guest.gaze(s*(.34-.27*raise)+.12*cos(.61*t),.105-.176*raise)
       guest.pose(t)
       // Moving the cup with the palm keeps it upright throughout the toast.
       const low=s>0?12:6
       bones[low].rotation.set(-.23,.19*s,-.087*s,'YXZ')
       bones[low+1].rotation.x=-1.14
       bones[id].rotation.set(-.436+.205*raise,.491*s,0,'YXZ')
       bones[id+1].rotation.set(-1.087-.983*raise,0,0)
       bones[id+2].rotation.set(-.08,0,0)
       hand.updateWorldMatrix(true,false)
       guest.root.worldToLocal(palm.set(0,-.071,.008).applyMatrix4(hand.matrixWorld))
       cup.position.copy(palm);cup.position.y+=.012
     })
   }
   for(const s of pair)for(const q of [.92,2.47]){
     const x=-3+s*q*cosA,z=2-s*q*sinA
     blocks.push([x-.267,x+.267,z-.277,z+.277])
   }
 }
 // A parasol follows the wrist rather than the root of the character.
 function pedestrians(){
   const woman=cityActor({T,era:3},{name:'持伞人',role:'lady',seed:4398,color:0xc24629,trim:0xf8d491,skirt:0xf2dfb3,detail:2})
   embank.add(woman.root)
   blocks.push([5.89,6.27,1.439,1.79])
   const p=group(woman.root,'纸伞'),b=batch()
   const rib=(a,u)=>[.687*u*cos(a),.941-.266*u**1.67,.687*u*sin(a)]
   b.branch([0,-.157,0],[0,1.024,0],.014,clay,.017,10)
   for(let j=0;j<26;j++){
     const a=tau*j/26
     b.cloth(3,4,(u,v)=>rib(a+tau*u/26,v),j%2?0xe57c34:0xf79248,(u,v)=>.71+.49*v)
     b.cord(seq(5,u=>rib(a,u)),.007,bark,.004,3)
     b.branch([0,.589,0],rib(a,.58),.0045,clay,.0035,3)
   }
   b.rings([[0,.943,0,.108],[0,.984,0,.021],[0,1.042,0,.011]],red)
   b.finish('伞骨与桐油纸',p)
   const bones=woman.mesh.skeleton.bones,corner=V()
   const man=cityActor({T,era:3},{name:'过桥人',role:'scholar',hat:'straw',color:0x426357,
     trim:0xc59f63,detail:1,seed:34142,roaming:true,pace:5.23})
   embank.add(man.root)
   animate.push(t=>{
     woman.root.position.set(6.089,profile(1.6),1.6)
     woman.root.rotation.y=-.83
     woman.gaze(-.46+.16*sin(t*.4),.041)
     woman.pose(t)
     bones[12].rotation.set(-.394,.093,.16,'YXZ')
     bones[13].rotation.x=-1.18
     bones[14].updateWorldMatrix(true,false)
     woman.root.worldToLocal(corner.set(0,-.071,.008).applyMatrix4(bones[14].matrixWorld))
     p.position.copy(corner)
     p.rotation.set(-.26+.057*sin(t*.83),.09,.13+.036*sin(t))
     const a=t*.103+1.397,z=-5+13*cos(a)
     man.root.position.set(7.67,profile(z),z)
     man.root.rotation.y=PI*ramp(-.117,.117,sin(a))
     man.gaze(-.42*sin(.44*t),.03,(profile(z+.13)-profile(z-.13))/.26)
     man.pose(t,ramp(0,.96,abs(sin(a))))
   })
 }
 // Pairs of forked tails draw a second curve across the tower reflection.
 // The lifted, shorter recovery stroke gives way to a long banked glide.
 function swallows(){
   for(let i=0;i<3;i++){
     const g=group(trees,'掠水燕'),b=batch(),wings=[]
     b.oval(0,0,0,.113,.038,.043,ink,7,-.04)
     b.oval(.041,-.018,0,.051,.024,.031,pale,6)
     b.branch([.091,.009,0],[.154,-.003,0],.014,bark,.003)
     for(const s of pair){
       const tail=[-.24,-.019,.067*s]
       b.plane([-.054,0,-.012*s],[-.035,0,.032*s],tail,tail,ink)
       const shoulder=group(g,'燕翼',.028,.004,.026*s),w=batch()
       w.cloth(5,5,(u,v)=>[.037-.123*u+.078*sin(u*PI)-v*.125*(1-u*u),.053*sin(u*PI),s*u*.282],ink)
       w.finish('翎毛',shoulder)
       wings.push({s,shoulder})
     }
     b.finish('玄衣',g)
     animate.push(t=>{
       const a=.573*t-.22*i+.62,u=16*sin(a),v=4.72*cos(a)
       const up=sin(a*2+.38*i)
       g.position.set(-19.8+.23*u-v,3.53+2.26*up+.25*i,-5.65+u*.62+.84*v+i*.88)
       g.rotation.set(.32*sin(a),atan2(-9.92*cos(a)+3.97*sin(a),3.68*cos(a)+4.72*sin(a)),.27*cos(2*a+.38*i),'YXZ')
       for(const {s,shoulder} of wings){
         const flap=sin(t*27.91+2.09*i)*ramp(-.45,.63,cos(2*a+.44*i))
         shoulder.rotation.x=-s*(.077+.92*flap)
         shoulder.rotation.y=-s*(.191-.17*flap)
       }
     })
   }
 }
 const yaw=.852,cosA=cos(yaw),sinA=sin(yaw)
 const hullWidth=x=>1.13-.98*(x/4.44)**4
 const deckY=x=>.392+.436*(x/4.44)**4
 function ground(x,z){
   if(abs(x-7)<=widthTop&&z>=first){
     if(z<=last)return profile(z)
     if(z<last+1.344)return .83-.198*(1+floor((z-last)/.448))
   }
   const u=(x+3)*cosA-(z-2)*sinA,v=(x+3)*sinA+(z-2)*cosA
   if(abs(u)<4.44&&abs(v)<hullWidth(u))return deckY(u)+boat.position.y
   const a=surface(x,z)
   if(a>0)return max(a,land.height(x+root.position.x,z+root.position.z))
   return null
 }
 function afloat(b){
   const point=([x,y,z])=>[-3+x*cosA+z*sinA,y,2-x*sinA+z*cosA]
   for(const s of pair){
     b.cloth(10,1,(u,v)=>point(chine(u,v,s)),bark)
     b.cloth(6,2,(u,v)=>point(awning(u,v,s)),0x23756d)
     for(const t of pair){
       const [x,,z]=point([s*2.04,0,t])
       b.box(x,1.37,z,.14,2.07,.14,red,yaw)
     }
   }
   b.cloth(10,1,(u,v)=>{
     const x=8.88*(u-.5)
     return point([x,deckY(x)+.21,hullWidth(x)*(2*v-1)])
   },0x875533)
 }
 function outline(){
   const b=batch()
   heights(b,false)
   pagoda(b,false)
   road(b,false,true)
   willowWash(b,true)
   afloat(b)
   b.finish('水中塔影',far)
 }
 function middle(){
   const r=batch()
   road(r,false)
   willowWash(r,false)
   afloat(r)
   for(const [cx,cz,rx,rz,count] of pools)for(let i=0;i<count;i++){
     const a=i*2.4+cx,k=sqrt(i/count),x=cx+k*rx*cos(a),z=cz+k*rz*sin(a)
     if(abs(x-7)<2.07)continue
     const h=.39+.28*sin(a*2.13),d=.45+.22*cos(a)
     const leaf=t=>[x+d*cos(t),h+.16*sin(t),z+d*sin(t)]
     r.plane(leaf(a),leaf(a+PI/2),leaf(a+PI),leaf(a-PI/2),i%2?0x478339:0x286549)
     if(i%11===3)r.oval(x-.19,h+.47,z+.21,.22,.26,.22,0xf2968f,4)
   }
   r.finish('柳色与舟影',coarse)
 }
 outline()
 let detailed=false,nearby=false
 const animate=[]
 function update(t,dt,near,camera,hush,ride,view){
   const d=camera?.position?.distanceTo(root.position)??(near?0:Infinity)
   far.visible=d>=179
   banks.visible=!far.visible
   coarse.visible=d<179&&d>=81
   trees.visible=d<81
   if(banks.visible&&!detailed){shoreline();detailed=true}
   if(coarse.visible&&!coarse.children.length)middle()
   if(!trees.visible)return
   if(!nearby){
     const paving=batch()
     road(paving,true);paving.finish('石拱与堤路',embank,sand).castShadow=true
     willowing()
     garden()
     barge();pedestrians();swallows()
     nearby=true
   }
   breeze.value=t
   boat.rotation.set(.013*sin(t*1.76),yaw,.009*cos(1.501*t),'YXZ')
   boat.position.y=.019*sin(t*1.77)
   for(const fn of animate)fn(t)
 }
 return {blocks,floor:ground,update}
}
