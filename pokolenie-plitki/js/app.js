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
const stockLabel = (p) =>
  p.stock == null
    ? ""
    : `<small class="availability">${p.stock > 0 ? "В наличии · " + p.stock + " " + p.unit : "Нет в наличии"}</small>`;
const money = (p) => p.price == null ? "Цена по запросу" : p.price.toLocaleString("ru") + " ₽ / " + p.unit;
const texture = (p) => p.supply&&!p.photos?.length ? '<span class="gtTypeCover"><strong>'+esc(p.brand)+'</strong>'+esc(p.name)+'</span>' :
  p.photos?.length
    ? `<img class="texture" src="${esc(p.photos[0])}" alt="${esc(productName(p))}">`
    : `<span class="texture" style="background:${p.pic.startsWith("#") ? p.pic : p.pic === "linen" ? "repeating-linear-gradient(86deg,#cbbca5,#e8e1d6 2px,#d8cbb8 4px)" : "center/cover url(/portfolio/pokolenie-plitki/assets/" + p.pic + ".webp)"}"></span>`;
function whiteNotice(p){
 return p.brand==='MILQ'&&p.name==='Extra White'?'<p class="whiteNotice">Для потолков · Только ультрабелый</p>':''
}
const card = (p) =>
  `<article class="card productTile">${previewFinish(p)}<a href="#product/${p.id}"><small>${esc([p.brand,p.country].filter(Boolean).join(" · "))}</small><b>${esc(materialTitle(p))}</b><small class="gtItemMeta">${esc(materialInfo(p))}</small>${money(p)}${stockLabel(p)}${tones(p).length ? '<span class="finishMore">Подробнее о материале</span>' : ""}</a>${
    [4, 5].includes(p.cat)
      ? `<details class="materialSpecs"><summary>Характеристики</summary><dl>${Object.entries(
          p.attrs || {},
        )
          .map(([key, value]) => `<dt>${esc(key)}</dt><dd>${esc(value)}</dd>`)
          .join("")}</dl></details>`
      : ""
  }${p.brand==="MILQ"&&p.name==="Extra White"?whiteNotice(p):sampleButton(p)}${productPurchase(p,true)}</article>`;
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
  css.href=new URL('renovation.css?v=flowroom1',roomSource)
  script.id='gt-room-js'
  script.src=new URL('js/renovation.js?v=gt15m',roomSource)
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
        `<button class="pin" data-pin="${id}" aria-haspopup="dialog" aria-label="${esc(item(id).name)}"><span>${item(id).name}</span>+</button>`,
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
let menuBrand = "";
function syncMenuSelection() {
  const params = new URLSearchParams();
  if (country) params.set("country", country);
  if (menuBrand) params.set("brand", menuBrand);
  const target = "#catalog/" + category + (params.size ? "?" + params : "");
  const action = $("#applyCatalog");
  action.href = target;
  action.classList.toggle("ready", Boolean(menuBrand));
  $("#menuSelection").textContent = [country, menuBrand]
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
    drawMenu();
    mega.scrollTop = 0;
  }
}
function drawMenu() {
  const menuRows=liveStructure().rows.filter(r=>r.menu&&products.some(p=>inDepartment(p,r.id)));
  if(!menuRows.length)return;
  if (!menuRows.some(r=>r.id===category)) { category=menuRows[0].id; country=menuBrand=""; }
  const off=menuRows.find(r=>r.id===category).off;
  if(off.includes("Страна")) country="";
  if(off.includes("Производитель")) menuBrand="";
  const goods=products.filter(p=>inDepartment(p,category));
  const countries=[...new Set(goods.map(p=>p.country).filter(Boolean))].sort();
  if(!countries.includes(country))country="";
  const list=[...new Set(goods.filter(p=>!country||country===p.country).map(p=>p.brand).filter(Boolean))];
  if(!list.some(b=>b.startsWith(letter)))letter="";
  mega.innerHTML = `<div class="list"><div class="mobile"><a href="#work">Интерьеры</a>${offers.length?'<a href="#sale">Акции</a>':''}<a href="#salon">Шоурум</a></div><h3>Материалы</h3>${menuRows.map(({name:c,id:i}) => `<button class="${category === i ? "active" : ""}" data-cat="${i}">${c}</button>`).join("")}${link("catalog", "Весь каталог")}</div><div id="choices"><h3>${categories[category]}</h3>${countries.length && !off.includes('Страна') ? '<div class="chips">' + ["", ...countries].map((c) => `<button class="${country === c ? "active" : ""}" data-country="${esc(c)}">${esc(c) || "Все страны"}</button>`).join("") + "</div>" : ""}${category === 7 ? "<h3>Затирки</h3>Полимерные · Эпоксидные<h3>Клей</h3>Для обоев, керамогранита, лепнины, универсальный" : ""}${off.includes("Производитель") ? "" : list.length ? "<b>По производителю</b>" + alphabet([...new Set(list)], makerChoice) : "<p>Список поставщиков уточняется</p>"}<div class="menuApply"><div class="menuSummary"><span id="menuSelection" aria-live="polite"></span><button id="clearMaker" aria-label="Снять выбор производителя" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><a id="applyCatalog" class="primary">Показать товары</a></div></div>`;
  if (!list.includes(menuBrand)) menuBrand = "";
  dressMenu();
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
    Наличие:
      p.stock == null
        ? "Уточнить"
        : p.stock > 0
          ? "В наличии"
          : "Нет в наличии",
    Единица: p.unit,
    ...p.attrs,
    Образец: p.sample ? "В салоне" : "Уточнить",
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
function catalog(cat, params) {
  const key = location.hash || document.body.dataset.route,
    special = ["3", "4", "5"].includes(cat);
  filterOpen = special && !matchMedia('(max-width: 700px)').matches;
  const q = params.get("q") || "",
    place = params.get("country"),
    brand = params.get("brand");
  const pool = ranked(q).filter(
    (p) =>
      (cat === "" || inDepartment(p,+cat)) &&
      (!place || p.country === place) &&
      (!brand || norm(p.brand) === norm(brand)),
  );
  const off=disabledFilters(cat);
  const keys = [...new Set(pool.flatMap((p) => Object.keys(fields(p))))].filter(
    (k) => !off.includes(k) && k !== "Артикул" && (cat === "" || k !== "Категория"),
  );
  const preferred=cat==='9'?['Материал','Тип','Формат','Цвет']:cat==='8'?['Тип','Формат','Материал']:['Производитель','Формат','Поверхность','Эффект','Материал','Тип']
  const orderOf=k=>preferred.includes(k)?preferred.indexOf(k):100
  keys.sort((a,b)=>orderOf(a)-orderOf(b))
  main.innerHTML = page(
    cat === "" ? "Каталог материалов" : categories[cat],
    `<div class="infoHits">${infoLinks(q)}</div><p>${esc([q, place, brand].filter(Boolean).join(" · "))}</p><small>Уточняйте цены и наличие при заказе</small><div class="chips categoryChoices">${categories.map((c, i) => !products.some(p=>inDepartment(p,i))?'':'<a href="#catalog/' + i + '" ' + (String(i) === cat ? 'aria-current="page"' : "") + ">" + c + "</a>").join("")}</div><div class="layout ${special ? "finishLayout" : ""}">${filterMarkup(keys, pool, special)}<div><div class="row"><b id="count"></b><button type="button" data-view aria-label="Изменить число карточек в ряду" aria-controls="results"><span aria-hidden="true"></span></button><select aria-label="Сортировка"><option value="">По умолчанию</option><option value="1">Сначала дешевле</option><option value="-1">Сначала дороже</option><option value="name">По названию</option><option value="purpose">По назначению</option><option value="stock">Сначала в наличии</option></select></div><div class="quickTools"><input id="within" type="search" placeholder="Поиск в категории по названию или артикулу" aria-label="Поиск в категории"><button data-fast="Наличие">В наличии</button><button data-fast="Образец">Есть образец</button></div><div id="applied"></div><div id="results"></div></div></div>`,
  );
  syncCatalogDensity();
  if(off.includes("Цена")) document.querySelector("#min").closest("details").hidden=true;
  main.querySelectorAll("[data-fast]").forEach(b=>b.hidden=off.includes(b.dataset.fast));
  if(!document.querySelector("#facets details:not([hidden])")) document.querySelector(".filterColumn").classList.add("emptyFilters");
  function refresh() {
    const selected = {};
    document
      .querySelectorAll("aside input:checked")
      .forEach((el) => (selected[el.name] ??= []).push(el.value));
    const candidates = pool.filter(
      (p) =>
        (!$("#within").value ||
          matches(p, $("#within").value) ||
          norm(p.id).includes(norm($("#within").value))) &&
        (p.price != null || (!$("#min").value && !$("#max").value)) && p.price >= Number($("#min").value) &&
        p.price <= Number($("#max").value || Infinity),
    );
    const entries = Object.entries(selected);
    const fits = (p, skip) =>
      entries.every(
        ([k, v]) =>
          k === skip || filterValues(p, k).some((x) => v.includes(String(x))),
      );
    const result = candidates.filter((p) => fits(p));
    for (const group of document.querySelectorAll("#facets details")) {
      const inputs = group.querySelectorAll("input[type=checkbox]");
      if (!inputs.length) continue;
      const key = inputs[0].name,
        counts = new Map();
      for (const p of candidates)
        if (fits(p, key))
          for (const value of filterValues(p, key)) {
            const k = String(value);
            counts.set(k, (counts.get(k) || 0) + 1);
          }
      for (const input of inputs) {
        let badge = input.parentElement.querySelector(".facetTotal");
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "facetTotal";
          input.parentElement.append(badge);
        }
        badge.textContent = counts.get(input.value) || 0;
        input.disabled=!input.checked&&!counts.has(input.value);
      }
    }
    for (const p of result) {
      const matchesColor = (t) => selected.Цвет?.includes(t[2]);
      if (tones(p).length && selected.Цвет && !matchesColor(currentTone(p)))
        rememberTone(p, tones(p).findIndex(matchesColor));
    }
    document.querySelectorAll("#facets details").forEach((group) => {
      const n = group.querySelectorAll("input:checked").length;
      const badge = group.querySelector("summary small");
      if (badge) badge.textContent = n || "";
    });
    $("[data-show-results]").textContent = "К товарам (" + result.length + ")";
    const order = $("select").value;
    const chips = $("#applied");
    chips.replaceChildren();
    for (const n of document.querySelectorAll(
      "aside input:checked,#min,#max",
    )) {
      if (!n.value) continue;
      const button = document.createElement("button");
      button.textContent =
        (n.id === "min" ? "От " : n.id === "max" ? "До " : n.name + " · ") +
        n.value +
        " ×";
      button.onclick = () => {
        if (n.type === "checkbox") n.checked = false;
        else n.value = "";
        refresh();
      };
      chips.append(button);
    }
    for (const b of document.querySelectorAll("[data-fast]")) {
      const n = [...document.querySelectorAll("aside input")].find(
        (n) =>
          n.name === b.dataset.fast &&
          n.value === (b.dataset.fast === "Наличие" ? "В наличии" : "В салоне"),
      );
      b.disabled = !n||n.disabled;
      b.title =
        !n && b.dataset.fast === "Наличие"
          ? "В этой категории пока нет подтверждённых остатков"
          : "";
      b.setAttribute("aria-pressed", !!n?.checked);
      b.onclick = () => {
        n.checked = !n.checked;
        refresh();
      };
    }
    if ($("#sortText"))
      $("#sortText").textContent = $("select").selectedOptions[0].textContent;
    document
      .querySelectorAll(".sortBox button")
      .forEach((b, i) =>
        b.setAttribute("aria-pressed", $("select").selectedIndex === i),
      );
    savedCatalogs.set(key, {
      within: $("#within").value,
      selected,
      order,
      min: $("#min").value,
      max: $("#max").value,
    });
    if (order)
      result.sort((a, b) =>
        order === "stock"
          ? Number(b.stock > 0) - Number(a.stock > 0)
          : order === "purpose"
            ? (a.attrs.Назначение || a.attrs.Тип || "я").localeCompare(
                b.attrs.Назначение || b.attrs.Тип || "я",
                "ru",
              )
            : order === "name"
              ? a.name.localeCompare(b.name)
              : a.price == null ? (b.price == null ? 0 : 1) : b.price == null ? -1 : (a.price - b.price) * Number(order),
      );
    if(!order&&!q&&+cat===5)result.sort((a,b)=>Number(!!b.supply)-Number(!!a.supply))
    const models=groupedCatalog(result)
    $("#count").textContent = models.length===result.length?"Найдено позиций: "+result.length:"Моделей: "+models.length+" · Артикулов: "+result.length;
    $("#results").innerHTML = result.length
      ? cards(models)
      : "<p>В этой подборке пока нет товаров. Измените фильтры или запросите подбор у менеджера.</p>" +
        formButton();
    watchProducts();
  }
  const saved = savedCatalogs.get(key);
  if (saved) {
    $("#within").value = saved.within || "";
    $("#min").value = saved.min;
    $("#max").value = saved.max;
    $("select").value = saved.order;
    document
      .querySelectorAll("aside input[type=checkbox]")
      .forEach(
        (el) =>
          (el.checked = saved.selected[el.name]?.includes(el.value) || false),
      );
  }
  const withinField=$("#within")
  let pending
  withinField.oninput = ()=>{
    clearTimeout(pending)
    pending=setTimeout(()=>{if(withinField.isConnected)refresh()},120)
  }
  for (const group of document.querySelectorAll("#facets details")) {
    const labels = [...group.querySelectorAll("label")];
    if (labels.length < 7) continue;
    const input = document.createElement("input");
    input.type = "search";
    input.placeholder = "Найти в списке";
    input.className = "facetSearch";
    input.setAttribute(
      "aria-label",
      "Поиск · " + group.querySelector("summary").textContent,
    );
    group.querySelector("summary").after(input);
    input.oninput = (e) => {
      e.stopPropagation();
      labels.forEach(
        (l) =>
          (l.style.display = norm(l.querySelector("input").value).includes(norm(input.value))
            ? ""
            : "none"),
      );
    };
  }
  if (!CSS.supports("appearance","base-select")) setupSort($("select"));
  $("aside").oninput = refresh;
  $("select").onchange = refresh;
  $("[data-reset]").onclick = () => {
    $("#within").value = "";
    document.querySelectorAll(".facetSearch").forEach((n) => {
      n.value = "";
      n.oninput({ stopPropagation() {} });
    });
    if (place || brand) {
      menuBrand = country = letter = "";
      savedCatalogs.delete(key);
      const next =
        "#catalog" +
        (cat ? "/" + cat : "") +
        (q ? "?" + new URLSearchParams({ q }) : "");
      savedCatalogs.delete(next);
      location.hash = next;
      return;
    }
    document.querySelectorAll("aside input").forEach((el) => {
      if (el.type === "checkbox") el.checked = false;
      else el.value = "";
    });
    refresh();
  };
  refresh();
}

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




