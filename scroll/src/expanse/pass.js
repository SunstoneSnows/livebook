// 河西 · A rammed earth threshold, a post station and a train of Bactrian
// camels. The gate is an imagined meeting place along the desert road.
window.ShanPass=function ShanPass(T,root,land){
  'use strict'
  const {sin,cos,sqrt,hypot,PI,max,min,abs,floor,atan2,exp}=Math,tau=2*PI
  let seed=772191
  const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[floor(rand(0,a.length))],V=(...a)=>new T.Vector3(...a)
  const blocks=[],frames=[],colors=new Map()
  const ink=0x28232a,wood=0x482a22,oak=0x74442b,red=0x9c3a21,rope=0xb28453,tile=0x283843,bronze=0x3b5351,gold=0xedb95a
  const sand=0xd9a56c,adobe=0xb17a48,clay=0x875031,reeds=0xbc894e
  const group=(name,parent=root)=>{const g=new T.Group();g.name=name;parent.add(g);return g}
  const baseMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const sandMat=baseMat.clone()
  // The different scales of striations follow height, with the fine ripples
  // on the ground bent by the same noise that breaks the clay into layers.
  sandMat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 loess;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloess=position;')
    shader.fragmentShader=`
      varying vec3 loess;
      float hashSand(vec2 p){
        vec3 h=fract(vec3(p.xyx)*.1031);h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
      }
      float fleck(vec2 p){
        vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
        return mix(mix(hashSand(a),hashSand(a+vec2(1.,0.)),b.x),mix(hashSand(a+vec2(0.,1.)),hashSand(a+1.),b.x),b.y);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=loess.xz+vec2(.312,1.12)*loess.y;
      float wind=fleck(p*.41);
      float stroke=fleck(p*vec2(.24,1.67));
      float stone=fleck(p*vec2(2.01,6.12)+.57*stroke);
      float grit=fleck(p*vec2(24.85,26.37));
      float wall=1.-abs(normalize(cross(dFdx(loess),dFdy(loess))).y);
      float crease=pow(.5+.5*cos(28.*loess.y+stroke*1.54),6.);
      float wave=sin(loess.x*4.6+loess.z*21.+wind*4.+stroke*.6);
      float rammed=.83+.13*wind+.14*stone+.21*grit-.17*crease;
      float dune=.74+.215*wind+.089*grit+.14*stroke+.04*wave;
      diffuseColor.rgb*=mix(dune,rammed,wall);
      diffuseColor.rgb*=1.-.18*smoothstep(.8,.98,grit);
    `)
  }
  const make=mat=>({p:[],c:[],idx:[],mat})
  const paint=make(baseMat),loam=make(sandMat)
  const origin=[0,0,0];let cs=1,ss=0
  function at(x=0,z=0,a=0,y=0){origin[0]=x;origin[1]=y;origin[2]=z;cs=cos(a);ss=sin(a)}
  function vertex(b,x,y,z,color,k=1){
    const id=b.p.length/3
    b.p.push(origin[0]+cs*x+ss*z,y+origin[1],origin[2]-ss*x+cs*z)
    if(!colors.has(color))colors.set(color,new T.Color(color))
    const rgb=colors.get(color)
    b.c.push(rgb.r*k,rgb.g*k,rgb.b*k)
    return id
  }
  function geometry(b){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
    g.setIndex(b.idx);g.computeVertexNormals()
    b.p.length=b.idx.length=b.c.length=0
    return g
  }
  function flush(b,owner,name,cast=true){
    const mesh=new T.Mesh(geometry(b),b.mat);mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=cast
    owner.add(mesh);return mesh
  }
  function quad(a,b,d,e,col,k=1,g=paint){
    const j=vertex(g,...a,col,k);vertex(g,...b,col,k);vertex(g,...d,col,k);vertex(g,...e,col,k)
    g.idx.push(j,j+1,j+2,j,j+2,j+3)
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
  function block(x,z,w,d){blocks.push([x-w*.5,x+w*.5,z-d*.5,z+d*.5])}

  function slope(x,z,w,d,H,shrink,col,y=0){
    const p=(a,b,h)=>[x+a*(w*.5-h*shrink),y+h*H,z+b*(d*.5-h*shrink)]
    for(let i=0;i<4;i++){
      const c=[[-1,1],[1,1],[1,-1],[-1,-1]],a=c[i],b=c[(i+1)%4]
      quad(p(...a,0),p(...b,0),p(...b,1),p(...a,1),col,1,loam)
    }
    quad(p(-1,1,1),p(1,1,1),p(1,-1,1),p(-1,-1,1),col,1.12,loam)
  }
  // Crescent dunes along the edge, with a low saddle between the
  // southern ridges so that a walker sees the entire gate.
  const mounds=[[-52,23,17,13,4.3],[50,26,17,11,4.9],[-63,-17,16,19,4.2],
    [58,-26,12,12,3.24],[29,-28,19,14,3.6],[-37,-31,19,11,3.51],
    [-26,34,19,7,1.2],[15,32,12,7,.68],[-43,13,8,7,1.36],[46,11,14,8,1.4]]
  // The caravan stands on the same ground as the approaching road.
  // Draw only the crescent dunes, letting their feet sink into the
  // existing terrain. No rectangular sand sheet spans the intervening yard.
  const bed=(x,z,tint)=>land.ground(root.position.x+x,root.position.z+z,tint)-root.position.y
  function dune(x,z){
    let h=0
    for(const [X,Z,w,d,H] of mounds){
      const u=(x-X)/w,v=(z-Z)/d
      if(abs(u)>1||abs(v)>1.55)continue
      const r=v+.5*u*u+.064*sin(6*u)
      h+=H*max(0,1-u*u)**1.5*max(0,1-r*r)**2*(1-.56*abs(r))
    }
    return h*land.ramp(67,57,abs(x))*land.ramp(36,31,abs(z))
  }
  function ground(x,z){
    if(abs(x)>68||abs(z)>37)return null
    const lo=bed(x,z),a=min(135,floor(x+68)),b=min(73,floor(z+37))
    const u=x+68-a,v=z+37-b,i=b*row+a,j=i+row
    if(max(rise[i],rise[j],rise[i+1],rise[j+1])<=.065)return lo
    // The tip-to-tip diagonal in the dune mesh runs top left to bottom right.
    const y=(1-max(u,v))*altitude[i]+min(u,v)*altitude[j+1]+
      (v>u?(v-u)*altitude[j]:(u-v)*altitude[i+1])
    return max(lo,y)
  }
  const nx=136,nz=74,row=nx+1
  const rise=new Float32Array((nx+1)*(nz+1))
  const altitude=new Float32Array(rise.length),tint=[]
  const index=new Int32Array(rise.length).fill(-1)
  function tip(k){
    if(index[k]!==-1)return index[k]
    const x=k%row-68,z=floor(k/row)-37,h=rise[k]
    const y=bed(x,z,tint)+h-.085
    altitude[k]=y
    const id=vertex(loam,x,y,z,sand,.91+.08*sin(z*1.4+x*.49)+.05*cos(x*.56)+.11*min(1,h))
    const edge=land.ramp(.86,.045,h)
    for(let c=0;c<3;c++)loam.c[3*id+c]+=edge*(tint[c]-loam.c[3*id+c])
    return index[k]=id
  }
  for(let i=0;i<=nz;i++)for(let j=0;j<=nx;j++){
    const k=i*row+j,a=k-row
    rise[k]=dune(j-68,i-37)
    if(i&&j&&max(rise[k],rise[k-1],rise[a],rise[a-1])>.065)
      loam.idx.push(tip(a-1),tip(k-1),tip(k),tip(a-1),tip(k),tip(a))
  }
  flush(loam,root,'关外沙丘',false)
  for(let i=0;i<2500;i++){
    const x=rand(-64,64),z=rand(-34,34),y=ground(x,z)+.006
    const r=rand(.045,.336),a=rand(-.46,.38),C=cos(a),S=sin(a)
    tri([x-r*C,y,z-r*S],[x+r*C,y,z+r*S],[x+.53*r,y+.007,z+.082*r],pick([0xc18c54,0xf4cb8a,0x986c44]))
  }
  for(let j=0;j<326;j++){
    const x=rand(-65,65),z=rand(-36,36)
    if(abs(x)<12||abs(x)<38&&z>6&&z<23)continue
    const h=ground(x,z),s=rand(.29,1.28)
    for(let k=0;k<11;k++){
      const a=k*2.4,r=rand(.16,.61)*s,y=rand(.09,.36)*s
      tri([x-.024,h,z],[x+.053,h,z+.014],[x+cos(a)*r,h+y,z+sin(a)*r],pick([0x805633,0xa48644,0xd0a454]))
    }
    if(j%3===0)oval(x+.15,h,z+.16,s*.26,s*.17,s*.31,pick([0x956447,0x996239,0x644531]),5)
  }
  flush(paint,root,'砾石与蒿草',false)
  // Timber and tiles. Hip-roof grids carry a gentle lift at their ends.
  function roof(x,y,z,w,d,rise,detail){
    at(x,z)
    const W=w/2,D=d/2,N=detail?30:14
    for(const s of [-1,1]){
      const p=(u,v)=>[u*(W-D*v*.86),y+rise*v-.24*sin(PI*v)+.34*(1-v)*abs(u)**4,s*D*(1-v)]
      const g=(u,v)=>[s*(W-D*.86*v),y+rise*v-.24*sin(PI*v)+.34*(1-v)*abs(u)**4,D*u*(1-v)]
      for(const fn of [p,g]){
        const n=fn===p?N:floor(N*d/w)
        for(let i=0;i<n;i++){
          const u=i*2/n-1,q=(i+1)*2/n-1
          for(let j=0;j<4;j++){
            const a=j*.25,b=a+.25
            quad(fn(u,a),fn(q,a),fn(q,b),fn(u,b),j%2?tile:0x324042)
            if(detail&&i%2===0)tube(fn(u,a),fn(u,b),.059,.048,0x445558,4)
          }
          const A=fn(u,0),B=fn(q,0)
          tube(A,B,.117,.116,tile,5)
          A[1]-=.174;B[1]-=.174
          tube(A,B,.125,.125,wood,4)
          if(detail){
            const C=fn(u,.19)
            C[1]-=.37;A[1]-=.134
            tube(C,A,.073,.071,oak,4)
          }
        }
      }
      for(let j=0;j<4;j++){
        const a=j*.25,b=a+.25
        for(const t of [-1,1]){
          const A=p(t,a),B=p(t,b)
          A[1]+=.105;B[1]+=.105
          tube(A,B,.131,.129,0x48605d,6)
        }
      }
      const end=W-D*.86,h=y+rise
      tube([s*end,h+.12,0],[s*(end+.427),h+.355,0],.165,.083,tile)
      tube([s*(end+.427),h+.355,0],[s*(end+.516),h+.473,0],.104,.044,bronze)
    }
    const r=W-D*.86
    tube([-r-.13,y+rise+.105,0],[r+.13,y+rise+.105,0],.189,.189,tile,8)
    at()
  }
  const flags=[]
  function banner(x,z,y,H,scale,color){
    tube([x,y,z],[x,y+H,z],.073*scale,.04*scale,wood,7)
    oval(x,y+H,z,.103*scale,.146*scale,.103*scale,gold)
    for(const k of [.18,.36,.59])oval(x,y+H-scale*k,z,.078*scale,.072*scale,.079*scale,k<.4?red:gold)
    flush(paint,root,"旌节")
    const L=2.46*scale,D=1.58*scale
    for(let j=0;j<7;j++){
      const tail=j===0||j===6||j===3
      const n=tail?23:15
      for(let i=0;i<n;i++){
        const p=(a,b)=>[L*a/15,-D*b/7,0]
        quad(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),tail&&i>14?red:i===1||j===0||j===6?gold:color)
      }
    }
    const mesh=flush(paint,root,'风旌',true)
    mesh.position.set(x,y+H-scale*.16,z)
    const att=mesh.geometry.attributes.position
    flags.push({att,mesh,base:att.array.slice(),scale,L,phase:rand(-1,1)})
  }
  function lookout(x,y,z,grand){
    const h=grand?3.79:2.87,w=grand?10.46:4.7,d=grand?5.76:3.62
    const W=w*.5,D=d*.5
    at(x,z,0,y)
    box(0,0,0,w+.59,.25,d+.6,wood)
    box(0,.24,0,w+.22,.118,d+.25,oak)
    box(0,h-.22,0,w+.23,.32,d+.33,red)
    box(0,h-.46,0,w+.13,.13,d+.14,bronze)
    const n=grand?6:3
    for(const s of [-1,1]){
      for(let j=0;j<=n;j++){
        const X=j*w/n-W
        tube([X,.3,s*D],[X,h,s*D],.133,.114,red,8)
        box(X,h-.43,s*D,.53,.18,.38,oak)
        box(X,h-.26,s*D,.38,.26,.94,wood)
        box(X,h-.14,s*D,.71,.21,.56,red)
        box(X,h+.03,s*D,.88,.119,1.66,oak)
        if(grand&&j!==n){
          box(X+w/n*.5,.7,s*D,w/n,.04,.11,red)
          for(let k=1;k<5;k++)box(X+k*w/n/5,.342,s*D,.062,1.03,.061,wood)
          const Z=s*(D-.92)
          box(X+w/n/2,.32,Z,w/n-.056,h-.55,.1,wood)
          box(X+w/n/2,1.48,Z+.11*s,w/n-.32,1.47,.055,ink)
          for(let k=1;k<7;k++)box(X+w/n*k/7,1.47,Z+.16*s,.044,1.52,.044,oak)
        }
      }
      for(const Y of [.455,1.34]){
        box(0,Y,s*D,w,.108,.13,wood)
        box(s*W,Y,0,.132,.1,d,wood)
      }
      box(s*W,h-.27,0,.222,.31,d+.43,wood)
      box(s*W,h-.05,0,.54,.16,d+.93,red)
      for(let i=-1;i<=1;i++){
        tube([s*W,.32,D*.5*i],[s*W,h,D*.5*i],.123,.107,red,7)
        tube([s*W,h-.87,D*.5*i],[s*(W+.91),h-.02,D*.5*i],.083,.073,oak)
      }
    }
    at();flush(paint,root,'木阙')
    roof(x,y+h+.27,z,w+3.25,d+2.61,grand?2.06:1.37,grand)
    flush(paint,root,'瓦垄')
  }
  const gateZ=-6
  for(const s of [-1,1]){
    const x=s*7.61
    slope(x,gateZ,9.32,11.52,7.7,.82,adobe)
    block(x,gateZ,9.32,11.52)
    slope(s*30.59,gateZ,38.4,4.78,5.46,.47,adobe)
    block(s*30.59,gateZ,38.4,4.78)
    for(const j of [0,1]){
      const X=s*(21.37+j*28),w=8.04,h=j?8.13:7.23
      slope(X,gateZ,w,w,h,.85,adobe)
      block(X,gateZ,w,w)
      slope(X,gateZ,w-1.24,w-1.24,.185,0,clay,h)
      if(j)lookout(X,h+.2,gateZ,false)
      else for(let n=0;n<5;n++)for(const u of [-1,1])slope(X+1.37*(n-2),gateZ+u*2.94,1.17,.62,.84,.073,adobe,h+.15)
      banner(X-2.14,gateZ+2.86,h+.1,j?6:4.9,1.04,0x96271e)
    }
    for(let i=0;i<32;i++){
      const X=s*(12+i*1.126)
      slope(X,gateZ+1.513,.78,.841,.79,.067,adobe,5.42)
      if(i%2)box(X,4.84,gateZ+1.981,.15,.13,.27,oak)
    }
    for(let i=0;i<6;i++)slope(s*(3.79+i*1.32),gateZ+4.41,.91,.71,.91,.076,adobe,7.57)
    for(const q of [-1,1]){
      box(s*3.045,0,gateZ+q*4.56,.74,5.75,.654,wood)
      box(s*3.045,0,gateZ+q*4.56,.96,.79,.842,0x766152)
      for(const y of [1.05,4.53,5.06])box(s*3.045,y,gateZ+4.56,.8,.16,.73,bronze)
      for(let i=0;i<4;i++)box(s*3.03,4.91+i*.224,gateZ+q*4.56,1.16+i*.336,.218,.64,i%2?red:wood)
    }
    box(s*3.223,.012,gateZ,1.04,5.22,8.97,wood)
    for(let j=0;j<20;j++)box(s*2.704,.063,gateZ-4.05+j*.425,.097,5.24,.401,oak)
    for(const y of [.47,1.78,3.61,4.89])box(s*2.663,y,gateZ,.153,.183,8.81,wood)
    for(let i=0;i<14;i++)for(const q of [-1,1]){
      const X=x+rand(-3.7,3.6),Y=.43+i*.47,Z=gateZ+q*(5.78-Y*.107)
      quad([X-.6,Y,Z],[X+.86,Y+.01,Z],[X+.266,Y+.085,Z],[X-.46,Y+.063,Z],i%3?0x8b572f:0xc19153)
    }
    banner(s*9.36,gateZ+3.89,7.45,6.9,1.45,0xc5381f)
  }
  box(0,5.24,gateZ,7.9,.66,9.99,wood)
  slope(0,gateZ,9.3,10.21,1.87,.15,adobe,5.83)
  for(const s of [-1,1]){
    box(0,5.77,gateZ+s*5.04,8.9,.4,.48,red)
    box(0,6.31,gateZ+s*5.19,9.93,.26,.65,wood)
    for(let j=-12;j<=12;j++)tube([j*.38,6.384,gateZ+s*5.81],[j*.38,6.85,gateZ+s*4.92],.183,.179,tile,6)
    box(0,6.14,gateZ+s*5.69,9.83,.24,.22,oak)
  }
  for(let k=-3;k<=3;k++)box(0,5.07,gateZ+1.26*k,5.91,.24,.22,oak)
  flush(paint,root,'关门')
  flush(loam,root,'夯土边墙')
  lookout(0,7.75,gateZ,true)
  frames.push(t=>{
    for(const {mesh,att,base,scale,L,phase} of flags){
      for(let i=0;i<att.count;i++){
        const j=i*3,x=base[j],y=base[j+1],u=x/L
        const q=4.3*t+phase-u*7+.34*y
        att.setXYZ(i,x*(.94+.033*sin(q)),y+.093*x*sin(q*.74)-.14*x,(.28*sin(q)+.084*sin(q*1.77))*u*scale)
      }
      att.needsUpdate=true;mesh.geometry.computeVertexNormals()
    }
  })
  // Each animal is a single painted skinned mesh. Feet, hocks, neck,
  // muzzle, load and tail all have their own pivots in the same frame.
  const coats=[[0xb56c37,0x713b25,0xe5a05b],[0xd6995e,0x8c4c2b,0xf2bb72],
    [0x885032,0x4e2f24,0xd59152],[0xbf793c,0x7a3d23,0xe8a859],[0xcea066,0x935337,0xf5c789]]
  function camel(index,s,standing=false){
    const g=group('双峰驼'),[mid,deep,light]=coats[index%5],bones=[],bind=[]
    let active=0
    function select(b){
      while(bind.length<paint.p.length/3)bind.push(active)
      active=b.id
    }
    function part(parent,x,y,z){
      const node=new T.Bone(),id=bones.length
      node.position.set(x-(parent?.x||0),y-(parent?.y||0),z-(parent?.z||0))
      if(parent)parent.node.add(node)
      bones.push(node);select({id});return {node,x,y,z,id}
    }
    const hips=part(null,0,1.287,0)
    oval(0,1.325,0,.414,.412,.881,mid,14)
    oval(0,1.337,-.568,.391,.392,.432,mid,11)
    oval(0,1.31,.561,.362,.402,.361,mid,11)
    for(const e of [-1,1]){
      const z=e*.475
      lathe(0,1.518,z,[[0,.369,.45,.87],[.168,.32,.341],[.352,.229,.207],[.516,.132,.108],[.581,0,0]],mid,11)
      lathe(0,1.867,z,[[0,.234,.22,.78],[.103,.186,.147],[.179,.128,.104],[.259,.028,.052],[.287,0,0]],deep,9)
      for(let j=0;j<22;j++){
        const a=j*2.40,S=sin(a),C=cos(a),r=rand(.126,.241)
        const tip=[r*S,rand(1.748,1.917),z+r*C]
        tri([.168*S,2.008,z+.153*C],[.21*sin(a+.36),1.922,z+.19*cos(a+.36)],tip,j%4?deep:mid)
      }
    }
    const neck=part(hips,0,1.266,.636)
    lathe(0,0,0,[[1.126,.16,.118,.6,0,.739],[1.24,.295,.216,.83,0,.784],
      [1.4,.262,.276,1,0,.819],[1.481,.206,.25,1,0,.92],[1.69,.125,.18,1,0,1.048],
      [1.884,.126,.144,1,0,1.095],[2.097,.141,.13,1.06,0,1.114]],mid,12)
    for(let i=0;i<30;i++){
      const p=i/30,z=.64+.402*sqrt(p),y=1.456+.604*p
      const dir=i%2?1:-1
      const L=rand(.051,.139)
      tri([dir*.064,y,z],[dir*.097,y-.087,z+.012],[dir*.046,y-.067,z-L],i%3?deep:mid)
      if(i<13)tri([dir*.102,y-.127,z+.27],[dir*.16,y-.168,z+.259],[dir*.076,y-.289,z+.239],deep)
    }
    for(const e of [-1,1]){
      tube([e*.036,1.657,.796],[e*.231,1.516,.904],.023,.022,wood,5)
      tube([e*.231,1.516,.904],[e*.114,1.361,1.182],.023,.019,red,5)
      tube([e*.114,1.361,1.182],[0,1.369,1.196],.022,.022,wood,5)
      for(let i=0;i<3;i++)oval(e*(.122+.047*i),1.37+i*.057,1.18-i*.094,.024,.025,.023,gold,5)
    }
    for(const s of [-1,1])for(let i=0;i<42;i++){
      const v=rand(.08,.98),z=.77+.331*sqrt(v),y=1.22+.712*v,r=(.301-.174*sqrt(v))*s
      tri([r,y,z],[r*.953,y+.021,z+.057],[r*1.022,y-.077,z+.083],i%5?mid:light)
    }
    tube([0,1.35,1.19],[0,1.242,1.19],.016,.011,wood)
    lathe(0,1.164,1.193,[[0,.059],[.018,.06],[.058,.039],[.079,0]],gold,8)
    oval(0,1.158,1.193,.022,.025,.022,ink)
    const head=part(neck,0,2.066,1.111)
    oval(0,2.085,1.136,.149,.143,.178,mid,12)
    tube([0,2.073,1.206],[0,2.008,1.469],.139,.093,mid,11)
    oval(0,1.997,1.454,.109,.085,.093,light,11)
    oval(0,1.96,1.392,.092,.059,.139,deep,10)
    oval(0,1.993,1.523,.081,.028,.024,deep,9)
    for(const a of [-1,1]){
      oval(a*.055,2.017,1.533,.016,.012,.009,ink)
      oval(a*.129,2.113,1.237,.021,.018,.028,0x261913,8)
      oval(a*.141,2.119,1.252,.006,.005,.005,0xf2dbb9)
      tube([a*.139,2.137,1.188],[a*.132,2.128,1.262],.014,.009,deep)
      tube([a*.082,2.17,1.059],[a*.107,2.286,.984],.054,.02,mid)
      oval(a*.107,2.24,1.052,.026,.041,.024,deep)
      tube([a*.118,1.937,1.409],[a*.129,2.137,1.375],.016,.016,red,5)
      tube([a*.12,1.951,1.405],[a*.162,2.073,1.073],.016,.016,wood)
      tube([a*.162,2.073,1.073],[a*.08,2.146,.959],.015,.015,red)
      oval(a*.13,1.964,1.398,.026,.026,.026,gold)
    }
    tube([-.123,2.137,1.375],[.123,2.137,1.375],.017,.018,red)
    tube([-.121,1.937,1.409],[.121,1.937,1.409],.017,.016,wood)
    for(let i=0;i<7;i++){
      const x=(i-3)*.017
      tri([x-.019,1.967,1.294],[x+.02,1.961,1.34],[x,1.821+rand(-.05,.05),1.226],i%2?deep:mid)
    }
    const tail=part(hips,0,1.479,-.929)
    tube([0,1.494,-.901],[0,.828,-1.103],.035,.021,deep,7)
    oval(0,.811,-1.11,.047,.143,.048,deep)
    const leg=[]
    for(const f of [-1,1])for(const e of [-1,1]){
      const x=e*.197,z=f*.632
      const thigh=part(hips,x,1.199,z)
      oval(x,1.174,z,.131,.28,.178,mid,9)
      tube([x,1.175,z],[x,.653,z+f*.071],.125,.059,mid,7)
      for(let k=0;k<6;k++){
        const X=x+e*.135,Z=z-.09+.028*k
        tri([X,1.238,Z],[X,1.225,Z+.061],[X-e*.037,rand(.911,1.023),Z+.019],k%2?mid:light)
      }
      const shin=part(thigh,x,.653,z+f*.071)
      oval(x,.651,z+.071*f,.062,.071,.081,deep)
      tube([x,.657,z+.071*f],[x,.156,z-.019*f],.053,.036,mid,7)
      const hoof=part(shin,x,.136,z)
      oval(x,.139,z-.012,.054,.053,.054,deep)
      tube([x,.15,z-.012],[x,.061,z+.028],.045,.063,deep,6)
      for(const side of [-1,1])oval(x+side*.031,.05,z+.05,.041,.047,.098,0x48302a,7)
      leg.push({thigh,shin,hoof,e,f})
    }
    const load=part(hips,0,1.645,0)
    const blanket=[0x234d57,0x913623,0x40555a,0x903a25,0x6c4838][index%5]
    for(const e of [-1,1]){
      const x=e*.409
      box(x,1.033,0,.064,.667,1.073,blanket)
      for(const y of [1.081,1.117,1.675])box(e*.447,y,0,.022,.014,1.045,gold)
      for(const k of [-1,1])box(e*.447,1.057,k*.492,.016,.613,.021,gold)
      for(let j=0;j<19;j++){
        const z=(j-9)*.054
        tube([x,1.052,z],[x+e*.027,.966+.014*cos(j*1.42),z-.018],.012,.014,j%3?red:gold,3)
      }
      tube([x,1.44,.51],[e*.241,1.49,.92],.024,.025,wood)
      tube([x,1.416,-.42],[e*.303,1.419,-.875],.023,.021,oak)
      tube([e*.303,1.419,-.875],[0,1.407,-.998],.023,.021,oak)
      if(index%5!==4){
        const relief=index===1||index===3
        box(.554*e,1.185,0,.31,.388,.799,relief?reeds:red)
        box(.551*e,1.546,0,.339,.069,.826,wood)
        for(let k=0;k<6;k++){
          box(e*.715,1.214+k*.054,0,.013,.014,.79,k%2?rope:clay)
        }
        for(const k of [-1,1]){
          box(.725*e,1.173,k*.285,.034,.446,.042,wood)
          box(.55*e,1.148,k*.285,.36,.033,.042,wood)
        }
        if(relief){
          for(let i=0;i<2;i++){
            const Y=1.689+.158*i
            tube([e*.535,Y,-.423],[e*.535,Y,.423],.09,.089,i?bronze:0xd97537,9)
            for(const k of [-1,1])oval(e*.535,Y,k*.422,.066,.066,.018,rope,8)
          }
        }else oval(e*.529,1.69,.012,.164,.118,.416,0xd4aa6e,10)
        const top=relief?1.951:1.818
        for(const k of [-1,1]){
          tube([e*.712,1.605,k*.291],[e*.584,top,k*.227],.017,.017,wood,5)
          tube([e*.573,top,k*.227],[e*.37,top-.053,k*.221],.016,.017,wood,5)
          tube([e*.744,1.528,k*.363],[e*.742,1.181,-k*.358],.014,.014,gold,5)
        }
        oval(e*.757,1.359,0,.018,.039,.036,gold)
      }
    }
    select(hips)
    const geo=geometry(paint),indices=[],weights=[]
    for(const id of bind){indices.push(id,0,0,0);weights.push(1,0,0,0)}
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
    geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
    const mesh=new T.SkinnedMesh(geo,baseMat)
    mesh.add(hips.node);mesh.bind(new T.Skeleton(bones))
    mesh.boundingSphere=new T.Sphere(V(0,1.17,0),2.26)
    mesh.castShadow=mesh.receiveShadow=true
    g.add(mesh);g.scale.setScalar(s)
    mesh.addEventListener('removed',()=>mesh.skeleton.dispose())
    const pitch=[-.055,.13,-.14,.239,-.17][index%5]
    const pad=[0,0,0,0];blocks.push(pad)
    function pose(t,x,z,yaw){
      g.position.set(x,ground(x,z)??0,z);g.rotation.y=yaw
      const cycle=t/(1.877*s)+index*.369,w=cycle*tau,walk=standing?0:1
      const bob=-.078+.026*walk*cos(2*w-.72)
      hips.node.position.y=1.287+bob
      hips.node.rotation.y=.024*walk*sin(w)
      neck.node.rotation.x=pitch+.065*sin(w)+.032*cos(2*w-.29)
      head.node.rotation.x=-pitch*.39+.086*cos(w+.27)
      head.node.rotation.y=.106*sin(.84*t+index)
      tail.node.rotation.z=.197*sin(w-.6)+.085*sin(t*3.55)
      load.node.rotation.z=.046*sin(w-.44)*walk
      for(const {thigh,shin,hoof,e,f} of leg){
        const phase=cycle+(e===1 ? .5 : 0)+(f===1 ? .137 : 0)
        const u=phase-floor(phase),q=max(0,(u-.641)/.359)
        // A planted toe tracks the road, then returns along a smooth arc.
        const dz=(.3205-u+q*q*(3-2*q))*1.344*walk+.116*e*(1-walk)
        const dy=sqrt(1.06**2-dz*dz)-.143*sin(q*PI)**2*walk
        thigh.node.position.y=thigh.y-hips.y+dy-1.063-bob
        const a=.5506,b=.5219
        const bend=f*Math.acos(max(-1,min(1,(dy*dy+dz*dz-a*a-b*b)/(2*a*b))))
        thigh.node.rotation.x=atan2(-dz,dy)-atan2(b*sin(bend),a+b*cos(bend))+f*.1293
        shin.node.rotation.x=bend-f*.2658
        hoof.node.rotation.x=-thigh.node.rotation.x-shin.node.rotation.x+.227*sin(q*tau)*walk
      }
      const X=.68*abs(cos(yaw))+1.12*abs(sin(yaw)),Z=.68*abs(sin(yaw))+1.12*abs(cos(yaw))
      pad[0]=x-X;pad[1]=x+X;pad[2]=z-Z;pad[3]=z+Z
    }
    function nose(){
      head.node.updateWorldMatrix(true,false)
      return root.worldToLocal(head.node.localToWorld(V(.04,-.123,.293)))
    }
    return {root:g,pose,nose}
  }
  const route=t=>{
    const L=55,R=6,d=L+PI*R,cycle=d*2,p=((t%cycle)+cycle)%cycle,l=p%d,side=p<d?1:-1
    if(l<L)return [(L/2-l)*side,15.31+R*side,-side*PI/2]
    const a=(l-L)/R
    return [(-L/2-R*sin(a))*side,15.31+side*R*cos(a),-PI/2-a+(side===1?0:PI)]
  }
  function lineMesh(col){
    const geom=new T.BufferGeometry(),arr=new Float32Array(15*3)
    geom.setAttribute('position',new T.BufferAttribute(arr,3))
    const mesh=new T.Line(geom,new T.LineBasicMaterial({color:col}))
    mesh.frustumCulled=false;root.add(mesh)
    return (a,b,slack)=>{
      for(let j=0;j<15;j++){
        const h=j/14
        arr[j*3]=a.x+(b.x-a.x)*h
        arr[j*3+1]=a.y+(b.y-a.y)*h-slack*h*(1-h)*4
        arr[j*3+2]=a.z+(b.z-a.z)*h
      }
      geom.attributes.position.needsUpdate=true
    }
  }
  const train=[1,.946,1.051,.965,.882].map((s,i)=>({animal:camel(i,s),rein:lineMesh(wood)}))
  function actor(x,z,a,color,role,opts={}){
    const item=window.cityActor({T,era:3},{color,role,detail:1,seed:floor(rand(0,20000)),...opts})
    item.root.position.set(x,ground(x,z)??0,z);item.root.rotation.y=a
    root.add(item.root);return item
  }
  const guide=actor(0,0,-PI/2,0x345767,'hand',{beard:true,detail:2,hat:'scarf',trim:0xe2ac6c,skirt:0x503426,hatColor:0xc39f68})
  frames.push(t=>{
    const pos=t*.716+35.4
    const [x,z,a]=route(pos)
    guide.root.position.set(x,ground(x,z)??0,z)
    guide.root.rotation.y=a;guide.gaze(-.51+.31*cos(t*.69),.11);guide.pose(t*.745,.852)
    const elbow=guide.mesh.skeleton.bones[13]
    elbow.rotation.x=-.87
    let prev=root.worldToLocal(guide.hands()[0])
    train.forEach(({animal,rein},i)=>{
      const args=route(pos-3.71-i*4.314)
      animal.pose(t,...args)
      rein(prev,animal.nose(),i ? .223 : .31)
      prev=V(args[0]-.74*sin(args[2]),1.421*animal.root.scale.x,args[1]-.74*cos(args[2]))
    })
  })

  function jar(x,z,h,r,col){
    lathe(x,0,z,[[0,0],[.006,r*.7,r*.7,.6],[h*.18,r,r,.81],[h*.68,r],[h*.87,r*.53],[h*.957,r*.5],[h,r*.58],[h,r*.43],[h*.916,0,0,.18]],col,10)
  }
  function parcel(x,y,z,r,c){
    box(x,y,z,r*1.3,r*.69,r*.77,c)
    for(const e of [-1,1]){
      tube([x+e*r*.42,y,z+r*.399],[x+e*r*.42,y+r*.71,z+r*.399],.018,.016,rope,4)
      tube([x+e*r*.42,y+r*.71,z+r*.399],[x+e*r*.42,y+r*.71,z-r*.39],.017,.017,rope,4)
      tube([x+e*r*.62,y+r*.67,z+r*.406],[x-e*r*.62,y+.01,z+r*.406],.013,.013,oak,4)
    }
  }
  function lodge(x,z,w,d,h){
    at(x,z)
    block(x,z,w,d)
    slope(0,0,w,d,h,.19,0xc69156)
    slope(0,0,w+.18,d+.15,.26,.04,adobe,h)
    box(0,.04,d*.5,1.49,2.16,.11,ink)
    box(0,2.158,d*.5,1.92,.16,.17,oak)
    for(const e of [-1,1]){
      box(e*.784,0,d*.5,.12,2.251,.21,wood)
      box(e*w*.297,1.327,d*.5,1.22,.715,.103,ink)
      for(let k=0;k<6;k++)box(e*w*.297+(k-2.5)*.19,1.327,d*.5+.09,.064,.736,.061,oak)
      box(e*w*.297,1.262,d*.5,1.47,.079,.31,wood)
      for(let i=-6;i<=6;i++)box(i*w*.067,h-.26,e*d*.5,.147,.119,.576,oak)
      box(e*(w/2-.08),h+.24,0,.21,.36,d,adobe)
    }
    at()
  }
  for(const a of [[-31.53,.2,9,5.61,3.55],[-40.84,-.3,7.3,5.9,2.93],[32.11,.19,10.1,6.32,3.45],
    [15,-18.77,11.46,6.5,3.59],[-22,-19.03,10,7.11,3.2],[-33,-18.27,8.65,5.4,2.95]])lodge(...a)
  function awning(x,z,w,blue=false){
    at(x,z)
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        tube([s*w/2,0,t*1.53],[s*w/2,2.49-.24*t,t*1.53],.06,.052,oak,6)
        tube([s*w/2,2.17-.24*t,t*1.53],[s*(w/2-.47),2.5-.24*t,t*1.53],.041,.044,oak)
      }
      tube([-w/2-.19,2.52-.24*s,s*1.53],[w/2+.19,2.52-.24*s,s*1.53],.064,.061,oak)
    }
    const N=23
    for(let j=0;j<N;j++){
      const p=(u,v)=>[(u/N-.5)*(w+.37),2.91-.213*sin(PI*u/N)-.533*v-.128*sin(PI*v),3.56*(v-.5)]
      const col=j%4===0?(blue?bronze:red):0xe0b778
      for(let k=0;k<8;k++){
        const a=k/8,b=(k+1)/8
        quad(p(j,a),p(j+1,a),p(j+1,b),p(j,b),col)
      }
      const A=p(j,1),B=p(j+1,1),C=p(j+.5,1)
      C[1]-=rand(.186,.263);C[2]+=.041
      tri(A,B,C,col)
    }
    for(let j=0;j<6;j++)parcel((j-2.41)*w*.145,.002,-.76,.61,pick([wood,clay,0xa65734,0x99734c]))
    block(x,z-.76,w*.93,1.16)
    for(const s of [-1,1]){
      jar(s*(w/2-.47),.71,.78,.29,s===1?0xa35c3c:0x43655c)
      for(let k=0;k<3;k++)tube([s*w*.23,.565+.216*k,-1.06],[s*w*.23,.565+.216*k,-.19],.121,.121,[0xb5442b,bronze,0xe3a151][k],9)
    }
    at()
  }
  awning(-24,3.23,6.63,true);awning(19.83,3.72,6.67)
  awning(-10.32,-18.62,5.41);awning(34.42,5.19,5.23,true)
  for(const s of [-1,1]){
    // Steps, timber linings and the ochre band under each tower.
    for(let i=0;i<5;i++)box(s*(8.3+i*.79),0,-.16,1.126,.37+i*.16,1.74,adobe)
    block(s*9.8,-.06,4.56,2)
    box(s*3.015,.28,-.56,.66,5.32,.43,oak)
    box(s*3.02,.28,-.314,.43,4.69,.18,0x672d21)
    for(const y of [.74,1.19,4.83,5.23])box(s*3.02,y,-.404,.71,.171,.52,bronze)
    for(let i=0;i<12;i++)box(s*3.015,.91+.32*i,-.121,.098,.098,.063,gold)
    for(let i=0;i<21;i++)box(s*(3.3+i*.387),5.714,-.735,.193,.168,.304,wood)
    box(s*7.48,6.96,-.901,7.985,.086,.218,clay)
    for(let i=0;i<4;i++){
      const len=8.24-i*.173
      box(s*7.52,.19+.196*i,-.248-.02*i,len,.037,.049,0x8f5935)
    }
    for(let j=0;j<5;j++)for(let i=0;i<4;i++){
      const X=s*(13.7+j*.97),Y=.002+i*.455,Z=-1.4+.2*rand()
      if(i>=4-j*.63)continue
      parcel(X,Y,Z,.666,pick([clay,0xa3754a,0x7b4227]))
    }
  }
  // Weathering, straw fragments and wind-scoured patches lie against
  // the battered faces, following the taper of the wall.
  for(let j=0;j<2600;j++){
    const s=j%2?1:-1,x=s*rand(3.98,11.27),y=rand(.57,7.59),z=-.228-y*.10649
    const w=rand(.021,.244),h=rand(.021,.071)
    tri([x-w,y,z],[x+w,y+.016,z-.0018],[x+w*.58,y+h,z-h*.10649],pick([0xb8884e,0x8c582d,0xc59661,0x945e35]))
  }
  flush(loam,root,'驿舍土墙');flush(paint,root,'驿舍')
  const rest=camel(5,1.058,true)
  const tie=lineMesh(wood)
  frames.push(t=>{rest.pose(t,-4.71,14.38,1.23);tie(V(-2.91,1.41,15.16),rest.nose(),.23)})
  tube([-2.91,0,15.16],[-2.91,1.518,15.16],.072,.063,oak,7)
  for(let j=0;j<5;j++)tube([-2.91,1.34+j*.025,15.16],[-2.91,1.364+j*.025,15.16],.081,.081,j%2?reeds:rope,7)
  for(let i=0;i<3;i++)parcel(-6.46,.002+i*.366,14.98,.527,[clay,bronze,0xc39459][i])
  for(const e of [-1,1]){
    box(-3.01,.128,15.94+e*.248,1.97,.386,.066,wood)
    box(-3.01+e*.957,.097,15.94,.093,.427,.63,oak)
    for(const k of [-1,1])box(-3.01+k*.661,0,15.94+e*.297,.134,.568,.085,oak)
  }
  box(-3.01,.289,15.94,1.925,.1,.436,0x426156)
  block(-3,15.94,2.03,.77)
  jar(-4.55,15.84,.73,.283,clay);jar(-5.21,15.94,.591,.227,bronze)
  // A second trough sits off the inside track, next to the stored loads.
  // The leaders in countryside.js can turn their heads over its long rim.
  at(-15.27,1.74)
  for(const s of [-1,1]){
    for(const v of [-1,1])box(.74*s,0,v*.315,.105,.79,.101,wood)
    box(.74*s,.266,0,.121,.108,.94,oak)
    box(0,.396,.417*s,2.12,.449,.061,wood)
    box(0,.819,.417*s,2.16,.044,.082,oak)
    box(1.031*s,.395,0,.067,.468,.81,wood)
    for(const y of [.489,.738])box(0,y,.448*s,2.135,.022,.016,oak)
    for(const v of [-1,1])box(.778*s,.387,.454*v,.057,.491,.043,oak)
  }
  box(0,.376,0,2.05,.091,.84,oak)
  box(0,.776,0,2.01,.024,.786,0x476561)
  for(let i=0;i<7;i++)box(.65*cos(i*4.3),.801,.31*sin(i*2.4),.14+.064*cos(i),.003,.014,0xc9c598)
  at();block(-15.27,1.74,2.16,.94)
  // A travelling clerk and a group unloading cloth.
  const villagers=[]
  for(const [x,z,yaw,role,color,detail] of [[-2.07,14.71,-.84,'hand',0xb46a32,2],[-7.41,15.02,1.2,'porter',0x755137,1],
    [-23.61,4.51,1.05,'vendor',0x964025,1],[-22.8,4.97,-1.61,'hand',0x244957,1],
    [-27.14,4.67,.67,'lady',0xad5938,1],[21.16,4.45,0,'vendor',0x496361,1],[18.29,5.4,1.32,'porter',0x8f371f,1],
    [-5.18,.94,1.91,'hand',0x492c26,1],[-4.12,1.13,-1.94,'scholar',0x774425,1],
    [4.12,.76,-.62,'hand',0x8b5034,1],[26.13,2.26,.91,'hand',0x763423,0],[-9.85,-17.98,.77,'hand',0x724937,0]]){
    const item=actor(x,z,yaw,color,role,{detail,hat:role==='lady'?'bun':'scarf',beard:role==='hand',trim:role==='vendor'?0xeab05b:0x43352e,hatColor:pick([0xbd935f,0x41373a,0x855039])})
    villagers.push(item)
    block(x,z,.51,.48)
  }
  frames.push(t=>{
    villagers.forEach((v,i)=>{v.gaze(.192*sin(t*.71+i),.027+.082*cos(t*.87+i));v.pose(t+i)})
  })

  flush(paint,root,'饮水处')

  // Wind-bent poplars and the narrow strips of leaves caught on their
  // outer branches. Most of the windward crown is left open to the sky.
  function poplar(x,z,height,lean,autumn){
    at(x,z,0,ground(x,z)??0)
    const trunk=0x54372a
    const joints=[[0,-.082,0],[-.041,.163,.014],[.039,.291,.047],[.082,.447,.029],
      [.039,.613,-.031],[.116,.76,.001],[.145,.92,.071]].map(([u,v,w])=>[height*(u*lean+v*.08),v*height,w*height])
    for(let i=0;i<6;i++)tube(joints[i],joints[i+1],height*(.043-.0057*i),height*(.038-.0057*i),trunk,6)
    for(let i=0;i<6;i++)tube(joints[1],[cos(i)*.74,.032,sin(i)*.74],height*.027,.052,trunk,5)
    for(let i=0;i<10;i++){
      const a=i*2.4,B=joints[2+i%4],f=rand(.46,.97)
      const add=(p,A,d,h)=>[p[0]+cos(A)*d+.31,p[1]+h,p[2]+sin(A)*d]
      const D=add(B,a,.19*height*f,.078*height),E=add(D,a+.45,.158*height*f,.172*height)
      tube(B,D,.103,.071,trunk,5);tube(D,E,.078,.033,trunk,5)
      for(let j=0;j<5;j++){
        const v=a+j*1.23,P=add(j<2?D:E,v,height*rand(.069,.162),height*rand(.016,.19))
        tube(j<2?D:E,P,.035,.009,trunk,4)
        if((i+j)%4===0)continue
        const col=pick([0xc86b24,0xc1832c,0xca9b36,0x93602d])
        for(let m=0;m<(autumn?28:11);m++){
          const U=P[0]+rand(-.38,.46),Y=P[1]+rand(-.28,.3),Z=P[2]+rand(-.38,.38)
          const a=rand(0,tau),r=rand(.091,.227),v=r*sin(a),u=r*cos(a)
          quad([U-u,Y,Z-v],[U-.035,Y+.62*r,Z],[U+u,Y+.22*r,Z+v],[U+.071,Y-r*.43,Z+.083],
            m%3?col:0xe8b745,rand(.64,1.26))
        }
      }
    }
    at();block(x,z,.51,.54)
  }
  poplar(-9.77,14.34,5.26,-1.1,true)
  poplar(14.24,4.61,5.21,1.4,false)
  poplar(-34.25,5.68,6.51,-1.3,true)
  poplar(38.16,14.12,4.32,1,false)
  flush(paint,root,'风中胡杨')
  // A small translucent wash tied to the road moves with each train.
  // The individual grains have different lifetimes and settle quickly.
  const inkWash=document.createElement('canvas')
  inkWash.width=inkWash.height=64
  const pen=inkWash.getContext('2d'),radial=pen.createRadialGradient(32,32,0,32,32,31)
  radial.addColorStop(0,'#fff');radial.addColorStop(.31,'#ffffff98');radial.addColorStop(1,'#ffffff00')
  pen.fillStyle=radial;pen.fillRect(0,0,64,64)
  const tex=new T.CanvasTexture(inkWash)
  const motes=Array.from({length:135},(_,i)=>({i:i%train.length,r:rand(0,.99),q:rand(.32,.81),w:rand(-.62,.62)}))
  const wash=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),
    new T.MeshBasicMaterial({map:tex,color:0xffcd88,transparent:true,opacity:.101,depthWrite:false,side:T.DoubleSide}),motes.length)
  const shade=new T.InstancedMesh(new T.PlaneGeometry(2.86,1.44).rotateX(-PI/2),
    new T.MeshBasicMaterial({map:tex,color:0x44261d,transparent:true,opacity:.37,depthWrite:false}),6)
  const obj=new T.Object3D()
  for(const a of [wash,shade]){
    a.name='尘与影';a.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(a);a.boundingSphere=new T.Sphere(V(0,0,15),39)
  }
  frames.push((t,dt,near)=>{
    wash.visible=near
    for(let i=0;i<6;i++){
      const body=i===5?rest.root:train[i].animal.root
      obj.scale.setScalar(body.scale.x)
      obj.position.copy(body.position);obj.position.y+=.011
      obj.rotation.set(0,body.rotation.y+PI/2,0)
      obj.updateMatrix();shade.setMatrixAt(i,obj.matrix)
    }
    shade.instanceMatrix.needsUpdate=true
    if(!near)return
    for(let j=0;j<motes.length;j++){
      const {i,r,q,w}=motes[j],body=train[i].animal.root
      const h=(r+t*q)%1,yaw=body.rotation.y,u=w+h*.34,v=.33-h*1.42
      obj.position.set(body.position.x+u*cos(yaw)+v*sin(yaw)+h*h*.71,.079+h*.31+abs(w)*h*.4,body.position.z+v*cos(yaw)-u*sin(yaw))
      obj.rotation.set(r*2,t*.31+1.2*r,r*.71)
      obj.scale.setScalar((.45+abs(w))*sin(h*PI))
      obj.updateMatrix();wash.setMatrixAt(j,obj.matrix)
    }
    wash.instanceMatrix.needsUpdate=true
  })

  let last=-Infinity
  function update(t,dt,near=true){
    if(!near&&t>=last&&t-last<.156){wash.visible=false;return}
    last=t
    for(const f of frames)f(t,dt,near)
  }
  update(0,0,true)
  return {blocks,floor:ground,update}
}
