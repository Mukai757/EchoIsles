'use strict';
const fs=require('node:fs');
const {assert,launch,file,view}=require('./driver.cjs');
const {keys,click}=require('./play.cjs'),E=require('../src/engine.js'),{Vault}=require('../src/store.js');
const name='underneathtime.echo.harbor',v=new Vault(name,1);
(async()=>{
 const b=await launch();
 try{
  for(const policy of ['none','quota','recover','late']){
   const {page,context,check}=await view(b,1280,720,{reducedMotion:'reduce'});
   const s=E.fresh();E.earn(s,20000);E.star(s,65);E.tap(s);E.tap(s);
   await page.addInitScript(({name,policy,raw})=>{
    if(policy==='none'){
     Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Disabled','SecurityError')}});
    }else if(policy==='recover'){
     localStorage.setItem(name+'.backup',raw);localStorage.setItem(name+'.save','corrupt');
    }else{
     localStorage.setItem(name+'.save',raw);
     if(policy==='quota')Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')};
    }
   },{name,policy,raw:v.stringify(s)});
   await page.goto(file());
   if(policy==='late'){
    await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')}});
    await keys(page,'popup:settings','save','close');
   }
   if(policy!=='recover')await page.locator('#storageWarning').waitFor({state:'visible',timeout:4000});
   else assert.equal(await page.evaluate(k=>localStorage.getItem(k+'.repair'),name),'corrupt');
   await page.locator('#dial').click();
   const download=page.waitForEvent('download');
   await keys(page,'popup:settings','export');
   const fileBytes=fs.readFileSync(await (await download).path());
   const recovered=E.decode(v.parse(fileBytes.toString('utf8')).data);
   assert.equal(recovered.clicks,policy==='none'?1:3);check();await context.close();
   console.log('PASS recovery',policy);
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
