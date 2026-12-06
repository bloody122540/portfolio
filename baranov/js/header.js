(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const menu = $('.menu'),
    nav = $('#navigation'),
    small = matchMedia('(max-width:900px)');
  function toggle(open = false) {
    menu.hidden = !small.matches;
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Закрыть' : 'Меню';
    nav.classList.toggle('folded', small.matches && !open);
  }
  toggle();
  small.addEventListener('change', () => toggle());
  menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) toggle();
  });
  document.addEventListener('focusin', (e) => {
    if (!e.target.closest('.bar')) toggle();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      toggle();
      menu.focus();
    }
  });
  const caseLink = nav.querySelector('[data-section=cases]');
  function legacyCase() {
    if (!document.querySelector('.face') || !caseLink) return;
    const hash = location.hash;
    if (hash === '#cases' || hash.startsWith('#case-'))
      location.replace(caseLink.href + (hash === '#cases' ? '' : hash));
  }
  legacyCase();
  addEventListener('hashchange', legacyCase);
  const mast = $('.mast'),
    links = all('#navigation a').filter(
      (a) =>
        a.hash &&
        a.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '') &&
        !nav.querySelector('[aria-current=page]'),
    ),
    sections = links.map((a) => document.getElementById(a.hash.slice(1)));
  let scheduled = false,
    pending = -1,
    settle;
  function position() {
    scheduled = false;
    const y = window.scrollY;
    mast.classList.toggle('scrolled', y > 12);
    let index = -1;
    sections.forEach((s, i) => {
      if (s && s.getBoundingClientRect().top <= innerHeight * 0.34) index = i;
    });
    if (y > 0 && y + innerHeight >= document.documentElement.scrollHeight - 3)
      index = links.length - 1;
    if (pending >= 0) index = pending;
    links.forEach((a, i) => {
      if (i === index) {
        if (!a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'location');
      } else if (a.hasAttribute('aria-current')) a.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(position);
    }
  }
  function release() {
    pending = -1;
    clearTimeout(settle);
    schedule();
  }
  function afterScroll() {
    clearTimeout(settle);
    settle = setTimeout(release, 150);
  }
  nav.addEventListener('click', (e) => {
    const i = links.indexOf(e.target.closest('a'));
    if (i < 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    pending = i;
    schedule();
    afterScroll();
  });
  addEventListener(
    'scroll',
    () => {
      if (pending >= 0) afterScroll();
      schedule();
    },
    { passive: true },
  );
  addEventListener('wheel', release, { passive: true });
  addEventListener('touchstart', release, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('load', schedule);
  document.addEventListener('toggle', schedule, true);
  position();
})();
(() => {
  const mast = document.querySelector('.mast'),
    hero = document.querySelector('.face'),
    foot = document.querySelector('#contact');
  if (mast && hero) {
    let frame = 0;
    function draw() {
      frame = 0;
      const y = mast.querySelector('.bar').getBoundingClientRect().bottom;
      mast.classList.toggle(
        'over-paper',
        hero.getBoundingClientRect().bottom <= y && (!foot || foot.getBoundingClientRect().top > y),
      );
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    addEventListener('pageshow', queue);
    const size = new ResizeObserver(queue);
    for (const node of [mast, hero, document.body]) size.observe(node);
    draw();
  }
})();

// Clip the same moving highlight across each label to keep the text legible.
(() => {
  const nav = document.querySelector('#navigation[data-motion="chapters"]');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a')];
  const desktop = matchMedia('(min-width: 901px)');
  let hovered = null;

  for (const link of links) {
    const ink = document.createElement('span');
    ink.className = 'chapter-ink';
    ink.setAttribute('aria-hidden', 'true');
    ink.textContent = link.textContent.trim();
    link.append(ink);
    link.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') {
        hovered = link;
        paint();
      }
    });
  }

  function paint() {
    const active = nav.querySelector('a:focus-visible') || hovered || nav.querySelector('[aria-current]');
    nav.classList.toggle('has-ink', Boolean(active && desktop.matches));
    if (!active || !desktop.matches) return;
    const target = active.getBoundingClientRect();
    const boxes = links.map(link => link.getBoundingClientRect());
    links.forEach((link, i) => {
      link.style.setProperty('--cut-left', (target.left - boxes[i].left) + 'px');
      link.style.setProperty('--cut-right', (boxes[i].right - target.right) + 'px');
    });
  }

  function followSection() {
    hovered = null;
    paint();
  }
  nav.addEventListener('pointerleave', followSection);
  nav.addEventListener('focusin', paint);
  nav.addEventListener('focusout', () => requestAnimationFrame(paint));
  window.addEventListener('scroll', () => { if (hovered) followSection(); }, { passive: true });
  new MutationObserver(paint).observe(nav, {
    subtree: true, attributes: true, attributeFilter: ['aria-current']
  });
  const resize = new ResizeObserver(paint);
  links.forEach(link => resize.observe(link));
  desktop.addEventListener('change', followSection);
  paint();
})();
