// Use a fresh Playwright context. This helper only opens a previously
// registered book through the reader's file picker, in the current browser.
'use strict'
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const library=path.resolve(process.env.ASTRA_BOOKS||path.join(__dirname,'../../../教材库/课本'))

function available(file){
  const full=path.resolve(library,file)
  assert(full.startsWith(library+path.sep)&&full.endsWith('.pdf'),'invalid textbook path')
  return fs.existsSync(full)
}

async function importBook(page,file,{opener,save=false}={}){
  if(!available(file))return false
  if(opener)await page.locator(opener).click()
  else await page.evaluate(file=>{
    const book=PrivateBooks.byFile(file)
    if(!book)throw Error('教材未登记 '+file)
    PrivateBooks.choose(book)
  },file)
  const picker=page.locator('.paper-picker')
  const checkbox=picker.locator('.paper-save input')
  assert.equal(await checkbox.isChecked(),false)
  if(save)await checkbox.check()
  await picker.locator('.paper-file').setInputFiles(path.join(library,file))
  await picker.locator('.paper-accept:enabled').waitFor({timeout:30000})
  assert.match(await picker.locator('.paper-message').textContent(),/已识别/,file)
  assert.equal(await picker.locator('.paper-check').isVisible(),false,file)
  await picker.locator('.paper-accept').click()
  await picker.waitFor({state:'detached',timeout:30000})
  const state=await page.evaluate(async file=>{
    const item=await PrivateBooks.record(PrivateBooks.byFile(file))
    return item&&[item.exact,item.saved,item.offset]
  },file)
  assert.deepEqual(state,[true,save,0],file)
  return true
}

module.exports={available,importBook}
