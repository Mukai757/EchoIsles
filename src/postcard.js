(function(G){
'use strict';
// Nine miniature paintings. The three souvenirs share the sky, stone and
// creature brushes of the harbour but have their own framing and perspective.
const PI=Math.PI,T=2*PI,sin=Math.sin,cos=Math.cos,W=900,H=274,Y=185;
const silver='#eef4ff',gold='#f1cf92',inky='#0b1230',blue='#9bdfff';
const {Painter,random,beacon,keeper,sailboat,moon,temple,armillary,fluted,milk,shards,star,rayGem,palettes,crystal,city}=G.Stage.brushes;
function framed(p,x,y,k,draw){
 const g=p.g;g.save();g.translate(x,y);g.scale(k,k);draw();g.restore();
}
function firmament(p,c,phase,kind,rnd){
 p.box(0,0,W,H,p.grad(0,0,0,Y,[c[0],c[1],c[2],[.87,c[3]],c[4]]));
 p.glow(445,Y+41,248,c[4],.69);
 p.glow(233,50,176,c[11],.43);
 p.glow(805,91,175,c[9],.32);
 const g=p.g;g.save();g.scale(1,.55);milk(p,W,c,phase,.9);g.restore();
 for(let i=0;i<210;i++){
  const x=rnd()*W,y=rnd()*144;
  if(i%14) p.arc(x,y,.35+rnd()*.7,i%3?silver+'72':c[10]+'89');
  else {star(p,x,y,1.9+rnd()*3,silver,.84);p.glow(x,y,9,c[9],.72)}
 }
 // A different set of fixed stars threads each voyage.
 const base=kind%2?437:39;
 const stars=[];
 for(let k=0;k<8;k++){
  const x=base+k*53+rnd()*31,y=16+rnd()*62;
  if(k)p.line(...stars.slice(-2),x,y,silver+'65',.66);
  if(k%4===1)p.arc(x,y,7.6,null,blue+'aa',.67);
  star(p,x,y,k%2?6:2.8,silver);p.glow(x,y,12,c[9],.65);stars.push(x,y);
 }
 p.line(...stars.slice(2,4),...stars.slice(6,8),gold+'63',.61);
 for(let k=0;k<5;k++){
  const x=rnd()*790,y=45+rnd()*52,l=43+rnd()*111;
  p.line(x,y,x+l,y-l*.51,p.grad(x,y,x+l,y,[silver+'b9',silver+'00']),.78);
  p.arc(x,y,1.12,silver);
 }
 if(kind!==8){
  const [x,y,rad]=[[555,81,41],[670,66,38],[207,66,39],[483,101,49],[442,126,58],[397,94,56],[509,130,62],[512,75,46]][kind];
  moon(p,W,c,phase,x,y,rad);
 }
 for(let q=0;q<39;q++){
  const x=rnd()*865,y=74+rnd()*104,l=31+rnd()*199;
  p.line(x,y,x+l,y-5,p.grad(x,y,x+l,y,[c[4]+'00',silver+'55',c[4]+'00']),.8+rnd()*2);
 }
}
function horizon(p,c,rnd,cityLights){
 for(let j=0;j<3;j++)for(let side=0;side<2;side++){
  const g=p.g;g.save();if(side){g.translate(W,0);g.scale(-1,1)}
  const a=[0,Y+1],peaks=[];
  for(let k=0;k<24;k++){
   const t=k/23;
   const x=t*(527-47*j),y=Y-4-(1-t)*(45+82*rnd())*(1-j*.24)-rnd()*17;
   peaks.push([x,y]);a.push(x,y);
  }
  p.path([...a,533-47*j,Y+1],c[5+j],silver+'6a',.88);
  for(let i=1;i<23;i++){
   const [x,y]=peaks[i],[x1,y1]=peaks[i+1];
   if(y>y1-3)continue;
   p.path([x,y,x1,y1,x+25+rnd()*17,Math.min(Y,y1+39),x+4,y+15],silver+'24');
   if(j===0)p.path([x,y,x+4,y+6,x+7,y+4,x1-2,y1],silver+'57');
  }
  g.restore();
 }
 if(cityLights){
  for(let s=0;s<2;s++){
   const g=p.g;g.save();if(s){g.translate(W,0);g.scale(-1,1)}
   g.beginPath();g.rect(0,0,450,186);g.clip();
   g.translate(134,Y);g.scale(.6,.53);g.translate(-113,-450);
   city(p,1203,c);g.restore();
  }
 }
}
function bay(p,c,rnd,kind){
 const g=p.g;
 p.box(0,Y,W,H-Y,p.grad(0,Y,0,H,[c[3],c[6],c[7]]));
 // Reflect a real sliver of the painted skyline, rippling in narrow strips.
 const paper=document.createElement('canvas');
 paper.width=g.canvas.width;paper.height=Math.round(Y*g.canvas.width/W);
 paper.getContext('2d').drawImage(g.canvas,0,0);
 const d=paper.width/W;
 g.save();g.globalAlpha=.56;
 for(let i=0;i<69;i++){
  const y=Y+1.36*i;
  g.drawImage(paper,0,Math.floor((Y-2-i*2.2)*d),paper.width,Math.ceil(d*2.2),
   (rnd()-.5)*(3+i*.2),y,W,1.45);
 }
 g.restore();
 p.box(0,Y,W,H-Y,p.grad(0,Y,0,H,[c[9]+'53',c[9]+'22',c[8]+'aa']));
 p.line(0,Y,W,Y,c[10]+'ab',1.46);
 const x0=[555,670,307,483,442,397,509,512,435][kind];
 for(let i=0;i<1150;i++){
  const u=rnd(),x=rnd()*900,y=Y+u*u*90,shiny=Math.abs(x-x0)<94*(.65+u)*rnd();
  p.line(x,y,x+1+rnd()*(3.8+u*16),y,shiny?c[10]+'c9':i%3?silver+'48':c[8]+'79',.29+rnd()*1.16);
 }
 for(let i=0;i<15;i++){
  const x=x0+(rnd()-.5)*101,y=Y+4+rnd()*73;
  star(p,x,y,2+rnd()*4,c[10],.84);p.glow(x,y,10,c[9],.46);
 }
}
function frameCoast(p,c,rnd,kind){
 const g=p.g;
 for(let s=0;s<2;s++){
  g.save();if(s){g.translate(W,0);g.scale(-1,1)}
  const k=kind===7?(s?1.4:1.27):kind===8&&s?1.37:1;
  g.scale(k,1);
  p.path([0,199,31,207,72,213,112,219,166,221,189,235,217,244,264,256,296,278,0,278],c[8]);
  p.path([0,199,31,207,72,213,112,219,166,221,189,235,217,244,264,256,296,278,145,245,102,227,15,219],p.grad(0,201,0,258,[c[6],c[7],c[8]]));
  for(let j=0;j<14;j++){
   const x=j*9,y=210+j*1.35,h=19+rnd()*Math.max(13,131-j*9);
   p.path([x,y-h,x-8,y-h*.6,x-3,y-h*.62,x-11,y-h*.32,x-7,y-h*.32,x-15,y,x+15,y,x+8,y-h*.35,x+12,y-h*.32,x+4,y-h*.63,x+7,y-h*.6],c[8]);
  }
  for(let i=0;i<24;i++){
   const x=rnd()*225,y=211+x*.21+rnd()*23;
   const h=2+rnd()*6;
   p.path([x,y,x-1,y-h*1.2,x+1,y-1,x+3,y-h,x+3,y],c[6]);
   if(i%3===0){star(p,x,y,h*.59,c[9],.9);p.glow(x,y,7,c[9],.73)}
  }
  g.restore();
 }
}
function lanterns(p,c,rnd,start,count,span=165){
 for(let k=0;k<count;k++){
  const x=start+span*rnd(),y=27+rnd()*127,u=.31+rnd()*.54;
  framed(p,x,y,u,()=>{
   p.glow(0,0,23,c[10],.82);
   p.path([-5,-6,-2,-9,5,-7,5,2,2,7,-3,7,-5,2],p.grad(0,-9,0,7,['#da7946','#ffffbe','#ffc370']),gold,.74);
   p.line(-3,7,3,7,inky,1.6);p.line(0,8,0,12,gold,.88);
  });
 }
}
function coastLamp(p,x,y,k,c){
 p.path([x-k*79,y+6,x-k*49,y-6,x+k*51,y-5,x+k*87,y+8,x+k*30,y+13,x-k*49,y+11],c[7],c[5],1.1);
 beacon(p,W,c,x,y,k);
 shards(p,x+42*k,y+6,k*51,c);shards(p,x-58*k,y+4,k*41,c,73);
}
function ruins(p,x,y,u,c){
 const at=temple(p,W,c,x,y,u);armillary(p,at,c,3.8);
 shards(p,x-36*u,y+8*u,43*u,c);shards(p,x+65*u,y+5*u,52*u,c,834);
}
function lookout(p,x,y,k,c){
 framed(p,x,y,k,()=>{p.g.translate(-900*.748,-571);keeper(p,900,c,.45)});
}
// The old board hangs inside the new marble gateway. Each plank still carries
// two copper nail heads. A second station answers on the other side of the ring.
function oldHarbour(p,c){
 const cx=440,cy=97;
 framed(p,cx,cy,1,()=>{
  const g=p.g;
  p.glow(0,0,157,c[9],.77);p.arc(0,0,70,p.rad(0,0,71,[c[9],c[1],inky]),silver,1.34);
  for(const r of [52,60,77,83])p.arc(0,0,r,null,(r<70?c[9]:gold)+'90',.86);
  for(let i=0;i<40;i++){
   g.save();g.rotate(i*T/40);
   p.line(0,70,0,i%5?74:82,gold,i%5?.78:2.3);
   if(i%5===0)rayGem(p,0,80,3.9,7,c[9]);g.restore();
  }
  p.oval(0,0,148,31,null,c[9],1,.27);
  p.oval(0,0,169,36,null,c[10],1.32,-.31);
  for(const x of [-1,1]){
   star(p,x*142,x*42,8.6,silver);p.glow(x*142,x*42,15,blue,.7);
   star(p,-x*161,x*51,5,c[9]);
  }
  p.line(0,-110,0,88,silver+'98',.88);
  p.path([-51,0,-12,-10,0,-58,12,-10,51,0,12,10,0,58,-12,10],c[9]+'72',silver,.94);
  g.scale(.76,.76);crystal(p,c,.23,false,.54);
 });
 // A distant white tower, its apartments lit by the answering transmission.
 for(let i=0;i<3;i++){
  const x=159+40*i,y=104-18*(i%2);
  fluted(p,x,Y,Y-y,12,c);
  p.path([x-15,y,x,y-34,x+16,y],c[7],silver,.8);
  rayGem(p,x,y-17,3,8,c[9]);
  for(let j=y+12;j<Y-5;j+=11){
   p.box(x-3,j,6,8,c[7]);p.box(x-2,j,4,7,c[10]);p.glow(x,j+3,9,gold,.63);
  }
 }
 p.oval(199,94,73,18,null,c[9],1.46,-.24);
 star(p,199,52,8,silver);p.line(199,52,441,97,silver+'8e',1);
}
function priceBoard(p,c){
 const g=p.g;
 g.save();g.translate(716,145);
 for(const s of [-1,1]){
  const x=s*95;fluted(p,x,94,155,8,c);
  p.line(x,-64,0,-111,gold,1.25);
  p.path([x-12,-61,x,-82,x+12,-61],c[7],silver,.8);
  rayGem(p,x,-81,5,11,c[9]);p.glow(x,-81,17,c[9]);
  p.line(s*64,-78,s*64,-35,gold,1.24);
  for(let j=0;j<7;j++)p.oval(s*64,-74+6*j,1.7,3.6,null,gold,.88);
 }
 p.path([-114,-66,0,-118,115,-66,112,-59,0,-105,-112,-59],p.grad(-110,0,110,0,[c[6],silver,c[5]]),silver,.89);
 p.path([-34,-104,0,-120,34,-104,0,-82],c[7],gold,1.21);
 star(p,0,-103,19,silver);rayGem(p,0,-103,4,11,c[9]);
 p.glow(0,-103,22,c[9],.5);
 p.box(-83,-42,166,87,c[8]);
 const rnd=random(194);
 for(let row=0;row<3;row++){
  const y=-41+28*row;
  p.box(-81,y,162,27,p.grad(-80,0,80,0,['#4a2c32','#794538','#593036']));
  p.line(-81,y,81,y,'#eda46b',.84);
  for(let n=0;n<19;n++){
   const x=-79+rnd()*131,v=y+2+rnd()*23;
   p.line(x,v,x+4+rnd()*23,v+rnd()-.5,n%2?'#edbb7b47':'#2f1b3365',.46+rnd());
  }
  for(const x of [-74,74])p.arc(x,y+13,2.15,gold,'#48242d',.9);
 }
 g.fillStyle='#fff3d4';g.textAlign='center';g.font='bold 28px KaiTi, STKaiti, serif';g.fillText('时空深渊',0,-5);
 g.font='18px Georgia, serif';g.fillText('1.9.4',0,30);
 for(const x of [-44,44])star(p,x,24,6,c[10]);
 p.box(-96,92,192,6,c[6]);p.line(-96,91,96,91,silver);
 shards(p,85,93,49,c);shards(p,-94,91,36,c,71);
 g.restore();
}
function hourglass(p,x,y,u,c){
 const g=p.g;g.save();g.translate(x,y);g.rotate(.063);g.scale(u,u);
 p.glow(0,0,67,c[10],.65);
 for(const s of [-1,1]){
  g.save();g.scale(1,s);
  p.path([-29,-40,-22,-17,0,0,22,-17,29,-40],c[9]+'4c',silver,1.48);
  p.path([-20,-24,20,-24,16,-16,0,0,-16,-16],p.grad(0,-25,0,0,[silver,gold,'#e8856d']));
  p.path([-33,-46,-35,-40,35,-40,31,-47,0,-50],p.grad(-35,0,35,0,[c[7],silver,c[6]]),gold,1.22);
  p.line(-29,-38,-33,-3,c[10],1.11);p.line(29,-38,33,-3,c[10],1.11);
  g.restore();
 }
 p.oval(0,0,61,18,null,silver,.88,-.5);
 star(p,0,0,14,silver);g.restore();
}
function crossing(p,c,kind,rnd){
 const {whale,island,ship,birds}=G.Islets;
 switch(kind){
  case 0: // A ferry stopped half a length before the quay.
   sailboat(p,475,222,1.8,c,.17);sailboat(p,642,197,.66,c,.5);
   framed(p,121,-47,.68,()=>birds(p,W,c,2.92,false));break;
  case 1: // A call from the whale reaches a much younger voice.
   whale(p,405,94,1.28,2.58,c);whale(p,243,111,.51,3.78,c);
   sailboat(p,472,211,.79,c,1.61);sailboat(p,589,219,.51,c,.96);break;
  case 2: // Wishes are kept in hourglasses beneath the floating town.
   island(p,511,123,.95,.28,c);island(p,674,87,.48,1,c);
   hourglass(p,355,133,.68,c);hourglass(p,276,108,.4,c);hourglass(p,299,147,.27,c);
   lanterns(p,c,rnd,105,9);sailboat(p,494,226,.59,c,.9);break;
  case 3: // Two versions of the last boat, forty years apart.
   p.g.save();p.g.translate(900,0);p.g.scale(-1,1);p.g.globalAlpha=.7;
   ship(p,319,93,.9,2.32,c);p.g.restore();
   ship(p,363,123,1.09,.4,c);sailboat(p,495,208,.6,c,3);break;
  case 4: // Sixteen bells and three sea lanes split at sunrise.
   framed(p,388,-85,.84,()=>birds(p,W,c,1.4,false));
   for(let i=0;i<16;i++){
    const a=(i+.5)*PI/16,y=143-110*sin(a);
    rayGem(p,449+218*cos(a),y,2.9,6.7,c[10]);p.glow(449+218*cos(a),y,11,c[10],.56);
   }
   sailboat(p,379,227,1.29,c,4.08);sailboat(p,504,216,1.12,c,2.1);sailboat(p,463,193,.41,c,1);
   lanterns(p,c,rnd,115,9);lanterns(p,c,rnd,665,10);break;
  case 5:
   whale(p,393,95,.68,4.23,c);ship(p,596,107,.77,.4,c);island(p,242,93,.6,.16,c);
   sailboat(p,425,224,1.08,c,.17);break;
  case 6:
   ship(p,462,128,1.38,1.43,c);sailboat(p,291,216,.81,c,.14);sailboat(p,641,202,.61,c,.91);
   framed(p,548,-122,.94,()=>birds(p,W,c,1.92,false));lanterns(p,c,rnd,131,11,224);lanterns(p,c,rnd,598,9,212);break;
  case 7:
   sailboat(p,488,216,1.04,c,.28);sailboat(p,371,203,.64,c,.3);sailboat(p,597,224,1.3,c,.9);
   whale(p,629,86,.55,2.83,c);whale(p,551,97,.21,2.81,c);break;
  case 8:
   sailboat(p,383,221,.96,c,1);sailboat(p,512,204,.51,c,3);break;
 }
}
function quay(p,x,y,w,c){
 const r=random(83);
 p.path([x,y,x+w,y,x+w+9,y+7,x+w+5,y+9,x+w+12,y+21,x+w+1,y+40,x,y+42],c[8]);
 for(let i=0;i<3;i++){
  let q=x;
  while(q<x+w){
   const b=Math.min(18+r()*42,x+w-q),j=y+2+i*7;
   p.box(q,j,b-1,6.5,i===0?c[6]:c[7]);
   p.line(q,j,q+b-.8,j,c[5],.77);
   if(i===0&&r()>.68)p.line(q+1,j+2,q+7,j+2,silver+'68',.89);
   q+=b;
  }
 }
 p.line(x,y,x+w,y,silver+'b6',1.5);
}
function brokenArc(p,x,y,u,c){
 framed(p,x,y,u,()=>{
  fluted(p,12,0,138,10,c);fluted(p,-17,0,81,9,c);
  p.path([-39,-141,-7,-140,-12,-157,7,-142,39,-145,42,-132,-37,-132],c[5],silver,.97);
  p.line(-25,-131,-25,-111,c[10]);rayGem(p,-25,-104,5,11,c[9]);
  p.glow(-25,-104,19,c[9]);shards(p,12,3,56,c,71);shards(p,-25,1,31,c,173);
 });
}
function foreground(p,c,kind,rnd){
 frameCoast(p,c,rnd,kind);
 if(kind===8){quay(p,596,240,250,c);priceBoard(p,c)}
 else if(kind===1)brokenArc(p,785,227,.8,c);
 else if(kind===4)brokenArc(p,775,225,.77,c);
 else if(kind===6)brokenArc(p,802,221,.57,c);
 else if(kind!==7)ruins(p,776,227,.7,c);
 if(kind===8||kind===1)shards(p,91,224,104,c);
 else if(kind===3)brokenArc(p,127,222,.94,c);
 else if(kind===5)ruins(p,123,225,.85,c);
 else coastLamp(p,kind===7?184:140,218,kind===7?.88:kind===0?.82:.53,c);
 if(kind===7) {
  lookout(p,699,243,1.13,c);shards(p,794,228,57,c);
 }else if(kind!==8){
  lookout(p,675,254,.72,c);
 }
 if(kind===6){quay(p,62,248,260,c);lookout(p,171,245,.84,c)}
 shards(p,48,235,57,c,31);shards(p,839,241,61,c,158);
 for(let j=0;j<52;j++){
  const x=j%2?rnd()*286:610+rnd()*288,y=229+rnd()*45;
  star(p,x,y,rnd()*3,c[9],.81);p.glow(x,y,8,c[9],.24);
 }
}
function printEdge(p,h,full){
 const g=p.g;
 g.save();g.strokeStyle=(full?gold:blue)+'b6';g.lineWidth=.83;g.strokeRect(10,10,W-20,h-20);
 g.strokeStyle=silver+'59';g.lineWidth=.58;g.strokeRect(13,13,W-26,h-26);
 for(let j=0;j<4;j++){
  g.save();g.translate(j%2?W:0,j>1?h:0);g.scale(j%2?-1:1,j>1?-1:1);
  p.path([10,69,10,10,78,10,69,13,41,13,13,41,13,62],inky+'a3',gold,.86);
  p.line(22,10,10,22,silver,.75);
  star(p,22,22,12,silver);rayGem(p,22,22,2.1,4.2,blue);
  g.restore();
 }
 if(full) for(let j=0;j<2;j++){
  const y=j?h-11:11;
  p.path([423,y,450,y-6,477,y,450,y+6],inky,gold,.73);star(p,450,y,8,silver);
 }
 g.restore();
}
let cache=null;
function paint(canvas,kind){
 if(!canvas||canvas._kind===kind)return;
 const width=canvas.width,g=canvas.getContext('2d'),d=width/W;
 if(cache&&cache.kind===kind&&cache.canvas.width===width){
  g.drawImage(cache.canvas,0,0);canvas._kind=kind;return;
 }
 const img=document.createElement('canvas');img.width=width;img.height=Math.round(H*d);
 const ctx=img.getContext('2d'),phase=kind>5?[4,0,5][kind-6]:kind;
 ctx.scale(d,d);ctx.lineJoin='round';ctx.lineCap='round';
 const p=new Painter(ctx),rnd=random(2895+kind*441),c=palettes[phase];
 firmament(p,c,phase,kind,rnd);horizon(p,c,rnd,kind!==8);
 if(kind===8)oldHarbour(p,c);
 bay(p,c,rnd,kind);crossing(p,c,kind,rnd);foreground(p,c,kind,rnd);
 p.box(0,0,W,H,p.rad(448,141,486,['#01051700',[.61,'#01051700'],'#02081e70']));
 printEdge(p,H,false);
 cache={kind,canvas:img};g.drawImage(img,0,0);canvas._kind=kind;
}
function postcard(canvas,index){paint(canvas,index+6)}
function ribbon(canvas,index){paint(canvas,index)}
function souvenir(id){
 const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=860;
 const g=canvas.getContext('2d'),item=G.Atlas.endings[id],p=new Painter(g),r=random(41);
 g.save();g.scale(2,2);g.lineCap='round';
 p.box(0,0,W,430,p.grad(0,266,W,430,['#111b39','#1d2d51','#101835']));
 for(let j=0;j<144;j++){
  const x=r()*900,y=276+r()*147;if(x>150&&x<750)continue;
  if(j%5)p.arc(x,y,.43+r()*.61,silver+'75');else star(p,x,y,1.8+3*r(),silver,.6);
 }
 for(let j=0;j<2;j++){
  g.save();g.translate(j?819:81,347);
  for(const r of [37,43,58,72])p.arc(0,0,r,null,blue+'30',.75);
  p.oval(0,0,68,13,null,gold+'87',1,j?-.7:.7);
  g.rotate(PI/8);
  for(let k=0;k<8;k++){
   g.rotate(T/8);
   p.path([0,-51,8,-14,0,-3,-8,-14],silver+'10',blue+'62',.72);
  }
  star(p,0,0,16,silver);rayGem(p,0,0,4,7.6,blue);g.restore();
 }
 p.line(0,H,900,H,gold,.96);
 for(let k=0;k<2;k++){
  const x=k?555:345,dir=k?1:-1;
  p.line(x,303,x+dir*136,303,p.grad(x,0,x+dir*136,0,[gold,gold+'00']),.67);
  star(p,x,303,7,gold);
 }
 g.restore();
 postcard(canvas,id);
 g.textAlign='center';g.fillStyle='#fff2cf';g.font='bold 48px STKaiti, KaiTi, serif';g.fillText(item[1],900,624);
 g.fillStyle='#e2ebff';g.font='29px "Microsoft YaHei",sans-serif';
 const story=[...item[2]],mid=Math.ceil(story.length/2);
 const cuts=story.map((v,i)=>'，。！？”'.includes(v)?i+1:0).filter(i=>i>0&&Math.abs(i-mid)<13&&story[i]!=='”');
 const cut=cuts.sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))[0]||mid;
 g.fillText(story.slice(0,cut).join(''),900,686,1200);g.fillText(story.slice(cut).join(''),900,732,1200);
 g.fillStyle='#b4dfff';g.font='26px "Microsoft YaHei",sans-serif';
 g.fillText('时空编织者  ·  回声群岛    /    '+item[0]+'    '+['Ⅰ','Ⅱ','Ⅲ'][id],900,799);
 g.save();g.scale(2,2);printEdge(p,430,true);g.restore();
 return canvas;
}
function save(id){
 souvenir(id).toBlob(blob=>{
  if(!blob)return;
  const a=document.createElement('a');a.download='回声群岛·'+G.Atlas.endings[id][1]+'.png';a.href=URL.createObjectURL(blob);
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),45000);
 },'image/png');
}
G.Postcard={postcard,ribbon,save,souvenir};
})(globalThis);
