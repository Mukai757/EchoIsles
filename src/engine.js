(function(G){
'use strict';
const A=G.Atlas||require('./atlas.js');
const {clocks,evolutions,modules,shops,lessons,frequencies,SLOT_GATES,SLOT_ORDER,GOALS,AEON}=A;
const LIMIT=1e180,MAX_Q=2400,OFFLINE=24*3600,GEOM=1.16,EPS=1e-8;
const fill=(n,v=0)=>Array(n).fill(v),sum=a=>a.reduce((p,x)=>p+x,0);
const upper=x=>Math.max(0,Math.min(LIMIT,x));
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const nonzero=a=>a.filter(Boolean).length;
const valid=(n,size)=>Number.isInteger(n)&&n>=0&&n<size;
const has=(mask,i)=>(mask&(1<<i))!==0;
const goal=s=>s.turn<5?GOALS[s.turn]:GOALS[4]*Math.pow(1.8,Math.min(75,s.turn-5));
const story=s=>Math.min(s.turn,A.epochs.length-1);
function fresh(){
 return {
  now:0,total:0,life:0,best:0,stars:0,starlife:0,ash:0,made:0,
  clocks:[1,...fill(15)],tier:0,level:0,open:1,ever:1,turn:0,route:-1,trial:0,
  age:0,elapsed:0,slow:0,clicks:0,buys:0,levels:0,resonances:0,streak:0,burst:0,
  surge:0,exchange:0,exchanges:0,meteors:0,swept:0,signal:0,event:16,orbit:0,auto:5,pool:0,fragments:0,
  shops:fill(shops.length),lessons:fill(lessons.length),plans:[fill(9,-1),fill(9,-1),fill(9,-1)],
  strong:fill(3,false),plan:0,parts:7,found:0,ends:0,seals:0,routes:0,
  awards:[],logs:[],storyRead:0,
  prefs:{fx:true,music:false,volume:48,motion:true,sci:false,clocks:true,click:true,pen:true,tank:true,show:true},
 };
}
function grade(x){
 let i=1;
 while(i<clocks.length&&x>=clocks[i].gate)i++;
 return i;
}
function earn(s,t){
 if(!(t>0))return;
 s.now=upper(s.now+t);s.total=upper(s.total+t);s.life=upper(s.life+t);
 s.best=Math.max(s.best,s.total);
 while(s.open<clocks.length&&s.total>=clocks[s.open].gate)s.open++;
 s.ever=Math.max(s.ever,s.open);
}
function star(s,v){
 s.stars=upper(s.stars+v);
 s.starlife=upper(s.starlife+v);
}
function slots(s,raw=false){
 const n=SLOT_GATES.filter(x=>x<=s.ever).length;
 return raw||!s.strong[s.plan]?n:Math.floor(n/2);
}
function neighbors(i){
 const l=[];
 if(i%3>0)l.push(i-1);
 if(i%3<2)l.push(i+1);
 if(i>=3)l.push(i-3);
 if(i<6)l.push(i+3);
 return l;
}
function board(s){
 const set=s.plans[s.plan],active=SLOT_ORDER.slice(0,slots(s));
 const ids=set.map((n,i)=>active.includes(i)?n:-1);
 const gain=Array.from({length:9},()=>[0,0,0]);
 const n=ids.filter(id=>id>=0).length;
 for(const i of active){
  const id=ids[i];
  if(id<0||modules[id].kind===3)continue;
  const adj=neighbors(i).map(j=>ids[j]).filter(x=>x>=0).map(x=>modules[x].kind);
  const k=t=>adj.filter(e=>e===t).length;
  switch(id){
   case 0: gain[i]=[0,.5+k(1)*.2,0];break;
   case 1: gain[i]=[.75+k(0)*.25,0,0];break;
   case 2: gain[i]=[0,0,.45+.1*adj.length];break;
   case 3: gain[i]=[-.6,1.75,0];break;
   case 4: gain[i]=[2.25,-.6,0];break;
   case 5: gain[i]=[adj.length*.2,adj.length*.2,0];break;
   case 9: gain[i]=[0,.8+k(2)*.4,0];break;
   case 10:gain[i]=[1+k(2)*.5,0,0];break;
   case 11:gain[i]=[-.25,-.25,1.2];break;
  }
 }
 // Operators only read base modules. A line of mirrors can never amplify itself.
 for(const i of active){
  const id=ids[i];if(id<6||id>8||i%3===0)continue;
  for(let j=id===8?i-i%3:i-1;j<i;j++){
   if(ids[j]===-1||modules[ids[j]].kind===3)continue;
   for(let k=0;k<3;k++)gain[i][k]+=id===7?.34*Math.max(0,gain[j][k]):gain[j][k];
  }
 }
 const scale=s.trial===3?0:s.strong[s.plan]?3:1;
 const mult=[1,1,1];
 for(const row of gain)for(let k=0;k<3;k++){
  row[k]*=scale;mult[k]+=row[k];
 }
 let links=0;
 // Count each edge once. Unlike adjacent base modules condense time fragments.
 for(const i of active){
  if(ids[i]<0||modules[ids[i]].kind===3)continue;
  for(const j of neighbors(i)){
   if(j<=i||ids[j]<0||modules[ids[j]].kind===3)continue;
   if(modules[ids[i]].kind!==modules[ids[j]].kind)links++;
  }
 }
 const fillRate=s.ever>=3&&s.trial!==3?(1+n*.08+links*.22)/180:0;
 return {active,ids,n,gain,links,fillRate,mult:mult.map(x=>Math.max(.1,x))};
}
function part(s,id){
 if(!valid(id,modules.length)||has(s.parts,id)||s.ever<modules[id].gate||s.stars<modules[id].cost)return false;
 s.parts|=1<<id;s.stars-=modules[id].cost;
 return true;
}
function place(s,i,id){
 if(!SLOT_ORDER.slice(0,slots(s)).includes(i)||id!==-1&&(!valid(id,modules.length)||!has(s.parts,id)))return false;
 const a=s.plans[s.plan],idx=a.indexOf(id);
 if(id!==-1&&idx!==-1)a[idx]=a[i];
 a[i]=id;
 return true;
}
function preset(s,mode=0){
 if(s.ever<3||!valid(mode,3))return false;
 const order=[
  [0,1,2,3,4,5,9,10,8,6,7,11],
  [1,4,6,10,2,8,5,0,7,9,11,3],
  [0,3,6,9,2,8,5,1,7,10,11,4]
 ][mode].filter(id=>has(s.parts,id));
 const a=s.plans[s.plan];a.fill(-1);
 for(let i=0;i<slots(s);i++)a[SLOT_ORDER[i]]=order[i]??-1;
 return true;
}
function strong(s){
 if(s.ever<11)return false;
 s.strong[s.plan]=!s.strong[s.plan];return true;
}
const quiet=fill(9);
const studied=s=>s.trial===3?quiet:s.lessons;
function eligible(s,id){
 return valid(id,9)&&s.turn>=1&&s.lessons[id]<lessons[id].cap&&(!((id%3))||s.lessons[id-1]>=2);
}
function learn(s,id){
 if(!eligible(s,id)||s.ash<lessons[id].cost)return false;
 s.lessons[id]++;s.ash-=lessons[id].cost;
 if(id===2)s.streak=Math.min(19,s.streak);
 return true;
}
function respec(s){
 if(!sum(s.lessons))return false;
 s.lessons.fill(0);s.ash=s.made;return true;
}
const shopPrice=(id,n)=>Math.ceil(shops[id].cost*Math.pow(shops[id].rise,n));
function hire(s,id){
 if(!valid(id,shops.length)||s.ever<shops[id].gate||s.shops[id]>=shops[id].cap)return false;
 const price=shopPrice(id,s.shops[id]);
 if(s.stars<price)return false;
 s.stars-=price;s.shops[id]++;return true;
}
const burstNeed=s=>studied(s)[2]?20:50;
const burstLength=s=>12+s.shops[7]*2;
const burstFactor=s=>(2+s.shops[7]*.25)*(studied(s)[2]?1.8:1);
const meter=s=>s.streak/burstNeed(s);
const milestones=n=>Math.min(8,Math.floor(n/10))+Math.floor(Math.max(0,n-80)/25);
const nextMilestone=n=>n<80?(Math.floor(n/10)+1)*10:80+(Math.floor((n-80)/25)+1)*25;
const group=(n,l)=>Math.pow(1.85,milestones(n))*(l[5]&&n>=10?2:1);
const voyage=s=>Math.pow(2,Math.min(s.turn,5))*Math.pow(1.25,Math.min(Math.max(0,s.turn-5),100))*(1+.0125*s.made);
function rates(s){
 const p=s.shops,l=studied(s),b=board(s);
 const a=(s.surge>0?3:1)*Math.pow(1.4,p[9])*voyage(s)*(1+l[8]*b.n*.14)*(s.trial===3?12:1);
 const route=s.route;
 const tapFactor=s.trial===2?0:a*b.mult[0]*(1+p[0]*.35)*(1+l[0]*.45)*(s.burst>0?burstFactor(s):1)*([2.4,.8,1.25][route]||1);
 const clockFactor=s.trial===1?0:a*b.mult[1]*(1+p[1]*.25)*(1+l[3]*.35)*(1+.4*p[11])*([.8,2,1.25][route]||1);
 const starFactor=b.mult[2]*(1+p[5]*.25)*(1+l[6]*.35)*(route===2?2:1);
 const tapBase=evolutions[s.tier].power*Math.pow(1.18,s.level);
 const tap=upper(tapBase*tapFactor);
 const byClock=s.clocks.map((n,i)=>upper(n*clocks[i].power*group(n,l)*clockFactor));
 const passive=upper(sum(byClock)),pens=s.prefs.pen?p[2]+l[1]:0;
 const income=upper(passive+tap*pens);
 const drift=s.ever>=2?(.027+s.open*.004)*starFactor:0;
 return {tapFactor,clockFactor,starFactor,tapBase,tap,byClock,passive,pens,income,drift,b};
}
function tap(s,r=rates(s)){
 if(s.trial===2)return 0;
 s.clicks++;
 earn(s,r.tap);
 if(s.ever>=2)star(s,.014*r.starFactor);
 if(!s.burst&&++s.streak>=burstNeed(s)){
  s.streak=0;s.burst=burstLength(s);s.resonances++;
 }
 return r.tap;
}
function quotePrice(first,f,cap,budget,request){
 if(cap<1)return {n:0,cost:0,first:0,ok:false,full:true};
 const val=n=>upper(first*Math.expm1(Math.log(f)*n)/(f-1));
 let n;
 if(request==='max'){
  n=clamp(Math.floor(Math.log1p(budget/first*(f-1))/Math.log(f)+1e-12),1,cap);
  if(n>1&&val(n)>budget*(1+1e-13))n--;
 }else n=clamp(Number.isSafeInteger(request)?request:1,1,cap);
 const cost=val(n);
 return {n,cost,first,ok:budget>=cost*(1-1e-13),full:false};
}
const discount=s=>1-.05*s.shops[8];
function quoteClock(s,id,amount=1,budget=s.now){
 const n=s.clocks[id];
 const price=clocks[id].price*Math.pow(GEOM,n)*discount(s)*(1-.06*studied(s)[4]);
 const q=quotePrice(price,GEOM,MAX_Q-n,Math.min(budget,s.now),amount);
 if(s.open<=id)q.ok=false;
 return q;
}
function buy(s,id,amount=1,budget=s.now){
 if(!valid(id,clocks.length))return 0;
 const q=quoteClock(s,id,amount,budget);
 if(!q.ok)return 0;
 s.now=upper(s.now-q.cost);s.clocks[id]+=q.n;s.buys+=q.n;
 return q.n;
}
function quoteTap(s,amount=1,budget=s.now){
 const e=evolutions[s.tier];
 return quotePrice(e.price*Math.pow(1.39,s.level)*discount(s),1.39,e.cap-s.level,Math.min(budget,s.now),amount);
}
function train(s,amount=1,budget=s.now){
 const q=quoteTap(s,amount,budget);
 if(!q.ok)return 0;
 s.now=upper(s.now-q.cost);
 s.level+=q.n;s.levels+=q.n;return q.n;
}
function canEvolve(s){
 const e=evolutions[s.tier];
 return s.tier<evolutions.length-1&&s.level>=e.cap&&s.total>=e.target;
}
function evolve(s){
 if(!canEvolve(s))return false;
 // No global prestige multiplier, timer operation, wallet adjustment or purchase occurs here.
 s.tier++;s.level=0;return true;
}
function autoTrade(s){
 if(s.shops[10]&&s.prefs.tank&&s.stars>=165&&!s.surge)boost(s);
 const wantClocks=s.shops[3]&&s.prefs.clocks&&s.trial!==1;
 const wantLevels=s.shops[4]&&s.prefs.click;
 if(!wantClocks&&!wantLevels)return;
 // Acquire each new clock before distributing surplus. Reserve cash for the next tier.
 if(wantClocks&&!s.clocks[s.open-1])buy(s,s.open-1);
 if(wantLevels&&(s.trial!==2||s.turn===4)){
  for(let k=0;k<9;k++){
   const cap=(s.clocks[s.open-1]||!wantClocks) ? .56 : .3;
   train(s,'max',s.now*cap);
   if(!evolve(s))break;
  }
 }
 if(wantClocks)for(let i=s.open-1;i>=0;i--){
  const f=i===s.open-1?.42:i===s.open-2?.13:.03;
  buy(s,i,'max',s.now*f);
 }
}
function spot(s,r=rates(s)){
 // The two desks move in opposite directions, quoted from the same 8-minute tide.
 const idx=Math.floor((s.age+EPS)/60);
 const tide=[1,1.28,1.6,1.18,.92,.76,.65,.86];
 const x=tide[idx%8];
 const y=tide[(idx+4)%8];
 const spread=studied(s)[7];
 const cost=Math.max(6,.035*clocks[s.open-1].gate);
 return {
  idx:idx%8,tide,sand:Math.ceil(13*x),cost,ask:26,
  payout:(r.income+r.tap*2)*42*y*(1+.25*spread),
  cd:75-15*spread,sec:Math.ceil(60-(s.age%60)),seconds:42*y*(1+.25*spread),
 };
}
function trade(s,buyTime){
 if(s.ever<2||s.exchange>0)return 0;
 const m=spot(s);
 if(buyTime){
  if(s.stars<m.ask)return 0;
  s.stars-=m.ask;earn(s,m.payout);
 }else{
  if(s.now<m.cost)return 0;
  s.now=upper(s.now-m.cost);star(s,m.sand);
 }
 s.exchange=m.cd;s.exchanges++;
 return buyTime?m.payout:m.sand;
}
function boost(s){
 if(s.ever<4||s.surge>0||s.stars<65)return false;
 s.stars-=65;s.surge=120;return true;
}
function meteorValue(s,r=rates(s),half=false){
 const n=half?.5:1;
 return {sand:n*r.starFactor*(4+Math.floor(s.open/3)),time:n*(r.income+2*r.tap)*8};
}
function collect(s,half=false){
 if(!s.signal)return false;
 const v=meteorValue(s,rates(s),half);
 if(!half)s.meteors++;else s.swept++;
 star(s,v.sand);earn(s,v.time);s.signal=0;
 return v;
}
function poolValue(s,r=rates(s)){
 const n=s.trial===3?0:Math.floor(s.pool);
 return {n,time:n*(6*r.income+12*r.tap),sand:n*2*r.starFactor};
}
function harvest(s){
 const d=poolValue(s);if(!d.n)return false;
 s.pool=Math.max(0,s.pool-d.n);s.fragments+=d.n;earn(s,d.time);star(s,d.sand);
 return d;
}
function advance(s,dt,offline=false){
 if(!(dt>0)||!Number.isFinite(dt))return;
 let left=Math.min(OFFLINE,dt);
 s.slow+=offline?left:0;
 // Split at every discontinuity. Sleeping and visible sessions run the same automation.
 while(left>EPS){
  const t=Math.min(left,s.auto,s.event,s.burst||Infinity,s.signal||Infinity,s.surge||Infinity);
  if(t>0){
   const r=rates(s);
   const next=clocks[s.open]?.gate??Infinity;
   const step=Math.min(t,(next-s.total)/(r.income||Number.MIN_VALUE));
   const h=step>EPS?step:Math.min(t,EPS);
   earn(s,r.income*h);star(s,r.drift*h);
   s.pool=Math.min(6,s.pool+r.b.fillRate*h);
   left-=h;s.age+=h;s.elapsed+=h;
   s.auto-=h;s.event-=h;
   s.burst=Math.max(0,s.burst-h);s.surge=Math.max(0,s.surge-h);
   s.exchange=Math.max(0,s.exchange-h);
   if(s.burst<EPS)s.burst=0;
   if(s.exchange<EPS)s.exchange=0;
   if(s.surge<EPS)s.surge=0;
   if(s.signal){
    s.signal-=h;
    if(s.signal<EPS){
     if(s.shops[6]){s.signal=1;collect(s,true)}
     s.signal=0;
    }
   }
  }
  if(s.auto<EPS){s.auto=5;autoTrade(s)}
  if(s.event<EPS){
   s.signal=14;s.orbit++;
   s.event=[36,43,33,38,47,34][s.orbit%6];
  }
 }
}
function idle(s,seconds){
 const old={total:s.total,stars:s.stars,buys:s.buys,tier:s.tier,level:s.levels,swept:s.swept,open:s.open};
 seconds=Math.max(0,seconds);
 const dt=Math.min(OFFLINE,seconds);
 advance(s,dt,true);
 return {dt,left:Math.max(0,seconds-dt),time:s.total-old.total,sand:s.stars-old.stars,
   bought:s.buys-old.buys,level:s.levels-old.level,tier:s.tier-old.tier,swept:s.swept-old.swept,open:s.open-old.open};
}
function tune(s,str){
 const v=String(str).trim().toUpperCase().replace(/[ .·/：:,，-]/g,'');
 const i=frequencies.findIndex(f=>f[0]===v);
 if(i<0)return null;
 const first=!has(s.found,i);
 if(first){
  s.found|=1<<i;star(s,12);
 }
 return {i,first};
}
function depart(s){
 return s.total>=goal(s)&&(s.turn!==4||s.tier===8&&nonzero(s.clocks)===16);
}
function prestige(s){
 if(!depart(s))return 0;
 const extra=Math.min(24,Math.floor(Math.log10(s.total/goal(s))*2));
 return (([8,10,12,14,20][s.turn]||18)+extra)*(s.trial===0?1:2);
}
function endingAllowed(s,k){
 return valid(k,3)&&s.turn>=4&&(k!==2||s.found===31);
}
function sail(s,route,trial=0,ending=-1){
 if(!depart(s)||!valid(route,3)||!valid(trial,4)||(s.turn<4&&(trial!==0||ending!==-1))||
    (s.turn>=4&&!endingAllowed(s,ending)))return false;
 const win=prestige(s);
 s.logs.unshift([s.turn,s.elapsed,s.total,win,s.route,s.trial,ending]);
 if(s.logs.length>12)s.logs.pop();
 if(ending>=0)s.ends|=1<<ending;
 s.storyRead|=1<<story(s);
 if(s.trial)s.seals|=1<<s.trial;
 s.ash+=win;s.made+=win;s.turn++;s.route=route;s.trial=trial;
 s.routes|=1<<route;
 s.now=0;s.total=0;s.elapsed=0;s.tier=0;s.level=0;s.open=1;
 s.surge=0;s.exchange=0;s.burst=0;s.streak=0;s.signal=0;s.event=16;s.auto=5;
 s.clocks.fill(0);s.clocks[0]=1;
 return true;
}
const countBits=x=>x.toString(2).replaceAll('0','').length;
const awards=[];
function add(cat,icon,name,desc,n,progress,reward){
 const id=awards.length;
 awards.push({id,cat,icon,name,desc,n,progress,reward});
}
{
 const taps=[
  ['指尖微光',1,2],['海鸥惊起',100,5],['不眠的钟楼',1000,15],['手里握着一万秒',10000,30],
 ];
 for(const [name,n,v] of taps)add(0,'tap',name,'手动织时 '+n+' 次',n,s=>s.clicks,v);
 for(const [name,n,v] of [['奏出和弦',1,4],['潮歌',20,12],['交响航线',100,24]])
  add(0,'coil',name,'触发 '+n+' 次共鸣',n,s=>s.resonances,v);
 for(const [name,n] of [['分钟匠人',1],['岁月的缝隙',4],['来自宇宙的回信',8]])
  add(0,'spark',name,'抵达第 '+n+' 次点击进化',n,s=>s.tier,n*5);
 add(0,'sun','时间的另一面','一轮内累计升级点击 100 级',100,s=>sum(evolutions.slice(0,s.tier).map(e=>e.cap))+s.level,20);
 for(const [id,name] of [[1,'一瓢水'],[4,'二十四小时'],[7,'守夜的人'],[10,'一捧蓝火'],[13,'时空深渊'],[15,'破晓']]){
  const c=clocks[id];
  add(1,c.icon,name,'解锁'+c.name,1,s=>+(s.ever>id),[3,6,10,15,25,35][[1,4,7,10,13,15].indexOf(id)]);
 }
 for(const [n,name,v] of [[10,'第一个十年',5],[80,'整齐划一',10],[200,'怀表收藏家',24]]){
  add(1,'watch',name,'拥有 '+n+' 台同款计时器',n,s=>Math.max(...s.clocks),v);
 }
 add(1,'bell','合奏','同时运行全部 16 款计时器',16,s=>nonzero(s.clocks),35);
 add(1,'gear','滴答长廊','累计买入 1,000 台计时器',1000,s=>s.buys,15);
 add(1,'gear','铸钟大师','累计买入 10,000 台计时器',10000,s=>s.buys,45);
 for(const [n,name,v]of [[1,'追星者',3],[12,'海上拾遗',9],[100,'一条流星雨',22]])
  add(2,'star',name,'亲手接住 '+n+' 颗流星',n,s=>s.meteors,v);
 for(const [n,name,v]of [[1,'小小商贩',3],[10,'水手的生意',12],[50,'商会会长',20]])
  add(2,'shop',name,'在外汇窗口交易 '+n+' 次',n,s=>s.exchanges,v);
 add(2,'feather','让时间自己走','雇用羽笔代班、轮机长与引潮员',3,s=>nonzero(s.shops.slice(2,5)),14);
 add(2,'net','满载而归','累计收取 1 万星砂',10000,s=>s.starlife,30);
 add(2,'bird','趁我睡着','关窗或切到后台累计 1 小时',3600,s=>s.slow,10);
 add(2,'sand','百货齐全','将星市前十项强化全部升满',sum(shops.slice(0,10).map(x=>x.cap)),s=>sum(s.shops.slice(0,10)),65);
 for(const [n,name,v]of [[3,'从零编织',5],[9,'满天星图',25]])
  add(3,'grid',name,'同时激活 '+n+' 个编织格',n,s=>board(s).n,v);
 add(3,'cycle','回声回路','循环同时触发两枚基础块',1,s=>{
  const b=board(s),i=b.ids.indexOf(8);
  return +(i>=0&&i%3===2&&b.ids.slice(i-2,i).every(x=>x>=0&&modules[x].kind!==3));
 },20);
 add(3,'prism','燧石与镜','切入聚焦态并激活至少 3 格',3,s=>s.strong[s.plan]?board(s).n:0,15);
 add(3,'gravity','万有引力','解锁全部 12 枚模块',12,s=>countBits(s.parts),30);
 add(3,'lamp','师承三家','学会每个学派的最终专精',3,s=>s.lessons[2]+s.lessons[5]+s.lessons[8],40);
 add(3,'sand','凝住一瞬','收割一枚时间碎片',1,s=>s.fragments,5);
 add(3,'prism','星光满仓','累计收割 36 枚时间碎片',36,s=>s.fragments,22);
 add(3,'grid','天衣无缝','全部十二条格边都连接异色基础模块',12,s=>board(s).links,66);
 for(let i=0;i<5;i++)add(4,'ark',A.epochs[i].title,'完成第 '+(i+1)+' 次远航',i+1,s=>s.turn,10+i*6);
 add(4,'helm','三种船票','三条航路都选择过一次',3,s=>countBits(s.routes),30);
 add(4,'gate','异海来客','收录三段不同的结局',3,s=>countBits(s.ends),75);
 add(4,'wave','誓约见证人','分别完成三种誓约航行',3,s=>countBits(s.seals),90);
 add(4,'orbit','十度回航','累计完成 10 次远航',10,s=>s.turn,90);
 add(4,'twilight','群岛不眠','累计完成 25 次远航',25,s=>s.turn,180);
 add(5,'radio','沙哑的问候','收听一段来自旧港的广播',1,s=>countBits(s.found),5);
 add(5,'radio','欢迎回来','找回全部五个隐藏频率',5,s=>countBits(s.found),25);
 add(5,'rewind','老树下的回声','听过全部广播后选择回信，点亮隐藏结局',1,s=>+has(s.ends,2),50);
}
function check(s){
 const earned=[];
 for(const a of awards){
  if(!s.awards.includes(a.id)&&a.progress(s)>=a.n){
   earned.push(a);s.awards.push(a.id);star(s,a.reward);
  }
 }
 return earned;
}
// Rebuild each field into a trusted schema. Imported text never becomes markup.
function decode(data){
 const d=fresh();
 const assert=ok=>{if(!ok)throw Error('存档损坏，校验未通过')};
 const num=(n,max=LIMIT,min=0)=>{assert(Number.isFinite(n)&&n>=min&&n<=max);return n};
 const int=(n,max=Number.MAX_SAFE_INTEGER,min=0)=>{assert(Number.isSafeInteger(n));return num(n,max,min)};
 const bool=x=>{assert(typeof x==='boolean');return x};
 const arr=(a,n,f)=>{assert(Array.isArray(a)&&a.length===n);return a.map((x,i)=>f(x,i))};
 assert(data&&typeof data==='object'&&!Array.isArray(data));
 for(const key of ['now','total','life','best','stars','starlife','age','elapsed','slow'])d[key]=num(data[key]);
 for(const key of ['ash','made','turn','clicks','buys','levels','resonances','exchanges','meteors','swept','orbit'])d[key]=int(data[key]);
 d.fragments=int(data.fragments??0);d.pool=num(data.pool??0,6);
 for(const [k,n] of Object.entries({tier:8,open:16,ever:16,trial:3,streak:49,plan:2,parts:4095,found:31,ends:7,seals:14,routes:7,storyRead:63}))d[k]=int(data[k],n);
 d.route=int(data.route,2,-1);d.level=int(data.level,evolutions[d.tier].cap);
 for(const [k,n] of Object.entries({burst:24,surge:120,exchange:75,signal:14,event:50,auto:5}))d[k]=num(data[k],n);
 d.clocks=arr(data.clocks,16,n=>int(n,MAX_Q));
 d.shops=arr(data.shops,shops.length,(n,i)=>int(n,shops[i].cap));
 d.lessons=arr(data.lessons,9,(n,i)=>int(n,lessons[i].cap));
 d.strong=arr(data.strong,3,x=>bool(x));
 d.plans=arr(data.plans,3,plan=>{
  const out=arr(plan,9,n=>int(n,11,-1));
  const nz=out.filter(x=>x!==-1);
  assert(nz.every(i=>has(d.parts,i))&&new Set(nz).size===nz.length);
  return out;
 });
 assert(Array.isArray(data.awards)&&data.awards.length<=awards.length);
 d.awards=data.awards.map(n=>int(n,awards.length-1));
 assert(new Set(d.awards).size===d.awards.length);
 d.logs=arr(data.logs,Math.min(12,d.turn),(row,i)=>{
  assert(Array.isArray(row)&&row.length===7&&row[0]===d.turn-1-i);
  return [int(row[0]),num(row[1]),num(row[2]),int(row[3],128),int(row[4],2,-1),int(row[5],3),int(row[6],2,-1)];
 });
 assert(data.prefs&&typeof data.prefs==='object');
 for(const k of Object.keys(d.prefs))d.prefs[k]=k==='volume'?int(data.prefs[k],100):bool(data.prefs[k]);
 assert(d.now<=d.total&&d.total<=d.best&&d.best<=d.life*(1+1e-10)&&d.stars<=d.starlife*(1+1e-10));
 assert(d.open===grade(d.total)&&d.ever===grade(d.best)&&d.event>0&&d.auto>0&&d.age+1e-5>=d.elapsed);
 assert(d.clocks[0]>0&&d.clocks.slice(d.open).every(n=>!n)&&evolutions[d.tier].ref<d.open);
 assert((d.turn===0)===(d.route===-1)&&(d.turn>=5||d.trial===0));
 assert(d.ash+sum(d.lessons.map((n,i)=>n*lessons[i].cost))===d.made&&d.made<=128*d.turn);
 assert(d.parts%8===7&&(!d.strong.some(Boolean)||d.ever>=11));
 return d;
}
const Engine={fresh,sum,clamp,has,nonzero,grade,earn,star,goal,story,slots,neighbors,board,part,place,preset,strong,studied,eligible,learn,respec,
 shopPrice,hire,burstNeed,burstLength,burstFactor,meter,milestones,nextMilestone,group,voyage,rates,tap,quoteClock,buy,quoteTap,train,canEvolve,evolve,
 autoTrade,spot,trade,boost,meteorValue,collect,poolValue,harvest,advance,idle,tune,depart,prestige,endingAllowed,sail,countBits,awards,check,decode,OFFLINE,LIMIT,MAX_Q};
G.Engine=Engine;
if(typeof module!=='undefined')module.exports=Engine;
})(globalThis);
