(function(G){
'use strict';
const {cos,sin,PI}=Math;
const bronze='#68699b',gold='#ebca92',pale='#f2f5ff',aqua='#a9f6ff',deep='#101737';
const paths=new Map();
function path(p,d,fill=null,stroke=null,line=1){
 let obj=paths.get(d);
 if(!obj){obj=new Path2D(d);paths.set(d,obj)}
 const g=p.g;
 if(fill){g.fillStyle=fill;g.fill(obj)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke(obj)}
}
function whale(p,x,y,f,t,c){
 const g=p.g;
 g.save();g.translate(x,y);g.scale(f,f);g.rotate(sin(t*.47)*.064-.12);
 const underside=p.grad(0,-5,4,35,['#5e95c9','#aae0f2','#d6f6ff']);
 const back=p.grad(0,-39,0,20,['#adcafa','#445494','#233070','#4d70b7']);
 const shades=p.grad(-95,-35,-54,29,['#708cca','#2b3060','#577bbb']);
 // The fluke rolls independently of the spine.
 g.save();g.translate(-77,-8);g.rotate(sin(t*1.21)*.31-.1);
 path(p,'M5 0Q-12-12-14-25C-19-40-37-36-45-49Q-47-28-22-19Q-43-19-48-30C-48-12-38-6-17-11Q-7 1 4 6Z',shades,aqua,1.1);
 path(p,'M-43-45Q-30-34-21-23M-46-25Q-36-17-20-15',null,'#87e2db91',.95);
 g.restore();
 path(p,'M-12-19Q-16-32-46-40Q-34-42-21-38L-6-23',shades,aqua,.8);
 path(p,'M-87-17Q-64 3-31-12C4-35 59-45 84-19Q95-4 83 10Q61 43 9 30Q-15 26-37 10Q-68 9-83-3Z',back,'#b0ecdc',1.1);
 path(p,'M85-7C48 22 1 15-30 9Q6 39 42 31Q82 24 85-7Z',underside);
 path(p,'M85-7C48 22 1 15-30 9',null,pale,1.5);
 path(p,'M28 15Q51 19 76 4M23 19Q47 26 73 11M19 23Q45 30 65 19',null,'#3d8999',1.2);
 path(p,'M-49-3Q-29-4-12-17Q34-38 72-24',null,'#8bdfdb98',1);
 p.arc(58,-4,4,deep,gold,.95);p.arc(59,-5,1.8,pale);p.glow(59,-4,9,aqua,.58);
 // A soundless bell, stitched to the constellation on her coat.
 path(p,'M-19-18Q-5-6-12 22M-15-19Q-2-7-9 23',null,'#efba72',1.45);
 p.arc(-7,3,5,bronze,gold,1.5);p.arc(-7,3,2,aqua);
 const marks=[[-73,-8],[-49,3],[-27,-4],[-9,3],[14,-15],[26,-5],[47,-20],[67,-15],[58,-4]];
 for(let j=1;j<marks.length;j++){
  p.line(...marks[j-1],...marks[j],'#dbe9ff99',.87);
  p.star(...marks[j],j%2?4.2:3,pale,.96);
 }
 path(p,'M-71-6Q-56-9-52-14L-44-17M-75-2Q-55 5-47 11M46-22Q53-24 68-18',null,aqua,.81);
 for(let i=0;i<22;i++){
  const a=-3+i*2.41;
  const b=-15+7*sin(i*3.63)+3*cos(i*.71);
  p.star(a,b,1.6+1.45*sin(i*1.23),i%3?aqua:pale,.83,i);
 }
 g.save();g.translate(-11,22);g.rotate(-.06+sin(t*1.4)*.16);
 p.line(0,-1,0,22,gold,.8);p.oval(0,24,3.5,5,gold,pale,.7);p.glow(0,23,13,gold,.72);
 g.restore();
 g.save();g.translate(21,8);g.rotate(sin(t*1.07)*.25+.14);
 path(p,'M9 3C3 28-17 41-39 37Q-21 28-13 12Q-7-7 9 3Z',shades,'#a3ecde',1.2);
 path(p,'M1 10Q-8 29-28 34M-6 9Q-14 26-28 31',null,'#6cc6c2',.85);
 g.restore();
 for(let i=0;i<13;i++){
  const q=(t*.3+i*.166)%1;
  const j=sin(i*3);
  const u=33+q*j*(32+10*q),v=-32-q*41+q*q*24;
  p.star(u,v,2+(i%3),pale,1-q,t*.1+i);p.glow(u,v,7,aqua,.5*(1-q));
 }
 g.restore();
}
function island(p,x,y,f,t,c){
 const g=p.g;g.save();g.translate(x,y+sin(t*.6)*4);g.scale(f,f);
 const {fluted,star,rayGem,shards}=G.Stage.brushes;
 p.glow(0,-25,98,c[9],.29);
 const cliff=p.grad(0,0,0,66,[c[5],c[7],deep]);
 p.path([-74,1,-46,37,-29,26,-16,59,-5,41,11,65,23,23,33,37,53,15,69,2],cliff,pale,.7);
 p.path([-63,5,-46,36,-42,15,-32,24,-6,42,10,62,4,15,42,18,52,5],c[7]);
 p.path([-16,57,-24,18,-11,27,-4,7,1,23],c[5]);
 p.path([12,61,19,14,10,8,35,5,25,17,48,13,34,35,23,20],c[6]);
 p.path([-74,2,-34,-13,36,-13,69,0,19,10,-35,9],p.grad(0,-14,0,13,[pale,c[5],c[6]]),gold,.9);
 p.line(-47,2,38,2,gold,1.18);
 for(const s of [-1,1]){
  fluted(p,24*s,-3,54,4.1,c);
  fluted(p,39*s,-4,s===1?26:37,3.8,c,true);
  p.line(25*s,-11,25*s,-72,gold,.67);
  shards(p,51*s,-1,23,c,6);
 }
 p.path([-23,-1,-19,-11,19,-11,23,-1],bronze,gold,1);
 path(p,'M-15-59H15C15-42 0-42 0-35Q15-27 15-15H-15Q-15-27 0-35C0-42-15-42-15-59Z',c[7],pale,1.5);
 p.path([-10,-52,10,-52,0,-38],gold);p.path([-12,-17,0,-26,12,-17],gold);
 p.arc(0,-32+(t*8)%7,1.5,pale);p.glow(0,-36,31,c[10],.49);
 p.path([-28,-61,0,-81,28,-61],cliff,pale,1.15);star(p,0,-76,12,pale);
 p.arc(0,-73,3,gold);p.line(-23,-56,23,-56,gold,1.64);
 p.oval(0,-70,49,9,null,pale,1.1,-.15);
 for(let i=0;i<14;i++){
  const u=-58+i*8.8,off=(t*.22+i*.34)%1,v=18+off*64;
  p.line(u,v,u,v+8,c[10]+Math.floor((1-off)*152+12).toString(16).padStart(2,'0'),1);
  p.star(u,v+8,3+(i%3),pale,1-off,.14);
 }
 rayGem(p,-10,56+sin(t)*3,5,12,c[9]);
 g.restore();
}
function ship(p,x,y,f,t,c){
 const g=p.g;g.save();g.translate(x,y+5*sin(t*.61));g.scale(f,f);g.rotate(-.14+cos(t*.9)*.04);
 const {star,rayGem}=G.Stage.brushes;
 const sail=p.grad(-40,-60,0,15,['#eef6ff',c[3],'#a3a2ec',c[6]]);
 const hull=p.grad(0,10,0,53,[c[6],c[8],deep]);
 // The late boat. Three triangular sails, a cut-crystal keel and a curving spray of stars.
 p.glow(0,0,89,c[11],.44);
 p.oval(0,10,91,21,null,'#d3eeff80',.88,-.17);
 for(const [mast,top,width] of [[-55,-26,28],[-19,-68,41],[22,-50,38],[55,-31,22]]){
  p.line(mast,top-9,mast,22,gold,1.78);
  p.path([mast,top+2,mast+width,11,mast+3,9],sail,pale,1.04);
  p.path([mast,top+2,mast+width*.51,0,mast+width,11],c[6],pale,.56);
  p.line(mast+4,top+15,mast+8,7,gold,1.3);
  p.path([mast-1,top+2,mast-width*.6,13,mast-3,12],c[2],pale,.92);
  rayGem(p,mast,top-5,2.4,5,c[9]);p.glow(mast,top-5,11,c[9],.48);
 }
 path(p,'M-88 6Q-55 25 12 18L68 15Q89 8 103-6Q86 29 50 37L-29 43L-67 32Z',hull,gold,1.9);
 path(p,'M-87 7Q-53 37 19 29Q81 23 101-5',null,pale,1.45);
 p.line(-74,15,-84,-8,gold,1.28);
 p.path([-86,-9,-54,-3,-79,-1],c[9]);
 for(let i=-2;i<=2;i++){
  const u=i*18-4,v=27+7*cos(i*.9);
  p.arc(u,v-1,2.35,c[10]);p.glow(u,v,9,c[10],.66);
  p.line(u,v+7,u,v+16+4*(i%2),gold,.76);
  rayGem(p,u,v+17+4*(i%2),2.41,5,aqua);
 }
 p.arc(-16,-4,11,deep,gold,1.51);
 star(p,-16,-4,10,pale,1,t*.12);p.glow(-16,-4,19,c[9],.63);
 for(let j=0;j<17;j++){
  const v=(t*.33+j*.17)%1;
  p.star(-64-70*v,30+11*sin(j*3.4+v*5),3+j%2,c[9],1-v,t*.21);
 }
 g.restore();
}
function birds(p,w,c,t,bright){
 const g=p.g;
 const u=Math.min(1.2,w/900);
 for(let i=0;i<6;i++){
  const a=i*.91;
  const px=w*(.055+i*.035)+7*sin(t*.13+a),py=194+(i%2)*11+sin(a)*24+8*cos(t*.57+a);
  g.save();g.translate(px,py);g.scale(u*(1+i*.1),u*(1+i*.1));g.rotate(-.07);
  const y=-(4+sin(t*2.47+i)*5.6);
  p.path([-6,0,-16,y,1,-2,5,-1,12,y*.75,9,-1,2,1,-7,1],bright?'#ffe8ba':'#182d49');
  p.line(2,-1,11,-1,bright?'#f4d29a':'#284666',.75);
  g.restore();
 }
}
function dawn(p,w,c,t){
 const g=p.g;birds(p,w,c,t,true);
 for(let i=0;i<12;i++){
  const v=(i*.287+t*.026)%1,f=.43+(i%4)*.13;
  const x0=i%2?.617+.023*i:.18+.021*i;
  const y0=425-269*v;
  g.save();g.translate(x0*w+7*cos(t*.5+i),y0);g.scale(f,f);g.rotate(.18*sin(i+t*.52));g.globalAlpha=Math.min(1,(1-v)*6,v*10);
  p.glow(0,-6,23,'#ffbc57',.7);
  p.path([-8,-12,0,-19,8,-12,5,2,0,6,-5,2],c[6],pale,.9);p.path([-5,-11,0,-16,5,-11,0,2],'#fff2be');p.line(-4,3,5,2,bronze,1.9);
  p.oval(0,-3,2.8,3.8,'#fff8c1');p.star(1,-3,8,'#ffefac');
  g.restore();
 }
}
function paint(p,w,c,t,phase,open){
 const f=Math.min(1.12,w/940);
 if(phase===0){
  if(open>=4)birds(p,w,c,t,false);
 }else if(phase===1){
  whale(p,w*.181+10*sin(t*.13),220+7*sin(t*.72),f*.89,t,c);
  whale(p,w*.797,248,f*.42,t+5,c);
 }else if(phase===2){
  island(p,w*.183,244,f*.86,t,c);
  island(p,w*.821,258,f*.51,t+2.4,c);
 }else if(phase===3){
  ship(p,w*.177,216,f*.94,t,c);
 }else if(phase===4)dawn(p,w,c,t);
 else{
  whale(p,w*.179,222+4*sin(t*.41),f*.72,t,c);
  ship(p,w*.827,240,f*.64,t+3,c);
 }
}
G.Islets={paint,whale,island,ship,birds,dawn};
})(globalThis);