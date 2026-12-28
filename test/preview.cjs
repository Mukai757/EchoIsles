'use strict';
const {assert,launch,file,view,shot}=require('./driver.cjs');
(async()=>{
 const b=await launch();
 try{
 const {page,check,errors}=await view(b,1440,900,{reducedMotion:'reduce'});
 await page.goto(file());
 await page.waitForTimeout(400);
 if(errors.length)console.error(errors.slice(0,4));
 check();
 for(const [width,height] of [[1440,900],[1280,720],[1920,1080],[1040,720],[390,844],[320,660]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(230);
  const probe=await page.evaluate(()=>({
   html:[document.body.scrollHeight,document.documentElement.scrollWidth],
   scene:document.getElementById('sea').getBoundingClientRect().toJSON(),
   errs:Array.from(document.querySelectorAll('body *')).filter(el=>el.getBoundingClientRect().height&&el.scrollWidth>el.clientWidth+4&&el.clientWidth&&el.namespaceURI.includes('xhtml')&&el.tagName!=='BUTTON'&&getComputedStyle(el).display!=='inline').map(e=>[e.tagName,e.className,e.id,e.clientWidth,e.scrollWidth]).slice(0,10)
  }));
  assert.equal(probe.html[1],width);assert.deepEqual(probe.errs,[]);
  console.log('PASS layout',width+'x'+height);
  await shot(page,'view'+width,{fullPage:width<901});
 }
 check();
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
