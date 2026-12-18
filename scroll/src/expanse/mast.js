// The visitor can take up a line the deckhand is already tending.
// A camera on deck and another on the bridge can observe the same rig.
// All dimensions belong to the model; the picture does not specify the tackle.
window.ShanMast=(()=>{
  'use strict'
  const {abs,min,max,hypot,exp,PI}=Math
  const clamp=x=>max(0,min(1,x))
  const rigs=new WeakMap()
  const automatic=m=>clamp((abs(m+1)-9)/11)

  // In local coordinates the pin is 1.65 m forward of the hull's centre.
  // A folded 6.77 m mast reaches 5.12 m aft. Leave it flat over the whole
  // crossing, including the projecting crossbeams and the sway of the boat.
  function limit(m){
    const t=clamp((abs(m+1)-9)/4)
    return max(automatic(m),t*t*(3-2*t))
  }
  function position(ride,m,time){
    const normal=automatic(m)
    if(ride?.id!=='barge')return normal
    let rig=rigs.get(ride)
    if(!rig){
      rig={height:normal,time,views:[]}
      rigs.set(ride,rig)
    }
    // Once per model time, regardless of the number of views.
    const dt=min(.12,max(0,time-rig.time))
    rig.time=time
    if(rig.wanted==null)return rig.height=normal
    if(!rig.grip){
      // Keep the slack already given. Once the mast is under the bridge
      // the hand has no further work and the crew can raise it beyond.
      rig.wanted=m>8?min(rig.wanted,normal):normal
    }
    const ceiling=limit(m)
    const delta=(min(ceiling,rig.wanted)-rig.height)*(1-exp(-dt*8.6))
    rig.height=clamp(min(ceiling,rig.height+min(dt*.92,max(-dt*1.16,delta))))
    if(!rig.grip&&abs(rig.wanted-normal)<.0001&&abs(rig.height-normal)<.001){
      rig.height=normal;rig.wanted=null
    }
    return rig.height
  }

  // Distance in the local pane, measured in CSS pixels. Both falls, the
  // hand of the deckhand and the visible spar can all be taken in hand.
  function begin(p,e){
    if(p.flight||p.ride?.joining||p.ride?.id!=='barge'||p.reading||p.leaf)return
    const rig=rigs.get(p.ride)
    const lines=rig?.views.find(v=>v.left===p.left&&v.bottom===(p.bottom||0))?.lines
    if(!lines||rig.grip)return
    const b=p.el.getBoundingClientRect()
    const x=e.clientX-b.left,y=e.clientY-b.top
    const pad=e.pointerType==='touch'?18:11
    for(const line of lines)for(let j=1;j<line.length;j++){
      const a=line[j-1],c=line[j]
      if(a.z<=-1||a.z>=1||c.z<=-1||c.z>=1)continue
      const ax=(1+a.x)*.5*b.width,ay=(1-a.y)*.5*b.height
      const dx=(c.x-a.x)*.5*b.width,dy=(a.y-c.y)*.5*b.height
      const k=clamp(((x-ax)*dx+(y-ay)*dy)/max(.01,dx*dx+dy*dy))
      if(hypot(x-ax-k*dx,y-ay-k*dy)<=pad+(line===lines[2]?min(31,b.height*.036):0)){
        return {rig,x:e.clientX,y:e.clientY,span:min(253,b.height*.33),start:rig.height}
      }
    }
  }
  function drag(g,e){
    if(!g||g.done)return false
    const dy=e.clientY-g.y,rig=g.rig
    if(!rig.grip){
      // A horizontal sweep still turns the head, a tap still stops the boat.
      if(abs(e.clientX-g.x)>abs(dy)*1.4){g.done=true;return false}
      rig.grip=g
    }
    rig.wanted=clamp(g.start-dy/g.span)
    return true
  }
  function release(g){
    if(g&&g.rig.grip===g){g.rig.grip=null;g.done=true}
  }

  // A few turns of coloured thread on the moving line. The whipping is
  // at a fixed length from the mast, so it slips past the hand as the spar
  // comes down. The hit test samples the same geometry, after the arm pose.
  function bind(T,river){
    const rope=river.boat.getObjectByName('桅索')
    if(!rope)return ()=>{}
    const pos=rope.geometry.attributes.position,loops=pos.count/12
    const v=()=>new T.Vector3()
    const knots=Array.from({length:2},()=>Array.from({length:loops},v))
    const a=v(),b=v(),axis=v().set(0,1,0),dir=v()
    const cyl=new T.CylinderGeometry(.027,.027,.185,9,64,true)
    const c=cyl.attributes.position,colors=new T.BufferAttribute(new Float32Array(3*c.count),3)
    const pigment=new T.Color(0xb43821),straw=new T.Color(0xe2af61)
    for(let i=0;i<c.count;i++){
      const h=c.getY(i),n=(h/.185+.5)*8+i%10/9
      const turn=Math.cos(n*2*PI),r=1-turn*.073
      c.setXYZ(i,c.getX(i)*r,h,c.getZ(i)*r)
      const color=abs(h)>.067?straw:pigment,s=1.25-.31*turn
      colors.setXYZ(i,color.r*s,color.g*s,color.b*s)
    }
    cyl.setAttribute('color',colors);cyl.computeVertexNormals()
    const binding=new T.Mesh(cyl,new T.MeshLambertMaterial({vertexColors:true}))
    binding.name='桅索上的缠线';binding.receiveShadow=true;river.boat.add(binding)
    const pv=new T.Matrix4(),hull=new T.Matrix4(),spar=new T.Matrix4()
    return (camera,ride,view)=>{
      const rig=rigs.get(ride),project=!!rig&&view?.span<=7.1
      for(let side=project?0:1;side<2;side++)for(let j=0;j<loops;j++){
        const i=(loops*side+j)*6
        a.set(0,0,0)
        for(let k=0;k<5;k++)a.add(b.fromBufferAttribute(pos,i+k))
        knots[side][j].copy(a).multiplyScalar(.2)
      }
      const pts=knots[1]
      let length=4.45
      for(let j=loops-1;j>0;j--){
        const len=dir.subVectors(pts[j],pts[j-1]).length()
        if(len>=length||j===1){
          binding.position.copy(pts[j]).addScaledVector(dir,-min(1,length/len))
          binding.quaternion.setFromUnitVectors(axis,dir.normalize())
          break
        }
        length-=len
      }
      if(!project)return
      // Keep each projected pair separate, even when the same ride is
      // viewed from both leaves. No change of the renderer's active camera.
      const {left=0,bottom=0}=view
      let slot=rig.views.find(v=>v.left===left&&v.bottom===bottom)
      if(!slot){
        slot={left,bottom,lines:[Array.from({length:loops},v),Array.from({length:loops},v),Array.from({length:25},v)]}
        rig.views.unshift(slot);rig.views.length=min(3,rig.views.length)
      }
      river.mast.updateWorldMatrix(true,false)
      pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      hull.multiplyMatrices(pv,river.boat.matrixWorld)
      spar.multiplyMatrices(pv,river.mast.matrixWorld)
      const lines=slot.lines
      for(let s=0;s<2;s++)for(let j=0;j<loops;j++)lines[s][j].copy(knots[s][j]).applyMatrix4(hull)
      for(let i=0;i<25;i++)lines[2][i].set(0,6.77*i/24,0).applyMatrix4(spar)
    }
  }
  return {position,begin,drag,release,bind}
})()
