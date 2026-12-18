// A handspan is the width currently visible, not a dynasty or a list of
// stops. All landmarks keep their physical coordinates, including on return.
window.ShanUnroll=(()=>{
  'use strict'
  const {abs,min,max,exp,log}=Math
  const {eras,lookup,scroll}=ShanPlaces
  const bound=(x,l,h)=>min(h,max(l,x))
  const mix=(a,b,k)=>a+(b-a)*k
  function ease(x){x=bound(x,0,1);return x*x*(3-2*x)}
  // Count independent settings, never the number of labels, texts or hands.
  // Keep the same lens in the old pass as the city recedes to the east.
  function layout(sites){
    return eras.map(([x],i)=>{
      const seen=[]
      for(const s of sites)if(ShanTime.period(s)===i&&seen.every(o=>ShanTime.apart(o,s)))seen.push(s)
      const start=i===8?scroll.modernStart:i?(x+eras[i-1][0])/2:x
      return {x,start,count:seen.length,width:235/(1+.118*max(0,seen.length-1))}
    })
  }
  const lengths=layout(Object.values(lookup))
  // Framing is a continuous curve. The ordinate is the centre of the visible
  // landscape, NOT a bank or a road connecting the places. Vertical drag is
  // an independent deviation, retained while passing through other periods.
  const valley=[
    [-1680,25],[-1455,15],[-1250,14],[-1080,7],[-958,64],[-868,-51],
    [-735,-58],[-618,62],[-465,-43],[-385,6],[-232,34],[-116,-44],
    [-54,27],[15,3],[66,23],[174,82],[243,33],[303,77],[403,30],
    [488,36],[587,27],[700,76],[801,16],[946,62],[1074,37],[1170,7],
    // One sweep from the Ming painted boat through the Qing market
    // (1336, 8). Ease out beyond the railway rather than braking at the bridge.
    [1285,69],[1408,-94],
    [1490,-57],[1548,-68],[scroll.bridge-164,-55],[scroll.street,-44],[scroll.bridge-69,-12],[scroll.bridge-10,32],
    [scroll.bridge+50,39],[scroll.sky+36,-60],[1982,-28],[scroll.bay,43]
  ]
  function depth(x){
    const j=valley.findIndex(q=>q[0]>x)
    if(j<0)return valley.at(-1)[1]
    if(!j)return valley[0][1]
    const [u,v]=valley[j-1],[a,b]=valley[j]
    return mix(v,b,ease((x-u)/(a-u)))
  }
  function width(x,aspect,list=lengths){
    let w=list[0].width
    for(let i=1;i<list.length;i++){
      const a=list[i-1],b=list[i]
      const t=ease((x-b.start)/min(250,(b.x-a.x)*.81)+.5)
      if(!t)break
      w=mix(w,b.width,t)
    }
    // Keep the large shapes on a phone and the human scale on a projector.
    return max(65*aspect,104,w*bound((aspect/1.75)**.36,.59,1.26))
  }
  function view(x,aspect,offset=0){
    const span=width(x,aspect)/aspect
    return {x,z:bound(depth(x)+offset,-300,490),span,pitch:0,yaw:0,seat:0,ribbon:1}
  }
  // The first pull opens the local passage under the visitor's hand. There
  // is no animation on release, snap, autoplay, or route to complete.
  function begin(a,aspect,u){
    const breadth=a.span*aspect
    if(a.ribbon)return {open:true,offset:a.z-depth(a.x)}
    const far=breadth>810||a.span>810
    if(!far&&(breadth<204||a.span<143||abs(a.yaw)>.34))return null
    const anchor=far?bound(a.x+(u-.5)*min(scroll.width-150,breadth)*.96,-1550,scroll.end-50):a.x
    return {start:{...a},distance:0,signed:0,offset:far?0:a.z-depth(a.x),anchor,limit:far?.59:.7}
  }
  function slide(a,m,dx,dy,aspect){
    if(!m.open){
      const use=min(abs(dx),m.limit-m.distance)
      m.distance+=use;m.signed+=Math.sign(dx)*use
      const start=m.start,t=m.distance/m.limit,k=ease(t)
      // Integrate the falling pan speed. Multiplying total displacement by
      // the current zoom makes the ground run backwards during a long pull.
      const slow=width(m.anchor,aspect),fast=min(830,start.span*aspect)
      const gain=slow+(fast-slow)*(1-t+t*t/3)
      const x=bound(mix(start.x,m.anchor,k)+m.signed*gain,-1620,scroll.end+40)
      m.offset+=dy*min(318,start.span)
      const to=view(x,aspect,m.offset)
      a.x=x;a.z=mix(start.z,to.z,k)
      a.span=exp(mix(log(start.span),log(to.span),k))
      a.yaw=start.yaw*(1-k);a.pitch=start.pitch*(1-k)
      if(t<1)return
      dx-=Math.sign(dx)*use;dy=0
      m.open=true
    }
    // Midpoint integration makes fast wheel events and slow finger drags
    // agree, in both directions, even through changes in magnification.
    const steps=max(1,Math.ceil(abs(dx)*40)),d=dx/steps
    let x=a.x
    for(let j=0;j<steps;j++){
      const half=x+.5*d*width(x,aspect)
      x=bound(x+d*width(half,aspect),-1620,scroll.end+40)
    }
    const to=view(x,aspect,m.offset+dy*a.span*1.52)
    m.offset=to.z-depth(x)
    Object.assign(a,to)
  }
  return {begin,slide,view,depth,width,lengths,layout}
})()
