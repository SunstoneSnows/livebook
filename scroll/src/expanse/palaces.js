/* 鹄矶上，江城外。The scene uses metres as working units, local +Z toward
 * the river. Bays, brackets and tile courses are constructed in the round.
 * Adjacent buildings share materials, never flat images of their facades. */
window.HeLou=function HeLou(T,root){
  const steps=HeLou.prepare(T,root)
  let state
  do{state=steps.next()}while(!state.done)
  return state.value
}
// A distant flight can assemble one storey at a time. Direct visits drain
// the very same iterator before computing the floor under the visitor.
window.HeLou.prepare=function* prepare(T,root){
  'use strict'
  const {PI,sin,cos,hypot,max,min,abs,pow}=Math,tau=2*PI
  let seed=45932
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
  const blocks=[],people=[]
  // Keep readback for the hand-grained textures off the WebGL render queue.
  // Yield between bands, in draw order, so the same seeded stream still
  // drives every pixel and all subsequent geometry.
  function stipple(data,grain){
    for(let i=0;i<data.length;i+=4){
      const s=grain*(rnd()-.5)
      data[i]+=s;data[i+1]+=s;data[i+2]+=s
    }
  }
  function* map(w,h,draw,grain=0){
    const el=document.createElement('canvas');el.width=w;el.height=h
    const g=grain?el.getContext('2d',{willReadFrequently:true}):el.getContext('2d')
    draw(g,w,h)
    if(grain){
      yield
      const band=max(1,Math.floor(131072/w))
      for(let y=0;y<h;y+=band){
        const raw=g.getImageData(0,y,w,min(h-y,band))
        stipple(raw.data,grain)
        g.putImageData(raw,0,y)
        yield
      }
    }
    const t=new T.CanvasTexture(el)
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=5;t.colorSpace=T.SRGBColorSpace
    return t
  }
  const weather=yield* map(384,384,(g,w,h)=>{
    g.fillStyle='#edeae6';g.fillRect(0,0,w,h)
    for(let i=0;i<680;i++){
      g.fillStyle=pick(['#34211719','#dcab7e17','#55413923','#ffffea75'])
      g.fillRect(R(0,w),R(0,h),R(.31,3.8),R(3,83))
    }
  },39)
  const slate=yield* map(512,512,(g,w,h)=>{
    g.fillStyle='#655548';g.fillRect(0,0,w,h)
    for(let r=0;r<8;r++)for(let j=-1;j<5;j++){
      const x=(j+.5*(r%2))*128,y=r*64
      g.fillStyle=pick(['#bda88e','#b1a18f','#caba9d','#c8b49b','#b7a896','#afa190'])
      g.beginPath();g.roundRect(x+1,y+1,126,62,R(1,3));g.fill()
      g.fillStyle='#fff6d68f';g.fillRect(x+2,y+1,124,1.4)
      g.fillStyle='#47321b38';g.fillRect(x+3,y+62,122,1.46)
      for(let i=0;i<14;i++){
        g.fillStyle=i%3?'#6036231b':'#fbfbd631'
        g.fillRect(x+R(2,99),y+R(2,60),R(1,24),R(.5,2.7))
      }
    }
  },27)
  const tileMap=yield* map(512,512,(g,w,h)=>{
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=i*64,y=j*64,t=(R(-22,21)|0),v=g.createLinearGradient(x,y,x+64,y)
      for(const [k,f] of [[0,235],[.085,198],[.17,132],[.3,176],[.72,226],[.84,211],[.91,171],[.97,235],[1,241]]){
        const a=f+t;v.addColorStop(k,'rgb('+a+','+a+','+a+')')
      }
      g.fillStyle=v;g.fillRect(x,y,64,64);g.fillStyle='#09222776';g.fillRect(x+8,y+61,49,3)
    }
  },26)
  yield
  const lattice=yield* map(512,512,(g,w,h)=>{
    const wash=g.createLinearGradient(0,0,60,h)
    wash.addColorStop(0,'#574237');wash.addColorStop(.37,'#c79256')
    wash.addColorStop(.81,'#ffc875');wash.addColorStop(1,'#926740')
    g.fillStyle=wash;g.fillRect(0,0,w,h)
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=i*128,y=j*128
      g.strokeStyle='#39211d';g.lineWidth=7;g.strokeRect(x+3,y+3,122,122)
      g.lineWidth=4;g.strokeRect(x+14,y+14,100,100)
      g.beginPath()
      for(let n=0;n<8;n++){
        const a=PI*(n+.5)/4;g.lineTo(x+64+53*sin(a),y+64+53*cos(a))
      }
      g.closePath();g.stroke();g.strokeRect(x+44,y+44,40,40)
      for(const n of [0,1,2,3]){
        const a=n*PI/2
        g.beginPath();g.moveTo(x+64+20*sin(a),y+64+20*cos(a));g.lineTo(x+64+50*sin(a),y+64+50*cos(a));g.stroke()
      }
    }
  },16)
  const brocade=yield* map(512,128,(g,w,h)=>{
    g.fillStyle='#213e43';g.fillRect(0,0,w,h)
    for(const a of [4,12,116,124]){g.fillStyle=a===12||a===116?'#b74027':'#cb9351';g.fillRect(0,a-2,512,5)}
    for(let j=0;j<4;j++){
      g.save();g.translate(j*128+64,64);g.strokeStyle='#d79647';g.lineWidth=2.46
      g.beginPath();g.moveTo(-64,0);g.lineTo(0,-41);g.lineTo(64,0);g.lineTo(0,41);g.closePath();g.stroke()
      for(let k=0;k<8;k++){
        g.rotate(PI/4);g.beginPath();g.ellipse(0,15,5,11,0,0,tau);g.fillStyle=k%2?'#b84529':'#28706b';g.fill();g.stroke()
      }
      g.fillStyle='#eed494';g.beginPath();g.arc(0,0,5,0,tau);g.fill();g.restore()
    }
  },31)
  const srgb=0xffffff
  yield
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
  const frame=batch('丹楹',weather),tiles=batch('碧瓦',tileMap),flooring=batch('青阶',slate),
    swatch=batch('彩枋',brocade),glow=batch('风灯',null,'light'),paper=batch('槅扇',lattice,'light')
  const contact=batch('檐阴',yield* map(128,128,g=>{
    const v=g.createRadialGradient(64,64,0,64,64,63)
    v.addColorStop(0,'#170f11ed');v.addColorStop(.49,'#27181a81');v.addColorStop(1,'#23151200')
    g.fillStyle=v;g.fillRect(0,0,128,128)
  }),'shadow')
  const bloom=batch('烛晕',yield* map(96,96,g=>{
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
  // Rectangular plan in four local elevations, with the near edge at +Z.
  function ring(w,d,fn){
    for(let i=0;i<4;i++)at(0,0,0,i*PI*.5,()=>fn(i%2?d:w,i%2?w:d,i))
  }
  function crane(g,x,y,k,a){
    g.save();g.translate(x,y);g.rotate(a);g.scale(k,k)
    g.lineJoin='round';g.lineCap='round'
    for(let j of [-1,1]){
      g.strokeStyle='#292b2e';g.lineWidth=3
      g.beginPath();g.moveTo(-12,j*2);g.lineTo(-83,21+j*4);g.stroke()
    }
    g.fillStyle='#fff7d9'
    g.beginPath();g.ellipse(0,0,39,11,-.129,0,tau);g.fill()
    for(let j of [-1,1]){
      g.save();g.scale(1,j)
      g.beginPath();g.moveTo(25,3);g.quadraticCurveTo(20,-51,-19,-78)
      g.quadraticCurveTo(-3,-53,-23,-19);g.lineTo(-20,0);g.fill()
      for(let i=0;i<12;i++){
        g.fillStyle=i<7?'#1d2d33':'#e9c995'
        g.beginPath();g.ellipse(-24,-73+i*5,27-i*.811,3.69,.87-.059*i,0,tau);g.fill()
      }
      g.restore()
    }
    g.strokeStyle='#202b32';g.lineWidth=6
    g.beginPath();g.moveTo(22,-3);g.bezierCurveTo(59,-8,41,-33,79,-30);g.lineTo(94,-25);g.stroke()
    g.strokeStyle='#fbdf97';g.lineWidth=2
    g.beginPath();g.moveTo(84,-30);g.lineTo(115,-19);g.stroke()
    g.fillStyle='#b12e22';g.beginPath();g.arc(76,-32,4.2,0,tau);g.fill();g.restore()
  }
  const screen=batch('鹤影金屏',yield* map(1536,768,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#53362c');sky.addColorStop(.34,'#c68443');sky.addColorStop(.59,'#f3bd69');sky.addColorStop(1,'#f8d48c')
    g.fillStyle=sky;g.fillRect(0,0,w,h)
    g.fillStyle='#ffeeab';g.beginPath();g.arc(995,251,119,0,tau);g.fill()
    const hills=['#c38346','#935134','#684039','#284549','#122d35']
    hills.forEach((tone,i)=>{
      g.fillStyle=tone;g.beginPath();g.moveTo(0,h)
      let y=0
      for(let x=0;x<=w;x+=2){
        y=y*.91+R(-5,5)
        const v=sin(x*.012+i*2+sin(x*.043)*.5)*21+sin(x*.004+i*7.21)*78+sin(x*.035+i)*11+y
        g.lineTo(x,428+i*69+v)
      }
      g.lineTo(w,h);g.fill()
      for(let j=0;j<12;j++){
        g.fillStyle='#ffdaa438';g.beginPath();g.ellipse(R(0,w),R(474+i*56,518+i*57),R(40,280),R(1,9),0,0,tau);g.fill()
      }
    })
    crane(g,657,252,1.84,-.15);crane(g,940,349,.941,-.037)
    crane(g,379,162,.613,-.2);crane(g,1143,191,.594,.1)
    for(let j=0;j<w;j+=64){g.fillStyle='#5d412220';g.fillRect(j,0,1,h)}
    for(let j=0;j<700;j++){g.fillStyle='#ffebae7a';g.fillRect(R(0,w),R(0,h),R(.54,3),R(1,4))}
  },44),'light')
  function* nameplate(s){
    return batch('匾·'+s,yield* map(768,256,(g,w,h)=>{
      g.fillStyle='#1d292b';g.fillRect(0,0,w,h)
      for(const k of [10,21,27]){g.lineWidth=k===21?3:6;g.strokeStyle='#d3984a';g.strokeRect(k,k,w-2*k,h-2*k)}
      g.fillStyle='#f7ca77';g.font='700 168px "Kaiti SC","STKaiti","Songti SC",serif'
      g.textAlign='center';g.textBaseline='middle'
      ;[...s].reverse().forEach((v,i)=>g.fillText(v,384+201*(i-(s.length-1)*.5),135))
      for(const x of [53,w-53])for(const y of [49,h-49]){
        g.fillStyle='#e1a651';g.strokeStyle='#e1a651';g.lineWidth=3
        g.beginPath();g.arc(x,y,8,0,tau);g.fill()
        g.strokeRect(x-15,y-15,30,30)
      }
    },34),'light')
  }
  const names=[]
  for(const s of ['黃鶴樓','茶肆','酒肆','客舍','餅店','香鋪','綢帛'])names.push(yield* nameplate(s))
  const stream=batch('锦幡',yield* map(256,1024,(g,w,h)=>{
    g.fillStyle='#c23522';g.fillRect(0,0,w,h)
    for(const k of [6,14,24]){g.strokeStyle='#ddad59';g.lineWidth=k===14?5:2;g.strokeRect(k,k,w-2*k,h-2*k)}
    g.fillStyle='#d99c4e';g.beginPath();g.arc(128,305,91,0,tau);g.fill()
    crane(g,121,300,.818,-.48)
    for(let j=0;j<54;j++){
      g.beginPath();g.ellipse(R(0,240),R(464,1000),R(5,79),R(6,32),-.68,0,tau);g.strokeStyle='#f7ac583f';g.stroke()
    }
  },29),'cloth')
  function banner(x,y,z,w,h){
    box(x,y,z,w+.286,.052,.064,bronze)
    const n=7,m=21
    b=stream
    let prev
    for(let j=0;j<=m;j++){
      const row=[],v=j/m
      for(let i=0;i<=n;i++){
        const u=i/n,p=tau*(u*1.737+.721*v)
        row.push(vertex([x+(u-.5)*w,y-v*h,z+sin(p)*w*.081*v],srgb,.893+.248*cos(p),u,1-v))
      }
      if(prev)for(let i=0;i<n;i++)face(row[i],row[i+1],prev[i+1],prev[i])
      prev=row
    }
    b=frame
  }
  function lantern(x,y,z,r,suspension,detail=true){
    const h=r*1.4
    box(x,y+h,z,.024,max(.055,suspension-y-h),.024,wood)
    b=glow
    turn(x,y,z,[[-h,r*.49,.38],[-.74*h,r*.84,.7],[0,r,1.324],[h*.71,r*.851,.8],[h,r*.56,.4]],0xffac42,detail?12:8)
    b=frame
    for(const s of [-1,1])box(x,y+h*s-.036,z,r*1.23,.082,r*1.23,oak)
    turn(x,y-h-.021,z,[[-r*1.43,.046],[-r*1.23,.031],[-.086,.012],[0,.024]],lac,5)
    if(detail){
      for(let i=0;i<8;i++){
        const a=i*PI*.25,d=sin(a)*r,u=cos(a)*r
        const q=(a,k)=>[x+k*d,y+h*a,z+k*u]
        beam(q(-.846,.815),q(0,1.023),.01,.012,wood)
        beam(q(0,1.023),q(.826,.815),.01,.012,red)
      }
      pane(bloom,x,y-3*r,z+r*.978,6*r,6*r,srgb,.476)
    }
  }
  // Roof tiles, corbels and exposed rafter tails share a common curved
  // profile. Adjacent flights meet continuously at the four swept hips.
  function eaves(y,w,d,W,D,rise,curl,level,main=false){
    ring(w,d,(l,r,i)=>{
      const u=i%2?D:W,v=i%2?W:D,quality=level>=2&&i!==0?1:level
      const n=quality>=2?Math.round(l/.112):quality?32:14,m=quality>=2?7:quality?5:3
      const point=(a,t)=>{
        const f=abs(a),bend=pow(f,3.75)
        return [a*(u+(l-u)*t+.26*bend*t),y+rise*pow(1-t,1.72)+curl*bend*t*t*t,v+(r-v)*t+.26*f**3.75*t]
      }
      let prev
      b=tiles
      for(let k=0;k<=m;k++){
        const t=k/m,row=[]
        for(let j=0;j<=n;j++){
          const a=2*j/n-1
          row.push(vertex(point(a,t),tile,.96+.211*t,j/n*l/1.012,t*(r-v)/2.36))
        }
        if(prev)for(let j=0;j<n;j++)face(prev[j],prev[j+1],row[j+1],row[j])
        prev=row
      }
      b=frame
      const count=quality?20:10
      for(let j=0;j<count;j++){
        const a=j/count*2-1,t=(j+1)/count*2-1
        const A=point(a,1),B=point(t,1)
        quad(A,B,lift(B,-.168),lift(A,-.168),ink)
        if(quality){
          beam(lift(A,-.171),lift(B,-.171),.112,.062,lac)
          quad(lift(point(a,.306),-.202),lift(point(t,.306),-.202),lift(B,-.201),lift(A,-.201),wood,.734)
          if(quality>=2)beam(lift(A,-.035),lift(B,-.035),.067,.034,jade)
        }
      }
      if(level>=1){
        const N=quality>=2?n:Math.round(l/.173)
        for(let j=0;j<N;j++){
          const a=(j+.5)*2/N-1,A=point(a,1)
          beam(lift(point(a,.46),-.297),lift(A,-.252),.109,.126,j%3?rust:red)
          const x=A[0],z=A[2]+.012
          if(quality===2){
            const circle=[]
            for(let k=0;k<8;k++){
              const theta=tau*k/8
              circle.push(vertex([x+.074*sin(theta),A[1]-.066+.074*cos(theta),z],j%6?jade:bronze))
            }
            for(let k=1;k<7;k++)b.i.push(circle[0],circle[k],circle[k+1])
          }
        }
      }
      const hip=t=>point(1,t)
      for(let j=0;j<m;j++){
        const A=hip(j/m),B=hip((j+1)/m)
        beam(lift(A,.071),lift(B,.071),.191,.19,teal)
        if(level)beam(lift(A,.185),lift(B,.185),.12,.053,jade)
      }
      // Flatter swept hips and low ridge ornaments on the exhibit model.
      if(main){
        for(const t of [.67,.74,.81,.88,.95]){
          turn(...lift(hip(t),.192),[[0,.069],[.121,.087],[.179,.042],[.219,.065],[.272,0]],bronze,6)
        }
        beam(lift(hip(.52),-.337),lift(hip(1),-.25),.24,.21,red)
        return
      }
      const tip=hip(1),knuckle=add(tip,[.211,.374,.211]),end=add(tip,[.237,.627,.236])
      beam(tip,knuckle,.228,.194,jade);beam(knuckle,end,.137,.115,teal)
      if(level){
        beam(lift(hip(.43),-.356),lift(tip,-.256),.24,.226,red)
        beam(lift(tip,-.243),knuckle,.17,.09,gold)
        const p=lift(hip(.796),.187)
        turn(...p,[[0,.086],[.201,.098],[.258,.036],[.33,.053],[.445,0]],bronze,6)
        turn(...lift(tip,-.566),[[-.21,.158],[-.146,.146],[-.074,.098],[.084,.074],[.36,.021]],gold,7)
        const [x,Y,z]=tip
        box(x,Y-.921,z,.025,.214,.027,bronze)
      }
    })
  }
  function roof(y,w,d,h,quality,main=false){
    const q=w*.528,r=d*.572
    eaves(y,w,d,q,r,h*.43,h*(main?.12:.237),quality,main)
    const level=y+h*.43
    for(let s of [-1,1]){
      const point=(x,k)=>[x*(q+.17),level+h*.57*(1-k)**1.536,s*k*(r+.103)]
      const count=quality?9:4
      b=tiles
      let prev
      for(let j=0;j<=count;j++){
        const t=j/count,L=vertex(point(-1,t),tile,1,0,2*t),R=vertex(point(1,t),tile,1,q,2*t)
        if(prev)face(prev[0],prev[1],R,L)
        prev=[L,R]
      }
      b=frame
      for(let j=0;j<count;j++){
        const t=j/count,k=(j+1)/count
        for(let a of [-1,1]){
          const p=point(a,t),d=point(a,k)
          beam(p,d,.216,.194,teal)
          quad(p,d,[d[0],level-.114,d[2]],[p[0],level-.114,p[2]],red)
          if(quality)beam(lift(p,-.163),lift(d,-.163),.236,.129,bronze)
        }
      }
      if(quality)for(let i=-5;i<=5;i++){
        const t=abs(i)/6
        box(s*(q+.201),level-.016,i/6*r,.148,h*.57*(1-t)**1.6,.114,oak)
      }
      const end=[s*(q+.216),y+h+.13,0],el=add(end,[s*.51,.49,0])
      if(main){
        const shoulder=add(end,[s*.14,.45,0])
        beam(end,shoulder,.48,.45,teal)
        beam(shoulder,add(end,[-s*.25,.82,0]),.37,.28,jade)
        beam(add(end,[-s*.25,.82,0]),add(end,[-s*.58,.89,0]),.25,.12,bronze)
        continue
      }
      beam(end,el,.367,.337,jade);beam(el,add(el,[s*.177,.43,0]),.189,.217,teal)
      beam(lift(end,.143),lift(el,.134),.226,.061,gold)
    }
    box(0,y+h-.153,0,2*q+1.006,.354,.336,teal)
    box(0,y+h+.164,0,2*q+1.184,.075,.425,jade)
    box(0,y+h+.209,0,2*q+1.263,.047,.297,bronze)
  }
  function rail(w,y,z,n,rock=false,opening=0,fine=true,solid=false){
    const post=rock?stone:red,cap=rock?stone:lac,pole=rock?.173:.106
    const run=(l,r,N)=>{
      if(solid)block((l+r)/2,z,r-l+.18,.22)
      for(const [h,a] of [[.171,.126],[.861,.096]])box((l+r)*.5,y+h,z,r-l,a,.129,post)
      if(fine)box((l+r)/2,y+.933,z,r-l,.036,.154,rock?stone:gold)
      for(let j=0;j<=N;j++){
        const x=l+(r-l)*j/N
        box(x,y,z,pole,1.069,pole,post)
        box(x,y+1.033,z,pole*1.306,.083,pole*1.304,rock?stone:bronze)
        if(fine)turn(x,y+1.092,z,[[0,pole*.58],[.064,pole*.477],[.131,0]],rock?stone:gold,6)
        if(j===N)break
        const m=x+(r-l)/N/2
        box(m,y+.222,z,.061,.678,.067,post)
        if(fine){
          for(const s of [-1,1]){
            const x=m+s*(r-l)/N*.281
            box(x,y+.239,z,.053,.613,.056,post)
            box(x,y+.492,z,(r-l)/N*.327,.052,.061,cap)
          }
        }
      }
    }
    if(opening){const N=max(2,Math.round(n*(w-opening)/w*.5));run(-w*.5,-opening*.5,N);run(opening*.5,w*.5,N)}
    else run(-w*.5,w*.5,n)
  }
  function bracket(x,y,z,detail){
    box(x,y-.763,z,.44,.198,.476,red)
    box(x,y-.634,z+.089,.857,.154,.617,jade)
    box(x,y-.548,z+.276,.182,.172,.958,oak)
    box(x,y-.389,z+.266,1.14,.166,.583,red)
    if(detail){
      for(let s of [-1,1]){
        const a=x+s*.321
        box(a,y-.546,z+.164,.161,.139,.687,red)
        box(a,y-.436,z+.417,.256,.141,.293,bronze)
        box(a,y-.309,z+.407,.166,.166,.759,teal)
        beam([x+s*.131,y-1.068,z],[x+s*.89,y-.327,z+.058],.094,.139,lac)
      }
      beam([x,y-.861,z+.483],[x,y-.298,z+1.301],.155,.139,red)
      box(x,y-.361,z+.801,.235,.094,.772,bronze)
    }
  }
  function doors(w,y,z,h,n,grade,open=false){
    const gap=w/n
    for(let j=0;j<n;j++){
      const x=(j+.5)*gap-.5*w
      if(open&&j===(n-1)*.5)continue
      box(x,y,z,gap-.041,h,.131,wood)
      pane(paper,x,y+.609,z+.081,gap-.197,h-.984,srgb,R(.55,1.126),max(1,Math.round(gap/2)),1)
      box(x,y+.492,z+.116,gap-.038,.09,.083,red)
      if(grade){
        for(let k=-1;k<=1;k++){
          const xx=x+k*gap*.303
          box(xx,y+.103,z+.081,gap*.266,.298,.065,red)
          box(xx,y+.144,z+.117,gap*.231,.217,.019,oak)
          box(xx,y+.527,z+.108,.051,h-.712,.084,red)
        }
        pane(swatch,x,y+h-.289,z+.076,gap-.077,.237,srgb,.74,2,1)
      }
    }
    box(0,y+h-.083,z,w+.24,.176,.357,oak)
    for(let k=0;k<=n;k++)box((k/n-.5)*w,y,z+.054,.162,h,.186,red)
  }
  function columns(l,z,y,h,n,ground,grade,central=0){
    const r=grade===2?.251:grade?.185:.143
    const Y=y+h
    for(let k=0;k<=n;k++){
      // The central bay is wider on the model than its flanking bays.
      const x=central?Math.sign(k-n*.5)*(central*.5+(abs(k-n*.5)-.5)*(l-central)/(n-1)):l*(k/n-.5)
      if(k!==n){
        if(ground)block(x,z,r*2.11,r*2.11)
        turn(x,y,z,[[0,r*1.388,.67,stone],[.17,1.389*r,1,stone],[.279,r*1.133,1,stone],[.293,r,1.05,bronze],[.361,r,1,red],[h-.403,r*.87,.733,red]],red,grade===2?13:8)
        if(grade)turn(x,y,z,[[.337,r*1.049],[.413,r*1.034]],gold,10)
      }
      if(grade)bracket(x,Y,z,grade===2)
    }
    box(0,Y-.47,z,l+.72,.348,.42,red)
    box(0,Y-.22,z+.21,l+.89,.163,.72,wood)
    box(0,Y-.069,z+.41,l+1.061,.157,.729,teal)
    pane(swatch,0,Y-.467,z+.223,l+.596,.238,srgb,1.23,n*3,1)
    box(0,Y-.509,z+.18,l+.742,.069,.105,bronze)
  }
  function sign(x,y,z,id,scale=1){
    const W=3.27*scale,H=1.09*scale
    box(x,y-.067,z,W+.146,H+.131,.169,bronze)
    pane(names[id],x,y,z+.092,W,H,srgb,1.23)
  }
  // Photo of the *modern exhibit model* (art/he-tang.jpg), not a survey
  // of a lost building. Two storeys, an outer gallery, a second podium,
  // and a hip-and-gable roof. Scale, paint, interior and streets are staged.
  const deck=1.82,W=11.415,D=9.31,run=4.858
  const upper=deck+1.04,baseX=9.51,baseZ=7.39,rake=1.61
  function* tower(){
    box(0,deck+.006,0,2*baseX-.08,upper-deck-.112,baseZ*2-.08,grey)
    box(0,upper-.12,0,2*baseX,.122,baseZ*2,stone)
    plane(flooring,0,upper+.01,0,2*baseX,2*baseZ,srgb,.942,4,3)
    ring(baseX,baseZ,(l,r,i)=>{
      const gap=i===0?4.4:3.42
      rail(2*l,upper,r-.085,Math.round(1.1*l),false,gap,true,true)
      for(let j=0;j<6;j++){
        const h=(6-j)*(upper-deck)/6
        box(0,deck,r+(j+.5)*rake/6,gap,h,rake/6+.025,stone)
      }
      for(const s of [-1,1]){
        const x=s*gap*.5
        beam([x,upper-.08,r-.1],[x,deck+.04,r+rake],.17,.18,stone)
        block(x,r+rake*.5,.19,rake)
      }
    })
    let y=upper+.014
    for(let j=0;j<2;j++){
      yield
      const h=j?5.816:6.73,Y=y+h
      const l=j?7.38:8.94,r=j?5.2:6.94
      ring(l,r,(a,z,i)=>{
        const bays=j?(i%2?3:5):(i%2?5:7)
        const central=i%2?3.25:4.38
        columns(2*a,z,y,h,bays,!j,i===0?2:1,central)
        if(j){
          const leaf=central/6,wing=a-central*.5
          for(const s of [-1,1]){
            at(s*(central+wing)*.5,y,z-.212,0,()=>doors(wing,0,0,h-.582,(bays-1)/2,1))
          }
          // Six narrow wooden leaves on the centre line of the balcony.
          for(let n=0;n<6;n++){
            const x=leaf*(n-2.5)
            box(x,y,z-.23,leaf,h-.48,.191,oak)
            pane(paper,x,y+.762,z-.129,leaf-.095,h-1.94,srgb,.244,.42,1)
            box(x,y+.141,z-.115,leaf-.132,.518,.051,rust)
            box(x,y+.617,z-.095,leaf-.064,.046,.089,red)
          }
          rail(2*a+1.876,y,z+.944,Math.round(a*1.8),false,0,true)
          return
        }
        // Lower gallery. Leave the middle opening clear on all four faces.
        const half=a-2.124
        const wing=half-central*.5
        for(const s of [-1,1]){
          const x=s*(half-wing*.5)
          at(x,y,z-2.124,0,()=>doors(wing,0,0,h-.81,i%2?1:2,1))
          block(x,z-2.124,wing,.25)
          box(s*central*.5,y,z-2.093,.161,h-.76,.24,red)
        }
        box(0,Y-.89,z-2.124,2*half,.353,.314,oak)
        shade(0,y,z,a*2.84,3.44,.94)
      })
      yield
      box(0,Y-.229,0,l*2+.381,.232,r*2+.352,wood)
      if(j){
        roof(Y,11.8,9.32,6.12,2,true)
        break
      }
      for(let k=-3;k<=3;k++)box(2.184*k,Y-.518,0,.242,.343,r*2+.04,red)
      for(let k=-3;k<=3;k++)box(0,Y-.441,1.786*k,2*l,.264,.214,red)
      for(let k=0;k<3;k++){
        const a=3.892-k*.521
        ring(a,a,(w,z)=>{
          box(0,Y-.511-k*.104,z,w*2,.166,.137,k===0?red:teal)
          box(0,Y-.538-k*.104,z,w*2+.131,.047,.163,bronze)
        })
      }
      for(const s of [-1,1])for(const v of [-1,1]){
        lantern(s*3.145,Y-2.196,v*2.745,.316,Y-.51)
      }
      eaves(Y,12.99,10.43,7.38,5.2,3.315,.947,2,true)
      const collar=Y+3.315
      box(0,collar-.04,0,14.81,1.39,10.44,wood)
      ring(7.38,5.2,(a,z,i)=>{
        const n=i%2?3:5
        for(let k=0;k<n;k++)bracket((k/n-.5)*2*a,collar+1.41,z,i===0)
        box(0,collar+.08,z,2*a,.083,.111,bronze)
      })
      y=collar+1.57
      box(0,y-.244,0,16.89,.277,12.49,red)
      box(0,y-.124,0,16.962,.088,12.533,bronze)
    }
    // Freestanding folded golden screen behind the open doors.
    at(0,upper+.01,-2.288,0,()=>{
      block(0,0,6.268,.593)
      box(0,.076,0,6.195,3.458,.173,wood)
      pane(screen,0,.361,.095,5.9,2.95,srgb,.94)
      for(let j=-3;j<=3;j++){
        const x=j*5.9/6
        box(x,.128,.112,.064,3.312,.071,red)
        box(x,.196,.152,.023,3.151,.011,gold)
      }
      for(const h of [.269,3.362]){
        box(0,h,.12,6.127,.086,.096,bronze)
        pane(swatch,0,h-.068,.179,6.06,.121)
      }
      box(0,0,0,6.444,.184,.573,oak)
      for(let s of [-1,1]){
        box(s*2.62,0,.009,.322,.212,1.32,wood)
        lantern(s*3.727,1.817,.088,.318,4.969)
      }
      shade(0,0,.146,8.515,3.14,.86)
    })
  }
  function floor(x,z){
    if(abs(x)>53||z>26||z< -35)return null
    const a=abs(x)
    if(a<=baseX&&abs(z)<=baseZ)return upper
    if(a<=W&&abs(z)<=D){
      if(a<(z>0?2.2:1.71))return deck+(upper-deck)*max(0,1-(abs(z)-baseZ)/rake)
      if(abs(z)<1.71)return deck+(upper-deck)*max(0,1-(a-baseX)/rake)
      return deck
    }
    if(z>D&&a<3.77)return deck*max(0,1-(z-D)/run)
    if(z< -D&&a<2.64)return deck*max(0,1-(-z-D)/run)
    if(a>W&&abs(z)<2.64)return deck*max(0,1-(a-W)/run)
    return .021
  }
  function stairs(z,w){
    const n=12
    for(let j=0;j<n;j++){
      const h=(1-j/n)*deck,d=run/n
      box(0,-.026,z+(j+.5)*d,w,h+.022,d+.015,stone)
      box(0,h-.081,z+(j+1)*d,w+.071,.083,.068,0xc5ad8c)
    }
    for(const s of [-1,1]){
      const x=s*w*.5
      block(x,z+run*.5,.339,run+.11)
      beam([x,deck,z-.077],[x,.124,z+run],.364,.374,stone)
      beam([x,deck+1.058,z-.139],[x,1.098,z+run],.159,.134,stone)
      for(let j=0;j<=7;j++){
        const y=deck*(1-j/7)
        box(x,y+.031,z+run*j/7,.124,1.074,.147,stone)
      }
      box(x,0,z+run,.396,1.315,.415,stone)
      turn(x,1.294,z+run,[[0,.204],[.121,.185],[.314,0]],stone,8)
    }
  }
  function plaza(){
    box(0,-.92,-4.53,106,.893,61.06,ash)
    plane(flooring,0,.021,-4.5,106,61,srgb,.928,23.85,13.74)
    for(const x of [-4.11,4.11]){
      box(x,.023,20,.195,.011,12.01,grey)
      box(x+.149,.023,20,.033,.012,12.012,stone)
    }
    box(0,-.147,0,2*W-.212,deck-.008,D*2-.212,grey)
    box(0,deck-.238,0,W*2,.238,D*2,stone)
    plane(flooring,0,deck+.004,0,W*2,D*2,srgb,.945,5,4)
    ring(W,D,(l,r,i)=>{
      const front=i===0,opening=front?7.54:5.28
      for(let j=0;j<3;j++){
        box(0,.048+j*.516,r-.066,l*2,.11,.158,j===0?stone:grey)
      }
      stairs(r,opening)
      rail(l*2,deck,r-.119,Math.round(l*1.3),true,opening,true,true)
      shade(0,0,r,2*l+4,3.23)
    })
    rail(105.66,0,25.78,59,true,0,false,true)
    rail(105.66,0,-34.73,59,true,0,false,true)
    for(let s of [-1,1])at(s*52.746,0,-4.5,s*PI*.5,()=>rail(60.49,0,0,32,true,0,false,true))
  }
  yield
  plaza();yield* tower()
  function jar(x,y,z,r,c,closed=true){
    const f=closed?oak:c
    turn(x,y,z,[[0,r*.604,.54],[r*.52,r*.906],[r*1.24,r],[r*1.59,r*.837],
      [r*1.882,r*.527],[r*2.02,r*.561,1.1,f],[r*2.016,0,.29]],c,9)
    if(closed){
      turn(x,y,z,[[1.914*r,.665*r],[2.059*r,.568*r],[2.111*r,0]],lac,8)
      quad([x-r*.419,y+1.198*r,z+r],[x,y+1.579*r,z+r*.911],
        [x+r*.42,y+1.198*r,z+r],[x,y+.772*r,z+r],0xbf3621)
    }
  }
  function meal(x,y,z,r,id){
    turn(x,y,z,[[0,r*.69,.688],[r*.394,r],[r*.465,r*1.049],[r*.546,0,.634]],bronze,11)
    for(let i=0;i<12;i++){
      const a=2.397*i,r0=r*Math.sqrt(i/14),v=y+r*(.695-.153*i/11),l=.244*r
      turn(x+r0*sin(a),v,z+r0*cos(a),[[-l*.62,l*.672,.6],[0,l],[l*.821,l*.691],[l,0]],
        id===1?0xe18839:id===2?0xd8c288:0x9b9f5a,6)
    }
  }
  function market(w,id){
    const width=w*.52,x=-w*.161
    block(x,.561,width,1.03)
    shade(x,0,.561,width*1.463,2.52,.892)
    for(let s of [-1,1]){
      box(x+s*width*.466,.018,.561,.099,.858,.864,oak)
      box(x+s*width*.463,0,.129,.083,2.696,.077,red)
      beam([x+s*width*.463,1.698,.184],[x+s*width*.463,2.486,1.25],.071,.079,bronze)
    }
    box(x,.095,.576,width-.179,.052,.76,oak)
    box(x,.829,.562,width+.071,.108,1.024,oak)
    pane(swatch,x,.661,1.038,width,.179,srgb,.711,5)
    box(x,.869,1.071,width+.167,.046,.043,bronze)
    const redShade=id===1?0x315458:id===2?0xa33e26:id===3?0x345364:0xb77c44
    for(let j=0;j<12;j++){
      const a=j/12-.5,t=a+1/12
      const pt=(u,v)=>[x+u*(width+.25),2.619+.412*(1-v)**1.241-.16*sin(v*PI)-.173*(1-4*u*u),v*1.581-.271]
      const tone=j%2?redShade:redShade
      for(let k=0;k<5;k++){
        const u=k/5,v=(k+1)/5
        quad(pt(a,u),pt(t,u),pt(t,v),pt(a,v),tone,j%2?.93:1.09)
      }
      const p=pt(a,1),q=pt(t,1),f=mix(p,q,.5)
      quad(p,q,lift(q,-.235),lift(p,-.235),tone)
      quad(lift(p,-.235),lift(q,-.235),lift(f,-.309),lift(p,-.235),tone)
      beam(lift(p,-.189),lift(q,-.189),.018,.027,gold)
    }
    if(id===6){
      for(let k=0;k<5;k++)for(let j=0;j<4;j++)box(x+(k-2)*.86,.947+j*.143,.56,.782,.128,.66,pick([red,teal,stone,lac,gold]))
    }else{
      for(let j=0;j<6;j++){
        const X=x+(j-2.5)*width*.158
        if(id===4||j===5||id===1&&j%2)meal(X,.938,.52,.363,j%3)
        else jar(X,.936,.637,R(.159,.247),pick([teal,oak,stone,red,jade]),id===2)
      }
    }
    for(let j=0;j<3;j++)jar(w*.31+j*.541,0,.477,R(.194,.288),pick([jade,oak,teal]),j!==1)
  }
  function shop(x,z,rot,w,d,floors,id,hero=false){
    at(x,0,z,rot,()=>{
      block(0,0,w+.123,d+.489)
      box(0,-.049,0,w+.282,.328,d+.522,grey)
      box(0,.21,0,w+.381,.139,d+.649,stone)
      const l=w*.5,r=d*.5
      let y=.349
      for(let j=0;j<floors;j++){
        const h=j?3.19:3.703,front=r-.879,bays=w>11?5:3
        box(0,y,0,w-.211,h,2*front,wood)
        ring(l,front,(a,b,i)=>{
          const N=i%2?3:bays
          const entry=!i&&!j&&hero
          if(i===2&&!hero){
            pane(paper,0,y+.849,b+.082,2*a-.438,h-1.249,srgb,.501,3)
            return
          }
          doors(a*2-.151,y,b+.066,h-.276,N,hero&&i===0,entry)
          if(entry){
            const span=w/N
            for(let k=0;k<3;k++){
              box(0,y+.42+.679*k,b+.216,span-.241,.062,.514,oak)
              for(let o=0;o<4;o++){
                const X=(o-1.5)*span*.208,H=y+.452+.679*k
                if(id===6)box(X,H,b+.253,.587,.337,.41,pick([red,teal,rust,jade]))
                else jar(X,H,b+.244,R(.105,.184),pick([teal,jade,stone,gold]),id===2)
              }
            }
          }
        })
        box(0,y+h-.287,0,w+.26,.262,d+.17,wood)
        columns(w,r,y,h,bays,hero&&!j,hero?1:0)
        box(0,y,r-.11,w+.272,.072,1.132,oak)
        if(!j){
          sign(0,y+h-1.196,r+.419,id,.689)
          if(hero){
            at(0,0,r+.14,0,()=>market(w,id))
            for(let s of [-1,1]){
              lantern(w*.424*s,y+h-1.326,r+.426,.228,y+h-.128)
              box(w*.424*s,y+h-.178,r+.22,.086,.101,.749,oak)
            }
            box(w*.326,y+h-.148,r+.797,.071,.08,2.136,oak)
            at(w*.326,0,r+1.089,PI*.5,()=>banner(0,y+h-.234,0,.844,1.764))
          }
          shade(0,.003,r,w*1.448,2.653)
        }else{
          box(0,y-.156,r+.116,w+.697,.183,1.651,oak)
          rail(w+.322,y,r+.843,11,false,0,hero)
          lantern(0,y+h-1.121,r+.341,.26,y+h,false)
        }
        y+=h
        if(j+1<floors){
          eaves(y,l+.506,r+1.215,l-.136,r-.681,.761,.61,0)
          y+=.592
        }
      }
      roof(y,l+.572,r+1.126,1.886+w*.04,hero?1:0)
    })
  }
  for(const s of [-1,1]){
    yield
    const pos=s>0
    shop(s*22.069,8.938,0,10.51,7.84,pos?2:1,pos?1:2,true)
    yield
    shop(s*33.721,9.459,0,10.371,7.16,pos?1:2,pos?6:4,true)
    yield
    shop(s*45.48,8.136,0,10.535,8.544,2,pos?3:1,true)
    yield
    shop(s*24.617,-3.518,-s*PI*.5,10.97,8.38,2,pos?2:6,true)
    shop(s*24.71,-15.733,-s*PI*.5,10.93,7.619,1,pos?5:3)
    yield
    shop(s*37.04,-5.94,-s*PI*.5,15.413,9.214,2,pos?4:5)
    shop(s*46.85,-14.136,-s*PI*.5,15.833,8.815,2,4)
    yield
    shop(s*6.492,-21.15,0,11.615,8.539,2,pos?2:1)
    shop(s*18.796,-27.811,0,10.91,8.845,2,5)
    shop(s*32.46,-24.714,0,13.37,9.37,1,6)
  }
  yield
  // Four stone lamps mark the lower foot of the stairs and the river edge.
  function stoneLamp(x,z){
    block(x,z,.83,.83)
    shade(x,0,z,2.267,2.267)
    box(x,0,z,.831,.206,.827,grey)
    turn(x,.203,z,[[0,.386],[.12,.357],[.235,.217],[.905,.156],[1.019,.357],[1.113,.369]],stone,8)
    box(x,1.279,z,.734,.097,.739,grey)
    b=glow;box(x,1.37,z,.492,.564,.495,0xffbb59)
    b=frame
    for(let u of [-1,1])for(let v of [-1,1])box(x+.23*u,1.35,z+.23*v,.067,.587,.067,wood)
    box(x,1.909,z,.721,.099,.721,grey)
    turn(x,1.975,z,[[0,.581],[.081,.544],[.192,.234],[.312,.138],[.37,.116],[.46,0]],stone,8)
    pane(bloom,x,.881,z+.296,1.551,1.517,srgb,.418)
  }
  for(let s of [-1,1]){
    for(const z of [14.246,24.146])stoneLamp(s*4.787,z)
    for(const x of [7.451,11.438]){
      const z=x<10?15.543:21.545
      block(s*x,z,.63,.631)
      shade(s*x,0,z,1.54,1.54)
      box(s*x,0,z,.587,.316,.59,grey)
      turn(s*x,.301,z,[[0,.139],[.281,.093],[5.857,.073],[5.917,.123],[6.111,0]],red,8)
      banner(s*(x-.692),5.914,z,1.332,3.347)
      box(s*(x-.691),5.924,z,1.862,.082,.081,bronze)
    }
  }

  for(let s of [-1,1]){
    at(s*2.628,upper,-1.44,0,()=>{jar(0,0,0,.421,teal,false);shade(0,0,0,1.93,1.376);block(0,0,.76,.76)})
  }
  // Small movable furniture on the southern street.
  function cast(x,z,yaw,role,coat,hat,track,opts={}){
    if(!window.cityActor)return
    const pace=R(4.461,5.783),scale=R(.926,1.056)
    const actor=window.cityActor({T},{role,color:coat,hat,scale,seed:rnd()*300000|0,detail:1,pace,roaming:!!track,...opts})
    actor.root.position.set(x,floor(x,z)||0,z)
    actor.root.rotation.y=yaw;root.add(actor.root)
    people.push({actor,x,z,yaw,track,phase:rnd(),pace:pace*scale*.181,last:-1})
  }
  for(const s of [-1,1]){
    for(let j=0;j<2;j++){
      yield
      const x=s*(30.554+10.821*j),z=22.626
      at(x,0,z,0,()=>{
        block(0,0,3.244,2.163)
        shade(0,0,0,5.477,4.813,.892)
        turn(0,0,0,[[0,.543],[.14,.544],[.338,.284],[.71,.28],[.756,1.047],[.857,1.06],[.859,0]],oak,16)
        turn(0,.854,0,[[0,.066],[2.478,.054],[2.646,0]],bronze,9)
        const cloth=j?0xba532d:0xc69453
        const hub=[0,3.511,0]
        for(let i=0;i<20;i++){
          const point=(p,t)=>[2.216*t*sin(p*tau/20),3.474-.696*t**.717,2.216*t*cos(p*tau/20)]
          for(let v=0;v<4;v++)quad(point(i,v/4),point(i+1,v/4),point(i+1,(v+1)/4),point(i,(v+1)/4),cloth,i%2?.92:1.14)
          beam(point(i,.065),point(i,1),.032,.042,bronze)
          quad(point(i,1),point(i+1,1),lift(point(i+1,1),-.11),lift(point(i,1),-.11),gold)
        }
        turn(...hub,[[0,.094],[.164,.061],[.241,0]],gold,7)
        for(let u of [-1,1]){
          box(1.321*u,0,0,.419,.487,.457,red)
          turn(.62*u,.86,0,[[0,.067],[.105,.093],[.103,0,.39]],stone,8)
        }
        jar(.373,.858,.336,.149,teal,false)
        meal(-.264,.859,-.338,.24,2)
      })
      cast(x+1.321,z,-PI/2,'scholar',j?red:teal,'cap',null,{seated:true})
      cast(x-1.321,z,PI/2,j?'scholar':'lady',j?0x806645:0xab4939,j?'cap':'bun',null,{seated:true})
    }
    yield
    for(const x of [22.1,33.71,45.5]){
      const z=x<25?15.213:x<40?15.4:14.942
      cast(s*x,z,PI+s*.35,'vendor',pick([teal,0x6c7256,0x9d6541]),'scarf')
    }
    cast(s*16.88,2.69,PI*.429*s,'scholar',0xb29975,'cap',['z',-10,10])
    cast(s*18.21,1.62,-PI*.56*s,'hand',0x6b7252,'straw',['z',-14,12])
    cast(s*7.705,8.2,s*1.296,'lady',0xb8442f,'bun',null,{skirt:0xf1af64})
    cast(s*9.462,8.235,-s*1.681,'scholar',teal,'cap')
    cast(s*20,17.477,0,'lady',s>0?0x984837:0xa88654,'bun',['x',s>0?13:-46,s>0?46:-13])
    cast(s*22,19.723,0,'scholar',s>0?teal:0x9f6141,'cap',['x',s>0?12:-48,s>0?48:-12])
  }
  yield
  cast(-1.743,18.753,0,'scholar',0xb2a47b,'cap',['x',-11,11],{grey:true,detail:2})
  cast(2.411,17.111,0,'lady',0xa93127,'bun',['x',-11,11],{detail:2,skirt:0xe6bf82})
  cast(-4.131,2.043,.28,'scholar',0x345865,'cap',null,{detail:2})
  cast(3.62,3.122,-.337,'lady',0x9e4636,'bun',null,{detail:2})
  const shadow=people.length?new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:contact.m.map,side:T.DoubleSide,transparent:true,opacity:.72,depthWrite:false
  }),people.length):null
  const stamp=new T.Object3D()
  if(shadow){root.add(shadow);shadow.frustumCulled=false;shadow.name='足下'}
  let cloth
  for(const a of mats.values()){
    if(a.p.length>30000)yield
    if(!a.i.length)continue
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(a.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(a.c,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2))
    g.setIndex(a.i)
    if(!a.m.isMeshBasicMaterial){
      if(a.p.length>30000)yield
      g.computeVertexNormals()
    }
    const mesh=new T.Mesh(g,a.m)
    mesh.name=a.name
    mesh.receiveShadow=!a.m.isMeshBasicMaterial
    mesh.castShadow=a.mode==='solid'
    if(a===stream){
      const attr=g.attributes.position
      attr.setUsage(T.DynamicDrawUsage)
      cloth={attr,p:attr.array.slice(),uv:g.attributes.uv.array}
    }
    root.add(mesh)
    a.p=a.c=a.i=a.uv=null
  }
  let last=-1
  function update(t,dt,near=true,camera){
    const visible=near!==false
    if(cloth&&(visible||last<0||abs(t-last)>.118)){
      const {attr,p,uv}=cloth
      const force=.12+.114*sin(.736*t)+.026*cos(1.443*t)
      for(let i=0;i<attr.count;i++){
        const a=i*3,v=1-uv[2*i+1]
        const j=2.639*t-3.17*v+p[a]*1.144+p[a+2]*.761
        attr.array[a]=p[a]+v*(.136*sin(j)+force)
        attr.array[a+1]=p[a+1]+.075*v*(1+cos(j*.913))
        attr.array[a+2]=p[a+2]+v*(.104*sin(j*.912)+.731*force)
      }
      attr.needsUpdate=true;last=t
    }
    if(!shadow)return
    let n=0
    shadow.visible=visible
    for(const item of people){
      const {actor,phase,pace,track}=item,g=actor.root
      const distance=camera?hypot(camera.position.x-root.position.x-g.position.x,camera.position.z-root.position.z-g.position.z):1
      g.visible=visible&&distance<103&&distance>.32
      if(!g.visible)continue
      if(t<item.last||t-item.last>=(distance>41?.116:distance>21?.047:0)){
        item.last=t
        let stride=0
        if(track){
          const [axis,lo,hi]=track,L=hi-lo
          const moment=(phase+t*pace/(L*2))%1,rising=moment<.5
          const f=rising?moment*2:2-moment*2
          g.position[axis]=lo+L*f
          const u=min(1,min(f,1-f)*L/.68)
          stride=u*u*(3-2*u)
          g.rotation.y=(axis==='x'?PI/2:0)+PI*.5*(1+(rising?-1:1)*stride)
        }
        actor.gaze(.24*sin(.926*t+phase*10),.048*sin(.51*t+11*phase))
        actor.pose(t,stride,0)
      }
      stamp.position.copy(g.position);stamp.position.y+=.022
      stamp.rotation.set(-PI*.5,0,0);stamp.scale.set(1.22,1.087,1)
      stamp.updateMatrix();shadow.setMatrixAt(n++,stamp.matrix)
    }
    shadow.count=n
    if(n)shadow.instanceMatrix.needsUpdate=true
  }
  return {floor,blocks,update}
}
