// The offline editions carry PDF.js, never the reader's files.
const fs=require('node:fs'),path=require('node:path')
module.exports=function assets(root){
 const dir='src/vendor/pdfjs/'
 function collect(sub){
   return fs.readdirSync(path.join(root,sub),{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).map(e=>{
     const key=sub+e.name
     if(e.isDirectory())return collect(key+'/')
     const type=e.name.endsWith('.mjs')?'text/javascript':'application/octet-stream'
     return '<script type="application/octet-stream" data-mime="'+type+'" id="pdfjs/'+key.slice(dir.length)+'">'+fs.readFileSync(path.join(root,key)).toString('base64')+'</script>'
   }).join('\n')
 }
 return collect(dir)
}
