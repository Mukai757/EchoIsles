(function(G){
'use strict';
// 回声群岛 · 月汐。The landscape, stone dial, and luminous foreground are
// separate canvases. Expensive sky noise and shadow geometry are baked on resize.
const PI=Math.PI,T=2*PI,cos=Math.cos,sin=Math.sin,sq=x=>x*x;
const H=640,Y=450;
const pearl='#eef4ff',ice='#83dfff',ink='#0b1330',sand='#d8b77c',light='#fff1cf';
const palettes=[
 // Deep space, penumbra, air, mist, horizon, three ridges, basalt, light, lamp, nebula
 ['#070e2b','#17275b','#4364a6','#819ddb','#ffd7ca','#7376ae','#454a83','#242d59','#0b1431','#89e7ff','#ffdea1','#b692fb'],
 ['#050f28','#11305c','#296e94','#61b8d1','#d3eeef','#5787b0','#304e7a','#202d5d','#0b1532','#71f3f4','#fbe0ad','#7d90fa'],
 ['#170e36','#432767','#854d9c','#db88ac','#ffe7bc','#a0649c','#673f78','#352456','#181535','#ffdbab','#ffdb85','#ff9abc'],
 ['#0e0927','#2e194e','#5b3d90','#9b63a7','#ef9f99','#744989','#512d68','#341e51','#110e2c','#d5b3ff','#ffbf90','#ca81cd'],
 ['#152251','#344485','#7774b3','#ed97ad','#ffefc3','#ac769b','#745081','#432c63','#181736','#ffdaa1','#fff1a3','#ffa1bd'],
 ['#031129','#103354','#247280','#6ab2b3','#f5e9c1','#5984a0','#335878','#1f385c','#0a1731','#92ffdd','#f7e0a5','#85a4f8']
];
function random(seed){
 let a=seed>>>0;return ()=>{a=(1664525*a+1013904223)>>>0;return a/4294967296};
}
function rgb(hex){
 const x=parseInt(hex.slice(1),16);return [x>>16,x>>8&255,x&255];
}
function mix(a,b,t){
 const p=rgb(a),q=rgb(b);return '#'+p.map((x,i)=>Math.round(x+(q[i]-x)*t).toString(16).padStart(2,'0')).join('');
}
function col(c,a){
 return c+Math.round(Math.max(0,Math.min(1,a))*255).toString(16).padStart(2,'0');
}
function stops(g,list){
 list.forEach((v,i)=>Array.isArray(v)?g.addColorStop(v[0],v[1]):g.addColorStop(i/(list.length-1),v));
 return g;
}
class Painter {
 constructor(ctx){this.g=ctx;}
 grad(x,y,X,Y,list){return stops(this.g.createLinearGradient(x,y,X,Y),list)}
 rad(x,y,r,list){return stops(this.g.createRadialGradient(x,y,0,x,y,r),list)}
 box(x,y,w,h,c){this.g.fillStyle=c;this.g.fillRect(x,y,w,h)}
 path(a,fill,stroke=null,width=1,closed=true){
  const g=this.g;g.beginPath();g.moveTo(a[0],a[1]);
  for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);
  if(closed)g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
 }
 line(x,y,X,Y,c,w=1){
  const g=this.g;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke();
 }
 arc(x,y,r,f,st,w=1,a=0,b=T){
  const g=this.g;g.beginPath();g.arc(x,y,r,a,b);
  if(f){g.fillStyle=f;g.fill()}
  if(st){g.lineWidth=w;g.strokeStyle=st;g.stroke()}
 }
 oval(x,y,r,q,f,st,w=1,rotation=0){
  const g=this.g;g.beginPath();g.ellipse(x,y,r,q,rotation,0,T);
  if(f){g.fillStyle=f;g.fill()}
  if(st){g.lineWidth=w;g.strokeStyle=st;g.stroke()}
 }
 glow(x,y,r,c,a=.65){
  this.box(x-r,y-r,r*2,r*2,this.rad(x,y,r,[col(c,a),[.24,col(c,a*.46)],[.57,col(c,a*.14)],col(c,0)]));
 }
 star(x,y,r,c,alpha=1,rot=0){
  const g=this.g;g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha*=alpha;
  this.path([0,-r,r*.13,-r*.14,r*.82,0,r*.13,r*.15,0,r,-r*.13,r*.15,-r*.82,0,-r*.13,-r*.14],c);
  g.restore();
 }
}
function matte(W,H,d){
 const canvas=document.createElement('canvas');canvas.width=Math.ceil(W*d);canvas.height=Math.ceil(H*d);
 const g=canvas.getContext('2d');g.scale(d,d);g.lineJoin='round';g.lineCap='round';
 return {canvas,p:new Painter(g)};
}
const paths=new Map();
function path(p,d,fill,edge,width=1){
 let a=paths.get(d);
 if(!a){a=new Path2D(d);paths.set(d,a)}
 const g=p.g;
 if(fill){g.fillStyle=fill;g.fill(a)}
 if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(a)}
}
function star(p,x,y,r,c=pearl,alpha=1,angle=0){
 p.star(x,y,r,c,alpha,angle);
 p.star(x,y,r*.63,c,alpha*.75,angle+PI/4);
}
function rayGem(p,x,y,rx,ry,shade,lit=pearl){
 const g=p.g;g.save();g.translate(x,y);g.scale(rx,ry);
 p.path([0,-1,1,0,0,1,-1,0],shade);
 p.path([0,-1,0,.03,-1,0],lit);p.path([1,0,0,1,0,.03],col(ink,.48));
 p.path([0,-1,.42,0,0,1,-.42,0],col(lit,.42));g.restore();
}
// Six-octave, seeded dust field. The rift in the middle runs across the
// star cloud. Coordinates are in scene units, independent of pixel density.
function milk(p,w,c,phase,resolution){
 const r=random(2194+phase*7141),m=new Float32Array(256*256);
 for(let i=0;i<m.length;i++)m[i]=r();
 const noise=(x,y)=>{
  const i=Math.floor(x),j=Math.floor(y);let fx=x-i,fy=y-j;
  fx*=fx*(3-2*fx);fy*=fy*(3-2*fy);
  const x0=i&255,x1=(i+1)&255,a=(j&255)<<8,b=((j+1)&255)<<8;
  return (m[a+x0]*(1-fx)+m[a+x1]*fx)*(1-fy)+(m[b+x0]*(1-fx)+m[b+x1]*fx)*fy;
 };
 const f=(x,y)=>noise(x,y)*.44+noise(x*2.1,y*2.1)*.247+noise(x*4.7,y*4.7)*.141+
  noise(x*9.4,y*9.4)*.09+noise(x*18.8,y*18.8)*.052+noise(x*38,y*38)*.03;
 const h=360,scale=Math.min(.94,Math.max(.65,resolution),1080/w),nx=Math.ceil(w*scale),ny=Math.ceil(h*scale);
 const field=document.createElement('canvas');field.width=nx;field.height=ny;
 const g=field.getContext('2d'),image=g.createImageData(nx,ny),a=image.data;
 const blue=rgb(c[9]),violet=rgb(c[11]);
 const band=u=>297-313*u+sin(u*6.3-.74)*27+sin(u*10.3+.8)*13;
 for(let ix=0;ix<nx;ix++){
  const u=ix/nx,x=u*w/62,y0=band(u);
  for(let iy=0;iy<ny;iy++){
   const y=iy/scale,frac=y/65,d=y-y0;
   const warp=noise(x*.74,frac*.78)-.5;
   const main=f(x+warp*.97,frac+.16*x+warp*.56);
   const line=d+warp*74+17*(main-.5);
   const v=(f(x*1.46+7.7,frac*2.4+warp+.3)+main)*.5;
   const fall=1/(1+sq(line/62));
   const knot=1/(1+sq((line+14)/22));
   const dust=Math.max(0,(.615-main)*3.8)/(1+sq((line+2)/10));
   const base=Math.max(.01,main*2.5-.64)*fall*.59;
   const glow=knot*Math.max(0,v*6-2.35)*.35+Math.max(0,main-.56)*1.6*fall;
   const alpha=Math.min(.94,(base+glow)*(.92+r()*.16)*(1-dust*.63));
   const amt=Math.min(1,Math.max(0,(v-.27)*2.4+line*.007));
   const white=Math.min(.91,glow*.87+Math.max(0,main-.62)*.48);
   const bias=(y>295?(360-y)/65:1)*(.58+.42*Math.min(1,Math.abs(u-.51)/.19));
   const at=4*(iy*nx+ix);
   for(let k=0;k<3;k++)a[at+k]=((blue[k]*(1-amt)+violet[k]*amt)*(1-white)+255*white)*(.71+.29*main);
   a[at+3]=Math.max(0,alpha)*bias*184;
  }
 }
 g.putImageData(image,0,0);
 p.g.drawImage(field,0,0,w,h);
 p.g.save();p.g.globalCompositeOperation='screen';
 for(let i=0;i<w*5;i++){
  const x=r()*w,along=band(x/w),y=i%4?along+(r()+r()+r()-1.5)*92:r()*323;
  if(y<3||y>340)continue;
  const power=Math.pow(r(),8),size=.34+power*1.14,lum=.12+r()*.61;
  const color=i%11===0?c[10]:i%4===0?c[9]:i%5===0?c[11]:pearl;
  p.box(x,y,size,size,col(color,lum));
  if(power>.8 && i%4===0){
   p.glow(x,y,4+r()*9,color,lum*.61);
   p.arc(x,y,.7+r()*.38,pearl);
   if(i%3===0)star(p,x,y,r()*5.4+2.5,color,lum+.18);
  }
 }
 p.g.restore();
}
const maps=[
 [[.055,117],[.107,164],[.185,141],[.223,186],[.262,173],[.185,141],[.167,92],[.107,164]],
 [[.93,180],[.887,226],[.825,207],[.78,260],[.717,222],[.825,207]],
 [[.74,91],[.686,148],[.718,177]]
];
function constellation(p,w,c,points,dim=0){
 const g=p.g;
 points.forEach(([u,y],i)=>{
  const x=w*u;
  if(i){
   const [u1,b]=points[i-1];p.line(x,y,w*u1,b,col(c[9],.57-dim),.91);
   if(i%3===0){g.setLineDash([1.8,5]);p.line(x,y,x+(x-u1*w)*.51,y+(y-b)*.51,col(c[10],.44),.8);g.setLineDash([])}
  }
 });
 points.forEach(([u,y],i)=>{
  const x=w*u,major=i===2||i===points.length-1;
  p.glow(x,y,major?21:10,c[9],major?.54:.36);
  p.arc(x,y,major?2.7:1.58,pearl);
  if(major){star(p,x,y,9.1,pearl);p.arc(x,y,6,null,col(c[10],.68),.75)}
 });
}
function moon(p,w,c,phase,x=w*.815,y=137,r=phase===4?42:phase===3?49:39){
 const g=p.g,s=random(9917);
 g.save();g.translate(x,y);
 p.glow(0,0,r*2.65,phase===4?c[10]:c[9],.47);
 for(const a of [1.18,1.26,1.52]){
  p.arc(0,0,r*a,null,col(a<1.2?c[10]:pearl,.36),.67);
 }
 for(let i=0;i<32;i++){
  const a=i*T/32;
  p.line(cos(a)*r*1.18,sin(a)*r*1.18,cos(a)*r*(i%4?1.22:1.34),sin(a)*r*(i%4?1.22:1.34),col(pearl,.58),.75);
 }
 const bright=phase===4;
 if(bright){
  for(let j=0;j<24;j++){
   const h=r*(j%6===0?2.26:j%3===0?1.97:1.63);
   g.save();g.rotate(j*T/24);
   p.path([-1,r,0,h,1,r],p.grad(0,r,0,h,[c[10],col(pearl,.22)]));
   g.restore();
  }
 }
 g.save();g.beginPath();g.arc(0,0,r,0,T);g.clip();
 p.arc(0,0,r,p.grad(-r,-r,r,r,bright?['#fff9d1','#ffe99c','#ffae7c']:['#a59bd0','#ebf8ff','#f9fcff']));
 if(!bright)for(let i=0;i<110;i++){
  const a=s()*T,l=Math.sqrt(s())*r;
  p.arc(l*cos(a),l*sin(a),r*(.005+s()*.1),col(c[6],s()*.11));
 }
 if(!bright){
  const shadow=phase===3?.04:phase===1?.61:phase===5?.79:.46;
  p.arc(-r*shadow,-r*shadow*.58,r*.986,p.rad(-r*.44,-r*.3,1.46*r,[c[0],c[1],mix(c[2],c[11],.33)]));
 }
 g.restore();
 p.arc(0,0,r,null,col(light,.92),1.28);
 if(phase===3){
  p.glow(-2,0,r*1.7,c[11],.22);
  p.arc(.46*r,.26*r,r*.52,p.grad(0,-r*.22,0,r,[c[5],c[7]]),col(c[10],.87),1.5);
 }
 const edge=bright?c[10]:pearl;
 g.rotate(-.39);g.beginPath();g.ellipse(0,0,r*1.78,r*.31,0,-.73,PI+.53);
 g.strokeStyle=col(edge,.77);g.lineWidth=.97;g.stroke();
 rayGem(p,r*1.52,r*.17,3,5,c[10]);star(p,r*.75,r*.63,10,light);p.glow(r*.75,r*.63,25,edge,.69);
 g.restore();
}
function sky(p,w,c,phase,d){
 p.box(0,0,w,H,p.grad(0,0,0,Y,[c[0],[.32,c[1]],[.58,c[2]],[.83,c[3]],c[4]]));
 p.glow(w*.5,Y+28,445,c[4],.62);
 p.glow(w*.07,225,242,c[11],.18);
 p.glow(w*.97,310,249,c[9],.19);
 milk(p,w,c,phase,d);
 for(const line of maps)constellation(p,w,c,line);
 moon(p,w,c,phase);
 const n=random(402);
 for(let i=0;i<6;i++){
  const x=w*(.04+n()*.89),y=20+n()*207,len=48+n()*93;
  p.line(x,y,x+len,y-len*.59,p.grad(x,y,x+len,y-len*.59,[col(pearl,.86),col(c[9],0)]),.82);
  p.glow(x,y,8,pearl,.36);p.arc(x,y,1.14,pearl);
 }
}
function clouds(p,w,c){
 const r=random(42),g=p.g;
 // Ragged, broken highlights instead of uniformly rounded cloud lobes.
 for(let i=0;i<39;i++){
  const y=242+r()*152;
  const near=(y-235)/196;
  const dir=i%2?1:-1;
  const x=(dir===1?0:w)+dir*(r()*.38-.06)*w;
  const len=(.05+r()*.38)*w;
  const wide=9+r()*35;
  const cap=r()*.85;
  const t=[];
  for(let j=0;j<=74;j++){
   const f=j/74;
   const a=Math.sin(f*PI);
   const h=(.57+.2*sin(f*15+cap*3)+.14*sin(f*27+3)+.06*sin(f*57)+.05*r())*wide*a;
   t.push(x+dir*f*len,y-h-(1-f)*wide*.3);
  }
  const base=mix(c[2],c[11],near*.49);
  const edge=mix(c[3],c[4],near);
  const a=.13+r()*.25;
  p.path([...t,x+dir*len*.87,y+3,x,y+9],p.grad(x,y-wide,x,y+8,[col(edge,.29),col(base,a),col(base,.04)]));
  p.path(t,null,col(edge,.19+near*.19),.5+r()*1.1,false);
  for(let z=0;z<6;z++){
   const x0=x+r()*len*dir;
   p.line(x0,y+z*1.5,x0+dir*(r()*len*.4),y+z*1.5+r(),col(edge,r()*.19),.4+r());
  }
 }
}
function mountains(p,w,c){
 const r=random(73);
 for(let layer=0;layer<3;layer++){
  const bottom=Y+1;
  const b=[c[5],c[6],c[7]][layer];
  for(let side=0;side<2;side++){
   const g=p.g;g.save();if(side){g.translate(w,0);g.scale(-1,1)}
   const n=layer===0?11:9;
   for(let i=n;i>=-1;i--){
    const frac=i/(n+1);
    const x=frac*w*.48;
    const y=bottom-Math.pow(1-frac,.78)*(107+r()*122)*(1-layer*.24)-r()*25;
    const peakX=x+r()*32-16;
    const left=x-w*.1-r()*32,right=x+w*.095+r()*63;
    const h=bottom-y;
    const a=[left,bottom];
    for(let k=1;k<=8;k++)a.push(left+(peakX-left)*k/8,y+h*(1-k/8)+r()*h*.12);
    a.push(peakX,y);
    const tips=[];
    for(let k=1;k<12;k++){
     const f=k/12;
     const yy=y+h*Math.pow(f,.72)+r()*h*.065;
     const xx=peakX+(right-peakX)*f;
     a.push(xx,yy);tips.push([xx,yy]);
    }
    a.push(right,bottom);
    const base=mix(b,c[3],.018+r()*.105);
    p.path(a,p.grad(0,y,0,Y,[base,mix(b,c[3],.48)]));
    p.path([peakX,y,peakX+8,y+h*.27,peakX+2,y+h*.24,peakX+12,y+h*.71,peakX+32,y+h*.96,...tips.slice(0,10).reverse().flat()],col(mix(c[3],c[4],.4),.09+layer*.018));
    p.path([peakX,y,...tips.slice(0,7).flat()],null,col(pearl,.46-layer*.068),.95,false);
    for(let j=0;j<5;j++){
     const [a1,a2]=tips[j];
     p.path([a1,a2,a1-5,a2+5,a1+7+r()*19,a2+h*.24],col(c[3],r()*.13));
     if(j<3 && layer===0)p.path([peakX,y,a1,a2,a1-7,a2+5,a1-3,a2+6,a1-18,a2+14],col(pearl,.13+r()*.13));
    }
   }
   g.restore();
  }
 }
 p.box(0,Y-70,w,70,p.grad(0,Y-70,0,Y,[col(c[4],0),col(c[3],.14),col(c[4],.31)]));
}
function stone(p,x,d,c){
 return p.grad(x,0,x+d,0,[mix(c[7],c[5],.6),[.16,c[5]],[.19,mix(c[6],pearl,.56)],[.54,mix(c[5],pearl,.72)],[.59,pearl],[.88,mix(c[5],pearl,.86)],[.91,c[5]],c[6]]);
}
// Coastal aqueduct, surviving chapels, and the harbor observatories.
function city(p,w,c){
 const g=p.g,r=random(1707),rim=mix(pearl,c[9],.43);
 for(const side of [0,1]){
  g.save();if(side){g.translate(w,0);g.scale(-1,1)}
  const x0=w*(side?.252:.267);
  // Far viaducts standing in the mist.
  for(let k=0;k<2;k++){
   const n=k?11:8,step=w*(k?.405:.296)/n,top=Y-(k?19:62)-(side?14:0);
   const tone=k?c[7]:mix(c[6],c[3],.52);
   for(let i=0;i<n;i++){
    if(k===0&&((i===1&&!side)||i===n-2))continue;
    const x=i*step;
    p.arc(x+step*.5,top+step*.51,step*.5,null,tone,step*.15,PI,T);
    p.box(x-step*.062,top,step*.14,Y-top,tone);
    p.box(x-2,top-1,step+5,3,tone);
    p.line(x,top-2,x+step,top-2,col(rim,.49),.75);
    if(!k)p.line(x+step*.063,top+4,x+step*.063,Y,col(rim,.34),1.25);
    if(i%2===1){
     p.box(x-1.1,top-9,2.2,8,tone);p.arc(x,top-10,1.3,c[10]);p.glow(x,top-10,6,c[10],.56);
    }
   }
  }
  for(let i=0;i<40;i++){
   const x=r()*w*.36;
   const h=r()*(27+44*(1-x/w/.36)),a=4+r()*12,y=Y-h;
   const wall=mix(c[7],c[6],r()*.49);
   p.path([x-a/2,Y,x-a/2,y+2,x,y-a*(i%4?.7:1.53),x+a/2,y+2,x+a/2,Y],wall);
   p.line(x-a/2,y+2,x-a/2,Y,col(rim,.25),.85);
   for(let y2=y+4;y2<Y;y2+=5.5)if(r()>.4)p.box(x-a*.18,y2,1.3,2.4,col(c[10],r()*.7+.22));
  }
  p.glow(x0,Y-45,98,c[9],.22);
  for(const q of [-3,3,-2,2,-1,1,0]){
   const size=1-Math.abs(q)/4.8,v=q===0;
   const x=x0+q*(v?11:13),h=(side?73:62)*(.61+.39*size);
   const y=Y-h-(v?14:q%2?0:10),b=v?16:6+r()*3;
   const wall=mix(c[7],c[6],.18+r()*.39);
   p.box(x-b,y,b*2,Y-y,wall);
   p.box(x-b,y,b*.28,Y-y,col(c[3],.52));
   p.box(x-b-1,y-4,2*b+2,6,c[7]);
   if(v){
    p.arc(x,y-4,b+1,p.grad(x-b,y,x+b,y,[c[3],c[6],c[7]]),col(c[9],.38),.95,PI,T);
    for(const f of [-.58,0,.58])p.oval(x,y-5,b*Math.abs(f)+.05,b,null,col(rim,.43),.9);
    p.box(x-b+1,y-4,b*2-2,b,wall);
    p.oval(x,y-b-3,b*1.76,7,null,col(c[10],.79),.9,-.32);
    rayGem(p,x,y-b-12,3.8,9,c[9]);star(p,x,y-b-12,7.1);
   }else{
    p.path([x-b,y-4,x,y-3*b,x+b,y-4],c[7],col(c[3],.67),.84);
    p.line(x,y-b*2,x,y-3.9*b,c[6],1);
    p.arc(x,y-3.9*b,1.1,c[10]);
   }
   p.line(x-b-1,y-3,x+b+1,y-3,col(c[10],.78),.78);
   for(let k=-1;k<=1;k++){
    const a=x+b*k*.49;
    p.path([a-1.3,y+17,a-1.3,y+5,a,y+3,a+1.3,y+5,a+1.3,y+17],k===0?light:c[10]);
    if(v)p.glow(a,y+8,10,c[10],.32);
   }
  }
  p.path([0,Y-27,w*.1,Y-24,w*.19,Y-11,w*.28,Y-9,w*.34,Y-2,w*.38,Y-4,w*.41,Y,0,Y],c[7]);
  for(let i=0;i<58;i++){
   const x=r()*w*.37,py=Y-4-r()*3;
   p.glow(x,py,5,c[10],.16+r()*.26);p.arc(x,py,.4+r(),c[10]);
  }
  g.restore();
 }
}
function water(p,w,c){
 const r=random(317),g=p.g;
 // Cast the actual skyline back onto the water before painting the moving surface.
 const source=g.canvas,ref=matte(w,165,1);
 ref.p.g.translate(0,165);ref.p.g.scale(1,-1);
 ref.p.g.drawImage(source,0,source.height*(Y-212)/H,source.width,source.height*212/H,0,0,w,165);
 p.box(0,Y,w,H-Y,p.grad(0,Y,0,H,[mix(c[3],c[4],.4),[.11,c[3]],[.21,c[5]],[.54,c[6]],c[8]]));
 g.save();g.globalAlpha=.58;
 for(let i=0;i<164;i++){
  const dx=(r()-.5)*(5+i*.34);
  g.drawImage(ref.canvas,0,i,w,1,dx,Y+i,w,1.24);
 }
 g.restore();
 p.box(0,Y,w,H-Y,p.grad(0,Y,0,H,[col(c[9],.3),col(c[2],.21),col(c[8],.86)]));
 p.line(0,Y,w,Y,col(c[4],.78),1.3);
 for(let i=0;i<w*2.8;i++){
  const t=r(),y=Y+t*t*(H-Y),x=r()*w;
  const span=(.7+r()*1.3)*(5+t*t*23);
  const value=r();
  const color=value<.45?c[8]:value<.75?c[3]:value<.91?c[4]:c[9];
  p.line(x,y,x+span,y+.22,col(color,(.04+r()*.2)*(.48+t)),.25+r()*(.72+t*1.35));
 }
 for(const [x,wide,color] of [[.5,.056,c[9]],[.164,.022,c[10]],[.266,.012,c[10]],[.742,.015,c[10]],[.835,.021,pearl]]){
  for(let i=0;i<230;i++){
   const u=r(),f=(r()+r()+r()-1.5);
   const v=w*(x+f*wide*(.6+u*2.5)),y=Y+u*u*185;
   const a=(.12+r()*.62)*(1-u*.82)*Math.max(0,1-Math.abs(f)*.76);
   const len=2+r()*(8+u*u*30);
   p.line(v-len*.5,y,v+len*.5,y,col(color,a),.4+r()*1.1+u);
  }
 }
}
function pine(p,x,y,h,shade,light,r){
 const g=p.g;
 p.line(x,y,x,y-h,shade,Math.max(.8,h*.029));
 const n=Math.max(4,Math.floor(h/5.7));
 for(let k=1;k<=n;k++){
  const f=k/n;
  const d=h*(.014+f*.158);
  const py=y-h+f*h*.82;
  for(const sign of [-1,1]){
   const w=d*sign*(.64+.47*r());
   p.path([x,py-h*.125,x+w*.39,py-h*.019,x+w*.32,py-h*.012,x+w,py+h*.05,x+w*.54,py+h*.039,x+w*.79,py+h*.08,x+w*.29,py+h*.046,x,py+h*.07],shade);
   if(sign===1&&r()<.47)p.line(x+w*.52,py+h*.012,x+w,py+h*.049,col(light,.34),Math.max(.52,h*.005));
  }
 }
}
function terrain(p,w,c,side,layer){
 const g=p.g,r=random(38+layer+side*9);
 const deep=layer?c[8]:mix(c[7],c[8],.38);
 const v=side?1:-1;
 const pY=side?(layer?573:521):(layer?605:533);
 const far=layer?(side?.315:.23):(side?.24:.258);
 const slope=layer?(side?44:85):55;
 g.save();if(side){g.translate(w,0);g.scale(-1,1)}
 const contour=[0,pY-slope];
 for(let i=0;i<32;i++){
  const x=far*w*i/31;
  const y=pY-slope*(1-i/31)+sin(i*.36)*5+r()*5;
  contour.push(x,y);
 }
 contour.push(w*(far+.02),pY+12,w*(far+.012),pY+17,w*(far+.064),pY+31,w*(far+.083),pY+56,w*(far+.126),pY+75);
 const body=layer?[...contour,far*w+w*.25,H+80,-8,H+80]:[...contour.slice(0,72),-8,pY+(layer?52:20)];
 p.path(body,p.grad(0,pY-36,0,pY+44,[mix(deep,c[6],.14),deep,mix(deep,c[0],.35)]));
 if(!layer){
  p.line(-5,pY+21,far*w,pY+21,deep,3.1);
  for(let i=0;i<65;i++){
   const x=r()*w*far;
   p.line(x,pY+23+r()*16,x+r()*46,pY+24+r()*12,col(deep,r()*.14),.6);
  }
 }
 // Angular shale and pale rim lighting.
 for(let i=2;i<contour.length-3;i+=2){
  const x=contour[i],y=contour[i+1],X=contour[i+2],Y=contour[i+3];
  const d=8+r()*23;
  p.path([x,y,X,Y,X-d*.2,Y+d,x-6,y+d*.54],col(c[5],.04+r()*.14));
  p.line(x,y,X,Y,col(c[3],.16+r()*.32),.45+r()*.95);
 }
 for(let i=0;i<(layer?13:28);i++){
  const f=r()*.69;
  const x=f*far*w,y=pY-slope*(1-f)+r()*14;
  const h=(layer?63+r()*150:23+r()*92)*(1-f*.86);
  if(f>.26)continue;
  if(!side&&layer&&f>.33)continue;
  pine(p,x,y,h,deep,c[3],r);
 }
 for(let i=0;i<500;i++){
  const f=r(),x=f*far*w,y=pY-slope*(1-f)+sin(31*f*.36)*5+2+r()*11;
  const h=(1.5+r()*8)*(layer?1:.66);
  p.line(x,y,x+r()*5-1,y-h,i%7?deep:col(c[3],.37),.65+r()*1.1);
 }
 for(let i=0;i<(layer?22:8);i++){
  const f=r(),x=f*far*w,y=pY-slope*(1-f)+r()*19;
  const color=i%3?c[9]:c[11];p.glow(x,y,4+r()*7,color,.39);p.arc(x,y,.5+r()*1.3,color);
 }
 g.restore();
}
function shards(p,x,y,h,c,seed=37){
 const g=p.g,r=random(seed);
 for(const dir of [-1,1,-.5,.48,0]){
  g.save();g.translate(x+dir*h*.19,y);g.rotate(dir*(.33+r()*.41));
  const len=h*(1-r()*.19-Math.abs(dir)*.46),wid=len*.14;
  const top=dir<0?c[9]:mix(c[11],pearl,.53);
  p.path([-wid,0,-wid,-len*.76,0,-len,wid,-len*.74,wid,0],p.grad(0,-len,0,0,[top,c[5],c[8]]),col(c[9],.65),.6);
  p.path([-wid,-len*.76,0,-len,wid,-len*.74,0,-len*.6],top);
  p.path([-wid,-len*.76,0,-len,0,-len*.6],pearl);
  p.path([-wid,-len*.76,0,-len*.6,0,0,-wid,0],col(c[6],.46));
  p.line(0,-len*.6,0,-5,col(pearl,.78),.72);
  p.glow(0,-len*.76,len*.62,top,.3);g.restore();
 }
}
// The lamp was rebuilt from the foundations of a moon observatory.
function beacon(p,w,c,x=.145*w,y=514,u=Math.min(1.1,w/842)){
 const g=p.g,r=random(1194);g.save();g.translate(x,y);g.scale(u,u);
 const wall=stone(p,-26,52,c),shadow=mix(c[6],c[8],.6);
 const blue=p.grad(-25,0,24,0,[c[7],c[6],c[2],mix(c[9],c[3],.56)]);
 p.path([-54,6,-41,-18,37,-18,50,4,39,13,-36,12],wall,shadow,1);
 p.path([-29,-14,-14,-128,13,-128,29,-14],wall,shadow,1.4);
 for(const dir of [-1,1]){
  g.save();g.scale(dir,1);
  p.path([18,-14,11,-122,17,-115,21,-73,25,-58,27,-52,36,-43,39,-14],dir===1?mix(c[5],pearl,.87):c[5],c[7],1.32);
  p.path([18,-14,12,-117,15,-114,23,-49,34,-38,33,-14],col(c[7],.46));
  p.path([30,-10,33,-50,36,-64,39,-46,43,-10],dir===1?pearl:c[5],c[7],1.12);
  p.path([30,-10,33,-50,36,-64,36,-17],col(c[5],.66));
  p.line(36,-46,36,-23,c[10],1);
  rayGem(p,30,-37,2,5,c[9]);g.restore();
 }
 // Center slit, diamond rose, and a lit arch door.
 p.path([-6,-59,-5,-102,0,-111,5,-102,6,-59,0,-46],shadow,sand,1.3);
 p.path([-2.4,-63,-2.4,-98,0,-104,2.4,-98,2.4,-63,0,-54],c[9]);
 p.glow(0,-81,20,c[9],.43);rayGem(p,0,-83,7.6,13,c[3],pearl);
 p.path([-9,-12,-9,-32,0,-42,9,-32,9,-12],shadow,c[5]);
 p.path([-5,-12,-5,-29,0,-35,5,-29,5,-12],c[10]);p.glow(0,-22,16,c[10],.38);
 for(let i=0;i<8;i++)p.line(6+i*6,-9+i*3.7,29+i*6,-9+i*3.7,i%2?c[5]:pearl,2.6);
 for(const k of [-120,-114,-51,-13]){
  const len=k===-120?17:k===-114?16:k===-51?22:44;
  p.box(-len,k,len*2,3,shadow);p.line(-len,k,len,k,light,1);
 }
 p.path([-30,-131,-18,-119,18,-119,30,-131],blue,c[7],1.6);
 p.box(-31,-135,62,6,wall);
 p.path([-18,-168,18,-168,18,-136,-18,-136],p.grad(-18,-165,17,-136,[c[9],light,c[10]]));
 for(const q of [-18,-11,11,18]){p.box(q-2,-168,4,33,c[7]);p.line(q+1,-167,q+1,-136,pearl,.93)}
 p.line(0,-212,0,-158,c[7],2);p.line(0,-205,0,-169,light,1);
 path(p,'M-26-166Q-8-183 0-204Q6-183 26-166Z',blue,c[7],1.4);
 path(p,'M-17-167Q-5-180 0-202L-2-168ZM15-167L0-202L3-167Z',col(c[7],.59));
 p.line(-28,-166,28,-166,c[10],1.6);
 p.oval(0,-190,22,5,null,col(c[10],.8),1.2,-.25);
 rayGem(p,0,-211,4.2,9,c[9]);star(p,0,-212,9,pearl);
 for(let i=-29;i<=29;i+=5.8)p.line(i,-135,i,-144,c[7],1.12);
 p.line(-30,-145,30,-145,c[7],1.64);p.line(-30,-146,30,-146,c[10],.84);
 p.glow(0,-152,55,c[10],.61);p.glow(0,-152,22,light,.93);
 star(p,0,-152,19,'#ffffff');p.arc(0,-152,2.8,'#ffffff');
 shards(p,-40,-6,43,c,1850);
 for(let i=0;i<18;i++)p.line(-62+r()*50,7+r()*8,-28+r()*34,14+r()*6,col(c[6],.41),.66);
 g.restore();
 return {x,y:y-152*u};
}
function fluted(p,x,y,h,b,c,side=false){
 const wall=stone(p,x-b,2*b,c);
 p.box(x-b,y-h,2*b,h,wall);
 for(let i=0;i<4;i++){
  const q=x+b*(i*.5-.71);
  p.line(q,y-h+2,q,y-3,col(c[6],.44),b*.095);
 }
 for(const dy of [0,-h+9]){
  for(let i=0;i<3;i++){
   const l=b*(1.45-i*.18);
   p.box(x-l,y+dy-i*3-3,l*2,3.1,wall);
   p.line(x-l,y+dy-i*3-3,x+l,y+dy-i*3-3,i%2?c[5]:pearl,.71);
  }
 }
 for(const at of [y-h+14,y-14]){
  p.box(x-b-1,at,2*b+2,2.3,c[7]);p.line(x-b-1,at,x+b+1,at,sand,1.25);
 }
 if(side){
  p.path([x-b,y-h*.37,x+2,y-h*.44,x-2,y-h*.47,x+b,y-h*.57],null,c[6],1.09,false);
  p.path([x+2,y-h*.44,x+3,y-h*.34,x+5,y-h*.32],null,c[6],.95,false);
 }
}
function temple(p,w,c,x=w*.878,y=522,u=Math.min(1.1,w/862)){
 const g=p.g;g.save();g.translate(x,y);g.scale(u,u);
 const shade=mix(c[7],c[8],.42),face=mix(c[5],pearl,.74);
 const slab=stone(p,-53,107,c);
 for(let i=0;i<4;i++){
  p.box(-68+4*i,5-i*5,134-8*i,6,slab);p.line(-68+4*i,5-i*5,66-4*i,5-i*5,face,1.37);
 }
 fluted(p,57,0,144,9,c,true);
 fluted(p,32,-9,111,10,c,true);fluted(p,-32,-9,85,10,c);
 fluted(p,-55,-6,38,6.7,c);
 // A missing keystone and broken voussoirs. A light lattice holds the last pieces in orbit.
 p.arc(0,-112,34,null,col(c[9],.79),1.4,PI,T);
 p.arc(0,-112,46,null,col(c[10],.82),.84,PI-.28,T+.32);
 for(let i=0;i<13;i++){
  if(i===3||i===5||i===7)continue;
  g.save();g.translate(0,-112);g.rotate((i-6)*PI/13);
  const float=i<2?7:i<5?12:0;
  g.translate(0,-float);
  p.path([-3.7,-29,-5,-44,5,-44,3.7,-29],i%2?face:pearl,c[6],.8);
  p.path([-3.7,-29,-5,-44,1,-44,0,-29],col(c[6],.38));
  p.line(-4,-39,4,-39,i%2?sand:c[5],1);g.restore();
 }
 p.box(13,-128,55,9,slab);
 p.box(9,-129,60,3,face);p.box(16,-119,48,3,shade);
 p.path([47,-145,47,-169,54,-162,61,-176,67,-158,67,-145],slab,c[6],.95);
 p.path([52,-143,62,-163,61,-145],col(c[7],.66));
 path(p,'M14-117Q29-88 50-117',null,col(c[9],.72),.7);
 for(let j=0;j<4;j++){
  const xx=16+j*10;
  p.line(xx,-120,xx,-111+5*sin(j),c[7],.73);
 }
 p.box(-44,-98,22,5,slab);p.path([-44,-98,-39,-116,-32,-104,-24,-113,-22,-98],face,c[6],1);
 // A dark plinth preserves a floating lens suspended over the cliff.
 p.path([-17,-11,-9,-31,-13,-37,13,-37,9,-31,17,-11],slab,c[6],.9);
 p.oval(0,-36,15,4,c[7],sand,1.2);
 p.oval(0,-36,11,2,c[9]);
 p.glow(0,-61,41,c[9],.48);
 shards(p,48,-8,46,c,195);shards(p,-34,-7,25,c,11);
 g.restore();
 return{x,y:y-71*u,u};
}
function armillary(p,at,c,t){
 const g=p.g;g.save();g.translate(at.x,at.y);g.scale(at.u,at.u);
 const a=t*.4;g.translate(0,sin(a*3)*2);
 p.arc(0,0,23,col(c[0],.52),light,1.4);
 p.arc(0,0,20,null,col(c[9],.81),1);
 p.oval(0,0,30,9,null,c[10],1.5,-.47);
 p.oval(0,0,24,6.1+3*sin(a),null,c[9],1.2,a*.21+1.12);
 p.glow(0,0,32,c[9],.8);rayGem(p,0,0,7.4,14,ice);
 star(p,0,-3,9,pearl);
 p.arc(22*cos(a),22*sin(a),2.4,light);
 g.restore();
}
function keeper(p,w,c,t){
 const g=p.g,x=w*.748,y=571,u=Math.min(1,w/760),r=random(173);
 g.save();g.translate(x,y);g.scale(u,u);
 // A weathered chain fence leads from the lookout to the pine forest.
 for(let k=0;k<4;k++){
  const px=40+k*42,py=3-k*7;
  p.path([px-3,py+4,px-4,py-30,px+3,py-31,px+3,py+4],c[8],c[7]);
  p.line(px-3,py-28,px-2,py-3,col(c[10],.36),1);
  for(let q=0;q<2;q++){
   g.beginPath();g.moveTo(px,py-23+q*11);g.quadraticCurveTo(px+22,py-5+q*11,px+42,py-30+q*11);
   g.strokeStyle=c[8];g.lineWidth=2.1;g.stroke();
  }
  if(k===0||k===2){
   p.box(px-5,py-44,10,14,c[8]);p.path([px-8,py-43,px,py-51,px+8,py-43],c[8]);
   p.box(px-3,py-42,6,10,'#ffb75c');p.glow(px,py-38,24,'#ffc05c',.65);
   p.star(px,py-38,8,'#fff6c1');
  }
 }
 // The watch officer is the visual thread between the harbour, the chapter
 // plates, and the printed endings. The cloak, staff and starlight change
 // with the voyage. Even the smallest scene keeps a white contour by the sea.
 const chapter=Math.max(0,palettes.indexOf(c));
 const night='#081026',cloth=['#59509a','#1f7298','#793d83','#6c438f','#a54b72','#215879'][chapter];
 const light=c[9],trim=chapter>=3?c[10]:pearl;
 g.save();g.scale(1.25,1.25);
 p.oval(-1,2,17,3,col(c[0],.68));
 p.path([-8,-18,-6,-4,-13,0,-13,3,-3,3,0,-14,3,-2,1,0,1,2,11,2,7,-20],night);
 p.line(-9,1,-4,1,col(c[9],.48),.67);p.line(4,1,9,1,col(c[9],.51),.67);
 const hem=sin(t*2)*2.22,wind=sin(t*1.4)*1.25;
 if(chapter>=2){
  p.path([3,-39,14,-29,23+hem,-14,15,-17,19+hem,-12,5,-15],p.grad(6,-35,20,-11,[c[6],c[8]]),col(c[9],.82),.87);
  p.path([5,-34,16,-23,21+hem,-15,17+hem,-19],cloth);
 }
 p.path([-6,-45,-13,-29,-13,-10,-4,-13,1,-9,17+hem,-17,8,-39,5,-46],night,col(pearl,.82),.88);
 p.path([-3,-42,-7,-31,-7,-15,3,-13,13+hem,-19,5,-37],p.grad(-9,-29,12,-21,[c[7],cloth,mix(cloth,pearl,.18)]));
 p.line(-9,-32,-12,-15,col(c[4],.8),1.05);
 p.path([-6,-15,3,-13,13+hem,-19],null,col(trim,.85),.84,false);
 p.path([-8,-38,-16,-29,-17,-21,-14,-20,-6,-30],night);
 p.path([-10,-36,-15,-26,-13,-23,-9,-29],cloth);
 p.path([-17,-23,-13,-23,-14,-20,-17,-20],c[10]);
 if(chapter>=1){
  p.path([-13,-38,-7,-42,-4,-36,-11,-32,-15,-32],p.grad(-15,-40,-5,-34,[pearl,c[5]]),night,.72);
  rayGem(p,3,-26,3.7,7,c[9],trim);
  p.line(3,-33,3,-39,c[10],.74);
 }else star(p,2,-26,4,pearl);
 // The brass handlamp becomes a quartz staff after the second crossing.
 if(chapter>=2){
  const a=sin(t*.75)*1.7-24;
  p.line(a,-55,-12,2,night,2.2);p.line(a-1,-55,-13,2,sand,.79);
  p.arc(a,-58,7,col(c[7],.82),trim,.94);
  p.oval(a,-58,10.5,3.1,null,c[10],.81,-.51);
  rayGem(p,a,-58,3.8,8,light);
  p.glow(a,-58,16,c[9],.56);
  if(chapter>=4){
   star(p,a,-70,4+sin(t*3),pearl);p.line(a,-64,a,-69,c[10],.72);
   for(let j=0;j<3;j++){
    const f=(j*.38+t*.48)%1;
    star(p,a+sin(f*5+j)*5,-70-f*16,2.4,light,1-f);
   }
  }
 }
 const tx=-18+sin(t*2)*1.26;
 p.line(-16,-21,tx,-14,c[10],1.1);
 p.box(tx-4,-16,8,10,night);
 p.path([tx-5,-16,tx,-20,tx+5,-16],night,c[10],.65);
 p.box(tx-3,-15,6,8,c[10]);p.glow(tx,-11,19,c[10],.85);
 star(p,tx,-11,4.6,'#fff5dd');
 p.arc(0,-49,8,night);
 p.path([-8,-53,-9,-46,-5,-43,-2,-48,-6,-54],'#edbc8c');
 p.arc(-7,-48,.68,night);
 p.path([-14,-53,-7,-59,5,-60,8,-53,13,-50,-12,-51],cloth,night,1.1);
 p.line(-7,-56,8,-54,c[10],1.1);
 p.path([-11,-58,-4,-58,12+wind,-71,7,-59,9,-54],cloth,night,.94);
 p.line(-8,-58,11+wind,-70,pearl,.91);
 if(chapter>=3)p.path([-1,-60,6,-64,11+wind,-70,7,-60,4,-57],p.grad(0,-57,11,-70,[c[6],trim]));
 rayGem(p,3,-56,2,4,ice);
 p.line(-15,-52,0,-52,c[4],.87);
 p.path([-3,-56,8,-54,7,-45,12,-43,7,-41,6,-37,-2,-41],night);
 for(let k=0;k<2;k++){
  const a=[-8,-45],b=[];
  for(let i=0;i<26;i++){
   const f=i/25,px=f*(k?46:34),py=-43+sin(f*7.2-t*3+k*1.3)*f*4.8+f*(k?-1:9);
   a.push(px,py-2);b.unshift(px,py+3-f*2);
  }
  p.path([...a,...b,-9,-40],p.grad(1,-43,49,-42,k?[light,mix(pearl,light,.49),c[9]]:[c[11],mix(c[11],pearl,.39)]));
  if(k)p.path(a,null,trim,.75,false);
 }
 rayGem(p,-1,-40,1.8,3.1,c[10]);
 g.restore();
 g.restore();
}
function sailboat(p,x,y,size,c,t){
 const g=p.g;
 g.save();g.translate(x,y+sin(t*1.4)*1.4);g.scale(size,size);g.rotate(sin(t*1.07)*.032);
 const shade=mix(c[7],c[8],.37);
 p.path([-36,-10,-25,-2,16,0,38,-14,23,-10,0,-8],shade,c[8],.9);
 p.line(-3,-64,-3,-8,shade,1.7);
 p.line(20,-40,20,-9,shade,1.1);
 p.line(-39,-9,-3,-61,col(shade,.83),.7);p.line(-3,-61,39,-13,col(shade,.83),.7);
 p.path([-7,-56,-29,-19,-6,-15],p.grad(-20,-15,0,-53,[c[4],c[5]]),c[7],1);
 p.path([0,-57,15,-36,17,-16,0,-14],p.grad(0,-14,12,-52,[c[5],c[4]]),c[7],.9);
 p.path([22,-38,33,-18,22,-15],c[5],c[7],.9);
 p.path([-3,-64,-17,-61,-4,-59],c[11]);
 for(let i=0;i<6;i++){
  const a=-20+i*7;p.arc(a,-8,1.1,c[10]);p.glow(a,-8,6,c[10],.37);
 }
 p.line(-30,1,30,1,col(c[9],.6),1);
 g.restore();
}
function polar(a,r){return [r*sin(a),-r*cos(a)]}
function cell(p,r0,r1,from,to,color,border,line){
 const g=p.g;g.beginPath();g.arc(0,0,r1,from-PI/2,to-PI/2);g.arc(0,0,r0,to-PI/2,from-PI/2,true);g.closePath();
 if(color){g.fillStyle=color;g.fill()}
 if(border){g.strokeStyle=border;g.lineWidth=line;g.stroke()}
}
function stoneTile(p,index,c,tier){
 const g=p.g;
 g.save();g.rotate(index*PI/4);
 const lit=index<tier;
 const crown=index%2===0;
 const stone=p.grad(-20,-172,13,-144,['#7383ae','#c4daf6','#f5faff','#a4b9e3','#788dc2']);
 const dark=p.grad(0,-174,0,-141,[c[2],ink]);
 const bright=p.grad(-7,-179,8,-145,[c[9],pearl,c[9]]);
 const quartz=lit?bright:stone;
 // One plate of an eight-piece stone bezel, held by a brass pin at each end.
 for(const dir of [-1,1]){
  g.save();g.scale(dir,1);
  cell(p,151,166,.068,.33,stone,ink,.94);
  cell(p,162,165,.068,.33,col(pearl,.81));
  cell(p,151,154,.068,.33,col(c[6],.82));
  const a=polar(.294,158),b=polar(.111,158),pin=polar(.336,158);
  p.line(...a,...b,col(ink,.54),.85);
  p.arc(...pin,2.34,ink,sand,1);
  p.path([10,-151,17,-164,48,-161,40,-154,24,-152,18,-148],col(ink,.28),col(pearl,.74),.73);
  if(crown){
   p.path([5,-165,19,-179,25,-175,31,-172,52,-169,37,-163,16,-163,11,-159],dark,sand,1.08);
   p.path([11,-165,20,-177,29,-172,44,-169,24,-171],quartz);
   p.path([8,-165,10,-186,15,-181,16,-173],stone,ink,.65);
  }
  g.restore();
 }
 const end=crown?197:184;
 p.path([0,-end,13,-162,7,-145,0,-135,-7,-145,-13,-162],quartz,ink,1.35);
 p.path([0,-end+3,12,-162,0,-138],col(c[6],.4));
 p.path([0,-end+12,8,-162,0,-144,-8,-162],ink,sand,1.44);
 if(lit){p.glow(0,-163,34,c[9],.94);rayGem(p,0,-163,6.74,16.4,c[9]);star(p,0,-164,8.4)}
 else{rayGem(p,0,-163,4.38,10.9,c[2],c[3]);p.arc(0,-163,1.42,light)}
 g.restore();
}
function clockPlate(p,c,tier){
 const g=p.g,r=random(60211);
 const metal=p.grad(-125,-151,118,185,[sand,'#f6e5b0','#b6905e','#fff5d6','#a0785d','#efc997']);
 const silver=p.grad(-136,-169,153,173,['#5778af','#b3d2f7',pearl,'#7390b4','#ffffff','#8297bd']);
 const accent=c[9];
 // Translucent planisphere with relief hour marks and a midnight interior.
 p.arc(0,0,153,p.rad(0,0,165,[col(ink,.75),col(ink,.93),ink]),silver,2.55);
 p.arc(0,0,149,null,metal,1.2);
 p.arc(0,0,143,null,col(ice,.63),.7);
 p.arc(0,0,114,null,metal,1.65);
 p.arc(0,0,110,p.rad(0,-21,130,[c[0],mix(c[2],ink,.27),mix(c[7],ink,.63)]),silver,1.7);
 p.glow(-41,-40,95,c[11],.3);p.glow(39,28,83,c[9],.24);
 for(let i=0;i<410;i++){
  const a=r()*T,l=Math.sqrt(r())*106;
  const [x,y]=polar(a,l);
  const s=Math.pow(r(),4);
  p.arc(x,y,s*.91+.23,col(pearl,.22+s*.57));
  if(s>.93)star(p,x,y,2+s*2,pearl,.74);
 }
 for(let i=0;i<48;i++){
  const a=i*T/48;
  const major=i%4===0;
  p.line(...polar(a,major?145:144),...polar(a,149),major?light:c[9],major?2.2:.95);
 }
 const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
 g.font='600 18px Georgia, serif';g.textAlign='center';g.textBaseline='middle';
 for(let i=0;i<12;i++){
  g.save();g.rotate(i*T/12);g.translate(0,-128);if(i>=4&&i<=8)g.rotate(PI);
  g.fillStyle=i%3?pearl:light;g.fillText(numerals[i],0,.5);g.restore();
  g.save();g.rotate((i+.5)*T/12);star(p,0,-128,4.3,light,.96);
  g.restore();
 }
 for(const rad of [52,76,98])p.arc(0,0,rad,null,col(rad===98?pearl:c[9],.48),.82);
 for(let i=0;i<24;i++){
  const a=i*T/24;
  p.line(...polar(a,100),...polar(a,i%2?104:109),i%2?accent:light,i%2?.86:1.7);
 }
 // Two interlocked squares outline the eight-point star. Alternating facets reflect the tide.
 for(let i=0;i<8;i++){
  g.save();g.rotate(i*PI/4);
  const l=i%2?85:99;
  p.path([0,-l,20,-40,0,-30,-20,-40],col(c[9],i%2?.08:.13),col(pearl,.67),1);
  p.path([0,-l,0,-31,-20,-40],col(c[11],.23));
  p.path([0,-l+1,19,-40,34,-16],null,col(c[9],.9),1,false);
  p.line(0,-l,0,-43,col(pearl,.58),.8);
  const a=polar(PI/8,66),b=polar(-PI/8,66);
  p.line(...a,...b,col(light,.54),1);
  p.arc(...a,1.6,light);
  if(i%2===0){p.glow(0,-l,12,accent,.53);star(p,0,-l,6.6,pearl)}
  g.restore();
 }
 for(let i=0;i<8;i++)stoneTile(p,i,c,tier);
 for(const dir of [-1,1]){
  g.save();g.scale(dir,1);
  for(const dy of [-1,1]){
   g.save();g.scale(1,dy);
   p.path([185,0,206,-5,222,-19,212,-5,234,0,217,6,187,5],ink,metal,1.02);
   p.path([194,0,214,-7,227,0],silver);
   g.restore();
  }
  p.arc(202,0,9,ink,metal,1.46);
  rayGem(p,202,0,4.7,7.6,accent);p.glow(202,0,15,accent,.57);
  // Suspended quartz beneath the two lateral bearings.
  for(let j=0;j<2;j++){
   const x=201+j*16,y=j?43:68;
   p.line(x,9,x,y,col(light,.81),.88);
   p.arc(x,y-14,1.65,light);
   p.path([x,y-12,x+6,y,x,y+14,x-6,y],ink,metal,1.15);
   rayGem(p,x,y,3.8,9.4,j?c[11]:accent);
  }
  g.restore();
 }
}
function hand(p,a,len,wide,c,shade){
 const g=p.g;g.save();g.rotate(a);
 p.path([0,-len,wide,-len*.74,wide*.39,-len*.64,wide*.34,-18,0,13,-wide*.34,-18,-wide*.39,-len*.64,-wide,-len*.74],c,ink,1.39);
 p.path([0,-len+3,wide*.72,-len*.75,0,-len*.59],shade);
 p.line(0,-len+6,0,-len*.76,ink,1);
 p.line(0,-len*.59,0,-28,pearl,.79);
 g.restore();
}
function crystal(p,c,t=0,heat=false,pulse=0){
 const g=p.g,accent=heat?c[10]:c[9];
 const hue=heat?'#ff977c':mix(c[11],'#6d80ff',.42);
 const cream=heat?'#ffe9ac':'#b6f6ff';
 const base=mix(hue,c[7],.57);
 g.save();g.translate(0,1.91*sin(t*1.45));g.scale(1+pulse*.14,1+pulse*.14);
 p.glow(0,0,70+25*pulse,accent,.57+pulse*.26);
 p.path([0,-49,19,-22,23,5,0,48,-23,5,-19,-22],base,pearl,1.45);
 p.path([0,-49,19,-22,7,-13,0,-18],cream);
 p.path([0,-49,-19,-22,-6,-12,0,-18],accent);
 p.path([0,-49,-6,-12,7,-13],pearl);
 p.path([-19,-22,-23,5,-11,14,-6,-12],mix(base,accent,.72));
 p.path([19,-22,23,5,8,15,7,-13],mix(hue,accent,.4));
 p.path([-6,-12,0,-18,7,-13,11,14,0,28,-11,14],p.grad(0,-11,0,26,[accent,mix(hue,ink,.42),accent]));
 p.path([0,48,-23,5,-11,14],hue);
 p.path([0,48,-11,14,0,28],cream);
 p.path([0,48,23,5,11,14],mix(hue,c[9],.5));
 p.path([0,48,11,14,0,28],base);
 p.path([0,-49,7,-13,11,14,0,48,-11,14,-6,-12],null,col(pearl,.71),.91);
 p.line(-19,-22,-6,-12,pearl,.99);p.line(-23,5,-11,14,pearl,1);
 p.glow(0,0,20,accent,.8);star(p,0,-1,16+sin(t*1.7)*2,'#ffffff');
 p.arc(0,0,2.54,'#ffffff');
 g.restore();
}
function core(p,c,t,heat,pulse){
 const g=p.g,accent=heat?c[10]:c[9];
 hand(p,-.91+t*.006,99,7.15,light,sand);
 hand(p,.98+t*.029,125,5.42,pearl,accent);
 g.save();g.rotate(t*.177+.53);
 p.line(0,-138,0,54,light,1.08);rayGem(p,0,-125,2.9,9.7,accent);
 p.arc(0,46,3.8,ink,sand,1.5);g.restore();
 p.arc(0,0,38,p.rad(0,-9,48,[c[2],c[7],ink]),sand,1.84);
 for(let i=0;i<4;i++){
  const a=i*PI/2+t*.11;
  p.arc(0,0,43.7,null,col(accent,.89),1.33,a,a+1.12);
  p.arc(...polar(a+PI/2,43.7),1.88,pearl);
 }
 crystal(p,c,t,heat,pulse);
 if(heat){
  for(let i=0;i<16;i++){
   const a=i*PI/8+t*.23;
   star(p,...polar(a,190),3+i%3*2,light,.92,a);
  }
 }
}
function orbits(p,c,t,open,heat){
 const g=p.g,accent=heat?c[10]:c[9];
 p.glow(0,0,247,ink,.84);
 p.glow(0,0,246,accent,.36);
 for(const dir of [-1,1]){
  g.save();g.rotate(dir*.42+.036*sin(t*.14));
  p.oval(0,0,259,88,null,col(pearl,.51),.91);
  p.oval(0,0,264,92,null,col(c[10],.55),.64);
  const a=dir>0?t*.12:t*.085+PI;
  const x=259*cos(a),y=88*sin(a);
  p.glow(x,y,17,accent,.8);star(p,x,y,10,pearl);
  g.restore();
 }
 p.arc(0,0,184,null,col(c[9],.5),.9);
 p.arc(0,0,191,null,col(light,.52),.73);
 for(let i=0;i<16;i++){
  const a=(i+.5)*T/16;
  g.save();g.rotate(a);
  p.arc(0,0,180,null,col(i<open?accent:pearl,i<open?.95:.35),i<open?2:1,-1.715,-1.41);
  if(i<open){
   p.glow(0,-187,11,accent,.77);
   star(p,0,-187,6.68,pearl,.94);
  }else p.arc(0,-187,1.68,col(pearl,.79));
  g.restore();
 }
 for(let i=0;i<4;i++){
  const a=i*PI/2+t*.189;
  p.arc(0,0,197,null,col(accent,.48),1.12,a,a+.53);
  star(p,197*cos(a+.53),197*sin(a+.53),5.79,pearl,.83,a);
 }
}

// The same shore keeps its story through a 164-second luminous tide. The
// celestial view stays legible even in the lighter half of the cycle.
function tide(p,w,c,t,phase){
 const g=p.g;
 const sun=.5-.5*cos(t*T/164);
 if(sun>.008){
  g.save();g.globalCompositeOperation='screen';g.globalAlpha=sun;
  const day=phase===3?'#bf7ac4':phase===4?'#ffcd81':'#aaccff';
  p.box(0,0,w,H,p.grad(0,0,0,H,[col(c[2],.08),[.31,col(c[3],.19)],[.53,col(day,.38)],[.71,col(c[10],.27)],[.83,col(c[9],.13)],col(c[0],0)]));
  p.glow(w*.79,340,294,day,.32);
  for(let i=0;i<7;i++){
   const x=w*(.81+.03*i)+sin(t*.12+i)*18;
   p.path([x,145,x-167,472,x-188-14*(i%2),472],p.grad(x,160,x-170,460,[col(day,0),col(day,.093),col(day,0)]));
  }
  g.restore();
 }
 for(let i=0;i<2;i++){
  const travel=(t*.039+i*.473)%1;
  if(travel>.155)continue;
  const q=travel/.155,s=sin(PI*q);
  const x=w*(i?.4:.95)-q*221,y=34+q*137;
  p.line(x,y,x+105,y-65,p.grad(x,y,x+105,y-65,[col(pearl,.91*s),col(ice,0)]),1.36);
  star(p,x,y,7,pearl,s);
 }
}
class Stage {
 constructor(canvas){
  this.el=canvas;this.g=canvas.getContext('2d',{alpha:false});this.p=new Painter(this.g);
  this.phase=0;this.tier=0;this.heat=false;this.motion=true;this.threads=0;this.mod=0;
  this.pulses=[];this.motes=[];this.rings=[];this.sparks=[];
  this.dirty=true;this.last=-Infinity;this.lastFX=-Infinity;this.Start=performance.now();
  this.loop=this.loop.bind(this);
  if(G.ResizeObserver)this.observer=new ResizeObserver(()=>{const r=this.el.getBoundingClientRect();if(r.width!==this.cw||r.height!==this.ch)this.dirty=true}),this.observer.observe(canvas);
  else G.addEventListener('resize',()=>{this.dirty=true});
  requestAnimationFrame(this.loop);
 }
 set(phase,tier,heat,motion,open=1){
  if(this.phase!==phase){
   this.phase=phase;this.dirty=true;
   this.rings=[];this.sparks=[];this.pulses=[];this.lastFX=-Infinity;this.pulseStart=0;
  }
  if(this.tier!==tier){this.tier=tier;this.plate=null;this.last=-Infinity}
  if(this.motion!==motion||this.heat!==heat||this.open!==open)this.last=-Infinity;
  if(this.motion&&!motion){this.rings=[];this.sparks=[];this.pulseStart=0}
  this.heat=heat;this.motion=motion;this.open=open;
 }
 fire(label,at='clock',weight=1){
  const now=performance.now();
  const phase=this.phase,c=palettes[phase],q=this.width||900,rt=this.radius||152;
  const [x,y]=Array.isArray(at)?at:[q*.5+((this.mod++%2)*2-1)*rt*.13,337];
  if(weight>1)this.pulseStart=now;
  // Keep a separate readout for the streak and the latest exceptional payout.
  // Individual flashes still respond to every tap, but values never cover one another.
  const bonus=weight>1,old=this.pulses.find(v=>(v.weight>1)===bonus);
  const count=!bonus&&old&&old.label===label&&now-old.at<370?old.count+1:1;
  this.pulses=this.pulses.filter(v=>(v.weight>1)!==bonus);
  this.pulses.push({x,y,at:now,label,count,weight});
  this.lastFX=now;
  if(!this.motion)return;
  this.rings.push({x,y,at:now,weight});if(this.rings.length>4)this.rings.shift();
  for(let i=0;i<Math.min(36,weight*9);i++){
   const a=T*Math.random(),v=40+Math.random()*143;
   this.sparks.push({x,y,at:now,vx:cos(a)*v,vy:sin(a)*v-35,r:1+Math.random()*5,c:i%3?c[9]:c[10],life:450+Math.random()*460});
  }
  this.sparks=this.sparks.slice(-110);
 }
 position(x,y){
  const r=this.el.getBoundingClientRect();
  return [(x-r.left)/r.width*this.width,(y-r.top)/r.height*H];
 }
 resize(){
  const rect=this.el.getBoundingClientRect();
  if(!rect.height||!rect.width)return false;
  this.cw=rect.width;this.ch=rect.height;
  const w=this.width=rect.width/rect.height*H;
  const real=Math.min(2,Math.max(1.24,devicePixelRatio||1));
  const d=this.d=Math.min(2450/w,1536/H,Math.max(.795,rect.height*real/H));
  this.el.width=Math.ceil(w*d);this.el.height=Math.ceil(H*d);
  this.g.setTransform(d,0,0,d,0,0);this.g.lineJoin='round';this.g.lineCap='round';
  const c=palettes[this.phase];
  this.radius=Math.min(151,w*.196);
  const back=matte(w,H,d);this.background=back.canvas;
  sky(back.p,w,c,this.phase,d);clouds(back.p,w,c);mountains(back.p,w,c);city(back.p,w,c);water(back.p,w,c);
  const front=matte(w,H,d);this.foreground=front.canvas;
  for(const side of [0,1])terrain(front.p,w,c,side,0);
  this.lamp=beacon(front.p,w,c);
  this.lens=temple(front.p,w,c);
  for(const side of [0,1])terrain(front.p,w,c,side,1);
  for(const [x,y,h] of [[.063,555,59],[.221,601,45],[.922,552,42],[.723,574,23],[.946,579,69],[.109,576,21]]){
   shards(front.p,x*w,y,h*Math.min(1,w/800),c,Math.floor(x*1341));
  }
  const r=random(2307);
  this.motes=Array.from({length:52},()=>({x:w*r(),y:H*r(),ph:r()*T,s:.32+r(),r:r()*3.6}));
  this.shimmers=Array.from({length:61},()=>({x:r(),y:r(),a:r(),b:r()}));
  this.plate=null;this.dirty=false;return true;
 }
 face(){
  const plate=matte(490,490,Math.min(2.4,Math.max(1.48,this.d)));
  plate.p.g.translate(245,245);clockPlate(plate.p,palettes[this.phase],this.tier);
  this.plate=plate.canvas;
 }
 draw(now,t){
  const c=palettes[this.phase],g=this.g,p=this.p,w=this.width,rt=this.radius;
  const pulse=this.motion?Math.max(0,1-(now-this.lastFX)/260):0;
  const cx=w*.5,cy=337+sin(t*.99)*2;
  if(!this.plate)this.face();
  g.drawImage(this.background,0,0,w,H);
  tide(p,w,c,t,this.phase);
  const off=this.lamp;
  // Sweep of the beacon and the night sky's reflection.
  const a=sin(t*.34)*.12-.05;
  p.path([off.x,off.y,w*.79,off.y+(a-.065)*w,w*.86,off.y+(a+.081)*w],p.grad(off.x,off.y,w*.7,off.y,[col(c[10],.45),col(c[10],.097),col(c[10],0)]));
  p.glow(off.x,off.y,61,c[4],.31);
  for(const q of this.shimmers){
   const px=w*(.5+(q.x-.5)*(.45+q.y*.22)),py=Y+q.y*141;
   const alpha=(.5+.5*sin(q.a*31+t*(1+q.b*2)))*(.2+.54*q.b);
   const d=1+q.y*4+q.b*9;
   p.line(px,py,px+d,py,q.a>.42?col(c[4],alpha):col(c[9],alpha),.65+q.a*.65);
   if(q.a>.87)p.star(px,py,4+q.b*4,pearl,alpha);
  }
  G.Islets.paint(p,w,c,t,this.phase,this.open);
  sailboat(p,w*.665+sin(t*.06)*14,503+sin(t*.2),Math.min(.94,w/960),c,t);
  if(this.open>=3)sailboat(p,w*.312+cos(t*.08)*11,482,Math.min(.6,w/1460),c,t+3);
  if(this.open>=6)sailboat(p,w*.394+sin(t*.046)*8,533,Math.min(.47,w/1680),c,t+6);
  const zoom=rt/175,high=this.heat?c[10]:c[9];
  g.save();g.translate(cx,cy);g.scale(zoom,zoom);
  orbits(p,c,t,this.open,this.heat);
  const flash=1+pulse*.027;
  g.scale(flash,flash);g.drawImage(this.plate,-245,-245,490,490);
  core(p,c,t,this.heat,pulse);
  if(this.motion && this.pulseStart && now-this.pulseStart<1180){
   const progress=(now-this.pulseStart)/1180;
   g.globalAlpha=sin(progress*PI);
   for(let i=0;i<8;i++){
    const a=i*PI/4,d=91+168*progress;
    p.line(...polar(a,d),...polar(a,d+39),col(high,.73),1.5);
    star(p,...polar(a,d+41),12,pearl,.9,a);
   }
   p.arc(0,0,185+progress*83,null,col(high,.8),2);
  }
  g.restore();
  g.drawImage(this.foreground,0,0,w,H);
  armillary(p,this.lens,c,t);
  keeper(p,w,c,t);
  for(const m of this.motes){
   const v=sin(m.ph+t*m.s)*.5+.5;
   const x=m.x+cos(t*m.s*.45+m.ph)*10,y=m.y+sin(t*m.s*.55+m.ph)*12;
   const color=m.r>2.6?c[10]:c[9];
   if(m.r>2.7&&y>170)p.glow(x,y,m.r*3.2,color,.33*v);
   p.star(x,y,m.r+v*1.6,color,.1+.75*v);
  }
  p.box(0,0,w,H,p.grad(0,0,0,H,['#040a2199',[.17,'#080d2622'],[.31,'#050d2500'],[.72,'#06132a00'],[.89,'#050a1619'],'#050b25a3']));
  this.fx(now);
 }
 fx(now){
  const g=this.g,p=this.p,w=this.width,c=palettes[this.phase];
  this.rings=this.rings.filter(a=>now-a.at<520);
  this.sparks=this.sparks.filter(a=>now-a.at<a.life);
  this.pulses=this.pulses.filter(a=>now-a.at<(this.motion?940:520));
  for(const ring of this.rings){
   const t=(now-ring.at)/520,d=8+Math.sqrt(t)*77*ring.weight;
   p.arc(ring.x,ring.y,d,null,col(c[9],(1-t)*.72),1.56);
   p.path([ring.x,ring.y-d,ring.x+d,ring.y,ring.x,ring.y+d,ring.x-d,ring.y],null,col(pearl,(1-t)*.72),1.12);
   for(let j=0;j<4;j++)star(p,ring.x+d*cos(j*PI/2),ring.y+d*sin(j*PI/2),9,pearl,1-t);
  }
  for(const a of this.sparks){
   const t=(now-a.at)/a.life,b=t*.74;
   p.star(a.x+b*a.vx,a.y+b*a.vy+70*b*b,a.r*(1-.7*t),a.c,(1-t)*.91,t*1.2);
  }
  for(const a of this.pulses){
   if(!a.label)continue;
   const t=(now-a.at)/(this.motion?940:520),bonus=a.weight>1;
   g.save();g.globalAlpha=Math.min(1,3.1*(1-t));
   const size=Math.max(bonus?25:22,(bonus?14:13)*H/this.ch);
   g.font='bold '+size+'px Georgia, "Microsoft YaHei", sans-serif';
   g.textAlign='center';g.textBaseline='middle';
   const txt=a.label+(a.count>1?'  ×'+(a.count>999?'999+':a.count):'');
   const sw=Math.min(w*.31,g.measureText(txt).width*.5);
   const px=w*.5,py=(bonus?426:254)+(this.motion?(bonus?1:-1)*t*31:0),h=size*.82,l=sw+size*.77;
   const edge=bonus?c[10]:ice;
   g.translate(px,py);
   p.path([-l-9,0,-l,-h,l,-h,l+9,0,l,h,-l,h],col(ink,.89),col(edge,.87),.95);
   for(const dir of [-1,1]){
    p.line(dir*(l-9),h,dir*l,h,edge,1.67);
    star(p,(l+6)*dir,0,6.5,pearl);
   }
   g.fillStyle=bonus?light:pearl;
   g.fillText(txt,0,-.5,2*sw);g.restore();
  }
 }
 loop(now){
  requestAnimationFrame(this.loop);
  const active=now-this.lastFX<1020;
  if(document.hidden||(!this.dirty&&now-this.last<(this.motion?(active?28:44):(active?68:3600))))return;
  try{
   if(this.dirty&&!this.resize())return;
   this.draw(now,this.motion?(now-this.Start)/1000:0);
  }catch(e){
   if(!this.err){this.err=true;console.error(e)}
  }
  this.last=now;
 }
}
Stage.brushes={Painter,random,beacon,keeper,sailboat,temple,armillary,crystal,moon,fluted,milk,star,shards,palettes,rayGem,sky,mountains,city,clouds,water,terrain};
G.Stage=Stage;
})(globalThis);
