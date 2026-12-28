(function(G){
'use strict';
// Gentle FM bells over a generative pentatonic score. All voices are created locally.
const note=n=>440*Math.pow(2,(n-69)/12);
const scales=[
 [45,52,57,60,64,71,74,76,81,83],
 [41,48,53,57,60,67,72,76,79,81],
 [43,50,55,59,62,69,74,79,81,83],
 [40,47,52,55,59,66,69,74,76,79],
 [38,45,50,53,57,64,67,72,76,81],
 [41,48,53,57,60,67,72,76,79,81],
 [48,55,60,64,67,74,76,79,83,86],
 [43,50,55,59,62,69,74,79,81,86],
];
class Soundscape {
 constructor(){this.ctx=null;this.fx=true;this.music=false;this.visible=true;this.gain=.55;this.next=0;this.beat=0;this.chime=0;this.phase=0;this.lastTap=-1;}
 prepare(){
  if(!this.fx&&!this.music)return;
  if(!this.ctx){
   try{
    const C=G.AudioContext||G.webkitAudioContext;
    if(!C)return;
    const c=this.ctx=new C();
    const master=this.master=c.createGain();
    this.bgm=c.createGain();this.sfx=c.createGain();
    const compressor=c.createDynamicsCompressor();
    compressor.threshold.value=-15;compressor.ratio.value=5;
    this.bgm.connect(master);this.sfx.connect(master);master.connect(compressor);compressor.connect(c.destination);
    // Stereo, decaying room impulse, independent send levels.
    const reverb=c.createConvolver();
    const imp=c.createBuffer(2,Math.ceil(c.sampleRate*2.8),c.sampleRate);
    for(let i=0;i<2;i++){
     const a=imp.getChannelData(i);
     for(let j=0;j<a.length;j++){
      const s=j/a.length;
      a[j]=(Math.random()*2-1)*Math.pow(1-s,3.7)*Math.min(1,j/950);
     }
    }
    reverb.buffer=imp;
    for(const [chan,amt] of [[this.sfx,.25],[this.bgm,.6]]){
     const wet=c.createGain();wet.gain.value=amt;
     chan.connect(wet);wet.connect(reverb);
    }
    reverb.connect(master);
    this.sync();
   }catch(e){this.ctx=null;return}
  }
  if(this.ctx?.state==='suspended'&&this.visible)this.ctx.resume().catch(()=>{});
 }
 sync(){
  if(!this.ctx)return;
  const c=this.ctx,t=c.currentTime;
  this.master.gain.setTargetAtTime(this.visible?this.gain:0,t,.06);
  this.sfx.gain.setTargetAtTime(this.fx?1:0,t,.015);
  this.bgm.gain.setTargetAtTime(this.music?.67:0,t,.24);
 }
 config({fx,music,volume}){
  this.fx=!!fx;this.music=!!music;
  this.gain=Math.max(0,Math.min(1,volume/100));
  this.sync();
 }
 focus(on){
  this.visible=on;this.sync();
  if(this.ctx&&this.ctx.state==='running'&&!on){
   const c=this.ctx;
   setTimeout(()=>{if(!this.visible)c.suspend().catch(()=>{})},260);
  }
  if(on&&this.ctx)this.prepare();
 }
 tone(bus,hz,start,duration,attack,level,wave='sine',end=0,pan=0){
  const c=this.ctx,o=c.createOscillator(),v=c.createGain();
  o.type=wave;o.frequency.setValueAtTime(hz,start);
  if(end>0)o.frequency.exponentialRampToValueAtTime(end,start+duration);
  v.gain.setValueAtTime(0,start);
  v.gain.linearRampToValueAtTime(level,start+attack);
  v.gain.exponentialRampToValueAtTime(.000025,start+duration);
  o.connect(v);
  if(pan&&c.createStereoPanner){
   const p=c.createStereoPanner();p.pan.value=pan;v.connect(p).connect(bus);
  }else v.connect(bus);
  o.start(start);o.stop(start+duration+.03);
 }
 bell(bus,n,t,a=.09,d=1.6,pan=0){
  const f=note(n);
  this.tone(bus,f,t,d,.006,a,'sine',f*.998,pan);
  this.tone(bus,f*2.01,t,d*.4,.003,a*.21,'sine',f*1.997,pan);
  this.tone(bus,f*3.83,t,d*.14,.002,a*.078,'sine',0,pan);
 }
 play(kind,weight=0){
  if(!this.fx||!this.ctx||this.ctx.state!=='running'||!this.visible)return;
  const t=this.ctx.currentTime+.008,b=this.sfx;
  const chord=(arr,step=.08,volume=.075,length=1.6)=>arr.forEach((v,i)=>this.bell(b,v,t+i*step,volume,length,(i/arr.length-.5)*.65));
  switch(kind){
   case 'tap':{
    if(t-this.lastTap<.047)return;
    this.lastTap=t;
    const notes=[69,76,81,83,84,88,86,81,79,76];
    const n=notes[Math.floor((this.chime++ + weight*3)%notes.length)];
    this.tone(b,178,t,.16,.002,.080,'sine',60);
    this.bell(b,n,t,.048,.52,.25*Math.sin(this.chime));
    break;
   }
   case 'event':chord([81,88,91,95,100],.06,.048,1.5);break;
   case 'radio':{
    const motifs=[[67,76,71],[69,72,74,67,69],[69,65,65,65,67,65,74,72],[67,65,65,74,65,74,67,69],[77,76,74,72,67]];
    const pattern=motifs[weight]||motifs[0];
    this.tone(b,1190,t,.19,.02,.023,'sine',347);
    pattern.forEach((n,i)=>{
     this.tone(b,note(n),t+.22+i*.134,.125,.008,.038,'sine',note(n+.05),Math.sin(i*.34)*.28);
    });
    this.bell(b,pattern.at(-1)+12,t+.3+pattern.length*.134,.047,1.9);
    break;
   }
   case 'buy':chord([62,69,74],.042,.06,.78);break;
   case 'collect':chord([72,76,79,84],.066,.065,1.3);break;
   case 'power':this.tone(b,64,t,.84,.012,.16,'triangle',128);chord([57,64,69,71,76,81],.076,.058,1.7);break;
   case 'portal':this.tone(b,180,t,2.4,.01,.14,'sine',45);chord([86,83,81,79,76,71,69,64,57],.095,.075,2.4);break;
   case 'award':chord([67,72,76,79,84,88],.095,.056,2.1);break;
   case 'ending':chord([45,52,57,64,69,71,72,76,81,83,88],.168,.1,4.8);break;
   case 'fail':this.tone(b,174,t,.15,.005,.065,'sine',118);break;
   default:this.tone(b,738,t,.077,.004,.03,'sine',565);
  }
 }
 tick(phase){
  this.phase=phase||0;
  if(!this.ctx||!this.music||!this.visible||this.ctx.state!=='running')return;
  const t=this.ctx.currentTime;
  if(t<this.next)return;
  this.next=Math.max(t+.06,this.next+.695);
  const i=this.beat++,b=this.bgm,ch=scales[Math.floor(i/8)%scales.length];
  if(i%8===0){
   for(const j of [0,2,3,4]){
    const f=note(ch[j]),dur=9.4;
    this.tone(b,f,this.next,dur,1.5,j===0?.088:.045,'sine',f*1.002,.42*Math.cos(j));
    this.tone(b,f*.996,this.next+.068,dur,1.85,.022,'sine',f*.999,-.5*Math.sin(j));
   }
  }
  const pattern=[5,0,4,6,0,7,0,4,5,0,0,8,7,0,0,4,6,0,7,0,4,0,5,6,7,0,6,0,5,4,0,0];
  const p=pattern[i%pattern.length];
  if(p)this.bell(b,ch[p]+(this.phase%2?0:-12),this.next,.034,3.8,.34*Math.cos(i*.7));
  if(i%2===0&&this.phase>=2)this.tone(b,note(ch[i%4?1:0])*.5,this.next,1.5,.071,.055,'sine');
 }
}
G.Soundscape=Soundscape;
})(globalThis);
