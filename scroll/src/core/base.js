'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const paths={
 zoom:'M4 10a6.8 6.8 0 1 0 13.6 0A6.8 6.8 0 1 0 4 10 M15.5 15.5l6 6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 8l4 1m-4 2 4 1m6-3 4-1m-4 4 4-1',
 desk:'M3 9h18v3H3zM5 12v9m14-9v9M5 17h14M3 21h4m10 0h4M6 9l-1-5h5L9 9M7 4l-2-3m3 3 2-3m4 5h6v3',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 small:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
 muted:'M4 10v4m4-8v12m4-15v18m4-13v8m4-6v4M2 2l20 20',
 sound:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
 back:'M20 12H4m8-8-8 8 8 8', left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5 5 19',add:'M4 12h16M12 4v16',minus:'M4 12h16',
 atlas:'M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8 3V6M4 13l2-3m4 3 2-4 2 4m4 1 2-3',
 path:'M4 7a2 2 0 1 0 0-4 2 2 0 1 0 0 4zm15 14a2 2 0 1 0 0-4 2 2 0 1 0 0 4zM6 5h10a3.5 3.5 0 0 1 0 7H8a3.5 3.5 0 0 0 0 7h9',
 play:'M6 3.5v17l14-8.5z',pause:'M7 4v16M17 4v16',
 text:'M4 4h16M4 9h16M4 14h16M4 19h10',
 pen:'M4 21q1-2 0-4t3-5l4 3q-1 5-7 6zM9 11 19 2q3-1 2 2L12 14m-5-1 3 3',
 art:'M3 4h18v16H3zM3 17l6-7 5 7 3-4 4 4M15 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
 note:'M9 17a3.5 2.7-15 1 1-7 1 3.5 2.7-15 1 1 7-1V6l12-3v12a3.5 2.7-15 1 1-7 1 3.5 2.7-15 1 1 7-1M9 9l12-3',
 eye:'M2 12Q12-3 22 12 12 27 2 12zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 pin:'M6 3h12v18l-6-4-6 4z',check:'M4 12l6 6L21 5',
 history:'M2 9h20L12 3zM5 12v6m5-6v6m4-6v6m5-6v6M3 20h18',
 locate:'M5 12a7 7 0 1 0 14 0 7 7 0 0 0-14 0M12 2v5m0 10v5M2 12h5m10 0h5',
 info:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M12 11v6m0-10v.5',
 copy:'M8 8h12v13H8zM4 16H3V3h12v1',
 compare:'M2 5h8v14H2zM14 5h8v14h-8z',
 external:'M14 4h6v6m0-6L10 14M9 5H4v15h15v-6',
};
function icon(key,size=20){
 if(key==='back'||key==='close'){
   const nib=key==='back'?'M1 12Q6 9 11 4L12 5Q10 8 6 11Q17 9 23 15Q16 11 6 13L12 19Q10 19 1 12Z':'M4 3Q12 9 21 21Q10 11 4 5ZM3 21Q11 11 19 3L20 5Q11 15 3 21Z'
   return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="'+nib+'"/></svg>'
 }
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'}
function btn(cmd,ico,label,cls='',only=false){return '<button type="button" class="'+cls+'" data-do="'+cmd+'" aria-label="'+label+'" title="'+label+'">'+(ico?icon(ico):'')+(only?'':'<span>'+label+'</span>')+'</button>'}
function escapeHTML(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function getLocal(key,fallback){try{return JSON.parse(localStorage.getItem('astra.'+key))??fallback}catch{return fallback}}
function saveLocal(key,val){try{localStorage.setItem('astra.'+key,JSON.stringify(val))}catch{toast('浏览器未开放本地存储，本次浏览中仍可使用。')}}
let toastID=0
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toastID);toastID=setTimeout(()=>el.classList.remove('show'),2500)}
function goTo(cmd){dispatch(cmd)}
const kindIcon={文:'pen',画:'art',史:'history',音:'note',境:'eye',器:'note'}
const oneLine=id=>DB[id].tag+' · '+DB[id].place
function audioOff(){document.querySelectorAll('audio').forEach(a=>a.pause())}
const make=(tag,cls='',html='')=>{let el=document.createElement(tag);el.className=cls;el.innerHTML=html;return el}
function track(ev,el,type,fn,opts={}){el.addEventListener(type,fn,{...opts,signal:ev.signal})}
