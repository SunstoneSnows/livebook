// node tests/lineage.cjs — pressure fields in the same coordinates as ShanLand.
// A local stroke cannot recolour a distant passage or erase reserved space.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const env=vm.createContext({})
env.window=env
for(const file of ['src/vendor/lake-three.js','src/expanse/lineage.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),env,{filename:file})
}
const {strokes,reserves,fields,texture}=env.ShanLineage
const source=fields(),sheet=texture(env.THREE)
const {width,height,data}=sheet.image
assert.deepEqual(data,source)
const empty={earth:{},colour:{},wash:{},cut:{}}
assert(fields(empty).every(x=>!x))
const plain=fields(strokes,{})
const at=(x,z)=>4*(Math.floor(z/8+120)*width+Math.floor(x/8+width*.5))
for(const [key,[x,z]] of Object.entries(reserves)){
 const k=at(x,z)
 assert(source.subarray(k,k+4).every(p=>p<35),key)
}
for(const [key,band] of Object.entries(strokes)){
 const channel=Object.keys(empty).indexOf(key)
 let hot=0
 for(let i=channel;i<source.length;i+=4){
   assert(source[i]<=plain[i])
   if(source[i]>127)hot++
 }
 assert(hot>60,key)
 const reverse=Object.fromEntries(Object.entries(band).reverse())
 assert.deepEqual(fields({...strokes,[key]:reverse}),source)
}
const test={...strokes,cut:{...strokes.cut,stone:[-584,64,72,54,.52,1]}}
const changed=fields(test)
let delta=0
for(let j=0;j<height;j++)for(let i=0;i<width;i++){
 const x=(i+.5-width*.5)*8,z=(j+.5-120)*8
 for(let c=0;c<4;c++){
   const k=4*(j*width+i)+c
   if(source[k]===changed[k])continue
   assert.equal(c,3)
   assert(((x+584-.52*(z-64))/72)**2+((z-64)/54)**2<1)
   delta++
 }
}
assert(delta>25)
assert.deepEqual(fields(),source)
console.log('Brush fields restored. Local edit:',delta,'changed samples. No effect outside the stroke or on the other channels.')
