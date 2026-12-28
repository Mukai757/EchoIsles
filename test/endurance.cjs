'use strict';
// Simulate a player collecting every badge and all three ending cards via public actions.
const assert=require('node:assert/strict');
const E=require('../src/engine.js'),A=globalThis.Atlas,{simulate}=require('./sim.cjs');
const {s}=simulate('normal',5);
for(const [code] of A.frequencies)E.tune(s,code);
for(const l of A.lessons)while(E.learn(s,l.id)){}
for(let i=0;i<80;i++){
 if(s.meteors<100){E.advance(s,s.event);E.collect(s)}
 if(s.exchanges<50){E.advance(s,s.exchange);if(!E.trade(s,false))E.trade(s,true)}
 if(s.meteors>=100&&s.exchanges>=50)break;
}
function unlock(){
 for(const m of A.modules)E.part(s,m.id);
 for(const item of A.shops)while(E.hire(s,item.id)){}
}
function stampBoard(){
 E.preset(s,0);
 const arrangement=[0,1,2,4,5,3,11,9,10];
 arrangement.forEach((id,i)=>assert.ok(E.place(s,i,id)));
 assert.equal(E.board(s).links,12);E.check(s);
 E.place(s,5,8);E.check(s);
 E.strong(s);E.check(s);E.strong(s);
 E.preset(s,s.trial===1?1:2);E.check(s);
}
E.check(s);
const times=[];
let configured=false;
for(let k=5;k<25;k++){
 for(let i=0;i<4000&&!E.depart(s);i++){
  E.idle(s,300);E.check(s);unlock();
  if(!configured&&s.parts===4095){stampBoard();configured=true}
  if(s.pool>=1)E.harvest(s);
  if(s.stars>4000)E.trade(s,true);
  E.check(s);
 }
 assert.ok(E.depart(s),'Blocked on run '+(k+1));
 const route=[1,0,2][k-5]??1,trial=[2,1,3][k-5]??0;
 const t=Math.round(s.elapsed/60);
 times.push(t);assert.ok(E.sail(s,route,trial,k%3));E.check(s);
 E.preset(s,trial===1?1:2);
 E.decode(JSON.parse(JSON.stringify(s)));
}
console.log('Endless voyages 6–25, minutes',times.join(', '));
console.log('Final account',s.turn,'runs /',s.awards.length,'badges /',E.countBits(s.ends),'endings /',E.countBits(s.seals),'vows');
const missing=E.awards.filter(a=>!s.awards.includes(a.id)).map(a=>[a.name,a.progress(s),a.n]);console.log('Missing',missing);
assert.equal(missing.length,0);
assert.equal(s.ends,7);assert.equal(s.seals,14);assert.equal(s.turn,25);
