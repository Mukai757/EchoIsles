'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,'src',f),'utf8');
const files=['atlas','engine','store','audio','icons','islets','stage','postcard','ui','cards','dialogs','app'];
const js=files.map(name=>{
 const code=read(name+'.js');
 new vm.Script(code,{filename:name+'.js'});
 if(/<\/script\b/i.test(code))throw Error('Raw closing tag in '+name);
 return '\n/* '+name+' */\n'+code+'\n';
}).join('');
const output=read('index.html').replace('/*CSS*/',()=>read('style.css')).replace('/*SCRIPTS*/',()=>js);
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
const out=path.join(root,'dist','时空编织者·回声群岛.html');
fs.writeFileSync(out,output,'utf8');
console.log(path.basename(out),Buffer.byteLength(output),'bytes');
