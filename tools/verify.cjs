'use strict';
const path=require('node:path'),{spawnSync}=require('node:child_process');
const cwd=path.resolve(__dirname,'..'),js=process.execPath;
const scripts=['tools/build.cjs','test/engine.cjs','test/sim.cjs','test/endurance.cjs'];
if(!process.argv.includes('--unit'))scripts.push(
 'test/play.cjs','test/recovery.cjs','test/layout.cjs','test/preview.cjs',
 'test/postcards.cjs','test/stage.cjs','test/scenes.cjs','test/art.cjs','test/gallery.cjs'
);
for(const script of scripts){
 console.log('\n> node '+script);
 const r=spawnSync(js,[path.join(cwd,script)],{cwd,stdio:'inherit',windowsHide:true,shell:false});
 if(r.error)throw r.error;
 if(r.status!==0)process.exit(r.status??1);
}
console.log('\nAll checks passed.');
