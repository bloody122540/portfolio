const mapUrl = "https://yandex.ru/maps/org/pokoleniye_plitki/141444748377/";
const page = (title, body) =>
  `<section class="wrap"><div class="crumb">${link("home", "Главная")}　/　${link("catalog", "Каталог")}</div><h1>${title}</h1>${body}</section>`;
const historyItems = [];
let signed = false;
const pages = {
  news: [
    "Новости салона",
    "Здесь будут новые поступления, события салона и изменения в ассортименте.",
  ],
  clients: [
    "Наши клиенты",
    "Здесь появятся согласованные логотипы компаний и примеры комплектации объектов.",
  ],
  about: [
    "О компании",
    "Поколение плитки помогает подобрать отделку квартиры или дома в Москве и области. В одном салоне можно сопоставить образцы керамогранита, напольных покрытий, обоев и краски.",
  ],
  privacy: [
    "Политика конфиденциальности",
    "Проект для согласования. В этой версии формы работают только в браузере. Данные демонстрационной формы заявки не отправляются. Сообщения отдельного чата сохраняются на сервере и доступны продавцу. Для продолжения переписки браузер хранит идентификатор чата 30 дней. История тестовых обращений очищается при перезагрузке. Карточки товаров, фотографии и права сотрудников сохраняются на сервере. Аналитика и рекламные системы отключены. При загрузке встроенной карты браузер обращается к Яндексу. На обработку данных этим сервисом распространяются правила Яндекса. До публикации нужно указать оператора, основания обработки, получателей, сроки хранения и порядок обращений.",
  ],
  consent: [
    "Согласие на обработку персональных данных",
    "Проект для согласования. Для ответа на обращение я разрешаю оператору сайта получить и использовать указанные мной имя, телефон, электронную почту, текст запроса и сведения о выбранном товаре. Согласие не распространяется на рекламные рассылки. До запуска необходимо указать данные оператора, срок действия, порядок удаления данных и адрес для отзыва согласия. В макете отправка отключена.",
  ],
};
function product(p) {
  return page(
    p.name,
    `<div class="detail">${gallery(p)}<div>${allowed("goods") ? link("edit/" + p.id, "Изменить товар") : ""}<p class="description">${esc(p.description || "")}</p><div class="eyebrow">${brandLink(p.brand)} · ${categories[p.cat]}</div><h2>${money(p)}</h2>${stockLabel(p)}${addToBasketButton(p)}<p>${p.sample ? "Образец в шоуруме" : "Уточните наличие образца"}</p>${p.cat === 5 ? sampleGuide(p) : formButton("Уточнить у менеджера", p.id)}<p></p><small>Цена и наличие для примера. ${!p.attrs.Артикул ? "Демонстрационная позиция." : ""}</small>${Object.entries(
      fields(p),
    )
      .filter(([k, v]) => v && k !== "Образец")
      .map(
        ([k, v]) =>
          `<div class="row line"><span>${k}</span><b ${k === "Цвет" ? "data-color-label" : ""}>${k === "Цвет" && currentTone(p) ? currentTone(p)[2] : v}</b></div>`,
      )
      .join(
        "",
      )}<p></p>${p.source ? `<a class="underline" target="_blank" href="references/${p.source}">Документ производителя · PDF</a>` : ""}</div></div>${moreTilePhotos(p)}<section class="relatedMaterials"><h2>Другие материалы</h2>${cards(
      products
        .filter((x) => x !== p)
        .sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat))
        .slice(0, 4),
    )}</section>`,
  );
}
function render() {
  toggleMenu(false);
  dialog.close();
  $("#suggest").hidden = true;
  let [path, query] = (
      location.hash.slice(1) ||
      document.body.dataset.route ||
      "home"
    ).split("?"),
    [route, id = ""] = path.split("/");
  if(!office.who && ["manager","edit"].includes(route)){route="profile";id=""}
  id = decodeURIComponent(id);
  letter = "";
  search.value = new URLSearchParams(query).get("q") || "";
  if (route === "basket") main.innerHTML = basketPage();
  else if (route === "questions") main.innerHTML = faq();
  else if (route === "manager") main.innerHTML = manager();
  else if (route === "edit") {
    main.innerHTML = !office.who?staffLogin():allowed("goods")||id&&(allowed("photo")||allowed("stock"))?editor(id):page("Нет доступа",link("manager","В кабинет"));
    preview();
  } else if (route === "clients") main.innerHTML = logos();
  else if (route === "catalog") catalog(id, new URLSearchParams(query));
  else if (route === "product" && item(id)) main.innerHTML = product(item(id));
  else if (route === "brands")
    main.innerHTML = page(
      "Фабрики и бренды",
      '<div id="alphabet">' + alphabet([...brands]) + "</div>",
    );
  else if (route === "brand") {
    const list = products.filter((p) => p.brand === id),
      origin = Object.keys(factories).find((c) => factories[c].includes(id));
    main.innerHTML = page(
      esc(id),
      `<p>${origin || ""} ${id === "Imola" ? ' · Cooperativa Ceramica d’Imola</p><h2>X-ROCK</h2><p>Керамогранит под камень в четырёх оттенках. Плитка, мозаика и элементы для террас и бассейнов.</p><p><a class="primary" href="#catalog?brand=Imola">Подобрать по характеристикам</a> <a class="underline" href="references/imola-x-rock.pdf" target="_blank">Каталог фабрики в PDF</a>' : id === "Florim" ? " · Керамогранит с фактурой сланца и мрамора." : id === "Equipe" ? " · Глазурованная настенная керамика Artisan." : ""}</p>${list.length ? cards(list) : "<p>Позиции этой фабрики пока не добавлены в макет.</p>"}<p></p>${formButton("Запросить подбор")}`,
    );
  } else if (route === "work") main.innerHTML = page("Интерьеры", roomList());
  else if (route === "room" && rooms[id])
    main.innerHTML = page(
      rooms[id][1],
      `<div class="split">${roomImage(id)}<div><h3>Похожие материалы</h3><p>Интерьер создан для иллюстрации. Оттенки и рисунок сверяйте по образцам.</p>${cards(rooms[id][2].map(([key]) => item(key)))}</div></div>`,
    );
  else if (route === "sale") main.innerHTML = specials();
  else if (route === "salon") main.innerHTML = showroomBlock(true);
  else if (route === "profile") {
    main.innerHTML = home();
    showSlide();
    openAccount(id || "login");
  } else if (Object.hasOwn(pages, route))
    main.innerHTML = page(
      pages[route][0],
      '<div class="copy"><p>' + pages[route][1] + "</p></div>" + formButton(),
    );
  else {
    const firstHero = main.querySelector(":scope > .hero");
    if (firstHero && document.documentElement.classList.contains("resumeHome")) {
      window.openedStore = true;
      setTimeout(()=>document.documentElement.classList.remove("firstVisit"),450);
      while(firstHero.nextSibling) firstHero.nextSibling.remove();
      firstHero.insertAdjacentHTML("afterend",homeSections());
      document.documentElement.classList.remove("resumeHome");
    } else main.innerHTML = home();
    showSlide();
  }
  watchProducts();
  syncOfficeNavigation(route);deskSelect();
  // Only animate new destinations. Filtering, typing and refreshing keep their position.
  const destination = route + "/" + id;
  if (main.dataset.destination && main.dataset.destination !== destination &&
      !reduceMotion.matches && route !== "manager" && route !== "home") {
    main.firstElementChild?.animate(
      [{opacity:.78,translate:"0 5px"},{opacity:1,translate:"0 0"}],
      {duration:340,easing:"cubic-bezier(.32,0,.18,1)"}
    );
  }
  main.dataset.destination = destination;
  const enterCabinet =
    window.openedStore && route === "manager" && !reduceMotion.matches;
  initializeMotion();
  if (enterCabinet)
    main.firstElementChild?.animate(
      [
        { opacity: 0, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 320, easing: "cubic-bezier(.16,.85,.25,1)" },
    );
  window.scrollTo(0, 0);
  mountShowroom(route, id);
  applySEO(route, id, query);
  document.documentElement.classList.remove("storeStarting");
  const orderParams = new URLSearchParams(query);
  if (route === "product" && item(id)?.cat === 5 && orderParams.has("sample")) {
    const p = item(id),
      tone = Number(orderParams.get("tone")),
      choice = Number(orderParams.get("sample"));
    if (tones(p)[tone]) {
      rememberTone(p, tone);
      paintSelection(p);
    }
    history.replaceState(
      null,
      "",
      location.href.split("#")[0] + "#product/" + encodeURIComponent(id),
    );
    openSampleOrder(
      p,
      sampleFormats[choice] ? choice : 0,
      orderParams.get("set") || "",
    );
  }
  if (route === "home" && id === "buyers") {
    const section = $("#buyers");
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: "start" });
  }
}
function modal(html) {
  dialog.removeAttribute("aria-labelledby");
  $("#content").innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
function request(id, title) {
  const p = item(id);
  modal(
    `<h2>${esc(title)}</h2><button class="openLiveChat" type="button">Написать в чат</button><p>${p ? p.brand + " " + p.name + " " + (p.attrs.Артикул || "") + (currentTone(p) ? " · " + currentTone(p)[0] : "") : ""}</p><small>Демо. Используйте тестовые данные. Письмо не отправится.</small><form id="request" data-id="${id}"><label>Имя<input required autocomplete="off"></label><label>Телефон<input type="tel" required pattern="(?:[^0-9]*[0-9]){7,15}[^0-9]*" title="Укажите номер телефона"></label><label>Электронная почта<input type="email"></label><label>Комментарий<textarea></textarea></label><label class="requestConsent"><input type="checkbox" required><span>Даю ${link("consent", "согласие на обработку персональных данных")}</span></label><p>${link("privacy", "Политика конфиденциальности")}</p><button class="primary">Оставить заявку</button></form>`,
  );
}
function cookies() {
  modal(
    '<h2>Настройки cookies</h2><p>В браузере сохраняются настройки сайта. Аналитика и реклама отключены.</p><label><input type="checkbox" checked disabled> Необходимые</label><button class="primary" data-save>Сохранить выбор</button>',
  );
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("button,a");
  if (!mega.contains(e.target) && !e.target.closest("#toggle"))
    toggleMenu(false);
  if (!e.target.closest("#search")) $("#suggest").hidden = true;
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }
  if (!el) return;
  const d = el.dataset;
  if (el.matches("a")) {
    toggleMenu(false);
    dialog.close();
    if (el.matches(".brand,.salonBrand") && el.hash === "#home" &&
        (location.hash === "#home" || (!location.hash && document.body.dataset.route === "home"))) {
      e.preventDefault();
      window.scrollTo({top:0,behavior:reduceMotion.matches?"instant":"smooth"});
      return;
    }
    if (el.hash === location.hash && el.hash) render();
  }
  if (el.id === "toggle") toggleMenu(mega.hidden);
  if (el.matches(".close")) dialog.close();

  if ("pin" in d) openQuickView(item(d.pin));
  if ("maker" in d || el.id === "clearMaker") {
    clearTimeout(menuDelay);
    menuBrand = d.maker && menuBrand !== d.maker ? d.maker : "";
    syncMenuSelection();
    return;
  }
  if ("cat" in d) {
    clearTimeout(menuDelay);
    category = +d.cat;
    country = letter = menuBrand = "";
    drawMenu();
    if (innerWidth < 701)
      mega.scrollTo({
        top:
          $("#choices").getBoundingClientRect().top -
          mega.getBoundingClientRect().top +
          mega.scrollTop -
          12,
        behavior: reduceMotion.matches ? "instant" : "smooth",
      });
  }
  if ("country" in d) {
    country = d.country;
    menuBrand = "";
    letter = "";
    drawMenu();
  }
  if ("letter" in d) {
    letter = d.letter;
    if (!mega.hidden) drawMenu();
    else $("#alphabet").innerHTML = alphabet([...brands]);
  }
  if ("view" in d) {
    $("#results").classList.toggle("compact");
    const compact = $("#results").classList.contains("compact");
    el.title = compact ? "Показать сеткой" : "Показать списком";
    el.setAttribute("aria-label", el.title);
    el.querySelector("img").src =
      "vendor/lucide/" + (compact ? "layout-grid" : "list") + ".svg";
  }
  if ("filters" in d) {
    toggleFilters(!filterOpen);
  }
  if ("form" in d) request(d.form, el.textContent);
  if ("exit" in d) {
    signed = false;
    historyItems.length = 0;
    render();
  }
  if ("cookie" in d) cookies();
  if ("save" in d) {
    try {
      localStorage.setItem("gt-consent", "necessary");
    } catch {}
    dialog.close();
    $("#notice")?.remove();
  }
});
search.oninput = suggest;
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === "search") {
    location.hash = "catalog?" + new URLSearchParams({ q: search.value });
    $("#suggest").hidden = true;
  }
  if (f.id === "request") {
    const p = item(f.dataset.id);
    if (signed)
      historyItems.unshift(p ? p.brand + " " + p.name : "Обращение в салон");
    modal(
      "<h2>Форма заполнена</h2><p>Это демонстрация. Заявка не отправлена.</p>",
    );
  }
});
document.addEventListener("keydown", (e) => {
  if (
    accountBox.open ||
    e.target.closest(".viewer,.rail,.window,input,textarea")
  )
    return;
  if (e.key === "Escape") {
    toggleMenu(false);
    $("#suggest").hidden = true;
  }
  if (
    $(".hero") &&
    !document.querySelector("dialog[open]") &&
    mega.hidden &&
    e.target !== search &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  )
    showSlide(e.key === "ArrowRight" ? 1 : -1);
});
window.addEventListener("hashchange", render);
setupNavigation();
setupMobileMenu();
setupEffects();
const initialHome = (location.hash.slice(1) || document.body.dataset.route || "home") === "home";
if (initialHome) render();
restoreCatalog(initialHome);
try {
  if (!localStorage.getItem("gt-consent"))
    $("footer").insertAdjacentHTML(
      "beforebegin",
      '<div class="wrap line row" id="notice">Сайт сохраняет настройки и историю чата. <button data-cookie>Настроить cookies</button><button class="primary" data-save>Понятно</button></div>',
    );
} catch {}

