'use strict'
// The last part of the path exposes the actual reader, not a preview bitmap.
// The same live DOM becomes interactive once the user has come to a stop.
window.Shore=(()=>{
 let pane=null,loc=-1,landed=-Infinity
 function clean(){
   room.classList.remove('on-path','approaching','at-text')
   room.style.removeProperty('--opening');room.style.removeProperty('--words')
   room.style.removeProperty('--fold')
   room.style.removeProperty('--near-scene')
   room.style.removeProperty('mask-image')
   document.body.classList.remove('at-text')
 }
 function reset(){
   if(pane){
     pane.destroy?.()
     room.replaceChildren();room.hidden=true;room.inert=false
   }
   pane=null;loc=-1;clean()
 }
 function style(i){
   room.classList.add('on-path')
   const walk=WALKS[i]
   const reading=DB[walk.id].kind!=='画'
   room.classList.toggle('at-text',reading)
   if(!reading)return
   room.style.setProperty('--near-scene','url(assets/pass/'+walk.keys[3]+'.jpg)')
 }
 function expose(i,p,fold=1){
   if(p<=0){if(pane)reset();return}
   const w=WALKS[i]
   if(loc!==i){
     reset();room.hidden=false;room.inert=true
     room.classList.add('approaching');style(i);loc=i
     pane=viewObject(room,DB[w.id],w.state||{anchor:w.anchor})
   }
   room.style.setProperty('--opening',p)
   room.style.setProperty('--fold',fold)
   room.style.setProperty('--words',clamp((p-.32)*1.7,0,1))
   if(DB[w.id].kind==='画'){
     const x=i===4?56:53,y=i===4?48:68
     room.style.maskImage=p>.999?'none':'radial-gradient(ellipse 86% 109% at '+x+'% '+y+'%, black '+Math.max(0,p*125-32)+'%,transparent '+(13+p*126)+'%)'
   }
 }
 function finish(i){
   style(i)
   document.body.classList.toggle('at-text',DB[WALKS[i].id].kind!=='画')
   room.classList.remove('approaching');room.style.removeProperty('mask-image')
   room.style.setProperty('--opening',1);room.style.setProperty('--words',1)
   room.inert=false;landed=performance.now()
 }
 function arrive(i,portrait){
   expose(i,1)
   const w=WALKS[i]
   stack.push({type:'world',state:{...Atlas.snapshot(),i,q:3,u:0,v:0,z:3,...portrait}})
   route={type:'object',id:w.id,walk:i}
   active=pane;pane=null;loc=-1
   Atlas.pause(true);ambient?.update();$('#world').inert=true
   document.body.dataset.view=DB[w.id].kind
   finish(i);head();window.Listening?.update(route)
 }
 function retreat(){
   const i=route.walk,last=stack.at(-1)
   if(i==null||last?.type!=='world'||last.state?.q!==3)return false
   stack.pop();pane=active;loc=i;active=null
   route={type:'world'}
   document.body.classList.remove('at-text');document.body.dataset.view='world'
   room.classList.add('approaching');room.inert=true
   $('#world').inert=false
   Atlas.pause(false);head()
   Atlas.restore({...last.state,q:4,u:0,v:0})
   Atlas.toDepth(3,last.state)
   ambient?.update();window.Listening?.update(route)
   return true
 }
 // Absorb residual momentum from the trackpad before zooming a museum original.
 $('#room').addEventListener('wheel',e=>{
   if(route.walk==null||document.body.classList.contains('zen'))return
   const leaf=room.querySelector('.leaf')
   if(performance.now()-landed<340){
     e.stopImmediatePropagation();e.preventDefault()
   }else if(e.deltaY<0&&leaf&&!leaf.scrollTop&&!leaf.closest('.vertical,.reading-echo')&&e.target.closest('.leaf')){
     e.stopImmediatePropagation();e.preventDefault();back()
   }
 },{capture:true,passive:false})
 return {reset,arrive,retreat,finish,expose,get preview(){return !!pane}}
})()
