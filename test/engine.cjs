'use strict';
const assert=require('node:assert/strict');
const A=require('../src/atlas.js');
const E=require('../src/engine.js');
const {Vault}=require('../src/store.js');
const {simulate}=require('./sim.cjs');
const round=x=>JSON.parse(JSON.stringify(x));
const near=(x,y,e=1e-9)=>assert.ok(Math.abs(x-y)<=e*Math.max(1,Math.abs(x),Math.abs(y)),String(x)+' != '+y);
function valid(s){assert.deepEqual(E.decode(round(s)),s)}
function rich(){
 const s=E.fresh();E.earn(s,A.GOALS[4]*4);E.star(s,1e8);return s;
}
function suite(name,body){
 const time=performance.now();body();console.log('PASS',name,Math.round(performance.now()-time)+'ms');
}
suite('Accrual, thresholds and separation of balances',()=>{
 const s=E.fresh();valid(s);assert.equal(s.open,1);
 assert.equal(E.rates(s).passive,.125);
 E.advance(s,8);near(s.now,1);near(s.total,1);
 assert.equal(E.tap(s),1);assert.equal(E.train(s),1);
 near(s.now,0);near(s.total,2);
 assert.equal(E.buy(s,1),0);assert.equal(A.clocks[4].gate,86400);
 for(const c of A.clocks.slice(1)){
  E.earn(s,c.gate*.999999-s.total);assert.equal(s.open,c.id);
  E.earn(s,c.gate-s.total);assert.equal(s.open,c.id+1);
  const cash=s.now,total=s.total;
  assert.equal(E.buy(s,c.id),1);near(s.total,total);near(s.now,cash-c.price);valid(s);
 }
});
suite('Eight strictly stronger click evolutions with untouched timers and wallet',()=>{
 const s=E.fresh();assert.equal(A.clocks.length,16);assert.equal(A.evolutions.length,9);
 for(const e of A.evolutions.slice(0,-1)){
  const t=A.evolutions[e.id+1];near(e.power,A.clocks[e.ref].power*8);
  assert.ok(t.price>e.price*Math.pow(1.39,e.cap-1));
  assert.ok(t.power>e.power*Math.pow(1.18,e.cap));
  E.earn(s,e.target*.999-s.total);
  assert.equal(E.evolve(s),false);assert.equal(E.train(s,'max'),e.cap);assert.equal(E.evolve(s),false);
  E.earn(s,e.target-s.total);
  E.buy(s,e.ref);
  const before=E.rates(s),cp=round(s);
  assert.ok(E.evolve(s));const after=E.rates(s);
  assert.equal(s.level,0);assert.equal(s.tier,e.id+1);assert.ok(after.tap>before.tap);
  assert.deepEqual(after.byClock,before.byClock);assert.equal(after.passive,before.passive);
  cp.level=0;cp.tier++;assert.deepEqual(s,cp);valid(s);
 }
 assert.equal(E.evolve(s),false);assert.equal(s.tier,8);
 assert.equal(E.rates(s).tap,A.clocks[15].power*8);
});
suite('Geometric MAX and exact milestone pricing',()=>{
 for(const c of A.clocks){
  const bulk=rich(),single=round(bulk),n=E.buy(bulk,c.id,'max');
  assert.ok(n>1);assert.equal(E.buy(bulk,c.id),0);
  for(let i=0;i<n;i++)assert.equal(E.buy(single,c.id),1);
  near(single.now,bulk.now,1e-8);
  assert.equal(E.buy(single,c.id),0);valid(single);valid(bulk);
 }
 assert.equal(E.group(9,[]),1);assert.equal(E.group(10,[]),1.85);
 assert.equal(E.group(10,[0,0,0,0,0,1]),3.7);
 assert.equal(E.milestones(104),8);assert.equal(E.milestones(105),9);
 const s=rich();s.tier=8;
 for(const n of [10,20,30]){
  const q=E.quoteTap(s,n);
  const cost=E.quoteTap(s,'max',q.cost);
  if(q.ok)assert.equal(cost.n,q.n);
 }
});
suite('Astral board, operators, swaps, loadouts, focus and non-recursion',()=>{
 const s=rich();assert.equal(E.slots(s),9);
 for(let i=3;i<A.modules.length;i++)assert.ok(E.part(s,i));
 assert.equal(E.part(s,11),false);
 E.place(s,3,3);E.place(s,4,7);E.place(s,5,6);
 let b=E.board(s);near(b.mult[0],.4);near(b.mult[1],1+1.75*1.34);
 assert.deepEqual(b.gain[5],[0,0,0]);
 E.place(s,4,0);E.place(s,5,8);b=E.board(s);
 near(b.mult[0],.1);near(b.mult[1],5.5);
 assert.equal(E.check(s).some(a=>a.name==='回声回路'),true);
 E.place(s,5,3);assert.deepEqual(s.plans[0].slice(3,6),[8,0,3]);
 const first=round(s.plans[0]);s.plan=1;E.preset(s,1);assert.deepEqual(s.plans[0],first);
 assert.ok(E.strong(s));assert.equal(E.board(s).n,4);assert.equal(E.slots(s,true),9);
 s.trial=3;assert.deepEqual(E.board(s).mult,[1,1,1]);
 s.trial=0;valid(s);
});
suite('Trading cooldown, temporary effects, radio and achievements pay once',()=>{
 const s=rich();
 const total=s.total,now=s.now,sand=s.stars,offer=E.spot(s);
 assert.equal(E.trade(s,false),offer.sand);assert.equal(s.total,total);near(now-s.now,offer.cost,1e-7);
 assert.equal(E.trade(s,true),0);E.advance(s,75);
 const rate=E.rates(s);assert.ok(E.trade(s,true));assert.ok(E.boost(s));assert.equal(E.boost(s),false);
 near(E.rates(s).income,3*rate.income);E.advance(s,120);assert.equal(s.surge,0);
 for(let i=0;i<50;i++)E.tap(s);
 assert.equal(s.burst,12);near(E.rates(s).tap,A.evolutions[0].power*2);
 E.advance(s,12);assert.equal(s.burst,0);
 for(const [code] of A.frequencies){
  assert.equal(E.tune(s,code.toLowerCase()).first,true);
  assert.equal(E.tune(s,code).first,false);
 }
 assert.equal(E.tune(s,'1.9.4').i,0);assert.equal(E.tune(s,'/UT').i,4);
 assert.equal(E.tune(s,'<html>'),null);assert.equal(s.found,31);
 assert.ok(E.check(s).length>0);assert.deepEqual(E.check(s),[]);valid(s);
});
suite('Time-fragment pool adjacency, carry-over and burst harvesting',()=>{
 const s=rich();E.preset(s);
 assert.equal(E.board(s).links,2);
 E.idle(s,130);const before=E.poolValue(s);assert.equal(before.n,1);
 assert.ok(E.boost(s));const boosted=E.poolValue(s);near(boosted.time,before.time*3);
 const now=s.total,stars=s.stars;assert.ok(E.harvest(s));
 assert.equal(s.fragments,1);near(s.stars,stars+boosted.sand);near(s.total,now+boosted.time);assert.equal(E.harvest(s),false);
 E.idle(s,86400);assert.equal(s.pool,6);
 E.sail(s,0);assert.equal(s.pool,6);valid(s);
});
suite('Offline income equivalent to foreground simulation and 24h cap',()=>{
 const init=rich();E.sail(init,1);E.check(init);
 for(const item of A.shops)for(let i=0;i<Math.min(item.cap,3);i++)assert.ok(E.hire(init,item.id));
 E.preset(init);E.learn(init,0);E.learn(init,0);E.learn(init,1);
 for(let i=0;i<51;i++)E.tap(init);
 const a=round(init),b=round(init);E.idle(a,3600);
 for(let i=0;i<36000;i++)E.advance(b,.1);
 near(a.total,b.total,1e-7);near(a.now,b.now,1e-7);near(a.stars,b.stars);
 assert.deepEqual(a.clocks,b.clocks);assert.equal(a.level,b.level);assert.equal(a.tier,b.tier);
 assert.equal(a.swept,b.swept);valid(a);valid(b);
 const long=round(init);const d=E.idle(long,172801);
 assert.equal(d.dt,86400);assert.equal(d.left,86401);assert.ok(d.swept>2000);
 assert.equal(E.idle(long,-9).dt,0);valid(long);
});
suite('Prestige, locked endings, scholarship refunds, trials and endless log',()=>{
 const s=rich();
 for(let i=0;i<20;i++){
  E.earn(s,E.goal(s)*2);
  const j=i>=4?i%3:-1;
  if(i===4){
   assert.equal(E.depart(s),false);
   for(const c of A.clocks)E.buy(s,c.id);
   for(const e of A.evolutions.slice(0,-1)){E.train(s,'max');assert.ok(E.evolve(s))}
   assert.equal(E.sail(s,0,0,2),false);
   for(const [f] of A.frequencies)E.tune(s,f);
  }
  const earned=E.prestige(s),stars=s.stars,made=s.made;
  assert.ok(E.sail(s,i%3,i<4?0:i%4,j));
  assert.equal(s.stars,stars);assert.equal(s.made,made+earned);
  assert.equal(s.clocks[0],1);assert.equal(s.now,0);assert.equal(s.total,0);
  assert.equal(s.tier,0);assert.equal(s.level,0);
  if(s.trial===1)assert.equal(E.rates(s).passive,0);
  if(s.trial===2){assert.equal(E.rates(s).tap,0);assert.equal(E.tap(s),0)}
  assert.equal(E.learn(s,2),false);assert.ok(E.learn(s,0));assert.ok(E.learn(s,0));
  assert.ok(E.learn(s,1));assert.ok(E.respec(s));assert.equal(s.ash,s.made);
  E.check(s);valid(s);
 }
 assert.equal(s.logs.length,12);assert.equal(s.ends,7);assert.equal(s.seals,14);
});
suite('Hostile/corrupt imports, backup recovery and lease takeover',()=>{
 const v=new Vault('test',1),w=new Vault('test',1);w.cache=v.cache;v.claim();assert.equal(w.claim(),false);
 assert.equal(v.lost(),false);w.claim(true);assert.equal(v.lost(),true);w.release();assert.equal(v.claim(),true);
 const s=rich();v.write(s);v.put('backup',v.stringify(s));v.put('save','malformed');
 assert.deepEqual(v.load(E.decode).state,s);assert.ok(v.usingBackup&&v.damaged);assert.equal(v.raw('repair'),'malformed');
 for(const mutation of [x=>x.now=Infinity,x=>x.open=0,x=>x.best=-1,x=>x.plans[0].fill(1),x=>x.awards=[0,0],x=>x.level=1e8,x=>x.prefs.volume='bad',x=>x.trial=3,x=>x.clocks[0]=0,x=>x.auto=0,x=>x.slots=['x']&&delete x.tier]){
  const d=round(s);mutation(d);assert.throws(()=>E.decode(d));
 }
 for(const bad of ['{"game":"x"}','{"__proto__":{}}','{"v":1e320}','{}','[]','a'.repeat(600000)]){
  assert.throws(()=>v.parse(bad));
 }
});
suite('Pacing through all five chapters via gameplay actions only',()=>{
 for(const mode of ['normal','casual','rush','idle']){
  const {s,timeline}=simulate(mode);valid(s);assert.equal(s.turn,5);
  assert.ok(s.ends);assert.ok(s.ever===16);assert.ok(s.age>3600&&s.age<86400);
  console.log('   ',mode,'per run in seconds',timeline.map(x=>Math.round(x[1])).join(', '),'total',Math.round(s.age));
 }
});
