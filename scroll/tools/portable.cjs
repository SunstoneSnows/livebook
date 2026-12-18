// Run with Node in a local checkout. The portable document includes the
// pictures, sounds and their notices, never any pages from the PDF library.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const {sourceFile}=require('./paths.cjs')
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(sourceFile(name),'utf8')
const mime={'.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.mp3':'audio/mpeg','.txt':'text/plain;charset=utf-8','.md':'text/plain;charset=utf-8'}
function data(name){
 const type=mime[path.extname(name)]
 assert(type&&!name.includes('..'),name)
 return [type,fs.readFileSync(sourceFile(name)).toString('base64')]
}
function uri(name){const [type,bytes]=data(name);return 'data:'+type+';base64,'+bytes}
const store={}
for(const dir of ['assets','art','assets/pass']){
 for(const base of fs.readdirSync(sourceFile(dir)).sort()){
   if(!/\.jpg$/.test(base))continue
   const name=dir+'/'+base
   store[name]=data(name)
 }
}
// Local takes are private unless explicitly listed in the reader.
const tracks=JSON.parse(read('expanse/recitations.js').split('window.ShanRecitations=')[1])
assert(tracks&&typeof tracks==='object'&&!Array.isArray(tracks))
const audio=['pipa','liushui','yangguan','dizi','dongxiao']
for(const key of Object.keys(tracks)){
 assert(/^[a-zA-Z0-9-]+$/.test(key),key)
 audio.push('readings/'+key)
}
for(const key of audio){
 const file='sound/'+key+'.mp3'
 assert.equal(fs.realpathSync(sourceFile(file)),sourceFile(file))
 store[file]=data(file)
}
for(const file of ['books.md','art/贾湖骨笛.md','art/维港.md','art/音乐考古.md','art/纸影.md','art/史前农耕.md','art/方升.md','art/观星.md','art/流觞.md','art/神龙本.md','art/百坭.md','art/近现代选材.md','sound/诗词朗读核对.md','sound/SOURCES.md','art/SOURCES.md','art/关沟.md','expanse/浔阳·两把琵琶.md','assets/OFL.txt','expanse/OFL-ZhiMangXing.txt','assets/THREE-LICENSE.txt'])store[file]=data(file)
function shelf(){
 const urls=new Map()
 function file(name){
   if(urls.has(name))return urls.get(name)
   const data=document.getElementById('volume-'+name)
   if(!data)throw Error('没有内嵌 '+name)
   const bytes=atob(data.textContent),u=new Uint8Array(bytes.length)
   for(let n=0;n<u.length;n++)u[n]=bytes.charCodeAt(n)
   const url=URL.createObjectURL(new Blob([u],{type:data.dataset.mime}))
   urls.set(name,url)
   data.remove()
   return url
 }
 document.addEventListener('click',e=>{
   const a=e.target.closest('a')
   if(!a)return
   const ref=a.getAttribute('href')
   if(ref&&(urls.has(ref)||document.getElementById('volume-'+ref)))a.href=file(ref)
 },true)
 return file
}
const sealed=uri('assets/seal.svg')
const css=src=>read(src).replace(/url\(([^)]+)\)/g,(token,name)=>{
 const ref=name.trim().replace(/^(['"])(.*)\1$/,'$2')
 if(/^['"]?(data:|#)/.test(ref))return token
 const file=path.posix.join(path.posix.dirname(src),ref.split(/[?#]/,1)[0])
 return 'url('+uri(file)+')'
})
function script(src){
 let code=read(src)
 if(src==='src/lake/lake.js')code=code.replace("['src/lake/lake-ink'].map","[].map")
 if(src==='tide/river.js')code=code.replace(/Promise\.all\(\['brush'[^\]]*\]\.map/,'Promise.all([].map')
 if(src==='src/core/app.js')code=code.replace("bridge.href='city/index.html'","bridge.href='#shan/arch'").replace("location.replace('city/index.html'+(path==='walk/4'?'#tour':''))","location.replace('#shan/arch')")
 if(src==='src/core/world.js')code=code.replace("location.assign('city/index.html'+(silent?'':'?sound=1')+'#'+hash)","location.assign('#shan/arch')")
 if(src==='src/pass/pass-render.js')code=code.replace(/ const survey=document\.createElement\('script'\)[\s\S]*?document\.head\.appendChild\(survey\)/,'')
 if(src==='expanse/shan.js')code=code.replace("location.protocol!=='file:'&&silk.imprint","silk.imprint").replace("${aLink('books.md','教材')}","<button data-do=\"books\">教材篇目</button>　${aLink('assets/THREE-LICENSE.txt','Three.js')}　${aLink('assets/OFL.txt','马善政')}　${aLink('expanse/OFL-ZhiMangXing.txt','志莽行书')}").replace('<p>横向展卷','<p>随身卷 · 画作、音色与文字可离线使用。导入自己的教材 PDF 后，即可查看原页。</p>\n<p>横向展卷')
 if(src==='src/pass/pass-audio.js')code=code.replace("if(loading||location.protocol==='file:')","if(loading)")
 if(src==='src/reader/night.js')code=code.replace('src="assets/night.jpg"','src="$'+'{ShanFile(\'assets/night.jpg\')}"').replace('src="sound/pipa.mp3"','src="$'+'{ShanFile(\'sound/pipa.mp3\')}"')
 code=code.replaceAll('src="assets/seal.svg"','src="'+sealed+'"')
 // URL-valued styles created by the booklet and study view.
 code=code.replace(/url\(((?:art|assets)\/(?:pass\/)?'\+[^;\n]+?\+'\.jpg)\)/g,(_,name)=>"url('+ShanFile('"+name+"')+')")
 // Use literal, local media references only. Leave external references in
 // the catalogue intact, for optional consultation of the originals.
 const refs=/'(?:(?:assets|art|sound)\/(?:pass\/)?(?:'\+(?:\([^\n]+?\)|[\w.\[\]!]+)\+'|[\w-]+)\.(?:jpg|mp3))'/g
 code=code.replace(refs,(term,offset,srcText)=>srcText.slice(offset-9,offset)==='ShanFile('?term:'ShanFile('+term+')')
 new vm.Script(code,{filename:src})
 return '<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>'
}
const entries=Object.entries(store).map(([name,[type,raw]])=>'<script type="application/octet-stream" id="volume-'+name+'" data-mime="'+type+'">'+raw+'</script>').join('\n')
// Load the reader assets before local.js checks for an embedded PDF.js module.
const bundle=require('./pdf-assets.cjs')(root)+'\n<script>const ShanFile=('+shelf+')()</script>\n'+entries+'\n'+script('assets/pass/survey.js')
const index=read('index.html')
  .replace(/<link rel="preload".*?>/g,'')
  .replace(/expanse\/dawn-(?:paper|skiff|day|warm|night)\.webp/g,uri)
  .replace('href="assets/seal.svg"','href="'+sealed+'"')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>\n'+css(name)+'\n</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
    const prefix=name==='src/lake/lake.js'?['src/lake/lake-ink.js']:name==='tide/river.js'?
      ['brush','timber','wings','junks','market','frontier','zhou','banks','silk','water'].map(k=>'tide/'+k+'.js'):[]
    return [...prefix,name].map(script).join('\n')
  })
  .replace('<!-- reader assets -->',()=>bundle)
  .replace('<title>让课本活起来 · 人文世界</title>','<title>山河人间 · 随身卷</title>')
assert(index.includes('const ShanFile=')&&!index.includes('<script src='))
const dest=path.resolve(process.argv[2]||path.join(__dirname,'previews','山河人间·随身卷.html'))
fs.writeFileSync(dest,index)
console.log(Object.keys(store).length,'local files plus code, fonts and styles.',(fs.statSync(dest).size/1048576).toFixed(1),'MiB',dest)
