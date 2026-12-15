// Connect the actual boxes so arrows follow translations, wrapping and browser zoom.
(() => {
  const chart = document.querySelector('.system');
  const group = chart.querySelector('.wires g');
  const boxes = [...chart.querySelectorAll('.part')];
  function draw() {
    const bounds = chart.getBoundingClientRect();
    const rects = {};
    for (const part of boxes) {
      const r = part.getBoundingClientRect();
      const x = r.left - bounds.left, y = r.top - bounds.top;
      rects[part.id.slice(-1)] = {
        x, y, right:x+r.width, bottom:y+r.height, cx:x+r.width/2, cy:y+r.height/2
      };
    }
    const mobile = getComputedStyle(chart.querySelector('.layer')).display === 'flex';
    const paths = chart.dataset.edges.split(' ').map(edge => {
      const [from,to,both] = edge, a = rects[from], b = rects[to];
      let d;
      if (mobile && b.y-a.bottom>80) {
        // Skip unrelated boxes via the outer gutter.
        const left = edge==='de';
        const x = left ? 8 : bounds.width-8;
        d = 'M'+(left?a.x:a.right)+' '+a.cy+' H'+x+' V'+b.cy+' H'+(left?b.x:b.right);
      } else if (Math.abs(a.cy-b.cy)<1) {
        d = a.cx<b.cx ? 'M'+a.right+' '+a.cy+' H'+b.x : 'M'+a.x+' '+a.cy+' H'+b.right;
      } else if (Math.abs(a.cx-b.cx)<1) {
        const x = mobile && b.y-a.bottom>50 ? a.x + .86*(a.right-a.x) : a.cx;
        d = 'M'+x+' '+a.bottom+' V'+b.y;
      } else {
        // The approved recruiting query branches into two independent searches.
        d = 'M'+a.cx+' '+a.bottom+' V'+((a.bottom+b.y)/2)+' H'+b.cx+' V'+b.y;
      }
      const path = document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',d);
      path.setAttribute('marker-end','url(#tip)');
      if (both) path.setAttribute('marker-start','url(#tip)');
      return path;
    });
    group.replaceChildren(...paths);
  }
  const observer = new ResizeObserver(draw);
  for (const box of [chart,...boxes]) observer.observe(box);
  window.addEventListener('beforeprint',draw);
  window.addEventListener('afterprint',draw);
  draw();
})();
