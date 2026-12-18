// The poem set in type lives on the table: the same form is shared by
// both folds and by a visitor who goes away and comes back to the shop.
window.ShanImpression=(()=>{
 'use strict'
 const names={ink:'刷墨',paper:'覆纸',rub:'拂印',lift:'揭纸',swap:'换字',couplet:'重排'}
 const first='千山鸟飞绝万径人踪灭',second='孤舟蓑笠翁独钓寒江雪'
 function recognise(s){
   if(!s||s.busy||s.selected!==-1||s.phase!=='dry')return 0
   return s.printed===first?1:s.printed===second?2:0
 }
 function sync(p,shop,atTable,ear){
   p.el.classList.toggle('imprinting',atTable)
   if(!atTable){if(p.note)p.note.hidden=true;p.noise='';return}
   if(!p.note){
     p.note=document.createElement('div')
     p.note.className='shan-typecase'
     p.note.setAttribute('aria-live','polite')
     p.el.append(p.note)
   }
   const s=shop.status()
   const noise=s.action||(s.selected>=0?'pick':'')
   if(noise!==p.noise&&noise)ear?.paper(noise)
   p.noise=noise
   p.note.hidden=!!p.reading
   const k=[s.plate,s.selected,s.action,s.phase,s.count,s.comparing].join('.')
   if(k===p.impression)return
   p.impression=k
   const laid=s.phase==='laid'||s.phase==='rubbed'
   const words=s.printed
   const verse=words===first||words===second
   const pair=words===first&&s.previous===second||words===second&&s.previous===first
   const label=s.comparing?(pair?'两纸合读　从右向左':'前印在左　新印在右'):s.busy?names[s.action]||'起纸':s.selected>=0?'拈起「'+s.letter+'」　轻点另一字互换':
     laid?'纸下是反字':s.phase==='inked'?'墨已入字':words?words.slice(0,5)+'，'+words.slice(5)+'。':'拣两字互换　看纸上正反'
   p.note.textContent=label
   const more=document.createElement('small')
   more.textContent=recognise(s)?'轻触印好的诗，走进江雪':'胶泥活字 · 简体示意'
   p.note.append(more)
   const opts=[]
   if(s.comparing)opts.push(['press:compare','收纸'])
   else if(s.selected>=0)opts.push(['press:cancel','放回'])
   else{
     opts.push(['press:'+s.next,names[s.next]],['press:print',words?'再印一张':'印一张'])
     if(s.previous&&s.phase==='dry')opts.push(['press:compare','对看前印'])
     if(!laid)opts.push(['press:couplet',s.plate===first?'排下联':'排上联'])
   }
   if(verse&&recognise(s))opts.push(['printed','入江雪'])
   opts.push(['work:huoban','读活板'])
   p.works.innerHTML=opts.map(([cmd,t])=>'<button data-shan="'+cmd+'"'+(s.busy&&cmd.startsWith('press')?' disabled':'')+'>'+t+'</button>').join('')
 }
 return {sync,recognise}
})()
