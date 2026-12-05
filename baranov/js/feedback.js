(() => {
  const d = document.querySelector('#enquiry');
  if (!d) return;
  let open;
  const form = d.querySelector('form'),
    status = form.querySelector('[role=status]'),
    tel = form.querySelector('[type=tel]');
  document.querySelectorAll('[aria-controls=enquiry]').forEach((button) => {
    button.hidden = false;
    button.onclick = () => {
      open = button;
      d.showModal();
    };
  });
  d.querySelector('.dismiss').onclick = () => d.close();
  d.addEventListener('click', (e) => {
    let r = d.getBoundingClientRect();
    if (
      e.target === d &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      d.close();
  });
  d.onclose = () => {
    form.reset();
    tel.setCustomValidity('');
    status.textContent = '';
    open?.focus({ preventScroll: true });
  };
  tel.oninput = () => {
    let v = tel.value;
    tel.setCustomValidity(
      /^[+0-9() .\-]+$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g, ''))
        ? ''
        : 'Проверьте номер телефона',
    );
  };
  form.oninput = () => (status.textContent = '');
  form.onsubmit = (e) => {
    e.preventDefault();
    status.textContent = 'Сообщение не отправлено. Отправка в MAX пока недоступна.';
    status.focus();
  };
})();
