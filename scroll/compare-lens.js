/* A reversible comparison of two digital reproductions. The two ArtView
   instances retain their own crop, colour mode and backing images. */
window.CompareLens=(()=>{
  'use strict'
  const marks={
    lens:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M6 10a4 4 0 0 1 4-4',
    wipe:'M12 2v20M8 5H3v14h5M16 5h5v14h-5M8 9l-3 3 3 3M16 9l3 3-3 3',
    swap:'M3 8h17l-4-4M21 16H4l4 4',
    sync:'M10 14a4 4 0 0 1 0-6l4-4a4.25 4.25 0 0 1 6 6l-2 2M14 10a4 4 0 0 1 0 6l-4 4a4.25 4.25 0 0 1-6-6l2-2',
    pan:'M12 2v20M9 5l3-3 3 3M9 19l3 3 3-3M2 12h20M5 9l-3 3 3 3M19 9l3 3-3 3',
    reset:'M4 9a8.4 8.4 0 1 1 0 6M4 4v5h5',
    size:'M5 19 19 5M11 5h8v8M5 11v8h8'
  }
  const glyph=key=>marks[key]?'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+marks[key]+'"/></svg>':icon(key,17)
  const control=(cmd,label,symbol,text='')=>'<button type="button" data-optic="'+cmd+'" title="'+label+'" aria-label="'+label+'">'+(symbol?glyph(symbol):'')+(text?'<span>'+text+'</span>':'')+'</button>'
  // Pairs refer to the web images, whose margins and colophons differ.
  const routes=[
    ['山峰','去掉颜色，山的远近还看得出吗？',{qianli:[.400,.5,1],fuchun:[.789,.5,1.08]}],
    ['山脚','沿山脚找一找，哪里靠色块分层，哪里靠墨点聚成林？',{qianli:[.41,.784,2.24],fuchun:[.775,.77,2.26]}],
    ['水岸','把镜子移到水上，看看小舟四周留下多少空处。',{qianli:[.229,.784,2.22],fuchun:[.536,.78,2.15]}],
    ['桥身','沿桥面划过去。哪座桥下密布桥墩，哪座桥让大船穿行？',{qianli:[.721,.79,2.25],qingming:[.51,.31,1.58]}],
    ['船与岸','一边数数船舱，一边找水面上最小的船。',{qianli:[.229,.79,2.36],qingming:[.631,.49,1.39]}],
    ['听者','顺着听者的目光，能找到哪一双手？',{banquet:[.73,.54,1.42],tingqin:[.576,.66,1.55],xunyang:[.5,.73,3.3]}],
    ['江舟','同在舟中，画家给船上的人留下多大位置？',{xunyang:[.495,.719,1.98],chibi:[.311,.499,1.4],qingming:[.51,.357,1.45]}]
  ]
  const lin=Array.from({length:256},(_,n)=>n<11?n/3294.6:((n/255+.055)/1.055)**2.4)
  // A small sampling aperture. Chips are the means of five equal populations
  // ordered by relative luminance. L* describes the mean luminance of the crop.
  function palette(g,p,x,y,r){
    const d=72
    g.clearRect(0,0,d,d)
    g.drawImage(p.img,(x-r-p.left)/p.s,(y-r-p.top)/p.s,2*r/p.s,2*r/p.s,0,0,d,d)
    const rgba=g.getImageData(0,0,d,d).data,points=[]
    let Y=0
    for(let i=0;i<d*d;i++){
      if((i%d-35.5)**2+((i/d|0)-35.5)**2>36**2||rgba[i*4+3]<235)continue
      const a=rgba[i*4],b=rgba[i*4+1],c=rgba[i*4+2]
      const l=.2126*lin[a]+.7152*lin[b]+.0722*lin[c]
      points.push([l,a,b,c]);Y+=l
    }
    if(!points.length)return null
    Y/=points.length
    points.sort((a,b)=>a[0]-b[0])
    const colors=Array.from({length:5},(_,j)=>{
      const a=Math.floor(j*points.length/5),b=Math.max(a+1,Math.floor((j+1)*points.length/5))
      const color=[0,0,0]
      for(let i=a;i<b;i++)for(let k=0;k<3;k++)color[k]+=points[i][k+1]
      return 'rgb('+color.map(v=>Math.round(v/(b-a))).join(',')+')'
    })
    return {colors,L:Math.round(Y>.008856?116*Math.cbrt(Y)-16:903.3*Y)}
  }
  // Screen-space Sobel, intentionally kept separate from the photographic mode.
  // The edge layer is cached during lens movement.
  function contours(g,w,h){
    const im=g.getImageData(0,0,w,h),a=im.data,y=new Uint8Array(w*h)
    for(let i=0,j=0;i<a.length;i+=4,j++)y[j]=(54*a[i]+183*a[i+1]+19*a[i+2])>>8
    for(let i=0;i<y.length;i++){
      const j=i*4
      if(!a[j+3])continue
      let k=0
      if(i>w&&i<y.length-w-1&&i%w&&i%w!==w-1){
        const v=y[i+w+1]-y[i-w-1],u=y[i+w-1]-y[i-w+1]
        const x=v-u+2*(y[i+1]-y[i-1]),z=v+u+2*(y[i+w]-y[i-w])
        k=clamp((Math.abs(x)+Math.abs(z)-6)*1.45,0,210)
      }
      a[j]=248-k;a[j+1]=239-.94*k;a[j+2]=218-.85*k
    }
    g.putImageData(im,0,0)
  }

  function mount(root,items,views){
    const panes=[...root.children],imgs=panes.map(el=>el.querySelector('.art-paint'))
    const ids=items.map(it=>it.id)
    const presets=routes.filter(([, ,coords])=>ids[0]!==ids[1]&&ids.every(id=>coords[id]))
    const enter=make('button','optic-open hud',glyph('lens')+'叠照')
    enter.title='取两幅画的局部，用透镜叠照'
    root.classList.add('optic-pair')
    root.append(enter)
    let controller,disposed=false
    function close(){
      controller?.destroy()
      controller=null
      panes.forEach(p=>p.inert=false)
      enter.hidden=false
      if(!disposed)enter.focus({preventScroll:true})
    }
    function launch(saved){
      if(controller||disposed)return
      panes.forEach(p=>{
        p.querySelector('.art-sailing .art-float')?.click()
        p.inert=true
      })
      enter.hidden=true
      controller=inspect(root,ids,imgs,views.map(v=>v.snapshot()),presets,close,saved)
    }
    enter.onclick=()=>launch()
    if(items[0].lens)launch(items[0].lens)
    return {
      get active(){return !!controller},
      snapshot:()=>controller?.snapshot(),
      destroy(){disposed=true;controller?.destroy()}
    }
  }

  function inspect(root,ids,imgs,original,presets,close,saved={}){
    const life=new AbortController()
    const on=(el,key,fn,capture=false)=>track(life,el,key,fn,{capture,passive:false})
    const papers=ids.map((id,i)=>({id,img:imgs[i],o:DB[id],dirty:true}))
    const panel=make('section','optic','<div class="optic-top hud">'+
      control('close','收镜，回到原并置','small','收镜')+
      '<div class="optic-tabs">'+control('lens','用圆镜看另一幅画','lens','透镜')+control('wipe','左右擦看','wipe','擦看')+'</div>'+
      '<div class="optic-relate">'+control('swap','交换底图和镜中图','swap','换位')+control('sync','同时移动和缩放两幅画','sync','联动')+'</div>'+
      '<div class="optic-tabs">'+control('color','数字图原色',null,'原色')+control('gray','同时去色',null,'明暗')+control('edge','计算明暗变化的边缘',null,'轮廓')+'</div>'+
      '<div class="optic-relate">'+control('reset','恢复初始取景','reset')+control('info','叠照方法与画作出处','info')+'</div></div>'+
      '<div class="optic-field" tabindex="0" role="group" aria-label="拖动镜面或分界线。方向键移动镜面，加减键缩放画面。">'+
      '<canvas></canvas><canvas></canvas><div class="optic-ring"><b title="拖动调整镜径">'+glyph('size')+'</b><strong title="拖动镜中画面">'+glyph('pan')+'</strong><i>'+glyph('swap')+'</i></div>'+
      '<div class="optic-load" role="status">展卷中…</div></div>'+
      '<div class="optic-foot hud"><div class="optic-prompt">'+
      '<em>数字叠照</em>'+presets.map(([name],i)=>control('point'+i,'对照'+name,null,name)).join('')+
      '<span aria-live="polite"></span></div><div class="optic-papers">'+
      papers.map(({o},i)=>'<div class="optic-item"><b></b><a href="'+o.source+'" title="'+o.tag+' · '+o.sourceName+'" target="_blank" rel="noopener">'+o.name+glyph('external')+'</a>'+
      '<div class="optic-map" tabindex="0" role="group" aria-label="拖动调整《'+o.name+'》取景，方向键平移"><img draggable="false" alt=""><i></i></div>'+
      '<div class="optic-sample" title="同一区域的数字取色和明度 L*"><i></i><i></i><i></i><i></i><i></i><small></small></div>'+
      '<div class="optic-step">'+control('out'+i,'缩小《'+o.name+'》','minus')+control('in'+i,'放大《'+o.name+'》','add')+'</div></div>').join('')+
      '</div></div><aside class="optic-info hud" hidden>'+control('info','关闭说明','close')+
      '<h2>数字叠照</h2><p>拖动圆镜，或用「擦看」推开两幅画。拉动镜沿的斜箭头调整镜径，拖十字箭头移动镜中画面。下方小图可以单独取景。开启「联动」后，两幅画一起移动和缩放。</p>'+
      '<p>两处取景的位置和比例可以自由调整。轮廓按屏幕上的明暗变化计算，纸纹、压缩痕迹也会显现。</p>'+
      '<p class="optic-method">色条采自镜下同一范围，擦看时取分界线中央。将像素按亮度分成五等份，各取平均色。L* 由平均相对亮度换算，0 为黑，100 为白。仅比较数字图，不能用于鉴定原作颜色。</p>'+
      papers.map(({o})=>'<a href="'+o.source+'" target="_blank" rel="noopener">《'+o.name+'》　'+o.sourceName+' ↗<small>'+o.tag+' · '+o.material+'</small></a>').join('')+'<a href="art/SOURCES.md" target="_blank" rel="noopener">数字图像来源与尺寸 ↗</a></aside>')
    panel.setAttribute('aria-label','两画数字叠照')
    root.append(panel)
    const $=s=>panel.querySelector(s),key=k=>$('[data-optic="'+k+'"]')
    const field=$('.optic-field'),ring=$('.optic-ring'),help=$('.optic-info')
    const sample=document.createElement('canvas')
    sample.width=sample.height=72
    const sampler=sample.getContext('2d',{willReadFrequently:true})
    const points=new Map()
    let w=0,h=0,rad=0,x=0,y=0,active=0,mode='lens',tone='color',linked=false,flipped=false
    let u=.5,v=.5,r=.352,place=-1,raf=0,timer=0,readable=true,ready=false
    const main=()=>flipped?1:0
    const labels=()=>mode==='lens'?['底','镜']:['左','右']
    const helpState=()=>{help.hidden=!help.hidden;key('info').setAttribute('aria-expanded',String(!help.hidden))}
    function restore(state={}){
      mode=state.mode||'lens';tone=state.tone||'color'
      linked=!!state.linked;flipped=!!state.flipped
      u=state.u??.5;v=state.v??.5;r=state.r??.352;place=state.place??-1
      papers.forEach((p,i)=>{
        const crop=state.crops?.[i]||original[i]
        Object.assign(p,{x:crop.x,y:crop.y,z:crop.z||crop.zoom,dirty:true})
      })
      if(place===-1)place=presets.findIndex(([,,views])=>papers.every(p=>{
        const [a,b,z]=views[p.id]
        return Math.abs(p.x-a)<.006&&Math.abs(p.y-b)<.065&&Math.abs(p.z-z)<.22
      }))
      ui()
    }
    function ui(){
      panel.dataset.mode=mode
      panel.dataset.tone=tone
      for(const k of ['lens','wipe','color','gray','edge','sync'])key(k).setAttribute('aria-pressed',String(k===mode||k===tone||(k==='sync'&&linked)))
      presets.forEach((_,i)=>key('point'+i).setAttribute('aria-pressed',String(i===place)))
      const cue=presets[place]?.[1]||(mode==='lens'?'拖动圆镜比照两画，拖下方小图单独取景。':'拖动分界线看左右两幅画，拖动画面分别取景。')
      $('.optic-prompt>span').textContent=tone==='edge'?'屏幕明暗边缘示意，含纸纹与图像噪点。':cue
      $('.optic-prompt em').textContent=tone==='edge'?'轮廓分析':'数字叠照'
      papers.forEach((p,i)=>{
        const front=i!==main()
        p.canvas.classList.toggle('optic-clip',front)
        p.row.classList.toggle('optic-second',front)
        p.row.querySelector('b').textContent=labels()[+front]
      })
      draw()
    }

    function geometry(p){
      const iw=p.img.naturalWidth,ih=p.img.naturalHeight
      const unit=iw>ih?h/ih:Math.min(w,1.42*h)/iw
      p.min=Math.min(w/iw,h/ih)/unit
      p.max=Math.max(3.3,Math.min(11,4/unit))
      p.z=clamp(p.z,p.min,p.max)
      p.s=p.z*unit
      const fw=Math.min(1,w/(iw*p.s)),fh=Math.min(1,h/(ih*p.s))
      p.x=clamp(p.x,fw*.5,1-fw*.5)
      p.y=clamp(p.y,fh*.5,1-fh*.5)
      p.left=w/2-p.x*iw*p.s;p.top=h/2-p.y*ih*p.s
      p.frame.style.cssText='left:'+100*(p.x-fw/2)+'%;top:'+100*(p.y-fh/2)+'%;width:'+100*fw+'%;height:'+100*fh+'%'
    }
    function paint(p){
      geometry(p)
      const dpr=tone==='edge'?Math.min(1.1,1280/w):Math.min(2,devicePixelRatio,3600/w,2400/h)
      const c=p.canvas,g=p.g
      const cw=Math.max(1,Math.round(w*dpr)),ch=Math.max(1,Math.round(h*dpr))
      if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
      g.setTransform(cw/w,0,0,ch/h,0,0)
      g.clearRect(0,0,w,h)
      g.drawImage(p.img,-p.left/p.s,-p.top/p.s,w/p.s,h/p.s,0,0,w,h)
      if(tone==='edge')contours(g,cw,ch)
      p.dirty=false
    }
    function sampleColors(){
      if(!readable||life.signal.aborted)return
      try{
        for(const p of papers){
          const m=palette(sampler,p,x,y,mode==='lens'?rad:Math.min(w,h)*.183)
          p.sample.style.visibility=m?'visible':'hidden'
          if(!m)continue
          m.colors.forEach((col,i)=>p.sample.children[i].style.background=col)
          p.sample.lastChild.textContent='L* '+m.L
          p.sample.title='数字图局部取色 · 明度 L* '+m.L+' / 100'
        }
      }catch{
        noPixels()
      }
    }
    function render(){
      raf=0
      if(!ready||!w||!h)return
      rad=r*Math.min(w,h)
      x=clamp(u*w,8,w-8)
      y=mode==='wipe'?h/2:clamp(v*h,8,h-8)
      field.style.cssText='--ox:'+x+'px;--oy:'+y+'px;--or:'+rad+'px'
      ring.classList.toggle('west',x+rad*.71>w-23)
      ring.classList.toggle('north',y+rad*.71>h-23)
      ring.classList.toggle('east',x-rad*.71<23)
      for(const p of papers)if(p.dirty)paint(p)
      clearTimeout(timer)
      timer=setTimeout(sampleColors,75)
    }
    function draw(){
      if(!raf)raf=requestAnimationFrame(render)
    }
    function changeTone(next){
      tone=next
      papers.forEach(p=>p.dirty=true)
      ui()
    }
    function changed(){
      if(place!==-1){place=-1;ui()}
      draw()
    }
    function move(i,dx,dy,factor=1,px=w/2,py=h/2,both=linked){
      if(!ready)return
      active=i
      for(const [j,p] of papers.entries())if(i===j||both){
        geometry(p)
        const f=clamp(p.z*factor,p.min,p.max)/p.z
        p.x+=((px-w/2)*(1-1/f)-dx/f)/(p.img.naturalWidth*p.s)
        p.y+=((py-h/2)*(1-1/f)-dy/f)/(p.img.naturalHeight*p.s)
        p.z*=f
        geometry(p)
        p.dirty=true
      }
      changed()
    }
    const local=e=>{const b=field.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
    const over=a=>mode==='lens'?Math.hypot(a.x-x,a.y-y)<rad:a.x>x
    const index=a=>over(a)?1-main():main()
    const gesture=()=>{
      const [a,b]=points.values()
      return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1}:{...a,d:1}
    }
    let action=''
    on(field,'pointerdown',e=>{
      if(e.button||points.size>=2||!ready)return
      if(!help.hidden)helpState()
      const a=local(e)
      points.set(e.pointerId,a)
      field.setPointerCapture(e.pointerId)
      active=index(gesture())
      action=points.size===2?'pan':e.target.closest('.optic-ring b')?'size':e.target.closest('.optic-ring strong')?'inner':
        (mode==='lens'?over(a)&&!e.shiftKey:Math.abs(a.x-x)<22)?'glass':'pan'
      if(action==='inner')active=1-main()
      field.classList.add('dragging')
    })
    on(field,'pointermove',e=>{
      if(!points.has(e.pointerId))return
      const prev=gesture()
      points.set(e.pointerId,local(e))
      const now=gesture(),dx=now.x-prev.x,dy=now.y-prev.y
      if(action==='size')r=clamp(Math.hypot(now.x-x,now.y-y)/Math.min(w,h),.12,.48)
      else if(action==='glass'){
        u=clamp(u+dx/w,0,1)
        if(mode==='lens')v=clamp(v+dy/h,0,1)
      }else move(active,dx,dy,now.d/prev.d,prev.x,prev.y)
      draw()
    })
    for(const event of ['pointerup','pointercancel','lostpointercapture'])on(field,event,e=>{
      points.delete(e.pointerId)
      if(!points.size)field.classList.remove('dragging')
    })
    on(field,'wheel',e=>{
      e.preventDefault()
      const a=local(e)
      move(index(a),0,0,Math.exp(clamp(-e.deltaY*(e.ctrlKey?.009:.0028),-.54,.54)),a.x,a.y)
    })
    on(field,'dblclick',e=>{
      const a=local(e)
      if(mode==='wipe'&&Math.abs(x-a.x)<22){u=.5;draw()}
      else if(!e.target.closest('.optic-ring b,.optic-ring strong'))move(index(a),0,0,1.46,a.x,a.y)
    })
    function arrows(e,i){
      if(e.altKey||e.ctrlKey||e.metaKey)return
      const delta={ArrowUp:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1]}[e.key]
      if(delta){
        if(i==null){
          u=clamp(u+delta[0]*.035,0,1);v=clamp(v+delta[1]*.045,0,1)
          draw()
        }else move(i,-delta[0]*w*.08,-delta[1]*h*.08,1,w/2,h/2,false)
      }else if(['+','=','-'].includes(e.key))move(i??active,0,0,e.key==='-'?1/1.32:1.32)
      else if(e.key==='Home')restore()
      else return
      e.preventDefault()
    }
    on(field,'keydown',e=>arrows(e))
    papers.forEach((p,i)=>{
      p.row=panel.querySelectorAll('.optic-item')[i]
      p.sample=p.row.querySelector('.optic-sample')
      p.canvas=field.querySelectorAll('canvas')[i]
      p.g=p.canvas.getContext('2d')
      const map=p.row.querySelector('.optic-map')
      p.frame=map.querySelector('i')
      map.querySelector('img').src=p.img.src
      map.classList.toggle('upright',p.id==='tingqin')
      function relocate(e){
        if(!ready||!map.hasPointerCapture(e.pointerId))return
        const b=map.getBoundingClientRect()
        if(p.id==='tingqin'){
          p.y=clamp((e.clientY-b.top)/b.height,0,1)
          p.x=clamp((e.clientX-b.left)/b.width,0,1)
        }else p.x=clamp((e.clientX-b.left)/b.width,0,1)
        if(p.z<=p.min+.001)p.z=1
        active=i;p.dirty=true;changed()
      }
      on(map,'pointerdown',e=>{if(!e.button){map.setPointerCapture(e.pointerId);relocate(e)}})
      on(map,'pointermove',relocate)
      on(map,'keydown',e=>arrows(e,i))
      key('in'+i).onclick=()=>move(i,0,0,1.36)
      key('out'+i).onclick=()=>move(i,0,0,1/1.36)
    })
    presets.forEach(([,,coords],i)=>{
      key('point'+i).onclick=()=>{
        papers.forEach(p=>{
          ;[p.x,p.y,p.z]=coords[p.id];p.dirty=true
        })
        place=i;u=v=.5;ui()
      }
    })
    for(const k of ['lens','wipe'])key(k).onclick=()=>{mode=k;ui()}
    for(const k of ['color','gray','edge'])key(k).onclick=()=>changeTone(k)
    for(const button of panel.querySelectorAll('[data-optic=info]'))button.onclick=helpState
    key('swap').onclick=()=>{flipped=!flipped;ui()}
    key('sync').onclick=()=>{linked=!linked;ui()}
    key('reset').onclick=()=>restore()
    key('close').onclick=close
    function dismiss(e){
      if(root.closest('[inert]')||document.body.classList.contains('zen'))return
      e.preventDefault();e.stopImmediatePropagation()
      if(!help.hidden)helpState()
      else close()
    }
    on(document,'keydown',e=>{if(e.key==='Escape')dismiss(e)},true)
    on(document,'click',e=>{if(e.target.closest('#bar [data-do=back]'))dismiss(e)},true)
    function measure(){
      w=field.clientWidth;h=field.clientHeight
      papers.forEach(p=>p.dirty=true)
      draw()
    }
    const resize=new ResizeObserver(measure)
    resize.observe(field)
    function loaded(){
      if(ready||imgs.some(img=>!img.complete||!img.naturalWidth))return
      ready=true
      $('.optic-load').hidden=true
      sampleColorsTest()
      measure()
    }
    function noPixels(){
      readable=false
      panel.classList.add('optic-no-read')
      key('edge').disabled=true
      key('edge').title='请从本机启动器进入以读取数字图像素'
      $('.optic-method').textContent='本次打开方式限制了像素读取。从本机启动器进入，可查看取色与轮廓分析。'
      if(tone==='edge')changeTone('color')
    }
    function sampleColorsTest(){
      // Direct file access may forbid readback. Keep lens and wipe usable there.
      try{
        for(const img of imgs)sampler.drawImage(img,0,0,1,1,0,0,1,1)
        sampler.getImageData(0,0,1,1)
      }catch{
        noPixels()
      }
    }
    restore(saved)
    imgs.forEach(img=>{
      on(img,'load',loaded)
      on(img,'error',()=>{$('.optic-load').textContent='画卷未能载入，请返回并置。'})
    })
    loaded()
    field.focus({preventScroll:true})
    if(!reduce)panel.animate([{opacity:.3},{opacity:1}],{duration:270})
    return {
      snapshot:()=>({mode,tone,flipped,linked,u,v,r,place,crops:papers.map(({x,y,z})=>({x,y,z}))}),
      destroy(){
        cancelAnimationFrame(raf);clearTimeout(timer);life.abort();resize.disconnect()
        papers.forEach(p=>p.canvas.width=1)
        panel.remove()
      }
    }
  }
  return {mount}
})()
