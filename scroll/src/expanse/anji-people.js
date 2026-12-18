// Travellers imagined on the stone crossing. The deck and all the paths
// below share bridge-local metres. No timetable or camera state is needed.
window.ShanAnjiPeople=function(T,root,deck){
  'use strict'
  if(!window.cityActor)return ()=>{}
  const {abs,cos,min,max,PI}=Math
  const run=62,half=run/2
  const travellers=[]
  const smooth=v=>(v=min(1,max(0,v)),v*v*(3-2*v))
  // Keep time by distance. Companions with different stride lengths then
  // stay together without marching in step. Local +Z of an actor is forward.
  function cross(dir,start,z,speed,scale,spec){
    const a=window.cityActor({T,era:3},{...spec,roaming:true,scale,pace:speed/(.18*scale)})
    // On the approaches either pannier can be up-slope of the bearer.
    // Shorten the suspended cords and raise the long hem before skinning.
    // Each cityActor owns its own geometry, including the load.
    if(spec.role==='porter'||spec.role==='lady'){
      const g=a.mesh.geometry,{position,skinIndex}=g.attributes
      for(let i=0;i<position.count;i++){
        const y=position.getY(i)
        const load=spec.role==='porter'&&abs(position.getZ(i))>.48&&y<.8
        const hem=spec.role==='lady'&&skinIndex.getX(i)!==skinIndex.getY(i)&&y<.21
        if(load||hem)position.setY(i,y+(load?.131:.103))
      }
      g.computeVertexNormals()
    }
    a.root.rotation.y=dir*PI/2
    root.add(a.root)
    // cityActor shares its paint across the world. Use a separate dithered
    // material so only this traveller fades at the far ends of the road.
    a.mesh.material=a.mesh.material.clone()
    a.mesh.material.alphaHash=true
    a.mesh.userData.noTouch=true
    travellers.push({a,dir,start,z,speed,spec,soles:soles(a.mesh)})
  }
  // Keep the open centre of the bridge free. A pair crossing from the
  // opposite bank turns towards each other, then towards the laden porter.
  cross(1,-6.7,-1.89,.837,1.014,{role:'porter',name:'挑担过桥',hat:'straw',seed:183,
    color:0x6c5542,trim:0x362c2c,skirt:0x3c4750,skin:0xbe815c})
  cross(1,23.3,-2.14,.837,.957,{role:'hand',name:'桥头行人',hat:'scarf',seed:309,
    color:0x4f6b62,trim:0x37454a,skirt:0x504638,hatColor:0x343333})
  cross(-1,-5.2,1.71,.914,.938,{role:'lady',name:'同行 · 绛裙',hat:'bun',seed:274,
    color:0xbe744e,trim:0xf7d791,skirt:0x873b32,sash:0x713225})
  cross(-1,-6.61,2.45,.914,1.025,{role:'scholar',name:'同行 · 青衫',hat:'scarf',seed:851,
    color:0x3e646d,trim:0x263c46,skirt:0x344f58,beard:true})
  // Measure each sole rim in the shoe bone's bind space. The regular gait
  // compensates for the tangent of the road, but the crown is curved.
  function soles(mesh){
    const {position,skinIndex}=mesh.geometry.attributes
    const rims=new Map(),{bones,boneInverses}=mesh.skeleton
    for(let i=0;i<position.count;i++){
      if(position.getY(i)>.013)continue
      const id=skinIndex.getX(i)
      if(!rims.has(id)){
        const chain=[]
        for(let joint=bones[id];joint&&joint!==mesh;joint=joint.parent)chain.unshift(joint)
        rims.set(id,{chain,points:[]})
      }
      rims.get(id).points.push(new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(boneInverses[id]))
    }
    return [...rims.values()]
  }
  const world=new T.Matrix4(),P=new T.Vector3()
  function ground({a,soles}){
    if(!soles.length)return
    a.root.updateMatrix()
    let gap=Infinity
    for(const {chain,points} of soles){
      world.copy(a.root.matrix)
      for(const joint of chain){
        joint.updateMatrix()
        world.multiply(joint.matrix)
      }
      for(const p of points){
        P.copy(p).applyMatrix4(world)
        gap=min(gap,P.y-deck(P.x,P.z))
      }
    }
    // Shift the body once, preserving swing height and the knee bend.
    a.root.position.y+=.001-gap
  }
  let last=-1
  function update(t,near){
    if(!near&&t>=last&&t-last<.075)return
    last=t
    for(const q of travellers){
      const {a,dir,start,z,speed}=q
      const x=q.x=dir*(((t*speed+start+half)%run+run)%run-half)
      a.root.position.set(x,deck(x,z),z)
      const strength=smooth((half-abs(x))/4.5)
      a.mesh.material.opacity=strength
      a.root.visible=strength>.001
      // Keep the four moving skeletons alive across the sudden change
      // of bounds on a loop and when the viewer comes up from the arch.
      a.mesh.frustumCulled=!near
      a.mesh.castShadow=strength>.46
    }
    const [porter,,leader,follower]=travellers
    const together=smooth((3-abs(leader.x-follower.x))/1.55)
    const passing=smooth((5-abs(leader.x-porter.x))/3.6)
    const glance=together*(1-passing)*smooth((cos(.56*t-.45)-.58)/.42)
    for(const q of travellers){
      const {a,x,z,dir,spec}=q
      if(!a.root.visible)continue
      const slope=(deck(x+.15,z)-deck(x-.15,z))/.3
      // With +Z forward, a negative local yaw looks across the centre
      // in either lane. The carrier keeps looking mostly at the road.
      let look=.075*cos(.693*t+spec.seed)
      if(q===porter)look-=.245*passing
      if(q===leader)look+=.39*glance-.54*passing
      if(q===follower)look-=.48*glance+.33*passing
      a.gaze(look,.05-.42*dir*slope,slope)
      a.pose(t,1)
      if(q===porter){
        // Keep the panniers nearer the vertical than a free arm swing.
        const chest=a.mesh.skeleton.bones[1]
        chest.rotation.x*=.38
        chest.rotation.y*=.44
      }
      ground(q)
    }
  }
  update(0,true)
  return update
}
