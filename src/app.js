(function(G){
'use strict';
const A=G.Atlas,E=G.Engine,U=G.UI,{$,icon,fmt,val,patch}=U;
const box=$('popup'),storage=new G.SV.Vault('underneathtime.echo.harbor',1),sound=new G.Soundscape();
const state={disk:!!storage.disk,anchor:false,backup:false,repair:false};
const stage=new G.Stage($('sea'));
let s=E.fresh(),ui=U.defaults(),last=Date.now(),visible=false,locked=false;
let ownerAt=0,nextFrame=0,lastToast=0,hold=null,soundCache=null;
let lastOpen=1,lastTier=0,lastBurst=0,lastGo=false,lastSignal=0,lastCheck=0;
let presetChoice=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('symbols').innerHTML=G.V.defs;
function toast(msg,kind='star',bad=false,ms=2750){
 const alerts=$('alerts');
 const root=box.open?box:document.body;
 if(alerts.parentNode!==root)root.append(alerts);
 const row=document.createElement('div');row.className='toast'+(bad?' error':'');
 row.innerHTML=icon(kind,19)+'<span>'+U.escape(msg)+'</span>';
 if(alerts.lastChild?.innerText===row.innerText)alerts.lastChild.remove();
 alerts.append(row);while(alerts.childElementCount>2)alerts.firstChild.remove();
 setTimeout(()=>{row.remove()},ms);
 lastToast=Date.now();
}
function fail(msg){sound.play('fail');toast(msg,'help',true)}
function report(){
 state.anchor=!!storage.raw('anchor');state.backup=!!storage.raw('backup');state.repair=!!storage.raw('repair');state.rollback=!!storage.raw('rollback');
 const warn=$('storageWarning');
 warn.hidden=state.disk;
 if(!state.disk)warn.textContent='本机存档不可用。关闭前请在设置中导出 JSON 存档。';
}
function settings(){
 document.body.classList.toggle('no-motion',!s.prefs.motion);
 U.format.sci=s.prefs.sci;
 sound.config(s.prefs);
}
function paint(replace=false,modal=false){
 const r=E.rates(s);
 U.header(s,r,ui);U.upgrade(s,r,ui);U.mission(s,r);U.controls(s,ui);U.panel(s,r,ui,replace);
 const chapter=E.story(s);
 if(document.body.dataset.sky!==String(chapter))document.body.dataset.sky=chapter;
 stage.set(chapter,s.tier,s.burst>0,s.prefs.motion,s.open);
 if(ui.popup&&modal)U.dialog(s,r,ui,state,false);
 nextFrame=Date.now()+208;
}
function flagBaseline(){
 lastOpen=s.open;lastTier=s.tier;lastBurst=s.burst;lastGo=E.depart(s);lastSignal=s.signal;
}
function achievements(quiet=false){
 const got=E.check(s);
 if(got.length&&!quiet){
  sound.play('award');
  const msg=got.length===1?'成就 · '+got[0].name:'获得 '+got.length+' 枚徽章';
  toast(msg+'  +'+E.sum(got.map(x=>x.reward))+' 星砂','award');
 }
 return got;
}
function cues(){
 achievements();
 if(s.tier>lastTier){
  const t=A.evolutions[s.tier];sound.play('power');stage.fire(t.name+' · '+fmt(t.power),undefined,2);
  toast('点击进化 · '+t.name+'，基础 '+fmt(t.power),'spark');
 }else if(s.open>lastOpen){
  const n=s.open-1;
  sound.play('collect');toast('解锁 '+A.clocks[n].name+(s.open===2?' · 星市开放':s.open===3?' · 编织盘开放':''),A.clocks[n].icon);
  if(ui.panel===0&&s.open>=4&&s.prefs.show){
   const inventory=$('timers');
   if(inventory&&inventory.scrollHeight>inventory.clientHeight){
    const current=$('clock'+n),rect=inventory.getBoundingClientRect();
    if(current&&current.getBoundingClientRect().bottom>rect.bottom)moveTo('clock'+n,'timers','nearest');
   }
  }
 }
 if(!lastBurst&&s.burst>0){sound.play('power');toast('共鸣 · '+E.burstLength(s)+' 秒内点击 ×'+val(E.burstFactor(s)),'coil')}
 if(!lastGo&&E.depart(s)){sound.play('power');toast('航道已点亮，可以开启下一程','ark',false,4300)}
 if(!lastSignal&&s.signal)sound.play('event');
 flagBaseline();
}
function stopHold(){hold=null}
function close(force=false){
 if(locked&&!force)return;
 ui.popup='';if(box.open)box.close();
 if($('alerts').parentNode!==document.body)document.body.append($('alerts'));
}
function popup(type){
 stopHold();ui.popup=type;
 if(type==='settings')report();
 U.dialog(s,E.rates(s),ui,state,true);
 if(type==='journal'&&ui.journal===2)$('frequency')?.focus({preventScroll:true});
}
function journal(id=0){
 ui.journal=id;
 if(id===0){ui.page=E.story(s);s.storyRead|=1<<ui.page}
 if(id===2)ui.signal=null;
 popup('journal');
}
function blocked(){
 locked=true;visible=false;stopHold();storage.blocked=true;sound.focus(false);
 popup('blocked');
}
function save(holdBackup=false,at=Date.now()){
 if(!visible||locked)return false;
 if(storage.lost()){blocked();return false}
 const ok=storage.write(s,at,holdBackup);
 if(ok!==state.disk){state.disk=ok;report()}
 return ok;
}
function restoreEnvelope(data){
 const obj=storage.parse(data);
 return {state:E.decode(obj.data),at:obj.at};
}
function begin(force=false){
 if(document.hidden)return;
 if(!storage.claim(force)){blocked();return}
 const data=storage.load(E.decode),now=Date.now();
 const modalWas=ui.popup;
 locked=false;visible=true;ownerAt=now;last=now;
 if(modalWas==='blocked'||force)close(true);
 if(data)s=data.state;
 else if(!storage.lastWrite){s=E.fresh();s.prefs.motion=!reduced}
 const elapsed=data?Math.max(0,(now-data.at)/1000):0;
 const d=E.idle(s,elapsed);
 const got=achievements(true);d.sand+=E.sum(got.map(x=>x.reward));
 settings();flagBaseline();report();paint(true,true);
 if(storage.damaged&&storage.usingBackup)toast('主存档读取失败，已载入上次可用备份。','save',true,6500);
 if(storage.damaged&&!storage.usingBackup)toast('存档读取失败，原始内容可在设置中导出。','save',true,7800);
 if(elapsed>=90){
  ui.old=d;popup('offline');
  if(got.length)toast('离线期间获得 '+got.length+' 枚徽章','award');
 }
 save(true,now);sound.focus(true);
}
function progress(now=Date.now()){
 if(!visible||locked)return;
 if(storage.lost()){blocked();return}
 const dt=Math.max(0,(now-last)/1000);
 last=now;
 if(dt>=90){
  ui.old=E.idle(s,dt);
  if(!ui.popup)popup('offline');
 }else if(dt)E.advance(s,dt);
 if(now-ownerAt>=3000||ownerAt>now+1000){
  if(!storage.claim()){blocked();return}
  ownerAt=now;save(false,now);
 }
}
function suspend(){
 stopHold();
 if(visible&&!locked){
  progress();if(!locked){save();storage.release()}
 }
 visible=false;sound.focus(false);
}
function moveTo(id,parent,where='start'){
 const el=$(id),wrap=$(parent);if(!el||!wrap)return;
 const wr=wrap.getBoundingClientRect(),er=el.getBoundingClientRect();
 let top=wrap.scrollTop+er.top-wr.top-11;
 if(where==='nearest'&&er.top>=wr.top&&er.bottom<=wr.bottom)return;
 if(where==='center')top-=Math.max(0,(wr.height-er.height)/2);
 if(where==='nearest'&&er.bottom>wr.bottom)top=wrap.scrollTop+er.bottom-wr.bottom+8;
 wrap.scrollTo({top:Math.max(0,top),behavior:s.prefs.motion?'smooth':'auto'});
}
function panel(id,focus=-1){
 if(locked)return;
 const fromPopup=!!ui.popup;
 close();
 const replace=id!==ui.panel;
 ui.panel=id;
 if(id===2&&!E.board(s).active.includes(ui.slot))ui.slot=3;
 paint(replace);
 if(matchMedia('(max-width:900px)').matches){
  document.querySelector('.lab').scrollIntoView({block:'start',behavior:s.prefs.motion?'smooth':'auto'});
 }
 if(id===0&&focus>=0)moveTo('clock'+focus,'timers','center');
 else if(id===0&&replace&&s.open>3)moveTo('clock'+(s.open-1),'timers','center');
 else if(id===1&&focus>=0)moveTo('shop'+focus,'starMarket','center');
 else if(id===3&&fromPopup&&s.turn>0)moveTo('voyages','voyages');
}
function lift(name){
 if(name==='fx'||name==='music'||name==='volume')soundCache=null;
 s.prefs[name]=!s.prefs[name];settings();sound.prepare();
}
function toggleSound(){
 if((s.prefs.fx||s.prefs.music)&&s.prefs.volume){
  soundCache=[s.prefs.fx,s.prefs.music,s.prefs.volume];s.prefs.fx=false;s.prefs.music=false;
 }else{
  const values=soundCache||[true,false,s.prefs.volume||48];
  [s.prefs.fx,s.prefs.music,s.prefs.volume]=values;soundCache=null;
 }
 settings();sound.prepare();
}
function playTap(){
 if(!visible||locked||ui.popup)return;
 const v=E.tap(s);
 if(!v){if(Date.now()-lastToast>1400)toast('静默誓约中，仅计时器工作。','lunar');return}
 sound.play('tap',s.tier);stage.fire('+'+fmt(v));
 if(s.open>lastOpen||s.burst&&!lastBurst||s.clicks<3)cues();
 if(Date.now()+125>=nextFrame||s.clicks<5)paint();
}
function holdStart(id){
 if(hold||!visible||locked||ui.popup)return;
 sound.prepare();progress();playTap();
 hold={id,due:performance.now()+265};
}
function frame(){
 if(!visible||locked||document.hidden)return;
 const t=performance.now(),now=Date.now();
 if(now-last>=90||now<last)progress(now);
 if(!visible||locked)return;
 if(hold&&hold.due<=t&&!ui.popup){playTap();hold.due=t+165}
 if(now>=lastCheck+200||now<lastCheck){
  cues();lastCheck=now;
 }
 if(now>=nextFrame||now<nextFrame-1000)paint();
 sound.tick(E.story(s));
}
function ask(type,envelope=null){
 ui.confirm=type;ui.deposit=envelope;popup('confirm');
}
function overwrite(data){
 const old=storage.stringify(s);
 storage.put('backup',old);storage.put('rollback',old);storage.lastBackup=Date.now();
 if(ui.confirm==='new'||ui.confirm==='import')storage.put('anchor','');
 s=data;ui=U.defaults();soundCache=null;close(true);last=Date.now();flagBaseline();settings();achievements(true);
 save(true,last);report();paint(true);sound.play('portal');toast('当前进度已切换。','save');
}
function commit(){
 if(ui.confirm==='respec'){E.respec(s);close();toast('专长已重置，余晖已退还。','twilight')}
 else if(ui.confirm==='revoke'){s.trial=0;close();toast('誓约已解除，航线按常规运行。','flag')}
 else if(ui.confirm==='preset'){E.preset(s,presetChoice);close();toast('当前布局已更新。','grid')}
 else if(ui.confirm==='new'){const n=E.fresh();n.prefs.motion=!reduced;overwrite(n)}
 else if(ui.deposit){
  const restored=ui.deposit.state;
  if(ui.confirm==='import')E.idle(restored,Math.max(0,(Date.now()-ui.deposit.at)/1000));
  overwrite(restored);
 }
}
function startSail(){
 if(!E.depart(s))return fail('本轮还未达到远航目标。');
 ui.route=s.route<0?0:s.route;ui.trial=0;
 ui.ending=s.ends===1?1:s.ends===3&&s.found===31?2:0;
 popup('portal');
}
function fly(){
 const final=s.turn>=4,which=final?ui.ending:-1;
 const snap=storage.stringify(s);
 if(!E.sail(s,ui.route,ui.trial,which))return fail('检查远航条件和所选航路。');
 storage.put('anchor',snap);
 const got=achievements(true);flagBaseline();
 s.storyRead|=1<<E.story(s);
 ui.panel=3;ui.viewEnd=which;save(true);paint(true);
 sound.play(final?'ending':'portal');
 popup(final?'ending':'arrival');
 if(got.length)toast('获得 '+got.length+' 枚徽章 · +'+E.sum(got.map(x=>x.reward))+' 星砂','award');
}
function frequency(text){
 const value=E.tune(s,text);
 ui.signal=value||{i:-1};
 sound.play(value?'radio':'fail',value?.i??0);
 if(value?.first)toast('新广播 · '+A.frequencies[value.i][1],'radio');
}
function disabled(key,id){
 if(key==='evolve'){
  const e=A.evolutions[s.tier];
  fail(s.tier===8?'已是最终形态。':'升至 '+e.cap+' 级且累计 '+fmt(e.target)+' 后即可进化。');
 }else if(key==='module')fail(s.ever<A.modules[id].gate?'解锁第 '+A.modules[id].gate+' 款钟后可用。':'星砂不足。');
 else if(key==='hire'||key==='boost')fail('星砂不足。');
 else if(key==='trade')fail(s.exchange?'换汇冷却中，请稍候。':id?'星砂不足。':'可用时间不足。');
 else if(key==='portal')fail(s.turn===4&&s.total>=E.goal(s)?'需集齐 16 款钟并完成 8 次点击进化。':'累计 '+fmt(E.goal(s))+' 后可以出发。');
 else if(key==='learn')fail(s.turn===0?'首次远航后开放。':!E.eligible(s,id)?'已达上限，或前置专长未满 2 级。':'余晖不足。');
 else if(key==='buy'||key==='train')fail('可用时间不足。');
 else if(key==='end')fail('先收听全部五段旧港广播。');
 else if(key==='anchor'||key==='backup')fail('暂时没有可用的本地快照。');
 else if(key==='slot')fail('这个位置还未启用。');
 else if(key==='viewEnd'||key==='chapter')fail('请先完成对应的远航。');
}
function act(token,off=false){
 const [cmd,arg]=token.split(':'),id=Number(arg);
 if(cmd==='take'){begin(true);return}
 if(locked||!visible)return;
 sound.prepare();progress();
 if(locked)return;
 if(off){disabled(cmd,id);return}
 let audio='ui',persist=false;
 switch(cmd){
  case 'close':close();break;
  case 'toggle':
   if(typeof s.prefs[arg]==='boolean'){lift(arg);persist=true}
   break;
  case 'sound':toggleSound();persist=true;break;
  case 'panel':panel(id);break;
  case 'market':panel(1,id);break;
  case 'focus':panel(0,id);break;
  case 'popup':popup(arg);break;
  case 'journal':journal();break;
  case 'radio':journal(2);break;
  case 'journalTab':journal(id);break;
  case 'chapter':if(id<=s.turn){ui.page=id;s.storyRead|=1<<id}break;
  case 'clock':ui.selected=id;journal(1);break;
  case 'select':ui.selected=id;$('modal-content').scrollTop=0;break;
  case 'kind':ui.kind=id;break;
  case 'tune':frequency($('frequency').value);audio='';break;
  case 'replay':$('frequency').value=A.frequencies[id][0];frequency(A.frequencies[id][0]);audio='';break;
  case 'viewEnd':if(E.has(s.ends,id)){ui.viewEnd=id;popup('ending');audio='ending'}break;
  case 'postcard':if(E.has(s.ends,ui.viewEnd))G.Postcard.save(ui.viewEnd);break;
  case 'batch':ui.batch=arg==='max'?arg:id;break;
  case 'train':{
   const n=E.train(s,arg==='max'?'max':id);
   if(!n)return fail('本阶已升满，或可用时间不足。');
   audio='buy';break;
  }
  case 'evolve':
   if(!E.evolve(s)){disabled('evolve');return}
   audio='';persist=true;break;
  case 'buy':{
   const before=E.milestones(s.clocks[id]);
   const count=E.buy(s,id,ui.batch);
   if(!count)return fail('购买失败，请检查可用时间与购买数量。');
   if(E.milestones(s.clocks[id])>before){
    toast(A.clocks[id].name+' 整组 ×'+U.dec(E.group(s.clocks[id],E.studied(s)),4),A.clocks[id].icon);audio='collect';
   }else audio='buy';break;
  }
  case 'collect':{
   const reward=E.collect(s);if(!reward)return;
   audio='collect';stage.fire('+'+fmt(reward.time),undefined,1.45);toast('拾星 +'+val(reward.sand,1)+' 星砂','sand');break;
  }
  case 'harvest':{
   const reward=E.harvest(s);if(!reward)return fail('暂时没有可收割的碎片。');
   audio='collect';stage.fire('+'+fmt(reward.time),undefined,1.45);
   toast('收割 '+reward.n+' 枚时间碎片 · +'+val(reward.sand,1)+' 星砂','prism');break;
  }
  case 'hire':
   if(!E.hire(s,id))return fail('当前无法购买。');
   audio='buy';toast(A.shops[id].name+' · '+A.shops[id].text,A.shops[id].icon);break;
  case 'trade':{
   const k=E.trade(s,id===1);if(!k)return fail('当前无法换汇。');
   toast(id===1?'换回 '+fmt(k):'获得 '+k+' 星砂',id===1?'watch':'sand');audio='collect';break;
  }
  case 'boost':
   if(!E.boost(s))return fail('增幅已启动，或星砂不足。');
   audio='power';toast('全速航行 · 120 秒内收益 ×3','kiln');break;
  case 'plan':
   s.plan=id;if(!E.board(s).active.includes(ui.slot))ui.slot=3;break;
  case 'slot':if(E.board(s).active.includes(id))ui.slot=id;break;
  case 'module':{
   if(!E.has(s.parts,id)){
    if(!E.part(s,id))return fail('购买条件不足。');
    audio='buy';toast('已购入并装入'+A.modules[id].name,A.modules[id].icon);
   }
   if(!E.place(s,ui.slot,id))return fail('请先选择启用的编织格。');
   break;
  }
  case 'remove':E.place(s,ui.slot,-1);break;
  case 'strong':E.strong(s);if(!E.board(s).active.includes(ui.slot))ui.slot=3;break;
  case 'preset':
   presetChoice=id;
   if(E.board(s).n)ask('preset');
   else{E.preset(s,id);toast('模块已装入当前布局。','grid');audio='collect'}
   break;
  case 'learn':
   if(!E.learn(s,id))return fail('前置等级或余晖不足。');
   audio='buy';break;
  case 'respec':ask('respec');break;
  case 'revoke':if(s.trial)ask('revoke');break;
  case 'portal':startSail();break;
  case 'trial':ui.trial=id;break;
  case 'route':ui.route=id;break;
  case 'end':if(E.endingAllowed(s,id))ui.ending=id;break;
  case 'sail':fly();return;
  case 'confirm':commit();persist=true;break;
  case 'cancel':
   if(['respec','preset','revoke'].includes(ui.confirm))close();else popup('settings');
   break;
  case 'save':
   if(save())toast('已保存到当前浏览器。','save');else fail('本机存档不可写，请改用导出。');
   break;
  case 'export':
   storage.download(storage.stringify(s),'回声群岛存档');toast('已请求下载 JSON 存档。','export');break;
  case 'repair':storage.download(storage.raw('repair'),'待读取的旧存档');break;
  case 'import':$('openSave').click();break;
  case 'anchor':case 'backup':case 'rollback':
   try{ask(cmd,restoreEnvelope(storage.raw(cmd)))}
   catch(e){return fail('没有有效的存档快照。')}
   break;
  case 'new':ask('new');break;
  default:return;
 }
 if(audio)sound.play(audio);
 cues();if(persist)save(true);paint(false,true);
}
const dial=$('dial');
dial.addEventListener('pointerdown',e=>{
 if(e.button!==0||e.isPrimary===false)return;
 e.preventDefault();try{dial.setPointerCapture(e.pointerId)}catch(e){}
 holdStart(e.pointerId);
});
for(const kind of ['pointerup','pointercancel','lostpointercapture']){
 dial.addEventListener(kind,e=>{if(hold?.id===e.pointerId)stopHold()});
}
dial.addEventListener('contextmenu',e=>e.preventDefault());
dial.addEventListener('click',e=>{if(!e.detail&&!e.pointerType)playTap()});
document.addEventListener('click',e=>{
 const target=e.target.closest?.('button[data-do]');
 if(!target)return;
 act(target.dataset.do,target.getAttribute('aria-disabled')==='true');
});
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||locked||!visible)return;
 if(e.target.id==='frequency'&&e.key==='Enter'){e.preventDefault();act('tune');return}
 if(ui.popup||e.target.matches('input,textarea,select'))return;
 if(e.code==='Space'){
  e.preventDefault();if(!e.repeat)holdStart('key');return;
 }
 if(e.repeat)return;
 if(['1','2','3','4'].includes(e.key)){act('panel:'+(Number(e.key)-1));return}
 if(e.code==='KeyU')act('train:max');
 if(e.code==='KeyE')act('evolve');
});
document.addEventListener('keyup',e=>{if(e.code==='Space'&&hold?.id==='key')stopHold()});
window.addEventListener('blur',stopHold);
box.addEventListener('cancel',e=>{e.preventDefault();if(!locked)close()});
box.addEventListener('click',e=>{
 if(e.target!==box||locked)return;
 const rect=box.getBoundingClientRect();
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)close();
});
box.addEventListener('input',e=>{
 if(e.target.id!=='volume')return;
 s.prefs.volume=E.clamp(Number(e.target.value),0,100);
 $('loud').textContent=s.prefs.volume+'%';soundCache=null;sound.config(s.prefs);sound.prepare();
});
box.addEventListener('change',e=>{if(e.target.id==='volume'){save(true);sound.play('buy')}});
$('openSave').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  const envelope=await storage.readFile(file),data=E.decode(envelope.data);
  if(visible&&!locked)ask('import',{state:data,at:envelope.at});
 }catch(err){fail('无法导入。请选择本游戏导出的有效 JSON 存档。')}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else begin()});
window.addEventListener('pagehide',suspend);
window.addEventListener('pageshow',e=>{if(e.persisted&&!document.hidden&&!visible)begin()});
window.addEventListener('storage',e=>{
 if(e.key===storage.key+'.owner'&&visible&&!locked&&storage.lost())blocked();
});
begin();
setInterval(frame,45);
})(globalThis);
