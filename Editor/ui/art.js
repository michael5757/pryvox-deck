// SPDX-License-Identifier: GPL-3.0-or-later
// Static artwork is rasterized only when editing a theme. A seed keeps textures stable.
function scenery(key){
 const g=canvas(W,H),tau=Math.PI*2;
 let seed=941;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const rect=(x,y,w,h,c,r=0)=>{g.fillStyle=c;if(!r){g.fillRect(x,y,w,h);return}g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
 const path=(p,c,w=0)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
 if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.closePath();g.fill()}};
 const fade=(x1,y1,x2,y2,...colors)=>{let f=g.createLinearGradient(x1,y1,x2,y2);colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f};
 const glow=(x,y,r,c)=>{let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');circle(x,y,r,f)};
 const mark=(x,y,size)=>{g.save();g.translate(x,y);g.scale(size/96,size/96);for(const [color,d] of RAW.layers){g.fillStyle=color;g.fill(new Path2D(d))}g.restore()};
 const cuts=(x,y,n,c,w=4)=>{for(let j=0;j<n;j++,x+=w+4)path([x,y,x+6,y-10,x+w+6,y-10,x+w,y],c)};
 if(key==='orbit'){
   const frame=(x,y,w,h,r,c)=>{g.beginPath();g.roundRect(x+.5,y+.5,w-1,h-1,r);g.lineWidth=1;g.strokeStyle=c;g.stroke()};
   mark(10,3,34);
   cuts(201,26,4,'#344451',3);
   frame(12,44,224,127,15,'#19434a');frame(244,44,224,127,15,'#393255');
   frame(12,176,224,87,14,'#303b46');frame(244,176,224,87,14,'#303b46');
   for(let j=0;j<5;j++)for(let k=0;k<3;k++)circle(190+j*7,192+k*5,.95,'#6d5870');
   rect(14,273,452,1,'#2b394b');rect(169,284,1,20,'#334154');rect(337,284,1,20,'#334154');
   path([353,291,358,291,364,286,364,302,358,297,353,297],'#b8fa62');
   for(let i=0;i<2;i++){g.strokeStyle='#b8fa62';g.lineWidth=1.8;g.beginPath();g.arc(362,294,7+i*5,-.78,.78);g.stroke()}
 }
 if(key==='dawn'){

   circle(344,99,46,'#ffe3a1');
   for(let k=0;k<45;k++){let x=rand()*480,y=rand()*75;if(x>235&&Math.hypot(x-344,y-99)>54)circle(x,y,rand()*.8+.2,'#ffeacb99')}
   for(let [x,y,w] of [[256,89,60],[363,78,76],[391,71,51],[288,108,96],[262,113,40],[165,32,126],[34,141,164]]){
     path([x,y,x+w*.4,y-1.3,x+w*.5,y-2.1,x+w,y,x+w*.57,y+.45],'#ffdeb06e')
   }
   for(let [x,y,s] of [[249,57,1],[264,50,.63],[278,58,.77]]){
    g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(-7,-2);g.quadraticCurveTo(-2,-2,0,1.7);g.quadraticCurveTo(2,-3,7,-4);g.strokeStyle='#d58e94';g.lineWidth=1.35;g.stroke();g.restore()
   }
   const cliff=(pts,c)=>path([...pts,480,225,0,225],c);
   cliff([0,133,64,142,97,136,139,145,197,121,224,124,262,107,298,129,316,119,348,139,366,131,409,107,429,115,480,89],'#ce7065');
   cliff([0,140,45,155,114,149,164,166,246,130,264,136,291,124,327,148,363,155,409,137,458,108,480,121],'#975166');
   cliff([0,166,40,145,96,138,123,145,158,141,218,164,258,149,298,161,344,166,365,170,393,140,426,142,480,115],'#623d5c');
   // Reflections and tapered foreground evergreens.
   rect(0,165,480,51,fade(0,165,0,220,'#fb9b74','#4c4159'));
   for(let k=0;k<55;k++)rect(338+(rand()-.5)*80,165+rand()*42,rand()*21,1,'#ffc79199');
   for(let side=0;side<2;side++){
    g.save();if(side){g.translate(480,0);g.scale(-1,1)}
    let len=side?109:275;
    for(let band=0;band<2;band++){
     let c=band?'#151c31':'#37304d';
     for(let x=0;x<len;x+=2){
      let y=146+band*14+72*(x/len)**1.5+Math.sin(x/28)*3;
      rect(x,y,2.1,228-y,c);
      if(rand()>.45)continue;
      let h=(1-x/len)*rand()*(band?55:30)+4;
      for(let q=0;q<4;q++){let w=h*(.071+.024*q),top=y-h+q*h*.19;path([x,top,x-w,top+h*.47,x+w,top+h*.47],c)}
     }
     len*=.94
    }
    g.restore()
   }
   g.clearRect(0,213,W,107);
   rect(158,220,1,78,'#343349');rect(311,220,1,78,'#343349')
 }
 if(key==='pit'){

   path([0,0,201,0,176,46,0,46],'#e4ff39');
   for(let i=0;i<3;i++){let x=207+i*14;path([x,0,x+8,0,x-17,46,x-25,46],i===0?'#e4ff39':'#5b6531')}
   for(let j=0;j<5;j++)for(let k=0;k<8;k++)if((j+k)%2===0)rect(256+k*8-j*3,4+8*j,8,8,'#3a3d3e');
   for(let j=0;j<2;j++){
    let y=60+101*j;rect(91,y,1,54,'#43464b');rect(300,y,1,54,'#43464b');
    for(let k=0;k<41;k++)rect(19+11*k,y+64,1,k%5?3:6,'#767a7c')
   }
   rect(0,260,480,1,'#43464b');cuts(205,294,5,'#878e95',6)
 }
 if(key==='echo'){

   for(let x=4;x<480;x+=12)for(let y=6;y<320;y+=12)rect(x,y,1,1,'#95ffdd26');
   for(let j=0;j<72;j++){
     let a=tau*j/72;let line=d=>[124+Math.cos(a)*d,156+Math.sin(a)*d];
     path([...line(100),...line(j%6?103:108)],j%6?'#24706d':'#76cdc2',j%6?1:2)
   }
   for(let r of [18,33,48]){g.beginPath();g.arc(124,156,r,0,tau);g.strokeStyle='#246765';g.lineWidth=.9;g.stroke()}
   path([124,102,124,210],'#246765',1);path([70,156,178,156],'#246765',1);
   let sweep=g.createConicGradient(-1.3,124,156);sweep.addColorStop(0,'#65ffd24a');sweep.addColorStop(.001,'#65ffd200');sweep.addColorStop(.79,'#65ffd200');sweep.addColorStop(1,'#65ffd24a');
   circle(124,156,50,sweep);path([124,156,138,108],'#89ffdb',1.5);
   for(let [x,y] of [[113,134],[153,169],[97,179],[124,156]]){glow(x,y,11,'#6cffbc80');circle(x,y,2.3,'#a3ffe2')}
   for(let k=0;k<3;k++){rect(257,70+k*63,4,15,['#71ffcc','#69caff','#ffdb82'][k]);rect(257,108+k*63,201,1,'#225053')}
   path([356,286,362,286,368,280,368,298,362,292,356,292],'#ffdb82');
   g.beginPath();g.arc(366,289,8,-.82,.82);g.strokeStyle='#ffdb82';g.lineWidth=1.7;g.stroke();
   rect(22,265,437,1,'#28595b');rect(22,43,437,1,'#28595b');
   for(let j=0;j<27;j++)rect(160+j*6,21-5*Math.sin(j*.13)**2,2,4+10*Math.sin(j*.13)**2,'#357b74')
 }
 if(key==='print'){
   rect(20,43,440,3,'#f4f4ed');rect(240,44,2,258,'#f4f4ed');rect(20,300,440,2,'#f4f4ed');
   rect(21,206,201,1,'#928e85');
   for(let j=0;j<3;j++)rect(261,109+j*62,197,1,'#c6c5b9');
   for(let j=0;j<8;j++)circle(215+j*10,24,4,j>4?'#ff7156':'#f4f4ed');
   for(let j=0;j<14;j++)rect(21+15*j,192,9,3,'#ff7156');
 }
 if(key==='city'){


   for(let j=0;j<60;j++){let x=2*Math.floor(rand()*240),y=2*Math.floor(rand()*55);if(x<240&&y>12)continue;
      rect(x,y,2,2,'#ffe4c0');if(j%7===0){rect(x-2,y,6,2,'#ffceeb');rect(x,y-2,2,6,'#ffceeb')}}
   for(let j=-12;j<=12;j++){
    if(j===2||j===5||j===8||j===11)continue;
    let w=4*Math.round(Math.sqrt(154-j*j));rect(360-w,79+4*j,w*2,4,j<0?'#ffdf94':'#ffab80')
   }
   for(let l=0;l<3;l++){
    let x=0;
    while(x<480){
     let w=8+4*Math.floor(rand()*9),y=110+16*l+2*Math.floor(rand()*21)-(x>240?20:0),c=['#72418a','#442c71','#211c4d'][l];
     rect(x,y,w,204-y,c);rect(x+4,y-6,w/2,6,c);if(rand()<.33)rect(x+4,y-20,2,20,c);
     for(let k=x+4;k<x+w-3;k+=6)for(let r=y+5;r<185;r+=7)if(rand()>.6)rect(k,r,3,3,rand()>.48?'#ffa3a5':'#8e7bd5');
     x+=w+2
    }
   }
   g.clearRect(0,184,W,136);rect(0,182,W,2,'#f596d3');rect(0,309,W,2,'#47336a');
   for(let i=0;i<8;i++)rect(365+12*i,306,8,7,['#ff87bc','#63f7e5','#fbd45f'][i%3])
 }
 if(key==='ion'){
   rect(21,219,438,1,'#2b3942');rect(241,231,1,64,'#2b3942');mark(73,7,33)
 }
 return g
}
