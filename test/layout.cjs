'use strict';
const {assert,launch,shot}=require('./driver.cjs');
const {fixture,boot,click,keys}=require('./play.cjs');
const E=require('../src/engine.js'),A=globalThis.Atlas;
async function bounds(page,name,errors){
 const result=await page.evaluate(()=>{
  const seen=[...document.querySelectorAll('body *')].filter(el=>el.namespaceURI.includes('xhtml')&&
   !['HTML','BODY','STYLE','SCRIPT','META','TITLE','LINK','INPUT'].includes(el.tagName)&&
   el.offsetWidth&&el.offsetHeight&&el.scrollWidth>el.clientWidth+3&&getComputedStyle(el).display!=='inline');
  return seen.map(x=>[x.tagName,x.id||x.className,x.clientWidth,x.scrollWidth]);
 });
 for(const r of result)errors.add([name,...r].join(' '));
}
(async()=>{
 const b=await launch(),errors=new Set();
 try{
 const s=fixture(4,true);s.trial=0;s.surge=78;s.burst=7;s.orbit=1;s.signal=11;
 for(let i=0;i<9;i++)E.hire(s,i);
 for(const a of A.modules)E.part(s,a.id);E.preset(s,1);
 const {page,check}=await boot(b,s,0,390,844);
 for(const [width,height] of [[390,844],[320,640],[515,750],[960,700],[1024,768],[1280,720],[1600,900],[2560,1440]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(110);
  for(const k of [0,1,2,3]){
   await click(page,'panel:'+k);await page.waitForTimeout(80);
   if(width===390||width===960&&k===0)await shot(page,'lay'+width+'-'+k,{fullPage:width===390});
   await bounds(page,width+' panel '+k,errors);
  }
  if(width<=390){
   for(const group of [['popup:settings'],['popup:awards'],['journal','journalTab:2'],['portal']]){
    await keys(page,...group);await bounds(page,width+' '+group.join(','),errors);await click(page,'close');
   }
  }
  check();
 }
 }finally{await b.close()}
 console.log('Overflow findings',Array.from(errors));
 assert.equal(errors.size,0);
})().catch(e=>{console.error(e);process.exitCode=1});
