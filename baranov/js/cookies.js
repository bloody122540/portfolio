const notice = document.querySelector('.cookie-note');
const preferences = document.querySelector('.preferences');
const cookieName = 'vb_notice_v1';
const scriptRoot = new URL('../', document.currentScript.src).pathname;
const attributes =
  '; Path=' + scriptRoot + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');

function currentChoice() {
  if (document.cookie.split(';').some((item) => item.trim() === cookieName + '=remember'))
    return 'remember';
  try {
    return sessionStorage.getItem(cookieName) || '';
  } catch {
    return '';
  }
}

function showChoice() {
  const choice = currentChoice();
  notice.hidden = Boolean(location.hash === '#cookie-settings' || choice);
  if (!preferences) return;
  preferences.querySelector('.cookie-actions').hidden = false;
  for (const button of preferences.querySelectorAll('[data-choice]')) {
    button.setAttribute('aria-pressed', String(button.dataset.choice === choice));
  }
  const messages = {
    remember: 'Выбор сохранён в браузере на 180 дней.',
    session: 'Выбор действует до закрытия вкладки.',
  };
  preferences.querySelector('[role=status]').textContent =
    messages[choice] || 'Настройка пока не сохранена.';
}

function saveChoice(remember) {
  document.cookie =
    cookieName + (remember ? '=remember; Max-Age=15552000' : '=; Max-Age=0') + attributes;
  try {
    if (remember && currentChoice() === 'remember') sessionStorage.removeItem(cookieName);
    else sessionStorage.setItem(cookieName, 'session');
  } catch {
    /* Браузер может запрещать локальное хранение. */
  }
  showChoice();
  notice.hidden = true;
  document.querySelector('#choice-status').textContent =
    currentChoice() === 'remember'
      ? 'Выбор сохранён на 180 дней.'
      : 'Постоянный файл cookie не используется.';
}

for (const button of document.querySelectorAll('[data-choice]'))
  button.onclick = () => saveChoice(button.dataset.choice === 'remember');
notice.querySelector('.dismiss').onclick = () => saveChoice(false);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !notice.hidden && !document.querySelector('dialog[open]'))
    saveChoice(false);
});
addEventListener('pageshow', showChoice);
addEventListener('hashchange', showChoice);
showChoice();
document.documentElement.classList.add('vb-js');
