// На витрине показываем краткие разборы без персональных данных участников.
const caseList = document.querySelector('.act-list');

if (caseList) {
  const entries = [...caseList.querySelectorAll('.act')];
  const filters = document.querySelector('#case-tools');
  const search = filters.querySelector('#search');
  const topic = filters.querySelector('#topic');
  const count = filters.querySelector('.count');
  const toggle = document.querySelector('.find-toggle');

  // В номерах дел встречаются и латинская A, и кириллическая А.
  function normalize(text) {
    return text
      .toLowerCase()
      .replaceAll('ё', 'е')
      .replaceAll('a', 'а')
      .replace(/[^\p{L}\p{N}]/gu, '');
  }

  function filterCases() {
    const query = normalize(search.value);
    let visible = 0;
    for (const entry of entries) {
      const matchesTopic = !topic.value || entry.dataset.topic === topic.value;
      entry.hidden = !matchesTopic || !normalize(entry.textContent).includes(query);
      if (!entry.hidden) visible++;
    }
    count.textContent = visible
      ? 'Показано дел: ' + visible + ' из ' + entries.length
      : 'Совпадений нет. Измените запрос или сбросьте фильтры.';
  }

  function resetFilters() {
    search.value = '';
    topic.value = '';
    filterCases();
  }

  toggle.hidden = false;
  toggle.onclick = () => {
    filters.hidden = !filters.hidden;
    toggle.setAttribute('aria-expanded', String(!filters.hidden));
    toggle.textContent = filters.hidden ? 'Поиск по делам' : 'Закрыть поиск';
    if (filters.hidden) resetFilters();
    else search.focus({ preventScroll: true });
  };
  search.oninput = topic.onchange = filterCases;
  filters.querySelector('.clear').onclick = () => {
    resetFilters();
    search.focus();
  };
  filterCases();

  function openLinkedCase() {
    const entry = document.getElementById(location.hash.slice(1));
    if (!entry?.matches('.act')) return;
    if (entry.hidden) resetFilters();
    entry.querySelector('details').open = true;
    entry.scrollIntoView({ block: 'start' });
  }
  addEventListener('hashchange', openLinkedCase);
  addEventListener('load', openLinkedCase);

  const reader = document.querySelector('#act-reader');
  const paper = reader.querySelector('.reader-paper');
  const image = paper.querySelector('img');
  const zoom = reader.querySelector('.magnify');

  function setZoom(enlarged) {
    paper.classList.toggle('zoomed', enlarged);
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.textContent = enlarged ? 'Уменьшить' : 'Увеличить';
    paper.scrollTo(0, 0);
  }

  zoom.onclick = image.onclick = () => setZoom(!paper.classList.contains('zoomed'));
  reader.querySelector('.exit-reader').onclick = () => reader.close();
  reader.onclick = (event) => {
    const bounds = reader.getBoundingClientRect();
    if (
      event.target === reader &&
      (event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom)
    )
      reader.close();
  };
  caseList.addEventListener('click', (event) => {
    const link = event.target.closest('.read-act,.leaf');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const title = link.closest('.act').querySelector('.act-number').textContent;
    reader.querySelector('#reader-label').textContent = title;
    image.src = link.href;
    image.alt = 'Краткий разбор. ' + title;
    setZoom(false);
    reader.showModal();
  });
}
