'use strict';
// Checks the delivered page and the underlying renderer in a throwaway profile.
const {assert,launch,view,local,dir,shot}=require('./driver.cjs');
const {boot,fixture,click,keys}=require('./play.cjs');
const fs=require('node:fs'),path=require('node:path');
const E=require('../src/engine.js');
async function scenery(browser){
 const {page,context,check}=await view(browser,960,740);
 await page.goto(local('test/stage.html'));
 const result=await page.evaluate(()=>{
  const signatures=[],images=[];
  function render(chapter,tier,open,heat,time){
   s.set(chapter,tier,heat,false,open);
   if(s.dirty)s.resize();
   s.draw(performance.now(),time);
   const buffer=document.createElement('canvas');buffer.width=64;buffer.height=42;
   const g=buffer.getContext('2d');g.drawImage(s.el,0,0,64,42);
   const data=g.getImageData(0,0,64,42).data;
   let sum=0,lit=0,deep=0,alpha=0;
   for(let j=0;j<data.length;j+=4){
    const r=data[j],b=data[j+2];
    sum+=r+data[j+1]+b;if(b>205)lit++;if(r<50)deep++;
    if(data[j+3]!==255)alpha++;
   }
   return [sum,lit,deep,alpha];
  }
  for(let i=0;i<6;i++){
   const a=render(i,Math.min(i*2,8),1+3*i,false,0);
   const day=render(i,Math.min(i*2,8),1+3*i,false,82);
   signatures.push([a,day[0]-a[0]]);
   if(i===2)images.push(s.el.toDataURL('image/png').split(',')[1]);
  }
  const tiers=Array.from({length:9},(_,i)=>render(0,i,16,false,0)[0]);
  const active=render(0,8,16,true,0)[0];
  const repeated=render(0,8,16,false,0)[0];
  for(let i=0;i<16;i++)s.fire('+1 秒');
  s.fire('分刻 · 60 秒',undefined,2);
  s.draw(performance.now(),0);
  const still=[s.sparks.length,s.rings.length,s.pulses.length,s.pulses[0].count];
  s.set(0,8,false,true,16);
  for(let i=0;i<30;i++)s.fire('+1 秒');
  s.fire('取得碎片',undefined,1.45);
  const moving=[s.sparks.length,s.rings.length,s.pulses.length];
  s.draw(performance.now(),2);
  return {signatures,tiers,active,repeated,still,moving,images};
 });
 const {signatures,tiers,active,repeated,still,moving,images}=result;
 assert.equal(new Set(signatures.map(([a])=>a[0])).size,6);
 for(const [[sum,high,low,alpha],change] of signatures){
  assert.ok(sum>100000&&high>24&&low>40&&alpha===0);
  assert.ok(change>15000,'Daylight must be visible in every chapter');
 }
 assert.equal(new Set(tiers).size,9);
 assert.notEqual(tiers[8],active);assert.equal(tiers[8],repeated);
 assert.deepEqual(still,[0,0,2,16]);assert.deepEqual(moving,[110,4,2]);
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'daylight.png'),Buffer.from(images[0],'base64'));
 check();await context.close();
 console.log('PASS all six chapter skies and daylight phases, nine clock faces, resonance, tap grouping, motion and reduced motion');
}
async function controls(browser){
 const s=fixture(5,true);
 s.ends=7;s.burst=10;s.surge=110;s.pool=6;s.signal=12;s.orbit=1;s.clicks=440;
 E.hire(s,7);
 for(let i=3;i<12;i++)E.part(s,i);
 [0,1,2,4,5,3,11,9,10].forEach((v,i)=>assert.ok(E.place(s,i,v)));
 assert.equal(E.board(s).links,12);
 const {page,context,check}=await boot(browser,s);
 const symbols=await page.evaluate(()=>{
  const ids=['clock','shop','block','school','isle'],v=V;
  return [ids.map(key=>document.querySelectorAll('g[id^="'+key+'-"]').length),
   document.querySelectorAll('#symbols [id]').length,
   new Set([...document.querySelectorAll('#symbols [id]')].map(el=>el.id)).size];
 });
 assert.deepEqual(symbols[0],[16,12,12,3,5]);assert.equal(symbols[1],symbols[2]);
 await keys(page,'panel:2');
 for(const [width,height] of [[1440,900],[390,844],[320,660]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(90);
  const layout=await page.evaluate(()=>{
   const cells=[...document.querySelectorAll('.cell')].map(el=>el.getBoundingClientRect());
   const edges=[...document.querySelectorAll('.matrix .bridge')];
   return [edges.length,...edges.flatMap(el=>{
    const box=el.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2;
    const idx=Number(el.style.gridColumnStart)-1+3*(Number(el.style.gridRowStart)-1);
    const row=el.classList.contains('across'),a=cells[idx],b=cells[idx+(row?1:3)];
    const X=row?(a.right+b.left)/2:a.x+a.width/2,Y=row?a.y+a.height/2:(a.bottom+b.top)/2;
    return Math.abs(x-X)>1.1||Math.abs(y-Y)>1.1?[[idx,x,y,X,Y]]:[];
   })];
  });
  assert.deepEqual(layout,[12]);
  if(width===1440)await shot(page,'twelve-links');
 }
 await click(page,'strong');assert.ok(await page.locator('.bridge').count()<12);
 await click(page,'strong');assert.equal(await page.locator('.bridge').count(),12);
 await click(page,'journal');
 for(let i=0;i<6;i++){
  await click(page,'chapter:'+i);
  const frame=await page.evaluate(()=>{
   const a=document.querySelector('#logSky'),g=a.getContext('2d');
   return [a._kind,g.getImageData(459,81,1,1).data[3],a.getBoundingClientRect().width>220];
  });
  assert.deepEqual(frame,[i,255,true]);
 }
 check();await context.close();
 console.log('PASS SVG library and all 12 active connections aligned on desktop/mobile, focus change and six illustrated story pages');
}
async function numbers(browser){
 const s=fixture(5,true);E.earn(s,9.9995e118);
 s.ends=7;s.trial=3;s.signal=11;s.burst=10;s.surge=103;s.pool=6;s.orbit=1;s.clicks=350;s.prefs.sci=true;E.hire(s,7);E.check(s);
 const {page,context,check}=await boot(browser,s);
 for(const [width,height] of [[320,660],[365,790],[390,840],[414,820],[515,810],[640,820],[901,850],[925,1240],[1040,720],[1080,1200],[1280,720],[1440,900],[1920,1080]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(85);
  const collisions=await page.evaluate(()=>{
   const seen=['#brand','#bank','#tools','#chapter','.wallet-caption','.balance','.persec','#bonus','.meteor','#guide','#basin','.forge-info','.buy-actions','.resonance','.forge-top h2','.evo-rail','.forge-top .compact'];
   const conflicts=[];
   const rect=k=>document.querySelector(k)?.getBoundingClientRect();
   for(let i=0;i<seen.length-1;i++){
    const a=rect(seen[i]);if(!a?.height||!a.width)continue;
    for(const j of seen.slice(i+1)){
     const b=rect(j);if(!b?.height||!b.width)continue;
     const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
     if(w>.4&&h>.4)conflicts.push([innerWidth,seen[i],j,Math.round(w),Math.round(h)]);
    }
   }
   return conflicts;
  });
  assert.deepEqual(collisions,[]);
 }
 check();await context.close();
 console.log('PASS current-time readout and control collision checks with scientific notation across 13 viewports');
}
(async()=>{
 const browser=await launch();
 try{await scenery(browser);await controls(browser);await numbers(browser)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
