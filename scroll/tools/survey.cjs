// Optional offline build. Runtime only needs the precomputed object-space samples.
// node tools/survey.cjs /path/to/model.onnx. Requires jpeg-js, onnxruntime-node.
// Model: https://huggingface.co/onnx-community/depth-anything-v2-small (Apache-2.0)
// This estimates relative inverse distance, not a measured scale. No RGB is written.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const ort=require('onnxruntime-node'),jpeg=require('jpeg-js')
const dir=path.resolve(__dirname,'../assets/pass')
const candidates=fs.readdirSync(dir).filter(file=>file.endsWith('.jpg'))
const W=352,H=198
;(async()=>{
 const model=await ort.InferenceSession.create(process.argv[2],{intraOpNumThreads:4, interOpNumThreads:1})
 const cache={}
 for(const file of candidates){
   const {width,height,data}=jpeg.decode(fs.readFileSync(path.join(dir,file)),{maxMemoryUsageInMB:256})
   const h=420,w=Math.round(width/height*h/14)*14,stride=w*h
   const source=new Float32Array(stride*3),mean=[.485,.456,.406],sd=[.229,.224,.225]
   for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
     const j=4*(Math.floor((y+.5)*height/h)*width+Math.floor((x+.5)*width/w))
     for(let c=0;c<3;c++)source[k+c*stride]=(data[j+c]/255-mean[c])/sd[c]
   }
   const result=await model.run({pixel_values:new ort.Tensor('float32',source,[1,3,h,w])})
   const {data:d,dims:[,ny,nx]}=result.predicted_depth
   const sorted=d.slice().sort()
   const min=sorted[Math.floor(.01*d.length)],span=sorted[Math.floor(.997*d.length)]-min
   const grid=Buffer.alloc(W*H)
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const j=Math.round(y*(ny-1)/(H-1))*nx+Math.round(x*(nx-1)/(W-1))
      const n=(d[j]-min)/span
      grid[y*W+x]=Math.round(255*Math.max(0,Math.min(1,n)))
   }
   if(!Number.isFinite(span)||span<=0)throw new Error(file)
   console.log(file,nx,ny,span.toFixed(2))
   cache[file.slice(0,-4)]=grid.toString('base64')
 }
 const result=path.join(dir,'survey.js')
 fs.writeFileSync(result+'.part','// Estimated relative inverse distances. See tools/survey.cjs.\nwindow.passageSurvey='+JSON.stringify({width:W,height:H,grid:cache})+'\n')
 fs.renameSync(result+'.part',result)
})().catch(e=>{console.error(e);process.exitCode=1})
