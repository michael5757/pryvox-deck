// SPDX-License-Identifier: GPL-3.0-or-later
// All dimensions are physical LCD pixels. Templates return independent, editable layers.
const editions=[
 ['Orbit','orbit','#000000'],['Horizon','dawn','#000000'],['Vector','pit','#000000'],
 ['Sonar','echo','#000000'],['Paper','print','#000000'],['Nebula','city','#000000'],['Ion','ion','#000000']
];
const original=()=>template(0);
function template(i){
 if(!editions[i])return {name:'Canvas',base:'solid',bg:'#000000',light:57,flip:false,items:[]};
 let [name,base,bg]=editions[i],items=[];
 const t=(text,x,y,w,h,color='#d4deea',align=1,font='Pryvox')=>items.push({...block('label',0,x,y,w,h,color),text,font,align});
 const n=(id,x,y,w,h,color='#fafbff',align=1,font='Pryvox')=>items.push({...block('num',id,x,y,w,h,color),font,align});
 const r=(id,x,y,w,stroke,color,track,start=-90,segments=0,linked=true)=>items.push({...block('ring',id,x,y,w,w,color),track,stroke,start,segments,linked});
 const b=(id,x,y,w,h,color,track,gradient=false)=>items.push({...block('bar',id,x,y,w,h,color),track,gradient});
 const white='#f5faff',muted='#a8bed3',lime='#b8fa62',teal='#52eada',purple='#b59aff',orange='#ffb06a';
 if(base==='orbit'){
   for(let j=0;j<2;j++){
     let x=232*j,c=j?purple:teal;
     r(j,19+x,56,104,8,c,j?'#352b53':'#124143',-90,40);
     t(j?'GPU':'CPU',39+x,76,64,16,c);
     n(j,37+x,93,68,34);
     t('%',59+x,127,24,15,muted);
     t(j?'VIDEO':'COMPUTE',133+x,56,94,14,muted,0);
     n(3+j,133+x,76,51,26,white,0);t('°C',185+x,81,30,18,c,0);
     b(3+j,134+x,106,87,5,c,'#2a364a');
     n(j?6:5,132+x,125,j?65:45,j?19:22,white,0);
     t(j?'MiB':'GHz',j?430:180,130,j?31:40,14,muted,0)
   }
   r(2,23,180,76,6,orange,'#4c362e',-90,32);
   n(2,34,198,54,26);t('%',51,225,20,14,orange);
   t('RAM',114,189,95,22,orange,0);t('MEMORY',114,222,99,15,muted,0);
   t('SSD C:',263,186,91,19,white,0);n(8,373,186,48,20,white,2);t('°C',424,188,34,16,muted);
   b(9,264,226,121,10,lime,'#2c3e3e',true);n(9,387,218,51,25,lime,2);t('%',440,223,19,17,lime);
   t('PRYVOX DECK',51,12,140,19,white,0);n(13,230,13,129,17,muted,2);n(12,370,7,91,28,lime,2);
   for(let j=0;j<2;j++){let x=168*j;t(j?'↓':'↑',17+x,284,21,19,j?purple:teal);n(10+j,42+x,282,64,22,white,0);t('MiB/s',104+x,287,53,14,muted,0)}
   n(7,386,282,53,22,white,2);t('%',440,285,22,17,muted)
 }
 if(base==='dawn'){
   const cream='#fff6de';
   n(12,18,23,225,69,cream,0,'Pryvox Air');n(13,22,99,183,23,cream,0);
   for(let j=0;j<3;j++){
     const x=18+153*j,c=['#fca277','#f7cf8f','#abbddd'][j];
     t(['CPU','GPU','RAM'][j],x,217,61,17,c,0);
     if(j<2){n(j+3,x+60,217,42,18,cream,2);t('°C',x+103,219,24,15,c)}
     n(j,x-1,238,91,45,cream,1);t('%',x+95,249,29,22,c);
     b(j,x,294,128,5,c,'#33384c')
   }
 }
 if(base==='pit'){
   const yel='#e4ff39',fog='#b8bec5';
   t('VECTOR',19,11,113,24,'#171920',0);n(12,350,10,111,25,white,2);
   for(let j=0;j<2;j++){
     const y=60+j*101,c=j?'#ff663d':yel;
     t(j?'GPU':'CPU',18,y+1,69,23,c,0);
     n(j+3,16,y+35,48,21,white,0);t('°C',61,y+37,24,17,fog);
     n(j,101,y-5,153,68,white,2,'Pryvox Narrow');t('%',259,y+6,28,26,c);
     t(j?'VRAM':'CLOCK',321,y,139,16,fog,0);
     n(j?6:5,319,y+24,92,31,white,0,'Pryvox Narrow');t(j?'MiB':'GHz',419,y+34,43,17,c,2);
     b(j,19,y+72,442,10,c,'#393d40',true)
   }
   t('RAM',20,274,62,19,fog,0);n(2,82,269,64,29,yel,2);t('%',149,275,21,18,fog);
   t('SSD',267,274,96,19,fog,0);items.at(-1).cycleDrive=true;
   n(9,371,269,64,29,white,2);items.at(-1).cycleDrive=true;t('%',438,275,21,18,fog);
 }
 if(base==='echo'){
   const c=['#71ffcc','#69caff','#ffdb82'];
   for(let j=0;j<3;j++){
     let y=61+j*63;
     r(j,27+j*18,59+j*18,194-36*j,10,c[j],'#16393c',-90,64,false);
     t(['CPU','GPU','RAM'][j],272,y+8,60,20,c[j],0);
     n(j,350,y,81,37,white,2);t('%',434,y+10,24,19,c[j]);
   }
   t('S O N A R',23,14,136,18,c[0],0);n(12,349,9,107,27,c[0],2);
   t('↑',20,279,24,19,c[0]);n(10,47,277,70,23,white,0);
   t('↓',181,279,24,19,c[1]);n(11,207,277,70,23,white,0);
   t('MiB/s',284,283,66,16,'#89c5bb',0);n(7,388,278,48,22,c[2],2);t('%',437,281,20,16,c[2]);
 }
 if(base==='print'){
   const ink='#f4f4ed',rust='#ff7156',gray='#acb7bd';
   t('PRYVOX DECK',20,14,161,21,ink,0);t('ED. 05',358,14,101,20,rust,2);
   n(12,12,69,221,70,ink,1,'Pryvox Narrow');n(13,26,155,191,23,rust,1);
   for(let j=0;j<4;j++){
     let y=58+j*62;
     t(['CPU','GPU','RAM','SSD'][j],261,y+5,70,20,ink,0);n([0,1,2,9][j],343,y,92,29,ink,2);t('%',439,y+6,22,18,gray);
     b([0,1,2,9][j],262,y+36,196,7,j===0?rust:ink,'#393d40')
   }
   for(let j=0;j<2;j++){
     let y=224+36*j;t(j?'GPU':'CPU',23,y+2,53,18,gray,0);n(j+3,110,y,72,23,ink,2);t('°C',184,y+3,34,18,rust)
   }
 }
 if(base==='city'){
   const mist='#fff5ea';
   n(12,17,17,218,54,mist,0,'Pryvox Grid');n(13,20,82,165,19,'#ffcddd',0,'Pryvox Grid');
   for(let j=0;j<3;j++){
     let y=198+j*37,c=['#ff87bc','#63f7e5','#fbd45f'][j];
     t(['CPU','GPU','RAM'][j],19,y+4,60,20,c,0);
     b(j,93,y+8,262,12,c,'#393767');
     n(j,368,y,63,26,mist,2,'Pryvox Grid');t('%',433,y+5,25,18,c)
   }
 }
 if(base==='ion'){
   t('ION',23,15,80,21,lime,0);n(12,355,12,104,25,white,2);
   for(let j=0;j<3;j++){
     let x=25+j*152,c=[lime,teal,orange][j];
     r(j,x,79,126,8,c,'#25303b');n(j,x+17,118,92,40,white);
     t('%',x+32,163,62,17,c);t(['CPU','GPU','RAM'][j],x,47,126,19,muted);
   }
   for(let j=0;j<2;j++){
     let x=28+228*j;t(j?'GPU °C':'CPU °C',x,238,85,18,muted,0);
     n(3+j,x+103,231,90,29,white,2);b(3+j,x,277,193,9,j?teal:lime,'#263241')
   }
 }
 return {name,base,bg,items,light:57,flip:false}
}
