/* 金石庭。An imagined open-air court. The geometry and arrangement are
 * illustrative. Only the paired fundamentals below come from measurements.
 * Local origin sits below the central bracket. +Z faces the audience. */
// Selected middle-tier yong bells, ordered here by ascending zhenggu pitch.
// Nishiguchi & Naito, J. Acoust. Soc. Jpn. 54(9), p.672 fig.2 (1998).
// https://www.jstage.jst.go.jp/article/jasj/54/9/54_KJ00001451105/_pdf/-char/ja#page=2
// Catalogue number in that figure, zhenggu Hz, cegu Hz. No temperament fitting.
const shanBellPairs=[
  ['M-3-10',191.9,243.1],['M-3-9',216.2,272.1],['M-3-8',256.4,304.0],['M-3-7',285.3,344.8],
  ['M-3-6',319.3,380.8],['M-1-10',321.2,405.4],['M-2-9',379.1,470.8],['M-1-9',379.7,473.5],
  ['M-1-8',425.7,535.8],['M-3-5',427.2,516.0],['M-1-7',504.3,599.0],['M-2-7',510.4,602.8],
  ['M-1-6',568.0,692.4],['M-3-4',577.2,689.6],['M-1-5',635.7,765.6],['M-3-3',642.3,776.7],
  ['M-3-2',721.0,899.0],['M-2-4',852.5,1023.0],['M-1-4',863.9,1035.7],['M-1-3',1147.8,1384.9],
  ['M-2-3',1160.0,1381.0],['M-2-2',1300.0,1546.0],['M-1-2',1324.6,1523.3],['M-1-1',1777.4,2127.1]
]
window.ShanBronze=function ShanBronze(T,root){
  'use strict'
  const {PI,sin,cos,hypot,max,min,abs,pow}=Math,tau=2*PI
  let seed=730116
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const R=(a,b)=>a+rnd()*(b-a),pick=a=>a[Math.floor(rnd()*a.length)]
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
  const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
  const mix=(a,b,k)=>add(mul(a,1-k),mul(b,k))
  const unit=a=>mul(a,1/(hypot(...a)||1))
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const up=[0,1,0],lift=(p,h)=>[p[0],p[1]+h,p[2]]
  const ink=0x172c36,tar=0x261f24,oak=0x61372c,wood=0x492e26,red=0x983727,lac=0xbd492c,
    rust=0x723226,bronze=0x9d6a38,gold=0xd79d50,light=0xf3c77a,teal=0x205656,jade=0x427571,
    tile=0x375b61,milk=0xf4d899,stone=0xb9a78e,grey=0x887862,ash=0x5e544a
  const blocks=[],bells=[],moving=[]
  function map(w,h,draw,grain=0){
    const el=document.createElement('canvas');el.width=w;el.height=h
    const g=el.getContext('2d');draw(g,w,h)
    if(grain){
      const raw=g.getImageData(0,0,w,h)
      for(let i=0;i<raw.data.length;i+=4){
        const s=grain*(rnd()-.5)
        raw.data[i]+=s;raw.data[i+1]+=s;raw.data[i+2]+=s
      }
      g.putImageData(raw,0,0)
    }
    const t=new T.CanvasTexture(el)
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=5;t.colorSpace=T.SRGBColorSpace
    return t
  }
  const weather=map(384,384,(g,w,h)=>{
    g.fillStyle='#edeae6';g.fillRect(0,0,w,h)
    for(let i=0;i<680;i++){
      g.fillStyle=pick(['#34211719','#dcab7e17','#55413923','#ffffea75'])
      g.fillRect(R(0,w),R(0,h),R(.31,3.8),R(3,83))
    }
  },39)
  const srgb=0xffffff
  const mats=new Map()
  function batch(name,map,mode='solid'){
    const unlit=mode==='light'||mode==='shadow'||mode==='glow'
    const m=new (unlit?T.MeshBasicMaterial:T.MeshLambertMaterial)({map:map||null,side:T.DoubleSide,vertexColors:true})
    if(mode==='shadow'||mode==='glow'){
      m.transparent=true;m.depthWrite=false
      if(mode==='glow')m.blending=T.AdditiveBlending
    }
    const bin={name,m,mode,p:[],uv:[],c:[],i:[]};mats.set(name,bin)
    return bin
  }
  const frame=batch('朱漆乌木',weather)
  const brass=batch('金石',weather)
  brass.m=new T.MeshPhongMaterial({map:weather,vertexColors:true,side:T.DoubleSide,specular:0xa1a589,shininess:26})
  const contact=batch('檐阴',map(128,128,g=>{
    const v=g.createRadialGradient(64,64,0,64,64,63)
    v.addColorStop(0,'#170f11ed');v.addColorStop(.49,'#27181a81');v.addColorStop(1,'#23151200')
    g.fillStyle=v;g.fillRect(0,0,128,128)
  }),'shadow')
  const bloom=batch('烛晕',map(96,96,g=>{
    const v=g.createRadialGradient(48,48,0,48,48,47)
    v.addColorStop(0,'#ffca5ec2');v.addColorStop(.31,'#ff952872');v.addColorStop(1,'#e0650000')
    g.fillStyle=v;g.fillRect(0,0,96,96)
  }),'glow')
  let X=0,Y=0,Z=0,C=1,S=0,b=frame
  const colors=new Map()
  const world=([x,y,z])=>[X+C*x+S*z,Y+y,Z+C*z-S*x]
  function at(x,y,z,a,fn){
    const save=[X,Y,Z,C,S]
    ;[X,Y,Z]=world([x,y,z]);[C,S]=[C*cos(a)-S*sin(a),S*cos(a)+C*sin(a)]
    fn()
    ;[X,Y,Z,C,S]=save
  }
  function block(x,z,w,d){
    const a=world([x-w/2,0,z-d/2]),q=world([x+w/2,0,z+d/2])
    blocks.push([min(a[0],q[0]),max(a[0],q[0]),min(a[2],q[2]),max(a[2],q[2])])
  }
  function vertex([x,y,z],c,k=1,u=0,v=0){
    if(!colors.has(c))colors.set(c,new T.Color(c).toArray())
    const n=b.p.length/3,col=colors.get(c)
    b.p.push(X+C*x+S*z,Y+y,Z+C*z-S*x)
    b.c.push(k*col[0],k*col[1],k*col[2])
    if(b===frame||b===brass)b.uv.push(x*.76+z*.69+y*.016,y*.371+z*.144)
    else b.uv.push(u,v)
    return n
  }
  function face(a,q,r,s){b.i.push(a,q,r,a,r,s)}
  function quad(a,q,r,s,c,k=1,w=1,h=1){
    face(vertex(a,c,k,0,0),vertex(q,c,k,w,0),vertex(r,c,k,w,h),vertex(s,c,k,0,h))
  }
  function pane(bin,x,y,z,w,h,c=srgb,k=1,U=1,V=1){
    b=bin
    quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c,k,U,V)
    b=frame
  }
  function plane(bin,x,y,z,w,d,c=srgb,k=1,U=1,V=1){
    b=bin
    quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,k,U,V)
    b=frame
  }
  function shade(x,y,z,w,d,k=.71){plane(contact,x,y+(y<.1?.032:.013),z,w,d,srgb,k)}
  function box(x,y,z,w,h,d,c,k=1){
    const m=y+h,j=z-d*.5,f=z+d*.5,l=x-w*.5,r=x+w*.5
    const p=[l,y,j],q=[r,y,j],u=[r,y,f],v=[l,y,f],A=[l,m,j],B=[r,m,j],D=[r,m,f],E=[l,m,f]
    quad(v,u,D,E,c,k);quad(q,p,A,B,c,k*.95)
    quad(p,v,E,A,c,k);quad(u,q,B,D,c,k)
    quad(A,E,D,B,c,k*1.02);quad(p,q,u,v,c,k*.66)
  }
  function beam(a,d,w,h,c,k=1){
    const axis=unit(sub(d,a)),u=unit(cross(axis,abs(axis[1])<.991?up:[0,0,1])),v=unit(cross(u,axis))
    const corners=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>add(p,add(mul(u,i*w*.5),mul(v,j*h*.5))))
    const p=corners(a),q=corners(d)
    for(let i=0;i<4;i++){
      const t=(i+1)%4;quad(p[i],p[t],q[t],q[i],c,i===0?k*.66:k)
    }
    quad(p[3],p[2],p[1],p[0],c,k);quad(...q,c,k)
  }
  function turn(x,y,z,levels,c,n=10){
    let prev
    for(const [dy,r,k=1,t=c] of levels){
      if(r===0&&prev){
        const p=vertex([x,y+dy,z],t,k)
        for(let j=0;j<n;j++)b.i.push(prev[j],prev[(j+1)%n],p)
        break
      }
      const row=[]
      for(let j=0;j<n;j++){
        const a=j*tau/n
        row.push(vertex([x+r*sin(a),y+dy,z+r*cos(a)],t,k))
      }
      if(prev)for(let j=0;j<n;j++){const l=(j+1)%n;face(prev[j],prev[l],row[l],row[j])}
      prev=row
    }
  }
  const verdant=0x40685e,black=0x122b2d,tarnish=0x31504c,copper=0xb28049
  const headroom=new T.Group()
  headroom.name='三簴';root.add(headroom)
  function path(g,pts,color,w){
    g.beginPath()
    for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
    g.strokeStyle=color;g.lineWidth=w;g.stroke()
  }
  function key(g,x,y,size,tone,flip=1){
    g.save();g.translate(x,y);g.scale(size*flip,size)
    path(g,[-.5,.481,.482,.481,.482,-.471,-.471,-.471,-.471,.284,.287,.284,.287,-.273,-.276,-.273,-.276,.074,.072,.074,.072,-.081],tone,.082)
    g.restore()
  }
  // A confronting pair of horned profiles with curling brows around an eye.
  function mask(g,x,y,w,h){
    g.save();g.translate(x,y);g.scale(w/256,h/148)
    for(const f of [-1,1]){
      g.save();g.scale(f,1)
      const lead='#d3a866',rusty='#8c6c3d'
      function curve(pts){
        path(g,pts,'#152d30',12);path(g,pts,lead,6.3);path(g,pts,rusty,3)
      }
      curve([8,-20,21,-41,57,-41,68,-53,44,-53,44,-34,93,-34,115,-61,14,-61,14,-49,27,-49])
      curve([13,-1,31,-24,73,-24,88,-12,88,16,78,29,53,29,53,39,91,39,105,25,105,-2,114,-2,114,44,97,59,24,59,24,48,37,48])
      curve([4,-55,4,15,21,36,21,43,9,43,9,29,18,12,23,0])
      g.fillStyle='#132d30';g.beginPath();g.ellipse(54,1,24,17,0,0,tau);g.fill()
      g.strokeStyle=lead;g.lineWidth=5;g.stroke()
      g.fillStyle='#b98e46';g.beginPath();g.arc(51,0,8,0,tau);g.fill()
      g.fillStyle='#f1cd8b';g.beginPath();g.arc(49,-4,3,0,tau);g.fill()
      key(g,110,-29,22,lead)
      g.restore()
    }
    g.restore()
  }
  function watermarks(g,w,h,n){
    for(let j=0;j<n;j++){
      const x=R(0,w),y=R(0,h)
      const r=R(1,19)
      g.fillStyle=pick(['#d1a76718','#18343030','#6085702f','#2f958844','#d6a95524'])
      for(let k=0;k<8;k++){
        g.beginPath();g.arc(x+R(-1,1)*r,y+R(-1,1)*r,R(.68,.51*r),0,tau);g.fill()
      }
    }
  }
  // (horizontal position on the shell, height above the lip). Both flanks
  // demonstrate the same second mode. Use the same coordinates for the
  // inlay, picking and wave origin, including when the bell is swinging.
  const faces=[[0,.225],[.56,.25],[-.56,.25]]
  const skin=map(768,1024,(g,w,h)=>{
    const v=g.createLinearGradient(0,0,w,67)
    ;['#203537','#52745c','#9f8057','#507766','#344e40','#293f3d','#6f6747','#243436'].forEach((a,i)=>v.addColorStop(i/7,a))
    g.fillStyle=v;g.fillRect(0,0,w,h)
    watermarks(g,w,h,1760)
    function rule(y,h){
      g.fillStyle='#162e32';g.fillRect(0,y-7,w,h+13)
      g.fillStyle='#9f7848';g.fillRect(0,y-2,w,h+5)
      g.fillStyle='#cfac6d';g.fillRect(0,y,w,3)
      g.fillStyle='#534731';g.fillRect(0,y+h,w,3)
    }
    for(let y of [22,137,302,482,648,869,987])rule(y,9)
    for(let j=0;j<6;j++)mask(g,(j+.5)*128,86,127,92)
    for(const i of [222,398,574]){
      for(let j=0;j<24;j++)key(g,(j+.5)*32,i+45,29,'#d8c27f8d',j%2?1:-1)
      for(let j=0;j<24;j++)key(g,(j+.5)*32,i-39,29,'#d8c27f95',j%2?-1:1)
      for(let j=0;j<6;j++){
        const x=w*(.5+.5*[-.753,-.522,-.269,.269,.522,.753][j])
        g.fillStyle='#162c32';g.beginPath();g.arc(x,i,39,0,tau);g.fill()
        g.strokeStyle='#997148';g.lineWidth=5;g.stroke()
      }
    }
    g.fillStyle='#182c2d';g.fillRect(307,149,154,498)
    g.strokeStyle='#d3a768';g.lineWidth=5;g.strokeRect(311,149,146,496)
    for(let j=0;j<4;j++)mask(g,384,217+j*123,128,116)
    for(let j of [0,1])mask(g,184+400*j,762,336,191)
    for(const [u,t] of faces){
      const x=w*(.5+.498*u),y=h*(1-t),r=u?39:49
      g.fillStyle='#60442a';g.beginPath();g.arc(x,y,r+6,0,tau);g.fill()
      g.lineWidth=6;g.strokeStyle='#efd08c';g.stroke()
      g.fillStyle='#e7b869';g.beginPath();g.arc(x,y,r*.59,0,tau);g.fill()
    }
    for(let j=0;j<12;j++)key(g,(j+.5)*64,934,59,'#d8b36d',j%2?-1:1)
    watermarks(g,w,h,500)
  },47)
  const pattern=batch('兽面纹',map(768,128,(g,w,h)=>{
    g.fillStyle='#192f2d';g.fillRect(0,0,w,h)
    for(let i=0;i<4;i++){
      mask(g,(i+.5)*192,64,164,110)
      for(let j=0;j<5;j++)key(g,i*192+10,16+24*j,19,'#d4954c')
    }
    for(let j of [1,6,121,126]){g.fillStyle='#cf9d57';g.fillRect(0,j,w,2)}
    watermarks(g,w,h,166)
  },28))
  function seal(source,parent,surface,label,shadow=true){
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(source.p,3))
    geom.setAttribute('color',new T.Float32BufferAttribute(source.c,3))
    geom.setAttribute('uv',new T.Float32BufferAttribute(source.uv,2))
    geom.setIndex(source.i)
    geom.computeVertexNormals()
    geom.computeBoundingSphere()
    const obj=new T.Mesh(geom,surface)
    obj.name=label;obj.receiveShadow=obj.castShadow=shadow
    parent.add(obj)
    return obj
  }
  function fillet(points,radii,c,n=7,k=1){
    let row,axis
    for(let i=0;i<points.length;i++){
      const t=unit(sub(points[min(i+1,points.length-1)],points[max(i-1,0)]))
      const v=unit(cross(t,axis||(abs(t[1])<.85?up:[1,0,0])))
      axis=unit(cross(v,t))
      const r=typeof radii==='number'?radii:radii[i],now=[]
      for(let j=0;j<n;j++){
        const a=j*tau/n
        now.push(vertex(add(points[i],add(mul(axis,r*cos(a)),mul(v,r*sin(a)))),c,k,.22,.748))
      }
      if(row)for(let j=0;j<n;j++){const q=(j+1)%n;face(row[j],now[j],now[q],row[q])}
      row=now
    }
  }
  function oval(p,w,h,d,col,n=9){
    let prev
    for(let i=0;i<=5;i++){
      const v=i*PI/5,a=sin(v),ring=[]
      for(let j=0;j<n;j++){
        const t=tau*j/n
        ring.push(vertex(add(p,[w*a*sin(t),-h*cos(v),d*a*cos(t)]),col,1,.117,.162))
      }
      if(prev)for(let j=0;j<n;j++){const q=(j+1)%n;face(prev[j],prev[q],ring[q],ring[j])}
      prev=ring
    }
  }
  // The pointed oval and upswept mouth are part of the casting. There are
  // separate inner and outer surfaces, the exposed lip and 36 cast bosses.
  function bell(x,y,z,H,[code,voice,sideHz]){
    const meshData={p:[],i:[],uv:[],c:[]},last=b
    const pivot=new T.Group()
    pivot.position.set(x,y,z);headroom.add(pivot)
    b=meshData
    const W=.412*H,D=.27*H,n=40
    function point(a,t,size=1){
      const u=sin(a),v=cos(a),taper=1-.173*t-.048*sin(PI*t)
      const arch=.133*(1-abs(u)**2.156)*(1-t)
      return [W*u*taper*size,H*(t+arch-1.275),D*v*taper*(1-.247*u*u)*size]
    }
    let prev
    const shell=(t,r=1,tint=srgb,value=1,tex=t)=>{
      const row=[]
      for(let j=0;j<n;j++){
        const a=tau*j/n
        row.push(vertex(point(a,t,r),tint,value,.5+.498*sin(a),.001+.998*tex))
      }
      if(prev)for(let j=0;j<n;j++){
        const q=(j+1)%n
        face(prev[j],prev[q],row[q],row[j])
      }
      prev=row
    }
    shell(.935,.917,0x43352a,.586,.423)
    shell(.198,.938,0x725333,.412,.423)
    shell(.011,.95,0x76572f,.841,.423)
    shell(0,.959,light,1.85,.132)
    shell(0,1.009,light,1.923,.132)
    shell(.021,1.018,srgb,1.461)
    shell(.037,1.002)
    for(let i=1;i<=18;i++)shell(.024+i*.052,1,i%2?0xfbf5e8:srgb,R(.978,1.117))
    shell(.981,.973);shell(1,.887,srgb,1.244,.994)
    const lid=vertex([0,-.25*H,0],light,1,.51,.975)
    for(let j=0;j<n;j++)b.i.push(prev[j],prev[(j+1)%n],lid)
    for(const s of [-1,1])for(let i=0;i<6;i++)for(const p of [.44,.605,.78]){
      const u=(i<3?-1:1)*[.269,.522,.753][i<3?2-i:i-3]
      const a=s===1?Math.asin(u):PI-Math.asin(u)
      const A=point(a,p),dir=unit([u*.724,.087,s*cos(Math.asin(u))]),at=d=>add(A,mul(dir,d*H))
      let row
      const U=unit(cross(up,dir)),V=unit(cross(dir,U))
      for(const [d,r,v] of [[-.013,.046,.31],[.011,.046,.72],[.021,.033,.41],[.061,.022,.81],[.066,.017,1.22]]){
        const loop=[]
        for(let j=0;j<8;j++){
          const angle=j*tau/8,P=add(at(d),add(mul(U,H*r*cos(angle)),mul(V,H*r*sin(angle))))
          loop.push(vertex(P,0xc4cbac,v,.215,.083))
        }
        if(row)for(let j=0;j<8;j++){const q=(j+1)%8;face(row[j],row[q],loop[q],loop[j])}
        row=loop
      }
      for(let j=1;j<7;j++)b.i.push(row[0],row[j],row[j+1])
    }
    for(const p of [.038,.151,.863,.974]){
      const path=[]
      for(let j=0;j<=n;j++)path.push(point(j*tau/n,p,1.009))
      fillet(path,(p<.14?.009:.0053)*H,0xffdd8f,4,1.571)
    }
    for(const a of [PI*.5,PI*1.5]){
      const path=[]
      for(let j=0;j<=11;j++)path.push(point(a,j/11,1.003))
      fillet(path,.011*H,0xd8a15b,6,2.26)
    }
    // A simplified yong shank, collar and side loop, hung obliquely
    // in front of the beam. The haft must not intersect the crossbar.
    const shaft=(a,b,r,c)=>fillet([[0,a*H,0],[0,b*H,0]],H*r,c,12,1.35)
    shaft(-.277,.183,.071,0xc1c68a)
    for(const h of [-.265,-.235,-.102,-.035,.144])shaft(h,h+.024,.086,0xffcd76)
    oval([0,.181*H,0],.071*H,.014*H,.071*H,0xb9924a,10)
    const eye=[]
    for(let j=0;j<=12;j++){
      const a=tau*j/12
      eye.push([0,H*(-.066+.067*cos(a)),H*(-.112+.068*sin(a))])
    }
    fillet(eye,.022*H,0xf0d28c,8,1.401)
    b=last
    const tilt=.16,pulse={value:20},origin={value:new T.Vector2(.5,faces[0][1])}
    pivot.rotation.x=tilt
    const m=new T.MeshPhongMaterial({map:skin,bumpMap:skin,bumpScale:.016,side:T.DoubleSide,vertexColors:true,specular:0x879171,shininess:26})
    m.onBeforeCompile=shader=>{
      shader.uniforms.sinceStrike=pulse
      shader.uniforms.strikeUV=origin
      shader.fragmentShader='uniform float sinceStrike; uniform vec2 strikeUV;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        vec2 p=(vMapUv-strikeUV)*vec2(.84,1.);
        float age=sinceStrike;
        float d=length(p),wave=exp(-38.*abs(d-1.385*age));
        totalEmissiveRadiance+=vec3(1.,.57,.134)*(wave*1.6+exp(-6.8*d)+.136)*exp(-2.89*age);
      `)
    }
    seal(meshData,pivot,m,'示意钟 · '+code)
    const points=faces.map(([u,t])=>new T.Vector3(...point(Math.asin(u),t)))
    const marks=faces.map(()=>[]),temp=new T.Vector3()
    function locate(){
      pivot.updateMatrix()
      points.forEach((v,i)=>temp.copy(v).applyMatrix4(pivot.matrix).toArray(marks[i]))
    }
    locate()
    const activity={last:-100,phase:pulse,pivot,H,tilt,locate}
    moving.push(activity)
    const hit=(t,face=0)=>{
      if(!Number.isFinite(t))return
      activity.last=t;pulse.value=0
      const [u,v]=faces[face];origin.value.set(.5+.498*u,v)
    }
    // Retain the resting centre for the existing framing calculation.
    bells.push(Object.assign([...marks[0],voice,hit],{code,sideHz,marks}))
  }
  function ribbon(w,y,z,h,repeat=4){
    pane(pattern,0,y,z,w,h,srgb,1.311,repeat)
    box(0,y-.013,z,w+.017,.019,.026,copper)
    box(0,y+h-.006,z,w+.021,.019,.026,copper)
  }
  function rackBeam(w,y,h,d){
    box(0,y,0,w,h,d,0x73251f)
    for(const s of [-1,1])at(0,0,0,s===1?0:PI,()=>{
      ribbon(w,y+.043,d*.5+.009,h-.086,9)
      for(let k=-1;k<=1;k++){
        const x=(w*.5-.173)*k
        box(x,y-.039,d*.5+.046,.268,h+.084,.109,bronze)
        box(x,y-.031,d*.5+.096,.189,h+.067,.027,tar)
        for(const l of [.048,h-.046]){
          b=brass;oval([x,y+l,d*.5+.124],.057,.057,.028,light,6);b=frame
        }
      }
    })
    for(const s of [-1,1]){
      box(s*w*.5,y-.045,0,.123,h+.078,d+.081,bronze)
      box(s*(w*.5+.087),y-.006,0,.072,h+.03,d+.014,teal)
    }
  }
  function beast(x,y,z,s,k){
    b=brass
    const P=(a,d,h=0)=>[x+s*a*k,y+d*k,z+h*k]
    const neck=[P(0,.11),P(.34,.32),P(.411,.72),P(.778,.878),P(1.29,.751)]
    fillet(neck,[.203*k,.237*k,.212*k,.176*k,.083*k],verdant,11)
    fillet([P(.104,.121),P(.56,.249),P(.666,.637),P(.933,.686),P(1.169,.684)],.058*k,copper,8)
    oval(P(.76,.857),.28*k,.17*k,.216*k,tarnish)
    for(const u of [-1,1]){
      oval(P(.836,.93,u*.191),.082*k,.078*k,.047*k,gold)
      oval(P(.842,.934,u*.229),.036*k,.036*k,.023*k,ink)
      fillet([P(.612,.911,.149*u),P(.49,1.127,.256*u),P(.181,1.185,.27*u),P(.102,1.385,.259*u)],
        [.093*k,.061*k,.049*k,.009*k],gold,7)
      for(let i=0;i<3;i++){
        const a=.031+i*.077
        fillet([P(.431,.481,u*(.207-a*.28)),P(-.168,.7+a*1.4,.181*u),P(-.435,.46+a*1.846,.172*u)],
          [.058*k,.061*k,.016*k],i===1?jade:gold,6)
      }
    }
    fillet([P(.74,.731),P(1.014,.556),P(1.226,.489)],[.099*k,.061*k,.053*k],verdant)
    b=frame
  }
  function pillar(x){
    at(x,0,0,0,()=>{
      box(0,.028,0,.941,.132,1.721,grey)
      box(0,.143,0,.801,.166,1.583,tarnish)
      box(0,.312,0,.862,.067,1.626,bronze)
      box(0,.297,0,.351,6.866,.389,0x682422)
      for(const y of [.461,1.58,2.617,3.265,4.681,5.352,6.32,7.059]){
        box(0,y,0,.435,.14,.468,black)
        box(0,y-.039,0,.448,.042,.479,copper)
        box(0,y+.139,0,.463,.043,.464,bronze)
      }
      for(let s of [-1,1]){
        for(const [y,h] of [[.58,1.01],[1.737,.876],[3.489,1.104],[5.537,.748]]){
          at(0,0,0,s===1?0:PI,()=>{
            pane(pattern,0,y,.198,.293,h,srgb,1.251,.248,4)
          })
        }
        for(const q of [-1,1])beam([s*.16,.336,q*.703],[s*.129,1.631,q*.131],.101,.147,verdant)
      }
      shade(0,0,0,2.975,3.99)
      for(let s of [-1,1]){
        for(const y of [2.813,4.863,6.597]){
          beam([s*.113,y-.517,0],[s*.388,y-.064,0],.197,.136,red)
          box(s*.227,y-.144,0,.487,.153,.409,tarnish)
          box(s*.237,y-.17,.193,.469,.031,.041,gold)
        }
      }
    })
  }
  const levels=[2.813,4.863,6.597]
  for(let l=0;l<3;l++){
    const y=levels[l]
    rackBeam(15.818,y,.304,.398)
    for(let i=0;i<8;i++){
      const j=i+l*8
      const H=[1.697,1.214,.966][l]-[.0481,.0351,.026][l]*i
      const x=(i-3.5)*1.709+(i<4?-.138:.138)
      b=brass
      const z=.255+.122*H
      const hook=[[x-.07,y+.043,.145],[x-.07,y-.072,.255],[x,y-.09,.255],[x+.07,y-.072,.255],[x+.07,y+.043,.145]]
      fillet(hook,.026,copper)
      b=frame
      bell(x,y-.031,z,H,shanBellPairs[j])
    }
  }
  for(let x of [-7.363,0,7.363]){
    pillar(x)
    if(x)beast(x,7.044,0,Math.sign(x),1.028)
    else for(let s of [-1,1])beast(s*.074,7.056,0,s,.666)
  }
  block(0,0,16.163,1.705)
  shade(0,0,0,22,3.862)
  function floor(x,z){return abs(x)<=42&&abs(z)<=26?0:null}
  // Open court. The low enclosure stops below the skyline of the hanging
  // bells. Each end carries a red standard and a bronze vessel.
  function boundary(len,posts){
    block(0,0,len,.458)
    box(0,.011,0,len+.11,.126,.397,grey)
    box(0,.268,0,len,.144,.129,wood)
    box(0,.833,0,len,.155,.156,rust)
    ribbon(len,.811,.084,.147,len/.919)
    for(let j=0;j<=posts;j++){
      const x=(j/posts-.5)*len
      box(x,.152,0,.161,1.095,.148,0x5c2a20)
      box(x,1.194,0,.217,.081,.217,bronze)
      turn(x,1.276,0,[[0,.097],[.114,.086],[.212,0]],verdant,6)
      if(j===posts)break
      const pitch=len/posts
      for(let k=1;k<=5;k++)box(x+k*pitch/6,.371,0,.044,.469,.061,0x582927)
    }
  }
  const cloth=batch('玄鸟幡',map(256,1024,(g,w,h)=>{
    g.fillStyle='#8d271c';g.fillRect(0,0,w,h)
    g.fillStyle='#af3922';g.fillRect(29,19,198,996)
    for(const x of [14,242])for(let j=0;j<42;j++)key(g,x,j*25+12,24,'#d28c48')
    for(let j=0;j<3;j++)mask(g,128,161+j*292,184,185)
    for(let i=0;i<3;i++)for(let k of [-1,1]){
      const y=160+i*292
      path(g,[112,y-119,128,y-133,144,y-119,128,y-101,112,y-119],'#efd783',4)
      path(g,[128+k*31,y+102,128+k*68,y+105,128+k*73,y+83],'#f0b767',4)
    }
    watermarks(g,w,h,373)
  },37),'cloth')
  function standard(x,z,h){
    at(x,0,z,-Math.sign(x)*.211,()=>{
      block(0,0,.781,.775)
      shade(0,0,0,2.36,2.471)
      b=brass
      turn(0,.038,0,[[0,.449],[.176,.439],[.291,.232],[.707,.144],[.781,.186],[.89,.113]],verdant)
      turn(0,.89,0,[[0,.099],[h-.66,.069],[h-.42,.041]],oak)
      beam([-.965,h-.041,.081],[.965,h-.041,.081],.091,.089,copper)
      oval([0,h+.186,0],.139,.151,.138,0xb1885b)
      b=cloth
      let prev
      for(let j=0;j<=18;j++){
        const row=[],v=j/18
        for(let i=0;i<=8;i++){
          const u=i/8,ang=PI*(u*3.823+v*.757)
          const tip=v===1&&i%2?.478:0
          row.push(vertex([(u-.5)*1.432,h-.023-v*3.966-tip,.198+.074*sin(ang)*v],srgb,1+.239*cos(ang),u,1-v))
        }
        if(prev)for(let k=0;k<8;k++)face(row[k],row[k+1],prev[k+1],prev[k])
        prev=row
      }
      b=frame
    })
  }
  function ding(x,z){
    at(x,0,z,0,()=>{
      block(0,0,1.89,1.916)
      shade(0,0,0,3.712,3.92)
      b=brass
      for(let j=0;j<3;j++)at(0,0,0,j*tau/3+PI/3,()=>{
        fillet([[0,.041,.659],[0,.16,.626],[0,.692,.511],[0,.837,.542]],
          [.142,.125,.09,.151],verdant,9)
        turn(0,.047,.65,[[0,.157],[.046,.156],[.074,.124]],copper,10)
        oval([0,.728,.571],.164,.147,.097,bronze)
      })
      turn(0,0,0,[[.598,.142,.61],[.677,.506,.873],[.932,.793],[1.278,.882],
        [1.431,.874],[1.53,.963],[1.588,.951],[1.603,.839],[1.515,.781],[1.263,.766,.54],[1.141,0,.17]],verdant,41)
      for(const y of [.921,1.331,1.414,1.588]){
        const r=y<1?.821:y<1.57?.898:.962
        turn(0,y,0,[[0,r],[.038,r]],bronze,36)
      }
      for(const j of [-1,1]){
        const x=j*.813
        fillet([[x-.128,1.566,0],[x-.128,1.941,0],[x+.127,1.941,0],[x+.127,1.564,0]],.068,verdant,9)
      }
      let prev
      b=pattern
      for(let i=0;i<=48;i++){
        const a=i*tau/48
        const V=(h,r,v)=>vertex([r*sin(a),h,r*cos(a)],srgb,1.431,i/48*3,v)
        const row=[V(.962,.822,.022),V(1.335,.904,.978)]
        if(prev)face(prev[0],row[0],row[1],prev[1])
        prev=row
      }
      b=frame
    })
  }
  const rug=batch('绣纹',map(512,512,(g,w,h)=>{
    g.fillStyle='#853022';g.fillRect(0,0,w,h)
    for(let j=0;j<6;j++)for(let i=0;i<6;i++){
      const a=i*102.4,k=j*102.4
      path(g,[a-48,k,a,k-48,a+48,k,a,k+48,a-48,k],'#b7653e',2)
      for(let t of [-1,1])key(g,a+12.8*t,k,24,'#cd7448',t)
    }
    for(let j of [6,14,27,485,498,506]){g.fillStyle='#d79c5d';g.fillRect(0,j,512,3)}
    for(let j=0;j<490;j++){g.fillStyle='#d7ae6719';g.fillRect(0,R(0,h),w,1)}
  },38))
  plane(rug,0,.038,0,17.499,3.613,srgb,1.098,5,1)
  for(const s of [-1,1]){
    at(15*s,0,-.521,-s*PI*.5,()=>boundary(19,11))
    at(9.163*s,0,-10,0,()=>boundary(11.7,7))
    standard(s*10.831,-1.784,6.916)
    standard(s*13.277,6.643,5.669)
    ding(s*9.082,3.238)
    at(s*12.08,0,-6.884,0,()=>{
      block(0,0,2.978,2.073)
      shade(0,0,0,5.634,3.544)
      box(0,0,0,2.84,.319,2.132,grey)
      box(0,.319,0,2.699,.178,1.944,tarnish)
      for(const j of [-1,1]){
        box(j*.951,.497,0,.187,3.884,.213,red)
        beam([j*.941,.54,-.449],[j*.941,1.763,0],.174,.174,tarnish)
        beam([j*.941,.54,.449],[j*.941,1.763,0],.174,.174,tarnish)
      }
      box(0,4.011,0,3.23,.299,.344,red)
      ribbon(3.191,4.026,.18,.252,2)
      for(const j of [-1,1])beast(j*1.081,4.294,0,j,.733)
      for(const j of [-1,1]){
        b=brass
        fillet([[j*.576,4.048,.016],[0,3.714,0],[j*.569,3.206,.011]],.033,gold)
        b=frame
      }
      at(0,2.314,0,0,()=>{
        for(let j=0;j<36;j++){
          const p=(l,r,z)=>[r*sin(tau*l/36),r*cos(tau*l/36),z]
          const a=p(j,1.121,.541),q=p(j+1,1.121,.541)
          quad(a,q,p(j+1,1.119,-.529),p(j,1.119,-.529),red)
          quad(a,q,p(j+1,0,.544),p(j,0,.544),stone)
          quad(p(j,1.121,-.531),p(j+1,1.121,-.531),p(j+1,0,-.531),p(j,0,-.531),grey)
          beam(a,q,.086,.084,oak)
          oval(p(j,1.018,.551),.033,.033,.039,bronze,6)
        }
      })
    })
  }
  let wind

  for(const a of mats.values()){
    if(a.i.length){
      const item=seal(a,root,a.m,a.name,a.mode==='solid')
      if(a===cloth){
        const attr=item.geometry.attributes.position
        attr.setUsage(T.DynamicDrawUsage)
        wind={attr,rest:attr.array.slice(),uv:item.geometry.attributes.uv.array}
      }
    }
    a.p=a.i=a.uv=a.c=null
  }
  function update(t,dt,near=true){
    if(wind&&near){
      const {rest,attr,uv}=wind
      for(let i=0;i<attr.count;i++){
        const k=i*3,v=1-uv[i*2+1],f=1.721*t+rest[k]*2.78-4.096*v
        attr.array[k]=rest[k]+v*(.164*sin(f*.559)+.178)
        attr.array[k+1]=rest[k+1]+v*.073*cos(f*.753)
        attr.array[k+2]=rest[k+2]+v*(.142*sin(f)+.238*sin(t*.94))
      }
      attr.needsUpdate=true
    }
    for(const a of moving){
      const v=max(0,t-a.last)
      if(v>5.1&&a.phase.value>5.1)continue
      a.phase.value=v
      const swing=v>5.1?0:.023*Math.exp(-1.62*v)*sin(v*6.2/Math.sqrt(a.H))
      a.pivot.rotation.x=a.tilt+swing
      a.pivot.rotation.z=.16*swing
      a.locate()
    }
  }
  return {floor,blocks,bells,update}
}
