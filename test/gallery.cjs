'use strict';
const {launch,shot}=require('./driver.cjs');
const {boot,click,keys}=require('./play.cjs');
const {simulate,smart}=require('./sim.cjs');
const E=require('../src/engine.js');
function first(){
 const s=E.fresh();
 for(let i=0;i<81;i++){
  E.advance(s,1);
  E.tap(s);E.tap(s);
  if(s.signal)E.collect(s);
  if(i%5===0){
   E.check(s);
   if(!s.exchange&&s.ever>=2&&s.stars<65)E.trade(s,false);
   smart(s,'normal');
   if(s.ever>=3&&!E.board(s).n)E.preset(s);
   const n=s.open-1;
   if(!s.clocks[n])E.buy(s,n);
   E.train(s,'max',s.now*.58);E.evolve(s);
   for(let j=n;j>=0;j--)E.buy(s,j,'max',s.now*(j===n?.45:.11));
  }
 }
 return s;
}
(async()=>{
 const b=await launch();
 try{
 const snapshots=[];
 simulate('normal',5,false,s=>snapshots.push(JSON.parse(JSON.stringify(s))));
 const copy=s=>JSON.parse(JSON.stringify(s));
 const post=copy(snapshots[4]);
 for(const [code] of globalThis.Atlas.frequencies)E.tune(post,code);
 E.sail(post,2,0,2);E.check(post);
 const files=[['harbor',first(),0],['loom',copy(snapshots[1]),2],['market-mid',copy(snapshots[2]),1],
  ['sky-sails',copy(snapshots[3]),0],['dawn',copy(snapshots[4]),3],['endless',post,3]];
 for(const [name,s,i] of files){
  if(i===2){
   E.idle(s,4600);
   for(const id of [3,4,5,6,7,8,9])E.part(s,id);
   E.preset(s,0);E.place(s,2,8);E.place(s,7,5);
  }
  E.advance(s,Math.max(s.signal,s.burst)+.1);E.check(s);
  const {page,context,check}=await boot(b,s,0,1440,900,false);
  if(i)await click(page,'panel:'+i);
  if(name==='sky-sails')await page.locator('#timers').evaluate(el=>{
   const card=el.querySelector('#clock11');
   el.scrollTop=card.getBoundingClientRect().top-el.getBoundingClientRect().top-12;
  });
  await page.mouse.move(3,3);await page.waitForTimeout(230);await shot(page,name);
  if(name==='loom'){
   await page.setViewportSize({width:390,height:844});await page.waitForTimeout(260);
   await page.evaluate(()=>window.scrollTo(0,0));
   await shot(page,'loom-mobile',{fullPage:true});
   await page.setViewportSize({width:1440,height:900});await page.waitForTimeout(250);
   await click(page,'journal');await page.mouse.move(3,3);await shot(page,'letter');
  }
  if(name==='dawn'){
   await keys(page,'journal','journalTab:1','select:14');await page.mouse.move(3,3);await shot(page,'relics-album');
  }
  if(name==='endless'){
   await keys(page,'journal','viewEnd:2');await page.mouse.move(3,3);await shot(page,'reply');
  }
  check();await context.close();console.log('PASS gallery',name);
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
