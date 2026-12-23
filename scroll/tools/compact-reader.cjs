// Formatting only. Preserve global names, evaluation order and all license
// notices. Keep running without a Node toolchain in an unpacked classroom.
'use strict'
const fs=require('node:fs')
let minifySync
try{({minifySync}=require('rolldown/utils'))}catch{process.exit(2)}
const input=fs.readFileSync(0,'utf8')
const notices=input.match(/\/\*(?:!|\*?\s*\*?\s*@(?:license|preserve)\b)[\s\S]*?\*\//gi)||[]
const result=minifySync('reader.js',input,{compress:false,mangle:false})
if(result.errors?.length||!result.code)throw Error('Unable to format reader')
for(const notice of notices)if(!result.code.includes(notice))process.stdout.write(notice+'\n')
process.stdout.write(result.code)
