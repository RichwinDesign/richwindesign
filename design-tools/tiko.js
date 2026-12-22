(() => {
  'use strict';
  const root = document.getElementById('tiko-assistant');
  if (!root) return;
  const cat = root.querySelector('.cat'), catButton = root.querySelector('.cat-button');
  const bubble = root.querySelector('.tiko-bubble'), message = root.querySelector('.tiko-message');
  const fx = root.querySelector('.fx'), toggle = document.getElementById('tiko-toggle');
  const restore = document.getElementById('tiko-restore');
  const navigation = document.querySelector('.tool-navigation');
  const toolButtons = [...navigation.querySelectorAll('[data-tool]')];
  const mobile = matchMedia('(max-width: 600px)');
  const storageKey = 'rwd-tiko-hidden';
  const tips = {
    stream: 'Teste Bild und Ton vor dem Stream. Die Stream-Check-Daten bleiben in deinem Browser.',
    'overlay-maker': 'Lass für wichtige Stream-Elemente etwas Abstand zum Bildrand. Prüfe das Overlay in der tatsächlichen Auflösung.',
    designer: 'Achte auch auf die Helligkeit der Farbfelder, nicht nur auf den Farbton.',
    'color-image': 'Der Modus „Vielfältige Töne“ berücksichtigt auch kleine farbige Details.',
    palette: 'Beginne mit einer Grundfarbe und prüfe danach, ob Text und Hintergrund genug Kontrast haben.',
    contrast: 'Für normalen Text empfiehlt WCAG AA einen Kontrast von mindestens 4,5:1.',
    type: 'Teste deine Schriftgrößen mit der tatsächlich verwendeten Schrift. Die Lesbarkeit kann je nach Schrift variieren.',
    print: 'Für viele Druckprodukte sind 300 ppi ein guter Richtwert; maßgeblich sind die Vorgaben deiner Druckerei.',
    'print-template': 'Halte wichtige Texte im Sicherheitsabstand. Hintergründe sollten bis in den Beschnitt reichen.',
    certificate: 'Die Vorschau zeigt dir das Zertifikat im A4-Querformat. Prüfe Titel und Künstlername vor dem Export.',
    pdf: 'Kontrolliere die Seitenreihenfolge und die Vorschau vor dem Export.',
    'favicon-maker': 'Ein einfaches, kontrastreiches Motiv bleibt auch bei kleinen Favicon-Größen erkennbar.',
    'qr-code': 'Lass rund um den QR-Code vier freie Module und teste ihn vor dem Druck mit einem Smartphone.'
  };
  const labels = {neutral:'wartet entspannt',tip:'gibt einen Tipp',success:'freut sich',confused:'schaut verwirrt',sleep:'schläft'};
  const colors = ['#27b6a2','#f4be55','#68b9dd','#eb8dac','#7dc98c','#927cd6'];
  const seen = new Set();
  let active = null, state = 'neutral', idleTimer, returnTimer, errorTimer, resumeBubble = false;
  let hidden = false;
  try { hidden = localStorage.getItem(storageKey) === '1'; } catch {}
  function activeTool() { return toolButtons.find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.tool || 'stream'; }
  function tip() { return tips[active] || 'Prüfe dein Ergebnis vor dem Download.'; }
  function setBubble(open) {
    bubble.hidden = !open;
    catButton.setAttribute('aria-expanded', String(open));
  }
  function piece(cls,props={},content='') {
    const p=document.createElement('span');p.className=cls;p.textContent=content;
    Object.entries(props).forEach(([k,v])=>p.style.setProperty('--'+k,v));fx.append(p);return p;
  }
  function addFx(state){fx.replaceChildren();if(state==='tip'){piece('idea-emblem');piece('idea-glow');[[-26,-17],[19,-27],[31,8]].forEach(([x,y],i)=>piece('spark',{dx:x+'px',dy:y+'px',delay:(i*.13)+'s'},'✦'))}if(state==='success'){for(let i=0;i<24;i++){const angle=Math.PI*2*i/24,spread=46+Math.random()*31;piece('confetti',{x:Math.cos(angle)*spread+'px',y:(Math.sin(angle)*spread-25)+'px',r:(Math.random()*540-270)+'deg',delay:(Math.random()*.2)+'s',duration:(1.25+Math.random()*.5)+'s',color:colors[i%colors.length]})}[[9,31,-22,-25,38],[6,37,-25,-7,14],[71,31,20,-25,-38],[74,37,24,-7,-14]].forEach(([l,t,x,y,a],i)=>piece('ray',{l:l+'%',t:t+'%',dx:x+'px',dy:y+'px',angle:a+'deg',delay:(.2+(i%2)*.08)+'s'}))}if(state==='confused'){[[70,15,27,0,-12],[84,6,20,.25,12],[88,28,16,.48,10]].forEach(([x,y,size,delay,angle])=>piece('question',{left:x+'%',top:y+'%',size:size+'px',delay:delay+'s',angle:angle+'deg'},'?'))}if(state==='sleep'){for(let i=0;i<3;i++)piece('sleep-z',{delay:(i*.9)+'s'},'z')}}
  function pose(next, text) {
    clearTimeout(returnTimer);
    state = next;
    cat.className='cat';void cat.offsetWidth;cat.classList.add(next);
    cat.setAttribute('aria-label','Tiko – '+labels[next]);
    addFx(next);
    if(text !== undefined) message.textContent=text;
    // Keep repeated movement out of the way while the user is working.
    if(next==='tip'||next==='success'||next==='confused') {
      returnTimer=setTimeout(()=>pose('neutral',tip()),next==='tip'?3500:next==='success'?2600:4500);
    }
  }
  function scheduleIdle() {
    clearTimeout(idleTimer);
    if(hidden || document.hidden) return;
    idleTimer=setTimeout(()=>{
      if(hidden || document.hidden) return;
      resumeBubble=!bubble.hidden;
      setBubble(false);pose('sleep');
    },90000);
  }
  function activity() {
    if(hidden) return;
    if(state==='sleep'){pose('neutral',tip());if(resumeBubble&&!mobile.matches)setBubble(true);resumeBubble=false;}
    // An event timer is kept, not a cursor follower.
    scheduleIdle();
  }
  function switchTool() {
    const current=activeTool();
    if(current===active) return;
    clearTimeout(errorTimer);
    active=current;
    const fresh=!seen.has(current);seen.add(current);
    if(hidden)return;
    pose(fresh&&!mobile.matches?'tip':'neutral',tip());
    setBubble(fresh&&!mobile.matches);
    scheduleIdle();
  }
  function setHidden(value, persist=true) {
    hidden=value;
    root.hidden=value;
    if(restore)restore.hidden=!value;
    toggle.textContent=value?'Tiko einblenden':'Tiko ausblenden';
    toggle.setAttribute('aria-pressed',String(!value));
    if(persist)try{localStorage.setItem(storageKey,value?'1':'0')}catch{}
    if(value){clearTimeout(idleTimer);clearTimeout(returnTimer);clearTimeout(errorTimer);fx.replaceChildren();setBubble(false)}
    else{pose('neutral',tip());setBubble(!mobile.matches);scheduleIdle()}
  }
  catButton.addEventListener('click',()=>{
    const wasOpen=!bubble.hidden;
    activity();
    if(wasOpen){setBubble(false);pose('neutral',tip())}
    else{setBubble(true);pose('tip',tip())}
  });
  root.querySelector('.tiko-close').addEventListener('click',()=>{setBubble(false);pose('neutral',tip())});
  root.querySelector('.tiko-hide').addEventListener('click',()=>{setHidden(true);(restore||toggle).focus({preventScroll:true})});
  if(restore)restore.addEventListener('click',()=>{setHidden(false);catButton.focus({preventScroll:true})});
  toggle.addEventListener('click',()=>setHidden(!hidden));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!bubble.hidden){setBubble(false);pose('neutral',tip())}});
  for(const name of ['pointerdown','keydown','input','scroll']) document.addEventListener(name,activity,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(idleTimer);clearTimeout(returnTimer);clearTimeout(errorTimer);if(!hidden){pose('neutral',tip());setBubble(false)}}else if(!hidden){pose('neutral',tip());scheduleIdle()}});
  const navObserver=new MutationObserver(switchTool);
  navObserver.observe(navigation,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  // Observe only the page's explicit status messages. Do not inspect user file contents.
  const statusIds=['contrast-error','copied','css-status','pdf-status','nt-cert-status','nt-qr-status','mt-fav-status','mt-color-status','mt-print-status','mt-overlay-status'];
  const oldStatus=new WeakMap();
  const successPattern=/(?:\bkopiert\b|\bexportiert\b|\bPDF erstellt\b|\bDatei erstellt\b|\bgespeichert\b)/i;
  const errorPattern=/(?:fehlgeschlagen|nicht (?:möglich|geladen|erstellt|gespeichert|geöffnet|verarbeitet)|ungültig|bitte (?:gültige|einen sechsstelligen|eine Basis|Werktitel)|maximal \d+ (?:MB|Megapixel)|zu groß)/i;
  let lastFeedback=0,lastFeedbackKind='';
  function feedback(kind,text) {
    if(hidden||document.hidden)return;
    if(lastFeedbackKind===kind&&Date.now()-lastFeedback<1200)return;
    lastFeedback=Date.now();lastFeedbackKind=kind;
    clearTimeout(errorTimer);
    pose(kind,text);
    scheduleIdle();
  }
  for(const id of statusIds){
    const node=document.getElementById(id);if(!node)continue;
    oldStatus.set(node,node.textContent.trim());
    new MutationObserver(()=>{
      const text=node.textContent.trim();
      if(oldStatus.get(node)===text)return;
      oldStatus.set(node,text);
      if(hidden||node.closest('.tool-panel')?.id!==active)return;
      if(errorPattern.test(text)){
        clearTimeout(errorTimer);
        const tool=active;
        errorTimer=setTimeout(()=>{if(active===tool&&node.textContent.trim()===text)feedback('confused','Schau auf die Fehlermeldung im Werkzeug.');},650);
      }else if(successPattern.test(text)){feedback('success','Schnurr! Das hat geklappt.')}
      else clearTimeout(errorTimer);
    }).observe(node,{childList:true,subtree:true,characterData:true});
  }
  // Existing exports create download links. React to the start, not an unverified claim that the file was saved.
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[download]');
    if(a&&a.closest('.tool-panel')?.id===active&&a.getAttribute('href'))feedback('success','Schnurr! Dein Download wurde gestartet.');
  });
  // Small screens start with the bubble closed; users can open it themselves.
  mobile.addEventListener?.('change',()=>{if(mobile.matches)setBubble(false)});
  root.hidden=hidden;switchTool();
  if(hidden)setHidden(true,false);else scheduleIdle();
})();
