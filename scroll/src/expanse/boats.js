// 浔阳江头 · an interpretation of the encounter in 琵琶行.
// Distances in metres. +X bows, Y up, +Z is the audience side.
;(() => {
  'use strict'
  const {PI,sin,cos,abs,max,min,sqrt,pow,exp}=Math,TAU=2*PI
  const pair=[-1,1],mix=(a,b,k)=>a+k*(b-a)
  const ink=0x211a20,lac=0x512021,elm=0x9c5e34,wood=0x5c3025,ochre=0xb26a36,
    gold=0xde9b46,brass=0xb87933,pearl=0xffdeb0,cord=0xba8c52,red=0xc32d1a,
    blue=0x17434b,teal=0x367473,ivory=0xead7ad,straw=0xd8a152
  const range=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
  const table=new WeakMap(),colours=new Map()
  function palette(T){
    if(!table.has(T)){
      const p={side:T.DoubleSide,vertexColors:true}
      table.set(T,{
        plain:new T.MeshLambertMaterial(p),
        timber:new T.MeshLambertMaterial({...p,map:timber(T)}),
        lit:new T.MeshBasicMaterial(p)
      })
    }
    return table.get(T)
  }
  function group(T,parent,name,x=0,y=0,z=0){
    const g=new T.Group()
    g.name=name;g.position.set(x,y,z);if(parent)parent.add(g)
    return g
  }
  // Saw marks, knots, sap streaks, and longitudinal grain. Calculate once
  // in timber space. UVs follow each spar and are locked to its moving frame.
  function timber(T){
    const n=512,d=new Uint8Array(n*n*4)
    let k=97319
    const r=()=> (k=k*48271%2147483647)/2147483647
    const fibres=Array.from({length:n},()=>r())
    const knots=[[119,121],[362,281],[89,411]]
    for(let x=0;x<n;x++){
      const u=TAU*x/n,sway=1.5*sin(u)+.65*cos(3*u)+.43*sin(7*u)
      const pulls=knots.map(([p,y])=>[y,1/(1+(x-p)**2/1608)])
      for(let y=0;y<n;y++){
        let v=y+sway+.81*sin(u+.082*y)+.21*sin(u*9+y*.028),ink=0
        for(const [a,b] of pulls){
          const dv=v-a,h=b/(1+dv*dv*.005)
          v+=dv*h*1.19
          if(h>.45)ink+=28*sin(h*26)+63*max(0,h-.67)*3
        }
        const t=v+16,f=t|0
        const rings=sin(v*1.65+sin(v*.37)+cos(.056*v))
        const pore=mix(fibres[f%512],fibres[(f+1)%512],t-f)
        const g=min(255,max(28,181+68*pore+17*rings+13*cos(v*.19)+31*(r()-.5)+6*sin(u*8)-ink))
        const j=4*(x+y*n)
        d[j]=g;d[j+1]=g*.985;d[j+2]=g*.953;d[j+3]=255
      }
    }
    const tex=new T.DataTexture(d,n,n)
    tex.wrapT=tex.wrapS=T.RepeatWrapping
    tex.generateMipmaps=true;tex.anisotropy=4;tex.magFilter=T.LinearFilter
    tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
    return tex
  }
  // Keep a single indexed surface per moving part. Pigmentation, marginal
  // shadows, chamfers and rubbed edges are part of the meshes.
  function form(T,style='plain',finish=0){
    const vec=(a,b,c)=>new T.Vector3(a,b,c),material=palette(T)[style]
    const grainMap=style==='timber'

    const pos=[],colors=[],idx=[],uv=[],fabric=finish?[]:null
    let grain=0,offset=0
    function pt(p,c,gain=1,u=0,v=0){
      if(fabric)fabric.push(finish,u,v)
      let a=colours.get(c)
      if(!a){a=new T.Color(c);colours.set(c,a)}
      const [x,y,z]=p
      if(grainMap){
        if(grain===1)uv.push(x*.34+offset,(y+z)*.845)
        else if(grain===2)uv.push(y*.41+offset,(x-z*.8)*1.24)
        else uv.push(z*.32+offset,(x+y)*.834)
        gain*=1.13
      }
      pos.push(...p);colors.push(a.r*gain,a.g*gain,a.b*gain)
    }
    function panel(a,b,c,d,h,s=1){
      const o=pos.length/3
      if(Array.isArray(s)){pt(a,h,s[0]);pt(b,h,s[1]);pt(c,h,s[2]);pt(d,h,s[3])}
      else {pt(a,h,s);pt(b,h,s);pt(c,h,s);pt(d,h,s)}
      idx.push(o,o+1,o+2,o+2,o+3,o)
    }
    function surface(n,m,f){
      let i=pos.length/3
      for(let j=0;j<=n;j++)for(let k=0;k<=m;k++,i++){
        f(j/n,k/m,j,k)
        if(j<n&&k<m)idx.push(i,i+m+1,i+1,i+1,i+m+1,i+m+2)
      }
    }
    // A squared tapered beam, or a rounded spar when facets >= 5.
    function beam(a,b,w,d,c,facet=4,wEnd=w,dEnd=d,gain=1){
      const old=grain
      const dx=max(w,abs(b[0]-a[0])),dy=abs(b[1]-a[1]),dz=max(d,abs(b[2]-a[2]))
      grain=dy>max(dx,dz)?2:dx>dz?1:0
      offset=((pos.length*137)%971)/971
      const N=vec(...b).sub(vec(...a)).normalize()
      const U=(abs(N.y)>.995?vec(0,0,1):vec(0,1,0)).cross(N).normalize()
      const V=N.clone().cross(U)
      const points=(base,x,y)=>Array.from({length:facet},(_,i)=>{
         const q=TAU*(i+(facet===4?.5:0))/facet,k=facet===4?.70710678:.5
         return vec(...base).addScaledVector(U,x*k*cos(q)).addScaledVector(V,y*k*sin(q)).toArray()
      })
      const p=points(a,w,d),q=points(b,wEnd,dEnd)
      for(let j=0;j<facet;j++){
        const k=(j+1)%facet
        panel(p[j],p[k],q[k],q[j],c,gain*(j===0?1.075:j===facet/2?.65:.93))
      }
      const off=pos.length/3
      for(const v of p)pt(v,c,.73*gain)
      for(const v of q)pt(v,c,.85*gain)
      for(let j=1;j<facet-1;j++)idx.push(off,off+j+1,off+j, off+facet,off+facet+j,off+facet+j+1)
      grain=old
    }
    const board=(x,y,z,w,h,d,c,s=1)=>beam([x,y-h/2,z],[x,y+h/2,z],w,d,c,4,w,d,s)
    const rod=(a,b,r,c,r2=r,n=7)=>beam(a,b,2*r,2*r,c,n,2*r2,2*r2)
    function lathe(x,y,z,rows,c,n=12){
      surface(rows.length-1,n,(_,t,i)=>{
        const [h,r,g=1,w=r]=rows[i]
        pt([x+r*cos(TAU*t),y+h,z+w*sin(TAU*t)],c,g)
      })
    }
    function thread(points,r,c,n=typeof r==='number'&&r<.0036?4:5){
      let u,v
      surface(points.length-1,n,(s,t,j,k)=>{
        if(!k){
          const A=vec(...points[min(j+1,points.length-1)]).sub(vec(...points[max(j-1,0)])).normalize()
          if(!u)u=(abs(A.y)>.94?vec(0,0,1):vec(0,1,0)).cross(A)
          u.addScaledVector(A,-u.dot(A)).normalize()
          v=A.clone().cross(u)
        }
        const rad=typeof r==='function'?r(s):Array.isArray(r)?r[j]:r
        pt(vec(...points[j]).addScaledVector(u,rad*cos(TAU*t)).addScaledVector(v,-rad*sin(TAU*t)).toArray(),c)
      })
    }
    function oval(x,y,z,w,h,d,c,n=10,gain=1){
      surface(max(4,n>>1),n,(s,t)=>{
        const a=(s-.5)*PI,b=TAU*t
        pt([x+w*cos(a)*cos(b),y+h*sin(a),z+d*cos(a)*sin(b)],c,gain*(.71+.34*s))
      })
    }
    function build(root,name){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      if(grainMap)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      if(fabric)geo.setAttribute('finish',new T.Float32BufferAttribute(fabric,3))
      geo.setIndex(idx);geo.computeVertexNormals()
      const m=new T.Mesh(geo,material)
      m.castShadow=m.receiveShadow=style!=='lit'
      m.name=name;root.add(m);return m
    }
    return {finish:k=>finish=k,count:()=>pos.length/3,points:pos,pt,panel,surface,beam,board,rod,lathe,oval,thread,build,grain:k=>grain=k}
  }

  // Raised, swept stems, fitted strakes and deck planks.
  function hull(B,L,W,H,close){
    const {panel,rod,board,thread,grain}=B
    const n=close?36:16
    const width=v=>W*.5*(1-.025*v*v-.73*v**4-.08*v**6)
    const rise=v=>H*(.65+.18*v)*v**6
    const sheer=(s,u,v,y=0)=>{
      const x=u*(.912+.088*v)
      return [L*.5*x,H*v+rise(u)*(.3+.7*v)+y,s*width(u)*(.64+.42*v-.06*v*v)]
    }
    for(const s of pair){
      grain(1)
      const rows=close?7:3
      for(let i=0;i<rows;i++){
        const lo=mix(-.43,1,i/rows),hi=mix(-.43,1,(i+1)/rows)
        for(let j=0;j<n;j++){
          const a=j*2/n-1,b=(j+1)*2/n-1
          const col=i===rows-1?lac:i%2?0x673928:0x70412a
          const v=.38+.67*i/rows
          panel(sheer(s,a,lo),sheer(s,b,lo),sheer(s,b,hi),sheer(s,a,hi),col,[v,v,v*.8,v*.8])
          if(close)panel(sheer(s,a,hi),sheer(s,b,hi),sheer(s,b,hi,-.008),sheer(s,a,hi,-.008),ink,.6)
        }
      }
      const rail=(k,y,r,c)=>thread(range(n+1,u=>sheer(s,2*u-1,k,y)),r,c,close?7:4)
      rail(.74,0,.029,brass);rail(1,0,close?.061:.04,lac)
      if(close){rail(.93,.005,.012,gold);rail(.23,0,.026,wood)}
      if(close)for(let j=2;j<n-1;j++){
        const u=j*2/n-1
        const [x,y,z]=sheer(s,u,.846)
        B.oval(x,y,z,.02,.021,.017,brass,6)
        if(j%2===0)rod([x,y+.1,z*.955],[x,y+.31,z*.966],.034,lac,.045)
      }
      rail(1,close?.19:.115,close?.045:.027,wood)
      if(close)rail(1,.223,.012,gold)
      else for(let i=1;i<n;i+=2)rod(sheer(s,i*2/n-1,1),sheer(s,i*2/n-1,1,.112),.02,wood,.024,4)
    }
    for(const u of pair){
      const a=sheer(-1,u,1),b=sheer(1,u,1)
      panel(a,b,sheer(1,u,-.45),sheer(-1,u,-.45),wood)
      rod(a,b,.054,lac);rod(sheer(-1,u,1,.185),sheer(1,u,1,.185),.045,lac)
      if(close)for(const s of pair){
        const [x,y,z]=sheer(s,u,1)
        rod([x,y,z],[x+u*.07,y+.34,z],.064,lac,.047)
        B.oval(x+u*.07,y+.34,z,.052,.074,.052,gold)
      }
    }
    const planks=close?17:4
    grain(1)
    for(let i=0;i<planks;i++){
      const point=(j,k)=>{
        const u=j*2/n-1,b=2*(i+k)/planks-1
        return [L*.5*u,H+rise(u)*.994-.016,width(u)*b]
      }
      for(let j=0;j<n;j++){
        const a=point(j,0),b=point(j+1,0)
        if(close)panel(a,b,point(j+1,.035),point(j,.035),ink)
        const g=(.75+.29*(i*17%11)/11)*(1-.45*(2*i/planks-1)**4)
        panel(point(j,close?.035:0),point(j+1,close?.035:0),point(j+1,1),point(j,1),0xad7044,g)
      }
    }
    return {width,rise}
  }

  function lantern(B,F,x,y,z,r){
    const {rod,lathe,thread}=B
    const rows=[[-1,.43,.56],[-.92,.67,.75],[-.72,.868,.97],[-.49,.96,1.13],
      [-.26,.995,1.32],[.07,1,1.42],[.36,.977,1.29],[.63,.91,1.04],[.9,.68,.74],[1,.44,.56]]
    // Intensify the flame at the belly. Silk ribs cast narrow bands of
    // colour as the lamp turns, without another light or alpha pass.
    const silk=(a,h,w,k=1)=>[x+r*w*k*cos(a),y+h*1.19*r,z+r*w*k*sin(a)]
    F.surface(rows.length-1,16,(u,v,i,j)=>{
      const [h,w,g]=rows[i]
      const hot=i>3&&i<7
      F.pt(silk(TAU*v,h,w),hot?0xffbd66:0xf7893f,g*(j%2===0?.88:1))
    })
    for(const k of pair){
      lathe(x,y+1.19*k*r,z,[[-.104*r,.5*r],[.085*r,.51*r],[.12*r,0]],wood)
      lathe(x,y+1.18*k*r,z,[[0,.52*r],[.045*r,.52*r]],gold)
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4
      thread(rows.map(([h,w])=>silk(a,h,w)),r*.014,brass,4)
      if(r>.15)for(const s of pair){
        const pattern=range(7,t=>{
          const w=sin(PI*t)
          return silk(a+t*PI/4,s*(.904-.124*w),.681+.142*w,1.007)
        })
        thread(pattern,r*.009,red,4)
      }
    }
    rod([x,y-r*1.24,z],[x,y-r*1.6,z],.055*r,gold)
    lathe(x,y-r*1.63,z,[[-.9*r,.13*r,.68],[-.27*r,.052*r],[0,.078*r]],red,9)
    lathe(x,y-r*1.68,z,[[-.031*r,.081*r],[.044*r,.077*r]],brass,9)
    B.oval(x,y-r*1.57,z,r*.14,r*.16,r*.14,gold,8)
  }

  function canopy(B,F,cx,y,w,d,h,rich){
    const {rod,thread,board,beam,panel}=B
    const X0=cx-w*.5,X1=cx+w*.5,R=d*.5
    const count=rich?5:4,m=rich?19:10
    const K=(x,u,r=1)=>[x,y+h*(.34+.66*r*sin(u*PI)),R*r*cos(u*PI)]
    for(let j=0;j<count;j++){
      const a=X0+w*j/count,b=X0+w*(j+1)/count
      B.surface(2,m,(s,u,i,k)=>{
        const shade=(.72+.3*sin(u*PI))*(k%2?.92:1)*(i===1?1:.87)
        B.pt(K(mix(a,b,s),u,1+.02*sin(PI*s)),rich?teal:0xb77839,shade)
      })
      if(rich)for(let k=2;k<m-1;k+=2)rod(K(a,k/m,1.02),K(b,k/m,1.02),.014,blue)
      for(const s of pair){
        const z=R*s,top=y+h*.34
        panel([a,y,z],[b,y,z],[b,top,z],[a,top,z],rich?lac:wood)
        if(rich){
          F.panel([a+.07,y+.12,z*1.002],[b-.07,y+.12,z*1.002],[b-.07,top-.09,z*1.002],[a+.07,top-.09,z*1.002],0xf88739,[.45,.6,.81,.69])
          for(let k=0;k<5;k++)board(mix(a+.07,b-.07,k/4),y+.13*h,z*1.01,.021,.24*h,.032,lac)
          board((a+b)/2,y+h*.16,z*1.012,b-a,.02,.035,lac)
        }
        board(a,(top+y)/2,z,.062,top-y,.076,wood)
      }
    }
    for(let j=0;j<=count;j++){
      const x=X0+w*j/count
      thread(range(m+1,u=>K(x,u,1.027)),j%count===0?.052:.029,rich?lac:wood,6)
      if(rich)thread(range(m+1,u=>K(x+.027,u,1.033)),.012,gold,5)
    }
    for(const s of pair){
      beam([X0,y+.34*h,s*R],[X1,y+.34*h,s*R],.1,.095,lac)
      beam([X0,y+.14,s*R],[X1,y+.14,s*R],.065,.08,wood)
      if(rich)rod([X0,y+.356*h,s*(R+.052)],[X1,y+.356*h,s*(R+.052)],.012,gold)
    }
  }

  // A painted silk cabin. Open at the bow, with the ladder-like mullions
  // and screens recessed underneath the swept roof.
  function pavilion(B,F){
    const {rod,thread,board,panel,surface,pt}=B
    const top=2.81,base=.714,a=-4.14,b=-2.804,d=1.103
    board((a+b)/2,base,-.01,b-a+.2,.145,2.44,wood)
    for(const s of pair){
      const z=s*d
      for(const x of [a,b,(a+b)*.5]){
        rod([x,base,z],[x,top,z],.067,lac,.061,10)
        B.lathe(x,base,z,[[0,.107],[.115,.104],[.14,.081],[.245,.073],[.26,.085],[.285,.067]],brass)
        for(const y of [top-.23,top-.164,base+.32])B.lathe(x,y,z,[[0,.069],[.014,.069]],gold)
      }
      for(let j=0;j<4;j++){
        const p=mix(a,b,j/4),q=mix(a,b,(j+1)/4),y=base+.49,h=top-.31
        board((p+q)/2,base+.234,z,q-p,.468,.089,lac)
        board((p+q)/2,base+.244,z,q-p-.084,.289,.103,0x773321)
        F.panel([p,y,z],[q,y,z],[q,h,z],[p,h,z],0xe28d43,[.176,.296,.448,.378])
        for(let k=0;k<4;k++)board(mix(p,q,k/4),.5*(y+h),z,k?.023:.063,h-y,k?.057:.09,lac)
        for(const k of [0,.15,.22,.78,.85,1])board((p+q)/2,mix(y,h,k),z,q-p,.025,.07,lac)
        for(const k of [0,1]){
          const u=k?h-.24:y+.24
          const loop=range(5,t=>[(p+q)/2+.147*cos(t*TAU),u+.137*sin(t*TAU),z+s*.042])
          thread(loop,.012,brass,5)
        }
      }
      board((a+b)*.5,top-.162,z,b-a+.34,.316,.204,wood)
      for(const y of [top-.064,top-.241,base+.47])board((a+b)*.5,y,z,b-a+.26,.038,.215,brass)
      for(const x of [a,b])board(x,top-.131,0,.15,.26,d*2+.19,lac)
      for(let j=0;j<6;j++)board(mix(a,b,j/5),top-.15,z,.11,.185,.234,lac)
    }
    board(a,1.786,0,.091,2.085,2.3,wood)
    board((a+b)*.5,top-.018,0,b-a,.039,2.55,0x7a4328)
    const roof=(u,v,k=0)=>[(a+b)/2+1.03*u,top+.354*(1-abs(v))**2+.214*u**6*(.22+.78*v**4)+k,v*1.503]
    surface(22,18,(t,w,i)=>pt(roof(2*t-1,2*w-1),0x183942,i%2?.96:.78))
    for(let i=0;i<=20;i++)thread(range(15,t=>roof(i/10-1,t*2-1)),.022,0x2e494a,4)
    for(const s of pair){
      for(const [k,r,c] of [[-.047,.064,lac],[.006,.018,brass]]){
        thread(range(21,u=>roof(2*u-1,s,k)),r,c)
        thread(range(25,v=>roof(s,2*v-1,k)),r,c)
      }
      const x=b+.312,z=s*1.312
      rod([x,top+.023,z],[x,2.41,z],.012,brass)
      lantern(B,F,x,2.203,z,.161)
      // Pleated doorway curtains, cinched back with cords.
      const drape=(t,u)=>{
        const f=.23+.44*t**4+.08*cos(2*PI*t)
        const bias=.5*sin(PI*t),x0=b+.082+.036*sin(30*u+.73*t)+.041*bias
        return [x0,base+.07+1.783*t+.083*sin(PI*u)*(1-t)**5,s*(1.092-f*u+.06*bias)]
      }
      surface(12,38,(t,u)=>pt(drape(t,u),0xba3923,.72+.253*sin(30*u+.73*t)+.165*t))
      for(const u of [.928,.975])thread(range(18,t=>drape(t,u)),.009,gold,5)
      for(const t of [.465,.482,.52])thread(range(24,u=>{const p=drape(t,u);p[0]+=.018;return p}),.015,brass)
    }
    thread(range(25,t=>roof(t*2-1,0,.047)),.058,lac)
  }

  // Two channels of the woven repeat describe the satin ground and the
  // raised threads. Keeping the pattern on the cloth UVs means it folds
  // with the sleeves, and mipmaps let it fade naturally in the wide view.
  const silkMaps=new WeakMap()
  function damask(T){
    if(silkMaps.has(T))return silkMaps.get(T)
    const n=128,pixels=new Uint8Array(n*n*4)
    const edge=(d,r)=>clamp01((r-abs(d))*n+.5)
    for(let i=0;i<n*n;i++){
      const x=(i%n+.5)/n-.5,y=(Math.floor(i/n)+.5)/n-.5
      const a=Math.atan2(y,x),r=sqrt(x*x+y*y),d=abs(x)+abs(y)
      const floret=.218+.038*cos(a*8)
      const petals=max(edge(r-floret,.019),edge(r-floret*.64,.011),edge(r-.049,.019))
      const buds=edge(r-.168*cos(4*a),.009)*(r<.183?1:0)
      const seams=max(edge(d-.444,.012),edge(d-.362,.005))
      const weft=.5+.24*cos(TAU*39*x)+.23*sin(TAU*(37*y+2*x))
      const gold=max(edge(r-.114,.009)*abs(sin(a*4)),edge(r,.026),edge(d-.74,.004)*.494)
      pixels.set([255*max(petals,buds,seams),255*gold,255*weft,255],i*4)
    }
    const map=new T.DataTexture(pixels,n,n)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.generateMipmaps=true;map.anisotropy=4
    map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
    map.needsUpdate=true;silkMaps.set(T,map)
    return map
  }

  // Controlled rim and bounced lantern light on the intimate parts of the
  // scene. Leave the wider river's light budget and shadow passes alone.
  const silk=4,polished=6,soundboard=7
  function chamberShader(T,shader,study,change){
    shader.uniforms.damaskMap={value:damask(T)}
    shader.uniforms.study={value:study}
    shader.uniforms.change=change
    shader.vertexShader='attribute vec3 finish;varying vec3 pigment; varying float course;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\npigment=finish;course=position.y;')
    const ink=`
      vec3 eye=normalize(vViewPosition);
      vec3 key=normalize(mat3(viewMatrix)*vec3(-.955,.41,.816));
      vec3 cool=normalize(mat3(viewMatrix)*vec3(.68,.46,-1.));
      float skimming=1.-max(dot(normal,eye),.0);
      float coolEdge=max(dot(normal,cool),0.);
      float litSide=max(dot(normal,key),0.);
      float gleam=max(dot(normal,normalize(key+eye)),0.);
      vec3 moon=vec3(.196,.339,.529);
      vec3 flame=vec3(.99,.713,.384);
      vec3 base=diffuseColor.rgb;
      float kind=pigment.x;
      if(study!=0.){
        float mask=course+change*1.27-1.12;
        if(mask*study<0.)discard;
        outgoingLight+=.32*flame*exp(-abs(mask)*113.);
      }
      if(kind>3.5 && kind<5.5){
        vec3 pattern=texture2D(damaskMap,pigment.yz).rgb;
        float silkGround=step(kind,4.5);
        float raised=pattern.r*silkGround;
        outgoingLight*=.96+.094*pattern.b+.29*raised;
        outgoingLight+=.057*pow(gleam,13.)*(.37+raised)*sqrt(base);
        outgoingLight+=flame*silkGround*(.109*pattern.g+.011*raised)*(.51+litSide);
        outgoingLight+=moon*(.096*coolEdge+.018*skimming*skimming);
      }else if(kind>5.5){
        outgoingLight+=.091*base+flame*.092*pow(gleam,37.);
        outgoingLight+=moon*.079*coolEdge*skimming;
        if(kind>6.5){
          vec2 p=pigment.yz;
          float u=(${nut}-p.y)/${length};
          float d=mix(${across(2,0)*2},${across(2,1)*2},u);
          float v=(p.x-.0052)/d+1.5;
          float w=d*abs(v-clamp(floor(v+.5),0.,3.));
          float wires=(1.-smoothstep(.0007,.0037,w))*smoothstep(.085,.098,p.y);
          outgoingLight*=1.-.313*wires;
          if(study>0.) {
            float n=-12.*log2(max(.135,1.-u));
            float fret=clamp(floor(n+.5),1.,31.);
            float gap=p.y-(${nut}-${length}*(1.-exp2(-fret/12.)));
            float within=1.-smoothstep(.201,.24,abs(p.x)/(.14+.29*u*u));
            float start=fret>=25.?0.:fret>=22.?-.019:-1.;
            within*=smoothstep(start-.002,start+.002,p.x);
            outgoingLight*=1.-within*(.31*exp(-abs(gap+.002)*420.)+.19*exp(-abs(gap+.003)*190.));
          }
        }
      }
    `
    shader.fragmentShader='varying vec3 pigment; varying float course;uniform sampler2D damaskMap;uniform float change; uniform float study;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',ink+'\n#include <opaque_fragment>')
  }


  const skin=0xf2bb90,hair=0x21171b
  function bloom(B,x,y,z,r,c){
    // Folded flower petals, pinched at the tip and cupped at the base.
    for(let i=0;i<6;i++){
      const a=TAU*(i+.096)/6
      B.surface(7,4,(u,t)=>{
        const v=t*2-1
        const petal=.42*pow(sin(PI*u),.52)
        const axis=.061+.993*u-.082*abs(v)*u-.074*exp(-13*v*v)*u
        const off=petal*v+.074*u
        const height=.12+.13*u+.23*petal*v*v+.096*sin(TAU*u+.26*i)
        B.pt([x+r*(axis*cos(a)-off*sin(a)),y+r*(axis*sin(a)+off*cos(a)),z+r*height],c,
          .67+.56*u+.18*v*v+.22*sin(PI*u))
      })
      B.oval(x+.317*r*cos(a),y+.317*r*sin(a),z+.249*r,.083*r,.088*r,.067*r,pearl,5)
    }
    B.oval(x,y,z+.22*r,.254*r,.254*r,.219*r,gold,10)
  }

  // The pegbox, wood, frets and strings share one instrument space. The
  // playable length runs from the nut to the bridge, in that order. Frets
  // use equal-tempered positions for the modern listening exercise only.
  const nut=.824,bridge=.093,length=nut-bridge
  const along=u=>nut-length*u
  const across=(i,u)=>(i-1.5)*mix(.0126,.021,u)
  const stringHeight=u=>mix(.0219,.0246,u)
  const clamp01=v=>min(1,max(0,v))
  const ease=t=>t*t*(3-2*t)
  const fret=n=>1-pow(2,-n/12)
  const gauges=[.00168,.00147,.00132,.00119]

  // Two distinct studies. Only the modern model participates in tuning.
  // For source notes and approximations see 浔阳·两把琵琶.md.
  const pillars=[.7165,.676,.638,.598].map(v=>1-v/.803)
  function body(T,neck,tang){
    const B=form(T,'timber',polished),{thread,board,rod,oval,surface,pt}=B
    const ebony=0x351c17,honey=0xe4ad6b,umber=0x702c16,shell=0xf8dfae,jade=0x67a991
    const profile=tang?[
      [0,.0005,.004],[.003,.042,.021],[.015,.088,.039],[.032,.12,.059],[.062,.146,.074],
      [.105,.161,.087],[.167,.165,.094],[.243,.163,.09],[.309,.149,.08],[.398,.124,.072],
      [.467,.103,.062],[.549,.073,.055],[.607,.049,.042],[.654,.041,.033],[.793,.032,.028],[.858,.031,.026]
    ]:[
      [0,.0005,.003],[.003,.036,.019],[.014,.078,.037],[.032,.112,.055],[.061,.137,.073],
      [.102,.154,.086],[.148,.162,.093],[.198,.158,.092],[.258,.138,.084],[.325,.108,.069],
      [.404,.077,.055],[.493,.053,.042],[.546,.043,.039],[.654,.032,.033],[.793,.027,.028],[.858,.026,.026]
    ]
    // Smoothly interpolate each section, including the curved heel.
    const section=t=>{
      const k=min(profile.length-2,Math.floor(t)),a=profile[k],b=profile[k+1],w=t-k
      const l=profile[max(0,k-1)],r=profile[min(profile.length-1,k+2)]
      return a.map((v,i)=>mix(v,b[i],ease(w))+.5*w*(1-w)*((1-w)*(b[i]-l[i])-w*(r[i]-v)))
    }
    // Add resolution around the pierced soundboard without spending it
    // on the long, almost straight parts of the neck.
    const ribs=range(46,t=>section(t*(profile.length-1)))
    for(let i=0;i<15;i++)ribs.push(section(6.28+i*.148))
    ribs.sort((a,b)=>a[0]-b[0])
    B.grain(2)
    surface(ribs.length-1,14,(t,w,i)=>{
      const [y,r,d]=ribs[i]
      pt([r*cos(w*PI),y,-d*sin(PI*w)],0x803822,.68+.14*sin(w*PI*12)+.16*abs(2*w-1))
    })
    for(const k of [.118,.283,.5,.717,.882]){
      thread(ribs.map(([y,r,d])=>[r*cos(k*PI),y,-d*sin(PI*k)]),.00127,k===.5?gold:0x602016)
    }
    // Crescent sound openings on the historical study only.
    for(const s of pair){
      const edge=(i,f=1,z=.0014)=>[ribs[i][1]*s*f,ribs[i][0],z]
      const gap=(i,k)=>{
        const u=clamp01((ribs[i][0]-.31)/.113)
        const arch=sin(PI*u)
        return ribs[i][1]*.734-arch*(.0225-.0109*k)
      }
      B.finish(soundboard)
      for(const outer of tang?[0,1]:[0])surface(ribs.length-1,outer?4:9,(t,w,i)=>{
        const [y,r]=ribs[i]
        const x=tang?(outer?mix(gap(i,1),r,w):w*gap(i,0)):r*w
        const g=1.21-.43*(x/r)**4-.17*t-.21*exp(-((y-.09)**2)/.00036)
        pt([s*x,y,.001],honey,g,s*x,y)
      })
      B.finish(polished)
      if(tang){
        const start=ribs.findIndex(([y])=>y>.31)-1,end=ribs.findIndex(([y])=>y>.423)
        for(const k of [0,1]){
          const edge=range(end-start+1,(_,j)=>[s*gap(start+j,k),ribs[start+j][0],.0014])
          surface(end-start,1,(t,w,i)=>pt([edge[i][0],edge[i][1],.0014-w*.012],umber,1-w*.89))
          thread(edge,t=>.00066+.00078*sin(PI*t),k?brass:ebony)
        }
        surface(end-start,1,(t,w,i)=>pt([s*gap(i+start,w),ribs[i+start][0],-.0106],ink,.36))
      }
      // Stained edge, gilt purfling and tiny mother-of-pearl lozenges.
      for(const [k,r,c,z] of [[1,.0051,ebony,.0011],[.972,.0013,brass,.0028],
        [.954,.0014,shell,.0026],[.931,.0015,umber,.0023]]){
        thread(ribs.map((_,i)=>edge(i,k,z)),r,c)
      }
      for(let j=0;j<19;j++){
        const [y,w]=section(3+j*.338),x=w*s*.884,r=.00183
        B.panel([x-r,y,.0019],[x,y+r*2,.0019],[x+r,y,.0019],[x,y-r*2,.0019],j%2===0?pearl:brass)
      }
    }
    if(tang){
      // Broad leather plectrum guard. The rosette and curling vines are
      // decorative inventions, kept away from the two open sound holes.
      const band=(u,v)=>[u*(.136+.013*sin(PI*v)),.125+.142*v+.004*cos(PI*u),.00165]
      surface(24,8,(t,u)=>pt(band(2*t-1,u),0x722c20,.81+.27*sin(u*PI)))
      for(const k of [0,.035,.965,1])thread(range(32,u=>band(u*2-1,k)),.00092,k===0||k===1?gold:brass)
      for(const s of pair){
        for(const k of [.971,1])thread(range(24,u=>band(k*s,u)),.00116,gold)
        for(const j of [1,-1]){
          const vine=u=>[s*(.047+.075*u),.196+j*(.047-.043*u+.012*sin(9*u)),.00265]
          thread(range(38,vine),t=>.00165*(1.12-.72*t),gold)
          for(let i=0;i<7;i++){
            const [x,y,z]=vine(i*.129+.11)
            thread(range(9,t=>[x+s*(.012*t-.006*sin(PI*t)),y+j*t*.013,z]),t=>.00328*sin(PI*t),i%2?jade:shell)
          }
        }
        for(const i of [0,1])bloom(B,s*(.076+.047*i),.196,.0025,i?.012:.015,i?shell:brass)
      }
      // The eight-lobed inlay sits just above the leather, clear of strings.
      for(const [r0,r1,c,z] of [[0,.031,0x8a321c,.0022],[.031,.033,pearl,.0018],[.033,.042,lac,.0021],
        [.042,.044,brass,.0019],[.046,.047,umber,.0018]]){
        surface(80,1,(t,u)=>{
          const a=t*TAU,r=mix(r0,r1,u)*(1+.126*cos(8*a))
          pt([r*cos(a),.196+r*sin(a),z],c,1+.17*sin(a*9))
        })
      }
      for(let j=0;j<8;j++){
        const a=TAU*j/8
        for(let k=0;k<2;k++)surface(9,2,(t,w)=>{
          const r=.009+.031*t+(.005-.015*t)*k
          const angle=a+(k?.35:0)+(w-.5)*.433*pow(sin(PI*t),.61)
          pt([r*cos(angle),.196+r*sin(angle),.0025-.0003*k],k?brass:(j%2===0?jade:shell),.59+.69*w)
        })
        oval(.049*cos(a),.196+.049*sin(a),.0025,.0021,.0021,.0016,gold,6)
      }
      bloom(B,0,.196,.0026,.0098,red)
    }
    // A bowed tie block, four holes and silk knots.
    board(0,.081,.009,.122,.022,.017,ebony)
    board(0,.09,.016,.109,.009,.011,umber)
    board(0,bridge,.021,.102,.004,.004,ivory)
    for(const s of pair){
      oval(s*.062,.08,.009,.011,.009,.009,ebony,10)
      oval(s*.061,.08,.017,.0034,.0034,.0025,gold)
    }
    const marks=[]
    for(let j=1;j<=(tang?4:31);j++){
      const u=tang?pillars[j-1]:fret(j),y=along(u),h=stringHeight(u)-.0043
      const xiang=tang||j<=6,w=tang?.032+u*.018:.027+u**1.98*.062
      const first=j<=21?0:j<=24?1:2
      // Crop the diagram to the documented range of each course.
      const left=first===0?-w:across(first-.5,u)
      const width=w-left
      marks.push({y,u,type:xiang?'相':'品',first})
      const t=xiang?.0141:min(.0057,.022*(y-bridge))
      const side=[[-t,.001],[-.27*t,.83*h],[0,h],[.3*t,.86*h],[t,.001]]
      const point=(x,k)=>[mix(left,w,(x+1)*.5),y+side[k][0],side[k][1]]
      surface(1,4,(a,b,i,k)=>{
        pt(point(2*a-1,k),xiang?0x4e241e:0xb8854b,1.31-.65*abs(2*b-1))
      })
      for(const s of pair){
        B.panel(point(s,0),point(s,1),point(s,3),point(s,4),wood)
        B.panel(point(s,1),point(s,2),point(s,3),point(s,3),brass)
      }
      board((left+w)*.5,y,h-.00066,width+.001,min(t*.65,.0032),.0024,xiang?shell:0xecc28d)
    }
    board(0,.829,.006,.06,.017,.022,ebony)
    board(0,nut,.018,.061,.007,.005,ivory)
    const peg=k=>tang?[.886+.001*k,-.048-.034*k]:[.876+.024*k,-.037-.019*k]
    const box=[[0,.846,-.012],[0,.87,-.024],...range(4,(_,i)=>[0,...peg(i)]),
      tang?[0,.912,-.185]:[0,.97,-.119]]
    thread(box,[.028,.031,.032,.033,.032,.031,.026],tang?lac:ebony,14)
    const end=box.at(-1)
    oval(0,end[1],end[2],.034,.029,.019,ebony,16)
    if(!tang)bloom(B,0,end[1],end[2]+.021,.028,ivory)
    for(let j=0;j<4;j++){
      const s=j<2?-1:1,k=[0,2,3,1][j],[h,z]=peg(k)
      rod([0,h,z],[s*.078,h,z],.007,wood,.013,10)
      rod([s*.043,h,z],[s*.088,h,z],.012,ink,.016,10)
      for(const a of [.046,.079,.084])rod([s*a,h,z],[s*(a+.002),h,z],a<.05?.013:.0168,a<.05?brass:gold,undefined,10)
      oval(s*.09,h,z,.004,.014,.014,gold)
      oval(s*.093,h,z,.002,.009,.009,jade)
      const a=across(j,0),b=across(j,1)
      thread([[a,nut,stringHeight(0)],[a,.854,.017],[s*.022,h,z]],gauges[j],ivory,6)
      thread([[b,bridge,stringHeight(1)],[b,.079,.021],[b,.075,.017]],gauges[j],ivory,6)
      oval(b,.078,.021,.0031,.0038,.0023,shell,7)
    }
    const m=B.build(neck,tang?'曲项 · 四柱与捍拨':'现代 · 六相二十五品')
    m.userData.columns=marks
    m.userData.study=tang?-1:1
    return m
  }

  // A single tube mesh carries all four strings. Their two ends, the
  // bridge knots and the picking targets use exactly the same dimensions.
  function fourStrings(T,neck,root){
    const B=form(T,'lit'),segments=72,sides=8,modes=6
    const centers=range(4,(_,j)=>[
      [across(j,0),nut,stringHeight(0)],[across(j,1),bridge,stringHeight(1)]
    ])
    const strings=centers.map(pair=>pair.map(p=>p.slice()))
    const states=centers.map((pair,j)=>{
      B.surface(segments,sides,(u,v)=>{
        const a=TAU*v
        B.pt([across(j,u)+gauges[j]*cos(a),along(u),stringHeight(u)+gauges[j]*sin(a)],
          [0xe6ae60,0xf9cd83,0xfbe3ac,0xffefd3][j],.126+.816*max(0,sin(a+.31))**4)
      })
      return {i:j,weight:new Float32Array(modes),changed:true,attack:-10,power:0,
        from:0,to:1,contact:null}
    })
    const mesh=B.build(neck,'四弦')
    // A folded view can compare both boards while playing. The historical
    // strings remain at rest in the other pane even on the very same frame.
    const still=mesh.clone()
    still.name='四弦 · 静观'
    still.geometry=mesh.geometry.clone()
    neck.add(still)
    const {position,color}=mesh.geometry.attributes
    position.setUsage(T.DynamicDrawUsage);color.setUsage(T.DynamicDrawUsage)
    const rest=position.array.slice(),shade=color.array.slice()
    const basis=new T.Matrix4(),point=new T.Vector3()
    let time=0,active=false
    function practice(on=true){
      if(!!on===active)return
      active=!!on
      damp()
    }
    function damp(index){
      for(const s of states)if(index==null||s.i===index){
        s.power=0;s.contact=null
        s.changed=true
      }
    }
    function press(index,u){
      const s=states[index]
      if(!s)return
      if(u!=null&&!Number.isFinite(u))return
      const point=u==null?null:min(.995,max(.005,u))
      if(s.contact===point)return
      s.contact=point;s.changed=true
      if(s.power>0)tune(s)
    }
    function pluck(index,intensity=1,position=.82){
      const s=states[index]
      if(!s||!Number.isFinite(position)||!Number.isFinite(intensity))return
      if(intensity<=0)return damp(index)
      excite(s,min(intensity,1.33),clamp01(position))
    }
    function excite(s,gain,pick){
      // Decompose the triangular initial deflection into low-order modes.
      // The visual time scale is deliberately slow enough to see the wave.
      s.attack=time;s.power=gain;s.pick=pick;s.changed=true
      tune(s)
    }
    function tune(s){
      const {contact:pivot,pick}=s
      if(pivot!=null&&abs(pivot-pick)<.0005)s.power=0
      s.from=pivot!=null&&pivot<pick?pivot:0
      s.to=pivot!=null&&pivot>pick?pivot:1
      const span=s.to-s.from
      s.frequency=min(11.6,[4.1,5.48,6.14,8.2][s.i]/span)
      const w=min(.97,max(.03,(pick-s.from)/span))
      for(let k=0;k<modes;k++){
        const a=PI*(k+1)
        s.weight[k]=2*sin(a*w)/(a*a*w*(1-w))
      }
    }
    const wave=new Float32Array(modes)
    function ring(s){
      const age=max(0,time-s.attack)
      const volume=s.power*exp(-age*3.49)
      const live=volume>.001
      s.changed=live
      if(!live)s.power=0
      if(live)for(let k=0;k<modes;k++){
        wave[k]=volume*s.weight[k]*cos(TAU*s.frequency*(k+1)*age)*exp(-age*k*.89)
      }
      // Move the nearest cross-section to the exact stopping point, so
      // the finger anchors a node even between samples of the curve.
      const pin=s.contact==null?-1:min(segments-1,max(1,Math.round(s.contact*segments)))
      for(let j=0;j<=segments;j++){
        const initial=j/segments,u=j===pin?s.contact:initial,r=(u-s.from)/(s.to-s.from)
        let sway=0
        if(live&&r>0&&r<1){
          // Recurrence of sin(n t) avoids six transcendental calls per ring.
          const c=2*cos(PI*r)
          let a=0,b=sin(PI*r)
          for(let k=0;k<modes;k++){
            sway+=b*wave[k];const next=c*b-a;a=b;b=next
          }
        }
        const pressed=s.contact==null?0:min(u/s.contact,(1-u)/(1-s.contact))
        const light=live&&r>0&&r<1?volume*(.56+.35*cos(21*(r-age*2.3)))+.48*abs(sway):0
        const shift=across(s.i,u)-across(s.i,initial)+.0066*sway
        const height=stringHeight(u)-stringHeight(initial)-.00316*pressed+.00153*sway
        const offset=((segments+1)*s.i+j)*(sides+1)*3
        for(let i=offset;i<offset+(sides+1)*3;i+=3){
          position.array[i]=rest[i]+shift
          position.array[i+1]=along(u)
          position.array[i+2]=rest[i+2]+height
          color.array[i]=shade[i]+1.38*light
          color.array[i+1]=shade[i+1]+.84*light
          color.array[i+2]=shade[i+2]+.27*light
        }
      }
    }
    function update(t,close,modern){
      time=t
      mesh.visible=modern;still.visible=close&&!modern
      let altered=false
      for(const s of states){
        if(s.changed){ring(s);altered=true}
      }
      if(altered)position.needsUpdate=color.needsUpdate=true
      basis.identity()
      for(let p=neck;p&&p!==root;p=p.parent){p.updateMatrix();basis.premultiply(p.matrix)}
      for(let j=0;j<4;j++)for(let k=0;k<2;k++){
        point.fromArray(centers[j][k]).applyMatrix4(basis).toArray(strings[j][k])
      }
    }
    return {update,active:()=>active,api:{strings,pluck,damp,press,practice}}
  }

  // A shadow on rippled silk, not a view of someone's hands. The outline
  // belongs to the gauze in the boat. Its creases move in world space.
  function screen(T,parent,B,change){
    const x=-1.91,z=-.058,h=1.607,y=.976,w=1.16
    const S=form(T,'lit',silk),{board,rod,oval}=B
    const umber=0x3e1816
    for(const i of pair){
      const a=x+w*.5*i
      board(a,y+h*.5-.13,z,.057,h+.283,.058,umber)
      board(a,.742,z,.088,.061,.462,wood)
      oval(a,y+h+.047,z,.042,.037,.042,brass)
      for(const v of [y-.061,y+.013,y+h-.03,y+h+.014])board(a,v,z,.063,.012,.061,gold)
      for(let j=0;j<8;j++)board(a-i*.046,y+.054+j*.205,z,.047,.011,.016,brass)
    }
    for(const v of [y,y+h]){
      board(x,v,z,w,.053,.055,wood)
      board(x,v+.008,z+.031,w,.009,.009,brass)
    }
    const fringe=(p,v,i)=>{
      const opening=.067+.13*Math.pow(v,3)+.112*(1-v)**5
      return [x+i*(.592-p*opening),y+h*v+.11*p*(1-p)*(1-v)**6,z+.045+.021*sin(18*p+v*2.65)-.021*cos(PI*v)]
    }
    for(const i of pair){
      B.surface(28,36,(v,p)=>B.pt(fringe(p,v,i),0x86311e,.686+.245*sin(18*p+v*2.65)+.13*sin(6*p)))
      for(const p of [.869,.972])B.thread(range(36,v=>fringe(p,v,i)),.00286,gold)
      for(const v of [.36,.376,.391]){
        const pt=p=>{const a=fringe(p,v,i);a[2]=z+.09;return a}
        B.thread(range(9,pt),.005,brass)
      }
      const a=x+i*.521
      B.thread([[a,y+.591,z+.081],[a,y+.535,z+.089],[a-.013*i,y+.435,z+.098]],.0025,brass)
      B.oval(a-.013*i,y+.435,z+.098,.012,.018,.012,gold)
      for(let j=0;j<12;j++)B.thread([[a-.013*i,y+.42,z+.098],[a-.013*i+.017*cos(j),y+.326+.008*sin(j),z+.098+.017*sin(j)]],[.0025,.0035],j%4?red:brass)
    }
    const height=58,width=84
    S.surface(height,width,(u,t)=>{
      const crease=.008*sin(39*t+u*1.65)+.003*sin(77*t-4*u)
      S.pt([x+(t-.5)*(w-.052),y+.018+u*(h-.036),z+crease],ivory,1,t,u)
    })
    const silkPanel=S.build(parent,'隔帘 · 听影')
    // Keep the light source and shadow in the same composition as the lute.
    const clock={value:0}
    const M=silkPanel.material=silkPanel.material.clone()
    M.onBeforeCompile=shader=>{
      shader.uniforms.damaskMap={value:damask(T)}
      shader.uniforms.windTime=clock
      shader.uniforms.focusAmount=change
      shader.vertexShader='attribute vec3 finish;varying vec2 panel;uniform float windTime;\n'+shader.vertexShader
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          panel=finish.yz;
          transformed.z+=.031*sin(3.141593*panel.x)*sin(3.141593*panel.y)*sin(2.5*panel.x+3.1*panel.y+windTime*1.41);
        `)
      shader.fragmentShader=`
        varying vec2 panel;
        uniform sampler2D damaskMap;
        uniform float windTime;
        uniform float focusAmount;
        float cap(vec2 p,vec2 a,vec2 b,float ra,float rb){
          vec2 r=b-a;
          float f=clamp(dot(p-a,r)/dot(r,r),0.,1.);
          return length(p-a-f*r)-mix(ra,rb,f);
        }
        float egg(vec2 p,vec2 center,vec2 radii){
          return (length((p-center)/radii)-1.)*min(radii.x,radii.y);
        }
        float lower(float a,float b,float w){
          float k=max(w-abs(a-b),0.)/w;
          return min(a,b)-k*k*w*.25;
        }
        mat2 spin(float t){
          return mat2(cos(t),-sin(t),sin(t),cos(t));
        }
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float s=windTime;
        float rise=.006*sin(s*1.48)+.003*sin(s*.76);
        vec2 p=(panel-vec2(.344,.555))*vec2(1.,1.42);
        vec2 q=spin(-.285+.036*sin(s*.73))*vec2(p.x-.082,p.y-.116-rise);
        float head=egg(q,vec2(-.018,.016),vec2(.119,.132));
        head=lower(head,egg(q,vec2(.054,-.067),vec2(.042,.056)),.026);
        head=lower(head,cap(q,vec2(.091,.023),vec2(.119,-.024),.015,.006),.004);
        head=lower(head,egg(q,vec2(.1,-.057),vec2(.007,.012)),.005);
        head=lower(head,egg(q,vec2(-.044,.088),vec2(.153,.131)),.007);
        head=lower(head,egg(q,vec2(-.127,-.012),vec2(.078,.078)),.005);
        vec2 bun=spin(.555)*q;
        head=lower(head,egg(bun,vec2(-.017,.272),vec2(.098,.117)),.024);
        head=min(head,cap(q,vec2(-.308,.223),vec2(.009,.12),.003,.01));
        head=min(head,egg(q,vec2(-.226,.194),vec2(.026,.017)));
        head=min(head,cap(q,vec2(-.232,.186),vec2(-.269,.097),.004,.002));
        head=min(head,egg(q,vec2(-.269,.091),vec2(.009,.015)));
        head=lower(head,cap(p,vec2(.004,-.038),vec2(.046,.112),.059,.061),.012);
        float cloak=egg(p,vec2(-.067,-.364+rise),vec2(.185,.331));
        cloak=lower(cloak,cap(p,vec2(-.093,-.381),vec2(-.085,-.109+rise),.148,.076),.021);
        cloak=lower(cloak,cap(p,vec2(-.083,-.17),vec2(.042,-.052+rise),.141,.033),.025);
        cloak=lower(cloak,cap(p,vec2(-.015,-.275),vec2(.176,-.329),.151,.085),.038);
        cloak=lower(cloak,egg(p,vec2(.045,-.729),vec2(.362,.346)),.048);
        float d=lower(head,cloak,.019);
        vec2 r=spin(.413+rise*.7)*vec2(p.x-.188,p.y+.287);
        float pear=cap(r,vec2(-.014,-.032),vec2(.437,.004),.139,.022);
        pear=lower(pear,egg(r,vec2(-.061,-.026),vec2(.132,.141)),.02);
        pear=min(pear,cap(r,vec2(.435,.005),vec2(.42,.099),.021,.015));
        pear=min(pear,cap(r,vec2(.381,.061),vec2(.456,.07),.014,.01));
        float arm=cap(p,vec2(.158,-.37),vec2(.355,-.222),.087,.025);
        arm=min(arm,cap(p,vec2(.31,-.215),vec2(.28,-.431),.056,.033));
        arm=lower(arm,egg(p,vec2(.389,-.196),vec2(.036,.054)),.012);
        arm=min(arm,cap(p,vec2(.375,-.203),vec2(.386,-.154),.017,.009));
        d=min(d,min(pear,arm));
        float edge=max(abs(panel.x-.5),abs(panel.y-.5));
        float fold=sin(39.*panel.x+1.65*panel.y)+.53*sin(77.*panel.x-4.*panel.y);
        float soft=.007+.033*smoothstep(.01,.73,abs(p.y))+.0007*fold;
        float shadow=1.-smoothstep(-soft,soft,d-.0008*fold);
        vec2 light=(panel-vec2(.47+.027*sin(4.*s),.576+rise))*vec2(1.,1.46);
        vec3 lamp=mix(vec3(.192,.047,.022),vec3(1.35,.731,.227),exp(-4.39*dot(light,light)));
        lamp*=1.+.063*fold+.014*sin(6.42*s);
        vec3 weave=texture2D(damaskMap,panel*vec2(9.,13.)).rgb;
        outgoingLight=mix(lamp,vec3(.082,.026,.023)+.047*lamp,shadow*.97);
        outgoingLight*=.9+.085*weave.b+.072*weave.r;
        outgoingLight+=.012*weave.g;
        outgoingLight*=1.-.66*smoothstep(.426,.509,edge);
        outgoingLight*=.15+.85*smoothstep(.0,.39,panel.y);
        outgoingLight*=1.-.74*focusAmount;
        float trim=max(step(edge,.473)*step(.469,edge),step(edge,.462)*step(.458,edge));
        outgoingLight+=trim*vec3(.149,.068,.018);
        outgoingLight+=vec3(.151,.075,.016)*weave.r*smoothstep(.447,.479,edge);
        #include <opaque_fragment>`)
    }
    return {clock,silkPanel}
  }

  // Both studies rest in the same saddle, including during the dissolve.
  // Fit its upper edge to supporting lines below BOTH bowls in stand space.
  // Do this once on construction, never move the strings to fit the furniture.
  function cradle(T,frame,C,instrument,studies){
    instrument.updateMatrix()
    const p=new T.Vector3()
    const tangents=[-.72,-.60,-.46,-.32,-.19,-.07,.06,.195,.32,.47,.64,.78]
      .map(m=>({m,b:Infinity}))
    for(const body of studies){
      const a=body.geometry.attributes.position
      for(let i=0;i<a.count;i++){
        p.fromBufferAttribute(a,i).applyMatrix4(instrument.matrix)
        if(p.y>.85)continue
        for(const line of tangents)line.b=min(line.b,p.y-line.m*p.x)
      }
    }
    const top=x=>tangents.reduce((h,{m,b})=>max(h,m*x+b),0)-.0001
    // Include every change of slope. A chord across a corner would cut
    // back into the soundboard even with both endpoints below it.
    const xs=range(49,u=>-.148-.129*cos(PI*u))
    for(let i=1;i<tangents.length;i++){
      const a=tangents[i-1],b=tangents[i],x=(a.b-b.b)/(b.m-a.m)
      if(x>xs[0]&&x<-.019)xs.push(x)
    }
    xs.sort((a,b)=>a-b)
    const z=.394,base=.466,velvet=0x93241a
    frame.lathe(-.148,.45,z,[[0,0],[0,.154,.52,.103],[.005,.161,1,.109],
      [.013,.16,1,.108],[.016,.154,1,.102],[.016,0]],lac,56)
    frame.thread(range(81,t=>[-.148+.161*cos(t*TAU),.458,z+.109*sin(t*TAU)]),.0017,brass)
    // Flat seat across the contact strip, turned edges and a bound seam.
    const edge=x=>sqrt(max(0,1-((x+.148)/.129)**2))
    const rim=x=>.088*edge(x)
    const crown=x=>top(x)-.022*(1-edge(x))**6
    const seam=(x,s)=>[x,mix(base,crown(x),.44),z+s*rim(x)]
    const cross=[[-1,.44],[-.95,.17],[-.78,0],[.78,0],[.95,.17],[1,.44],
      [.98,.76],[.89,.93],[.69,1],[.42,1],[.17,1],[0,1],[-.32,1],[-.69,1],[-.89,.93],[-.98,.76],[-1,.44]]
    const section=(x,j)=>{
      const [w,v]=cross[j]
      return [x,mix(base,crown(x),v),z+w*rim(x)]
    }
    C.surface(xs.length-1,cross.length-1,(u,v,i,j)=>{
      const x=xs[i],q=section(x,j)
      const shade=exp(-(((q[2]-.39)/.055)**2)) * cross[j][1]
      C.pt(q,velvet,1.04-.81*shade,(x+.28)*26,v*5)
    })
    C.thread(xs.map(x=>seam(x,1)).concat(xs.slice(0,-1).reverse().map(x=>seam(x,-1))),.0017,gold)
    // One padded button under the neck. The old transverse spar ran
    // through the round back. Keep the shaft well behind the deepest rib.
    const button=p.set(0,.713,-.067).applyMatrix4(instrument.matrix).toArray()
    frame.beam([-.08,.457,.205],[-.134,.457,.362],.066,.014,lac)
    frame.lathe(-.08,.45,.194,[[0,0],[0,.084,.68,.063],[.009,.084,1,.063],
      [.015,.074,1,.056],[.015,0]],lac,28)
    frame.thread(range(49,t=>[-.08+.084*cos(t*TAU),.457,.194+.063*sin(t*TAU)]),.0013,brass)
    frame.thread([[-.08,.464,.194],[.115,1.035,.202],[.148,1.10,.219],button],
      [.026,.015,.017,.013],wood,14)
    // A shallow domed pad normal to the back seam of the neck.
    const rings=[[0,-.009],[.025,-.009],[.033,0],[.033,.006],[.031,.01],
      [.032,.016],[.028,.024],[.019,.031],[.009,.034],[0,.03492]]
    C.surface(rings.length-1,32,(_,u,i)=>{
      const [r,h]=rings[i],y=r*sin(TAU*u)
      p.set(r*cos(TAU*u),.713+y-.033*h,-.067+h+.033*y).applyMatrix4(instrument.matrix)
      C.pt(p.toArray(),i===3?brass:i<4?lac:velvet)
    })
  }

  function listening(T,parent,root){
    const stage=group(T,parent,'舷边 · 琴架',-1.35,.72,.64)
    const rail=group(T,stage,'弦上')
    const instrument=group(T,rail,'琵琶 · 四弦',-.237,.539,.399)
    instrument.userData.access='playPipa'
    instrument.rotation.set(-.144,-.033,-.586)
    const historic=body(T,instrument,true)
    const modern=body(T,instrument,false)
    const wires=fourStrings(T,instrument,root)
    const support=form(T,'timber')
    const change={value:0}
    const {clock,silkPanel}=screen(T,parent,support,change)
    rail.attach(silkPanel)
    support.build(parent,'帷架')
    const frame=form(T,'timber'),C=form(T,'plain',silk)
    frame.board(-.109,.429,.298,.803,.039,.526,lac)
    frame.board(-.109,.417,.298,.808,.009,.531,brass)
    frame.board(-.109,.382,.298,.724,.061,.453,wood)
    for(const i of pair){
      for(const j of pair){
        const a=-.109+i*.326,z=.298+.196*j
        frame.rod([a,.006,z],[a,.404,z],.031,wood,.038,10)
        frame.rod([a,.307,z],[a,.319,z],.042,brass,.042,10)
      }
    }
    cradle(T,frame,C,instrument,[historic,modern])
    frame.build(stage,'漆案与锦托')
    C.build(stage,'琴底与颈托')
    const cloth=form(T,'plain',silk)
    const hem=(u,v)=>{
      const a=sin(41*u+v*1.5)+.51*sin(72*u-v*2.5)
      const drop=max(0,(v-.7)/.3)
      return [-.118+.335*(2*u-1),.45-.207*drop**1.4,
        .058+.727*min(v,.7)+.024*sin(PI*drop*.5)+.004*a*drop]
    }
    cloth.surface(88,40,(u,v)=>{
      const q=hem(u,v)
      const r2=((q[0]+.148)/.174)**2+((q[2]-.394)/.118)**2
      const shade=exp(-r2*r2)
      cloth.pt(q,0x245455,.893+.11*sin(41*u+v*1.5)-.69*shade,u*9,v*8)
    })
    for(const k of [.018,.032,.968,.982])cloth.thread(range(41,v=>hem(k,v)),.0013,gold)
    for(const k of [.96,.978])cloth.thread(range(66,u=>hem(u,k)),.0023,brass)
    cloth.build(stage,'织金锦')
    function update(t,close,view){
      clock.value=t
      const k=view?(view.hand==='pipa'?clamp01(view.contact||0):0):+wires.active()
      change.value=ease(clamp01((k-.088)/.704))
      historic.visible=change.value<1
      modern.visible=change.value>0
      wires.update(t,close,modern.visible)
    }
    return {instrument,change,update,...wires.api}
  }


  function furnishings(B,x,y,z){
    const {lathe,rod,board}=B
    board(x,y+.285,z,.741,.046,.486,wood)
    board(x,y+.275,z,.744,.009,.489,brass)
    board(x,y+.315,z,.677,.016,.431,lac)
    for(const i of pair)for(const j of pair)rod([x+i*.29,y,z+j*.17],[x+i*.264,y+.266,z+j*.15],.018,wood,.022)
    const porcelain=0x89b8a5
    lathe(x+.172,y+.324,z-.084,[[0,.045],[.009,.053],[.02,.05],[.084,.086],[.153,.09],[.192,.077],[.228,.039],[.283,.026],[.309,.049],[.316,.043],[.304,.033],[.283,0,.22]],porcelain,20)
    const stem=(dx,h)=>[x+.172+dx,y+.324+h,z-.084]
    B.thread([stem(.035,.232),stem(.084,.245),stem(.118,.217),stem(.125,.163),stem(.091,.112),stem(.069,.121)],
      [.013,.011,.012,.011,.014,.016],porcelain,8)
    B.thread([stem(-.049,.139),stem(-.097,.17),stem(-.122,.218),stem(-.148,.243),stem(-.163,.244)],
      [.036,.031,.022,.014,.016],porcelain,9)
    B.oval(...stem(-.163,.244),.002,.011,.01,0x273632,8)
    for(const s of pair){
      const a=x+s*.117-.087,b=z+.078
      lathe(a,y+.326,b,[[0,.029],[.005,.031],[.012,.021],[.018,.021],[.033,.051],[.056,.066],[.062,.066],[.061,.059],[.044,.048],[.031,.019]],ivory,18)
      lathe(a,y+.326,b,[[.047,0,.61],[.047,.048,.94],[.048,.053,1.14]],0x8c4819,16)
      lathe(a,y+.326,b,[[.058,.0664],[.06,.0664]],brass,18)
    }
    for(let i=0;i<3;i++)rod([x-.219,y+.347+i*.004,z-.177],[x-.208,y+.334+i*.004,z-.012],.004,brass)
  }

  function coil(B,x,y,z){
    B.thread(range(106,t=>[x+(.08+.165*t)*sin(44*t),y+.021+.003*sin(20*t),z+(.08+.165*t)*cos(44*t)]),.012,cord,5)
  }
  function stool(B,x,y,z){
    B.board(x,y+.406,z,.436,.055,.424,wood)
    B.board(x,y+.431,z,.46,.043,.43,0x87311f)
    for(const u of pair)for(const k of pair)B.rod([x+u*.178,y,z+k*.168],[x+u*.144,y+.4,z+k*.146],.023,wood)
  }
  function lampLight(T,parent,x,y,z,c,intensity){
    const light=new T.PointLight(c,intensity,4.8,2)
    light.position.set(x,y,z);parent.add(light)
    return light
  }

  // Small, local lamp pools stay attached to the rocking deck. Bake the
  // warm component into a vertex channel, independent of the moon light.
  function amber(T,ship,lights,change){
    const shared=new Map(),portrait=new Map()
    ship.updateWorldMatrix(true,false);ship.updateMatrixWorld(true)
    const inverse=ship.matrixWorld.clone().invert()
    const p=new T.Vector3(),v=new T.Vector3(),n=new T.Vector3()
    ship.traverse(m=>{
      if(!m.isMesh||!m.material.isMeshLambertMaterial)return
      const {position,normal}=m.geometry.attributes,levels=new Float32Array(position.count)
      const mat=new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld)
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i)
        if(m.isSkinnedMesh)m.applyBoneTransform(i,p)
        p.applyMatrix4(mat);n.fromBufferAttribute(normal,i).transformDirection(mat)
        for(const [x,y,z,power] of lights){
          v.set(x,y,z).sub(p)
          const r=v.lengthSq()
          levels[i]+=power*(.18+.82*abs(n.dot(v.normalize())))/(.69+r+r*r*.08)
        }
      }
      m.geometry.setAttribute('oilLight',new T.BufferAttribute(levels,1))
      const drawn=!!m.geometry.attributes.finish
      const study=m.userData.study||0
      const cache=drawn?portrait:shared
      const index=study||(m.isSkinnedMesh?'robes':m.material)
      if(!cache.has(index)){
        const warm=m.material.clone()
        warm.onBeforeCompile=shader=>{
          shader.vertexShader='attribute float oilLight; varying float lamp;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlamp=oilLight;')
          shader.fragmentShader='varying float lamp;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=lamp*vec3(1.,.514,.215)*diffuseColor.rgb;\n#include <opaque_fragment>')
        }
        if(m.isSkinnedMesh){
          const baked=warm.onBeforeCompile
          warm.onBeforeCompile=shader=>{
            baked(shader)
            shader.vertexShader='varying vec3 woven;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n woven=position;')
            shader.fragmentShader='varying vec3 woven;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
              float collar=smoothstep(.87,1.12,woven.y)*(1.-smoothstep(1.27,1.422,woven.y));
              float fold=cos(106.*woven.x+13.*woven.y+1.36*sin(31.*woven.x+11.*woven.z));
              float side=smoothstep(.037,.17,abs(woven.x));
              float edge=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
              outgoingLight*=.83+.166*fold*collar+.067*side*sin(152.*woven.x+13.*woven.y);
              outgoingLight+=edge*(vec3(.126,.064,.024)+.041*collar);
              #include <opaque_fragment>`)
          }
        }
        if(drawn){
          const baked=warm.onBeforeCompile
          warm.onBeforeCompile=shader=>{baked(shader);chamberShader(T,shader,study,change)}
        }
        cache.set(index,warm)
      }
      m.material=cache.get(index)
    })
  }

  // When both boats are brush marks on the scroll, keep the same hulls,
  // roof curves, light sources and people. Do not draw thousands of tiny
  // fittings or run the crew skeletons at that distance.
  function silhouette(T,parent,stage){
    const far=group(T,parent,'江上远影'),B=form(T,'timber'),F=form(T,'lit')
    const {board,rod,panel,lathe,oval}=B
    function lamp(x,y,z,r){
      rod([x,y-r,z],[x,y+r*2.4,z],.011,brass,.011,4)
      F.oval(x,y,z,r,r*1.25,r,0xff9940,8)
    }
    function person(x,y,z,c,seated=false){
      const h=seated?1.04:1.44
      lathe(x,y,z,[[0,seated?.299:.158],[h*.55,.172],[h-.115,.213],[h,.092]],c,7)
      oval(x,y+h+.105,z,.106,.137,.104,skin,7)
      oval(x,y+h+.191,z,.117,.084,.116,hair,6)
    }
    if(stage){
      hull(B,11.6,3.64,.72,false)
      const x=-3.472,top=2.81
      board(x,1.751,0,1.326,2.088,2.167,wood)
      B.surface(8,8,(t,w)=>{
        const u=2*t-1,v=2*w-1
        B.pt([x+1.03*u,top+.354*(1-abs(v))**2+.214*u**6*(.22+.78*v**4),v*1.503],0x204046)
      })
      for(const s of pair){
        const z=s*1.097
        F.panel([-4.103,1.23,z],[-2.844,1.23,z],[-2.844,2.456,z],[-4.103,2.456,z],0xce793d)
        for(let i=0;i<=5;i++)board(-4.113+.257*i,1.945,z,.052,1.48,.066,lac)
        board(-2.732,1.606,z*.83,.097,1.726,.361,red)
        lamp(-2.492,2.203,s*1.312,.161)
        lamp(4.404,1.87,s*.922,.13)
        rod([4.023,.75,s*.922],[4.023,2.127,s*.922],.043,lac,.035,4)
      }
      lamp(-.42,1.251,1.48,.121)
      board(-1.86,1.618,-.026,1.11,1.67,.087,0xb5683f)
      board(-1.484,.961,.95,.682,.435,.468,lac)
      rod([-1.603,1.306,1.06],[-1.032,1.951,1.037],.114,elm,.03,6)
      oval(-1.47,1.389,1.061,.167,.194,.067,0xe2aa62,7)
    }else{
      hull(B,10.75,3.2,.728,false)
      canopy(B,F,-1.82,.73,3.66,2.403,1.735,false)
      for(const s of pair){
        const z=s*1.117
        rod([.066,.712,z],[.066,2.196,z],.043,wood,.03,4)
        lamp(.365,1.912,z,.139)
        panel([-3.65,1.052,z],[.02,1.052,z],[.02,1.791,z],[-3.65,1.791,z],elm)
      }
      lamp(2.32,1.292,-1.318,.109)
      person(3.05,.736,-.53,0x266376,true)
      person(1.29,.709,-.41,0x885132,true)
      person(-3.982,.776,-.113,0x4c6364)
    }
    B.build(far,'舟影')
    F.build(far,'江灯')
    return far
  }


  function XunBoat(T,root){
    const a=group(T,root,'浔阳 · 画舫',1.35,0,-3.3),b=group(T,root,'浔阳 · 客舟',-2.52,0,3.56)
    const lead=group(T,a,'朱栏'),guest=group(T,b,'湘帘')
    const B=form(T,'timber'),F=form(T,'lit')
    hull(B,11.6,3.64,.72,true)
    pavilion(B,F)
    furnishings(B,-.571,.723,.877)
    coil(B,3.486,.736,-.73)
    for(const s of pair){
      B.rod([4.023,.75,s*.922],[4.023,2.127,s*.922],.04,lac,.027)
      B.rod([4.023,2.12,s*.922],[4.493,2.214,s*.922],.022,brass)
      B.rod([4.404,2.193,s*.922],[4.404,2.02,s*.922],.008,cord)
      lantern(B,F,4.404,1.87,s*.922,.13)
    }
    const lampX=-.42
    B.rod([lampX,.7,1.48],[lampX,1.103,1.48],.035,wood)
    B.board(lampX,1.081,1.48,.302,.044,.298,lac)
    lantern(B,F,lampX,1.251,1.48,.121)
    B.build(lead,'朱栏 · 锦幕');F.build(lead,'灯影')
    const key=lampLight(T,a,-2.48,2.16,1.338,0xffb36a,2.9)
    const fill=lampLight(T,a,lampX,1.271,1.435,0xff9035,1.51)
    const {change,...solo}=listening(T,lead,root)

    const C=form(T,'timber'),G=form(T,'lit')
    hull(C,10.75,3.2,.728,true)
    canopy(C,G,-1.82,.73,3.66,2.403,1.735,true)
    for(const z of [-1.117,1.117]){
      C.rod([.066,.712,z],[.066,2.196,z],.043,wood,.03)
      C.rod([.066,2.18,z],[.432,2.23,z],.023,brass)
      C.rod([.365,2.22,z],[.365,2.078,z],.012,cord)
      lantern(C,G,.365,1.912,z,.139)
    }
    coil(C,3.938,.764,.374)
    furnishings(C,2.21,.712,-.503)
    C.board(2.32,1.158,-1.318,.263,.038,.22,lac)
    C.rod([2.32,.721,-1.318],[2.32,1.158,-1.318],.031,wood)
    lantern(C,G,2.32,1.292,-1.318,.109)
    stool(C,3.05,.736,-.53);stool(C,1.29,.709,-.41)
    C.build(guest,'湘帘 · 送客');G.build(guest,'酒船灯火')

    const crew=[]
    function actor(parent,x,y,z,angle,spec,bend=0){
      if(!window.cityActor)return
      const person=window.cityActor({T,era:3},{detail:2,seed:199+31*crew.length,...spec})
      parent.add(person.root);person.root.position.set(x,y,z);person.root.rotation.y=angle
      crew.push({person,bend})
    }
    actor(guest,3.05,.736,-.53,PI+.133,{role:'scholar',seated:true,beard:true,hat:'cap',hatColor:0x303543,skin:0xe4ab82,color:0x266376,trim:0x92b8a3,scale:1.034,sitter:'bai',name:'江州司马'},.134)
    actor(guest,1.29,.709,-.41,PI-.48,{role:'scholar',seated:true,hat:'scarf',girth:.958,beard:false,skin:0xe7ac7f,color:0x895039,trim:0xd1a471,scale:.988,sitter:'guest',name:'座中客'},.239)
    actor(guest,-3.982,.776,-.113,2.103,{role:'sailor',hat:'bun',color:0x4c6364,name:'篙师'})

    const farA=silhouette(T,a,true),farB=silhouette(T,b,false)
    for(const layer of [lead,guest,farA,farB])layer.raycast=()=>layer.visible
    // Resolve the sight line only after both heads have turned. Work in
    // head coordinates, so deck motion and a second camera cannot shift it.
    const eyes=new T.Vector3(0,.099,.081),toward=new T.Vector3()
    function meet(person,other,near,attention,x,y,brow){
      if(!person.attend)return
      if(near&&attention>.005){
        other.head.localToWorld(toward.copy(eyes))
        person.head.worldToLocal(toward).sub(eyes).normalize()
        x=mix(x,max(-5.3,min(5.3,12*toward.x)),attention)
        y=mix(y,max(-2.6,min(2,12*toward.y)),attention)
      }
      person.attend(near,x,y,brow)
    }
    function update(t,dt,near=0,camera,hush=0,ride,view){
      const f=max(0,min(1,Number(near)||0))
      a.position.y=(.023-.015*f)*sin(t*1.063)
      b.position.y=.031*sin(t*1.39+2.05)
      a.rotation.x=.009*sin(t*1.181)
      b.rotation.x=.012*sin(t*.973+1.8)
      a.rotation.z=.003*sin(t*1.389+.21)
      b.rotation.z=.006*sin(t*1.134)
      const d2=camera?.position?camera.position.distanceToSquared(root.position):f?0:Infinity
      const detailed=d2<78*78
      lead.visible=guest.visible=detailed
      farA.visible=farB.visible=!detailed
      solo.update(t,d2<15*15,view)
      key.intensity=2.85+.093*sin(t*7.41)+.062*sin(t*16.9)
      fill.intensity=1.51+.066*sin(t*9.31)+.049*cos(t*17.5)
      if(!detailed)return
      const reply=pow(max(0,cos((t+.49)*.382)),6)
      const nod=pow(max(0,cos((t-.57)*.382)),68)
      const hear=pow(max(0,cos((t-5.6)*.77)),6)
      const listen=pow(max(0,cos(t*.382)),16)
      for(let k=0;k<crew.length;k++){
        const {person,bend}=crew[k]
        // A brief exchange of glances, followed by a return to the light.
        // Neither listener beats time mechanically against the recording.
        const breath=.027*sin(t*1.38+2.46*k)+.009*sin(t*.89+k)
        const bones=person.mesh.skeleton.bones
        if(k===2){
          person.gaze(.037*sin(t*.61+k)+.095,-bend+.039*cos(t*.72+k))
          person.pose(t)
          bones[1].rotation.x+=bend+breath
          continue
        }
        if(k===1){
          // He has already turned towards Bai when the poet looks up.
          // His answer is a small nod, then he leans back towards the music.
          person.gaze(.22-1.12*reply+.053*sin(t*.46),-.044-bend+.137*nod+.057*hear)
          person.pose(t)
          bones[1].rotation.x+=bend-.063*reply+.028*hear+breath*.59
          bones[1].rotation.z+=.062+.032*hear
          bones[2].rotation.z-=.1*reply+.053*hear
          continue
        }
        person.gaze(.037*sin(t*.61)+.095+.88*listen,.061-bend+.027*cos(t*.72)-.021*listen)
        person.pose(t)
        bones[1].rotation.x+=bend+breath-.069*listen
        bones[1].rotation.z+=breath*.29
      }
      if(crew.length>=2){
        const bai=crew[0].person,companion=crew[1].person,close=d2<14*14
        const glance=pow(max(0,cos((t+.23)*.382)),11)
        meet(bai,companion,close,glance,1.42,-1.08,.09+.33*listen)
        meet(companion,bai,close,min(1,reply+.38*nod),1.31,.48-1.52*hear-.89*nod,.24+.51*reply)
      }
    }
    update(0,0,0)
    amber(T,guest,[[2.32,1.36,-1.32,1.59],[.365,1.912,1.117,1.24],[.365,1.912,-1.117,1.17]])
    amber(T,lead,[[4.404,1.87,.922,1.43],[4.404,1.87,-.922,1.27],[-1.72,1.914,1.42,.451]],change)
    // Match the walkable outline to the sheer without adding the wave pitch
    // to the camera. Both the stern cabin and the covered boat remain open.
    // The observer's feet need the precise deck. The eye of a moving
    // camera needs headroom *before* reaching its edge, even in reverse.
    function clearance(x,z,margin){
      let top=null
      for(const ship of [a,b]){
        const main=ship===a,reach=main?5.8:5.375
        const along=x-ship.position.x,u=min(1,max(-1,along/reach))
        const width=(main?1.82:1.60)*(1-.025*u*u-.73*u**4-.08*u**6)
        const gap=Math.hypot(max(0,abs(along)-reach),max(0,abs(z-ship.position.z)-width))
        if(gap>=margin)continue
        const k=1-gap/margin
        const cabin=main?max(0,min(1,1-max(abs(x+2.12)-.67,abs(z+3.3)-1.16)/margin)):0
        const deck=(main?.72:.728)*(1+(.65+.18*u)*u**6)+.071*cabin
        top=max(top||0,k*k*(3-2*k)*deck)
      }
      return top
    }
    function floor(x,z){
      for(const ship of [a,b]){
        const main=ship===a,u=(x-ship.position.x)/(main?5.8:5.375)
        const width=(main?1.82:1.60)*(1-.025*u*u-.73*u**4-.08*u**6)
        if(abs(u)<=1&&abs(z-ship.position.z)<=width){
          const cabin=main&&x>-2.79&&x< -1.45&&abs(z+3.3)<1.16
          return (main?.72:.728)*(1+(.65+.18*u)*u**6)+(cabin?.071:0)
        }
      }
      return null
    }
    const blocks=[
      [-2.84,-2.75,-4.44,-2.16],[-2.79,-1.43,-4.44,-4.36],[-2.79,-1.43,-2.24,-2.16],
      [-.28,.31,-2.85,-2.14],[.41,1.15,-2.68,-2.17],[.80,1.05,-1.94,-1.71],
      [-1.11,.067,-3.466,-3.123],
      [-6.2,-2.47,2.31,2.4],[-6.2,-2.47,4.72,4.81],
      [-1.44,-1.03,2.68,3.37],[-.69,.06,2.81,3.32],[.31,.76,2.52,3.25],
      [-6.67,-6.34,3.29,3.62]
    ]
    // Public anchors stay in root space. Start at the thickest string,
    // from nut (u=0) to bridge (u=1). Keep array references across frames.
    return {...solo,update,floor,clearance,blocks,player:[0,1.617,-2.605],seat:[-.705,1.746,-1.626],poet:[.53,1.9,2.84]}
  }
  window.XunBoat=XunBoat

  function sailor(B,x,y,z,coat,steering){
    const {rod,lathe,oval}=B
    for(const s of pair)rod([x+s*.14,y,z+s*.061],[x+s*.085,y+.793,z+s*.04],.063,ink,.084,5)
    lathe(x,y,z,[[.36,.201,.7],[.869,.142],[1.24,.216,1,.134],[1.351,.083]],coat,7)
    lathe(x,y,z,[[.889,.151],[.954,.169]],wood,7)
    oval(x+.034,y+1.44,z,.108,.15,.114,0xcd9369,8)
    lathe(x+.02,y+1.507,z,[[0,.343,.73],[.036,.28],[.163,.103],[.184,0]],straw,10)
    for(const s of pair)rod([x,y+1.225,z+s*.145],[x+.213+s*.083,y+1.065+s*.173,z+.196],.084,coat,.058,6)
    if(steering)rod([x-.56,y-1.14,z+.196],[x+.851,y+2.41,z+.196],.023,cord,.014,5)
  }

  function rig(B,x,h,w,base,shade,sway){
    const {rod,thread,surface,pt,panel}=B
    rod([x,.79,0],[x,h,0],.133,wood,.052,8)
    for(const s of pair)rod([x+s*w*.66,1.035,s*1.302],[x,h-.524,0],.015,cord,.015,4)
    const K=(u,v)=>{
      const aft=.806+.223*sin(v*PI)-.32*v**4
      const dx=w*mix(-aft,.144-.15*v,u)
      return [x+dx,mix(base,h-.682,v)+.099*w*(u-.74)*(1-1.87*v)-.079*sin(u*PI),
        .74*sin(u*PI)*sin(.423+v*2.446)+sway*dx+.14-.02*v]
    }
    const n=h>9?9:6
    for(let i=0;i<n;i++){
      surface(7,3,(u,v,k)=>{
        const p=K(u,(i+v)/n)
        p[2]+=.099*sin(v*PI)*sin(u*PI)
        pt(p,shade,(.63+.41*sin(v*PI)+.16*u+.085*sin(u*TAU))*(i%2?.92:1))
      })
    }
    for(let j=0;j<=n;j++)thread(range(9,u=>K(u,j/n)),j===0||j===n?.042:.019,wood,4)
    for(const u of [0,.89,1])thread(range(n+1,v=>K(u,v)),.029,brass,4)
    for(const v of [.13,.39,.65,.92])rod(K(0,v),[x-w*.21,1.12,1.21],.013,cord,.013,4)
    const ribbon=(u,v)=>[x-2.34*u,h-.1-.52*v*(1-u)-.144*u+.137*sin(6*u),.237*sin(10*u)]
    surface(11,2,(u,v)=>pt(ribbon(u,v),red,1+.33*cos(11*u)))
    for(let i=0;i<2;i++){
      const k=i*.257
      panel([x-.062,h-.038-k,0],[x+.062,h-.038-k,0],[x+.062,h-.093-k,0],[x-.062,h-.093-k,0],brass)
    }
  }

  // Trade ships are static, single-draw meshes. Repeated craft share geometry.
  const merchants=new WeakMap()
  window.TradeShip=function TradeShip(T,kind=0,seed=0,crew=true){
    const variant=abs(seed|0)%3,key=kind*3+variant+(crew?0:9)
    if(!merchants.has(T))merchants.set(T,new Map())
    const cache=merchants.get(T)
    if(cache.has(key))return cache.get(key).clone()
    const parent=group(T,null,['篷舟','行帆','渔舟'][kind])
    const B=form(T,'timber')
    if(kind===1){
      hull(B,15.2,3.963,.973,false)
      canopy(B,B,-4.458,.97,2.695,2.863,1.82,false)
      const shade=[0xefbe72,0xe0b580,0xd39649][variant]
      rig(B,4.61,7.262,3.191,2.02,shade,-.194)
      rig(B,.089,10.904,5.116,3.384,0xf5d396,.168)
      B.rod([-6.541,1.161,-.776],[4.61,7.181,0],.014,cord,.014,4)
      B.rod([6.991,1.324,.325],[4.61,7.181,0],.017,cord,.017,4)
      if(crew){
        sailor(B,2.352,.967,.873,blue,false)
        sailor(B,-1.974,.963,.822,red,false)
      }
      for(const k of [0,1,2])B.board(-.924,1.229,k*.802-.821,1.224,.468,.745,elm)
    }else if(kind===0){
      hull(B,7.5,2.31,.509,false)
      canopy(B,B,-.56,.51,3.454,1.937,1.609,false)
      if(crew)sailor(B,2.024,.515,.326,[blue,wood,lac][variant],true)
    }else{
      hull(B,5.8,1.218,.353,false)
      if(crew)sailor(B,-1.317,.364,.046,[lac,blue,wood][variant],true)
      if(crew)for(const x of [.16,.83]){
        B.lathe(x,.355,0,[[0,.211],[.211,.258],[.357,.206],[.374,.219],[.393,.198],[.33,.131,.45],[.269,0,.29]],straw,8)
      }
    }
    const m=B.build(parent,parent.name)
    m.castShadow=false
    cache.set(key,parent)
    return parent.clone()
  }
})()
