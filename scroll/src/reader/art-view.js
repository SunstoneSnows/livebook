/* Each focus position refers to this edition of the scroll, including its mounting. */
(function () {
  'use strict'
  const works = {
    qianli: {
      title:'千里江山图', home:[.397,.5,1],
      places:[['水上长桥',.724,.827,1.95],['群峰叠翠',.398,.5,1],['远浦孤山',.218,.58,1.33]]
    },
    qingming: {
      title:'清明上河图', home:[.51,.34,1.2],
      places:[['郊野疏林',.831,.55,1.2],['虹桥过船',.51,.34,1.55],['城门车马',.182,.46,1.15]]
    },
    fuchun: {
      title:'富春山居图', home:[.78,.5,1],
      places:[['密林重峦',.783,.5,1],['平沙疏树',.58,.59,1.45],['隔水孤峰',.458,.5,1],['卷后题跋',.296,.5,1.24]]
    },
    chibi: {
      title:'后赤壁赋图', home:[.32,.46,1],
      places:[['庭院问酒',.77,.53,1.32],['赤壁山石',.634,.5,1],['孤鹤横江',.32,.46,1.14]]
    },
    xunyang: {
      title:'浔阳送别图', home:[.49,.707,1.35],
      places:[['松间白马',.925,.745,1.54],['舟中听曲',.494,.739,2.25],['渔舟远岫',.261,.654,1.32]]
    },
    banquet: {
      title:'韩熙载夜宴图', home:[.753,.5,1], narrow:[.733,.5,.96],
      places:[['听乐',.753,.5,1,.733],['观舞',.67,.5,1,.659],['暂歇',.581,.5,1,.575],['清吹',.478,.5,1,.48],['散宴',.375,.5,1,.374]]
    },
    zhiyin: {
      title:'伯牙鼓琴图', home:[.86,.5,.93],
      places:[['伯牙抚琴',.821,.54,1.62],['子期静听',.891,.578,1.55],['身后侍童',.929,.48,1.7],['卷后题跋',.506,.5,1]]
    },
    tingqin: {
      title:'听琴图', home:[.5,.67,.86],
      places:[['题诗与款',.568,.17,1.05],['松下抚琴',.585,.651,1.54],['听者神态',.507,.716,1.12]]
    }
  }
  const glyphs = {
    river:'<path d="M1.5 13.4c4.1 1.5 16.9 1.7 21-.7l-3 4.5H5.9zM5 14.2c.6-3 1.4-4.5 3.3-4.5h6c1.4.2 2.4 2.2 2.4 4.4m-8.4-4.4c1.6 0 2.2 2.4 2.2 4.4M2 20.2h7m3.6 0h8M16 4l4 10"/><circle cx="13.5" cy="4.4" r="2" fill="currentColor" stroke="none"/>',
    float:'<path d="M7 4.5 19 12 7 19.5z" fill="currentColor"/>',
    pause:'<path d="M8 5v14m8-14v14" stroke-width="3"/>',
    turn:'<path d="M3 9h13a5 5 0 1 1 0 10h-6M8 4 3 9l5 5"/>',
    hear:'<path d="M3 12v2m4.5-7v12M12 3v17m4.5-11v7m4.5-6v3"/>',
    ashore:'<path d="m5 5 14 14m0-14L5 19"/>',
    zoomIn:'<path d="M4 12h16m-8-8v16"/>',
    zoomOut:'<path d="M4 12h16"/>',
    full:'<path d="M8 4H3v5m13-5h5v5M8 20H3v-5m13 5h5v-5M6 9h12v6H6z"/>',
    reset:'<path d="M5 8a8 8 0 1 1-.5 7m.5-12v5h5"/>',
    trace:'<path d="M6.5 18.5c.6-4.3 10.4-1.5 11-6.5S5.8 10 6.6 5.5c.5-2.7 4.8-2.4 7-2.2" stroke-dasharray="1.9 2.3"/><circle cx="6.5" cy="19" r="2.3"/><path d="m17 1 3 3-3 3-3-3z"/>',
    ink:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 1 0 0 17z" fill="currentColor" stroke="none"/>',
    place:'<path d="m3 11 9-8 9 8-9 10z"/><circle cx="12" cy="11.5" r="2" fill="currentColor"/>'
  }
  function glyph(id) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[id]+'</svg>'
  }
  function action(id, label, caption='') {
    return '<button type="button" class="art-btn art-'+id+'" data-act="'+id+'" aria-label="'+label+'" title="'+label+'">'+glyph(id)+(caption?'<span>'+caption+'</span>':'')+'</button>'
  }
  const clamp = (v,min,max)=>Math.max(min,Math.min(max,v))
  const num = (n,fallback)=> Number.isFinite(n)?n:fallback

  // Seconds, centre on the original silk, scale. The route follows the painted
  // action from right to left. The mounting extends past both ends of the silk.
  const journey=[
    [0,.94,.49,1.36],[6,.922,.48,1.23],[13,.869,.48,1.01],
    [18,.83,.51,1.06],[23,.79,.695,1.48],[27,.77,.636,1.35],
    [32,.726,.557,1.18],[38,.681,.47,1.07],[43,.632,.46,1.21],
    [49,.58,.498,1.46],[53,.563,.47,1.28],[58,.533,.34,1.44],
    [64,.518,.298,1.81],[68,.507,.248,1.97],[72,.497,.35,1.43],
    [77,.473,.613,1.38],[82,.44,.557,1.15],[89,.387,.48,1.04],
    [96,.322,.51,1.16],[102,.259,.541,1.15],[108,.222,.64,1.41],
    [114,.182,.48,1.04],[120,.155,.612,1.52],[125,.133,.502,1.23],
    [131,.085,.55,1.18],[137,.061,.524,1.28]
  ]
  const verses=[
    [.927,'郊外','小桥那头，驮队从枝杈间走来。'],
    [.854,'村舍','隔着一片水，屋顶从树后露出来。'],
    [.806,'堤柳','柳树的枝条很细，树干却扭成了结。'],
    [.761,'村路','人马从树后转出来，又要进林子了。'],
    [.702,'河埠','两条船挨在岸边，跳板伸向人群。'],
    [.601,'泊船','一排排船舱，像不像岸上的屋子？'],
    [.552,'长橹','几个人俯下身，力气都用在一根橹上。'],
    [.526,'桥前','顺着船身往前看，桥洞够高吗？'],
    [.509,'船头','船上举起长篙，桥边有人探出身子。'],
    [.49,'虹桥','木梁层层相扣，水中不见桥墩。'],
    [.456,'桥市','摊棚下的人，得给车马留条路。'],
    [.367,'河湾','越过屋脊，水上的船渐渐远了。'],
    [.249,'街巷','从树下望过去，找找大车的轮子。'],
    [.199,'城外','路上挤满了车，桥头还有人歇脚。'],
    [.17,'城门','抬头看楼，沿着长梯再看回街上。'],
    [.142,'驼队','城门这边，双峰骆驼也挤进了人群。'],
    [.098,'酒楼','站在这座楼上，能望见多远？'],
    [0,'城中','挑担人穿过街心，往哪儿去了？']
  ]
  const duration=journey.at(-1)[0]
  // Shape-preserving Hermite tangents prevent overshoot in the narrow passages.
  function slope(i,k){
    const diff=j=>(journey[j+1][k]-journey[j][k])/(journey[j+1][0]-journey[j][0])
    if(!i||i===journey.length-1)return 0
    const a=diff(i-1),b=diff(i)
    return a*b>0?2*a*b/(a+b):0
  }
  function riverAt(time){
    let i=0
    while(i<journey.length-2&&journey[i+1][0]<time)i++
    const a=journey[i],b=journey[i+1],dt=b[0]-a[0],u=(time-a[0])/dt,v=1-u
    return [1,2,3].map(k=>a[k]+(b[k]-a[k])*u*u*(1+2*v)+dt*u*v*(slope(i,k)*v-slope(i+1,k)*u))
  }
  function timeAt(x){
    if(x>=journey[0][1])return 0
    if(x<=journey.at(-1)[1])return duration
    let lo=0,hi=duration
    for(let n=0;n<19;n++){
      const m=(lo+hi)/2
      if(riverAt(m)[0]>x)lo=m
      else hi=m
    }
    return (lo+hi)/2
  }

  // A deliberately synthetic, opt-in soundscape. No samples or spoken words.
  // Noise bands supply air, water and a distant street. Clusters of short,
  // spatially separated resonances suggest birds, oars and hooves.
  let owner=null
  function riverSound(readX,release){
    const ctx=new (window.AudioContext||window.webkitAudioContext)()
    const out=ctx.createGain()
    out.connect(ctx.destination)
    out.gain.value=0
    out.gain.setTargetAtTime(.45,ctx.currentTime,.45)
    const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*3.71),ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
    const rand=(low,high)=>low+(high-low)*Math.random()
    const bus=(gain,pan)=>{
      if(!ctx.createStereoPanner){gain.connect(out);return}
      const p=ctx.createStereoPanner()
      p.pan.value=pan;gain.connect(p).connect(out)
    }
    function band(hz,q,pan){
      const buf=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain()
      buf.buffer=noise;buf.loop=true
      filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q
      amp.gain.value=0
      buf.connect(filter).connect(amp);bus(amp,pan)
      buf.start(0,rand(0,3))
      return (v,f=hz)=>{
        amp.gain.setTargetAtTime(v,ctx.currentTime,.42)
        filter.frequency.setTargetAtTime(f,ctx.currentTime,.55)
      }
    }
    const wind=band(250,.6,-.3),water=band(980,.81,.53)
    const shore=band(1390,1.8,-.6),crowd=band(370,2,.15),steps=band(630,4,.33)
    function note(delay,hz,end,duration,v,pan,attack=.008){
      const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+delay
      osc.frequency.value=hz;osc.frequency.setValueAtTime(hz,t)
      osc.frequency.exponentialRampToValueAtTime(end,t+duration)
      amp.gain.setValueAtTime(0,t)
      amp.gain.linearRampToValueAtTime(v,t+attack)
      amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
      osc.connect(amp);bus(amp,pan)
      osc.start(t);osc.stop(t+duration+.01)
    }
    let next=0
    function drift(){
      if(window.Listening?.isPlaying()){release();return}
      const x=readX(),t=ctx.currentTime
      const wet=clamp(Math.min(.79-x,x-.335)*11,0,1)
      const town=clamp((.75-x)*4,0,1)
      wind(rand(.08,.18)*(1-town*.65),rand(175,340))
      water(wet*rand(.027,.105),rand(410,1260))
      shore(wet*rand(.014,.049),rand(930,1680))
      crowd(town*rand(.13,.28),rand(240,430))
      steps(town*rand(.042,.167),rand(450,870))
      if(t<next)return
      const pan=rand(-.77,.77)
      if(x>.745){
        const hz=rand(1600,2150)
        note(0,hz,hz*1.48,.193,.037,pan,.06)
        note(.177,hz*1.23,hz*.88,.23,.023,pan,.04)
        next=t+rand(3,8)
      }else if(wet>.32){
        note(0,201,151,.34,.048,pan)
        note(.024,376,282,.24,.019,pan)
        for(let i=0;i<19;i++){
          const h=rand(300,1300)
          note(rand(.12,.86),h,h*1.54,.075,rand(.004,.014),pan)
        }
        next=t+rand(1.65,3.85)
      }else{
        const pace=rand(.24,.37)
        for(let j=0;j<8;j++){
          const d=pace*j+(j%2?.09:0),v=.047*Math.sin(Math.PI*(j+1)/9)
          note(d,rand(147,213),92,.115,v,pan*(1-j/4))
          note(d,rand(350,500),284,.065,v*.47,pan*(1-j/4))
        }
        next=t+rand(4,7)
      }
    }
    const tick=setInterval(drift,310)
    ctx.resume().catch(()=>{if(owner===release)release()})
    drift()
    return {close(){
      clearInterval(tick)
      out.gain.cancelScheduledValues(ctx.currentTime)
      out.gain.setTargetAtTime(0,ctx.currentTime,.034)
      setTimeout(()=>ctx.close().catch(()=>{}),190)
    }}
  }

  function mount(host, {id,state=null,compact=false,pins=[],open}) {
    const f=window.ShanSilk?.folios[id]
    const work=works[id]||(f&&{title:DB[id].name,home:f.home,places:f.points.filter((_,i)=>i!==f.duet?.index).map(p=>p.slice(0,4))})
    if (!work) throw new Error('未找到画卷 '+id)
    const links=typeof open==='function'&&Array.isArray(pins) ? pins.filter(p=>
      p?.label && p.id && Number.isFinite(p.x) && Number.isFinite(p.y) &&
      p.x>=0 && p.x<=1 && p.y>=0 && p.y<=1) : []
    const root=document.createElement('div')
    const river=id==='qingming'
    const upright=id==='tingqin'
    root.className='art-view'+(compact?' art-compact':'')+(upright?' art-upright':'')+(links.length?' art-linked':'')+(river?' art-waterway':'')
    root.innerHTML = `
      <div class="art-stage" tabindex="0" role="group" aria-label="《${work.title}》，拖动画面或用方向键移动，滚轮或加减键缩放">
        <div class="art-layer"><img class="art-paint" draggable="false" alt="《${work.title}》"></div>
        <span class="art-status" role="status">展卷中…</span>
      </div>
      <div class="art-bar" role="group" aria-label="观画工具">
        ${river?action('river','沿汴河，从郊外走入城中','沿汴河')+'<div class="art-line">'+glyph('river')+'<div><b></b><span></span></div></div>':''}
        ${compact?'':'<div class="art-places">'+work.places.map(([name],i)=>'<button type="button" data-point="'+i+'">'+glyph('place')+name+'</button>').join('')+'</div>'}
        <div class="art-nav">
          <div class="art-map" role="group" aria-label="拖动取景框查看画卷不同位置">
            <img draggable="false" alt=""><i class="art-frame"></i>
          </div>
        </div>
        ${river?'<div class="art-helm">'+action('float','停下')+action('turn','反向','反向')+action('hear','开启环境声 · 合成演绎','听景')+'</div>':''}
        <div class="art-actions">
          ${action('zoomOut','缩小')}<span class="art-level" title="相对观画基准的比例"></span>${action('zoomIn','放大')}
          <i></i>${action('full','查看全幅','全幅')}${action('reset','恢复初始视角')}
          <i></i>${action('ink','切换黑白与原色','看明暗')}
          ${river?action('ashore','结束漫游，在此处静看','静看'):''}
          ${links.length?action('trace','循迹，显示或隐藏画中线索','循迹'):''}
        </div>
      </div>`
    const $=s=>root.querySelector(s)
    const stage=$('.art-stage'), pic=$('.art-paint'), bar=$('.art-bar')
    const map=$('.art-map'),frame=$('.art-frame'),overview=$('.art-map img')
    const status=$('.art-status'), level=$('.art-level'), ink=$('.art-ink'), full=$('.art-full')
    const places=[...root.querySelectorAll('[data-point]')]
    const zoomIn=$('.art-zoomIn'),zoomOut=$('.art-zoomOut')
    if(upright)stage.append($('.art-nav'))
    const aborter=new AbortController()
    const on=(el,event,handler,extra={})=>el.addEventListener(event,handler,{...extra,signal:aborter.signal})
    const pointers=new Map()
    const traceButton=$('.art-trace')
    let trace=state?.trace!==false
    const markers=links.map(link=>{
      const pin=document.createElement('button')
      pin.type='button'
      pin.className='art-pin'
      pin.hidden=true
      pin.setAttribute('aria-label','循迹 · '+link.label)
      pin.title=link.label
      pin.innerHTML='<i aria-hidden="true"></i><span><b></b><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" aria-hidden="true"><path d="M2 10 10 2M3 2h7v7"/></svg></span>'
      pin.querySelector('b').textContent=link.label
      stage.append(pin)
      const tick=document.createElement('i')
      tick.className='art-tick'
      tick.style.cssText='left:'+100*link.x+'%;top:'+100*link.y+'%'
      map.append(tick)
      on(pin,'click',event=>{
        event.stopPropagation()
        stop()
        open(link.id)
      })
      return {pin,link}
    })
    function traceMode(){
      if(!traceButton)return
      root.classList.toggle('art-tracing',trace)
      traceButton.setAttribute('aria-pressed',String(trace))
      traceButton.title=trace?'隐藏画中线索':'循迹 · 显示画中线索'
    }
    // Pins stay in image coordinates. Lay their labels out in screen coordinates
    // so a zoom never changes type size or covers a neighbouring anchor.
    function mark(dw,dh){
      if(!links.length||!trace)return
      const slim=compact||w<500||h<360
      const dy=slim?45:63, height=slim?25:30
      const visible=[]
      const rects=[]
      for(const {pin,link} of markers){
        const px=w/2+(link.x-x)*dw,py=h/2+(link.y-y)*dh
        pin.hidden=px<0||py<0||px>w||py>h
        if(pin.hidden)continue
        rects.push([px-17,py-17,px+17,py+17])
        visible.push({px,py,pin,link})
      }
      if(upright)rects.push([w-Math.min(w*.16+14,107),h-Math.min(h*.36+14,226),w,h])
      for(const {px,py,pin,link} of visible){
        const width=Math.min(w-16,slim?145:215,link.label.length*(slim?13:15)+(slim?29:37))
        const left=clamp(px-width/2,8,w-width-8)-px
        // Below the instruments, leave the faces of the listeners unobstructed.
        const below=(id==='banquet'||id==='tingqin')&&link.y>.4
        const candidates=below?[dy,dy+height+4,-dy,-dy-height-4]:[-dy,dy,-dy-height-4,dy+height+4]
        let offset=candidates.find(d=>{
          const t=py+d-height/2,b=t+height,l=px+left,r=l+width
          return t>3&&b<h-3&&!rects.some(([x1,y1,x2,y2])=>l<x2&&r>x1&&b>y1&&t<y2)
        })
        const crowded=offset===undefined
        offset=offset??(py<h/2 ? dy : -dy)
        const t=py+offset-height/2
        rects.push([px+left-3,t-2,px+left+width+3,t+height+2])
        pin.classList.toggle('art-crowded',crowded)
        pin.classList.toggle('art-below',offset>0)
        pin.style.cssText='transform:translate3d('+px+'px,'+py+'px,0);--art-pin-x:'+left+'px;--art-pin-y:'+offset+'px;--art-pin-width:'+width+'px;--art-pin-height:'+height+'px;--art-stem:'+Math.abs(offset)+'px;--art-stem-top:'+Math.min(offset,0)+'px'
      }
    }
    let iw=0,ih=0,w=0,h=0,unit=1,min=0,max=5
    let [x,y,zoom]=work.home
    let first=!state
    if (state) {
      x=num(state.x,x);y=num(state.y,y);zoom=num(state.zoom,zoom)
    }
    let mono=!!state?.mono, fitted=!!state?.full
    let tween=0, dead=false, miniDrag=null
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
    // Only this scroll has a directed path. All manual input still uses go(),
    // so stopping to look never switches images or loses the current crop.
    let cruise=false,running=false,direction=1,time=0,raf=0,last=0,blend=null
    let sound=null,verse=null,notice=0
    const play=$('.art-float'),turn=$('.art-turn'),hear=$('.art-hear'),launch=$('.art-river')
    function transport(){
      const ended=time===(direction>0?duration:0)
      const title=running?'停下':ended?'重游':'继续'
      play.innerHTML=glyph(running?'pause':'float')+'<span>'+title+'</span>'
      play.title=title+'（空格）'
      play.setAttribute('aria-label',play.title)
      turn.title=direction>0?'转向郊外':'转向城中'
      turn.setAttribute('aria-label',turn.title)
      root.classList.toggle('art-sailing',running)
      root.classList.toggle('art-returning',direction<0)
    }
    function caption(){
      const now=verses.find(v=>x>=v[0])
      if(now===verse)return
      verse=now
      const el=$('.art-line')
      el.querySelector('b').textContent=now[1]
      el.querySelector('span').textContent=now[2]
      if(!reduced.matches)el.animate([{opacity:.26,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:620})
    }
    function pause(){
      if(!running)return
      running=false
      cancelAnimationFrame(raf)
      transport()
    }
    function glide(now){
      if(!running||dead)return
      const dt=clamp((now-last)/1000,0,.08)
      last=now
      if(document.hidden||root.closest('[inert]')||!w||!h){
        raf=requestAnimationFrame(glide)
        return
      }
      // On a phone, limit distance travelled per frame to keep small figures legible.
      const [,,s]=riverAt(time)
      const speed=clamp(w/(iw*unit*s*.063),.53,1.12)
      time=clamp(time+direction*dt*speed,0,duration)
      ;[x,y,zoom]=riverAt(time)
      if(blend){
        const t=clamp((now-blend.t)/840,0,1),r=1-t*t*(3-2*t)
        x+=blend.dx*r;y+=blend.dy*r;zoom*=Math.pow(blend.dz,r)
        if(t===1)blend=null
      }
      render()
      if(time===(direction>0?duration:0))pause()
      else raf=requestAnimationFrame(glide)
    }
    function sail(start=false){
      stop()
      if(!start)time=timeAt(x)
      const restart=start||time===(direction>0?duration:0)
      if(restart)time=direction>0?0:duration
      const [cx,cy,z]=riverAt(time)
      fitted=first=false
      last=performance.now()
      blend=restart||reduced.matches?null:{t:last,dx:x-cx,dy:y-cy,dz:zoom/z}
      if(restart&&!reduced.matches)pic.parentElement.animate([{opacity:.28},{opacity:1}],{duration:650})
      zoomIn.disabled=zoomOut.disabled=false
      running=true
      transport()
      glide(last)
    }
    function launchRiver(){
      if(!iw)return
      cruise=true;direction=1
      root.classList.add('art-cruise')
      resize();sail(true)
      stage.focus({preventScroll:true})
    }
    function leaveRiver(){
      stop();hush()
      cruise=false
      root.classList.remove('art-cruise')
      resize()
      launch.focus({preventScroll:true})
    }
    function hush(){
      if(!hear)return
      clearTimeout(notice)
      sound?.close();sound=null
      if(owner===hush)owner=null
      hear.setAttribute('aria-pressed','false')
      hear.querySelector('span').textContent='听景'
      hear.title='开启环境声 · 合成演绎'
      hear.setAttribute('aria-label',hear.title)
    }
    function hearRiver(){
      if(sound){hush();return}
      function hint(msg){
        clearTimeout(notice)
        hear.querySelector('span').textContent=msg
        hear.title=msg
        notice=setTimeout(hush,2300)
      }
      if(window.Listening?.isPlaying()||document.querySelector('.qin-demo[aria-pressed=true]'))return hint('请先停乐')
      clearTimeout(notice)
      owner?.()
      try{sound=riverSound(()=>x,hush)}
      catch{return hint('声音不可用')}
      owner=hush
      hear.setAttribute('aria-pressed','true')
      hear.title='关闭环境声 · 合成演绎'
      hear.setAttribute('aria-label',hear.title)
      hear.querySelector('span').textContent='静音'
    }
    if(river){
      launch.disabled=true
      hush()
      on(document,'visibilitychange',()=>{if(document.hidden)hush()})
      on(document,'play',e=>{if(sound&&e.target instanceof HTMLMediaElement)hush()},{capture:true})
      on(document,'pointerdown',e=>{if(sound&&e.target.closest('.qin-strings,.qin-demo,.night-audio,[data-listen=play]'))hush()},{capture:true})
      on(document,'keydown',e=>{
        if(sound&&/^[1-7]$/.test(e.key)&&document.querySelector('.qin-room'))hush()
        if(!cruise||root.closest('[inert]')||e.ctrlKey||e.altKey||e.metaKey)return
        if(e.key===' '&&!e.repeat&&(e.target===stage||e.target===document.body)){
          e.preventDefault()
          running?pause():sail()
        }
      })
    }
    function stop(){cancelAnimationFrame(tween);tween=0;pause()}
    function constrain(cx,cy,z) {
      z=clamp(z,min,max)
      const dx=Math.min(.5,w/(2*iw*unit*z)), dy=Math.min(.5,h/(2*ih*unit*z))
      return [clamp(cx,dx,1-dx),clamp(cy,dy,1-dy),z]
    }
    function render() {
      if(!iw||!h||!w||dead)return
      ;[x,y,zoom]=constrain(x,y,fitted?min:zoom)
      const scale=zoom*unit
      const dw=iw*scale,dh=ih*scale
      pic.style.transform='translate3d('+(w/2-x*dw)+'px,'+(h/2-y*dh)+'px,0) scale('+scale+')'
      if(cruise)caption()
      else mark(dw,dh)
      const fw=Math.min(w/dw,1),fh=Math.min(h/dh,1)
      frame.style.cssText='width:'+fw*100+'%;height:'+fh*100+'%;left:'+(x-fw/2)*100+'%;top:'+(y-fh/2)*100+'%'
      if(cruise){
        if(!running){
          const ended=direction>0?x<=journey.at(-1)[1]:x>=journey[0][1]
          if(ended!==(time===(direction>0?duration:0))){time=timeAt(x);transport()}
          zoomIn.disabled=zoom>=max-.001;zoomOut.disabled=zoom<=min+.00001
        }
        const label=Math.round(zoom*100)+'%'
        if(level.textContent!==label)level.textContent=label
        return
      }
      const atMin=zoom<=min+.00001
      full.setAttribute('aria-pressed',String(atMin))
      full.title=atMin?'返回局部':'查看全幅'
      full.setAttribute('aria-label',full.title)
      zoomIn.disabled=zoom>=max-.001;zoomOut.disabled=atMin
      level.textContent=(Math.max(1,Math.round(zoom*100)))+'%'
      let active=-1, nearest=.36
      places.forEach((_,i)=>{
        const [px,py]=place(i)
        const distance=Math.hypot((x-px)/fw,(y-py)/fh)
        if(!atMin&&distance<nearest){nearest=distance;active=i}
      })
      places.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)))
    }
    function mode(){
      root.classList.toggle('art-mono',mono)
      ink.setAttribute('aria-pressed',String(mono))
      ink.querySelector('span').textContent=mono?'看原色':'看明暗'
    }
    function resize(){
      if(dead)return
      w=stage.clientWidth;h=stage.clientHeight
      if(!w||!h||!iw)return
      unit=upright? Math.min(w,h*1.42)/iw : Math.min(h,w*1.11)/ih
      min=Math.min(w/iw,h/ih)/unit
      max=Math.max(2.25,Math.min(9,3.2/unit))
      if(first){
        first=false
        ;[x,y,zoom]=opening()
      }
      render()
    }
    function go(cx,cy,z,animate=false,fit=false){
      first=false
      stop()
      fitted=fit
      if(!w||!h||!iw) {x=cx;y=cy;zoom=z;return}
      const [tx,ty,tz]=constrain(cx,cy,fit?min:z)
      fit = fit || tz<=min+.00001
      fitted=fit
      if (!animate||reduced.matches){
        x=tx;y=ty;zoom=tz;render();return
      }
      const a=x,b=y,c=zoom,start=performance.now()
      // Pull back a little when crossing several screenfuls of a handscroll.
      const travel=Math.hypot((a-tx)*iw/w,(b-ty)*ih/h)*unit*Math.min(c,tz)
      const pullback=Math.max(0,Math.log(travel/1.8))
      const duration=380+Math.min(380,145*pullback)
      fitted=false
      function step(now){
        if(dead)return
        const t=clamp((now-start)/duration,0,1),r=t*t*(3-2*t)
        x=a+(tx-a)*r;y=b+(ty-b)*r
        zoom=c*Math.pow(tz/c,r)*Math.exp(-pullback*Math.sin(Math.PI*r))
        if(t===1)fitted=fit
        render()
        tween=t<1?requestAnimationFrame(step):0
      }
      step(start)
    }
    function focus(cx,cy,z=1){go(num(cx,.5),num(cy,.5),num(z,1),true)}
    function opening(){return work.narrow&&w/h<1.75 ? work.narrow : work.home}
    function place(i){
      const [,cx,cy,scale,narrow]=work.places[i]
      return [narrow!==undefined&&w/h<1.75?narrow:cx,cy,scale]
    }
    function home(){focus(...opening())}
    function fit(){go(.5,.5,min,true,true)}
    function move(dx,dy) { go(x-dx/(iw*unit*zoom),y-dy/(ih*unit*zoom),zoom) }
    function transform(px,py,nx,ny,factor) {
      const z=clamp(zoom*factor,min,max)
      go(x+((px-w/2)/zoom-(nx-w/2)/z)/(iw*unit),
         y+((py-h/2)/zoom-(ny-h/2)/z)/(ih*unit),z,false,z===min)
    }
    const local=e=>{
      const rect=stage.getBoundingClientRect()
      return {x:e.clientX-rect.left,y:e.clientY-rect.top}
    }
    function gesture(){
      const [a,b]=pointers.values()
      return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:{...a,d:1}
    }
    on(stage,'pointerdown',e=>{
      if(!iw||e.button!==0||pointers.size>=2||map.contains(e.target)||e.target.closest('.art-pin'))return
      stop();stage.focus({preventScroll:true});stage.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId,local(e))
      stage.classList.add('art-moving')
    })
    on(stage,'pointermove',e=>{
      if(!pointers.has(e.pointerId))return
      const p=gesture()
      pointers.set(e.pointerId,local(e))
      const n=gesture()
      transform(p.x,p.y,n.x,n.y,n.d/p.d)
    })
    function end(e){
      pointers.delete(e.pointerId)
      if(!pointers.size)stage.classList.remove('art-moving')
    }
    for(const ev of ['pointerup','pointercancel','lostpointercapture']) on(stage,ev,end)
    on(stage,'wheel',e=>{
      if(!iw)return
      e.preventDefault();e.stopPropagation()
      const d=e.deltaMode===1?16:e.deltaMode===2?h:1
      if(!e.ctrlKey&&(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))) {
        move(-(e.deltaX||e.deltaY)*d,0);return
      }
      const p=local(e)
      transform(p.x,p.y,p.x,p.y,Math.exp(-clamp(e.deltaY*d*(e.ctrlKey ? .011 : .0026),-.52,.52)))
    },{passive:false})
    on(stage,'dblclick',e=>{
      if(!iw||map.contains(e.target)||e.target.closest('.art-pin'))return
      const p=local(e)
      transform(p.x,p.y,p.x,p.y,zoom>max*.8 ? .5 : 2)
    })
    on(stage,'keydown',e=>{
      if(!iw||e.metaKey||e.altKey||e.ctrlKey)return
      const act={'ArrowLeft':()=>move(w*.12,0),'ArrowRight':()=>move(-w*.12,0),
        'ArrowUp':()=>move(0,h*.12),'ArrowDown':()=>move(0,-h*.12),
        '+':()=>focus(x,y,zoom*1.4),'=':()=>focus(x,y,zoom*1.4),'-':()=>focus(x,y,zoom/1.4),'0':fit,Home:home}[e.key]
      if(act){e.preventDefault();e.stopPropagation();act()}
    })
    function inMap(e){
      const rect=map.getBoundingClientRect()
      return {x:(e.clientX-rect.left)/rect.width,y:(e.clientY-rect.top)/rect.height}
    }
    function scrub(e){
      if(miniDrag?.id!==e.pointerId)return
      const p=inMap(e)
      go(p.x-miniDrag.dx,p.y-miniDrag.dy,miniDrag.z)
    }
    on(map,'pointerdown',e=>{
      if(e.button||!iw||miniDrag)return
      e.stopPropagation();stop()
      const p=inMap(e),wide=zoom<=min+.00001
      const grab=e.target===frame&&!wide
      miniDrag={id:e.pointerId,dx:grab?p.x-x:0,dy:grab?p.y-y:0,z:wide?1:zoom}
      map.setPointerCapture(e.pointerId)
      scrub(e)
    })
    on(map,'pointermove',scrub)
    for(const ev of ['pointerup','pointercancel','lostpointercapture']) on(map,ev,e=>{
      if(miniDrag?.id===e.pointerId)miniDrag=null
    })
    on(bar,'click',e=>{
      const b=e.target.closest('button')
      if(!b)return
      e.stopPropagation()
      if(b.dataset.point!==undefined){focus(...place(+b.dataset.point));return}
      switch(b.dataset.act) {
        case 'river':launchRiver();break
        case 'float': running?pause():sail();break
        case 'turn':direction*=-1;sail();break
        case 'hear':hearRiver();break
        case 'ashore':leaveRiver();break
        case 'zoomIn':focus(x,y,zoom*1.45);break
        case 'zoomOut':focus(x,y,zoom/1.45);break
        case 'full': zoom<=min+.00001?home():fit();break
        case 'reset':home();break
        case 'ink':mono=!mono;mode();break
        case 'trace':trace=!trace;traceMode();render();break
      }
    })
    on(pic,'load',async()=>{
      // WebKit may still be decoding a long JPEG when its load event fires.
      if (pic.decode) await pic.decode().catch(()=>{})
      if (dead) return
      iw=pic.naturalWidth;ih=pic.naturalHeight
      pic.style.width=iw+'px';pic.style.height=ih+'px'
      status.hidden=true
      if(launch)launch.disabled=false
      resize();root.classList.add('art-ready')
    })
    on(pic,'error',()=>{status.textContent='画卷未能载入，请检查图像文件。'})
    host.appendChild(root)
    const observer=new ResizeObserver(resize)
    observer.observe(stage)
    mode();traceMode()
    overview.src=pic.src=window.ASTRA_ART?.[id]||'art/'+id+'.jpg'
    return {
      home,focus,
      snapshot(){return {x,y,zoom,mono,full:fitted,...(links.length?{trace}:{})}},
      destroy(){dead=true;stop();hush();aborter.abort();observer.disconnect();pointers.clear();root.remove()}
    }
  }
  window.ArtView={mount}
})()
