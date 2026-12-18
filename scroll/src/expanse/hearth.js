/* 烟火初生。A river settlement seen as a sequence of everyday activities.
 * The shelter, clothing and fish jars are inventions in ochre, bast and rush.
 * The dance bowl has its own reference in clay.js. This settlement combines
 * different places and is not a reconstruction of an excavated village. */
window.ShanHearth=function ShanHearth(T,root){
  'use strict'
  const {PI,sin,cos,hypot,max,min,abs,pow}=Math,tau=2*PI
  let seed=58133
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
  const blocks=[],actions=[]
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
  const frame=batch('枝木与草泥',weather)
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
    const [u,,v]=world([x,0,z])
    const W=abs(w*C)*.5+abs(d*S)*.5,D=abs(w*S)*.5+abs(d*C)*.5
    blocks.push([u-W,u+W,v-D,v+D])
  }
  function vertex([x,y,z],c,k=1,u=0,v=0){
    if(!colors.has(c))colors.set(c,new T.Color(c).toArray())
    const n=b.p.length/3,col=colors.get(c)
    b.p.push(X+C*x+S*z,Y+y,Z+C*z-S*x)
    b.c.push(k*col[0],k*col[1],k*col[2])
    if(b===frame)b.uv.push(x*.76+z*.69+y*.016,y*.371+z*.144)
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
    for(let i=0;i<=4;i++){
      const v=i*PI/4,a=sin(v),ring=[]
      for(let j=0;j<n;j++){
        const t=tau*j/n
        ring.push(vertex(add(p,[w*a*sin(t),-h*cos(v),d*a*cos(t)]),col,1,.117,.162))
      }
      if(prev)for(let j=0;j<n;j++){const q=(j+1)%n;face(prev[j],prev[q],ring[q],ring[j])}
      prev=ring
    }
  }
  const sand=0xbd8758,straw=0xc89447,mud=0xbd7750,bark=0x66432d,ochre=0xa74629,black=0x292427
  const rope=(a,b,r,c,n=6)=>fillet([a,b],r,c,n)
  const reed=batch('茅檐',map(512,512,(g,w,h)=>{
    g.fillStyle='#916232';g.fillRect(0,0,w,h)
    for(let i=0;i<1457;i++){
      const x=R(0,w),y=R(-h,h)
      g.lineWidth=R(.69,4.37);g.strokeStyle=pick(['#876035','#755132','#e1ba70','#bc904c','#cf9950','#ffe89a','#4b2c1c'])
      g.beginPath();g.moveTo(x,y);g.lineTo(x+R(-3,4),y+R(h*.3,h));g.stroke()
    }
    for(let i=0;i<3;i++){
      let y=i*512/3,v=g.createLinearGradient(0,y,0,y+51)
      v.addColorStop(0,'#4c2c17bc');v.addColorStop(1,'#4c2c1700')
      g.fillStyle=v;g.fillRect(0,y,512,51)
      for(let j=0;j<249;j++){
        g.fillStyle=j%4?'#cca760':'#63401e';g.fillRect(R(0,w),y-8,R(.52,2.193),R(2,24))
      }
    }
  },45))
  const weave=batch('编席',map(512,512,(g,w,h)=>{
    g.fillStyle='#825d3c';g.fillRect(0,0,w,h)
    for(let i=0;i<24;i++)for(let j=0;j<24;j++){
      const t=512/24,x=i*t,y=j*t
      const vertical=Math.floor((j+i)%4/2),dark=pick(['#987449','#a28257','#a88255','#876944'])
      const v=g.createLinearGradient(x,y,x+t*vertical,y+t*(1-vertical))
      v.addColorStop(0,dark);v.addColorStop(.47,'#d5b579');v.addColorStop(1,'#6b4c2b')
      g.fillStyle=v;g.fillRect(x,y,t-.176,t-.176)
      g.fillStyle='#60401c40';g.fillRect(x+t*.61*vertical,y+t*.43*(1-vertical),vertical?1:t,vertical?t:1)
    }
  },31))
  // A black fish and a double wave, painted around each vessel as a continuous
  // band. The drawn surface follows the neck, shoulder, belly and rim.
  const pots=batch('鱼纹陶',map(1024,512,(g,w,h)=>{
    g.fillStyle='#c3774a';g.fillRect(0,0,w,h)
    for(let j=0;j<3200;j++){
      g.fillStyle=pick(['#94352124','#5222110a','#ffcfa61a'])
      g.fillRect(R(0,w),R(0,h),R(3,49),R(.34,1.56))
    }
    const soot='#332522',wash='#efb482'
    for(let [y,r] of [[5,14],[32,6],[96,8],[281,11],[301,4],[396,12],[417,3],[469,35]]){
      g.fillStyle=soot;g.fillRect(0,y,w,r);g.fillStyle=wash;g.fillRect(0,y+r+3,w,2)
    }
    for(let j=0;j<16;j++){
      g.fillStyle=soot;g.beginPath();g.moveTo(64*j,41);g.lineTo(64*j+62,89);g.lineTo(64*j,89);g.fill()
      g.beginPath();g.moveTo(64*j-1,319);g.quadraticCurveTo(64*j+42,313,64*j+63,384)
      g.quadraticCurveTo(j*64,371,64*j-1,319);g.fill()
    }
    for(let j=0;j<4;j++){
      g.save();g.translate(j*256+128,194);g.rotate(-.093)
      g.fillStyle=soot;g.strokeStyle=soot;g.lineWidth=6
      g.beginPath();g.moveTo(100,-1);g.quadraticCurveTo(37,-87,-67,-1);g.quadraticCurveTo(37,83,100,-1);g.fill()
      for(let a of [-1,1]){
        g.beginPath();g.moveTo(-65,0);g.lineTo(-117,a*42);g.lineTo(-111,-a*9);g.fill()
        g.beginPath();g.moveTo(-41,a*14);g.lineTo(-67,a*68);g.lineTo(-9,a*33);g.fill()
      }
      g.fillStyle=wash;g.beginPath();g.ellipse(68,-4,10,10,0,0,tau);g.fill()
      g.fillStyle=soot;g.beginPath();g.arc(71,-4,5,0,tau);g.fill()
      for(let u=0;u<4;u++){
        g.strokeStyle=wash;g.lineWidth=4;g.beginPath();g.moveTo(-7+u*15,-19);g.lineTo(-23+u*15,11);g.stroke()
      }
      g.restore()
    }
  },34))
  const live=batch('河岸人',weather,'live'),fire=batch('火种',null,'glow')
  fire.m.forceSinglePass=true
  const haze=batch('炊烟',map(128,128,(g,w,h)=>{
    const v=g.createRadialGradient(64,64,0,64,64,62)
    v.addColorStop(0,'#f4e1c692');v.addColorStop(.487,'#ead1c052');v.addColorStop(1,'#fff7ff00')
    g.fillStyle=v;g.fillRect(0,0,128,128)
  }),'shadow')
  haze.m.opacity=.316
  function closeRow(prev,row){
    if(prev)for(let i=0;i<row.length;i++){
      const j=(i+1)%row.length;face(prev[i],prev[j],row[j],row[i])
    }
  }
  function pot(x,y,z,s,shape=0){
    const r=shape===0?1:shape===1?.753:1.016
    const levels=shape===0?[[0,.39,.45],[.263,.788,.83],[.718,1],[1.025,.914],[1.222,.65],[1.301,.622],[1.36,.69]]
      :shape===1?[[0,.41,.45],[.318,.657,.771],[1.134,.9],[1.64,.793],[1.87,.378],[2.236,.369],[2.311,.471]]
      :[[0,.378,.61],[.136,.66,.74],[.399,.921],[.603,1],[.651,1.029]]
    const [h,rim]=levels[levels.length-1]
    let prev
    b=pots
    const n=24
    for(const [dy,w,k=1] of levels){
      const row=[]
      for(let j=0;j<=n;j++){
        const a=tau*j/n
        row.push(vertex([x+s*w*sin(a),y+dy*s,z+s*w*cos(a)],srgb,k,j/n,dy/h*.978))
      }
      if(prev)for(let j=0;j<n;j++)face(prev[j],prev[j+1],row[j+1],row[j])
      prev=row
    }
    b=frame
    turn(x,y,z,[[h*.513,rim*.833,.4],[h*.957,rim*.885,.573],[h,rim*.901,.791],[h+.009,rim*1.032],[h-.058,rim*1.036]].map(([a,r,k])=>[a*s,r*s,k]),shape===2?mud:wood,24)
    turn(x,y,z,[[h*s*.513,rim*.845*s,.47],[h*s*.515,0,.414]],wood,14)
    if(shape===1)for(let a of [-1,1]){
      const P=(u,v)=>[x+a*u*s,y+v*s,z]
      fillet([P(.631,1.596),P(1.158,1.539),P(1.187,1.224),P(.796,1.169)],.087*s,mud,7)
    }
    shade(x,y,z,s*3.2*r,s*3.21*r)
  }
  function basket(x,y,z,r,filled){
    const levels=[[0,.717,.518],[.204,.831,.814],[.673,1,1],[1.23,.921,1]]
    let row
    b=weave
    for(let [h,a,k] of levels){
      const group=[]
      for(let j=0;j<=14;j++)group.push(vertex([x+a*r*sin(j*tau/14),y+r*h,z+a*r*cos(j*tau/14)],srgb,k,j/7,h))
      if(row)for(let j=0;j<14;j++)face(row[j],row[j+1],group[j+1],group[j])
      row=group
    }
    b=frame
    turn(x,y,z,[[r*1.153,r*.964],[r*1.271,.953*r],[r*1.153,0,.532]],bark,14)
    if(filled)for(let j=0;j<13;j++){
      const a=2.4*j,d=r*Math.sqrt(j/17)
      oval([x+d*sin(a),y+r*(1.454-.19*j/13),z+d*cos(a)],r*.21,.281*r,r*.204,pick([0xbd7333,0x918641,0xdd9a43]),5)
    }
    shade(x,y,z,3.16*r,3.16*r)
  }
  function roundHouse(x,z,a,r,h,close){
    at(x,0,z,a,()=>{
      const N=close?44:26
      blocks.push([X-r,X+r,Z-r,Z+r])
      shade(0,0,0,r*3.36,r*3.36,.893)
      const p=(u,y,l)=>[l*sin(u*tau),y,l*cos(u*tau)]
      const door=.195/r
      for(let j=0;j<N;j++){
        const u=j/N,v=(j+1)/N
        const A=(f,y,d)=>p(f,y,d*r)
        if(u>door&&v<1-door){
          quad(A(u,-.119,1),A(v,-.119,1),A(v,h,.94),A(u,h,.94),sand,R(.81,1.119))
          b=pots
          quad(A(u,.281,1.01),A(v,.281,1.01),A(v,.655,1),A(u,.655,1),srgb,1.071)
          b=frame
        }
        if(j%3===0)rope(A(u,-.12,1.004),A(u,h+.23,.952),.073,bark)
      }
      pane(frame,0,.014,r*.733,r*1.23,h,0x1f1c18)
      for(let s of [-1,1]){
        beam([s*.817,0,r*.946],[s*.714,h+.211,r*.94],.145,.15,bark)
        beam([s*.814,.017,r*1.391],[s*.751,h-.054,r*1.342],.086,.094,wood)
      }
      box(0,h-.089,r*1.329,2.12,.111,.13,bark)
      b=reed
      quad([-1.143,h-.027,r*1.36],[1.143,h-.027,r*1.36],[.922,h+.811,r*.66],[-.922,h+.811,r*.66],srgb)
      const rise=r*.874
      const edge=(u,v,q=0)=>p(u,h+rise*max(0,1-v)**1.27+q,.201+v*(r+.671)+.083*sin(48*u))
      for(let k=0;k<3;k++){
        let prev
        for(let j=0;j<=N;j++){
          const u=j/N,s=k/3,t=(k+1)/3
          const top=vertex(edge(u,s,-.064),srgb,.767,j/(N/7),.942)
          const lower=vertex(edge(u,t+.023,R(-.047,.045)),srgb,R(.911,1.13),j/(N/7),0)
          if(prev)face(prev[1],lower,top,prev[0])
          prev=[top,lower]
        }
        for(let j=0;j<N;j++){
          const u=j/N,v=(j+1)/N,t=(k+1)/3+.023
          quad(edge(u,t,-.029),edge(v,t,-.029),edge(v,t,-.189),edge(u,t,-.189),0xaa8951)
        }
      }
      b=frame
      for(let j=0;j<(close?133:39);j++){
        const u=rnd()
        const l=R(.014,.041)
        const A=edge(u,.782,.017),B=edge(u,1.036,R(-.266,-.068))
        quad(A,add(A,[.014,0,.018]),add(B,[l,0,.024]),B,pick([straw,sand,mud,0xd0b166]))
      }
      for(let j=0;j<7;j++){
        const a=p(j/7,h+rise-.22,.337),q=p(j/7+.19,h+rise+.575,.188)
        rope(a,q,.063,bark)
      }
      turn(0,h+rise,0,[[-.317,.381],[.082,.26],[.167,.24],[.41,.286]],straw,13)
      for(let k=0;k<3;k++)turn(0,h+rise,0,[[k*.061,.302],[k*.061+.026,.312]],wood,11)
      shade(0,0,r,.192+r*.952,r*.613)
    })
  }
  function stilt(x,z,a,w,d,h,rich){
    at(x,0,z,a,()=>{
      const r=w*.5,q=d*.5,u=h+.972,H=u+2.254
      block(0,0,w-.45,d-.32)
      shade(0,.009,0,w*1.55,d*1.69)
      for(let s of [-1,1])for(let j=0;j<5;j++){
        const X=r*(j*.479-.958)
        rope([X,-.277,s*q],[X*.994,H+.222,s*q],.099,bark,7)
        if(j)beam([X-.479*r,0,s*q],[X,u,s*q],.11,.131,wood)
      }
      for(let j=0;j<w/.337;j++)box(-r+j*.337,u-.161,0,.346,.174,d+.818,pick([wood,bark,0x97603e]))
      box(0,u,0,w-.183,2.215,d-.961,0x986746)
      for(let s of [-1,1]){
        at(0,0,0,s<0?PI:0,()=>{
          pane(weave,0,u,q-.441,w-.116,2.072,srgb,.814,4.31,1)
          pane(frame,0,u,q-.421,1.414,1.817,0x302318)
          for(let k of [-1,1]){
            pane(frame,k*w*.31,u+.96,q-.42,1.04,.673,0x39291e)
            for(let j=-2;j<=2;j++)box(k*w*.31+j*.196,u+.94,q-.385,.042,.693,.049,straw)
          }
          box(0,u+.76,q,w,.073,.095,bark)
          box(0,H,q,w+.414,.166,.16,bark)
          for(let j=0;j<14;j++){
            const f=j/13-.5
            box(f*w,u,q,.06,.786,.072,wood)
          }
        })
        for(const j of [-1,1])rope([s*r,H-.141,j*q],[s*r,H+1.728,-j*.465],.126,wood)
        quad([s*r,H,-q],[s*r,H,q],[s*r,H+1.634,0],[s*r,H+1.631,0],bark)
        const P=(x,v,y=0)=>[x*(r+.52),H+1.934*(1-v)+y,s*(q+.873)*v]
        b=reed
        quad(P(-1,1),P(1,1),P(1,0),P(-1,0),srgb,1,4.214,1.143)
        quad(P(-1,1,-.212),P(1,1,-.222),P(1,1),P(-1,1),0xab7946,.814,4,.161)
        b=frame
        for(let j=0;j<9;j++)beam(P(j/4-1,0),P(j/4-1,1),.059,.091,bark)
        if(rich)for(let j=0;j<93;j++){
          const f=R(-1,1)
          quad(P(f,.811,.017),P(f+.005,.811,.014),P(f+.004,1.03,-.16),P(f,1.028,R(-.27,.042)),pick([sand,straw,bark]))
        }
      }
      rope([-r-.754,H+1.904,0],[r+.754,H+1.904,0],.149,wood)
      for(let s of [-1,1])rope([s*.579,u+.09,q+.386],[s*.585,.048,q+1.854],.074,bark)
      for(let i=0;i<6;i++)box(0,u*i/6+.037,q+1.839-i*.235,1.253,.079,.166,oak)
      block(0,q+.921,1.35,2.067)
    })
  }
  // The palm turns with the forearm. Keep the thumb and relaxed fingers
  // in the same moving batch as the sleeve.
  function hand(elbow,wrist,s,skin,mode){
    const axis=unit(sub(wrist,elbow)),side=unit(cross(abs(axis[1])>.9?[0,0,1]:up,axis))
    const normal=cross(axis,side)
    const P=(u,v=0,h=0)=>add(wrist,add(mul(axis,u),add(mul(side,s*v),mul(normal,h))))
    const bend=mode==='warm'?.011:mode==='story'?.021:.036
    let prev
    for(const [u,w,h] of [[-.014,.033,.032],[.015,.037,.026],[.052,.042,.021],[.069,.036,.015],[.074,0,0]]){
      const row=[]
      for(let j=0;j<8;j++){
        const a=j*tau/8
        row.push(vertex(P(u,w*cos(a),h*sin(a)),skin,1,.117,.162))
      }
      closeRow(prev,row);prev=row
    }
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.019,y=[.126,.132,.125,.112][j]
      fillet([P(.055,x),P(.091,x*1.04,-.21*bend),P(y,x*1.09,-bend),P(y+.005,x*1.09,-bend-.004)],[.012,.0098,.008,0],skin,5)
    }
    fillet([P(.008,-.015),P(.036,-.039,-.006),P(.071,-.053,-.017),P(.082,-.049,-.022)],[.019,.016,.011,0],skin,5)
  }
  // Residents. Gesture and breathing move the arm and torso together.
  function resident(x,z,yaw,mode,fabric,woman,scale=1){
    const seat=mode!=='watch'&&mode!=='dry'
    const skin=pick([0xb8774d,0xd29665,0xc18558,0xc18962]),hair=0x272124
    const shoes=0x5e3926,lower=pick([0x68442e,0x715141,0x504330,0x49453a])
    const steps=mode==='clay'||mode==='warm',h=seat?.543:.924
    const phase=rnd()*tau
    at(x,.017,z,yaw,()=>{
      shade(0,.003,.063,1.07,1.128)
      if(seat)turn(0,0,0,[[0,.263,.593],[.231,.267],[.418,.242],[.423,0]],bark,8)
      b=live
      const a=live.p.length/3
      const shoulder=seat?.949:1.335
      const drift=steps?.141:mode==='story'?.064:.017
      const palette=woman?0xb94729:0x5e3b27
      for(const s of [-1,1]){
        const hip=[s*.102,h,0],knee=seat?[s*.186,.474,.388]:[s*.116,.468,.049*s],foot=seat?[s*.179,.114,.436]:[s*.124,.093,.053*s]
        fillet([hip,knee,foot],[.111,.095,.047],lower,7)
        oval([foot[0],.069,foot[2]+.047],.064,.049,.142,shoes,7)
        rope([foot[0],.094,foot[2]],[foot[0],.219,foot[2]],.065,sand)
      }
      function fabricForm(rows,n,c){
        let prev
        for(const [v,w,d,l,k=1] of rows){
          const r=[]
          for(let i=0;i<n;i++){
            const f=i/n*tau,K=1+.051*cos(f*6)
            r.push(vertex([w*sin(f)*K,v,l+d*cos(f)*K],c,k*(1+.111*sin(5*f))))
          }
          closeRow(prev,r);prev=r
        }
      }
      if(!seat){
        const base=woman?.221:.453
        fabricForm([[base,.259,.206,0,.73],[.646,.227,.197,0,.96],[h,.17,.118,0,1]],14,fabric)
        fabricForm([[base,.264,.211,0],[base+.038,.263,.211,0]],14,palette)
      }else{
        fabricForm([[.414,.287,.349,.156,.766],[h,.242,.318,.153],[h+.115,.161,.172,.038]],13,fabric)
      }
      const start=live.p.length/3
      fabricForm([[h-.043,.179,.154,0,.79],[h+.116,.152,.116,.023,.89],
        [h+.25,.171,.129,.536*drift],[shoulder-.046,.226,.141,drift],
        [shoulder+.027,.206,.094,drift],[shoulder+.073,.083,.083,drift]],11,fabric)
      fabricForm([[h+.044,.184,.148,.019],[h+.118,.171,.132,.019]],11,palette)
      fillet([[0,shoulder+.016,drift],[0,shoulder+.175,drift+.021]],[.072,.063],skin,7)
      const chest=[[-.105,shoulder+.042,drift+.058],[-.066,shoulder-.047,drift+.139],[.026,shoulder-.112,drift+.134],[.113,shoulder+.021,drift+.077]]
      fillet(chest,.011,0xede2bf,5)
      oval([.024,shoulder-.118,drift+.139],.021,.032,.015,teal,6)
      const neck=live.p.length/3
      const dy=shoulder+.205,front=drift+.048
      oval([0,dy,front],.101,.132,.106,skin,10)
      oval([0,dy+.036,front-.038],.112,.132,.105,hair,9)
      oval([0,dy+.092,front+.009],.104,.066,.094,hair,8)
      for(const s of [-1,1]){
        oval([s*.097,dy-.004,front-.011],.023,.031,.019,skin,5)
        rope([s*.018,dy+.019,front+.105],[s*.064,dy+.024,front+.082],.005,hair,4)
        rope([s*.019,dy+.004,front+.103],[s*.055,dy+.004,front+.093],.004,tar,4)
        if(woman)oval([s*.106,dy-.044,front+.002],.012,.026,.012,gold,5)
      }
      oval([0,dy-.023,front+.093],.018,.029,.027,skin,6)
      rope([-.029,dy-.059,front+.083],[.028,dy-.059,front+.084],.006,0x7b3d2f,4)
      if(woman){
        oval([0,dy+.144,front-.095],.074,.088,.079,hair,8)
        rope([-.094,dy+.155,front-.144],[.149,dy+.115,front-.099],.009,milk,5)
        fillet([[0,dy+.11,front-.143],[0,dy-.034,front-.171],[0,dy-.167,front-.176]],[.064,.049,.017],hair,7)
      }else{
        oval([0,dy-.085,front+.051],.068,.053,.048,0x443028,6)
        const wrap=[]
        for(let j=0;j<=11;j++)wrap.push([.111*cos(tau*j/11),dy+.066,front-.006+.109*sin(tau*j/11)])
        fillet(wrap,.016,0x844029,4)
      }
      const pivot=(a,u,v)=>{
        const P=world([0,u,v])
        actions.push({a,end:live.p.length/3,anchor:P,yaw,mode,phase,name:a===neck?'head':'body'})
      }
      pivot(neck,shoulder+.086,front)
      for(const s of [-1,1]){
        const sh=[s*.194,shoulder-.031,drift]
        const elbow=[s*.266,shoulder-(steps?.224:.261),drift+(steps?.214:.087)]
        let wrist=steps?[s*.114,shoulder-.261,drift+.464]:[s*.262,shoulder-.536,drift+.106]
        if(mode==='story')wrist=s>0?[.318,shoulder-.012,drift+.283]:[-.221,shoulder-.382,.417]
        if(mode==='dry')wrist=[s*.213,shoulder-.141,.463]
        if(mode==='sit')wrist=[s*.133,shoulder-.335,.384]
        const armStart=live.p.length/3
        fillet([sh,mix(sh,elbow,.32),mix(sh,elbow,.76)],[.094,.098,.087],fabric,8)
        const K=mix(sh,elbow,.741)
        fillet([mix(sh,elbow,.63),K],[.091,.092],palette,7)
        wrist=mix(wrist,elbow,.235)
        fillet([K,elbow,mix(elbow,wrist,.62),wrist],[.064,.059,.051,.033],skin,7)
        hand(elbow,wrist,s,skin,mode)
        actions.push({a:armStart,end:live.p.length/3,anchor:world(sh),yaw,mode,phase:phase+s*.48,name:'arm',s})
      }
      pivot(start,h+.06,0)
      if(scale!==1)for(let k=a*3;k<live.p.length;k+=3){
        live.p[k]=x+(live.p[k]-x)*scale;live.p[k+1]*=scale;live.p[k+2]=z+(live.p[k+2]-z)*scale
      }
      b=frame
    })
  }
  function hutRing(){
    roundHouse(.132,-8.893,.154,3.843,2.359,true)
    stilt(-11.118,-4.212,.514,7.731,5.155,.433,true)
    stilt(11.813,-4.892,-.50,7.657,5.631,.813,true)
    for(let s of [-1,1]){
      roundHouse(s*18.34,7.18,-s*1.09,3.91,2.169,true)
      roundHouse(s*26.621,-4.912,-s*.893,4.52,2.448,false)
      stilt(s*32.55,11.513,-s*1.963,8.775,6.166,.946,true)
      stilt(s*19.65,-18.284,-.336*s,9.612,5.995,.68,false)
      roundHouse(s*8.21,-20.288,-s*.259,3.866,2.162,false)
      stilt(s*38.336,-13.61,-.706*s,8.742,6.025,.721,false)
      for(let j=0;j<2;j++){
        const v=s*(34-j*17)
        at(v,0,-24.39+j*.37,0,()=>{
          for(let k=0;k<38;k++){
            const x=(k-19)*.414,h=R(1.463,2.288)
            rope([x,-.034,0],[x+R(-.088,.091),h,.079],R(.087,.176),pick([wood,bark,oak]),5)
          }
          for(let y of [.594,1.325])rope([-8,y,0],[7.635,y,.19],.09,bark)
          block(0,0,16.01,.337)
        })
      }
    }
  }
  function household(){
    const P=[[-7.24,8.15,0,0],[-8.11,9.21,1,0],[-6.55,9.61,0,0],[-9.31,8.005,0,1],[-8.411,8.072,2,1],
      [-10.93,7.142,1,0],[-7.786,7.327,0,0],[-9.44,9.401,2,1],[-10.84,2.332,0,0],[-10.227,2.035,1,0],
      [-2.121,-3.46,1,0],[2.22,-3.626,1,1],[4.21,-2.913,0,1],[8.657,.773,0,0],[11.71,1.366,2,0],[6.712,8.495,0,0]]
    for(let [x,z,k,a] of P){
      const r=R(.246,.411)
      if(a)basket(x,0,z,r,true);else pot(x,0,z,r,k)
      block(x,z,1.71*r,1.71*r)
    }
    // Hand-rolled coils and a shallow drying mat.
    plane(weave,-7.811,.034,8.517,4.332,3.408,srgb,.936,4,3)
    plane(weave,-4.816,.026,5.102,2.278,1.635,srgb,1.07,2,1)
    for(let j=0;j<3;j++)pot(-5.612+.613*j,.042,5.293,.168,j)
    for(let j=0;j<9;j++){
      const a=[3.315+R(-1.315,1.073),.144+j*.112,-1.111+R(-.233,.24)]
      rope(a,add(a,[2.54,.014,R(-.121,.244)]),.099,pick([red,bark,wood]))
    }
    block(4.31,-1,3.731,.86)
    for(let s of [-1,1]){
      at(s*10.26,0,6.31,s*.49,()=>{
        block(0,0,4.724,.756)
        for(let t of [-1,1]){
          rope([t*2.029,0,-.137],[t*1.865,2.508,.128],.066,wood)
          rope([t*1.726,.022,.632],[t*1.927,2.398,.09],.071,bark)
        }
        rope([-2.395,2.147,.086],[2.419,2.245,.113],.071,oak)
        for(let i=0;i<12;i++){
          const X=3.356*(i/11-.5),h=R(.686,1.287)
          if(s===1){
            for(let k=0;k<2;k++)rope([X+.093*k,2.172,.024],[X+.259+k*.092,.786,.093],.007,sand,4)
            rope([-1.72,2.14-i*.122,.026],[1.977,2.16-i*.122,.088],.009,sand,4)
            if(i%2){
              const y=1.263+h*.399
              oval([X,y,.162],.111,.31,.09,pick([0x89918a,0xa8a78b,teal]),7)
              oval([X,y+.25,.213],.027,.027,.025,ink,6)
              quad([X-.013,y-.258,.176],[X+.154,y-.437,.173],[X-.171,y-.458,.174],[X-.07,y-.281,.177],grey)
            }
          }else{
            fillet([[X,2.179,.172],[X+.04,1.746,.188],[X+.05,h,.164]],[.04,.142,.183],pick([straw,gold,sand]),7)
            for(let k=0;k<6;k++)rope([X+.052,1.81,.223],[X+R(-.131,.169),h-.131,.228],.019,straw,4)
          }
        }
        shade(0,0,.083,6,1.62)
      })
    }
  }
  const smoke=[],sparks=[]
  const flameClock={value:0}
  // Hollow, tapering columns around the logs. A wave moves up each column,
  // curling the hot core, thinning its rim and shedding the tip. Depth
  // testing lets the wood, pots and people still occlude it.
  function kindle(){
    const p=[],uv=[],offset=[],indices=[],sides=10,levels=21
    for(let i=0;i<21;i++){
      const phase=i*2.4,r=.71*Math.sqrt(i/21),w=R(.121,.216)
      const x=r*sin(phase),z=4+r*cos(phase),h=R(1.42,2.06)-r*.938
      for(let j=0;j<=levels;j++)for(let k=0;k<sides;k++){
        const angle=k*tau/sides+phase,v=j/levels,n=p.length/3
        p.push(x,.146+h*v,z)
        offset.push(w*cos(angle),w*sin(angle))
        uv.push(v,phase)
        if(j){
          const q=k===sides-1?n-sides+1:n+1
          indices.push(n-sides,n,q,q,q-sides,n-sides)
        }
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('offset',new T.Float32BufferAttribute(offset,2))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    g.boundingSphere=new T.Sphere(new T.Vector3(0,1,4),2)
    const m=new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{seconds:flameClock},
      vertexShader:`
        attribute vec2 offset;
        uniform float seconds;
        varying vec3 flux;
        varying vec2 mist;
        void main(){
          float h=uv.x;
          float wave=seconds*(8.7+1.4*sin(uv.y))+uv.y-10.3*h;
          float pulse=sin(wave)+.45*sin(2.21*wave+uv.y);
          float drift=.145+.106*sin(seconds*3.33-3.*h);
          float width=(.54+.475*sin(3.61*h)-.325*h*h)*(1.+.38*pulse);
          vec3 pos=position;
          pos.xz+=h*vec2(drift+.117*sin(.844*wave),.11*cos(.91*wave));
          pos.xz+=offset*width;
          pos.y+=h*(.13*sin(4.6*seconds+uv.y)+.054*pulse);
          vec4 mv=modelViewMatrix*vec4(pos,1.);
          vec3 n=normalize(normalMatrix*vec3(offset.x,.076*h,offset.y));
          flux=vec3(h,dot(normalize(-mv.xyz),n),pulse);
          mist=vec2(pos.x*12.7+pos.z*6.29+wave*.096,pos.y*8.-seconds*7.04+uv.y);
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader:`
        varying vec3 flux;
        varying vec2 mist;
        float hash(vec2 p){
          vec3 q=fract(p.xyx*.1031);
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        float eddy(vec2 p){
          vec2 a=floor(p),f=smoothstep(0.,1.,fract(p));
          return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),
                     mix(hash(a+vec2(0.,1.)),hash(a+1.),f.x),f.y);
        }
        void main(){
          float h=flux.x;
          float ripple=eddy(mist)-.5;
          float body=smoothstep(.18,.9,flux.y+ripple*(.27+.78*h));
          float energy=clamp(.76+.135*flux.z+.39*body-.98*h+.62*ripple,0.,1.);
          float edge=smoothstep(.0,.21,h)*(1.-smoothstep(.63,1.,h-.071*flux.z-.33*ripple));
          vec3 hot=mix(vec3(1.,.041,.001),vec3(1.,.94,.184),energy*energy);
          gl_FragColor=vec4(hot,edge*body*(.69+.29*energy));
        }`
    })
    const obj=new T.Mesh(g,m)
    obj.name='火舌';root.add(obj)
  }
  function pit(){
    block(0,4,2.624,2.581)
    shade(0,.001,4,5.714,5.872,.93)
    turn(0,.014,4,[[0,1.386],[.012,1.32],[.023,0]],0x493329,24)
    for(let j=0;j<21;j++){
      const a=j*tau/21
      oval([1.194*sin(a),.146,4+1.19*cos(a)],R(.17,.283),R(.141,.272),R(.211,.291),pick([grey,ash,0x82705a,0xb17d4f]),7)
    }
    for(let i=0;i<12;i++){
      const a=i*2.397
      const v=[.791*sin(a),.136,4+.789*cos(a)]
      rope(v,[.248*sin(a+2.3),R(.406,.599),4+.226*cos(a+2.3)],.104,pick([wood,0x362620,0x51372a]),7)
    }
    for(let i=0;i<37;i++){
      const a=i*2.404,r=R(.367,.926)
      const x=r*sin(a),z=4+r*cos(a)
      oval([x,.062,z],.093,.041,.071,0x321913,6)
      b=fire
      oval([x,.094,z],.061,.014,.041,pick([0xf28328,0xe34616,0x8a3017]),4)
      b=frame
    }
    kindle()
    b=fire
    for(let j=0;j<42;j++){
      const index=fire.p.length/3
      quad([0,0,0],[.011,.018,0],[.002,.051,.006],[-.009,.022,.011],0xffc34c,1.5)
      sparks.push({index,u:rnd(),v:R(.36,.84),p:R(0,tau)})
    }
    b=frame
    for(let k=0;k<3;k++)at(0,0,4,k*PI/3,()=>pane(bloom,0,-.98,0,3.25,3.43,srgb,.24))
    plane(bloom,0,.047,4,7.456,7.382,srgb,1.52)
    pot(1.268,.052,4.75,.365,0)
    pot(1.662,.047,4.361,.221,2)
    for(let [x,y,z,n] of [[0,1,4,17],[.133,6.43,-8.893,10],[-18.34,5.84,7.18,9]]){
      b=haze
      for(let j=0;j<n;j++){
        const index=haze.p.length/3
        quad([x,y,z],[x+1,y,z],[x+1,y+1,z],[x,y+1,z],srgb,1)
        smoke.push({index,u:j/n,l:y>2?8:4.81,x,y,z})
      }
      b=frame
    }
  }
  hutRing();household();pit()
  resident(-1.983,3.741,1.377,'story',0xb5502f,false)
  resident(-.761,1.995,.419,'warm',0xbf8d63,true)
  resident(1.331,2.206,-.655,'sit',0x87654d,false)
  resident(2.193,4.384,-1.507,'warm',0x9b462e,true)
  resident(-1.52,5.486,2.334,'sit',0x80664e,true)
  resident(-7.23,7.424,-.025,'clay',0xc18549,true)
  resident(-8.97,8.926,1.241,'sit',0x77563b,false)
  resident(-5.425,4.576,.187,'clay',0x993920,true)
  resident(9.706,6.99,2.796,'dry',0xb8986a,false)
  resident(7.117,1.036,-1.529,'watch',0x918264,true)
  resident(5.57,1.103,1.78,'watch',0xbc6c38,false)
  resident(-11.163,1.544,1.537,'watch',0x8d7757,true)
  resident(-4.779,-3.997,2.253,'watch',0x4d615a,false)
  resident(-3.407,-4.31,-1.847,'watch',0x7d4f34,true)
  // A low block of wood on the drying mat beside the potter.
  const clay=window.ShanClay?.build(T,root)
  if(clay){
    const [x,y,z]=ShanClay.seat
    at(x,0,z,0,()=>{
      block(0,0,.39,.39)
      shade(0,.013,0,.86,.89)
      turn(0,0,0,[[.032,.202,.63],[.076,.19],[y-.029,.186],[y-.019,.196],[y-.013,.187],[y-.012,0]],bark,29)
      turn(0,0,0,[[y-.013,.175],[y-.006,.183],[y,.174],[y,0]],sand,45)
      for(const h of [y-.056,y-.072,y-.088])turn(0,0,0,[[h,.188],[h+.005,.192],[h+.009,.19],[h+.013,.188]],straw,40)
      shade(0,y-.012,0,.39,.39)
    })
  }
  const dynamic=new Map()
  for(let a of mats.values()){
    if(!a.i.length)continue
    const obj=seal(a,root,a.m,a.name,a.mode==='solid'||a===live)
    if(a===live||a===fire||a===haze){
      const attr=obj.geometry.attributes.position
      attr.setUsage(T.DynamicDrawUsage)
      obj.frustumCulled=false
      dynamic.set(a,{attr,rest:attr.array.slice()})
    }
    a.p=a.c=a.i=a.uv=null
  }
  const ember=new T.PointLight(0xff8328,4.31,5.663,1.9)
  ember.position.set(0,.867,4)
  root.add(ember)
  const actors=dynamic.get(live),flame=dynamic.get(fire),fume=dynamic.get(haze)
  function dance(t){
    const data=actors.attr.array
    data.set(actors.rest)
    for(const a of actions){
      const {anchor,yaw,mode,phase,name}=a
      const time=t*(mode==='clay'?2.311:1.621)+phase
      const amount=name==='head'?.083:name==='body'?.042:mode==='clay'?.154:mode==='story'?.308:.084
      const u=amount*sin(time),C=cos(u),S=sin(u),A=cos(yaw),B=sin(yaw)
      for(let j=a.a*3;j<a.end*3;j+=3){
        const v=data[j+1]-anchor[1],x=data[j]-anchor[0],z=data[j+2]-anchor[2]
        if(name==='head'){
          data[j]=anchor[0]+x*C-z*S
          data[j+2]=anchor[2]+x*S+z*C
        }else{
          const f=x*B+z*A,d=f*(C-1)+v*S
          data[j]+=d*B;data[j+2]+=d*A;data[j+1]=anchor[1]+v*C-f*S
        }
      }
    }
    actors.attr.needsUpdate=true
  }
  let last=-1
  function update(t,dt,near=true,camera,hush,ride,view){
    clay?.update(t,camera,view)
    if(!near&&last>=0&&abs(t-last)<.142)return
    last=t
    if(near)dance(t)
    flameClock.value=t
    const glow=.88+.081*sin(t*9.1)+.073*sin(t*17.6)+.057*cos(t*5.27)
    ember.intensity=10.6*glow
    ember.position.set(.091*sin(t*4.55),.752+.201*glow,4+.062*cos(t*5.3))
    bloom.m.opacity=glow
    const data=flame.attr.array,rest=flame.rest
    for(let o of sparks){
      const f=(o.u+o.v*t)%1
      const x=.92*f+.224*sin(o.p+f*7),y=.567+2.73*f,z=4+.465*cos(o.p+f*.54)
      for(let k=0;k<4;k++){
        const i=3*(o.index+k)
        data[i]=x+rest[i]*(1-f);data[i+1]=y+rest[i+1]*(1-f);data[i+2]=z+rest[i+2]*(1-f)
      }
    }
    flame.attr.needsUpdate=true
    const yaw=camera?camera.rotation.y:0,X=cos(yaw),Z=-sin(yaw)
    const smokeP=fume.attr.array
    for(let o of smoke){
      const f=(t*.186+o.u)%1,a=.481+2.3*sin(f*PI),x=o.x+3.722*f*f+.26*sin(f*10+o.y),y=o.y+o.l*f,z=o.z+.266*cos(f*11+t*.275)
      const size=f>.753?a*(1-f)*4:a
      for(let k=0;k<4;k++){
        const i=3*(o.index+k),u=k===1||k===2?.5:-.5
        smokeP[i]=x+u*X*size
        smokeP[i+1]=y+(k>1?.5:-.5)*size
        smokeP[i+2]=z+u*Z*size
      }
    }
    fume.attr.needsUpdate=true
  }
  update(0,0)
  return {update,floor:(x,z)=>abs(x)<=48&&abs(z)<=29?0:null,blocks,
    lens:clay?.lens,pick:clay?.pick,item:clay?.item}
}
