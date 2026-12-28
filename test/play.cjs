'use strict';
const fs=require('node:fs');
const {assert,launch,file,view,shot}=require('./driver.cjs');
const E=require('../src/engine.js'),A=globalThis.Atlas,{Vault}=require('../src/store.js');
const key='underneathtime.echo.harbor',vault=new Vault(key,1);
const get=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k+'.save')).data,key);
const cmd=(page,k)=>page.locator('[data-do="'+k+'"]');
const click=(page,k)=>cmd(page,k).first().click({timeout:5000});
const keys=async(page,...items)=>{for(const k of items)await click(page,k)};
async function checkpoint(page){
 await click(page,'popup:settings');await click(page,'save');await click(page,'close');
 const stored=await get(page);E.decode(stored);return stored;
}
async function boot(browser,s=null,offset=0,width=1440,height=900,motion=false){
 const test=await view(browser,width,height,{reducedMotion:motion?'no-preference':'reduce'});
 const page=test.page;page.setDefaultTimeout(6000);
 if(s){
  s.prefs.motion=motion;E.decode(s);
  await page.addInitScript(({key,raw})=>{
   if(!localStorage.getItem(key+'.save'))localStorage.setItem(key+'.save',raw);
  },{key,raw:vault.stringify(s,Date.now()-offset)});
 }
 await page.goto(file());
 await page.locator('#dial').waitFor({state:'visible'});await page.waitForTimeout(190);
 test.check();
 return test;
}
function fixture(n=0,maxed=false){
 const s=E.fresh();E.star(s,3456);
 for(let k=0;k<n;k++){
  E.earn(s,E.goal(s)*1.05);
  if(k===4){
   for(let i=0;i<16;i++)E.buy(s,i);
   while(s.tier<8){assert.ok(E.train(s,'max'));assert.ok(E.evolve(s))}
  }
  assert.ok(E.sail(s,k%3,0,k>=4?0:-1));
 }
 E.earn(s,(maxed?1.1:.67)*E.goal(s));
 for(let i=0;i<s.open;i++)E.buy(s,i,'max',s.now*(i===0?.03:.014));
 while(E.train(s,'max',s.now*.3)&&E.evolve(s)){}
 E.check(s);return s;
}
async function beginning(browser){
 const {page,context,check}=await boot(browser,null,0,1280,720,true);
 await page.locator('#dial').click({clickCount:3});
 await page.keyboard.down('Space');await page.waitForTimeout(1720);await page.keyboard.up('Space');
 await click(page,'train:1');await click(page,'buy:0');
 let init=await checkpoint(page);
 assert.ok(init.clicks>=7);assert.ok(init.clocks[0]>=2);assert.equal(init.level,1);assert.ok(init.total>init.now);
 await page.waitForTimeout(500);await shot(page,'playing');
 await page.reload();const saved=await get(page);assert.equal(saved.clicks,init.clicks);assert.equal(saved.clocks[0],init.clocks[0]);
 await keys(page,'popup:settings','toggle:music','toggle:motion','toggle:sci');
 const downloading=page.waitForEvent('download');await click(page,'export');
 const dl=await downloading,bytes=fs.readFileSync(await dl.path()),blob=vault.parse(bytes.toString('utf8'));
 E.decode(blob.data);assert.ok(blob.data.prefs.music);assert.ok(blob.data.prefs.sci);
 await keys(page,'new','confirm');
 assert.equal((await get(page)).clicks,0);
 await keys(page,'popup:settings','rollback','confirm');
 assert.equal((await get(page)).clicks,init.clicks);
 await keys(page,'popup:settings','new','confirm');
 await click(page,'popup:settings');
 await page.setInputFiles('#openSave',{name:'restore.json',mimeType:'application/json',buffer:bytes});
 await click(page,'confirm');assert.equal((await get(page)).clicks,init.clicks);
 await click(page,'popup:settings');
 await page.setInputFiles('#openSave',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"__proto__":{"bad":1}}')});
 await page.getByText(/无法导入/).waitFor();
 assert.equal((await get(page)).clicks,init.clicks);await click(page,'close');
 await keys(page,'journal','journalTab:2');
 await page.fill('#frequency','1.9.4');await page.press('#frequency','Enter');await page.getByText(/已连接时空深渊/).waitFor();
 await page.fill('#frequency','who');await click(page,'tune');await page.getByText(/只有海浪声/).waitFor();
 await click(page,'replay:0');
 for(const [code] of A.frequencies.slice(1)){await page.fill('#frequency',code);await click(page,'tune')}
 await shot(page,'radio');await page.keyboard.press('Escape');
 await keys(page,'popup:awards','kind:5');await shot(page,'awards');await click(page,'close');
 assert.equal((await checkpoint(page)).found,31);
 await page.keyboard.press('2');await page.waitForTimeout(120);
 await page.keyboard.press('1');check();await context.close();
 console.log('PASS input, purchase, reload, music, save/export/import, corrupt-file rejection, radio, badges');
}
async function economy(browser){
 const s=fixture(0);s.signal=12;s.event=33;s.pool=5.7;
 const {page,context,check}=await boot(browser,s);
 await click(page,'collect');await click(page,'harvest');
 await click(page,'panel:1');
 await shot(page,'market');
 await keys(page,'trade:0','hire:2','hire:3','hire:4','hire:6','boost');
 await click(page,'panel:2');
 await keys(page,'preset:0','slot:3','module:4','slot:4','module:6','slot:5','module:8');
 await shot(page,'weave');
 await keys(page,'plan:1','preset:2','plan:0');
 await click(page,'panel:0');await click(page,'batch:max');await click(page,'buy:7');
 let t=await checkpoint(page);
 assert.ok(t.meteors>=1&&t.fragments>=5&&t.exchanges>=1&&t.shops[2]&&t.shops[3]&&t.shops[4]&&t.shops[6]);
 assert.deepEqual(t.plans[0].slice(3,6),[4,6,8]);assert.equal(t.plan,0);
 await keys(page,'clock:7','select:0');await shot(page,'album');await click(page,'close');
 await keys(page,'journal','journalTab:3');await click(page,'close');
 check();await context.close();
 console.log('PASS meteor, market, exchange, hire, boost, grid operators, swap plans, batch, collection');
}
async function evolve(browser){
 const s=E.fresh();E.earn(s,1800);E.buy(s,1);
 const {page,context,check}=await boot(browser,s);
 await page.keyboard.press('u');
 await page.locator('#forge').getByText('Lv. 12 / 12').waitFor();
 const before=await checkpoint(page);
 await page.keyboard.press('e');
 const after=await checkpoint(page);
 assert.equal(after.tier,1);assert.equal(after.level,0);
 assert.equal(E.rates(after).tap,60);assert.deepEqual(after.clocks,before.clocks);
 assert.equal(E.rates(after).passive,E.rates(before).passive);
 check();await context.close();
 console.log('PASS browser U/E shortcuts and click-only evolution');
}
async function voyages(browser){
 for(const n of [0,4,5]){
  const s=fixture(n,true);s.prefs.motion=false;
  for(const [code] of A.frequencies)E.tune(s,code);
  assert.ok(E.depart(s));
  const {page,context,check}=await boot(browser,s);
  await click(page,'panel:3');await shot(page,'voyage'+n);
  await click(page,'portal');await click(page,'route:1');
  if(n>=4){await keys(page,'trial:3','end:2');await shot(page,'portal')}
  await click(page,'sail');
  if(n===0){
   await page.locator('.box-arrival').waitFor();await shot(page,'arrival');await click(page,'close');
  }else{
   await page.locator('.box-ending').waitFor();await shot(page,'ending');await click(page,'close');
  }
  const t=await checkpoint(page);assert.equal(t.turn,n+1);assert.equal(t.route,1);
  if(n>=4){
   assert.equal(t.trial,3);assert.ok(t.ends&4);
   await keys(page,'revoke','confirm');assert.equal((await checkpoint(page)).trial,0);
  }
  await keys(page,'learn:0','learn:0','learn:1');
  const a=await checkpoint(page);assert.deepEqual(a.lessons.slice(0,3),[2,1,0]);
  await keys(page,'respec','confirm');
  const b=await checkpoint(page);assert.equal(b.made,b.ash);
  await keys(page,'popup:settings','anchor','confirm');
  const prev=await get(page);assert.equal(prev.turn,n);assert.ok(E.depart(prev));
  check();await context.close();
 }
 console.log('PASS first voyage, final voyage, true ending, NG+, trials, lessons and pre-voyage restore');
}
async function offline(browser){
 const s=fixture(2);
 for(const i of [2,3,4,5,6,8])E.hire(s,i);
 const {page,context,check}=await boot(browser,s,6*3600*1000);
 await page.locator('.box-offline').waitFor();await shot(page,'offline');
 const stored=await get(page);assert.ok(stored.slow>=21600);assert.ok(stored.swept>410);assert.ok(stored.total>s.total);
 await click(page,'close');
 const p2=await context.newPage();await p2.goto(file());await p2.locator('.box-blocked').waitFor({timeout:4000});
 await click(p2,'take');await page.locator('.box-blocked').waitFor({timeout:4000});
 await click(page,'take');await p2.locator('.box-blocked').waitFor({timeout:4000});
 check();await context.close();
 console.log('PASS offline jobs and two-tab ownership transfer');
}
async function main(){
 const b=await launch();
 try{for(const fn of [beginning,evolve,economy,voyages,offline])await fn(b)}
 finally{await b.close()}
}
module.exports={fixture,boot,get,cmd,keys,click,checkpoint};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
