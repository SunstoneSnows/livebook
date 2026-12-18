// 敕勒川 · A wind front combs the valley first, then reaches the observer.
// Pressure, not a second animation clock, carries the wave into the grass
// and the near sound field. Coordinates are the same as the walking surface.
window.ShanMeadow=(()=>{
 'use strict'
 const {sin,cos,max,min,floor,hypot,PI}=Math
 const tau=PI*2
 // Keep this in step with the shader below. Irregular gaps between fronts
 // leave time for the stems to rise back in front of the grazing animals.
 function windAt(x,z,t){
   const a=.173*x-.073*z-t*.859+.44*sin(z*.213+x*.046+t*.61)+.33*sin(t*.387)
   const v=max(0,min(1,.56+.47*sin(a)+.14*sin(2.33*a+z*.074-t*.23)+.11*cos(t*1.4+x*.3)))
   return v*v*(3-2*v)
 }
 const windGLSL=`
 uniform float rangeTime;
 float pressure(vec2 p){
   float x=p.x,z=p.y,t=rangeTime;
   float a=.173*x-.073*z-t*.859+.44*sin(z*.213+x*.046+t*.61)+.33*sin(t*.387);
   return smoothstep(0.,1.,.56+.47*sin(a)+.14*sin(2.33*a+z*.074-t*.23)+.11*cos(t*1.4+x*.3));
 }
 `
 function make(T,scene,land){
   const root=new T.Group()
   root.name='阴山下 · 风过草海'
   scene.add(root)
   const {n,ramp}=land,time={value:0}
   let seed=622694
   const rnd=()=>(seed=seed*48271%2147483647)/2147483647
   const range=(a,b)=>a+(b-a)*rnd()
   // Interpolate the very triangles visible in the scene. The undulation
   // of the highlands is enough to lift small hooves clear of the slope
   // if a second, continuous survey is used to place them.
   const tiles=new Map()
   let wash
   for(const o of land.terrain.children){
     const g=o.geometry,{width,height,widthSegments:w}=g.parameters
     if(width!==200||height!==200)continue
     const p=g.attributes.position.array,x=p[0],z=p[2]
     if(z> -57||z+200< -213||x> -317||x+200< -607)continue
     tiles.set(Math.round(x/200)+32*Math.round(z/200),{p,w})
     // Only these few tiles carry the moving wash at long distances.
     if(!wash){
       const stone=o.material.onBeforeCompile
       wash=o.material.clone()
       wash.onBeforeCompile=shader=>{
         stone(shader)
         shader.uniforms.rangeTime=time
         shader.fragmentShader=windGLSL+shader.fragmentShader.replace('#include <alphamap_fragment>',`
           vec2 d=(ridgeP.xz+vec2(462.,135.))/vec2(145.,78.);
           float grass=1.-smoothstep(.39,1.,dot(d,d));
           if(grass>0.){
             float air=pressure(ridgeP.xz);
             float gleam=stain(ridgeP.xz*vec2(.57,2.2)+air*.51);
             float sunlit=.49+.23*air+.31*gleam;
             vec3 pigment=mix(vec3(.134,.265,.147),vec3(1.,.877,.55),air);
             vec3 sward=diffuseColor.rgb*sunlit+pigment*(.034+.124*air);
             // Stems darken the ground beneath them. A low eye sees
             // short pieces of shade between the windblown blades.
             float under=1.-smoothstep(3.,18.,distance(ridgeP,cameraPosition));
             float seed=stain(ridgeP.xz*vec2(28.,36.)+.48*gleam);
             sward*=mix(vec3(1.),vec3(.32,.421,.34)*(.62+.76*seed),under);
             diffuseColor.rgb=mix(diffuseColor.rgb,sward,grass);
           }
           #include <alphamap_fragment>`)
       }
     }
     o.material=wash
   }
   function soil(x,z){
     const i=floor(x/200),j=floor(z/200),tile=tiles.get(i+32*j)
     if(!tile)return land.height(x,z)
     const {p,w}=tile,u=(x/200-i)*w,v=(z/200-j)*w,a=u-floor(u),b=v-floor(v)
     const stride=3*(w+1),k=1+3*floor(u)+stride*floor(v)
     return a+b<1?p[k]*(1-a-b)+p[k+3]*a+p[k+stride]*b:
       p[k+stride+3]*(a+b-1)+p[k+3]*(1-b)+p[k+stride]*(1-a)
   }

   const spread={value:0},field={value:0}
   const stems=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
   stems.onBeforeCompile=shader=>{
     shader.uniforms.rangeTime=time
     shader.uniforms.detail=spread
     shader.uniforms.sward=field
     shader.vertexShader=windGLSL+`
       uniform float detail,sward;
       attribute vec4 tuft;
       attribute vec4 blade;
     `+shader.vertexShader.replace('#include <begin_vertex>',`
       float h=position.y,air=pressure(tuft.xz);
       float spin=blade.w+position.z;
       float tip=h*h;
       float inner=1.-smoothstep(5.,22.,length(tuft.xz+vec2(452.,132.)));
       float stroke=abs(tuft.w)*(tuft.w<0.?detail:sward*(1.-detail*inner));
       vec2 side=tuft.xz-cameraPosition.xz;
       float nearGrass=length(side);
       if(tuft.w>0.)stroke*=smoothstep(.35,2.96,nearGrass);
       float lean=.116+.78*air+.085*sin(tuft.z*.57+rangeTime*4.1+blade.w);
       float breadth=position.x*(1.+.3*air);
       vec2 spread=vec2(cos(spin),sin(spin))*breadth+vec2(-sin(spin),cos(spin))*(.028+.19*tip);
       float down=1.34*lean*h;
       vec2 sweep=vec2(.895,-.447)*lean*(.23*h+.56*tip);
       // At walking height the foreground bends away from the observer.
       // Do not press down the stalks under a high, surveying camera.
       float touch=(1.-smoothstep(.22,1.24,nearGrass))*(1.-smoothstep(2.,5.,abs(tuft.y-cameraPosition.y)));
       sweep+=side*(touch*tip*.5/max(.12,nearGrass));
       float arch=h*(1.-.38*down*down)*(1.-.58*touch*h);
       vec3 transformed=tuft.xyz+vec3(spread.x+sweep.x,arch,spread.y+sweep.y)*stroke;
       vColor.rgb*=blade.rgb*mix(.51,1.29,air)+vec3(.135,.127,.085)*tip*air;
     `)
     // Blades are thin enough for warm light to pass through their backs.
     shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal*=faceDirection;
     `)
   }
   function swathe(close,count){
     const geo=new T.InstancedBufferGeometry(),pos=[],idx=[],rgb=[],norm=[]
     function point(angle,h,x,v,gold){
       pos.push(x,h,angle);norm.push(-.18,1,.32)
       rgb.push(v,v*(gold?.81:1),v*(gold?.59:1))
       return pos.length/3-1
     }
     // A narrow triangular blade and a bowed stem carry the same wave.
     // Feather the uppermost nodes to catch the light on the seed heads.
     for(let j=0;j<(close?5:3);j++){
       const a=tau*j*.384,h=[.71,.84,1,.78,.93][j],w=close?.013:.065
       const k=point(a,0,-w,.23)
       point(a,0,w,.32)
       if(close){
         point(a,h*.52,-.66*w,.74);point(a,h*.52,.88*w,.76)
         point(a,h,0,1.56,j===2)
         idx.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
         if(j===2){
           point(a,.865,0,1.29,true)
           point(a,.97,-.011,1.93,true);point(a,.97,.011,2.19,true);point(a,1.08,0,2.67,true)
           idx.push(k+5,k+6,k+7,k+6,k+7,k+8)
         }
       }else{
         point(a,h,0,1.33,j===2)
         idx.push(k,k+1,k+2)
       }
     }
     const tuft=new Float32Array(count*4),blade=new Float32Array(count*4)
     for(let i=0;i<count;i++){
       let x,z
       if(close){
         const r=rnd()**.73,a=rnd()*tau
         x=-452+cos(a)*r*17;z=-132+sin(a)*r*13
       }else{
         const r=rnd()**.83,a=rnd()*tau
         x=-454+cos(a)*r*87;z=-132+sin(a)*r*45
       }
       const f=n(x/14+37,z/22),b=n(x/12,7+z/5),patch=.71*f+.46*b+.21*n(x/5,z/8)
       const dry=ramp(-.19,.7,patch),azure=ramp(.1,-.7,patch)
       const growth=(close?1:.86)*(.92+.17*sin(.43*x+.86*z)+.22*n(.54*x,.49*z)+.12*f)
       const lee=ramp(1,2.8,hypot(x+454,z+132))
       const plume=ramp(17,7,hypot(x+452,(z+132)*1.21)+1.87*b)
       const tall=range(.61,1.13)*growth*(.66+.37*lee)*(close?-plume:1)
       tuft.set([x,soil(x,z)-.057,z,tall],i*4)
       const v=range(.66,1.31)
       blade.set([v*(.136+.378*dry-.071*azure),v*(.296+.141*dry-.118*azure),v*(.107+.044*dry+.015*azure),rnd()*tau],i*4)
     }
     geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
     geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
     geo.setAttribute('tuft',new T.InstancedBufferAttribute(tuft,4))
     geo.setAttribute('blade',new T.InstancedBufferAttribute(blade,4))
     geo.setIndex(idx);geo.instanceCount=count
     geo.boundingSphere=new T.Sphere(new T.Vector3(-454,10,-132),close?20:91)
     const mesh=new T.Mesh(geo,stems)
     mesh.name=close?'穗芒':'远草'
     mesh.receiveShadow=true;root.add(mesh)
     return mesh
   }
   let grass,ears
   const herd=flock(T,root,soil,rnd,range)
   return {blocks:herd.blocks,update(t,view,camera){
     time.value=t
     const d=hypot(view.x+454,view.z+132)
     root.visible=d<112+view.span*1.16&&view.span<392
     if(!root.visible)return
     spread.value=ramp(46,12,view.span)*ramp(50,28,d)
     field.value=ramp(197,77,view.span)*ramp(138,82,d)
     if(!grass&&field.value>.001)grass=swathe(false,60000)
     if(!ears&&spread.value>.01)ears=swathe(true,28600)
     if(grass)grass.visible=field.value>.001
     if(ears)ears.visible=spread.value>.01
     herd.animate(t,camera.position)
   }}
 }
 // A grazer's centre of weight stays between four feet as it crops.
 // Neck, ears, jaw and tail pivot separately from the planted legs.
 function flock(T,root,soil,rnd,range){
   const material=new T.MeshLambertMaterial({vertexColors:true})
   material.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n localP=position;')
     shader.fragmentShader=`
       varying vec3 localP;
       float speck(vec2 p) {
         vec3 v=fract(vec3(p.xyx)*.1031);
         v+=dot(v,v.yzx+33.33);
         return fract((v.x+v.y)*v.z);
       }
       float fibre(vec2 p) {
         vec2 i=floor(p),f=fract(p);
         f=f*f*(3.-2.*f);
         return mix(mix(speck(i),speck(i+vec2(1.,0.)),f.x),mix(speck(i+vec2(0.,1.)),speck(i+1.),f.x),f.y);
       }
     `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 uvw=localP.xy+localP.z*vec2(.45,.79);
       float cream=smoothstep(.18,.53,diffuseColor.g);
       float ripple=fibre(uvw*15.);
       float grain=fibre(uvw*vec2(177.,63.)+ripple*2.5);
       float curl=fibre(uvw*(34.+ripple));
       float ochre=1.+(.27*(grain-.5)+.26*(ripple-.46));
       float fleece=.984+(.44*(grain-.5)+.68*(curl-.51)+.25*(ripple-.46));
       diffuseColor.rgb*=mix(ochre,fleece,cream);
     `)
   }
   const pos=[],rgb=[],indices=[],tint=new T.Color(),sides=[-1,1]
   function surface(points,ink,m=9){
     // Oval sections normal to a joint centreline. A continuous frame
     // avoids a twist where the raised horn turns back on itself.
     let previous
     for(let i=0;i<points.length;i++){
       const [x,y,z,h,w=h,color=ink]=points[i]
       const a=points[max(0,i-1)],b=points[min(points.length-1,i+1)]
       const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
       if(!previous)previous=Math.abs(d.z)>.97?new T.Vector3(1,0,0):new T.Vector3(-d.y,d.x,0).normalize()
       const v=d.clone().cross(previous).normalize()
       previous=v.clone().cross(d).normalize()
       tint.set(color)
       const start=pos.length/3
       for(let j=0;j<m;j++){
         const k=j*tau/m,u=h*cos(k),l=w*sin(k)
         const dy=previous.y*u+v.y*l
         pos.push(x+previous.x*u+v.x*l,y+dy,z+previous.z*u+v.z*l)
         const light=.94+.18*(dy/(h+.0001))+.05*sin(j*4.89+i)
         rgb.push(tint.r*light,tint.g*light,tint.b*light)
         if(i){
           const p=start+j,q=start+(j+1)%m
           indices.push(p-m,q-m,p,p,q-m,q)
         }
       }
     }
   }
   function oval(x,y,z,w,h,d,ink,m=7){
     const rings=[]
     for(let i=0;i<=5;i++){
       const a=i*Math.PI/5
       rings.push([x-w*cos(a),y,z,sin(a)*h,sin(a)*d])
     }
     surface(rings,ink,m)
   }
   function part(name,count){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
     g.setIndex(indices);g.computeVertexNormals()
     pos.length=rgb.length=indices.length=0
     const a=new T.InstancedMesh(g,material,count)
     a.castShadow=a.receiveShadow=true;a.name=name
     // All members stay inside this area, including the swishing tails.
     a.boundingSphere=new T.Sphere(new T.Vector3(-454,10,-132),80)
     root.add(a)
     return a
   }
   function model(cow,count){
     const dark=0x342524,jet=0x170f13,straw=0xe9c99c
     const coat=cow?0x955334:0xffedc8,neck=cow?0x6c3929:0xe1cba6
     const face=cow?0x86432b:0x664530,nose=cow?0x472b27:0x342520
     const belly=cow?0x693721:0xc6ac87
     const label=cow?'黄牛':'绵羊'
     const pivotX=cow?.515:.315,pivotY=cow?1.02:.608
     if(cow){
       surface([[-.945,1.12,0,0],[-.85,1.07,0,.241,.24],[-.703,.98,0,.393,.33],[-.34,.916,0,.41,.401],
         [.012,.929,0,.435,.405],[.35,.996,0,.419,.349],[.566,1.012,0,.375,.31],[.743,1.05,0,.233,.22],[.76,1.05,0,0]],coat,14)
       oval(.23,.646,0,.49,.137,.24,belly)
     }else{
       surface([[-.57,.617,0,0],[-.47,.58,0,.196,.199],[-.26,.555,0,.253,.257],
         [.03,.554,0,.284,.285],[.317,.589,0,.249,.214],[.478,.578,0,.164,.168],[.49,.6,0,0]],coat,11)
       // The wool breaks up at the shoulders, back and haunches.
       for(let i=0;i<19;i++){
         const a=i*2.4,x=.35*sin(.373*i),r=.174-.043*(x/.35)**2
         const y=.569+r*cos(a),z=r*sin(a)
         oval(x,y,z,.134,.118,.121,coat,5)
       }
     }
     for(const zsign of sides){
       const z=zsign*(cow?.179:.119)
       for(const front of sides){
         const x=(front===1?(cow?.476:.286):(cow?-.641:-.335))+(cow?.051:.037)*zsign
         const knee=front===1?x+.015:x-(cow?.124:.066)
         const h=cow?1:.61,r=cow?.091:.048
         const leg=cow?coat:face,hip=cow?.963:.543
         surface([[x,hip,z,.14*h,.126*h,coat],[x+.028,.731*h,z,.182*h,.16*h,coat],
          [x+.037,.553*h,z,r,r,leg],[knee,.39*h,z,.815*r,.84*r,leg],
          [x-.035,.146*h,z,r*.56,r*.61,belly],[x-.012,.059*h,z,r*.69,r*.72,dark]],leg,8)
         oval(x+.019,.041*h,z,.097*h,.064*h,.073*h,jet,7)
       }
     }
     const back=part(label+' · 立足',count)
     if(cow){
       surface([[-.172,.012,0,.2,.24],[.156,.074,0,.297,.244],[.392,.171,0,.206,.179],
         [.572,.251,0,.164,.149],[.63,.27,0,.095,.121]],neck,12)
       surface([[.13,-.035,0,.155,.065],[.202,-.203,0,.081,.033],[.56,.149,0,.051,.021]],belly,8)
       surface([[.485,.288,0,0],[.56,.291,0,.18,.18],[.705,.243,0,.198,.189],
         [.814,.147,0,.176,.15],[.957,.014,0,.114,.128],[1.03,-.047,0,.093,.128],
         [1.067,-.062,0,0]],face,13)
       oval(1.016,-.034,0,.098,.088,.14,nose,10)
       for(const k of sides){
         surface([[.598,.392,k*.116,.072],[.61,.434,k*.232,.068],
           [.63,.458,k*.336,.051],[.695,.498,k*.41,.036],[.756,.562,k*.446,.018,.018,dark],
           [.79,.637,k*.467,0,0,jet]],straw,9)
         oval(.781,.29,k*.163,.048,.032,.026,dark)
         oval(.794,.271,k*.17,.029,.026,.027,jet)
         oval(.799,.28,k*.193,.008,.007,.005,0xffedcd,5)
         oval(1.074,-.009,k*.092,.024,.019,.025,jet,6)
       }
     }else{
       surface([[-.106,0,0,.156,.133],[.104,.07,0,.167,.16],[.272,.164,0,.132,.112],[.342,.171,0,.084,.096]],coat,10)
       surface([[.211,.194,0,.045,.047],[.303,.18,0,.106,.108],[.398,.111,0,.099,.096],[.503,.022,0,.068,.053],[.565,-.015,0,0]],face,9)
       oval(.295,.239,0,.1,.081,.12,coat)
       oval(.524,.006,0,.044,.039,.056,nose)
       for(const k of sides)oval(.412,.16,k*.079,.019,.017,.022,jet,6)
     }
     const head=part(label+' · 低首',count)
     for(const k of sides){
       if(cow)surface([[.041,.011,k*.123,.042,.022],[-.014,-.016,k*.249,.062,.04],
          [-.041,.002,k*.322,.046,.034],[-.064,.02,k*.405,0]],neck,7)
       else surface([[.015,.009,k*.07,.024],[.014,.006,k*.159,.049,.032],[.011,-.028,k*.247,0]],face,6)
     }
     const ears=part(label+' · 侧耳',count)
     if(cow)oval(.938,-.082,0,.142,.063,.114,dark,10)
     else oval(.479,-.036,0,.07,.029,.053,dark,7)
     const jaw=part(label+' · 反刍',count)
     if(cow){
       surface([[0,0,0,.033],[-.125,-.13,0,.029],[-.182,-.43,0,.018],[-.197,-.75,0,.012]],neck,6)
       surface([[-.19,-.629,0,.035],[-.22,-.717,0,.047],[-.25,-.84,0,.032],[-.26,-.91,0,0]],dark,6)
     }else oval(-.013,-.117,0,.061,.121,.053,belly)
     const tail=part(label+' · 扫尾',count)
     return {cow,back,head,ears,jaw,tail,parts:[back,head,ears,jaw,tail],pivotX,pivotY}
   }
   const cattle=[],sheep=[],animals=[]
   function one(cow,x,z,yaw,size,v){
     const f={cow,x,z,yaw,size,y:soil(x,z),phase:rnd()*tau,
       tilt:Math.atan((soil(x+cos(yaw)*.6,z-sin(yaw)*.6)-soil(x-cos(yaw)*.6,z+sin(yaw)*.6))/1.2),
       phase2:rnd()*tau,v,cyc:range(.39,.774)}
     animals.push(f)
     ;(cow?cattle:sheep).push(f)
   }
   // Keep alternating bands of empty grass and animals. In the wind's
   // direction a broad arc of sheep is first hidden and then disclosed.
   one(true,-455.51,-131.24,.886,1.01,1.17)
   one(true,-461.23,-134.8,4.33,.92,.59)
   one(true,-459.84,-134.31,3.64,.58,1.15)
   one(false,-453.4,-132.93,-1.15,1.1,.92)
   one(false,-454.81,-134.22,-.85,.71,1.13)
   one(false,-457.66,-130.22,2.9,1.11,.81)
   for(const [cx,cz,w,h,count,cow] of [
     [-462,-137,7,4,17,false],[-475,-124,6,8,6,true],
     [-482,-144,9,4,22,false],[-502,-148,6,8,5,true],
     [-445,-113,9,3,14,false],[-432,-115,8,4,4,true],
     [-463,-153,9,4,4,true],[-508,-113,9,6,18,false]
   ]){
     const dir=rnd()*tau
     let left=count
     for(let j=0;j<count*15&&left;j++){
       const a=rnd()*tau,d=rnd()**.617,x=cx+d*w*cos(a),z=cz+d*h*sin(a)
       if(animals.some(f=>hypot(f.x-x,f.z-z)<f.size*(cow?2.5:1.34)))continue
       left--
       one(cow,x,z,dir+range(-1.4,1.4),range(.69,1.14),cow?range(.27,1.64):rnd()<.11?.19:range(.63,1.08))
     }
   }
   const body=new T.Object3D(),joint=new T.Object3D(),hinge=new T.Object3D()
   const neck=new T.Matrix4(),world=new T.Matrix4()
   function update(list,animal,t,eye){
     const {cow,pivotX,pivotY,back,head,ears,jaw,tail}=animal
     for(let i=0;i<list.length;i++){
       const f=list[i],{x,y,z,yaw,size,phase,tilt,phase2,cyc,v}=f
       if(!animal.painted){
         tint.setRGB(v,v*(.96+.065*sin(phase)),v*(.93+.11*cos(phase2)))
         for(const part of animal.parts)part.setColorAt(i,tint)
       }
       const breath=sin(2*t+phase)
       body.position.set(x,y,z)
       body.rotation.set(0,yaw,tilt,'YXZ')
       body.scale.set(size,size*(1+.006*breath),size*(1+.012*breath))
       body.updateMatrix()
       back.setMatrixAt(i,body.matrix)
       const rest=sin(phase+t*cyc)+.38*cos(phase2+t*.39)
       // A nearby animal lifts its head and turns towards a walker.
       // Recompute for each eye in a fold sharing the same scene.
       const dx=eye.x-x,dz=eye.z-z,dist=hypot(dx,dz,eye.y-y-1.62)
       const attention=landEase((4.4-dist)*.41)
       const bearing=(dx*sin(yaw)+dz*cos(yaw))/max(.35,dist)
       const lift=max(landEase((rest-.17)*1.86),.91*attention)
       const pitch=-.932+(cow?1.014:1.109)*lift+.047*sin(t*3.42+phase)
       joint.position.set(pivotX,pivotY,0)
       joint.rotation.set(0,.247*cos(t*.83+phase2)*(1.-.63*attention)-.69*bearing*attention,pitch,'YXZ');joint.updateMatrix()
       neck.multiplyMatrices(body.matrix,joint.matrix);head.setMatrixAt(i,neck)
       hinge.position.set(cow?.593:.316,cow?.306:.175,0)
       hinge.rotation.set(.09*sin(t*1.77+phase)+.37*max(0,sin(t*5.91+phase2))**14,0,0)
       hinge.updateMatrix()
       ears.setMatrixAt(i,world.multiplyMatrices(neck,hinge.matrix))
       hinge.position.set(0,.011*sin(t*6.8+phase),.006*cos(t*6.8+phase))
       hinge.rotation.set(0,0,0);hinge.updateMatrix()
       jaw.setMatrixAt(i,world.multiplyMatrices(neck,hinge.matrix))
       joint.position.set(cow?-.786:-.521,cow?1.242:.697,0)
       joint.rotation.set(.33*sin(phase+t*2.18)*(.59+.72*cos(t*.517+phase2)),0,0);joint.updateMatrix()
       tail.setMatrixAt(i,world.multiplyMatrices(body.matrix,joint.matrix))
     }
     animal.painted=true
     for(const part of animal.parts)part.instanceMatrix.needsUpdate=true
   }
   function landEase(x){x=min(1,max(0,x));return x*x*(3-2*x)}
   function blocks(x,z){
     if(Math.abs(x+454)>69||Math.abs(z+132)>33)return false
     for(const f of animals){
       const dx=x-f.x,dz=z-f.z
       if(dx*dx+dz*dz>4)continue
       const a=cos(f.yaw),b=sin(f.yaw)
       const u=(dx*a-dz*b)/(.18+f.size*(f.cow?1.08:.62))
       const v=(dx*b+dz*a)/(.18+f.size*(f.cow?.39:.26))
       if(u*u+v*v<1)return true
     }
     return false
   }
   const cows=model(true,cattle.length),ewes=model(false,sheep.length)
   return {blocks,animate(t,eye){update(cattle,cows,t,eye);update(sheep,ewes,t,eye)}}
 }
 make.windAt=windAt
 return make
})()
