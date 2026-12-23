// SPDX-License-Identifier: GPL-3.0-or-later
// Hand-drawn center lines on a 6 × 10 grid. No font files or external atlases.
const strokes={
  '0':'M3 0 Q6 0 6 3.3V6.7Q6 10 3 10Q0 10 0 6.7V3.3Q0 0 3 0Z',
  '1':'M.6 2.3L3.55 0V10M1 10H5.9',
  '2':'M0 2.3Q.4 0 3 0Q6 0 6 2.6C6 5.75 0 6.15 0 10H6',
  '3':'M0 0H5.8L2.5 4.1C7.6 3.8 7 10 3.1 10Q.6 10 0 8.2',
  '4':'M4.2 0L0 6.9H6.4M4.9 3.8V10',
  '5':'M5.7 0H.5L.2 4.5C2.1 3.35 6 3.3 6 6.8Q6 10 3 10Q.9 10 0 8.6',
  '6':'M5.65 1Q4.9 0 3.3 0Q0 0 0 5.2V7Q0 10 3 10Q6 10 6 7Q6 4 3 4Q1 4 0 5.9',
  '7':'M0 0H6L1.65 10',
  '8':'M3 4.7C-.7 4.7 -.7 0 3 0S6.7 4.7 3 4.7C-1 4.7 -1 10 3 10S7 4.7 3 4.7Z',
  '9':'M.4 9Q1.2 10 2.7 10Q6 10 6 4.8V3Q6 0 3 0Q0 0 0 3Q0 6 3 6Q5 6 6 4.1',
  A:'M0 10L3 0 6 10M1 7H5',B:'M0 0V10H3Q6 10 6 7.45Q6 4.9 3 4.9H0H3Q5.7 4.9 5.7 2.45Q5.7 0 3 0Z',
  C:'M6 2Q5.5 0 3 0Q0 0 0 3V7Q0 10 3 10Q5.5 10 6 8',D:'M0 0H2.5Q6 0 6 3.6V6.4Q6 10 2.5 10H0Z',
  E:'M6 0H0V10H6M0 5H4.8',F:'M6 0H0V10M0 5H4.8',G:'M6 1.8Q5 0 3 0Q0 0 0 3V7Q0 10 3 10Q6 10 6 7V5H3.6',
  H:'M0 0V10M6 0V10M0 5H6',I:'M1 0H5M3 0V10M1 10H5',J:'M6 0V7Q6 10 3 10Q0 10 0 7',
  K:'M0 0V10M6 0L0 6.1M2.55 3.6L6 10',L:'M0 0V10H6',M:'M0 10V0L3 6 6 0V10',
  N:'M0 10V0L6 10V0',O:'M3 0Q6 0 6 3V7Q6 10 3 10Q0 10 0 7V3Q0 0 3 0Z',
  P:'M0 10V0H3Q6 0 6 2.9Q6 5.8 3 5.8H0',Q:'M3 0Q6 0 6 3V7Q6 10 3 10Q0 10 0 7V3Q0 0 3 0ZM3 7L6 10',
  R:'M0 10V0H3Q6 0 6 2.8Q6 5.6 3 5.6H0M3.3 5.6L6 10',S:'M5.8 1.4C4.6 -.9 0 -.4 0 2.4C0 5.9 6 4 6 7.45C6 10.6 1 10.8 0 8.5',
  T:'M0 0H6M3 0V10',U:'M0 0V7Q0 10 3 10Q6 10 6 7V0',V:'M0 0L3 10 6 0',W:'M0 0L1 10 3 4.5 5 10 6 0',
  X:'M0 0L6 10M6 0L0 10',Y:'M0 0L3 5 6 0M3 5V10',Z:'M0 0H6L0 10H6',
  i:'M3 3.5V10M3 .2V.4',z:'M.4 3.5H5.6L.4 10H5.6',s:'M5.4 4.3C4.5 3 1 3 1 4.9C1 7.2 5.4 6.2 5.4 8.4C5.4 10.4 1.7 10.4 .6 9.25',
  '/':'M0 10L6 0','-':'M.8 5H5.2','+':'M0 5H6M3 2V8',':':'M3 2.3V2.55M3 7.4V7.65','.':'M3 9.55V9.85',
  '°':'M3 0A1.8 1.8 0 1 0 3.01 0','%':'M.2 10L5.8 0M1 0A1.25 1.45 0 1 0 1.01 0M5 7A1.25 1.45 0 1 0 5.01 7',
  '↑':'M0 3.5L3 0 6 3.5M3 0V10','↓':'M0 6.5L3 10 6 6.5M3 10V0',' ':''
};
const paths=new Map();
const typefaces=['Pryvox','Pryvox Air','Pryvox Narrow','Pryvox Grid'];
const pixelRows=['1f11111111111f','040c040404040e','1f01011f10101f','1f01010f01011f','1111111f010101','1f10101f01011f','1f10101f11111f','1f010102040808','1f11111f11111f','1f11111f01011f','00000000000004','00040000000400','0000000e000000','01010204081010','00000000000000'];
function drawType(ctx,s,w,h,font,col,align,atlas=false){
 const letters=Array.from(s);
 if(!typefaces.includes(font)||letters.some(c=>!(c in strokes))){
   ctx.font='bold '+Math.round(h*.84)+'px "'+(typefaces.includes(font)?'Segoe UI':font)+'"';
   ctx.fillStyle=col;ctx.textAlign=['left','center','right'][align];ctx.textBaseline='middle';ctx.fillText(s,w*align/2,h*.5,w);return
 }
 const size=atlas?w:Math.min(w/Math.max(letters.length,1),h*(font==='Pryvox Narrow'?.56:.73));
 const x=(w-size*letters.length)*align*.5;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.fillStyle=ctx.strokeStyle=col;
 for(let i=0;i<letters.length;i++){
   let c=letters[i],dx=x+size*i;
   if(font==='Pryvox Grid'&&chars.includes(c)){
     let bits=pixelRows[chars.indexOf(c)];
     for(let r=0;r<7;r++)for(let j=0;j<5;j++)if(parseInt(bits.slice(r*2,r*2+2),16)&(16>>j)){
       let x0=Math.round(dx+size*(j+.5)/6),y0=Math.round(h*(r+.5)/8);
       ctx.fillRect(x0,y0,Math.round(dx+size*(j+1.5)/6)-x0,Math.round(h*(r+1.5)/8)-y0)
     }
     continue
   }
   if(!paths.has(c))paths.set(c,new Path2D(strokes[c]));
   ctx.save();ctx.translate(dx+size/2,h/2);ctx.scale(size/(atlas?9.1:9.7),h/13.2);ctx.translate(-3,-5);
   ctx.lineWidth=font==='Pryvox Air'?1.08:atlas?2:1.77;
   if(c==='%'||c==='°')ctx.lineWidth=1.4;
   ctx.stroke(paths.get(c));ctx.restore()
 }
 ctx.restore()
}
function layoutWidth(font,h){return Math.max(3,Math.round(h*(font==='Pryvox Narrow'?.55:font==='Pryvox Grid'?.75:font==='Pryvox' ||font==='Pryvox Air'?.64:.7)))}

