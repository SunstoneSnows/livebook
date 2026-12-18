// The teacher supplies the edition's recording. A local Object URL exists
// only while that recording is mounted. Never index it, store it or send it.
window.ShanMusicEar=(()=>{
 'use strict'
 let audio=null,context=null,tone=null,owner=null
 const files=new Map()
 function release(){
   if(!audio)return
   const a=audio;audio=null
   a.onplay=a.onerror=null;a.pause()
   const src=a.getAttribute('src')
   a.removeAttribute('src');a.load()
   if(src)URL.revokeObjectURL(src)
 }
 function quiet(){
   if(tone){
     const {ac,level,voices}=tone;tone=null
     level.gain.setTargetAtTime(0,ac.currentTime,.005)
     for(const o of voices)o.stop(ac.currentTime+.035)
   }
 }
 function pause(){quiet();audio?.pause()}
 function stop(root){
   if(root&&!root.contains(owner))return
   quiet();release();owner=null
 }
 function dispose(){
   stop();files.clear()
   context?.close().catch(()=>{});context=null
 }
 function guide(which){
   if(window.Listening?.now())Listening.close()
   audio?.pause();quiet()
   const ac=context??=new AudioContext()
   ac.resume().catch(()=>{})
   const level=ac.createGain(),voices=[]
   level.connect(ac.destination)
   tone={ac,level,voices}
   const now=ac.currentTime+.018
   // Scale degrees 1 in G and low 5. At the first two-voice entry the
   // two parts begin on 5 and 3 in the upper octave. Reference pitch A4 = 440 Hz.
   const notes=which==='key'?[[0,67],[.96,62]]:[[0,74],[1.03,71],[2.2,74],[2.2,71]]
   for(const [at,note] of notes){
     const start=now+at
     const v=ac.createGain()
     v.gain.setValueAtTime(.00001,start)
     v.gain.exponentialRampToValueAtTime(.128,start+.036)
     v.gain.exponentialRampToValueAtTime(.068,start+.58)
     v.gain.exponentialRampToValueAtTime(.00001,start+.96)
     v.connect(level)
     for(const [i,strength] of [[1,1],[2,.227],[3,.086],[4,.024]]){
       const o=ac.createOscillator(),amp=ac.createGain()
       o.frequency.value=440*2**((note-69)/12)*i
       amp.gain.value=strength
       o.connect(amp).connect(v)
       voices.push(o);o.start(start);o.stop(start+1)
     }
   }
   const last=tone
   voices.at(-1).onended=()=>{level.disconnect();if(tone===last)tone=null}
 }
 function mount(root){
   stop()
   const box=owner=root.querySelector('[data-hear]')
   if(!box)return
   const key=box.dataset.hear,song=key==='yangguan',title=song?'阳关三叠':key==='pearl'?'东方之珠':'楚商'
   box.innerHTML=(song?'<div class="mr-actions"><button type="button" data-note="key">听定调与引子首音</button><button type="button" data-note="pair">听两声部进入</button></div><small>合成校音 · G4、D4　「客」字先分听 D5、B4，再合听</small>':'')+
     '<div><button type="button" data-local>选本机《'+title+'》录音</button><input type="file" hidden accept="audio/*,.m4a,.mp3,.wav,.ogg,.aac"></div>'+
     '<small role="status">由老师选取听例，只在这台设备播放。</small>'
   const pick=box.querySelector('input'),status=box.querySelector('[role=status]')
   for(const button of box.querySelectorAll('[data-note]'))button.onclick=()=>guide(button.dataset.note)
   box.querySelector('button[data-local]').onclick=()=>pick.click()
   function listen(file){
     if(box!==owner)return
     release()
     box.querySelector('audio')?.remove()
     files.set(key,file)
     const a=audio=document.createElement('audio')
     a.controls=true;a.preload='metadata'
     a.style.cssText='width:100%;height:34px;display:block;margin:.38em 0;opacity:.91'
     a.setAttribute('aria-label','本机听例 · '+title)
     a.onerror=()=>{if(a===audio){status.textContent='无法读取这个文件，请重选这首曲子的录音。';files.delete(key);release();a.remove()}}
     a.onplay=()=>{quiet();if(window.Listening?.now())Listening.close()}
     a.src=URL.createObjectURL(file);box.append(a)
     status.textContent='本地听例 · '+file.name
     status.style.overflowWrap='anywhere'
   }
   pick.onchange=()=>{if(pick.files[0])listen(pick.files[0]);pick.value=''}
   if(files.has(key))listen(files.get(key))
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 return {mount,pause,stop,dispose,active:()=>!!tone||!!audio&&!audio.paused}
})()
