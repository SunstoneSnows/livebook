'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pack}=require('../tools/relief-codec.cjs')
const read=name=>fs.readFileSync(path.resolve(__dirname,'../src/expanse',name),'utf8')
const source=read('world.js')
const unpack=Function(source.slice(source.indexOf('function unpack('),source.indexOf('// In the short overlap'))+';return unpack')()
function verify(raw,stride){
 const data=pack(raw,stride)
 assert.match(data,/^![1-9][0-9]*![A-Za-z0-9_.-]+$/)
 assert.equal(Buffer.from(unpack(data,stride).buffer).toString('base64'),raw)
 assert.equal(Buffer.from(unpack(raw,stride).buffer).toString('base64'),raw)
 assert.equal(pack(data,stride),data)
 return data
}
const extremes=Buffer.from(new Uint16Array([0,65535,32768,32767,65535,0,0,65535,1,32768,65535,0]).buffer)
for(const stride of [1,4]){
 verify(extremes.toString('base64'),stride)
 // All signed 16-bit deltas, including the last one-digit values (-32,+31),
 // plus streams containing no escapes or only escapes.
 for(const [base,count] of [[0,65536],[0,64],[64,65536-64]]){
   const planes=Buffer.alloc(count*2),words=Buffer.alloc(count*2)
   let j=0
   for(let k=0;k<stride;k++){
     let prev=0
     for(let i=k;i<count;i+=stride){
       const code=base+j
       planes[j]=code&255;planes[j+count]=code>>8;j++
       prev=(prev+(code%2?-(code+1)/2:code/2))&65535
       words.writeUInt16LE(prev,2*i)
     }
   }
   const legacy='~'+planes.toString('base64')
   assert.deepEqual(Buffer.from(unpack(legacy,stride).buffer),words)
   assert.equal(pack(legacy,stride),verify(words.toString('base64'),stride))
 }
}
const load=text=>JSON.parse(text.split('window.ShanReliefs=')[1])
const all=load(read('reliefs.js')),old=process.argv[2]?load(fs.readFileSync(process.argv[2],'utf8')):null
if(old)assert.deepEqual(Object.keys(old),Object.keys(all))
let streams=0,bytes=0
for(const [name,row] of Object.entries(all)){
 if(old)assert.equal(row[0],old[name][0])
 for(const [id,stride] of [[1,4],[2,1]]){
   const buf=unpack(row[id],stride)
   streams++;bytes+=buf.byteLength
   assert.equal(buf.length%stride,0)
   const raw=Buffer.from(buf.buffer).toString('base64')
   if(old)assert.deepEqual(buf,unpack(old[name][id],stride),name+' stream '+id)
   assert.equal(verify(raw,stride),row[id])
 }
}
console.log(Object.keys(all).length,'landmarks,',streams,'streams,',bytes,'bytes.',old?'Matches previous buffers.':'Round trips verified.')
