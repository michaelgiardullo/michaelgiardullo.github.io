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

    // The rows sweep over two ridges. Fade all four edges into the background.
    for (let row = 1; row < 46; row++) {
      const v = row / 46;
      for (let col = 1; col < 86; col++) {
        const u = col / 86;
        const x = u * width;
        const crest = Math.sin(u * 6.4 + v * 2.8 - 1.25);
        const y = height * (.29 + .42 * v + .17 * crest
          + .08 * Math.cos(11 * u - 4 * v));
        const fade = Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
        const light = .5 + .5 * Math.cos(6.4 * u + 2.8 * v - 1.25);
        ctx.globalAlpha = fade * (.26 + .66 * light) * Math.min(1, u * 3);
        ctx.beginPath();
        ctx.arc(x, y, .55 + .65 * v, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  new ResizeObserver(draw).observe(canvas);
})();
