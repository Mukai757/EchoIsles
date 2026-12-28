'use strict';
const {launch,local,view,shot}=require('./driver.cjs');
(async()=>{
 const b=await launch();
 try{
 const {page,check}=await view(b,880,740);
 await page.goto(local('test/stage.html'));
 for(let i=0;i<6;i++){
  await page.evaluate(n=>s.set(n,Math.min(n*2,8),false,false,3+n*2),i);
  await page.waitForTimeout(220);
  await shot(page,'stage-'+i,{clip:{x:0,y:0,width:880,height:640}});
  check();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
