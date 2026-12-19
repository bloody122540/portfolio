const $ = (s) => document.querySelector(s),
  main = $("main"),
  mega = $("#mega"),
  dialog = $("dialog"),
  search = $("#search input");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const link = (url, title) => `<a href="#${url}">${title}</a>`;
const stockDay = 86400000;
function publicStock(p, now=Date.now()) {
  const age=now-Number(p.stockAt)*1000;
  return Number.isFinite(p.stock) && age>=0 && age<stockDay ? p.stock : null;
}
function usuallyStocked(p) {
  if (p.stock != null) return false;
  const brand = String(p.brand || "").trim();
  return (p.cat === 8 && /^hi *wood$/i.test(brand)) || (p.cat === 9 && /^neexy$/i.test(brand));
}
function availabilityText(p) {
  const qty = publicStock(p);
  if (qty != null) return qty > 0 ? "В наличии" : "Нет в наличии";
  return usuallyStocked(p) ? "Обычно в наличии" : "По запросу";
}
const stockLabel = p => {
  const qty = publicStock(p);
  const state = qty == null ? (usuallyStocked(p) ? "usual" : "pending") : qty > 0 ? "available" : "empty";
  const label = state === "available" ? "В наличии · " + areaText(qty) + " " + esc(p.unit)
    : state === "pending" ? "Наличие по запросу" : availabilityText(p);
  const until = qty == null ? "" : ' data-valid-until="' + (p.stockAt*1000 + stockDay) + '"';
  return '<small class="availability" data-stock-state="' + state + '"' + until + '>' + label + '</small>';
};
{
  let timer;
  function checkAvailability() {
    clearTimeout(timer);
    const now=Date.now();
    let next=Infinity;
    for(const p of products) {
      if(publicStock(p,now)!=null) next=Math.min(next,p.stockAt*1000+stockDay);
    }
    for(const el of document.querySelectorAll(".availability[data-valid-until]")) {
      if(+el.dataset.validUntil>now)continue;
      el.removeAttribute("data-valid-until");
      el.dataset.stockState="pending";
      el.textContent="Наличие по запросу";
      for(const field of el.closest(".detail,.quickView")?.querySelectorAll(".productSpecs .line,.quickSpecs dt")||[]) {
        const name=field.matches("dt")?field:field.firstElementChild;
        if(name?.textContent==="Наличие"&&name.nextElementSibling)name.nextElementSibling.textContent="По запросу";
      }
    }
    document.dispatchEvent(new Event("gt:availability"));
    if(Number.isFinite(next))timer=setTimeout(checkAvailability,Math.max(1,next-now+5));
  }
  window.addEventListener("pageshow",checkAvailability);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkAvailability()});
}
const money = (p) => p.price == null ? "Цена по запросу" : p.price.toLocaleString("ru") + " ₽ / " + p.unit;
const texture = (p) => p.supply&&!p.photos?.length ? '<span class="gtTypeCover"><strong>'+esc(p.brand)+'</strong>'+esc(p.name)+'</span>' :
  p.photos?.length
    ? `<img class="texture" loading="lazy" decoding="async" src="${esc(tilePhoto(p.photos[0]))}" alt="${esc(productName(p))}">`
    : `<span class="texture" style="background:${p.pic.startsWith("#") ? p.pic : p.pic === "linen" ? "repeating-linear-gradient(86deg,#cbbca5,#e8e1d6 2px,#d8cbb8 4px)" : "center/cover url(" + tilePhoto("/portfolio/pokolenie-plitki/assets/" + p.pic + ".webp") + ")"}"></span>`;
function whiteNotice(p){
 return p.brand==='MILQ'&&p.name==='Extra White'?'<p class="whiteNotice">Для потолков · Только ультрабелый</p>':''
}
function isTileCard(p) {
  return p.kind === "tile" || [0, 1, 2].includes(p.cat);
}
function cardCaption(p) {
  const maker = esc([p.brand,p.country].filter(Boolean).join(" · "));
  const title = materialTitle(p);
  if (!isTileCard(p)) return '<small>'+maker+'</small><b>'+esc(title)+'</b><small class="gtItemMeta">'+(gtMetal.isProfile(p)&&p.attrs?.Артикул?esc('Арт. '+p.attrs.Артикул):esc(materialInfo(p)))+'</small>'+money(p)+stockLabel(p);
  const size = String(p.attrs?.Формат || "").trim();
  const sku = p.attrs?.Артикул;
  const name = size && title.endsWith(size) ? title.slice(0, -size.length).trim() || title : title;
  const finish = [p.attrs?.Поверхность, p.color].filter(Boolean).map(esc).join("&nbsp;· ");
  const format = name !== title ? '<span class="stoneMeasure">'+esc(size)+'</span>' : "";
  const info = format + (finish ? '<span>'+finish+'</span>' : "");
  const code = sku ? '<span>Арт. '+esc(sku)+'</span>' : "";
  return '<small class="stoneMark"><span>'+maker+'</span>'+code+'</small><b>'+esc(name)+'</b><small class="gtItemMeta">'+info+'</small><span class="stoneCost">'+money(p)+stockLabel(p)+'</span>';
}
const card = (p) =>
  `<article class="card productTile">${previewFinish(p)}<a href="#product/${p.id}">${cardCaption(p)}${tones(p).length ? '<span class="finishMore">Подробнее о материале</span>' : ""}</a>${
    [4, 5].includes(p.cat)
      ? `<details class="materialSpecs"><summary>Характеристики</summary><dl>${Object.entries(
          p.attrs || {},
        )
          .map(([key, value]) => `<dt>${esc(key)}</dt><dd>${esc(value)}</dd>`)
          .join("")}</dl></details>`
      : ""
  }${p.brand==="MILQ"&&p.name==="Extra White"?whiteNotice(p):sampleButton(p)}${productPurchase(p,true,isTileCard(p))}</article>`;
const cards = (items) =>
  '<div class="grid">' + items.slice(0,12).map(card).join("") + '</div>' +
  (items.length>12 ? '<button class="moreProducts" type="button" data-items="'+items.slice(12).map(p=>encodeURIComponent(p.id)).join(" ")+'">Показать ещё</button>' : "");
function appendProducts(button) {
  if (!button.isConnected) return;
  const ids=button.dataset.items.split(" ");
  const batch=ids.splice(0,12).map(id=>item(decodeURIComponent(id))).filter(Boolean);
  button.previousElementSibling.insertAdjacentHTML("beforeend",batch.map(card).join(""));
  productObserver?.unobserve(button);
  if (!ids.length) return button.remove();
  button.dataset.items=ids.join(" ");
  productObserver?.observe(button);
}
const productObserver=typeof IntersectionObserver==="undefined"?null:new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting) appendProducts(entry.target);
},{rootMargin:"450px"});
function watchProducts(){
  productObserver?.disconnect();
  main.querySelectorAll(".moreProducts").forEach(b=>productObserver?.observe(b));
}
document.addEventListener("click",e=>{
  const button=e.target.closest(".moreProducts");
  if(button)appendProducts(button);
});
const formButton = (label = "Связаться с менеджером", id = "") =>
  `<button class="primary" data-form="${id}">${label}</button>`;
const roomImage = (i) =>
  `<img loading="lazy" decoding="async" src="${rooms[i][3]||"/portfolio/pokolenie-plitki/assets/room"+i+".webp"}" alt="${rooms[i][1]}">`;
let slide = 0,
  category = 0,
  country = "",
  letter = "",
  filterOpen = false;
const roomList = () =>
  '<div class="grid">' +
  rooms
    .map(
      ([type, name], i) =>
        `<a class="card" href="#room/${i}"><span class="roomCrop">${roomImage(i)}</span><b>${type} · ${name}</b></a>`,
    )
    .join("") +
  "</div>";
function home() {
  return `<div class="hero">${rooms.map((r, i) => `<img class="scene" fetchpriority="${i ? 'low' : 'high'}" src="${r[3]||"/portfolio/pokolenie-plitki/assets/preview/room"+i+".webp"}" alt="${r[1]}" draggable="false">`).join("")}<div class="shade"></div><div class="intro"><h1>${gt.hero}</h1><div class="heroActions"><a class="primary catalogCTA" href="#catalog">Подобрать материалы</a><button class="sellerLink" data-form="">Связаться с продавцом</button></div></div><div id="pins"></div><div class="controls"><a href="#work">Интерьеры</a><button class="mobileSeller" data-form="">Связаться с продавцом</button></div></div>${homeSections()}`;
}
const roomScreen=matchMedia('(min-width: 700px), (min-width: 600px) and (min-height: 760px)')
const roomPhone=/iPhone|iPod|Android.+Mobile|Windows Phone/i.test(navigator.userAgent)
const roomAllowed=()=>roomScreen.matches&&!roomPhone&&!(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<540)
const roomSource=new URL('../',document.currentScript.src)
function roomAssets(){
  if(document.getElementById('gt-room-js'))return
  const css=document.createElement('link'),script=document.createElement('script')
  css.rel='stylesheet'
  css.href=new URL('renovation.css?v=center17a',roomSource)
  script.id='gt-room-js'
  script.src=new URL('js/renovation.js?v=center17a',roomSource)
  if(location.hash==='#section-interiors'&&matchMedia('(prefers-reduced-motion: reduce)').matches){
    const ready=el=>new Promise(resolve=>el.addEventListener('load',resolve,{once:true}))
    Promise.all([ready(css),ready(script)]).then(()=>requestAnimationFrame(()=>{
      if(location.hash==='#section-interiors'&&document.activeElement?.matches('gt-room')&&typeof goSection==='function')goSection('interiors',false)
    }))
  }
  document.head.append(css,script)
}
function attachRoom(){
  const listing=main.querySelector('.gtInteriors')
  if(!listing)return
  const scene=main.querySelector('gt-room')
  if(!roomAllowed()){
    scene?.remove()
    listing.id='interiors'
  }else if(!scene){
    roomAssets()
    listing.removeAttribute('id')
    listing.before(Object.assign(document.createElement('gt-room'),{id:'interiors',className:'wrap'}))
  }
}
roomScreen.addEventListener('change',attachRoom)
function homeSections() {
  const withRoom=roomAllowed()
  if(withRoom)roomAssets()
  return `${materials()}
<section class="wrap"><h2>Популярные материалы</h2>${cards([7, 13, "x-rock-12b", 10].map(item).filter(Boolean))}</section>
${specials()}
${withRoom?'<gt-room class="wrap" id="interiors"></gt-room>':''}<section class="wrap gtInteriors"${withRoom?'':' id="interiors"'}><h2>Интерьеры</h2>${roomList()}</section>
${buyerGuide()}${showroomBlock()}${faq()}${testimonials()}${logos()}
`.replace(/src="\/portfolio\/pokolenie-plitki\/assets\/((?:room|material)\d)\.webp"/g,
    'src="/portfolio/pokolenie-plitki/assets/preview/$1.webp" srcset="/portfolio/pokolenie-plitki/assets/preview/$1-small.webp 768w, /portfolio/pokolenie-plitki/assets/preview/$1.webp 1536w" sizes="(max-width:760px) 100vw, 50vw"')
  ;
}
let heroTimer;
function scheduleHero() {
  clearTimeout(heroTimer);
  const hero = document.querySelector("main > .hero");
  if (!hero || document.hidden) return;
  heroTimer = setTimeout(() => {
    if (!hero.isConnected) return;
    if (dialog.open || !mega.hidden || heroPress || hero.matches(":has(.pin:hover, .pin:focus-visible)"))
      return scheduleHero();
    showSlide(1);
  }, 5000);
}
document.addEventListener("visibilitychange", scheduleHero);
function showSlide(delta = 0) {
  scheduleHero();
  slide = (slide + delta + rooms.length) % rooms.length;
  const hero = main.querySelector(".hero");
  const pictures = [...hero.querySelectorAll(".scene:not([data-outgoing])")];
  const previous = pictures.find(el => el.classList.contains("on"));
  if (previous && previous !== pictures[slide] && !reduceMotion.matches) {
    const layer = previous.cloneNode(false);
    layer.dataset.outgoing = "";
    layer.classList.remove("on");
    layer.setAttribute("aria-hidden","true");
    pictures.at(-1).after(layer);
    const fade = layer.animate([{opacity:1},{opacity:0}], {
      duration:950, fill:"both", easing:"cubic-bezier(.36,0,.2,1)"
    });
    fade.onfinish = fade.oncancel = () => layer.remove();
  }
  pictures.forEach((el,i) => el.classList.toggle("on",i===slide));
  $("#pins").innerHTML = rooms[slide][2]
    .map(
      ([id, x, y], i) =>
        `<button class="pin" data-pin="${esc(id)}" aria-haspopup="dialog" aria-label="${esc(item(id).name)}"><span>${esc(item(id).name)}</span>+</button>`,
    )
    .join("");
  positionPins();
}
function positionPins() {
  const hero = $(".hero");
  if (!hero) return;
  const w = hero.clientWidth,
    h = hero.clientHeight,
    m = w <= 700,
    photo=hero.querySelector('.scene.on'),ratio=photo?.naturalWidth/photo?.naturalHeight||1.5,
    W = Math.max(w, h * ratio),
    H = W / ratio;
  document.querySelectorAll(".pin").forEach((el, i) => {
    const [, x, y] = rooms[slide][2][i];
    el.style.left =
      Math.max(
        28,
        Math.min(w - 32, (W * x) / 100 - (W - w) * (m ? 0.62 : 0.5)),
      ) + "px";
    el.dataset.materialY = (H * y) / 100 - (H - h) / 2;
    el.style.top =
      Math.min(
        h - 91,
        Math.max(
          w <= 760 ? 390 : document.querySelector("header").offsetHeight + 24,
          Number(el.dataset.materialY),
        ),
      ) + "px";
  });
}
window.addEventListener("resize", positionPins);
const brandLink = (b) => link("brand/" + encodeURIComponent(b==="MILQ"&&gt.pages["brand/Milq"]?"Milq":b), esc(b));
const alphabet = (list, renderBrand = brandLink) =>
  `<div class="chips">${["", ...new Set(list.map((b) => b[0]).sort())].map((l) => `<button class="${letter === l ? "active" : ""}" data-letter="${esc(l)}">${esc(l) || "Все"}</button>`).join("")}</div><div class="columns list">${list
    .filter((b) => b.startsWith(letter))
    .sort()
    .map(renderBrand)
    .join("")}</div>`;
let menuBrand = "", menuSection="", menuSectionCat=null, menuSubgroups=null;
function filterMenuSections(list){
  return menuSection&&menuSubgroups?list.filter(p=>menuSubgroups.byProduct.get(p)===menuSection):list;
}
function syncMenuSelection() {
  const params = new URLSearchParams();
  if (country) params.set("country", country);
  if (menuBrand) params.set("brand", menuBrand);
  if(menuSection)params.set("section",menuSection);
  const target = "#catalog/" + category + (params.size ? "?" + params : "");
  const action = $("#applyCatalog");
  action.href = target;
  const selection=filterMenuSections(products.filter(p=>inDepartment(p,category)&&(!country || p.country===country)&&(!menuBrand || p.brand===menuBrand)));
  action.textContent="Показать "+catalogCount(groupedCatalog(selection).length);
  action.classList.toggle("ready", Boolean(menuBrand));
  $("#menuSelection").textContent = [menuSection,country,menuBrand]
    .filter(Boolean)
    .join(" · ");
  $("#clearMaker").hidden = !menuBrand;
  mega
    .querySelectorAll("[data-maker]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.maker === menuBrand),
    );
}
function makerChoice(name) {
  return (
    '<button type="button" data-maker="' +
    esc(name) +
    '" aria-pressed="false">' +
    esc(name) +
    "</button>"
  );
}
function toggleMenu(open) {
  mega.hidden = !open;
  $("#toggle").setAttribute("aria-expanded", open);
  if (open) {
    const active = main.querySelector(".cfTabs [aria-current]")?.dataset.dept;
    if(active) {
      category=Number(active);
      menuSectionCat=category;
      menuSection=main.querySelector('.cfSections [aria-pressed="true"]')?.dataset.sectionValue||"";
      const picked = name=>[...main.querySelectorAll('#facets input:checked')].filter(el=>el.name===name);
      country=picked("Страна").length===1?picked("Страна")[0].value:"";
      menuBrand=picked("Производитель").length===1?picked("Производитель")[0].value:"";
      letter="";
    }
    drawMenu();
    mega.scrollTop = 0;
  }
}
function drawMenu(animate=true) {
  const menuRows=menuDepartments();
  if(!menuRows.length)return;
  if (!menuRows.some(r=>r.id===category)) { category=menuRows[0].id; country=menuBrand=""; }
  const off=menuRows.find(r=>r.id===category).off;
  if(off.includes("Страна")) country="";
  if(off.includes("Производитель")) menuBrand="";
  if(menuSectionCat!==category)menuSection="";
  menuSectionCat=category;
  const allGoods=products.filter(p=>inDepartment(p,category));
  menuSubgroups=catalogSections(allGoods,String(category),menuSection);
  menuSection=menuSubgroups?.selected[0]||"";
  const goods=filterMenuSections(allGoods);
  const countries=[...new Set(goods.map(p=>p.country).filter(Boolean))].sort();
  if(!countries.includes(country))country="";
  const list=[...new Set(goods.filter(p=>!country||country===p.country).map(p=>p.brand).filter(Boolean))];
  if(!list.some(b=>b.startsWith(letter)))letter="";
  mega.innerHTML = `<div class="list"><div class="mobile"><a href="#work">Интерьеры</a>${offers.length?'<a href="#sale">Акции</a>':''}<a href="#salon">Шоурум</a></div><h3>Материалы</h3>${menuRows.map(({name:c,id:i}) => `<button class="${category === i ? "active" : ""}" data-cat="${i}" aria-pressed="${category===i}">${c}</button>`).join("")}${link("catalog", "Весь каталог")}</div><div id="choices"><h3>${esc(categories[category])}</h3>${catalogSectionsHtml(menuSubgroups)}${countries.length && !off.includes('Страна') ? '<div class="chips">' + ["", ...countries].map((c) => `<button class="${country === c ? "active" : ""}" data-country="${esc(c)}" aria-pressed="${country===c}">${esc(c) || "Все страны"}</button>`).join("") + "</div>" : ""}${off.includes("Производитель") ? "" : list.length ? "<b>По производителю</b>" + (list.length>6 ? alphabet(list,makerChoice) : '<div class="columns list">'+list.sort().map(makerChoice).join("")+"</div>") : "<p>Список поставщиков уточняется</p>"}<div class="menuApply"><div class="menuSummary"><span id="menuSelection" aria-live="polite"></span><button id="clearMaker" aria-label="Снять выбор производителя" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><a id="applyCatalog" class="primary">Показать товары</a></div></div>`;
  if (!list.includes(menuBrand)) menuBrand = "";
  for(const button of mega.querySelectorAll('[data-section-value]')) button.onclick=e=>{
    e.stopPropagation();
    clearTimeout(menuDelay);
    menuSection=button.dataset.sectionValue;
    letter="";
    drawMenu(false);
    mega.querySelector('.cfSections [aria-pressed="true"]')?.focus({preventScroll:true});
  };
  catalogCompactSections(mega);
  dressMenu(animate);
  syncMenuSelection();
}
const norm = (s) => String(s).toLowerCase().replaceAll("ё", "е");
const matches = (p, q) => productScore(p, q) > 0;
function fields(p) {
  return {
    Категория: categories[p.cat],
    Страна: p.country,
    Производитель: p.brand,
    Цвет: p.color,
    Единица: p.unit,
    ...p.attrs,
    Наличие: availabilityText(p),
    Образец: p.sample ? "В салоне" : "",
  };
}
const savedCatalogs = new Map();
const catalogWidths = [matchMedia("(min-width: 1101px)"),matchMedia("(min-width: 701px)")];
let catalogDense = false;
try { catalogDense = sessionStorage.getItem("gtCatalogDense") === "1"; } catch {}
function syncCatalogDensity(toggle = false) {
  const button = main.querySelector("button[data-view]");
  const results = main.querySelector("#results");
  if (!button || !results) return;
  if (toggle) {
    catalogDense = !catalogDense;
    try { sessionStorage.setItem("gtCatalogDense",catalogDense ? "1" : "0"); } catch {}
  }
  const normal = catalogWidths[0].matches ? 3 : catalogWidths[1].matches ? 2 : 1;
  const target = normal + (catalogDense ? 0 : 1);
  results.classList.toggle("denseGrid", catalogDense);
  results.style.setProperty("--catalog-columns", normal + Number(catalogDense));
  button.title = target === 1 ? "Показывать по одной карточке в ряд" : "Показывать по " + target + " карточки в ряд";
  button.setAttribute("aria-label",button.title);
  button.setAttribute("aria-pressed",String(catalogDense));
  const icon = button.firstElementChild;
  icon.style.gridTemplateColumns = "repeat(" + target + ",1fr)";
  icon.innerHTML = "<i></i>".repeat(target * (target > 2 ? 3 : 2));
}
for (const mq of catalogWidths) mq.addEventListener("change",()=>syncCatalogDensity());
let menuDelay;
mega.addEventListener("pointerover", (e) => {
  const tab = e.target.closest("[data-cat]");
  clearTimeout(menuDelay);
  if (
    e.pointerType === "mouse" &&
    innerWidth > 700 &&
    tab &&
    !menuBrand &&
    +tab.dataset.cat !== category
  )
    menuDelay = setTimeout(() => {
      if (!mega.hidden && tab.isConnected && tab.matches(":hover")) {
        category = +tab.dataset.cat;
        country = letter = "";
        drawMenu();
      }
    }, 140);
});

function buyerGuide() {
  const steps = [
    [
      "Выберите материалы",
      "Посмотрите коллекции в каталоге. Сравните цвета, размеры и фактуры, сохраните названия или артикулы.",
      '<a href="#catalog">Открыть каталог</a>',
    ],
    [
      "Обсудите проект",
      "Сообщите продавцу размеры помещения и бюджет. Поможем подобрать сочетания, рассчитать количество и проверить наличие.",
      '<button data-form="">Связаться с продавцом</button>',
    ],
    [
      "Подтвердите заказ",
      "Сверьте артикулы, количество и итоговую стоимость с менеджером. Согласуйте способ оплаты, адрес и дату доставки.",
      '<a href="#salon/map">Контакты салона</a>',
    ],
  ];
  const terms = [
    [
      "Оплата",
      "Принимаем наличную и безналичную оплату. Для оплаты по счёту передайте менеджеру реквизиты.",
      "M3 5h18v14H3z M3 10h18M6 15h4",
    ],
    [
      "Доставка",
      "Доставляем по Москве и области. Стоимость и срок рассчитаем по адресу и объёму заказа. Подъём согласуйте заранее.",
      "M2 17V5h12v12H8M14 9h4l4 5v3h-2M14 17h2M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    ],
    [
      "Условия для клиентов",
      "Покупаете повторно или подбираете материалы для всего проекта? Уточните у продавца действующие акции и индивидуальные условия.",
      "M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z",
    ],
    [
      "Документы и возврат",
      "При покупке выдаём документы об оплате. Вопросы обмена, возврата и качества решаем в соответствии с законодательством РФ.",
      "M5 2h10l4 4v16H5z M14 2v5h5M8 11h8M8 15h6",
    ],
  ];
  return `<section class="wrap buying" id="buyers" tabindex="-1" aria-labelledby="buyerTitle">
    <h2 id="buyerTitle">Покупателям</h2>
    <ol aria-label="Как оформить заказ">${steps
      .map(
        ([title, text, action], i) => `
      <li><div class="buyPhoto"><img loading="lazy" src="/portfolio/pokolenie-plitki/assets/buy-step-${i}.webp" width="892" height="506" alt=""></div>
      <h3>${title}</h3><p>${text}</p>${action}</li>`,
      )
      .join("")}</ol>
    <div class="buyTerms">${terms
      .map(
        ([title, text, path], i) => `
      <div><button type="button" aria-expanded="false" aria-controls="term-${i}">${icon(path)}${title}${icon("M4 8l8 8 8-8")}</button>
      <div class="termAnswer" id="term-${i}" inert><div><p>${text}</p></div></div></div>`,
      )
      .join("")}</div>
  </section>`;
}
document.addEventListener("click", (event) => {
  const trigger = event.target.closest(".buyTerms button");
  if (!trigger) return;
  const expand = trigger.getAttribute("aria-expanded") !== "true";
  trigger.setAttribute("aria-expanded", String(expand));
  trigger.nextElementSibling.inert = !expand;
});




