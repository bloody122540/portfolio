const accountBox = document.createElement("dialog");
accountBox.className = "accountBox";
accountBox.setAttribute("aria-labelledby", "accountTitle");
document.body.append(accountBox);
const authButton = (mode, text) =>
  `<button type="button" class="authLink" data-auth="${mode}">${text}</button>`;
let returnY = 0,
  returnURL = "";
function openAccount(mode = "login") {
  if (location.protocol === "file:") {
    location.href = "http://127.0.0.1:4886/#profile";
    return;
  }
  if (office.who && mode === "login") {
    location.hash = "manager";
    return;
  }
  if (!accountBox.open) {
    returnY = scrollY;
    returnURL = location.href;
  }
  toggleMenu(false);
  $("#suggest").hidden = true;
  const register = mode === "register",
    recover = mode === "recover";
  const title = signed
    ? "Личный кабинет"
    : {
        register: "Регистрация",
        recover: "Восстановление пароля",
        sent: "Проверьте почту",
      }[mode] || "Вход в личный кабинет";
  let body;
  if (signed)
    body = `<h3>${esc(signed.name)}</h3><p>${esc(signed.email)}</p><h3>Мои обращения</h3>${historyItems.map((x) => "<p>" + esc(x) + "</p>").join("") || "<p>Обращений пока нет</p>"}<a class="primary" href="#catalog">Перейти в каталог</a>${authButton("logout", "Выйти")}`;
  else if (mode === "sent")
    body =
      "<p>В демоверсии письмо со ссылкой для восстановления не отправляется.</p>" +
      authButton("login", "Вернуться ко входу");
  else
    body = `<form id="accountForm" autocomplete="off">${register ? '<label>Имя<input name="customerName" maxlength="90" required placeholder="Ваше имя" autocomplete="off"></label>' : ""}<label>${register || recover ? "Электронная почта" : "Логин или электронная почта"}<input name="login" type="${register || recover ? "email" : "text"}" placeholder="${register || recover ? "name@example.ru" : "Введите логин или почту"}" autocomplete="username" autocapitalize="none" required></label>${recover ? "" : `<label>Пароль<span class="passwordField"><input required name="password" type="password" placeholder="${register ? "От 8 символов" : "Введите пароль"}" autocomplete="${register ? "new-password" : "current-password"}"><button type="button" data-eye aria-label="Показать пароль" aria-pressed="false">${icon("M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0")}</button></span></label>`}${!portfolioDemo && !register && !recover ? authButton("recover", "Забыли пароль?") : ""}<button class="primary">${register ? "Создать аккаунт" : recover ? "Получить ссылку" : "Войти"}</button><output role="alert"></output></form>${portfolioDemo ? "" : register || recover ? authButton("login", "Вернуться ко входу") : '<div class="signup">Нет аккаунта? ' + authButton("register", "Зарегистрироваться") + "</div>"}`;
  accountBox.innerHTML = `<button type="button" class="dismiss" aria-label="Закрыть окно">${icon("M5 5l14 14M19 5 5 19")}</button><img class="authLogo" src="assets/logo.svg" alt="Поколение плитки"><h2 id="accountTitle" tabindex="-1">${title}</h2>${portfolioDemo ? `<p>${demoHint}</p>` : ""}${body}`;
  if (!accountBox.open) accountBox.showModal();
  accountBox.scrollTop = 0;
  accountBox.querySelector("h2").focus({ preventScroll: true });
  const f = accountBox.querySelector("form");
  if (f)
    f.onsubmit = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (recover) return openAccount("sent");
      {
        const status = f.querySelector("output"),
          button = f.querySelector(".primary");
        button.disabled = true;
        status.textContent = "";
        try {
          const r = await accountRequest(register ? "/api/register" : "/api/signin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: f.elements.customerName?.value,
              login: f.elements.login.value.trim(),
              password: f.elements.password.value,
            }),
          });
          if (!r.ok) {
            status.textContent =
              r.status === 429
                ? "Слишком много попыток. Подождите минуту."
                : (await r.json()).error || "Проверьте логин и пароль.";
            return;
          }
          signed = (await r.json()).customer;
          if (signed) {
            openAccount();
            return;
          }
          office = await requestOffice("me");
          if (!office.who) throw Error();
          accountBox.close();
          if (location.hash === "#manager") render();
          else location.hash = "manager";
        } catch {
          status.textContent =
            "Не удалось подключиться к кабинету. Проверьте запуск сервера.";
        } finally {
          button.disabled = false;
        }
        return;
      }
    };
}
accountBox.addEventListener("click", async (e) => {
  e.stopPropagation();
  const b = e.target.closest("button,a");
  if (!b) {
    const r = accountBox.getBoundingClientRect();
    if (
      e.target === accountBox &&
      (e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom)
    )
      accountBox.close();
    return;
  }
  if (b.matches(".dismiss,a")) return accountBox.close();
  if (b.hasAttribute("data-eye")) {
    const input = b.previousElementSibling,
      show = input.type === "password";
    input.type = show ? "text" : "password";
    b.setAttribute("aria-pressed", show);
    b.setAttribute("aria-label", show ? "Скрыть пароль" : "Показать пароль");
    return;
  }
  if (b.dataset.auth) {
    if (b.dataset.auth === "logout") {
      const r = await accountRequest("/api/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (!r.ok) return;
      signed = false;
      historyItems.length = 0;
    }

    openAccount(b.dataset.auth);
  }
});
accountBox.addEventListener("close", () => {
  if (!accountBox.open) {
    accountBox.replaceChildren();
    if (location.href === returnURL) window.scrollTo(0, returnY);
  }
});
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest('[data-account],a[href="#profile"]')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      e.target.closest("dialog")?.close();
      if (office.who) {
        e.target.closest("dialog")?.close();
        location.hash =
          location.hash.split("?")[0] === "#manager" ? "home" : "manager";
        return;
      }
      openAccount();
    }
  },
  true,
);
