// Примерные цены для макета. Платёжный шлюз не подключён.
const samplePrices = [250, 550, 1200];
const sampleMoney = (n) => n.toLocaleString("ru-RU") + " ₽";
const pickupAddress = "Калужское шоссе, 2с1, вход 5, павильон Г16";
function sampleGuide(p) {
  return `<section class="sampleGuide"><h3>Посмотрите цвет вживую</h3><ol><li>Выберите оттенки и формат образцов</li><li>Проверьте заказ и перейдите к оплате</li><li>Дождитесь сообщения о готовности, сравните образцы в салоне и закажите краску</li></ol><div class="paintActions">${sampleButton(p)}${formButton("Уточнить у менеджера", p.id)}</div><small>Пока доступна демонстрация оплаты.</small></section>`;
}
function openSampleOrder(p, choice = 0, restored = "") {
  if (!p || p.cat !== 5) return;
  const palette = tones(p).length
    ? tones(p)
    : [[p.color || "Уточнить оттенок", "#e6e9e9"]];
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
  const total = () =>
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
          `<div class="orderLine">${chip(i)}<div><strong>${name(i)}</strong>${step ? "<small>" + sampleFormats[f] + "</small>" : '<select aria-label="Формат для ' + name(i) + '" data-format="' + i + '">' + sampleFormats.map((v, j) => '<option value="' + j + '" ' + (f === j ? "selected" : "") + ">" + v + "</option>").join("") + "</select>"}</div><b>${sampleMoney(samplePrices[f])}</b>${step ? "" : '<button type="button" class="removeTone" data-remove="' + i + '" aria-label="Убрать ' + name(i) + '">×</button>'}</div>`,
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
    const titles = ["Выберите образцы", "Проверьте заказ", "Встреча в салоне"];
    const progress = ["Образцы", "Оплата", "Салон"]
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
    form.innerHTML = `<ol class="orderSteps">${progress}</ol><h2 id="sampleTitle" tabindex="-1">${titles[step]}</h2><div class="orderColumns"><div class="orderMain">${step === 2 ? `<div class="visitArt"></div><h3>${sent ? "Заявка отправлена продавцу" : "Демонстрация завершена"}</h3><p>${sent ? "Продавец получил список оттенков. Уточните оплату и дождитесь подтверждения готовности в чате." : "Деньги не списаны. Заявка не отправлена. После оформления продавец сообщит, когда можно приехать."}</p><p>В салоне сравните оттенки при разном освещении. Менеджер поможет рассчитать объём краски и оформить заказ.</p>` : `<p>${esc(p.brand)} · ${esc(p.name)}</p>${!step ? '<h3>Оттенки</h3><div class="orderPalette">' + colors + "</div><p>Можно выбрать несколько цветов. Для каждого укажите формат.</p>" : ""}<div class="orderLines">${rows || "<p>Выберите хотя бы один оттенок.</p>"}</div>${step === 1 ? '<div class="demoNote"><strong>Демонстрация оплаты</strong><p>Цены указаны для примера. Деньги не списываются. Можно пройти демонстрацию или отправить реальную заявку продавцу в чат без оплаты.</p></div>' : ""}`}</div><div class="orderSide"><h3>Ваш заказ</h3><div class="orderTotal"><span>Образцов</span><strong>${selected.size}</strong></div><div class="orderTotal sum"><span>Итого</span><strong>${total()}</strong></div><small>Пример расчёта</small><div class="pickup"><strong>Самовывоз из салона</strong><p>Москва, ${pickupAddress}</p><a href="${routeUrl}" target="_blank" rel="noopener">Построить маршрут</a></div>${step === 0 ? '<button class="primary" type="submit" ' + (!selected.size ? "disabled" : "") + ">Перейти к оплате</button><small>Демонстрация без списания денег</small>" : step === 1 ? `<button class="primary" type="submit">Демооплата · ${total()}</button>${local ? '<a class="orderAlt" href="' + localUrl + '">Продолжить на сервере для отправки</a>' : '<button type="button" class="orderAlt" data-send-order>Отправить заявку без оплаты</button>'}<button type="button" class="orderBack" data-back>Изменить заказ</button>` : `<button type="button" class="primary" data-finish>${sent ? "Открыть чат" : "Вернуться к товару"}</button>${sent ? "" : '<button type="button" class="orderAlt" data-back>Вернуться к оформлению</button>'}`}<small role="status"></small></div></div>`;
    form.dataset.step = step;
    if (step === 0) {
      const button = form.querySelector("[type=submit]"),
        bar = document.createElement("div");
      bar.className = "samplePayBar";
      button.before(bar);
      bar.append(button, button.nextElementSibling);
      button.textContent = "Перейти к оплате · " + total();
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
    if (!busy && selected.size && step < 2) {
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
      if (sent && $("#chatPanel").hidden) $(".chatLaunch").click();
    } else if ("sendOrder" in d) {
      busy = true;
      form.querySelectorAll("button").forEach((n) => (n.disabled = true));
      const body = [
        "Заявка на образцы краски. Без оплаты.",
        p.brand + " · " + p.name,
        p.attrs.Артикул ? "Артикул " + p.attrs.Артикул : "",
        ...[...selected].map(
          ([i, f]) => palette[i][0] + " · " + sampleFormats[f],
        ),
        "Самовывоз из салона. Подскажите стоимость, способ оплаты и срок готовности.",
      ]
        .filter(Boolean)
        .join("\n");
      try {
        await sendSampleRequest(body);
        sent = true;
        step = 2;
        renderOrder();
      } catch {
        form.querySelectorAll("button").forEach((n) => (n.disabled = false));
        form.querySelector("[role=status]").textContent =
          "Заявка не отправлена. Проверьте соединение и повторите попытку.";
      } finally {
        busy = false;
      }
    }
  };
  renderOrder();
}
let sendSampleRequest;
