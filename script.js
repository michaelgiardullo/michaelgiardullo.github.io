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

  const theme = document.querySelector('.theme');
  function renderTheme(lang) {
    const light = document.documentElement.dataset.theme === 'light';
    const pdf = document.querySelector('.pdf-download');
    if (pdf) pdf.href = `Michael-Giardullo-${lang.toUpperCase()}${light ? '-Light' : ''}.pdf`;
    if (!theme) return;
    theme.title = lang === 'ja'
      ? (light ? 'ダークモードに切り替え' : 'ライトモードに切り替え')
      : (light ? 'Switch to dark mode' : 'Switch to light mode');
    theme.setAttribute('aria-label', theme.title);
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
    theme.hidden = false;
  }

  theme?.addEventListener('click', () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    renderTheme(root.lang);
    try {
      localStorage.setItem('portfolio.theme', root.dataset.theme);
    } catch { /* Keep the choice for this page even when storage is blocked. */ }
  });

  function render(lang) {
    renderTheme(lang);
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

    // Coordinates in the silhouette are relative to the center of the wave.
    const size = Math.min(width / 500, height / 335);
    ctx.translate(width / 2, height / 2);
    ctx.scale(size, size);
    const span = width / size;
    const dot = (x, y, r, opacity) => {
      ctx.globalAlpha = Math.min(1, opacity);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    // The original dotted wave passes behind the head.
    for (let row = 1; row < 46; row++) {
      const v = row / 46;
      for (let col = 1; col < 94; col++) {
        const u = col / 94;
        const x = (u - .5) * span;
        const phase = u * 6.4 + v * 2.8 - 1.25;
        const y = 330 * (.42 * v - .21 + .17 * Math.sin(phase)
          + .08 * Math.cos(11 * u - 4 * v));
        const fade = Math.sin(Math.PI * v) * Math.min(1, u * 4, (1 - u) * 4);
        dot(x, y, .55 + .65 * v, fade * (.61 + .29 * Math.cos(phase)));
      }
    }

    const profile = new Path2D(`M-82 -13
      Q-86 -36 -89 -61 Q-101 -82 -90 -95
      Q-92 -111 -72 -108 C-84 -127 -56 -136 -47 -127
      Q-40 -148 -18 -133 C-8 -146 7 -155 22 -146 Q7 -146 5 -136 Q29 -151 43 -132
      Q71 -145 76 -118 Q84 -118 90 -125 Q88 -115 85 -110
      Q103 -86 91 -60 L84 -16
      Q107 -29 96 8 L89 34 Q86 46 78 44
      C73 77 65 92 39 118 Q21 142 0 142
      Q-23 142 -39 119 C-66 91 -74 74 -77 49
      Q-89 52 -93 35 L-101 6 Q-106 -22 -82 -13 Z`);
    ctx.fillStyle = '#101010';
    ctx.globalAlpha = .90;
    ctx.fill(profile);
    ctx.fillStyle = '#fff';
    ctx.save();
    ctx.clip(profile);
    const bump = (x, y) => Math.exp(-x * x - y * y);
    for (let row = -45; row <= 45; row++) {
      const v = row * 4.55;
      for (let col = -25; col <= 25; col++) {
        const x = col * 4.45 + 4 * Math.sin(col / 6 + v / 28);
        const hair = 1 / (1 + Math.exp((v + 68 + x * .19) / 6));
        const curl = Math.sin(x / 16 + v / 25);
        const y = v + 11 * hair * curl + 5 * Math.sin(x / 33 - v / 32)
          + 15 * Math.cos(x / 32) - 14 * bump(x / 18, (v - 19) / 29)
          + 8 * bump((Math.abs(x) - 35) / 19, v / 32)
          + 8 * bump(x / 32, (v - 64) / 40);
        const light = .17 + .44 * bump((x + 16) / 62, (y + 39) / 24)
          + .85 * bump(x / 14, (y - 26) / 26)
          + .6 * bump((Math.abs(x) - 53) / 24, (y - 24) / 24)
          + .44 * bump(x / 40, (y - 97) / 18)
          + .46 * bump((Math.abs(x) - 34) / 28, (y + 12) / 8)
          + .34 * bump(x / 30, (y - 64) / 8)
          + .36 * hair * (1 + Math.cos(v / 10 + curl));
        const ripple = .55 + .45 * Math.sin(y / 16 - x / 38 + curl);
        dot(x, y, .96 + .5 * light, light * (.85 + .33 * ripple - .002 * x));
      }
    }
    ctx.restore();
    const edge = ctx.createLinearGradient(-95, 0, 95, 0);
    edge.addColorStop(0, '#fff');
    edge.addColorStop(.65, '#ffffff99');
    edge.addColorStop(1, '#ffffff65');
    ctx.strokeStyle = edge;
    ctx.globalAlpha = .87;
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.45;
    ctx.setLineDash([.01, 4.5]);
    ctx.stroke(profile);
  }

  new ResizeObserver(draw).observe(canvas);
})();
