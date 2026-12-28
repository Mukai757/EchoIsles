'use strict';
const {assert,launch,shot,dir}=require('./driver.cjs');
const {fixture,boot,click,keys}=require('./play.cjs'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const b=await launch();
 try{
 const s=fixture(5,true);s.ends=7;
 const {page,check}=await boot(b,s);
 for(let i=0;i<3;i++){
  await keys(page,'journal','viewEnd:'+i);await page.waitForTimeout(150);
  await shot(page,'postcard'+i);
  const d=page.waitForEvent('download');
  await click(page,'postcard');
  const item=await d,bytes=fs.readFileSync(await item.path());
  assert.equal(bytes.readUInt32BE(16),1800);assert.equal(bytes.readUInt32BE(20),860);
  if(i===2)await item.saveAs(path.join(dir,'keepsake.png'));
  await click(page,'close');check();
 }
 console.log('PASS all endings, three collectible 1800x860 PNG postcards');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
