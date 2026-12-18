(()=>{
  'use strict'
  const d=window.ProgressData
  const $=id=>document.getElementById(id)
  const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const offline=document.documentElement.hasAttribute('data-portable')
  const root=offline?'山河人间·随身卷.html':'index.html'
  const launch=(url,name,cls='')=>'<a class="'+cls+'" href="'+esc(root+url)+'" target="_blank" rel="noopener">'+esc(name)+' <span>↗</span></a>'
  const jump=(id,name,cls)=>{
    const [title,href]=d.targets[id]
    return href[0]==='?'?'<button data-tab="books">'+esc(title)+' →</button>':launch(href,name||title,cls)
  }
  const links=(ids,places=false)=>ids.map(k=>jump((places?'place-':'')+k)).join('')
  const tabs={plan:'创作计划',scenes:'生活场景',works:'作品与材料',books:'教材索引'}
  const args=new URLSearchParams(location.search)
  const valid=(key,keys)=>keys.includes(args.get(key))?args.get(key):''
  let tab=valid('tab',Object.keys(tabs))||'plan',filter=args.get('filter')||'',level=valid('level',d.levels)
  const q=$('query')
  q.value=args.get('q')||''
  const counts=(items,fn)=>items.filter(fn).length
  const spotCount=d.scenes.reduce((n,s)=>n+s.stops.length,0)
  const actionCount=d.scenes.reduce((n,s)=>n+s.actions.length,0)
  const cues=d.works.filter(x=>x.cueCount)
  const next=d.plan.filter(r=>r.group==='近期').map(r=>'《'+r.name.split(' · ').pop()+'》')
  const scopes={
    plan:(next.length?'近期优先为'+next.join('和')+'准备资料。':'')+'展开看各项依据与缺口。',
    scenes:'同一处可从多个位置看。全卷共 '+(spotCount-actionCount)+' 处取景、'+actionCount+' 处操作，按连续环境合并。点开可选落脚处。',
    works:'诗文含教材节选，'+cues.length+' 篇支持点句移景。图像含崖画实拍，声音含当代录音节选。展开可查关联与来源。',
    books:d.volumes+' 册教材，共 '+d.pages+' 个不同的 PDF 页面。同一页可有多个取用位置。'+(offline?'此版只列索引。':'导入个人 PDF 后可查阅教材原页。')
  }
  const choices={
    plan:Object.entries(d.states),scenes:d.periods.map((v,i)=>[String(i),v]),
    works:Object.entries(d.kinds),books:d.subjects.map(s=>[s,s])
  }
  const key={plan:'state',scenes:'period',works:'kind',books:'subject'}
  const names=ids=>ids.map(k=>d.targets[k][0]).join(' ')
  const index={
    plan:r=>[d.states[r.state],r.name,r.group,r.summary,r.detail,names(r.links)],
    scenes:r=>[d.periods[r.period],r.area,r.epoch,r.hint,names(r.primary),names(r.related),names(r.stops.map(id=>'place-'+id))],
    works:r=>[d.periods[r.period],d.kinds[r.kind],r.name,r.tag,r.place,r.about,r.mode,r.note,r.credit,r.scene],
    books:r=>[r.title,r.file,r.book,r.subject,r.caption,d.targets[r.id][0],r.page,r.pdf]
  }
  const normalize=t=>t.toLowerCase().replace(/[《》·，。\s]/g,'')
  const texts={}
  for(const id in tabs)texts[id]=d[id].map(r=>normalize(index[id](r).join(' ')))
  if(!choices[tab].some(([id])=>id===filter))filter=''
  if(tab!=='books')level=''

  for(const a of document.querySelectorAll('[data-go]')){
    a.href=root+a.dataset.go
    a.target='_blank'
    a.rel='noopener'
  }
  document.querySelector('time').textContent=d.date
  $('counts').innerHTML=[['scenes','处生活场景'],['works','项作品与材料'],['books','个教材选区']].map(([id,t])=>
    '<button data-to="'+id+'"><strong>'+d[id].length+'</strong>'+t+'</button>').join('')
  const amounts=d.periods.map((_,i)=>counts(d.scenes,s=>s.period===i))
  $('chart').innerHTML=d.periods.map((t,i)=>
    '<button data-to="scenes" data-value="'+i+'">'+t+'<i><b style="width:'+100*amounts[i]/Math.max(...amounts)+'%"></b></i><em>'+amounts[i]+'</em></button>').join('')
  $('matrix').innerHTML='<thead><tr><th>学段</th>'+d.subjects.map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+
    d.levels.map(l=>'<tr><th scope="row">'+l+'</th>'+d.subjects.map(s=>{
      const n=counts(d.books,b=>b.level===l&&b.subject===s)
      return '<td><button aria-label="'+l+s+'，'+n+' 个选区" data-to="books" data-value="'+s+'" data-level="'+l+'">'+n+'</button></td>'
    }).join('')+'</tr>').join('')+'</tbody>'
  $('method').textContent='按教材所属学科计算，跨册选用同一作品可计多次。0 表示尚未收录该类选区。全部教材还未逐册清点。'

  function more(text,content=''){
    return (text?'<p>'+esc(text)+'</p>':'')+(content?'<div class="actions">'+content+'</div>':'')
  }
  function row(prefix,title,line,detail,action=''){
    return '<article><details><summary><span class="prefix">'+prefix+'</span><span class="copy"><b>'+esc(title)+'</b><small>'+esc(line)+'</small></span><i aria-hidden="true"></i></summary><div class="more">'+detail+'</div></details>'+action+'</article>'
  }
  const render={
    plan(r){
      const status='<span class="status '+r.state+'">'+d.states[r.state]+'</span>'
      return row(status,r.name,r.summary,more(r.detail,links(r.links)),r.links.length?jump(r.links[0],r.links[0]==='all'?'全卷':'去看','quick'):'')
    },
    scenes(r){
      const ids=r.stops.filter(id=>!r.actions.includes(id))
      return row(d.periods[r.period],r.area+'　'+r.epoch,
        ids.length+' 处取景'+(r.actions.length?' · '+r.actions.length+' 处操作':'')+(r.primary.length?'　可从这里进入 '+names(r.primary):''),
        more(r.hint)+more('选择落脚处',links(ids,true))+(r.actions.length?more('动手试一试',links(r.actions,true)):'')+
        (r.primary.length?more('从这里进入的作品与材料，可跨时代借景',links(r.primary)):'')+
        (r.related.length?more('还可联想到',links(r.related)):''),
        jump('place-'+ids[0],'走进','quick'))
    },
    works(r){
      const entries=d.books.filter(b=>b.id===r.ref)
      const label=r.id===r.ref?'教材选区':'相关教材 · '+d.targets[r.ref]?.[0]
      const refs=entries.map(b=>bookLink(b,b.subject+' · '+b.book+' 第 '+b.page+' 页')).join('')
      const related=r.related.map(([id,why])=>'<li>'+jump(id)+' '+esc(why)+'</li>').join('')
      return row(d.kinds[r.kind],r.name,[r.tag,r.place,r.mode,r.borrowed?'跨期借景':''].filter(Boolean).join('　'),
        more(r.about)+more(r.note)+more(r.credit)+more('卷中位置 · '+r.scene,jump(r.id))+
        (entries.length?more(label,refs):'')+
        (related?'<details class="refs"><summary>相关作品 · '+r.related.length+'</summary><ul>'+related+'</ul></details>':''),
        jump(r.id,({文:'读文',画:'看图',音:'听音',器:'试用'})[r.kind]||'走进','quick'))
    },
    books(r){
      const p='第 '+r.page+' 页 · PDF '+r.pdf
      return row(r.subject,r.title,r.edition+' · '+r.book+'　'+p,more(r.caption,bookLink(r,p)+jump(r.id)),
       offline?jump(r.id,'看作品','quick'):launch(r.url,'原页','quick'))
    }
  }
  function bookLink(b,label){
    return offline?'<span>'+esc(label)+'</span>':launch(b.url,label)
  }
  function option(name,id,label,n,value,cls=''){
    return '<button data-'+name+'="'+id+'" aria-pressed="'+(id===value)+'" class="'+cls+'">'+esc(label)+(n!=null?'<em>'+n+'</em>':'')+'</button>'
  }
  function draw(){
    const term=normalize(q.value)
    const sets={}
    for(const id in tabs)sets[id]=d[id].filter((r,i)=>!term||texts[id][i].includes(term))
    $('tabs').innerHTML=Object.entries(tabs).map(([id,t])=>option('tab',id,t,term?sets[id].length:null,tab)).join('')
    const group=sets[tab].filter(r=>!level||r.level===level)
    const match=(r,id)=>String(r[key[tab]])===id
    const found=group.filter(r=>!filter||match(r,filter))
    const button=(id,t)=>option('filter',id,t,id?counts(group,r=>match(r,id)):group.length,filter,tab==='plan'&&id?'status '+id:'')
    $('filters').innerHTML='<div>'+button('','全部')+choices[tab].map(([id,t])=>button(id,t)).join('')+'</div>'+
      (tab==='books'?'<div>'+option('level','','全学段',null,level)+d.levels.map(t=>option('level',t,t,null,level)).join('')+'</div>':'')
    const meaning={
      ready:'这些操作已经可以打开体验。演绎、示意与原始材料的区别见各条说明。',
      refine:'已有部分实现或材料，展开查看还欠缺什么。',
      research:'已查到教材或实物资料，尚未做成卷中体验。',
      idea:'先保留题材，尚未立项制作。',later:'列入长远设想，排在代表内容和近看质量之后。'
    }
    $('scope').textContent='共 '+found.length+(tab==='scenes'?' 处':' 项')+'　'+(tab==='plan'&&meaning[filter]||scopes[tab])
    $('list').innerHTML=found.length?found.map(render[tab]).join(''):
      '<div class="empty"><p>当前范围暂无条目。</p>'+Object.keys(tabs).filter(k=>k!==tab&&term&&sets[k].length).map(k=>
      '<button data-tab="'+k+'">'+tabs[k]+'有 '+sets[k].length+' 项匹配 →</button>').join('')+'<button data-reset>清除筛选</button></div>'
    for(const el of document.querySelectorAll('aside [data-to]'))
      el.setAttribute('aria-pressed',String(el.dataset.to===tab&&el.dataset.value===filter&&(el.dataset.level||'')===level))
    const params=new URLSearchParams()
    if(tab!=='plan')params.set('tab',tab)
    if(filter)params.set('filter',filter)
    if(level)params.set('level',level)
    if(q.value)params.set('q',q.value)
    // Some browsers forbid URL replacement from a file without an origin.
    if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+(params.size?'?'+params:''))
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest('button')
    if(!el)return
    if(el.id==='stats'){
      el.setAttribute('aria-expanded',String(el.getAttribute('aria-expanded')!=='true'))
      return
    }
    const b=el.dataset,focused=el.closest('#filters,#tabs')
    const toTop=b.to||el.closest('article,.empty')
    if(b.to||b.tab){
      tab=b.to||b.tab
      filter=b.value||''
      level=b.level||''
      if(b.to)q.value=''
    }else if('reset' in b)filter=level=q.value=''
    else if('filter' in b)filter=b.filter
    else if('level' in b)level=b.level
    else return
    const key=Object.keys(b)[0]
    $('stats').setAttribute('aria-expanded','false')
    draw()
    if(focused)focused.querySelector('[data-'+key+'="'+b[key]+'"]')?.focus({preventScroll:true})
    if(toTop)$('index').scrollIntoView()
  })
  q.addEventListener('input',draw)
  draw()
})()
