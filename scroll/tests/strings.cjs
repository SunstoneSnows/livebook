// Pitch is checked on the rendered samples, not only on the note caption.
'use strict'
const assert=require('node:assert/strict')
global.window={}
require('../src/expanse/strings.js')
const {note,wave,tunings,hui}=window.ShanStrings
let voices=0,highest=0
const measure=(a,hz,sr)=>{
  const d=sr/hz,length=Math.floor(sr*.25)
  const samples=new Map()
  function energy(t){
    if(samples.has(t))return samples.get(t)
    let r=0
    for(let i=Math.round(sr*.048);i<length;i++){
      const diff=a[i]-a[i+t];r+=diff*diff
    }
    samples.set(t,r);return r
  }
  let best=Math.round(d)
  const dist=Math.max(3,Math.floor(d*.014))
  for(let t=Math.round(d)-dist;t<=Math.round(d)+dist;t++)if(energy(t)<energy(best))best=t
  const l=energy(best-1),r=energy(best+1),m=energy(best)
  const fraction=(l-r)/(2*(l-2*m+r))
  return sr/(best+fraction)
}
for(const [kind,tuning] of Object.entries(tunings)){
 for(let i=0;i<tuning.length;i++){
   const base=note(kind,i).f
   const tests=[['open',.87],['stop',.193],['stop',.43]]
   if(kind==='pipa'){
     assert.equal(note(kind,i).number,4-i)
     const last=[21,24,31,31][i]
     assert.equal(note(kind,i,'stop',1-2**(-(last+1)/12)),null)
     for(let j=1;j<=last;j++){
       const u=1-2**(-j/12),n=note(kind,i,'stop',u)
       assert.equal(n.fret,j)
       assert(Math.abs(n.f/base-2**(j/12))<1e-8)
       assert(n.where.includes(j<=6?'相':'品'))
       tests.push(['stop',u])
     }
   }
   if(kind==='qin')for(const u of hui){
     const n=note(kind,i,'harmonic',u)
     assert.equal(n.stop,u)
     assert(Math.abs(n.f/base-Math.round(n.f/base))<1e-6)
     const held=note(kind,i,'stop',u)
     assert.equal(held.stop,u)
     assert(Math.abs(held.f/base-1/(1-u))<1e-7)
     if(u===7/8){
       assert(Math.abs(held.f-n.f)<1e-6)
       assert.match(note(kind,i,'stop',.91).where,/一徽止/)
       tests.push(['stop',u])
     }
     tests.push(['harmonic',u])
   }
   for(const [mode,u] of tests){
     const n=note(kind,i,mode,u)
     const rate=voices%2?48000:44100
     const a=wave(n,mode==='stop'?n.stop+(1-n.stop)*.76:u,.88,rate,7)
     assert(a.length>rate)
     let peak=0
     for(const x of a)peak=Math.max(peak,Math.abs(x))
     assert(peak>.035&&peak<.76,'Digital level '+peak)
     const heard=measure(a,n.f,rate)
     const cents=1200*Math.abs(Math.log2(heard/n.f))
     highest=Math.max(cents,highest)
     assert(cents<6,kind+' '+n.label+' '+n.where+' '+cents+' cents')
     voices++
   }
 }
}
// WKU table 7, 山口. Check all displayed open strings, including the
// two middle strings, against an independent set of rounded frequencies.
for(const [i,name,hz] of [[0,'A2',110],[1,'D3',146.8],[2,'E3',164.8],[3,'A3',220]]){
  const n=note('pipa',i)
  assert.equal(n.name,name)
  assert.equal(n.label,'缠老中子'[i]+'弦')
  assert.equal(+n.f.toFixed(1),hz)
}
assert.equal(note('qin',0,'harmonic',.5).where,'七徽泛音')
assert.equal(note('qin',0,'harmonic',7/8).where,'一徽泛音')
console.log(voices+' rendered string sounds, maximum pitch error '+highest.toFixed(2)+' cents at 44.1/48 kHz.')
