async () => {
  const get = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const lang = document.documentElement.lang;
  const ja = lang === 'ja';
  const t = (en, jp) => ja ? jp : en;
  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const anchor = (label, href, cls) => {
    const a = node('a', cls, label);
    a.href = href;
    return a;
  };
  const qr = (label, url) => {
    const a = anchor('', url, 'code');
    a.append(node('span', '', label));
    return a;
  };
  const source = all('a').map(a => a.href);
  const home = location.href;
  const other = new URL(home);
  other.searchParams.set('lang', get('.language').lang);
  const contact = get('.actions .primary').href;
  const github = get('.actions a[href*="github.com/"]').href;
  const pdf = get('.pdf-download').href;
  const name = get('h1').textContent.replace(/\.$/, '');
  const brand = get('.brand').textContent;
  const projects = get('#projects h2');
  const skills = get('#skills');
  const intro = get('.intro');
  const cards = all('article');
  const nav = node('nav','codes');
  nav.append(qr(t('Website','ウェブサイト'), home));
  for (const a of all('nav a:not(.brand)')) {
    nav.append(qr(a.textContent.replace('↗','').trim(), a.href));
  }
  nav.append(qr('GitHub', github), qr(get('.language').textContent, other.href));
  intro.querySelector('.actions').remove();

  function sheet(num) {
    const page = node('section','sheet page' + num);
    const header = node('header','mast');
    header.append(anchor(brand,home,'mark'),
      anchor(num === 1 ? location.hostname : name,home,'address'),
      node('span','counter',lang.toUpperCase() + '     /     0' + num + '   —   02'));
    page.append(header);
    return page;
  }
  const first = sheet(1), second = sheet(2);
  const heading = node('div','project-heading');
  heading.append(projects, node('span','hint',t('Scan a code to explore a project','QRコードから詳細をご覧いただけます')));
  first.append(intro, nav, heading);
  const sections = [first,second].map(page => {
    const stack = node('div','stack');
    page.append(stack);
    return stack;
  });

  // Keep each project's original description, tags and destinations together.
  for (const [idx, card] of cards.entries()) {
    const copy = node('div','copy');
    copy.append(card.querySelector('h3'),card.querySelector('p'),card.querySelector('ul'));
    const codes = node('div','codes');
    for (const a of card.querySelectorAll('a')) {
      const label = a.querySelector('span')?.textContent || a.textContent.trim();
      codes.append(qr(label, a.href));
    }
    card.replaceChildren(copy);
    if (codes.childElementCount) card.append(codes);
    sections[idx < Math.ceil(cards.length/2) ? 0 : 1].append(card);
  }

  const foot = node('footer','end');
  const identity = node('div','identity');
  identity.append(anchor(name,home,'signature'),anchor(location.hostname,home,'address'));
  const links = node('div','codes');
  links.append(qr(t('Website','ウェブサイト'),home),qr('GitHub',github),
    qr('LinkedIn',contact),qr(t('Save PDF','PDFを保存'),pdf));
  foot.append(identity,links);
  second.append(skills,foot);
  document.body.replaceChildren(first,second);
  const urls = all('.code').map(a=>a.href);
  const covered = url => urls.includes(url) || [home+'#top',home+'#main'].includes(url);
  if (!source.every(covered)) throw Error('Missing QR destination: ' + source.filter(u=>!covered));
  // Detach in-page anchors from the print document so PDF readers open the live site.
  history.replaceState(null, "", "/print-" + lang + ".html");
  return urls;
}
