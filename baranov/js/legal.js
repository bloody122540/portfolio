const sections = [...document.querySelectorAll('[data-document]')];
const home = document.querySelector('#home');
const originalTitle = document.title;

// У каждого документа свой адрес, чтобы работали прямые ссылки и история браузера.
function showDocument() {
  const id = location.hash.slice(1);
  const selected = sections.find((section) => section.id === id);
  const wasOpen = home.hidden;
  home.hidden = Boolean(selected);
  document.body.classList.toggle('inner', Boolean(selected));
  for (const section of sections) section.hidden = section !== selected;
  document.title = selected
    ? selected.querySelector('h1').textContent + ' | Виктор Баранов'
    : originalTitle;
  if (selected) {
    selected.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else if (wasOpen && id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }
  window.dispatchEvent(new Event('resize'));
}
window.addEventListener('hashchange', showDocument);
showDocument();
