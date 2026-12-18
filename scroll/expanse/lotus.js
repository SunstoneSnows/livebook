// 江南可采莲 · local axes in metres, with the viewer on the +Z side.
// A veined peltate leaf, its cupped blade and every petal are built here.
window.ShanLotus=function ShanLotus(T,root){
  'use strict'
  const {sin,cos,sqrt,hypot,PI,max,min,abs,floor,atan2,pow}=Math,tau=2*PI
  let seed=6257391
  const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[floor(rand(0,a.length))],V=(...a)=>new T.Vector3(...a)
  const colors=new Map(),baseMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const group=(name,parent=root)=>{const g=new T.Group();g.name=name;parent.add(g);return g}
  const make=mat=>({p:[],c:[],idx:[],uv:[],mat})
  let paint=make(baseMat)
  const ink=0x242429,wood=0x543124,oak=0x895331,rope=0xb28a4e,moss=0x4a7539
  const origin=[0,0,0];let cs=1,ss=0
  function at(x=0,z=0,a=0,y=0){origin[0]=x;origin[1]=y;origin[2]=z;cs=cos(a);ss=sin(a)}
  function vertex(b,x,y,z,color,k=1,u=0,v=0){
    const id=b.p.length/3
    b.p.push(origin[0]+cs*x+ss*z,y+origin[1],origin[2]-ss*x+cs*z)
    if(!colors.has(color))colors.set(color,new T.Color(color))
    const rgb=colors.get(color)
    b.c.push(rgb.r*k,rgb.g*k,rgb.b*k)
    if(b.mat.map)b.uv.push(u,v)
    return id
  }
  function geometry(b){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
    if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    g.setIndex(b.idx);g.computeVertexNormals()
    b.p.length=b.c.length=b.uv.length=b.idx.length=0
    return g
  }
  function flush(b,owner,name,cast=true){
    const mesh=new T.Mesh(geometry(b),b.mat);mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=cast
    owner.add(mesh);return mesh
  }
  function quad(a,b,d,e,col,k=1){
    const j=vertex(paint,...a,col,k);vertex(paint,...b,col,k);vertex(paint,...d,col,k);vertex(paint,...e,col,k)
    paint.idx.push(j,j+1,j+2,j,j+2,j+3)
  }
  function tri(a,b,c,color,s=1){
    const i=vertex(paint,...a,color,s)
    vertex(paint,...b,color,s);vertex(paint,...c,color,s);paint.idx.push(i,i+1,i+2)
  }
  function box(x,y,z,w,h,d,col,k=1){
    const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,u=y+h
    const a=[l,y,f],A=[l,u,f],q=[r,y,f],Q=[r,u,f],m=[r,y,b],M=[r,u,b],n=[l,y,b],N=[l,u,b]
    quad(a,q,Q,A,col,k);quad(q,m,M,Q,col,k*.93)
    quad(m,n,N,M,col,k);quad(n,a,A,N,col,k*.93)
    quad(A,Q,M,N,col,k);quad(n,m,q,a,col,k*.64)
  }
  function tube(a,b,r,q,col,n=5){
    const A=V(...a),B=V(...b),dir=B.clone().sub(A).normalize()
    const u=V().crossVectors(dir,abs(dir.y)>.88?V(1,0,0):V(0,1,0)).normalize()
    const v=V().crossVectors(dir,u)
    const start=paint.p.length/3
    for(let j=0;j<n;j++){
      const p=j*tau/n,w=u.clone().multiplyScalar(cos(p)).addScaledVector(v,sin(p))
      vertex(paint,...A.clone().addScaledVector(w,r).toArray(),col,.88)
      vertex(paint,...B.clone().addScaledVector(w,q).toArray(),col)
      const a=start+j*2,b=start+(j+1)%n*2
      paint.idx.push(a,b,a+1,b,b+1,a+1)
    }
    for(let j=1;j<n-1;j++)paint.idx.push(start,start+2*j+2,start+2*j,start+1,start+2*j+1,start+2*j+3)
  }
  function lathe(x,y,z,rows,color,n=10){
    for(let j=0;j<rows.length;j++){
      const [h,w,d=w,k=1,X=0,Z=0]=rows[j],o=paint.p.length/3
      for(let i=0;i<n;i++){
        const a=i*tau/n
        vertex(paint,x+X+sin(a)*w,y+h,z+Z+cos(a)*d,color,k)
        const m=o+i,l=o+(i+1)%n
        if(j)paint.idx.push(m-n,l-n,m,l-n,l,m)
      }
    }
  }
  function oval(x,y,z,w,h,d,col,n=7){
    lathe(x,y,z,[[-h,0,0,.54],[-h*.52,w*.88,d*.87,.8],[h*.17,w,d],[h*.72,w*.73,d*.69],[h,0,0]],col,n)
  }
  // Fine branching venation is a monochrome local texture. Each leaf
  // samples it in radial coordinates, irrespective of that leaf's tilt.
  function veins(){
    const cv=document.createElement('canvas');cv.width=cv.height=512
    const c=cv.getContext('2d')
    const g=c.createRadialGradient(256,256,0,256,256,256)
    for(const [k,col] of [[0,'#fff9b9'],[.13,'#d8da9e'],[.33,'#c7d6ae'],[.71,'#b6cdc5'],[1,'#f2d49c']])g.addColorStop(k,col)
    c.fillStyle=g;c.fillRect(0,0,512,512)
    function mark(x,y,a,b,d,f,w,col){
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,d,f);c.lineWidth=w;c.strokeStyle=col;c.stroke()
    }
    for(let i=0;i<19;i++){
      c.save();c.translate(256,256);c.rotate(i*tau/19)
      const drift=rand(-14,14)
      mark(1,0,160,drift,252,0,2.37,'#61847555')
      mark(0,0,158,drift-2,252,-1,1.62,'#fff8a8e0')
      for(const s of [-1,1])for(let j=0;j<15;j++){
        const L=28+j*14.94,u=L/251,z=2*u*(1-u)*drift,d=rand(36,65)
        mark(L,z,L+30,z+s*u*27,L+d,z+s*u*42,1.11,'#eee4bb70')
        for(let k=1;k<4;k++)mark(L+7*k,z+s*u*9*k,L+31,z+6,L+d,z+s*u*(19+k),.57,'#edecc64f')
      }
      c.restore()
    }
    for(let i=0;i<8200;i++){
      c.fillStyle=i%2?'#32654114':'#fffff51d'
      c.fillRect(rand(0,512),rand(0,512),rand(1,4),rand(1,3))
    }
    const tex=new T.CanvasTexture(cv);tex.anisotropy=4;return tex
  }
  const time={value:0}
  function breeze(m){
    m.onBeforeCompile=shader=>{
      shader.uniforms.lotusT=time
      shader.vertexShader='uniform float lotusT;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        float gust=sin(.84*lotusT+position.x*.55+position.z*.39);
        float ripple=sin(2.26*lotusT+position.z*1.38);
        float bend=max(0.,position.y);
        transformed.x+=bend*(.032*gust+.011*ripple);
        transformed.z+=bend*.023*gust;
        transformed.y+=.009*(gust+.31*ripple);
      `)
    }
    return m
  }
  const blades=make(breeze(new T.MeshLambertMaterial({map:veins(),side:T.DoubleSide,vertexColors:true,emissive:0x071e15})))
  const shell=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x491323})
  const flowerBatch=make(breeze(shell.clone()))
  const waterShade=make(new T.MeshBasicMaterial({color:0x071b20,opacity:.27,side:T.DoubleSide,transparent:true,depthWrite:false}))
  const green=[0x39745b,0x2b7067,0x538a59,0x607d49,0x859e57,0x3a765b,0x457c6d]
  paint.mat=breeze(baseMat.clone())
  function leaf(x,z,r,h,lod){
    const col=pick(green),tone=rand(.82,1.2),seed=rand(0,6.28),axis=rand(0,tau)
    const bend=h>.23?rand(-.48,.53):rand(-.11,.12),cup=rand(.066,.32)
    const n=[9,15,24,32][lod],rows=[1,2,3,4][lod]
    const center=vertex(blades,x,h,z,col,1.43,.5,.5)
    for(let j=1;j<=rows;j++){
      const d=j/rows
      for(let i=0;i<n;i++){
        const a=i*tau/n,p=a+axis,u=cos(a),v=sin(a)
        const R=d*r*(1+(.036*cos(5*a+seed)+.023*sin(9*a+seed))*d)
        const X=R*cos(p),Z=R*sin(p)
        const wave=d*d*(.061*sin(4*a+seed)+.04*cos(7*a+seed)+.013*sin(a*13))
        const Y=max(.029,h+r*(cup*d**1.64+bend*u*d+wave))
        const m=vertex(blades,x+X,Y,z+Z,col,tone*(.99+.078*cos(4*a+seed)+.12*d),.5+.448*u*d,.5+.448*v*d)
        const b=i===n-1?m+1-n:m+1
        if(j===1)blades.idx.push(center,b,m)
        else blades.idx.push(m-n,b,m,m-n,b-n,b)
      }
    }
    if(h>.06){
      if(lod>1)tube([x-.043,0,z+.018],[x,h,z],.005,.008,0x437338,4)
      else{
        quad([x-.024,0,z+.02],[x-.004,0,z+.02],[x+.008,h,z],[x-.009,h,z],0x457345)
        quad([x-.015,0,z+.013],[x-.015,0,z+.033],[x,h,z+.009],[x,h,z-.008],0x3a6d41)
      }
    }
    if(lod>1){
      const k=vertex(waterShade,x,.009,z,ink)
      for(let i=0;i<10;i++){
        const a=tau*i/10
        vertex(waterShade,x+r*.94*cos(a),.009,z+r*.94*sin(a),ink)
        waterShade.idx.push(k,k+i+1,k+1+(i+1)%10)
      }
      if(h>.25&&rand()<.42){
        const s=rand(.013,.034)
        oval(x,h+.007,z,s,s*.67,s,0x9cc9b7,5)
        oval(x-.005,h+.017,z+.01,s*.31,.006,s*.29,0xfffadc,4)
      }
    }
  }
  function pod(x,y,z,size,fine){
    lathe(x,y,z,[[-.074*size,.012*size],[.009*size,.053*size],[.025*size,.055*size],[.028*size,0]],0xabab40,fine?11:6)
    if(fine)for(let j=0;j<7;j++){
      const r=sqrt(j)*.014*size
      oval(x+r*cos(j*2.4),y+.028*size,z+r*sin(j*2.4),.008*size,.004*size,.008*size,0x536634,4)
    }
  }
  // Each corolla has three rings of independently cupped petals running
  // from an ivory foot through rose to a darker carmine brush tip.
  function flower(x,y,z,r,detail,open=1,b=flowerBatch){
    const N=[7,11,17,21][detail],M=[2,2,4,6][detail],W=detail>=2?3:2
    const style=rand(),pale=style<.2?0xfffadd:0xffdacb,blush=style<.2?0xf9d9c4:0xff999d
    const tip=style<.2?0xef8594:style<.62?0xec4266:0xce1f55
    for(let j=0;j<N;j++){
      const p=j/N,a=j*2.4,fling=open*(1-.79*p),span=rand(.89,1.17)*r
      const R=span*fling,H=span*(1.21-.82*fling)
      const S=sin(a),C=cos(a)
      const o=b.p.length/3
      for(let u=0;u<=M;u++){
        const f=u/M,width=span*(.16+.21*open)*(sin(PI*f)**.74+.024)
        for(let w=0;w<=W;w++){
          const q=w*2/W-1,axis=width*q
          const l=.044*r+R*(.67*f+.33*f*f)+span*.13*sin(f*PI)
          const h=H*f*(1.32-.32*f)+.092*r*abs(q)*sin(f*PI)
          const col=f>.84?tip:f>.46?blush:pale
          vertex(b,x+l*C-axis*S,y+h,z+l*S+axis*C,col,.91+.11*p+.093*(1-q*q))
          if(u&&w){
            const k=o+u*(W+1)+w
            b.idx.push(k-W-2,k-W-1,k,k-W-2,k,k-1)
          }
        }
      }
    }
    if(detail>1&&open>.72){
      const last=paint;paint=b
      oval(x,y+r*.214,z,r*.22,r*.14,r*.22,0xffc43e,9)
      if(detail===3)for(let j=0;j<14;j++){
        const a=tau*j/14
        oval(x+.21*r*cos(a),y+r*rand(.29,.4),z+.21*r*sin(a),.004,.011,.005,0xf9aa21,4)
      }
      paint=last
    }
  }
  function stalk(x,z,y,r,detail,kind){
    const q=rand(-.17,.19)
    if(detail>0){
      tube([x+q,-.018,z+.056],[x+q*.65,y*.49,z],.008,.009,moss,4)
      tube([x+q*.65,y*.49,z],[x,y,z],.009,.006,moss,4)
    }else tri([x+q-.021,-.02,z],[x+q+.01,-.02,z],[x,y,z],moss)
    if(kind===0)pod(x,y,z,r*7,detail>1)
    else flower(x,y,z,r,detail,kind===2 ? .117 : rand(.81,1.07))
  }
  // Open channels through the drifts lead the eye back to the little
  // boat. Low leaves in front keep the collector's face visible.
  for(let k=0;k<51;k++){
    const a=2.407*k,d=rand(10,36),x=d*cos(a)*1.1,z=d*sin(a)*.58
    if(hypot(x,z)<7)continue
    for(let j=0;j<27;j++){
      const p=j*2.42,u=x+cos(p)*sqrt(j)*.97,v=z+sin(p)*sqrt(j)*.81
      const m=hypot(u,v)
      if(abs(u)>44||abs(v)>23||m<5.3)continue
      const R=rand(.29,.633),h=rand(.079,.68)
      leaf(u,v,R,h,m<11.4?1:0)
      if(j%9===0)stalk(u+.4,v,h+.31,rand(.123,.232),m<11?1:0,pick([1,1,1,2]))
    }
  }
  for(const [x,z,n,r] of [[-3.84,.93,28,1.28],[3.76,1.46,22,1.07],[1.89,-2.61,29,1.11],[-1.31,-2.26,18,.96],
     [-4.64,-4.3,24,1.36],[5.18,-1.66,19,.95],[-3.41,4.86,25,1.19],[2.33,4.8,21,1.12]]){
    for(let j=0;j<n;j++){
      const a=j*2.381,l=r*sqrt(j/n)*1.7,u=x+l*cos(a),v=z+l*sin(a)
      if(abs(u)<2.59&&abs(v)<.82)continue
      const detail=hypot(u,v)<4&&abs(u)<3.16?2:1
      const h=rand(.082,.57)
      leaf(u,v,rand(.169,.459),h,detail)
      if(j%7===2)stalk(u+.21,v+.09,h+.299,rand(.118,.181),detail,pick([1,1,1,2,0]))
    }
  }
  for(const [x,z,w,h] of [[-1.81,1.05,.45,.23],[-2.33,1.3,.377,.1],[-1.4,1.3,.29,.052],[-1.08,1.91,.27,.065],
    [.79,1.26,.43,.085],[1.16,1.88,.41,.129],[1.63,1.46,.32,.34],[2.46,2.23,.34,.19],
    [-2.01,2.9,.47,.17],[2.16,3.36,.25,.2],[.4,-1.28,.46,.61],[-1.66,-1.14,.49,.36]])leaf(x,z,w,h,3)
  for(const [x,z,y,r,k] of [[-1.56,1.36,.58,.155,1],[-1.88,.84,.79,.127,2],[-1.12,1.08,.45,.121,0],
    [1.38,1.23,.584,.159,1],[1.02,1.68,.38,.14,2],[1.49,1.83,.42,.1,0],[-1.87,2.98,.56,.149,1],
    [.32,-1.35,.89,.171,1],[-1.78,-1.49,.91,.193,1]])stalk(x,z,y,r,3,k)
  for(let i=0;i<267;i++){
    const r=rand(5.12,13.43),a=i*2.4
    const x=r*cos(a),z=r*sin(a)
    if(abs(x+1.49)<.89&&z>2.6)continue
    leaf(x,z,rand(.28,.512),rand(.08,.31),1)
    if(i%8===1)stalk(x+.19,z+.28,rand(.51,.923),rand(.126,.214),1,pick([1,1,1,2]))
  }
  flush(paint,root,'莲梗与莲房',false)
  paint=make(baseMat)
  flush(blades,root,'莲叶何田田')
  flush(flowerBatch,root,'粉荷初放')
  flush(waterShade,root,'荷影',false)
  const skiff=group('一叶扁舟'),frames=[]
  const rail=0x733f24,grain=0xb1713e
  const length=2.372
  const bow=u=>.224*pow(abs(u),3.47)+.033*u
  const width=u=>.624-.464*pow(abs(u),2.19)
  const edge=u=>.378+bow(u)
  // Clinched strakes above the waterline and a tapering floor of planks.
  function hull(u,j,s){
    const h=[-.183,.04,.171,.29,.376][j]
    return [u*length,h+bow(u),s*width(u)*[.64,.78,.876,.961,1][j]]
  }
  for(const s of [-1,1]){
    for(let i=0;i<32;i++){
      const a=i/16-1,b=(i+1)/16-1
      for(let j=0;j<4;j++){
        const A=hull(a,j,s),B=hull(b,j,s),C=hull(b,j+1,s),D=hull(a,j+1,s)
        quad(A,B,C,D,[0x311c1c,wood,0x70361f,0x824328][j],rand(.92,1.05))
        if(j>0){
          const l=j===3 ? .009 : .006
          quad(A,B,[B[0],B[1]+l,B[2]+s*.005],[A[0],A[1]+l,A[2]+s*.005],j===3?grain:ink)
        }
      }
      const P=(u,v)=>[u*length,edge(u),v*width(u)]
      tube(P(a,s),P(b,s),.031,.032,wood,6)
      tube([a*length,edge(a)+.014,s*(width(a)-.028)],[b*length,edge(b)+.014,s*(width(b)-.028)],.017,.017,grain,4)
      if(i%2===0){
        for(let j=0;j<=5;j++){
          const y=.078+.047*j,z=s*width(a)*(.81+j*.031)
          oval(a*length,bow(a)+y,z,.008,.008,.007,0x291f20,4)
        }
        tube([a*length,.119+bow(a),width(a)*s*.76],[a*length,edge(a),width(a)*s*.94],.034,.024,wood,4)
      }
      for(let k=0;k<4;k++){
        const q=(u,v)=>[u*length,.152+bow(u),width(u)*s*v*.218]
        quad(q(a,k),q(a,k+.96),q(b,k+.96),q(b,k),k%2?oak:rail)
      }
    }
    box(s*length,.048+bow(s),0,.044,.342,.338,wood)
    for(let i=0;i<6;i++){
      const u=s*(.736+.048*i)
      box(u*length,edge(u)-.076,0,.112,.06,width(u)*1.846,i%2?oak:wood)
    }
  }
  for(const x of [-.748,.51,1.479]){
    const h=x<0 ? .489 : .399,d=width(x/length)*1.84
    const dz=x<0?-.247:0,L=x<0 ? .529 : d
    box(x,h-.043,dz,.253,.058,L,rail)
    for(const s of [-1,1])box(x,.161,dz+s*L*.357,.162,h-.187,.064,wood)
  }
  // One oar has been laid along the far gunwale.
  tube([-1.255,.451,-.466],[1.749,.436,-.46],.019,.021,grain,8)
  const oar=[[-2.28,.513,-.566],[-2.317,.507,-.431],[-1.54,.443,-.407],[-1.2,.451,-.462]]
  quad(...oar,oak)
  tube(oar[0],oar[2],.011,.025,grain)
  for(let i=0;i<5;i++){
    const x=1.33+i*.025
    tube([x,.401,-.48],[x,.46,-.455],.013,.013,rope,5)
  }
  for(let k=0;k<4;k++)for(let j=0;j<16;j++){
    const p=a=>[1.243+(.096+.013*k)*cos(a),.207+.017*k,.202+.116*sin(a)]
    tube(p(j*tau/16),p((j+1)*tau/16),.009,.009,rope,4)
  }
  // A woven basket, lotus pods, buds and a circular rush hat.
  function basket(x,y,z,r,full){
    const point=(h,a)=>[x+cos(a)*r*(.74+.261*h),y+h*r,z+sin(a)*r*(.74+.261*h)]
    lathe(x,y,z,[[.012,r*.73],[r*.95,r],[r*.972,r*.899],[r*.571,r*.73],[r*.43,0,0,.38]],0x9b6331,16)
    for(let j=0;j<9;j++){
      const h=(.13+.105*j)*r
      lathe(x,y,z,[[h,r*.754+h*.26],[h+.013,r*.77+h*.26]],j===8?wood:rope,18)
    }
    for(let k=0;k<18;k++)tube(point(.09,tau*k/18),point(.96,tau*k/18),.006,.009,0xc99556,4)
    for(let j=0;j<12;j++){
      const p=a=>[x+r*.88*cos(a),y+r*(.93+.915*sin(a)),z+r*.4*cos(a)]
      tube(p(j*PI/12),p((j+1)*PI/12),.009,.009,0xca9555,5)
    }
    if(full)for(let j=0;j<5;j++){
      const U=x+r*rand(-.83,1.12),H=y+r*rand(1.12,1.97),Z=z+r*rand(-.86,.69)
      tube([x,y+.113,z],[U,H,Z],.009,.006,moss)
      if(j%2)pod(U,H,Z,1,true)
      else flower(U,H,Z,.106,1,.13,paint)
    }
  }
  basket(.097,.161,.261,.267,true)
  basket(1.12,.18,-.188,.225,false)
  lathe(-1.597,.237,-.052,[[.012,.316],[.031,.31],[.061,.188],[.152,.109],[.179,.043],[.182,0]],0xc79046,22)
  lathe(-1.597,.237,-.052,[[.035,.288],[.042,.269]],0x57351d,21)
  flush(paint,skiff,'乌木船与采莲筐')
  const woman=window.cityActor({T,era:3},{role:'lady',seated:true,detail:2,seed:2288,
    color:0xb8463c,trim:0xffdcaa,skirt:0x377669,sash:0x713623,skin:0xebb490,scale:.966})
  skiff.add(woman.root)
  woman.root.position.set(-.729,.047,-.217);woman.root.rotation.y=-.235
  const joints=woman.mesh.skeleton.bones
  // The flower nods with the hand. It is anchored to the wrist so the
  // woman's fingers stay on the stem while she turns to the fish.
  const sprig=group('掌中一枝',woman.root)
  tube([0,-.226,0],[0,.358,0],.008,.006,moss,7)
  flower(0,.358,0,.106,3,.78,paint)
  flush(paint,sprig,'采下的荷花')
  const hairpin=group('簪花',joints[2])
  for(let j=0;j<6;j++)oval(-.098,.212+.016*cos(j*1.047),-.005+.019*sin(j*1.047),.012,.012,.012,0xffb596)
  oval(-.108,.212,0,.009,.009,.009,0xffdc65)
  tube([-.09,.212,.003],[-.108,.17,.002],.002,.002,0xe6b661)
  oval(-.108,.168,.002,.005,.008,.006,0xf5efd4,6)
  flush(paint,hairpin,'簪花')
  function reach(side,x,y,z){
    const b=side===1?12:6
    const dx=x-.198*side,h=hypot(dx,z),dy=1.343-y
    const len=.285,fore=.328
    const bend=Math.acos(min(1,max(-1,(h*h+dy*dy-len*len-fore*fore)/(2*len*fore))))
    const theta=atan2(h,dy)-atan2(fore*sin(bend),len+fore*cos(bend))
    joints[b].rotation.set(-theta,atan2(dx,z),0,'YXZ')
    joints[b+1].rotation.set(-bend,0,0)
    joints[b+2].rotation.set(.042,0,0)
  }
  frames.push(t=>{
    const lift=.5+.5*sin(t*.783),lean=.5+.5*cos(t*.71)
    skiff.rotation.set(.012*sin(t*1.7),.062+.061*cos(t*.223),.012*sin(t*1.26+.1))
    skiff.position.set(.058*sin(.314*t),.017*cos(t*1.84),.076*sin(.52*t))
    woman.gaze(.49*sin(t*.69)+.18,-.157+.176*lean)
    woman.pose(t)
    joints[1].rotation.x+=.071+.108*lean
    reach(1,.29+.123*(1-lift),1.087+.192*lift,.329+.063*lift)
    reach(-1,-.231-.037*lean,.918+.059*(1-lean),.354+.106*lean)
    woman.root.updateWorldMatrix(true,true)
    sprig.position.copy(woman.root.worldToLocal(joints[14].localToWorld(V(0,-.072,.015))))
    sprig.rotation.set(.029+.183*cos(t*.79),0,-.213-.29*(1-lift))
  })

  // The main river is opaque. A very thin translucent dorsal surface at
  // the waterline lets the changing river colours wash through the fish.
  // The travelling bend strengthens from snout to tail and flows through
  // both lobes of the caudal fin. One school, one dynamic vertex buffer.
  const shoal=[],ripples=[]
  paint=make(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.747,depthWrite:false}))
  const tones=[0xd46129,0x89371e,0x234749,0xec9752,0x182f39,0xc0472b,0x3b584d]
  for(let i=0;i<21;i++){
    const start=paint.p.length/3,color=tones[i%tones.length]
    const len=rand(.256,.467)
    const profile=[[.39,.012],[.33,.086],[.21,.117],[.05,.125],[-.1,.11],[-.24,.073],[-.368,.034],[-.416,.026]]
    for(let j=0;j<profile.length;j++){
      const [x,w]=profile[j],n=6
      for(let k=0;k<=n;k++){
        const u=k*2/n-1
        const v=vertex(paint,x,.054*sqrt(1-u*u)*min(1,w*11.4),w*u,color,(1-.38*abs(u))*(j===3?1.13:1))
        if(k&&j)paint.idx.push(v-8,v-1,v,v-8,v,v-7)
      }
    }
    for(const side of [-1,1]){
      tri([.187,.017,.062*side],[.023,.004,.196*side],[-.052,.006,.171*side],color,.81)
      quad([-.342,.008,.029*side],[-.501,.018,.117*side],[-.657,.003,.131*side],[-.446,.022,-.016*side],color)
      tri([-.373,.008,.023*side],[-.557,.019,.036*side],[-.62,.015,.121*side],color,.66)
      tri([-.483,.022,.023*side],[-.52,.023,.032*side],[-.594,.019,.102*side],0xe3bd74,.5)
      oval(.267,.039,.068*side,.025,.013,.021,ink,5)
      oval(.271,.054,.067*side,.008,.003,.008,0xe3be7d,4)
    }
    tri([.033,.055,-.017],[-.27,.043,.021],[-.014,.055,.029],0xf2c381,.67)
    shoal.push({start,end:paint.p.length/3,len,i,speed:rand(.37,.67),phase:i*.72})
  }
  const fish=flush(paint,root,'鱼戏莲叶间',false),fpos=fish.geometry.attributes.position,rest=fpos.array.slice()
  fpos.setUsage(T.DynamicDrawUsage);fish.renderOrder=3
  fish.geometry.boundingSphere=new T.Sphere(V(0,.1,0),16)
  function trail(item,t){
    const {speed,i,phase}=item,a=phase+speed*t
    const u=a+.143*sin(a*2.13+i)
    if(i<6)return [sin(u)*1.61+.19*cos(i),1.464+.367*sin(2*u+.25*i)+.166*sin(i*2.2)]
    if(i<10)return [2.51*cos(u),2.43+.814*sin(u)+.209*sin(u*3)]
    if(i<15)return [4.4*sin(u+.175*i),3.72*cos(u)]
    return [7*cos(u*1.14),5.47*sin(u)]
  }
  frames.push((t,near)=>{
    fish.visible=near
    if(!near)return
    for(const item of shoal){
      const [x,z]=trail(item,t),[X,Z]=trail(item,t+.028),phi=atan2(Z-z,X-x)
      const s=sin(phi),c=cos(phi),r=item.len
      for(let i=item.start*3;i<item.end*3;i+=3){
        const a=rest[i],d=.132*(a-.27)**2*sin(12*t+item.i+a*4.7)
        const b=rest[i+2]+d
        fpos.array[i]=x+r*(a*c-b*s)
        fpos.array[i+1]=.007+r*rest[i+1]
        fpos.array[i+2]=z+r*(a*s+b*c)
      }
    }
    fpos.needsUpdate=true
  })
  // Open ripple crests appear where a fish brushed the surface. Their
  // centres stay at the point of contact as the fish swims away.
  paint=make(new T.MeshBasicMaterial({color:0xe1f5da,side:T.DoubleSide,transparent:true,opacity:.55,depthWrite:false}))
  for(let j=0;j<8;j++)for(let n=0;n<2;n++){
    const phase=rand(0,5),start=paint.p.length/3,offset=rand(0,.51)
    for(let k=0;k<=47;k++){
      const a=tau*(k/48+offset),r=1+.023*cos(7*a+phase)
      const m=vertex(paint,cos(a)*r,.004,sin(a)*r,ink)
      vertex(paint,cos(a)*r,.004,sin(a)*r,ink)
      if(k>0&&k!==11&&k!==12&&k!==27&&k!==36)paint.idx.push(m-2,m-1,m,m,m-1,m+1)
    }
    ripples.push({start,end:paint.p.length/3,j,n})
  }
  const rings=flush(paint,root,'轻涟',false),rpos=rings.geometry.attributes.position,rbase=rpos.array.slice()
  rings.geometry.boundingSphere=new T.Sphere(V(0,0,0),9)
  rings.renderOrder=4
  frames.push((t,near)=>{
    rings.visible=near
    if(!near)return
    for(const {start,end,j,n} of ripples){
      const period=4.62+.39*cos(j),age=(t+period+j*.611)%period
      const f=min(1,max(0,(age-n*.181)/1.94))
      const [x,z]=trail(shoal[j],t-age)
      const D=.029+f*.382
      for(let k=start;k<end;k++){
        const r=D-(k%2)*.0122*(1-f)*min(1,7*f)
        rpos.array[3*k]=x+r*rbase[3*k]
        rpos.array[3*k+2]=z+r*rbase[3*k+2]
      }
    }
    rpos.needsUpdate=true
  })
  // Two scarlet dragonflies stop in the air, then dart to the next leaf.
  paint=make(baseMat)
  for(let i=0;i<2;i++){
    const L=i ? .79 : 1
    tube([0,0,-.056*L],[0,0,.034*L],.003*L,.005*L,0xad211c,5)
    oval(0,0,.039*L,.009*L,.009*L,.008*L,0x76231e,7)
    const start=paint.p.length/3
    for(const s of [-1,1])for(const b of [-1,1]){
      const A=[0,0,.019*L],B=[s*.063*L,.012*L,(.015+.023*b)*L],C=[s*.072*L,.009*L,(.007+.022*b)*L],D=[s*.041*L,.003*L,(.005+.014*b)*L]
      quad(A,B,C,D,0xead99f)
      tri(B,C,[s*.053*L,.012*L,(.013+.019*b)*L],0x76231e)
    }
    const dart=flush(paint,root,'红蜻蜓',false)
    const pos=dart.geometry.attributes.position,Y=pos.array.slice()
    frames.push((t,near)=>{
      dart.visible=near
      if(!near)return
      const wave=t*.74+i*2.1,move=sin(wave)**3,k=sin(119*t)*.47
      dart.position.set((i?-1.88:1.22)+.51*move,.784+.087*cos(2*wave)+.053*move,(i?1.57:1.38)+.23*cos(wave*1.63))
      dart.rotation.y=sin(wave)*2
      for(let j=start;j<pos.count;j++)pos.setY(j,Y[j*3+1]+k*abs(Y[j*3]))
      pos.needsUpdate=true
    })
  }

  function update(t,dt,near=true){
    time.value=t
    for(const f of frames)f(t,near)
  }
  function floorAt(x,z){
    if(abs(x)>46||abs(z)>24)return null
    const dx=x-skiff.position.x,dz=z-skiff.position.z
    const a=skiff.rotation.y,u=(dx*cos(a)-dz*sin(a))/length
    return abs(u)<.98&&abs(dx*sin(a)+dz*cos(a))<width(u) ? .16+bow(u)+skiff.position.y : 0
  }
  update(0,0,true)
  return {blocks:[],update,floor:floorAt}
}
