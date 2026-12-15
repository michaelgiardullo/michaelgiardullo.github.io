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
  // Accommodate longer edits without letting a card split or clipping the footer.
  for (const page of document.querySelectorAll('.sheet')) {
    let fits = false;
    for (let step=0;step<=10;step++) {
      page.style.setProperty('--fit', 1-step*.02);
      fits = [page,...page.querySelectorAll('article, .copy, .code, .profile, dl, dd, h1, .role, .codes')].every(
        e=>e.scrollHeight<=e.clientHeight+1 && e.scrollWidth<=e.clientWidth+1);
      if (fits) break;
    }
    if (!fits) throw Error('Content exceeds two A4 sheets. Review the print layout before publishing.');
  }
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
}
