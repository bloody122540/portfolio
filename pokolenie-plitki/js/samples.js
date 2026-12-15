
const samplePrices=gt.samples.map(x=>Number(x)||0);
const sampleMoney=n=>n?n.toLocaleString("ru-RU")+" ₽":"По запросу";
const pickupAddress = "Калужское шоссе, 2с1, вход 5, павильон Г16";
function sampleGuide(p) {
  return `<section class="sampleGuide"><h3>Посмотрите цвет вживую</h3><ol><li>Выберите оттенки и формат образцов</li><li>Пример заказа без отправки и оставьте контакты</li><li>Дождитесь сообщения о готовности, сравните образцы в салоне и закажите краску</li></ol><div class="paintActions">${sampleButton(p)}${formButton("Уточнить у менеджера", p.id)}</div><small>Стоимость и срок готовности согласуем по телефону.</small></section>`;
}
function openSampleOrder(p, choice = 0, restored = "") {
  if (!canSample(p)) return;
  const shade=shadeLabel(p)
  const samplePrices=p.brand==='MILQ'?[350,700,0]:gt.samples.map(x=>Number(x)||0)
  const sampleFormats=p.base&&['A','C'].includes(p.base)?['Пробник 200 мл']:['Выкрас на бумаге','Выкрас на дощечке','Пробник 0,9 л']
  if(p.brand==='MILQ'){sampleFormats.pop();if(choice===2)choice=0}
  if(sampleFormats.length===1){samplePrices.splice(0,3,700);choice=0}
  if(p.kind==='decor'){
    sampleFormats.splice(0,3,'Планшет 30 × 50 см, один цвет','Планшет 30 × 50 см, сложный выкрас')
    samplePrices.splice(0,3,800,1200)
    if(!sampleFormats[choice])choice=0
  }
  if(p.tint&&!shade){
    const panels=[...document.querySelectorAll('[data-shade]')].filter(el=>el.dataset.shade===p.id)
    const panel=panels.find(el=>el.closest('dialog[open]'))||panels[0]
    if(panel){
     panel.open=true
     panel.querySelector('[data-code]').focus()
     return
    }
  }
  const palette = tones(p).length
    ? tones(p)
    : [[shade || p.color || "Уточнить оттенок", (p.tint&&shadeState(p).hex?"#"+shadeState(p).hex:"#e6e9e9")]];
  const selected = new Map();
  for (const pair of restored.split(",")) {
    const [i, f] = pair.split(".").map(Number);
    if (palette[i] && sampleFormats[f]) selected.set(i, f);
  }
  if (!selected.size)
    selected.set(Math.max(0, tones(p).indexOf(currentTone(p))), choice);
  let step = 0,
    sent = false,
    busy = false;
  const chip = (i) =>
    '<span class="sampleChip" style="background:' +
    (/^#[a-f0-9]{6}$/i.test(palette[i][1]) ? palette[i][1] : "#ddd") +
    '"></span>';
  const name = (i) => esc(palette[i][0]);
  const total = () => [...selected.values()].some(i=>!samplePrices[i])?"По запросу":
    sampleMoney(
      [...selected.values()].reduce((sum, f) => sum + samplePrices[f], 0),
    );
  const local = location.protocol === "file:";
  modal('<form id="sampleOrder" aria-labelledby="sampleTitle"></form>');
  const form = $("#sampleOrder");
  function renderOrder(reset = true) {
    const rows = [...selected]
      .map(
        ([i, f]) =>
          `<div class="orderLine">${p.tint&&!shadeState(p).hex?'<span></span>':chip(i)}<div><strong>${name(i)}</strong>${step ? "<small>" + sampleFormats[f] + "</small>" : '<select aria-label="Формат для ' + name(i) + '" data-format="' + i + '">' + sampleFormats.map((v, j) => '<option value="' + j + '" ' + (f === j ? "selected" : "") + ">" + v + "</option>").join("") + "</select>"}</div><b>${sampleMoney(samplePrices[f])}</b>${step||p.tint ? "" : '<button type="button" class="removeTone" data-remove="' + i + '" aria-label="Убрать ' + name(i) + '">×</button>'}</div>`,
      )
      .join("");
    const colors = palette
      .map(
        (t, i) =>
          '<button type="button" data-pick="' +
          i +
          '" title="' +
          name(i) +
          '" aria-label="' +
          name(i) +
          '" aria-pressed="' +
          selected.has(i) +
          '">' +
          chip(i) +
          "</button>",
      )
      .join("");
    const titles = ["Выберите образцы", "Пример заказа без отправки", "Встреча в салоне"];
    const progress = ["Образцы", "Контакты", "Салон"]
      .map(
        (v, i) =>
          "<li " +
          (i === step ? 'aria-current="step"' : "") +
          ' class="' +
          (i <= step ? "reached" : "") +
          '">' +
          v +
          "</li>",
      )
      .join("");
    const localUrl =
      "http://127.0.0.1:4886/#product/" +
      encodeURIComponent(p.id) +
      "?sample=0&set=" +
      encodeURIComponent([...selected].map((pair) => pair.join(".")).join(","));
    form.innerHTML = `<ol class="orderSteps">${progress}</ol><h2 id="sampleTitle" tabindex="-1">${titles[step]}</h2><div class="orderColumns"><div class="orderMain">${step === 2 ? `<div class="visitArt"></div><h3>${sent ? "Заявка отправлена продавцу" : "Демонстрация завершена"}</h3><p>${sent ? "Продавец получил список оттенков. Менеджер позвонит, чтобы согласовать стоимость и срок готовности." : "Деньги не списаны. Заявка не отправлена. После оформления продавец сообщит, когда можно приехать."}</p><p>В салоне сравните оттенки при разном освещении. Менеджер поможет рассчитать объём краски и оформить заказ.</p>` : `<p>${esc(productName(p))}</p>${!step&&!p.tint ? '<h3>Оттенки</h3><div class="orderPalette">' + colors + "</div><p>Можно выбрать несколько цветов. Для каждого укажите формат.</p>" : ""}<div class="orderLines">${rows || "<p>Выберите хотя бы один оттенок.</p>"}</div>${step === 1 ? '<div class="gtContact"><label>Имя<input name="customer" required></label><label>Телефон<input name="phone" type="tel" required></label><label><input type="checkbox" required> Согласен на <a href="#consent" target="_blank">обработку данных</a></label></div>' : ""}`}</div><div class="orderSide"><h3>Ваш заказ</h3><div class="orderTotal"><span>Образцов</span><strong>${selected.size}</strong></div><div class="orderTotal sum"><span>Итого</span><strong>${total()}</strong></div><small>Стоимость подтвердит салон</small><div class="pickup"><strong>Самовывоз из салона</strong><p>Москва, ${pickupAddress}</p><a href="${routeUrl}" target="_blank" rel="noopener">Построить маршрут</a></div>${step === 0 ? '<button class="primary" type="submit" ' + (!selected.size ? "disabled" : "") + ">Продолжить</button><small>Самовывоз из салона без предоплаты</small>" : step === 1 ? `<button type="button" class="primary" data-send-order>Заказать образцы</button><button type="button" class="orderBack" data-back>Изменить заказ</button>` : `<button type="button" class="primary" data-finish>${sent ? "Вернуться к товару" : "Вернуться к товару"}</button>${sent ? "" : '<button type="button" class="orderAlt" data-back>Вернуться к оформлению</button>'}`}<small role="status"></small></div></div>`;
    form.dataset.step = step;
    if(step===1&&gt.member){form.elements.customer.value=gt.member.name;form.elements.phone.value=gt.member.phone||''}
    if (step === 0) {
      const button = form.querySelector("[type=submit]"),
        bar = document.createElement("div");
      bar.className = "samplePayBar";
      button.before(bar);
      bar.append(button, button.nextElementSibling);
      button.textContent = "Продолжить · " + total();
    }
    if (reset) {
      dialog.scrollTop = 0;
      form.querySelector("h2").focus({ preventScroll: true });
    }
  }
  form.onchange = (e) => {
    if (!e.target.matches("[data-format]")) return;
    const i = e.target.dataset.format;
    selected.set(+i, +e.target.value);
    renderOrder(false);
    form
      .querySelector('[data-format="' + i + '"]')
      .focus({ preventScroll: true });
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if(step===1){form.querySelector("[data-send-order]").click();return}if (!busy && selected.size && step < 2) {
      step++;
      renderOrder();
    }
  };
  form.onclick = async (e) => {
    const b = e.target.closest("button");
    if (!b || busy) return;
    const d = b.dataset;
    if ("pick" in d || "remove" in d) {
      const i = Number(d.pick ?? d.remove);
      if (selected.has(i)) selected.delete(i);
      else selected.set(i, 0);
      renderOrder(false);
      form
        .querySelector('[data-pick="' + i + '"]')
        .focus({ preventScroll: true });
    } else if ("back" in d) {
      step--;
      renderOrder();
    } else if ("finish" in d) {
      dialog.close();
      
    } else if ("sendOrder" in d) {
      demoInfo()
    }
  };
  renderOrder();
}
let sendSampleRequest;
