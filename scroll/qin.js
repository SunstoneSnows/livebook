// Seven strings, thirteen hui. The audio is synthesized live; no sample files.
(() => {
  'use strict';
  const clamp = (x,a=0,b=1) => Math.min(b, Math.max(a,x));
  const tunings = [36,38,41,43,45,48,50].map(m => 440 * 2 ** ((m-69)/12));
  // Distance is measured left to right. Hui are numbered from the bridge on the right.
  const marks = [1/8,1/6,1/5,1/4,1/3,2/5,1/2,3/5,2/3,3/4,4/5,5/6,7/8];
  const partials = [8,6,5,4,3,5,2,5,3,4,5,6,8];
  const nearest = x => marks.reduce((a,m,i) => Math.abs(m-x)<Math.abs(marks[a]-x)?i:a,6);
  const pitch = n => tunings[n.s] * (n.m==='harmonic'?partials[nearest(n.x)] : n.m==='press'?1/(1-clamp(n.x,.01,.875)):1);
  const example = [
    [0,2],[780,4],[1250,5],[1460,6],[2260,4,'press',.25,[[330,.26],[556,1/3]]],
    [3460,3],[3640,2],[4660,0],[5230,2,'harmonic'],[5650,4,'harmonic'],[5890,6,'harmonic'],
    [6820,5,'press',.25,[[180,1/3],[410,.34],[590,1/3],[820,.33]]],
    [7910,4],[8270,3],[8500,2],[9500,2,'harmonic'],[9560,2],
  ].map(([t,s,m='open',x=.5,b],i)=>({t,s,m,x:m==='open'?.91:x,b,
    v:[1,.76,.64,.94,.85,.73,.96,1.05,.78,.94,1,.91,.74,.69,.88,.51,.89][i]}));

  let ctx,bus;
  function audio(){
    if(!ctx){
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      bus = ctx.createGain();
      const out = ctx.createDynamicsCompressor();
      out.threshold.value=-15; out.knee.value=9; out.ratio.value=5;
      out.connect(ctx.destination); bus.connect(out);
      // Short early reflections followed by a soft, diffuse stereo tail.
      const ir = ctx.createBuffer(2,Math.floor(ctx.sampleRate*1.75),ctx.sampleRate);
      for (let ch=0; ch<2; ch++){
        const data=ir.getChannelData(ch);
        let low=0;
        for (let i=0;i<data.length;i++){
          const t=i/ctx.sampleRate;
          low = .48*low+.52*(Math.random()*2-1);
          data[i] = t<.03?0:low*Math.exp(-t*4.3);
        }
        for (const t of [.018,.042,.068,.11]) data[Math.floor((t+ch*.004)*ctx.sampleRate)]=5;
      }
      const hall=ctx.createConvolver(), wet=ctx.createGain();
      hall.buffer=ir; wet.gain.value=.35;
      bus.connect(hall).connect(wet).connect(out);
    }
    if (ctx.state!=='running') ctx.resume().catch(()=>{});
    return ctx;
  }

  // Independent overtone envelopes make the attack brighter than the sustain.
  function sound(n){
    const ac=audio(), now=ac.currentTime, f=pitch(n), fan=n.m==='harmonic';
    const gain=ac.createGain(), parts=[];
    gain.connect(bus);
    const strengthScale=n.v??1;
    gain.gain.value=strengthScale;
    const weights = fan ? [.94,.32,.14,.09,.048,.027] : [.54,.68,.59,.46,.35,.27,.20,.082,.095,.13,.12,.135,.12,.089,.077,.05,.038,.03];
    for (let i=0; i<weights.length; i++){
      const k=i+1, hz=f*k*(1+.000035*i*i);
      const wave = ac.createOscillator(), amp=ac.createGain();
      const resonance=1+.27*Math.exp(-((hz-207)**2)/2600)+.21*Math.exp(-((hz-628)**2)/8700);
      const strength = weights[i] * (fan?.153:.128) * resonance;
      const life = (fan?4.8:4.9)/(1+i*.34) * (n.m==='press'?.81:1);
      wave.frequency.value=hz;
      wave.detune.setValueAtTime(fan?1:16,now);
      wave.detune.exponentialRampToValueAtTime(.1,now+.085);
      amp.gain.setValueAtTime(.00001,now);
      amp.gain.linearRampToValueAtTime(strength,now+.004+i*.00013);
      amp.gain.exponentialRampToValueAtTime(strength*.54,now+life*.051);
      amp.gain.exponentialRampToValueAtTime(strength*.32,now+life*.155);
      amp.gain.exponentialRampToValueAtTime(.00001,now+life);
      wave.connect(amp).connect(gain);
      wave.start(now); wave.stop(now+life+.02);
      parts.push([wave,hz]);
    }
    const hit=ac.createBuffer(1,Math.floor(ac.sampleRate*.20),ac.sampleRate), data=hit.getChannelData(0);
    let flick=0;
    for(let i=0;i<data.length;i++) {
      const t=i/ac.sampleRate;
      flick=.69*flick+.31*(2*Math.random()-1);
      const knock=Math.sin(t*1190)*.075+Math.sin(t*2800)*.046+Math.sin(t*4372)*.05;
      data[i]=(flick*.27+knock)*Math.exp(-t*78)*(fan?.42:1);
      data[i]+=flick*.07*(.5+.5*Math.cos(2*Math.PI*f*t))*Math.exp(-t*20);
    }
    const noise=ac.createBufferSource(); noise.buffer=hit;
    noise.connect(gain); noise.start(now);
    // Rubbing noise follows the speed of a slide.
    let rub,friction,oldX=n.x,oldT=now;
    if(n.m==='press'){
      const surface=ac.createBuffer(1,Math.floor(ac.sampleRate*.31),ac.sampleRate);
      const samples=surface.getChannelData(0);
      let prev=0;
      for(let i=0;i<samples.length;i++){
        prev=.87*prev+.13*(2*Math.random()-1);
        samples[i]=prev*(.68+.32*Math.cos(628*i/ac.sampleRate));
      }
      rub=ac.createBufferSource();rub.loop=true;rub.buffer=surface;
      friction=ac.createGain();friction.gain.value=0;
      rub.connect(friction).connect(gain);
      rub.start(now);rub.stop(now+3.65);
    }
    const slide=(x,time=ac.currentTime)=>{
      const ratio=pitch({...n,x})/f;
      if(rub){
        const speed=clamp(Math.abs(x-oldX)/Math.max(.01,time-oldT),0,1);
        rub.playbackRate.setTargetAtTime(.65+speed*.9,time,.019);
        friction.gain.cancelScheduledValues(time);
        friction.gain.setTargetAtTime(speed*.14,time,.009);
        friction.gain.setTargetAtTime(0,time+.035,.045);
        oldT=time;oldX=x;
      }
      for(const [o,hz] of parts) o.frequency.setTargetAtTime(hz*ratio,time,.017);
    };
    if(n.b) for(const [dt,x] of n.b) slide(x, now+dt/1000);
    return {slide, stop(){ gain.gain.setTargetAtTime(0,ac.currentTime,.025); }};
  }

  function play(notes, onNote=()=>{}, onEnd=()=>{}){
    audio();
    let timers=[], voices=[];
    const stop=()=>{
      timers.forEach(clearTimeout);
      voices.forEach(v=>v.stop());
      timers=[]; voices=[];
    };
    let end=0;
    for (const n of notes) {
      timers.push(setTimeout(()=>{
        voices.push(sound(n)); onNote(n);
      }, n.t));
      end=Math.max(end,n.t+(n.b?.at(-1)?.[0]||0));
    }
    timers.push(setTimeout(onEnd,end+2200));
    return stop;
  }

  // The lacquer, craquelure, inlay and highlights are drawn once per size.
  const X=42,L=1115,W=1250,H=270;
  const yOf=(i,x)=>135+(i-3)*(21.7+6.3*x);
  const px=x=>X+L*x;
  function body(c,vertical,scaleX,scaleY){
    let seed=729;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    const grad=(x,y,u,v,...colors)=>{
      const g=c.createLinearGradient(x,y,u,v);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      return g;
    };
    const top='M 27 48 Q 28 37 39 36 L 136 34 Q 146 34 146 40 Q 146 45 161 45 L 318 41 Q 332 41 332 34 Q 332 27 348 27 L 920 12 Q 930 12 930 18 Q 930 26 950 25 L 1040 22 Q 1051 22 1051 15 Q 1051 8 1064 8 L 1213 6 Q 1227 6 1227 20';
    const shape=new Path2D(top+' L 1227 250 Q 1227 264 1213 264 L 1064 262 Q 1051 262 1051 255 Q 1051 248 1040 248 L 950 245 Q 930 244 930 252 Q 930 258 920 258 L 348 243 Q 332 243 332 236 Q 332 229 318 229 L 161 225 Q 146 225 146 230 Q 146 236 136 236 L 39 234 Q 28 233 27 222 Z');
    c.save();
    c.translate(0,6); c.fillStyle='#241711'; c.fill(shape);
    c.restore();
    c.save(); c.clip(shape);
    c.fillStyle=grad(0,8,0,264,'#30201a','#54382e','#31211d','#1c1614','#221916','#35211b','#47261e','#180f0c');
    c.fillRect(0,0,W,H);
    c.fillStyle=grad(0,0,W,5,'#14110fa6','#90513942','#100e1094','#e5875140','#130f0d7a','#96502b44','#170f10a3');
    c.fillRect(0,0,W,H);
    for(let j=0; j<5400; j++){
      let x=rand()*W,y=rand()*H,z=x+20+rand()*310;
      c.strokeStyle=rand()<.48?'#ffc79914':'#10070528'; c.lineWidth=.08+rand()*.6;
      c.beginPath(); c.moveTo(x,y); c.bezierCurveTo(x+58,y+rand()*3-1,z-40,y+rand()*.7,z,y+rand()*2-1); c.stroke();
    }
    // Fine broken lacquer grain.
    for(let j=0;j<1030;j++){
      let x=rand()*W,y=rand()*H;
      c.beginPath(); c.moveTo(x,y);
      const d=rand()<.5?-1:1;
      for(let k=0;k<4+rand()*7;k++)c.lineTo(x+=rand()*3-1.5,y+=d*rand()*3.5);
      c.lineWidth=rand()*.85; c.strokeStyle=rand()<.63?'#0a050365':'#e5994935'; c.stroke();
    }
    c.lineWidth=9; c.strokeStyle='#07040377'; c.stroke(shape);
    c.lineWidth=6; c.strokeStyle='#b3986d66'; c.stroke(new Path2D(top));
    c.lineWidth=2; c.strokeStyle='#f8dab36b'; c.stroke(shape);
    // Layered ridges in powdered gold at the head and tail.
    for(const end of [0,1]){
      c.save();
      if(end){c.translate(W,H); c.rotate(Math.PI);}
      for(let i=0;i<4;i++){
        const start=165+i*16;
        for(let t=0;t<28;t++){
          c.beginPath();
          for(let x=15;x<=431;x+=2){
            const y=start+Math.sin(x*.019+i)*17+Math.sin(x*.048-i)*7+Math.sin(x*.107-i)*3+x*.155+Math.max(0,x-244)**2*.0015;
            c.lineTo(x,y+rand()*1.5+t*.94+Math.sin(t*.15+x*.069)*t*.17);
          }
          c.lineWidth=t===0?1:.35;
          c.strokeStyle=t===0?'#dcb57470':'#e4bb7438'; c.stroke();
        }
      }
      c.restore();
    }
    for(const x of [X, X+L]){
      c.fillStyle=grad(x-7,0,x+6,0,'#110907','#664b36','#27120f','#120a07','#493020');
      c.beginPath(); c.roundRect(x-8,x===X?57:32,15,x===X?156:206,3); c.fill();
    }
    marks.forEach((m,i)=>{
      const x=px(m), y=yOf(0,m)-14, r=i===6?5:3.55;
      c.save();
      c.translate(x,y); c.scale(scaleY/scaleX,1); c.translate(-x,-y);
      c.beginPath(); c.arc(x,y,r+.65,0,Math.PI*2); c.fillStyle='#130d09'; c.fill();
      c.beginPath(); c.arc(x,y,r,0,Math.PI*2);
      c.fillStyle=grad(x-2,y-3,x+1,y+4,'#fffde9','#ecd6a7','#b69461'); c.fill(); c.restore();
    });
    for(let i=0;i<7;i++){
      const y=yOf(i,1);
      c.beginPath(); c.arc(X+L+12,y,3,0,Math.PI*2); c.fillStyle='#120c08'; c.fill();
      c.fillStyle='#b89d78';
      c.fillRect(X+L,y-.8,11,1.6);
      c.save();
      c.translate(1197,y+.5);c.scale(1/scaleX,1/scaleY);
      if(vertical)c.rotate(Math.PI/2);
      c.font=Math.max(vertical?13:10,scaleY*14)+'px Georgia'; c.textAlign='center'; c.textBaseline='middle';
      c.fillStyle='#e3c99f'; c.fillText(String(i+1),0,0);c.restore();
      c.beginPath(); c.moveTo(X,yOf(i,0)); c.lineTo(X+L,y); c.lineWidth=2.1-i*.14;
      c.strokeStyle='#120a07'; c.stroke();
    }
    c.restore();
  }

  const icons={
    stop:'<rect x="5" y="5" width="14" height="14" rx="1"/>',
    wave:'<path d="M3 10V14M7.5 6V18M12 3V21M16.5 8V16M21 10V14"/>'
  };
  const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>';

  function mount(host){
    const root=document.createElement('section');
    root.className='qin-room';
    root.innerHTML=`
      <div class="qin-shell">
        <div class="qin-bar">
          <div class="qin-tabs" role="group" aria-label="弹奏技法">
            <button data-mode="open">散音</button><button data-mode="press">按音</button><button data-mode="harmonic">泛音</button>
          </div>
          <button class="qin-demo"></button>
        </div>
        <div class="qin-guide"></div>
        <div class="qin-stage">
          <div class="qin-board">
            <canvas class="qin-body" aria-hidden="true"></canvas>
            <canvas class="qin-strings" tabindex="0" aria-label="古琴。按数字键一至七依次拨弦"></canvas>
          </div>
        </div>
        <div class="qin-note"></div>
        <div class="qin-foot">正调定弦　·　数字合成音　·　原创示范《江月》</div>
      </div>`;
    host.append(root);
    const $=s=>root.querySelector('.qin-'+s);
    const stage=$('stage'),board=$('board'),strings=$('strings'), c=strings.getContext('2d');
    const pointers=new Map(), voices=new Set(), pulses=new Map();
    let mode='open', current=false, frame=0, stopPlay=null, hover=null, vertical=false;
    const tips={
      open:'轻拨或划过琴弦。从一弦到七弦，散音渐高。',
      press:'按住琴弦，沿弦滑动。越靠近琴头，音越高。',
      harmonic:'沿十三个白色徽位轻点弦，听泛音。七徽比散音高八度。'
    };
    const num=['一','二','三','四','五','六','七','八','九','十','十一','十二','十三'];
    const keyMode=x=>mode==='harmonic'?marks[nearest(x)]:mode==='press'?clamp(x,.01,.875):x;
    function describe(n){
      if(!n){$('note').innerHTML='正调 <i></i> C₂　D₂　F₂　G₂　A₂　C₃　D₃';return;}
      const f=pitch(n), midi=Math.round(69+12*Math.log2(f/440));
      const name='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')[midi%12]+Math.floor(midi/12-1);
      const technique=n.m==='harmonic'?num[12-nearest(n.x)]+'徽泛音':n.m==='press'?'按音':'散音';
      $('note').innerHTML=num[n.s]+'弦'+technique+' <i></i> '+name+'　'+f.toFixed(1)+' Hz';
    }
    function resize(){
      const w=stage.clientWidth,h=stage.clientHeight;
      if(!w||!h)return;
      vertical=h>w*1.05;
      const width=Math.max(1,Math.floor(Math.min(vertical?h:w,(vertical?w:h)*5.8)));
      const height=Math.max(1,Math.floor(Math.min(vertical?w:h,Math.max(width*H/W,Math.min(270,width*.52)))));
      const dpr=Math.min(2.5,devicePixelRatio||1);
      board.style.cssText='width:'+width+'px;height:'+height+'px;transform:translate(-50%,-50%) rotate('+(vertical?-90:0)+'deg)';
      for(const el of [$('body'),strings]){
        el.width=width*dpr; el.height=height*dpr;
        el.getContext('2d').setTransform(el.width/W,0,0,el.height/H,0,0);
      }
      body($('body').getContext('2d'),vertical,width/W,height/H);
      render();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    function render(){
      cancelAnimationFrame(frame);
      const now=performance.now();
      c.clearRect(0,0,W,H);
      for(let s=0;s<7;s++){
        const p=pulses.get(s);
        const dt=p?(now-p.time)*.001:10, amp=Math.exp(-dt*3.8);
        if(dt>1.45) pulses.delete(s);
        if(p?.n.b){
          const b=p.n.b.findLast(b=>b[0]<=dt*1000);
          if (b && p.x!==b[1]){p.x=b[1];describe({...p.n,x:p.x});}
        }
        const on=hover?.s===s && !current;
        c.beginPath();
        for(let i=0;i<=60;i++){
          const x=i/60;
          const vib=amp*7*Math.sin(101*dt)*Math.sin(Math.PI*x)*(1+.38*Math.sin(7*x-92*dt));
          c.lineTo(px(x),yOf(s,x)+vib);
        }
        c.lineWidth=2.55-s*.19;
        c.strokeStyle='rgba(8,4,2,.55)';c.save();c.translate(0,3);c.stroke();c.restore();
        c.lineWidth=(1.85-s*.14+(on?.6:0))*Math.max(1,180/board.clientHeight);
        c.strokeStyle=on||amp>.05?'#ffecba':'#d9c09b'; c.stroke();
        if(on || amp>.035){
          const m=on?hover.x:p.x,x=px(m),y=yOf(s,m);
          const glow=c.createRadialGradient(x,y,0,x,y,28+amp*44);
          glow.addColorStop(0,'rgba(255,225,147,'+(.25+amp*.65)+')'); glow.addColorStop(1,'rgba(241,186,93,0)');
          c.fillStyle=glow; c.fillRect(x-76,y-76,152,152);
          c.beginPath();c.arc(x,y,5+Math.min(1,dt)*19,0,Math.PI*2);
          c.strokeStyle='rgba(247,217,145,'+amp+')'; c.lineWidth=1.2; c.stroke();
          c.beginPath(); c.arc(x,y,3.2,0,Math.PI*2); c.fillStyle='#fff3d3'; c.fill();
          if(on&&mode==='harmonic'){
            c.beginPath(); c.moveTo(x,yOf(0,m)-14); c.lineTo(x,y);
            c.strokeStyle='#fce3a47a'; c.setLineDash([2,3]); c.stroke(); c.setLineDash([]);
          }
        }
      }
      if(pulses.size) frame=requestAnimationFrame(render);
    }
    function show(n){
      const pulse={time:performance.now(),x:n.x,n};
      pulses.set(n.s,pulse); describe(n); render();
      return pulse;
    }
    function hit(s,x){
      if(current) halt();
      const n={s,x:keyMode(x),m:mode};
      const voice=sound(n);
      voices.add(voice);
      if(voices.size>18){const oldest=voices.values().next().value;oldest.stop();voices.delete(oldest);}
      return {n,voice,pulse:show(n)};
    }
    function locate(e){
      const r=strings.getBoundingClientRect();
      let a=(e.clientX-r.left)/r.width,b=(e.clientY-r.top)/r.height;
      if(vertical) [a,b]=[1-b,a];
      const x=clamp((a*W-X)/L);
      return {x,s:clamp(Math.round((b*H-135)/(21.7+6.3*x))+3,0,6)};
    }
    strings.onpointerdown=e=>{
      if(e.button!==0)return;
      strings.setPointerCapture(e.pointerId);
      const {s,x}=locate(e);
      hover=null;
      pointers.set(e.pointerId,hit(s,x));
    };
    strings.onpointermove=e=>{
      const p=pointers.get(e.pointerId), {s,x}=locate(e);
      if(!p){hover={s,x:keyMode(x)}; render(); return;}
      if(p.n.m==='press'){
        const pos=clamp(x,.01,.875);
        p.voice.slide(pos); p.pulse.x=pos;
        hover={s:p.n.s,x:pos}; describe({...p.n,x:pos});render();
      }else if (p.n.s!==s){
        const dir=Math.sign(s-p.n.s);
        for(let j=p.n.s+dir;j!==s+dir;j+=dir)pointers.set(e.pointerId,hit(j,x));
      }else if(p.n.m==='harmonic' && nearest(x)!==nearest(p.n.x))pointers.set(e.pointerId,hit(s,x));
    };
    strings.onlostpointercapture=e=>{pointers.delete(e.pointerId);hover=null;render();};
    strings.onpointerleave=()=>{hover=null;render();};
    function keyboard(e){
      if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||!/^[1-7]$/.test(e.key)||e.target.matches('textarea,input,[contenteditable=true]')||!root.getClientRects().length)return;
      if(document.querySelector('dialog[open]')&&!root.closest('dialog[open]'))return;
      e.preventDefault();
      hit(Number(e.key)-1,hover?.x??(mode==='open'?.88:.5));
    }
    window.addEventListener('keydown',keyboard);
    function choose(m){
      mode=m;
      root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));
      $('guide').innerHTML=tips[m]+'<span>也可按 1 – 7 键</span>';
    }
    for(const el of root.querySelectorAll('[data-mode]')) el.onclick=()=>choose(el.dataset.mode);

    function ui(){
      $('demo').innerHTML=current?icon('stop')+'停止示范':icon('wave')+'听《江月》';
    }
    function halt(){
      stopPlay?.(); stopPlay=null; current=false; ui();
    }
    $('demo').onclick=()=>{
      if(current){halt();return;}
      current=true;
      stopPlay=play(example,show,()=>{current=false;ui();});
      ui();
    };
    choose('open'); describe(); ui(); resize();
    return ()=>{
      window.removeEventListener('keydown',keyboard);
      observer.disconnect(); cancelAnimationFrame(frame);
      stopPlay?.(); voices.forEach(v=>v.stop()); root.remove();
    };
  }
  window.Qin={mount};
})();
