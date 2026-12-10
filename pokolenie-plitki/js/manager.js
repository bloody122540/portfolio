let photos = [],
  loadingPhotos = false;
function mergeProduct(p) {
  const i = products.findIndex((x) => x.id === p.id);
  if (i < 0) products.unshift(p);
  else products[i] = p;
  if (!brands.includes(p.brand)) {
    brands.push(p.brand);
    brands.sort();
  }
  if ([0, 1, 2, 6].includes(p.cat) && p.country) {
    factories[p.country] ??= [];
    if (!factories[p.country].includes(p.brand))
      factories[p.country].push(p.brand);
  }
}
const stockFilters = new Map();
const categoryDefaults = [
  ["Формат", "Поверхность", "Толщина", "Рисунок"],
  ["Формат", "Толщина", "Поверхность"],
  ["Формат", "Поверхность", "Назначение"],
  ["Тип", "Толщина", "Класс износостойкости"],
  ["Основа", "Рисунок", "Ширина", "Длина"],
  ["Назначение", "Блеск", "Объём"],
  ["Формат", "Материал"],
  ["Назначение", "Вес"],
  ["Материал", "Размер"],
  ["Материал", "Длина"],
];
const defaultUnits = [
  "м²",
  "м²",
  "м²",
  "м²",
  "рулон",
  "банка",
  "м²",
  "упаковка",
  "шт.",
  "шт.",
];
function selectedDepartment() {
  const value = new URLSearchParams(location.hash.split("?")[1]).get("cat");
  return value !== null && categories[+value] ? +value : null;
}
function inDepartment(p,i) {
  return p.cat===i || !!p.extraCats?.includes(i);
}
function departmentCover(i) {
  if(i>=10){
    const cover=products.find(p=>inDepartment(p,i)&&p.photos?.length);
    if(cover)return `<img loading="lazy" src="${esc(cover.photos[0])}" alt="">`;
  }
  const image = [
    "material0",
    "surface2",
    "surface8",
    "material3",
    "material1",
    "material2",
  ][i];
  if (image) return `<img alt="" src="assets/${image}.webp">`;
  return (
    '<span class="deptIcon">' +
    icon(
      [
        "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
        "M5 6h14l2 15H3z M5 6V3h14v3 M9 13h6 M9 16h4",
        "M3 4h18v3H3z M5 7q0 7 8 8v5h6V7 M13 16h6",
        "M4 3v17h16v-4H8V3z",
      ][i - 6] || "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    ) +
    "</span>"
  );
}
function departmentHome() {
  return `<div class="deptHeading"><h2>Категории товаров</h2>${allowed("goods") ? '<div class="deptActions"><button data-section="Категории и фильтры">Настройки</button><button class="primary" data-new-dept>＋ Добавить категорию</button></div>' : ""}<input id="deptSearch" type="search" placeholder="Категория, товар или артикул" aria-label="Поиск по всем категориям"></div><div class="deptGrid">${categories.map((name, i) => `<a href="#manager?cat=${i}" data-dept="${i}">${departmentCover(i)}<div><b>${name}</b><small>Товаров · ${products.filter((p) => inDepartment(p,i)).length}</small></div></a>`).join("")}</div><p id="deptEmpty" hidden>По этому запросу нет категорий</p>`;
}
function inventory() {
  const i = selectedDepartment();
  if (i === null) return departmentHome();
  const pool = products.filter((p) => inDepartment(p,i));
  if (!stockFilters.has(i)) stockFilters.set(i, {});
  const state = stockFilters.get(i);
  const select = (key, label, values) =>
    `<label>${label}<select data-stock-filter="${key}"><option value="">Все</option>${values.map((v) => `<option ${state[key] === v ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>`;
  const distinct = (key) =>
    [...new Set(pool.map((p) => p[key]).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, "ru"),
    );
  return `<a class="deptBack" href="#manager">Все категории</a><div class="deptHeading"><h2>${categories[i]}</h2>${allowed("goods") ? `<div class="deptActions"><a href="#catalog/${i}">На сайте</a><button data-pick-goods="${i}">Из существующих</button><a class="primary" href="#edit?cat=${i}">＋ Новый товар</a></div>` : ""}</div>${pool.length ? `<div class="stockFilters"><label>Поиск<input type="search" data-stock-filter="q" value="${esc(state.q || "")}" placeholder="Название, артикул или ID"></label>${select("brand", "Производитель", distinct("brand"))}${select("country", "Страна", distinct("country"))}${select("stock", "Наличие", ["В наличии", "Нет в наличии", "Не указано"])}${select("sample", "Образец", ["Есть в салоне", "Нет отметки"])}${select("photo", "Фото", ["Загружены", "Без загрузки"])}</div><div class="deskTools"><strong id="stockCount" aria-live="polite"></strong><button data-clear-stock>Сбросить фильтры</button></div><div id="inventory" class="goodsGrid">${stockCards(i)}</div>` : "<p>Создайте первую карточку или выберите товары из других категорий.</p>"}`;
}
function stockCards(i) {
  const f = stockFilters.get(i) || {};
  const list = products.filter(
    (p) =>
      inDepartment(p,i) &&
      (!f.q || matches(p, f.q) || norm(p.id).includes(norm(f.q))) &&
      (!f.brand || p.brand === f.brand) &&
      (!f.country || p.country === f.country) &&
      (!f.stock ||
        f.stock ===
          (p.stock == null
            ? "Не указано"
            : p.stock > 0
              ? "В наличии"
              : "Нет в наличии")) &&
      (!f.sample ||
        f.sample === (p.sample ? "Есть в салоне" : "Нет отметки")) &&
      (!f.photo ||
        f.photo === (p.photos?.length ? "Загружены" : "Без загрузки")),
  );
  queueMicrotask(() => {
    if ($("#stockCount"))
      $("#stockCount").textContent = "Найдено товаров · " + list.length;
  });
  return (
    list
      .map((p) => {
        const img =
          p.photos?.[0] ||
          ([0, 1, 2].includes(i) && /^\d+$/.test(p.pic)
            ? "assets/surface" + p.pic + ".webp"
            : p.id === "linen"
              ? "assets/finish-linen.webp"
              : p.id === "oak"
                ? "assets/finish-oak.webp"
                : p.id === "vinyl"
                  ? "assets/finish-vinyl.webp"
                  : i === 5
                    ? "assets/finish-paint.webp"
                    : "");
        const thumb = img
          ? `<img loading="lazy" alt="" src="${img}">`
          : `<span style="background:${p.pic.startsWith("#") ? p.pic : "#edf4f4"}">${["arc", "olive"].includes(p.id) ? '<img alt="" src="assets/' + p.id + '.svg">' : esc(p.color || "Нет фото")}</span>`;
        return `<article><a class="goodsThumb" href="#product/${p.id}">${thumb}</a><div><small>${esc(p.brand)} · ${p.attrs.Артикул ? "Арт. " + esc(p.attrs.Артикул) : "ID " + p.id}</small><b>${esc(p.name)}</b><span>${money(p)}</span><small>Остаток · ${p.stock == null ? "не указан" : p.stock + " " + p.unit}</small><div class="goodsLinks">${allowed("goods") && p.cat!==i ? `<button data-unlink="${esc(p.id)}">Убрать из категории</button>` : ""}${["goods", "photo", "stock"].some(allowed) ? `<a href="#edit/${p.id}?cat=${i}">Изменить</a>` : ""}<a href="#product/${p.id}">На сайте</a></div></div></article>`;
      })
      .join("") || "<p>Измените запрос или сбросьте фильтры.</p>"
  );
}
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "deptSearch") {
    const q = norm(t.value.trim());
    document.querySelectorAll("[data-dept]").forEach((a) => {
      const i = +a.dataset.dept;
      a.hidden =
        !!q &&
        !norm(categories[i]).includes(q) &&
        !products.some(
          (p) => inDepartment(p,i) && (matches(p, q) || norm(p.id).includes(q)),
        );
    });
    $("#deptEmpty").hidden = !!$("[data-dept]:not([hidden])");
  }
  if (t.dataset.stockFilter) {
    const i = selectedDepartment();
    stockFilters.get(i)[t.dataset.stockFilter] = t.value;
    $("#inventory").innerHTML = stockCards(i);
  }
});
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-clear-stock]")) {
    stockFilters.delete(selectedDepartment());
    render();
  }
});

const inputField = (name, title, value = "", extra = "") =>
  `<label>${title}<input name="${name}" value="${esc(value)}" ${extra}></label>`;
function attributeRow(k = "", v = "", visible = true) {
  return `<div class="attribute"><input aria-label="Характеристика" placeholder="Например, толщина" value="${esc(k)}"><input aria-label="Значение" placeholder="8 мм" value="${esc(v)}"><label class="facetToggle"><input type="checkbox" ${visible ? "checked" : ""}> В фильтры</label><button type="button" data-remove aria-label="Убрать характеристику">×</button></div>`;
}
function editor(id) {
  const cat = selectedDepartment() ?? 0;
  const p = item(id) || {
    attrs: Object.fromEntries(categoryDefaults[cat].map((k) => [k, ""])),
    cat,
    unit: defaultUnits[cat],
  };
  photos = [...(p.photos || [])];
  return page(
    id ? "Редактирование товара" : "Новый товар · " + categories[cat],
    `<form id="editor" data-original="${p.id || ""}"><div><h3>Карточка товара</h3>${inputField("title", "Название", p.name, 'required maxlength="110"')}<div class="two">${inputField("sku", "Артикул", p.attrs.Артикул, "required")}${inputField("key", "ID товара", p.id || "G" + Date.now().toString().slice(-8), 'required pattern="[A-Za-z0-9_]+(?:-[A-Za-z0-9_]+)*" ' + (id ? "readonly" : ""))}
<label>Категория<select name="category">${categories.map((c, i) => `<option value="${i}" ${i === p.cat ? "selected" : ""}>${c}</option>`).join("")}</select></label>${inputField("brand", "Производитель", p.brand, 'required list="makers"')}<datalist id="makers">${brands.map((b) => "<option>" + b + "</option>").join("")}</datalist>${inputField("country", "Страна", p.country)}${inputField("color", "Цвет", p.color)}${inputField("price", "Цена, ₽", p.price ?? "", (p.xrGroup ? 'placeholder="Цена по запросу" ' : "required ") + 'type="number" min="0.01" step="0.01"')}${inputField("unit", "Единица продажи", p.unit || "м²", 'required list="units"')}<datalist id="units">${opts(["м²", "шт.", "пог. м", "упаковка", "коробка", "рулон", "банка", "л", "кг", "комплект"])}</datalist>${inputField("stock", "Остаток в единицах продажи", p.stock ?? "", 'type="number" min="0" step="any" placeholder="Не указан"')}</div><label>Описание<textarea rows="4" name="description">${esc(p.description || "")}</textarea></label><label><input name="sample" type="checkbox" ${p.sample ? "checked" : ""}> Есть образец в шоуруме</label><h3>Характеристики и фильтры</h3><div id="attributes">${
      Object.entries(p.attrs)
        .filter(([k]) => k !== "Артикул")
        .map(([k, v]) => attributeRow(k, v, !p.hiddenFilters?.includes(k)))
        .join("") || attributeRow("Формат")
    }</div><button type="button" class="underline" data-add>Добавить характеристику</button></div>
<div><h3>Фотографии</h3><label class="upload">Перетащите фото сюда или выберите файлы<input type="file" id="photos" accept="image/jpeg,image/png,image/webp" multiple></label><small>JPG, PNG, WebP. Первое фото появится в каталоге.</small><div id="photoList"></div><h3>Вид в каталоге</h3><div id="preview"></div></div>
<div class="save"><strong role="status" id="status"></strong><button class="primary">Сохранить товар</button> <a href="#manager?cat=${p.cat}">Отмена</a></div></form>`,
  );
}
function preview() {
  const f = $("#editor");
  if (!f) return;
  const d = new FormData(f),
    p = item(f.dataset.original);
  $("#photoList").innerHTML = photos
    .map(
      (src, i) =>
        `<div class="stock"><img src="${src}" alt="Фото ${i + 1}"><button type="button" data-first="${i}">${i ? "Сделать главным" : "Главное фото"}</button><button type="button" data-drop="${i}">Убрать</button></div>`,
    )
    .join("");
  for (const n of f.querySelectorAll(
    "input,textarea,select,button[type=button]",
  )) {
    const photo = n.id === "photos" || n.closest("#photoList");
    const ok = photo
      ? allowed("photo")
      : n.name === "stock"
        ? allowed("stock")
        : allowed("goods");
    if (!ok) {
      if (n.matches("input:not([type=checkbox]):not([type=file]),textarea"))
        n.readOnly = true;
      else n.disabled = true;
    }
  }
  $("#preview").innerHTML =
    (photos.length
      ? '<img alt="" src="' + photos[0] + '">'
      : p?.pic
        ? texture({ ...p, photos: [] })
        : "") +
    "<p>" +
    esc(d.get("brand")) +
    "</p><b>" +
    esc(d.get("title") || "Название товара") +
    "</b><p>" +
    esc(d.get("price") || "0") +
    " ₽ / " +
    esc(d.get("unit")) +
    "</p>";
}
async function readPhotos(files) {
  if (loadingPhotos || !allowed("photo")) return;
  loadingPhotos = true;
  const status = $("#status");
  status.textContent = "Загружаю…";
  try {
    for (const file of files) {
      if (!["image/jpeg", "image/webp", "image/png"].includes(file.type))
        throw Error("Выберите JPG, PNG или WebP");
      const bitmap = await createImageBitmap(file),
        ratio = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height)),
        canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
      canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
      canvas
        .getContext("2d")
        .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      photos.push(canvas.toDataURL("image/webp", 0.91));
    }
    status.textContent = "";
  } catch (e) {
    status.textContent = e.message;
  } finally {
    loadingPhotos = false;
    preview();
  }
}
document.addEventListener("input", (e) => {
  if (e.target.closest("#editor")) preview();
});
document.addEventListener("change", (e) => {
  if (
    e.target.matches("#editor select[name=category]") &&
    !$("#editor").dataset.original
  ) {
    const cat = +e.target.value,
      unit = $("#editor [name=unit]");
    if (defaultUnits.includes(unit.value)) unit.value = defaultUnits[cat];
    const rows = [...document.querySelectorAll("#attributes .attribute")];
    if (rows.every((r) => !r.querySelectorAll("input")[1].value.trim()))
      $("#attributes").innerHTML = categoryDefaults[cat]
        .map((k) => attributeRow(k))
        .join("");
    main.querySelector("h1").textContent = "Новый товар · " + categories[cat];
    preview();
  }
  if (e.target.id === "photos") {
    readPhotos([...e.target.files]);
    e.target.value = "";
  }
});
for (const name of ["dragover", "drop"])
  document.addEventListener(name, (e) => {
    if (e.target.closest("#editor")) {
      e.preventDefault();
      if (name === "drop") readPhotos([...e.dataTransfer.files]);
    }
  });
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if ("add" in d)
    $("#attributes").insertAdjacentHTML("beforeend", attributeRow());
  if ("remove" in d) b.parentElement.remove();
  if ("first" in d) {
    photos.unshift(...photos.splice(+d.first, 1));
    preview();
  }
  if ("drop" in d) {
    photos.splice(+d.drop, 1);
    preview();
  }
  if ("export" in d && allowed("files")) {
    try {
      (await requestOffice("catalog")).forEach(mergeProduct);
    } catch {
      b.parentElement.querySelector("output").textContent =
        "Не удалось обновить каталог";
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(products, null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "catalog.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
});
document.addEventListener("submit", async (e) => {
  const f = e.target;
  if (f.id !== "editor") return;
  e.preventDefault();
  const d = new FormData(f),
    get = (k) => String(d.get(k) || "").trim(),
    id = get("key"),
    old = item(f.dataset.original);
  try {
    if (old && !allowed("goods")) {
      const patch = { id: old.id };
      if (allowed("stock"))
        patch.stock = get("stock") === "" ? null : +get("stock");
      if (allowed("photo")) patch.photos = photos;
      (await requestOffice("save", { rows: [patch] })).forEach(mergeProduct);
      location.hash = "manager?cat=" + old.cat;
      return;
    }
    if (loadingPhotos) throw Error("Дождитесь загрузки фотографий");
    if (!old && item(id)) throw Error("Этот ID уже занят");

    if (!get("title") || !get("sku") || !get("brand") || !get("unit"))
      throw Error(
        "Заполните название, артикул, производителя и единицу продажи",
      );
    if (
      products.some(
        (p) =>
          p.id !== id &&
          norm(p.brand) === norm(get("brand")) &&
          norm(p.attrs.Артикул) === norm(get("sku")),
      )
    )
      throw Error("Такой артикул уже есть у производителя");
    const attrs = { Артикул: get("sku") };
    for (const row of f.querySelectorAll(".attribute")) {
      const [k, v] = [...row.querySelectorAll("input")].map((x) =>
        x.value.trim(),
      );
      if (!v) continue;
      if (
        !k ||
        k in attrs ||
        ["Категория", "Страна", "Производитель", "Цвет", "Образец"].includes(k)
      )
        throw Error("Проверьте названия характеристик");
      attrs[k] = v;
    }
    const p = {
      ...old,
      id,
      attrs,
      name: get("title"),
      brand: get("brand"),
      country: get("country"),
      color: get("color"),
      cat: +get("category"),
      price: old?.xrGroup && !get("price") ? null : +get("price"),
      unit: get("unit"),
      description: get("description"),
      sample: d.has("sample"),
      photos: [...photos],
      stock: get("stock") === "" ? null : +get("stock"),
      hiddenFilters: [...f.querySelectorAll(".attribute")]
        .filter((r) => !r.querySelector("[type=checkbox]").checked)
        .map((r) => r.querySelector("input").value.trim()),
    };
    if (
      [
        p.name,
        p.brand,
        p.country,
        p.color,
        p.unit,
        ...Object.keys(attrs),
        ...Object.values(attrs),
      ].some(
        (v) =>
          /[<>"'\u0000]/.test(v) ||
          ["__proto__", "constructor", "prototype"].includes(v),
      )
    )
      throw Error("Уберите кавычки и специальные символы из коротких полей");
    if (!allowed("stock") || (old && (old.stock ?? null) === p.stock))
      delete p.stock;
    if (
      !allowed("photo") ||
      (old && JSON.stringify(old.photos || []) === JSON.stringify(p.photos))
    )
      delete p.photos;
    (await requestOffice("save", { rows: [p] })).forEach(mergeProduct);
    stockFilters.delete(p.cat);
    location.hash = "manager?cat=" + p.cat;
  } catch (err) {
    $("#status").textContent = err.message;
  }
});
function gallery(p) {
  return previewFinish(p, true);
}
