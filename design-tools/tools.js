(()=>{'use strict';const root=document.documentElement,theme=document.querySelector('#theme');try{const saved=localStorage.getItem('rwd-theme')||localStorage.getItem('sc_theme')||localStorage.getItem('rwd-tools-theme');root.classList.toggle('light',saved==='light'||(!saved&&matchMedia('(prefers-color-scheme: light)').matches))}catch{}const updateThemeLabel=()=>{theme.textContent=root.classList.contains('light')?'Dark Mode':'Light Mode'};updateThemeLabel();theme.onclick=()=>{root.classList.toggle('light');updateThemeLabel();try{localStorage.setItem('rwd-theme',root.classList.contains('light')?'light':'dark');localStorage.setItem('sc_theme',root.classList.contains('light')?'light':'dark')}catch{};syncStreamTheme()};
const $=id=>document.getElementById(id);
const buttons=[...document.querySelectorAll('[data-tool]')];
let streamFrame=null,streamObserver=null;
const streamTheme=()=>root.classList.contains('light')?'light':'dark';
function syncStreamTheme(){if(streamFrame?.contentWindow)streamFrame.contentWindow.postMessage({type:'rwd-stream-theme',theme:streamTheme()},location.origin)}
function mountStream(){if(streamFrame)return;const frame=document.createElement('iframe');frame.title='Stream-Check: Sprech-Coach und Generalprobe';frame.className='stream-frame';frame.allow="camera 'self'; microphone 'self'";frame.src='/stream-check/?embed=1&v=8&theme='+streamTheme();frame.addEventListener('load',()=>{syncStreamTheme();observeStream(frame)});streamFrame=frame;$('stream-host').append(frame)}
function observeStream(frame){if(streamObserver)streamObserver.disconnect();try{const main=frame.contentDocument?.querySelector('main');if(!main)return;const resize=()=>{if(frame!==streamFrame)return;const h=Math.ceil(main.getBoundingClientRect().height+12);if(h>0&&frame.style.height!==h+'px')frame.style.height=h+'px'};resize();streamObserver=new ResizeObserver(resize);streamObserver.observe(main)}catch{}}
function unmountStream(){if(streamObserver){streamObserver.disconnect();streamObserver=null}if(streamFrame){streamFrame.remove();streamFrame=null}}
window.addEventListener('message',e=>{if(e.origin!==location.origin||!streamFrame||e.source!==streamFrame.contentWindow)return;const m=e.data;if(m?.type==='rwd-stream-size'&&Number.isFinite(m.height)&&m.height>=0){streamFrame.style.height=Math.ceil(m.height+12)+'px'}});
const categories=[...document.querySelectorAll('[data-category]')];
const mobileToggle=$('mobile-tool-toggle'),navigation=$('tool-navigation'),mobileName=$('mobile-tool-name');
const setMobileOpen=open=>{mobileToggle.setAttribute('aria-expanded',String(open));navigation.dataset.mobileOpen=String(open)};
mobileToggle.addEventListener('click',()=>setMobileOpen(mobileToggle.getAttribute('aria-expanded')!=='true'));
const setCategoryOpen=(button,open)=>{button.setAttribute('aria-expanded',String(open));$(button.getAttribute('aria-controls')).hidden=!open};
const show=n=>{const selected=buttons.find(b=>b.dataset.tool===n),group=selected?.closest('[data-group]');if(!group)return;categories.forEach(b=>{const active=b.dataset.category===group.dataset.group;b.dataset.active=String(active);if(active)setCategoryOpen(b,true)});buttons.forEach(b=>{const active=b===selected;b.setAttribute('aria-pressed',String(active));$(b.dataset.tool).hidden=!active});mobileName.textContent=selected.querySelector('.tool-name').textContent; if(n==='stream')mountStream();else unmountStream()};
 /* Eigene, teilbare URL je Werkzeug (z. B. /design-tools/#kontrast) inkl. Vor/Zurück im Browser */
const toolSlugs={stream:'stream-check','overlay-maker':'stream-overlay',designer:'designer-auge','color-image':'farbe-aus-bild',palette:'farbpaletten',contrast:'kontrast',type:'typografie',print:'druckrechner','print-template':'druckvorlagen',certificate:'echtheitszertifikat',pdf:'pdf-tools','favicon-maker':'favicon','qr-code':'qr-code-generator'};
const defaultTool='stream',baseTitle=document.title;
const toolFromHash=()=>{let slug;try{slug=decodeURIComponent(location.hash.slice(1)).toLowerCase()}catch{return null};return Object.keys(toolSlugs).find(k=>toolSlugs[k]===slug)||null};
const setToolTitle=n=>{const b=buttons.find(x=>x.dataset.tool===n);document.title=location.hash&&b?`${b.querySelector(".tool-name")?.textContent.trim()||b.textContent.trim()} – ${baseTitle}`:baseTitle};
const openTool=n=>{if(!toolSlugs[n])return;show(n);const url=location.pathname+location.search+'#'+toolSlugs[n];if(location.hash!=='#'+toolSlugs[n])history.pushState({tool:n},'',url);setToolTitle(n)};
/* URL-Aufruf verhält sich wie ein Klick auf das Werkzeug, damit dessen Initialisierung (z. B. QR-Code) mitläuft */
const syncFromUrl=()=>{const n=toolFromHash(),b=n&&buttons.find(x=>x.dataset.tool===n);if(b){b.click()}else{show(defaultTool);setToolTitle(defaultTool)}};
window.addEventListener('popstate',syncFromUrl);window.addEventListener('hashchange',syncFromUrl);
buttons.forEach(b=>b.onclick=()=>{const mobile=matchMedia('(max-width: 900px)').matches&&navigation.dataset.mobileOpen==='true';openTool(b.dataset.tool);setMobileOpen(false);if(mobile)mobileToggle.focus()});categories.forEach(b=>b.onclick=()=>setCategoryOpen(b,b.getAttribute('aria-expanded')!=='true'));
if(toolFromHash()&&toolFromHash()!==defaultTool)categories.forEach(b=>setCategoryOpen(b,false));
syncFromUrl();
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=h=>rgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const valid=h=>/^#[\da-f]{6}$/i.test(h);
function syncColor(id,fn){const color=$(id),input=$(id+'-hex');color.oninput=()=>{input.value=color.value.toUpperCase();input.removeAttribute('aria-invalid');fn()};input.oninput=()=>{const v=input.value.trim();if(valid(v)){color.value=v;input.removeAttribute('aria-invalid');fn()}else{input.setAttribute('aria-invalid','true');fn()}};}
function contrast(){const f=$('fg-hex').value.trim(),b=$('bg-hex').value.trim();if(!valid(f)||!valid(b)){$('contrast-error').textContent='Bitte einen sechsstelligen HEX-Wert eingeben. Die Vorschau zeigt die zuletzt gültigen Farben.';return}$('contrast-error').textContent='';const [x,y]=[lum(f),lum(b)].sort((a,b)=>b-a),k=(x+.05)/(y+.05);Object.assign($('demo').style,{color:f,background:b});$('contrast-ratio').textContent=(Math.floor(k*100)/100).toFixed(2)+' : 1';$('contrast-status').replaceChildren();[['Normaler Text · AA',4.5],['Normaler Text · AAA',7],['Großer Text · AA',3],['Großer Text · AAA',4.5]].forEach(([name,min])=>{const row=document.createElement('div');row.className='status-row';const a=document.createElement('span'),b=document.createElement('span');a.textContent=name+' ('+min.toLocaleString('de-DE')+':1)';b.textContent=k>=min?'Erfüllt':'Nicht erfüllt';b.className=k>=min?'good':'bad';row.append(a,b);$('contrast-status').append(row)})}
function print(){const [w,h,d,mw,mh]=['pw','ph','ppi','mw','mh'].map(i=>Number($(i).value));if([w,h,d,mw,mh].some(v=>!Number.isFinite(v)||v<=0)){$('print-metric').textContent='–';$('print-result').textContent='Bitte in alle Felder eine positive Zahl eingeben.';$('print-max').textContent='';return}const eff=Math.min(w/mw,h/mh)*25.4;$('print-metric').textContent=(Math.floor(eff*10)/10).toLocaleString('de-DE')+' ppi';$('print-result').textContent=eff>=d?'Die gewählte Zielauflösung wird erreicht.':'Die gewählte Zielauflösung wird unterschritten.';$('print-result').className=eff>=d?'good':'bad';$('print-max').textContent='Maximale Bildgröße bei '+d+' ppi: '+(w/d*25.4).toFixed(1)+' × '+(h/d*25.4).toFixed(1)+' mm.'}
function hsl(h){let [r,g,b]=rgb(h).map(v=>v/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2,H=0;if(d)H=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return [H*60,d?d/(1-Math.abs(2*l-1)):0,l]}
function hex(h,s,l){const f=n=>{const k=(n+h/30)%12,v=l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(v*255).toString(16).padStart(2,'0')};return ('#'+f(0)+f(8)+f(4)).toUpperCase()}
function cmyk(h){const c=rgb(h).map(v=>v/255),k=1-Math.max(...c);return [...c.map(v=>k<1?(1-v-k)/(1-k):0),k].map(v=>Math.round(v*100)).join(' / ')}
async function copy(text,status){try{await navigator.clipboard.writeText(text);status.textContent='Kopiert.'}catch{status.textContent='Kopieren nicht möglich. Bitte den Wert manuell markieren.'}}
function palette(){const b=$('base-hex').value.trim().toUpperCase();if(!valid(b)){$('copied').textContent='Bitte einen gültigen HEX-Wert eingeben. Die Palette zeigt die zuletzt gültigen Farben.';return}$('copied').textContent='';
const [h,s,l]=hsl(b),mode=$('palette-harmony').value,mood=$('palette-mood').value;
const sat=mood==='soft'?s*.60:mood==='vivid'?Math.min(1,s*1.35+.10):s;
const c=(offset,ss,ll)=>hex((h+offset+360)%360,Math.max(0,Math.min(1,ss)),Math.max(0,Math.min(1,ll)));
const mid=Math.max(.31,Math.min(.68,l)),light=c(0,sat*.35,.92),dark=c(0,sat*.65,.17);
const schemes={
 mono:{desc:'Ein Farbton, unterschiedliche Helligkeiten und Sättigungen. Ruhig und einheitlich.',colors:[c(0,sat*.65,.72),c(0,sat,mid*.72),light,dark],labels:['Heller Ton','Dunkler Ton','Hintergrund','Dunkle Fläche']},
 analog:{desc:'Benachbarte Farbtöne (± 30° im HSL-Farbkreis) ergeben eine verwandte Farbwelt.',colors:[c(-30,sat,mid),c(30,sat,mid),light,dark],labels:['Nachbarfarbe −30°','Nachbarfarbe +30°','Hintergrund','Dunkle Fläche']},
 complement:{desc:'Die Gegenfarbe liegt 180° entfernt. Hier als Akzent mit abgestuften Begleitfarben.',colors:[c(180,sat,mid),c(180,sat*.5,.78),light,dark],labels:['Gegenfarbe','Heller Akzent','Hintergrund','Dunkle Fläche']},
 split:{desc:'Zwei Farbtöne neben der Gegenfarbe (150° und 210°) sorgen für einen abwechslungsreichen Kontrast.',colors:[c(150,sat,mid),c(210,sat,mid),light,dark],labels:['Akzent 150°','Akzent 210°','Hintergrund','Dunkle Fläche']},
 triad:{desc:'Drei gleichmäßig verteilte Farbtöne (120° Abstand) – lebendig, besonders für einzelne Akzente.',colors:[c(120,sat,mid),c(240,sat,mid),light,dark],labels:['Akzent 120°','Akzent 240°','Hintergrund','Dunkle Fläche']},
 neutral:{desc:'Die Grundfarbe wird mit dezenteren, leicht getönten und neutralen Flächen kombiniert.',colors:[c(0,sat*.25,.65),c(0,sat*.18,.42),c(0,sat*.08,.95),c(0,sat*.12,.15)],labels:['Hellgrau getönt','Mittelgrau getönt','Hintergrund','Dunkle Fläche']}
};
const p=schemes[mode];$('palette-explanation').textContent=p.desc+' Mathematischer Vorschlag. '+(s<.04&&mode!=='mono'&&mode!=='neutral'?'Bei Grau ist der Farbton nicht eindeutig. ':'')+'Kontraste bitte separat prüfen.';
[b,...p.colors].forEach((value,i)=>{const label=i===0?'Grundfarbe':p.labels[i-1];let e=$('pal').children[i];if(!e){e=document.createElement('button');e.type='button';e.className='swatch';e.innerHTML='<span class="swatch-color"></span><span class="swatch-info"><span class="swatch-role"></span><strong></strong><span class="swatch-rgb"></span><span class="swatch-cmyk"></span></span>';$('pal').append(e)}e.setAttribute('aria-label',label+' '+value+' kopieren');e.querySelector('.swatch-color').style.background=value;e.querySelector('.swatch-role').textContent=label;e.querySelector('strong').textContent=value;e.querySelector('.swatch-rgb').textContent='RGB '+rgb(value).join(' / ');e.querySelector('.swatch-cmyk').textContent='CMYK '+cmyk(value);e.onclick=()=>copy(value,$('copied'))})}
function type(){const b=Number($('ts').value),r=Number($('ratio').value);if(!Number.isFinite(b)||b<8||b>32){$('css-status').textContent='Bitte eine Basis zwischen 8 und 32 px eingeben. Die Vorschau zeigt den letzten gültigen Wert.';$('copy-css').disabled=true;return}$('css-status').textContent='';$('scale').replaceChildren();$('copy-css').disabled=false;const values=[['h1',4],['h2',3],['h3',2],['h4',1],['p',0],['small',-1]].map(([t,e])=>[t,b*r**e]);values.forEach(([tag,px])=>{const row=document.createElement('div'),label=document.createElement('small'),sample=document.createElement('span');label.textContent=tag.toUpperCase()+' · '+px.toFixed(1)+' px';sample.style.fontSize=px+'px';sample.textContent='Gestaltung';row.append(label,sample);$('scale').append(row)});$('css').textContent=values.map(([tag,px])=>tag+' { font-size: '+(px/16).toFixed(3)+'rem; }').join('\n')}
syncColor('fg',contrast);syncColor('bg',contrast);syncColor('base',palette);$('palette-harmony').onchange=$('palette-mood').onchange=palette;['pw','ph','ppi','mw','mh'].forEach(i=>$(i).oninput=print);$('ts').oninput=$('ratio').onchange=type;$('copy-css').onclick=()=>copy($('css').textContent,$('css-status'));contrast();print();palette();type();
})();
/* Einheitliche deutsche Dateiauswahl statt „Choose File / No file chosen“.
   Das native Feld bleibt erhalten (Tastatur, Screenreader, bestehende Funktionen). */
(()=>{const fileInputs=[...document.querySelectorAll('.design-tools-page input[type=file]:not([hidden])')];
const label=input=>input.multiple?'Dateien auswählen':'Datei auswählen';
const empty=input=>input.multiple?'Keine Dateien ausgewählt':'Keine Datei ausgewählt';
fileInputs.forEach(input=>{if(input.closest('.rd-file'))return;
  const wrap=document.createElement('span');wrap.className='rd-file';
  const btn=document.createElement('label');btn.className='rd-file-button';btn.htmlFor=input.id;btn.setAttribute('aria-hidden','true');btn.textContent=label(input);
  const name=document.createElement('span');name.className='rd-file-name';name.setAttribute('aria-live','polite');name.textContent=empty(input);
  input.classList.add('rd-file-input');input.parentNode.insertBefore(wrap,input);wrap.append(input,btn,name);
  const update=()=>{const n=input.files?input.files.length:0;name.textContent=n===0?empty(input):n===1?input.files[0].name:`${n} Dateien ausgewählt`};
  input.addEventListener('change',update);input._rdFileReset=()=>{name.textContent=empty(input)};});
const reset=(btnId,inputId)=>{const b=document.getElementById(btnId),i=document.getElementById(inputId);if(b&&i)b.addEventListener('click',()=>i._rdFileReset&&i._rdFileReset())};
reset('nt-cert-remove-logo','nt-cert-logo');reset('pdf-back','pdf-files');
document.querySelectorAll('[data-pdf-mode]').forEach(b=>b.addEventListener('click',()=>{const i=document.getElementById('pdf-files');i&&i._rdFileReset&&i._rdFileReset()}));})();



  const rdHeaderScript = document.createElement('script');
  rdHeaderScript.src = "/assets/js/rd-header.js?v=1";
  document.head.append(rdHeaderScript);
