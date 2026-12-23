// SPDX-License-Identifier: GPL-3.0-or-later
const W=480,H=320,chars='0123456789.:-/ ',clamp=(n,m,M)=>Math.max(m,Math.min(M,n)),dec=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)),rgb=h=>((parseInt(h.slice(1,3),16)>>3)<<11)|((parseInt(h.slice(3,5),16)>>2)<<5)|(parseInt(h.slice(5),16)>>3),bytes=b=>new Uint8Array(b.buffer,b.byteOffset,b.byteLength);
function b64(arr){let s='';for(let i=0;i<arr.length;i+=24576)s+=btoa(String.fromCharCode(...arr.subarray(i,i+24576)));return s}
const palettes=['#52eada','#b59aff','#ffb06a'];
function block(kind,id,x,y,w,h,color='#ffffff'){
 return {kind,id,x,y,w,h,color,visible:true,align:1,font:'Pryvox',track:'#344050',stroke:9,start:-90}
}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
function fit(o){
 let ring=o.kind==='ring',max=ring?248:480;
 o.w=clamp(Math.round(o.w),ring?20:4,max);o.h=ring?o.w:clamp(Math.round(o.h),4,o.kind==='num'?110:320);
 o.x=clamp(Math.round(o.x),0,W-o.w);o.y=clamp(Math.round(o.y),0,H-o.h);
}
const join=arr=>{let a=new Uint8Array(arr.reduce((n,p)=>n+p.length,0)),at=0;for(let p of arr){a.set(p,at);at+=p.length}return a};
function mix(a,b,f){let g=255-f;return Math.round(((a>>11)*g+(b>>11)*f)/255)<<11|Math.round(((a>>5&63)*g+(b>>5&63)*f)/255)<<5|Math.round(((a&31)*g+(b&31)*f)/255)}
const faceCache=new Map(),scenes=new Map();
function face(o){
 const h=o.h,key=o.font+':'+h;
 if(faceCache.has(key))return faceCache.get(key);
 const cw=layoutWidth(o.font,h),ctx=canvas(cw,h),out=new Uint8Array(cw*h*15);
 for(let i=0;i<15;i++){
   ctx.clearRect(0,0,cw,h);drawType(ctx,chars[i],cw,h,o.font,'#ffffff',1,true);
   let data=ctx.getImageData(0,0,cw,h).data;
   for(let j=0;j<cw*h;j++)out[i*cw*h+j]=data[j*4+3]
 }
 if(faceCache.size>=24)faceCache.delete(faceCache.keys().next().value);
 faceCache.set(key,[cw,out]);return [cw,out]
}
function putImage(bg,ctx,x,y){
 const {width:w,height:h}=ctx.canvas;
 putPixels(bg,ctx.getImageData(0,0,w,h).data,w,h,x,y)
}
function putPixels(bg,data,w,h,x,y){
 for(let i=0;i<w*h;i++){let j=i*4,p=x+i%w+W*(y+Math.floor(i/w));bg[p]=mix(bg[p],((data[j]>>3)<<11)|((data[j+1]>>2)<<5)|(data[j+2]>>3),data[j+3])}
}
const imageCache=new Map();
async function picture(src){
 if(!src||imageCache.has(src))return;
 let im=new Image();im.src=src;await im.decode();if(imageCache.size>4)imageCache.clear();imageCache.set(src,im)
}
// Cache by layer identity so deleted layers and their masks can be collected.
const rasterCache=new WeakMap();
function raster(o,kind,make){
 const key=JSON.stringify([kind,o.w,o.h,o.text,o.font,o.align,o.color,o.stroke,o.start,o.segments]);
 const last=rasterCache.get(o);
 if(last?.key===key)return last.data;
 const data=make();
 if(data.byteLength<=131072)rasterCache.set(o,{key,data});
 else rasterCache.delete(o);
 return data
}
function compile(doc){
 let bg=new Uint16Array(W*H).fill(rgb(doc.bg)),packets=[];
 if(editions.some(e=>e[1]===doc.base)){
   // Keep only the last composite per theme. Color changes never replace artwork.
   const cached=scenes.get(doc.base);
   if(!cached||cached.color!==doc.bg){
     putImage(bg,scenery(doc.base),0,0);
     scenes.set(doc.base,{color:doc.bg,pixels:bg.slice()})
   }else bg.set(cached.pixels)
 }
 if(doc.base==='image'&&imageCache.has(doc.image)){let ctx=canvas(W,H);ctx.drawImage(imageCache.get(doc.image),0,0,W,H);putImage(bg,ctx,0,0)}
 for(let o of doc.items){
 if(!o.visible)continue;fit(o);
 let {kind,x,y,w,h,color,id}=o,c=rgb(color),track=rgb(o.track),data,cw=0;
 if(o.cycleDrive&&kind==='label'){
   const masks=raster(o,"drive",()=>{const masks=new Uint8Array(3*w*h);
   for(const [index,drive] of ['C','D','F'].entries()){
     const ctx=canvas(w,h);
     drawType(ctx,(drive==='F'?'HDD':o.text)+' '+drive+':',w,h,o.font,'#ffffff',o.align);
     const rgba=ctx.getImageData(0,0,w,h).data;
     for(let i=0;i<w*h;i++)masks[index*w*h+i]=rgba[4*i+3]
   }
   return masks});
   packets.push({o:{...o,kind:'drive',id:14},cw,c,data:masks});continue
 }
 if(kind==='label'){
 const pixels=raster(o,"label",()=>{
   const ctx=canvas(w,h);drawType(ctx,o.text,w,h,o.font,color,o.align);
   return ctx.getImageData(0,0,w,h).data
 });
 putPixels(bg,pixels,w,h,x,y);continue}
 if(kind==='num'){[cw,data]=face(o)}
 if(kind==='bar'){
   let rows=new Uint16Array(h);
   for(let j=0;j<h;j++){
     let a=j/Math.max(h-1,1);
     rows[j]=o.gradient?mix(c,a<.25?65535:0,Math.round(a<.25?48-a*160:a*57)):c;
     bg.fill(track,(y+j)*W+x,(y+j)*W+x+w)
   }
   data=bytes(rows)
 }
 if(kind==='ring'){
   const ring=raster(o,"ring",()=>{
   // Bucket the pixels by percentage, preserving row order within each bucket.
   const counts=new Uint32Array(100),points=new Uint8Array(w*w*4);
   let used=0;
   const thick=Math.min(o.stroke,w/2),segments=o.segments||0;
   for(let j=0;j<w;j++)for(let i=0;i<w;i++){
     let dx=i+.5-w/2,dy=j+.5-w/2,dist=Math.hypot(dx,dy);
     let coverage=clamp(Math.min(w/2+.5-dist,dist-w/2+thick+.5),0,1);
     if(!coverage)continue;
     let angle=(Math.atan2(dy,dx)/(Math.PI*2)-o.start/360+2)%1;
     if(segments){
       let fraction=(angle*segments)%1;
       let edge=Math.min(fraction,1-fraction)*2*Math.PI*dist/segments;
       coverage*=clamp(edge-.28,0,1)
     }
     const alpha=Math.round(coverage*255);
     if(alpha){
       const bucket=Math.min(99,Math.floor(angle*100));
       points[used++]=i;points[used++]=j;points[used++]=bucket;points[used++]=alpha;
       counts[bucket]+=4
     }
   }
   let offset=0;
   for(let i=0;i<100;i++){let size=counts[i];counts[i]=offset;offset+=size}
   const out=new Uint8Array(used);
   for(let i=0;i<used;i+=4){
     const bucket=points[i+2],j=counts[bucket];
     out[j]=points[i];out[j+1]=points[i+1];out[j+2]=bucket;out[j+3]=points[i+3];
     counts[bucket]+=4
   }
   return out
 });
   data=ring;
   for(let i=0;i<data.length;i+=4){
     const p=x+data[i]+(y+data[i+1])*W;
     bg[p]=mix(bg[p],track,data[i+3])
   }
 }
 packets.push({o:{...o,id:o.cycleDrive&&kind==='num'&&id===9?14:id},cw,c,data})
 }
 return {bg,packets}
}
function encode(doc,plan){
 const a=new Uint8Array([84,82,90,50,doc.light,Number(doc.flip),plan.packets.length,0]),list=[a,bytes(plan.bg)];
 for(let {o,cw,c,data} of plan.packets){
 let h=new Uint8Array(18),v=new DataView(h.buffer);h[0]={num:1,bar:2,ring:3,drive:4}[o.kind];h[1]=o.id;
 [o.x,o.y,o.w,o.h].forEach((n,i)=>v.setUint16(2+i*2,n,true));
 h[10]=o.align;h[11]=cw;v.setUint16(12,c,true);v.setUint32(14,data.length,true);list.push(h,data)}
 return b64(join(list))
}
function display(id,v){if(id===12||id===13)return String(v);if(v<0)return '--';if(id===5)return (v/1000).toFixed(1);if(id===10||id===11)return Math.min(9999,v/10).toFixed(v>=1000?0:1);return String(v)}
// The full composition is still in layer order, including overlapping widgets.
// Only convert the area affected by the changed inputs to RGBA.
const frame565=new Uint16Array(W*H);
let rgbaFrame;
const rgb5=Uint8ClampedArray.from({length:32},(_,i)=>i*255/31);
const rgb6=Uint8ClampedArray.from({length:64},(_,i)=>i*255/63);
function paint(plan,values,ctx,previous){
 let l=0,t=0,r=W,b=H;
 if(previous){
   l=W;t=H;r=b=0;
   for(const {o} of plan.packets){
     const {id,x,y,w,h}=o;
     if(id===14 ? [9,14,15].every(i=>values[i]===previous[i]) : values[id]===previous[id])continue;
     l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+w);b=Math.max(b,y+h)
   }
   if(l>=r||t>=b)return
 }
 const f=frame565;f.set(plan.bg);
 for(let {o,cw,c,data} of plan.packets){
 let {id,x,y,w,h,kind}=o,v=id===14?(values[15]?values[14]:values[9]):values[id],pct=clamp(Math.floor(id===5?v/50:id===6?v*100/12288:id>=10?v/10:v),0,100);
 if(kind==='drive'){
   const offset=Number(values[15]||0)*w*h;
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     let p=(y+j)*W+x+i;f[p]=mix(f[p],c,data[offset+j*w+i])
   }
 }
 if(kind==='bar'){let rows=new Uint16Array(data.buffer);for(let j=0;j<h;j++)f.fill(rows[j],x+(y+j)*W,x+(y+j)*W+Math.ceil(w*pct/100))}
 if(kind==='ring'){for(let i=0;i<data.length&&data[i+2]<pct;i+=4){let p=x+data[i]+(y+data[i+1])*W;f[p]=mix(f[p],c,data[i+3])}}
 if(kind==='num'){
 let s=display(id,v),start=Math.max(0,Math.floor((w-cw*s.length)*o.align/2));
 for(let k=0;k<s.length;k++){let off=chars.indexOf(s[k])*cw*h;for(let j=0;j<h;j++)for(let i=0;i<cw&&start+k*cw+i<w;i++){
 let p=x+start+k*cw+i+(y+j)*W;f[p]=mix(f[p],c,data[off+j*cw+i]||0)}}}
 }
 const im=rgbaFrame??=ctx.createImageData(W,H),a=im.data;
 for(let y=t;y<b;y++)for(let i=y*W+l,end=y*W+r;i<end;i++){
   const p=i*4,n=f[i];a[p]=rgb5[n>>11];a[p+1]=rgb6[n>>5&63];a[p+2]=rgb5[n&31];a[p+3]=255
 }
 ctx.putImageData(im,0,0,l,t,r-l,b-t)
}
