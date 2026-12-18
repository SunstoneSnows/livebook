// A triptych for paper and pigment. The live canvas and the reader's
// own textbooks stay entirely outside the printed document.
window.ShanBayStudy=(()=>{
 'use strict'
 const sheets=['左幅','中幅','右幅']
 function sheet(name,i){
   // All three panels have the same 258 × 143 mm drawing field at 100%.
   // Registration marks sit outside the cut, leaving adjoining edges clean.
   return `<svg viewBox="0 0 277 188" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="维港合绘底稿 · ${name}">
     <g fill="#253e47" font-family="Songti SC,STSong,SimSun,serif">
       <text x="9.5" y="12" font-size="7" letter-spacing="1.3">维港暮色</text>
       <text x="48" y="11.8" font-size="3.6" letter-spacing=".6">三组合绘</text>
       <text x="267.5" y="11.8" text-anchor="end" font-size="4.4" letter-spacing=".8">${name}</text>
       ${sheets.map((_,j)=>`<path d="M${202+j*15} 10.5h13" stroke="${j===i?'#283f49':'#adbbb8'}" stroke-width="${j===i?1:.35}"/>`).join('')}
       <path d="M3 22h5m1.5-6v4M269 22h5m-6.5-6v4M3 165h5m1.5 2v4M269 165h5m-6.5 2v4" fill="none" stroke="#617573" stroke-width=".28"/>
       <path d="M3 101h6.5m258 0h6.5" stroke="#5a7679" stroke-width=".4"/>
       <path d="M9.5 101h258" stroke="#acb6b7" stroke-width=".19" stroke-dasharray="1 2.5"/>
       <text x="9.5" y="180" font-size="3.6" letter-spacing=".25">虚线作对齐参考。约好视平线的高低，再从接缝处试着连一笔。</text>
       <text x="267.5" y="180" text-anchor="end" font-size="3.6" letter-spacing=".45">沿四角标记裁齐　·　${name}</text>
     </g>
   </svg>`
 }
 function print(){
   const id='shan-bay-triptych'
   document.getElementById(id)?.remove()
   const roll=document.createElement('div')
   roll.id=id
   roll.innerHTML=`<style>
     #${id}{display:none}
     @media print{
       @page{size:A4 landscape;margin:10mm}
       html,body{overflow:visible!important;height:auto!important;background:white!important;margin:0!important;padding:0!important}
       body>*:not(#${id}),body:before,body:after{display:none!important}
       #${id}{display:block}
       #${id} svg{display:block;width:100%;height:auto;max-height:188mm;break-inside:avoid}
       #${id} svg+svg{page-break-before:always;break-before:page}
     }
   </style>`+sheets.map(sheet).join('')
   document.body.append(roll)
   window.addEventListener('afterprint',()=>roll.remove(),{once:true})
   window.print()
 }
 function mount(body){
   const end=body.lastElementChild
   if(!end||end.querySelector('.bay-print'))return
   const note=document.createElement('span')
   note.style.cssText='display:block;margin-top:.95em'
   note.textContent='三组商量好视平线的高低和暮色的深浅，各画一段维港。拼起三幅画，看看岸上的灯和水中的倒影，能不能在接缝处连起来？'
   const button=document.createElement('button')
   button.className='bay-print'
   button.type='button'
   button.style.cssText='display:block;margin-top:.36em;color:#f1d7a3;letter-spacing:.09em'
   button.title='A4 横向，三页同一比例，单面打印，每组一张'
   button.textContent='打印合绘底稿 · 三页'
   button.onclick=print
   end.append(note,button)
 }
 return {mount}
})()
