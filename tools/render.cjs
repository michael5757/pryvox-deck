// SPDX-License-Identifier: GPL-3.0-or-later
// Local build utility. Uses the same Canvas2D renderer as Studio, no network.
const { chromium }=require('playwright-core');
const fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const fixtures=process.argv.includes('--fixtures');
const source=name=>fs.readFileSync('Editor/ui/'+name+'.js','utf8');
const engine=['assets','i18n','lettering','art','themes','engine'].map(source).join('\n');
const sample=[34,67,58,53,61,4000,3264,38,42,76,13,186,'17:42','21/12/2026'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-background-networking']});
 try{
 const page=await browser.newPage({viewport:{width:480,height:320}});
 await page.route('**/*',route=>route.abort());
 await page.addScriptTag({content:engine});
 fs.mkdirSync('previews',{recursive:true});
 if(fixtures)fs.mkdirSync('work/tests',{recursive:true});
 const names=await page.evaluate(()=>editions.map(e=>e[1]));
 for(let i=0;i<names.length;i++){
 const data=await page.evaluate(({i,sample})=>{
   const d=template(i),ctx=canvas(480,320),snapshot=JSON.stringify(d),plan=compile(d);
   if(d.bg!=='#000000'||plan.bg[W*H-1]!==0)throw Error('Expected black background in '+d.name);
   const tinted=compile({...d,bg:'#134683'});
   if(tinted.bg[W*H-1]!==rgb('#134683'))throw Error('Stale background in '+d.name);
   const plain=compile({...d,base:'solid',bg:'#134683'});
   if(!tinted.bg.some((px,i)=>px!==plain.bg[i]))throw Error('Missing artwork in '+d.name);
   if(encode(d,compile(d))!==encode(d,plan))throw Error('Background round trip failed in '+d.name);
   if(snapshot!==JSON.stringify(d))throw Error('Layout clipped by bounds '+d.name);
   if(d.items.length>64)throw Error('Too many layers');
   for(let o of d.items){
    if(o.kind==='num'){
     let max=[3,3,3,3,3,3,5,3,3,3,4,4,5,10][o.id];
     if(face(o)[0]*max>o.w)throw Error('Width: '+d.name+' '+JSON.stringify(o))
    }
    if(o.kind==='label'&&[...o.text].some(c=>!(c in strokes)))throw Error('Unsupported glyph: '+o.text)
   }
   const render=v=>{paint(plan,v,ctx);return ctx.canvas.toDataURL().split(',')[1]};
   const normal=render(sample);
   const expected=new Uint16Array(480*320);
   const px=ctx.getImageData(0,0,480,320).data;
   for(let j=0;j<expected.length;j++)expected[j]=(px[j*4]>>3)<<11|(px[j*4+1]>>2)<<5|px[j*4+2]>>3;
   const second=render([...sample,73,true]);
   const alternate=new Uint16Array(480*320),alt=ctx.getImageData(0,0,480,320).data;
   for(let j=0;j<alternate.length;j++)alternate[j]=(alt[j*4]>>3)<<11|(alt[j*4+1]>>2)<<5|alt[j*4+2]>>3;
   render([...sample,73,2]);
   const third=new Uint16Array(480*320),fpx=ctx.getImageData(0,0,480,320).data;
   for(let j=0;j<third.length;j++)third[j]=(fpx[j*4]>>3)<<11|(fpx[j*4+1]>>2)<<5|fpx[j*4+2]>>3;
   const high=render([100,100,100,100,100,5200,12288,100,100,100,99990,99990,'23:59','31/12/2099']);
   const low=render([...Array(12).fill(-1),'00:01','01/01/2026']);
   return {normal,third:b64(bytes(third)),second,alternate:b64(bytes(alternate)),high,low,frame:b64(bytes(expected)),pack:encode(d,plan),doc:d};
 },{i,sample});
 const bin=Buffer.from(data.pack,'base64'),key=names[i];
 if(i===0)fs.writeFileSync('assets/orbit.pd',bin);
 fs.writeFileSync('previews/'+key+'.png',Buffer.from(data.normal,'base64'));
 if(fixtures){
   const base='work/tests/'+key;
   for(let k of ['low','high'])fs.writeFileSync(base+'-'+k+'.png',Buffer.from(data[k],'base64'));
   fs.writeFileSync(base+'-f.raw',Buffer.from(data.third,'base64'));fs.writeFileSync(base+'-d.raw',Buffer.from(data.alternate,'base64'));
   fs.writeFileSync(base+'-d.png',Buffer.from(data.second,'base64'));
   fs.writeFileSync(base+'.raw',Buffer.from(data.frame,'base64'));
   fs.writeFileSync(base+'.pd',bin);
   fs.writeFileSync(base+'.json',JSON.stringify(data.doc))
 }
 console.log(data.doc.name,data.doc.items.length,'layers',bin.length,'bytes');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
