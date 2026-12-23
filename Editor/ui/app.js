// SPDX-License-Identifier: GPL-3.0-or-later
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const glyphs={
 layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',themes:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',screen:'M3 4h18v13H3z M12 17v4 M8 21h8',settings:'M3 6h4m4 0h10M3 18h10m4 0h4 M7 4h4v4H7z M13 16h4v4h-4z M3 12h9m4 0h5 M12 10h4v4h-4z',
 language:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2q-9 10 0 20q9-10 0-20',save:'M4 3h13l4 4v14H3V3z M8 3v6h8V3 M7 21v-7h10v7',
 undo:'M4 10h11a6 6 0 0 1 0 12h-3 M10 4l-6 6 6 6',redo:'M20 10H9a6 6 0 0 0 0 12h3 M14 4l6 6-6 6',add:'M12 5v14M5 12h14',minus:'M5 12h14',grid:'M3 8h18M3 16h18M8 3v18M16 3v18',fit:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 show:'M2 12Q12 -3 22 12Q12 27 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',hide:'M3 3l18 18M9 5q7-2 13 7l-3 4M5 8l-3 4q6 9 14 6',num:'M10 3L6 21M18 3l-4 18M4 9h17M3 15h17',label:'M4 7V4h16v3 M12 4v17M8 21h8',ring:'M12 3a9 9 0 1 0 9 9M16 4l1 .5M20 7l.4.7M12 12l4-4',bar:'M3 8h18v8H3zM6 11v2M9 11v2M12 11v2',
 back:'M3 4h18v16H3z M3 17l6-7 5 5 3-3 4 4M16 8h.1',duplicate:'M8 8h12v12H8zM4 16V4h12',remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',close:'M6 6l12 12M6 18L18 6',cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3',gpu:'M2 5h20v12H2zM10 17v3h7v-3 M11 11a3 3 0 1 1-6 0 3 3 0 1 1 6 0M15 9h4M15 13h4',ram:'M2 6h20v11H2zM6 10v3M10 10v3M14 10v3M18 10v3M5 17v3M9 17v3M15 17v3M19 17v3',reset:'M3 4v6h6 M3 10A9 9 0 1 1 4 17',run:'M6 4l14 8-14 8z'};
glyphs.zoomin=glyphs.add;
const icon=k=>glyphs[k]?'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[k]+'"/></svg>':'';
const btn=(k,txt=false,cls='plain',action=k)=>'<button type="button" data-act="'+action+'" class="'+cls+'" title="'+tr(k)+'" aria-label="'+tr(k)+'">'+icon(k)+(txt?tr(k):'')+'</button>';
const options=(a,v)=>a.map(([key,name])=>'<option value="'+key+'" '+(key==v?'selected':'')+'>'+esc(name)+'</option>').join('');
const input=(id,key,v,min,max)=>'<label class="field">'+tr(key)+'<input data-key="'+id+'" type="number" min="'+min+'" max="'+max+'" value="'+v+'"></label>';
const select=(id,key,v,a)=>'<label class="field">'+tr(key)+'<select data-key="'+id+'">'+options(a,v)+'</select></label>';
const toggle=(id,k,v)=>'<label class="switch">'+tr(k)+'<input data-key="'+id+'" type="checkbox" '+(v?'checked':'')+'></label>';
const color=(id,k,v)=>'<label class="field">'+tr(k)+'<span class="color"><input type="color" data-key="'+id+'" value="'+v+'"><span>'+v.toUpperCase()+'</span></span></label>';
const slider=(id,k,v,min,max,suffix)=>'<label><div class="prop">'+tr(k)+'<output>'+v+suffix+'</output></div><input data-key="'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+v+'" data-unit="'+suffix+'"></label>';
let doc=original(),sel=0,tab='layers',themes=[],startup=false,connected=null,running=true,vals=[0,0,0,0,0,0,0,0,0,0,0,0,'--:--','--/--/----'],plan,grid=false,zoom=0,seq=0,timer,historyBack=[],historyForward=[],drag=null,dirty=false,observer,notice,initialized=false;
const send=(op,p={})=>window.ipc?.postMessage(JSON.stringify({op,...p}));
const cur=()=>doc.items[sel],nameOf=o=>o.kind==='label'?o.text:tr(sensors[o.id]),copy=()=>{
 // Share the immutable PNG across the 24 history slots.
 const {image,...rest}=doc;
 return {image,json:JSON.stringify(rest)}
};
function unchanged(s){return doc.image===s.image&&copy().json===s.json}
function restore(s){
 const d=JSON.parse(s.json);
 if(s.image!==undefined)d.image=s.image;
 return d
}
function toast(k){$('#toast').textContent=tr(k);$('#toast').classList.add('open');clearTimeout(notice);notice=setTimeout(()=>$('#toast').classList.remove('open'),3000)}
function push(before){if(unchanged(before))return;historyBack.push(before);if(historyBack.length>24)historyBack.shift();historyForward=[];buttons()}
function change(f){let before=copy();f();push(before);refresh();queue()}
function buttons(){for(let [k,v] of [['undo',historyBack],['redo',historyForward]])$('[data-act='+k+']').disabled=!v.length}
function queue(){dirty=true;$('#sync').textContent=tr('sync');clearTimeout(timer);timer=setTimeout(apply,160)}
function apply(){clearTimeout(timer);if(!dirty)return;dirty=false;send('apply',{seq:++seq,doc,data:encode(doc,plan)})}
function initUI(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 $('#app').innerHTML='<header><div class="brand" dir="ltr">'+RAW.logo+'<b>Pryvox Deck <em>Studio</em></b></div><div class="sep"></div><div id="status"></div><div class="grow"></div><span class="flag" id="sync"></span><span class="stack">'+btn('undo')+btn('redo')+'</span><div class="sep"></div><label class="lang">'+icon('language')+'<select aria-label="'+tr('language')+'" id="language">'+options(Object.entries(languages),lang)+'</select></label>'+btn('save',true,'primary')+'</header>'+
 '<aside class="left"><div class="tabs">'+btn('layers',true,'')+btn('themes',true,'')+'</div><div class="head" id="leftTitle"></div><div class="scroll" id="list"></div><div class="section">'+btn('back',true)+btn('settings',true)+'</div></aside>'+
 '<main><div class="toolbar"><b id="title"></b><small dir="ltr">480 × 320</small><div class="grow"></div><div class="stack">'+btn('grid')+'<span class="sep"></span>'+btn('minus')+'<small id="scale" dir="ltr"></small>'+btn('zoomin',false,'plain','zoom')+btn('fit')+'</div></div><div class="alert" id="alert" hidden></div><div class="board"><div class="space"><div id="stage"><canvas width="480" height="320"></canvas><div id="outline"><span id="measure"></span><i id="handle"></i></div></div></div></div><div class="foot"><span>'+tr('drag')+'</span><span dir="ltr">TURZX 3.5″ &nbsp; · &nbsp; USB</span></div>'+
 '<div class="meters" dir="ltr">'+['cpu','gpu','ram'].map((k,i)=>'<div style="--mc:'+palettes[i]+'"><div class="meter">'+icon(k)+k.toUpperCase()+'<b id="val'+i+'">—</b></div><div class="rail"><i id="rail'+i+'"></i></div></div>').join('')+'</div></main><aside class="right" id="props"></aside>';
 observer?.disconnect();observer=new ResizeObserver(rescale);observer.observe($('.board'));stageEvents();refresh();statusUI();
}
function rescale(){
 const b=$('.board'),s=$('#stage');if(!s)return;
 let r=zoom||Math.min((b.clientWidth-74)/480,(b.clientHeight-74)/320,2.2);r=Math.max(.45,r);
 s.style.width=480*r+'px';s.style.height=320*r+'px';$('#scale').textContent=Math.round(r*100)+'%';s.classList.toggle('grid',grid);$('[data-act=grid]').classList.toggle('on',grid)
}
function refresh(){
 if(sel>=doc.items.length)sel=-1;
 $('#title').textContent=doc.name;buttons();left();props();draw();rescale()
}
function draw(){plan=compile(doc);redraw();outline();sizewarn()}
function redraw(previous){paint(plan,vals,$('#stage canvas').getContext('2d',{willReadFrequently:true}),previous);for(let i=0;i<3;i++){if(previous?.[i]===vals[i])continue;$('#val'+i).textContent=vals[i]<0?'—':vals[i]+'%';$('#rail'+i).style.transform='translateX('+(clamp(vals[i],0,100)-100)+'%)'}}
function outline(){
 let o=cur(),s=$('#outline');s.hidden=!o||!o.visible;
 if(s.hidden)return;
 Object.assign(s.style,{left:o.x/4.8+'%',top:o.y/3.2+'%',width:o.w/4.8+'%',height:o.h/3.2+'%'});$('#measure').textContent=o.w+' × '+o.h;
 $('#measure').style.display=drag?'block':'none'
}
function statusUI(){
 let k=connected===null?'waiting':connected?'active':'offline';
 $('#status').innerHTML='<span class="badge '+(connected?'':'no')+'">'+tr(k)+'</span>';
 let msg=connected===false?(running?tr('off'):btn('run',true,'primary')):vals[0]<0?tr('missing'):'';
 $('#alert').hidden=!msg;$('#alert').innerHTML=msg
}
function left(){
 let el=$('#list'),y=el.scrollTop;
 for(let k of ['layers','themes'])$('[data-act='+k+']').classList.toggle('on',tab===k);
 for(let [k,i] of [['back',-1],['settings',-2]])$('[data-act='+k+']').classList.toggle('on',sel===i);
 if(tab==='layers'){
 $('#leftTitle').innerHTML='<span>'+tr('layers')+' <small> '+doc.items.length+'</small></span>'+btn('add',true,'');
 el.innerHTML=doc.items.map((o,i)=>'<div class="item '+(i===sel?'sel ':'')+(!o.visible?'dim':'')+'" data-act="pick:'+i+'" tabindex="0"><span class="pic">'+icon(o.kind)+'</span><div class="grow"><b>'+esc(nameOf(o))+'</b><small>'+tr(o.kind)+'</small></div>'+btn(o.visible?'show':'hide',false,'plain','toggle:'+i)+'</div>').join('');
 }else{
 $('#leftTitle').innerHTML=tr('templates')+btn('reset',false,'plain');
 el.innerHTML='<div class="preset">'+editions.map(([name,key],i)=>'<button class="card '+(key===doc.base?'current':'')+'" data-act="preset:'+i+'"><canvas width="480" height="320"></canvas><b>'+esc(name)+'</b></button>').join('')+btn('blank',true,'','preset:-1')+'</div><h3>'+tr('mine')+'</h3>'+(themes.length?themes.map(([id,n])=>'<div class="row"><button class="grow title" data-act="load:'+id+'">'+esc(n)+'</button>'+btn('remove',false,'plain warn','del:'+id)+'</div>').join(''):'<p class="sub">'+tr('empty')+'</p>');
 $$('.card canvas').forEach((c,i)=>paint(compile(template(i)),vals,c.getContext('2d')))
 }
 el.scrollTop=y
}
function props(){
 let p=$('#props'),o=cur(),g='<section class="group">',end='</section>',pair='<div class="pair">';
 const screen=g+'<h3>'+tr('screen')+'</h3>'+slider('light','brightness',doc.light,0,100,'%')+toggle('flip','flip',doc.flip)+end;
 if(!o){
 p.innerHTML=sel===-2?g+'<h2>'+tr('settings')+'</h2><div class="dev">'+icon('screen')+'<strong>TURZX 3.5″ · USB</strong></div>'+toggle('startup','start',startup)+end+screen+g+btn('reset',true,'')+'<small>'+tr('note')+'</small>'+end:
 g+'<h2>'+tr('back')+'</h2>'+select('base','back',doc.base,[...editions.map(([name,key])=>[key,name]),['solid',tr('solid')],...(doc.image?[['image',tr('picture')]]:[])])+color('bg','color',doc.bg)+btn('picture',true,'')+'<input hidden type="file" accept="image/png,image/jpeg,image/webp" id="file">'+end+screen+g+'<small>'+tr('note')+'</small>'+end;
 return}
 let r=o.kind==='ring',l=o.kind==='label',b=o.kind==='bar',fonts=[...typefaces,'Segoe UI','Arial','Consolas','Georgia','Trebuchet MS','Verdana'];
 p.innerHTML=g+'<div class="row"><strong class="stack">'+icon(o.kind)+' '+tr(o.kind)+'</strong><span class="stack">'+btn('duplicate')+btn('remove',false,'plain warn')+'</span></div>'+
 (l?'<input type="text" data-key="text" value="'+esc(o.text)+'" maxlength="80">':select('id','sensor',o.id,sensors.slice(0,r||b?12:14).map((k,i)=>[i,tr(k)])))+end+
 g+'<h3>'+tr('transform')+'</h3>'+pair+input('x','X',o.x,0,W-o.w)+input('y','Y',o.y,0,H-o.h)+input('w','width',o.w,r?20:4,r?248:480)+input('h','height',o.h,r?20:4,r?248:o.kind==='num'?110:320)+'</div><div class="notice" id="sizewarn"></div>'+end+
 g+'<h3>'+tr('style')+'</h3>'+(r||b?pair+color('color','color',o.color)+color('track','track',o.track)+'</div>':color('color','color',o.color)+select('font','font',o.font,fonts.map(f=>[f,f]))+select('align','align',o.align,['left','center','right'].map((k,i)=>[i,tr(k)])))+
 (r?slider('start','angle',o.start,-180,180,'°')+slider('stroke','thickness',o.stroke,1,Math.floor(o.w/2),' px')+slider('segments','segments',o.segments||0,0,80,'')+toggle('linked','linked',o.linked!==false):'')+
 (b?toggle('gradient','gradient',!!o.gradient):'')+end+screen;
 sizewarn()
}
function sizewarn(){let o=cur(),s=$('#sizewarn');if(s){let cw=plan?.packets?.find(p=>p.o.kind==='num'&&p.o.h===o?.h&&p.o.font===o?.font)?.cw||0;s.textContent=o?.kind==='num'&&cw*display(o.id,vals[o.id]).length>o.w?tr('clipped'):''}}

function choose(i){sel=i;left();props();outline();$('#props').scrollTop=0;if(tab==='layers')$('.item.sel')?.scrollIntoView({block:'nearest'})}
// Linked gauges transform from the gesture's original coordinates, avoiding drift.
function follow(snapshot){
 let ring=cur();if(!snapshot||ring?.kind!=='ring'||ring.linked===false)return;
 let old=drag?.before===snapshot?drag.items:JSON.parse(snapshot.json).items,r=old[sel];if(!r||r.kind!=='ring')return;
 let k=ring.w/r.w;
 old.forEach((a,i)=>{
 if(a.kind!=='num'&&!(a.kind==='label'&&['%','CPU','GPU','RAM'].includes(a.text)))return;
 if(a.kind==='num'&&a.id!==r.id)return;
 if(Math.abs(a.x+a.w/2-r.x-r.w/2)>r.w*.18||Math.abs(a.y+a.h/2-r.y-r.h/2)>r.h*.36)return;
 let o=doc.items[i];if(o.kind==='num')o.id=ring.id;else if(['CPU','GPU','RAM'].includes(o.text)&&ring.id<3)o.text=['CPU','GPU','RAM'][ring.id];
 if(o.kind==='num'&&k!==1){o.h=clamp(Math.round(a.h*k),5,110);o.w=Math.max(Math.round(a.w*k),face(o)[0]*3)}
 else{o.w=Math.round(a.w*k);o.h=Math.round(a.h*k)}
 o.x=Math.round(ring.x+(a.x+a.w/2-r.x)*k-o.w/2);o.y=Math.round(ring.y+(a.y+a.h/2-r.y)*k-o.h/2);fit(o)
 })
}
function stageEvents(){
 let s=$('#stage'),coords=e=>{let r=s.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
 function hit(x,y){
 for(let i=doc.items.length-1;i>=0;i--){let o=doc.items[i];if(!o.visible||x<o.x||x>o.x+o.w||y<o.y||y>o.y+o.h)continue;
 if(o.kind==='ring'){const dist=Math.hypot(x-o.x-o.w/2,y-o.y-o.h/2);if(dist>o.w/2+2||dist<o.w/2-o.stroke-3)continue;}return i}return -1
 }
 s.onpointerdown=e=>{
 if(e.button!==0)return;
 let [x,y]=coords(e),size=e.target.id==='handle',id=size?sel:hit(x,y);
 if(id!==sel)choose(id);if(id<0)return;
 s.setPointerCapture(e.pointerId);drag={x,y,size,o:{...cur()},before:copy(),items:doc.items.map(item=>({...item}))};outline()
 };
 s.onpointermove=e=>{
 let [x,y]=coords(e);if(!drag){s.style.cursor=hit(x,y)<0?'crosshair':'move';return}
 let a=drag.o,o=cur(),dx=Math.round(x-drag.x),dy=Math.round(y-drag.y);
 if(drag.size){o.w=Math.min(W-a.x,a.w+dx);o.h=Math.min(H-a.y,a.h+dy);if(o.kind==='ring')o.w=Math.min(o.w,H-a.y);o.x=a.x;o.y=a.y}
 else{o.x=a.x+dx;o.y=a.y+dy}
 fit(o);follow(drag.before);for(let k of ['x','y','w','h'])$('[data-key='+k+']').value=o[k];draw()
 };
 s.onlostpointercapture=()=>{if(!drag)return;let before=drag.before;drag=null;outline();props();if(!unchanged(before)){push(before);queue()}}
}
async function loadDoc(d,history=true){
 if(!d||!Array.isArray(d.items))return toast('error');
 let b=copy();if(d.base==='image')await picture(d.image);
 doc=d;sel=d.items.length?0:-1;if(history)push(b);refresh();if(history)queue()
}
async function undo(backward){
 let from=backward?historyBack:historyForward,to=backward?historyForward:historyBack;if(!from.length)return;
 to.push(copy());await loadDoc(restore(from.pop()),false);queue()
}
function dialog(k,body,action,confirm){
 let el=$('#modal');el.innerHTML='<form><div class="row"><h2>'+tr(k)+'</h2>'+btn('close')+'</div>'+body+(action?'<div class="row">'+btn('cancel',true)+'<button class="primary" type="submit">'+tr(confirm||k)+'</button></div>':'')+'</form>';
 el.querySelector('form').onsubmit=e=>{e.preventDefault();if(action&&action()!==false)el.close()};el.showModal()
}
function add(o){if(doc.items.length>=64)return toast('limit');change(()=>{doc.items.push(o);sel=doc.items.length-1;tab='layers'});choose(sel)}
function act(k,arg){
 let i=Number(arg),o=cur(),m=$('#modal');
 switch(k){
 case 'close':case 'cancel':m.close();break;
 case 'undo':case 'redo':undo(k==='undo');break;
 case 'layers':case 'themes':tab=k;left();$('#list').scrollTop=0;break;
 case 'settings':case 'back':choose(k==='settings'?-2:-1);break;
 case 'save':dialog('save','<label class="field">'+tr('name')+'<input id="fname" type="text" required maxlength="48" value="'+esc(doc.name)+'"></label><small id="over">'+tr('note')+'</small>',()=>{
 let n=$('#fname').value.trim();if(!n)return false;
 let id=themes.find(x=>x[1]===n)?.[0]||crypto.getRandomValues(new Uint32Array(2)).reduce((s,n)=>s+n.toString(16).padStart(8,'0'),'');
 doc.name=n;$('#title').textContent=n;send('save',{id,doc});queue()});
 $('#fname').oninput=()=>$('#over').textContent=tr(themes.some(t=>t[1]===$('#fname').value.trim())?'overwrite':'note');$('#fname').oninput();$('#fname').select();break;
 case 'add':dialog('new','<div class="pair">'+['num','ring','bar','label'].map(x=>btn(x,true,'','insert:'+x)).join('')+'</div>');break;
 case 'insert':m.close();let d=arg==='ring'?[96,96]:arg==='bar'?[135,13]:[98,28];
 let a=block(arg,0,Math.round(240-d[0]/2),Math.round(160-d[1]/2),...d,['bar','ring'].includes(arg)?'#b6f659':'#ffffff');a.font='Pryvox';a.text=tr('label');add(a);break;
 case 'remove':if(o)change(()=>{doc.items.splice(sel,1);sel=Math.min(sel,doc.items.length-1)});break;
 case 'duplicate':if(o){let a={...o,x:o.x+12,y:o.y+12};fit(a);add(a)}break;
 case 'pick':choose(i);break;
 case 'toggle':change(()=>doc.items[i].visible=!doc.items[i].visible);break;
 case 'zoom':case 'minus':zoom=clamp(($('#stage').getBoundingClientRect().width/480)+(k==='zoom'?.15:-.15),.5,3);rescale();break;
 case 'fit':zoom=0;rescale();break;
 case 'grid':grid=!grid;rescale();break;
 case 'picture':$('#file').click();break;
 case 'reset':case 'preset':{let v=template(k==='reset'?0:i);v.light=doc.light;v.flip=doc.flip;loadDoc(v);break}
 case 'load':send('load',{id:arg});break;
 case 'del':dialog('remove','<b>'+esc(themes.find(t=>t[0]===arg)?.[1])+'</b>',()=>send('delete',{id:arg}));break;
 case 'run':send('run');break;
 }
}
document.addEventListener('click',e=>{let a=e.target.closest('[data-act]');if(a&&!a.disabled)act(...a.dataset.act.split(':'))});
let editBefore=null;
document.addEventListener('input',e=>{
 let el=e.target,key=el.dataset.key;if(!key||key==='startup')return;
 if(el.type==='number'&&el.value==='')return;
 let o=cur(),v=el.type==='checkbox'?el.checked:['id','align','w','h','x','y','light','stroke','start','segments'].includes(key)?Number(el.value):el.value;
 if(editBefore===null)editBefore=copy();
 if(['base','light','flip','bg'].includes(key)){doc[key]=v}
 else if(o){
 {o[key]=v;if(o.kind==='ring'&&key==='h')o.w=v;

 if(key==='id'&&o.kind==='num'){let need=face(o)[0]*[3,3,3,3,3,3,5,3,3,3,4,4,5,10][v];o.w=Math.max(o.w,need)}
 fit(o);if(['x','y','w','h','id'].includes(key))follow(editBefore)}
 }
 if(el.type==='range')el.previousElementSibling.querySelector('output').textContent=v+el.dataset.unit;
 if(el.type==='color')el.nextElementSibling.textContent=v.toUpperCase();
 draw();sizewarn();queue()
});
document.addEventListener('change',async e=>{
 let el=e.target,k=el.dataset.key;
 if(el.id==='language'){lang=el.value;send('language',{id:lang});initUI();return}
 if(el.id==='file'&&el.files.length){
 try{let im=await createImageBitmap(el.files[0]);let ratio=Math.max(480/im.width,320/im.height),ctx=canvas(480,320);ctx.drawImage(im,(480-im.width*ratio)/2,(320-im.height*ratio)/2,im.width*ratio,im.height*ratio);im.close();let src=ctx.canvas.toDataURL('image/png');await picture(src);change(()=>{doc.base='image';doc.image=src})}catch{toast('badimage')}return}
 if(k==='startup'){send('startup',{on:el.checked});return}
 if(!k)return;
 if(editBefore!==null){push(editBefore);editBefore=null}
 if(el.type==='text'||el.type==='number'){left();sizewarn();if(el.type==='number'&&cur()){for(let key of ['x','y','w','h'])$('[data-key='+key+']').value=cur()[key];$('[data-key=x]').max=W-cur().w;$('[data-key=y]').max=H-cur().h}}
 else{left();props()}
});
document.addEventListener('contextmenu',e=>{if(!e.target.matches('input'))e.preventDefault()});document.addEventListener('keydown',e=>{
 if($('#modal').open||['INPUT','SELECT'].includes(e.target.tagName))return;
 if(e.ctrlKey&&['z','y','s','d'].includes(e.key.toLowerCase())){e.preventDefault();act(({z:e.shiftKey?'redo':'undo',y:'redo',s:'save',d:'duplicate'})[e.key.toLowerCase()]);return}
 if(e.key==='Enter'&&e.target.dataset.act?.startsWith('pick:'))act(...e.target.dataset.act.split(':'));
 if(e.key==='Delete'&&cur())act('remove');
 if(e.key==='Escape')choose(-1);
 if(e.key.startsWith('Arrow')&&cur()){e.preventDefault();let n=e.shiftKey?10:1;change(()=>{let saved=copy(),o=cur();o.x+=n*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));o.y+=n*((e.key==='ArrowDown')-(e.key==='ArrowUp'));fit(o);follow(saved)})}
});
window.receive=async msg=>{
 switch(msg.op){
 case 'init':lang=Object.hasOwn(languages,msg.lang)?msg.lang:'en';startup=msg.startup;themes=msg.themes;
 if(msg.doc){if(msg.doc.image)await picture(msg.doc.image);doc=msg.doc;sel=doc.items.length?0:-1}
 initialized=true;initUI();break;
 case 'sample':{
   const previous=vals,updateStatus=connected!==msg.connected||running!==msg.running||(vals[0]<0)!==(msg.values[0]<0);
   vals=msg.values;connected=msg.connected;running=msg.running;
   if(initialized){
     redraw(previous);
     if(updateStatus)statusUI();
     if(cur()?.kind==='num'&&previous[cur().id]!==vals[cur().id])sizewarn()
   }
   break
 }
 case 'load':await loadDoc(msg.doc);break;
 case 'startup':if(msg.enabled===startup)toast('error');startup=msg.enabled;if(sel===-2)props();break;
 case 'saved':case 'list':themes=msg.themes;left();if(msg.op==='saved')toast('done');break;
 case 'applied':if(seq===msg.seq&&!dirty)$('#sync').textContent=tr('done');break;
 case 'error':toast('error');$('#sync').textContent='!';break;
 }
};
window.onblur=()=>{if(dirty)apply()};
if(window.ipc)send('init');else window.receive({op:'init',startup:false,lang:'en',themes:[]});
