// 秋思 · A wayside halt. Raked roofs, bare wood, sagging vines and
// bridle curves are built in metres. North is -Z, the road runs east.
window.ShanInn=function ShanInn(T,root){
  'use strict'
  const {PI,min,max,sin,cos,pow,abs,sqrt,floor}=Math,tau=PI*2,pair=[-1,1]
  const mix=(a,b,k)=>a+(b-a)*k,clamp=x=>min(1,max(0,x)),V=(...a)=>new T.Vector3(...a)
  const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
  let seed=216547
  const rand=(a=0,b=1)=>mix(a,b,(seed=seed*48271%2147483647)/2147483647)
  const pick=items=>items[floor(rand(0,items.length))]
  const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  const colors=new Map(),blocks=[]
  function batch(){
    const vertices=[],tint=[],tri=[]
    function point(p,c,gain=1){
      let h=colors.get(c)
      if(!h){h=new T.Color(c);colors.set(c,h)}
      vertices.push(p[0],p[1],p[2]);tint.push(gain*h.r,gain*h.g,gain*h.b)
    }
    function grid(n,m,f){
      for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){
        const i=vertices.length/3
        f(j/n,k/m,j,k)
        if(j<n&&k<m)tri.push(i,i+m+1,i+1,i+1,i+m+1,i+m+2)
      }
    }
    function panel(a,b,c,d,col,gain=1){
      const i=vertices.length/3
      if(Array.isArray(gain)){
        point(a,col,gain[0]);point(b,col,gain[1]);point(c,col,gain[2]);point(d,col,gain[3])
      }else{point(a,col,gain);point(b,col,gain);point(c,col,gain);point(d,col,gain)}
      tri.push(i,i+1,i+2,i,i+2,i+3)
    }
    function box(x,y,z,w,h,d,c,g=1){
      const l=x-.5*w,r=x+.5*w,a=y-.5*h,b=y+.5*h,f=z-.5*d,k=z+.5*d
      panel([l,a,k],[r,a,k],[r,b,k],[l,b,k],c,g)
      panel([r,a,f],[l,a,f],[l,b,f],[r,b,f],c,g)
      panel([l,a,f],[l,a,k],[l,b,k],[l,b,f],c,.9*g)
      panel([r,a,k],[r,a,f],[r,b,f],[r,b,k],c,.9*g)
      panel([l,b,k],[r,b,k],[r,b,f],[l,b,f],c,1.04*g)
      panel([l,a,f],[r,a,f],[r,a,k],[l,a,k],c,.64*g)
    }
    function spar(a,b,r,c,tip=r,n=5){
      const v=V(...b).sub(V(...a)).normalize()
      const u=(abs(v.y)>.97?V(0,0,1):V(0,1,0)).cross(v).normalize(),w=v.clone().cross(u).normalize()
      grid(1,n,(s,t,j)=>{
        const h=j?tip:r
        point(V(...(j?b:a)).addScaledVector(u,h*cos(t*tau)).addScaledVector(w,-h*sin(t*tau)).toArray(),c)
      })
    }
    function oval(x,y,z,w,h,d,c,n=8){
      grid(max(4,n>>1),n,(s,t)=>{
        const a=PI*(s-.5),b=t*tau
        point([x+w*cos(a)*cos(b),y+h*sin(a),z+d*cos(a)*sin(b)],c,.54+.54*s)
      })
    }
    function cord(points,r,c,n=6){
      let u,v
      grid(points.length-1,n,(s,t,j,k)=>{
        if(!k){
          const a=V(...points[min(j+1,points.length-1)]).sub(V(...points[max(j-1,0)])).normalize()
          if(!u)u=(abs(a.y)>.97?V(1,0,0):V(0,1,0)).cross(a)
          u.addScaledVector(a,-u.dot(a)).normalize()
          v=a.clone().cross(u)
        }
        const h=typeof r==='function'?r(s):Array.isArray(r)?r[j]:r
        point(V(...points[j]).addScaledVector(u,h*cos(tau*t)).addScaledVector(v,-h*sin(tau*t)).toArray(),c,.83+.18*sin(tau*t))
      })
    }
    function build(name,parent=root,mat=material){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
      geo.setIndex(tri);geo.computeVertexNormals()
      const m=new T.Mesh(geo,mat)
      m.receiveShadow=m.castShadow=true;m.name=name;parent.add(m)
      return m
    }
    return {cord,point,grid,panel,box,spar,oval,build,count:()=>vertices.length/3}
  }


  const tea=0x693e29,oak=0x563628,ash=0x39312d,bark=0x492f23,dark=0x251d1d,iron=0x413a37,
    ivory=0xe9d2a8,cloth=0xbb935b,amber=0xe48e32,rope=0xaa7a4a,brick=0x8b4830,brass=0xb68345,
    stone=0x8e7963,tile=0x4b4940,clay=0xc1996a,earth=0x9f7248,red=0xb73418,straw=0xd2a254
  const land=batch(),fire=batch(),light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const road=x=>3.64+1.41*sin(.185*(x+2))-.121*x-2.15*sin(.091*x)
  const channel=z=>6.56+.072*z+1.89*sin(z*.196-1.01)+.54*sin(z*.36-.4)
  const span=x=>.046+1.012*max(0,1-((x-6.23)/5.24)**2)
  const center=road(6.23)
  function saddleHorse(){
    const H=batch(),head=batch(),tail=batch()
    const hide=0x854523,bay=0x9b5937,deep=0x50291f,mane=0x2a1c1b
    const x=-2.05,z=road(x)-.343,ground=.048
    const frame=new T.Group()
    frame.position.set(x,ground,z);root.add(frame)
    // Both body and skull are written as fitted cross sections. Narrow
    // haunches, a pronounced wither and a low neck carry the silhouette.
    const profiles=(B,slices,c,n=24)=>{
      B.grid(slices.length-1,n,(t,u,i)=>{
        const [x,h,v,w,g=1]=slices[i],b=u*tau
        B.point([x,h+v*cos(b),w*sin(b)],c,g*(.85+.34*cos(b)))
      })
    }
    profiles(H,[
      [-.942,1.152,.02,.044,.68],[-.898,1.157,.156,.126,.81],[-.79,1.16,.238,.176],
      [-.67,1.153,.289,.217],[-.539,1.154,.302,.231],[-.376,1.116,.263,.184,.77],
      [-.271,1.079,.261,.183,.79],[-.137,1.045,.291,.225,.93],[.035,1.071,.319,.256],
      [.207,1.124,.318,.24],[.363,1.166,.321,.222],[.479,1.154,.296,.214,.83],
      [.583,1.141,.232,.18,.77],[.661,1.235,.126,.117],[.689,1.245,.03,.033]
    ],hide)
    for(const s of pair){
      for(const front of [false,true]){
        const points=front?
          [[.454,1.267,.129*s],[.445,1.064,.146*s],[.387,.874,.151*s],[.433,.758,.143*s],[.462,.596,.144*s],[.479,.504,.134*s],[.464,.414,.134*s],[.441,.232,.134*s],[.442,.158,.134*s],[.485,.094,.134*s]]:
          [[-.601,1.315,.112*s],[-.602,1.116,.141*s],[-.539,.895,.142*s],[-.53,.781,.14*s],[-.666,.626,.136*s],[-.717,.518,.135*s],[-.714,.405,.141*s],[-.697,.233,.14*s],[-.693,.161,.14*s],[-.651,.091,.14*s]]
        const slope=front?s*.076:-s*.127
        for(const p of points)p[0]+=slope*(1-p[1]/1.317)
        const widths=front?[.084,.119,.092,.062,.054,.065,.041,.033,.044,.039]:[.097,.139,.124,.083,.056,.053,.04,.033,.043,.037]
        H.cord(points.slice(0,6),widths.slice(0,6),front?0x824322:hide,11)
        H.cord(points.slice(5),widths.slice(5),deep,10)
        const [a,b,d]=points[9]
        H.cord([[a+.021,.012,d],[a+.023,.032,d],[a,.097,d]],[.074,.073,.048],ash,10)
        H.oval(a,.103,d,.054,.026,.047,deep)
        H.oval(...points[5],.059,.071,.056,deep)
        if(front)H.cord([[.52,1.322,.124*s],[.42,1.239,.187*s],[.354,1.091,.199*s],[.366,.96,.198*s]],[.02,.029,.023,.01],bay)
      }
      // Ribs, girth, layered saddle cloth, wooden tree and bell straps.
      for(let k=0;k<4;k++){
        const q=k*.079
        H.cord([[-.23+q,1.197,(.189+.015*k)*s],[-.186+q,1.082,(.215+k*.011)*s],[-.126+q,.964,(.211+k*.011)*s],[-.087+q,.894,(.187+k*.009)*s]],[.001,.008,.009,.001],0x744427,5)
      }
      const wool=(u,t)=>[-.484+.657*u,1.073+.098*u+.055*(1-u)**2+t*(.287-.056*u)+.028*cos(PI*u),s*(.241+.027*sin(u*PI)-.109*t**3)]
      H.grid(9,6,(u,t)=>H.point(wool(u,t),0x703428,.78+.19*cos(u*PI*6)+.16*t))
      for(const t of [.02,.12,.164])H.cord(line(11,u=>wool(u,t)),t>.1?.005:.011,t>.13?brass:cloth)
      H.cord([[-.39,1.408,s*.121],[-.31,1.393,s*.189],[-.21,1.37,s*.216],[-.104,1.385,s*.203],[.125,1.468,s*.166]],[.052,.042,.049,.057,.043],deep,8)
      H.cord([[.107,1.459,.117*s],[.139,1.214,.25*s],[.135,1.054,.259*s],[.114,.846,.191*s],[.109,.786,0]],.019,bark)
      H.cord([[-.127,1.38,.191*s],[-.167,1.122,.289*s],[-.156,.992,.302*s]],[.024,.019,.014],bark)
      H.cord(line(16,t=>[-.156+.045*sin(tau*t),.948+.06*cos(tau*t),s*.302]),.009,brass)
      H.cord([[-.52,1.38,s*.192],[-.612,1.216,s*.264],[-.691,1.036,s*.228]],[.101,.127,.112],0x997051,12)
    }
    H.oval(-.181,1.402,0,.27,.066,.229,oak,15)
    H.oval(-.421,1.473,0,.066,.122,.209,tea,14)
    H.oval(.113,1.457,0,.062,.089,.19,oak,14)
    H.oval(-.62,1.447,0,.118,.069,.246,rope,14)
    H.cord([[-.632,1.497,-.231],[-.619,1.515,0],[-.632,1.497,.231]],.086,cloth,12)
    for(const s of pair){
      H.oval(-.631,1.497,s*.227,.084,.082,.016,cloth,12)
      H.cord(line(27,t=>[-.629+.07*t*cos(tau*t*2),1.497+.07*t*sin(tau*t*2),s*.242]),.005,tea,5)
    }
    for(const s of pair)H.cord(line(18,t=>[-.625+.09*cos(t*tau),1.501+.089*sin(t*tau),s*.167]),.011,oak)
    H.build('鞍鞯与行囊',frame)

    // Neck rotation at the shoulder drives the bridle and mane together.
    profiles(head,[
      [-.101,-.044,.123,.079],[.018,-.026,.206,.136],[.152,.012,.196,.133],
      [.304,.082,.157,.107],[.449,.112,.119,.078],[.533,.076,.088,.072]
    ],bay,19)
    head.cord([[-.081,.096,0],[.054,.199,0],[.226,.245,0],[.346,.263,0],[.492,.246,0]],[.041,.046,.039,.042,.032],mane,11)
    for(let j=0;j<26;j++){
      const t=j/25,a=.505*t-.033,b=.152+.129*sin(PI*.72*t)
      head.cord([[a,b,0],[a-.043,b-.025,.06],[a-.069,b-.097,.114],[a-.056,b-.164-.041*sin(32*t),.135]],[.027,.024,.018,.002],j%4===1?deep:mane,5)
    }
    profiles(head,[
      [.357,.055,.094,.09],[.416,.048,.163,.106],[.506,.035,.168,.117],[.584,-.005,.146,.11],
      [.659,-.081,.106,.095],[.748,-.155,.098,.082],[.789,-.196,.079,.076],[.816,-.213,.046,.048],[.822,-.226,.008,.007]
    ],hide,20)
    head.oval(.771,-.201,0,.098,.092,.098,deep,14)
    for(const s of pair){
      head.cord([[.473,.167,.059*s],[.446,.246,.081*s],[.428,.339,.104*s]],[.038,.041,.0031],deep,10)
      head.cord([[.495,.19,.071*s],[.477,.236,.087*s],[.436,.323,.102*s]],[.01,.019,0],0xc4825b)
      head.oval(.477,.018,.101*s,.091,.11,.041,bay,15)
      head.oval(.584,.052,.109*s,.028,.018,.012,dark,14)
      head.oval(.592,.054,.118*s,.006,.005,.004,ivory,8)
      head.cord([[.546,.072,.111*s],[.569,.083,.119*s],[.606,.082,.099*s]],[.008,.014,.002],deep)
      head.oval(.819,-.186,.082*s,.021,.015,.013,dark,9)
      head.cord([[.777,-.248,.081*s],[.807,-.253,.077*s],[.847,-.242,.044*s]],[.004,.005,.001],mane)
      head.cord([[.488,.213,.076*s],[.523,.099,.122*s],[.533,-.031,.13*s],[.628,-.104,.111*s],[.757,-.23,.099*s]],.012,0x44291e)
      head.cord([[.758,-.233,.098*s],[.774,-.16,.098*s],[.778,-.117,.047*s],[.779,-.107,0]],.011,bark)
      head.cord(line(16,t=>[.756+.028*cos(t*tau),-.232+.026*sin(t*tau),s*.1]),.006,brass)
      head.cord([[.466,-.097,.09*s],[.436,-.044,.141*s],[.396,.071,.131*s],[.427,.163,.087*s]],.012,tea)
    }
    head.cord([[.563,.191,0],[.606,.131,0],[.678,.022,0],[.711,-.028,0]],[.012,.022,.012,.003],0xe7c79d)
    const nod=head.build('征马 · 低首',frame)
    nod.position.set(.394,1.349,0)
    for(let i=0;i<14;i++){
      const a=tau*i/14,t=sin(a)*.04
      tail.cord([[0,0,0],[-.137,-.089,t],[-.188+cos(a)*.042,-.284,t],[-.198+cos(a)*.054,-.581,t],[-.241+cos(a)*.086,-.936+.069*sin(7*a),t*2]],[.032,.029,.025,.019,.001],i%4===0?deep:mane)
    }
    const swish=tail.build('西风 · 鬃尾',frame)
    swish.position.set(-.796,1.33,0)
    const old=window.cityActor?.({T,era:3},{role:'scholar',hat:'scarf',beard:true,grey:true,color:0x765237,trim:0x392922,skirt:0x5c4239,seed:374,skin:0xb77c58,scale:.948,name:'天涯行人'})
    const elder=old?.root
    if(elder){
      root.add(elder);elder.position.set(.087,.046,road(0)+.184)
      elder.rotation.y=1.174
    }
    const lead=batch()
    const ropeLine=t=>[t,0,0]
    lead.cord(line(19,ropeLine),.008,rope)
    const rein=lead.build('辔')
    rein.frustumCulled=false
    const array=rein.geometry.attributes.position
    const hook=V(.756,-.232,.1),ring=V(),palm=V(),invRoot=new T.Matrix4()
    blocks.push([x-.97,x+1.27,z-.27,z+.28],[-.086,.29,road(0)-.09,road(0)+.38])
    let previous=-1
    return (t,near)=>{
      if(!near&&t>=previous&&t-previous<.104)return
      previous=t
      nod.rotation.z=-.169+.074*sin(t*1.098)+.019*sin(2.03*t)
      nod.rotation.y=.036*cos(t*.95)
      swish.rotation.x=.055+.171*sin(t*1.47)+.218*sin(t*8.66)*pow(max(0,sin(t*.92)),4)
      swish.rotation.z=-.063+.052*cos(t*2.04)
      ring.copy(hook).applyQuaternion(nod.quaternion).add(nod.position).add(frame.position)
      if(elder){
        old.gaze(-.291+.236*cos(t*.415),.048)
        old.pose(t)
        const joints=old.mesh.skeleton.bones
        joints[1].rotation.x+=.124
        // The traveller holds the line behind him. Its endpoint is read
        // from the animated right wrist rather than the body's centre.
        joints[6].rotation.set(.813+.046*sin(t*1.13),.124,-.082,'YXZ')
        joints[7].rotation.x=-.514-.088*cos(t*1.19)
        joints[8].rotation.z=.346
        elder.updateWorldMatrix(true,true)
        invRoot.copy(root.matrixWorld).invert()
        palm.copy(old.hands()[1]).applyMatrix4(invRoot)
      }else palm.set(.058,1.084,road(0))
      for(let i=0;i<array.count;i++){
        const u=floor(i/7)/19,b=tau*(i%7)/6
        array.setXYZ(i,mix(ring.x,palm.x,u),mix(ring.y,palm.y,u)-.232*sin(PI*u)+.008*cos(b),mix(ring.z,palm.z,u)+.008*sin(b))
      }
      array.needsUpdate=true
    }
  }


  const gleams=batch(),banner=batch(),wind={value:0}
  function stream(){
    const {grid,point,panel,box,cord,oval,spar}=land
    const w=z=>2.476+.591*sin(z*.415)+.567*sin(z*.63)
    // Changes to the path's centre in the middle are absorbed at both ramps.
    const path=(x,k)=>{
      const t=max(0,1-(abs(x-6.23)/7.4)**5)
      const edge=abs(k)/1.844
      const curve=.13*sin(x*2.13)+.059*sin(6.42*x)+.097*cos(4.94*x)
      return [x,.042+.003*sin(3.15*x+k*2)-.036*edge**6,mix(road(x),center,t)+k*(1-.298*t)+curve*edge**3]
    }
    for(let j=0;j<114;j++){
      const a=j-57
      if(a>0&&a<11)continue
      for(let k=0;k<8;k++){
        const p=path(a,k*.461-1.844),q=path(a+1,k*.461-1.844)
        const r=path(a+1,(k+1)*.461-1.844),s=path(a,(k+1)*.461-1.844)
        const e=k===0||k===7
        panel(p,q,r,s,pick([0xba8a57,0xc59965,0xc69a62,0xbe9263]),e?.86:1)
        if(e){
          const sign=k===0?-1:1,l=k===0?p:s
          for(let j=0;j<5;j++){
            const u=l[0]+rand(0,.92),off=rand(-.061,.195),v=l[2]+sign*off
            const b=.084+.046*sin(u*84.23+j*24.1),w=.56*b*sign
            panel([u-b,.008,v],[u+.68*b,.012,v-.8*w],[u+b,.013,v+.26*w],[u-.27*b,.017,v+w],pick([clay,earth,0x9e804d]),[.7,.98,.6,.86])
          }
        }
      }
      for(let i=0;i<8;i++){
        const u=rand(-1.79,1.79),p=path(a+.491+.43*sin(j*31.62+i*5.17),u)
        p[1]=.057
        if(i<2){
          const a0=path(a,i?-.641:.641),b0=path(a+1,i?-.641:.641)
          const w=.079+.041*sin(2.179*j+i)
          const edge=(q,s)=>[q[0],q[1]+.004,q[2]+s*w]
          for(const s of pair)panel(edge(a0,0),edge(a0,s),edge(b0,s),edge(b0,0),earth,[.61,1.44,1.52,.63])
        }
        else if(i%2===1)oval(...p,rand(.018,.08),.022,rand(.02,.05),pick([stone,clay,earth]),5)
      }
    }
    const water=batch()
    water.grid(108,14,(t,u)=>{
      const z=-34+t*69
      water.point([channel(z)+(2*u-1)*w(z),.069+.0013*sin(tau*t*32),z],pick([0x618281,0x617975,0x6e8a7b]),.48+.562*sin(u*PI)+.064*sin(t*271))
    })
    // The reflected western sky is only visible when looking upstream
    // towards the light. Break it up in moving stream coordinates.
    const surface=material.clone()
    surface.onBeforeCompile=shader=>{
      shader.uniforms.streamTime=wind
      shader.vertexShader='varying vec2 creek;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        creek=position.xz;
      `)
      shader.fragmentShader='varying vec2 creek; uniform float streamTime;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 toEye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
        float eddy=sin(dot(creek,vec2(-5.8,14.2))-2.1*streamTime);
        float glitter=sin(dot(creek,vec2(31.8,-5.3))+1.8*streamTime+1.7*sin(8.4*creek.y-streamTime)+1.1*eddy);
        float ripple=sin(dot(creek,vec2(-13.,4.6))+glitter+.93*streamTime);
        vec3 slope=normalize(vec3(.064*glitter+.053*ripple,1.,.073*ripple+.076*eddy));
        vec3 ray=reflect(-toEye,slope);
        float westLight=dot(ray,normalize(vec3(-1.,.134,.243)));
        float shade=smoothstep(1.18,2.05,abs(creek.y-${center.toFixed(5)}));
        float grazing=pow(1.-clamp(toEye.y,0.,1.),2.);
        outgoingLight+=shade*(vec3(.106,.093,.106)*grazing+
          vec3(.51,.191,.081)*pow(max(westLight,0.),18.)+
          vec3(1.14,.857,.39)*pow(max(westLight,0.),387.));
        #include <opaque_fragment>
      `)
    }
    water.build('水面余晖',root,surface).castShadow=false
    for(let i=0;i<230;i++){
      const z=rand(-34,35),x=channel(z)+rand(-.89,.89)*w(z)
      gleams.panel([x-.193,.075,z],[x+.085,.075,z-.022],[x+.306,.075,z-.024],[x-.07,.075,z+.018],pick([0xc8c3a0,0x879d8c,0xc9c098]))
    }
    for(const s of pair)for(let j=0;j<95;j++){
      const z=j*.721-34,x=channel(z)+s*w(z)
      oval(x,.092,z,rand(.294,.813),rand(.133,.391),rand(.537,.91),pick([stone,0x68604d,0x6c6658,0x907c57]),6)
      if(abs(z-center)<1.74)continue
      for(let k=0;k<5;k++){
        const a=x+rand(-.113,.17),b=z+rand(-.274,.27),c=a+rand(-.211,.265),h=rand(.282,1.119)
        const hue=pick([0xba8b38,0x866535,0x756332,0xd2a43d])
        if(abs(z)>15&&k>2)continue
        const blade=(u,v)=>[mix(a,c,u)+.14*h*u*u+v*.022,.044+u*h,b+.17*u+.096*sin(u*3+k)*u]
        panel(blade(0,-1),blade(0,1),blade(.57,.61),blade(.57,-.61),hue,[.32,.32,.71,.91])
        panel(blade(.57,-.61),blade(.57,.61),blade(1,0),blade(.84,-.4),hue,[.91,.71,1.18,1.29])
        if(k%3===1&&abs(z)<15)cord([blade(.993,0),blade(1.09,0),blade(1.235,0)],[.013,.023,.001],straw,4)
      }
    }
    // Slightly bowed stone causeway with rough parapet posts.
    const x0=.99,n=27
    for(let i=0;i<n;i++){
      const a=x0+10.48*i/n,b=x0+10.48*(i+1)/n
      panel([a,span(a),center-1.273],[b,span(b),center-1.273],[b,span(b),center+1.273],[a,span(a),center+1.273],pick([0xb49774,0xc2aa84,0xae9676]))
      for(const k of [-1,0,1])spar([a,span(a)+.001,center+k*.871],[b,span(b)+.001,center+k*.871],.009,0x95754e,.011,4)
      for(const s of pair){
        const z=center+1.27*s
        panel([a,span(a),z],[b,span(b),z],[b,span(b)-.351,z],[a,span(a)-.351,z],pick([stone,0x766650,0x8f7153]),[1.07,1,.51,.55])
        spar([a,span(a),z],[b,span(b),z],.059,lightStone,.059,6)
        if(i===n-1){
          box(b,span(b)+.292,z,.127,.697,.134,oak)
          box(b,span(b)+.631,z,.17,.064,.176,tea)
          oval(b,span(b)+.698,z,.072,.078,.072,oak,8)
        }
        if(i%3===0){
          box(a,span(a)+.292,z*.999,.127,.697,.134,oak)
          box(a,span(a)+.631,z,.17,.064,.176,tea)
          oval(a,span(a)+.698,z,.072,.078,.072,oak,8)
        }
        for(const h of [.231,.546])spar([a,span(a)+h,z],[b,span(b)+h,z],.039,tea,.041,6)
      }
    }
    for(const s of pair){
      for(const x of [2.751,9.719]){
        const z=center+s*1.108
        box(x,.279,z,.321,.589,.323,stone)
      }
      blocks.push([.973,11.48,center+s*1.263-.041,center+s*1.263+.041])
    }
  }
  const lightStone=0xb59870
  // Catmull-Rom passes through the knots: twigs, vine loops and feet can
  // share a point on a bough without estimating its height afterwards.
  function curve(knots,steps){
    const path=new T.CatmullRomCurve3(knots.map(a=>V(...a)))
    return line(steps,t=>path.getPoint(t).toArray())
  }
  const rust=[brick,0xcc722c,0xb45224,0xb38835,0x873c1d]
  function autumnTree(x,z,h,hero=false){
    const {cord,panel,grid,point}=land,close=hero||z>0
    const tilt=hero?1:rand(-1.38,1.22),run=hero?.22:rand(-.8,.8)
    const knots=[
      [0,-.025,0],[.12,.119,.023],[-.13,.272,.061],[.034,.409,.088],
      [.36,.576,.073],[.23,.723,.069],[.43,.836,.03],[.47,.932,.054]
    ].map(([a,b,c])=>[x+a*h*.35*tilt+b*run,h*b,z+c*h*.87])
    const steps=close?5:2
    const trunk=curve(knots,7*steps),widths=[.093,.061,.047,.039,.026,.015,.009,.0003]
    const radius=j=>{
      const u=j/steps,k=min(6,floor(u))
      return h*mix(widths[k],widths[k+1],u-k)
    }
    // Twisted fluting carries the highlight across the bend in the trunk.
    const surface=(j,a,extra=0)=>{
      const [u,v,w]=trunk[j]
      const r=radius(j)*(1+.084*sin(a*5+j*.28)+.044*cos(9*a-j*.19))+extra
      return [u+r*cos(a),v,w+r*sin(a)]
    }
    grid(trunk.length-1,hero?36:close?18:9,(u,v,j)=>{
      const a=v*tau
      point(surface(j,a),bark,.81+.24*sin(5*a+j*.28)+.21*cos(9*a-j*.19)+.13*sin(a*13+j*.83))
    })
    if(close){
      if(hero)blocks.push([x-.454,x+.421,z-.39,z+.413])
      for(let i=0;i<10;i++){
        const a=tau*i/10+rand(-.21,.21),size=h*rand(.112,.246)
        const root=curve([surface(5,a,-.08),surface(3,a,-.043),[x+size*.57*cos(a),.1,z+size*.57*sin(a)],
          [x+size*.83*cos(a+.22),.038,z+size*.83*sin(a+.22)],[x+size*cos(a+.26),-.046,z+size*sin(a+.26)]],9)
        cord(root,t=>size*.105*(1-t*t),i%3===0?oak:bark,7)
      }
      for(let i=0;i<(hero?40:17);i++){
        const a=i*2.399,b=floor(rand(1,14))
        cord(line(floor(rand(5,16)),(t,j)=>surface(b+j,a-.055*j+.071*sin(t*7+a))),
          t=>.002+.016*sin(PI*t),pick([ash,tea,dark,0x805a38]),4)
      }
      for(let j=0;j<3;j++){
        const vine=line(27,(t,k)=>surface(k,t*(9+j)+j*1.23+.54*sin(t*8+j),.015))
        cord(vine,t=>(.052-.036*t)*(1+.19*sin(24*t)),j===0?0x98663d:0x69462b,7)
      }
    }
    // A few curled leaves hanging from their petioles. No flat rosettes.
    function leaves(p,a){
      for(let i=0;i<3;i++){
        const b=a+2.12*i,l=close?rand(.072,.139):rand(.119,.214),dz=sin(b)*l,dx=cos(b)*l
        const rise=rand(-.75,.59)*l
        const at=(u,v,s)=>[p[0]+u*dx-v*dz,p[1]+rise*u+l*s,p[2]+u*dz+v*dx]
        const hue=pick(rust),tip=at(1,0,-.17)
        for(const s of pair)panel(p,at(.39,s*.224,.013),tip,at(.49,0,.137),hue,[.62,1.06,1.14,.86])
      }
    }
    function branch(p,a,angle,length,width,level){
      const sway=rand(-.39,.39),bend=rand(-.23,.21)
      const q=[p[0]+length*cos(angle)*cos(a),p[1]+length*sin(angle),p[2]+length*cos(angle)*sin(a)]
      const mid=[mix(p[0],q[0],.56)+sway*length*.4,mix(p[1],q[1],.54)+bend*length*.52,mix(p[2],q[2],.54)+bend*length*.27]
      const stem=level>0&&close?curve([p,mid,q],level===1?4:8):[p,mid,q]
      const hue=pick([bark,ash,0x382e28])
      cord(stem,t=>width*(1-(level===0?.925:.533)*t)*(1+.08*sin(t*7)),hue,width>.076?7:4)
      if(level>0){
        branch(q,a+sway,angle+rand(-.371,.444),length*.686,width*.544,level-1)
        branch(mid,a+rand(.51,1.42),angle+rand(-.439,.818),length*.602,width*.421,level-1)
        if(level>1)branch(q,a-rand(.497,1.219),angle-rand(.186,.662),length*.529,width*.47,level-1)
      }else{
        if(close)for(const s of pair){
          const u=a+s*rand(.46,1.29),l=length*rand(.3,.61)
          const v=angle+rand(-.74,.55),r=s<0?mid:q
          const tip=[r[0]+l*cos(v)*cos(u),r[1]+l*sin(v),r[2]+l*cos(v)*sin(u)]
          land.spar(r,tip,min(.014,width*.43),ash,.001,4)
          if(rand()<(hero?.073:.25))leaves(tip,u)
        }
        if(rand()<(hero?.09:.59))leaves(q,a)
      }
      if(hero&&level===2&&rand()>.44){
        const drop=rand(.761,1.53),phase=rand(0,tau)
        cord(line(17,t=>[mid[0]+.101*sin(t*9+phase)*t,mid[1]-drop*t,mid[2]+.183*sin(t*7)*t]),t=>.029*(1-t*.916),ash,5)
      }
    }
    if(!hero){
      for(let i=0;i<(close?6:5);i++){
        const k=2+i%4
        branch(trunk[k*steps],i*2.3961,rand(.12,.74),h*rand(.23,.322),radius(k*steps)*.47,2)
      }
      return
    }
    // Give the crows a bare length of wood outlined against open air.
    for(const [k,a,r,l] of [[2.4,3.29,-.096,2.11],[3.6,2.25,.804,2.35],
      [4,3.94,.53,1.758],[4.6,1.55,1.04,1.9],[5.2,2.81,.69,1.72],
      [5.4,-.13,.58,1.79],[6,1.14,.89,1.49],[6.4,3.57,.59,1.17]]){
      const j=Math.round(k*steps)
      branch(trunk[j],a,r,l,radius(j)*.67,3)
    }
    const rest=curve([trunk[15],[x+1.54,3.59,z+.81],[x+2.51,4.18,z+.82],[x+3.97,4.48,z+.658],
      [x+4.88,4.48,z+.46],[x+5.68,4.87,z+.3]],40)
    const girth=t=>.183*(1-t)**1.42+.009
    cord(rest,girth,bark,9)
    branch(rest[11],-.64,1.21,.894,.05,2)
    branch(rest[38],-.323,.43,.887,.024,2)
    // A long festoon hanging across the empty space below the bough.
    for(const [a,b,d] of [[4,29,1.31],[5,30,1.19],[12,23,.74]]){
      const vine=line(32,t=>{
        const [u,v,w]=rest[a],q=rest[b],s=sin(PI*t)
        return [mix(u,q[0],t)+.048*sin(16*t)*s,mix(v,q[1],t)-d*s+.126*sin(t*8+a)*s,mix(w,q[2],t)+s*.16*cos(10*t+a)]
      })
      cord(vine,t=>.028+.006*sin(15*t),a===4?tea:0x574230)
      for(const k of [9,21]){
        const [u,v,w]=vine[k]
        cord(line(14,t=>[u+t*.096*sin(8*t),v-t*(.32+.24*sin(a)),w+t*.091*cos(8*t)]),t=>.015*(1-.94*t),bark,4)
      }
    }
    return [18,24,33].map(k=>[rest[k][0],rest[k][1]+girth(k/40),rest[k][2]])
  }

  function cottage(x,z,w,d,h,main=false){
    const {box,cord,spar,panel,oval,grid,point}=land
    const W=w*.5,D=d*.5,y=h*.619
    box(x,.174,z,w+.472,.342,d+.561,stone)
    box(x,y*.529,z,w,y*.938,d,0xb79061)
    blocks.push([x-W,x+W,z-D,z+D])
    for(const s of pair){
      const roof=(a,t,offset=0)=>[x+a*(W+.84),h-(h-y)*t**.732+.311*a**6*t+offset,z+s*t*(D+(main?1.323:.89))]
      grid(30,7,(t,u)=>point(roof(t*2-1,u),tile,.87+.1*cos(t*71)+.116*sin(9*u)))
      const rows=main?44:19
      for(let i=0;i<=rows;i++){
        const a=i/rows*2-1
        cord(line(7,t=>roof(a,t,.013)),.046,pick([0x473e35,tile,ash,0x665749]),4)
      }
      for(const u of [1,-1])cord(line(9,t=>roof(u,t,.047)),.093,ash)
      cord(line(15,t=>roof(2*t-1,1)),.079,bark,6)
      for(let i=0;i<=4;i++){
        const a=x+(i/2-1)*W,b=z+s*D
        box(a,y*.58,b,.182,y*.881,.17,oak)
        if(i<4&&i!==2){
          const p=a+W*.25,l=W*.362
          box(p,y*.576,b,l+.21,y*.439,.142,bark)
          const q=b+.08*s
          // Lanterns at different depths spill unequal pools of light
          // through the paper, with a cooler, dark edge against the wood.
          const lamp=main&&s>0?[1.02,.58,0,1.24][i]:.26+.22*sin(i+x)
          fire.grid(main?10:4,main?7:3,(u,v)=>{
            const d=(u-.51-.18*cos(i*3.1))**2+(v-.39-.096*sin(i))**2
            const warmth=.13+lamp*(.22+1.36*Math.exp(-8.1*d))
            fire.point([p+l*(u-.5),y*(.405+.341*v),q],lamp>.74?0xffb355:0xe49347,warmth)
          })
          for(let j=0;j<7;j++)box(p+l*(j/6-.5),y*.576,q,.041,y*.372,.053,oak)
          for(const j of [.424,.504,.688,.73])box(p,y*j,q,l,.041,.077,oak)
        }else if(i===2){
          box(a+W*.25,y*.419,b,W*.416,y*.778,.248,ash)
          for(let j=0;j<8;j++)box(a+W*.25+(j-3.5)*W*.048,y*.412,b+.13*s,W*.045,y*.76,.066,pick([tea,oak,bark]))
        }
      }
      box(x,y*.923,z+s*D,w+.368,.211,.217,bark)
      const u=x+s*W
      panel([u,y,z-D],[u,h,z],[u,h,z],[u,y,z+D],earth)
      box(u,y*.536,z,.16,.142,d,tea)
      box(u,y*.935,z,.24,.188,d+.366,bark)
    }
    cord(line(19,t=>[x+(W+.923)*(t*2-1),h+.026+.196*(2*t-1)**8,z]),.116,ash,7)
    if(main){
      const front=z+D+1.029
      for(const i of [-1,-.5,.5,1]){
        const a=x+i*W
        box(a,.242,front,.246,.47,.256,stone)
        spar([a,.362,front],[a,y+.052,front],.083,bark,.066,8)
        const s=Math.sign(i)
        spar([a,y-.79,front],[a-.68*s,y-.07,front],.058,tea)
        if(abs(i)===.5){
          const p=a-s*.521
          spar([p,y-.049,front],[p,y-.497,front],.012,ash)
          fire.oval(p,y-.687,front,.169,.241,.165,0xffa23e,16)
          for(const j of pair)box(p,y-.687+j*.222,front,.184,.049,.172,ash)
          spar([p,y-.929,front],[p,y-1.149,front],.016,red,.041)
        }
      }
      box(x,y-.09,front,w+.234,.134,.112,oak)
      const pole=[x-W-1.054,.022,front+1.049]
      spar(pole,[pole[0]+.163,h+.631,pole[2]],.072,tea,.034)
      spar([pole[0]-.11,h+.342,pole[2]],[pole[0]+1.58,h+.318,pole[2]],.038,tea)
      banner.grid(10,9,(t,u)=>banner.point([pole[0]+.306+.924*t+.266*u,h+.319-1.744*u+.063*sin(9*t*u),pole[2]+.122*sin(t*6+4*u)],u<.11||u>.84?brick:0xd5aa55))
      box(x+.894,.16,front+.62,1.885,.296,.77,stone)
      box(x+.894,.261,front+.457,1.936,.236,.54,lightStone)
      for(let i=0;i<4;i++){
        const x1=x+W-.531*(i+1)
        cord([[x1,.048,front-.387],[x1,.33,front-.387],[x1,.584,front-.387],[x1,.693,front-.387]],[.161,.257,.206,.11],0x583422,10)
        oval(x1,.69,front-.387,.123,.052,.123,brick,8)
      }
    }
  }
  function village(){
    const {panel,spar}=land
    cottage(15.8,-6.24,10.43,6.091,4.897,true)
    cottage(26.727,-9.956,8.431,5.592,4.089)
    cottage(32.524,-17.281,11.21,6.63,5.737)
    cottage(19.331,-18.589,6.52,5.93,3.898)
    cottage(-26.321,-17.524,8.448,5.23,4.153)
    cottage(-34.844,-13.78,6.74,5.35,3.451)
    for(const [x,z,n] of [[18,-1.289,9],[22,-2.11,11],[-29,-13.13,9],[-16,-.327,11]]){
      for(let j=0;j<=n;j++)spar([x+j*.51,.04,z],[x+j*.51+rand(-.081,.081),rand(.721,1.09),z+.1],.033,oak,.023,5)
      for(const k of [.324,.722])spar([x-.12,k,z+.087],[x+n*.51+.12,k,z+.087],.036,tea,.033,5)
    }
    for(let i=0;i<21;i++){
      const x=rand(-53,51),z=rand(-34,-11)
      if(x>1&&x<34||x< -21&&x> -41)continue
      autumnTree(x,z,rand(3.342,7.622))
    }
    for(const [x,z,h] of [[9,-8,7.19],[23,-4.3,6.267],[17.4,7.7,7.553],[-12.35,9.202,3.914],[31.551,4.138,5.973]])autumnTree(x,z,h)
    // Wind combs banks of grass along the tracks. A tuft fans out from
    // one root; the tall stems bend out past the shorter, broken ones.
    const bent=batch()
    for(let i=0;i<432;i++){
      const x=i<185?rand(-13,14):rand(-51,51),s=i%2?1:-1
      const z=road(x)+s*(2.09+rand()**1.62*10.15)
      if(abs(x-channel(z))<3.31||abs(x-6)<5.57&&abs(z-center)<1.66)continue
      const size=rand(.13,.65)*(.8+.21*cos(1.13*x-.5*z))
      const hue=pick([0x906634,0xb88943,0x967333,0xaf7435,0xa38e45])
      const indoors=blocks.some(([l,r,a,b])=>x>l-.41&&x<r+.41&&z>a-.42&&z<b+.42)
      for(let k=0;k<15;k++){
        const r=rand()**2*size*1.4,u=k*2.4
        const a=x+r*cos(u),b=z+r*.63*sin(u),h=size*rand(.22,1.05)
        const dx=rand(.12,.72)+.72*cos(u),dz=.73*sin(u)-.27
        const width=rand(.014,.037),ax=width*cos(u+1),az=width*sin(u+1)
        if(indoors||abs(x)>18&&k>6)continue
        const hasPlume=k===0&&size>.381
        const stem=(t,w)=>[a+t*h*(dx+.42*t)+ax*w,h*t*(1-.4*t*abs(dx)),b+t*h*dz+az*w]
        const mid=stem(.55,0),tip=stem(1,0)
        bent.panel(stem(0,-.5),stem(0,.5),stem(.55,.36),stem(.55,-.36),hue,[.32,.37,.99,.9])
        bent.panel(stem(.55,-.36),stem(.55,.36),tip,stem(.87,-.14),hue,[.9,.99,1.55,1.21])
        if(hasPlume){
          const plume=q=>[tip[0]+q*(tip[0]-mid[0]),tip[1]+q*(tip[1]-mid[1]),tip[2]+q*(tip[2]-mid[2])]
          bent.cord([tip,plume(.38),plume(1.07)],[.009,.024,.001],0xecc681,4)
        }
      }
    }
    const grass=material.clone()
    grass.onBeforeCompile=shader=>{
      shader.uniforms.eveningWind=wind
      shader.vertexShader='uniform float eveningWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float breeze=sin(2.18*eveningWind-position.x*.99+position.z*.64);
        transformed.x+=position.y*position.y*(.41*breeze+.17*sin(4.7*eveningWind-position.x*2.24));
        transformed.y-=position.y*position.y*.15*breeze;
      `)
    }
    bent.build('西风草穗',root,grass).castShadow=false
    for(let i=0;i<1180;i++){
      const x=rand(-16,15.76),z=rand(-3.36,11.746),h=rand(.026,.098)
      if(abs(x-channel(z))<3.34||abs(x-6)<5.57&&abs(z-center)<1.66)continue
      const a=rand(0,tau),u=cos(a)*h,w=sin(a)*h,f=abs(z-road(x))<1.84?.049:.008
      const point=(j,k,r)=>[x+u*j+w*k,f+h*r,z+w*j-u*k]
      const color=pick(rust)
      for(const s of pair)panel(point(0,0,.04),point(.38,s*.31,.16),point(1,0,.22),point(.42,0,.01),color,.87+.24*s)
    }
  }

  function dusk(fork){
    const coal=0x191c1d,heads=batch(),turns=[]
    for(const [i,[x,y,z]] of fork.entries()){
      const s=i===1?-1:1,q=i===2?.021:0
      for(const j of pair){
        const a=x+j*.029,b=z+j*.028
        land.spar([a,y-.014,b],[a-.014*s,y+.129,b],.008,coal,.012)
        land.spar([a-.023*s,y,b],[a+.037*s,y-.009,b],.008,coal,.005)
      }
      land.oval(x,y+.168,z,.151,.1,.084,coal,12)
      land.oval(x+s*.061,y+.216+q*.5,z,.102,.095,.074,coal,10)
      const start=heads.count()
      heads.oval(x+s*.107,y+.275+q,z,.071,.069,.064,coal,12)
      heads.spar([x+s*.144,y+.279+q,z],[x+s*.254,y+.26+q,z],.026,coal,.002,8)
      turns.push({start,end:heads.count(),x:x+s*.092,y:y+.24+q,z,phase:i*3.7})
      for(const j of pair){
        land.oval(x-s*.045,y+.183,z+.047*j,.129,.073,.041,0x24272a,10)
        for(let k=0;k<4;k++){
          const v=z+j*(.037+k*.011)
          land.spar([x-s*.074,y+.175+k*.012,v],[x-s*(.281+k*.009),y+.061+k*.009,v],.027,coal,.011)
        }
      }
    }
    const glances=heads.build('停鸦回望').geometry.attributes.position,g0=glances.array.slice()
    const birds=batch()
    const positions=[]
    for(let i=0;i<9;i++){
      const phase=rand(0,tau),a=rand(-14,1),b=rand(8.46,11.54),d=rand(-19,-12)
      const start=birds.count()
      birds.oval(0,0,0,.141,.061,.066,coal,7)
      birds.oval(.12,.026,0,.068,.06,.058,coal,7)
      birds.spar([.157,.021,0],[.237,.012,0],.024,coal,.001,5)
      birds.panel([-.088,.009,-.02],[-.088,.009,.02],[-.271,-.031,.068],[-.271,-.031,-.071],coal)
      const body=birds.count()
      for(const s of pair){
        birds.panel([.074,0,0],[.091,.089,s*.231],[-.124,.068,s*.237],[-.102,0,s*.013],coal)
        for(let j=0;j<5;j++)birds.panel([.092-j*.046,.089,s*.228],[.053-j*.045,.08,s*.227],[-.048-j*.041,0,s*(.49-.022*j)],[-.021-j*.038,0,s*(.493-.022*j)],coal)
      }
      positions.push({phase,a,b,d,start,body,end:birds.count()})
    }
    const flock=birds.build('昏鸦')
    flock.frustumCulled=false
    const pos=flock.geometry.attributes.position,rest=pos.array.slice()
    const autumn=batch()
    for(let i=0;i<97;i++)autumn.panel([0,0,0],[.029,.013,.041],[.091,.022,.036],[.036,.003,-.017],pick([brick,0xd18327,0x92591a,0xbc4d19]))
    const loose=autumn.build('落叶')
    loose.frustumCulled=false
    const p=loose.geometry.attributes.position,o=p.array.slice()
    const drops=line(96,()=>[rand(-8.24,-3.47),rand(),rand(-1.63,2.76),rand(.104,.231)])
    return t=>{
      for(const {start,end,x,y,z,phase} of turns){
        const a=.94*pow(max(0,cos(1.74*t+phase)),5),b=.42*pow(max(0,sin(t*2.26+phase)),7)
        for(let j=start;j<end;j++){
          const u=g0[j*3]-x,v=g0[j*3+1]-y,w=g0[j*3+2]-z
          const r=u*cos(b)-v*sin(b)
          glances.setXYZ(j,x+r*cos(a)-w*sin(a),y+v*cos(b)+u*sin(b),z+r*sin(a)+w*cos(a))
        }
      }
      glances.needsUpdate=true
      for(const {phase,a,b,d,start,body,end} of positions){
        const k=t*.236+.136*phase+.536,sw=sin(12.31*t+phase)*(.58+.42*cos(t*1.09+phase))
        const x=a+15*sin(k),z=d-9*cos(k),y=b+.681*cos(.691*t+phase)
        const heading=Math.atan2(9*sin(k),15*cos(k)),c=cos(heading),s=sin(heading)
        for(let j=start;j<end;j++){
          const u=rest[j*3],v=rest[j*3+1],w=rest[j*3+2]
          const r=j<body?w:cos(sw)*w
          pos.setXYZ(j,x+u*c-r*s,y+v+(j>=body?abs(w)*sin(sw):0),z+u*s+r*c)
        }
      }
      pos.needsUpdate=true
      for(let j=0;j<p.count;j++){
        const [a,b,c,d]=drops[floor(j/4)],r=(b+d*t)%1,k=sin(r*PI*6+b*49)
        const angle=25*r+b*17,w=o[j*3+2],u=o[3*j]
        const size=clamp(min(r*15,(1-r)*26))
        p.setXYZ(j,a+r*5.12+.46*k+size*(u*cos(angle)-w*sin(angle)),
          .031+(1-r)*5.486+.116*k*size+w*k*size,c+.48*sin(19*r)+size*(u*sin(angle)+w*cos(angle)))
      }
      p.needsUpdate=true
    }
  }
  stream();village()
  // Isolate the principal silhouette from changes to the back orchard.
  seed=1843703287
  const fork=autumnTree(-4.561,.654,8.076,true)
  const sky=dusk(fork)
  land.build('小桥流水 · 古道')
  fire.build('隔窗灯火',root,light)
  const horse=saddleHorse()
  const sash=banner.build('驿旗').geometry.attributes.position,warp=sash.array.slice()
  const flow=gleams.build('溪流').geometry.attributes.position,glint=flow.array.slice()
  function floorAt(x,z){
    if(abs(x)>58||abs(z)>40)return null
    if(abs(x-6.23)<5.24&&abs(z-center)<1.308)return span(x)
    if(abs(z-road(x))<1.861)return .045
    return 0
  }
  function update(t,dt,near){
    horse(t,near);sky(t);wind.value=t
    for(let j=0;j<sash.count;j++){
      const u=(j%10)/9,v=floor(j/10)/10
      sash.setXYZ(j,warp[3*j]+.126*u*sin(3.84*t+u*6),warp[3*j+1]+.053*v*u*cos(4.5*t-8*u),
        warp[3*j+2]+.231*u*sin(3.264*t-6.63*v-5.03*u))
    }
    sash.needsUpdate=true
    for(let j=0;j<flow.count;j++){
      const i=floor(j/4)*12,k=t*.517+i*.186
      const z=glint[i+2],v=(k%2)-1
      const gain=1-v*v
      flow.setXYZ(j,glint[i]+channel(z+v)-channel(z)+gain*(glint[3*j]-glint[i]),.076,glint[3*j+2]+v)
    }
    flow.needsUpdate=true
  }
  update(0,0,true)
  return {update,blocks,floor:floorAt}
}
