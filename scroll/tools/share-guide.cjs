// Share the relation view and the public catalogue, never a reader's files.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const {createCanvas,loadImage}=require('@napi-rs/canvas') // supplied with pdfjs-dist
const {sourceFile}=require('./paths.cjs')
const root=path.resolve(__dirname,'..')
const read=(f,enc='utf8')=>fs.readFileSync(sourceFile(f),enc)
const mime={'.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg'}
function uri(file){
 const type=mime[path.extname(file)]
 assert(type&&!file.includes('..'),file)
 return 'data:'+type+';base64,'+read(file,'base64')
}
function css(src){
 return read(src).replace(/url\(\s*("[^"]*"|'[^']*'|[^)]*)\s*\)/g,(token,raw)=>{
   const name=raw.trim().replace(/^(['"])(.*)\1$/,'$2')
   if(/^(data:|#)/.test(name))return token
   const file=path.posix.join(path.posix.dirname(src),name.split(/[?#]/,1)[0])
   return 'url('+uri(file)+')'
 })
}
// Crop only the small relation medallions. The original file still opens
// at full resolution. Take the same CSS cover crop for both web and file.
async function thumbnails(){
 const ctx=vm.createContext({})
 for(const file of ['src/content/collection.js','src/reader/studio.js','src/content/traces.js','src/reader/weave.js'])vm.runInContext(read(file),ctx,{filename:file})
 const pictures=vm.runInContext('Object.values(Weave.lookup).map(Weave.preview)',ctx)
 const images={},dest=sourceFile('progress/thumbs')
 fs.mkdirSync(dest,{recursive:true})
 for(const {img,file,x} of pictures){
   if(images[file])continue
   assert(/^(art|assets)\/[\w-]+\.jpg$/.test(img),img)
   assert(/^progress\/thumbs\/[\w-]+\.jpg$/.test(file),file)
   const image=await loadImage(sourceFile(img))
   const side=Math.min(image.width,image.height)
   const size=Math.min(368,side)
   const canvas=createCanvas(size,size),g=canvas.getContext('2d')
   g.imageSmoothingQuality='high'
   g.drawImage(image,(image.width-side)*x,(image.height-side)*.54,side,side,0,0,size,size)
   const bytes=canvas.toBuffer('image/jpeg',88)
   fs.writeFileSync(sourceFile(file),bytes)
   images[file]='data:image/jpeg;base64,'+bytes.toString('base64')
 }
 fs.writeFileSync(path.join(dest,'files.txt'),Object.keys(images).sort().join('\n')+'\n')
 return '<script>window.GuideImage=(images=>src=>images[src])('+JSON.stringify(images)+')</script>'
}
async function bundle(){
 const thumbs=await thumbnails()
 const seal=uri('assets/seal.svg')
 const notices=['assets/OFL.txt','expanse/OFL-ZhiMangXing.txt','art/SOURCES.md'].map(f=>read(f).replaceAll('--','–')).join('\n')
 // The reader detects the embedded PDF engine when local.js first loads.
 const html=read('progress.html')
   .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,src)=>'<style>'+css(src)+'</style>')
   .replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>'+read(src).replaceAll('</script','<\\/script')+'</script>')
   .replaceAll('="assets/seal.svg"','="'+seal+'"')
   .replace('<body>',()=>'<body>\n'+require('./pdf-assets.cjs')(root)+'\n'+thumbs)
   .replace('</body>',()=>'<!-- '+notices+' -->\n</body>')
 assert(!html.includes('<script src=')&&!html.includes('rel="stylesheet"'))
 const name=path.resolve(process.argv[2]||path.join(__dirname,'previews','山河人间·教材清单.html'))
 fs.writeFileSync(name,html)
 console.log(name,Buffer.byteLength(html),'bytes')
}
bundle().catch(e=>{console.error(e);process.exitCode=1})
