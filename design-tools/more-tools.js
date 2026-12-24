(()=>{'use strict';const $=id=>document.getElementById('mt-'+id),urls=new Map(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function clear(id){const a=$(id);if(urls.has(id))URL.revokeObjectURL(urls.get(id));urls.delete(id);a.hidden=true;a.removeAttribute('href')}
function download(blob,name,id){clear(id);const a=$(id),u=URL.createObjectURL(blob);urls.set(id,u);a.href=u;a.download=name;a.hidden=false;a.textContent='Erneut herunterladen · '+name;a.click()}
function blob(c){return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('PNG-Export fehlgeschlagen')),'image/png'))}
function newCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function hex(r,g,b){return '#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()}
function rgb(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
function lum(h){return rgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)}
const ink=h=>(lum(h)+.05)/.05>1.05/(lum(h)+.05)?'#10131b':'#ffffff';
let favs=[],favRev=0;
$('fav-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const rev=++favRev;clear('fav-link');$('fav-result').hidden=true;favs=[];if(f.size>20*1024*1024){$('fav-status').textContent='Maximal 20 MB.';return}try{const img=await createImageBitmap(f);try{if(rev!==favRev)return;if(img.width*img.height>40e6)throw Error('Bild zu groß');const grid=$('fav-grid');grid.replaceChildren();for(const n of [16,32,48,180,192,512]){const cv=newCanvas(n,n),s=Math.min(n/img.width,n/img.height),ctx=cv.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,(n-img.width*s)/2,(n-img.height*s)/2,img.width*s,img.height*s);favs.push({n,cv});const card=document.createElement('div');card.className='mt-fav-card';const label=document.createElement('strong');label.textContent=n+' × '+n;const btn=document.createElement('button');btn.type='button';btn.textContent='PNG';btn.onclick=async()=>{try{download(await blob(cv),'favicon-'+n+'.png','fav-link')}catch{$('fav-status').textContent='Export fehlgeschlagen.'}};card.append(cv,label,btn);grid.append(card)}const tab=newCanvas(32,32);tab.getContext('2d').drawImage(favs[1].cv,0,0);$('fav-tab-icon').replaceChildren(tab);$('fav-result').hidden=false;$('fav-status').textContent='Vorschauen bereit. ICO enthält 16, 32 und 48 px.'}finally{img.close()}}catch{if(rev===favRev)$('fav-status').textContent='Logo konnte nicht geladen werden.'}};
$('fav-ico').onclick=async()=>{if(!favs.length)return;try{const entries=await Promise.all(favs.slice(0,3).map(async p=>({n:p.n,data:new Uint8Array(await(await blob(p.cv)).arrayBuffer())})));const head=new Uint8Array(6+16*entries.length),v=new DataView(head.buffer);v.setUint16(2,1,true);v.setUint16(4,entries.length,true);let offset=head.length;entries.forEach((p,i)=>{const a=6+i*16;head[a]=head[a+1]=p.n;v.setUint16(a+4,1,true);v.setUint16(a+6,32,true);v.setUint32(a+8,p.data.length,true);v.setUint32(a+12,offset,true);offset+=p.data.length});download(new Blob([head,...entries.map(e=>e.data)],{type:'image/x-icon'}),'favicon.ico','fav-link')}catch{$('fav-status').textContent='ICO-Export fehlgeschlagen.'}};
// Pipette verwendet einen Originalpixel; Karte zeigt häufige Farbgruppen.
let source=null,photoRev=0,px=0,py=0,current=null;
const pick=$('color-canvas'),sampler=newCanvas(1,1);
function selectColor(r,g,b,a=255){current={h:hex(r,g,b),rgb:'rgb('+r+', '+g+', '+b+')',a};$('color-swatch').style.background='rgba('+r+','+g+','+b+','+(a/255)+')';$('color-copy').disabled=$('color-rgb').disabled=a===0;$('color-values').textContent=a===0?'Transparent · keine sichtbare Farbe':current.h+' · '+current.rgb+(a<255?' · Deckkraft '+Math.round(a/255*100)+' %':'')}
function sample(){if(!source)return;px=clamp(Math.round(px),0,source.width-1);py=clamp(Math.round(py),0,source.height-1);const ctx=sampler.getContext('2d',{willReadFrequently:true});ctx.clearRect(0,0,1,1);ctx.drawImage(source,px,py,1,1,0,0,1,1);selectColor(...ctx.getImageData(0,0,1,1).data)}
// OKLab-Palette: repräsentative Originalpixel, prozentuale Häufigkeit und Abstand.
function colorLab(r,g,b){const [R,G,B]=[r,g,b].map(n=>{const x=n/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});const l=Math.cbrt(.4122214708*R+.5363325363*G+.0514459929*B),m=Math.cbrt(.2119034982*R+.6806995451*G+.1073969566*B),s=Math.cbrt(.0883024619*R+.2817188376*G+.6299787005*B);return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
const labDist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function extractPalette(data,count,mode){const map=new Map();let total=0;for(let i=0;i<data.length;i+=4){if(data[i+3]<64)continue;const r=data[i],g=data[i+1],b=data[i+2],key=(r>>4)*256+(g>>4)*16+(b>>4),weight=data[i+3]/255;let o=map.get(key);if(!o){o={sum:[0,0,0],n:0,colors:[]};map.set(key,o)}o.sum[0]+=r*weight;o.sum[1]+=g*weight;o.sum[2]+=b*weight;o.n+=weight;total+=weight;if(o.colors.length<32)o.colors.push([r,g,b]);}
const candidates=[...map.values()].filter(o=>o.n>=Math.max(1,total*.0003)).map(o=>{const avg=o.sum.map(v=>v/o.n);const color=o.colors.reduce((best,p)=>labDist(p,avg)<labDist(best,avg)?p:best);const lab=colorLab(...color),chroma=Math.hypot(lab[1],lab[2]),hue=(Math.atan2(lab[2],lab[1])*180/Math.PI+360)%360;return {color,lab,n:o.n,family:chroma<.035?'neutral':Math.floor((hue+15)%360/30)}}).sort((a,b)=>b.n-a.n);
const chosen=[];if(!candidates.length)return chosen;chosen.push(candidates[0]);const far=o=>Math.min(...chosen.map(p=>labDist(o.lab,p.lab)));
if(mode==='diverse'){const families=new Map();for(const o of candidates){if(!families.has(o.family))families.set(o.family,{items:[],n:0});const f=families.get(o.family);f.n+=o.n;f.items.push(o)}for(const f of [...families.values()].sort((a,b)=>b.n-a.n)){if(chosen.length>=count||f.n<total*.0015||chosen.some(o=>o.family===f.items[0].family))continue;const o=f.items.filter(p=>far(p)>.045).sort((a,b)=>b.n-a.n)[0];if(o)chosen.push(o)}}
while(chosen.length<count){let best=null,score=-1;for(const o of candidates){if(chosen.includes(o))continue;const d=far(o);if(d<(mode==='diverse'?.032:.019))continue;const v=mode==='diverse'?d*Math.pow(o.n,.32):o.n;if(v>score){best=o;score=v}}if(!best)break;chosen.push(best)}return chosen}
function palette(initial=false){if(!source)return;const scale=Math.min(1,360/Math.max(source.width,source.height)),p=newCanvas(Math.max(1,Math.round(source.width*scale)),Math.max(1,Math.round(source.height*scale))),ctx=p.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;ctx.drawImage(source,0,0,p.width,p.height);const data=ctx.getImageData(0,0,p.width,p.height).data,colors=extractPalette(data,Number($('color-count').value),$('color-mode').value),host=$('color-palette');host.replaceChildren();if(initial&&colors.length&&(!current||current.a<64))selectColor(...colors[0].color);for(const {color:[r,g,b]} of colors){const h=hex(r,g,b),btn=document.createElement('button'),sw=document.createElement('i');sw.style.background=h;const label=document.createElement('span');label.textContent=h;btn.type='button';btn.setAttribute('aria-label','Farbe '+h+' auswählen');btn.append(sw,label);btn.onclick=()=>selectColor(r,g,b);host.append(btn)}if(!colors.length)host.textContent='Keine sichtbaren Farbflächen erkannt.'}
$('color-count').onchange=$('color-mode').onchange=()=>palette();
$('color-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const rev=++photoRev;if(source){source.close();source=null}$('color-work').hidden=true;current=null;if(f.size>30*1024*1024){$('color-status').textContent='Maximal 30 MB.';return}try{const b=await createImageBitmap(f);if(rev!==photoRev){b.close();return}if(b.width*b.height>50e6){b.close();throw Error('Bild zu groß')}source=b;const scale=Math.min(1,1200/Math.max(b.width,b.height));pick.width=Math.max(1,Math.round(b.width*scale));pick.height=Math.max(1,Math.round(b.height*scale));pick.getContext('2d').drawImage(b,0,0,pick.width,pick.height);px=Math.floor(b.width/2);py=Math.floor(b.height/2);sample();palette(true);$('color-work').hidden=false;$('color-status').textContent='Bild bereit.'}catch{if(rev===photoRev)$('color-status').textContent='Bild konnte nicht geöffnet werden.'}};
pick.onclick=e=>{if(!source)return;const r=pick.getBoundingClientRect();px=(e.clientX-r.left)/r.width*source.width;py=(e.clientY-r.top)/r.height*source.height;sample()};
pick.onkeydown=e=>{if(!source||!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key))return;e.preventDefault();const step=e.shiftKey?10:1;px+=e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0;py+=e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0;sample()};
async function copy(v){if(!v)return;try{await navigator.clipboard.writeText(v);$('color-status').textContent=v+' kopiert.'}catch{$('color-status').textContent='Bitte den Wert manuell markieren und kopieren.'}}
$('color-copy').onclick=()=>copy(current?.h);$('color-rgb').onclick=()=>copy(current?.rgb);
// Druckvorlagen: echte PDF-Seitenboxen plus optional sichtbare Hilfslinien.
let tpl=null,pdfPending=null;
const mm=72/25.4,colors=['#e46262','#344450','#3689aa'];
function template(){const w=Number($('print-width').value),h=Number($('print-height').value),b=Number($('print-bleed').value),s=Number($('print-safe').value);if(![w,h,b,s].every(Number.isFinite)||w<10||h<10||w>2000||h>2000||b<0||b>30||s<0||s>50||s*2>=Math.min(w,h))return null;return {w,h,b,s,W:w+2*b,H:h+2*b,guides:$('print-guides').checked}}
function drawTemplate(){clear('print-link');tpl=template();$('print-pdf').disabled=$('print-svg').disabled=!tpl;if(!tpl){$('print-status').textContent='Bitte gültige Maße und einen Sicherheitsabstand kleiner als das halbe Endformat wählen.';return}const {w,h,b,s,W,H,guides}=tpl,c=$('print-canvas'),scale=800/Math.max(W,H),ctx=c.getContext('2d');c.width=Math.round(W*scale);c.height=Math.round(H*scale);ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);if(guides){const inset=(v,rw,rh,col)=>{ctx.strokeStyle=col;ctx.lineWidth=2;ctx.strokeRect(v*scale+1,v*scale+1,Math.max(0,rw*scale-2),Math.max(0,rh*scale-2))};inset(0,W,H,colors[0]);inset(b,w,h,colors[1]);ctx.setLineDash([6,5]);inset(b+s,w-2*s,h-2*s,colors[2]);ctx.setLineDash([])}$('print-dimensions').textContent='Endformat '+w+' × '+h+' mm · Dokument '+W.toFixed(1)+' × '+H.toFixed(1)+' mm';$('print-status').textContent=guides?'Hilfslinien sind sichtbar und werden mit exportiert.':'Export ohne sichtbare Linien; die PDF-Seitenboxen bleiben erhalten.'}
for(const id of ['print-format','print-format-us'])$(id).onchange=()=>{const v=$(id).value;if(v!=='custom'){const [w,h]=v.split(',');$('print-width').value=w;$('print-height').value=h;$(id==='print-format'?'print-format-us':'print-format').value='custom'}drawTemplate()};
['width','height'].forEach(id=>$('print-'+id).oninput=()=>{$('print-format').value=$('print-format-us').value='custom';drawTemplate()});['bleed','safe','guides'].forEach(id=>$('print-'+id).oninput=drawTemplate);
async function pdfLib(){if(window.PDFLib)return window.PDFLib;if(!pdfPending)pdfPending=new Promise((res,rej)=>{const script=document.createElement('script');script.src='/pdf-tools/vendor/pdf-lib.min.js';script.onload=()=>window.PDFLib?res(window.PDFLib):rej(Error('PDF-Bibliothek fehlt'));script.onerror=rej;document.head.append(script)}).catch(e=>{pdfPending=null;throw e});return pdfPending}
$('print-pdf').onclick=async()=>{if(!tpl)return;const t={...tpl};$('print-pdf').disabled=true;try{const P=await pdfLib(),doc=await P.PDFDocument.create(),page=doc.addPage([t.W*mm,t.H*mm]);page.setTrimBox(t.b*mm,t.b*mm,t.w*mm,t.h*mm);page.setBleedBox(0,0,t.W*mm,t.H*mm);if(t.guides){const rect=(v,w,h,c,dashed=false)=>page.drawRectangle({x:(v+.1)*mm,y:(v+.1)*mm,width:Math.max(.01,(w-.2)*mm),height:Math.max(.01,(h-.2)*mm),borderColor:P.rgb(...rgb(c).map(n=>n/255)),borderWidth:.5,...(dashed?{borderDashArray:[3,2]}:{})});rect(0,t.W,t.H,colors[0]);rect(t.b,t.w,t.h,colors[1]);rect(t.b+t.s,t.w-2*t.s,t.h-2*t.s,colors[2],true)}download(new Blob([await doc.save()],{type:'application/pdf'}),'Druckvorlage.pdf','print-link')}catch{$('print-status').textContent='PDF-Export fehlgeschlagen.'}finally{$('print-pdf').disabled=!tpl}};
$('print-svg').onclick=()=>{if(!tpl)return;const {w,h,b,s,W,H,guides}=tpl;const rect=(v,rw,rh,c,dashed=false)=>'<rect x="'+(v+.1)+'" y="'+(v+.1)+'" width="'+Math.max(.001,rw-.2)+'" height="'+Math.max(.001,rh-.2)+'" fill="none" stroke="'+c+'" stroke-width=".2"'+(dashed?' stroke-dasharray="1.06 .71"':'')+'/>';const src='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'mm" height="'+H+'mm" viewBox="0 0 '+W+' '+H+'">'+(guides?rect(0,W,H,colors[0])+rect(b,w,h,colors[1])+rect(b+s,w-2*s,h-2*s,colors[2],true):'')+'</svg>';download(new Blob([src],{type:'image/svg+xml'}),'Druckvorlage.svg','print-link')};drawTemplate();
// Stream overlay: editable scene graph, one renderer for preview, thumbnails and export.
{
const editor=$('overlay-editor'),overlay=$('overlay-canvas'),stage=$('overlay-stage'),inspector=$('overlay-inspector'),W=1920,H=1080;
const isQuick=()=>editor.classList.contains('is-simple');
const kinds=['banner','webcam','start','pause','offline','intermission','gameplay','chat','event'];
const typeNames={text:'Text',rect:'Rechteck',ellipse:'Kreis / Ellipse',line:'Linie',camera:'Kamerarahmen',chat:'Chatbereich',image:'Bild / Logo',background:'Hintergrund'};
const styles=[
 {id:'studio',name:'Minimal',base:'#163a40',accent:'#c8f542',ink:'#ffffff',font:'system-ui',round:12},
 {id:'neon',name:'Gaming',base:'#171131',accent:'#b481ff',ink:'#ffffff',font:'monospace',round:0},
 {id:'warm',name:'Cozy',base:'#593d35',accent:'#f2c99e',ink:'#ffffff',font:'Georgia',round:28},
 {id:'ocean',name:'Ocean',base:'#06344c',accent:'#56dce8',ink:'#ffffff',font:'system-ui',round:18},
 {id:'mono',name:'Editorial',base:'#22242a',accent:'#e5e5e8',ink:'#ffffff',font:'Georgia',round:0},
 {id:'sunset',name:'Sunset',base:'#671d49',accent:'#ffab64',ink:'#ffffff',font:'system-ui',round:20}
];
let sequence=0,scene=[],selected='',themeId='studio',history=[],historyAt=-1,drag=null,quickSelection=false,uploadMode='image',assetSeq=0,fontSeq=0;
const imageAssets=new Map(),fontAssets=new Map();
const uid=()=> 'layer-'+(++sequence),num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d,cloneOverlay=v=>JSON.parse(JSON.stringify(v));
const current=()=>scene.find(l=>l.id===selected),setStatus=s=>$('overlay-status').textContent=s;
const defaults={x:100,y:100,w:400,h:120,rotation:0,opacity:100,hidden:false,locked:false,role:'custom',fill:'#163a40',stroke:'#c8f542',strokeWidth:0,round:0,text:'Dein Text',font:'system-ui',fontSize:52,bold:true,align:'left',shadow:false,textOutline:0,asset:'',fit:'cover',panX:50,panY:50,cutout:true};
function makeLayer(type,props={}){return {...defaults,id:uid(),type,name:typeNames[type],...props}}
function preset(kind,t=styles[0]){
const a=[],add=(type,props)=>a.push(makeLayer(type,props)),bg=()=>add('background',{name:'Hintergrund',x:0,y:0,w:W,h:H,fill:t.base,role:'base'}),panel=(x,y,w,h)=>add('rect',{name:'Textfläche',x,y,w,h,fill:t.base,round:t.round,role:'base'}),txt=(name,text,x,y,w,h,size,bold=true,align='left')=>add('text',{name,text,x,y,w,h,fontSize:size,bold,align,fill:t.ink,font:t.font,role:'ink'}),camera=(x,y,w,h)=>add('camera',{name:'Kamera',x,y,w,h,stroke:t.accent,strokeWidth:8,round:t.round,role:'accent'}),chat=(x,y,w,h)=>add('chat',{name:'Chatbereich',x,y,w,h,stroke:t.accent,strokeWidth:8,round:t.round,fill:t.base,text:'CHAT',font:t.font,fontSize:34,role:'accent'});
const messages={start:['Stream startet','Wir sind gleich live'],pause:['Kurze Pause','Gleich geht es weiter'],offline:['Stream beendet','Danke fürs Zuschauen'],intermission:['Intermission','Gleich geht es weiter'],chat:['Just Chatting','Schön, dass du da bist'],event:['Community-Event','Heute im Stream']},[title,sub]=messages[kind]||['Dein Streamname',kind==='banner'?'Willkommen im Stream':'Live'];
if(['start','pause','offline'].includes(kind)){bg();txt('Haupttext',title,160,360,1600,152,112,true,'center');txt('Unterzeile',sub,260,540,1400,90,52,false,'center')}
else if(['chat','intermission'].includes(kind)){bg();camera(90,110,1000,562.5);chat(1260,110,570,820);panel(90,755,1000,180);txt('Haupttext',title,118,765,940,83,62);txt('Unterzeile',sub,118,852,940,65,35,false)}
else if(['gameplay','webcam'].includes(kind)){camera(1190,90,650,365.625);panel(1190,475,650,110);txt('Haupttext',title,1210,478,610,58,38);txt('Unterzeile',sub,1210,539,610,36,23,false)}
else{panel(72,856,860,152);txt('Haupttext',title,104,860,796,84,58);txt('Unterzeile',sub,104,945,796,50,31,false)}
return a}
function path(ctx,l){const w=l.w,h=l.h;ctx.beginPath();if(l.type==='ellipse')ctx.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2);else if(l.type==='line'){ctx.moveTo(0,h/2);ctx.lineTo(w,h/2)}else if(l.round>0&&ctx.roundRect)ctx.roundRect(0,0,w,h,Math.min(l.round,w/2,h/2));else ctx.rect(0,0,w,h)}
function fontName(v){if(v==='Georgia')return 'Georgia,serif';if(v==='monospace')return 'monospace';if(v.startsWith('font-')&&fontAssets.has(v))return '"'+fontAssets.get(v).family+'"';return 'system-ui,sans-serif'}
function paintText(ctx,l,text=l.text){if(!text)return;let size=l.fontSize;const font=()=> (l.bold?'700 ':'400 ')+size+'px '+fontName(l.font);ctx.font=font();let lines=text.split('\n').slice(0,12);const maxWidth=Math.max(1,l.w-4);const widest=Math.max(1,...lines.map(s=>ctx.measureText(s).width));size=Math.max(1,Math.min(size,size*maxWidth/widest,l.h/(Math.max(1,lines.length)*1.13)));ctx.font=font();ctx.textBaseline='middle';ctx.textAlign=l.align;ctx.fillStyle=l.fill;const x=l.align==='center'?l.w/2:l.align==='right'?l.w-2:2;
if(l.shadow){ctx.shadowColor='#000b';ctx.shadowBlur=10;ctx.shadowOffsetX=3;ctx.shadowOffsetY=4}
lines.forEach((v,i)=>{const y=l.h/2+(i-(lines.length-1)/2)*size*1.13;if(l.textOutline>0){ctx.strokeStyle=l.stroke;ctx.lineWidth=l.textOutline;ctx.lineJoin='round';ctx.strokeText(v,x,y,maxWidth)}ctx.fillText(v,x,y,maxWidth)})}
function paintImage(ctx,l,img){const {w,h}=l;if(l.fit==='stretch'){ctx.drawImage(img,0,0,w,h);return}const scale=l.fit==='contain'?Math.min(w/img.width,h/img.height):Math.max(w/img.width,h/img.height),iw=img.width*scale,ih=img.height*scale;ctx.drawImage(img,(w-iw)*l.panX/100,(h-ih)*l.panY/100,iw,ih)}
function render(canvas,layers=scene){const ctx=canvas.getContext('2d');ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.clearRect(0,0,W,H);ctx.imageSmoothingQuality='high';
for(const l of layers){if(l.hidden)continue;ctx.save();ctx.translate(l.x+l.w/2,l.y+l.h/2);ctx.rotate(l.rotation*Math.PI/180);ctx.translate(-l.w/2,-l.h/2);ctx.globalAlpha=l.opacity/100;ctx.lineJoin='round';ctx.lineCap='round';
if(l.type==='text'){ctx.beginPath();ctx.rect(-2,-2,l.w+4,l.h+4);ctx.clip();paintText(ctx,l)}
else if(l.type==='image'||l.type==='background'){path(ctx,l);ctx.clip();if(l.type==='background'){ctx.fillStyle=l.fill;ctx.fillRect(0,0,l.w,l.h)}const img=imageAssets.get(l.asset)?.bitmap;if(img)paintImage(ctx,l,img)}
else if(l.type==='camera'||l.type==='chat'){path(ctx,l);if(l.cutout){ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';ctx.fill();ctx.globalCompositeOperation='source-over'}if(l.strokeWidth>0){ctx.strokeStyle=l.stroke;ctx.lineWidth=l.strokeWidth;ctx.stroke()}if(l.type==='chat'&&l.text){ctx.fillStyle=l.fill;ctx.fillRect(0,0,l.w,Math.min(60,l.h));paintText(ctx,{...l,w:l.w,h:Math.min(60,l.h),fill:ink(l.fill),align:'center',shadow:false,textOutline:0})}}
else if(l.type==='line'){path(ctx,l);ctx.strokeStyle=l.stroke;ctx.lineWidth=Math.max(1,l.strokeWidth);ctx.stroke()}
else{path(ctx,l);ctx.fillStyle=l.fill;ctx.fill();if(l.strokeWidth>0){ctx.strokeStyle=l.stroke;ctx.lineWidth=l.strokeWidth;ctx.stroke()}}
ctx.restore()}}
function syncSelection(){const l=current(),box=$('overlay-selection');box.hidden=!l||l.hidden||(isQuick()&&!quickSelection);box.classList.toggle('is-locked',!!l?.locked);if(l&&!l.hidden)Object.assign(box.style,{left:l.x/W*100+'%',top:l.y/H*100+'%',width:l.w/W*100+'%',height:l.h/H*100+'%',transform:'rotate('+l.rotation+'deg)',borderStyle:l.locked?'dashed':'solid'});for(const k of ['x','y']){const field=inspector.querySelector('[data-prop="'+k+'"]');if(field&&l&&document.activeElement!==field)field.value=Math.round(l[k]*10)/10}}
function redraw(){clear('overlay-link');render(overlay);syncSelection()}
function snapshot(){return JSON.stringify({layers:scene,kind:$('overlay-kind').value,theme:themeId})}
function syncHistory(){for(const id of ['overlay-undo','overlay-simple-undo'])$(id).disabled=historyAt<=0;for(const id of ['overlay-redo','overlay-simple-redo'])$(id).disabled=historyAt>=history.length-1}
function record(){const s=snapshot();if(history[historyAt]===s)return;history.splice(historyAt+1);history.push(s);if(history.length>60)history.shift();historyAt=history.length-1;syncHistory()}
function restore(s){const v=JSON.parse(s);scene=v.layers;$('overlay-kind').value=v.kind;themeId=v.theme||'studio';if(!current()){selected=scene.at(-1)?.id||'';quickSelection=false}refresh();renderThemes()}
function undo(n){const p=historyAt+n;if(p<0||p>=history.length)return;historyAt=p;restore(history[p]);syncHistory()}
function select(id){selected=id;if(isQuick()){quickSelection=!!id;const l=current();setStatus(l?l.name+(l.locked?' · gesperrt':' · ausgewählt'):'Bereit')}renderLayers();renderInspector();syncSelection();syncButtons()}
function refresh(){renderLayers();renderInspector();redraw();syncButtons();syncHistory();if(isQuick())renderQuick()}
function syncButtons(){const l=current(),i=scene.indexOf(l);$('overlay-front').disabled=!l||i===scene.length-1||l.locked;$('overlay-back').disabled=!l||i===0||l.locked;$('overlay-delete').disabled=!l||l.locked;$('overlay-duplicate').disabled=!l}
function button(label,fn,attrs={}){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;for(const [k,v] of Object.entries(attrs))b.setAttribute(k,v);return b}
function renderLayers(){const host=$('overlay-layers');host.replaceChildren();if(!scene.length){const p=document.createElement('p');p.className='note';p.textContent='Noch keine Ebenen.';host.append(p)}for(const l of [...scene].reverse()){const row=document.createElement('div');row.className='ov-layer'+(selected===l.id?' is-selected':'');row.draggable=!l.locked;row.ondragstart=e=>e.dataTransfer.setData('text/plain',l.id);row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain'),from=scene.findIndex(x=>x.id===id),to=scene.indexOf(l);if(from<0||from===to||scene[from].locked)return;scene.splice(to,0,scene.splice(from,1)[0]);selected=id;record();refresh()};
const name=button(l.name,()=>select(l.id),{'aria-pressed':String(selected===l.id),title:l.name});name.className='ov-layer-name';const desc=document.createElement('small');desc.textContent=typeNames[l.type];name.append(desc);
const controls=document.createElement('div');controls.className='ov-layer-controls';controls.append(button(l.hidden?'Einblenden':'Ausblenden',()=>{l.hidden=!l.hidden;record();refresh()},{'aria-label':l.name+(l.hidden?' einblenden':' ausblenden'),title:l.hidden?'Einblenden':'Ausblenden','aria-pressed':String(l.hidden)}),button(l.locked?'Entsperren':'Sperren',()=>{l.locked=!l.locked;record();refresh()},{'aria-label':l.name+(l.locked?' entsperren':' sperren'),title:l.locked?'Entsperren':'Sperren','aria-pressed':String(l.locked)}));row.append(name,controls);host.append(row)}}
function subhead(s){const p=document.createElement('p');p.className='ov-subhead';p.textContent=s;inspector.append(p)}
function field(parent,l,key,label,type='text',opts={}){const wrap=document.createElement('label');wrap.textContent=label;let el;if(type==='select'){el=document.createElement('select');for(const [value,name] of opts.items){const o=document.createElement('option');o.value=value;o.textContent=name;el.append(o)}}else if(type==='textarea'){el=document.createElement('textarea');el.rows=3;el.maxLength=500}else{el=document.createElement('input');el.type=type;if(type==='text')el.maxLength=80;if(type==='number'||type==='range'){el.min=opts.min??-3840;el.max=opts.max??3840;el.step=opts.step??1}}
el.dataset.prop=key;el.disabled=l.locked;if(type==='checkbox'){el.checked=!!l[key];wrap.className='ov-check';wrap.prepend(el)}else{el.value=l[key];wrap.append(el)}
el.oninput=()=>{if(type==='number'&&el.value==='')return;if(type==='number'&&!Number.isFinite(el.valueAsNumber))return;l[key]=type==='checkbox'?el.checked:['number','range'].includes(type)?clamp(num(el.value,l[key]),Number(el.min),Number(el.max)):el.value;redraw();if(key==='name')renderLayers()};
el.onchange=()=>{if(type==='number')el.value=l[key];record();if(key==='fit')renderInspector();else if(['w','h'].includes(key)&&l.asset)renderInspector()};
parent.append(wrap);return el}
function group(){const g=document.createElement('div');g.className='ov-field-grid';inspector.append(g);return g}
function qualityNotice(l){const a=imageAssets.get(l.asset);if(!a)return;const w=Number(l.w),h=Number(l.h),out=Number($('overlay-export-size').value)/W;const scale=(l.fit==='contain'?Math.min(w/a.bitmap.width,h/a.bitmap.height):Math.max(w/a.bitmap.width,h/a.bitmap.height))*out;const q=document.createElement('p');q.className=scale>1?'ov-warning':'note';q.textContent=a.bitmap.width+' × '+a.bitmap.height+' px · '+(scale>1?'Achtung: Hochskalierung auf '+Math.round(scale*100)+' %. Das Bild kann unscharf wirken.':'Auflösung für diese Größe ausreichend.');inspector.append(q);if(scale>1)inspector.append(button('Bildauflösung im Druckrechner prüfen',()=>{document.querySelector('[data-tool="print"]').click();for(const [id,value] of [['pw',a.bitmap.width],['ph',a.bitmap.height]]){const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))}}))}
function renderInspector(){inspector.replaceChildren();const l=current();if(!l){const p=document.createElement('p');p.className='note';p.textContent='Wähle eine Ebene aus oder füge ein Element hinzu.';inspector.append(p);return}
field(inspector,l,'name','Ebenenname');if(l.locked){const p=document.createElement('p');p.className='note';p.textContent='Diese Ebene ist gesperrt. Entsperre sie, um die Eigenschaften zu ändern.';inspector.append(p);return}
subhead('Position & Größe');let g=group();field(g,l,'x','X (px)','number');field(g,l,'y','Y (px)','number');field(g,l,'w','Breite (px)','number',{min:1,max:7680});field(g,l,'h','Höhe (px)','number',{min:1,max:7680});field(g,l,'rotation','Drehung (°)','number',{min:-360,max:360});field(g,l,'opacity','Deckkraft (%)','number',{min:0,max:100});
const align=group();align.append(button('Horizontal mittig',()=>{l.x=(W-l.w)/2;record();refresh()}),button('Vertikal mittig',()=>{l.y=(H-l.h)/2;record();refresh()}));
if(l.type==='text'||l.type==='chat'){subhead('Text');field(inspector,l,'text','Inhalt','textarea');field(inspector,l,'font','Schrift','select',{items:[['system-ui','Modern · Sans'],['Georgia','Serif'],['monospace','Monospace'],...[...fontAssets].map(([id,f])=>[id,f.name])]});const f=group();field(f,l,'fontSize','Größe (px)','number',{min:6,max:500});if(l.type==='text')field(f,l,'fill','Textfarbe','color');field(inspector,l,'bold','Fett','checkbox');if(l.type==='text'){field(inspector,l,'align','Ausrichtung','select',{items:[['left','Links'],['center','Mittig'],['right','Rechts']]});field(inspector,l,'shadow','Schatten','checkbox');const o=group();field(o,l,'textOutline','Kontur (px)','number',{min:0,max:30});field(o,l,'stroke','Konturfarbe','color')}const uploadFont=button('Eigene Schrift hinzufügen',()=>fontInput.click());inspector.append(uploadFont)}
if(['rect','ellipse','background','chat'].includes(l.type)){subhead('Fläche');field(inspector,l,'fill',l.type==='chat'?'Kopfleistenfarbe':'Farbe','color')}
if(['rect','ellipse','line','camera','chat'].includes(l.type)){subhead('Kontur');g=group();field(g,l,'stroke','Farbe','color');field(g,l,'strokeWidth','Stärke (px)','number',{min:0,max:100});if(l.type!=='line'&&l.type!=='ellipse')field(inspector,l,'round','Ecken (px)','number',{min:0,max:200});if(l.type==='camera'||l.type==='chat')field(inspector,l,'cutout','Transparenter Ausschnitt','checkbox')}
if(l.type==='image'||l.type==='background'){subhead('Bild');inspector.append(button(l.asset?'Bild ersetzen':'Bild auswählen',()=>{uploadMode=l.id;$('overlay-image-file').click()}));if(l.asset){field(inspector,l,'fit','Einpassung','select',{items:[['cover','Formatfüllend'],['contain','Ganzes Bild'],['stretch','Strecken']]});g=group();field(g,l,'panX','Ausschnitt X (%)','number',{min:0,max:100});field(g,l,'panY','Ausschnitt Y (%)','number',{min:0,max:100});qualityNotice(l);inspector.append(button('Bild entfernen',()=>{l.asset='';record();refresh()}))}}
}
function applyTheme(t){themeId=t.id;for(const l of scene){if(l.locked)continue;if(l.role==='base'){l.fill=t.base;l.round=t.round}else if(l.role==='ink'){l.fill=t.ink;l.font=t.font}else if(l.role==='accent'){l.stroke=t.accent;l.round=t.round;if(l.type==='chat'){l.fill=t.base;l.font=t.font}}}record();refresh();renderThemes()}
function renderThemes(){const host=$('overlay-themes'),kind=$('overlay-kind').value;host.replaceChildren();for(const t of styles){const b=button('',()=>applyTheme(t),{'aria-pressed':String(themeId===t.id)});const cv=newCanvas(320,180);render(cv,preset(kind,t));const span=document.createElement('span');span.textContent=t.name;b.append(cv,span);host.append(b)}}
function quickColorTargets(key){
  return scene.filter(l=>!l.hidden&&!l.locked&&(key==='base'?(l.role==='base'||(l.role==='accent'&&l.type==='chat')):key==='ink'?l.role==='ink'&&l.type==='text':l.role==='accent'));
}
function setMode(simple){
  editor.classList.toggle('is-simple',simple);
  $('overlay-mode-simple').setAttribute('aria-pressed',String(simple));
  $('overlay-mode-advanced').setAttribute('aria-pressed',String(!simple));
  quickSelection=false;overlay.tabIndex=0;
  overlay.setAttribute('aria-label',simple?'Overlay-Vorschau: Objekt anklicken und ziehen, Eckgriff zum Vergrößern oder Verkleinern. Tastatur: Enter wählt ein Objekt, Pfeiltasten verschieben, Plus und Minus ändern die Größe.':'Overlay-Arbeitsfläche; Elemente ziehen oder mit Pfeiltasten verschieben');
  refresh();
}
const quickKind=$('overlay-simple-kind');
for(const option of $('overlay-kind').options)quickKind.append(option.cloneNode(true));
quickKind.onchange=()=>{$('overlay-kind').value=quickKind.value;resetPreset();setStatus('Vorlage ausgewählt. Du kannst sie jetzt anpassen.')};
$('overlay-mode-simple').onclick=()=>setMode(true);
$('overlay-mode-advanced').onclick=()=>setMode(false);
$('overlay-simple-undo').onclick=()=>undo(-1);$('overlay-simple-redo').onclick=()=>undo(1);
function renderQuick(){
  quickKind.value=$('overlay-kind').value;
  const themeHost=$('overlay-simple-themes');themeHost.replaceChildren();
  for(const t of styles){
    const b=button('',()=>applyTheme(t),{'aria-pressed':String(themeId===t.id),'aria-label':t.name});
    const swatch=document.createElement('span');swatch.className='ov-theme-swatch';swatch.style.backgroundColor=t.base;swatch.style.color=t.ink;
    const letter=document.createElement('span');letter.textContent='Aa';letter.style.fontFamily=fontName(t.font);
    const accent=document.createElement('i');accent.style.backgroundColor=t.accent;swatch.append(letter,accent);
    const name=document.createElement('span');name.textContent=t.name;b.append(swatch,name);themeHost.append(b);
  }
  const texts=$('overlay-simple-texts');texts.replaceChildren();
  const editable=scene.filter(l=>l.type==='text'&&!l.hidden&&l.role==='ink').slice(0,2);
  if(!editable.length){const p=document.createElement('p');p.className='note';p.textContent='Texte kannst du im erweiterten Editor hinzufügen.';texts.append(p)}
  for(const [i,l] of editable.entries()){
    const label=document.createElement('label');label.textContent=i===0?'Haupttext':'Unterzeile';
    const input=document.createElement('input');input.type='text';input.value=l.text;input.maxLength=500;input.disabled=l.locked;input.placeholder=i===0?'Dein Streamname':'Optionaler Zusatztext';
    input.oninput=()=>{l.text=input.value;redraw()};
    input.onchange=()=>{record();renderInspector()};label.append(input);texts.append(label)
  }
  const colors=$('overlay-simple-colors');colors.replaceChildren();
  for(const [key,labelText,property] of [['base','Fläche','fill'],['ink','Text','fill'],['accent','Rahmen','stroke']]){
    const targets=quickColorTargets(key);if(!targets.length)continue;
    const label=document.createElement('label');label.textContent=labelText;
    const input=document.createElement('input');input.type='color';input.value=targets[0][property];input.title=labelText+' ändern';
    input.oninput=()=>{for(const l of targets)l[property]=input.value;redraw()};
    input.onchange=()=>{record();renderInspector()};label.append(input);colors.append(label)
  }
  colors.parentElement.hidden=!colors.children.length;
}
function resetPreset(){quickSelection=false;scene=preset($('overlay-kind').value,styles.find(t=>t.id===themeId)||styles[0]);selected=scene.at(-1)?.id||'';record();refresh();renderThemes()}
function add(type,props={}){if(scene.length>=60){setStatus('Maximal 60 Ebenen pro Projekt.');return}const l=makeLayer(type,props);if(type==='background')scene.unshift(l);else scene.push(l);selected=l.id;record();refresh();return l}
function moveLayer(n){const l=current(),i=scene.indexOf(l),j=i+n;if(!l||l.locked||j<0||j>=scene.length)return;[scene[i],scene[j]]=[scene[j],scene[i]];record();refresh()}
$('overlay-front').onclick=()=>moveLayer(1);$('overlay-back').onclick=()=>moveLayer(-1);
$('overlay-duplicate').onclick=()=>{const l=current();if(!l||scene.length>=60)return;const c={...cloneOverlay(l),id:uid(),name:l.name+' Kopie',x:l.x+24,y:l.y+24,locked:false};scene.splice(scene.indexOf(l)+1,0,c);selected=c.id;record();refresh()};
$('overlay-delete').onclick=()=>{const l=current();if(!l||l.locked)return;scene=scene.filter(x=>x!==l);selected=scene.at(-1)?.id||'';record();refresh()};
document.querySelectorAll('[data-ov-add]').forEach(b=>b.onclick=()=>{const type=b.dataset.ovAdd;if(type==='image'){uploadMode='image';$('overlay-image-file').click();return}const t=styles.find(x=>x.id===themeId)||styles[0],props={fill:t.base,stroke:t.accent,round:t.round};if(type==='text')Object.assign(props,{fill:t.ink,font:t.font});if(type==='background')Object.assign(props,{x:0,y:0,w:W,h:H,round:0});if(type==='ellipse')Object.assign(props,{w:240,h:240});if(type==='line')Object.assign(props,{w:420,h:24,strokeWidth:8});if(type==='camera'||type==='chat')Object.assign(props,{w:type==='camera'?640:400,h:type==='camera'?360:680,strokeWidth:8,text:'CHAT'});add(type,props)});
function pointer(e){const r=overlay.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
function hit(l,p){const angle=-l.rotation*Math.PI/180,dx=p.x-l.x-l.w/2,dy=p.y-l.y-l.h/2,u=dx*Math.cos(angle)-dy*Math.sin(angle)+l.w/2,v=dx*Math.sin(angle)+dy*Math.cos(angle)+l.h/2;return u>=0&&u<=l.w&&v>=0&&v<=l.h}
// Quick-mode geometry: retain aspect ratio, scale text and strokes, and keep the
// opposite corner anchored even if a layer was rotated in the advanced editor.
function resizeStart(l,corner,p,pointerId){
  const sx=corner.endsWith('e')?1:-1,sy=corner.startsWith('s')?1:-1,a=l.rotation*Math.PI/180,cos=Math.cos(a),sin=Math.sin(a);
  const vx=sx*l.w*cos-sy*l.h*sin,vy=sx*l.w*sin+sy*l.h*cos;
  return {id:l.id,mode:'resize',pointer:pointerId,p,w:l.w,h:l.h,ax:l.x+l.w/2-vx/2,ay:l.y+l.h/2-vy/2,vx,vy,fontSize:l.fontSize,strokeWidth:l.strokeWidth,textOutline:l.textOutline,round:l.round};
}
function scaleLayer(l,d,factor){
  const min=Math.min(1,Math.max(12/d.w,12/d.h)),max=Math.min(7680/d.w,7680/d.h);
  const k=clamp(factor,min,max),w=d.w*k,h=d.h*k;
  l.w=w;l.h=h;l.x=d.ax+d.vx*k/2-w/2;l.y=d.ay+d.vy*k/2-h/2;
  l.fontSize=clamp(d.fontSize*k,6,500);l.strokeWidth=clamp(d.strokeWidth*k,0,100);l.textOutline=clamp(d.textOutline*k,0,30);l.round=clamp(d.round*k,0,200);
}
stage.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag)return;
  const corner=e.target.dataset.ovResize,p=pointer(e);
  if(corner&&isQuick()){
    const l=current();if(!quickSelection||!l||l.hidden||l.locked)return;
    e.preventDefault();overlay.focus({preventScroll:true});drag=resizeStart(l,corner,p,e.pointerId);
  }else{
    if(e.target!==overlay)return;
    const l=[...scene].reverse().find(x=>!x.hidden&&hit(x,p));if(!l){select('');return}
    select(l.id);if(l.locked)return;
    e.preventDefault();overlay.focus({preventScroll:true});drag={id:l.id,mode:'move',x:l.x,y:l.y,p,pointer:e.pointerId};
  }
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;const l=scene.find(x=>x.id===drag.id);if(!l)return;
  const p=pointer(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y,before=[l.x,l.y,l.w,l.h];
  if(drag.mode==='resize'){const size=drag.vx*drag.vx+drag.vy*drag.vy;scaleLayer(l,drag,1+(dx*drag.vx+dy*drag.vy)/size)}
  else{const snap=!isQuick()&&$('overlay-snap').checked?48:1;l.x=clamp(Math.round((drag.x+dx)/snap)*snap,-l.w+8,W-8);l.y=clamp(Math.round((drag.y+dy)/snap)*snap,-l.h+8,H-8)}
  drag.changed=drag.changed||before.some((v,i)=>v!==[l.x,l.y,l.w,l.h][i]);redraw();
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,e=>{
  if(!drag||drag.pointer!==e.pointerId)return;const mode=drag.mode,changed=drag.changed;drag=null;record();renderInspector();if(isQuick()&&changed)setStatus(mode==='resize'?'Größe angepasst.':'Position angepasst.');
});
overlay.addEventListener('keydown',e=>{
  const quick=isQuick();let l=current();
  if(quick&&(e.key==='Enter'||e.key===' ')){
    e.preventDefault();const choices=[...scene].reverse().filter(x=>!x.hidden&&!x.locked);if(!choices.length)return;const i=quickSelection?choices.indexOf(l):-1;select(choices[(i+1)%choices.length].id);return;
  }
  if(quick&&e.key==='Escape'){select('');return}
  if(!l||l.locked||l.hidden||(quick&&!quickSelection))return;
  if(quick&&['+','=','-'].includes(e.key)){e.preventDefault();scaleLayer(l,resizeStart(l,'se',{x:0,y:0},null),e.key==='-'?1/1.1:1.1);record();redraw();renderInspector();setStatus('Größe angepasst.');return}
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!delta)return;e.preventDefault();const n=e.shiftKey?10:1;l.x=clamp(l.x+delta[0]*n,-l.w+8,W-8);l.y=clamp(l.y+delta[1]*n,-l.h+8,H-8);record();redraw();if(quick)setStatus('Position angepasst.');
});
function shortcuts(e){if(!editor.contains(document.activeElement)||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(e.shiftKey?1:-1)}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();undo(1)}else if(!isQuick()&&e.key==='Delete')$('overlay-delete').click()}
document.addEventListener('keydown',shortcuts);
$('overlay-undo').onclick=()=>undo(-1);$('overlay-redo').onclick=()=>undo(1);$('overlay-kind').onchange=resetPreset;$('overlay-reset').onclick=resetPreset;
$('overlay-zoom').oninput=e=>{stage.style.width=e.target.value+'%';$('overlay-zoom-value').textContent=e.target.value+' %'};
$('overlay-backdrop').onchange=e=>{stage.className='ov-stage '+e.target.value};
$('overlay-grid').onchange=e=>$('overlay-grid-lines').hidden=!e.target.checked;
function expand(v){editor.classList.toggle('is-expanded',v);$('overlay-expand').textContent=v?'Großansicht schließen':'Großansicht';$('overlay-expand').setAttribute('aria-expanded',String(v))}
$('overlay-expand').onclick=()=>expand(!editor.classList.contains('is-expanded'));document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)});document.querySelectorAll('[data-tool],[data-category]').forEach(b=>b.addEventListener('click',()=>expand(false)));
$('overlay-export-size').onchange=renderInspector;
const readData=file=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)});
function safeData(s,type){return typeof s==='string'&&s.length<28e6&&(type==='image'?/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/:/^data:[^;,]*;base64,[A-Za-z0-9+/=]+$/).test(s)}
async function bitmapFromData(data){if(!safeData(data,'image'))throw Error('Ungültiges Bildformat.');const res=await fetch(data),b=await createImageBitmap(await res.blob());if(b.width*b.height>40e6){b.close();throw Error('Maximal 40 Megapixel.')}return b}
let imageBusy=false;
$('overlay-image-file').onchange=async e=>{const file=e.target.files[0],mode=uploadMode;e.target.value='';if(!file||imageBusy)return;imageBusy=true;try{if(file.size>15*1024*1024)throw Error('Bild maximal 15 MB.');if(imageAssets.size>=45)throw Error('Maximal 45 Bilddateien pro Arbeitssitzung.');const data=await readData(file),bitmap=await bitmapFromData(data),id='asset-'+(++assetSeq);imageAssets.set(id,{data,bitmap,name:file.name});const l=scene.find(x=>x.id===mode);if(l){l.asset=id;selected=l.id;record();refresh()}else if(mode==='image'){const z=Math.min(1,650/bitmap.width,500/bitmap.height);add('image',{name:file.name.slice(0,60),asset:id,w:Math.max(1,bitmap.width*z),h:Math.max(1,bitmap.height*z),x:(W-bitmap.width*z)/2,y:(H-bitmap.height*z)/2,fit:'contain'})}setStatus('Bild eingefügt.')}catch(err){setStatus(err.message||'Bild konnte nicht geladen werden.')}finally{imageBusy=false}};
const fontInput=document.createElement('input');fontInput.type='file';fontInput.accept='.woff,.woff2,.ttf,.otf';fontInput.hidden=true;editor.append(fontInput);
async function registerFont(id,name,data){if(!safeData(data,'font'))throw Error('Ungültige Schriftdatei.');const family='RwdOverlayFont'+(++fontSeq),face=new FontFace(family,'url("'+data+'")');await face.load();document.fonts.add(face);fontAssets.set(id,{name,data,family,face})}
fontInput.onchange=async e=>{const file=e.target.files[0],target=selected;e.target.value='';if(!file)return;try{if(file.size>5*1024*1024||fontAssets.size>=12)throw Error('Schrift maximal 5 MB, bis zu 12 Schriften.');const id='font-'+(++fontSeq);await registerFont(id,file.name.slice(0,80),await readData(file));const l=scene.find(x=>x.id===target);if(l){l.font=id;record();refresh()}setStatus('Schrift geladen.')}catch(err){setStatus(err.message||'Schrift konnte nicht geladen werden.')}};
function saveProject(){try{const images={},fonts={};for(const l of scene){if(l.asset&&imageAssets.has(l.asset)){const {data,name}=imageAssets.get(l.asset);images[l.asset]={data,name}}if(fontAssets.has(l.font)){const {data,name}=fontAssets.get(l.font);fonts[l.font]={data,name}}}const raw=JSON.stringify({version:1,kind:$('overlay-kind').value,theme:themeId,layers:scene,images,fonts});if(raw.length>70e6)throw Error('Projekt ist zu groß.');download(new Blob([raw],{type:'application/json'}),'RichwinDesign-Overlay.json','overlay-link');setStatus('Projekt gespeichert.')}catch(err){setStatus(err.message||'Projekt konnte nicht gespeichert werden.')}}
function validColor(s,fallback){return /^#[0-9a-f]{6}$/i.test(s)?s:fallback}
function cleanLayer(v,images,fonts){if(!v||!Object.hasOwn(typeNames,v.type))throw Error('Unbekannte Ebene.');const l=makeLayer(v.type);for(const [k,min,max] of [['x',-7680,7680],['y',-7680,7680],['w',1,7680],['h',1,7680],['rotation',-360,360],['opacity',0,100],['strokeWidth',0,100],['round',0,200],['fontSize',6,500],['panX',0,100],['panY',0,100],['textOutline',0,30]])l[k]=clamp(num(v[k],l[k]),min,max);for(const k of ['hidden','locked','bold','shadow','cutout'])l[k]=Boolean(v[k]??l[k]);l.name=String(v.name||typeNames[v.type]).slice(0,80);l.text=String(v.text||'').slice(0,500);l.fill=validColor(v.fill,l.fill);l.stroke=validColor(v.stroke,l.stroke);l.align=['left','center','right'].includes(v.align)?v.align:'left';l.fit=['cover','contain','stretch'].includes(v.fit)?v.fit:'cover';l.role=['base','ink','accent','custom'].includes(v.role)?v.role:'custom';l.asset=images.get(v.asset)||'';l.font=fonts.get(v.font)||(['system-ui','Georgia','monospace'].includes(v.font)?v.font:'system-ui');return l}
$('overlay-project-save').onclick=saveProject;$('overlay-project-open').onclick=()=>$('overlay-project-file').click();
$('overlay-project-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>70e6)throw Error('Projekt maximal 70 MB.');const data=JSON.parse(await f.text());if(data.version!==1||!kinds.includes(data.kind)||!Array.isArray(data.layers)||data.layers.length>60)throw Error('Ungültiges Overlay-Projekt.');const im=new Map(),fo=new Map(),imageEntries=Object.entries(data.images||{}),fontEntries=Object.entries(data.fonts||{});if(imageEntries.length+imageAssets.size>45||fontEntries.length+fontAssets.size>12)throw Error('Zu viele Projektdateien.');for(const [old,a] of imageEntries){const id='asset-'+(++assetSeq);const bitmap=await bitmapFromData(a.data);imageAssets.set(id,{data:a.data,bitmap,name:String(a.name||'Bild').slice(0,80)});im.set(old,id)}for(const [old,a] of fontEntries){const id='font-'+(++fontSeq);await registerFont(id,String(a.name||'Schrift').slice(0,80),a.data);fo.set(old,id)}const loaded=data.layers.map(v=>cleanLayer(v,im,fo));scene=loaded;quickSelection=false;selected=scene.at(-1)?.id||'';themeId=styles.some(t=>t.id===data.theme)?data.theme:'studio';$('overlay-kind').value=data.kind;record();refresh();renderThemes();setStatus('Projekt geöffnet.')}catch(err){setStatus(err.message||'Projekt konnte nicht geöffnet werden.')}};
$('overlay-save').onclick=async()=>{try{const w=Number($('overlay-export-size').value),c=newCanvas(w,w*9/16);render(c);download(await blob(c),'RichwinDesign-Stream-Overlay-'+w+'.png','overlay-link');setStatus('PNG exportiert · '+w+' × '+(w*9/16)+' px.')}catch{setStatus('PNG-Export fehlgeschlagen.')}};
resetPreset();setMode(true);
}
})();


