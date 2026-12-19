const phone =
  '<a class="phone" href="tel:'+gt.tel+'">' +
  icon(
    "M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2Z",
  ) +
  gt.phone+"</a>";
const mail = gt.email,
  address = gt.address+", вход 5, павильон Г16";
const mailIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><rect x="2" y="4.5" width="20" height="15" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m3 6 9 7 9-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const telegram =
  '<svg aria-hidden="true" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M21.9 3.2c-.35-.3-.96-.35-1.6-.1L2.65 9.94c-1.22.48-1.3 1.18-.08 1.56l4.62 1.45L17.9 6.3c.51-.32.83-.11.43.25l-8.52 7.72-.33 4.77c.48 0 .7-.21.98-.48l2.27-2.2 4.72 3.48c.88.49 1.51.23 1.74-.82L22.2 4.9c.14-.74.05-1.4-.3-1.7Z"/></svg>';
const whatsapp =
  '<svg aria-hidden="true" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" d="M2.1 22l1.43-5.22a9.84 9.84 0 1 1 3.67 3.59Z"/><path d="M8.2 6.8c.26-.16.66-.16 1.04-.14.29.01.43.16.55.45l1.03 2.45c.09.24.05.42-.08.62l-.75.96c-.13.15-.16.3-.04.5.87 1.49 1.93 2.43 3.52 3.14.23.1.4.07.55-.12l.95-1.17c.17-.22.38-.26.63-.15l2.32 1.1c.25.13.34.21.32.53-.08 1.15-.57 1.85-1.54 2.28-.79.36-1.63.32-2.7-.03-2.62-.86-4.81-2.75-6.39-5.25-.82-1.3-1.12-2.5-.78-3.63.18-.59.58-1.15 1.37-1.54Z"/></svg>';
const maxIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path fill-rule="evenodd" d="M12 1C5.7 1 1 5.7 1 12c0 3 1.5 5.4 1 9-.1 1.4.6 1.9 1.9 1.5l3.2-1A11 11 0 1 0 12 1Zm0 4.8a6.1 6.1 0 1 1-3.3 11.3l-2.4.8.4-2.6A6.2 6.2 0 0 1 12 5.8Z"/></svg>';
function socials(max = true) {
  return `<div class="socials"><a href="https://t.me/Generation87" target="_blank" rel="noopener" title="Telegram" aria-label="Telegram">${telegram}</a><a href="https://wa.me/${gt.socialPhone}" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">${whatsapp}</a>${max ? gt.maxUrl ? `<a href="${esc(gt.maxUrl)}" target="_blank" rel="noopener noreferrer" title="MAX" aria-label="Написать в MAX">${maxIcon}</a>` : `<button data-max title="MAX" aria-label="MAX" aria-haspopup="dialog">${maxIcon}</button>` : ""}</div>`;
}
function contacts() {
  return `${phone}${socials()}<a href="${mapUrl}" target="_blank">${address}</a>`;
}
function setupNavigation() {
  const top = $(".top"),
    nav = $("nav");
  top.querySelector("[data-form]").remove();
  top.insertAdjacentHTML("beforeend", phone + socials());
  nav.insertAdjacentHTML("beforeend", '<a href="#questions">Вопросы</a>');
  $(".bar").insertAdjacentHTML(
    "afterend",
    '<div class="smallNav">' + nav.innerHTML + "</div>",
  );
  $("footer").innerHTML =
    `<div class="projectCall">
      <h2>Обсудим ваш проект?</h2>
      <button data-form="">Заказать звонок</button>
    </div>
    <div class="salonLinks">
      <a class="salonBrand" href="#home"><span class="brandMark" aria-hidden="true"><img src="/portfolio/pokolenie-plitki/assets/logo-petals.svg" alt=""><span class="brandCore"></span></span>Поколение<br>плитки</a>
      <div><b>Материалы</b>
        ${[0,2,3,4,5].map(i=>link("catalog/"+i,i===2?"Плитка":categories[i])).join("")}
      </div>
      <div><b>Покупателям</b>
        ${link("catalog","Каталог")}${link("sale","Акции")}${link("work","Интерьеры")}${link("questions","Частые вопросы")}
        <a href="#profile">Кабинет и справка</a>
      </div>
      <div class="salonDetails"><b><a href="#salon">Контакты</a></b>
        ${phone}
        <a href="#salon/map">${icon("M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0")}${address}</a>
        ${socials()}
      </div>
    </div>
    <div class="legal"><span>© 2026 Поколение плитки</span>${link("privacy", "Политика конфиденциальности")}${link("consent", "Персональные данные")}<a href="#cookies">Файлы cookie</a><a href="#terms">Условия заявок</a><a href="#profile">Справка</a><a href="#sitemap">Карта сайта</a><button data-cookie>Cookies</button></div><small>Демонстрационная версия. Цены, наличие и условия акций приведены для примера.</small>`;
}
function faq() {
  const rows = questions.map(([q,a],i)=>{
    return `<article ${i>=4 ? 'class="extra" hidden' : ""} data-group="${[2,1,3,3,1,1,2,3][i]||1}"><button aria-expanded="false" aria-controls="answer${i}" data-question>${q}<span>${chevron}</span></button><div id="answer${i}" aria-hidden="true"><div><p>${a.replace(/\r\n?|\n/g,"<br>")}</p></div></div></article>`;
  });
  return `<section class="wrap faq salonFaq" id="questions"><div class="faqMenu"><h2>Частые вопросы</h2><button class="ask" data-form="">Задать вопрос</button></div><div>${rows.join("")||"<p>Задайте вопрос о подборе материалов, заказе или доставке.</p>"}<button class="moreQuestions" ${rows.length<=4?"hidden":""} aria-expanded="false">Ещё вопросы</button></div></section>`;
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-max")) {
    modal(`<h2 id="maxTitle">Написать в MAX</h2><p>Скопируйте номер салона и вставьте его в поиск по контактам в MAX.</p><input readonly type="text" aria-label="Телефон салона в MAX" value="+${gt.socialPhone}" id="maxPhone"><button type="button" class="primary" data-copy-max>Скопировать номер</button><p role="status" id="maxStatus"></p><a href="https://web.max.ru/" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">Открыть MAX</a>`)
    dialog.setAttribute('aria-labelledby','maxTitle')
  }
  if (b.hasAttribute("data-copy-max")) {
    const input=document.getElementById('maxPhone'),status=document.getElementById('maxStatus')
    input.focus();input.select();input.setSelectionRange(0,input.value.length)
    const fallback=()=>{status.textContent=document.execCommand('copy')?'Номер скопирован':'Скопируйте выделенный номер вручную'}
    if(navigator.clipboard)navigator.clipboard.writeText(input.value).then(()=>status.textContent='Номер скопирован',fallback)
    else fallback()
  }
  if ("topic" in b.dataset) {
    document
      .querySelectorAll("[data-topic]")
      .forEach((x) => x.setAttribute("aria-pressed", x === b));
    document
      .querySelectorAll("[data-group]")
      .forEach(
        (x) =>
          (x.hidden =
            b.dataset.topic !== "0" && x.dataset.group !== b.dataset.topic),
      );
  }
});
function dressMenu(animate=true) {
  const choices = $("#choices");
  if (!choices) return;
  const photos = [
    "preview/material0-small",
    "preview/department-1",
    "preview/department-2",
    "preview/material3-small",
    "preview/material1-small",
    "preview/material2-small",
    "eq13",
    "preview/department-7",
    "preview/department-8",
    "preview/department-9",
  ];
  choices.insertAdjacentHTML(
    "afterend",
    `<div class="menuPhoto"><img src="/portfolio/pokolenie-plitki/assets/${photos[category] || "hall"}.webp" alt=""><b>${esc(categories[category])}</b></div>`,
  );
  if (animate && !reduceMotion.matches)
    gsap.from([choices, $(".menuPhoto")], {
      opacity: 0,
      y: 6,
      duration: 0.38,
      ease: "sine.out",
      clearProps: "all",
    });
}
function setupMobileMenu() {
  const compact = matchMedia("(max-width:1020px)");
  const shortSearch = matchMedia("(max-width:760px)"),
    fullHint = search.placeholder;
  function hint() {
    search.placeholder = shortSearch.matches ? "Товар, артикул" : fullHint;
  }
  hint();
  shortSearch.addEventListener("change", hint);
  const trigger = document.createElement("button");
  trigger.className = "burger";
  trigger.setAttribute("aria-label", "Открыть меню");
  trigger.setAttribute("aria-controls", "mobileMenu");
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-expanded", "false");
  trigger.innerHTML = icon("M2 5h20M2 12h20M2 19h20");
  $(".bar").append(trigger);
  const panel = document.createElement("dialog");
  panel.id = "mobileMenu";
  panel.setAttribute("aria-label", "Меню сайта");
  panel.innerHTML =
    '<div class="menuHead"><strong>Меню</strong><button autofocus aria-label="Закрыть меню">' +
    icon("M5 5l14 14M19 5L5 19") +
    '</button></div><nav aria-label="Разделы сайта">' +
    link("catalog", "Каталог материалов") +
    $(".top nav").innerHTML.replace('#salon"', '#salon/map"') +
    '</nav><button data-account>Личный кабинет</button><div class="menuContacts">' +
    phone +
    socials() +
    '<a href="#salon/map">' +
    address +
    "</a></div>";
  document.body.append(panel);
  trigger.onclick = () => {
    toggleMenu(false);
    panel.showModal();
    panel.scrollTop = 0;
    trigger.setAttribute("aria-expanded", "true");
  };
  panel.onclose = () => trigger.setAttribute("aria-expanded", "false");
  panel.addEventListener(
    "click",
    (e) => {
      const r = panel.getBoundingClientRect();
      if (
        e.target.closest("button,a") ||
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY > r.bottom
      )
        panel.close();
    },
    true,
  );
  const close = () => {
    if (panel.open) panel.close();
  };
  compact.addEventListener("change", close);
  window.addEventListener("hashchange", close);
}



