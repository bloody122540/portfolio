(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const dialog = $('#viewer');
  if (dialog?.showModal) {
    const docs = all('.certificate');
    let index = 0;
    function show(i) {
      index = (i + docs.length) % docs.length;
      const a = docs[index],
        img = dialog.querySelector('img');
      img.src = a.href;
      img.alt = a.dataset.title;
      dialog.querySelector('p').textContent =
        a.dataset.title + ' · ' + (index + 1) + ' / ' + docs.length;
      $('.original').href = a.href;
    }
    docs.forEach(
      (a, i) =>
        (a.onclick = (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          show(i);
          dialog.showModal();
        }),
    );
    $('.prev').onclick = () => show(index - 1);
    $('.next').onclick = () => show(index + 1);
    $('.close').onclick = () => dialog.close();
    dialog.onkeydown = (e) => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    };
    dialog.onclick = (e) => {
      const r = dialog.getBoundingClientRect();
      if (
        e.target === dialog &&
        (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      )
        dialog.close();
    };
  }
})();
