// The public portfolio keeps each visitor's demo catalog in their own browser.
const portfolioDemo = location.hostname === "bloody122540.github.io" &&
  location.pathname.startsWith("/portfolio/pokolenie-plitki/");
const demoPrefix = "pokolenie-plitki.demo.v1.";
const demoHint = "Демовход: test / test. Изменения сохраняются в этом браузере.";

function demoResponse(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status, headers: {"Content-Type": "application/json"}
  });
}

async function accountRequest(path, options) {
  if (!portfolioDemo) return fetch(path, options);
  if (path === "/api/customer") return demoResponse(null);
  if (path === "/api/logout") {
    sessionStorage.removeItem(demoPrefix + "session");
    return demoResponse({});
  }
  const credentials = JSON.parse(options.body);
  if (["/api/signin", "/api/login"].includes(path) &&
      credentials.login === "test" && credentials.password === "test") {
    sessionStorage.setItem(demoPrefix + "session", "manager");
    return demoResponse({customer: null});
  }
  return demoResponse({error: "Для демовхода введите test / test."}, 401);
}

function demoOffice(action, data) {
  const loggedIn = sessionStorage.getItem(demoPrefix + "session") === "manager";
  const read = key => JSON.parse(localStorage.getItem(demoPrefix + key) || "null");
  const save = (key, value) => {
    try {
      localStorage.setItem(demoPrefix + key, JSON.stringify(value));
    } catch {
      throw Error("Браузер не смог сохранить изменения. Попробуйте уменьшить размер фотографий.");
    }
  };
  if (action === "me") return {
    rights: {}, structure: read("structure"),
    who: loggedIn ? {login: "test", role: "Менеджер", permissions: ["goods", "stock", "photo"]} : null
  };
  const rows = read("catalog") || [];
  if (action === "catalog") return rows;
  if (!loggedIn) throw Error("Войдите в демоверсию кабинета.");
  if (action === "structure") {
    if (data.rows.some(row => /[<>&"']/.test(row.name))) throw Error("Проверьте название категории.");
    const structure = {...data, revision: (read("structure")?.revision || 0) + 1};
    save("structure", structure);
    return structure;
  }
  if (action === "save") {
    const byId = new Map(rows.map(row => [String(row.id), row]));
    const edited = data.rows.map(patch => {
      const key = String(patch.id);
      const old = byId.get(key) || item(key);
      const product = {pic: "#edf4f4", photos: [], attrs: {}, ...old, ...patch, id: old?.id ?? patch.id};
      byId.set(key, product);
      return product;
    });
    save("catalog", [...byId.values()]);
    savedCatalogs.clear();
    return edited;
  }
  throw Error("Это действие доступно на сервере салона.");
}

let office = {},
  section = sessionStorage.getItem("deskSection") || "Товары",
  pendingRows = [];
const allowed = (k) => office.who?.permissions.includes(k);
async function requestOffice(action, data) {
  if (portfolioDemo) return demoOffice(action, data);
  const r = await fetch(
    "/api/office/" + action,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const result = await r.json();
  if (!r.ok)
    throw Error(result.error || "Проверьте доступ, логин и размер файла");
  return result;
}
async function restoreCatalog(initialHome = false) {
  let changedFeatured=false;
  if (location.protocol.startsWith("http"))
    try {
      const [me, rows, customer] = await Promise.all([
        requestOffice("me"),
        requestOffice("catalog"),
        accountRequest("/api/customer").then((r) => r.json()),
      ]);
      office = me;
      applyStructure(me.structure);
      signed = customer;
      changedFeatured=rows.some(p=>["7","13","2","10"].includes(String(p.id)));
      rows.forEach(mergeProduct);
    } catch {}
  if (initialHome && (!location.hash || location.hash === "#home")) {
    syncOfficeNavigation("home");
    // Refresh only the featured products if the manager edited them.
    const grid = main.querySelector(".logos + section .grid");
    if (grid && changedFeatured) grid.innerHTML = [7,13,2,10].map(id=>card(item(id))).join("");
  } else render();
}
const staffLogin = () =>
  page(
    "Кабинет менеджера",
    office.rights
      ? `<form class="deskForm" data-job="login">${portfolioDemo ? `<small>${demoHint}</small>` : ""}<label>Логин<input name="login" required autocomplete="username"></label><label>Пароль<input name="password" type="password" required autocomplete="current-password"></label><button class="primary">Войти</button><output role="status"></output></form>`
      : '<a class="primary" href="http://127.0.0.1:4886/#manager">Открыть кабинет на локальном сервере</a>',
  );
const opts = (list) =>
  list.map((x) => "<option>" + esc(x) + "</option>").join("");
function staffTeam() {
  return `<div class="deskColumns"><form class="deskForm" data-job="user"><h3>Сотрудники</h3><select id="person" aria-label="Сотрудник"><option value="">Добавить сотрудника</option>${opts(office.users.map((u) => u.login))}</select><label>Логин<input required name="login"></label><label>Новый пароль<input type="password" name="password" minlength="10" autocomplete="new-password" required></label><small>При редактировании оставьте пустым, чтобы сохранить пароль.</small><label>Роль<select name="role">${opts(Object.keys(office.roles).reverse())}</select></label><label>Разрешённые IP<input name="ips" placeholder="Адреса через запятую"></label><small>Пустое поле разрешает любой адрес. Ваш IP ${esc(office.who.ip)}</small><label><input type="checkbox" name="disabled"> Закрыть доступ</label><button class="primary">Сохранить сотрудника</button><output></output></form>
 <form class="deskForm" data-job="role"><h3>Роли и права</h3><select id="rolePick" aria-label="Выбрать роль"><option value="">Создать роль</option>${opts(Object.keys(office.roles))}</select><label>Название роли<input required name="name"></label>${Object.entries(
   office.rights,
 )
   .map(
     ([k, v]) =>
       `<label><input type="checkbox" name="permissions" value="${k}"> ${v}</label>`,
   )
   .join(
     "",
   )}<small>Администратор имеет полный доступ. Право управлять ролями позволяет выдать полный доступ себе и другим.</small><button class="primary">Сохранить роль</button><output></output></form></div>`;
}
function manager() {
  if (!office.who) return staffLogin();
  const tabs = [
    "Товары",
    allowed("goods") && "Категории и фильтры",
    allowed("chat") && "Сообщения",
    portfolioDemo && "Заявки",
    "Роли и права",
    "Выгрузка",
    allowed("files") && "Обмен файлами",
    allowed("team") && "Команда",
    allowed("setup") && "Настройки чата",
  ].filter(Boolean);
  if (!tabs.includes(section)) section = tabs[0];
  let body = "";
  if (section === "Категории и фильтры") body = structureEditor();
  if (section === "Заявки") body = demoInquiries();
  if (section === "Товары") body = inventory();
  if (section === "Сообщения")
    body =
      '<iframe title="Чат с покупателями" class="deskChat" src="inbox.html"></iframe>';
  if (section === "Роли и права")
    body = allowed("team") ? staffTeam() : roleDemo();
  if (section === "Выгрузка") body = exportDemo();
  if (section === "Команда") body = staffTeam();
  if (section === "Настройки чата")
    body = `<form class="deskForm" data-job="settings"><h3>Чат на сайте</h3><small>${office.smsReady ? "Указаны параметры SMS. Проверьте подключение у оператора." : "SMS не подключены. Переписка на сайте работает отдельно."}</small><label>Подсказка покупателю<input name="hello" maxlength="160" required value="${esc(office.hello)}"></label><button class="primary">Сохранить</button><output></output></form>`;
  if (section === "Обмен файлами")
    body = `<div class="deskColumns"><section class="deskForm"><h3>Выгрузить каталог</h3><p>Excel содержит характеристики, цены и остатки. JSON включает загруженные фотографии.</p><button class="primary" data-sheet>Скачать Excel</button><button data-export>Скачать JSON</button><output></output></section><section class="deskForm"><h3>Загрузить данные</h3><select id="importMode" aria-label="Что обновить"><option value="stock">Только остатки</option><option value="all">Карточки товаров</option></select><p>Используйте выгрузку как шаблон. Для остатков нужны ID или уникальный артикул и столбец Остаток. Ноль означает отсутствие товара. Пустые ячейки Excel пропускаются.</p><input type="file" id="sheetFile" accept=".xlsx,.json"><output id="report" aria-live="polite"></output><button class="primary" id="applyRows" hidden>Применить изменения</button></section></div>`;
  return page(
    "Кабинет менеджера",
    `<div class="office"><div class="deskTools"><span>${esc(office.who.login)} · ${esc(office.who.role)}</span><button data-signout>Выйти</button></div><nav class="deskTabs">${tabs.map((t) => `<button data-section="${t}" aria-pressed="${section === t}">${t}</button>`).join("")}</nav>${body}</div>`,
  );
}
document.addEventListener("submit", async (e) => {
  const f = e.target,
    job = f.dataset.job;
  if (!job) return;
  e.preventDefault();
  const fd = new FormData(f),
    data = Object.fromEntries(fd);
  data.permissions = fd.getAll("permissions");
  try {
    if (job === "login") {
      const r = await accountRequest("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) throw Error("Проверьте логин, пароль и разрешённый IP");
      return restoreCatalog();
    }
    await requestOffice(job, data);
    office = await requestOffice("me");
    render();
    document.querySelector('[data-job="' + job + '"] output').textContent =
      "Сохранено";
  } catch (err) {
    f.querySelector("output").textContent = err.message;
  }
});
const columns = {
  ID: "id",
  Название: "name",
  Производитель: "brand",
  Категория: "cat",
  Страна: "country",
  Цвет: "color",
  Цена: "price",
  Единица: "unit",
  Остаток: "stock",
  Описание: "description",
  Образец: "sample",
};
function sheetRow(p) {
  const r = Object.fromEntries(
    Object.entries(columns).map(([k, v]) => [k, p[v] ?? null]),
  );
  r.Категория = categories[p.cat];
  r.Образец = p.sample ? "Да" : "Нет";
  r.Артикул = String(p.attrs.Артикул ?? "");
  for (const [k, v] of Object.entries(p.attrs))
    if (k !== "Артикул") r["Поле " + k] = v;
  return r;
}
function parseRow(r, i) {
  const id = String(r.ID ?? r.id ?? "").trim(),
    sku = String(r.Артикул ?? r.attrs?.Артикул ?? "").trim();
  const found = products.filter((p) =>
    id
      ? p.id === id
      : sku &&
        String(p.attrs.Артикул) === sku &&
        (!r.Производитель || p.brand === r.Производитель),
  );
  const old = found[0],
    stockOnly = $("#importMode").value === "stock";
  if (found.length > 1 || (!old && (stockOnly || !id)))
    throw Error("Не удалось определить товар в строке " + (i + 2));
  if (
    old &&
    sku &&
    stockOnly &&
    old.attrs.Артикул &&
    String(old.attrs.Артикул) !== sku
  )
    throw Error("Не совпадает артикул " + id);
  const row = { id: old?.id || id };
  const stock = r.Остаток ?? r.stock;
  if (stock != null && String(stock).trim() !== "") {
    row.stock = Number(String(stock).replace(",", "."));
    if (!Number.isFinite(row.stock) || row.stock < 0)
      throw Error("Неверный остаток " + id);
  }
  if (stockOnly) return row.stock == null ? null : row;
  if (r.id != null) return { ...r, ...row };
  row.attrs = { ...old?.attrs };
  if (sku) row.attrs.Артикул = sku;
  for (const [key, value] of Object.entries(r)) {
    if (value == null || value === "") continue;
    if (key.startsWith("Поле ")) row.attrs[key.slice(5)] = String(value);
    else if (Object.hasOwn(columns, key) && !["ID", "Остаток"].includes(key))
      row[columns[key]] =
        key === "Категория"
          ? categories.indexOf(value)
          : key === "Цена"
            ? Number(String(value).replace(",", "."))
            : key === "Образец"
              ? /^(да|1|true)$/i.test(value)
              : String(value);
  }
  return row;
}
document.addEventListener("change", async (e) => {
  const t = e.target,
    f = t.form;
  if (t.id === "person") {
    const u = office.users.find((x) => x.login === t.value);
    f.elements.login.value = t.value;
    f.elements.login.readOnly = !!u;
    f.elements.password.value = "";
    f.elements.password.required = !u;
    f.elements.role.value = u?.role || "Менеджер";
    f.elements.ips.value = u?.ips.join(", ") || "";
    f.elements.disabled.checked = !!u?.disabled;
  }
  if (t.id === "rolePick") {
    f.elements.namedItem("name").value = t.value;
    f.elements.namedItem("name").readOnly = !!t.value;
    for (const b of f.querySelectorAll("[type=checkbox]")) {
      b.checked = office.roles[t.value]?.includes(b.value) || false;
      b.disabled = t.value === "Администратор";
    }
    f.querySelector("button").disabled = t.value === "Администратор";
  }
  if (!["sheetFile", "importMode"].includes(t.id)) return;
  const report = $("#report"),
    apply = $("#applyRows");
  apply.hidden = true;
  pendingRows = [];
  report.textContent = "";
  const file = $("#sheetFile").files[0];
  if (!file) return;
  try {
    const rows = file.name.toLowerCase().endsWith(".json")
      ? JSON.parse(await file.text())
      : await requestOffice("excel", {
          file: await new Promise((ok, fail) => {
            const reader = new FileReader();
            reader.onload = () => ok(reader.result.split(",")[1]);
            reader.onerror = fail;
            reader.readAsDataURL(file);
          }),
        });
    pendingRows = rows.map(parseRow).filter(Boolean);
    report.textContent =
      "К обновлению " +
      pendingRows.length +
      "\n" +
      pendingRows
        .slice(0, 8)
        .map(
          (r) =>
            r.id +
            " · " +
            (r.name || item(r.id)?.name || "") +
            (r.stock != null ? " · остаток " + r.stock : ""),
        )
        .join("\n");
    apply.hidden = !pendingRows.length;
  } catch (err) {
    report.textContent = err.message;
  }
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.section) {
    if (
      b.dataset.section === "Товары" &&
      section === "Товары" &&
      selectedDepartment() !== null
    ) {
      location.hash = "manager";
      return;
    }
    section = b.dataset.section;
    sessionStorage.setItem("deskSection", section);
    render();
  }
  if (b.hasAttribute("data-signout")) {
    await accountRequest("/api/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    sessionStorage.removeItem("deskSection");
    location.reload();
  }
  try {
    if (b.hasAttribute("data-sheet")) {
      (await requestOffice("catalog")).forEach(mergeProduct);
      const raw = await requestOffice("excel", {
        rows: products.map(sheetRow),
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([Uint8Array.from(atob(raw), (c) => c.charCodeAt(0))]),
      );
      a.download = "catalog.xlsx";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    }
    if (b.id === "applyRows") {
      b.disabled = true;
      const rows = await requestOffice("save", { rows: pendingRows });
      rows.forEach(mergeProduct);
      $("#report").textContent = "Сохранено товаров " + rows.length;
      b.hidden = true;
      $("#sheetFile").value = "";
    }
  } catch (err) {
    b.parentElement.querySelector("output").textContent = err.message;
  } finally {
    b.disabled = false;
  }
});
function setupSort(select) {
  const box = document.createElement("details");
  box.className = "sortBox";
  box.innerHTML =
    '<summary id="sortText" aria-label="Сортировка"></summary><div></div>';
  select.before(box);
  select.hidden = true;
  select.style.display = "none";
  for (const opt of select.options) {
    const btn = document.createElement("button");
    btn.textContent = opt.textContent;
    btn.onclick = () => {
      select.value = opt.value;
      select.dispatchEvent(new Event("change"));
      box.open = false;
      box.firstChild.focus();
    };
    box.lastChild.append(btn);
  }
  box.onkeydown = (e) => {
    if (e.key === "Escape") {
      box.open = false;
      box.firstChild.focus();
    }
  };
  box.onfocusout = (e) => {
    if (!box.contains(e.relatedTarget)) box.open = false;
  };
}
document.addEventListener("click", (e) => {
  const box = $(".sortBox[open]");
  if (box && !box.contains(e.target)) box.open = false;
});
async function unreadStaff() {
  if (!allowed("chat") || !$(".office")) return;
  try {
    const r = await fetch("/api/state?staff=1");
    if (!r.ok) return;
    const n = (await r.json()).rooms.reduce((s, x) => s + x.unread, 0);
    const b = $('[data-section="Сообщения"]');
    if (b) b.textContent = "Сообщения" + (n ? " · " + n : "");
  } catch {}
}
setInterval(unreadStaff, 4000);

// Демонстрация без записи в базу и обращения к внешним системам.
const demoRoles = new Map(),
  demoFields = new Set(["Артикул", "Название", "Цена", "Остаток"]);
let demoRole = "Менеджер",
  demoFormat = "Excel",
  demoCategory = "Все категории";
const demoNote =
  '<small class="demoNote">Демонстрация · изменения видны только до обновления страницы</small>';
function roleDemo() {
  if (!demoRoles.size) {
    demoRoles.set("Администратор", Object.keys(office.rights));
    demoRoles.set("Менеджер", ["goods", "photo", "stock", "chat"]);
    demoRoles.set("Разработчик", ["goods", "photo", "files", "setup"]);
  }
  const locked = demoRole === "Администратор";
  return (
    demoNote +
    `<div class="demoLayout"><div class="demoRail"><h3>Роли</h3>${[...demoRoles].map(([name, keys]) => `<button data-role-demo="${esc(name)}" aria-pressed="${demoRole === name}">${esc(name)}<small>${keys.length} из ${Object.keys(office.rights).length}</small></button>`).join("")}<button class="primary" data-role-demo="">＋ Добавить роль</button></div><section class="demoPanel"><h3>${demoRole ? esc(demoRole) : "Новая роль"}</h3><label>Название роли<input id="demoName" placeholder="Например, контент-менеджер" value="${esc(demoRole)}" ${locked ? "readonly" : ""} maxlength="48"></label><h4>Доступ к разделам</h4>${Object.entries(
      office.rights,
    )
      .map(
        ([k, v]) =>
          `<label class="demoCheck"><input type="checkbox" value="${k}" ${demoRoles.get(demoRole)?.includes(k) ? "checked" : ""} ${locked ? "disabled" : ""}>${esc(v)}</label>`,
      )
      .join(
        "",
      )}${locked ? "<p>У администратора полный доступ.</p>" : '<button class="primary" data-demo-save>Сохранить роль в демоверсии</button>'}<output role="status"></output></section></div>`
  );
}
const formats = {
  Excel: ["XLSX", "Таблица для работы с ценами и остатками"],
  JSON: ["JSON", "Данные для переноса каталога"],
  API: ["REST", "Передача данных во внешнюю систему"],
};
function exportDemo() {
  const api = demoFormat === "API";
  return (
    demoNote +
    `<div class="demoLayout"><div class="demoRail"><h3>Формат выгрузки</h3>${Object.entries(
      formats,
    )
      .map(
        ([name, [ext, desc]]) =>
          `<button data-format-demo="${name}" aria-pressed="${name === demoFormat}"><b>${name}</b><small>${desc}</small></button>`,
      )
      .join(
        "",
      )}</div><section class="demoPanel"><h3>${api ? "Настройка API" : "Выгрузка в " + demoFormat}</h3><label>Категория<select id="demoCategory">${["Все категории", ...categories].map((c) => `<option ${c === demoCategory ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label><h4>Поля товаров</h4><div class="demoFields">${["ID", "Артикул", "Название", "Производитель", "Цена", "Остаток", "Единица продажи", "Характеристики", "Описание", "Фотографии"].map((k) => `<label class="demoCheck"><input type="checkbox" value="${k}" ${demoFields.has(k) ? "checked" : ""}>${k}</label>`).join("")}</div>${api ? '<label>Адрес получателя<input placeholder="https://example.com/products" autocomplete="off"></label><label>Метод<select><option>POST</option><option>PUT</option></select></label><label>Авторизация<select><option>Bearer Token</option><option>API Key</option><option>Без авторизации</option></select></label><label>Ключ доступа<input disabled placeholder="В демоверсии ключ не нужен"></label><label>Периодичность<select><option>Вручную</option><option>Каждый час</option><option>Ежедневно</option></select></label>' : '<label>Имя файла<input value="catalog.' + formats[demoFormat][0].toLowerCase() + '"></label>'}<small id="demoSummary">${demoSummary()}</small><button class="primary" data-demo-export>${api ? "Проверить подключение" : "Выгрузить " + demoFormat}</button><output role="status"></output></section></div>`
  );
}
function demoSummary() {
  return (
    "Товаров " +
    products.filter(
      (p) =>
        demoCategory === "Все категории" || categories[p.cat] === demoCategory,
    ).length +
    " · Полей " +
    demoFields.size
  );
}
document.addEventListener("change", (e) => {
  const t = e.target;
  if (!$("#demoSummary") || !t.closest(".demoPanel")) return;
  if (t.id === "demoCategory") demoCategory = t.value;
  if (t.type === "checkbox")
    t.checked ? demoFields.add(t.value) : demoFields.delete(t.value);
  $("#demoSummary").textContent = demoSummary();
  $(".demoPanel output").textContent = "";
});
document.addEventListener("click", (e) => {
  const b = e.target.closest(".demoLayout button");
  if (!b) return;
  if (b.hasAttribute("data-role-demo")) {
    demoRole = b.dataset.roleDemo;
    render();
    if (!demoRole) $("#demoName").focus();
  }
  if (b.hasAttribute("data-format-demo")) {
    demoFormat = b.dataset.formatDemo;
    render();
  }
  if (b.hasAttribute("data-demo-save")) {
    const name = $("#demoName").value.trim();
    if (!name || (name !== demoRole && demoRoles.has(name))) {
      $(".demoPanel output").textContent = "Укажите уникальное название роли";
      return;
    }
    if (name !== demoRole) demoRoles.delete(demoRole);
    demoRoles.set(
      name,
      [...document.querySelectorAll(".demoPanel input:checked")].map(
        (n) => n.value,
      ),
    );
    demoRole = name;
    render();
    $(".demoPanel output").textContent =
      "Роль сохранена в демоверсии. Доступ сотрудников не изменился.";
  }
  if (b.hasAttribute("data-demo-export"))
    $(".demoPanel output").textContent = !demoFields.size
      ? "Выберите поля товаров."
      : demoFormat === "API"
        ? "Демонстрация. Запрос не отправлен."
        : "Демонстрация. Файл не создаётся.";
});
function syncOfficeNavigation(route) {
  const inside = route === "manager";
  if (inside || route === "edit") {
    const trail = main.querySelector(".crumb");
    if (trail) {
      trail.className = "officeTrail";
      trail.innerHTML =
        '<a href="#home">' +
        icon("M20 12H4m7-7-7 7 7 7") +
        "На главный сайт</a>" +
        (inside ? "" : '<a href="#manager">В кабинет</a>');
    }
  }
  if (!office.who) return;
  const label = inside ? "На сайт" : "Кабинет менеджера";
  document.querySelectorAll("[data-account]").forEach((button) => {
    button.setAttribute("aria-label", label);
    button.title = label;
    button.removeAttribute("aria-haspopup");
    if (button.classList.contains("account")) {
      button.classList.add("staffSwitch");
      button.innerHTML =
        icon(
          inside
            ? "M20 12H4m7-7-7 7 7 7"
            : "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
        ) +
        "<span>" +
        label +
        "</span>";
    } else button.textContent = label;
  });
}

// Общий список для форм кабинета. Исходный select хранит значение формы.
const deskSelect = (() => {
  const menu = document.createElement("div");
  menu.id = "deskOptions";
  menu.setAttribute("role", "listbox");
  menu.hidden = true;
  document.body.append(menu);
  let current = null,
    active = 0,
    prefix = "",
    timer;
  function sync() {
    document.querySelectorAll("select[data-styled]").forEach((s) => {
      const b = s.nextElementSibling;
      b.firstChild.textContent =
        s.selectedOptions[0]?.textContent || "Выберите";
      b.disabled = s.disabled;
      b.setAttribute(
        "aria-label",
        b.dataset.label + " · " + b.firstChild.textContent,
      );
    });
  }
  function close() {
    if (current) {
      const b = current.nextElementSibling;
      b.setAttribute("aria-expanded", "false");
      b.removeAttribute("aria-activedescendant");
    }
    current = null;
    menu.hidden = true;
    prefix = "";
  }
  function place() {
    if (!current) return;
    if (!current.isConnected) return close();
    const r = current.nextElementSibling.getBoundingClientRect();
    const below = innerHeight - r.bottom - 14,
      above = r.top - 14;
    if (r.bottom < 0 || r.top > innerHeight) return close();
    const up = below < Math.min(290, menu.scrollHeight + 2) && above > below;
    Object.assign(menu.style, {
      left: Math.max(8, Math.min(r.left, innerWidth - r.width - 8)) + "px",
      width: Math.min(r.width, innerWidth - 16) + "px",
      maxHeight: Math.max(68, Math.min(290, up ? above : below)) + "px",
      top: up ? "auto" : r.bottom + 6 + "px",
      bottom: up ? innerHeight - r.top + 6 + "px" : "auto",
    });
  }
  function highlight(i) {
    active = Math.max(0, Math.min(i, menu.children.length - 1));
    for (const n of menu.children)
      n.classList.toggle("highlight", +n.dataset.optionIndex === active);
    const n = menu.children[active];
    if (!n) return;
    current.nextElementSibling.setAttribute("aria-activedescendant", n.id);
    if (n.offsetTop < menu.scrollTop) menu.scrollTop = n.offsetTop;
    if (n.offsetTop + n.offsetHeight > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = n.offsetTop + n.offsetHeight - menu.clientHeight;
  }
  function open(s) {
    close();
    current = s;
    const b = s.nextElementSibling;
    b.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-label", b.dataset.label);
    menu.replaceChildren(
      ...Array.from(s.options, (opt, i) => {
        const n = document.createElement("div");
        n.id = "deskOption" + i;
        n.dataset.optionIndex = i;
        n.textContent = opt.textContent;
        n.setAttribute("role", "option");
        n.setAttribute("aria-selected", String(opt.selected));
        return n;
      }),
    );
    menu.hidden = false;
    place();
    highlight(s.selectedIndex);
  }
  function choose(i) {
    const s = current;
    if (!s || !s.options[i] || s.options[i].disabled) return;
    close();
    s.selectedIndex = i;
    s.nextElementSibling.focus({ preventScroll: true });
    s.dispatchEvent(new Event("input", { bubbles: true }));
    s.dispatchEvent(new Event("change", { bubbles: true }));
    sync();
  }
  menu.onmousedown = (e) => e.preventDefault();
  menu.onclick = (e) => {
    const n = e.target.closest("[role=option]");
    if (n) choose(+n.dataset.optionIndex);
  };
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (
        current &&
        !menu.contains(e.target) &&
        !current.nextElementSibling.contains(e.target)
      )
        close();
    },
    true,
  );
  document.addEventListener("focusin", (e) => {
    if (current && e.target !== current.nextElementSibling) close();
  });
  document.addEventListener("change", () => queueMicrotask(sync));
  window.addEventListener("resize", place);
  document.addEventListener(
    "scroll",
    (e) => {
      if (e.target !== menu) place();
    },
    true,
  );
  return function mount() {
    close();
    for (const s of document.querySelectorAll(
      ".office select:not([data-styled]),#editor select:not([data-styled])",
    )) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "deskSelect";
      b.dataset.label =
        s.getAttribute("aria-label") ||
        s.closest("label")?.firstChild.textContent.trim() ||
        "Выбор";
      b.setAttribute("role", "combobox");
      b.setAttribute("aria-controls", menu.id);
      b.setAttribute("aria-haspopup", "listbox");
      b.setAttribute("aria-expanded", "false");
      b.innerHTML =
        '<span></span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></i>';
      s.dataset.styled = "";
      s.hidden = true;
      s.after(b);
      b.onclick = () => (current === s ? close() : open(s));
      b.onkeydown = (e) => {
        const k = e.key;
        if (k === "Tab" || k === "Escape") {
          if (current && k === "Escape") e.preventDefault();
          close();
          return;
        }
        if (
          e.ctrlKey ||
          e.metaKey ||
          !(
            ["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(k) ||
            k.length === 1
          )
        )
          return;
        e.preventDefault();
        if (k === "Enter" || k === " ") {
          current === s ? choose(active) : open(s);
          return;
        }
        if (current !== s) open(s);
        if (k === "Home") highlight(0);
        else if (k === "End") highlight(s.options.length - 1);
        else if (k === "ArrowDown" || k === "ArrowUp")
          highlight(active + (k === "ArrowDown" ? 1 : -1));
        else {
          clearTimeout(timer);
          prefix += k.toLowerCase();
          timer = setTimeout(() => (prefix = ""), 650);
          const i = Array.from(s.options).findIndex((o) =>
            o.textContent.toLowerCase().startsWith(prefix),
          );
          if (i >= 0) highlight(i);
        }
      };
    }
    sync();
  };
})();

