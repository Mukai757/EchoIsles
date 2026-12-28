'use strict';
// Browser dependencies are used for tests only. The game itself has no network dependencies.
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const project = path.resolve(__dirname, '..');
const dir = process.env.ECHO_QA_DIR || path.join(project, 'qa-output');
const {chromium} = require('playwright');
const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].filter(Boolean);
async function launch(){
 const executablePath=candidates.find(x=>fs.existsSync(x));
 return chromium.launch({headless:true,executablePath,args:[
   '--disable-background-networking', '--disable-default-apps', '--disable-gpu',
   '--no-first-run', '--disable-component-update', '--disable-dev-shm-usage',
 ]});
}
function local(pth) {
 return pathToFileURL(path.resolve(project,pth)).href;
}
function file() {
 const found = fs.readdirSync(path.join(project,'dist')).find(x=>x.endsWith('.html'));
 assert.ok(found, 'Run node tools/build.cjs before testing');
 return local('dist/'+found);
}
async function view(browser, w=1440, h=900, extras={}) {
 const errors = [];
 const context=await browser.newContext({locale:'zh-CN',viewport:{width:w,height:h},deviceScaleFactor:1,acceptDownloads:true,...extras});
 const page=await context.newPage();
 page.on('pageerror',err=>errors.push(err.stack));
 page.on('console',event=>{if(event.type()==='error')errors.push(event.text())});
 await page.route(/^https?:\/\//, route=>{errors.push('Network request '+route.request().url());return route.abort()});
 const check=()=>assert.deepEqual(errors,[]);
 return {context,page,errors,check};
}
async function shot(page,name,opts={}) {
 fs.mkdirSync(dir,{recursive:true});
 await page.screenshot({path:path.join(dir,name+'.png'),animations:'disabled',...opts});
}
module.exports={assert,launch,local,file,view,shot,project,dir};
