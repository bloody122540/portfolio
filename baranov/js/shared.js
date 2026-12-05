/* Older browsers lack transitions between zero and intrinsic disclosure height. */
(() => {
  if (
    CSS.supports('selector(details::details-content)') &&
    CSS.supports('interpolate-size:allow-keywords') &&
    CSS.supports('transition-behavior:allow-discrete')
  )
    return;
  if (!Element.prototype.animate) return;
  for (const item of document.querySelectorAll('details')) {
    const title = item.querySelector(':scope > summary');
    if (!title) continue;
    let running = null;
    title.addEventListener('click', (e) => {
      if (
        e.defaultPrevented ||
        e.target.closest('a,button') ||
        matchMedia('(prefers-reduced-motion:reduce)').matches
      )
        return;
      e.preventDefault();
      const opening = !item.open || item.classList.contains('is-closing');
      const from = item.getBoundingClientRect().height;
      running?.cancel();
      item.open = true;
      item.classList.toggle('is-closing', !opening);
      const to = opening
        ? item.getBoundingClientRect().height
        : title.offsetHeight + parseFloat(getComputedStyle(item).borderBottomWidth);
      item.style.overflow = 'hidden';
      running = item.animate([{ height: from + 'px' }, { height: to + 'px' }], {
        duration: 360,
        easing: 'cubic-bezier(.33,0,.2,1)',
      });
      running.onfinish = () => {
        item.open = opening;
        item.style.overflow = '';
        item.classList.remove('is-closing');
        running = null;
      };
    });
  }
})();

/* Touch has no hover. Keep the transition running when the dialog takes focus. */
(() => {
  let selected;
  function clear() {
    selected?.classList.remove('touch-selected');
    selected = null;
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      clear();
      if (e.pointerType === 'mouse') return;
      selected = e.target.closest('.act-actions button');
      selected?.classList.add('touch-selected');
    },
    { passive: true },
  );
  document.addEventListener('pointercancel', clear);
  document.addEventListener('close', clear, true);
  document.addEventListener('keydown', clear);
})();
