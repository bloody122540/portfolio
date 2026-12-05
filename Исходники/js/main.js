(() => {
  'use strict';
  const $ = (s, parent = document) => parent.querySelector(s);
  const all = (s, parent = document) => [...parent.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const animate = () => !!window.gsap && !reduce.matches;
  const replay = $('.replay');
  const root = document.documentElement;
  let intro;
  const vehicles = window.makeArrivalScene?.($('.lineup')) || [];

  // Each vehicle approaches its own stopping point. Shadow and reflection travel with it.
  function arrival(first = false) {
    intro?.kill();
    root.classList.remove('arriving');
    if (!animate()) return;
    const objects = '.vehicle,.hero-copy h1 span,.hero-copy p,.studio,.hero-controls';
    gsap.set(objects, { clearProps: 'transform,opacity,visibility,filter' });
    intro = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        vehicles.forEach(({ render }) => render(0));
        gsap.set(objects, { clearProps: 'transform,opacity,visibility,filter' });
      },
    });
    if (first) {
      intro
        .from('.hero-copy h1 span', { yPercent: 24, opacity: 0, duration: 0.76, stagger: 0.08 }, 0)
        .from('.hero-copy p', { y: 10, opacity: 0, duration: 0.65 }, 0.22)
        .from('.studio', { opacity: 0.65, duration: 1.15 }, 0);
    }
    const delay = first ? 0.09 : 0;
    for (const { car, spec, render } of vehicles) {
      const { approach, at, duration } = spec;
      const motion = { t: 0 };
      render(approach);
      gsap.set(car, { opacity: 0 });
      intro.to(car, { opacity: 1, duration: 0.16 }, delay + at).to(
        motion,
        {
          t: 1,
          duration,
          ease: 'none',
          onUpdate: () => {
            const t = motion.t,
              remaining = 1 - t;
            // Start far back, gain apparent speed with perspective, brake without reversing.
            const distance = remaining * remaining * (1 + 1.8 * t);
            const speed = (remaining * (0.2 + 5.4 * t)) / duration;
            render(approach * distance, approach * speed);
          },
        },
        delay + at,
      );
    }
    intro.from('.hero-controls', { opacity: 0, duration: 0.35 }, delay + 2.66);
  }
  replay.hidden = !animate() || !vehicles.length;
  replay.addEventListener('click', () => arrival());
  if (animate() && root.classList.contains('arriving')) {
    const decoded = all('.car-photo').map((img) => img.decode().catch(() => {}));
    Promise.race([
      Promise.all([...decoded, document.fonts.ready]),
      new Promise((resolve) => setTimeout(resolve, 850)),
    ]).then(() => arrival(true));
  } else root.classList.remove('arriving');
  reduce.addEventListener('change', () => {
    replay.hidden = !animate() || !vehicles.length;
    if (reduce.matches) {
      intro?.progress(1);
      window.gsap?.globalTimeline.getChildren().forEach((t) => t.progress(1));
    }
  });

  const steps = $('.steps');
  function enter(nodes, from, duration = 0.52, stagger = 0.065, delay = 0) {
    if (!animate()) return;
    gsap.fromTo(nodes, from, {
      opacity: 1,
      x: 0,
      y: 0,
      ...(from.clipPath ? { clipPath: 'inset(0% 0% 0% 0%)' } : {}),
      duration,
      stagger,
      delay,
      ease: 'power3.out',
      overwrite: true,
      clearProps: 'opacity,transform,clipPath',
    });
  }
  const reveal = (el, delay = 0) => {
    if (el === steps) el.classList.add('traced');
    if (!animate()) return;
    if (el.matches('.service-list')) {
      enter(all('.service', el), { x: 16, opacity: 0.1 }, 0.55, 0.09);
    } else if (el.matches('.offer')) {
      enter(el, { clipPath: 'inset(0% 0% 15% 0%)', opacity: 0.4 }, 0.64);
      enter($('.offer-action', el), { y: 10, opacity: 0 }, 0.36, 0, 0.16);
    } else if (el.matches('.fleet-card')) {
      enter(el, { y: 14, opacity: 0.18 }, 0.47, 0, delay);
      enter($('.fleet-caption h3', el), { y: 9, opacity: 0.1 }, 0.36, 0, delay + 0.09);
    } else if (el.matches('.about-copy')) {
      enter(all('h2,p,a', el), { y: 15, opacity: 0.12 }, 0.52, 0.055);
    } else if (el.matches('.highway')) {
      enter(el, { clipPath: 'inset(0% 0% 0% 16%)', opacity: 0.4 }, 0.8);
    } else if (el === steps) {
      enter(all('li', steps), { y: 12, opacity: 0.12 }, 0.5, 0.11);
    } else {
      enter(el, { y: 14, opacity: 0.22 });
    }
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        let cardIndex = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          observer.unobserve(el);
          reveal(el, el.matches('.fleet-card') ? Math.min(cardIndex++ * 0.065, 0.2) : 0);
        }
      },
      { threshold: 0.08 },
    );
    [...all('[data-reveal],.highway'), steps].forEach((el) => observer.observe(el));
  }
  const menu = $('.menu'),
    nav = $('#nav');
  const links = all('a', nav);
  const sections = links
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(item => item.section)
    .sort((a, b) => a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  const highlight = document.createElement('span');
  highlight.className = 'nav-highlight';
  highlight.setAttribute('aria-hidden', 'true');
  for (const link of links) {
    const label = document.createElement('span');
    label.textContent = link.textContent;
    highlight.append(label);
  }
  nav.append(highlight);
  let current = null, hovered = null;
  function positionHighlight(instant = false) {
    const target = hovered || $('a:focus-visible', nav) || current || links[0];
    if (!target || !nav.clientWidth) return;
    const x = target.offsetLeft, y = target.offsetTop;
    const right = nav.clientWidth - x - target.offsetWidth;
    const bottom = nav.clientHeight - y - target.offsetHeight;
    if (instant) highlight.style.transition = 'none';
    highlight.style.clipPath = `inset(${y}px ${right}px ${bottom}px ${x}px round 99px)`;
    if (instant) {
      void highlight.offsetWidth;
      highlight.style.removeProperty('transition');
    }
  }
  function trackSection() {
    const line = nav.closest('.bar').getBoundingClientRect().bottom + 48;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    let next = null;
    for (const { link, section } of sections) {
      if (atEnd || section.getBoundingClientRect().top <= line) next = link;
    }
    if (next === current) return;
    current?.removeAttribute('aria-current');
    current = next;
    current?.setAttribute('aria-current', 'location');
    positionHighlight();
  }
  for (const link of links) {
    link.addEventListener('pointerenter', () => { hovered = link; positionHighlight(); });
  }
  function clearPreview() {
    hovered = null;
    positionHighlight();
  }
  nav.addEventListener('pointerleave', clearPreview);
  nav.addEventListener('pointercancel', clearPreview);
  nav.addEventListener('focusin', clearPreview);
  nav.addEventListener('focusout', () => requestAnimationFrame(() => positionHighlight()));
  window.addEventListener('scroll', trackSection, { passive: true });
  function fitMenu() {
    trackSection();
    positionHighlight(true);
  }
  if (window.ResizeObserver) new ResizeObserver(fitMenu).observe(nav);
  window.addEventListener('resize', fitMenu);
  window.addEventListener('load', fitMenu);
  document.fonts?.ready.then(fitMenu);
  fitMenu();
  function setMenu(open) {
    const opening = open && !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    if (opening) {
      hovered = null;
      positionHighlight(true);
      enter([nav], { opacity: 0, y: -5 }, 0.22, 0);
    }
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', (e) => {
    if (!e.target.closest('.bar')) setMenu(false);
  });
  matchMedia('(max-width:780px)').addEventListener('change', () => setMenu(false));

  // В старых браузерах оставляем details открытым до конца сворачивания.
  // В остальных синхронизацией группы и высотой управляют HTML и CSS.
  if (!CSS.supports('selector(details::details-content) and (transition-behavior: allow-discrete)')) {
    const services = all('.service');
    const expanded = (item) => item.open && !item.classList.contains('closing');
    function setExpanded(item, show) {
      const body = $('.fold', item);
      window.gsap?.killTweensOf(body);
      const height = item.open ? body.getBoundingClientRect().height : 0;
      const opacity = item.open ? getComputedStyle(body).opacity : 0;
      item.open = true;
      item.classList.toggle('closing', !show);
      body.inert = !show;
      const finish = () => {
        item.open = show;
        item.classList.remove('closing');
        body.inert = false;
        body.style.removeProperty('height');
        body.style.removeProperty('opacity');
      };
      if (!animate()) return finish();
      body.style.height = 'auto';
      const target = show ? body.getBoundingClientRect().height : 0;
      gsap.fromTo(
        body,
        { height, opacity },
        {
          height: target,
          opacity: show ? 1 : 0,
          duration: 0.36,
          ease: 'power2.out',
          onComplete: finish,
        },
      );
    }
    for (const item of [...services, $('.requisites')]) {
      item.removeAttribute('name');
      $('summary', item).addEventListener('click', (event) => {
        event.preventDefault();
        const show = !expanded(item);
        if (show && services.includes(item)) {
          for (const other of services) if (expanded(other)) setExpanded(other, false);
        }
        setExpanded(item, show);
      });
    }
  }

  // Содержимое этапов берём из разметки. Черновики писем задаются ниже.
  const readSteps = (parent) =>
    all('li', parent).map((li) => [$('h3', li).textContent.trim(), $('p', li).textContent.trim()]);
  const modes = {
    cargo: {
      title: 'Грузоперевозка',
      action: 'Обсудить перевозку',
      draft:
        'Здравствуйте! Хочу обсудить перевозку.\n\nМаршрут: \nДата погрузки: \nГруз, вес и размеры: ',
      steps: readSteps(steps),
    },
    rent: {
      title: 'Аренда автомобиля',
      action: 'Уточнить условия аренды',
      draft:
        'Здравствуйте! Меня интересует аренда автомобиля.\n\nМодель: \nС какой даты и на какой срок: \nИнтересует ли выкуп: ',
      steps: readSteps($('#steps-rent').content),
    },
    job: {
      title: 'Работа водителем',
      action: 'Узнать об условиях работы',
      draft:
        'Здравствуйте! Подскажите, какие направления сейчас открыты для водителей и каковы условия работы?',
      steps: readSteps($('#steps-job').content),
    },
  };
  // One moving surface per group. A pointer preview never changes the content
  // or the selection announced to assistive technology.
  all('.modes').forEach((group) => {
    const options = all('button', group);
    const selected = () => $('[aria-pressed="true"]', group);
    const marker = document.createElement('span');
    marker.className = 'selection';
    marker.setAttribute('aria-hidden', 'true');
    group.prepend(marker);
    // Reveal the white lettering only where the teal capsule covers the label.
    const fleet = group.matches('.fleet-filters') && getComputedStyle(group).getPropertyValue('--fleet-active');
    if (fleet) {
      for (const button of options) {
        const label = document.createElement('span');
        label.textContent = button.textContent;
        marker.append(label);
      }
    }
    let preview = null;
    function move(target, instant = false) {
      if (!target) return;
      const box = target.getBoundingClientRect(),
        base = group.getBoundingClientRect();
      const rect = {
        x: box.left - base.left,
        y: box.top - base.top,
        width: box.width,
        height: box.height,
      };
      if (fleet) {
        const right = base.width - rect.x - rect.width;
        const bottom = base.height - rect.y - rect.height;
        if (instant) marker.style.transition = 'none';
        marker.style.clipPath = `inset(${rect.y}px ${right}px ${bottom}px ${rect.x}px round 99px)`;
        if (instant) {
          void marker.offsetWidth;
          marker.style.removeProperty('transition');
        }
        return;
      }
      if (!window.gsap) {
        Object.assign(marker.style, {
          left: rect.x + 'px',
          top: rect.y + 'px',
          width: rect.width + 'px',
          height: rect.height + 'px',
        });
      } else if (instant || !animate()) {
        gsap.killTweensOf(marker);
        gsap.set(marker, rect);
      } else {
        gsap.to(marker, { ...rect, duration: 0.39, ease: 'power2.inOut', overwrite: true });
      }
    }
    function refresh() {
      if (fleet) {
        const base = group.getBoundingClientRect();
        options.forEach((button, i) => {
          const box = button.getBoundingClientRect();
          Object.assign(marker.children[i].style, {
            left: box.left - base.left + 'px',
            top: box.top - base.top + 'px',
            width: box.width + 'px',
            height: box.height + 'px',
            font: getComputedStyle(button).font,
          });
        });
      }
      move(preview || selected(), true);
    }
    refresh();
    group.classList.add('sliding');
    for (const button of options) {
      button.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        preview = button;
        move(button);
      });
      button.addEventListener('click', () => {
        preview = null;
        move(button);
      });
      button.addEventListener('focus', () => {
        if (button.matches(':focus-visible')) {
          preview = button;
          move(button);
        }
      });
    }
    function restore() {
      preview = null;
      move(selected());
    }
    group.addEventListener('pointerleave', restore);
    group.addEventListener('pointercancel', restore);
    group.addEventListener('focusout', (event) => {
      if (!group.contains(event.relatedTarget)) restore();
    });
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(refresh);
      [group, ...options].forEach((el) => observer.observe(el));
    } else window.addEventListener('resize', refresh);
    document.fonts?.ready.then(refresh);
    reduce.addEventListener('change', refresh);
  });

  // Keep tap feedback visible on touch screens without delaying navigation.
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType === 'mouse') return;
      const control = event.target.closest('.btn,.offer,.replay,.close,.menu,.text-link,.fleet-card a');
      if (!control) return;
      control.classList.add('tapped');
      clearTimeout(control.tapTimer);
      control.tapTimer = setTimeout(() => control.classList.remove('tapped'), 420);
    },
    { passive: true },
  );

  all('[data-mode]').forEach((b) =>
    b.addEventListener('click', () => {
      const mode = modes[b.dataset.mode];
      if (b.getAttribute('aria-pressed') === 'true') return;
      all('[data-mode]').forEach((btn) => btn.setAttribute('aria-pressed', String(btn === b)));
      all('li', steps).forEach((li, i) => {
        $('h3', li).textContent = mode.steps[i][0];
        $('p', li).textContent = mode.steps[i][1];
      });
      const action = $('#process-action');
      action.dataset.letter = b.dataset.mode;
      $('span', action).textContent = mode.action;
      steps.classList.remove('traced');
      requestAnimationFrame(() => requestAnimationFrame(() => reveal(steps)));
    }),
  );

  const panel = $('#panel'),
    body = $('.panel-body'),
    mail = $('.contacts .email').textContent.trim();
  let origin;
  function show(content, from) {
    if (!panel.open)
      origin = from.closest('nav') && getComputedStyle(menu).display !== 'none' ? menu : from;
    body.replaceChildren(content);
    $('h2', body).id = 'panel-title';
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    $('.close', panel).focus({ preventScroll: true });
    if (animate())
      gsap.fromTo(
        body,
        { y: 10, opacity: 0.15 },
        { y: 0, opacity: 1, duration: 0.28, clearProps: 'transform,opacity', overwrite: true },
      );
  }
  $('.close', panel).addEventListener('click', () => panel.close());
  panel.addEventListener('click', (e) => {
    const r = panel.getBoundingClientRect();
    if (
      e.target === panel &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      panel.close();
  });
  panel.addEventListener('close', () => {
    body.replaceChildren();
    origin?.focus({ preventScroll: true });
  });
  window.addEventListener('pagehide', () => {
    if (panel.open) panel.close();
    body.replaceChildren();
  });
  const cards = all('.fleet-card');
  const filters = all('[data-filter]');
  filters.forEach((button) =>
    button.addEventListener('click', () => {
      const kind = button.dataset.filter;
      if (button.getAttribute('aria-pressed') === 'true') return;
      filters.forEach((f) => f.setAttribute('aria-pressed', String(f === button)));
      $('.fleet-grid').dataset.view = kind;
      cards.forEach((card) => {
        card.hidden = kind !== 'all' && card.dataset.kind !== kind;
      });
      enter(
        cards.filter((card) => !card.hidden),
        { opacity: 0.32, y: 8 },
        0.32,
        0.026,
      );
      $('.fleet-status').textContent = 'Показано карточек: ' + cards.filter((c) => !c.hidden).length;
    }),
  );
  const cloneTemplate = (name) =>
    document.getElementById(name + '-template').content.firstElementChild.cloneNode(true);
  function vehicleDetail(card, from) {
    const name = $('h3', card).textContent;
    const passenger = card.dataset.kind === 'passenger';
    const tractor = card.dataset.vehicle === 'tractor';
    const box = cloneTemplate('vehicle-detail');
    $('.detail-photo', box).dataset.vehicle = card.dataset.vehicle;
    $('.detail-photo', box).src = $('.fleet-photo', card).src;
    $('.eyebrow', box).textContent = passenger ? 'Легковой автопарк' : 'Грузовой автопарк';
    $('h2', box).textContent = name;
    $('.description', box).textContent = passenger
      ? 'В ФМ можно арендовать автомобиль с возможностью выкупа. Напишите, с какой даты и на какой срок вам нужна машина. Уточним наличие и стоимость для выбранного автомобиля.'
      : tractor
        ? 'В парке есть все виды тягачей. Для подбора машины сообщите маршрут, дату погрузки, вес и габариты груза.'
        : 'Для перевозки сыпучих грузов подберём самосвал. Укажите материал, объём или вес, адреса погрузки и выгрузки и условия подъезда.';
    $('small', box).textContent = 'Изображение для примера. Доступные машины могут отличаться.';
    const action = $('a', box);
    action.dataset.letter = passenger ? 'rent' : 'cargo';
    action.dataset.selection = passenger ? name : tractor ? 'Тягач' : 'Самосвал';
    action.textContent = passenger ? 'Уточнить условия аренды' : 'Обсудить перевозку';
    show(box, from);
  }
  function letter(key, from) {
    const mode = modes[key],
      box = cloneTemplate('draft');
    $('h2', box).textContent = mode.title;
    const address = $('.email', box);
    address.textContent = mail;
    address.href = 'mailto:' + mail;
    const selected = from.dataset.selection || '';
    $('.job-privacy', box).hidden = key !== 'job';
    const template = !selected
      ? mode.draft
      : key === 'rent'
        ? mode.draft.replace('Модель: ', 'Автомобиль: ' + selected)
        : mode.draft.replace('Маршрут: ', 'Транспорт: ' + selected + '\nМаршрут: ');
    const area = $('textarea', box);
    area.value = template;
    function update() {
      $('.compose', box).href =
        'mailto:' +
        mail +
        '?subject=' +
        encodeURIComponent('ФМ. ' + mode.title + (selected ? ' / ' + selected : '')) +
        '&body=' +
        encodeURIComponent(area.value);
    }
    area.addEventListener('input', update);
    update();
    show(box, from);
  }
  async function copy(button) {
    const key = button.dataset.copy;
    const text =
      key === 'legal'
        ? 'ООО ФМ\n' +
          all('#legal dt')
            .map((dt) => dt.textContent + ': ' + dt.nextElementSibling.textContent)
            .join('\n')
        : key === 'draft'
          ? $('#draft').value
          : key;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      const field = document.createElement('textarea');
      field.value = text;
      field.className = 'clipboard-field';
      (panel.open ? panel : document.body).append(field);
      field.select();
      try {
        ok = document.execCommand('copy');
      } catch {}
      field.remove();
      button.focus({ preventScroll: true });
    }
    const label = $('span', button);
    label.setAttribute('aria-live', 'polite');
    label.dataset.normal ??= label.textContent;
    label.textContent = ok ? 'Скопировано' : 'Выделите и скопируйте текст вручную';
    clearTimeout(button.timer);
    button.timer = setTimeout(() => (label.textContent = label.dataset.normal), 2500);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a,button');
    if (!e.target.closest('.bar') || a?.matches('a')) setMenu(false);
    if (!a) return;
    const card = a.closest('.fleet-card');
    if (card) {
      e.preventDefault();
      vehicleDetail(card, a);
      return;
    }
    if (a.dataset.open) {
      e.preventDefault();
      const node = document.getElementById(a.dataset.open).cloneNode(true);
      node.removeAttribute('id');
      show(node, a);
    }
    if (a.dataset.letter) {
      e.preventDefault();
      letter(a.dataset.letter, a);
    }
    if (a.dataset.copy) copy(a);
  });
})();
