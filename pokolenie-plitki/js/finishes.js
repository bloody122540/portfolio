// Демонстрационные оттенки. Для реального каталога используйте палитры производителя.
const demoTones = {
  oak: [
    ["Натуральный дуб", "#c98e53", "Дуб"],
    ["Белёный дуб", "#eadcc3", "Светлый"],
    ["Медовый дуб", "#d39b51", "Золотистый"],
    ["Серый дуб", "#a19a91", "Серый"],
    ["Орех", "#81553a", "Коричневый"],
    ["Морёный дуб", "#534238", "Тёмный"],
  ],
  vinyl: [
    ["Светлый камень", "#d9c9b2", "Бежевый"],
    ["Известняк", "#f1e9d8", "Белый"],
    ["Песчаник", "#c6a579", "Песочный"],
    ["Бетон", "#acaead", "Серый"],
    ["Тауп", "#94847b", "Коричневый"],
    ["Сланец", "#545a60", "Графитовый"],
  ],
  paint: [
    ["Оливковый шалфей", "#817d54", "Зелёный"],
    ["Мел", "#f3efe3", "Белый"],
    ["Песчаник", "#d5bf9e", "Бежевый"],
    ["Тёплый серый", "#aaa59c", "Серый"],
    ["Пудра", "#ca9d95", "Розовый"],
    ["Терракота", "#a6553c", "Терракотовый"],
    ["Эвкалипт", "#60796c", "Зелёный"],
    ["Балтика", "#365568", "Синий"],
    ["Графит", "#383c3e", "Серый"],
  ],
  linen: [
    ["Натуральный лён", "#d2bfa5", "Бежевый"],
    ["Молочный", "#f2e9db", "Белый"],
    ["Серебристый", "#bdbbb5", "Серый"],
    ["Песок", "#ba976b", "Бежевый"],
    ["Пыльная роза", "#be938a", "Розовый"],
    ["Шалфей", "#869077", "Зелёный"],
    ["Дымчатый синий", "#657988", "Синий"],
    ["Какао", "#796254", "Коричневый"],
  ],
};
demoTones["paint-satin"] = [demoTones.paint[7], ...demoTones.paint.filter((_, i) => i !== 7)];
for (const [id, first] of Object.entries({olive:5, arc:6, stripe:4})) {
  demoTones[id] = [demoTones.linen[first], ...demoTones.linen.filter((_, i) => i !== first)];
}
const choicesByProduct = new Map();
function tones(p) {
  return p.tones || (!p.local && demoTones[p.id]) || [];
}
function rememberTone(p, index) {
  choicesByProduct.set(p.id, index);
  try {
    sessionStorage.setItem("tone:" + p.id, String(index));
  } catch {}
}
function currentTone(p) {
  if (!choicesByProduct.has(p.id)) {
    try {
      choicesByProduct.set(
        p.id,
        Number(sessionStorage.getItem("tone:" + p.id)),
      );
    } catch {}
  }
  return tones(p)[choicesByProduct.get(p.id)] || tones(p)[0];
}
function filterValues(p, key) {
  if(p.hiddenFilters?.includes(key))return [];
  if(key==="Категория")return [p.cat,...(p.extraCats||[])].map(i=>categories[i]);
  return key === "Цвет" && tones(p).length
    ? [...new Set(tones(p).map((t) => t[2]))]
    : [fields(p)[key]];
}
function toneControls(p) {
  const list = tones(p);
  if (!list.length) return "";
  const active = currentTone(p);
  return (
    '<div class="tonePicker" data-palette="' +
    esc(p.id) +
    '"><div aria-live="polite">Оттенок <strong>' +
    esc(active[0]) +
    '</strong></div><div class="toneRow" role="group" aria-label="Оттенки">' +
    list
      .map(
        ([name, hex], i) =>
          '<button data-tone="' +
          i +
          '" style="--tone:' +
          hex +
          '" title="' +
          esc(name) +
          '" aria-label="' +
          esc(name) +
          '" aria-pressed="' +
          (list[i] === active) +
          '"></button>',
      )
      .join("") +
    "</div><small>Цвет и фактура в интерьере примерные. Сверьте оттенок по образцу в салоне.</small></div>"
  );
}
function paintSelection(p) {
  const active = currentTone(p);
  if (!active) return;
  document.querySelectorAll("[data-palette]").forEach((picker) => {
    if (picker.dataset.palette !== p.id) return;
    const wrap = picker.closest(".finishPreview");
    wrap.style.setProperty("--chosen", active[1]);
    picker.querySelector("strong").textContent = active[0];
    picker
      .querySelectorAll("[data-tone]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", tones(p)[+b.dataset.tone] === active),
      );
    const area = wrap.closest(".productTile,.detail");
    area
      ?.querySelectorAll("[data-color-label]")
      .forEach((n) => (n.textContent = active[2]));
  });
}
function previewFinish(p, detail = false) {
  if(!p.xrGroup && p.photos?.length)return productViewer(p,detail);
  if (tileFamily(p)) return tileFinish(p, detail);
  const viewer = hasRoom(p) ? roomViewer(p, detail) : productViewer(p, detail);
  if (![3, 4, 5].includes(p.cat)) return viewer;
  return (
    '<div class="finishPreview ' +
    (p.cat === 3
      ? "floorSample " + (p.id === "oak" ? "floorOak" : "floorVinyl")
      : p.cat === 4
        ? "paper"
        : "paint") +
    (tones(p).length ? " tinted" : "") +
    '" style="--chosen:' +
    (currentTone(p)?.[1] || "transparent") +
    '">' +
    viewer +
    toneControls(p) +
    "</div>"
  );
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-tone]");
  if (!button) return;
  const picker = button.closest("[data-palette]"),
    p = item(picker.dataset.palette);
  rememberTone(p, +button.dataset.tone);
  paintSelection(p);
  const view = picker.closest(".finishPreview").querySelector(".viewer");

  const track = view.querySelector(".frames");
  const index = Math.round(track.scrollLeft / track.clientWidth);
  slideProduct(
    view,
    hasRoom(p) ? (p.cat === 3 && index === 0 ? 2 : Math.max(1, index)) : 0,
  );
});
function filterMarkup(keys, pool, special) {
  const groups = keys.filter((k) => k !== "Цвет");
  if (keys.includes("Цвет")) groups.splice(special ? 0 : 2, 0, "Цвет");
  const price = `<details ${special ? "" : "open"}><summary>Цена, ₽</summary>
    <div class="pricePair">${priceField("min","От")}${priceField("max","До")}</div></details>`;
  const filters = groups
    .map((k, i) => {
      const values = [
        ...new Set(pool.flatMap((p) => filterValues(p, k)).filter(Boolean)),
      ].sort((a, b) =>
        String(a).localeCompare(String(b), "ru", { numeric: true }),
      );
      if (!values.length) return "";
      const colors = special && k === "Цвет";
      return (
        "<details " +
        (i < (special ? 1 : 4) ? "open" : "") +
        "><summary>" +
        esc(k) +
        '<small></small></summary><div class="' +
        (colors ? "colorOptions" : "filterOptions") +
        '">' +
        values
          .map((v) => {
            const sample =
              colors && pool.flatMap(tones).find((t) => t[2] === v);
            return (
              '<label><input type="checkbox" name="' +
              esc(k) +
              '" value="' +
              esc(v) +
              '">' +
              (sample ? '<i style="background:' + sample[1] + '"></i>' : "") +
              esc(String(v)) +
              "</label>"
            );
          })
          .join("") +
        "</div></details>"
      );
    })
    .join("");
  return (
    '<div class="filterColumn"><button class="mobile primary" data-filters aria-controls="facets" aria-expanded="' +
    filterOpen +
    '">Фильтры</button><aside id="facets" class="' +
    (filterOpen ? "open" : "") +
    '"><div class="row"><b>Фильтры</b><button data-reset>Сбросить</button></div>' +
    (special ? filters + price : price + filters) +
    '<button class="mobile primary" data-show-results></button></aside></div>'
  );
}
function toggleFilters(open) {
  filterOpen = open;
  $("#facets").classList.toggle("open", open);
  $("[data-filters]").setAttribute("aria-expanded", open);
}
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-show-results]")) {
    toggleFilters(false);
    $("[data-filters]").focus({ preventScroll: true });
    $("[data-filters]").scrollIntoView({ block: "start" });
  }
});
const sampleFormats = [
  "Выкрас на бумаге",
  "Выкрас на дощечке",
  "Пробник 0,9 л",
];
function sampleButton(p) {
  return p.cat === 5
    ? '<button class="primary orderSample" data-sample-order="' +
        esc(p.id) +
        '" aria-haspopup="dialog">Заказать выкрас</button>'
    : "";
}
document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-sample-order]");
  if (trigger) openSampleOrder(item(trigger.dataset.sampleOrder));
});


function priceField(id, label) {
  const name = "Цена " + label.toLowerCase();
  const arrow = (step, action) => `<button type="button" data-price-step="${step}" aria-controls="${id}" aria-label="${action}. ${name}">
    <svg aria-hidden="true" viewBox="0 0 20 20"><path d="m5 12 5-5 5 5"/></svg></button>`;
  return `<div class="priceField">
    <input type="number" inputmode="numeric" min="0" placeholder="${label}" aria-label="${name}" id="${id}">
    <div class="priceSteps">${arrow(1,"Увеличить")}${arrow(-1,"Уменьшить")}</div>
  </div>`;
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-price-step]");
  if (!button) return;
  const input = button.closest(".priceField").querySelector("input");
  if (button.dataset.priceStep === "1") input.stepUp();
  else input.stepDown();
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
});
