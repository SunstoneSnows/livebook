/* 湖上有故人
 * A miniature stage in metres. The local +Z axis points down the landing steps.
 * Fixed meshes are batched by location. The camera is free to enter.
 */
window.makeSnowPavilion = function makeSnowPavilion(T){
  'use strict'
  const group=new T.Group()
  group.name='湖上有故人'
  const pi=Math.PI,tau=2*pi,{sin,cos,sqrt,abs,max,min,pow}=Math
  let seed=163212
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const between=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)]
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
  const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
  const mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
  const unit=a=>mul(a,1/(Math.hypot(...a)||1))
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const up=[0,1,0]
  const lift=(a,y)=>[a[0],a[1]+y,a[2]]
  const polar=(r,a,y=0)=>[r*sin(a),y,r*cos(a)]
  const ink=0x16222c,wood=0x382a2a,grain=0x503733,lacquer=0x683e30,
    dark=0x232227,gold=0xb88a51,bronze=0x8c6140,jade=0x315256,
    shadow=0x4e5d6a,stone=0x707a81,rime=0xcbd4d7,snow=0xfff8e8
  const colors=new Map()
  function color(c){
    if(!colors.has(c))colors.set(c,new T.Color(c).toArray())
    return colors.get(c)
  }
  function batch(){return {p:[],c:[],i:[]}}
  const paint=batch(),light=batch(),filigree=batch()
  let buffer=paint,X=0,Y=0,Z=0,C=1,S=0
  function at(p,a,make){
    const save=[X,Y,Z,C,S]
    ;[X,Y,Z]=world(p);[C,S]=[C*cos(a)-S*sin(a),S*cos(a)+C*sin(a)]
    make()
    ;[X,Y,Z,C,S]=save
  }
  const world=([x,y,z])=>[X+C*x+S*z,Y+y,Z+C*z-S*x]
  function vertex([x,y,z],c,v=1){
    const n=buffer.p.length/3,rgb=color(c)
    buffer.p.push(X+C*x+S*z,Y+y,Z+C*z-S*x)
    buffer.c.push(rgb[0]*v,rgb[1]*v,rgb[2]*v)
    return n
  }
  function face(a,b,c,d){buffer.i.push(a,b,c,a,c,d)}
  function quad(a,b,c,d,tone,v=1){
    face(vertex(a,tone,v),vertex(b,tone,v),vertex(c,tone,v),vertex(d,tone,v))
  }
  function strips(a,b,closed=true){
    for(let i=0;i<a.length-(closed?0:1);i++){
      const j=(i+1)%a.length
      face(a[i],a[j],b[j],b[i])
    }
  }
  function connect(points,c,closed=true){
    let prev
    for(const line of points){
      const row=line.map(([p,v,col])=>vertex(p,col??c,v))
      if(prev)strips(prev,row,closed)
      prev=row
    }
  }
  // The same ring loft draws turned wood, pottery, faces and pleated sleeves.
  // Each row carries its elevation, two radii, two offsets and the wash density.
  function loft(p,rows,c,n=12,fold=0){
    connect(rows.map(([y,rx,rz=rx,x=0,z=0,v=1,col=c],i)=>
      Array.from({length:n},(_,j)=>{
        const a=tau*j/n,f=1+fold*(sin(5*a+.17*i)+.55*sin(7*a-.35*i))
        return [add(p,[x+rx*f*sin(a),y,z+rz*f*cos(a)]),v*(1+.62*(f-1)),col]
      })),c)
  }
  function oval(p,rx,ry,rz,c,n=9,v=1){
    loft(p,[[-ry,0,0,0,0,.64*v],[-.59*ry,.81*rx,.81*rz,0,0,.81*v],[.19*ry,rx,rz,0,0,v],[.76*ry,.69*rx,.69*rz,0,0,v],[ry,0,0,0,0,v]],c,n)
  }
  function tube(line,radii,c,n=6,v=1){
    let axis
    const pts=line.map((p,i)=>{
      const d=unit(sub(line[min(i+1,line.length-1)],line[max(i-1,0)]))
      const f=unit(cross(d,axis||(abs(d[1])<.92?up:[1,0,0])))
      axis=unit(cross(f,d))
      const r=typeof radii==='number'?radii:radii[i]
      return Array.from({length:n},(_,j)=>{
        const a=j*tau/n
        return [add(p,add(mul(axis,r*cos(a)),mul(f,r*sin(a)))),v]
      })
    })
    connect(pts,c)
  }
  const rod=(a,b,r,c,n=6,v=1)=>tube([a,b],r,c,n,v)
  function timber(a,b,w,h,c,v=1){
    const axis=unit(sub(b,a)),u=unit(cross(axis,abs(axis[1])<.99?up:[0,0,1])),k=unit(cross(u,axis))
    const pts=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>add(p,add(mul(u,w*.5*i),mul(k,h*.5*j))))
    const p=pts(a),q=pts(b)
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(p[i],p[j],q[j],q[i],c,v*(i===0?.72:1))}
    quad(...p,c,v);quad(...q,c,v)
  }
  const box=([x,y,z],w,h,d,c,v=1)=>timber([x-w/2,y,z],[x+w/2,y,z],d,h,c,v)
  // Pigment and paper tooth: sum five seamless noise octaves into one map.
  // Geometry-space coordinates keep the wash from sliding as the camera moves.
  const wash=(()=>{
    const n=256,texels=new Uint8Array(n*n*4),ink=new Float32Array(n*n)
    let salt=1632
    for(const [size,amount] of [[8,.13],[16,.08],[32,.076],[64,.084],[256,.18]]){
      const patches=Array.from({length:size*size},()=>((salt=Math.imul(1664525,salt)+1013904223>>>0)/4294967296-.5)*amount)
      const patch=(x,y)=>patches[(x%size)+size*(y%size)]
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){
        const a=i*size/n,b=j*size/n,x=Math.floor(a),y=Math.floor(b),u=a-x,v=b-y
        ink[j*n+i]+=(1-v)*((1-u)*patch(x,y)+u*patch(x+1,y))+v*((1-u)*patch(x,y+1)+u*patch(x+1,y+1))
      }
    }
    for(let j=0;j<n*n;j++){
      const v=min(255,Math.round((1+ink[j])*220))
      texels[j*4]=texels[j*4+1]=texels[j*4+2]=v;texels[j*4+3]=255
    }
    const t=new T.DataTexture(texels,n,n,T.RGBAFormat)
    t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
    t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
    return new T.MeshLambertMaterial({map:t,color:new T.Color(1.143,1.143,1.143),vertexColors:true,side:T.DoubleSide})
  })()
  function flush(buf,material,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(buf.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(buf.c,3))
    g.setIndex(buf.i)
    if(material===wash){
      const uv=new Float32Array(buf.p.length/3*2)
      for(let q=0,k=0;q<buf.p.length;q+=3){
        uv[k++]=buf.p[q]*.739-buf.p[q+2]*.545
        uv[k++]=buf.p[q+1]*.812+buf.p[q+2]*.523
      }
      g.setAttribute('uv',new T.BufferAttribute(uv,2))
      g.computeVertexNormals()
    }
    g.computeBoundingSphere()
    const m=new T.Mesh(g,material);m.name=name;group.add(m)
  }
  // Calligraphy, light scattering and contact shade.
  function texture(width,height,draw){
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    draw(canvas.getContext('2d'),width,height)
    const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace
    return t
  }
  const radial=texture(128,128,ctx=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64)
    for(const [n,a] of [[0,1],[.17,.68],[.48,.23],[.78,.05],[1,0]])g.addColorStop(n,'rgba(255,255,255,'+a+')')
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  })
  const shadeGeometry=new T.PlaneGeometry(1,1)
  function shade(p,w,d,alpha=.76){
    const mat=new T.MeshBasicMaterial({map:radial,color:0x0d1018,transparent:true,opacity:alpha,depthWrite:false})
    const m=new T.Mesh(shadeGeometry,mat)
    m.position.set(...world(p));m.rotation.x=-pi/2;m.scale.set(w,d,1);group.add(m)
  }
  function glow(p,w,h,opacity){
    const sprite=new T.Sprite(new T.SpriteMaterial({map:radial,color:0xff9039,opacity,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
    sprite.position.set(...world(p));sprite.scale.set(w,h,1);group.add(sprite)
    return sprite
  }
  const bulbs=[]
  function lamp(p,power,range,tint){
    const bulb=new T.PointLight(tint,power,range,1.8)
    bulb.position.set(...world(p));group.add(bulb);bulbs.push([bulb,power])
  }
  const floor=1.26
  // Drawing per wing avoids submitting the entire roof and every spray of
  // pine needles to the water reflection when standing inside the pavilion.
  function part(name){
    flush(paint,wash,name)
    paint.p.length=paint.c.length=paint.i.length=0
  }
  function joinScene(){
    flush(filigree,wash,'瓦当与细枝')
    const lod=new T.LOD()
    lod.addLevel(group.children.at(-1),0)
    lod.addLevel(new T.Group(),45,.09)
    group.add(lod)
    flush(paint,wash,'雪亭与访客')
    flush(light,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'灯火')
  }
  // Broken slate along the waterline. The snow is another contour of the
  // same rock, with its edge set by aspect rather than a horizontal lid.
  function rock(p,w,h,d,c,cap=true,n=7){
    const a=rnd()*tau,dx=between(-.29,.29),dz=between(-.25,.25)
    const arc=Array.from({length:n},(_,i)=>{
      const u=a+tau*(i+between(-.16,.16))/n,f=between(.84,1.13)
      return [sin(u)*w*f,cos(u)*d*f,between(-.13,.12),between(.65,1.07)]
    })
    // Flat, fractured side facets and a softer, shared upper crust.
    const section=(y,r,t,sway)=>arc.map(([x,z,dy])=>add(p,[x*r+dx*w*t,(y+sway*dy)*h,z*r+dz*d*t]))
    const base=section(-.3,.74,0,0),belly=section(.29,1,.25,.7),lip=section(.76,.78,.76,1),top=section(.965,.47,1,.64)
    for(let i=0;i<n;i++){
      const j=(i+1)%n,f=arc[i][3]
      quad(base[i],base[j],belly[j],belly[i],c,.53*f)
      quad(belly[i],belly[j],lip[j],lip[i],c,f)
      quad(lip[i],lip[j],top[j],top[i],c,.87*f)
    }
    const layers=cap?[[.68,.789,.76,1.33,.69,rime],[.835,.77,.82,1,.88,snow],[1,.48,1,.63,.99,snow],[1.06,0,1,0,1,snow]]:
      [[.965,.47,1,.64,.92,c],[1,0,1,0,1,c]]
    connect(layers.map(([y,r,t,dy,v,col])=>section(y,r,t,dy).map(q=>[q,v,col])),c)
  }
  loft([0,0,0],[[0,6,5,0,0,.45],[.51,5.38,4.35],[.94,4.4,3.99,0,0,.84,snow],[1.03,0,0,0,0,.72,snow]],stone,22,.047)
  for(let i=0;i<73;i++){
    const a=between(.39,tau-.39),r=between(4.1,6.65)
    const x=r*sin(a)*1.1,z=r*cos(a)*.84
    if(abs(x)<1.6&&z>2)continue
    rock([x,-.09,z],between(.63,1.6),between(.28,1.3)*(7.7-r)*.46+.1,between(.72,1.48),pick([0x48535d,0x313e49,0x3d4955,0x525b63]))
  }
  for(let i=0;i<45;i++){
    const a=between(.35,tau-.35),r=between(6.8,8.48),f=between(.2,.72)
    rock([r*sin(a)*1.05,-.05,r*cos(a)*.83],f*1.23,f*between(.22,.91),f,shadow,rnd()>.36,5)
  }
  for(let j=0;j<46;j++){
    const a=j*tau/46
    if(cos(a)>.932)continue
    const r=between(3.94,4.27)
    rock([sin(a)*r,.81,cos(a)*r],between(.37,.68),between(.27,.55),between(.41,.74),shadow,true,6)
  }
  for(const sign of [-1,1]){
    for(let i=0;i<12;i++){
      const z=2.94+i*.34
      rock([sign*between(1.4,1.88),-.1,z],between(.46,.93),(.41+(7-z)*.23)*between(.62,1.27),between(.51,.8),pick([shadow,ink,0x394653]))
    }
    for(let i=0;i<11;i++){
      const x=sign*between(2.1,7.4),z=between(3.15,5.03)
      for(let j=0;j<10;j++){
        const h=between(.29,.94),a=between(-.53,.43)
        tube([[x,.03,z],[x+a*.29,h*.67,z+.05],[x+a,h,z+.2]],[.011,.009,.001],pick([0x544a3f,0x7c6950,0x827966]),3)
      }
    }
  }
  // Sloped flanking copings, worn treads and snow. A clear path to the carpet.
  box([0,.575,3.7],2.56,1.14,1.76,shadow)
  for(let i=0;i<=6;i++){
    const z=7.345-.51*i,h=.18*(i+1)
    box([0,h/2-.12,z],2.47,h+.1,.56,shadow)
    box([0,h-.061,z],2.54,.096,.506,stone,between(.79,.96))
    box([0,h-.008,z],2.53,.016,.493,rime)
    for(const s of [-1,1])oval([1.08*s,h-.023,z],between(.16,.29),.055,.27,snow,7)
  }
  box([0,floor-.055,3.38],2.56,.109,1.37,stone)
  for(const s of [-1,1]){
    const a=[1.33*s,.34,7.44],b=[1.33*s,1.51,4.1]
    timber(a,b,.25,.34,stone)
    timber(lift(a,.195),lift(b,.195),.271,.069,snow)
    box([1.33*s,1.23,3.42],.26,.74,1.37,stone)
    box([1.33*s,1.635,3.42],.268,.07,1.37,snow)
    for(const [y,z] of [[.58,7.42],[1.72,4.07]]){
      box([1.33*s,y*.5,z],.325,y,.325,stone)
      box([1.33*s,y,z],.39,.089,.39,shadow)
      oval([1.33*s,y+.08,z],.188,.146,.188,snow,8)
    }
  }
  const section=pi/3,rad=3.08,A=rad*cos(section/2)
  const origin=[0,0,0]
  for(let j=0;j<6;j++)at(origin,j*section,()=>{
    for(let i=0;i<4;i++){
      const left=-1.78
      for(let k=0;k<4;k++){
        box([left+(k+.5)*.89,.21+i*.249,3.005],.884,.244,.35,pick([0x626a70,shadow,stone]))
      }
    }
    box([0,1.115,3.109],3.68,.132,.33,shadow)
    box([0,1.21,3.124],3.705,.08,.36,stone)
    if(j!==0)box([0,1.268,3.122],3.7,.043,.369,snow)
  })
  // Six stone sectors paved with radial joints.
  for(let j=0;j<6;j++)at(origin,j*section,()=>{
    for(let i=0;i<7;i++){
      const z0=i*.468,z1=(i+1)*.468
      quad([-z0*.57736,floor,z0],[z0*.57736,floor,z0],[z1*.57736,floor,z1],[-z1*.57736,floor,z1],0x636368,between(.66,.91))
      rod([-z1*.577,floor,z1],[z1*.577,floor,z1],.0075,0x393c43,4)
    }
    shade([rad*.5,floor+.004,A],1.62,1.14)
  })
  part("湖石与石阶")
  // Cypress posts with stone bases, inset lattice balustrades and brackets.
  function column(){
    const p=[rad*.5,floor,A]
    loft(p,[[0,.257],[.065,.257],[.086,.213],[.109,.193],[.18,.219],[.222,.166],[.23,0]],shadow,12)
    loft(p,[[.222,.138],[.381,.133],[1.9,.115],[2.5,.121],[2.6,.15]],grain,14)
    for(const [y,r,h,c] of [[.21,.16,.031,bronze],[.254,.14,.071,dark],[.32,.136,.013,gold],[2.29,.137,.05,bronze],[2.34,.152,.1,lacquer]]){
      loft(p,[[y,r],[y+h,r],[y+h,.116]],c,12)
    }
    for(let k=0;k<10;k++){
      const a=between(0,tau),h=between(.397,2)
      const pos=y=>add(p,polar(.1335-.012*(y-.381),a,y))
      rod(pos(h),pos(h+between(.08,.28)),.0021,wood,3)
    }
    for(let k=0;k<3;k++){
      box(lift(p,2.473+k*.17),.38+k*.09,.155,.327+k*.12,k===1?jade:wood)
      for(const s of [-1,1]){
        const x=rad*.5+s*(.346+k*.12),y=floor+2.47+k*.164
        timber([rad*.5+s*.12,y-.04,A],[x,y+.113,A],.175,.088,k===1?lacquer:grain)
        box([x,y+.159,A],.14,.105,.216,jade)
        box([x,y+.109,A+.115],.122,.025,.028,bronze)
      }
    }
    at(p,pi/6,()=>{
      timber([0,2.46,0],[0,2.46,.58],.214,.177,wood)
      timber([0,2.515,.43],[0,2.91,1.07],.16,.129,grain)
      for(let k=0;k<3;k++){
        const y=2.65+k*.168
        box([0,y,.41+k*.21],.272,.147,.286,wood)
        box([0,y+.044,.57+k*.21],.2,.064,.06,jade)
      }
    })
  }
  function lattice(){
    box([0,1.403,A],3,.155,.156,wood)
    box([0,1.986,A],2.879,.124,.161,grain)
    box([0,2.039,A],2.875,.047,.177,lacquer)
    box([0,2.084,A],2.859,.049,.181,snow)
    for(let j=-2;j<=2;j++){
      const x=.57*j,y=1.7
      box([x,y,A],.049,.57,.07,wood)
      for(let k=0;k<4;k++){
        const u=k*pi*.5
        timber([x+.218*sin(u),y+.204*cos(u),A],[x+.218*cos(u),y-.204*sin(u),A],.057,.041,grain)
      }
      if(j<2){
        box([x+.285,1.764,A],.089,.81,.106,grain)
        box([x+.285,2.123,A],.128,.054,.124,bronze)
        oval([x+.285,2.173,A],.07,.055,.07,snow,6)
      }
    }
    // Bench along the balustrade, with a second thin line of reflected light.
    box([0,1.646,A-.217],2.81,.092,.342,grain)
    box([0,1.589,A-.376],2.69,.043,.042,lacquer)
    for(const s of [-1,1])box([s*.994,1.431,A-.215],.115,.357,.289,wood)
  }
  function lintel(){
    for(const [y,h,d,c] of [[3.66,.05,.228,lacquer],[3.705,.04,.24,bronze],[3.808,.187,.201,wood],
      [3.933,.062,.235,jade],[4.016,.1,.237,wood],[4.148,.167,.291,grain]]){
      box([0,y,A],3.12,h,d,c)
    }
    for(const s of [-1,1]){
      // Cloud-shaped knee braces, cut away to preserve the light through them.
      const arch=[[1.506,2.947],[1.442,3.157],[1.25,3.345],[1.105,3.41],[1.01,3.46],[.94,3.565],[.8,3.606],[.545,3.639]]
      for(let i=1;i<arch.length;i++){
        const [x,y]=arch[i-1],[u,v]=arch[i]
        timber([s*x,y,A],[s*u,v,A],.14,.108,grain)
        timber([s*x,y+.02,A+.072],[s*u,v+.02,A+.072],.012,.009,bronze)
      }
      for(const [x,y] of [[1.285,3.392],[1.13,3.47],[1.014,3.562]]){
        box([s*x,(y+3.638)*.5,A],.036,3.638-y,.084,wood)
      }
    }
    for(let j=-4;j<=4;j++){
      const x=.304*j
      box([x,3.809,A+.104],.249,.114,.016,jade)
      box([x,3.809,A-.104],.249,.114,.016,jade)
      for(const d of [-.118,.118]){
        const p=a=>[x+.106*sin(a),3.809+.044*cos(a),A+d]
        for(let i=0;i<4;i++)rod(p(i*pi/2),p((i+1)*pi/2),.0084,bronze,4)
      }
    }
  }
  for(let i=0;i<6;i++)at(origin,i*section,()=>{
    column();lintel()
    if(i!==0)lattice()
  })
  const sign=texture(1024,384,(c,w,h)=>{
    c.fillStyle='#152125';c.fillRect(0,0,w,h)
    c.strokeStyle='#c19654'
    for(const d of [9,22]){
      c.lineWidth=d===9?6:2
      c.strokeRect(d,d,w-2*d,h-2*d)
    }
    c.font='600 268px "STKaiti", "Kaiti SC", "KaiTi", "Songti SC", serif'
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#f2ca7e'
    ;[...'亭心湖'].forEach((v,i)=>c.fillText(v,215+i*298,211))
  })
  box([0,3.813,A+.146],1.34,.533,.105,wood)
  const board=new T.Mesh(new T.PlaneGeometry(1.29,.484),new T.MeshLambertMaterial({map:sign}))
  board.position.set(0,3.814,A+.201);group.add(board)
  part("梁柱与栏杆")
  // Roof sections share edges. The eave curves steeply at each end, while
  // the centre of each field drops in a much longer concave sweep.
  function roof(u,t,y=0){
    const wing=pow(abs(t),3.24),z=u*(3.771+.269*wing*u*u)
    return [t*.577350269*z,4.346+2.281*(1-u)**2+.137*(1-u)+.768*wing*u**3.54+y,z]
  }
  function eave(){
    const faceRows=[]
    for(let k=0;k<=14;k++){
      const u=.023+.977*k/14,row=[]
      for(let i=0;i<=32;i++){
        const t=(i-16)/16
        row.push([roof(u,t,.039+sin(21*t+7*u)*.004),between(.933,1.013)])
      }
      faceRows.push(row)
    }
    connect(faceRows,snow,false)
    const ceiling=[]
    for(let k=0;k<=10;k++){
      const u=.021+.979*k/10
      ceiling.push(Array.from({length:21},(_,i)=>[roof(u,(i-10)/10,-.133),between(.74,1)]))
    }
    connect(ceiling,wood,false)
    // Fine lines of exposed tile at the lip, snow ridges running from the cap.
    buffer=filigree
    for(let i=-15;i<=15;i++){
      const t=i/16
      const run=Array.from({length:10},(_,j)=>roof(.079+j*.103,t,.033))
      const radii=Array.from({length:10},(_,j)=>.006+.00365*j)
      tube(run,radii,pick([0xe0e3db,0xe8ebe8,0xf4f1e6]),5)
      const p=roof(1,t,-.037),q=roof(.96,t,-.036)
      rod(q,p,.064,ink,8)
      oval(p,.06,.06,.054,0x353e42,7)
      if(!(i%2))oval(add(p,[0,0,.049]),.018,.02,.01,bronze,5)
      if(i%2===0){
        const arr=Array.from({length:9},(_,j)=>roof(.102+j*.112,t,-.139))
        tube(arr,Array.from({length:9},(_,j)=>.021+.0038*j),grain,5)
      }
    }
    buffer=paint
    const front=(dy,du=0)=>Array.from({length:33},(_,i)=>roof(1+du,i/16-1,dy))
    connect([front(-.188),front(.036)].map(row=>row.map(p=>[p,.91])),ink,false)
    tube(front(-.183),.05,wood,6)
    tube(front(-.151,.006),.0135,bronze,5)
    tube(front(.025,.005),.047,snow,7)
    for(let i=0;i<16;i++){
      const t=between(-.99,.99),p=roof(1,t,.039),q=lift(p,between(-.23,-.065))
      tube([p,q],[between(.018,.043),.003],rime,5)
    }
    // The dark ridge and its snow cap split into a small upswept tail.
    const ridge=Array.from({length:13},(_,i)=>roof(.04+i*.08,1,.066))
    const end=ridge.at(-1)
    ridge.push(add(end,[.077,.153,.13]),add(end,[.09,.273,.176]),add(end,[.077,.345,.148]))
    const widths=ridge.map((_,i)=>i<13?.075+.0028*i:[.1,.061,.009][i-13])
    tube(ridge,widths,ink,9)
    tube(ridge.map((p,i)=>lift(p,.95*widths[i])),widths.map(r=>r*.8),snow,8)
    tube(ridge.slice(0,13).map(p=>lift(p,-.252)),.142,grain,8)
    const loop=[]
    for(let j=0;j<=13;j++){
      const a=j*.37,r=.126-j*.006
      loop.push(add(end,polar(.061-r*cos(a),pi/6,.24+r*sin(a))))
    }
    tube(loop,.028,ink,5)
    // One small wind bell per corner.
    const bell=lift(end,-.623)
    rod(lift(end,-.23),bell,.011,bronze,5)
    loft(bell,[[-.137,.111],[-.093,.073],[0,.054],[.056,0]],bronze,8)
    tube([lift(bell,-.09),lift(bell,-.247)],[.006,.012],ink,5)
    oval(lift(bell,-.261),.026,.05,.022,gold,6)
    for(const u of [.23,.44,.638,.804,.944]){
      let a=roof(u,-1,-.21)
      for(let j=1;j<=10;j++){
        const b=roof(u,j*.2-1,-.21)
        timber(a,b,.131,.135,u===.638?jade:grain)
        a=b
      }
    }
  }
  for(let i=0;i<6;i++)at(origin,i*section,eave)
  loft([0,6.618,0],[[-.304,.05],[-.16,.312],[.051,.326],[.119,.261],[.188,.286],[.244,.161],[.28,.221],[.331,.18],[.394,.064],[.447,.048]],ink,12)
  for(const [h,r] of [[6.749,.247],[6.914,.193],[7.001,.073],[7.251,.058]])oval([0,h,0],r,.035,r,bronze)
  loft([0,7.035,0],[[0,.04],[.054,.121],[.134,.097],[.244,.032],[.411,0]],bronze,10)
  oval([0,7.206,0],.092,.044,.086,snow)
  part("覆雪飞檐")
  // Silk lanterns, individually turned ribs with a warm core.
  for(const s of [-1,1]){
    const p=[s*1.856,3.245,3.014]
    rod(lift(p,.32),lift(p,1.16),.014,wood)
    buffer=light
    loft(p,[[-.306,.111,.111,0,0,.7,0xbd5926],[-.247,.206,.206,0,0,.98,0xfa983e],
      [-.091,.247,.247,0,0,1,0xffcf7c],[.084,.246,.246,0,0,1.08,0xffdb83],
      [.226,.216,.216,0,0,1,0xffae46],[.306,.104,.104,0,0,.86,0xd46731]],0xffc56d,18)
    buffer=paint
    for(let j=0;j<12;j++){
      const a=j*tau/12
      const arc=[[-.302,.113],[-.247,.21],[-.09,.251],[.088,.251],[.23,.217],[.303,.108]]
      tube(arc.map(([y,r])=>add(p,polar(r,a,y))),.004,0xa75026,4)
    }
    for(const dir of [-1,1]){
      loft(lift(p,dir*.314),[[-.04,.101],[-.02,.132],[.027,.132],[.043,.106],[.05,0]],wood)
      loft(lift(p,dir*.314),[[-.012,.133],[.007,.133]],gold)
    }
    oval(lift(p,-.394),.035,.073,.035,gold,7)
    for(let j=0;j<7;j++)tube([lift(p,-.43),add(p,polar(.039,j,-.62-rnd()*.04))],[.004,.011],0x983721,4)
    glow(p,2.15,2.32,.42);glow(p,1.1,1.4,.55)
    lamp(lift(p,-.13),3.36,4.7,0xffa144)
  }
  part("灯架")
  // Pine and flowering plum. Main strokes are drawn by hand. Each fork and
  // its smaller sprays keep the taper and direction of the parent stroke.
  const bark=0x2a2b2c,pines=[0x17292c,0x243638,0x142428,0x28363b]
  function limb(points,radii){
    if(radii[0]>.054){
      const old=points,oldr=radii
      points=[];radii=[]
      // Uneven thickness and a little grain along the principal ink strokes.
      for(let i=0;i<old.length-1;i++){
        const a=old[max(0,i-1)],b=old[i],c=old[i+1],d=old[min(old.length-1,i+2)]
        for(let j=0;j<3;j++){
          const u=j/3,v=1-u
          points.push(add(mix(b,c,u*u*(3-2*u)),mul(sub(mul(sub(c,a),v),mul(sub(d,b),u)),.46*u*v)))
          radii.push((oldr[i]*v+oldr[i+1]*u)*(1+.061*sin(i*7.4+j*2.7)))
        }
      }
      points.push(old.at(-1));radii.push(oldr.at(-1))
    }
    const n=radii[0]>.12?9:radii[0]>.045?6:4
    tube(points,radii,bark,n)
    const frost=[],widths=[]
    for(let i=0;i<points.length;i++){
      const d=unit(sub(points[min(points.length-1,i+1)],points[max(0,i-1)]))
      const upper=unit(cross(cross(d,up),d))
      const r=radii[i]
      frost.push(add(points[i],mul(upper,r*1.05)))
      widths.push(r*max(.06,(1-abs(d[1])**2)*.58))
    }
    tube(frost,widths,rime,4)
    if(radii[0]>.1){
      for(let q=0;q<6;q++){
        const a=q*tau/6
        const rough=points.map((p,i)=>add(p,polar(radii[i]*between(.9,1.04),a+.25*sin(i*.76))))
        tube(rough,radii.map(r=>.046*r),q%2?0x453a34:0x151f24,3)
      }
    }
  }
  function needles(p,w,h,d){
    const n=14,cc=pick(pines)
    const fan=Array.from({length:n},(_,i)=>{
      const a=i*tau/n,r=between(.66,1.14)
      return [r*w*sin(a),between(-.26,.26)*h,r*d*cos(a)]
    })
    const arc=(s,y,c,v)=>fan.map(([x,b,z])=>[add(p,[s*x,h*y+b*s,z*s]),v*between(.75,1.06),c])
    connect([arc(0,-.82,cc,.43),arc(.91,-.39,cc,.73),arc(1,0,cc,.91),arc(.64,.51,cc,1),arc(.05,.61,cc,1)],cc)
    connect([arc(.97,.076,rime,.85),arc(.792,.611,snow,.975),arc(.42,.86,snow,.993),arc(0,.909,snow,1)],snow)
    buffer=filigree
    for(let i=0;i<n;i++){
      const a=fan[i],b=fan[(i+1)%n]
      for(let j=0;j<3;j++){
        const k=j/3,t=mix(a,b,k)
        buffer.i.push(vertex(add(p,mul(t,.72)),cc),vertex(add(p,lift(mul(t,between(1.04,1.32)),h*between(-.79,.08))),cc,.58),
          vertex(add(p,lift(mul(mix(a,b,k+.26),.92),-.29*h)),cc))
      }
    }
    buffer=paint
  }
  function tuft(tip,w){
    for(let j=0;j<7;j++){
      const p=add(tip,polar(w*between(.22,.86),j*2.4,w*between(-.13,.12)))
      const h=between(.31,.63)*w
      rod(lift(tip,-.27),p,[.041,.007],bark,4)
      needles(p,h*1.31,.38*h,h)
    }
  }
  at([-5.04,1.06,.16],0,()=>{
    const trunk=[[.2,-.54,0],[0,.33,0],[-.42,.78,.06],[-.85,1.33,.27],[-.754,1.93,.34],
      [-.24,2.61,.244],[-.184,3.14,-.016],[-.46,3.68,-.22],[-1.02,4.32,-.215],
      [-1.06,4.93,-.38],[-.58,5.35,-.56],[-.13,5.68,-.47],[.57,5.87,-.23]]
    limb(trunk,[.412,.341,.329,.295,.26,.216,.203,.163,.123,.11,.084,.055,.016])
    for(let i=0;i<5;i++){
      const a=i*1.31
      limb([trunk[1],polar(.513,a,.163),polar(1.03,a,-.34)],[.161,.107,.021])
    }
    const branches=[
      [4,[[-1.29,2.08,.45],[-1.9,2.05,.79],[-2.29,2.4,.92],[-3.08,2.46,.94]],.153,1.12],
      [5,[[.16,2.98,.86],[.27,3.12,1.35],[.694,3.25,1.85]],.094,.72],
      [6,[[-.736,3.24,-.64],[-1.48,3.03,-.92],[-1.801,3.446,-1.17],[-2.8,3.57,-1.27]],.115,.98],
      [7,[[.18,4.04,.11],[.342,4.51,.18],[.975,4.69,.7]],.093,.953],
      [8,[[-1.84,4.45,-.054],[-2.36,4.33,.412],[-2.62,4.799,.515],[-3.12,4.94,.85]],.092,1.01],
      [8,[[-1.38,4.421,.47],[-1.42,4.616,.99],[-1.149,4.833,1.34]],.059,.66],
      [9,[[-1.622,5.372,-.57],[-1.87,5.85,-.82],[-2.37,6.028,-.822]],.067,.79],
      [10,[[-.86,5.92,-.748],[-.55,6.308,-.77],[-.641,6.934,-.62]],.068,.989]
    ]
    for(const [index,arr,r,w] of branches){
      const points=[trunk[index],...arr]
      limb(points,points.map((_,i)=>r*(1-i*.919/arr.length)))
      tuft(lift(arr.at(-1),.17),w)
      const start=arr[0],mid=lift(start,.221),tip=add(mid,[between(-.53,.396),.18,between(-.16,.84)])
      limb([start,mid,tip],[.062,.032,.012])
      tuft(lift(tip,.09),w*.613)
    }
    tuft(lift(trunk.at(-1),.2),1.142)
  })
  part("苍松")
  function brush(x,y,z,scale,turn,blossoms){
    at([x,y,z],turn,()=>{
      function sprig(p,a,e,l,r,n){
        const step=(d,f,m)=>[cos(d)*l*m*cos(f),sin(f)*l*m,sin(d)*l*m*cos(f)]
        const m=add(p,step(a,e,.57))
        const q=add(m,step(a+between(-.56,.43),e+between(-.44,.53),.55))
        if(n===0)buffer=filigree
        if(n>1)limb([p,m,q],[r,.626*r,.42*r])
        else tube([p,m,q],[r,r*.698,.0012],ink,3)
        if(n===0){
          if(blossoms&&rnd()<.5){
            const col=pick([0x9d4033,0xb54f43,0xb86149,0x943527])
            oval(m,.026,.024,.026,col,5)
            if(rnd()>.5)oval(add(m,[.046,.022,.026]),.016,.017,.017,col,4)
          }
          buffer=paint
          return
        }
        const off=between(.31,.74)
        sprig(q,a+between(-.28,.37),e+between(-.32,.28),l*between(.56,.85),r*.521,n-1)
        sprig(m,a+pick([-1,1])*between(.64,1.35),min(1.31,e+off),l*between(.47,.68),r*.526,n-1)
        if(n<=2&&rnd()<.47)sprig(q,a+1.78,e-.25,l*.49,r*.501,n-1)
      }
      const tree=[[0,-.28,0],[-.33,.63,.16],[-.18,1.09,-.14],[.277,1.45,-.31],[.36,2.061,-.17],
        [.828,2.6,-.387],[.599,3.26,-.28],[.83,3.81,-.23],[.712,4.09,-.17]].map(p=>mul(p,scale))
      limb(tree,[.246,.218,.194,.153,.135,.099,.06,.041,.021].map(x=>x*scale))
      for(const [k,a,e,l] of [[2,.48,.71,1.411],[3,-.24,.16,1.468],[3,1.86,.682,.841],[4,3.436,.841,1.073],
        [5,2.768,1.15,.987],[5,.282,.56,1.223],[6,-.748,.7,1.01],[7,2.72,.651,.825],[8,.556,.982,.859]]){
        sprig(tree[k],a,e,l*scale,.069*scale,k>6?3:4)
      }
    })
  }
  brush(5.01,1.14,.11,.915,.26,true)
  part("江梅")
  brush(2.53,1.04,-4.27,.83,.881,false)
  brush(-3.6,.83,-3.392,.581,1.75,false)
  part("寒枝")
  // The two guests. Their shoulders face one another while their glances turn
  // towards the arriving boat. The servant kneels further back by the coals.
  const flesh=0xcd966e,blush=0xb37656,hair=0x191d22,lip=0x894b3d,cream=0xdad2be
  const blue=0x35485a,rust=0x85503a,taupe=0x847466,deep=0x243241,celadon=0xb5c6bb
  const ground=floor+.047
  const heads=[]
  function localHead(build){
    const save=[X,Y,Z,C,S]
    ;[X,Y,Z,C,S]=[0,0,0,1,0]
    build()
    ;[X,Y,Z,C,S]=save
  }
  function head(p,a,who){
    const child=who===2,aged=who===0
    const keep=buffer;buffer=batch()
    const loc=world(p),heading=Math.atan2(S,C)+a
    // The sculptures have their own pivots so small gestures need no re-upload.
    localHead(()=>{
      const base=[0,0,0],width=child?1.058:1
      const form=[
        [-.118,.023,.029,0,.052,.69],[-.104,.057,.06,0,.026,.86],[-.073,.079,.088,0,.009,.96],
        [-.036,.091,.101,0,.002,1],[.008,.095,.106,0,0,1],[.048,.095,.11,0,-.001,.99],
        [.094,.083,.102,0,-.006,.92],[.117,.063,.08,0,-.01,.84],[.137,0,0]
      ]
      loft(base,form.map(([y,r,...rest])=>[y,r*width,...rest]),child?0xd9a179:flesh,22)
      const tip=child?.119:.128
      loft([0,-.023,.101],[[.049,.007,.005],[.031,.009,.008,0,.001],[.002,.012,.011,0,tip-.112],
        [-.011,.017,.014,0,.006],[-.017,.011,.006]],flesh,9)
      for(const side of [-1,1]){
        const px=u=>u*side*width
        oval([px(.094),-.019,-.002],.017,.032,.021,flesh,8)
        tube([[px(.106),-.022,.004],[px(.108),-.008,.006],[px(.103),-.004,.012]],[.002,.003,.0014],blush,4)
        const eyebrow=[[.014,.025,.108],[.031,.03,.104],[.052,.033,.092],[.069,.032,.074]]
        tube(eyebrow.map(([x,y,z])=>[px(x),y+(child?.007-.008*x/.067:.004-.003*x/.067),z]),[.0018,child?.0034:.0044,.003,.0008],aged?0x443831:hair,6)
        const eye=[[.017,.001,.1057],[.029,.0042,.1024],[.042,.0045,.0957],[.055,.0027,.0867],[.061,.006,.0821]]
        tube(eye.map(([x,y,z])=>[px(x),y,z]),[.0013,.0028,.003,.0021,.0005],hair,6)
        const iris=child?.037:.034
        oval([px(iris),.0006,.1],.0054,.0047,.0025,hair,6)
        oval([px(iris)-.0018,.0014,.1025],.001,.001,.0005,cream,5)
        if(aged)tube([[px(.027),-.009,.102],[px(.041),-.011,.096],[px(.06),-.007,.08]],[.0008,.0014,.0004],blush,4)
        if(!child){
          const twig=[[.092,.061,.03],[.092,.015,.031],[.087,-.026,.041],[.081,-.052,.041]]
          tube(twig.map(([x,y,z])=>[px(x),y,z]),[.016,.011,.008,.0016],hair,6)
          const moustache=[[.004,-.046,.104],[.017,-.047,.106],[.035,-.055,.099],[.049,-.061,.088],[.057,-.076,.084]]
          tube(moustache.map(([x,y,z])=>[px(x),y,z]),[.003,.006,.005,.004,.0005],aged?0x42352e:hair,7)
          if(aged){
            const jaw=[[.081,-.047,.038],[.061,-.093,.05],[.034,-.125,.056],[.019,-.182,.079],[.011,-.201,.089]]
            tube(jaw.map(([x,y,z])=>[px(x),y,z]),[.007,.013,.012,.007,.0004],0x403633,6)
          }
        }
      }
      tube([[-.028,-.057,.096],[-.016,-.063,.101],[0,-.064,.101],[.015,-.062,.101],[.029,-.057,.095]],[.0006,.0028,.0035,.0029,.0006],lip,6)
      if(!child){
        const extent=aged?.21:.158
        loft(base,[[-extent,.001,.002,0,.098],[-extent+.036,.019,.022,0,.078,.68],
          [-.117,.04,.036,0,.065,.75],[-.095,.043,.024,0,.074,.96],[-.082,.017,.007,0,.092]],aged?0x433937:hair,13,.026)
        if(aged)for(let j=-2;j<=2;j++)tube([[j*.009,-.094,.094],[j*.012,-.13,.095],[j*.006,-.19,.089],[j*.003,-.217+rnd()*.027,.1]],[.001,.0016,.0011,.0002],j===1?0x8c8274:hair,4)
      }
      loft([0,0,-.034],[[.007,.092,.067],[.052,.104,.122,0,.022],[.094,.098,.126,0,.026],[.143,.074,.096],[.161,0,0]],hair,18)
      if(child){
        for(const s of [-1,1]){
          const bun=[s*.078,.121,-.047]
          oval(bun,.054,.054,.055,hair,10)
          tube([[s*.072,.103,-.012],[s*.096,.092,-.033],[s*.122,.087,-.073]],[.006,.009,.008],0x9c493b)
          tube([[s*.121,.089,-.064],[s*.126,.055,-.098],[s*.11,.009,-.128]],[.005,.004,.0015],0xb2614a,4)
          tube([[s*.091,.065,.045],[s*.084,.035,.053],[s*.083,.005,.053]],[.017,.009,.001],hair)
        }
        for(let j=-2;j<=2;j++)tube([[.031*j,.094,.075],[.027*j,.069,.094-.005*j*j],[.026*j-.015,.056+abs(j)*.003,.105-.005*j*j]],[.024,.018,.002],hair)
      }else if(aged){
        loft(base,[[.048,.105,.128,0,-.009],[.073,.113,.134,0,-.012],[.091,.111,.134,0,-.013],
          [.126,.118,.134,0,-.024],[.208,.092,.112,0,-.048],[.225,.071,.084,0,-.054],[.228,0,0,0,-.054]],0x202737,12,.013)
        loft(base,[[.047,.106,.131,0,-.008],[.067,.116,.137,0,-.012],[.074,.113,.136,0,-.01]],hair,16)
        for(const s of [-1,1]){
          const t=[[s*.02,.072,.122],[s*.069,.109,.09],[s*.099,.161,.03],[s*.085,.218,-.055]]
          tube(t,[.007,.006,.004,.002],0x414351,4)
          tube([[s*.048,.084,-.122],[s*.078,.008,-.145],[s*.074,-.116,-.15],[s*.08,-.208,-.169]],[.021,.02,.018,.011],ink,4)
        }
        oval([0,.063,.126],.011,.012,.006,0x61746d,7)
      }else{
        loft(base,[[.047,.106,.126,0,-.007],[.069,.11,.127,0,-.007],[.125,.103,.119,0,-.018],
          [.167,.081,.09,0,-.026],[.186,0,0,0,-.03]],hair,18,.012)
        oval([0,.188,-.03],.043,.035,.045,0x202731)
        loft([0,.193,-.03],[[-.025,.053],[.011,.049],[.022,.026]],0x30343a)
        rod([-.12,.195,-.031],[.133,.183,-.042],.0042,bronze)
        oval([.131,.183,-.042],.009,.009,.009,gold,6)
        loft(base,[[.042,.106,.126,0,-.006],[.069,.113,.131,0,-.008],[.079,.109,.128,0,-.008]],0x353337,18)
        oval([0,.062,.124],.012,.012,.008,bronze)
      }
    })
    flush(buffer,wash,'一顾')
    const node=group.children.at(-1)
    node.position.set(...loc)
    node.rotation.order='YXZ'
    node.rotation.y=heading
    heads.push({node,heading,who})
    buffer=keep
  }
  // Sleeves lie on elliptical sections perpendicular to the forearm. A little
  // extra fullness below the wrist lets the garment fall past the hand.
  function sleeve(rows,c,trim){
    function row([x,y,z,rx,ry],v,col){
      return Array.from({length:15},(_,i)=>{
        const u=i*tau/15,f=1+.058*sin(u*4+z*3.4)
        return [[x+rx*cos(u)*f,y+ry*sin(u)*f,z],v*(.85+.14*sin(u)+.077*sin(u*4)),col]
      })
    }
    const a=rows.at(-2),b=rows.at(-1),near=t=>a.map((v,j)=>v+(b[j]-v)*t)
    const inside=(s,z)=>[b[0],b[1],b[2]+z,b[3]*s,b[4]*s]
    connect([...rows.slice(0,-1).map((r,i)=>row(r,i?.94:.75,c)),row(near(.732),1,c),row(near(.75),1,trim),row(near(.962),1,trim),
      row(b,1,cream),row(inside(.86,.004),.87,cream),row(inside(.78,-.017),.54,wood),row(inside(.11,-.064),.28,deep)],c)
  }
  function palm(p,s,raised){
    tube([add(p,[s*.027,-.018,-.088]),add(p,[s*.009,.001,-.046]),p],[.024,.029,.036],flesh,9)
    oval(p,.041,.037,.073,flesh,10)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.017
      tube([add(p,[x,.002,.026]),add(p,[x,.001,.064]),add(p,[x*.93,raised?.026:-.018,.086-abs(j-1)*.006])],[.011,.009,.0067],flesh,6)
    }
    tube([add(p,[-s*.021,.004,.003]),add(p,[-s*.042,.02,.043]),add(p,[-s*.039,.037,.065])],[.017,.013,.009],flesh)
  }
  function cup(p,r=.058){
    const u=r/.058
    loft(p,[[0,.024],[.009,.025],[.013,.031],[.028,.049],[.054,.058],[.058,.055],[.051,.052],[.026,.04],[.01,.017]]
      .map(([y,r])=>[y*u,r*u]),celadon,16)
    loft(p,[[.047*u,.051*u],[.05*u,0]],0x966031,16)
    loft(p,[[.042*u,.054*u],[.045*u,.055*u]],jade,16)
  }
  function scholar(who){
    const aged=who===0,c=aged?blue:taupe,trim=aged?deep:0x524439,k=-1
    const p=[aged?-1.04:1.04,ground,.12]
    shade([p[0],ground+.002,p[2]],1.74,1.79,.98)
    at(p,(aged?1:-1)*1.482,()=>{
      // A continuous gathered robe from the sitting mat to the shoulders.
      loft(origin,[[.003,.423,.409,0,.124,.57],[.046,.442,.434,.013,.148,.71],
        [.146,.389,.368,-.011,.122,.96],[.23,.302,.289,.01,.08,.91],
        [.321,.213,.19,0,.039,.8],[.389,.182,.157,0,.028,.82],
        [.54,.213,.164,0,.038,.96],[.673,.227,.142,0,.036,1],
        [.738,.142,.124,0,.031,1],[.753,.096,.113,0,.034,.97],[.751,0,0]],c,28,.057)
      for(const s of [-1,1]){
        const knee=[s*.236,.128,.302]
        loft(knee,[[-.115,.132,.161,0,.01,.53],[-.053,.19,.218,0,.013,.81],[.049,.163,.218,0,.025,.86],
          [.118,.133,.145,0,.055,1],[.143,.072,.085,0,.053,1.09],[.148,0,0,0,.057]],c,18,.043)
        tube([[s*.207,.237,.414],[s*.144,.18,.478],[s*.043,.117,.503],[-s*.1,.075,.519]],
          [.011,.017,.025,.003],trim,7)
      }
      loft([0,0,.037],[[.321,.222,.198],[.362,.199,.184],[.387,.198,.184],[.408,.191,.169]],trim,20,.023)
      loft([0,0,.037],[[.376,.204,.19],[.386,.199,.187]],aged?bronze:0x96704a,22)
      loft([0,.746,.042],[[-.058,.065,.074],[.123,.06,.061]],flesh)
      // Each lapel sits over the preceding layer and tucks into the waist.
      loft([0,0,.047],[[.697,.123,.095],[.738,.139,.125],[.781,.096,.092],[.791,.071,.072]],trim,22)
      loft([0,0,.047],[[.764,.1,.084],[.79,.087,.084],[.805,.071,.075],[.805,.061,.061]],cream,22)
      for(const s of [-1,1]){
        const wrap=[
          [[s*.071,.792,.111],[s*.102,.764,.118]],
          [[s*.017,.689,.209],[s*.079,.68,.195]],
          [[-s*.013,.646,.218],[s*.05,.626,.209]],
          [[-s*.039,.598,.217],[s*.026,.565,.216]],
          [[-s*.093,.521,.188],[-s*.044,.486,.209]],
          [[-s*.151,.464,.136],[-s*.105,.424,.187]],
          [[-s*.19,.396,.064],[-s*.17,.372,.129]]
        ]
        if(s===1)wrap.splice(3)
        connect(wrap.map(([p,q])=>{
          const delta=s===1?-.004:.002
          const band=t=>add(mix(p,q,t),[0,0,delta+.004*sin(pi*t)])
          return [[band(0),1,cream],[band(.153),1,cream],[band(.179),1,trim],[band(.849),1,trim],
            [band(.873),1,aged?0x617681:0xb69263],[band(.928),1,aged?0x617681:0xb69263],[band(.94),1,trim],[band(1),1,trim]]
        }),trim,false)
      }
      for(const s of [-1,1]){
        if(s===k){
          const h=aged?.567:.467
          sleeve([[s*.217,.598,-.11,.017,.041],[s*.225,.537,.013,.132,.158],
            [s*.284,.417,.129,.132,.192],[s*.275,.36,.247,.128,.201],
            [s*.232,h-.108,.35,.126,.198],[s*.166,h-.072,.427,.113,.159]],c,trim)
          const hand=[s*.157,h,.471]
          palm(hand,s,true)
          if(aged)cup(add(hand,[0,.021,.038]),.064)
          else cup(add(hand,[0,.021,.038]))
        }else{
          sleeve([[s*.212,.582,-.13,.026,.054],[s*.233,.551,-.052,.116,.151],
            [s*.256,.446,.084,.128,.182],[s*.286,.321,.21,.142,.153],
            [s*.25,.299,.309,.133,.13],[s*.196,.292,.383,.127,.104]],c,trim)
          const hand=[s*.181,.303,.407]
          palm(hand,s,false)
        }
      }
      head([0,aged?.908:.891,.062],aged?-.523:.687,who)
    })
  }
  function servant(){
    const p=[.142,ground,-1.226],c=rust,trim=0x59382e
    shade([p[0],floor+.005,p[2]],1.54,1.33,.96)
    at(p,-.51,()=>{
      loft(origin,[[.002,.29,.311,0,-.06,.6],[.103,.297,.304,0,-.024,.82],[.212,.187,.174,0,0,.83],
        [.334,.151,.126,0,.04,.89],[.494,.163,.127,0,.107],[.553,.132,.111,0,.126],[.592,.054,.074,0,.151]],c,19,.055)
      for(const s of [-1,1]){
        oval([.123*s,.096,.171],.145,.111,.19,trim,12)
        sleeve([[s*.136,.433,.057,.051,.089],[s*.171,.409,.116,.084,.114],[s*.192,.299,.217,.094,.116],
          [s*.161,.263,.306,.086,.103],[s*.143,s<0?.235:.317,.377,.071,.074]],c,trim)
        oval([s*.137,s<0?.257:.35,.406],.029,.029,.058,flesh,8)
      }
      loft([0,0,.143],[[.52,.126,.112],[.558,.126,.107],[.601,.093,.091],[.614,.052,.064]],trim,15)
      loft([0,0,.143],[[.583,.104,.101],[.594,.1,.096]],bronze,15)
      loft([0,0,.157],[[.539,.064],[.709,.052]],flesh)
      loft([0,0,.018],[[.238,.19,.18],[.29,.164,.162]],trim,16)
      head([0,.708,.191],.178,2)
      // A scalloped reed fan in the child's hand.
      const handle=[-.137,.263,.41]
      const hub=add(handle,[-.043,-.061,.067])
      rod(add(handle,[.043,.05,-.053]),hub,.009,bronze)
      for(let j=0;j<12;j++){
        const point=u=>add(hub,[.11*sin(u),-.103*cos(u),.144*cos(u)])
        const a=(j-6)*.169
        const q=point(a),r=point(a+.169)
        buffer.i.push(vertex(hub,0xb98f60),vertex(q,cream),vertex(r,cream))
        rod(hub,q,.0022,bronze,3)
      }
    })
  }
  // The mat, low tray and small celadon flagon.
  const mat=0x6e4139
  box([0,floor+.023,.079],3.234,.04,1.817,mat)
  for(const s of [-1,1]){
    for(const [d,h,c] of [[0,.015,bronze],[.022,.009,0xc3915d],[.079,.011,0xbd8950],[.13,.012,ink]]){
      box([s*(1.574-d),ground-.002,.079],h,.006,1.72, c)
      box([0,ground-.002,.079+s*(.861-d)],3.14,.006,h,c)
    }
    for(let j=-20;j<=20;j++){
      const x=j*.0731
      for(let k=0;k<4;k++){
        const pt=a=>[x+sin(a)*.031,ground+.002,.079+s*.813+.021*cos(a)]
        rod(pt(k*pi/2),pt((k+1)*pi/2),.003,bronze,3)
      }
    }
    for(let j=-29;j<=29;j++){
      const z=j*.03+.08
      rod([s*1.603,ground-.011,z],[s*between(1.658,1.699),floor+.006,z+between(-.014,.014)],.0064,rnd()>.24?0xaa7850:mat,4)
    }
  }
  shade([0,ground+.005,.157],1.401,1.59,.9)
  at([0,ground,.189],0,()=>{
    for(const s of [-1,1]){
      for(const q of [-1,1]){
        shade([s*.283,.008,q*.324],.29,.34,.91)
        tube([[s*.283,.011,q*.324],[s*.264,.055,q*.31],[s*.303,.208,q*.351],[s*.291,.245,q*.34]],[.036,.029,.03,.051],wood,6)
        box([s*.286,.017,q*.323],.091,.026,.082,lacquer)
      }
      box([0,.2,.348*s],.601,.067,.042,grain)
      box([.291*s,.2,0],.043,.067,.711,grain)
    }
    box([0,.24,0],.677,.038,.803,wood)
    box([0,.264,0],.706,.025,.83,lacquer)
    box([0,.281,0],.697,.012,.823,grain)
    const pot=[.035,.287,.118]
    shade(lift(pot,.003),.38,.4)
    loft(pot,[[0,.052],[.014,.054],[.029,.049],[.066,.087],[.116,.093],[.154,.064],[.174,.041],
      [.23,.033],[.245,.049],[.254,.051],[.262,.032],[.262,0]],celadon,22)
    for(const [h,r] of [[.013,.055],[.152,.068],[.175,.042],[.231,.037],[.252,.053]]){
      loft(pot,[[h,r],[h+.005,r]],jade,18)
    }
    oval(lift(pot,.274),.018,.017,.018,jade)
    tube([[.053,.075,0],[.104,.096,0],[.13,.129,0],[.117,.203,0],[.141,.236,0],[.164,.236,0]].map(a=>add(pot,a)),
      [.033,.027,.021,.016,.014,.019],celadon,9)
    tube([[-.037,.179,0],[-.08,.216,0],[-.117,.211,0],[-.143,.172,0],[-.129,.12,0],[-.083,.097,0]].map(a=>add(pot,a)),
      .013,celadon,8)
    cup([-.181,.287,.242])
    shade([-.181,.29,.242],.15,.148)
    // A shallow dish of dried fruit.
    loft([.154,.291,-.086],[[0,.061],[.014,.082],[.029,.099],[.035,.105],[.033,.096],[.017,.074],[.012,0]],celadon,14)
    for(let j=0;j<8;j++)oval(add([.154,.331,-.086],polar(j===7?0:.057,j*.897,j===7?.014:0)),.018,.017,.021,pick([0x884031,0xbb6337,0xc39760]),6)
  })
  // The brazier is offset from both silhouettes. Lit coals are separate
  // from the dark clay so the embers survive even in deep shade.
  const stove=[-.241,ground,-.635]
  at(stove,0,()=>{
    shade([0,.003,0],.857,.827)
    loft(origin,[[0,.127],[.021,.154],[.054,.141],[.178,.171],[.221,.191],[.235,.183],[.223,.148],[.134,.119]],0x594137,17)
    for(const [h,r] of [[.033,.152],[.159,.17],[.219,.197]])loft(origin,[[h,r],[h+.016,r]],bronze,17)
    for(let i=0;i<14;i++){
      const p=polar(.165,tau*i/14,.111)
      oval(p,.019,.03,.017,dark,7)
      buffer=light;oval([p[0]*1.021,p[1],p[2]*1.021],.014,.022,.019,0xf47631,6)
      buffer=paint
    }
    for(let j=0;j<24;j++){
      const p=polar(rnd()*.131,j*2.4,between(.21,.245))
      if(j%3!==1)buffer=light
      oval(p,.036,.024,.035,pick([0xff7225,0xf47724,0xffaa46,0xc94e1a]),6)
      buffer=paint
    }
    for(let j=0;j<3;j++)box(polar(.117,j*tau/3,.25),.044,.089,.053,dark)
    loft(origin,[[.266,.072],[.287,.113],[.33,.142],[.404,.127],[.431,.091],[.449,.077],
      [.466,.095],[.481,.09],[.487,.078],[.503,.044],[.509,0]],0x3c3836,19)
    loft(origin,[[.466,.097],[.48,.097]],bronze,17)
    oval([0,.519,0],.026,.021,.026,wood)
    const handle=[]
    for(let j=0;j<=17;j++)handle.push([.139*cos(pi*j/17),.393+.237*sin(pi*j/17),0])
    tube(handle,.009,bronze,7)
    tube(handle.slice(5,-5),.014,wood,8)
    tube([[.04,.321,.073],[.071,.361,.129],[.072,.431,.154],[.103,.478,.19]],[.046,.034,.027,.026],0x3e3935,10)
    glow([0,.244,.138],1.071,.592,.47)
    glow([.02,.244,.213],.75,.351,.407)
    lamp([0,.351,-.09],.94,2.85,0xff8537)
  })
  lamp([.04,2.419,.487],1.46,3.52,0xffc682)
  scholar(0);scholar(1);servant()
  joinScene()

  const steam=[]
  for(let i=0;i<3;i++){
    const g=new T.BufferGeometry(),mat=new T.MeshBasicMaterial({color:0xffedce,side:T.DoubleSide,transparent:true,opacity:.174,depthWrite:false,vertexColors:true})
    const alpha=[],indices=[]
    for(let j=0;j<=18;j++){
      const u=j/18
      for(let k=0;k<=2;k++)alpha.push(1,1,1,k===1?(1-u)*min(1,9*u):0)
      if(j===18)break
      const p=3*j
      indices.push(p,p+1,p+3,p+1,p+4,p+3,p+1,p+2,p+4,p+2,p+5,p+4)
    }
    g.setIndex(indices)
    g.setAttribute('color',new T.Float32BufferAttribute(alpha,4))
    g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(19*9),3))
    const m=new T.Mesh(g,mat)
    m.frustumCulled=false
    m.position.set(...add(stove,[.103,.478,.19]))
    group.add(m);steam.push(m)
  }
  function tick(t){
    for(let i=0;i<steam.length;i++){
      const buf=steam[i].geometry.attributes.position
      for(let j=0;j<=18;j++){
        const u=j/18,t0=t*1.96-u*7.82+i*1.64
        const x=.126*u*u+.088*u*sin(t0)+sin(2*t0)*.018*u
        const z=.071*u*cos(t0),width=.013+.113*u
        for(let k=0;k<=2;k++)buf.setXYZ(j*3+k,x+(k-1)*width,u*(.47+i*.09),z+sin(i)*width*(k-1))
      }
      buf.needsUpdate=true
    }
    bulbs.forEach(([bulb,v],i)=>{
      bulb.intensity=v*(1+(i===2?.107:.026)*(sin(5.1*t+i)+sin(8.252*t+.47*i)+.4*sin(20*t)))
    })
    for(const {node,heading,who} of heads){
      const glance=pow(.5+.5*cos(.52*t-who*.83),4)
      node.rotation.y=heading+.039*sin(t*.619+who*3)+glance*[-.282,.193,.223][who]
      node.rotation.x=(who===2?.344:who===0?-.028:.059)+.025*sin(t*.902+who*2)-glance*(who===2?.187:.041)
      node.rotation.z=.028*cos(t*.493+who)
    }
  }
  group.userData.tick=tick
  tick(0)
  return group
}
