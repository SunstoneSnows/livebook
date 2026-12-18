// Judge only consecutive, actively rendered frames. Time spent reading,
// waiting for a resource or coming back from another tab is not GPU load.
window.ShanQuality=function(){
 'use strict'
 const names=['原画','均衡','轻量']
 let mode='auto',tier=0,last=0,until=0,slow=0,fast=0,frames=0,late=0,total=0
 function clear(){frames=late=total=0}
 function reset(){last=slow=fast=0;clear()}
 function choose(value){
   mode=['full','balanced','light'].includes(value)?value:'auto'
   tier=mode==='light'?2:mode==='balanced'?1:0
   reset();until=0
 }
 function sample(now,active){
   if(!active||mode!=='auto'||now<until){reset();return false}
   const gap=now-last
   if(!last||gap<=0||gap>500){reset();last=now;return false}
   last=now
   // Cap the impact of a single compilation or garbage collection.
   total+=Math.min(gap,150)
   frames++
   if(gap>35)late++
   if(total<1400||frames<10)return false
   const avg=total/frames
   slow=avg>(tier?43:38)&&late>frames*.4?slow+1:0
   fast=avg<20&&late<frames*.05?fast+1:0
   clear()
   if(slow>=2&&tier<2)tier++
   else if(fast>=6&&tier>0)tier--
   else return false
   reset()
   until=now+3200
   return true
 }
 return {sample,reset,choose,get mode(){return mode},get tier(){return tier},
   get scale(){return [1,.84,.68][tier]},get name(){return names[tier]}}
}
