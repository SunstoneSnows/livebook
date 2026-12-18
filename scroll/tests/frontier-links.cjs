// Published Wang Wei quotations should follow the poem, even in a fold.
// A reader who merely opened the poem in Hexi keeps that exact view.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const env=vm.createContext({URLSearchParams})
env.window=env
for(const file of ['data/content/pages','data/content/poems','data/content/collection','src/expanse/curriculum','src/expanse/places','src/expanse/hold',
  'src/expanse/read','src/expanse/motion','src/expanse/threads','src/expanse/silk','src/expanse/waymark']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file+'.js'),'utf8'),env,{filename:file})
}
const {encode,decode}=env.ShanWaymark
function open(url){
  const [name,query]=url.replace(/^#shan\//,'').split('?')
  return decode(name,new URLSearchParams(query))
}
const saved='eye=-736,-88,26,0.076,0.32,0'
assert.equal(open('desert'),undefined) // app.js opens the named site
const [plain,read]=open('desert?'+saved+'&fold=desert&b'+saved+'&bread=frontier').views
assert.equal(plain.chosen,'desert')
assert.equal(read.chosen,'desert')
assert.equal(read.reading,'frontier')
assert.deepEqual(read.at,plain.at)
assert.equal(read.at.x,-736)
const folded=open('desert?'+saved+'&cue=frontier.0&read=frontier&row=1,0.2,0'+
  '&fold=desert&beye=-735,-80,55,0.065,-0.06,0&bcue=frontier.1&side=1')
assert.equal(folded.activeIndex,1)
assert.equal(folded.views[0].mark.row,1)
assert.equal(folded.views[0].reading,'frontier')
assert.equal(folded.views[1].reading,undefined)
for(const [i,id] of ['sandRoad','longRiver'].entries()){
  const {chosen,at,choice}=folded.views[i],site=env.ShanPlaces.lookup[id]
  assert.equal(chosen,id)
  assert.equal(choice.place,id)
  assert.equal(choice.key,['征蓬出汉塞，归雁入胡天','大漠孤烟直，长河落日圆'][i])
  assert.deepEqual(at,env.ShanPlaces.pose(site.glances?.[choice.key]||site.view))
  assert.equal(open('desert?cue=frontier.'+i).views[0].chosen,id)
}
assert.equal(open('he?fold=desert&bcue=frontier.1').views[1].chosen,'longRiver')
const url=encode(folded)
assert.match(url,/^#shan\/sandRoad\?.*cue=frontier\.0.*fold=longRiver.*bcue=frontier\.1/)
assert.equal(encode(open(url)),url)
console.log('Hexi views, Tang lines, folded links and bookmarks OK.')
