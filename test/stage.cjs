'use strict';
const {launch,local,view,shot}=require('./driver.cjs');
(async()=>{
 const b=await launch();
 try{
 const {page,check,errors}=await view(b,1080,740);
 await page.goto(local('test/stage.html'));
 await page.waitForTimeout(350);
 await shot(page,'stage');
 console.log(errors.slice(0,3));check();
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
