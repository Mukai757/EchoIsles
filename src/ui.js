(function(G){
'use strict';
const A=G.Atlas,E=G.Engine,{icon,logo,art}=G.V;
const $=id=>document.getElementById(id);
const roman=['〇','Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ'];
const cn=['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六'];
const numberFormat=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const commas=x=>numberFormat.format(Math.floor(x));
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const val=(x,k=2)=>Number(x.toFixed(k)).toString();
const dec=(x,digits=3)=>{
 if(x===0)return '0';
 if(Math.abs(x)>1e15||Math.abs(x)<.0001)return x.toExponential(2).replace('+','');
 const k=x<1?Math.min(4,digits):Math.max(0,digits-Math.ceil(Math.log10(Math.abs(x))));
 return val(x,k);
};
const short=x=>x<1e6?commas(x):x<1e8?dec(x/1e4)+'万':x<1e12?dec(x/1e8)+'亿':x.toExponential(2).replace('+','');
const format={sci:false};
const units=[[1,'秒'],[60,'分'],[3600,'小时'],[A.DAY,'天'],[A.YEAR,'年'],[1e4*A.YEAR,'万年'],[1e8*A.YEAR,'亿年'],
 [A.AEON,'宇龄'],[1e4*A.AEON,'万宇龄'],[1e8*A.AEON,'亿宇龄'],[1e12*A.AEON,'兆宇龄']];
function parts(x,main=false){
 if((format.sci&&x>=60)||x>=1e16*A.AEON)return [x.toExponential(main?4:2).replace('+',''),'秒'];
 let i=0;
 while(i<units.length-1&&x>=units[i+1][0])i++;
 const scale=units[i][0],n=x/scale;
 let dp=main?Math.max(1,3-Math.floor(Math.log10(n||1))):n<1?3:n<10?2:n<100?1:0;
 if(main&&i===0)dp=2;
 const digits=Math.min(4,dp);
 const ratio=units[i+1]?.[0]/scale;
 const amount=ratio&&n<ratio&&Number(n.toFixed(digits))>=ratio?Math.floor(n*10**digits)/10**digits:n;
 const str=main?amount.toFixed(digits):val(amount,digits);
 return [str,units[i][1]];
}
const fmt=(x,main=false)=>parts(x,main).join(' ');
const gate=(id)=>id===4&&!format.sci?'24 小时':fmt(A.clocks[id].gate);
const raw=x=>x<1e14?x.toLocaleString('en-US',{maximumFractionDigits:3})+' 秒':x.toExponential(6)+' 秒';
const pct=x=>x>=1?'100%':x>0&&x<.001?'<0.1%':val(Math.floor(x*1000)/10,1)+'%';
function duration(t){
 if(!Number.isFinite(t))return '—';
 const v=Math.max(0,Math.ceil(t)),h=Math.floor(v/3600),m=Math.floor(v/60)%60,s=v%60;
 return (h?h+' 时 ':'')+(m?m+' 分 ':'')+(!h&&(s||!m)?s+' 秒':'');
}
const remain=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
const btn=(act,txt,cls='',tip='',ok=true,more='')=>'<button type="button" class="'+cls+(ok?'':' off')+'" data-do="'+act+'"'+
 (tip?' title="'+escape(tip)+'" aria-label="'+escape(tip)+'"':'')+(ok?'':' aria-disabled="true"')+more+'>'+txt+'</button>';
const tag=(text,cls='')=>'<span class="tag '+cls+'">'+text+'</span>';
const star=(n,sz=15)=>icon('sand',sz,'gold')+short(n);
const ash=(n,sz=15)=>icon('twilight',sz,'coral')+short(n);
const track=(f,cls='')=>'<div class="track '+cls+'" aria-hidden="true"><i style="width:'+val(E.clamp(f)*100,2)+'%"></i></div>';
const rule=()=>'<div class="rule"><i></i></div>';
const heading=(name,label,side='')=>'<div class="heading"><h3>'+icon(name,19)+label+'</h3>'+side+'</div>';
function tab(act,label,selected,tip='',cls=''){
 return btn(act,label,'choice '+(selected?'chosen ':'')+cls,tip,true,' aria-pressed="'+selected+'"');
}
function toggle(s,key,name,tip=''){
 const active=s.prefs[key];
 return btn('toggle:'+key,'<span>'+name+'</span><i></i>','toggle'+(active?' on':''),tip||name+(active?'已开启':'已关闭'),true,' role="switch" aria-checked="'+active+'"');
}
function sync(old,next){
 if(old.nodeType!==next.nodeType||old.nodeName!==next.nodeName){
  old.replaceWith(next.cloneNode(true));return;
 }
 if(old.nodeType===3){if(old.nodeValue!==next.nodeValue)old.nodeValue=next.nodeValue;return}
 if(old.nodeType!==1)return;
 // Keep focused controls and internal scroll positions stable as the economy updates.
 for(const attr of Array.from(old.attributes))if(!next.hasAttribute(attr.name))old.removeAttribute(attr.name);
 for(const attr of next.attributes)if(old.getAttribute(attr.name)!==attr.value)old.setAttribute(attr.name,attr.value);
 if(old.tagName.toLowerCase()==='svg'&&old.innerHTML===next.innerHTML)return;
 const a=old.childNodes,b=next.childNodes;
 for(let i=0;i<b.length;i++){
  if(i>=a.length)old.append(b[i].cloneNode(true));
  else sync(a[i],b[i]);
 }
 while(a.length>b.length)old.lastChild.remove();
}
const cache=new WeakMap();
function patch(node,body,reset=false){
 const el=typeof node==='string'?$(node):node;if(!el)return;
 if(!reset&&cache.get(el)===body)return;
 cache.set(el,body);
 if(reset||!el.firstChild){el.innerHTML=body;return}
 const tpl=document.createElement('template');tpl.innerHTML=body;
 const a=el.childNodes,b=tpl.content.childNodes;
 for(let i=0;i<b.length;i++){
  if(i>=a.length)el.append(b[i].cloneNode(true));else sync(a[i],b[i]);
 }
 while(a.length>b.length)el.lastChild.remove();
}
const defaults=()=>({panel:0,batch:1,market:0,slot:3,craft:0,school:0,popup:'',journal:0,page:0,kind:0,
 selected:0,viewEnd:0,route:0,trial:0,ending:0,signal:null,confirm:'',amount:0,old:null,deposit:null,backup:null});
function header(s,r,ui){
 patch('brand',logo(49)+'<h1>时空编织者</h1><i></i><span>回声群岛</span>');
 patch('bank',
  btn('panel:1',icon('sand',21,'gold')+'<span>星砂</span><strong>'+short(s.stars)+'</strong>','coin',
    '星砂 '+val(s.stars)+'，每秒 +'+dec(r.drift,4)+'。前往星市')+
  btn('panel:3',icon('twilight',21,'coral')+'<span>余晖</span><strong>'+short(s.ash)+'</strong>','coin',
    '余晖 '+s.ash+'，通过远航获得。前往学派'));
 patch('tools',
  btn('journal',icon('journal',20)+'<span>航海志</span>','navbtn'+(E.has(s.storyRead,E.story(s))?'':' mark'),'航海志、钟表图鉴、旧港电台及航程记录')+
  btn('popup:awards',icon('award',20)+'<span>成就</span>','navbtn','成就 '+s.awards.length+' / '+E.awards.length)+
  '<i></i>'+btn('popup:help',icon('help',20),'iconbtn','玩法与快捷键')+
  btn('sound',icon((s.prefs.fx||s.prefs.music)&&s.prefs.volume?'sound':'mute',21),'iconbtn','切换声音')+
  btn('popup:settings',icon('settings',20),'iconbtn','设置与存档'));
 const ep=A.epochs[E.story(s)];
 patch('chapter',btn('journal',icon('flag',16)+'<span><span class="chapter-index">'+(s.turn<5?'第'+cn[s.turn]+'章':'第 '+(s.turn+1)+' 航')+'<i></i></span>'+ep.name+'</span>','chapter-badge','阅读当前航海志'));
 const [value,unit]=parts(s.now,true);
 patch('wealth','<div class="wallet-caption"><i></i>可用时间<i></i></div><div class="balance'+(value.length+unit.length>=9?' wide':'')+'" title="CurrentTime · '+raw(s.now)+'">'+value+'<span>'+unit+'</span></div>'+
  '<div class="persec">'+icon('watch',16)+'<span>每秒 +'+fmt(r.income)+'</span></div>');
 patch('bonus',
  (s.surge?tag(icon('kiln',15)+'全速 ×3 · '+Math.ceil(s.surge)+'s','pulse'):'')+
  (s.trial?tag(icon('flag',15)+A.trials[s.trial].name,'trial'):'')+
  (s.burst?tag(icon('spark',16)+'共鸣 ×'+val(E.burstFactor(s))+' · '+Math.ceil(s.burst)+'s','flare'):''));
 patch('guide',
  '<div class="guide-label">'+icon(s.trial===2?'lunar':'tap',18)+
   (s.trial===2?'静默誓约 · 仅计时器工作':(s.clicks<15?'点击或长按钟面':'每次织时')+' <b>+'+fmt(r.tap)+'</b>')+'</div>');
 patch('shooting',s.signal?btn('collect','<i></i>'+icon('star',27)+'<span>拾星 · '+Math.ceil(s.signal)+'s</span>','meteor m'+(s.orbit%2),
   '点击收取流星，获得 '+fmt(E.meteorValue(s,r).time)+' 与 '+val(E.meteorValue(s,r).sand)+' 星砂'):'');
 const pool=E.poolValue(s,r);
 patch('basin',pool.n?btn('harvest',icon('prism',17)+'<span>碎片</span> ×'+pool.n,'basin-btn'+(pool.n===6?' full':''),
    '收割时间碎片，获得 '+fmt(pool.time)+' 与 '+val(pool.sand)+' 星砂'):'');
 $('dial').setAttribute('aria-label',s.trial===2?'静默誓约中，手动织时暂停':'点击或长按编织时间，每次 +'+fmt(r.tap)+'，可按空格');
}
function upgrade(s,r,ui){
 const e=A.evolutions[s.tier],next=A.evolutions[s.tier+1],q=E.quoteTap(s),max=E.quoteTap(s,'max');
 const ready=E.canEvolve(s),full=q.full,h=E.burstNeed(s);
 const nodes=A.evolutions.slice(1).map((v,i)=>
  '<i class="'+(i<s.tier?'past':i===s.tier?'soon':'')+'" title="第 '+(i+1)+' 次进化 · '+v.name+' · 基础 '+fmt(v.power)+'"></i>').join('');
 const evolveBtn=next?btn('evolve',icon('spark',15)+'进化至'+next.name,'compact '+(ready?'hot':'outline'),
    '等级达到 '+e.cap+' 且本轮累计 '+fmt(e.target)+'，进化后基础点击 '+fmt(next.power)+'，等级归零。计时器不变',ready):
    tag(icon('star',15)+'最终形态','bright');
 const detail=next?'需 '+e.cap+' 级，累计 '+fmt(e.target):'进化已全部完成';
 const action=full?btn('evolve',next?icon(ready?'spark':'lock',17)+(ready?'立即进化':'等待进化'):'本阶已满','primary '+(ready?'hot':''),detail,ready):
  btn('train:1','<span>升级 +1</span><strong>'+fmt(q.cost)+'</strong>','primary','花 '+fmt(q.cost)+' 升级，单次织时提高 18%',q.ok);
 patch('forge',
  '<div class="forge-top"><h2>'+icon('tap',21)+'点击升级</h2><div class="evo-rail"><span>进化 '+s.tier+'/8</span><div class="steps">'+nodes+'</div></div>'+evolveBtn+'</div>'+
  '<div class="forge-main"><div class="forge-info"><div><strong>'+e.name+'</strong><span>Lv. '+s.level+' / '+e.cap+'</span></div>'+
  '<div class="hint">'+(full?detail:'每次 <em>+'+fmt(r.tap)+'</em>'+(!full?' '+icon('right',13)+' <em>+'+fmt(r.tap*1.18)+'</em>':''))+'</div></div>'+
  '<div class="buy-actions">'+action+(full?'':btn('train:max','<b>最大</b><span>+'+(max.ok?max.n:0)+' 级</span>','maxbtn','连续升级至可负担的最高等级，需 '+fmt(max.cost),max.ok))+'</div></div>'+
  '<div class="resonance '+(s.burst?'fire':'')+'" title="手动织时 '+h+' 次触发共鸣，'+E.burstLength(s)+' 秒内点击收益 ×'+val(E.burstFactor(s))+'">'+
   icon('coil',15)+'<span>共鸣</span>'+track(s.burst?s.burst/E.burstLength(s):E.meter(s),'small')+
   '<b>'+(s.burst?Math.ceil(s.burst)+' 秒':s.streak+' / '+h)+'</b>'+
   (next?'<span class="evo-tip">进化条件 · '+detail+'</span>':'')+'</div>');
}
function nextTask(s,r){
 if(E.depart(s))return ['gate','航道已点亮','前往远航，收获 '+E.prestige(s)+' 余晖','panel:3'];
 if(s.trial!==2&&s.clicks<1)return ['tap','敲响星钟','长按钟面或空格，织回停住的时间','popup:help'];
 if(!s.levels&&s.trial!==2)return ['spark','为潮针上弦','升级点击，每级增加 18% 织时收益','train:1'];
 if(!s.buys&&s.trial!==1)return ['watch','第一次置办','添置一枚黄铜怀表，离线时也有收益','focus:0'];
 if(E.canEvolve(s))return ['spark','点击已可进化','基础织时跃升至 '+fmt(A.evolutions[s.tier+1].power)+'，点击等级归零','evolve'];
 if(s.turn&&s.ash>=1&&A.lessons.some(v=>E.eligible(s,v.id)&&s.ash>=v.cost))return ['twilight','学习学派专长','有 '+s.ash+' 余晖可用，专长随航次保留','panel:3'];
 if(s.ever>=3&&r.b.n===0&&s.trial!==3)return ['grid','编织第一张星图','在编织盘选「均衡」，三枚起始模块免费','panel:2'];
 if(s.ever>=2&&!s.exchanges)return ['shop','星市开张','在外汇窗口卖出时间，换取永久强化','panel:1'];
 for(const i of [2,3,4]){
  const item=A.shops[i];
  if(s.ever>=item.gate&&!s.shops[i]&&s.stars>=item.cost)return [item.icon,'雇用'+item.name,item.text,'market:'+i];
 }
 if(s.turn===4&&s.total>=E.goal(s)){
  const n=s.clocks.findIndex(x=>!x);
  if(n!==-1)return ['bell','十六声合奏','还需购入'+A.clocks[n].name,'focus:'+n];
  if(s.tier<8)return ['spark','找回最后一枚指针','点击进化至宇龄，完成回声之旅','train:max'];
 }
 if(s.open>1&&s.clocks[s.open-1]===0&&s.trial!==1)return [A.clocks[s.open-1].icon,'新钟已解锁','前往购入'+A.clocks[s.open-1].name,'focus:'+(s.open-1)];
 if(s.ever>=5&&s.found===0)return ['radio','一段旧港电波','航海志里的电台收到一串陌生的数字','radio'];
 const next=A.clocks[s.open];
 if(next&&next.gate<E.goal(s))return ['flag','点亮'+next.name,'本轮再累计 '+fmt(next.gate-s.total)+' 即可解锁','focus:'+next.id];
 return ['ark','驶向'+A.epochs[E.story(s)].name,'距离远航还差 '+fmt(Math.max(0,E.goal(s)-s.total)),'panel:3'];
}
function mission(s,r){
 const [name,label,msg,act]=nextTask(s,r);
 patch('mission',btn(act,'<span class="seal">'+icon(name,24)+'</span><span class="msg"><strong>'+label+'</strong><span>'+msg+'</span></span>'+icon('right',18),'objective'));
}
function controls(s,ui){
 const labels=['计时器','星市','编织盘','远航'],icons=['watch','shop','grid','ark'];
 const hints=['购买计时器 · 1','外汇窗口与永久强化 · 2','模块布局与组合 · 3','航程、学派与新游戏+ · 4'];
 const locked=[false,s.ever<2,s.ever<3,false];
 patch('tabs',labels.map((n,i)=>tab('panel:'+i,icon(icons[i],21)+'<span>'+n+'</span>'+(locked[i]?icon('lock',12,'subtle'):''),
   ui.panel===i,hints[i],(i===3&&E.depart(s))?'mark':'')).join(''));
}
G.UI={A,E,$,escape,icon,logo,art,val,dec,short,format,fmt,gate,raw,pct,duration,remain,btn,tag,star,ash,track,rule,heading,tab,toggle,patch,defaults,header,upgrade,mission,controls,roman,cn};
})(globalThis);
