// Recognisable even in one ink. No cartouche or background behind the drawing.
// 语文 is one brush: a lesson text adds two written columns beside it, a poem
// hangs a crescent moon above it.
window.WorkEmblem=(()=>{
 const brush='<path d="M20.4 3.6 12.6 11.4"/><path d="M13.6 12.3c-1.3-1.9-3.6-1.4-5 .6-1.5 2.1-2.8 4.6-4.4 7.1 2.6-1.1 5.1-2.4 7.2-3.9 1.9-1.4 3.3-2.6 2.2-3.8Z" fill="currentColor" stroke-width="1.2"/>'
 const shapes={
   语:brush,
   文:brush+'<path d="M4.4 3v6.6M7.6 3v4.6" stroke-width="1.5"/>',
   诗:brush+'<path d="M6.8 2.8a3.3 3.3 0 1 0 2.1 6 3.9 3.9 0 0 1-2.1-6Z" fill="currentColor" stroke="none"/>',
   画:'<ellipse cx="12" cy="9.3" rx="8.9" ry="8.1"/><path d="M12 17.4V23M3.6 12.1c1.6-.2 2.9-1.6 4.4-1.8 1.4-2.1 3-3.3 4.5-2.6 1.3.6 2.3 2 3.7 2.3 1.4.3 2.7 1.3 3.9 2.1"/><circle cx="16.6" cy="5.2" r="1.15" fill="currentColor" stroke="none"/>',
   // 琵琶：梨形的腹顺势收成琴颈，曲项后折，两侧轸子，覆手
   音:'<g transform="rotate(-26 12 12) translate(0 .3)"><path d="M11.1 4.4v5c-1 1.2-4.6 3.4-4.8 7.6-.2 3.6 2.5 5.4 5.7 5.4s5.9-1.8 5.7-5.4c-.2-4.2-3.8-6.4-4.8-7.6v-5Z"/><path d="M11.1 4.4 10.3 1.6h2.4l-.8 2.8M10.4 2.4H8.9M12.7 2.4h1.5M10.4 19.6h3.2"/></g>',
   史:'<path d="M2 20.7h20M4.3 20.7l1.5-11h12.4l1.5 11M4.2 9.7V3.5h3.2v2.9h3V3.5h3.2v2.9h3V3.5h3.2v6.2Z"/><path d="M9.2 20.5v-4.3a2.8 2.8 0 0 1 5.6 0v4.3" fill="currentColor" stroke="none"/>',
   器:'<path d="M8 2.5h8c-2.1 3.6-2.3 4.7.6 6.2 4.8 2.4 4 7.6-1.3 11.2l1 1.6H7.7l1-1.6C3.4 16.3 2.6 11.1 7.4 8.7c2.9-1.5 2.7-2.6.6-6.2Z"/><path d="M5.3 11.4q6.7 1.9 13.4 0"/>',
   入:'<path d="M3 12h17m-7-7 7 7-7 7"/>'
 }
 return (kind,size=22)=>'<svg class="work-emblem" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" data-kind="'+kind+'">'+(shapes[kind]||shapes.文)+'</svg>'
})()
