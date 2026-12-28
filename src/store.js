(function(G){
'use strict';
// Keep a stable key across editions. A second open window may inspect the game but cannot overwrite a newer session.
const MAX_FILE = 512*1024;
function unpack(raw) {
 if (typeof raw !== 'string' || !raw.trim() || raw.length > MAX_FILE) throw Error('存档为空或超出大小限制');
 const obj=JSON.parse(raw.replace(/^\uFEFF/,''), (k,v)=>{
   if(k==='__proto__'||k==='prototype'||k==='constructor') throw Error('存档包含无效字段');
   if(typeof v==='number'&&!Number.isFinite(v)) throw Error('无效数字');
   return v;
 });
 if(!obj || typeof obj!=='object' || Array.isArray(obj)) throw Error('存档结构无效');
 return obj;
}
class Vault {
 constructor(key,schema){
  this.key=key;
  this.schema=schema;
  this.pid=Math.random().toString(32).slice(2)+Date.now().toString(32);
  this.disk=null;
  this.blocked=false;
  this.lastWrite=0;
  this.lastBackup=0;
  this.cache=Object.create(null);
  this.usingBackup=false;
  this.damaged=false;
  try {
   const d=G.localStorage;
   this.disk=d;
   d.setItem(this.key+'.probe','ok');
   d.removeItem(this.key+'.probe');
  } catch(e){this.memory()}
 }
 memory(){
  // Read-only storage can still contain a perfectly good save. Preserve it in
  // the session cache and keep any newer, unsaved progress there for export.
  if(!this.disk)return;
  for(const slot of ['save','anchor','backup','rollback','repair']){
   const k=this.key+'.'+slot;
   try{
    if(!(k in this.cache)){
     const v=this.disk.getItem(k);if(v!==null)this.cache[k]=v;
    }
   }catch(e){}
  }
  try{
   const lease=JSON.parse(this.disk.getItem(this.key+'.owner'));
   if(lease?.id===this.pid)this.disk.removeItem(this.key+'.owner');
  }catch(e){}
  this.disk=null;
 }
 raw(slot='save'){
  const key=this.key+'.'+slot;
  try{return this.disk?this.disk.getItem(key):this.cache[key]||null}catch(e){return this.cache[key]||null}
 }
 put(slot,body){
  const key=this.key+'.'+slot;
  this.cache[key]=body;
  try {
   if(!this.disk)return false;
   this.disk.setItem(key,body);
   return true;
  }catch(e){this.memory();return false}
 }
 claim(force=false){
  const now=Date.now();
  let lease;
  try{lease=JSON.parse(this.raw('owner'))}catch(e){}
  if(!force && lease && lease.id!==this.pid && Number(lease.at)>now-11000 && Number(lease.at)<now+12000) {
   this.blocked=true;
   return false;
  }
  this.blocked=false;
  this.put('owner',JSON.stringify({id:this.pid,at:now}));
  return true;
 }
 lost(){
  let lease;
  try{lease=JSON.parse(this.raw('owner'))}catch(e){}
  return !!(lease&&lease.id!==this.pid);
 }
 release(){
  if(this.lost())return;
  const key=this.key+'.owner';
  delete this.cache[key];
  try{this.disk?.removeItem(key)}catch(e){}
 }
 stringify(data,at=Date.now()){
  return JSON.stringify({game:this.key,schema:this.schema,at,data});
 }
 parse(raw){
  const envelope=unpack(raw);
  if(envelope.game!==this.key||envelope.schema!==this.schema||typeof envelope.data!=='object'||!envelope.data||!Number.isSafeInteger(envelope.at)||envelope.at<1)throw Error('该文件不是当前版本的存档');
  return envelope;
 }
 load(decode){
  this.usingBackup=false;
  this.damaged=false;
  for(const slot of ['save','backup','anchor']){
   const raw=this.raw(slot);
   if(!raw)continue;
   try{
    const {data,at}=this.parse(raw);
    const state=decode(data);
    this.usingBackup=(slot!=='save');
    return {state,at,slot};
   }catch(e){
    this.damaged=true;
    if(slot==='save'&&!this.raw('repair'))this.put('repair',raw);
   }
  }
  return null;
 }
 write(data,at=Date.now(),hold=false){
  if(this.blocked||this.lost())return false;
  const old=this.raw('save');
  if(!hold&&old&&at-this.lastBackup>=60000){
   try{this.parse(old);this.put('backup',old)}catch(e){}
   this.lastBackup=at;
  }
  const ok=this.put('save',this.stringify(data,at));
  this.lastWrite=at;
  return ok;
 }
 anchor(data,at=Date.now()){
  if(this.blocked||this.lost())return false;
  return this.put('anchor',this.stringify(data,at));
 }
 download(raw,label){
  if(!raw)return false;
  const file=new Blob([raw],{type:'application/json;charset=utf-8'});
  const anchor=document.createElement('a');
  anchor.href=URL.createObjectURL(file);
  const date=new Date();
  const name=new Date(date.valueOf()-date.getTimezoneOffset()*60000).toISOString().slice(0,19).replaceAll(':','-');
  anchor.download=label+'-'+name+'.json';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(anchor.href),45000);
  return true;
 }
 async readFile(file){
  if(!file||!file.size||file.size>MAX_FILE)throw Error('请选择小于 512 KB 的 JSON 存档');
  return this.parse(await file.text());
 }
}
G.SV={Vault};
if(typeof module!=='undefined') module.exports=G.SV;
})(globalThis);
