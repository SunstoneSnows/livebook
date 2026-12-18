// A single performance can accompany any number of open views. The source
// element belongs to the track, so destroying a view never restarts the sound.
(() => {
  'use strict';
  // The 512 peak values were measured from each bundled MP3, downmixed to
  // 22,050 Hz mono, then normalised per track. Works directly from file: too.
  const signal={"liushui":{"seconds":89.2,"peak":"JnBFT2xQY1hxTFYzQjRwSEhrXlcvYVRnaotOf0E8RXmIdZatd4dfeYFkelFpbn5+cW16cntYiGdZbWqElneYYGFnhXlhenxmgmRcg4OebITaf/+jsKqaqm5qVWWbZGVQYIdWXUeBZFxgV3hoiIJvgFVxd3aCXXF8hYhhjV6Hc1h0hHh2bWVqe2B7Y2Bwj2WfpNufco9zep5mooJagG1xXG5kimJxgHh0YV1zo39eiItoa1hfVlSAmaqYtIaQp3NRSYh6cHlXXFJUeG1wW15hg2dhPoVsZ1dQg3elnoLJiWRRcpJlb2d0W1d8a2lqXVOSeGVwZmhncFhoU2B7s3ujVba3b1VUkHRsVnVvTG9bfFeDa56Hb4FhaVBoTVa3jnh0q2F7aaSCwZeYoXBmbMFzeWBhYmdqco1ecWJiXW9fXl2HiGhoUnFfhE1ogIF8WGJvb3xfmFh0XndbTXlddE9qWleGX2FoZ1R3c2BoWm5kWl2BZVaHhnWUfVJXbmmEfG9sfX1cflFnUIJZXVaBgmKQX11nVnZbbVBkU3Bqa2RLTmJ2c41ugYBoeZ5vimKggXx+l31sfmt5Yn12YY1ubVVUjYNxYZOQdWGvgJZsm4ttWaiieVyWiYCTtX2Cp5VrTkw1VjMvdGw4MltZST4wTUYyLCglIm9POjMwLSYhIBsSCwY="},"yangguan":{"seconds":73,"peak":"AQFmlGRBPDYvLSQgHBkWFVWBPy9jY0k4OS8kHllISSwoHxoYEhVgPy4mHhwVFRIPDAoJBwcGBQUEBAQEBAQDBAMDAgOeZUo5NDAoHxyHkGFEuHNPQS0iqZFlQDQuJ7aCVjwyMiogGRYTEhAOCwpvcEE8MCMbFhMRDgsKCQgHCWRSKScjGBQSDwwLCggIBgQEBAMDAgMDAw3/wVRCLiYpIxwUDgt7eEU7KSAZFBEKCQq0u10xJB5YMSAgGBSPcUk+KSUiCi4jDnFbRC4qIh8XEhMXxHJLPjEsJRoUEJyFbVpORDUkGxkYGBYXFhIPDg4NCwkICIOLUTwzLiciXH5YQ2dlTzgsZVw7LysgmIFbVkk6OjIkIhqiXVU7PDgtKSUgGxkVEy8rIiAaGBcTEQ4NCgsKCgoJBgYFBARbaEc9LyUhHXl2Yce3XUczx5VmUzqch2tCOTQzLB8aGBWerlpUNyonHxkUERKqkVw4KCEWFhUQDAkICAcHBwcGBAMConZURS0mIiCMWoJzVkY5KKRiOz0hinRWMzUoKCAWFBMREQ8LCAcGg7BQPypKxYNfPCw2JR4YFRgWFBBZdk4/O9XdeElBMTYnHBgbGhQQDQsSEQwMDcnWcj4jIRo1JXB7RC4eLBkXEQisYjwyJh8dHBSMZjg3HhsZExEQDwsKCgcFAwE="},"pipa":{"seconds":11.417687074829932,"peak":"AgIDCi9JOWN7VT4zQMD3r7dagF1JPC01JCIkGxcaGxgVEA4NDxAPDQsIBQYGBwQEBQYHBgQDBwQFBgUGBQYEBAUEAgMDBAMEBAMCAwICAgMDAwIDAwMEBAQDBAIDAwICBAICAgICAwQEAwMMQj9eY0s2Ji9+j5Z9YnxENUVLRkExJRciJCASEw4UFg4PDg4JCAkMDQwLBwkHCQoIBgYHBwUEBAYGBQUGCAcGDTM/UGdhTE5m16SZenehZWltZEhrOio5PTEnGB0gHCEXEhESOVBGTESCXVLy/5p6YWJXQEAuKjIkIiYjHxooLTtIMC8eL5Cjb3xRV15hRTQ3LC0yIS1EUC09OIKATj8kOE9KLB4eIh8mdXGCT06ndms+LRtEPBEhGVVSIyYvVERWIx45RDx6TUo8eZeYOjVEbGdSTIZZOjMiOEM0NW1ILztMcWhBWlQ5PVhdbFtJoZlQVGKTSENaRnt2QVpeNjSKTkIpWaJcPmqecElie2VLe29zQTlXaEk5gXaLaUR3dFuAl2dRW3NOSqKadYJnV1FTbLdlRm+Mc26Ekld1X32HTUOWclVPXFRdRjOxnmdOVlg/OyItNS4mNTUgGx8XGA4PEQ4RDg4NCQoJCQkHBgkIBwgIBgUFBQcGBggGBQUEBAQEBQUFBQUEBAQFBQQEBAQFBAQDBAQ="}};
  const tracks=new Map(), views=new Set();
  const versions={
    liushui:['qin','川派古琴　·　《天闻阁琴谱》1876 年本',[[0,5.4,'疏声'],[6.2,14,'滚拂'],[82,89.2,'收束']]],
    yangguan:['han','古琴　·　《琴学入门》1867 年本',[[0,8.4,'起音'],[9.4,20.7,'余韵'],[21.3,44.5,'长句']]],
    pipa:['night','当代琵琶听例　·　曲名与独奏者未载',[[0,1.95,'起音'],[2.2,5.15,'间隔'],[5.2,11.4,'密拨']]]
  };
  const rates=[1,.75,.5,1.25];
  const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
  const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const svg=(name,size=20)=>{
    const paths={play:'M6 4 19 12 6 20Z',pause:'M8 4V20M16 4V20',repeat:'M4 8H19L16 5M20 16H5L8 19M4 8v4M20 16v-4',rewind:'M4 4V10H10M4 10a8.5 8.5 0 1 1 .5 6M14 8h-4v4h2a2 2 0 1 1-2 3',close:'M6 6 18 18M18 6 6 18',clip:'M7 4H4V20H7M17 4H20V20H17M8 10V14M12 7V17M16 10V14'};
    return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>';
  };
  const control=(k,title,label)=>'<button type="button" data-listen="'+k+'" aria-label="'+title+'" title="'+title+'">'+label+'</button>';
  const pick=(node,key)=>node.querySelector('[data-listen="'+key+'"]');
  let active=null,mini=null,frame=0,last=0,layout=0;
  const playing=()=>!!active&&!active.audio.paused;
  const waiting=()=>!!(playing()&&active.buffering);
  const ambientSync=()=>{if(typeof ambient!=='undefined')ambient?.update?.();};
  function seek(t,v){
    const goal=clamp(v,0,t.d);
    if(t.audio.readyState>=1){t.audio.currentTime=goal;t.pending=null;}
    else t.pending=goal;
    refresh(t);
  }
  const position=t=>t.pending??t.audio.currentTime;
  function snapshot(t){
    return {t:position(t),rate:t.rate,loop:t.loop,...(t.scope?{scope:true}:{}),clip:t.clip?[...t.clip]:null};
  }
  function refresh(t){
    for(const v of views)if(v.t===t)v.progress();
    if(active===t&&mini&&!mini.hidden){
      mini.style.setProperty('--song-pos',(position(t)/t.d*100)+'%');
      const output=mini.querySelector('time'),label=time(position(t));
      if(output.textContent!==label)output.textContent=label;
    }
  }
  function paintTick(now){
    frame=0;
    if(!playing())return;
    const t=active;
    if(t.clip&&t.loop&&position(t)>=t.clip[1]-.012)seek(t,t.clip[0]);
    if(now-last>(t.scope?30:45)){refresh(t);last=now;}
    frame=requestAnimationFrame(paintTick);
  }
  function playLabel(button,on,big=false){
    const busy=on&&waiting();
    if(button.dataset.on===String(on)&&button.getAttribute('aria-busy')===String(busy))return;
    button.setAttribute('aria-busy',String(busy));
    button.dataset.on=String(on);
    button.innerHTML=svg(on?'pause':'play',big?27:19);
    button.title=busy?'录音缓冲中，点按暂停':on?'暂停':'播放';button.setAttribute('aria-label',button.title);
  }
  function update(){
    views.forEach(v=>v.modes());
    const needs=!!active&&document.body.dataset.view!=='shan'&&![...views].some(v=>v.t===active&&v.root.isConnected);
    if(!needs){
      if(mini)mini.hidden=true;
      document.body.classList.remove('listen-docked');
    }else{
      if(!mini)mountMini();
      mini.hidden=false;
      const name=pick(mini,'return');
      name.textContent=active.o.name;
      name.title='回到'+active.o.name+' · '+active.o.credit;
      name.setAttribute('aria-label','回到'+active.o.name);
      playLabel(pick(mini,'play'),playing());
      positionMini();
      refresh(active);
    }
    if(playing()&&!frame)frame=requestAnimationFrame(paintTick);
  }
  function positionMini(){
    if(!mini||mini.hidden)return;
    const a=document.querySelector('#bar .barleft')?.getBoundingClientRect();
    const b=document.querySelector('#bar .barcontrols')?.getBoundingClientRect();
    const gap=(b?.left||0)-(a?.right||0);
    const fit=gap>=266;
    document.body.classList.toggle('listen-docked',!fit);
    if(fit){
      mini.style.setProperty('--song-center',(a.right+b.left)*.5+'px');
      mini.style.setProperty('--song-width',Math.min(317,gap-25)+'px');
    }
  }
  function scheduleLayout(){
    cancelAnimationFrame(layout);
    layout=requestAnimationFrame(positionMini);
  }
  function halt(t=active){
    if(!t)return;
    t.audio.pause();refresh(t);update();ambientSync();
  }
  function close(){
    const t=active;
    active=null;halt(t);update();
  }
  function mountMini(){
    mini=document.createElement('aside');
    mini.className='listen-mini hud';
    mini.setAttribute('aria-label','随行听音');
    mini.innerHTML=control('play','播放',svg('play'))+
      control('return','回到曲目','')+'<time></time>'+
      control('rewind','回听五秒',svg('rewind',18))+
      control('close','停止并收起',svg('close',17))+'<i></i>';
    document.body.append(mini);
    pick(mini,'play').onclick=()=>toggle(active);
    pick(mini,'return').onclick=()=>{
      if(active&&typeof visit==='function')visit({type:'object',id:active.o.id});
    };
    pick(mini,'rewind').onclick=()=>{
      const start=active.clip?.[0]||0;
      seek(active,Math.max(start,position(active)-5));
    };
    pick(mini,'close').onclick=close;
    const bar=document.getElementById('bar');
    if(bar){
      new MutationObserver(scheduleLayout).observe(bar,{childList:true,subtree:true});
      new ResizeObserver(scheduleLayout).observe(bar);
    }
    window.addEventListener('resize',scheduleLayout);
    document.fonts?.ready.then(scheduleLayout);
  }
  function applyLoop(t){
    t.audio.loop=t.loop&&!t.clip;
    if(t.clip&&t.loop&&(position(t)<t.clip[0]||position(t)>=t.clip[1]))seek(t,t.clip[0]);
    update();refresh(t);
  }
  function showError(t){
    const msg='这段录音未能载入，点播放可重试';
    if(typeof toast==='function')toast(msg);
    else for(const v of views)if(v.t===t)v.root.querySelector('.listen-help').textContent=msg;
    update();
  }
  function start(t){
    if(active&&active!==t)halt(active);
    for(const el of document.querySelectorAll('audio'))if(el!==t.audio&&!el.paused)el.pause();
    // Stop the separate demonstration or ambient river sound when the listener
    // explicitly requests the recording in a side-by-side view.
    document.querySelectorAll('[data-night="water"][aria-pressed="true"]').forEach(el=>el.click());
    document.querySelectorAll('.qin-demo').forEach(el=>{if(el.textContent.includes('停止'))el.click();});
    active=t;
    if(position(t)>=t.d-.015||t.audio.ended)seek(t,t.clip?.[0]||0);
    applyLoop(t);
    if(!t.audio.getAttribute('src')){
      // Early play needs the user gesture. Do not keep downloading another
      // copy of the same recording while the media element is streaming.
      t.preload?.abort();
      t.audio.src=t.url;
    }
    if(t.audio.error)t.audio.load();
    t.audio.playbackRate=rates[t.rate];
    t.audio.play().catch(err=>{if(err.name!=='AbortError')showError(t);});
    update();ambientSync();
  }
  function toggle(t){if(t===active&&playing())halt(t);else start(t);}

  function getTrack(o,s){
    let t=tracks.get(o.track);
    if(!t){
      const audio=new Audio();
      const data=signal[o.track];
      t={o,audio,d:data.seconds,peaks:Uint8Array.from(atob(data.peak),s=>s.charCodeAt(0)),rate:0,clip:null,loop:false,pending:null};
      tracks.set(o.track,t);
      audio.preload='metadata';
      audio.onloadedmetadata=()=>{
        if(Number.isFinite(audio.duration))t.d=audio.duration;
        if(t.pending!=null)seek(t,t.pending);
        audio.playbackRate=rates[t.rate];refresh(t);
      };
      let delay;
      function ready(){
        clearTimeout(delay);
        if(t.buffering){t.buffering=false;if(active===t)update();}
      }
      audio.onwaiting=()=>{
        clearTimeout(delay);
        delay=setTimeout(()=>{
          if(active===t&&!audio.paused&&audio.readyState<3){t.buffering=true;update();}
        },280);
      };
      audio.onplaying=audio.oncanplay=audio.onerror=ready;
      audio.onplay=audio.onpause=()=>{
        if(audio.paused)ready();
        if(t===active){update();ambientSync();}
      };
      audio.ontimeupdate=()=>{
        if(t===active&&!audio.ended&&t.clip&&t.loop&&position(t)>=t.clip[1])seek(t,t.clip[0]);
        refresh(t);
      };
      audio.onended=()=>{
        if(t.loop&&t.clip&&t===active){seek(t,t.clip[0]);start(t);return;}
        update();refresh(t);ambientSync();
      };
      t.url='sound/'+o.track+'.mp3';
      // Some static servers ignore byte ranges and silently seek to zero.
      // These small excerpts fit in one local blob per track for accurate cues.
      if(location.protocol==='file:')audio.src=t.url;
      else {
        t.preload=new AbortController();
        fetch(t.url,{signal:t.preload.signal}).then(response=>{
          if(!response.ok)throw Error();
          return response.blob();
        }).then(blob=>{
          if(!audio.getAttribute('src'))audio.src=URL.createObjectURL(blob);
        }).catch(err=>{if(err.name!=='AbortError'&&!audio.getAttribute('src'))audio.src=t.url;})
          .finally(()=>{t.preload=null;});
      }
    }
    // A live playhead always wins over an earlier navigation snapshot.
    if(active!==t&&typeof s?.scope==='boolean')t.scope=s.scope;
    if(active!==t&&Number.isFinite(s?.t)){
      t.rate=rates[s.rate]?s.rate:0;t.scope=!!s.scope;
      t.loop=!!s.loop;
      t.clip=Array.isArray(s.clip)&&s.clip[0]>=0&&s.clip[1]>s.clip[0]&&s.clip[1]<=t.d+.05?s.clip.slice(0,2):null;
      if(t.clip)t.loop=true;
      t.audio.playbackRate=rates[t.rate];t.audio.loop=t.loop&&!t.clip;
      seek(t,t.clip&&(s.t<t.clip[0]||s.t>=t.clip[1])?t.clip[0]:s.t);
    }
    return t;
  }
  // Time-aligned measurements of the packaged performances. This also works
  // with file://, where routing a local media element to Web Audio can mute it.
  // 22,050 Hz mono, 1,024-sample frames every 256 samples. Onsets are local
  // maxima in positive log-magnitude spectral flux (Hann FFT), exceeding
  // 1.48 × the 29-frame local median + .06 × the track's 99th percentile,
  // with relative RMS above .026.
  // Keep the stronger of peaks <7 frames apart (5 frames when both exceed
  // .95 × the 99th percentile). Each event is encoded as a
  // big-endian frame number and max relative RMS over the next 5 frames ^.55.
  // Alternate frames also store sqrt(relative RMS), sqrt(relative upper-band
  // magnitude, FFT bins 70–389), each normalised within this performance.
  const measurements={"liushui":["Iww5FkwcXRxqGHUXgBmENo9Fmo6khKZ9m2CSV5FMkkWRO4w2jTuON40vjS2TPpp8mVaRSow3iiyIJoYihh+FIIQhikGUbJ6LoISfa5xVlVKXaZlmk1aOP4s0iTSHLoUqjV6WaqN9o4mbZ5tYl1eST5ZZllyQR5A4kDaLMo9NmHOegKaYp4Sca5hlmFKVUpZHk06PQ5A8jTyMNo01lnOaeJJaj0eLPYg4hjWHL4gwhCeEIYUihyeILIc7iECRUJNdjDOKJogjix+MJIgrhymJHYtFkWalgaaMmF2SSI5IjDyJN4c1iDSIL4cqiCiIKpFkkV6KTIw7jDiLMIsoiSaHJockhyGHI4k/k1echaWWqIifcppcmlWWTJU/lD2SPJE3jzCNMpI6k26OSYk+iC6JJ4cnhyCGG4YbhhqGFos1k2+bap+GnnaZXZJWkUqUb5ROjT2HL4Yqhy6GJIUniDuNVZmAnWOVUZROk0yVX5NaizyKM4YohiOHIoU4kFGeg7CetJinf6BwmmOVUZRFk0GOO4w5izOKMo00nY2gZ5FTjECLOIwziiqIJ4gliSSIKIlLjV2SZo9eiEGGMoMwgiqDJ4YoiCyLKo4oiyuINpJAk1iIR4Q/ijSHKIU4knGTb5l/poWgfZp5nWWmha2DpmmnXbBev0+5VZtRnFqmY6xfsHiqSaF5pmqxobePup29oMe41MHYqc6hwpu7lrSOqoStda9iqmGoaqN7oXamgK+buJi3jLGUrH6md6dupHGgaZ1enmGcXpdYmlqedp9vnGadeaJ5qYSyibeLtZy2k7eTsYipe6RwoF6eYaR0qHmnfaJvoHqgc6B/pn+qka2Mr4ereqhxpHOfZZxpl2SYWZtYl2CSUJNjk2uVV5xxm2ebYqFzoWyiaqN7onugc5xrmmqZYZVelFuYWpVRl1OtkbqjvKO3mLSatZ64m7qou5y+pb6ftpmvgrCWrXuqeqZtoG+eZKFqo1+fbJ9spGifb55mqnavga6ErYCodKJxoGqbW5lYpX+vhayIp3uohaqDqYqqgqmFp4Omfqh9p3Sfbptmm2KXXJZjlluWV5lim1+hjKJ0oYOnfbJ/s4Oseqh3pnalb6JonmOdYJ1gnFiaWZ1Xnl2aZZVll3GjeamNqourdqmGpX+fcp5rnGOZaZlonFuYY5NUnFuln6F6o3Cvk6+DrXi1kr6Tvou4mLqRwI/AkbiFtn+5frB0qXavcbV5r5SqgbGTs5uzlLaguZS5mK+FqoSthal0pXelb6JmnGiZYZpimWKVW5NVlGWaaaBpp3anhKWFpYGfcZpzlWqXYplkmVqfc6Z9rY2thqyOr4uviq+Ps5S2l7OVqoKjfaBtnnWcaZ1pnmigZKFhn1+fYp15mWufeaaJqYCsgK6JtZa3jrOQrXinfKl5q3GkbppqnWKeYpZflFihfKZ3pIKoeK6Ysoi1n7WIsZasgKhyoWqgZ6Jlm1yXXZlYmVWZe5VklXKZcaBspn2oi6qRspS5mbaQsJStg62DqH6kabCWu5+8oLmctZexjbSct5e+rLyftZmuiKiGp3mjcJ5onnOeZp5zn3ahcqiHsH60iLSKtoy6grZ9r3OwaqxosHLQt+fh58vOvamVpIifY5hglWSha6x7sYmwg7Vr2+Tr0vXx///w49q30qTMh7xosGitXLNb01rSdLFxoWCpTbRrxqvLrr+bvJu5mrSPuKG9n8GpzL/GwquIoGWznMOsxrLCosClwJ7ClsOpwJq9l7J7rYCsfK19qnClbqRyomifZ6Bio3mfZ55ooHOha6Jkn1meV51anFabTJhPk0mRSJJQmWqdcaKHpYukeKaLqoG4qMGpwau+mrqQuIiydax3q2ynbKRfomKeYptcnVqbZ5ZcmW+adJhml1SVSo9IkFOQS49FjT+NPpFelGSXY5ttnGybcJ1yo3yqj6yMsYi0f699rICnbaFnoGefYZ1dnGOZXJholl+VZZZ2lWqaY517l3WVZphnlm2PY49Sj1mSZpVqlmGXa5lgm3abbqWLtJbAur6msY+peKRromifap1knV6dXJ9dn2CaWJhel12SWJRum3ibdZZimneddZppl12WZ5RkkFiMVJBWlF6XYZtxnGuccaOAr5S0mbWTs4+ugKh0o2ShaZ9Zn2acXJxgnGKcZp56m2miiK+esJWrdrORvai9pLeXs5CuhquCqXuga6FzqHunhaiFqHenhKhzsJi4mrqttJmvj61xp2eiaaBnnmKcVJ1VmlmVXZNkklWYcJ17onaldaV8qnyvj7CNrYWmgKN0oXOabJhcoG+leqOBonqjeqd2rpqyobeWs4qrf6VxoW+hZaBkoWSeWptgmVidY55smlacdZ16nnKjbqR2pnupjamEonScaZtvnG6aXZhenFycdpxunHSgdK2Vt5m2n7CTsXiveqluoWueW59bomWiX5tPmV2aVJ9fn2mXUp12qZGtjq+IrIylgqN0nmmccZ1vnGCfX6Bgn2qeaZ1qnm6dbaaOtZ6/p7yjtZq0ja95qmamYqBenV6cW5lbl1uUU5NXklaPTpNumn6feZ9ynWesjLGNp4Cid6Fym2mcbKaGrI6xjK+frYaxmLKTtJSykLGOtIKvc6hwpGikYaFum2CZYJVWlWKUTpNemG+bdqFgo3KlgKqCp3+leKV2o3CiaJ1immyfdqN9qImpfKV9pnupf66RrH6uhK58qXapb6dso2CcWJlcmFWZVZppmV6cX6WLrYuxka+Hp4CmerB8sX2pb6dpoWiZYZpjoGKhbKBvomWeZ5hxnGyfdKFlo2alXqJgnlGbV5RNkUyTTZFOlVOWZpVcm3mniK+PrpGui6yCqIKohad4pm2hZaNmr4i0jLWXso63lMCpyr7SsMqywJjAkMGQupSxebCHsn2xia9qwazZy+Ha2cfPrceOx5jJlcCFv3rCfLp1tHSrZaVtrnOycbORtG26iLuJsYq1jLmIuY61fLSctX2teqZuomigXp9ToW6gZZ1ZoG2iZamTq4qqk6qWoXSZV5ddmFyaT5lUlVGTRpZgm22ga6R8oXGigaZ3q46yibWavZy+mbmXtnyzd7Fsr2qqaaRko1qjWJ5QmFGVV5JRlW6bb55qonGng6+QuaC8lbWMr4eqc6BmpHurhquOpYCjgqeJqIirkK2Qq4SmgqqBqniidZ90nmWbaZdgl1+ZWZVUmmuigqBvoXmnfaqJrJCvlauKpICheaFrn3ScZaB5onOfeqFyp4yngqaEqX2ogqZzpGugXaBrnmGcX59noXSfcZ1tpIupjqqEq46siLCNvqvEuL6ktZK2i7B2pXCmf6eEqYCohKuIspq3nraZto20ma+KrIKqdqt6qX6kcaJloGmbZp1joGqfbaOIpYikd6J+oHWedJx6n2qcYJdcnmipfquBr46zibKBtZm+p8Cnupa6mr+SuH+2e7hwtGywZKlkp2GgXqdlrGGfYpxmpZOokaSCqYipi6yLtKOznayOqIGphqN2nWSniK2NqoKlgqF+o4Cli6R+pX2re6x1p3Kga51lnWueappnkV2TV5VckleXdJZzl2CbaJt4m2yec6WDqImlf6FzmGmWYJlgmWiWZZdslmSWbZ5qn22YY5Zkl1uWapdclFGLSYtIkk2RTJNgmn+ddaF3pnWzirygvaK+mLqQsIOpfaVzpGWmiq+StJG1lLycx6zJqcafwJS6hrmGtnqxgKx5rYmyg7qixKrCrcSpxq7BnbyYtYq7i757tnqobKZorWqtXq57tHu3gLF0q4WugL+oy7XFp8KhxKLFjb+Rrn6mcal+qHeia6FsmWSTWZVimW+fd5xunF+bd5holVCSTZBNkESRRpBHjT6PVZRgmoCgdp96nmymgrGXvq6+q7V8spOpfqJnonSeaZxpnmKcWptYnGOdapxvnHGgfKR7qIKohqaBrJS0orGcqIWigp96m1ydb6BynnqdbaB1nmyec6F5ppGpfad8n2ygX6NtnGeXW5FWkWKTU5NplV6Zcpdxk2KTXZZrnWawkbmhtJStg6R0nlufdaZ9qomoeKh6qX+sh62Kr3mtgKuCq3embaNsoF6cW5dbl1eXYZhpmWyXaphel1iTWJRammujd6V2oWyeaZ9inV6WTpVjnm6jj6R5oXymfa+WspC1qLGFrH2qeKhupmyjY6Bgm2KebKBtnnmhcqF1nHCYYZVUkU+PRY1Giz+KPYk4iDaPUJNTkmWXWJhjoXGrfLWguJWxkK5/qWOiZ51jmmeVV5NSlViWUpRalm+ZappqmWeZYJphnG2bapdvmWqUY49ljVuQU5BTj02QUJRjmWyfhKaFq4azfbuqvKW3mbOIsICvcqpqqXCrZappp3Krh7GHrpK5ib6JwZvRqtKqxpvFisGBu3a6dLhrr2ChW6JlqmythK2BsY24kMCfyZra0d/D067Gr8iUwYO2dLlwr2WjYZ5enVucaZxhmV6YaZ1ln4CgfJ1vmWiZaJhXlVKTTpRLkECNQZA9lFybXp1pnmifdJxspYq2o7qmtJSyg7B5rnSsa6dgp2OnZKhXpF6iWqFloWephqp8qG2kap1pm2CZVplbmGGXW5VTlVKgcKZ2pYmme6aHpHyrl6uOqoepiKR5ooChap9tnmmcYJlalVqWXpZnklaVYpp7nWybY6BnrXiwha6Eq3mlb6Fiolmmd6p+q4SnhaJ4n3CggqWAqY6oe6uDr3queqx0qW+oXqdop2enWadepGSiXauJqZGfbpxsm2aYXpVblF2SVJFQkEiPR49EkEKVa51non+lfbegw8DCs7uatI2zibJ3snKxcK9sqWegYpxcnGOYUJx5poelfqRtqGmrca90rniocqRloVmaVJhRnG6eaKBpnnKcbqGDpoqqn6yGqIKieJtkl2aWaJZal1WWYpRRlGOWX5typYKnfKZzpmaiY6BenlibUZdMlEeRRpBGkkqWT5tdnVybWZxin3ekgqNqnWSbXJtdmlSYTZJJkFaPTo9ZkFycgqJ+mmKUX5RhkVmQVo9Rj0uOS49ak1WWaKFqpYG3l9C40sfMt8mmvoaxf69utXC0cq5jqG6rgq92sY6/pMimxJjBhcCTsYindaJsnmybZpljllyQT5BAk06cbaR+p4Ksh7mGw7LKs8ytx6nFlsikxIy2bLRptGytaq9orWaqZqdool+jdaF6m2aXVpdgl2SWXpFPkEaSRZNKkVCRTZZjnGycdqR+tJ/BrMOyuJ2zga5/qXmodalvp3Shb6JpoGWfZJtmllqadZ1/pHGmhKiYpHOec55xm26XXpFPjU2PTpVdnGmba5hclmiUXaF/q5awna2KpX+je6NvoGKZVphamVmXXZZUl0+WVpJalGeccJ5wmm2ZZ6V7sZK1lbCKpnmaXJdwnW+ddJ5rnnWccqeWsaOtnqOJoHKgdKFvnmOaXpxUmFKUVZZSlVySWpNVnHinjq6Uqn+ldqyIq5KlfaJznG6dcpprn26phaeDpnmmd6aIrozEu8zGwbm0i62JspeykKyBqHqjc6RvpHGfaJtpmmWZapx0poCtnq6Cq5Cje5+AnXmWbZZunXWjdaFsnGqcbKN+rI6unah5oGmcZJlcmWSaVZVOlFCSU5JMklqRU5hopY+nj6B4oHihjZtim2ObdJdgl26STY5KjVeOWJRhmGCZWJVjkluRSpJPmX2ffcOy4Obj5dzV0bvBrLOLsYKxh6xxo3OedaBwnGScaaWGqYmrd7CKr42qhaV8oG+gc551m1+jfaqCqYmnfaeAqHmtkrWiu6m6o66So3uleaFwnWyfaZtgmGKXY5ZinICffp5tnGKefJ53mWOWZ5NalV6XXp9wrIGtiaqBr3q7pcm40cbRuMq2w6a6jK6FrYKuga+Iq4SofK6EwJ/OpdCZ1bzTqcaTwIu+iL+IvHizcahjoWGhc6uGs36ugK6Cv7LQy9LJyr7GmcKMwIrAhbl3r26rX6thrGqmXZ9mnFyhX6h6qYuoh6N1n2CdU5ldllWURJQ9lUCYX5tooHmqcq2Dr43AqNPP3M7Yzs21xKK8k7N+sHuueq11q2qnZqNeoW6hZ6N2pX2nga+QsIunhKR9poejd6BsnWiXaJppo4OoeqZ3o3ShbqN5po+mfKN9pXOnf6FynmehZJ5kmV+aW5tZmWiXZJlkn3ikcaZqp4GkgKBzn2iebZpwnGGbYZlson6oga+EsYKwhreXuam0l6+GqnyqhK58pXSfaJ1poGWgX5pdl1mZXqF/ooaid6WDqZGmiKB8nHWbc5l4mWiYYJt2oXigfp95oHGfdaJ/p42oiad3pnilaaFdnmGbXJxemWKbVptemF2ecaJ2qHamfaFynm6eZ51smGqXW5hcmF+beaR/qG6ieZ1lpGajhp+CoG6hcqBunFWaWZpVl1mXVJZRkV6VUJdilVyjhbattKKpha+Gu5O3nq6ErYSsg6p/nnWeaqmPqX6khKZ6pHilhq6YsZSujayIqnGkZqBenW2dWp1lm12cZJpmmmGid6eSrJSqg62FsYqpfqJ6mWeVYZhmmF2ZUKB1qYKrdqaConSfcZ5wn3Kdc5lll2eXVpRdlleXZ5lno2qrgq55rXuoc6VipWyocbOKspOuiax8rHyqdKlyq3KuY61LoE2dW51dm12aZZprq4W4k7mStpetjal3oXCZa5del1yVU5Nfl0qXZZtvo2SlTaN+qpKndaWDp4Gmb6NvoXSmbqRloFybY5lblmKaZ511oXasl7Wit6Kxiql0o3SdapdgmF+WXJdelViWV5hhnWOaZplSpYqvm7mWtoyqc6yCq4Kibp9qm2KbY5pgnl2gW51un2Weep9wo4mphK6Uq4GldaRro2WgY5tlmVybW5pZll+WVpholmGdeaWLpX6eZZ10nnSZa5ZelWOYZ5ZYk1GQT5BRkl+ZXpxknGaaaJ9rqpS1m7aarISkdqNpoGybXptcmWabYpphmVyaXp1ioISigKJtpn2riaR6mmaTT5FMjUuNR5FjlGSVbZhymnSccKF5qZOqj6iDpoChbJ5qmmaYaZhgl1yWVZVclWiYYZhjlFuWapx5oYKmh66OtZ+4pbSWrYunf6V+oG+ZZZpsmnCcb5txn3KjjaaIpoOocKyGq3alaqNkoWOgYp9amGiUXJVjmluWYpdfoISmiaR+nmudWZ9pnmicWZlPmlWZV5RMmGWaZqJwpHqnebOlvau/rLaTrYukeZ9qnWedaJxkmV+ZV5tlnF+cbJhlmWejj6mWqYihbqN4poejf5lql2maaZhtlF+RVpZinWmdc51on3OnebGdsJaseahvpG+gaqBin1mbYZ1hn2acZ5hdll2TVZRom3ajd6N+poemf6J7nnOcdphrm22fb6Bsn1+ebKBzqYmvn66TpnOdb595m2SYXJhVll6SW5VZm1SZUJhkmludcJplnmmmh6qHqourh617sYe7r7yis4ytg6qApWyibJ5pn3qicqV2pX6ohrCTuZfBr76ct4+yf6x5q3Kzi75uvmu1cahZoWWjhp5rmF6VXpddllqWYp1kmVWVUJVYl0+TSoxEi0eQR5NSmk2gWp1UnGWgdaN0pX2pc6hwpmqpbahgoVuhYaVko2SeeZtln4Kmjad8qH+uj62Iq4WqiaqGpHmbYptnoW+mdaZ5poGle6V4rJmwlauNp4iifp5rmmSccptqmGSZaJdglWSWY5pwp5KqmKV8qnutiaqFpnOmdqRtoW+aX5ddmmqebqFyoW2icKJtqH+rg6qDp3akbaJloWGfZJxVnFqdXplblmCVXZRdnXSecqF0qYSpi6SDoXiefJ95n3OdaplolWiZY5ttml+caZxhooSsjK6QqnqiaaByoWejW6Banl6cW5hMnFmcXZlallqVXJpvoYWkf59snGmfdKBumWaVWJNbkVyVYJtbmm+ZZ55wpXWxprWdrZKogap/rH2ncKJjoGmgZJ1ilm2aYJpjm2usmrWdt6a4nLCPrYSqhaaGpHydb5plmm2YaZNekVyWYZhammebWptvnW6cbKWPqJOicaN9ooWcc5pgmWKUZpVlllqWYpRflmuVWJtxpY2ngqqKr56wmauNrJKqjaOJoX2ddZh2mG2VbJRrlWGUZZlmnoaojKmIoHubZpxgm1uZVpZblVSWWJJXlV6aWp9+oouihZ1jmmaZZpZiklWQUZFXj1GOVJFRl16VXJJak2OcdKiaqZKmgaBjmV2XZJdflVOVTpJRkFWSUZJYkFuTX6GOqpqrmqKLmG6abZ97nHiWaZVglmSWZZZtk2WTZpNYlVqWW5ZnmGyWapZlllyWWZZTl1acXKBVm1CaYZpjmmydbqBtqZOvm62KqniufbCFsJGxiLF+rnKlbqFuoXGje6d8p3yjfamDs5+1nrSMq3ejdaJ1o2ugap5joGmfap5hml+ZaqSGr5S1o7Ofr4uvlq2RqYOkf59ynnidcp50nHGadZtlmm+cZaV9rZm0nbSiqYKfcp9kpnOrXax8qGGigaF2poWwkbSHsoOvfKp+oIKWcI1XgTOLOqBvqaaomqiTtpPBkLqMrVmoZ6xGrWqaYZFHmV2lTqZ4nlCicaVhvIDSgsl+rn2pcapytWrNZt5ZzFiqcal8roiula6LsI22lr6Ouou0gLKCqnCna6hupW2naKplsHCvh6pxroqzkriIt5SxibCFrYSth7B9rXajbJ9ponaiaqB7ooGpgaqOr4qykLKGsYCqfahvrH6xc7Vmq2qcaKB1o4SgcaeBrpKoi6F0onOfd5p4l2aYYJxtnWWhaqBnnXSje6uFqYCmbqVrpmunb6Z5qGuhZZ5qqnyte6p5pWqib6RwoW6dZZhclmCWVJVVk1OXWplOnWWhYp10oXarlLihvJy2iqx9qG2maKRno2WdYZtpmnGbbKKBqYugdZ5roXCfa5pelV2VYpRZklWSTpJRjkuNRIxCjkaUZ51po3Sld6yDt5fHuM3HxKu7nbSVrn6tf6dypH2lbquEuqm1katkq2+oe6Nun1ibWJ5ioF6dUptXl06aU51rpHCohKyLsoe5p8OrybjHq7+XvIm6jLd/s4etgah4pn+tk62MpW2mhKiNpIWfd5xtnHCacZhmlF+QYZprpYSwkreGtZO9pMq7ybXAobySun+5jrZ9soqzf611rYW3k7mhuJqzlbGMsYethah0pnilb6VzoGqZY5tnnmaecKZzp4OvfbqvybnSw8uxwaK3mrOOs5Oxgax8p3eibqBzp4WrjKd+pXWmcqRvn3GcZ5tjnGOaXJZanGmkcad3p3ywjcS81c3b09S8w6y2h7ByqnKrgKh2oWefZp1in2KkhaqKrHyrjKqHon2ec59vn3CdbZxhn3CmhLKOsZa5m9C71czPwcq8xrC9orSSrHyohqp+rZSvkq+RsZuxjq1/p3WkfKB1nHChc66AtpS4lMGez8PSts6rzK/DoryPt4K1jLSDsX+vi698sYy0lrWRtHi+n8q6xKS2jbKOs4qqbaR3rIGxgrKDsX2/pNDD087Os8GfuYmzdKtsqnOmZahmpWGfXZ1ZnFSbUpdNmkaZR5hDmEKUQZFCkD+VQZRVkUuRR5BAjzqNOYs3ijCLMIgtiSmKK4ktiCqIJ4kkiCKQTZZzkWyNWoxOiUiHP4Y7hjqGM4guiCuHKIUlhCOFIIYghxyDHIIZhhqFF4IXhBiQVKaXr56ni51wmmOZXphbllaUT5JKj0aOQo4+jTuLOYk1izOKMYYthimKJ4UkgiGGIYgihiKFIYcihiKHM5Z+pY6olKeQpI6fiZuAmnyad5dvlGuTaJJijV2JWotVi1CLTItJi0SKQYY+hDqDN4Y0hzGHL4cuhyuGKocpiCiHJ4clhyWLVZFvlXKXdJRyjmuOYo1ZiFSJVI1UilSHUIpJiUOFP4c9ij6FP4M+iDyHOoI5gzeENoI3hjeENoE1gzSHM4kzhTKAMoIyhDGAMYMuhC2CLoQsgyuCKoEpgyiBJn8lgiOBIoIhgSCAH38egiCTbaWPrI+ogKB4oHOgb5ppl2OXXJZXk1OUUJRMkEmORY9CkD+OPYs8jjuPOoo4jDeKNok1hzSGM4kyhjGHMIgwhi+FL4Ythi2CLYEsgyuCK4MqgimCKYMogSeEJ4QmhCWDJIEkgiOCI4QihCGAIIEhgh+BHn8dghyBG4AagBl9F3wWexV5FHQTcBJvEW8PbA9oD2YOYw5hDVwMWgxYC1ULUwtQCksKSglGCUEIPgg6BzYGMAYrBSUEHQMUAg==","ABGdAC2TAEObAFCRAGCbAHCOAHyWAJySALyLANKeAO6JAQmgASWMAT2WAUuLAWCVAWqMAXurAZeZAa6JAc2LAdqRAeimAfilAgWxAiyxAlCrAmeiAnqoApKMAp2dArm3Asy4AuacAu2pAv+oAwijAxGiAyKQAyubAzStA06WA1alA2eUA3mrA3+6A4a6A5urA6izA8WVA86fA+SmA+ysBAKaBAqXBBmwBDOfBDusBEOsBFeSBHe3BIO3BIyuBKCpBLfnBMqrBNPpBPjGBQS7BQrHBRHCBRu8BTmbBVyeBWW9BW21BYOVBZ2QBaSUBa2oBciPBeSOBfK6BfqrBhCQBhmTBjquBlKVBlupBmO3BnagBoOzBqOZBqumBr+eBs6wBuaWBvOfBwmYBxCwBxirBzamB06ZB127B3iLB4OfB5SlB5+tB6evB9qbB+6pCAKVCCObCDSdCEumCGOuCGzFCHPJCHq7CIfcCKmyCLKzCLuxCNOlCPqvCQO1CQ2jCRyTCSSoCTikCUmlCXyaCYOgCZqZCa2+CbugCcWzCeeeCf2pCge7ChC5CiqiCjavCkWmClelCmKWCm+PCneVCouRCpaYCp+PCri3CsmrCtXFCu3ACwyxCxPFCxrACy2WCzSYC1KYC2OrC3iVC4SlC5WZC6SiC7uPC8uzC9eiC+ulDASPDAudDB+dDCqvDECZDFyMDGqyDIKRDIyVDKaXDLG2DL+kDMu0DNLPDOunDPfcDQ6XDRWXDTGUDT2zDUWsDVyjDXSfDYGlDYyaDbeiDcOgDcupDeOkDf+XDgfBDhCvDhesDiWeDi+qDj+XDlGhDmSTDoSVDo+dDpiTDqaaDsbNDteuDt6rDwvFDxXCDyKoDyybD0aUD028D2CfD3OkD4iUD5SpD56bD66PD7aWD72wD8mVD9GcD96ZD/CND/mnEA6hEBanECC7ECerED2nEFKbEFqnEHigEJSQEKOoEKjiELG/EMipENulEOeyEPSdEP6QERmnESPLET/NEVytEWPNEWrFEXukEYWjEaCmEafWEa7UEbunEcObEc6pEeChEfWgEgaREiKhEjKtEk2eEmSZEm6gEoaTEqOeErWbEsmTEte1EuekExWoEymiEzCfEzeXE0SSE0unE1itE3q0E4KmE5ScE5ujE72yE9+uE/+ZFAenFB+RFCafFD+SFEuvFF2UFGicFH+NFIiaFJGiFKmRFLWyFMiUFNmnFOaXFO+UFQ6cFRW3FR2tFTKUFVKXFVmmFXKXFX6cFZCZFaSYFbeTFciqFeayFfe4FgOeFiOTFi6eFkCdFkmfFlCoFmSfFmypFoaSFqOYFrOjFsiNFs+cFumTFvWoFwqUFy2VFzSuFzylF1KuF3WTF3+iF5qTF6GnF7yNF8OhF9iOF/qPGAeiGBCPGByLGCSlGDmOGGCZGICgGIywGKSoGL2WGMqtGNylGOWuGPGTGPmlGQK7GQmlGQ6mGRehGTO2GT2zGVeoGV6yGXOaGXqjGYutGZecGbGZGbijGcKiGcymGe+eGfa1GgqbGjawGkykGm2eGnSzGnvEGo2mGqqpGrTHGsmzGtGuGuqgGvHIGyOeGy3XGzTQG0mkG2jRG3+qG5KvG6mwG8qqG9PRG9y7G+ihHASNHCmPHFioHJWfHNyMHUil"],"yangguan":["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"],"pipa":["EhIWFh4WKx5oXop9joWioq2okZB4lXmAiYLqxv7l6s/UtrKhtayfmoGBeoJycGlyZl1mWWBFV0ZLTE9EUEJNP0k3PzA8Lj8mQiU+JzgeMh0tHykbKhoqGSYZIhciGCIYJhknHSMgIRwjGyMXIxckFiMVJRwmGSUZJBgiFyAVHhYbFBwVHxQfFB4UHxMeExwUGhMZExgUGBUaFBoVGRQZFBkTGxMdEh4eHRwdGxwZGxoaFRoVGxQaFBsUGxMZEhcTFxIXERcTGRgcGhwXHBgmMXNbgGyVo5+TipNzi2iAl4axpr/bvtiqwLCtopZxjXaGiHiZc5NqdmRgX1RQWFJfRVdESUU+Pjw3RzFKL0ItPio9JjkiNCExIDAeNx87GzkdMxsvGjAbMRo0GTIYKxgpGC0WLhcqFyUUIxMmFCYTJhYlFCUYJyYmIi46UEV3bpJto4enpJiXjoSVebr2z96/86vhteq51K3Nn8GfrJ2YlZSNm3ePaXtreHF3b3ZhXlxNW0lZUFtEVTtINkU8RzlwVIxykmyMgpVum8aTno6R7uT2/6/cosOiupWxjpuFlG95YHBtaWxnXmJaVVhNVk5VTF9HaVd8WIl/gGhqcl9seXDF1svLor+epZWRm5egkJZ9g3FzfnB8bXNrcGNsaGB0gIx0jGV6bXtmtpi9kY6FfHZ3eoh6oH2WT2tjX1ViSmNJYFuUbraPzH+6fYps0nnXlJx3gHp0eGxeg2F/WlRWVkpmVpV8k29dcGF0i3iXjZuAkXdgZmBikGyaWaa7qamGnYOIv4nNzLLNkZRthoJ+p6GmpZCgq5y+sKaqdY9niGd3g4WDcHB1kn6YqHyRdoGPZ7CTqnyIbpOamZeMhIOPlJuYm5qSknWuitqg0JGeg5F5tJ+ysIiWi52Kr6mruZmdnIuOjIx7dI13uYG2fYZvdHOUn63NnqSAfbSsx8yqvo2do8eswZ2po5Wwm7SQpZiIkY6ToZKThHSFmrKqz7G+pYWVs7TOt6ChfcKjxeOXtI2Uocylx5Kfq5PRxMf0psCpsZzSjJ+Wm8Gk1sDBoJ6Np8OtqbKetY7Bo7zMrLWqjau/tbSho4iCspi72pvEj5+Uipl7mW6UcIlhwKfOwKiykZSSlouPiYB5cV9xampvc2lxc152WGlSW0pURFI7TTdEMj80QzJBJ0AoPio6KDcpNCM0HzIfMSMvJSsgLRwuHC0cLhkvHCwbJholGScYKBYpFygWKCEmISMaIxciFSEWIBYiFiMWIx4jKyIdIRohFiAWIxklGyQZIhghGCEZIRcgFh8WHRQcFRwW","AA6mABn/ANOXAN++AVCgAVnKAY6JAZeTAZ31AcaBAc/FAfi3AhPHAh3TAjKOAjuVAkqhAlPIAl6iAm97AneQAoCqApCWApfaAqCuAqiyAriyAsCnAsjCAs+nAuiqAvC0Avi/AwCdAwfPAw+dAx6tAy6uAze1A0jK"]};
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const analysisCache=new Map();
  function score(track){
    if(analysisCache.has(track))return analysisCache.get(track);
    const [waves,peaks]=measurements[track].map(s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
    const marks=[];
    for(let i=0;i<peaks.length;i+=3)marks.push({at:(peaks[i]*256+peaks[i+1])*256/22050,power:peaks[i+2]/255});
    const data={marks,waves};analysisCache.set(track,data);
    return data;
  }
  // Both leaves look at the recording's playhead, never at a scene timer.
  // Sampling a short window of the stored envelope also works backwards
  // after a seek. Neither a slow frame nor a pause can leave a note ringing.
  const waveHz=22050/512;
  function lastAttack(marks,seconds){
    let lo=0,hi=marks.length;
    while(lo<hi){
      const mid=(lo+hi)>>>1;
      if(marks[mid].at<=seconds)lo=mid+1;else hi=mid;
    }
    return lo-1;
  }
  function pulse(){
    const t=active;
    if(!t)return null;
    const {id,track}=t.o,{marks,waves}=score(track);
    const seconds=position(t),start=t.clip?.[0]||0;
    const part=versions[track][2].find(([a,b])=>a<=seconds&&seconds<b)?.[2]||'';
    const note=marks[lastAttack(marks,seconds)];
    const stamp=note&&note.at>=start?note.at:null;
    const live=playing()&&!t.audio.ended;
    let hit=0,level=0,tail=0;
    if(live&&t.audio.readyState>=2&&!t.audio.seeking){
      if(stamp!==null)hit=note.power*Math.max(0,1-(seconds-stamp)/.36)**3;
      const last=waves.length/2-1,first=Math.min(last,Math.floor(start*waveHz));
      const frame=Math.min(last,seconds*waveHz),i=Math.floor(frame),fraction=frame-i;
      // The first value of each pair is the normalised amplitude envelope.
      // Average ~70 ms for body motion and ~210 ms for the lingering sound.
      for(let k=0;k<9;k++){
        const a=waves[2*Math.max(first,i-k)];
        const b=waves[2*clamp(i-k+1,first,last)];
        const v=(a+(b-a)*fraction)/255;
        if(k<3)level+=v*(3-k)/6;
        tail+=v*(9-k)/45;
      }
      // Distinguish the sustained sound from the initial burst.
      tail*=1-hit;
    }
    return {id,playing:live,seconds,part,hit,level,tail,stamp};
  }
  // Called only in response to an explicit request to listen again.
  // Prefer an attack after a gap over cutting into a roll. If the only
  // attack is recent, leave some of the silence before it intact.
  function again(){
    const t=active;
    if(!t)return null;
    const {marks}=score(t.o.track),a=t.clip?.[0]||0;
    const now=clamp(position(t),a,t.clip?.[1]??t.d);
    const earliest=Math.max(a,now-5);
    let at=Math.max(a,now-2),best=-Infinity;
    for(let i=lastAttack(marks,now);i>=0;i--){
      const {at:onset,power}=marks[i];
      if(onset<earliest)break;
      const gap=onset-Math.max(a,marks[i-1]?.at||0);
      const lead=Math.max(earliest,onset-.04),span=now-lead;
      if(span<2)continue;
      const rank=Math.min(1,gap/.55)+.52*power-.33*Math.abs(span-3.3);
      if(rank>best){best=rank;at=lead;}
    }
    seek(t,at);
    if(!playing())start(t);
    return at;
  }
  // A local, magnified time scale over the full-track waveform. No physics
  // clock: seeking, pausing and slow listening sample the same recorded data.
  function pearlView(canvas,t,zone){
    const c=canvas.getContext('2d'),{marks,waves}=score(t.o.track);
    let w,h,left=0,right=t.d,ratio=1,nodes=[],fixed=null,hold=false;
    const zoom=()=>{
      const a=t.clip?.[0]||0,b=t.clip?.[1]||t.d;
      const span=Math.min(b-a,w<420?4.7:7.8);
      const cursor=position(t)-a;
      left=clamp(a+(motion.matches?Math.floor(cursor/span)*span:cursor-.48*span),a,b-span);
      right=left+span;
    };
    const unit=x=>left+clamp((x-10)/Math.max(w-20,1),0,1)*(right-left);
    const pixel=x=>10+(w-20)*(x-left)/(right-left);
    const ball=(x,y,r,fill)=>{
      c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    };
    const ring=(x,y,rx,ry,color)=>{
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.strokeStyle=color;c.stroke();
    };
    function resize(){
      ratio=Math.min(2,devicePixelRatio||1);
      w=canvas.clientWidth;h=canvas.clientHeight;
      canvas.width=Math.max(1,Math.round(w*ratio));
      canvas.height=Math.max(1,Math.round(h*ratio));
      c.setTransform(ratio,0,0,ratio,0,0);
      zoom();
    }
    function draw(selected,edit){
      if(w<21||!h)return;
      if(!hold&&(!edit||!fixed))zoom();
      fixed=edit;
      const now=position(t),xNow=pixel(now),base=.76*h,amplitude=h*.61;
      zone.style.left=(left/t.d*100)+'%';
      zone.style.width=((right-left)/t.d*100)+'%';
      c.clearRect(0,0,w,h);c.lineWidth=1;
      const shade=c.createLinearGradient(0,0,0,base);
      shade.addColorStop(0,'#ffcc785c');shade.addColorStop(1,'#ffb75502');
      const hz=waveHz;
      // Draw the same source interval on both traces, including at loop edges.
      const start=Math.max(0,Math.floor(left*hz)),end=Math.min(waves.length/2-1,Math.ceil(right*hz));
      const envelope=(i,k=0)=>waves[Math.max(0,Math.min(i,waves.length/2-1))*2+k]/255;
      function stroke(k,amount,color,fill){
        const A=k?-.21*h:amplitude;
        c.beginPath();c.moveTo(pixel(start/hz),base-A*envelope(start,k)*amount);
        for(let i=start;i<end;i++){
          const y0=envelope(i,k),y1=envelope(i+1,k);
          c.quadraticCurveTo(pixel(i/hz),base-A*y0*amount,pixel((i+.5)/hz),base-A*(y0+y1)*.5*amount);
        }
        c.strokeStyle=color;c.stroke();
        if(fill){
          c.lineTo(pixel(end/hz),base);c.lineTo(pixel(start/hz),base);c.closePath();
          c.fillStyle=shade;c.fill();
        }
      }
      c.lineWidth=1.35;stroke(0,1,'#ffdf9dee',true);c.lineWidth=.85;
      for(let j=1;j<6;j++)stroke(0,1-j*.12,'#ffda8d24',false);
      c.lineWidth=1.05;stroke(1,1,'#a5e5ddc2',false);
      c.fillStyle='#e6daa23d';c.fillRect(0,base,w,.75);
      for(let j=Math.ceil(left);j<right;j++){
        const x=pixel(j);c.fillRect(x,base-2,1,4);
      }
      if(selected){
        c.fillStyle='#ffdb8039';c.fillRect(pixel(selected[0]),0,pixel(selected[1])-pixel(selected[0]),h);
      }
      if(xNow>=0&&xNow<=w){
        const line=c.createLinearGradient(0,0,0,h);
        line.addColorStop(0,'#fff0c600');line.addColorStop(.68,'#fff0c6');line.addColorStop(1,'#fff0c600');
        c.fillStyle=line;c.fillRect(xNow-.5,0,1,h);
        ball(xNow,base,2.3,'#fff0c6');
      }
      nodes=[];
      for(const event of marks){
        const {at,power}=event;
        if(at<left||at>right)continue;
        const age=now-at,x=pixel(at),y=base-amplitude*envelope(Math.round(at*hz));
        const radius=Math.min(h*.089,w/60,10.8)*(.2+.88*power);
        nodes.push({x,y,event});
        const live=age>=0&&age<.55,after=age>=0;
        if(live){
          const f=age/.55,fade=(1-f)**2;
          c.globalAlpha=fade;
          const r=radius*(motion.matches?2.1:1.3+f*3.7);
          const glow=c.createRadialGradient(x,y,0,x,y,r);
          glow.addColorStop(0,'#fff1bb');glow.addColorStop(1,'#ffc86d00');
          ball(x,y,r,glow);
          if(!motion.matches){
            ring(x,y,r,r,'#ffdfa9cb');
            ring(x,base,r*1.56,r*.18,'#ffde9cd9');
          }
        }
        c.globalAlpha=after?1:.74;
        const gold=c.createRadialGradient(x-radius*.32,y-radius*.34,.04,x,y,radius);
        gold.addColorStop(0,'#fffef1');gold.addColorStop(.36,after?'#ffe9ba':'#d9f2ec');
        gold.addColorStop(.81,after?'#cb8e4d':'#588787');gold.addColorStop(1,'#fff4d8');
        ball(x,y,radius,gold);
        if(radius>3)ball(x-radius*.28,y-radius*.34,radius*.19,'#fffffa');
        c.globalAlpha=1;
      }
    }
    function target(e,pick){
      const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
      if(pick){
        let distance=26,closest;
        for(const n of nodes){
          const d=Math.hypot(n.x-x,n.y-y);
          if(d<distance){closest=n.event;distance=d;}
        }
        if(closest)return {at:Math.max(t.clip?.[0]||0,closest.at-.04),hear:true};
      }
      return {at:unit(x)};
    }
    function step(dir){
      const at=position(t),a=t.clip?.[0]||0,b=t.clip?.[1]||t.d;
      const choices=marks.filter(e=>e.at>=a&&e.at<b&&(dir>0?e.at>at+.044:e.at<at-.01));
      const found=dir>0?choices[0]:choices.at(-1);
      return found?Math.max(a,found.at-.04):dir>0?b:a;
    }
    return {resize,draw,target,step,freeze:v=>{hold=v;}};
  }

  function mount(host,o,s={},compact=false){
    const t=getTrack(o,s);
    const [image,version,passages]=versions[o.track];
    const motto={pipa:'大珠小珠落玉盘',liushui:'听滚拂，辨疏密',yangguan:'一声渐远，一声又起'}[o.track];
    const reveal='看起音';
    const panel=document.createElement('section');
    panel.className='listen-room'+(compact?' listen-compact':'');
    panel.style.setProperty('--song-image','url(assets/'+image+'.jpg)');
    panel.innerHTML=`
      <div class="listen-wrap">
        <div class="listen-title">
          <small>${version}</small><h2>${o.name}</h2>
          <p>${o.credit}</p>
        </div>
        <div class="listen-scope" hidden>
          <div class="listen-legend"><span>${motto}</span><small>珠越大，起音越强 · 点珠回听</small></div>
          <canvas tabindex="0" role="slider" aria-label="原声起音估计，方向键逐处定位，空格播放。金线是相对音量，青线是高频强弱。" aria-valuemin="0" title="点珠回听起音。金线看音量起伏，青线看高频强弱。均从这段录音估算。"></canvas>
          <div class="listen-reading"><span>金线看音量</span><span>青线看高频</span><span>据录音估算</span></div>
        </div>
        <div class="listen-strip">
          <canvas></canvas><div class="listen-span"></div><div class="listen-zone"></div><i></i>
          <input aria-label="播放进度" type="range" min="0" step=".01" value="0">
        </div>
        <div class="listen-clocks"><time></time><span class="listen-help"></span><time></time></div>
        <div class="listen-keys">
          ${control('rate','播放速度','1×')}
          ${control('rewind','回听五秒',svg('rewind',23))}
          ${control('play','播放',svg('play',27))}
          ${control('loop','循环',svg('repeat',22))}
          ${control('clip','在波形上划出要循环的片段',svg('clip',18)+'<span>划段</span>')}
        </div>
        <div class="listen-cues"><span>听一处</span>${passages.map(([a,b,name],i)=>control('cue'+i,name+'　'+time(a)+' – '+time(b),name)).join('')}
        ${control('scope',reveal,'<svg width="22" height="20" viewBox="0 0 24 20" aria-hidden="true" fill="none" stroke="currentColor"><path d="M1 13 5 8 12 13 19 5 24 9"/><circle cx="5" cy="8" r="2"/><circle cx="12" cy="13" r="1"/><circle cx="19" cy="5" r="3"/></svg><b>'+reveal+'</b>')}</div>
      </div>`;
    host.replaceChildren(panel);
    const q=k=>panel.querySelector('.listen-'+k),get=k=>pick(panel,k);
    const strip=q('strip'),bar=strip.querySelector('input'),canvas=strip.querySelector('canvas');
    const clock=q('clocks').querySelectorAll('time');
    const scope=q('scope'),surface=scope.querySelector('canvas');
    let magnifier=null,selecting=false,origin=null,preview=null;
    function revealScope(){
      if(!!t.scope===!scope.hidden)return;
      scope.hidden=!t.scope;
      panel.classList.toggle('is-observing',!!t.scope);
      if(t.scope){
        magnifier??=pearlView(surface,t,q('zone'));
        magnifier.resize();
      }
      draw();
    }
    function draw(){
      const dpr=Math.min(2,devicePixelRatio||1),w=canvas.width=Math.max(1,Math.round(strip.offsetWidth*dpr)),h=canvas.height=Math.max(1,Math.round(strip.offsetHeight*dpr));
      const c=canvas.getContext('2d'),n=Math.max(1,Math.min(512,Math.floor(strip.offsetWidth/3)));
      c.fillStyle='#fbe8c1';
      for(let i=0;i<n;i++){
        const peak=Math.max(...t.peaks.subarray(Math.floor(i*512/n),Math.floor((i+1)*512/n)));
        const length=Math.max(1.6*dpr,h*.86*Math.sqrt(peak/255));
        c.fillRect((i+.19)*w/n,(h-length)/2,.62*w/n,length);
      }
    }
    function progress(){
      const clip=preview||t.clip;
      const x=position(t);
      bar.max=t.d;
      if(!selecting)bar.value=x;
      const rounded=time(x),length=time(t.d);
      if(t.scope&&magnifier&&!panel.closest('[inert]')){
        magnifier.draw(preview,selecting);
        surface.setAttribute('aria-valuemax',String(t.d));
        surface.setAttribute('aria-valuenow',x.toFixed(2));
        surface.setAttribute('aria-valuetext',rounded);
      }
      if(clock[0].textContent!==rounded)clock[0].textContent=rounded;
      if(clock[1].textContent!==length)clock[1].textContent=length;
      strip.style.setProperty('--song-pos',clamp(x/t.d,0,1)*100+'%');
      const box=q('span');
      box.hidden=!clip;
      if(clip){
        box.style.left=clip[0]/t.d*100+'%';
        box.style.width=(clip[1]-clip[0])/t.d*100+'%';
      }
      const precise=v=>time(v)+'.'+Math.floor(v*10+1e-5)%10;
      const label=selecting?(preview?precise(preview[0])+' – '+precise(preview[1]):t.scope?'在上图或波形上拖动选段':'拖过波形选段，再点「划段」取消'):clip?precise(clip[0])+' – '+precise(clip[1])+'　片段循环':t.loop?'整段循环':compact?'':'离开此页也可继续听';
      if(q('help').textContent!==label)q('help').textContent=label;
    }
    function modes(){
      revealScope();
      const scopeButton=get('scope');
      scopeButton.setAttribute('aria-pressed',String(!!t.scope));
      scopeButton.querySelector('b').textContent=t.scope?'收起':reveal;
      scopeButton.title=t.scope?'收起起音与余韵图':'看起音与余韵';
      scopeButton.setAttribute('aria-label',scopeButton.title);
      surface.classList.toggle('is-editing',selecting);
      get('rate').textContent=rates[t.rate]+'×';
      get('loop').setAttribute('aria-pressed',String(t.loop));
      get('loop').title=t.loop?'关闭循环':'循环整段';
      get('clip').setAttribute('aria-pressed',String(selecting||!!t.clip));
      get('clip').title=t.clip?'清除所选片段':'在波形上划出要循环的片段';
      playLabel(get('play'),t===active&&playing(),true);
      passages.forEach(([a,b],i)=>get('cue'+i).setAttribute('aria-pressed',String(!!t.clip&&Math.abs(t.clip[0]-a)<.02&&Math.abs(t.clip[1]-b)<.05)));
      strip.classList.toggle('is-editing',selecting);
      progress();
    }
    const observer=new ResizeObserver(()=>{
      draw();if(t.scope){magnifier?.resize();progress();}
    });observer.observe(strip);observer.observe(surface);
    const view={t,root:panel,progress,modes};
    views.add(view);
    function choose(a,b,playNow){
      selecting=false;origin=null;preview=null;
      t.clip=[Math.min(a,b),Math.max(a,b)];
      t.loop=true;seek(t,t.clip[0]);applyLoop(t);
      if(playNow)start(t);
    }
    function reset(){selecting=false;origin=null;preview=null;t.clip=null;t.loop=false;applyLoop(t);}
    get('scope').onclick=()=>{t.scope=!t.scope;down=origin=preview=null;magnifier?.freeze(false);update();};
    surface.onkeydown=e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)toggle(t);}
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();seek(t,magnifier.step(e.key==='ArrowRight'?1:-1));
      }
    };
    let down=null;
    surface.onpointerdown=e=>{
      if(e.button!==0||down)return;
      e.preventDefault();surface.setPointerCapture(e.pointerId);
      magnifier.freeze(true);
      down={x:e.clientX,id:e.pointerId,at:magnifier.target(e,false).at};
    };
    surface.onpointermove=e=>{
      if(!down||e.pointerId!==down.id)return;
      const x=magnifier.target(e,false).at;
      if(selecting){preview=[Math.min(x,down.at),Math.max(x,down.at)];progress();}
      else if(Math.abs(e.clientX-down.x)>5)seek(t,x);
    };
    surface.onpointerup=e=>{
      if(!down||e.pointerId!==down.id)return;
      const tap=Math.abs(e.clientX-down.x)<=5;
      const {at,hear}=magnifier.target(e,!selecting&&tap),a=down.at;
      magnifier.freeze(false);down=null;
      if(selecting){
        if(Math.abs(at-a)>.15)choose(a,at,false);
        else{preview=null;progress();}
      }else{
        seek(t,at);
        if(hear&&(active!==t||!playing()))start(t);
      }
    };
    surface.onpointercancel=()=>{down=null;preview=null;magnifier.freeze(false);progress();};
    get('play').onclick=()=>toggle(t);
    get('rewind').onclick=()=>seek(t,Math.max(t.clip?.[0]||0,position(t)-5));
    get('rate').onclick=()=>{t.rate=(t.rate+1)%rates.length;t.audio.playbackRate=rates[t.rate];update();};
    get('loop').onclick=()=>{if(selecting||t.clip)reset();else {t.loop=!t.loop;applyLoop(t);}};
    get('clip').onclick=()=>{
      if(selecting||t.clip){reset();return;}
      selecting=true;modes();
    };
    passages.forEach(([a,b],i)=>get('cue'+i).onclick=()=>{
      if(get('cue'+i).getAttribute('aria-pressed')==='true')reset();
      else choose(a,Math.min(b,t.d),true);
    });
    bar.oninput=()=>{
      const v=+bar.value;
      if(selecting||t.clip&&(v<t.clip[0]||v>=t.clip[1]))reset();
      seek(t,v);
    };
    const fromPointer=e=>{
      const rect=strip.getBoundingClientRect();
      return clamp((e.clientX-rect.left)/rect.width,0,1)*t.d;
    };
    strip.onpointerdown=e=>{
      if(!selecting||e.button!==0)return;
      e.preventDefault();strip.setPointerCapture(e.pointerId);origin=fromPointer(e);
    };
    strip.onpointermove=e=>{
      if(origin===null)return;
      const x=fromPointer(e);
      preview=[Math.min(x,origin),Math.max(x,origin)];progress();
    };
    strip.onpointerup=e=>{
      if(origin===null)return;
      const x=fromPointer(e);
      if(Math.abs(x-origin)>.28)choose(origin,x,false);
      else{origin=null;preview=null;progress();}
    };
    strip.onpointercancel=()=>{origin=null;preview=null;progress();};
    draw();update();
    return {snapshot:()=>snapshot(t),destroy(){
      observer.disconnect();views.delete(view);panel.remove();update();
    }};
  }

  // Take precedence only when a new sound is actually requested.
  document.addEventListener('pointerdown',e=>{
    if(playing()&&e.target.closest('.qin-strings'))halt();
  },true);
  document.addEventListener('keydown',e=>{
    if(!playing()||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,[contenteditable]'))return;
    if(/^[1-7]$/.test(e.key)&&document.querySelector('.qin-room')&&!document.querySelector('#room[inert]'))halt();
  },true);
  document.addEventListener('click',e=>{
    if(!playing())return;
    const b=e.target.closest('.qin-demo,.night-audio button');
    if(b&&b.getAttribute('aria-pressed')!=='true'&&!b.textContent.includes('停止'))halt();
  },true);
  document.addEventListener('play',e=>{
    if(playing()&&e.target!==active.audio&&e.target instanceof HTMLMediaElement)halt();
  },true);
  window.Listening={mount,update,isPlaying:playing,isWaiting:waiting,now:()=>active?.o,close,pulse,again,
    pauseTrack(track){if(active?.o.track===track&&playing())halt();},
    arrive(o,play=false){
      const t=getTrack(o,{});
      if(play){if(active!==t||!playing())start(t);return;}
      if(active&&active!==t)halt(active);
      active=t;update();
    },
    listen(o){toggle(getTrack(o,{}))}};
})();
