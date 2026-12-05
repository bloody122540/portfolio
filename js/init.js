// Выполняется до первого отображения страницы, пока загружаются основные скрипты.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  if (!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('arriving');
    // Если загрузка анимации прервалась, первый экран всё равно останется видимым.
    setTimeout(() => root.classList.remove('arriving'), 3100);
  }
})();
