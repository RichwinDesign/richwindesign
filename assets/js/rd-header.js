/* Shared navigation chrome. The page's original theme handler and navigation
   remain in charge; this component only normalizes layout and controls. */
(() => {
  const scriptURL = document.currentScript.src;
  const root = document.documentElement;
  const asset = path => new URL('../../' + path, scriptURL).href;
  const socials = [
    ['https://www.deviantart.com/richwindesign', 'deviantart', 'RichwinDesign auf DeviantArt'],
    ['https://www.instagram.com/richwindesign/', 'instagram', 'RichwinDesign auf Instagram'],
    ['https://www.linkedin.com/in/bianca-christine-richwin/', 'linkedin', 'LinkedIn-Profil von Bianca Christine Richwin'],
    ['https://de.pinterest.com/RichwinDesign/', 'pinterest', 'RichwinDesign auf Pinterest']
  ];
  function init() {
    if (root.classList.contains('embedded-stream')) return;
    const header = document.querySelector('header.site-header, header.rd-header');
    if (!header || header.classList.contains('rd-unified-header')) return;
    const inner = header.querySelector('.header-inner, .rd-header-inner');
    if (!inner) return;
    const nav = inner.querySelector('.main-nav, .rd-knowledge-nav');
    if (!nav) return;
    const theme = inner.querySelector('#theme, .portfolio-theme-toggle');
    let actions = inner.querySelector('.social-links');
    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'social-links';
      actions.setAttribute('aria-label', 'Social Media');
      socials.forEach(([href, icon, label]) => {
        const a = document.createElement('a');
        a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.setAttribute('aria-label', label + ' (öffnet in neuem Tab)');
        const img = document.createElement('img');
        img.src = asset('images/general/icons/icon_social_' + icon + '.webp');
        img.alt = ''; img.width = img.height = 20;
        a.append(img); actions.append(a);
      });
      inner.append(actions);
    }
    actions.classList.add('rd-header-actions');
    nav.classList.add('rd-header-nav');
    if (theme) {
      theme.classList.add('rd-theme-toggle');
      actions.prepend(theme);
      // The visible glyph is drawn from the existing sun/moon design in CSS;
      // keep the original button and its event handlers.
      const system = matchMedia('(prefers-color-scheme: light)');
      const sync = () => {
        const light = document.body.dataset.theme === 'light' ||
          root.dataset.theme === 'light' || root.classList.contains('light') ||
          (header.classList.contains('rd-stream-header') && !root.dataset.theme && system.matches);
        header.dataset.mode = light ? 'light' : 'dark';
        theme.setAttribute('aria-label', light ? 'Dark Mode einschalten' : 'Light Mode einschalten');
        theme.setAttribute('title', light ? 'Dark Mode' : 'Light Mode');
        theme.setAttribute('aria-pressed', String(light));
      };
      new MutationObserver(sync).observe(root, {attributes:true, attributeFilter:['class','data-theme']});
      new MutationObserver(sync).observe(document.body, {attributes:true, attributeFilter:['data-theme']});
      system.addEventListener?.('change', sync);
      sync();
      // A cached history entry or another tab may still show the previous theme.
      const syncPreference = () => {
        try {
          const wanted = localStorage.getItem('rwd-theme');
          if ((wanted === 'light' || wanted === 'dark') && header.dataset.mode !== wanted) theme.click();
        } catch (_) {}
      };
      window.addEventListener('pageshow', event => { if (event.persisted) syncPreference(); });
      window.addEventListener('storage', event => { if (event.key === 'rwd-theme') syncPreference(); });
    }
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = asset('assets/css/rd-unified-header.css?v=1');
    document.head.append(css);
    header.classList.add('rd-unified-header');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
