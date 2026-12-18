// A studio maquette for 《湖心亭看雪》. Metres, Y up, bow towards -Z.
// The seating, dress and sculling mechanism are an interpretation of the
// passage. All details are geometry, batched by moving part.
window.makeSnowBoat = function makeSnowBoat(T){
  'use strict';
  const boat=new T.Group();boat.name='一芥 · 雪舟';
  const {sin,cos,PI,abs,sqrt,min,max}=Math, TAU=2*PI;
  let seed=1632;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const vec=(a,b,c)=>new T.Vector3(a,b,c);
  const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const lerp=(a,b,k)=>a+(b-a)*k;
  const cache=new Map();
  function pigment(c){
    if(!cache.has(c))cache.set(c,new T.Color(c));
    return cache.get(c);
  }
  const wood=0x554134,iron=0x222528,lacquer=0x292626,bronze=0xac7c48;
  const snow=0xe3edf0,ice=0xcfdde1,timber=0x79604a,hemp=0x938065;
  const deep=0x151c24,silk=0x374959,fur=0x605d56,skin=0xbd8e6e,ink=0x191719;
  const diffuse=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:.012,side:T.DoubleSide});
  const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  // One indexed buffer for each articulated part, with vertex tints in linear space.
  function batch(){
    const pos=[],rgb=[],index=[];
    function vertex(p,c,m=1){
      const a=pigment(c);
      pos.push(...p);rgb.push(a.r*m,a.g*m,a.b*m);
    }
    function grid(rows,cols,wrap,fn){
      const begin=pos.length/3,span=cols+(wrap?0:1);
      for(let i=0;i<=rows;i++)for(let j=0;j<span;j++){
        fn(i/rows,j/cols,i,j);
        if(i===rows||j===cols)continue;
        const a=begin+i*span+j,b=begin+i*span+(j+1)%span;
        index.push(a,a+span,b,b,a+span,b+span);
      }
    }
    function quad(a,b,c,d,t,m=1){
      const o=pos.length/3;
      vertex(a,t,m);vertex(b,t,m);vertex(c,t,m);vertex(d,t,m);
      index.push(o,o+1,o+2,o,o+2,o+3);
    }
    function box(x,y,z,w,h,l,c){
      const a=w/2,b=h/2,d=l/2;
      for(const u of [-1,1]){
        quad([x-a,y+b*u,z-d],[x+a,y+b*u,z-d],[x+a,y+b*u,z+d],[x-a,y+b*u,z+d],c,u>0?1:.68);
        quad([x-a,y-b,z+d*u],[x+a,y-b,z+d*u],[x+a,y+b,z+d*u],[x-a,y+b,z+d*u],c,.87);
        quad([x+a*u,y-b,z-d],[x+a*u,y+b,z-d],[x+a*u,y+b,z+d],[x+a*u,y-b,z+d],c,.93);
      }
    }
    function oval(x,y,z,w,h,l,c,n=11,r=6,variation=0){
      grid(r,n,true,(p,q)=>{
        const t=PI*(p-.5),a=TAU*q,f=cos(t);
        vertex([x+w*f*cos(a),y+h*sin(t),z+l*f*sin(a)],c,(.86+.2*p)*(variation?1+variation*(rand()-.5):1));
      });
    }
    // Open contour in the XY plane revolved about Y. The optional offsets
    // allow the silhouette to lean or fold without using a stack of spheres.
    function loft(lines,c,n=20,mod=null){
      grid(lines.length-1,n,true,(p,q,i)=>{
        const [y,w,d=w,x=0,z=0,shade=1]=lines[i],a=q*TAU;
        const pt=[x+w*cos(a),y,z+d*sin(a)];
        let gain=shade;
        if(mod)gain*=mod(pt,a,p,i)??1;
        vertex(pt,c,gain);
      });
    }
    function rod(a,b,r,c,rEnd=r,n=7){
      const axis=vec(...b).sub(vec(...a)).normalize();
      const u=vec(abs(axis.y)>.88?1:0,abs(axis.y)>.88?0:1,0).cross(axis).normalize();
      const v=axis.clone().cross(u);
      grid(1,n,true,(p,q,i)=>{
        const center=i?b:a,R=i?rEnd:r,t=TAU*q;
        const A=cos(t)*R,B=sin(t)*R;
        vertex([center[0]+u.x*A+v.x*B,center[1]+u.y*A+v.y*B,center[2]+u.z*A+v.z*B],c,.96+.06*cos(t));
      });
    }
    function wire(points,r,color,n=5){
      let prior;
      grid(points.length-1,n,true,(_p,q,i,j)=>{
        if(j===0){
          const axis=vec(...points[min(i+1,points.length-1)]).sub(vec(...points[max(i-1,0)])).normalize();
          let u=prior?.u.clone();
          if(!u)u=vec(abs(axis.y)>.91?1:0,abs(axis.y)>.91?0:1,0).cross(axis);
          u.addScaledVector(axis,-u.dot(axis)).normalize();
          prior={u,v:axis.clone().cross(u)};
        }
        const a=q*TAU,R=Array.isArray(r)?r[i]:r,{u,v}=prior;
        const A=cos(a)*R,B=sin(a)*R,t=points[i];
        vertex([t[0]+u.x*A+v.x*B,t[1]+u.y*A+v.y*B,t[2]+u.z*A+v.z*B],color);
      });
    }
    function ring(x,y,z,rx,rz,r,c,n=18){
      const points=[];
      for(let j=0;j<=n;j++)points.push([x+rx*cos(TAU*j/n),y,z+rz*sin(TAU*j/n)]);
      wire(points,r,c,5);
    }
    function finish(name,parent=boat,m=diffuse){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();
      const mesh=new T.Mesh(g,m);mesh.name=name;
      mesh.castShadow=mesh.receiveShadow=m===diffuse;
      parent.add(mesh);
      return mesh;
    }
    return {vertex,grid,quad,box,oval,loft,rod,wire,ring,finish};
  }
  const row=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
  const hull=batch();
  const length=2.74,ratio=z=>min(1,abs(z)/length);
  function beam(z){
    const v=ratio(z);
    return .754-.31*v*v-(z<0?.337:.166)*v**5;
  }
  function lip(z){
    const v=ratio(z);
    return .321+.173*v*v+(z<0?.093:.012)*v**6;
  }
  function keel(z){return -.213+.234*ratio(z)**3.5;}
  function plank(z,side,f=1,inset=0){
    const v=ratio(z),x=beam(z),depth=x*(.51+.39*f+.10*Math.sin(PI*f/2));
    return [side*(depth-inset*(1-.32*v)),lerp(keel(z),lip(z),f),z];
  }
  // Five overlapping strakes on each side. Their scarfs follow the changing
  // flare of the keel. The inside has independent boards, gunwales and ribs.
  for(const s of [-1,1]){
    const shades=[0x302a28,0x443831,0x54443a,0x493a31,0x634d3a];
    for(let k=0;k<5;k++){
      const lo=k/5,hi=(k+1)/5;
      hull.grid(36,4,false,(u,v)=>{
        const z=lerp(-length,length,u);
        const pt=plank(z,s,lerp(lo,hi,v),-.004*sin(v*PI));
        hull.vertex(pt,shades[k],(.7+.3*u)*(.8+.17*v+rand()*.09));
      });
      hull.wire(row(36,t=>plank(lerp(-length,length,t),s,hi,-.002)),.004,0x241f20,4);
      if(k>1)for(let gr=0;gr<17;gr++){
        const a=-2.68+rand()*4.45,len=.18+.87*rand(),f=lo+.028+.139*rand();
        const line=row(6,t=>plank(a+t*len,s,f+.012*sin(5*t+a*11),-.0056));
        hull.wire(line,[0,.0013,.0016,.0016,.0012,.001,0],gr%3?0x342a26:0x80684b,3);
      }
    }
    hull.grid(32,4,false,(u,v)=>{
      const z=lerp(-length,length,u);
      hull.vertex(plank(z,s,v,.047),wood,.29+.5*v);
    });
    for(const [h,r,c,inset] of [[1,.042,0x2c2724,.016],[.758,.016,0x261f1e,-.009],[.81,.009,0x917654,-.009],[.952,.009,timber,-.015]]){
      hull.wire(row(48,t=>plank(lerp(-length,length,t),s,h,inset)),r,c,8);
    }
    // Slender ridges of windblown snow, with bare wood at the boarding point.
    hull.grid(92,5,false,(p,q,i)=>{
      const z=lerp(-2.718,2.707,p),[x,y]=plank(z,s,1,.015);
      const drifting=.4+.27*sin(z*3.3+s)+.19*sin(z*11)+.14*sin(z*19);
      const l=.046*(1-.06*drifting)+.004*rand();
      const h=.037+.017*drifting-.009*(abs(z-.89)<.21?1:0);
      hull.vertex([x+l*cos(q*PI),y+.017+(h+.006*rand())*sin(q*PI),z],snow,.65+.36*sin(q*PI));
    });
    for(let i=0;i<30;i++){
      const z=lerp(-2.65,2.65,i/29);
      hull.oval(...plank(z,s,.89,-.004),.006,.009,.009,iron,6,3);
    }
    for(let i=0;i<12;i++){
      const z=lerp(-2.32,2.32,i/11);
      const a=plank(z,s,.39,.091),b=plank(z,s,.982,.069);
      hull.rod(a,b,.033,0x493a31,.027,5);
      hull.rod([0,.041,z],a,.032,0x463733,.038,5);
      hull.oval(...b,.038,.011,.033,timber,7,3);
    }
  }
  hull.grid(38,4,false,(u,v)=>{
    const z=lerp(-length,length,u);
    hull.vertex([(v-.5)*beam(z)*1.07,keel(z)-sin(v*PI)*.04,z],0x2b2624);
  });
  for(const z of [-length,length]){
    hull.grid(5,9,false,(u,v)=>{
      const pt=plank(z,v*2-1,u);pt[2]+=Math.sign(z)*.009;
      hull.vertex(pt,wood,.66+u*.29);
    });
    const a=plank(z,1,1),b=plank(z,-1,1);
    hull.rod(a,b,.042,lacquer,.042,8);
    hull.rod(plus(a,[0,.036,0]),plus(b,[0,.036,0]),.031,ice,.031,7);
    for(const side of [-1,1]){
      hull.wire(row(7,t=>plank(z,side,t)),.029,iron,6);
    }
  }

  const deckWidth=(z,y)=>plank(z,1,(y-keel(z))/(lip(z)-keel(z)),.018)[0];
  function deck(z0,z1,y,count,shade=1){
    hull.grid(20,1,false,(u,v)=>{
      const z=lerp(z0,z1,u);
      hull.vertex([deckWidth(z,y-.009)*(2*v-1),y-.009,z],0x271e1b);
    });
    for(let i=0;i<count;i++){
      const tone=[0x715744,0x6b5243,0x7b624e,0x634e41,0x795f4b][i%5];
      hull.grid(18,3,false,(u,v)=>{
        const z=lerp(z0,z1,u),f=(i+v)/count*2-1;
        const x=f*deckWidth(z,y)+(.5-v)*.006;
        const turn=.56+.44*(1-f*f);
        const falloff=(a,b,w,d)=>Math.exp(-(((x-a)/w)**2+((z-b)/d)**2));
        const shadow=(1-.45*falloff(.067,-.51,.71,.37))*(1-.51*falloff(-.26,1.4,.39,.46))*
          (1-.52*falloff(.316,-1.315,.16,.16))*(1-.6*falloff(.16,2.467,.17,.17))*
          (1-.56*falloff(-.118,2.033,.21,.26))*(1-.49*falloff(.036,-1.922,.16,.18));
        hull.vertex([x,y,z],tone,shade*shadow*turn*(.86+.22*rand()));
      });
      for(let j=0;j<3;j++){
        const start=rand()*.72,f=(i+.14+rand()*.7)/count*2-1;
        hull.wire(row(5,t=>{
          const z=lerp(z0,z1,start+t*.24);
          return [f*deckWidth(z,y)+.003*sin(t*4),y+.0017,z];
        }),[0,.0018,.002,.002,.0014,0],0x4d3b2f,3);
      }
    }
    for(const z of [z0,z1])hull.box(0,y-.024,z,deckWidth(z,y-.05)*2-.018,.052,.037,wood);
  }
  deck(-1.72,.936,.092,11,.86);
  deck(-2.694,-1.703,.348,7);
  deck(.9,2.715,.214,9,.88);
  for(const z of [-1.715,.907]){
    const height=z<0?.28:.17;
    hull.box(0,.05+height*.5,z,2*deckWidth(z,.05)-.016,height,.038,0x4b3e35);
    hull.box(0,.048+height,z,2*deckWidth(z,.039+height)-.026,.043,.065,timber);
  }
  function snowBank(a,b,y,edge,n=21){
    hull.grid(n,8,false,(p,q)=>{
      const z=lerp(a,b,p),w=deckWidth(z,y)-.035;
      const f=sin(p*PI)**.41 *(.92+.11*sin(z*18)+.028*sin(z*37));
      const u=edge>0?.94-q*f:edge<0?-.94+q*f:(q-.5)*2*f;
      const zi=z+sin(q*7+p*18)*.012;
      const rise=(.026+.018*rand()+.02*sin(q*4+p*11))*sin(q*PI)**.7*sin(p*PI)**.45;
      hull.vertex([w*u,y+.002+rise,zi],snow,.8+.2*rand());
    });
  }
  snowBank(-2.69,-1.965,.348,0);
  snowBank(-2.12,-1.715,.348,-1);
  snowBank(1.73,2.68,.214,1);
  snowBank(-.09,.875,.092,1);
  snowBank(-1.69,-1.17,.092,-1,10);
  // Bow post, cross-pin, coils, and spare mooring line.
  hull.box(0,.479,-2.51,.082,.33,.088,0x392d29);
  hull.rod([-.107,.563,-2.51],[.107,.563,-2.51],.017,timber);
  for(let i=0;i<4;i++)hull.ring(0,.468+i*.018,-2.51,.062,.068,.011,hemp,11);
  hull.oval(0,.645,-2.51,.053,.012,.052,snow,10,4);
  for(let i=0;i<6;i++){
    const r=.08+i*.018;
    hull.ring(.036,.365+i*.001,-1.922,r*.84,r,.011,i%2?hemp:0xb09872,20);
  }
  hull.wire([[.035,.4,-1.89],[.07,.403,-2.05],[.111,.39,-2.23],[.02,.494,-2.54]],.011,hemp);
  for(let i=0;i<4;i++)hull.ring(-.118,.231+i*.017,2.033,.181-i*.01,.224,.018,i%2?0x89755c:hemp,20);
  hull.wire([[-.038,.304,2.17],[.059,.258,2.305],[.085,.244,2.49],[.143,.23,2.60]],.015,hemp);
  // A waist-high thwart and woven seat.
  for(const s of [-1,1])hull.box(s*.438,.179,-.473,.064,.177,.271,wood);
  hull.box(0,.279,-.473,1.268,.066,.34,0x4e3c2f);
  hull.box(.049,.324,-.473,.86,.032,.31,0x907958);
  for(let i=-8;i<=8;i++)hull.rod([-.374,.34,-.473+i*.017],[.473,.34,-.473+i*.017],.0064,i%3?hemp:timber,.0064,4);
  // Stern sculling pin and lashing.
  hull.box(.16,.438,2.467,.084,.47,.097,0x352925);
  hull.box(0,.519,2.471,.753,.056,.109,0x3c3129);
  for(const s of [-1,1]){
    hull.oval(.311*s,.547,2.471,.069,.016,.052,snow,11,4,.11);
    hull.rod([.16,.424,2.471],[.327*s,.511,2.471],.013,wood);
    for(let i=0;i<5;i++)hull.ring(.311*s,.515+i*.006,2.471,.035,.067,.006,hemp,11);
  }
  for(let i=0;i<4;i++)hull.ring(.16,.472-i*.016,2.467,.064,.061,.01,hemp,10);
  hull.rod([.16,.63,2.467],[.16,.704,2.467],.026,iron);
  hull.rod([.16,.651,2.467],[.16,.669,2.467],.05,bronze,.045);
  hull.box(.16,.233,1.269,.143,.047,.088,wood);
  hull.ring(.16,.264,1.269,.044,.04,.009,iron,9);

  // A shallow footed brazier. Openwork vents and coals share an unlit
  // material; just one small, local light reaches the hem and the deck.
  const coal=batch(),fire=batch(),fx=.316,fz=-1.315;
  const pot=([y,w,s])=>[y,w,w,fx,fz,s];
  hull.loft([[.095,.121,.45],[.101,.143,.64],[.121,.136,.96],[.134,.106,.65],
    [.164,.101,.76],[.182,.123,1],[.239,.144,1],[.286,.135,.94],[.293,.147,1],
    [.312,.147,1],[.311,.126,.65],[.238,.111,.44],[.223,0,.25]].map(pot),0x553e33,28);
  for(const [y,w] of [[.112,.14],[.182,.125],[.279,.139],[.308,.147]])hull.ring(fx,y,fz,w,w,.0057,bronze,26);
  for(let i=0;i<19;i++){
    const a=i*TAU/19,x=fx+.139*cos(a),z=fz+.139*sin(a);
    hull.oval(x,.229,z,.011,.023,.011,iron,7,4);
    coal.oval(x+.004*cos(a),.226,z+.004*sin(a),.008,.014,.008,i%3?0xd44810:0xffac31,6,4);
  }
  for(const s of [-1,1]){
    hull.wire(row(14,t=>[fx+s*(.134+.057*sin(t*PI)),.283-.03*sin(t*PI),fz+.046*cos(t*PI)]),.008,bronze);
  }
  coal.oval(fx,.28,fz,.13,.03,.13,0xf57824,18,5);
  for(let i=0;i<25;i++){
    const a=2.4*i,d=.024*sqrt(i),x=fx+d*cos(a),z=fz+d*sin(a);
    const y=.314-d*.14+rand()*.014;
    coal.oval(x,y-.008,z,.032,.022,.027,i%4?0xffb450:0xffeb9b,7,4,.75);
    hull.oval(x,y+.004,z,.03,.018,.026,0x322422,7,4,.82);
  }
  for(let i=0;i<8;i++){
    const x=sin(i*4)*.063,z=cos(i*4)*.066,h=.025+rand()*.054;
    fire.loft([[0,.016,.019,x,z],[h*.44,.012,.008,x+.006,z],[h,0,0,x-.004,z+.014]],i%3?0xffb037:0xffe38b,6);
  }
  const flames=fire.finish('炉芯',boat,unlit);flames.position.set(fx,.313,fz);
  coal.finish('炭红',boat,unlit);
  const light=new T.PointLight(0xff9644,.92,2.2,2);
  light.position.set(fx,.463,fz);boat.add(light);
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const u=(i%64-31.5)/32,v=(Math.floor(i/64)-31.5)/32;
    const a=max(0,1-sqrt(u*u+v*v));
    pixels.set([255,132,35,Math.round(212*a**3.7)],i*4);
  }
  const halo=new T.DataTexture(pixels,64,64);halo.magFilter=T.LinearFilter;halo.needsUpdate=true;
  const glow=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  glow.position.set(fx,.373,fz);glow.scale.set(.84,.72,1);boat.add(glow);

  // Portraits face -Z in their local frames. A few brush-width marks for
  // the features, a separate chin, ears and hairline for the silhouette.
  const folds=(n,k,tilt=0)=>(point,a,p)=>{
    const b=a*n+tilt*p+.47*sin(a*3+p*4);
    const d=k*(sin(b)+.43*sin(b*1.93)+.24*cos(b*2.54));
    point[0]+=d*cos(a);point[2]+=d*sin(a);
    point[1]+=k*(sin(3*a+p*2)+.47*sin(a*7));
    return .93+.17*d/k;
  };
  function portrait(b,elder){
    const face=elder?0x98664e:skin,hair=elder?0x39302b:ink;
    b.loft([[-.111,.019,.036,0,-.048,.55],[-.102,.042,.047,0,-.041,.82],[-.079,.06,.064,0,-.028],
      [-.032,.078,.081,0,-.015],[.002,.082,.09,0,-.006,.89],[.024,.08,.088,0,0,.76],[.063,.085,.098,0,0,.55],
      [.102,.067,.072],[.128,.025,.04]],face,22);
    b.loft([[-.082,.045,.053,0,.032],[-.043,.076,.081,0,.022],[.027,.087,.096,0,.012],
      [.092,.08,.092,0,.003],[.136,.026,.06]],hair,18);
    b.loft([[-.038,.014,.016,0,-.093,.61],[-.031,.014,.017,0,-.102],
      [-.022,.011,.015,0,-.102],[.018,.008,.009,0,-.091]],face,8);
    for(const s of [-1,1]){
      b.oval(.082*s,-.024,.001,.015,.029,.017,face,9);
      b.oval(.091*s,-.023,-.005,.009,.017,.009,elder?0x7c503f:0xa27156,8);
      b.wire([[s*.074,.059,-.031],[s*.076,.006,-.038],[s*.072,-.043,-.04]],[.013,.008,.001],hair);
      b.wire([[s*.012,.016,-.094],[s*.032,.021,-.09],[s*.049,.022,-.079],[s*.061,.017,-.07]],[.003,.0046,.003,.001],hair);
      const upperLid=[],lowerLid=[];
      for(let j=0;j<8;j++){
        const f=j/7,x=.015+.038*f,z=-.006-.09*sqrt(1-(x/.082)**2)-.0021;
        const y=.0004+.0031*f;
        upperLid.push([s*x,y+.0053*sin(PI*f),z]);
        lowerLid.push([s*x,y-.0035*sin(PI*f),z]);
        if(j)b.quad(upperLid[j-1],upperLid[j],lowerLid[j],lowerLid[j-1],0xe1cbb0,.92);
      }
      b.wire(upperLid,[.0004,.0014,.0021,.0023,.0023,.002,.0017,.0005],hair);
      b.wire(lowerLid,.0008,0x634233,4);
      b.oval(s*.032,.002,-.0915,.0053,.0043,.0027,ink,9,4);
      b.oval(s*.032-.001,.003,-.094,.0011,.0011,.0008,ice,5,3);
      if(elder){
        b.wire([[s*.019,-.006,-.095],[s*.036,-.008,-.09],[s*.052,-.006,-.079]],.0008,0x6a4833,4);
        b.wire([[s*.02,-.039,-.095],[s*.032,-.046,-.09],[s*.047,-.058,-.078]],.0011,0x704830,4);
      }
      b.wire([[s*.002,-.049,-.1],[s*.02,-.053,-.094],[s*.035,-.064,-.086],[s*.049,-.091,-.073]],[.004,.007,.005,.0006],hair);
      b.wire([[s*.071,-.044,-.033],[s*.05,-.083,-.068],[s*.026,-.099,-.081]],[.001,.006,.011],hair);
    }
    b.rod([-.018,-.065,-.096],[.018,-.065,-.096],.002,0x6a3529);
    b.loft([[-(elder?.122:.163),.003,.005,.007,-.088],[-(elder?.116:.129),.021,.02,.004,-.081],
      [-.103,.036,.022,0,-.075],[-.087,.032,.019,0,-.081],[-.077,.014,.006,0,-.095]],hair,18,folds(8,.0019));
    if(elder){
      for(let i=0;i<14;i++){
        const x=(rand()-.5)*.044;
        b.rod([x,-.092,-.099],[x*.74,-.117,-.095],.0013,0x807466,.0001,3);
      }
      // Woven bamboo shading the face under a cap of windblown snow.
      const brim=[.292,.057];
      b.loft([[.072,.046],[.093,.124],[.058,.288],[.067,.294],[.092,.233],
        [.146,.134],[.181,.056],[.19,.021],[.191,0]],0x806548,40,folds(12,.002));
      b.ring(0,brim[1]+.008,0,brim[0],brim[0],.005,0x463832,36);
      for(let i=0;i<30;i++){
        const a=i*TAU/30;
        b.wire([[.29*cos(a),.067,.29*sin(a)],[.19*cos(a),.119,.19*sin(a)],[.05*cos(a),.182,.05*sin(a)]],.0023,0x4c3927,3);
      }
      b.loft([[.077,.264],[.099,.236],[.15,.139],[.19,.057],[.205,.023],[.208,0]],snow,43,(pt,a,p,i)=>{
        const v=(.018*sin(a*6)+.013*sin(a*21)+.008*rand())*(1-p)**4;
        pt[0]+=cos(a)*v;pt[2]+=sin(a)*v;pt[1]-=v*.6;
        return (.84+.17*rand())*(i===0?.71:1);
      });
      for(const s of [-1,1])b.wire([[s*.103,.116,-.032],[s*.083,-.03,-.036],[s*.045,-.107,-.037],[0,-.126,-.05]],.0036,hemp);
    }else{
      b.loft([[.031,.095,.111],[.048,.114,.129],[.081,.109,.123],[.131,.097,.111],
        [.155,.071,.084],[.169,.024,.042],[.171,0]],deep,28,folds(7,.002));
      b.loft([[.036,.098,.113],[.047,.119,.131],[.088,.126,.139],[.098,.111,.126]],0x333233,32,(pt,a,p)=>{
        pt[1]+=sin(a)*.012+.005*sin(a*3);return .87+.14*rand()+p*.14;
      });
      b.loft([[.155,.065,.083],[.167,.05,.059],[.175,.017,.026],[.173,0]],ice,26,folds(6,.003));
      b.oval(0,.172,0,.012,.01,.012,0x402923);
      for(const p of [0,1]){
        b.wire(row(38,t=>{
          const a=t*TAU;
          return [(.117+p*.006)*cos(a),.047+p*.045+.012*sin(a)+.005*sin(a*3),(.131+p*.009)*sin(a)];
        }),.0038,p?0x473e33:deep,5);
      }
    }
  }
  // The scholar is sitting on a low thwart, shoulders hunched, both hands
  // tucked into overlapping sleeves. The skirt falls forwards over the knees.
  const scholar=batch();
  for(const s of [-1,1]){
    scholar.oval(.118*s,.149,-.56,.08,.06,.159,iron);
    scholar.oval(.118*s,.114,-.56,.082,.018,.164,0x6f6451);
  }
  scholar.loft([[.148,.211,.138,0,-.477,.68],[.26,.218,.143,0,-.46,.69],
    [.417,.212,.191,0,-.435],[.515,.21,.171,0,-.452],[.572,.185,.131,0,-.427],
    [.588,.173,.087,0,-.338],[.471,.217,.199,0,-.103],
    [.35,.222,.211,0,0,.72],[.345,.19,.18]],silk,46,folds(13,.009,.8));
  scholar.loft([[.353,.227,.223,0,.014],[.402,.24,.244,0,.013],[.554,.223,.213],
    [.688,.212,.18,0,-.016],[.873,.241,.177,0,-.034],[.959,.25,.156,0,-.057],
    [1.022,.191,.123,0,-.088],[1.062,.095,.084,0,-.103]],silk,54,folds(13,.011,-1.3));
  scholar.loft([[.628,.214,.185,0,-.007],[.635,.243,.212,0,-.007],
    [.664,.24,.208,0,-.012],[.691,.238,.204,0,-.013],[.697,.213,.18,0,-.013]],deep,46,folds(9,.003));
  for(const [y,w,d] of [[.644,.243,.213],[.681,.239,.207]]){
    scholar.ring(0,y,-.011,w,d,.004,0x66523b,43);
  }
  for(let i=0;i<3;i++){
    const x=.013*i-.014;
    scholar.wire([[x,.665,.203],[x+.007,.616,.209],[x+.025,.543,.222],[x+.04,.491,.249]],.005,i?0x4c4134:0x6a5746);
  }
  scholar.oval(.023,.54,.229,.013,.016,.011,bronze);
  scholar.oval(.013,.658,.206,.026,.022,.018,0x5a4734);
  scholar.loft([[.922,.119,.087,0,-.154],[1.063,.083,.072,0,-.125],[1.147,.064,.066,0,-.116]],0x959288,20);
  for(const s of [-1,1]){
    const sleeve=[[s*.159,.972,-.088],[s*.228,.89,-.112],[s*.25,.765,-.179],
      [s*.245,.694,-.27],[s*.174,.694,-.339],[s*.085,.696+s*.021,-.38],[s*-.046,.683+s*.021,-.391]];
    const radii=[.072,.111,.122,.123,.124,.127,.13];
    scholar.wire(sleeve,radii,silk,21);
    for(let i=0;i<9;i++){
      const a=TAU*i/9;
      scholar.wire(sleeve.map(([x,y,z],j)=>{
        const r=radii[j]*.99,h=j/6;
        return [x+s*r*cos(a)*cos(h*1.54),y+r*cos(a)*sin(h*1.54),z+r*sin(a)];
      }),.009,0x324455,4);
    }
    scholar.wire(sleeve.slice(-2),[.129,.132],0x293644,20);
    const [x,y,z]=sleeve[6];
    scholar.wire([[x+s*.019,y,z],[x,y,z]],.137,fur,24);
    scholar.oval(x,y,z,.014,.125,.125,deep);
  }
  // A gathered mantle with a narrow hem and a deep, uneven fur collar.
  const pleat=folds(15,.008,1);
  scholar.loft([[.798,.299,.22,0,-.063,.71],[.848,.302,.219,0,-.056],
    [.952,.272,.193,0,-.069],[1.015,.206,.174,0,-.078],[1.072,.114,.133,0,-.099]],0x263746,60,(pt,a,p)=>{
    pt[1]+=.085*sin(a)*(1-p);return pleat(pt,a,p);
  });
  for(let i=0;i<2;i++){
    scholar.wire(row(60,t=>{
      const a=t*TAU;
      const pt=[.304*cos(a),.798+.085*sin(a)+i*.015,.228*sin(a)-.063];
      pleat(pt,a,0);return pt;
    }),i?.003:.008,i?0x8f7c5b:deep,5);
  }
  const collar=[[0,1.047,.084],[.124,1.033,.046],[.194,.989,-.055],
    [.188,.967,-.169],[.124,.917,-.25],[.05,.853,-.288],[0,.804,-.314]];
  const wrap=collar.slice(1).reverse().map(([x,y,z])=>[-x,y,z]).concat(collar);
  const radius=[.056,.064,.068,.076,.079,.074,.068,.074,.079,.076,.068,.064,.056];
  scholar.wire(wrap,radius,fur,22);
  for(let i=0;i<520;i++){
    const u=rand()*11.995,j=Math.floor(u),a=TAU*rand();
    const center=vec(...wrap[j]).lerp(vec(...wrap[j+1]),u-j);
    const direction=vec(...wrap[j+1]).sub(vec(...wrap[j])).normalize();
    const tangent=direction.clone().cross(vec(0,1,0)).normalize();
    const radial=tangent.clone().cross(direction).multiplyScalar(sin(a)).addScaledVector(tangent,cos(a));
    const r=lerp(radius[j],radius[j+1],u-j);
    const end=center.clone().addScaledVector(radial,r+.001+rand()*.005);
    end.y-=.017+.005*rand();
    end.x+=Math.sign(center.x)*.004;
    center.addScaledVector(radial,r+.002);
    scholar.rod(center.toArray(),end.toArray(),.006,[0x655e53,0x746961,0x544e46,0x807569][i%4],.0004,3);
  }
  for(const s of [-1,1]){
    for(let i=0;i<16;i++){
      const a=i/16;
      scholar.oval(s*(.148+a*.044),1.102-.031*a+.005*rand(),.008-a*.069+.023*rand(),
        .012+.019*rand(),.005+.003*rand(),.018+.01*rand(),i%3?ice:snow,7,3,.18);
    }
  }
  scholar.finish('毳衣 · 抱袖').position.set(.058,0,-.48);
  const face=batch();portrait(face,false);
  const poet=face.finish('张岱 · 望雪');
  poet.position.set(.058,1.186,-.615);poet.rotation.y=-.204;
  hull.finish('短棹 · 五道舷板');

  // The ferryman braces against the stern boards. Local +X points aft,
  // so the body's front (-Z) is on the starboard side of the boat.
  const tar=0x383633,cloth=0x505455,cane=0x69533d,reed=0x8d7860;
  const aft=new T.Group();aft.position.set(-.256,0,1.448);aft.rotation.y=-PI/2;boat.add(aft);
  const legs=batch();
  for(const s of [-1,1]){
    const x=s*.224,z=s*.099;
    legs.loft([[.215,.067,.138,x,z-.044,.49],[.233,.071,.144,x,z-.046],
      [.263,.067,.138,x,z-.046],[.284,.063,.107,x,z-.024],[.316,.056,.073,x,z]],tar,14);
    legs.ring(x,.23,z-.044,.069,.144,.006,hemp,16);
    legs.loft([[.285,.055,.063,x,z],[.36,.058,.06,x,z-.012],[.506,.067,.072,s*.204,z-.047],
      [.605,.072,.08,s*.197,z-.07],[.642,.071,.076,s*.189,z-.086]],cane,14,folds(6,.003,-2));
    for(let i=0;i<8;i++){
      const d=i/8;
      legs.wire(row(14,p=>[x-s*d*.031+(.056+d*.018)*cos(TAU*p),.289+d*.315+.023*p,
        z-.08*d+(.064+d*.013)*sin(TAU*p)]),.0067,i%2?0x998666:hemp,4);
    }
    legs.loft([[.543,.076,.076,s*.2,z-.054,.61],[.592,.093,.086,s*.2,z-.068],
      [.629,.086,.089,s*.191,z-.083],[.676,.103,.107,s*.187,z-.102],
      [.713,.103,.106,s*.177,z-.1],[.789,.105,.109,s*.152,z*.7-.066],
      [.913,.115,.14,s*.106,z*.35+.014],[1,.099,.132,s*.084,.019]],0x353c40,29,folds(9,.006,-.86));
  }
  legs.finish('舟子 · 绑腿与草履',aft);
  const body=batch(),hinge=.954;
  body.loft([[-.127,.222,.176,0,0,.52],[-.063,.226,.169],[.055,.193,.152],
    [.129,.174,.142,0,-.014],[.246,.201,.149,0,-.042],[.407,.232,.145,0,-.061],
    [.478,.198,.138,0,-.075],[.516,.086,.078,0,-.099]],cloth,42,folds(11,.006,.94));
  body.loft([[.066,.195,.164],[.088,.196,.167,0,-.007],[.137,.19,.157,0,-.019],
    [.152,.172,.147,0,-.019]],tar,28,folds(7,.003));
  for(let i=0;i<3;i++)body.ring(0,.104+i*.013,-.006,.195,.165,.007,cane,23);
  body.loft([[.451,.097,.089,0,-.096],[.536,.085,.076,0,-.141],[.604,.06,.063,0,-.155]],0x756452);
  // Split straw rain cape. Each tier has its own silhouette and irregular,
  // overlapping fibres which catch the rim light over the shoulders.
  const capePoint=(a,p,layer,d=0)=>{
    const front=max(-sin(a),0);
    const w=.13+.151*sin(p*1.597)+d;
    const h=.527-.355*p*(1-.48*front)*(1-layer*.42);
    const r=.126+.112*p+d*.95;
    return [w*cos(a),h+.021*sin(a*6+p*1.5)*p,
      -.097+.104*p+r*sin(a)-front*.127*p];
  };
  for(let j=0;j<=1;j++){
    const offset=j*.031;
    body.grid(6,69,true,(p,q,i)=>{
      const a=TAU*q;
      const pt=capePoint(a,p,j,offset);
      if(i===6)pt[1]-=rand()*.031;
      body.vertex(pt,j?0x856c50:cane,.77+rand()*.29);
    });
    for(let i=0;i<134;i++){
      const a=i*TAU/134,tone=[reed,0x624f3f,0x73624c,0x9f8666][i%4],h=rand()*.073;
      let last=capePoint(a,0,j,offset);
      for(let k=1;k<=5;k++){
        const p=k/5,pt=capePoint(a+.018*p,p,j,offset+.006);
        pt[1]-=h*p**5;
        const r=.005,dt=[-r*sin(a),0,r*cos(a)];
        const from=last.map((v,l)=>v-dt[l]),to=pt.map((v,l)=>v-dt[l]);
        body.quad(from,to,plus(pt,dt),plus(last,dt),tone,.74+rand()*.26);
        last=pt;
      }
    }
  }
  body.oval(0,.53,-.121,.137,.058,.127,tar,17,6);
  for(const s of [-1,1])for(let i=0;i<9;i++){
    const a=i/9;
    body.oval(s*(.202+a*.05),.483-.021*a,-.076+a*.034,.016,.004+.005*rand(),.017,ice,7,3,.21);
  }
  const torso=body.finish('舟子 · 蓑衣',aft);torso.position.y=hinge;
  const ferryman=batch();portrait(ferryman,true);
  const skipper=ferryman.finish('舟子 · 雪笠',torso);
  skipper.position.set(-.023,.643,-.153);
  skipper.rotation.set(-.104,.72,.045,'YXZ');

  // A stern scull on a fixed pin. As the loom sweeps laterally the blade
  // feathers about its long axis. A lanyard limits the upward travel.
  const blade=batch(),darkWood=0x45362e;
  blade.rod([0,0,-1.494],[0,0,.956],.0225,timber,.045,12);
  blade.oval(0,0,-1.494,.024,.024,.029,wood);
  for(const [a,b,r,c] of [[-1.449,-1.41,.028,cane],[-1.26,-.822,.032,wood],
      [-.825,-.801,.033,bronze],[-.154,.14,.05,darkWood],[-.162,-.141,.052,bronze],
      [.14,.162,.052,bronze],[.838,.914,.05,iron]]){
    blade.rod([0,0,a],[0,0,b],r,c,r,11);
  }
  for(let i=0;i<7;i++)blade.rod([0,0,-1.474+i*.012],[0,0,-1.462+i*.012],.029,i%2?hemp:timber,.029,9);
  const edge=[[.901,.041,.037],[1.043,.078,.027],[1.308,.096,.019],
    [1.806,.092,.013],[1.932,.073,.011],[1.969,.042,.008],[1.979,.001,.001]];
  blade.grid(edge.length-1,12,true,(p,q,i)=>{
    const [z,w,d]=edge[i];
    blade.vertex([w*cos(q*TAU),d*sin(q*TAU),z],p<.29?timber:darkWood,.78+.22*abs(sin(q*TAU)));
  });
  for(const s of [-1,1])blade.wire(edge.slice(0,-1).map(([z,w])=>[s*w,0,z]),.005,0x352e28,4);
  const oar=blade.finish('橹 · 翻叶');oar.position.set(.16,.692,2.467);
  const tether=batch(),tie=vec(.16,.264,1.269);
  tether.rod([0,0,0],[0,1,0],.007,hemp,.007,6);
  const line=tether.finish('橹绳');line.position.copy(tie);
  const limbs=[];
  for(const s of [-1,1]){
    const upper=batch(),lower=batch();
    upper.loft([[-.18,.021],[-.062,.076],[.1,.092],[.49,.088],[.81,.086],
      [1.004,.092],[1.135,.058],[1.15,.004]],cloth,21,folds(8,.005,1));
    lower.loft([[-.16,.023],[-.09,.063],[.044,.089],[.341,.082],[.57,.079],
      [.716,.073],[.788,.055]],cloth,21,folds(8,.005,1));
    lower.loft([[.673,.077],[.697,.078],[.769,.076],[.784,.055],[.826,.047]],tar,18);
    lower.ring(0,.728,0,.077,.077,.008,cane,14);
    lower.loft([[.766,.042],[.866,.038],[.929,.033]],0x926149,10);
    lower.oval(.001,.981,.004,.047,.122,.046,0x9d7256,10);
    for(let i=0;i<4;i++)lower.oval((i-1.5)*.018,1.064,.017,.011,.046,.029,0xab785e,7,4);
    lower.oval(-s*.032,.974,.035,.017,.084,.019,0xb18163,8);
    limbs.push({s,u:upper.finish('舟子 · 上臂'),l:lower.finish('舟子 · 腕与手')});
  }
  const up=vec(0,1,0),dir=vec(),down=vec(),elbow=vec(),shoulder=vec(),hand=vec(),tip=vec();
  function span(part,origin,end){
    dir.subVectors(end,origin);
    part.position.copy(origin);
    part.scale.y=dir.length();
    part.quaternion.setFromUnitVectors(up,dir.normalize());
  }
  const onLoom=(v,z)=>v.set(0,0,z).applyQuaternion(oar.quaternion).add(oar.position);
  let previous=null,phase=.41,rowing=.15;
  boat.userData.blade=vec();
  boat.userData.tick=function tick(t,speed=0){
    const dt=previous==null?0:max(0,min(.175,t-previous));
    previous=t;
    rowing+=((.1+.9*min(1,max(0,speed)))-rowing)*(1-Math.exp(-3.6*dt));
    phase+=dt*(.57+1.76*rowing);
    const wave=sin(phase),strength=.26+.74*rowing;
    const roll=.47*cos(phase)*strength,yaw=.204*wave*strength;
    const angle=.637+.017*sin(phase*2)*strength;
    oar.rotation.set(angle,yaw,roll,'YXZ');
    onLoom(tip,-1.448);
    onLoom(boat.userData.blade,.692/sin(angle));
    span(line,tie,tip);
    // Transfer the stroke between the planted feet and the shoulders.
    torso.rotation.x=-.026+.184*wave*strength;
    torso.rotation.z=.042*cos(phase)*strength;
    torso.position.y=hinge-.026*wave*wave*strength;
    skipper.rotation.y=.77+.093*sin(t*.83);
    skipper.rotation.x=-.097+.017*sin(t*.69)-.39*torso.rotation.x;
    for(const {s,u,l} of limbs){
      shoulder.set(s*.193,.398,-.063).applyQuaternion(torso.quaternion)
        .add(torso.position).applyQuaternion(aft.quaternion).add(aft.position);
      if(s<0)hand.lerpVectors(tie,tip,.849);
      else onLoom(hand,-.968);
      dir.subVectors(hand,shoulder);
      const distance=dir.length();dir.normalize();
      // Geometric two-link IK with an elbow pole pointing out and down.
      down.set(-.19,-1,.67*s).addScaledVector(dir,-down.dot(dir)).normalize();
      elbow.lerpVectors(shoulder,hand,.474)
        .addScaledVector(down,sqrt(max(.001,.307**2-distance**2*.25)));
      span(u,shoulder,elbow);span(l,elbow,hand);
    }
    const flicker=.88+.072*sin(t*9)+.041*sin(t*16.6)+.055*cos(t*4.1);
    flames.scale.y=.66+(flicker-.7)*2.5;flames.rotation.y=.18*sin(t*3.3);
    light.intensity=1.19*flicker;glow.material.opacity=.91*flicker;
    poet.rotation.x=.026+.013*sin(t*.77);
    poet.rotation.y=-.204+.038*sin(t*.49);
    poet.position.y=1.186+.003*sin(t*1.7);
  };
  boat.userData.tick(0,0);
  return boat;
};
