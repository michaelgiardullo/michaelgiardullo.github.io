async matrices => {
  const svgNS = 'http://www.w3.org/2000/svg';
  for (const code of document.querySelectorAll('.code')) {
    const rows = matrices[code.href];
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + rows.length + ' ' + rows.length);
    const path = document.createElementNS(svgNS, 'path');
    // One vector path per code, including a four-module white quiet zone.
    let d = '';
    rows.forEach((row,y) => {
      for (let x=0; x<row.length; x++) {
        if (!row[x]) continue;
        const start=x;
        while (row[x+1]) x++;
        d += 'M'+start+' '+y+'h'+(x-start+1)+'v1H'+start+'z';
      }
    });
    path.setAttribute('d', d);
    svg.append(path);
    code.prepend(svg);
  }
  await document.fonts.ready;
  // Find the largest readable type for each sheet in quarter-point increments.
  // Measure the bottom content edge so printer margins never count as spare room.
  for (const page of document.querySelectorAll('.sheet')) {
    const bottom = page.getBoundingClientRect().bottom - parseFloat(getComputedStyle(page).paddingBottom);
    const elements = [page, ...page.querySelectorAll('article, .copy, .code, .profile, dl, dd, h1, .role, .codes')];
    const fits = () => page.lastElementChild.getBoundingClientRect().bottom <= bottom + .1
      && elements.every(e => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1);
    const set = (key, pt) => page.style.setProperty('--' + key, pt + 'pt');
    const secondary = page.querySelector('.bio') ? 'bio' : 'skills';
    const max = secondary === 'bio' ? 16 : 15;
    let pt = max;
    for (; pt >= 9; pt -= .25) {
      set('body', pt);
      set(secondary, secondary === 'bio' ? pt : pt - .5);
      if (fits()) break;
    }
    if (pt < 9) throw Error('Content exceeds the A4 print area on ' + page.className);
    // A line break in one section may leave room for larger type in another.
    for (const key of [secondary, 'body']) {
      const start = parseFloat(page.style.getPropertyValue('--' + key));
      for (let size = start + .25; size <= max; size += .25) {
        set(key, size);
        if (!fits()) {
          set(key, size - .25);
          break;
        }
      }
    }
  }
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const points = selector => (parseFloat(getComputedStyle(document.querySelector(selector)).fontSize) * .75).toFixed(2);
  return {
    intro: points('.bio'), projects1: points('.page1 article p'),
    projects2: points('.page2 article p'), skills: points('dd'), qrLabels: points('.code')
  };
}
