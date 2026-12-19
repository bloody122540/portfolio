const mapUrl = "https://yandex.ru/maps/org/pokoleniye_plitki/141444748377/";
const page = (title, body) =>
  `<section class="wrap"><nav class="crumb" aria-label="Хлебные крошки">${link("home", "Главная")}　/　${link("catalog", "Каталог")}</nav><h1>${title}</h1>${body}</section>`;
const historyItems = [];
let signed = gt.member;
const pages=Object.fromEntries(["news","clients","about","privacy","consent","terms","cookies"].map(k=>[k,[gt.pages[k]?.title||""]]))
function catalogBrands(){return [...new Set([...brands.filter(b=>b!=='Milq'||!products.some(p=>p.brand==='MILQ')),...products.map(p=>p.brand).filter(Boolean)])]}
brands.splice(0,brands.length,...catalogBrands())
function finishDocs(p){
 const links=Object.entries(p.docs||{}).filter(([,url])=>/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view/.test(url))
 if(!links.length)return ''
 return '<nav class="gtDocuments" aria-label="Материалы производителя">'+links.map(([name,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a>').join('')+'</nav>'
}
function product(p) {
  return page(
    esc(p.name),
    `<div class="detail">${gallery(p)}<div>${allowed("goods") ? link("edit/" + p.id, "Изменить товар") : ""}<p class="description">${gtMetal.stableText(p,v=>v.description || "")}</p><div class="eyebrow">${brandLink(p.brand)} · ${categories[p.cat]}</div><p class="gtItemMeta">${gtMetal.stableText(p,v=>[v.country,materialInfo(v)].filter(Boolean).join(" · "))}</p>${whiteNotice(p)}${productPurchase(p)}${finishDocs(p)}${canSample(p) ? sampleGuide(p) : formButton("Уточнить у менеджера", p.id)}<p></p><small>${p.supply ? (p.kind==='decor'?'Колеровка включена в стоимость материала.':p.base==='C'?'Цена без колеровки. Колеровка базы C оплачивается отдельно, 500 ₽ за литр.':p.tint?'Итоговую стоимость колеровки подтвердит менеджер.':'Наличие и срок поставки подтвердит менеджер.') : 'Цена и наличие для примера.'}</small><details class="quickSpecs productSpecs"><summary>Характеристики${chevron}</summary>${Object.entries(
      fields(p),
    )
      .filter(([k, v]) => v && k !== "Образец")
      .map(
        ([k, v]) =>
          `<div class="row line"><span>${esc(k)}</span><b ${k === "Цвет" ? "data-color-label" : ""}>${esc(k === "Цвет" && currentTone(p) ? currentTone(p)[2] : v)}</b></div>`,
      )
      .join(
        "",
       )}</details><p></p>${p.source ? `<a class="underline" target="_blank" href="/portfolio/pokolenie-plitki/references/${p.source}">Документ производителя · PDF</a>` : ""}</div></div>${moreTilePhotos(p)}<section class="relatedMaterials"><h2>Другие материалы</h2>${cards(
      groupedCatalog(products
        .filter((x) => x !== p&&(!productFamilyKey(p)||productFamilyKey(x)!==productFamilyKey(p)))
        .sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)))
        .slice(0, 4),
    )}</section>`,
  );
}
function render() {
  const sectionId=jumpId()
  if(sectionId&&main.querySelector(':scope > .hero')&&goSection(sectionId))return
  if(!location.hash&&main.querySelector(':scope > .hero')&&document.body.dataset.route==='home'&&main.dataset.destination==='home/'){
    window.scrollTo({top:0,behavior:reduceMotion.matches?'instant':'smooth'});return
  }
  activeCatalog?.dispose();
  activeCatalog=null;
  toggleMenu(false);
  dialog.close();
  $("#suggest").hidden = true;
  let [path, query] = (
      (sectionId?"home":location.hash.slice(1)) ||
      document.body.dataset.route ||
      "home"
    ).split("?"),
    [route, id = ""] = path.split("/");
  if(["manager","edit"].includes(route)){route="profile";id=""}
  id = decodeURIComponent(id);
  letter = "";
  search.value = new URLSearchParams(query).get("q") || "";
  if(route==="sitemap"){main.innerHTML=gt.map;} else if (route === "basket") main.innerHTML = basketPage();
  else if (route === "questions") main.innerHTML = faq();
  else if (route === "clients") main.innerHTML = logos();
  else if (route === "catalog") catalog(id, new URLSearchParams(query));
  else if (route === "product" && item(id)) main.innerHTML = product(item(id));
  else if (route === "brands")
    main.innerHTML = page(
      "Фабрики и бренды",
      '<div id="alphabet">' + alphabet(catalogBrands()) + "</div>",
    );
  else if (route === "brand") {
    const list = products.filter((p) => norm(p.brand) === norm(id)).sort((a,b)=>Number(!!b.supply)-Number(!!a.supply)),
      origin = Object.keys(factories).find((c) => factories[c].includes(id));
    main.innerHTML = page(
      esc(id),
      `<p>${origin || ""} ${id === "Imola" ? ' · Cooperativa Ceramica d’Imola</p><h2>X-ROCK</h2><p>Керамогранит под камень в четырёх оттенках. В каталоге представлен формат 60 × 120 см.</p><p><a class="primary" href="#catalog?brand=Imola">Подобрать по характеристикам</a> <a class="underline" href="/portfolio/pokolenie-plitki/references/imola-x-rock.pdf" target="_blank">Каталог фабрики в PDF</a>' : id === "Florim" ? " · Керамогранит с фактурой мрамора." : id === "Equipe" ? " · Глазурованная настенная керамика Artisan." : ""}</p>${list.length ? cards(groupedCatalog(list)) : "<p>Позиции этой фабрики пока не добавлены в макет.</p>"}<p></p>${formButton("Запросить подбор")}`,
    );
  } else if (route === "work") main.innerHTML = page("Интерьеры", roomList());
  else if (route === "room" && rooms[id]) {
    const [, title, points] = rooms[id], credit = projectCredit(id);
    const photo = credit ? `<figure class="gtProject">${gtRoom(id)}${credit}</figure>` : gtRoom(id);
    main.innerHTML = page(title, points.length
      ? `<div class="split">${photo}<div><h2>Материалы интерьера</h2><p>Нажмите на метку, чтобы посмотреть материал.</p>${cards(points.map(([key]) => item(key)))}</div></div>`
      : photo);
  }
  else if (route === "sale") main.innerHTML = offers.length ? specials() : page("Акции","<p>Сейчас нет действующих предложений.</p>");
  else if (route === "salon") main.innerHTML = showroomBlock(true);
  else if (route === "profile") {
    main.innerHTML=page('Справка покупателя',demoGuide());
  } else if (['privacy','consent','cookies','terms'].includes(route)){
    main.innerHTML=page(esc(gt.pages[route].title),'<div class="copy"></div>');
  } else if (Object.hasOwn(pages, route))
    main.innerHTML = page(
      esc(gt.pages[route]?.title||pages[route][0]),
      '<div class="copy"><p>' + "" + "</p></div>" + formButton(),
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
  if(route==="product") catalogReturn();
  initialQty();watchProducts();
  deskSelect();
  const destination = route + "/" + id;
  if (main.dataset.destination && main.dataset.destination !== destination &&
      !reduceMotion.matches && route !== "manager" && route !== "home") {
    main.firstElementChild?.animate(
      [{opacity:.94},{opacity:1}],
      {duration:170,easing:"cubic-bezier(.32,0,.18,1)"}
    );
  }
  const changed=main.dataset.destination&&main.dataset.destination!==destination;main.dataset.destination=destination;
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
  if(!sectionId&&changed)window.scrollTo({top:0,behavior:"instant"});
  mountShowroom(route, id);
  applySEO(route, id, query); gtPage(path,query);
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
  setupSections();if(sectionId)requestAnimationFrame(()=>goSection(sectionId));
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
  if(gt.member){for(const [query,value] of [['#request input:first-of-type,#basketForm [name=name]',gt.member.name],['input[type=tel]',gt.member.phone],['input[type=email]',gt.member.email]]){const field=dialog.querySelector(query);if(field&&!field.value&&value)field.value=value}}
}
function request(id, title) {
  const p = item(id);
  modal(
    `<h2>${esc(title)}</h2><button class="openLiveChat" type="button">Написать в чат</button><p>${p ? esc([productName(p), p.attrs.Артикул, currentToneSafe(p)].filter(Boolean).join(" · ")) : ""}</p><p>Демоверсия. Отправка отключена.</p><form inert autocomplete="off" id="request" data-id="${id}"><label>Имя<input required autocomplete="off"></label><label>Телефон<input type="tel" required pattern="(?:[^0-9]*[0-9]){7,15}[^0-9]*" title="Укажите номер телефона"></label><label>Электронная почта<input type="email"></label><label>Комментарий<textarea></textarea></label><label class="requestConsent"><input type="checkbox" required><span>Даю ${link("consent", "согласие на обработку персональных данных")}</span></label><p>${link("privacy", "Политика конфиденциальности")}</p><button class="primary" type="button" disabled>Отправка отключена</button></form>`,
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

  if ("pin" in d) {
    const product = item(d.pin);
    if (el.closest("main > .hero #pins")) openHeroPreview(product, el);
    else openQuickView(product);
  }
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
    else $("#alphabet").innerHTML = alphabet(catalogBrands());
  }
  if ("view" in d) syncCatalogDensity(true);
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
      localStorage.setItem("gt-consent", "necessary");localStorage.setItem("gt-banner-accepted","1");
    } catch {}
    dialog.close();
    $("#notice")?.remove();
  }
});
let suggestTimer;
search.oninput=()=>{
  clearTimeout(suggestTimer);
  if(!search.value.trim()) {$("#suggest").hidden=true;return}
  suggestTimer=setTimeout(()=>{if(document.activeElement===search) suggest()},130);
};
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === "search") {
    clearTimeout(suggestTimer);
    const q=search.value.trim();
    const target="#catalog"+(q?"?"+new URLSearchParams({q}):"");
    location.hash=target;
    $("#suggest").hidden = true;
  }
});
document.addEventListener("keydown", (e) => {
  if (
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
setupMobileMenu();setupSections();if(!offers.length)document.querySelectorAll('a[href="#sale"]').forEach(el=>el.hidden=true);
setupEffects();
const initialHome = (location.hash.slice(1) || document.body.dataset.route || "home") === "home";
render();


function showCookieNotice(){
 const banner=document.getElementById('notice')
 if(!banner)return
 const preview=new URLSearchParams(location.search).has('cookie-preview')
 let accepted=false
 try{accepted=localStorage.getItem('gt-banner-accepted')==='1'}catch{}
 banner.hidden=accepted&&!preview
}
showCookieNotice()
window.addEventListener('pageshow',showCookieNotice)
window.addEventListener('storage',e=>{if(e.key==='gt-banner-accepted')showCookieNotice()})

