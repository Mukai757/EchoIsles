'use strict';
const E=require('../src/engine.js'),A=globalThis.Atlas;
const assert=require('node:assert/strict');
function smart(s,mode){
 const click=mode!=='idle'&&mode!=='moon';
 const priority=click?[2,3,4,6,0,5,1,7,9,8,10,11]:[3,4,2,6,1,5,0,9,8,7,10,11];
 for(const n of priority){
  if(n>1&&n<5&&!s.shops[n]&&s.ever>=A.shops[n].gate){
   if(!E.hire(s,n))return;
  }
 }
 const lpath=click?[0,0,1,1,2,1,0,0,6,6,7,7,8,3,3,4,4,5]:[3,3,4,4,5,3,3,4,6,6,7,7,8,0,0,1,1,2];
 for(const [i,id] of lpath.entries())if(s.lessons[id]<=lpath.slice(0,i).filter(x=>id===x).length&&!E.learn(s,id))break;
 for(const id of priority)if(s.shops[id]===0||id===2&&s.shops[2]<2)E.hire(s,id);
 for(const id of click?[4,6,5,8,10,9]:[3,6,5,8,9,10])if(E.part(s,id))E.preset(s,click?1:2);
 if(s.ever>=3)E.preset(s,click?1:2);
 if(mode==='rush'){
  if(s.ever>=4&&!s.surge&&s.stars>=65)E.boost(s);
  if(s.stars>100)E.trade(s,true);
 }
 for(const id of priority)if(id!==7||click)E.hire(s,id);
}
function simulate(mode='normal',runs=5,verbose=false,onDepart){
 const s=E.fresh(),timeline=[];
 let lastOpen=1,lastTier=0,lastAge=0;
 for(let i=0;i<500000&&s.turn<runs;i++){
  const idle=mode==='idle'||mode==='moon';
  const rush=mode==='rush';
  const seed=idle&&!s.shops[3];
  const active=(!idle||seed);
  const dt=active?1:10;
  const cps=mode==='rush'?5:mode==='slow'?0:mode==='casual'?(i%15>5?0:2):2;
  const play=active?i%(rush?2:mode==='casual'?10:5)===0:i%30===0;
  E.advance(s,dt,!active);
  if(active)for(let j=0;j<cps;j++)E.tap(s);
  if(active&&s.signal&&mode!=='slow'&&(rush||s.orbit%2===1))E.collect(s);
  if(play){
   E.check(s);
   if(!s.exchange&&s.ever>=2&&s.stars<65)E.trade(s,false);
   smart(s,mode);
   if(s.ever>=3&&!s.plans[0].some(x=>x!==-1))E.preset(s);
   if(s.pool>=1&&(rush||s.burst||s.pool>=3))E.harvest(s);
   if(!s.shops[3]||!s.shops[4]||rush){
    const n=s.open-1;
    if(!s.clocks[n])E.buy(s,n);
    E.train(s,'max',s.now*(rush?.8:.65));E.evolve(s);
    for(let j=n;j>=0;j--)E.buy(s,j,'max',s.now*(j===n?.55:.15));
   }
   if(E.depart(s)){
    if(onDepart)onDepart(s);
    const log=['run '+(s.turn+1),s.elapsed,s.age,s.open,s.tier,Math.floor(s.stars),s.shops.join('.'),s.lessons.join('.'),E.voyage(s).toFixed(2)];
    timeline.push(log);
    if(verbose)console.log(log.join(' '));
    assert.ok(E.sail(s,idle?1:0,0,s.turn<4?-1:0));
    E.check(s);E.decode(s);
    lastOpen=0;
   }
  }
  if(verbose&&(lastOpen!==s.open||lastTier!==s.tier)){
   console.log('  ',s.age,'Δ'+(s.age-lastAge),'clock',s.open,'tier',s.tier,'lvl',s.level,'★',s.stars.toFixed(1),'auto',s.shops.slice(2,5).join(''));
   lastOpen=s.open;lastTier=s.tier;lastAge=s.age;
  }
 }
 if(s.turn<runs){console.log('stuck',mode,s.turn,s.open,s.tier,s.level,s.total/E.goal(s),s.shops,E.rates(s).income)}
 if(verbose)console.log(mode,timeline.map(x=>x[1]));
 return {s,timeline};
}
if(require.main===module){
 for(const mode of process.argv.length>2?process.argv.slice(2):['normal','casual','rush','idle']){
  const {s,timeline}=simulate(mode,5,process.argv.length>2);
  console.log(mode,'sec',s.age,timeline.map(x=>x[1]),s.open,s.shops.join('.'),s.lessons.join('.'));
 }
}
module.exports={simulate,smart};
