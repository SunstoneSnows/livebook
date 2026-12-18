// A street in Xu Yang's painting. An interpretation of the two streams of
// people, the blue coats, small caps, queues and shoulder loads in the image.
// No biographies or trades are inferred for individual painted figures.
window.ShanGusuPeople=function(T,root,land,road){
  'use strict'
  if(!window.cityActor)return ()=>{}
  const {PI,sin,cos,atan2,acos,sqrt,max,min,abs,hypot,floor}=Math,tau=PI*2
  const clamp=(v,l=0,r=1)=>max(l,min(r,v))
  const smooth=v=>(v=clamp(v),v*v*(3-2*v))
  const mod=(t,m)=>t-floor(t/m)*m
  const folk=[],bones=[],inverses=[]
  const xyz=[],rgb=[],ids=[],weight=[],indices=[]
  const ink=0x211d24,coal=0x282434,rust=0x983420,crimson=0xba362c
  const tones=new Map()
  function tone(c){
    if(!tones.has(c))tones.set(c,new T.Color(c))
    return tones.get(c)
  }
  // Additional garments and hair follow the same skeleton as the body.
  // Stations are either sewn to one joint or shared between two joints.
  function costume(q){
    const {actor:a,palette:cloth,dark,hat,porter,stout}=q
    const offset=bones.length,material=a.mesh.geometry,src=material.attributes
    const {position:p,skinIndex:joint,color}=src,skin=src.skinWeight
    const first=q.first=xyz.length/3,remap=new Int32Array(p.count)
    const rig=a.mesh.skeleton
    bones.push(...rig.bones);inverses.push(...rig.boneInverses)
    // Separate the curved bamboo from the two loads. Bind around the
    // shoulder and the sling knots, so gravity keeps both baskets upright.
    let pole,front,back
    if(porter){
      const jointAt=(parent,x,y,z,ox,oy,oz)=>{
        const node=new T.Bone(),index=bones.length
        node.position.set(x-ox,y-oy,z-oz);parent.add(node)
        bones.push(node);inverses.push(new T.Matrix4().makeTranslation(-x,-y,-z))
        return {node,index}
      }
      const x=.17*stout
      pole=q.pole=jointAt(rig.bones[1],x,1.426,0,0,1.015,0)
      front=q.front=jointAt(pole.node,x,1.319,.711,x,1.426,0)
      back=q.back=jointAt(pole.node,x,1.319,-.711,x,1.426,0)
    }
    q.shoes=[[],[]]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),id=joint.getX(i)
      let y=p.getY(i)
      // Omit the former headcloth and crossing collar bands, tagged
      // solely while constructing this local copy of the coat.
      const r=color.getX(i),g=color.getY(i),b=color.getZ(i)
      const piping=g===0&&r>0&&b>0
      if(g>0&&r===0&&b===0||id===1&&y>1.009&&y<1.441&&z>.071&&
        (r>.57&&g>.48&&b>.35||piping)){
        remap[i]=-1;continue
      }
      if(q.move&&id===4&&joint.getY(i)===10&&y<.42)y+=.082
      // Only the bamboo crosses the shoulder at this height. The two
      // openwork baskets, fruit and slings sit clear of the coat.
      let load
      if(porter&&id===1){
        if(abs(z)>.465){
          if(y>1.284&&abs(z)>.741) load=pole
          else{
            load=z>0?front:back
            y+=.17*clamp((1.32-y)/.55)
          }
        }else if(abs(z)>.38&&y>1.34||abs(x-.17*stout)<.036&&y>1.395&&abs(z)<.01)load=pole
      }
      if((id===5||id===11)&&y<.014)q.shoes[id===5?0:1].push(x-(id===5?-.095:.095),y-.087,z)
      remap[i]=xyz.length/3
      xyz.push(x,y,z)
      if(piping){
        const c=tone(dark)
        rgb.push(c.r*r,c.g*r,c.b*r,1)
      }else rgb.push(r,g,b,1)
      if(load){
        ids.push(load.index,0,0,0);weight.push(1,0,0,0)
      }else for(let j=0;j<4;j++){
        ids.push(offset+joint.array[i*4+j]);weight.push(skin.array[i*4+j])
      }
    }
    const old=material.index.array
    for(let j=0;j<old.length;j+=3){
      const r=remap[old[j]],s=remap[old[j+1]],t=remap[old[j+2]]
      if(r>=0&&s>=0&&t>=0)indices.push(r,s,t)
    }
    function turn(stations,n=10){
      let row=0
      for(const [x,y,z,w,d,c,h=0,shade=1] of stations){
        const k=xyz.length/3,v=tone(c)
        for(let j=0;j<n;j++){
          const angle=j*tau/n,xx=cos(angle),zz=sin(angle)
          const f=shade*(.94+.06*cos(6*angle))
          xyz.push(x+w*xx,y,z+d*zz);rgb.push(v.r*f,v.g*f,v.b*f,1)
          ids.push(offset+1,offset+2,0,0);weight.push(1-h,h,0,0)
          if(row){
            const l=k+j,b=k+(j+1)%n
            indices.push(l-n,l,b-n,b-n,l,b)
          }
        }
        row++
      }
    }
    const silk=q.silk
    // A closer-fitting, rounded cap. Let the small knot and the edge of
    // the lining catch light without adding the wings of the Song caps.
    turn([[0,1.572,.021,.096,.115,ink,1],[0,1.583,.021,.105,.123,ink,1],
      [0,1.596,.021,.106,.123,coal,1],[0,1.599,.021,.106,.123,hat,1],
      [0,1.64,.019,.094,.108,hat,1,1.12],[0,1.667,.017,.066,.076,hat,1],
      [0,1.68,.016,.027,.032,hat,1],[0,1.68,.016,.012,.012,dark,1],
      [0,1.699,.016,.017,.017,silk,1],[0,1.707,.016,0,0,silk,1]],14)
    // The narrow queue follows the head at its root and settles onto the
    // shoulder blades at its end. Recessed rings suggest the plait.
    const queue=[]
    for(let k=0;k<=21;k++){
      const u=k/21,f=smooth((u-.025)/.44),w=(.021-.011*u)*(1-.18*(k%2))
      queue.push([.017*sin(u*5),1.566-.60*u,-.079-.093*f-.015*sin(3.1*u),
        k===21?.003:w,k===21?.003:w,k===18?rust:ink,1-f,k%2?.78:1.12])
    }
    turn(queue,6)
    turn([[0,1.389,.016,.124,.108,dark],[0,1.413,.022,.089,.092,dark],
      [0,1.435,.022,.081,.081,dark],[0,1.44,.022,.081,.081,0xd9c8a8]],12)
    if(q.coat){
      turn([[0,1.027,0,.201*stout,.162,dark,0,.8],[0,1.087,0,.184*stout,.149,cloth],
        [0,1.17,0,.197*stout,.16,cloth],[0,1.286,.005,.226*stout,.165,cloth],
        [0,1.315,0,.227*stout,.165,cloth],[0,1.355,0,.214*stout,.146,cloth],
        [0,1.401,.011,.17*stout,.118,cloth],[0,1.43,.02,.087,.082,dark]],18)
    }
    const pts=[[1.03,.164],[1.087,.153],[1.17,.163],[1.29,.174],[1.36,.15],[1.408,.128],[1.43,.105]]
    for(const [y,z] of pts.slice(1,6)){
      turn([[-.006,y-.006,z,.027,.006,dark],[-.006,y+.006,z,.027,.006,dark]],6)
      turn([[.016,y-.008,z+.005,.002,.001,0x614530],[.016,y,z+.005,.008,.009,0xac8d5b],
        [.016,y+.006,z+.005,.002,.001,0x94774b]],6)
    }
    turn(pts.map(([y,z])=>[.001,y,z,.006,.004,dark]),5)
    // All the independently animated joints are uploaded in one skeleton.
    q.end=xyz.length/3;q.joints=rig.bones
    a.root.remove(a.mesh)
    a.root.add(q.joints[0])
    material.dispose()
  }
  const colours=[0x2b4567,0x627e8e,0x4d535e,0x65756d,0x786349,0x355973,0x596987,0x663937]
  function person(name,role,tint,hat,scale,spec={}){
    const seed=837+folk.length*473,stout=spec.stout||1+.08*sin(seed)
    const palette=colours[tint],dark=spec.dark||[0x2c3844,0x3c414a,0x493832][folk.length%3]
    const phase=mod(seed*.46,tau),porter=role==='porter'
    const actor=cityActor({T,era:3},{name,role,roaming:!!spec.move,detail:spec.far?0:2,
      seed,scale,phase,pace:spec.move?spec.speed*tau/(.998*scale):1,girth:stout,color:palette,skirt:spec.lower||palette,
      beard:!!spec.beard,grey:spec.grey,sash:spec.belt||dark,trim:0xff00ff,hat:'cap',hatColor:0x00ff00})
    const q={actor,phase,scale,porter,hat,stout,palette,dark,silk:hat===crimson?ink:rust,...spec}
    costume(q);folk.push(q);return q
  }
  // Each lane follows one continuous bend. Its extension on the far quay
  // is away from the opposite lane, leaving the central walking path clear.
  const nearEnd=35.7,nearLane=1.14,radius=1.23,farLane=10.98
  const straight=nearEnd+farLane-radius,turnEnd=straight+PI*.5*radius
  const length=turnEnd+33.25-nearLane-radius
  function walk(start,dir,role,tint,hat,scale,spec={}){
    return person(role==='porter'?'过桥的挑担人':'街上行人',role,tint,hat,scale,
      {move:true,start,dir,period:length,speed:dir<0?1.061:.969,...spec})
  }
  // Uneven spacings are conserved. Small groups of neighbours move at the
  // same speed, with different cadence, stride length and moments of rest.
  walk(1.7,-1,'hand',3,ink,.984)
  walk(11.3,-1,'porter',1,rust,.968,{lower:0x3f4853,belt:0x563837})
  walk(18.1,-1,'scholar',0,coal,1.027,{coat:true,beard:true})
  walk(20.22,-1,'hand',6,ink,.936,{lower:0x474554})
  walk(29.24,-1,'hand',4,coal,.96,{lower:0x534c46})
  walk(36.6,-1,'scholar',5,rust,1.036,{coat:true})
  walk(52.3,-1,'porter',6,coal,1.017,{lower:0x353745})
  walk(66.8,-1,'hand',7,ink,.953)
  walk(3.71,1,'scholar',5,ink,.984,{beard:true,coat:true})
  walk(13.6,1,'hand',1,rust,1.034,{lower:0x393e4b})
  walk(23.41,1,'porter',3,coal,.988,{lower:0x484148})
  walk(33.71,1,'scholar',6,ink,.94,{coat:true})
  walk(41.36,1,'hand',2,crimson,1.047,{lower:0x43506a})
  walk(47.07,1,'scholar',0,coal,.98,{coat:true})
  walk(62.11,1,'porter',5,coal,1.034,{lower:0x47413c})
  // Two quiet conversations by the shops, a passer-by waiting while the
  // loads clear, and people on the other side of the water.
  function wait(x,z,yaw,role,tint,hat,scale,spec={}){
    return person(spec.talk?'街边问路':'檐下等候',role,tint,hat,scale,
      {x,z,yaw,talk:0,far:z<0,...spec})
  }
  wait(-2.14,13.2,-.21*PI,'scholar',2,ink,1.012,{coat:true,beard:true,listen:1})
  wait(-2.11,14.52,.928*PI,'hand',1,rust,.95,{talk:1,lower:0x374357})
  wait(2.11,17.2,1.149*PI,'hand',5,crimson,.97,{look:true})
  wait(-2.11,22.3,-.38*PI,'hand',4,coal,.982,{look:true})
  wait(2.1,26.61,-.023*PI,'hand',3,ink,1.01,{listen:2,lower:0x374357})
  wait(2.12,27.8,1.011*PI,'scholar',0,ink,.962,{coat:true,talk:2,beard:true,grey:true})
  wait(-2.1,31.8,-.31*PI,'hand',6,ink,1.036)
  for(const [x,sign] of [[-23,1],[-9.5,-1],[-5,1],[6,-1],[12,1],[26,-1]]){
    wait(x,-14.55,.42*PI*sign,'scholar',x>0?3:2,ink,1.01,{beard:true,coat:true,listen:1})
    wait(x+1.28*sign,-14.48,-.43*PI*sign,'hand',x>0?5:6,x<-5?rust:coal,.956,{talk:1})
  }
  for(let j=0;j<6;j++)person('沿街而行',j%3?'hand':'scholar',j,j%3?coal:rust,.959+.042*cos(j),
    {move:true,far:true,across:true,dir:1,speed:.923,start:j*11+cos(j*3)*1.57,period:65.8})
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  const colors=new T.Float32BufferAttribute(rgb,4).setUsage(T.DynamicDrawUsage)
  geom.setAttribute('color',colors)
  geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
  geom.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4))
  geom.setIndex(indices);geom.computeVertexNormals()
  const paint=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,alphaHash:true})
  const stage=new T.SkinnedMesh(geom,paint)
  stage.name='姑苏 · 街市与行旅';stage.userData.noTouch=true
  for(const q of folk)stage.add(q.actor.root)
  stage.bind(new T.Skeleton(bones,inverses),new T.Matrix4())
  stage.boundingSphere=new T.Sphere(new T.Vector3(0,3,10),45)
  stage.receiveShadow=stage.castShadow=true
  root.add(stage)
  const height=z=>abs(z)>9.45?1.6:road(z)
  function route(q,dist,p){
    const {dir}=q
    if(q.across){p.x=dist-32.9;p.z=-12.89;p.yaw=PI/2;return}
    const d=dir<0?dist:length-dist
    if(d<straight){
      const c=smooth((9.45-abs(nearEnd-d))*.29)
      const bend=((.026-.011*c)*sin(.56*d+q.phase)-.012*c)*smooth((straight-d)/1.7)
      p.x=dir*(nearLane+bend);p.z=nearEnd-d
      p.yaw=dir<0?PI:0
    }else if(d<turnEnd){
      const a=(d-straight)/radius
      p.x=dir*(nearLane+radius*(1-cos(a)))
      p.z=-farLane+radius*(1-sin(a))
      p.yaw=dir<0?PI+a:-a
    }else{
      p.x=dir*(nearLane+radius+d-turnEnd);p.z=-farLane
      p.yaw=-PI/2
    }
  }
  const left={},right={},P=new T.Vector3(),Q=new T.Quaternion(),footEuler=new T.Euler()
  // Resolve two shoe placements from distance along the path, not from a
  // flat tread animated under the body. The same point stays planted while
  // the pelvis advances and the opposite foot lifts clear of the incline.
  function tread(q){
    const {scale,joints:J,dist,x,z,yaw}=q
    const hip=J[0],stride=.998*scale,phase=dist/stride+q.phase/tau
    const sx=sin(yaw),cz=cos(yaw),ground=height(z)
    let top=1
    hip.rotation.y=0
    for(let i=0;i<2;i++){
      const f=i?right:left,s=i?1:-1
      const k=mod(phase+(i?0:.5),1),swing=clamp((k-.56)/.44)
      const lead=.28-k+smooth(swing)
      route(q,dist+lead*stride,f)
      const lane=s*.095*scale
      const dx=f.x+cos(f.yaw)*lane-x,dz=f.z-sin(f.yaw)*lane-z
      const footZ=z+dz
      const pitch=atan2(height(footZ+.11)-height(footZ-.11),.22)
      const lift=sin(PI*swing)**2
      const roll=.16*sin(2*PI*swing)*lift
      const slope=-pitch*cos(f.yaw)+roll
      Q.setFromEuler(footEuler.set(slope,f.yaw,0,'YXZ'))
      const rim=q.shoes[i]
      let sole=-Infinity
      for(let n=0;n<rim.length;n+=3){
        P.fromArray(rim,n).applyQuaternion(Q)
        sole=max(sole,(height(footZ+P.z*scale)-ground)/scale-P.y)
      }
      f.x=(dx*cz-dz*sx)/scale-.095*s-hip.position.x
      f.z=(dz*cz+dx*sx)/scale
      f.y=sole+.001+.104*lift;f.slope=slope
      top=min(top,f.y+sqrt(max(.02,.814**2-f.x*f.x-f.z*f.z)))
    }
    hip.position.y=top-.006
    for(let i=0;i<2;i++){
      const f=i?right:left,h=hip.position.y-f.y,down=hypot(h,f.x)
      const leg=J[3+i*6],shin=J[4+i*6],shoe=J[5+i*6]
      const bend=acos(clamp((down*down+f.z*f.z-.411**2-.412**2)/(2*.411*.412),-.998,.9999))
      leg.rotation.set(-atan2(f.z,down)-atan2(.412*sin(bend),.411+.412*cos(bend)),0,atan2(f.x,h),'YZX')
      shin.rotation.x=bend
      Q.copy(leg.quaternion).multiply(shin.quaternion).invert()
      shoe.quaternion.setFromEuler(footEuler.set(f.slope,f.yaw-yaw,0,'YXZ')).premultiply(Q)
    }
  }
  function converse(q,t){
    const J=q.joints,beat=q.talk||q.listen,s=t+beat*2.66
    if(q.talk){
      const invite=smooth((sin(.86*s)-.04)/.83)
      const [arm,elbow,wrist]=J.slice(12,15)
      arm.rotation.set(-.19-.521*invite,.017+.042*invite,.114,'YXZ')
      elbow.rotation.x=-.47-.79*invite+.08*cos(s*3.61)*invite
      wrist.rotation.z=.17+.7*invite;wrist.rotation.x=-.11+.18*sin(3*s)
      J[1].rotation.x+=.04*invite
    }else if(q.listen){
      J[2].rotation.x+=.117*sin(5.6*s)*smooth((cos(.86*s+1.07)-.32)*2)
    }
  }
  function balance(q,t,grade){
    const J=q.joints,chest=J[1],arm=J[12]
    chest.rotation.y*=.29
    const beat=t*q.speed*tau/(.998*q.scale)+q.phase
    const pitch=-.82*Math.atan(grade)+.012*sin(2*beat)
    const lift=q.pole.node.rotation.x=pitch-chest.rotation.x
    q.front.node.rotation.x=-pitch+.028*sin(beat-.7)
    q.back.node.rotation.x=-pitch+.024*sin(beat-1.05)
    // Bring the palm to the same point on the beam as it tilts.
    const dx=-.025*q.stout,dy=-.083+.057*cos(lift)+.416*sin(lift)
    const z=.416*cos(lift)-.057*sin(lift),run=hypot(dx,z)
    const elbow=acos(clamp((dy*dy+run*run-.285**2-.328**2)/(2*.285*.328),-.99,.999))
    arm.rotation.set(atan2(.328*sin(elbow),.285+.328*cos(elbow))-atan2(run,dy),atan2(dx,z),0,'YXZ')
    J[13].rotation.x=-elbow
  }
  let last=-1
  function update(t,span,eye){
    stage.visible=span<239
    if(!stage.visible)return
    if(span>82&&t>=last&&t-last<.068)return
    last=t
    for(const q of folk){
      const {actor:a,dir,phase,joints:J,move}=q
      if(move){
        q.dist=mod(q.start+t*q.speed,q.period)
        route(q,q.dist,q)
      }
      // At street level the viewer can stand anywhere, including
      // mid-stride on the path. Keep the near plane out of clothing.
      const away=eye&&span<10?smooth((hypot(eye.x-root.position.x-q.x,eye.z-root.position.z-q.z)-.33)/.38):1
      const opacity=move?away*smooth(min(q.dist,q.period-q.dist)/3.04):away
      if(q.opacity!==opacity){
        for(let i=q.first*4+3;i<q.end*4;i+=4)colors.array[i]=opacity
        colors.addUpdateRange(4*q.first,4*(q.end-q.first));colors.needsUpdate=true
        q.opacity=opacity
      }
      a.root.position.set(q.x,height(q.z),q.z);a.root.rotation.y=q.yaw
      const incline=move&&abs(q.z)<9.7?(height(q.z+.19)-height(q.z-.19))/.38*dir:0
      const watch=q.look?smooth(.5+.63*sin(.45*t+phase)):.0
      const glance=(q.look?.91*watch:move?.22:.09)*sin(.713*t+phase)
      a.gaze(glance,.063-.23*incline)
      a.pose(move?q.dist/q.speed:t,move?1:0)
      if(move){
        tread(q)
        J[1].rotation.x+=.124*incline
        J[1].rotation.y*=.56
        J[6].rotation.z=-.113
        if(!q.porter)J[12].rotation.z=.113
        else balance(q,t,incline)
      }else converse(q,t)
    }
  }
  update(0,1)
  return update
}
