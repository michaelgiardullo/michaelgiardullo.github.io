// Keep the English markup usable even when scripting or storage is blocked.
(() => {
  const button = document.querySelector('.language');
  if (!button) return;

  const preference = 'portfolio.language';
  const texts = Array.from(document.querySelectorAll('[data-ja]'),
    el => ({ el, en: el.textContent, ja: el.dataset.ja }));
  const labels = Array.from(document.querySelectorAll('[data-ja-label]'),
    el => ({ el, en: el.getAttribute('aria-label'), ja: el.dataset.jaLabel }));
  const metadata = Array.from(document.querySelectorAll('[data-ja-content]'),
    el => ({ el, en: el.content, ja: el.dataset.jaContent }));

  function language() {
    const query = new URL(location.href).searchParams.get('lang');
    if (query === 'ja' || query === 'en') return query;
    try {
      return localStorage.getItem(preference) === 'ja' ? 'ja' : 'en';
    } catch {
      return 'en';
    }
  }

  function render(lang) {
    document.documentElement.lang = lang;
    for (const item of texts) item.el.textContent = item[lang];
    for (const item of labels) item.el.setAttribute('aria-label', item[lang]);
    for (const item of metadata) item.el.content = item[lang];
    for (const link of document.querySelectorAll('a[data-local]')) {
      const dest = new URL(link.href);
      dest.searchParams.set('lang', lang);
      link.href = dest.href;
    }
    button.lang = lang === 'ja' ? 'en' : 'ja';
    button.textContent = lang === 'ja' ? 'English' : '日本語';
  }

  button.addEventListener('click', () => {
    const lang = button.lang;
    render(lang);
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(history.state, '', url);
    try {
      localStorage.setItem(preference, lang);
    } catch {
      // The URL still preserves the language on reload.
    }
  });

  render(language());
  button.hidden = false;
  window.addEventListener('popstate', () => {
    const lang = language();
    if (lang !== document.documentElement.lang) render(lang);
  });
})();

// Decorative, static point field. The portfolio works without JavaScript.
(() => {
  const canvas = document.querySelector('.intro canvas');
  if (!canvas || !('ResizeObserver' in window)) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function draw() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#fff';

    // Keep the two ridges visible on either side of the portrait.
    const radius = Math.min(1, width / 420);
    for (let row = 1; row < 46; row++) {
      const v = row / 46;
      for (let col = 1; col < 86; col++) {
        const u = col / 86;
        const x = u * width;
        const crest = Math.sin(u * 6.4 + v * 2.8 - 1.25);
        const y = height * (.29 + .42 * v + .17 * crest
          + .08 * Math.cos(11 * u - 4 * v));
        const fade = Math.sin(Math.PI * v) * Math.min(1, u * 4, (1 - u) * 4);
        const light = .5 + .5 * Math.cos(6.4 * u + 2.8 * v - 1.25);
        ctx.globalAlpha = fade * (.32 + .58 * light);
        ctx.beginPath();
        ctx.arc(x, y, radius * (.55 + .65 * v), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  new ResizeObserver(draw).observe(canvas);
})();
