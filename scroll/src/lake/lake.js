'use strict'
const SnowLake=(()=>{
  const views=[
   ['远眺','天与云与山与水','上下一白'],
   ['舟外','余拏一小舟','拥毳衣炉火'],
   ['舟中','独往湖心亭看雪',''],
   ['登岸','到亭上','有两人铺毡对坐'],
   ['围炉','湖中焉得','更有此人']
  ]
  // One continuous track moves the boat, then the person disembarking.
  // Facing, tilt and focal length are independent of travel.
  function position(q){
    const a=clamp(q,0,3)
    return [a<2?-1.45:.725*(a-3)*2,0,a<=1?42-15*a:a<=2?27-9*(a-1):18-7.35*(a-2)]
  }
  const linear=(a,b,t)=>a.map((n,i)=>lerp(n,b[i],t))
  function cameraPath(q,narrow){
    const [x,,z]=position(q)
    const start=[11,15,99,-5,3,18,38]
    const alongside=[x+(narrow?1.75:4.1),narrow?3.05:3.16,z+(narrow?10.6:11.95),narrow?-.69:-3.3,narrow?1.8:.47,4,narrow?54:39]
    const within=[x+.09,1.31,z-.96,-.13,2.34,-.9,narrow?66:54]
    const step=[.3,1.99,7.32,0,2.72,.8,narrow?72:61]
    const fire=[.08,2.64,3.15,0,1.99,-.1,narrow?82:49]
    if(q<=1)return linear(start,alongside,q)
    if(q<2){
      const f=q-1,loc=linear(alongside,within,f)
      loc[0]+=Math.sin(f*Math.PI)*1.16
      loc[1]+=Math.sin(f*Math.PI)*.54
      return loc
    }
    if(q<3)return linear(within,step,q-2)
    const loc=linear(step,fire,q-3)
    loc[1]+=.21*Math.sin(Math.PI*(q-3))
    return loc
  }
  let libs
  function load(){
    if(!libs)libs=Promise.all(['src/lake/lake-ink'].map(id=>new Promise((done,fail)=>{
      const el=document.createElement('script')
      el.src=id+'.js';el.onload=done;el.onerror=fail;document.head.appendChild(el)
    }))).catch(err=>{libs=null;throw err})
    return libs
  }
  function ambience(){
    const ac=new AudioContext(),buffer=ac.createBuffer(1,ac.sampleRate*9,ac.sampleRate)
    const wind=ac.createBufferSource(),level=ac.createGain(),fire=ac.createGain()
    const low=ac.createBiquadFilter(),high=ac.createBiquadFilter()
    const out=buffer.getChannelData(0)
    for(let i=0;i<out.length;i++)out[i]=Math.random()*2-1
    low.type='lowpass';high.type='bandpass';high.frequency.value=1840
    level.gain.value=fire.gain.value=0;wind.buffer=buffer;wind.loop=true
    wind.connect(low).connect(level).connect(ac.destination)
    wind.connect(high).connect(fire).connect(ac.destination);wind.start()
    let ember=false
    return {
      adjust(q,enabled,speed){
        const now=ac.currentTime,close=clamp(q-3,0,1),on=enabled&&!document.hidden&&!Listening.isPlaying()
        low.frequency.setTargetAtTime(445+Math.sin(now*.66)*86+speed*232,now,.22)
        level.gain.setTargetAtTime(on?.105*(1-.63*close):0,now,.17)
        fire.gain.setTargetAtTime(on?.018*close:0,now,.1)
        if(!ember&&on&&close>.48&&Math.random()<.052){
          const p=ac.createBufferSource(),g=ac.createGain()
          p.buffer=buffer;g.gain.setValueAtTime(.006+Math.random()*.018,now);g.gain.exponentialRampToValueAtTime(.0001,now+.055)
          p.connect(g).connect(ac.destination);p.start(now,Math.random(),.08);ember=true
        }else ember=false
      },
      stop(){ac.close().catch(()=>{})}
    }
  }
  function mount(host,state={}){
    const root=make('section','snow-lake')
    root.innerHTML=`<div class="lake-window" role="region" tabindex="0" aria-label="雪夜西湖，横拖环顾，上下拖动俯仰，滚轮拉近。方向键行舟。"></div>
     <div class="lake-mount hud">西湖　·　更定</div>
     <button class="lake-scroll hud" title="读《湖心亭看雪》原文"></button>
     <button class="lake-turn hud" hidden></button>
     <div class="lake-hint hud">拖动画面环顾　·　沿下方水线行舟</div>
     <div class="lake-panel hud">
      <button class="lake-sail"></button>
      <div class="lake-stage">
       <input aria-label="行舟与登亭" type="range" min="0" max="4" step=".001">
       <div>${views.map(([name],i)=>'<button data-bank="'+i+'">'+name+'</button>').join('')}</div>
      </div>
      <div class="lake-listen"><button aria-label="恢复视角" title="恢复视角" class="lake-reset">${icon('locate')}</button><button class="lake-sound" title="合成风声与炉火声">${icon('muted')}<span>听雪</span></button></div>
     </div>`
    host.replaceChildren(root)
    const get=s=>root.querySelector(s),pane=get('.lake-window'),poem=get('.lake-scroll'),label=get('.lake-mount')
    const slider=get('input'),stops=[...root.querySelectorAll('[data-bank]')],play=get('.lake-sail'),audio=get('.lake-sound')
    const events=new AbortController(),pointers=new Map()
    let scene,renderer,camera,world,boat,temple,resize,raf=0,ended=false,w,h
    let still=false,level=1,slow=0
    let q=clamp(state.bank??1,0,4),yaw=state.yaw||0,pitch=state.pitch||0,focal=state.focal||1,here=-1
    let previous=0,time=state.flakes||0,move=null,glide=false,userSound=false,sound,lastSpeed=0
    const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
    const turn=get('.lake-turn')
    let glance=clamp(state.glance||0,0,1),look=null
    const backward=()=>glance>.5&&Math.abs(q-2)<.1
    const snapshot=()=>({bank:q,yaw,pitch,focal,flakes:time,glance})
    function caption(){
      const n=Math.round(q),card=backward()?5:n
      turn.hidden=!!look||!!move||(Math.abs(q-2)>.09&&q<3.95)
      if(here!==card){
        here=card;const [,a,b]=views[card]||['回首','舟子喃喃曰','莫说相公痴']
        root.classList.toggle('lake-close',n>=3)
        turn.innerHTML=icon('back')+(card===5?'望向湖心':n===4?'归舟见舟子':'回头看一眼')
        poem.innerHTML='<span>'+a+'</span>'+(b?'<span>'+b+'</span>':'')+'<small>张岱　·　湖心亭看雪　↗</small>'
        if(!reduced)poem.animate([{opacity:.1},{opacity:1}],{duration:550})
        stops.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===n)))
      }
      slider.value=q
      slider.style.setProperty('--reach',q*25+'%')
      slider.setAttribute('aria-valuetext',views[n][0])
      const command=glide?'停下':q>=3.999?'回望':'行舟'
      if(play.title!==command){play.innerHTML=icon(glide?'pause':q>=3.999?'back':'play')+'<span>'+command+'</span>';play.title=command}
    }
    function reset(){yaw=pitch=glance=0;focal=1}
    function stop(){
      glide=false;move=look=null;root.classList.add('lake-touched');caption()
    }
    function travel(to,slow=false,turnAfter=false){
      stop()
      if(reduced&&!slow){reset();q=to;if(turnAfter)glance=1;caption();render();return}
      glide=slow
      move={from:q,to,yaw,pitch,focal,glance,turnAfter,ms:slow?Math.max(2800,(Math.abs(to-q))*6800):Math.min(3900,730+1000*Math.abs(to-q)),elapsed:0}
      caption()
    }
    function turnAround(){
      const to=backward()?0:1
      if(reduced){reset();q=2;glance=to;caption();render();return}
      look={from:glance,to,elapsed:0,yaw,pitch,focal};q=2;caption()
    }
    turn.onclick=()=>{stop();if(q>3)travel(2,false,true);else turnAround()}
    function render(){
      if(still){
        const card=backward()?5:Math.round(q)
        const poster=['shore0','lake-view','shore2','shore3','shore4','oarsman'][card]
        pane.style.backgroundImage='url(assets/'+poster+'.jpg)'
        pane.style.backgroundPosition=clamp((card===1?43:50)+yaw*39,0,100)+'% '+clamp(50-pitch*40,0,100)+'%'
        pane.style.backgroundSize=(w/h<1.74?'auto '+Math.max(1,focal)*100+'%':Math.max(1,focal)*100+'% auto')
        return
      }
      if(!world||!w)return
      const [x,y,z,tx,ty,tz,angle]=cameraPath(q,w/h<.95)
      const dx=tx-x,dz=tz-z,heading=lerp(Math.atan2(dx,-dz),3.405,glance)+yaw
      const tilt=clamp(lerp(Math.atan2(ty-y,Math.hypot(dx,dz)),-.084,glance)+pitch,-1.27,1.22)
      const p=camera.position.set(x+.35*glance,y+.1*glance,z+.34*glance)
      camera.lookAt(p.x+Math.sin(heading)*Math.cos(tilt),p.y+Math.sin(tilt),p.z-Math.cos(heading)*Math.cos(tilt))
      camera.fov=clamp(angle/focal,15,96);camera.updateProjectionMatrix()
      boat.position.set(...position(q));boat.position.y=.017*Math.sin(time*1.07)
      boat.rotation.z=.009*Math.sin(time*1.6);boat.rotation.x=.006*Math.cos(time*.83)
      boat.rotation.y=-.16*clamp((q-1.85)/.25,0,1)*(1-clamp((q-2.67)/.33,0,1))
      boat.userData.tick?.(time,lastSpeed);temple.userData.tick?.(time)
      world.paint(camera,boat,time,lastSpeed)
    }
    function update(now){
      if(ended)return
      raf=requestAnimationFrame(update)
      if(root.closest('[inert]')||document.hidden){previous=now;sound?.adjust(q,false,0);return}
      if(now-previous<(reduced&&!move?110:28))return
      const ms=now-previous
      if(!reduced&&!still&&ms<500&&level>.6){
        slow=clamp(slow+(ms>66?1:-1),0,12)
        if(slow>=12){slow=0;level*=.76;fit()}
      }
      const dt=Math.min(.16,ms/1000)
      previous=now
      const start=q
      if(move){
        move.elapsed+=dt*1000
        const j=clamp(move.elapsed/move.ms,0,1),f=move.to===move.from||!glide?j*j*(3-2*j):j-.08*Math.sin(j*2*Math.PI)
        q=lerp(move.from,move.to,f)
        const r=1-clamp(f*2.8,0,1)
        yaw=move.yaw*r;pitch=move.pitch*r;focal=lerp(1,move.focal,r)
        glance=move.glance*r
        if(j===1){const after=move.turnAfter;glide=false;move=null;if(after)turnAround();if(reduced)render()}
        caption()
      }
      if(look){
        look.elapsed+=dt
        const f=.5-.5*Math.cos(Math.PI*Math.min(1,look.elapsed/1.63))
        glance=lerp(look.from,look.to,f)
        yaw=look.yaw*(1-f);pitch=look.pitch*(1-f);focal=lerp(look.focal,1,f)
        if(f>=1)look=null
        caption()
      }
      if(!reduced||move)time+=dt
      lastSpeed=lerp(lastSpeed,clamp(Math.abs(q-start)*8/dt,0,1),.17)
      sound?.adjust(q,userSound,lastSpeed)
      if(!reduced||move||q!==start)render()
    }
    const hook=(el,ev,fn,opt)=>track(events,el,ev,fn,opt)
    play.onclick=()=>{if(glide)stop();else travel(q>3.999?0:4,true)}
    audio.onclick=()=>{
      if(!sound)sound=ambience()
      userSound=!userSound
      audio.innerHTML=icon(userSound?'sound':'muted')+'<span>听雪</span>'
      audio.setAttribute('aria-pressed',String(userSound))
      if(userSound)toast('合成风声与炉火声')
    }
    get('.lake-reset').onclick=()=>travel(q)
    slider.oninput=()=>{const value=Number(slider.value);stop();q=value;reset();caption();render()}
    stops.forEach((b,i)=>b.onclick=()=>travel(i))
    poem.onclick=()=>visit({type:'object',id:'snow',state:{anchor:here===5?'舟子喃喃曰':views[here][1]}})
    let drag,changed=false
    const finger=()=>{const [a,b=a]=pointers.values();return a&&{x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,span:Math.hypot(a.x-b.x,a.y-b.y)}}
    pane.onpointerdown=e=>{
      if(e.button!==0)return
      stop();pane.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=finger();changed=pointers.size>1
    }
    pane.onpointermove=e=>{
      if(!pointers.has(e.pointerId))return
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      const cur=finger(),dx=cur.x-drag.x,dy=cur.y-drag.y
      if(!changed&&Math.hypot(dx,dy)<3)return
      changed=true
      if(cur.span&&drag.span)focal=clamp(focal*cur.span/drag.span,.75,3.1)
      yaw-=dx*1.75/w/focal;pitch=clamp(pitch+dy*1.4/h/focal,-1.16,1.1)
      yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));drag=cur
      if(reduced)render()
    }
    function lift(e){
      if(!pointers.delete(e.pointerId))return
      if(!changed&&e.type==='pointerup'&&world&&!still){
        const b=pane.getBoundingClientRect()
        world.tap(camera,2*(e.clientX-b.left)/w-1,1-2*(e.clientY-b.top)/h,time)
      }
      drag=finger()
    }
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])hook(pane,ev,lift)
    hook(pane,'wheel',e=>{e.preventDefault();stop();focal=clamp(focal*Math.exp(-.00145*e.deltaY),.75,3.1);render()},{passive:false})
    hook(pane,'keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();travel(clamp(Math.round(q)+(e.key==='ArrowLeft'?-1:1),0,4))}
      if(e.key===' '){e.preventDefault();play.click()}
    })
    function setup(){
      if(ended)return
      const T=window.THREE
      const canvas=document.createElement('canvas')
      const context=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance',alpha:false})
      if(!context)return useStills()
      renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false})
      hook(canvas,'webglcontextlost',useStills)
      camera=new T.PerspectiveCamera(45,1,.055,560)
      scene=new T.Scene()
      world=winterLake(T,scene,renderer)
      boat=window.makeSnowBoat(T);temple=window.makeSnowPavilion(T)
      scene.add(boat,temple)
      pane.append(renderer.domElement)
      resize=new ResizeObserver(fit);resize.observe(pane);fit()
      raf=requestAnimationFrame(update)
    }
    function fit(){
      w=pane.clientWidth;h=pane.clientHeight
      if(!w||!h)return
      if(still)return render()
      const ratio=level*Math.min(window.devicePixelRatio,1.7,Math.sqrt(2400000/w/h))
      renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
      camera.aspect=w/h;world.resize(w,h,ratio)
      render();root.classList.add('lake-live')
    }
    function useStills(){
      if(ended||still)return
      still=true;cancelAnimationFrame(raf);resize?.disconnect()
      pane.replaceChildren()
      root.classList.remove('lake-live')
      root.classList.add('lake-still')
      label.textContent='西湖　·　静帧漫游'
      pane.setAttribute('aria-label','雪夜西湖静帧，方向键行舟。可拉近看局部。')
      root.querySelector('.lake-hint').textContent='沿下方水线行舟　·　切换六处取景'
      resize=new ResizeObserver(fit);resize.observe(pane);fit()
      raf=requestAnimationFrame(update)
    }
    if(glance||q>1.8)root.classList.add('lake-touched')
    caption()
    load().then(setup).catch(e=>{
      if(ended)return
      console.warn('雪湖',e)
      useStills()
    })
    return {snapshot,destroy(){
      ended=true;events.abort();cancelAnimationFrame(raf);resize?.disconnect();sound?.stop()
      scene?.traverse(o=>{
        o.geometry?.dispose()
        if(o.material)for(const m of [].concat(o.material)){m.map?.dispose();m.dispose()}
      })
      world?.dispose();renderer?.dispose();renderer?.forceContextLoss();root.remove()
    }}
  }
  return {mount}
})()
