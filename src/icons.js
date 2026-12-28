(function(G){
'use strict';
const svg=(body,size,view,cls,attrs='')=>'<svg aria-hidden="true" focusable="false" width="'+size+'" height="'+size+'" class="'+cls+'" viewBox="'+view+'" xmlns="http://www.w3.org/2000/svg" '+attrs+'>'+body+'</svg>';
const gradient=(id,stops,radial=false,attributes='x1=".23" y1="0" x2=".76" y2="1"')=>{
 const tag=radial?'radialGradient':'linearGradient';
 return '<'+tag+' id="'+id+'" '+(radial?'cx=".41" cy=".32" r=".73"':attributes)+'>'+
  stops.map((v,i)=>'<stop offset="'+(i/(stops.length-1)).toFixed(3)+'" stop-color="'+v+'"/>').join('')+'</'+tag+'>';
};
const defs=svg('<defs>'+
 gradient('moonstone',['#919bc6','#f6fcff','#d8ebff','#8d9ed4','#d4deff','#7791b2'])+
 gradient('star-gold',['#fff3be','#ddaa66','#fff0bc','#d9b17b','#94593f'])+
 gradient('deep-silver',['#bec7ff','#6579aa','#424c87','#324576','#767fa3'])+
 gradient('arch',['#65648b','#303067','#171a40'])+
 gradient('ice-quartz',['#e8faff','#8de2fc','#51aee8','#3d478b'])+
 gradient('crystal',['#e6dbff','#b799f4','#7973d2','#454289'])+
 gradient('cove',['#577caf','#2b457b','#152448','#091232'],true)+
 gradient('blaze',['#f5fcff','#bffffa','#69d7ff','#2d5ace'],true)+
 gradient('amber',['#fff5d6','#f9d085','#e39670','#a04458'],true)+
 gradient('bloom',['#fff2d8','#f6acc4','#9c6fa7','#64509b'])+
 '</defs>',0,'0 0 0 0','defs');
const paths={
 watch:'M10 2h4m-2 0v3M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 8v5l4-2M5 6 3 4m16 2 2-2M12 17v1',
 clepsydra:'M4 5q8-3 16 0c-1 5-7 3-4 8q4 6 1 8H7q-3-2 1-8C11 8 5 10 4 5ZM8 9h8m-8 7h8m-7-3h6',
 sundial:'M3 16a9 4 0 1 0 18 0 9 4 0 1 0-18 0M12 16l1-13 3 13ZM3 6h4M5 4v4',
 glass:'M5 3h14M5 21h14M7 3c0 7 3 6 5 9-2 3-5 2-5 9M17 3c0 7-3 6-5 9 2 3 5 2 5 9M10 18h4',
 pendulum:'M5 22h14M6 22V6l6-4 6 4v16M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0M12 11v5m2 1.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 cuckoo:'M3 10l9-7 9 7M6 8v10h12V8M12 18v4m-5-4v2m10-2v2M9 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 lunar:'M19 16A9 9 0 0 1 9 3 9.5 9.5 0 1 0 21 15ZM16 3v6m-3-3h6M20 9v3m-1.5-1.5h3',
 astrolabe:'M12 1v4m0 14v4M1 12h4m14 0h4M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-5 14 3-7 7-3-3 7Z',
 organ:'M2 21h20M4 19V7h4v12M10 19V3h4v16m2 0V9h4v10',
 orbit:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 17C-1 12 19 2 22 7S5 22 2 17ZM8 3q10-5 9 15m-2 2q-3 3-6 0',
 kiln:'M12 22C1 20 3 10 8 8q0 4 2 4 4-4 2-10c13 9 9 17 0 20Zm0 0q-6-4 1-8 4 6-1 8',
 prism:'M12 2 4 9l8 13 8-13Zm0 0v20M4 9h16',
 engine:'M6 6h12M6 18h12M6 6v12M18 6v12M3 6a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM15 18a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z',
 spindle:'M12 1v22M8 4l8 3-8 3 8 3-8 3 8 3m0-15L8 7l8 3-8 3 8 3-8 3',
 ark:'M2 15q10 4 20-2l-5 6H7ZM12 13V2l7 9-7 2m-3 0H4l5-7ZM4 22q4-1 8 0t8 0',
 bell:'M12 2v2M5 11a7 7 0 0 1 14 0q0 4 2 6H3q2-2 2-6ZM9 20q3 4 6 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 star:'m12 1 2.15 7.55L20 5l-4 5.6L23 12l-7 1.72 3.5 5.48-5.6-3.45L12 23l-2-7-5.6 3.5 3.7-5.6L1 12l7-1.8L4 5l5.86 3.6Z',
 sand:'M12 4l2.3 6.4L21 12l-6.7 2L12 21l-2.1-7L3 12l6.9-1.6ZM19 1v5m-2.5-2.5h5M4 16v6m-3-3h6',
 shop:'M12 2 3 8h18ZM5 10v8m14-8v8M3 21h18M7 10v8m10-8v8m-5-7-2.6 3 2.6 4 2.6-4Z',
 tap:'M10 14V6a2 2 0 0 1 4 0v5l5 1q2 .5 2 3l-1 6H9L3 14q-1-2 2-2l5 3m-5-7V6q.1-4 4-5m7 0 3 3',
 gear:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 1v5m0 12v5M1 12h5m12 0h5M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3m-7-1-3 7 3 5 3-5Z',
 feather:'M2 22 16 8M5 19C4 7 14-1 22 2q1 7-4 12l-5 1 2 1q-3 3-10 3Z',
 helm:'M12 1v22M1 12h22M4 4l16 16M4 20 20 4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 wave:'M2 18q3 3 6 0t6 0 6 0M3 13q5 0 6-6t8-4q4 2 2 6-3-5-5-1t7 5',
 net:'M3 2h18L13 19h-2Zm2 5h14m-11 5h8m-9-10 5 17 5-17M12 19l-2 3m2-3 2 3',
 bird:'M1 5q6 0 10 5 4-7 12-5-6 2-8 7l-2 5h-3Q8 9 1 5Zm10 12-2 4m4-4 2 4',
 coil:'M12 1v3m0 16v3M3 16Q2 12 11 8t10 0Q22 12 13 16T3 16Zm18 0q1-4-8-8T3 8q-1 4 8 8t10 0ZM12 10v4m-2-2h4',
 lamp:'M5 8h14L12 2Zm2 1v10h10V9m-12 12h14m-7-10-2 4 2 2 2-2Z',
 rewind:'M4 4v6h6M4 10a8.5 8.5 0 1 1 2 8M12 7v6l4 2',
 spark:'M14 2 4 14h7l-1 8L21 9h-8Z',
 gravity:'M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0M12 2v7m-3-3 3 3 3-3M12 22v-7m-3 3 3-3 3 3M2 12h6m8 0h6',
 copy:'M4 15H2V3h13v2M8 8h13v13H8ZM12 14h5m-2-2 2 2-2 2',
 tail:'M2 18q5-10 13-10 4 0 5 3t-4 4q-6 0-6 4t10 2M6 6h5M8 4v4',
 cycle:'M2 9l4-4h11l4 4-4 4m4 2-4 4H6l-4-4 4-4',
 gate:'M4 22V10a8 8 0 0 1 16 0v12M8 22V10a4 4 0 1 1 8 0v12M2 22h20M12 12v4m-2-2h4',
 twilight:'M2 18h20M6 21h12M5 15a7 7 0 0 1 14 0M12 1v4M2 6l3 3m17-3-3 3',
 grid:'m12 1 5 5-5 5-5-5ZM6 8l5 5-5 5-5-5Zm12 0 5 5-5 5-5-5Zm-6 6 5 5-5 4-5-4Z',
 radio:'M5 8l13-6M3 8h18v13H3ZM9 12a3 3 0 1 1 0 6 3 3 0 1 1 0-6Zm6 1h3m-3 4h3',
 journal:'M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15M5 8l4 1m-4 3 4 1',
 award:'M5 6 7 2h10l2 4-2 6-5 3-5-3ZM8 13l-2 9 6-4 6 4-2-9m-4-9 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z',
 settings:'M4 6h2m4 0h10M4 12h10m4 0h2M4 18h4m4 0h8M6 4h4v4H6Zm8 6h4v4h-4Zm-6 6h4v4H8Z',
 sound:'M3 9h4l6-5v16l-6-5H3Zm13-1q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l6-5v16l-6-5H3Zm14 1 5 5m0-5-5 5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3v.1',
 close:'M5 5l14 14M19 5 5 19',right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
 lock:'M5 10h14v11H5Zm3 0V7a4 4 0 1 1 8 0v3m-4 4v3',
 check:'m4 12 5 5L20 6',plus:'M12 4v16M4 12h16',minus:'M4 12h16',more:'M6 12h.1M12 12h.1M18 12h.1',
 map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16',
 chart:'M3 4v16h18M6 16l5-7 4 4 6-8m-5 0h5v5',
 flag:'M5 22V3m0 1c5-5 9 4 15 0v10c-6 4-10-5-15 0',
 save:'M4 3h13l4 4v14H4ZM8 3v6h8V3M8 21v-8h8v8',
 export:'M4 15v6h16v-6M12 3v13M7 11l5 5 5-5',
 import:'M4 15v6h16v-6M12 3v13M7 8l5-5 5 5',
 full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 compass:'M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7Z',
};
function icon(name,size=20,cls=''){
 return svg('<path d="'+(paths[name]||paths.star)+'"/>',size,'0 0 24 24','ic '+cls,
 'fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"');
}
const paint=c=>c[0]==='$'?'url(#'+c.slice(1)+')':c;
const gold='$star-gold',sil='$moonstone',steel='$deep-silver',sea='$cove',ice='$ice-quartz',cold='$blaze',night='$arch',flame='$amber',violet='$crystal',rose='$bloom';
const gleam='#ffdfa0',mint='#94efff',ink='#0b1231',pale='#f4fbff',blue='#a2b8ec',shadow='#303168';
const deco=(f,g,w)=>' fill="'+paint(f)+'" stroke="'+paint(g)+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"';
const p=(d,f='none',g=ink,w=.9)=>'<path d="'+d+'"'+deco(f,g,w)+'/>';
// Gradients with objectBoundingBox have no area on straight horizontal lines.
const l=(d,g=gleam,w=1.3)=>p(d,'none',g===gold?gleam:g===sil?pale:g===ice?mint:g===violet?'#bcacf9':g,w);
const c=(x,y,r,f,g=ink,w=.9)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+deco(f,g,w)+'/>';
const e=(x,y,a,b,f,g=ink,w=.9)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"'+deco(f,g,w)+'/>';
const t=(body,a,x=32,y=32)=>'<g transform="rotate('+a+' '+x+' '+y+')">'+body+'</g>';
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const glint=(x,y,r,color=pale)=>'<g transform="translate('+x+' '+y+') scale('+(r/10)+')">'+p('M0-10 1-2 5-5 2-1 9 0 2 1 5 5 1 2 0 10-1 2-5 5-2 1-9 0-2-1-5-5-1-2Z',color,'none')+'</g>';
const gem=(x,y,w,h,color=ice)=>'<g transform="translate('+x+' '+y+') scale('+w/10+' '+h/15+')">'+
 p('M0-15 10 0 0 15-10 0Z',color,pale,1.17)+p('M0-15 0 2-10 0Z',pale,'none')+
 p('M0 2 10 0 0 15Z',shadow,'none')+p('M0-15 3 0 0 15-3 0Z',color,'none')+'</g>';
const dial=(x,y,r,edge=sil)=>c(x,y,r,edge)+c(x,y,r*.81,sea,shadow,.97)+
 rep(12,i=>t(l('M'+x+' '+(y-r*.71)+'v'+(r*(i%3===0?.16:.085)),i%3===0?gleam:mint,1),i*30,x,y))+
 l('M'+(x-r*.34)+' '+(y-r*.19)+'L'+x+' '+y+'l'+(r*.41)+' '+(-r*.35),pale,1.7)+gem(x,y,r*.095,r*.126,ice);
const base=p('M10 54H54L59 59H5Z',sil)+p('M15 50H49L54 55H10Z',steel)+l('M11 54h42',gleam,.89);
const fold=(body)=>body+'<g transform="translate(64 0) scale(-1 1)">'+body+'</g>';
const glow=(x,y,r,body)=>'<g opacity=".26">'+c(x,y,r,cold,'none')+'</g>'+body;
const wing=fold(p('M18 30 2 17 7 30l9 8-8-2 8 12 7-6Z',sil)+p('M6 24 12 34 19 38Z',steel,shadow,.6)+l('M14 34 6 24',pale,1));
const drawings=[
 // The original brass pocket watch retains a gold edge. Silver setting and crown.
 t(c(32,8,5,'none',gold,2.6)+p('M27 17V9h10v8Z',sil)+
   p('M24 12 27 9H37L40 12l-2 2H26Z',gold)+c(32,37,23,steel)+dial(32,35,21.9,gold)+
   c(32,35,17.7,'none',pale,.97)+l('M14 39A18 18 0 0 1 42 20',gleam,1.07)+
   p('M11 35 14 31 17 35 14 39Zm36 0 3-4 3 4-3 4Z',sil)+gem(32,49,2.7,3.6),-16)+glint(48,18,7)+glint(12,42,4,mint),
 // Clepsydra, navigation chart, and the ceramic island lost at the rim.
 base+p('M14 17Q8 9 6 19T18 30M50 17Q56 9 58 19T46 30',steel,gold,1.5)+
   p('M12 13H52Q52 32 36 34v5H28V34Q12 32 12 13Z',sil)+p('M13 20Q28 28 51 20l-2 5-5 6Q34 35 20 30Z',violet,shadow,.8)+
   e(32,14,21,6,gold)+e(32,14,18,4,sea)+e(32,15,15.5,2.4,ice,'none')+l('M18 23 27 29 38 24 46 26',pale,.86)+
   p('M9 44Q27 55 55 44L44 52H20Z',sil)+e(32,44,23,5.4,steel)+e(32,44,20,3.2,sea,gold,1.15)+
   gem(32,40,3.6,5.6)+glint(46,11,6),
 // Sundial with a clear gnomon and an engraved day arc.
 p('M21 43 17 52 10 55v4H54v-4L47 52 43 43Z',sil)+l('M20 51h24M16 55h32',shadow)+
   e(32,39,28,12,sil)+e(32,35,28,13,sil)+e(32,35,24,10.3,sea,gold,1.12)+e(32,35,17.4,7.3,steel,mint,.94)+
   rep(16,i=>{const a=i*Math.PI/8;return l('M'+(32+20*Math.cos(a))+' '+(35+8.5*Math.sin(a))+'l'+2.6*Math.cos(a)+' '+1.18*Math.sin(a),i%2?mint:gleam,1.2)})+
   p('M33 6 48 36 27 39Z',ice)+p('M33 6 34 35 27 39 23 36Z',sil)+l('M34 10 46 34',gleam,1)+glint(46,15,8),
 // Hourglass with a broken middle column and a single rising star.
 t(p('M15 11H49Q49 23 37 30V34Q49 41 49 53H15Q15 41 27 34V30Q15 23 15 11Z',sea,blue,1.04)+
   p('M18 15Q23 16 46 15L32 30ZM18 52 32 41 46 52Z',violet,mint,.76)+
   l('M32 32v1m0 2v.5m0 2v.5',pale,1.7)+l('M20 17Q24 24 28 25M21 42l-3 6',pale,1.2)+
   fold(p('M11 11H15l-3 20 3 21H10L6 32Z',steel,gold,1.21))+
   p('M9 5H55L58 9 49 13H15L6 9ZM15 51H49L58 55 55 59H9L6 55Z',sil)+gem(32,9,4,5,violet)+gem(32,55,4,5,violet)+
   glint(32,31,6),10)+glint(48,19,6),
 // Pendulum and the waiting room's lancet windows.
 p('M15 56H49V17L32 4 15 17Z',night)+p('M19 24h26v29H19Z',sea,steel,2)+
   l('M32 27v19',gold,2.1)+gem(32,44,5.8,7.9)+fold(p('M13 24h6v30h-6Zm-3 5h3v21h-3Z',sil))+
   base+p('M7 20 32 2 57 20 52 23 32 9 12 23Z',sil)+dial(32,21,13.6,gold)+glint(43,13,6),
 // Bird cage. A pale swallow sits above a faceted pendulum.
 c(32,6,3,'none',gold,2.4)+p('M11 44V26Q11 9 32 8Q53 9 53 26V44Z',night,sil,2.2)+
   fold(l('M16 42V24Q16 13 32 8M22 41V24Q22 12 32 8',gold,1.13))+p('M8 42H56L51 47H13Z',sil)+
   p('M14 27Q24 27 27 30Q26 17 16 15Q32 15 35 26Q43 19 46 24L52 26 46 28Q41 39 27 35L19 39 23 33Z',ice,pale,1)+
   c(42,25,1,ink,'none')+p('M16 41 32 38 48 41Z',gold)+l('M20 47v6m24-6v6m-12-6v11',gold)+
   gem(20,53,2.8,4.5,violet)+gem(44,53,2.8,4.5,violet)+gem(32,56,3.7,6)+glint(48,15,6),
 // Double moon.
 base+p('M24 50H40L36 40H28Z',sil)+c(32,27,23,sea,sil,2.3)+c(32,27,19,'none',gold,1)+
   p('M33 11A16 16 0 1 0 48 33Q24 36 33 11Z',sil,pale)+c(36,23,6,violet,gleam,.82)+
   t(e(32,27,31,7,'none',gleam,.98),-22,32,27)+glint(46,16,6)+glint(20,33,6,gleam),
 // Star chart, 16 ports.
 c(32,32,26,sea,sil,2.6)+rep(16,i=>t(l('M32 7v'+(i%2===0?4:2),i%2?mint:gleam,1.4),i*22.5))+
   rep(8,i=>t(p('M32 10 36 30 32 33 28 30Z',i%2?steel:sil),45*i))+
   t(e(32,32,30,11,'none',gold,1.5),-31)+c(32,32,9,sea,gleam,1.12)+gem(32,32,6.7,11.5)+glint(15,12,6),
 // Tide pipes.
 base+rep(7,i=>{const x=9+7*i,y=[21,12,18,4,18,12,21][i];return p('M'+x+' '+y+'h5v'+(54-y)+'h-5Z',i%2?sil:steel)+l('M'+(x+1.6)+' '+(y+6)+'v'+(38-y),pale,.75)+l('M'+(x+1)+' '+(y+4)+'h3',ink,1.3)})+
   p('M10 38Q32 26 54 38V51H10Z',sea,gold,1.8)+gem(32,35,5.41,7.6)+
   p('M15 43H49V50H15Z',sil)+rep(9,i=>l('M'+(17+3.6*i)+' 43v4',ink,1.2))+glint(39,14,5),
 // Double orbit armillary.
 base+p('M26 52H38L35 40H29Z',sil)+c(32,27,21,sea,sil,1.6)+t(e(32,27,10,23,'none',violet,1.9),20,32,27)+
   t(e(32,27,28,9,'none',gold,2),-25,32,27)+t(e(32,27,27,7,'none',sil,2),44,32,27)+
   c(32,27,10,cold,pale)+l('M26 23q3-4 7-3',pale)+c(47,16,4,flame)+c(15,39,3,sil)+glint(36,29,8),
 // Blue flame in a white quartz crucible.
 base+p('M7 43 16 24 20 7H44L48 24 57 43 53 54H11Z',steel,sil,2)+p('M20 9H44L47 17H17ZM8 39H56V43H8Z',sil)+
   e(32,8,14,5,sil)+e(32,8,11,3,sea)+p('M16 53V37A16 16 0 0 1 48 37V53Z',sea,gold,1.55)+
   p('M32 51Q13 47 24 32Q25 39 28 38Q35 27 32 19Q54 40 32 51Z',ice,mint,1.2)+
   p('M31 50Q23 45 34 35Q40 45 31 50Z',cold,pale)+glint(44,18,7),
 // One ray of moonlight splits across seven facets.
 p('M5 47 29 4 59 48 29 60Z',ice,sil,1.9)+p('M29 4 22 39 29 60 5 47Z',sil,mint)+
   p('M29 4 22 39 59 48Z',sea,mint)+p('M15 31 51 39 56 47 14 35Z',violet,gleam)+
   p('M22 39 52 47 29 60Z',night,sil)+rep(5,i=>l('M27 32 59 '+(21+i*4),['#ffb0b2','#ffe7ad','#c9fff8',mint,'#b6abff'][i],1.44))+
   glint(29,32,9)+glint(23,40,6,pale),
 // Tow engine. Two wheels joined by starlight.
 base+p('M9 52 13 18 26 14 31 35 46 20 54 52Z',steel)+
   l('M22 8 51 25M10 32 34 50',sil,2.6)+c(20,22,14,night,sil,2)+c(44,37,16,sea,gold,2)+
   rep(8,i=>t(l('M44 23v12',i%2?gold:sil,1.64),i*45,44,37))+rep(3,i=>t(e(20,22,11,4,'none',blue,1.2),i*60,20,22))+
   c(20,22,3.5,cold)+gem(44,37,5,9,flame)+glint(31,15,6),
 // The spindle and its silver threads.
 t(p('M32 2 40 53 32 62 24 53Z',sil,gleam)+p('M19 15H45L40 49H24Z',night)+
   rep(7,i=>t(e(32,20+i*4,14-i*.4,3.2,'none',i%2?ice:violet,1.7),-15,32,20+i*4))+
   e(32,16,18,4,sil)+e(32,48,18,4,sil)+gem(32,32,5.3,10,violet)+l('M15 32Q4 32 10 49',pale,1.1),17)+glint(48,24,7),
 // Eclipse ark.
 c(30,25,20,night,flame,3)+glint(12,21,9)+p('M4 40Q32 49 60 36L48 52H16Z',sea,gold,1.8)+
   p('M19 38 30 7V38ZM33 10V38H51Z',sil,gold,1.1)+p('M33 13 45 37 36 35Z',violet)+
   p('M31 4 42 7 31 11Z',ice)+l('M8 53q10 6 24 2t24-1M14 59q12 3 36 0',mint)+gem(31,44,4,7),
 // The bell from the far shore.
 wing+c(32,9,5,'none',gold,3)+p('M14 41C18 39 14 11 32 11S46 39 50 41L58 49H6Z',sil,steel,1.72)+
   p('M26 16Q17 31 22 42H16Q18 22 26 16Z',steel)+'<g opacity=".8">'+l('M12 43Q32 38 52 43',gold,2.1)+'</g>'+
   e(32,49,26,6,night,gold,2.8)+c(32,53,6,flame)+gem(32,30,6.5,10.1)+glint(48,16,10)+glint(14,23,6),
];
function art(i,n=62){return svg('<use href="#clock-'+i+'"/>',n,'0 0 64 64','art')}
function logo(n=51){
 const body=c(32,32,24,sea,gold,1.35)+c(32,32,19,'none',blue,.81)+
  rep(8,i=>t(p('M32 9 37 27 32 35 27 27Z',i%2?steel:sil,'none'),45*i))+
  rep(4,i=>t(p('M32 0 36 23 32 31 28 23Z',sil,gold,1.09),90*i))+
  t(e(32,32,34,11,'none',gold,1.42),-33)+c(32,32,10,sea,pale,1.1)+gem(32,32,6.1,11.7)+
  glint(49,10,6)+glint(12,51,5,gleam);
 return svg(body,n,'0 0 64 64','art logo');
}

// Engraved shop signs, miniature stone buildings and school insignia.
// Each is defined once in the hidden SVG atlas and instanced with <use>.
const move=(body,x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
const ring=(shade=sil)=>c(32,32,25,sea,shade,3)+c(32,32,18,'none',blue,1.4);
const facet=(shade=ice)=>p('M32 3 55 17 55 46 32 61 9 46 9 17Z',steel,shade,1.8)+
 p('M32 8 50 19 50 44 32 54 14 44 14 19Z',sea,shade,1.3);
const rising=(f=gold,shade=flame)=>rep(8,i=>t(p('M32 1 37 17 32 22 27 17Z',f,gleam,.77),i*45))+c(32,32,16,shade,f,2.4)+glint(31,31,12);
const crescent=(shade=sil)=>p('M43 5A28 28 0 1 0 60 36A21 21 0 0 1 43 5Z',shade,pale,1.4)+glint(42,19,9,gleam);
const tower=fold(
 p('M6 47H24L21 17H9Z',sil,shadow,1.5)+p('M4 17 15 3 26 17Z',steel,pale,1)+
 l('M13 26v13m5 0V26',shadow,2)+p('M4 46H26V51H4Z',sil,shadow,1.5));
const vessel=p('M22 7H42V16Q60 29 52 47L43 57H21L12 47Q4 29 22 16Z',sea,pale,2.4)+
 p('M13 32Q24 24 32 31T51 31Q55 46 41 54H23Q10 47 13 32Z',ice,mint,1.3)+p('M18 4H46V13H18Z',gold);
const amberflame=p('M29 3Q31 18 19 25T13 47Q23 66 42 57T49 19Q45 28 37 28Q44 16 29 3Z',flame,gleam,1.4)+
 p('M34 27Q34 34 26 41T31 54Q44 51 34 27Z',pale,gleam,.77);
const signs=[
 // 琥珀指套
 t(p('M17 36V18A15 15 0 0 1 47 18V36L51 43V56H13V43Z',gold,pale,1.38)+
   p('M17 20Q32 27 47 20V37Q32 43 17 37Z',night,gleam,1.5)+l('M16 47h32m-32 5h32',shadow,1.6)+
   gem(32,30,9,15,flame),31)+glint(48,9,10),
 // 月银轴承
 ring(sil)+rep(8,i=>t(c(32,11,3.25,i%2?gold:ice,ink,1.1),45*i))+
 c(32,32,11,'none',sil,4)+gem(32,32,4,8)+glint(51,16,10),
 // 羽笔代班
 p('M7 58 19 31Q25 9 57 4L51 17 41 22H49L40 37 26 40 32 44 19 47Z',sil,blue,1.2)+
 p('M13 51 52 9 22 42Z',violet)+l('M8 59 49 11',gleam,2.4)+glint(20,20,9)+gem(12,52,4.1,7.8,ice),
 // 轮机长
 rep(8,i=>t(p('M30 1H34V32H30Z',sil,blue,.72),45*i))+c(32,32,22,'none',gold,5)+
 c(32,32,10,sea,sil,2.7)+gem(32,32,5,8,ice),
 // 引潮员
 p('M5 49Q10 17 30 14Q56 9 56 34Q48 22 39 30T49 46L58 44Q52 56 37 56T5 49Z',ice,pale,1.88)+
 p('M8 49Q16 24 35 21Q13 35 31 50Z',steel,'none')+glint(50,13,10)+l('M4 58Q18 53 32 58T60 56',mint,2),
 // 拾星网
 t(p('M6 14Q32 9 58 14L42 45H22Z',sea,mint,1.9)+
   l('M8 14 41 45M24 12 49 31M56 14 24 45M42 12 15 29',mint,1.55)+
   p('M29 44H35V62H29Z',gold,gleam)+e(32,14,26,7,'none',gold,2.9),27)+glint(37,15,13,gleam)+glint(24,31,7),
 // 巡夜海鸥
 p('M4 10Q18 11 29 27Q41 8 61 15Q44 18 36 36L45 33 57 37 43 40 33 49 11 52 19 42Q21 22 4 10Z',sil,pale,1.36)+
 p('M22 37Q27 32 36 31L43 40 33 49 21 49Z',ice,'none')+c(44,36,1.4,ink)+glint(24,11,7,gleam),
 // 鸣响线圈
 gem(32,31,15,28,violet)+t(rep(4,i=>e(32,14+12*i,24,6,'none',i%2?gold:sil,2.72)),15)+
 glint(54,24,8),
 // 典当行
 p('M10 25H54V53H10Z',steel,blue,1.5)+
 rep(3,i=>p('M'+(15+i*13)+' 26h8v27h-8Z',sil,shadow,1.2))+
 p('M3 25 32 6 61 25Z',gold,gleam,1.45)+base+gem(32,19,6,9),
 // 双生灯芯
 move(amberflame,-3,4,.78)+move(amberflame,20,1,.78)+base+glint(29,23,9),
 // 星潮储罐
 vessel+glint(29,38,12)+glint(47,20,7,gleam),
 // 海港塔群
 tower+move(p('M18 54H46L42 23H22Z',sil,steel,1.35)+
 p('M16 25 32 7 48 25Z',steel,blue,1.4)+gem(32,33,6.3,11.2),0,-5)+base+glint(33,7,9)
];
const blocks=[
 // 月井 · 日轮 · 砂斗
 move(crescent(),7,0,.8)+e(32,46,26,9,ice,sil,3.5)+l('M13 54V58H51V54',blue,3)+gem(32,48,5,10),
 rising(),
 p('M6 21H58L40 47V57H24V47Z',steel,mint,1.63)+p('M7 21H57L43 34H20Z',ice,pale,1.44)+
 e(32,21,25,6,sea,sil,2)+glint(32,15,15)+glint(48,7,6,gleam)+gem(32,43,6.1,10),
 // 倒流 · 过载 · 引力
 c(32,32,24,sea,blue,2)+l('M30 17V33L44 42',pale,3)+
 p('M8 24C11 6 38-5 57 24C44 11 21 10 16 26L25 24 8 37 2 19Z',sil,pale,1.25)+gem(31,32,4.2,6.8,violet),
 c(32,32,22,night,gleam,1.65)+p('M35 2 10 37H28L20 62 56 25H36L47 2Z',flame,gleam,1.78)+glint(33,27,9),
 c(32,32,17,sea,blue,1.62)+t(e(32,32,31,10,'none',ice,2.4),-34)+
 t(e(32,32,27,12,'none',sil,1.9),53)+c(15,43,4.35,cold)+gem(32,32,6,11),
 // 复制 · 断尾再生 · 循环
 p('M5 6H42V43H5Z',steel,gleam,2)+p('M21 21H58V58H21Z',sea,pale,2)+
 gem(17,17,6,11,gold)+gem(39,39,8,14,gold),
 p('M50 5Q5 17 11 40Q13 51 24 54L34 45Q19 39 36 30L33 25 48 20Z',sil,gleam,1.35)+
 p('M41 47Q54 43 53 31Q66 54 33 59Z',gold,gleam,1.22)+glint(31,42,11,gleam),
 c(32,32,24,sea,gleam,1.4)+rep(3,i=>t(p('M6 24Q10 5 34 5V1L45 12 33 19V14Q13 14 6 24Z',gold,gleam,1.36),i*120))+
 gem(32,32,7,13,gold),
 // 潮门 · 落日 · 逆星
 p('M8 52V24A24 24 0 0 1 56 24V52H44V24A12 12 0 0 0 20 24V52Z',sil,blue,1.36)+
 base+gem(32,30,7,15,violet)+l('M3 45Q17 39 32 45T61 43',mint,2.74),
 move(rising(),1,7,.97)+p('M0 40Q16 36 32 40T64 39V58H0Z',night,'none')+
 l('M1 39Q16 35 32 39T63 38M8 48H55M21 56H44',gleam,2.72),
 c(32,32,24,sea,mint,1.87)+rep(4,i=>t(p('M32 1 41 26 32 35 23 26Z',ice,pale,1.2),45+i*90))+
 gem(32,32,8.2,17.7,violet)
];
const colleges=[ring(gold)+move(rising(),4,4,.87),ring(sil)+move(crescent(),10,11,.71),ring(ice)+
 rep(4,i=>t(p('M32 3 40 25 32 39 24 25Z',ice,pale,.73),i*90))+gem(32,32,7,11,violet)];
const waypoints=[signs[11],signs[4],blocks[2],move(drawings[14],0,0),drawings[15]];
const library={clock:drawings,shop:signs,block:blocks,school:colleges,isle:waypoints};
function stamp(type,i,size=28){
 return svg('<use href="#'+type+'-'+i+'"/>',size,'0 0 64 64','art stamp '+type+'-art');
}
const sheet=Object.entries(library).map(([name,symbols])=>symbols.map((a,i)=>'<g id="'+name+'-'+i+'">'+a+'</g>').join('')).join('');
G.V={defs:defs+svg('<defs>'+sheet+'</defs>',0,'0 0 0 0','defs'),icon,art,logo,stamp};
})(globalThis);

