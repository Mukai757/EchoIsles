(function(G){
'use strict';
const {A,E,$,icon,art,val,dec,short,fmt,gate,raw,pct,duration,btn,tag,star,ash,track,heading,tab,toggle,patch,cn}=G.UI;
const stamp=G.V.stamp;
function clocks(s,r,u){
 const nxt=A.clocks[s.open],q=nxt?s.total/nxt.gate:s.total/E.goal(s);
 const pending=nxt?'下一台 · '+nxt.name:'航行目标';
 const x=nxt?gate(nxt.id):fmt(E.goal(s));
 const title=nxt?'本轮累计 '+x+' 解锁'+nxt.name:'本轮计时器已全部解锁';
 const section='<div class="clock-head">'+
  '<div class="total-line"><span>本轮累计</span><strong title="TotalTime · '+raw(s.total)+'">'+fmt(s.total)+'</strong>'+tag('已解锁 '+s.open+' / 16','soft')+'</div>'+
  btn(nxt?'focus:'+nxt.id:'panel:3',track(q)+'<div class="progress-detail"><span>'+pending+'</span><b>'+x+' · '+pct(q)+icon('right',13)+'</b></div>','unlock-line',title)+
  '<div class="command"><span>购买数量</span><div class="seg">'+[1,10,'max'].map(n=>tab('batch:'+n,n==='max'?'最大':'×'+n,u.batch===n)).join('')+'</div>'+
   (s.shops[3]?toggle(s,'clocks','自动购入'):btn('popup:help',icon('help',15)+' 规则','textbtn'))+'</div></div>';
 const cards=A.clocks.map((item,i)=>{
  const n=s.clocks[i],open=s.open>i,own=n>0,price=E.quoteClock(s,i,u.batch),next=E.nextMilestone(n);
  const image=btn('clock:'+i,art(i),'mount','查看'+item.name+'图鉴');
  const text=own?'整组 +'+fmt(r.byClock[i])+'/秒':'每台 +'+fmt(item.power*r.clockFactor)+'/秒';
  const info='<div class="clock-info"><div class="row-title"><h3>'+item.name+'</h3>'+
   (open?'<span>× '+n+'</span>':'')+'</div>'+
   '<span class="secondary">'+(open?text:'基础 +'+fmt(item.power)+'/秒')+'</span>'+
   (own?'<div class="milestone" title="组倍率 ×'+dec(E.group(n,E.studied(s)))+'，达到 '+next+' 台后提高">'+
    track(n<80?n%10/10:(n-80)%25/25,'tiny')+'<span>'+n+' / '+next+'</span></div>':'')+'</div>';
  const quote=price.full?'本组满额':'购入 ×'+price.n;
  const nextAct=open?btn('buy:'+i,'<span>'+quote+'</span>'+(price.full?'':'<b>'+fmt(price.cost)+'</b>'),'purchase',
    (price.ok?'购入 ':'需要 ')+price.n+' 台'+item.name+'，总价 '+fmt(price.cost),price.ok):
    '<div class="locked-price"><span>'+icon('lock',13)+'累计解锁</span><b>'+gate(i)+'</b></div>';
  return '<article id="clock'+i+'" class="clock-card '+(open?'live':i===s.open?'next':'locked')+(i===s.open-1?' latest':'')+'">'+image+info+nextAct+'</article>';
 }).join('');
 return section+'<div class="inventory scroll" id="timers" tabindex="0">'+cards+'<div class="bottom-note">点击图标可查看藏品与产出明细</div></div>';
}
function emptyPanel(name,iconName,gateId,msg,s){
 const n=A.clocks[gateId];
 return '<div class="empty-state"><div class="halo">'+icon(iconName,45)+'</div><h2>'+name+'</h2><p>'+msg+'</p><div class="waiting">'+
  '<div>'+icon('lock',16)+' 本轮累计 '+gate(gateId)+' 开放</div>'+track(s.total/n.gate)+'<span>'+fmt(s.total)+' / '+gate(gateId)+'</span></div>'+
  btn('focus:'+gateId,'去解锁'+n.name+icon('right',15),'primary')+'</div>';
}
function market(s,r,u){
 if(s.ever<2)return emptyPanel('星市','shop',1,'用时间换星砂，调动价格潮汐。雇一支钟表工班，离开时继续升级。',s);
 const m=E.spot(s,r);
 const bars=m.tide.map((v,i)=>'<i class="'+(i===m.idx?'live':'')+'" style="height:'+val(56*v)+'%" title="'+(i===m.idx?'当前':'')+'卖出汇率 ×'+v+'"></i>').join('');
 const list=A.shops.map((item,i)=>{
  const level=s.shops[i],reached=level>=item.cap,ready=s.ever>=item.gate;
  const cost=E.shopPrice(i,level);
  const option={2:'pen',3:'clocks',4:'click',10:'tank'}[i];
  const head='<div class="item-label"><strong>'+item.name+'</strong><span>'+(item.cap===1?(level?'已雇用':'常驻'):'Lv. '+level+'/'+item.cap)+'</span></div>';
  const button=ready?reached?'<span class="maxed">'+icon('check',17)+'已满</span>':
    btn('hire:'+i,star(cost,16),'compact buy-shop','花 '+cost+' 星砂'+(level?'升级':'获得')+item.name,s.stars>=cost):
    '<span class="needed">'+icon('lock',14)+'第 '+item.gate+' 钟</span>';
  return '<article id="shop'+i+'" class="shop-item '+(ready?'':'faint')+'">'+
   '<span class="tile tone'+(i%3)+'">'+stamp('shop',i,34)+'</span><div>'+head+'<p>'+item.text+'</p>'+
   (level&&option?toggle(s,option,{2:'自动织时',3:'自动购钟',4:'点击升级与进化',10:'自动续燃'}[i]):'')+'</div>'+button+'</article>';
 }).join('');
 return '<div class="stack scroll" id="starMarket">'+
  heading('shop','星砂外汇','<span class="quiet">自产 +'+dec(r.drift,3)+'/秒</span>')+
  '<div class="counter"><div class="rates"><div class="tide-bars">'+bars+'</div><div><b>卖出 ×'+m.tide[m.idx]+'</b> · '+m.sec+' 秒后变价</div>'+
   (s.exchange?tag('冷却 '+Math.ceil(s.exchange)+'s','soft'):tag('可交易','green'))+'</div>'+
  '<div class="swap">'+
   btn('trade:0','<span>卖出 '+fmt(m.cost)+'</span><b>'+star(m.sand,16)+' 星砂</b>','swap-card','卖出时间换星砂，累计时间不受影响',!s.exchange&&s.now>=m.cost)+
   btn('trade:1','<span>买入 · 支付 '+m.ask+' 星砂</span><b>+'+fmt(m.payout)+'</b>','swap-card buytime','获得 '+val(m.seconds)+' 秒的挂机与每秒两次织时收益',!s.exchange&&s.stars>=m.ask)+'</div>'+
   '<p class="small-note">每次换汇后冷却 '+m.cd+' 秒。买入的时间也计入本轮累计。</p></div>'+
  (s.ever>=4?'<div class="booster"><span>'+stamp('shop',10,29)+'<span><b>全速航行</b><small>点击与计时器 ×3 · 120 秒</small></span></span>'+
   (s.surge?tag(Math.ceil(s.surge)+' 秒','pulse'):btn('boost',star(65,16)+' 点燃','compact buy-shop','以 65 星砂点燃全速航行',s.stars>=65))+'</div>':'')+
  heading('helm','常驻工班','<span class="quiet">远航后保留</span>')+
  '<div class="list">'+list+'</div><div class="bottom-note">“第 N 钟”表示曾解锁过第 N 款计时器</div></div>';
}
const kinds=['月纹','日纹','砂纹','运算'];
const channels=['点击','计时器','星砂'];
function contributions(x){
 return x.map((v,i)=>v?'<span class="'+(v<0?'red':'sea')+'">'+channels[i]+' '+(v>0?'+':'')+val(v*100,1)+'%</span>':'').filter(Boolean).join(' ');
}
function loom(s,r,u){
 if(s.ever<3)return emptyPanel('编织盘','grid',2,'将月纹、日纹、砂纹拼在一起。相邻的建筑会影响彼此，三张可切换的布局供你试验。',s);
 const b=r.b,plan=s.plans[s.plan],slot=b.active.includes(u.slot)?u.slot:b.active[0];
 const pool=E.poolValue(s,r);
 const delay=b.fillRate?Math.ceil((1-(s.pool%1))/b.fillRate):0;
 const chosen=plan[slot]===-1?null:A.modules[plan[slot]],focused=s.strong[s.plan];
 const cables=[];
 const cells=plan.map((id,i)=>{
  const m=id<0?null:A.modules[id],gu=A.SLOT_GATES[A.SLOT_ORDER.indexOf(i)],lock=gu>s.ever,dim=!b.active.includes(i);
  const content=lock?icon('lock',15)+'<span>第 '+gu+' 钟</span>':dim?icon('lunar',16)+'<span>休眠</span>':
    m?stamp('block',m.id,26)+'<span>'+m.name+'</span>':icon('plus',19);
  // Only the two forward edges are drawn. The four exclusions match board().links.
  const link=j=>b.ids[i]>=0&&b.ids[j]>=0&&m.kind<3&&A.modules[b.ids[j]].kind<3&&m.kind!==A.modules[b.ids[j]].kind;
  const cable=dir=>'<i class="bridge kind'+m.kind+' '+dir+'" style="grid-column:'+(i%3+1)+'/span 1;grid-row:'+(1+Math.floor(i/3))+'/span 1" aria-hidden="true"></i>';
  if(i%3<2&&link(i+1))cables.push(cable('across'));
  if(i<6&&link(i+3))cables.push(cable('below'));
  return btn('slot:'+i,content,'cell '+(m?'kind'+m.kind:'')+(slot===i?' selected':'')+(dim?' dim':''),
   lock?'解锁第 '+gu+' 款计时器后开放':dim?'聚焦态下休眠':m?m.name+' · '+m.text:'空位 '+(i+1),!dim);
 }).join('');
 const description=chosen?
  '<h3 class="kind'+chosen.kind+'">'+stamp('block',chosen.id,28)+chosen.name+tag(kinds[chosen.kind])+'</h3><p>'+chosen.text+'</p>'+
   '<div class="actual">'+(contributions(b.gain[slot])||'未触发效果')+'</div>'+btn('remove',icon('minus',14)+' 取下','textbtn'):
  '<h3>'+icon('plus',19)+'空位 '+(slot+1)+'</h3><p>点选下方模块装入此格。同一枚模块只能放一处，再次装入会交换位置。</p>';
 const stock=A.modules.map((m,i)=>{
  const own=E.has(s.parts,i),enabled=s.ever>=m.gate,used=plan.includes(i);
  let status=own?(used?'换位':'装入'):enabled?star(m.cost):icon('lock',13)+'第'+m.gate+'钟';
  if(chosen&&chosen.id===i)status='当前格';
  return btn('module:'+i,'<div class="part-head">'+stamp('block',m.id,24)+'<strong>'+m.name+'</strong><span>'+status+'</span></div>'+
   '<p>'+m.text+'</p>','part kind'+m.kind+(used?' used':'')+(chosen&&chosen.id===i?' selected':''),
   m.name+' · '+kinds[m.kind]+' · '+m.text,enabled&&(own||s.stars>=m.cost));
 }).join('');
 return '<div class="stack scroll" id="loom">'+
  heading('grid','流速编织','<div class="seg">'+['A','B','C'].map((n,i)=>tab('plan:'+i,'布局 '+n,s.plan===i)).join('')+'</div>')+
  (s.trial===3?'<div class="warning">空白誓约中，编织盘加成暂停。</div>':'')+
  '<div class="totals">'+b.mult.map((v,i)=>'<span>'+channels[i]+' <b>×'+dec(v,4)+'</b></span>').join('')+'</div>'+
  '<div class="basin-info"><div><b>'+icon('prism',16)+' 时间碎片 '+Math.floor(s.pool)+' / 6</b><span>异色相邻 '+b.links+' 组 · '+
   (s.trial===3?'休眠中':s.pool>=6?'已蓄满':delay+' 秒后凝成')+'</span>'+track(s.pool/6,'small')+'</div>'+
   btn('harvest','收割','compact outline',pool.n?'获得 '+fmt(pool.time)+' 和 '+val(pool.sand)+' 星砂':'碎片将随时间自动凝成',pool.n>0)+'</div>'+
  '<div class="weave"><div class="matrix">'+cells+cables.join('')+'</div><div class="readout">'+description+'</div></div>'+
  '<div class="presets"><span>自动排布</span>'+['均衡','点击','挂机'].map((name,i)=>btn('preset:'+i,name,'compact outline','为当前布局套用'+name+'排列，手动排布会被覆盖')).join('')+
   btn('popup:weave',icon('help',17),'textbtn','编织规则与提示')+'</div>'+
  (s.ever>=11?btn('strong',icon('prism',19)+'聚焦态 · 启用格数减半，所有效果 ×3'+tag(focused?'已启用':'关闭',focused?'green':''),'strength '+(focused?'active':'')):'')+
  heading('prism','模块仓库','<span class="quiet">已收集 '+E.countBits(s.parts)+' / 12</span>')+
  '<div class="modules">'+stock+'</div><div class="bottom-note">同色代表同类纹路，金色运算块只读取基础块。</div></div>';
}
function talentGrid(s){
 return A.schools.map((school,col)=>'<section class="school kind'+[1,0,2][col]+'"><h4>'+stamp('school',col,26)+school+'</h4>'+
  A.lessons.slice(col*3,col*3+3).map((v,i)=>{
   const level=s.lessons[v.id],max=level===v.cap,allowed=E.eligible(s,v.id);
   const caption=max?icon('check',14)+'已满':!allowed?icon('lock',13)+'前置 2 级':ash(v.cost)+' 学习';
   return btn('learn:'+v.id,'<div class="talent-head">'+icon(v.icon,16)+'<b>'+v.name+'</b><span>'+level+'/'+v.cap+'</span></div><p>'+v.text+'</p><em>'+caption+'</em>',
    'talent '+(level?'studied':'')+(max?' max':''),v.name+' · '+v.text,allowed&&s.ash>=v.cost);
  }).join('')+'</section>').join('');
}
function voyages(s,r,u){
 const v=E.story(s),ep=A.epochs[v],g=E.goal(s),progress=s.total/g,ok=E.depart(s);
 const row=A.epochs.slice(0,5).map((e,i)=>'<i class="'+(i===v?'active':v>i?'done':'')+'">'+
  '<span>'+stamp('isle',i,29)+(i<v?icon('check',13):'')+'</span><em>'+e.name+'</em></i>').join('');
 const eta=r.income?duration(Math.min(1e8,(g-s.total)/r.income)):'—';
 const cond=s.turn===4?'<div class="badges">'+tag('计时器 '+E.nonzero(s.clocks)+'/16',E.nonzero(s.clocks)===16?'green':'')+tag('点击进化 '+s.tier+'/8',s.tier===8?'green':'')+'</div>':'';
 const reward=E.prestige(s)||(([8,10,12,14,20][s.turn]||18)*(s.trial?2:1));
 const note=s.turn?A.routes[s.route].name+' · '+A.routes[s.route].text:'初航 · 下一程基础收益至少 ×2';
 return '<div class="stack scroll" id="voyages">'+
  '<div class="postcard phase'+v+'"><div class="chart">'+row+'</div><div class="story-link"><div><span>'+
   (s.turn<5?'第'+cn[s.turn]+'章 · ':'第 '+(s.turn+1)+' 次航行 · ')+ep.name+'</span><h2>'+ep.title+'</h2></div>'+btn('journal',icon('journal',17)+' 读信','compact outline')+'</div><p>'+ep.line+'</p></div>'+
  '<div class="voyage-meta"><div><b>'+fmt(s.total)+'</b> / '+fmt(g)+'</div><span>'+pct(progress)+'</span></div>'+track(progress)+
  '<p class="small-note">'+(progress>=1?'已达到本轮累计目标':eta==='—'?'继续手动织时推进航线':g-s.total>r.income*7*A.DAY?'先升级计时器和工班，可以大幅缩短航时。':'按当前挂机速率，约 '+eta+' 达标')+'</p>'+cond+
  '<div class="route"><span>'+icon('ark',18)+note+'</span>'+(s.trial?'<span>'+icon('flag',16)+A.trials[s.trial].name+' · '+A.trials[s.trial].text+'</span>':'')+'</div>'+
  (s.trial?btn('revoke','放弃本轮誓约并解除限制','textbtn revoke'):'')+
  btn('portal',icon('gate',21)+(ok?(s.turn>=4?'选择结局并远航':'开启下一程'):'远航目标未达成')+'<span>'+ash(reward,18)+' 余晖</span>','primary voyage-go '+(ok?'hot':''),'开启新游戏+。保留星砂、工班、编织盘、学派与收集。',ok)+
  '<p class="small-note">远航重置本轮时间、计时器和点击等级。星砂、工班、编织、学派与收集永久保留。</p>'+
  '<div class="hr"></div>'+heading('twilight','三大学派',s.turn?btn('respec','重置专长','textbtn','免费重置并退还已用余晖',s.ash<s.made):tag('远航一次开放'))+
  (s.turn?'<div class="school-info">可用 '+ash(s.ash)+' 余晖 · 远航基础倍率 ×'+dec(E.voyage(s),4)+'</div>':'<p class="small-note">前置专长达到 2 级即可学习下一层。三门可同时修习。</p>')+
  (s.trial===3?'<div class="warning">空白誓约中，所有学派专长休眠。</div>':'')+
  '<div class="talents">'+talentGrid(s)+'</div><div class="bottom-note">每门上层专长达到 2 级后开放下一层，可免费重置。</div></div>';
}
function panel(s,r,u,force){
 patch('panel',[clocks,market,loom,voyages][u.panel](s,r,u),force);
}
G.UI.panel=panel;
})(globalThis);
