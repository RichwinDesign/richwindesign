/* RichwinDesign – GA4, ausdrückliche Einwilligung (Basic Consent Mode) */
(() => {
  'use strict';
  if (window.__rwdAnalyticsInitialized) return;
  window.__rwdAnalyticsInitialized = true;
  const id = 'G-0K2JZRPJ2B';
  const key = 'rwd-analytics-consent-v1';
  const maxAge = 180 * 86400000;
  const root = new URL('./', document.currentScript.src);
  let started = false, decision = null;
  window['ga-disable-' + id] = true;
  function read() {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v && ['yes','no'].includes(v.choice) && Date.now() >= v.time && Date.now() - v.time < maxAge ? v.choice : null;
    } catch { return null; }
  }
  function save(choice) {
    decision = choice;
    try { localStorage.setItem(key, JSON.stringify({choice, time: Date.now()})); } catch {}
  }
  function clearCookies() {
    const names = document.cookie.split(';').map(c => c.trim().split('=')[0]).filter(n => /^(_ga($|_)|_gid$|_gat($|_)|_gac_)/.test(n));
    const parts = location.hostname.split('.');
    const domains = ['', ...parts.map((_, i) => parts.slice(i).join('.'))];
    const paths = ['/', ...location.pathname.split('/').filter(Boolean).map((_, i, a) => '/' + a.slice(0,i+1).join('/'))];
    for (const n of names) for (const d of domains) for (const p of paths) {
      document.cookie = `${n}=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${p}${d ? '; domain='+d : ''}`;
    }
  }
  function start() {
    if (started || decision !== 'yes') return;
    started = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js', new Date());
    window.gtag('config', id, {allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:15552000,cookie_update:false,page_location:location.origin+location.pathname,page_referrer:document.referrer ? document.referrer.split(/[?#]/)[0] : ''});
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    tag.id = 'rwd-ga4-tag';
    document.head.append(tag);
  }
  function stop() {
    window['ga-disable-' + id] = true;
    clearCookies();
    if (started) {
      document.getElementById('rwd-ga4-tag')?.remove();
      location.reload();
    }
  }
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = new URL('analytics.css',root).href;
  document.head.append(css);
  function init() {
    decision = read();
    const panel = document.createElement('section');
    panel.id = 'rwd-consent-panel'; panel.hidden = true;
    panel.setAttribute('role','region'); panel.setAttribute('aria-labelledby','rwd-consent-title');
    panel.innerHTML = `<h2 id="rwd-consent-title">Datenschutz & Cookies</h2><p>Mit deiner Zustimmung verwende ich Google Analytics 4, um die Nutzung dieser Website statistisch auszuwerten. Dabei können Daten an Google in den USA übermittelt werden.</p><p>Die Analyse ist freiwillig. Du kannst deine Entscheidung jederzeit ändern.</p><a class="rwd-consent-link">Datenschutzerklärung</a><div class="rwd-consent-actions"><button type="button" data-choice="no">Ablehnen</button><button type="button" data-choice="yes">Akzeptieren</button></div>`;
    panel.querySelector('a').href = new URL('kontakt/datenschutz.html',root).href;
    const settings = document.createElement('button');
    settings.type = 'button'; settings.id = 'rwd-consent-settings'; settings.textContent = 'Cookie-Einstellungen';
    settings.setAttribute('aria-controls',panel.id);
    function show(open) {panel.hidden = !open; settings.setAttribute('aria-expanded',String(open)); if(open) panel.querySelector('button').focus({preventScroll:true});}
    settings.addEventListener('click',()=>show(panel.hidden));
    panel.addEventListener('keydown',e=>{if(e.key==='Escape' && decision){show(false);settings.focus();}});
    panel.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{
      save(button.dataset.choice); show(false); settings.focus();
      if(decision==='yes') start(); else stop();
    }));
    document.body.append(settings,panel);
    show(!decision);
    if(decision==='yes') start(); else clearCookies();
    window.addEventListener('storage',e=>{if(e.key!==key && e.key!==null)return; decision=read();show(!decision);if(decision==='yes')start();else stop();});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
