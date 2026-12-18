// The camera moves across the painting without deforming it. All coordinates are
// expressed in the original image's frame, including the audible source.
(() => {
  'use strict';
  const W=1774,H=887, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const TAU=2*Math.PI;
  const svg=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  const exit=svg('M5 19 19 5M6 5h13v13');
  const wave=svg('M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0');
  const play=svg('M6 4 19 12 6 20Z'),pause=svg('M8 5v14M16 5v14');

  // Distance colours the direct path. A quieter return from the opposite bank
  // remains audible when looking back from the passenger boat.
  function soundscape(root,previous,onChange){
    const player=root.querySelector('audio');
    const waterKey=root.querySelector('[data-night="water"]');
    const luteKey=root.querySelector('[data-night="sound"]');
    const message=root.querySelector('.night-message');
    let ac,river,filter,volume,pan,noise,waterOn=false,distance=.5,offset=.5,feedback;
    let wet,echo,wind,air,bank,metre,bins,energy=0,lastNoise=0;
    let restored=previous?.verse===6;
    const rewind=previous?.t||previous?.listen?.point;
    let objectURL=null,disposed=false;
    if(rewind>0){
      // Range-less local servers may report a duration but silently seek to
      // zero. The short take can instead be resumed from a seekable blob.
      player.onloadedmetadata=()=>{
        if(Number.isFinite(player.duration))player.currentTime=Math.min(rewind,player.duration-.01);
      };
      if(location.protocol!=='file:'){
        fetch(player.src).then(r=>r.ok?r.blob():null).then(data=>{
          if(!data||disposed||!player.paused||player.currentTime>0)return;
          objectURL=URL.createObjectURL(data);player.src=objectURL;
        }).catch(()=>{});
      }
    }
    function alert(t){
      message.textContent=t;clearTimeout(feedback);
      feedback=setTimeout(()=>message.textContent='',3400);
    }
    function setup(){
      if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return;}
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      ac=new Context();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      if(location.protocol!=='file:'){
        const live=ac.createMediaElementSource(player);
        metre=ac.createAnalyser();metre.fftSize=512;metre.smoothingTimeConstant=.22;
        bins=new Uint8Array(metre.frequencyBinCount);live.connect(metre);
        filter=ac.createBiquadFilter();filter.type='lowpass';filter.Q.value=.27;
        volume=ac.createGain();metre.connect(filter).connect(volume);
        if(ac.createStereoPanner){
          pan=ac.createStereoPanner();volume.connect(pan).connect(ac.destination);
        }else volume.connect(ac.destination);
        const muted=ac.createBiquadFilter();muted.frequency.value=1870;muted.Q.value=.4;
        wet=ac.createGain();echo=ac.createDelay(.5);
        filter.connect(muted).connect(echo).connect(wet);
        const tail=ac.createGain();tail.gain.value=.23;wet.connect(tail).connect(echo);
        if(ac.createStereoPanner){
          const bankPan=ac.createStereoPanner();bankPan.pan.value=-.61;
          wet.connect(bankPan).connect(ac.destination);
        }else wet.connect(ac.destination);
      }
      update();
    }
    function createRiver(){
      const n=Math.floor(ac.sampleRate*11.7),water=ac.createBuffer(2,n,ac.sampleRate);
      for(let channel=0;channel<2;channel++){
        const data=water.getChannelData(channel);
        let rumble=0,foam=0,swell=0;
        for(let i=0;i<n;i++){
          const t=i/n*TAU,white=Math.random()*2-1;
          rumble+=.023*(white-rumble);
          foam+=.33*(white-foam);
          swell+=.003*(rumble-swell);
          const front=.5+.3*Math.sin(t*5+channel*1.6)+.19*Math.sin(t*9);
          data[i]=(.78+.21*Math.sin(t*2+channel))*(rumble-swell)+(.085+front*.155)*(foam-rumble);
        }
        for(let p=0;p<113;p++){
          const start=Math.floor(Math.random()*(n-ac.sampleRate*.18)),f=400+Math.random()*900;
          const level=.006+Math.random()*.043;
          for(let j=0;j<ac.sampleRate*.14;j++){
            const t=j/ac.sampleRate;
            data[start+j]+=level*Math.sin(TAU*f*t*(1+1.7*t))*Math.exp(-38*t)*Math.min(1,230*t);
          }
        }
        for(let j=0;j<600;j++){data[j]*=j/600;data[n-1-j]*=j/600;}
      }
      river=ac.createGain();river.gain.value=0;
      noise=ac.createBufferSource();noise.buffer=water;noise.loop=true;
      noise.connect(river).connect(ac.destination);
      // A band of fine noise swells in time with the foreground reeds.
      wind=ac.createGain();wind.gain.value=.1;
      air=ac.createBiquadFilter();air.type='bandpass';air.frequency.value=987;air.Q.value=.79;
      noise.connect(air).connect(wind);
      if(ac.createStereoPanner){
        bank=ac.createStereoPanner();bank.pan.value=-.53;
        wind.connect(bank).connect(river);
      }else wind.connect(river);
      noise.start();
    }
    function update(){
      const amp=.97/(1+2.8*distance**1.5);
      if(volume){
        volume.gain.setTargetAtTime(amp,ac.currentTime,.055);
        filter.frequency.setTargetAtTime(15200/(1+5.25*distance),ac.currentTime,.07);
        pan?.pan.setTargetAtTime(offset,ac.currentTime,.065);
        wet.gain.setTargetAtTime(.045+.045*distance,ac.currentTime,.08);
        echo.delayTime.setTargetAtTime(.095+.047*distance,ac.currentTime,.115);
      }else player.volume=amp;
      if(river)river.gain.setTargetAtTime(waterOn?.103+.044*distance:0,ac.currentTime,.15);
    }
    function audible(){
      waterKey.setAttribute('aria-pressed',String(waterOn));
      waterKey.title=waterOn?'关闭江水声':'开启江水与夜风（合成环境声）';
      const playing=!player.paused;
      luteKey.setAttribute('aria-pressed',String(playing));
      luteKey.title=playing?'暂停琵琶听例':'播放当代琵琶听例，靠近琴舟听得更清楚';
      luteKey.firstElementChild.innerHTML=playing?pause:play;
      root.classList.toggle('night-playing',playing);
    }
    waterKey.onclick=()=>{
      setup();
      if(!ac){alert('此浏览器不支持合成江声');return;}
      if(!river)createRiver();
      waterOn=!waterOn;
      update();audible();
    };
    luteKey.onclick=()=>{
      if(player.paused){
        setup();
        if(player.duration-player.currentTime<.1)player.currentTime=0;
        player.play().catch(e=>{if(e.name!=='AbortError')alert('听例未能播放，请稍后再试');});
      }else player.pause();
    };
    player.onplay=player.onpause=player.onended=()=>{
      restored=player.ended;audible();onChange();
    };
    audible();
    return {
      snapshot:()=>player.currentTime||rewind||0,
      status:()=>restored||player.ended?'ended':!player.paused?'heard':'rest',
      listen(x,y){
        const dx=1460-x,dy=500-y;
        distance=clamp(Math.hypot(dx,dy)/1100,0,1.42);
        offset=clamp(dx/930,-.7,.78);update();
      },
      dip(x){
        if(!ac||!waterOn||ac.currentTime-lastNoise<.15)return;
        lastNoise=ac.currentTime;
        const location=ac.createStereoPanner?.();
        if(location){location.pan.value=clamp(x,-.83,.83);location.connect(ac.destination);}
        for(let i=0;i<4;i++){
          const tone=ac.createOscillator(),amp=ac.createGain(),start=ac.currentTime+.034*i;
          const f=190+Math.random()*355+155*i;
          tone.frequency.setValueAtTime(f,start);tone.frequency.exponentialRampToValueAtTime(f*1.74,start+.087);
          amp.gain.setValueAtTime(.0001,start);amp.gain.linearRampToValueAtTime(.031/(1+i*.51),start+.006);
          amp.gain.exponentialRampToValueAtTime(.0001,start+.13);
          tone.connect(amp).connect(location||ac.destination);tone.start(start);tone.stop(start+.16);
        }
      },
      sample(t){
        if(wind&&waterOn){
          const gust=waveWind(t);
          wind.gain.setTargetAtTime((.15+gust*.75)*(.62+distance*.6),ac.currentTime,.115);
          air.frequency.setTargetAtTime(460+gust*785,ac.currentTime,.12);
        }
        if(!metre||player.paused){energy*=.8;return energy;}
        metre.getByteFrequencyData(bins);
        let sum=0;
        for(let i=3;i<69;i++)sum+=bins[i];
        energy=.47*energy+.53*clamp(sum/8500);
        return energy;
      },
      destroy(){
        clearTimeout(feedback);
        player.onplay=player.onpause=player.onended=player.onloadedmetadata=null;
        disposed=true;
        player.pause();noise?.stop();
        if(objectURL)URL.revokeObjectURL(objectURL);
        if(ac&&ac.state!=='closed')ac.close().catch(()=>{});
      }
    };
  }

  // This is a second, independent surface. The illustrated landscape is never
  // used as a displacement map or sampled by the shader. Perspective, wave
  // directions, lengths and lamp sites are tuned to the painted river.
  const shore='M 398 600 L 440 558 491 554 533 573 573 533 763 530 946 531 1081 534 1095 584 1058 584 Q 990 567 1007 620 L 1072 717 1115 744 1244 754 1470 771 1774 797 1774 887 792 887 788 783 702 769 637 755 676 714 602 675 495 711 409 668 290 700 217 675 234 656 181 643 193 607 Z';
  const waveWind=t=>.54+.22*Math.sin(t*.56)+.16*Math.sin(1.28*t+2)+.08*Math.sin(2.3*t-.4);
  function riverSurface(el,reduced){
    if(reduced)return null;
    const gl=el.getContext('webgl',{alpha:true,antialias:false,preserveDrawingBuffer:false,depth:false,premultipliedAlpha:false});
    if(!gl)return null;
    let program,texture,buffer;
    function stage(type,source){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,source);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);gl.deleteShader(sh);
    }
    try{
      program=gl.createProgram();
      stage(gl.VERTEX_SHADER,`
        attribute vec2 a;
        varying vec2 uv;
        void main(){gl_Position=vec4(a,0.,1.);uv=vec2(a.x*.5+.5,.5-a.y*.5);}
      `);
      stage(gl.FRAGMENT_SHADER,`
        precision highp float;
        varying vec2 uv;
        uniform sampler2D mask;
        uniform vec3 weather;
        uniform vec4 drop[6];
        // Deep-water dispersion for each constituent of the normal field.
        vec2 wave(vec2 p, vec2 dir, float k, float steep, float phase){
          float angle=dot(p,dir)*k-weather.x*sqrt(9.81*k)+phase;
          return dir*(steep*cos(angle));
        }
        float bell(float v){return exp(-v*v);}
        void main(){
          float coverage=texture2D(mask,uv).a;
          if(coverage<.015)discard;
          vec2 q=vec2(1774.*uv.x,522.+365.*uv.y);
          float z=1./(.33+uv.y*.9);
          vec2 p=vec2((q.x-884.)*.0068*z,18.6*z);
          float t=weather.x;
          vec2 n=wave(p,vec2(.94,.342),2.8,.033,.7)
                +wave(p,vec2(.482,-.876),4.6,.047,1.5)
                +wave(p,vec2(-.86,-.51),6.8,.044,1.13)
                +wave(p,vec2(.12,-.993),9.6,.028,1.27)
                +wave(p,vec2(.585,.81),14.1,.023,3.1)
                +wave(p,vec2(-.355,-.935),20.3,.017,1.7);
          n*=.72+.52*weather.y;
          float wake=0.;
          for(int i=0;i<6;i++){
            vec4 event=drop[i];
            if(event.w<.001)continue;
            float age=event.z;
            vec2 d=(q-event.xy)*vec2(1.,4.75-.75*uv.y);
            float r=length(d),front=age*65.;
            float rise=(r-front)/max(11.,front*.26);
            float amp=event.w*bell(rise)*exp(-age*.72);
            float phase=(r-front)*.55;
            n+=d/max(r,1.)*amp*.18*sin(phase);
            wake+=amp*(.48+.52*cos(phase));
          }
          float sun=bell((q.x-879.+n.x*735.)/(33.+17.*uv.y));
          float silver=bell((n.y+.013+.008*uv.y)*41.);
          float moon=sun*(.12+silver);
          float l=bell((q.x-1105.+n.x*472.)/24.)+bell((q.x-1328.+n.x*522.)/35.)+bell((q.x-1624.+n.x*496.)/41.);
          float window=(l+bell((q.x-236.+n.x*425.)/23.))*(.12+1.9*silver);
          float haze=bell((q.x-880.)/209.);
          float rim=bell((n.y-.068)*61.)*bell((n.x+.025)*13.);
          vec3 col=mix(vec3(.025,.087,.156),vec3(.266,.443,.656),clamp(.48+n.y*3.9,0.,1.));
          col+=vec3(.18,.148,.111)*haze;
          col+=vec3(.65,.71,.71)*rim*.48;
          col+=vec3(1.57,1.29,.86)*moon;
          col+=vec3(1.25,.568,.085)*window;
          col+=vec3(.91,.825,.54)*wake;
          float opacity=.155+.048*sin(n.x*12.)+.07*haze+.56*moon+.41*window+.26*rim+.65*wake;
          gl_FragColor=vec4(col,min(.78,opacity)*coverage*mix(.22,1.,smoothstep(0.,.28,uv.y)));
        }
      `);
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(program,'a');
      gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      const m=document.createElement('canvas');
      m.width=W;m.height=365;
      const g=m.getContext('2d');g.translate(0,-522);g.filter='blur(6px)';
      g.fill(new Path2D(shore));
      texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);
      const weather=gl.getUniformLocation(program,'weather'),drop=gl.getUniformLocation(program,'drop[0]');
      const impacts=new Float32Array(24);
      let size=0;
      el.addEventListener('webglcontextlost',()=>{el.style.opacity='0';},{once:true});
      return {
        pose(cam){
          const {bx,by,s,w,h}=cam;
          el.style.transform='translate3d('+bx+'px,'+(by+522*s)+'px,0) scale('+s+')';
          const width=w*h>530000?1450:1024;
          if(size!==width){
            el.width=width;el.height=Math.round(width*365/W);
            gl.viewport(0,0,el.width,el.height);size=width;
          }
        },
        render(t,rings,cam){
          if(gl.isContextLost())return;
          const {h,w,bx,by,s}=cam;
          const sw=el.width/(W*s),sh=el.height/(365*s);
          const top=by+522*s;
          gl.disable(gl.SCISSOR_TEST);gl.clear(gl.COLOR_BUFFER_BIT);
          if(top>=h)return;
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(Math.floor(-bx*sw)-1,Math.floor(el.height-(h-top)*sh)-1,Math.ceil(w*sw)+3,Math.ceil(h*sh)+3);
          impacts.fill(0);
          for(let i=0;i<6&&i<rings.length;i++){
            const hit=rings[rings.length-1-i];
            impacts[i*4]=hit.x;impacts[i*4+1]=hit.y;
            impacts[i*4+2]=t-hit.t;impacts[i*4+3]=hit.strength;
          }
          gl.uniform4fv(drop,impacts);
          gl.uniform3f(weather,t,waveWind(t),0);
          gl.drawArrays(gl.TRIANGLES,0,3);
        },
        destroy(){
          gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
      };
    }catch(error){
      console.warn('江面采用二维波光。',error.message);return null;
    }
  }

  function riverside(rand){
    // Prepaint one feathered plume per stalk. Each head follows the tangent
    // of its own curved stem as a gust passes across the bank.
    const reeds=[];
    for(let i=0;i<11;i++){
      const head=document.createElement('canvas');head.width=310;head.height=132;
      const g=head.getContext('2d');g.scale(2,2);g.translate(5,39);
      const length=78+rand()*61;
      const mid=p=>length*(.13*p*p-.072*Math.sin(p*2.9));
      for(let j=0;j<268;j++){
        const a=rand()*.94,x=length*a,y=mid(a);
        const end=Math.min(length,x+7+rand()*33),stem=1-a;
        const bent=(rand()-.48)*32*stem;
        const h=mid(end/length)+bent;
        g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+9,y+bent*.97,end,h+rand()*1.8);
        g.lineWidth=.27+rand()*.62;
        g.strokeStyle=rand()<.67?'#edd6ab65':'#9073547a';g.stroke();
        g.beginPath();g.moveTo(end-7,h-2);g.lineTo(end+rand()*4,h+2);
        g.strokeStyle='#fff0cb73';g.lineWidth=.3+rand()*.86;g.stroke();
      }
      reeds.push({head,x:18+33*i+rand()*40,y:935+rand()*75,reach:157+rand()*162,
        sway:36+rand()*122,phase:rand()*TAU,size:.55+rand()*.47,shade:rand()});
    }
    return (c,cam,t)=>{
      const shift=(887-cam.x)*.113;
      if(cam.bx+(628+shift)*cam.s<0||cam.by+541*cam.s>cam.h)return;
      c.save();c.translate(shift,Math.max(-10,(cam.y-443)*-.03));
      for(const {head,x,y,reach,sway,phase,size,shade} of reeds){
        const wind=waveWind(t-x*.0037);
        const s=sway+30*(wind-.5)+4.2*Math.sin(t*2.45+phase);
        const u=x+s,v=y-reach+11*wind+3*Math.sin(phase+t);
        const ang=Math.atan2(-reach*.145,s*.35+16)+.28*wind;
        c.globalAlpha=.82;
        c.beginPath();c.moveTo(x,y);
        c.bezierCurveTo(x+s*.04,y-reach*.39,u-s*.35-16,v+reach*.145,u,v);
        c.lineWidth=.8+size*.93;c.strokeStyle=shade<.68?'#76624a':'#ae8e62';c.stroke();
        c.lineWidth=.53;c.strokeStyle='#fdce98';c.stroke();
        for(let j=1;j<4;j++){
          const p=x+s*.038*j*j,q=y-reach*(.11+.092*j);
          const r=(j===2?-.96:.8)*(121+Math.cos(phase+j)*61);
          c.beginPath();c.moveTo(p,q);
          c.quadraticCurveTo(p+r*.63,q-r*.99-71,p+r+21*wind,q-r*.56+18);
          c.quadraticCurveTo(p+r*.58,q-r*.99-59,p,q+6);
          c.fillStyle=shade>.5?'#786049':'#463f35';c.fill();
          c.strokeStyle='#e7bd86a8';c.lineWidth=.75;c.stroke();
        }
        c.save();c.translate(u,v);c.rotate(ang);c.scale(size,size);
        c.drawImage(head,-5,-39,155,66);c.restore();
      }
      c.restore();
    };
  }

  function surface(canvas,glintsLayer,reduced){
    const c=canvas.getContext('2d');
    const river=riverSurface(glintsLayer,reduced);
    let seed=816;
    const rand=()=> (seed=(seed*16807)%2147483647)/2147483647;
    const lamps=[[181,490,28],[1113,480,73],[1324,403,51],[1572,321,68],[1720,435,43],[855,410,10],[1020,357,12]];
    const glints=[],stars=[],leaves=[],rings=[];
    const ground=new Path2D(shore);
    function reflected(x,y1,y2,w,count,gold){
      for(let i=0;i<count;i++){
        const z=rand(),y=y1+z*(y2-y1);
        glints.push([x+(rand()+rand()-1)*w*(.66+.8*z),y,(1+rand()*10)*(y-475)/205,.34+rand()*.75,rand()*TAU,1.25+rand()*2.4,gold]);
      }
    }
    reflected(883,530,885,116,288,false);
    reflected(256,606,665,62,42,true);
    reflected(1118,741,885,70,91,true);
    reflected(1321,768,862,62,38,true);
    reflected(1622,786,881,71,41,true);
    reflected(639,538,778,169,58,false);
    for(let i=0;i<95;i++)stars.push([rand()*1230,rand()*227,rand()*TAU,.35+rand()*.65]);
    for(let i=0;i<25;i++){
      const front=rand();
      leaves.push({phase:rand()*31,start:rand()*316+47,a:rand()*TAU,r:3.1+front**3*9,v:rand(),front,fall:6.6+rand()*4.2,landed:false});
    }
    const reed=riverside(rand);
    const leaf=new Path2D('M-6 4L-9 1L-6 1L-8 -4L-3 -2L-3 -4L0 -11L3 -4L3 -2L8 -4L6 1L9 1L6 4L8 7L1 5L-2 6L-8 7Z');
    const mist=document.createElement('canvas');mist.width=800;mist.height=90;
    const m=mist.getContext('2d');
    for(let i=0;i<43;i++){
      const x=rand()*670+65,y=rand()*23+32,r=19+rand()*57;
      m.save();m.translate(x,y);m.scale(r,r*.25);
      const fade=m.createRadialGradient(0,0,0,0,0,1);
      fade.addColorStop(0,'#ccd5df55');fade.addColorStop(1,'#ccd5df00');
      m.fillStyle=fade;m.fillRect(-1,-1,2,2);m.restore();
    }
    function glow(x,y,r,color,opacity){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,'transparent');
      c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    function tap(x,y,t,strength=1){
      c.save();c.resetTransform();
      const inside=c.isPointInPath(ground,x,y);
      c.restore();
      if(!inside)return false;
      if(reduced)return true;
      if(rings.length>8)rings.shift();
      rings.push({x,y,t,strength});return true;
    }
    
    function drift(cam,t){
      for(const l of leaves){
        const {phase,start,a,r,v,front,fall}=l,age=(t+phase)%31;
        if(age>fall+6){l.landed=false;continue;}
        const k=clamp(age/fall),sway=waveWind(t+phase*.4);
        const x=start+(312+v*87)*k+48*Math.sin(k*8+a)*(1-k)+sway*48*(1-k)+Math.max(0,age-fall)*9;
        const base=268+start*.49;
        const y=base+(628+v*50-base)*k+(1-k)*24*Math.sin(k*10+a)+Math.sin(age*2+a)*1.4;
        if(x<414&&y>465)continue;
        if(k>=1&&!l.landed){
          l.landed=true;
          if(age-fall<.14)tap(x,y,t,.27+front*.21);
        }
        c.save();c.translate(x+(887-cam.x)*.19*front*(1-k),y);
        if(k>=1)c.scale(1,.46);
        c.rotate(k<1?1.29*Math.sin(age*1.4+a)+a:.17*Math.sin(t+a)+1.1);
        c.scale(r/9,r/9*(k<1?Math.sin(k*16+a):.83));
        c.globalAlpha=.92*clamp(age)*clamp((fall+6-age)/2);
        c.fillStyle=v<.46?'#a33d21':'#ce5d22';c.fill(leaf);
        c.strokeStyle='#f09755';c.lineWidth=.6;c.stroke(leaf);
        c.beginPath();c.moveTo(0,-9);c.lineTo(0,4);c.lineTo(-2,10);
        c.moveTo(-6,-3);c.lineTo(0,4);c.lineTo(6,-3);c.stroke();
        c.restore();
      }
    }
    return {
      pose:cam=>river?.pose(cam),
      destroy:()=>river?.destroy(),
      tap,
      draw(cam,t,level){
        const {w,h,bx,by,s}=cam;
        c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
        c.clearRect(0,0,w,h);
        c.translate(bx,by);c.scale(s,s);

        c.globalCompositeOperation='lighter';
        for(const [x,y,r] of lamps){
          const power=x>1100?level*.05:0;
          glow(x,y,r,'#fc9132',.18+.045*Math.sin(4.7*t+x)+.038*Math.sin(6.5*t+y)+power);
          glow(x,y,2*r,'#f29545',.056+.024*Math.cos(1.45*t+x)+power);
        }
        glow(900,112,211,'#ffe3a2',.067+.021*Math.sin(.72*t));
        if(level>.02)glow(1447,544,92,'#ffd785',level*.12);
        c.fillStyle='#f6e9c7';
        for(const [x,y,a,r] of stars){
          c.globalAlpha=.62*(.5+.5*Math.sin(1.1*t+a))**3;
          c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
        }
        c.globalAlpha=.13+.035*Math.sin(.66*t);
        c.drawImage(mist,211+80*Math.sin(t*.089)+(cam.x-887)*.06,281,764,106);
        c.globalAlpha=.17;
        c.drawImage(mist,401+44*Math.sin(t*.13),488,592,66);
        c.save();c.clip(ground);
        for(const [x,y,l,u,a,v,gold] of glints){
          const phase=t*v+a;
          const alpha=(.5+.5*Math.sin(phase))**3*(gold?.58:.59);
          if(alpha<.025)continue;
          c.globalAlpha=alpha;
          const X=x+Math.sin(.69*phase)*l*.78, Y=y+.65*Math.cos(phase*.85);
          const span=l*(1+.52*Math.sin(phase*.87));
          c.fillStyle=gold?'#ff9c41':'#ffdda0';
          c.beginPath();c.moveTo(X-span,Y);c.quadraticCurveTo(X,Y-u*1.5,X+span,Y);c.quadraticCurveTo(X,Y+u*1.2,X-span,Y);c.fill();
        }
        for(let i=rings.length-1;i>=0;i--){
          const {x,y,t:begin,strength}=rings[i],dt=t-begin;
          if(dt>3.4){rings.splice(i,1);continue;}
          for(let k=0;k<4;k++){
            const age=dt-k*.136;
            if(age<=0)continue;
            const r=2+65*age;
            c.beginPath();c.ellipse(x,y,r,r/(4.75-.75*(y-522)/365),0,0,TAU);
            c.strokeStyle='#fff0c1';c.globalAlpha=strength*.64*clamp(1-age/2.3);c.lineWidth=.91;c.stroke();
          }
        }
        c.restore();
        c.globalCompositeOperation='source-over';
        river?.render(t,rings,cam);
        if(!reduced)drift(cam,t);
        reed(c,cam,t);
        c.globalAlpha=1;
      }
    };
  }

  function mount(host,{state,open}={}){
    const room=document.createElement('section');
    room.className='night-room';
    room.innerHTML=`
      <div class="night-viewport" tabindex="0" aria-label="浔阳江夜。拖动游览，滚轮缩放，也可用方向键或加减键。">
        <img src="assets/night.jpg" class="night-image" draggable="false" alt="月光照在江心。枫树下的客舟上，两个人正隔水听一位女子弹奏琵琶。">
        <canvas class="night-river" aria-hidden="true"></canvas>
        <canvas class="night-air" aria-hidden="true"></canvas>
      </div>
      <div class="night-hud">
        <button class="night-verse" data-link="pipa" title="读白居易《琵琶行并序》">
          <span>浔阳江头夜送客<br>枫叶荻花秋瑟瑟</span>
          <small>白居易 · 琵琶行 ${exit}</small>
        </button>
        <button class="night-mark" data-link="xunyang" title="展开明代画卷《浔阳送别图》"><i></i>浔阳送别图 ${exit}</button>
        <button class="night-mark" data-link="lute" title="辨听琵琶音色与录音出处"><i></i>琵琶音色 ${exit}</button>
        <div class="night-rail">
          <div class="night-audio">
            <button data-night="water">${wave}江声</button>
            <button data-night="sound"><span>${play}</span>琵琶<small>当代听例</small></button>
          </div>
          <nav aria-label="江上视点">
            <button data-view="left">客舟</button><i></i>
            <button data-view="middle">江心</button><i></i>
            <button data-view="right">琴舟</button>
          </nav>
          <div class="night-zoom">
            <button data-night="out" aria-label="退远" title="退远">${svg('M5 12h14')}</button>
            <button data-night="home" aria-label="回到初始视野" title="回到初始视野">${svg('M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M7 12h10')}</button>
            <button data-night="in" aria-label="靠近" title="靠近">${svg('M5 12h14M12 5v14')}</button>
          </div>
        </div>
        <div class="night-message" role="status"></div>
      </div>
      <audio src="sound/pipa.mp3" preload="metadata"></audio>`;
    host.append(room);
    const get=s=>room.querySelector(s);
    const viewport=get('.night-viewport'),img=get('.night-image'),air=get('.night-air');
    const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const lights=surface(air,get('.night-river'),reduced),audio=soundscape(room,state,()=>{savedVerse=null;paint();});
    const verse=get('.night-verse');
    const passages={
      opening:'浔阳江头夜送客，枫叶荻花秋瑟瑟。',
      left:'主人下马客在船，举酒欲饮无管弦。',
      middle:'醉不成欢惨将别，别时茫茫江浸月。',
      right:'低眉信手续续弹，说尽心中无限事。',
      heard:'忽闻水上琵琶声，主人忘归客不发。',
      strings:'转轴拨弦三两声，未成曲调先有情。',
      silence:'东船西舫悄无言，唯见江心秋月白。'
    };
    let opening=state?.opening??!state?.z,quote='',savedVerse=Object.keys(passages)[state?.verse];
    function placeVerse(active){
      const listening=audio.status();
      const next=savedVerse||(listening==='ended'?'silence':listening==='heard'?(active==='right'?'strings':'heard'):
        opening?'opening':active);
      if(quote===next)return;
      quote=next;
      const [first,second]=passages[quote].replace('。','').split('，');
      verse.firstElementChild.innerHTML=first+'<br>'+second;
      verse.dataset.anchor=first;
      if(!reduced)verse.firstElementChild.animate([{opacity:.18},{opacity:1}],{duration:550});
    }
    const anchors=[
      [get('[data-link="pipa"]'),354,206],
      [get('[data-link="xunyang"]'),687,444],
      [get('[data-link="lute"]'),1377,672]
    ];
    let cam={w:1,h:1,bx:0,by:0,s:1,x:887,y:443.5},min=1,max=3.5,frame,lastPaint=-1,anim=null;
    let view=state?.z&&Number.isFinite(state.x)&&Number.isFinite(state.y)?{x:state.x,y:state.y,z:state.z}:null, gesture=null, drag=false, sunset=performance.now();
    const pointers=new Map();
    const home=()=>({x:cam.w/cam.h<1.1?295:887,y:Math.min(H/2,cam.h/(2*min)),z:1});
    function bounds(v){
      const z=clamp(v.z,1,max), s=min*z;
      const rx=Math.min(W*.5,cam.w/(2*s)),ry=Math.min(H*.5,cam.h/(2*s));
      return {x:clamp(v.x,rx,W-rx),y:clamp(v.y,ry,H-ry),z};
    }
    function paint(){
      view=bounds(view);
      const {x,y,z}=view;
      const {w,h}=cam;
      const s=cam.s=min*z,bx=cam.bx=w/2-x*s,by=cam.by=h/2-y*s;
      img.style.transform='translate3d('+bx+'px,'+by+'px,0) scale('+s+')';
      cam.x=x;cam.y=y;
      audio.listen(x,y);lights.pose(cam);
      const active=x<575?'left':x>1180?'right':'middle';
      placeVerse(active);
      const bottom=get('.night-rail').offsetTop;
      const top=Math.max(12,(document.getElementById('bar')?.getBoundingClientRect().bottom||0)-room.getBoundingClientRect().top);
      anchors.forEach(([el,X,Y],i)=>{
        let u=bx+X*s,v=by+Y*s;
        if(i===0){
          const portrait=w/h<1.12;
          const large=opening&&active!=='right'&&z<1.3;
          el.classList.toggle('night-near',!large);
          el.classList.toggle('night-contrast',!large);
          if(!large){
            const margin=Math.max(20,w*.055);
            u=active==='left'&&!portrait?w-margin-el.offsetWidth*.5:margin+el.offsetWidth*.5;
            v=Math.max(top+h*.055+el.offsetHeight*.5,h*.17);
            if(active==='middle'&&portrait)v=h*.314;
          }else{
            u=clamp(u,el.offsetWidth*.5+w*.047,w-el.offsetWidth*.5-w*.047);
            v=Math.max(v,top+el.offsetHeight*.5+h*.023);
          }
          v=Math.min(v,bottom-el.offsetHeight*.5-8);
        }
        if(i===1&&w<560&&u>0&&u<w)u=clamp(u,el.offsetWidth*.5+20,w-el.offsetWidth*.5-20);
        if(i!==1&&v>bottom-33 && Math.abs(v-bottom)<h*.21) v=bottom-38;
        const edge=el.offsetWidth*.5+9;
        const hidden=u<edge||u>w-edge||v>bottom-el.offsetHeight*.5||v<top+el.offsetHeight*.5||(i===1&&w<560&&v<top+h*.345);
        el.style.transform='translate3d('+u+'px,'+v+'px,0) translate(-50%,-50%)';
        el.classList.toggle('night-away',hidden);
        el.tabIndex=hidden?-1:0;
      });
      room.querySelectorAll('[data-view]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.view===active)));
      get('[data-night="out"]').disabled=z<=1.001;
      get('[data-night="in"]').disabled=z>=max-.001;
      lastPaint=-1;
      if(reduced)lights.draw(cam,0,0);
    }
    function run(time){
      if(anim){
        const k=clamp((time-anim.start)/anim.ms);
        const p=k*k*k*(k*(k*6-15)+10);
        const {a,b}=anim;
        view={x:a.x+p*(b.x-a.x),y:a.y+p*(b.y-a.y),z:a.z*(b.z/a.z)**p};
        if(k>=1)anim=null;
        paint();
      }
      if(lastPaint<0||(!reduced&&time-lastPaint>31)){
        const now=reduced?0:(time-sunset)/1000;
        lights.draw(cam,now,reduced?0:audio.sample(now));lastPaint=time;
      }
      frame=reduced?0:requestAnimationFrame(run);
    }
    function glide(to,ms=940){
      if(reduced||!ms){anim=null;view=bounds(to);paint();return;}
      anim={a:{...view},b:bounds(to),start:performance.now(),ms};
    }
    function resize(){
      const w=room.clientWidth,h=room.clientHeight;
      if(!w||!h||(cam.w===w&&cam.h===h))return;
      const first=!view;
      cam.w=w;cam.h=h;
      min=Math.max(w/W,h/H);
      max=clamp(3.85/min,2.65,5);
      anim=null;
      const ratio=Math.min(1.8,devicePixelRatio||1);
      air.width=Math.round(ratio*w);air.height=Math.round(ratio*h);
      if(!view)view=home();
      paint();
      if(first&&!reduced){
        const target={...view};
        view.z=1.026;
        paint();glide(target,2200);
      }
    }
    const observer=new ResizeObserver(resize);
    observer.observe(room);resize();
    if(!reduced)frame=requestAnimationFrame(run);

    const point=e=>{
      const rect=room.getBoundingClientRect();
      return {x:e.clientX-rect.left-cam.w/2,y:e.clientY-rect.top-cam.h/2};
    };
    const pinch=()=>{
      const [a,b]=pointers.values();
      if(!b)return {...a,d:0};
      return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
    };
    function begin(){
      anim=null;
      gesture={start:pinch(),view:{...view},wet:0};
    }
    viewport.onpointerdown=e=>{
      if(e.button!==0)return;
      viewport.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,point(e));
      drag=pointers.size>1;begin();
    };
    viewport.onpointermove=e=>{
      if(!pointers.has(e.pointerId))return;
      pointers.set(e.pointerId,point(e));
      const {start,view:v}=gesture,p=pinch();
      if(Math.hypot(start.x-p.x,start.y-p.y)>3||p.d)drag=true;
      if(!drag)return;
      opening=false;savedVerse=null;
      if(!reduced&&!p.d&&(performance.now()-gesture.wet)>135){
        const t=(performance.now()-sunset)/1000;
        if(lights.tap(view.x+p.x/cam.s,view.y+p.y/cam.s,t,.57)){
          gesture.wet=performance.now();
        }
      }
      const z=clamp(start.d?v.z*p.d/start.d:v.z,1,max);
      view={x:v.x+(start.x/v.z-p.x/z)/min,y:v.y+(start.y/v.z-p.y/z)/min,z};
      paint();
    };
    function release(e){
      if(!pointers.has(e.pointerId))return;
      pointers.delete(e.pointerId);
      if(pointers.size){begin();drag=true;return;}
      if(!drag&&e.type==='pointerup'){
        const p=point(e);
        if(lights.tap(view.x+p.x/cam.s,view.y+p.y/cam.s,(performance.now()-sunset)/1000))audio.dip(p.x*2/cam.w);
      }
      gesture=null;
    }
    viewport.onpointerup=viewport.onpointercancel=viewport.onlostpointercapture=release;
    function zoom(f,p={x:0,y:0},ms=330){
      const v=anim&&anim.ms<=340?anim.b:view;
      if(f>1&&v.z*f>1.28){opening=false;savedVerse=null;}
      const z=clamp(v.z*f,1,max);
      glide({x:v.x+p.x/min*(1/v.z-1/z),y:v.y+p.y/min*(1/v.z-1/z),z},ms);
    }
    viewport.addEventListener('wheel',e=>{
      e.preventDefault();e.stopPropagation();
      const pow=clamp(-e.deltaY*(e.ctrlKey?.009:e.deltaMode?.034:.00155),-.43,.43);
      zoom(Math.exp(pow),point(e),0);
    },{passive:false});
    viewport.ondblclick=e=>{
      e.preventDefault();if(view.z>2.2)glide(home(),580);else zoom(1.8,point(e),580);
    };
    viewport.onkeydown=e=>{
      const d=120/cam.s;
      const next={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key];
      if(next){opening=false;savedVerse=null;glide({...view,x:view.x+next[0],y:view.y+next[1]},230);}
      else if(['+','='].includes(e.key))zoom(1.36);
      else if(e.key==='-')zoom(1/1.36);
      else if(e.key==='Home'){opening=true;savedVerse='opening';glide(home());}
      else return;
      e.stopPropagation();e.preventDefault();
    };
    get('[data-night="out"]').onclick=()=>zoom(1/1.4);
    get('[data-night="in"]').onclick=()=>zoom(1.4);
    get('[data-night="home"]').onclick=()=>{opening=true;savedVerse='opening';glide(home());};
    for(const [el] of anchors)el.onclick=()=>open(el.dataset.link,el.dataset.anchor);
    room.querySelectorAll('[data-view]').forEach(el=>el.onclick=()=>{
      opening=false;
      savedVerse=null;
      const narrow=cam.w/cam.h<1.26;
      const v={
        left:{x:narrow?295:365,y:466,z:narrow?1:2.25},
        middle:{x:narrow?798:887,y:narrow?408:377,z:narrow?1:1.18},
        right:{x:1448,y:476,z:narrow?1:2.03}
      }[el.dataset.view];
      glide(v,1110);
    });
    return {
      snapshot(){return {...view,opening,t:audio.snapshot(),verse:Object.keys(passages).indexOf(quote)};},
      destroy(){
        cancelAnimationFrame(frame);observer.disconnect();audio.destroy();lights.destroy();room.remove();
      }
    };
  }
  window.Night={mount};
})();
