(function(G){
'use strict';
const {A,E,$,escape,icon,art,logo,val,dec,short,fmt,gate,raw,pct,duration,btn,tag,star,ash,track,rule,heading,tab,toggle,patch,cn}=G.UI;
const frames={
 journal:['journal','航海志'],awards:['award','成就室'],help:['help','校时员手册'],settings:['settings','设置与存档'],
 portal:['ark','启航准备'],ending:['bell','黎明来信'],offline:['lunar','欢迎归港'],blocked:['lock','另一窗口正在运行'],
 weave:['grid','编织说明'],confirm:['save','确认操作'],arrival:['flag','驶入新海域'],
};
const tabs=(values,act,selected,cls='')=>'<div class="pages '+cls+'">'+values.map((label,i)=>tab(act+':'+i,label,i===selected)).join('')+'</div>';
const stat=(k,v)=>'<div class="stat"><span>'+k+'</span><strong>'+v+'</strong></div>';
const action=(doit,label='继续航行',cls='primary')=>'<div class="foot">'+btn(doit,label+icon('right',15),cls)+'</div>';
const painting='<canvas class="story-mural" id="logSky" width="1440" height="438" aria-hidden="true"></canvas>';
function narrative(s,u){
 const ep=A.epochs[u.page];
 const markers=A.epochs.map((e,i)=>btn('chapter:'+i,'<span>'+(i===5?'∞':'0'+(i+1))+'</span><b>'+e.name+'</b>',
  'chapter-btn '+(u.page===i?'chosen':'')+(E.has(s.storyRead,i)?'':' unread'),'阅读'+e.name+'来信',i<=s.turn)).join('');
 const body='<div class="story-page phase'+u.page+'">'+painting+'<div class="label">'+icon('feather',16)+(u.page===5?'后记':'第'+cn[u.page]+'章')+' · '+ep.name+'</div><h2>'+ep.title+'</h2>'+
  ep.story.map(x=>'<p>'+x+'</p>').join('')+(s.turn>u.page?'<p class="after">'+ep.end+'</p>':'')+'</div>';
 const postcards=A.endings.map(([label,title,text,ico],id)=>{
  const got=E.has(s.ends,id);
  return btn('viewEnd:'+id,icon(ico,20)+'<span>'+(got?title:'未收录')+'</span>','post-btn',got?'重读'+title:'完成第五次远航后收录',got);
 }).join('');
 return '<div class="chapters">'+markers+'</div>'+body+'<div class="post-list">'+postcards+'</div>'+
  (s.turn>=5?'<p class="small-note">在千重海继续远航，可收录其他结局与誓约印记。</p>':'');
}
function album(s,u){
 const i=u.selected,c=A.clocks[i],got=s.ever>i,open=s.open>i,r=E.rates(s),n=s.clocks[i];
 return '<div class="album-head"><span class="collect-img '+(got?'':'hidden-item')+'">'+art(i,93)+'</span><div><h2>'+c.name+'</h2>'+
  '<p>'+(got?c.lore:'待发掘。某次航行累计 '+gate(i)+' 后收入图鉴。')+'</p></div></div>'+
  '<div class="stats two">'+stat('累计解锁',i===0?'初始赠送 1 枚':gate(i))+stat('基础产量',fmt(c.power)+'/秒')+
   stat('本轮拥有',n+' 台')+stat('当前整组',fmt(r.byClock[i])+'/秒')+'</div>'+
  (open?'<div class="note">组倍率 ×'+dec(E.group(n,E.studied(s)),4)+'。'+(n<E.MAX_Q?'拥有 '+E.nextMilestone(n)+' 台时提升。':'已达上限。')+
   '点击进化不会改变计时器收益。</div>':'')+
  '<div class="album-grid">'+A.clocks.map((v,k)=>btn('select:'+k,art(k,48)+'<span>'+v.name+'</span>',
   'album-tile '+(s.ever>k?'':'hidden-item')+(k===i?' chosen':''),'第 '+(k+1)+' 钟 · '+v.name)).join('')+'</div>'+
  '<div class="foot">'+btn('focus:'+i,'前往计时器'+icon('right',15),'outline compact')+'</div>';
}
function radio(s,u){
 const tuned=u.signal&&u.signal.i>=0?A.frequencies[u.signal.i]:null;
 const message=tuned?'<strong>'+tuned[1]+(u.signal.first?' · +12 星砂':'')+'</strong><p>'+tuned[3]+'</p>':
  '<strong>'+(u.signal?'只有海浪声':'旧港信号 · '+E.countBits(s.found)+' / 5')+'</strong><p>从线索中找出频率，输入后按收听。已解开的频率可反复播放。</p>';
 return '<section class="receiver"><div class="speaker">'+icon('radio',34)+'<div class="frequency">'+
   Array.from({length:37},(_,i)=>'<i style="height:'+(i%6?7:17)+'px"></i>').join('')+'</div></div>'+
  '<div class="radio-controls"><input id="frequency" type="text" inputmode="text" maxlength="24" placeholder="输入频率或代号" aria-label="旧港频率" autocomplete="off" autocapitalize="characters">'+
  btn('tune',icon('wave',18)+' 收听','primary')+'</div><div class="message">'+message+'</div></section>'+
  heading('map','散落的线索',tag(E.countBits(s.found)+' / 5','green'))+
  '<div class="hints">'+A.frequencies.map(([code,name,hint],i)=>{
   const found=E.has(s.found,i);
   return '<div><span>'+icon(found?'check':'lock',16,found?'sea':'quiet')+'</span><div><b>'+name+'</b><p>'+hint+'</p></div>'+
    (found?btn('replay:'+i,code,'compact outline'):'')+'</div>';
  }).join('')+'</div><p class="small-note">所有广播均为离线收藏。找回五个频率后，晨钟屿会多出一条航路。</p>';
}
function records(s){
 const r=E.rates(s);
 const logs=s.logs.map(([i,t,total,k,route,trial,ending])=>'<div class="entry"><div><b>第 '+(i+1)+' 航 · '+A.epochs[Math.min(5,i)].name+'</b><p>'+
  (route===-1?'初航':A.routes[route].name)+(trial?' · '+A.trials[trial].name:'')+(ending<0?'':' · '+A.endings[ending][0])+'</p></div><div><b>'+fmt(total)+'</b><p>'+duration(t)+'</p></div><strong>'+ash(k)+'</strong></div>').join('');
 return heading('chart','当前收益','<span class="quiet">打开记录时的快照</span>')+
  '<div class="stats two">'+stat('计时器合计',fmt(r.passive)+'/秒')+stat('代点 '+r.pens+' 次/秒',fmt(r.tap*r.pens)+'/秒')+
   stat('单次点击',fmt(r.tap))+stat('星砂自流','+'+dec(r.drift,4)+'/秒')+
   stat('计时器全局倍率','×'+dec(r.clockFactor,4))+stat('点击额外倍率','×'+dec(r.tapFactor,4))+'</div>'+
  heading('map','航海统计')+
  '<div class="stats two">'+stat('总航行时长',duration(s.age))+stat('其中离线',duration(s.slow))+stat('本轮航时',duration(s.elapsed))+stat('历次累计时间',fmt(s.life))+
  stat('手动织时',short(s.clicks)+' 次')+stat('购入计时器',short(s.buys)+' 台')+stat('历次星砂',short(s.starlife))+stat('发现流星',s.meteors+' 次')+
  stat('已收割时间碎片',short(s.fragments))+stat('海鸥代收',short(s.swept)+' 次')+
  stat('累计余晖',short(s.made))+stat('远航基础倍率','×'+dec(E.voyage(s),4))+'</div>'+
  heading('flag','誓约印记')+'<div class="badges">'+A.trials.slice(1).map(t=>tag(icon(E.has(s.seals,t.id)?'check':'lock',14)+t.name,E.has(s.seals,t.id)?'green':'')).join('')+'</div>'+
  heading('ark','近期航程',tag('最近 12 次'))+(logs||'<p>完成第一次远航后，这里会记录航线与收获。</p>');
}
function journal(s,r,u){
 return tabs(['海上来信','钟表图鉴','旧港电台','航程记录'],'journalTab',u.journal)+[narrative,album,radio,records][u.journal](s,u);
}
function awards(s,r,u){
 const cats=['织时','钟表','星市','编织','航海','旧港'];
 const achieved=i=>s.awards.includes(i);
 const list=E.awards.filter(a=>a.cat===u.kind);
 return '<div class="medals">'+icon('award',36)+'<div><b>'+s.awards.length+' / '+E.awards.length+' 枚徽章</b>'+track(s.awards.length/E.awards.length)+'</div>'+
  '<span>奖励自动发放</span></div>'+
  tabs(cats.map((n,k)=>n+'<em>'+E.awards.filter(a=>a.cat===k&&achieved(a.id)).length+'/'+E.awards.filter(a=>a.cat===k).length+'</em>'),'kind',u.kind,'award-pages')+
  '<div class="achievements">'+list.map(a=>{
   const earned=achieved(a.id),p=earned?a.n:Math.min(a.n,a.progress(s));
   return '<div class="badge '+(earned?'earned':'')+'"><span class="tile">'+icon(a.icon,22)+'</span><div><div class="item-label"><b>'+a.name+'</b><span>'+star(a.reward)+'</span></div>'+
     '<p>'+a.desc+'</p>'+(earned?'<span class="owned">'+icon('check',14)+' 已完成</span>':track(p/a.n,'small')+'<div class="progress-num">'+short(p)+' / '+short(a.n)+'</div>')+'</div></div>';
  }).join('')+'</div>';
}
function help(s){
 const sections=[
  ['tap','先把时间织回来','点击或长按海上的钟，也可按住空格。右侧购入计时器，关闭游戏后仍会运行。「可用时间」可花费，「本轮累计」只增不减，远航时清零。累计 24 小时解锁归港摆钟。'],
  ['spark','八次点击进化','点击每级提高 18%。升满本阶并达到累计门槛后，点击进化可提升基础量级，点击等级归零。每阶初始单击等于对应计时器每秒基础产量的 8 倍。计时器不受点击进化影响。'],
  ['coil','共鸣与流星','手动织时 '+E.burstNeed(s)+' 次触发 '+E.burstLength(s)+' 秒共鸣，手动与代点收益 ×'+val(E.burstFactor(s))+'。流星能带来星砂，以及 8 秒的挂机和每秒两次织时收益。没有拾星时，流星在 14 秒后离开。'],
  ['watch','成组添置计时器','同款每 10 台整组提高至 1.85 倍，80 台之后改为每 25 台。每台价格依次提高 16%。点图标查看本组产出。选择「最大」会按可用时间购买尽可能多的指定型号。'],
  ['shop','第二款钟 · 星市','星砂来自时间流逝、手动织时、拾星、成就及换汇。先雇羽笔代班，再雇轮机长和引潮员，离线后也能自动织时、添置、升级和进化。轮机长会按预算分批采购，优先最新款。'],
  ['grid','第三款钟 · 编织盘','先用免费模块自动排布。相邻仅计算上下左右。三份布局独立保存，模块可自由换位。已购模块永久保留。'],
  ['prism','碎片池','时间碎片最多存 6 枚，离线也会凝成。连接不同颜色的基础模块来加快生成。点击海面右下方的碎片收割，增幅和共鸣期间收益更高。'],
  ['gate','远航与结局','达到目标后，在远航页重新启程。用余晖学习学派专长。超过目标每半个数量级多得 1 余晖，最多额外 24。完成第五航还需购齐 16 款计时器，完成八次点击进化。千重海支持重访三结局与挑战誓约。'],
  ['radio','旧港来信','航海志里有五段来自另一片海的广播。试着调谐第一段，旧航图版本是线索。'],
  ['save','离线与备份','自动存档约每 3 秒一次。关闭或切到后台后单次最多结算 24 小时。计时器、代点、工班与增幅均按模拟时间计算。移动 HTML、换浏览器或清理浏览器数据前，请先导出存档。'],
 ];
 return '<div class="hotkeys"><kbd>空格</kbd> 织时 <kbd>1–4</kbd> 面板 <kbd>U</kbd> 最大升级 <kbd>E</kbd> 进化 <kbd>Esc</kbd> 返回</div>'+
  sections.map(([ico,h,p])=>'<section class="instruction">'+heading(ico,h)+'<p>'+p+'</p></section>').join('')+
  '<div class="note">游戏时间以秒计算。1 年按 365 天计，1 宇龄为 138 亿年。设置中可切换科学记数法。</div>';
}
function weave(){
 return '<div class="instruction"><h3>基础模块</h3><p>月纹偏向计时器，日纹偏向点击，砂纹提供资源与组合。上下左右相接算相邻，斜角不算。每个模块只可使用一次，重复装入会把两个位置对调。</p>'+
  '<h3>运算模块</h3><p>复制与断尾再生只读左边紧挨的基础块。循环读取所在行左方的全部基础块。运算块不会再次计算其他运算块，本行第一格中的运算块没有效果。</p>'+
  '<h3>排布示例</h3><div class="demo">'+['倒流','月井','循环'].map((v,i)=>tag(icon(['rewind','lunar','cycle'][i])+v)).join(icon('right',15))+'</div>'+
  '<p>这个例子里，循环把倒流和月井都再算一次。倒流的点击削弱也会翻倍。可把循环换成断尾再生，并将倒流放在中格，避免第二次损失。</p>'+
  '<h3>时间碎片池</h3><p>基础每 180 秒凝成一枚。每个运作模块加快 8%，每对上下或左右相邻的异色基础块再加快 22%。上限 6 枚，跨远航保留。每枚能换回当前 6 秒挂机产出、12 次织时收益，以及受星砂倍率影响的 2 星砂。</p>'+
  '<h3>聚焦与叠加</h3><p>曾解锁第 11 款钟后可切换聚焦态。启用格数减半向下取整，保留中排优先，模块正负效果均变为三倍，休眠格的排布保留。各格同类加成先相加，最低保留 ×0.1，再与其他系统相乘。</p></div>';
}
function settings(s,r,u,app){
 const safe=app.disk;
 const automatic=[['pen','自动织时',2],['clocks','轮机长自动购钟',3],['click','引潮员自动升级与进化',4],['tank','星潮储罐自动续燃',10]].filter(([,,id])=>s.shops[id]||id===2&&s.lessons[1]);
 return heading('gear','显示与声音')+
  '<div class="options">'+toggle(s,'fx','钟声与操作音')+toggle(s,'music','海港环境乐')+toggle(s,'motion','动态海面与光效')+toggle(s,'sci','科学记数法（秒）')+toggle(s,'show','解锁时自动定位新钟')+'</div>'+
  '<label class="volume">总音量<input type="range" id="volume" min="0" max="100" value="'+s.prefs.volume+'"><span id="loud">'+s.prefs.volume+'%</span></label>'+
  (automatic.length?heading('helm','工班开关')+'<div class="options">'+automatic.map(([k,v])=>toggle(s,k,v)).join('')+'</div>':'')+
  '<div class="hr"></div>'+heading('save','本机存档',tag(safe?'自动保存':'仅本次会话',safe?'green':'warn'))+
  '<p class="small-note">'+(safe?'存档保存在当前浏览器。建议在移动文件、清理数据或换设备前导出 JSON。':'浏览器未允许写入本机存储。关闭窗口前请导出 JSON，稍后手动导入。')+'</p>'+
  '<div class="save-actions">'+btn('save',icon('save',17)+'立即保存','compact outline')+btn('export',icon('export',17)+'导出存档','compact outline')+
   btn('import',icon('import',17)+'导入存档','compact outline')+btn('anchor',icon('rewind',17)+'回到远航前','compact outline','恢复最近一次远航前的自动快照',app.anchor)+'</div>'+
   (app.repair?btn('repair','导出上次读取失败的原始存档','textbtn'):'')+
  '<div class="bottom-row">'+btn('backup',icon('rewind',15)+'恢复自动备份','textbtn','恢复上一次保存的备份',app.backup)+
   (app.rollback?btn('rollback','撤销上次替换','textbtn','回到上次导入、重开或恢复之前'):'')+btn('new','重新开始','textbtn red')+'</div>'+
  '<div class="brand-foot">时空编织者 · 回声群岛  1.1.0<span>月汐星图 · 离线版</span></div>';
}
function portal(s,r,u){
 const final=s.turn>=4;
 const ends=A.endings.map(([name,title,text,ico],i)=>btn('end:'+i,(i===0?art(14,37):G.V.stamp('shop',i===1?11:8,36))+'<strong>'+name+'</strong>'+
   (E.endingAllowed(s,i)?'<span>'+title+'</span>':'<span>收听全部旧港广播</span>'),'selection '+(u.ending===i?'chosen':''),'选择'+name,E.endingAllowed(s,i))).join('');
 const route=A.routes.map(x=>btn('route:'+x.id,G.V.stamp('school',x.id,35)+'<strong>'+x.name+'</strong><span>'+x.text+'</span>','selection '+(u.route===x.id?'chosen':''))).join('');
 const trial=A.trials.map(x=>btn('trial:'+x.id,icon(x.icon,18)+x.name,'choice '+(u.trial===x.id?'chosen':''))).join('');
 return '<p class="prologue">'+A.epochs[E.story(s)].end+'</p>'+
  (final?heading('bell','给这片海一个结局')+'<div class="selections">'+ends+'</div>':'')+
  heading('map','下一程 · '+A.epochs[Math.min(s.turn+1,5)].name)+'<div class="selections">'+route+'</div>'+
  (final?heading('flag','可选誓约')+'<div class="pages">'+trial+'</div><p class="small-note">'+A.trials[u.trial].text+'</p>':'')+
  '<div class="note"><b>收获 '+E.prestige(s)+' 余晖</b>。本轮时间、计时器、点击等级和临时增幅将重置。星砂、工班、编织、学派、成就与图鉴永久保留。可在设置恢复上次远航前快照。</div>'+
  '<div class="foot">'+btn('close','稍后出发','outline compact')+btn('sail',icon('ark',19)+(final?'记录结局并出发':'开始下一轮'),'primary')+'</div>';
}
function ending(s,r,u){
 const [name,title,text,ico]=A.endings[u.viewEnd];
 return '<div class="ending ending'+u.viewEnd+'"><canvas id="postcard" width="1800" height="548" aria-hidden="true"></canvas><span>'+icon(ico,18)+' 回声群岛 · '+name+'</span><h2>'+title+'</h2>'+rule()+
  '<p>'+text+'</p><small>已记录 '+E.countBits(s.ends)+' / 3 段结局</small></div>'+
  '<p class="small-note">千重海已开放。可以继续远航，尝试其他结局、誓约与尚未完成的成就。</p>'+
  '<div class="foot">'+btn('postcard',icon('export',16)+' 保存明信片','compact outline')+btn('close','继续航行'+icon('right',15),'primary')+'</div>';
}
function arrival(s){
 const ep=A.epochs[E.story(s)];
 return '<div class="story-page phase'+E.story(s)+'">'+painting+'<div class="label">'+icon('flag',17)+'第'+cn[s.turn]+'章 · '+ep.name+'</div><h2>'+ep.title+'</h2>'+
  ep.story.map(x=>'<p>'+x+'</p>').join('')+'</div><div class="note">'+A.routes[s.route].name+' · '+A.routes[s.route].text+'。收获 '+s.logs[0][3]+' 余晖，已解锁学派专长。</div>'+
  action('panel:3','前往学派');
}
function offline(s,r,u){
 const d=u.old;
 return '<div class="return"><div class="halo">'+icon('lunar',43)+'</div><h2>海上过去了 '+duration(d.dt)+'</h2><p>钟声仍在继续。</p></div>'+
  '<div class="stats two">'+stat('共织回时间','+'+fmt(d.time))+stat('收获星砂','+'+val(d.sand,2))+
   stat('购入计时器',d.bought+' 台')+stat('自动点击升级',d.level+' 级')+stat('点击进化',d.tier+' 次')+stat('海鸥代收',d.swept+' 次')+'</div>'+
  '<p class="small-note">以上为累计产出。自动购入和升级已经从可用时间扣除。'+(d.left>0?'单次最多结算 24 小时。':'')+'</p>'+action('close','回到钟楼');
}
function blocked(){
 return '<p>已有另一个窗口在运行这个存档。本页已暂停。可以回到原窗口，或在这里接管上一次保存的进度。</p>'+
  '<p class="small-note">接管后，原窗口会暂停，未保存的几秒进度可能丢失。</p>'+action('take','在此窗口继续');
}
function confirm(s,r,u){
 const k=u.confirm;
 const t={
  new:['重新开始','清空当前进度并从雾灯港重新出发。清空前会留下一份本地备份，建议先导出存档。'],
  respec:['重置专长','退还 '+(s.made-s.ash)+' 余晖，清空三门学派专长。当前航行的其他进度保留。'],
  anchor:['回到最近一次远航前','将以出发前的存档替换当前进度，之后取得的成果会丢失。'],
  import:['导入存档','用选中的文件替换当前进度。为防止误操作，会保留一份本地备份。'],
  backup:['恢复本地备份','当前进度将由所选备份替换。'],
  rollback:['撤销上次替换','回到上一次导入、重开或恢复存档之前的进度。'],
  preset:['套用新排布','将覆盖当前布局的修改，其他两份布局保留。'],
  revoke:['解除誓约','当前航程和资源全部保留，解除限制后本轮没有誓约印记与双倍余晖。下一次远航可以重新选择。'],
 }[k]||['确定继续',''];
 const d=u.deposit?.state;
 return '<h2>'+t[0]+'</h2><p>'+t[1]+'</p>'+(d?'<div class="note">预览 · 第 '+(d.turn+1)+' 航，累计 '+fmt(d.total)+'，已获成就 '+d.awards.length+' 个。</div>':'')+
 '<div class="foot">'+(['respec','preset','revoke'].includes(k)?'':btn('export','先导出','textbtn'))+btn('cancel','取消','compact outline')+btn('confirm','确认','primary')+'</div>';
}
const routes={journal,awards,help,settings,portal,ending,offline,blocked,weave,confirm,arrival};
function dialog(s,r,u,app,reset=false){
 if(!u.popup||!routes[u.popup])return;
 const [name,title]=frames[u.popup];
 const pop=$('popup');pop.className='box-'+u.popup;
 patch('modal-head','<h2 id="popupTitle">'+icon(name,22)+title+'</h2>'+
  (u.popup==='blocked'?'':btn('close',icon('close',20),'iconbtn','返回')),reset);
 patch('modal-content',routes[u.popup](s,r,u,app),reset);
 if(u.popup==='ending')G.Postcard.postcard($('postcard'),u.viewEnd);
 if($('logSky'))G.Postcard.ribbon($('logSky'),u.popup==='arrival'?E.story(s):u.page);
 if(!pop.open)pop.showModal();
 if(reset)$('modal-content').scrollTop=0;
}
G.UI.dialog=dialog;
})(globalThis);
