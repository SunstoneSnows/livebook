// node tools/silk-previews.cjs (requires sharp). Both full scrolls and
// their PD-Art source records live in art/SOURCES.md. Do not crop mounts.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const sharp=require('sharp')
const art=path.join(__dirname,'../assets/art'),dir=path.join(art,'preview')
const scrolls=[
 ['suzhou',12288,49,'1e56d64df733839ed8f05cb7d067ced84be6ee5b2a489d0440f6c26ef8546a80'],
 ['zhiyin',6144,79,'f3c059f926e5ee59a07b29b76966d98c7bdfa6f3a9361d36f1212a1ca29fa06b']
]
async function write(){
 fs.mkdirSync(dir,{recursive:true})
 for(const [id,width,quality,hash] of scrolls){
   const name=id+'.jpg',input=fs.readFileSync(path.join(art,name))
   if(crypto.createHash('sha256').update(input).digest('hex')!==hash)
     throw Error('原图已变化，请核对出处、原图比例和教材位置后更新校验值 '+name)
   const info=await sharp(input).resize({width}).jpeg({quality,mozjpeg:true}).toFile(path.join(dir,name))
   console.log(name,info.width+'×'+info.height,info.size)
 }
}
write().catch(e=>{console.error(e);process.exitCode=1})
