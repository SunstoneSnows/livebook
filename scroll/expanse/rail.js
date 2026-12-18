// 新桥 · A contemporary riverside promenade, seen across two passing trains.
window.ShanRail=function ShanRail(T,root){
  const steps=ShanRail.prepare(T,root)
  let job
  do{job=steps.next()}while(!job.done)
  return job.value
}
window.ShanRail.prepare=function*(T,root){
  'use strict'
  const {PI,min,max,sin,cos,pow,abs,sqrt,floor}=Math,tau=PI*2,pair=[-1,1]
  const mix=(a,b,k)=>a+(b-a)*k,clamp=x=>min(1,max(0,x)),V=(...a)=>new T.Vector3(...a)
  const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
  let seed=98983
  const rand=(a=0,b=1)=>mix(a,b,(seed=seed*48271%2147483647)/2147483647)
  const pick=items=>items[floor(rand(0,items.length))]
  const graphite=0x273840,iron=0x536367,steel=0x939f98,ivory=0xe1d7be,light=0xc4ba9e,
    jade=0x327577,glass=0x497882,brass=0xc7894c,wood=0x9d5e36,dark=0x101f26,grey=0x68807f,
    brick=0xbc4127,red=0xd34a28,white=0xe5e5d9,soil=0x564327,leaf=0x45704e
  const {batch,material}=ShanRail.meshKit(T,root),blocks=[]

  const left=-175,right=260,Z=12,level=11,track=2.486
  function viaduct(){
    const {box,panel,spar,point,grid,build}=batch()
    const piers=[-175,-145,-115,-85,-55,55,85,115,145,175,205,235,260]
    for(const x of piers){
      const anchor=abs(x)===55,w=anchor?5.4:3.65
      box(x,-4.23,Z,w+2.1,7.54,8.86,iron)
      box(x,-.95,Z,w+.67,1.55,8.35,steel)
      const pier=[[ -1,w*.55,3.57,.57],[.33,w*.515,3.51,.75],[5.4,w*.46,3.37,.96],[6.94,w*.5,4.144,.78],[7.54,w*.57,5.05,.7],[7.89,w*.57,5.05,.58]]
      grid(pier.length-1,12,(t,u,i)=>{
        const [y,r,d,gain]=pier[i]
        const flat=a=>Math.sign(a)*abs(a)**.47
        point([x+r*flat(cos(tau*u)),y,Z+d*flat(sin(tau*u))],light,gain)
      })
      for(const s of pair){
        box(x,3.02,Z+3.46*s,.145,5.16,.21,0xa2947b)
        box(x,7.964,Z+3.6*s,w-1,.37,1.631,iron)
      }
      box(x,7.83,Z,w+.09,.21,10.086,light)
    }
    for(let i=0;i<piers.length-1;i++){
      const a=piers[i],b=piers[i+1],x=(a+b)/2,length=b-a-.084,arch=a===-55
      box(x,9.16,Z,length,1.947,8.12,arch?0x7b3024:steel)
      box(x,10.089,Z,length+.062,.437,11.825,arch?brick:light)
      box(x,10.32,Z,length,.11,10.873,iron)
      for(const s of pair){
        const z=Z+5.699*s
        panel([a,8.191,Z+s*3.983],[b,8.191,Z+s*3.983],[b,10.007,z],[a,10.007,z],arch?brick:light,[.54,.54,.85,.85])
        box(x,10.397,z,length,.232,.39,arch?red:ivory)
        box(x,11.139,z,length,.069,.069,steel)
        box(x,10.79,z,length,.041,.041,iron)
        const n=arch?40:10
        for(let j=0;j<n;j++){
          const xx=mix(a,b,(j+.5)/n)
          box(xx,10.83,z,.074,.68,.074,steel)
          if(arch)box(xx,9.483,z-s*.59,.124,1.168,.16,0x8d2b19)
        }
      }
    }
    const cx=(left+right)/2,length=right-left
    for(const s of pair){
      const z=Z+s*track
      box(cx,10.521,z,length,.293,3.38,steel)
      for(let i=left;i<right;i+=.784)box(i,10.71,z,.26,.107,2.64,light)
      for(const sign of pair){
        box(cx,10.798,z+sign*.742,length,.073,.171,graphite)
        box(cx,10.904,z+sign*.742,length,.168,.059,iron)
        box(cx,10.983,z+sign*.742,length,.04,.085,0xb6b6a9)
      }
      // Suspended catenary, with individual droppers.
      for(let x=left;x<right;x+=29){
        const side=Z+s*4.82,y=17.591
        box(x,14.165,side,.198,7.795,.178,steel)
        box(x,10.877,side,.452,1,.36,light)
        spar([x,y-.442,side],[x,y-.442,z-s*.893],.056,steel)
        spar([x,y-1.593,side],[x,y-.46,z-s*.53],.039,iron)
        spar([x,17.139,z],[x,16.38,z],.043,iron)
        box(x+14.5,16.388,z,29,.029,.029,graphite)
        const wire=t=>[x+t*29,17.104-.534*sin(PI*t),z]
        for(let k=0;k<6;k++){
          const v=wire(k/6)
          spar(v,wire((k+1)/6),.016,iron,.016,4)
          if(k)spar(v,[v[0],16.39,z],.011,iron,.011,4)
        }
      }
    }
    // Twin inclined arch ribs. An ivory trim and sky-facing facets reveal
    // their different sections from the riverside and from above.
    const H=(x,s)=>[x,10.06+24*(1-(x/55)**2),Z+s*(6.26-1.535*(1-(x/55)**2))]
    for(const s of pair){
      const K=(x,y,z)=>{
        const a=H(x,s)
        return [x,a[1]+y,a[2]+z*s]
      }
      for(let i=0;i<60;i++){
        const x=i*110/60-55,b=(i+1)*110/60-55
        panel(K(x,.8,.551),K(b,.8,.551),K(b,-.8,.551),K(x,-.8,.551),brick,[1.33,1.33,.72,.72])
        panel(K(x,.8,-.54),K(b,.8,-.54),K(b,-.8,-.54),K(x,-.8,-.54),brick,.719)
        for(const j of pair){
          panel(K(x,.8*j,.56),K(b,.8*j,.56),K(b,.8*j,-.56),K(x,.8*j,-.56),j>0?red:0x783324)
          panel(K(x,.818*j,.562),K(b,.818*j,.562),K(b,.69*j,.562),K(x,.69*j,.562),j>0?0xed764b:0xd0492a)
        }
      }
      for(let i=-9;i<=9;i++){
        const x=i*5.39
        const tip=K(x,-.76,0)
        spar([x,10.09,Z+s*5.856],tip,.068,steel,.067,6)
        spar([x,10.045,Z+s*5.856],[x,11.006,Z+s*5.806],.137,red)
      }
    }
    for(let i=-4;i<=4;i++){
      const x=i*9.65,a=H(x,-1),b=H(x,1)
      box(x,a[1],Z,.787,.832,b[2]-a[2],brick)
      if(i<4)spar(H(x,i%2?1:-1),H(x+9.65,i%2?-1:1),.244,0xbf432b,.244,8)
    }
    build('跨江 · 日照双拱')
  }


  // Shared by both views of the window. Coordinates here use the middle
  // of the table, the same longitudinal reference as the travelling eye.
  function travellers(parent,mat,depth){
    const B=batch(),{grid,point,panel,box,oval,spar}=B
    const skin=0xffb682,rose=0xc86247,ink=0x30252c,hair=0x261d27,shine=0x543839
    const coat=0xe0522d,cuff=0xf59039,scarf=0xffcb62,trouser=0x243950
    const silk=0x8bb7a9,linen=0xffe2b0,earrings=[]
    function curve(P,r,col,n=7){
      for(let j=1;j<P.length;j++)spar(P[j-1],P[j],r,col,r,n)
    }
    function leg(x,z,d,cloth){
      for(const k of pair){
        const knee=[x+.397*d,1.685,z+.09*k],ankle=[x+.474*d,1.296,z+.103*k]
        spar([x,1.761,z+.075*k],knee,.111,cloth,.082,9)
        oval(...knee,.088,.085,.084,cloth,9)
        spar(knee,ankle,.084,cloth,.051,9)
        oval(ankle[0]+d*.056,1.272,ankle[2],.124,.061,.059,white,10)
        oval(ankle[0]+d*.057,1.229,ankle[2],.126,.024,.062,wood,10)
      }
    }
    leg(.537,1.181,-1,trouser)
    const folds=[
      [1.733,.533,.148,.166,.59],[1.878,.564,.155,.164,.74],
      [2.008,.522,.14,.163,.83],[2.151,.507,.151,.166,1],
      [2.21,.51,.113,.191,1.07],[2.261,.497,.089,.099,1.17],
      [2.277,.477,.078,.078,1.21]
    ]
    grid(folds.length-1,36,(s,t,i)=>{
      const [y,x,w,d,g]=folds[i],a=t*tau
      const f=1+.017*sin(a*11+y*6)+.011*cos(8*a-4*y)
      point([x+w*f*cos(a),y,1.188+d*f*sin(a)],cos(a)<-.89?linen:coat,g)
    })
    spar([.491,2.225,1.188],[.429,2.369,1.218],.071,skin,.058,12)
    for(let i=0;i<4;i++){
      const a=i*1.31
      oval(.473+.013*cos(a),2.235+i*.015,1.187+.013*sin(a),.119,.037,.123,i%2?scarf:cuff,16)
    }
    // Profile, from chin to crown. Forward and lateral axes rotate as
    // she looks past her own reflection towards the river.
    const H=(u,h,w)=>[.432-.837*u-.547*w,2.445+h,1.212+.547*u-.837*w]
    const head=[
      [-.129,.042,.085,.028],[-.12,.08,.096,.046],[-.099,.096,.102,.075],
      [-.069,.104,.107,.092],[-.037,.108,.11,.096],[-.006,.107,.111,.095],
      [.018,.101,.113,.097],[.036,.109,.115,.101],[.081,.106,.113,.101],
      [.123,.079,.082,.081],[.149,.024,.035,.05],[.152,0,0,0]
    ]
    function surface(i,a){
      const [y,u,r,w]=head[i],q=cos(a),j=sin(a)
      return H((q>0?u:r)*q,y,w*j)
    }
    grid(head.length-1,36,(s,t,i)=>{
      const a=t*tau
      point(surface(i,a),i===4&&cos(a)>.34&&cos(a)<.93?0xf89d71:skin,.66+.54*sin(s*2.04)+.12*cos(a))
    })
    for(const s of pair){
      const P=(x,y,z)=>H(x,y,z*s)
      oval(...P(-.006,-.021,.094),.019,.035,.017,skin,13)
      oval(...P(-.003,-.021,.106),.009,.019,.008,rose,10)
      curve([P(.075,.031,.072),P(.092,.037,.055),P(.107,.034,.029)],.0031,shine)
      curve([P(.074,.005,.071),P(.094,.001,.05),P(.103,.002,.021)],.0025,ink)
      curve([P(.075,.005,.071),P(.065,.008,.077)],.0017,hair)
      oval(...P(.095,.002,.046),.004,.0046,.003,ink,10)
      const pivot=B.count()
      oval(...P(-.002,-.041,.11),.008,.009,.009,brass)
      spar(P(-.002,-.041,.11),P(-.003,-.061,.114),.0019,brass)
      oval(...P(-.002,-.063,.114),.009,.011,.009,silk)
      earrings.push([pivot,B.count()])
      for(const [a,b] of [[-.001,-.036],[-.036,-.049]]){
        panel(P(.104,a,.012),P(.104,b,.012),P(b<-.04?.113:.128,b,0),P(a<-.029?.128:.104,a,0),skin)
      }
      curve([P(.108,-.066,0),P(.105,-.066,.011),P(.101,-.061,.024)],.0027,rose)
    }
    // Brushed-back hair, ear uncovered on the near side.
    grid(19,56,(t,u)=>{
      const a=u*tau,f=cos(a)
      const fringe=.067+.055*sin(a+.7)
      const b=mix(.001,f>0?1.1+.72*(1-f)**2+fringe*f:1.82-.921*f,t)
      point(H(-.018+.149*sin(b)*f,.018+.154*cos(b),.117*sin(a)*sin(b)),
        u<.29&&u>.127?0x39272d:hair,.65+.68*(1-t)+.115*cos(29*a))
    })
    oval(...H(-.129,.072,0),.088,.084,.088,hair,18)
    oval(...H(-.173,.11,0),.064,.062,.071,shine,16)
    for(let j=0;j<5;j++){
      const a=j*1.257
      oval(...H(-.131+.018*cos(a),.083+.018*sin(a),.076),.012,.011,.013,j%2?cuff:coat,10)
    }
    oval(...H(-.131,.083,.081),.009,.01,.009,scarf)
    for(let j=0;j<9;j++){
      const d=j*.004
      curve(line(14,t=>H(.117-d-.235*t,.083+d+(.064-d)*sin(t*PI),.048+.035*cos(3*t-1.66)+d*.59)),.0016,j%3?ink:shine)
    }
    for(const k of pair){
      curve([H(.043,.075,k*.098),H(.035,-.018,k*.098),H(.008,-.086,k*.089)],.004,ink)
      curve([H(.048,.077,k*.098),H(.037,.001,k*.094),H(.03,-.055,k*.101)],.002,shine)
    }
    // A resting chin and four curved fingertips. The other hand has
    // stopped turning the page. Neither arm reaches across the eye.
    function sleeve(a,b,c){
      spar(a,b,.081,coat,.068,12);oval(...a,.083,.08,.081,coat,12)
      oval(...b,.069,.064,.068,coat,12)
      spar(b,c,.067,coat,.044,12)
      const start=c.map((v,i)=>v*.81+b[i]*.19)
      spar(start,c,.049,cuff,.046,12)
      for(const t of [.834,.93])spar(c.map((v,i)=>v*t+b[i]*(1-t)),c.map((v,i)=>v*(t+.02)+b[i]*(.98-t)),.05,scarf,.05,12)
    }
    const elbow=[.229,2.028,1.068],wrist=[.313,2.26,1.166]
    sleeve([.513,2.179,1.026],elbow,wrist)
    spar(wrist,[.339,2.326,1.183],.033,skin,.031,10)
    oval(.338,2.316,1.175,.037,.054,.039,skin,14)
    for(let j=0;j<4;j++){
      const tip=[.338+j*.016,2.353+.026*sin(j*.8),1.19-j*.017]
      const mid=[.308+j*.016,2.344,1.18-j*.012]
      curve([[.32+j*.011,2.309,1.2-j*.015],mid,tip],.009,skin)
      oval(...tip,.009,.011,.009,skin,10)
    }
    sleeve([.542,2.176,1.331],[.312,2.018,1.353],[.138,2.001,1.208])
    oval(.091,1.995,1.191,.073,.024,.051,skin,12)
    for(let j=0;j<4;j++)oval(.046,1.99,1.15+j*.018,.057,.013,.01,skin)
    // Folded notebook with vermilion ribbon, a lidded tea flask and a
    // railway ticket tucked into the cover. All sit on the table itself.
    for(const k of pair){
      box(.027,1.965,1.058+.101*k,.301,.008,.205,0x1d6470)
      box(.027,1.972,1.058+.097*k,.288,.007,.19,linen)
      for(let j=0;j<8;j++)box(.126-.03*j,1.977,1.058+.094*k,.0016,.001,.14,0xad8b65)
    }
    box(-.013,1.978,1.059,.39,.004,.009,red)
    box(-.187,1.965,1.059,.015,.022,.012,red)
    function flask(x,y,z){
      const layers=[[0,.041,graphite],[.009,.047,jade],[.031,.048,0x3b9d91],[.176,.048,0x54a998],
        [.179,.047,brass],[.182,.046,brass],[.186,.046,graphite],[.203,.047,ivory],[.221,.045,white],[.224,.039,ivory],[.224,0,ivory]]
      grid(layers.length-1,32,(s,t,i)=>{
        const [h,r,c]=layers[i]
        point([x+r*sin(t*tau),y+h,z+r*cos(t*tau)],c,.69+.77*abs(cos(PI*t*2.6)))
      })
      for(let k=0;k<6;k++)oval(x+.009*cos(k*1.047),y+.108+.009*sin(k*1.047),z-.048,.006,.007,.003,white,7)
      oval(x,y+.108,z-.05,.006,.006,.003,scarf,7)
    }
    flask(-.122,1.96,1.324)
    box(-.171,1.971,.915,.126,.004,.085,0x76a9b6)
    box(-.17,1.974,.894,.089,.004,.008,white)
    // Across the aisle a reader leans over a book, a backpack on the
    // seat beside him. Leave enough open window for the oncoming train.
    leg(-.548,-1.154,1,trouser)
    spar([-.588,1.742,-1.154],[-.493,2.182,-1.157],.152,0x407985,.18,14)
    oval(-.493,2.165,-1.154,.135,.112,.211,0x407985,14)
    spar([-.5,2.17,-1.15],[-.423,2.344,-1.15],.061,skin)
    oval(-.374,2.371,-1.146,.103,.134,.097,skin,16)
    oval(-.408,2.441,-1.147,.129,.101,.112,hair,14)
    oval(-.463,2.384,-1.147,.075,.11,.099,hair,14)
    oval(-.272,2.354,-1.142,.023,.025,.019,skin)
    for(const k of pair){
      const a=[-.5,2.154,-1.152+.167*k],b=[-.348,2.017,-1.14+.195*k],c=[-.107,2.031,-1.149+.121*k]
      spar(a,b,.078,0x407985,.062,9);oval(...b,.063,.063,.063,0x407985)
      spar(b,c,.062,silk,.036,9);oval(...c,.044,.038,.046,skin)
      oval(-.408,2.359,-1.146+.096*k,.022,.034,.014,skin)
      oval(-.295,2.378,-1.146+.062*k,.004,.007,.009,hair)
      oval(-.277,2.37,-1.146+.065*k,.009,.029,.046,graphite)
      spar([-.278,2.383,-1.146+.101*k],[-.422,2.389,-1.146+.108*k],.004,graphite)
      panel([-.121,1.981,-1.146],[-.075,1.99,-1.146+.155*k],[.023,2.168,-1.146+.155*k],[-.048,2.158,-1.146],k>0?0xb54c26:linen)
    }
    oval(-.582,1.939,-.624,.178,.258,.199,0xb76b2f,14)
    box(-.431,1.903,-.618,.087,.162,.294,0xd19754)
    for(const s of pair)curve([[-.678,1.761,-.612+s*.125],[-.78,2.009,-.617+s*.13],[-.57,2.17,-.613+s*.092]],.022,graphite)
    flask(.173,1.96,-.922)
    const portrait=mat.clone()
    // The moving carriage, not the shared wall clock, drives the sway.
    // The earring has a longer swing than the head supporting it.
    const flex=new Float32Array(B.count())
    for(const [a,b] of earrings)flex.fill(1,a,b)
    // The warm light in the carriage fills the shadows on the near side
    // of a face. Vertex colour still receives the bridge's moving shadow.
    portrait.onBeforeCompile=shader=>{
      mat.onBeforeCompile(shader)
      shader.vertexShader='attribute float pendant;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        float breath=smoothstep(2.02,2.28,position.y);
        float along=trackMotion.x;
        transformed.y+=.0035*breath*sin(.198*along+position.z);
        transformed.x+=.0022*breath*sin(.637*along)+pendant*.16*max(0.,2.404-position.y)*sin(1.13*along);
      `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight += vec3(.24,.192,.143)*diffuseColor.rgb;\n#include <opaque_fragment>')
    }
    const m=B.build('临窗 · 出神与读书',parent,portrait)
    m.geometry.setAttribute('pendant',new T.BufferAttribute(flex,1))
    m.geometry.translate(ShanRail.windowX,0,0)
    m.customDepthMaterial=depth
    return m
  }

  // The third eastbound coach has twenty-four actual openings. One strip
  // makes the rounded inner lining, rubber seals and enamel outer rim.
  function* carriage(parent,mat,depth){
    const C=batch(),{grid,point,panel,box,oval,spar}=C
    const windowX=ShanRail.windowX,center=-24.55*2.5,step=(24.55-.344-3.336)/12
    const lining=0xe6d0ad,wool=0x205369,welt=0x659794,mohair=0x317789
    const glass=batch()
    for(const side of pair){
      for(let i=-6;i<6;i++){
        const x=windowX+i*step
        const layers=[
          [.871,.538,0,1.508,lining],[.801,.5,.143,1.492,0xf9e4c4],
          [.762,.451,.13,1.548,0xc9b89d],[.753,.447,.127,1.572,0x544031],
          [.739,.43,.118,1.59,graphite],[.731,.419,.113,1.621,dark],
          [.739,.428,.119,1.704,0x2e4447],[.778,.477,.13,1.735,dark],
          [.871,.504,0,1.74,0x142933]
        ]
        function rim(index,j){
          const [w,h,r,z]=layers[index]
          const angle=PI*.5*(floor(j/6)+(j%6)/5)
          const k=floor(j/6)%4
          return [x+(k===0||k===3?w-r:r-w)+r*cos(angle),2.583+(k<2?h-r:r-h)+r*sin(angle),side*z]
        }
        for(let k=0;k<layers.length-1;k++)for(let j=0;j<24;j++){
          panel(rim(k,j),rim(k,j+1),rim(k+1,j+1),rim(k+1,j),layers[k][4],
            [1.04,1.04,.78,.78])
        }
        glass.panel([x-.746,2.164,side*1.642],[x+.746,2.164,side*1.642],
          [x+.746,3.002,side*1.642],[x-.746,3.002,side*1.642],0x81cdd3,[.73,.88,1.29,1.17])
        // A lowered blind at a few windows. The central pair stay open.
        const drop=i===2||i===-4?.306:i===-1?.13:.049
        box(x,3.067-drop*.5,side*1.482,1.53,drop,.022,0xe3c697)
        box(x,3.067-drop,side*1.478,1.54,.029,.032,brass)
        box(x,3.054-drop,side*1.459,.107,.037,.03,0x856046)
      }
      for(const sign of pair)box(center+sign*11.252,2.26,side*1.548,1.668,2.21,.151,lining)
      box(center,1.615,side*1.562,21,.891,.121,lining)
      box(center,3.237,side*1.512,21,.275,.155,lining)
      box(center,2.074,side*1.47,21,.043,.194,0x8c5738)
      box(center,2.102,side*1.467,21,.019,.2,0xd69e65)
      box(center,1.347,side*1.461,21,.219,.125,0x766251)
      box(center,3.173,side*1.157,22,.071,.675,ivory)
      box(center,3.208,side*.835,22,.126,.054,0xb88657)
      box(center,3.279,side*.646,22,.123,.21,0xffd190,1.72)
      for(let i=-6;i<=6;i++){
        const x=center+i*step
        spar([x,3.17,side*.88],[x,3.401,side*.777],.031,steel,.03,8)
        box(x+.51,3.117,side*1.13,.207,.035,.05,graphite)
        for(const k of pair)oval(x+.51+k*.067,3.102,side*1.135,.031,.008,.025,0xffe2a6)
        if((i+side)%3===0){
          box(x+.486,3.332,side*1.123,.748,.24,.398,i%2?brick:jade)
          for(const k of pair)box(x+.486+k*.228,3.332,side*1.123,.039,.25,.419,0xa38157)
          box(x+.486,3.332,side*.912,.179,.04,.039,graphite)
        }
      }
      const end=center+side*11.55
      box(end,2.263,0,.093,2.431,3.16,lining)
      box(end-.072*side,2.178,0,.036,1.997,1.031,graphite)
      box(end-.099*side,2.178,0,.035,1.98,.976,steel)
      box(end-.118*side,2.469,0,.032,.82,.734,0x204047)
      box(end-.135*side,3.277,0,.043,.149,.506,0xde7026)
    }
    box(center,1.133,0,23.3,.14,3.11,0x314653)
    box(center,3.427,0,23.2,.087,2.97,ivory)
    for(const s of pair)box(center,1.209,.341*s,23,.008,.025,brass)
    // Upholstered seat backs taper above the shoulders, with linen covers
    // folded over the headrest. Facing pairs share a small wooden table.
    function seat(x,z,d,close){
      box(x-d*.019,1.412,z,.26,.402,.344,graphite)
      box(x,1.629,z,.509,.116,.499,wool)
      box(x+d*.176,1.69,z,.126,.036,.452,mohair)
      const back=(u,t,pad=0)=>{
        const a=t*tau
        const f=n=>Math.sign(n)*pow(abs(n),.487)
        const w=(.244-.042*u**5+pad)
        return [x+d*(-.203-.113*u+(.083+pad)*f(cos(a))),1.66+1.035*u,z+w*f(sin(a))]
      }
      grid(5,12,(u,t)=>point(back(u,t),t<.02||t>.98?mohair:wool,.72+.31*u))
      grid(2,12,(u,t)=>point(back(.828+.17*u,t,.009),u<.5?0xd5bc95:ivory))
      box(x-d*.316,2.693,z,.142,.019,.362,ivory)
      box(x-d*.21,2.337,z,.059,.187,.385,mohair)
      for(const k of pair){
        if(close){
          spar([x-.219*d,1.733,z+k*.232],[x-.328*d,2.506,z+k*.23],.009,welt)
          box(x-.216*d,2.565,z+.138*k,.036,.047,.029,brass)
        }
        box(x,1.872,z+k*.251,.466,.064,.039,graphite)
        box(x,1.909,z+k*.251,.469,.031,.044,0x8c755e)
      }
    }
    for(const side of pair)for(let n=-3;n<=3;n++){
      const x=windowX+3.105*n
      for(const d of pair)for(const z of [.658,1.19])seat(x-d*.537,z*side,d,!n)
      box(x,1.561,side*1.321,.129,.69,.087,iron)
      box(x,1.919,side*1.066,.551,.058,.831,0x92563b)
      box(x,1.951,side*1.067,.562,.019,.835,0xdfb579)
    }
    const coach=C.build('三号车 · 临江座',parent,mat)
    coach.customDepthMaterial=depth
    const pane=glass.build('双层窗 · 淡青玻璃',parent,new T.MeshBasicMaterial({
      vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.068,depthWrite:false
    }))
    pane.castShadow=pane.receiveShadow=false
    yield
    const people=travellers(parent,mat,depth)
    return {coach,pane,people}
  }

  // Build an entire consist in train-local coordinates, its leading tip at
  // x=0. The end cars use mirrored profiles, with narrower elliptical bows.
  function* train(direction){
    const B=batch(),{box,panel,grid,point,oval,spar}=B
    const stripe=direction>0?0xc92a1b:0x176c83
    const n=6,pitch=24.55,total=n*pitch,body=0xf2f2e9
    const profile=[
      [0,.026,1.411,1.464,1], [.056,.423,1.026,1.631,1], [.284,.801,.677,1.765,.92],
      [.612,1.024,.583,1.864,.84],[1.352,1.246,.483,2.011,.745],[2.299,1.452,.429,2.251,.688],
      [3.002,1.539,.404,2.562,.636],[4.211,1.609,.392,3.175,.591],[5.441,1.661,.39,3.687,.52],
      [6.56,1.673,.39,3.852,.49],[7.92,1.677,.39,3.905,.456],[8.797,1.677,.39,3.91,.457]
    ]
    const form=d=>{
      let i=1
      while(i<profile.length-1&&profile[i][0]<d)i++
      const a=profile[i-1],b=profile[i],r=clamp((d-a[0])/(b[0]-a[0]))
      return a.map((v,j)=>mix(v,b[j],r))
    }
    const bow=(s,d,k,pad=0)=>{
      const [x,w,b,h,f]=form(d)
      const r=w*pow(max(0,1-pow(abs(k),2/f)),f*.5)
      return [s===1?-x:-total+x,mix(b,h,.5+.5*k),r+pad]
    }
    const panelAt=(x,y,side,pad=.0)=>{
      const k=(y-2.15)/1.76
      return [x,y,side*(1.677*pow(max(0,1-abs(k)**4.4),.228)+pad)]
    }
    for(const s of pair)for(const side of pair){
      yield
      const shape=(d,k,pad=.0)=>{
        const p=bow(s,d,k,pad)
        p[2]*=side
        return p
      }
      grid(profile.length-1,32,(t,u,i)=>{
        const k=-cos(u*PI)
        point(shape(profile[i][0],k),k<-.699?0x475356:body,k<0?.93+.19*k:1.04)
      })
      // Swept windscreen and cheek stripes.
      grid(24,18,(t,u)=>{
        const v=pow(u,4.2)
        const d=mix(3.133+1.04*u**3,6.14+1.32*u**2,t)
        const a=pow(sin(t*PI),.492)
        const k=mix(1,.355-.124*a,v)
        const p=shape(d,k,.028*u)
        p[1]+=.031
        point(p,u<.072||u>.945||t<.056||t>.957?0x0e171d:0x203d49,.68+1.48*t+.62*k)
      })
      grid(22,3,(t,u)=>{
        const d=.33+8.467*t
        const k=mix(.593*sin(t*PI*.72),-.116,t)+u*.087*pow(t,.521)
        point(shape(d,k,.037),stripe,1-.36*u)
      })
      grid(19,1,(t,u)=>{
        const d=.563+8.234*t
        point(shape(d,-.563+.248*sin(t*PI*.644)+.051*u,.026),brass)
      })
      const head=shape(1.294,.124,.032)
      oval(head[0],head[1],head[2],.496,.126,.081,graphite,10)
      for(let j=0;j<2;j++){
        oval(head[0]+s*(j-.5)*.319,head[1],head[2]+side*.072,.138,.055,.024,s===1?0xfffaad:0xdf3123,10)
      }
      // The lower headlights wrap the shoulder instead of floating off it.
      grid(15,2,(t,u)=>{
        const k=.183+(u-.483)*.107*sin(PI*t)
        point(shape(.627+1.577*t,k,.028),0xffdf81)
      })
      const v=shape(.56,-.222,.037)
      oval(v[0],v[1],v[2],.226,.083,.086,graphite,8)
      // Side panels and window apertures follow the same camber as the shell.
      for(let car=0;car<n;car++){
        const start=-pitch*car-.172,end=-pitch*(car+1)+.172
        const A=car===0?-8.797:start,B=car===n-1?-total+8.797:end
        if(s===-1)continue
        const open=direction===1&&car===2
        function skin(a,b){
          grid(1,open?18:32,(t,u)=>{
            const k=-cos(mix(a,b,u))
            point(panelAt(mix(A,B,t),2.15+1.76*k,side),k<-.699?0x475356:body,k<0?.93+.19*k:1.04)
          })
        }
        if(open){
          skin(0,Math.acos((2.15-2.109)/1.76))
          skin(Math.acos((2.15-3.052)/1.76),PI)
        }else skin(0,PI)
        function band(lo,hi,c,d=.025,shade=[1,1,1,1],x0=A,x1=B){
          panel(panelAt(x0,lo,side,d),panelAt(x1,lo,side,d),panelAt(x1,hi,side,d),panelAt(x0,hi,side,d),c,shade)
        }
        band(.86,.989,0x839698)
        band(1.51,1.59,brass)
        band(1.599,1.988,body,.028)
        band(1.925,2.074,stripe,.045)
        if(!open)band(2.104,3.058,0x192f37,.072,[.47,.47,1.03,1.03])
        band(3.202,3.254,steel,.059)
        const space=abs(A-B),nWindows=car===0||car===n-1?8:12
        const step=(space-3.336)/nWindows
        if(!open)for(let i=0;i<nWindows;i++){
          const x=mix(A-1.668,B+1.668,(i+.5)/nWindows)
          const lit=(i+car*2)%7===2
          const color=lit?0xb29061:0x315366
          band(2.207,2.958,color,.102,[.54,.63,1.26,1.15],x+step*.414,x-step*.414)
          band(2.78,2.83,lit?0xffcc6a:0x6994a2,.121,[.81,.87,.59,.71],x+step*.398,x-step*.398)
          if(lit)oval(x+.136,2.366,side*1.795,.142,.175,.024,graphite,6)
        }
        for(const x of [A-.861,B+.861]){
          box(x,2.075,side*1.711,1.023,2.366,.036,0x677574)
          box(x,2.072,side*1.736,.95,2.308,.034,0xd1dbd3)
          box(x,2.544,side*1.765,.574,.726,.041,dark)
          box(x,1.324,side*1.765,.736,.033,.027,grey)
        }
        for(const x of [min(start-3.21,A-1.091),max(end+3.21,B+1.091)]){
          box(x,.485,0,2.98,.254,2.533,graphite)
          for(const u of pair)oval(x+.891*u,.397,side*.825,.389,.389,.133,dark,8)
        }
        if(side<0)continue
        box((A+B)*.5,3.92,0,abs(A-B)*.372,.186,1.837,steel)
        if(car!==n-1){
          const x=end-.172
          box(x,2.138,0,.38,3.248,3.016,dark)
          for(let k=0;k<3;k++)box(x-.13+.13*k,2.14,0,.062,3.356,3.147,graphite)
        }
      }
    }
    for(const i of [1,4]){
      const x=-pitch*i-4.1
      for(const s of pair){
        spar([x,3.938,s*.483],[x+1.61,4.556,s*.463],.05,graphite)
        spar([x+1.61,4.556,s*.463],[x-.293,5.343,s*.518],.045,graphite)
      }
      box(x-.28,5.342,0,.113,.082,1.914,graphite)
    }
    // Keep the train inside the two hillside portals, including its shadow.
    const mat=material.clone(),depth=new T.MeshDepthMaterial({side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
    const clip={value:new T.Vector2(0,direction)}
    mat.onBeforeCompile=depth.onBeforeCompile=shader=>{
      shader.uniforms.trackMotion=clip
      shader.vertexShader='uniform vec2 trackMotion;varying float railX;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrailX=trackMotion.x+trackMotion.y*position.x;')
      shader.fragmentShader='varying float railX;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(railX < -174.9 || railX > 259.9) discard;')
    }
    const mesh=B.build(direction>0?'东行 · 晨光':'西行 · 晚潮',root,mat)
    mesh.customDepthMaterial=depth
    mesh.position.set(0,level,Z+direction*track)
    if(direction<0)mesh.rotation.y=PI
    yield
    const cabin=direction>0?yield* carriage(mesh,mat,depth):null
    if(cabin)mesh.userData.access='train'
    return (t,ride)=>{
      const x=direction<0?right-(t*27.43+77)%(right-left+total+18):
        ride?.id==='train'?ride.m-ShanRail.windowX:ShanRail.front(t)
      mesh.position.x=x;clip.value.x=x
      if(cabin)cabin.pane.visible=x+ShanRail.windowX>left+12&&x+ShanRail.windowX<right-12
    }
  }


  function district(){
    const B=batch(),{point,grid,spar,box,panel,oval}=B
    function portal(s){
      const end=s===-1?left:right
      // The inland cutting has a deep liner. At the coast the arch
      // meets the shared terrain sooner. End the visible bore before
      // the rising grid behind it can show through the track bed.
      const recess=s<0?10:2.8
      const rib=(t,k=0,d=0)=>[end+s*d,10.4+(8.54+k)*sin(PI*t),Z+(6.61+k)*cos(PI*t)]
      grid(5,24,(u,v)=>point(rib(v,0,12*u),iron,.73-.61*u))
      grid(3,24,(u,v)=>point(rib(v,1.34*u),u<.5?steel:light,.72+.39*u))
      grid(1,24,(u,v)=>point(rib(v,1.34,.02+12*u),steel))
      grid(1,24,(u,v)=>point(u?[end+s*recess,10.3,Z]:rib(v,0,recess),dark,.37))
      box(end+s*5.5,1.18,Z,11.1,18.755,16.163,steel)
      for(const k of pair){
        box(end+s*6,13.003,Z+7.11*k,12,5.111,1.856,light)
        box(end+s*4.56,5.263,Z+9.14*k,10,10.153,2.855,light)
      }
      // The eastern portal is cut into ShanLand's continuous shoreline.
      // Only the inland entrance still has its own planted relief.
      const saved=seed
      if(s<0){
        const ridge=(t,v)=>{
          const a=t*tau,r=v*(1+.078*sin(3*a+.73)+.036*cos(7*a))
          const u=cos(a)*r,w=sin(a)*r
          const y=22.65-27.2*pow(v,2.37)+sin(v*PI)*(1.26*cos(4*a)+.59*sin(8*a))
          return [end+s*(19.8+u*18.25+v*v*6),y,Z+21*w-3*v]
        }
        const grass=[0xcbb36b,0xa6a562,0x99a05d,0x949b59]
        grid(19,64,(u,v)=>point(ridge(v,u),pick(grass),.93+.11*cos(32*u)+rand(-.05,.05)))
        for(let i=0;i<124;i++){
          const t=i/124,v=rand(.45,.93),p=ridge(t,v)
          const h=rand(.59,2.36)
          oval(...p,h*1.43,h,h*1.29,pick([0x73894a,0x93964b,0x8e9d64,0x5c7a52]),8)
        }
      }
      // A short stone apron follows the vault where the slope is cut.
      grid(6,32,(u,v)=>{
        const a=PI*v,r=1.36+u*4.12
        const p=rib(v,r,1.2+8*u)
        p[1]-=u*1.93*sin(a)
        point(p,u<.21?light:0xa2a27b,1-.17*u)
      })
      seed=saved
      // Preserve the previous stream consumed by the two portal plantings.
      for(let i=0;i<2*10*33+39*5;i++)rand()
    }
    portal(-1);portal(1)
    // Mixed-height glass and ceramic facades. Facets have independent
    // tonal values to suggest reflections of the sky and neighboring blocks.
    function tower(x,z,w,d,h,twist=0){
      const stages=Math.round(h/3.52),columns=24,c=pick([0x466b71,0x537a84,0x628185,0x36717e])
      const ring=(a,t,out=0)=>{
        const y=h*t,k=1-.091*t,angle=twist*(t-.5),shape=v=>Math.sign(v)*pow(abs(v),abs(twist)>.4?.74:.312)
        const u=(w*k*.5+out)*shape(cos(a)),v=(d*k*.5+out)*shape(sin(a))
        return [x+u*cos(angle)+v*sin(angle),y,z+v*cos(angle)-u*sin(angle)]
      }
      for(let i=0;i<columns;i++){
        const a=i*tau/columns,b=(i+1)*tau/columns
        for(let j=0;j<stages;j++){
          const t=j/stages,r=(j+.857)/stages,q=(j+1)/stages
          const k=.63+.36*t+.22*cos(a*2+t)+rand(0,.32)
          panel(ring(a,t),ring(b,t),ring(b,r),ring(a,r),rand()<.037?0xcb9963:c,[k*.74,k*.81,k*1.29,k*1.14])
          panel(ring(a,r,.05),ring(b,r,.05),ring(b,q,.05),ring(a,q,.05),steel)
          if(i%4===1||i%4===3||abs(twist)<.21)panel(ring(a,t,.15),ring(a+.061,t,.15),ring(a+.061,q,.15),ring(a,q,.15),ivory,.84)
        }
        panel(ring(a,1),ring(b,1),[x,h,z],[x,h,z],light,.87)
      }
      box(x,h+.935,z,w*.41,1.85,d*.48,steel)
      box(x,h+1.87,z,w*.432,.14,d*.49,ivory)
      if(h>40){
        spar([x,h+1.8,z],[x,h+8.56,z],.177,light,.072,8)
        for(const k of pair)box(x+1.66*k,h+2.341,z,.96,1.84,1.33,grey)
      }
      blocks.push([x-w*.52,x+w*.52,z-d*.52,z+d*.52])
    }
    for(const [x,z,w,d,h,a] of [
      [-56,-36,12,11,10,0],[-40,-38,13,12,15,-.2],[-24,-35,14,14,8,0],
      [2,-38,15,11,21,.05],[21,-36,13,13,39,.3],[37,-37,12,14,61,.76],[55,-36,14,12,29,-.13]
    ])tower(x,z,w,d,h,a)
    // Floating, upturned canopy of the reading pavilion, opening to the river.
    const x0=-12,z0=-19
    const shell=(u,v,h=0)=>[x0+14*u,5.339+2.774*u**4+.735*cos(4.12*u+v*.915)+.354*v*v+h,z0+8.67*v]
    grid(38,13,(s,t)=>point(shell(2*s-1,2*t-1),white))
    grid(24,5,(s,t)=>point(shell(2*s-1,2*t-1,-.377),wood,.71))
    for(const side of pair){
      grid(27,1,(s,t)=>point(shell(2*s-1,side,-.38*t),ivory))
      grid(14,1,(s,t)=>point(shell(side,2*s-1,-.38*t),white))
      for(let j=0;j<18;j++){
        const u=j/9-1,v=u+1/9
        const a=shell(u*.857,side*.779,-.19),b=shell(v*.857,side*.779,-.19)
        panel([a[0],.19,a[2]],[b[0],.19,b[2]],b,a,glass,[.64,.73,1.02,1.14])
        box(a[0],a[1]*.5,a[2],.096,a[1],.098,ivory)
        if(u<-.25||u>.26)box(a[0]+.341,a[1]*.49,a[2]+.281*side,.116,a[1]*.98,.476,wood)
      }
      for(let j=-9;j<9;j++){
        const a=shell(side*.857,j*.0866,-.166),b=shell(side*.857,(j+1)*.0866,-.166)
        panel([a[0],.16,a[2]],[b[0],.16,b[2]],b,a,0x48737b)
        box(a[0],a[1]*.5,a[2],.12,a[1],.144,steel)
      }
    }
    box(x0,.032,z0,26.13,.234,15.544,light)
    blocks.push([x0-12,x0+12,z0-6.924,z0+6.924])
    B.build('江岸 · 曲檐与楼群')
  }

  function* promenade(){
    const B=batch(),{box,spar,oval,point,grid,panel}=B
    const path=0xbeac8e
    box(0,-1.683,7.627,130,3.479,.728,grey)
    box(0,.039,3.381,129.83,.089,9.107,path)
    box(0,.043,-4.58,129.84,.093,6.711,0x959589)
    box(0,.049,-2.309,129.89,.098,3.381,0xb65537)
    for(let x=-64;x<64;x+=4){
      box(x,.103,-2.32,2.16,.009,.063,ivory)
      box(x,.084,3.67,.024,.008,8.039,steel)
    }
    box(0,.102,-.671,129.85,.017,.074,white)
    box(0,.122,7.573,129.956,.114,.722,ivory)
    for(let i=0;i<65;i++){
      const x=i*2-64
      if(abs(abs(x)-40)<.1)continue
      box(x,.62,7.524,.075,1.041,.116,graphite)
      if(i<64&&abs(abs(x+1)-40)>1.5)for(let k=0;k<3;k++)box(x+1,.364+.226*k,7.532,2,.028,.037,iron)
    }
    for(const [l,r] of [[-64,-42],[-38,38],[42,64]]){
      box((l+r)/2,1.124,7.532,r-l,.085,.113,wood)
      blocks.push([l,r,7.48,7.59])
    }
    for(const x of [-53,-33,-12,6,26,45,58]){
      for(const k of pair){
        box(x+k*.754,.258,5.04,.068,.347,.457,iron)
        box(x+k*.754,.509,4.811,.051,.766,.064,graphite)
      }
      for(let i=0;i<4;i++)box(x,.466,4.898+i*.111,2.13,.066,.098,wood)
      for(let i=0;i<3;i++)box(x,.599+i*.11,4.828,2.13,.092,.035,wood)
      blocks.push([x-1.066,x+1.066,4.77,5.302])
      const a=x+2.66
      spar([a,.08,5.135],[a,4.83,5.135],.081,graphite,.049,8)
      box(a,4.81,4.606,.146,.086,1.28,graphite)
      box(a,4.732,4.31,.139,.049,.623,0xffcf78)
      box(a,.342,5.135,.188,.534,.188,iron)
    }
    for(let i=0;i<3;i++){
      const x0=[-50,3,45][i]
      box(x0,.022,-18.73,7.6,.08,23.35,path)
    }
    box(0,.022,-26.653,128,.079,4.736,grey)
    const foliage=[0x73914b,0x5d803f,0xa4a145,0x486e49,0x527541,0xab7b2f]
    function tree(x,z,size,park){
      const h=3.85*size,c=pick(foliage)
      spar([x,.036,z],[x+.124,h,z],.138*size,0x63452a,.053*size,8)
      for(let j=0;j<7;j++){
        const a=j*2.43,r=size*(.516+sin(j*.56)),p=[x+cos(a)*r,h*(1+rand(-.12,.23)),z+sin(a)*r]
        spar([x+.063,h*.585,z],p,.082*size,0x574536,.026,5)
        oval(...p,rand(1.02,1.73)*size,rand(1.073,1.637)*size,rand(.98,1.54)*size,j%3?c:pick(foliage),7)
      }
      oval(x,h*1.376,z,1.58*size,1.276*size,1.55*size,c,8)
      for(let i=0;i<19;i++){
        const a=i*tau/19,r=rand(1.27,2.304)*size,k=rand(-.383,.681)
        const X=x+r*sin(a),Y=h+size*(k+rand(.01,.74)),W=z+r*cos(a)
        const shade=pick(foliage)
        for(let j=0;j<8;j++){
          const b=a+j*tau/8,k=rand(.23,.54)*size,g=rand(.826,1.38)
          B.panel([X,Y,W],[X+k*sin(b),Y+rand(-.03,.43),W+k*cos(b)],[X+1.2*k*sin(b+.36),Y+.024,W+1.2*k*cos(b+.36)],[X+.57*k*sin(b+.719),Y-.141,W+.57*k*cos(b+.719)],shade,[.62,g,.87,.614])
        }
      }
      if(!park){
        box(x,.163,z,1.83,.204,1.766,light)
        box(x,.274,z,1.618,.022,1.533,soil)
        for(let j=0;j<9;j++){
          const a=j*tau/9
          oval(x+.56*cos(a),.363,z+.51*sin(a),.254,.238,.273,pick(foliage),6)
        }
        blocks.push([x-.918,x+.918,z-.889,z+.889])
      }else blocks.push([x-.19,x+.19,z-.19,z+.19])
    }
    yield
    for(let x=-60;x<66;x+=10)tree(x,1.51,rand(.93,1.29),false)
    yield
    for(let j=0;j<27;j++){
      let x=rand(-62,63)
      if(abs(x+50)<4.7||abs(x-45)<4.7||x>-28&&x<8)continue
      tree(x,rand(-23,-9.45),rand(.97,1.69),true)
    }
    yield
    for(const x of [-58,-40,-33,13,25,38,56]){
      const z=-9.17
      box(x,.094,z,7.109,.283,1.81,light)
      box(x,.235,z,6.816,.036,1.51,soil)
      for(let i=0;i<21;i++){
        const p=x+rand(-3.043,3.043),q=z+rand(-.443,.442)
        oval(p,.398,q,.456,rand(.246,.546),.44,pick(foliage),6)
        if(i%2===0)oval(p,.827,q,.116,.078,.11,pick([red,0xf0be3a,0xe78952]),6)
      }
      blocks.push([x-3.551,x+3.551,z-.9,z+.9])
    }
    yield
    B.build('沿江 · 亲水步道')
  }



  // Two open ends in the old quay rail lead out under the girders. The
  // three walks share one level, with no invisible hop over the handrail.
  function deck(){
    const B=batch(),{box,spar,oval,grid,point}=B
    function stretch(x,z,L,across,caps){
      const at=(s,y,off=0)=>across?[x+s,y,z+off]:[x+off,y,z+s]
      const plank=(s,y,u,l,h,w,c)=>box(...at(s,y,u),across?l:w,h,across?w:l,c)
      const count=Math.ceil(L/.229)
      plank(L/2,-.148,0,L,.337,4.267,graphite)
      for(let j=0;j<count;j++)plank((j+.5)*L/count,.059,0,L/count-.008,.08,4.4,
        pick([0xc18550,0xbe8152,0xcc945c,0xc78e57,0xb97e49]))
      for(let side of pair){
        const off=2.108*side
        const lo=caps&&side<0?4.4:0,hi=L-lo,n=Math.round((hi-lo)/2)
        const reach=hi-lo
        for(let i=0;i<=n;i++){
          const s=mix(lo,hi,i/n)
          plank(s,.62,off,.068,1.12,.074,graphite)
          plank(s,.185,off,.13,.175,.128,iron)
          if(i%3===0){
            plank(s,-1.48,off*.83,.313,2.73,.313,iron)
            spar(at(s,-1.14,off*.83),at(s,-.28,off*.45),.086,steel)
          }
        }
        const a=at(lo,0,off),b=at(hi,0,off)
        blocks.push([a[0]-.035,b[0]+.035,a[2]-.035,b[2]+.035])
        for(let j=0;j<4;j++)plank(L/2,.31+.209*j,off,reach,.02,.029,iron)
        plank(L/2,1.098,off,reach,.083,.112,wood)
        plank(L/2,1.144,off,reach,.013,.108,0xe0ab67)
      }
    }
    stretch(-42.2,21.8+2.2,84.4,true,true)
    for(const x of [-40,40]){
      stretch(x,7.54,14.26,false,false)
      const s=Math.sign(x),end=x+2.108*s
      box(end,.62,24,.082,1.12,.07,graphite)
      box(end,1.098,23.951,.105,.084,4.32,wood)
      for(let j=0;j<4;j++)box(end,.31+j*.209,23.951,.021,.02,4.32,iron)
      blocks.push([end-.035,end+.035,21.8,26.11])
      // Life rings, alternating orange foam and reflective tapes.
      for(const z of [10.15,18.32]){
        grid(48,9,(t,u,i)=>{
          const r=.304+.074*cos(tau*u)
          point([x+s*(1.97+.074*sin(tau*u)),.735+r*cos(tau*t),z+r*sin(tau*t)],i%12<3?white:0xf04310)
        })
        for(const k of pair)spar([x+s*2.112,1.123,z+.234*k],[x+s*1.957,.94,z+.232*k],.016,steel)
      }
    }
    for(let i=-10;i<=10;i++){
      const x=i*5.35
      box(x,8.013,Z,.16,.34,7.98,0x9c3726)
      box(x,7.842,Z,.32,.068,8.08,red)
      if(i===10)break
      for(const k of pair){
        spar([x,7.962,Z+k*3.45],[x+5.35,7.962,Z],.099,brick,.099,4)
        for(let j=0;j<4;j++)oval(x,7.793,Z+k*(j+.45),.062,.053,.062,brass,5)
      }
    }
    for(let j=-1;j<=1;j++)box(0,8.104,Z+j*3.357,109,.191,.213,brick)
    B.build('枕水 · 桥下木栈道')
  }

  // A waiting family sees the train between two hangers. Local X is
  // forward, local Z across the shoulders. Elbows are placed independently
  // so a child's wave and an adult framing a picture have different poses.
  function family(){
    function figure(x,z,yaw,h,role){
      const B=batch(),{box,spar,oval}=B
      const small=role==='wave',coat=small?0xe34821:role==='photo'?0x1a7775:0xe29c31
      const hair=0x30252a,skin=0xf0af76,jeans=0x233650
      for(const k of pair){
        const ankle=[.102*k,.101,k*.125],knee=[.062*k+.043,.471,k*.096]
        spar([0,.895,.088*k],knee,.097,jeans,.08,9)
        oval(...knee,.083,.09,.078,jeans)
        spar(knee,ankle,.078,jeans,.055,8)
        oval(ankle[0]+.048,.074,ankle[2],.154,.067,.074,white,10)
        oval(ankle[0]+.049,.039,ankle[2],.156,.038,.077,0x91614c,10)
        box(ankle[0]+.059,.107,ankle[2],.023,.03,.148,red)
      }
      oval(0,.912,0,.146,.149,.186,jeans,10)
      spar([0,.875,0],[.011,1.342,0],.157,coat,.192,12)
      oval(.011,1.329,0,.159,.115,.216,coat,12)
      spar([.018,1.397,0],[.035,1.55,0],.061,skin)
      oval(.031,1.572,0,.119,.161,.112,skin,14)
      oval(-.003,1.639,0,.121,.127,.125,hair,14)
      oval(-.061,1.572,0,.076,.105,.11,hair,12)
      oval(.148,1.578,0,.026,.027,.022,skin)
      for(const k of pair){
        oval(.105,1.606,.078*k,.011,.012,.01,hair)
        oval(.008,1.553,.107*k,.024,.036,.019,skin)
        spar([-.116,1.387,.108*k],[.084,1.402,.126*k],.024,graphite)
        spar([.084,1.402,.126*k],[.133,1.133,.106*k],.025,graphite)
      }
      oval(-.171,1.147,0,.133,.221,.174,small?0xeaaa33:graphite,11)
      box(-.271,1.102,0,.066,.141,.235,small?0xf6c251:0xb6774a)
      box(-.31,1.156,0,.01,.012,.186,ivory)
      if(small){
        oval(.019,1.703,0,.15,.087,.136,0xf6b329,12)
        oval(.147,1.66,0,.122,.016,.118,0xe48523,12)
      }else if(role==='photo'){
        box(.255,1.612,0,.026,.095,.183,dark)
        box(.239,1.612,0,.009,.086,.173,glass)
        oval(.272,1.632,.061,.015,.019,.021,0x202533)
      }else{
        oval(-.133,1.558,.004,.101,.104,.088,hair,12)
        oval(-.176,1.606,0,.056,.052,.067,brick)
      }
      let raised
      for(const k of pair){
        const elbow=role==='photo'?[.195,1.272,.226*k]:small&&k>0?[.119,1.618,.307]:[-.01,1.061,.232*k]
        const hand=role==='photo'?[.254,1.583,.101*k]:small&&k>0?[.111,1.922,.297]:[.094,.822,.22*k]
        spar([.023,1.33,.17*k],elbow,.081,coat,.064,10)
        oval(...elbow,.066,.066,.066,coat,9)
        const arm=small&&k>0?batch():B
        arm.spar(elbow,hand,.06,coat,.033,8)
        arm.oval(...hand,.042,.065,.044,skin,9)
        if(arm!==B){
          raised=arm.build('朝列车挥手')
          raised.geometry.translate(-elbow[0],-elbow[1],-elbow[2])
          raised.position.set(...elbow)
        }
      }
      const body=B.build(small?'小小的送行人':role==='photo'?'给红桥留一张照片':'等船的人')
      if(raised)body.add(raised)
      body.position.set(x,.099,z);body.scale.setScalar(h);body.rotation.y=yaw
      blocks.push([x-.18,x+.18,z-.18,z+.18])
      return raised
    }
    const wave=figure(-35.12,22.47,1.44,.695,'wave')
    figure(-34.35,22.58,1.16,.97,'photo')
    figure(-38.65,16.48,-1.97,.93,'look')
    figure(15.7,25.65,-1.21,.95,'look')
    figure(18.01,25.64,-1.09,1,'photo')
    return t=>{wave.rotation.x=.12+.441*sin(5.46*t)*(.52+.48*cos(1.13*t))}
  }

  // Vary the depth of the view from the moving train. Near hangers slide
  // quickly, a ferry crosses in the middle distance and the roofs drift.
  function channel(){
    const C=batch(),{box,spar,grid,point,panel,oval}=C
    for(const [l,r] of quays){
      const m=(l+r)/2
      box(m,-2.45,127,r-l,5.21,31,iron)
      box(m,.297,126.5,r-l+.134,.373,31.949,light)
      for(let x=l+1;x<r-1;x+=3)box(x,-.434,110.54,.29,2.176,.308,steel)
    }
    // The view through a carriage window alternates between a jetty,
    // the pitched roofs of the port and wooded gaps towards the orchard.
    const ground=.484
    for(const [x,z,w,d,floors,wall,roof] of [
      [-43,125,11,7,2,0xc29a78,0x594d45],[-27,133,17,9,2,0xe1c79e,0x465555],
      [-10,125,10,8,4,0xa48c72],[3,133,10,8,6,0xd5c5a4],
      [23,127,18,8,2,0xc79269,0x754e38],[39,133,8,7,2,0xe6d4b3,0x415254],
      [52,125,11,7,1,0xd6c4a4,0x3b5558],[151,128,10,8,2,0xe1cda6,0x3b5154],
      [167,133,14,9,1,0xc08968,0x6e5141],[182,125,10,7,3,0xdbc9aa,0x44555b]
    ]){
      const h=floors*3.12+ground,L=x-w/2,R=x+w/2
      box(x,(h+ground)/2,z,w,h-ground,d,wall)
      box(x,ground+.29,z,w+.16,.59,d+.16,iron)
      blocks.push([L,R,z-d/2,z+d/2])
      for(const s of pair){
        const Z=z+s*(d/2+.037),bays=floor(w/2.51)
        for(let k=0;k<floors;k++){
          const y=ground+3.12*k
          for(let i=0;i<bays;i++){
            const X=x+w*((i+.5)/bays-.5),r=w/bays*.33
            const low=k===0&&i===floor(bays/2)?y:y+.93,top=y+2.59
            panel([X-r,low,Z],[X+r,low,Z],[X+r,top,Z],[X-r,top,Z],
              rand()<.07?0xe5b877:0x2c4849,[.74,.74,1.44,1.44])
            panel([X-.064,low,Z+.02*s],[X+.064,low,Z+.02*s],[X+.064,top,Z+.02*s],[X-.064,top,Z+.02*s],wall)
          }
          if(k===0||!roof)box(x,y+2.83,Z+.25*s,w+.17,.17,k?.61:1.25,k?light:0x53504a)
          for(const offset of [-.23,.23]){
            const X=x+s*(w/2+.031),a=z+d*offset
            panel([X,y+1,a-.68],[X,y+1,a+.68],[X,y+2.48,a+.68],[X,y+2.48,a-.68],0x32484a)
          }
        }
        if(roof){
          const top=h+d*.24,edge=Z+s*.59
          panel([L-.54,h,edge],[R+.54,h,edge],[R-.98,top,z],[L+.98,top,z],roof,[.71,.82,1.21,1.08])
          const X=x+s*(w/2+.54)
          panel([X,h,z-d/2-.63],[X,h,z+d/2+.63],[X-1.52*s,top,z],[X-1.52*s,top,z],roof,.85)
          box(x,h-.11,edge,w+1.08,.24,.143,graphite)
        }
      }
      if(roof)box(x,h+d*.24,z,w-1.76,.16,.23,graphite)
      else{
        box(x,h+.11,z,w+.6,.24,d+.6,light)
        box(x-w*.19,h+1.17,z+.55,w*.48,2.1,d*.62,steel)
        box(x-w*.19,h+2.26,z+.55,w*.53,.19,d*.66,iron)
        box(x+w*.29,h*.5,z-d*.5,.64,h,.95,0x99674b)
      }
    }
    // Keep the three paths up from the ferries open. Taller trees on
    // the back of the quay carry the hillside down between the roofs.
    for(const [a,b,Z] of [
      [-51,-36,116],[-22,13,116],[30,63,116],[144,161,116],[175,191,116],
      [-51,-38,137],[-24,-6,140],[7,32,140],[46,63,137],[144,156,138],[178,191,137]
    ]){
      const back=Z>120
      for(let x=a;x<=b;x+=rand(3.3,5.7)){
        const z=Z+rand(-1.42,1.42),h=rand(3.2,5.6)*(back?1.41:1)
        const color=pick([0x466841,0x3b604b,0x65804b,0x79804b,0x8a6c37])
        spar([x,ground,z],[x+.12,h,z],.18,wood,.079,4)
        blocks.push([x-.18,x+.18,z-.18,z+.18])
        for(let i=0;i<3;i++){
          const a=i*2.4+x,X=x+h*.26*cos(a),Y=h*(.86+.128*i),D=z+h*.26*sin(a)
          grid(4,5,(u,v)=>{
            const t=v*tau+a,r=h*pow(sin(PI*u),.62)*(.46+.081*sin(3*t+i)+.068*cos(2*t+x))
            point([X+r*cos(t),Y+h*(u-.5)*.67+.17*r*sin(t*2),D+r*sin(t)],
              color,.45+.69*u+.125*sin(t+x))
          })
        }
      }
    }
    for(const x of jetties){
      box(x,-1.139,104,16,3,14,grey)
      box(x,.34,103.85,16.47,.34,14.38,ivory)
      for(const s of pair){
        const y=x+6.8*s
        for(const t of pair)spar([y,.4,104+3.84*t],[y,3.36,104+3.84*t],.133,red)
        panel([x,4.48,98.8],[x,4.48,109.2],[x+s*7.55,3.14,109.2],[x+s*7.55,3.14,98.8],red)
      }
    }
    C.build('对岸 · 轮渡码头')

    function ferry(x0,z,v){
      const B=batch(),{box,spar,panel,grid,point,oval}=B
      const hull=v<0?0x137879:0xbc4e2f
      function section(t,k){
        const a=t*tau,f=v=>Math.sign(v)*pow(abs(v),.519)
        return [(12.53+1.181*k)*f(cos(a)),k*2.339-2.13,(3.481+.45*k)*f(sin(a))]
      }
      grid(5,52,(s,t,i)=>point(section(t,s),i<2?0xc64928:hull))
      grid(1,52,(s,t)=>point(s?section(t,1):[0,.209,0],light))
      box(0,1.451,0,20,2.56,5.96,white)
      box(0,2.821,0,22,.243,6.84,hull)
      box(3.164,3.94,0,10.92,2.221,5.575,ivory)
      box(3.487,5.117,0,11.86,.181,5.896,white)
      box(-1.535,5.93,0,1.5,1.924,1.443,red)
      box(-1.535,6.837,0,1.552,.473,1.511,graphite)
      box(8.641,4.164,0,.173,1.019,5.596,glass)
      for(const s of pair){
        for(let i=0;i<13;i++){
          box(-8.87+i*1.481,1.71,s*2.97,1.307,1.257,.139,0x144052)
          box(-8.87+i*1.481,2.207,s*3.044,1.307,.27,.08,0x457780)
          if(i%2===0)oval(-8.87+i*1.481,-.15,s*3.923,.42,.517,.113,graphite,9)
        }
        box(.054,.547,s*3.02,20.143,.22,.147,red)
        box(3.19,4.158,s*2.8,10.757,1.027,.163,0x184056)
        box(0,3.759,s*3.261,21.622,.073,.064,steel)
        for(let i=0;i<9;i++){
          box(-1.897+i*1.294,4.143,s*2.877,.092,1.09,.063,ivory)
          box(-10.546+i*2.633,3.288,s*3.254,.065,1,.057,white)
        }
        box(-6.23,3.252,s*1.839,7.057,.733,.869,0xed8124)
        for(let j=0;j<4;j++)box(-8.83+j*1.731,3.267,s*1.839,.174,.788,.93,white)
        panel([10.382,-1.632,3.263*s],[-8.97,-1.626,4.366*s],[-23.23,-1.676,7.353*s],[-11.133,-1.645,5.11*s],0xffecc3)
        for(let j=0;j<29;j++)oval(rand(-17,8),-1.671,s*rand(3.82,4.391),rand(.21,1.01),.056,.117,white,5)
      }
      spar([5.23,5.15,0],[5.231,8.49,0],.095,graphite,.048)
      panel([5.222,8.454,0],[5.222,7.763,0],[3.521,7.622,.1],[3.481,8.341,.1],red)
      const boat=B.build('江心 · 通勤轮渡')
      if(v<0)boat.rotation.y=PI
      boat.position.z=z
      return t=>{
        boat.position.x=((x0+v*t+310)%642+642)%642-310
        boat.position.y=.064*sin(x0+t*1.51)
      }
    }
    const a=ferry(-23,81,-1.27),b=ferry(74,66,1.49)
    return t=>{a(t);b(t)}
  }

  // River path figures share one dynamic buffer. Limb spans are rotated
  // around the shoulder, hip and crank in the sagittal plane.
  function riverLife(){
    const B=batch(),{point,grid,box,spar,oval,count}=B
    const cast=[],trousers=0x414855,hair=0x342422
    function walker(x0,z,speed,bike=false){
      const size=rand(.915,1.05),tone=pick([0xbd8760,0xe4aa7b,0xd9a172])
      const jacket=pick([0xdf712d,0x2e545d,0x36817a,0x9c3731,0xc89039,0x5f7397,0xebc591])
      const regions=[]
      let last=count()
      function part(f){
        regions.push({start:last,end:count(),f});last=count()
      }
      if(bike){
        for(const k of pair){
          const x=k*.52
          grid(24,6,(s,t)=>{
            const r=.322+.026*cos(t*tau)
            point([x+r*sin(tau*s),.35+r*cos(tau*s),.026*sin(tau*t)],graphite)
          })
          for(let i=0;i<7;i++)spar([x,.35,0],[x+.312*cos(i*tau/7),.35+.312*sin(i*tau/7),0],.005,steel,.005,3)
          spar([x,.35,0],[.028,.294,0],.022,brass)
          spar([x,.35,0],[-.124,.819,0],.021,brass)
        }
        spar([-.141,.929,0],[.028,.293,0],.024,iron)
        spar([.516,.35,0],[.354,1.096,0],.022,brass)
        spar([.343,1.081,-.24],[.343,1.081,.24],.021,graphite)
        box(-.136,.91,0,.234,.037,.122,graphite)
      }
      part(null)
      const hip=bike?-.124:0,hy=bike?.977:.927,shoulder=bike?.024:0,front=bike?.105:.028
      spar([hip,hy-.031,0],[shoulder,hy+.434,0],.137,jacket,.163,9)
      oval(shoulder,hy+.4,0,.131,.122,.201,jacket,9)
      oval(hip,hy-.015,0,.139,.111,.154,trousers,8)
      spar([shoulder,hy+.421,0],[front,hy+.59,0],.064,tone)
      oval(front,hy+.615,0,.102,.14,.098,tone,9)
      oval(front-.027,hy+.683,0,.113,.109,.108,hair,9)
      if(bike){
        oval(front,hy+.748,0,.152,.088,.113,red,9)
        box(front+.105,hy+.702,0,.159,.017,.148,white)
      }else if(rand()<.57){
        oval(-.137,hy+.291,0,.104,.193,.159,graphite,9)
        for(const k of pair)spar([-.093,hy+.47,k*.124],[.088,hy+.331,k*.104],.023,graphite)
      }
      part(null)
      for(const k of pair){
        const armZ=k*.173
        const hand=bike?[.343,1.096,armZ]:[.108,.791,armZ]
        const elbow=bike?[.123,1.173,armZ]:[-.038,1.056,armZ]
        spar([shoulder,hy+.417,armZ],elbow,.064,jacket,.053,7)
        spar(elbow,hand,.051,tone,.035,7)
        oval(...hand,.047,.057,.037,tone,6)
        part(bike?null:t=>[0,hy+.41,-k*.348*sin(t)])
        const legZ=k*.089
        const knee=bike?[.203,.696,legZ]:[0,.494,legZ]
        const foot=bike?[.024,.306,legZ]:[0,.087,legZ]
        spar([hip,hy,legZ],knee,.084,trousers,.07,7)
        oval(...knee,.071,.072,.071,trousers,6)
        const flex=t=>k*.104*sin(t)
        part(t=>[hip,hy,bike?flex(t):k*.439*sin(t)])
        spar(knee,foot,.068,trousers,.046,7)
        oval(foot[0]+.055,foot[1]-.024,legZ,.123,.054,.061,graphite,8)
        part(t=>{
          if(bike){
            const a=flex(t),dx=(knee[0]-hip)*(cos(a)-1)-(knee[1]-hy)*sin(a)
            const dy=(knee[0]-hip)*sin(a)+(knee[1]-hy)*(cos(a)-1)
            return [knee[0],knee[1],k*.316*cos(t),dx,dy]
          }
          const a=k*.439*sin(t),f=.734*max(0,-k*cos(t))
          return [knee[0],knee[1],a-f,.433*sin(a),.433*(1-cos(a))]
        })
      }
      cast.push({x0,z,speed,bike,size,regions})
    }
    for(const [x,z,v] of [[-48,3.492,1.27],[-18,2.911,1.24],[-17.32,3.51,1.24],[6,4.12,-1.287],[16,3.9,-1.224],[44,3.421,1.19],[55,3.659,1.26],[-26,-5.406,1.22],[-34,-6.36,-1.144],[12,-6.64,-1.29],[32,-5.521,1.285]])walker(x,z,v)
    for(const [x,z,v] of [[-51,-1.42,4.743],[24,-1.38,4.332],[-16,-3.218,-4.114],[50,-3.103,-4.22]])walker(x,z,v,true)
    const mesh=B.build('行人与自行车')
    mesh.frustumCulled=false
    const {position,normal}=mesh.geometry.attributes,base=position.array.slice(),rest=normal.array.slice()
    position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
    let stamp=-1
    return (t,near)=>{
      if(!near&&t>=stamp&&t-stamp<.11)return
      stamp=t
      for(const item of cast){
        const {x0,z,speed,bike,size,regions}=item
        const x=((x0+t*speed+64)%128+128)%128-64,dir=Math.sign(speed)
        const phase=t*(bike?5.493:abs(speed)*4.491)+x0
        const y=(bike?.092:.081-.036*sin(phase)**2)
        for(const {start,end,f} of regions){
          const [px,py,a,dx=0,dy=0]=f?f(phase):[0,0,0]
          const c=cos(a),s=sin(a)
          for(let i=start;i<end;i++){
            const j=i*3
            const bx=base[j]-px,by=base[j+1]-py
            position.setXYZ(i,x+dir*size*(px+bx*c-by*s+dx),y+size*(py+bx*s+by*c+dy),z+dir*size*base[j+2])
            normal.setXYZ(i,dir*(rest[j]*c-rest[j+1]*s),rest[j]*s+rest[j+1]*c,dir*rest[j+2])
          }
        }
      }
      position.needsUpdate=normal.needsUpdate=true
    }
  }
  // Keep the order of the random stream, but allow the camera to move
  // between sections while this stretch is still beyond the frame.
  viaduct();yield
  district();yield
  yield* promenade();yield
  const east=yield* train(1);yield
  const west=yield* train(-1);yield
  const life=riverLife();yield
  deck();yield
  const quays=[[-53,65],[142,193]],jetties=[-29,21,168]
  const shore=family();yield
  const ferries=channel()
  function update(t,dt,near,camera,hush,ride){
    east(t,ride);west(t);life(t,near);shore(t);ferries(t)
  }
  function floorAt(x,z){
    if(z>=96.66&&z<=111.04&&jetties.some(p=>abs(x-p)<8.21))return .51
    if(z>=110.54&&z<=142.44&&quays.some(([a,b])=>x>=a&&x<=b))return .484
    if(z>=7.54&&z<=26.2&&abs(x)<=42.2&&(abs(x)>=37.8||z>=21.8))return .099
    if(abs(x)>65||z>8||z< -45)return null
    if(z>=-7.93)return .099
    if(x>-25&&x<1&&z>-26.8&&z<-11.24)return .149
    if(z<-24.4&&z>-29.04)return .064
    return abs(x+50)<3.81||abs(x-3)<3.81||abs(x-45)<3.81?.063:0
  }
  update(0,0,true)
  return {blocks,update,floor:floorAt}
}

// m is the observer's abscissa along the bridge, not the train's nose.
// Keep this in pane state so that two folds can ride at different times.
ShanRail.ride={
  zone:'新桥',start:-47,end:129,speed:7.9,offset:[0,2.48,.59],
  platform(m){return {x:ShanPlaces.scroll.bridge+m,y:12.7,z:14.486}}
}
ShanRail.windowX=-24.55*2.5+(24.55-.344-3.336)/24
ShanRail.front=t=>-175+(t*32.31+188)%(435+24.55*6+18)
ShanRail.board=t=>{
  const m=ShanRail.front(t)+ShanRail.windowX
  return {m:m>=-135&&m<114?m:ShanRail.ride.start}
}

// Follow the actual eye (including the reach of a close-up lens) through
// the open space in the shell. In reverse the same arc clears the parapet.
ShanRail.transfer=function(a,from,to,t,ride,frame,entering){
  const {max,min,sin,cos,atan2,hypot}=Math
  const blend=(x,y,k)=>x+(y-x)*k
  const smooth=(l,h,x)=>{
    const k=max(0,min(1,(x-l)/(h-l)))
    return k*k*(3-2*k)
  }
  const q=entering?t:1-t,seat=entering?to:from,outer=entering?from:to
  const end=frame(seat),local=outer.span<210&&hypot(end.eyeX-outer.x,end.eyeZ-outer.z)<190
  const first=local?0:.51
  if(q<first)return
  const origin=local?outer:a,start=frame(origin)
  const f=smooth(first,.764,q),close=smooth(.715,1,q)
  // First slip out from beneath the deck when the visitor stood below it.
  const low=start.eyeY<9.7&&local
  const along=low?smooth(.29,.77,q):f
  const entry=low?smooth(0,.38,q):f
  const height=low?smooth(.36,.74,q):f
  const y=blend(start.eyeY,end.eyeY,height)
  const z=blend(blend(start.eyeZ,21.4,entry),end.eyeZ,close)
  // A click can catch the window directly behind a hanger, the foot of
  // the arch or a catenary mast. Step sideways outside the coach, then
  // centre the eye before crossing the glass, also on a reverse flight.
  const m=ride.m,post=-175+29*Math.round((m+175)/29)
  let lane=m
  function clear(center,r){
    if(Math.abs(lane-center)<r)lane=center+(lane<center?-r:r)
  }
  clear(post,.315)
  if(Math.abs(m)<54){
    if(Math.abs(m)>49)clear(Math.sign(m)*51.53,1.28)
    const i=Math.round(m/5.39)
    if(Math.abs(i)<=9)clear(i*5.39,.26)
  }
  const bypass=smooth(.66,.82,q)*(1-smooth(16.68,16.32,z))
  const x=blend(start.eyeX,end.eyeX,along)+(lane-m)*bypass
  const angle=blend(origin.yaw,origin.yaw+atan2(-sin(origin.yaw),cos(origin.yaw)),along)
  const face=smooth(.765,.989,q)
  a.yaw=angle+atan2(sin(seat.yaw-angle),cos(seat.yaw-angle))*face
  a.pitch=blend(blend(origin.pitch,.07,f),seat.pitch,face)
  const {reach}=frame(a)
  a.x=x-reach*sin(a.yaw);a.z=z-reach*cos(a.yaw)
  a.onDeck=1;a.deckY=y;a.lift=0
}

// Both districts share the same pen, vertex colours and local metric units.
window.ShanRail.meshKit=function(T,root){
  const {PI,abs,sin,cos,max}=Math,tau=PI*2,V=(...a)=>new T.Vector3(...a)
  const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  const colors=new Map()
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
    function build(name,parent=root,mat=material){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
      geo.setIndex(tri);geo.computeVertexNormals()
      const m=new T.Mesh(geo,mat)
      m.receiveShadow=m.castShadow=true;m.name=name;parent.add(m)
      return m
    }
    return {point,grid,panel,box,spar,oval,build,count:()=>vertices.length/3}
  }

  return {batch,material}
}
