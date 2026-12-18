// Independent frames of reference. Time on a vessel is local to the
// observer, so a second fold can remain on the quay or in another era.
// An observer may stop, turn or leave without waking a cinematic timeline.
window.ShanMotion=(()=>{
  'use strict'
  const {sin,cos,min,max}=Math
  const rides={
    get skiff(){return window.ShanChannel?.ride},
    get train(){return window.ShanRail?.ride},
    barge:{
      zone:'汴京',start:20,end:-23,speed:-1.19,
      offset:[.57,2.53,1.46],
      platform(m,t){return {x:410,z:m,y:.025*sin(t*1.671)}}
    }
  }
  function riverSeat(elapsed){
    const current=22-elapsed*1.13+Math.floor((elapsed*1.13+60)/164)*164
    return begin('barge',{m:current>1&&current<21?current:20})
  }
  function begin(id,saved){
    const s=rides[id]
    if(!s)return null
    return {id,m:saved?.m??s.start,still:saved?.still??reduce}
  }
  function next(ride,dt){
    const s=rides[ride.id]
    if(ride.still)return false
    ride.m=s.advance?s.advance(ride,dt):ride.m+s.speed*dt
    if((ride.m-s.end)*s.speed>=0){ride.still=true;ride.m=s.end;return true}
    return false
  }
  // The lens uses the same coordinate system as the deck. This
  // ephemeral binding never belongs in a bookmark or a copied link.
  const subjects=new WeakMap()
  function subject(state){
    if(!state.onDeck)return
    const v=subjects.get(state)
    if(v&&v.track.sight)return v
  }
  // Rotate about the observer's eye, instead of rotating the whole deck.
  function attach(ride,state,t){
    const s=rides[ride.id]
    if(s.sight){
      let v=subjects.get(state)
      if(!v||v.track!==s){v={track:s};subjects.set(state,v)}
      v.heading=s.platform(ride.m,t).yaw||0
    }else subjects.delete(state)
    if(s.attach)return s.attach(ride,state,t)
    const origin=s.platform(ride.m,t),[x,h,z]=s.offset
    const r=state.span*.959
    state.x=origin.x+x-r*sin(state.yaw)
    state.z=origin.z+z-r*cos(state.yaw)
    state.onDeck=1
    state.deckY=origin.y+h
  }
  function label(ride){
    if(!ride)return ''
    if(ride.id==='skiff')return ride.m===rides.skiff.end?'再下峡':ride.still?'放舟':'停舟'
    if(ride.id==='train')return ride.m===rides.train.end?'再过江':ride.still?'行车':'停车'
    return ride.m===rides[ride.id].end?'再过桥':ride.still?'行舟':'停舟'
  }
  function toggle(ride){
    const s=rides[ride.id]
    if(ride.m===s.end)return false
    ride.still=!ride.still
    return true
  }
  return {rides,riverSeat,begin,next,attach,label,toggle,subject}
})()
