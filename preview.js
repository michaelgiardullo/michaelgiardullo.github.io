// Keep direct image links for print, desktop and browsers without dialog support.
(() => {
  if (!window.HTMLDialogElement?.prototype.showModal) return;
  for (const link of document.querySelectorAll('a[href^="assets/previews/"]')) {
    link.addEventListener('click', event => {
      if (!matchMedia('(max-width: 65rem), (pointer: coarse)').matches ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const ja = document.documentElement.lang === 'ja';
      const title = link.closest('article')?.querySelector('h3') || document.querySelector('h1');
      const dialog = document.createElement('dialog');
      dialog.className = 'preview';
      dialog.setAttribute('aria-label', title.textContent);
      dialog.innerHTML = '<div class="preview-tools"><button type="button"></button><button type="button"></button></div>' +
        '<div class="preview-pan"><img></div>';
      const [zoom, close] = dialog.querySelectorAll('button');
      const pan = dialog.querySelector('.preview-pan');
      const image = dialog.querySelector('img');
      image.alt = title.textContent + (ja ? 'の画面' : ' interface');
      image.src = link.href;
      image.onerror = () => { dialog.close(); location.assign(link.href); };
      const enlarge = ja ? '拡大' : 'Zoom in';
      zoom.textContent = enlarge;
      close.textContent = ja ? '閉じる' : 'Close';
      close.onclick = () => dialog.close();
      function toggle(event) {
        const r = image.getBoundingClientRect();
        const x = event.target === image ? (event.clientX - r.left) / r.width : .5;
        const y = event.target === image ? (event.clientY - r.top) / r.height : .5;
        const full = pan.classList.toggle('full');
        zoom.textContent = full ? (ja ? '全体表示' : 'Fit to screen') : enlarge;
        pan.scrollLeft = x * image.clientWidth - pan.clientWidth / 2;
        pan.scrollTop = y * image.clientHeight - pan.clientHeight / 2;
      }
      zoom.onclick = image.onclick = toggle;
      dialog.onclose = () => dialog.remove();
      document.body.append(dialog);
      dialog.showModal();
    });
  }
})();
