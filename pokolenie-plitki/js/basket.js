const basketKey = "pokolenie.basket.v1";
const inquiryKey = "pokolenie.inquiries.v1";
const bagIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l1 13H4L5 8Z" stroke-linejoin="round"/><path d="M9 9V6a3 3 0 0 1 6 0v3" stroke-linecap="round"/></svg>';
const basketMoney = value => value.toLocaleString("ru-RU", {maximumFractionDigits:2}) + " ₽";
function readList(key) {
  try { const data = JSON.parse(localStorage.getItem(key)); return Array.isArray(data) ? data : []; }
  catch { return []; }
}
function addToBasketButton(p) {
  return `<button type="button" class="basketAdd" data-basket-add="${esc(p.id)}">${bagIcon}В корзину</button>`;
}
function flyBasketSample(button, product) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) return;
  const bag = document.querySelector(".basketLink");
  const card = button.closest(".productTile,.detail,.quickView");
  const picture = card?.querySelector(".frames, .viewer, .finishPreview");
  const photo = picture?.querySelector("img");
  if (!bag) return;
  document.querySelector(".basketFlightTarget")?.remove();
  let target = bag.getBoundingClientRect();
  let floatingBag;
  if (target.top < 0 || target.bottom > innerHeight || button.closest("dialog[open]")) {
    floatingBag = document.createElement("span");
    floatingBag.className = "basketFlightTarget";
    floatingBag.setAttribute("aria-hidden", "true");
    floatingBag.innerHTML = bagIcon;
    floatingBag.style.cssText = "position:fixed;inset:14px 16px auto auto;margin:0;padding:8px;box-sizing:border-box;width:44px;height:44px;border:0;border-radius:50%;background:white;color:#005865;box-shadow:0 2px 9px #00252d24;pointer-events:none;z-index:2147483646";
    document.body.append(floatingBag);
    if (floatingBag.showPopover) { floatingBag.popover = "manual"; floatingBag.showPopover(); }
    target = floatingBag.getBoundingClientRect();
    setTimeout(() => floatingBag.remove(), 480);
  }
  const bounds = picture?.getBoundingClientRect();
  const source = bounds && bounds.top + bounds.height / 2 > 0 &&
    bounds.top + bounds.height / 2 < innerHeight ? bounds : button.getBoundingClientRect();
  const x = source.left + source.width / 2;
  const y = Math.max(source.top + source.height / 2, target.bottom + 35);
  const width = Math.min(108, innerWidth * .24);
  const height = width * .76;
  const dx = target.left + target.width / 2 - x;
  const dy = target.top + target.height / 2 - y;
  const chip = document.createElement("span");
  chip.className = "basketFlight";
  chip.setAttribute("aria-hidden", "true");
  const swatch = card?.querySelector('[data-tone][aria-pressed=true], [data-variant][aria-pressed=true]');
  const image = swatch?.querySelector("img")?.currentSrc || photo?.currentSrc || slidesFor(product)[0]?.src;
  Object.assign(chip.style, {position:"fixed", inset:"auto", left:(x-width/2)+"px",
    top:(y-height/2)+"px", width:width+"px", height:height+"px", pointerEvents:"none",
    boxSizing:"border-box", margin:"0", padding:"3px", border:"0", borderRadius:"7px",
    zIndex:"2147483647", display:"grid", gridTemplateRows:"1fr auto", gap:"3px",
    overflow:"hidden", background:"#fff", color:"#003641", boxShadow:"0 2px 9px #00252d24"});
  const cover = document.createElement("span");
  cover.style.cssText = "border-radius:4px;background:center/cover #c1b59f";
  if (image) cover.style.backgroundImage = "url(" + JSON.stringify(image) + ")";
  const caption = document.createElement("span");
  caption.style.cssText = "font:600 10px/13px 'Golos Text',sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left";
  caption.textContent = product.name;
  chip.append(cover, caption);
  document.querySelector(".basketFlight")?.remove();
  document.body.append(chip);
  if (chip.showPopover) {chip.popover = "manual";chip.showPopover();}
  // Ease continuously into the bag, keeping the card visible until the final frames.
  const frames = Array.from({length:13}, (_,index) => {
    const t = index / 12;
    const rise = Math.min(20, -dy / 5) * Math.sin(Math.PI * t);
    const fold = Math.max(0, (t - .62) / .38);
    return {transform:`translate3d(${dx*t}px,${dy*t-rise}px,0) scale(${1-.94*fold})`,
      opacity:Math.min(1,(1-t)*6)};
  });
  const animation = chip.animate(frames,{duration:300,easing:"cubic-bezier(.36,.08,.28,1)",fill:"both"});
  animation.onfinish = animation.oncancel = () => chip.remove();
}
function refreshBag() {
  const count = readList(basketKey).length;
  const bag = document.querySelector(".basketLink");
  if (!bag) return;
  bag.querySelector("b").textContent = count || "";
  bag.setAttribute("aria-label", "Корзина, позиций: " + count);
}
function positionText(row) {
  return [row.name, row.sku && "арт. " + row.sku, row.tone, row.qty + " " + row.unit,
    row.price == null ? "цена по запросу" : basketMoney(row.price * row.qty)].filter(Boolean).join(" · ");
}
function basketPage() {
  const rows = readList(basketKey);
  if (!rows.length) return page("Корзина", '<p>Здесь появятся выбранные материалы.</p><a class="primary" href="#catalog">Открыть каталог</a>');
  const total = rows.reduce((sum,row) => sum + row.qty * (row.price || 0), 0);
  return page("Корзина", `<div class="basketLayout"><div>${rows.map((row,i)=>{
    const photo = item(row.id) && slidesFor(item(row.id))[0]?.src;
    return `<article class="basketRow"><a class="basketThumb" href="#product/${encodeURIComponent(row.id)}">${photo ? '<img alt="" src="'+esc(photo)+'">' : bagIcon}</a><div><a class="basketName" href="#product/${encodeURIComponent(row.id)}">${esc(row.name)}</a><small>${[row.sku && "Арт. "+row.sku,row.tone].filter(Boolean).map(esc).join(" · ")}</small><label>Количество <input aria-label="Количество: ${esc(row.name)}" type="number" value="${row.qty}" step="any" min="0.01" max="99999" data-basket-qty="${i}"> ${esc(row.unit)}</label></div><div class="basketPrice"><b>${row.price == null ? "По запросу" : basketMoney(row.qty*row.price)}</b><button type="button" data-basket-remove="${i}">Удалить</button></div></article>`;
  }).join("")}</div><section class="basketSummary"><h2>Ваша подборка</h2><p>Позиций <b>${rows.length}</b></p><p>Сумма по указанным ценам <b>${basketMoney(total)}</b></p><small>Менеджер уточнит наличие, стоимость и доставку.</small><button class="primary" data-basket-checkout>Связаться с менеджером</button></section></div>`);
}
function checkoutForm() {
  return `<form id="basketForm"><h2>Уточнить детали</h2><label>ФИО<input name="name" autocomplete="name" maxlength="120" required></label><label>Номер телефона<input name="phone" type="tel" autocomplete="tel" maxlength="24" required placeholder="+7"></label><label>Комментарий и пожелания<textarea name="comment" rows="3" maxlength="800" placeholder="Например, когда удобно позвонить"></textarea></label><label class="basketConsent"><input type="checkbox" required> <span>Соглашаюсь на <a href="#consent" target="_blank" rel="noopener">обработку персональных данных</a></span></label>${portfolioDemo ? "<small>Демоверсия. Используйте тестовые контакты. Заявка сохранится в этом браузере.</small>" : ""}<output role="alert"></output><button class="primary">Отправить</button></form>`;
}
function demoInquiries() {
  const orders = readList(inquiryKey);
  return orders.length ? orders.map(order => `<details class="basketInquiry"><summary>${esc(order.name)} · ${new Date(order.date).toLocaleDateString("ru")}</summary><p>${esc(order.phone)}</p><ul>${order.rows.map(row=>"<li>"+esc(positionText(row))+"</li>").join("")}</ul><p>${esc(order.comment)}</p></details>`).join("") : "<p>Здесь появятся заявки из корзины этого браузера.</p>";
}
document.addEventListener("click", event => {
  const add = event.target.closest("[data-basket-add]");
  const remove = event.target.closest("[data-basket-remove]");
  if (event.target.closest("[data-basket-checkout]")) return modal(checkoutForm());
  if (!add && !remove) return;
  const rows = readList(basketKey);
  if (remove) rows.splice(Number(remove.dataset.basketRemove),1);
  if (add) {
    const p = item(add.dataset.basketAdd);
    if (!p) return;
    const tone = currentTone(p)?.[2] || p.color || "";
    const old = rows.find(row=>row.id === p.id && row.tone === tone);
    if (old) old.qty = Math.min(99999, old.qty + 1);
    else rows.push({id:p.id,name:p.name,sku:p.attrs?.Артикул || p.id,tone,qty:1,unit:p.unit,price:p.price ?? null});
  }
  localStorage.setItem(basketKey,JSON.stringify(rows));
  refreshBag();
  if (remove) render();
  if (add) { flyBasketSample(add, item(add.dataset.basketAdd)); add.textContent = "Добавлено ✓"; setTimeout(()=>{add.innerHTML=bagIcon+"В корзину"},1100); }
});
document.addEventListener("change", event => {
  const field = event.target.closest("[data-basket-qty]");
  if (!field) return;
  const rows = readList(basketKey), row = rows[Number(field.dataset.basketQty)];
  if (!row) return render();
  if (!field.value || !field.checkValidity()) {field.value=row.qty;return;}
  row.qty = Number(field.value);
  localStorage.setItem(basketKey,JSON.stringify(rows));
  render();
});
document.addEventListener("submit", async event => {
  const form = event.target;
  if (form.id !== "basketForm") return;
  event.preventDefault();
  const output = form.querySelector("output"), data = new FormData(form);
  const rows = readList(basketKey);
  const order = {date:Date.now(),name:data.get("name").trim(),phone:data.get("phone").trim(),comment:data.get("comment").trim(),rows};
  if (!order.name || !/^[+\d\s()\-]+$/.test(order.phone) || !/^\d{7,15}$/.test(order.phone.replace(/\D/g,""))) {output.textContent="Проверьте имя и номер телефона.";return;}
  if (!rows.length) {output.textContent="Корзина пуста.";return;}
  const message = ["Заявка из корзины",order.name,order.phone,...rows.map(positionText),order.comment].filter(Boolean).join("\n");
  const submit = form.querySelector("button");
  if (submit.disabled) return;
  submit.disabled = true;
  try {
    if (portfolioDemo) localStorage.setItem(inquiryKey,JSON.stringify([order,...readList(inquiryKey)]));
    else {
      const result = await fetch("/api/basket",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({body:message})});
      if (!result.ok) throw Error();
    }
  } catch {output.textContent="Заявку не удалось сохранить. Корзина сохранена. Попробуйте ещё раз.";submit.disabled=false;return;}
  localStorage.removeItem(basketKey);
  render();
  modal(`<div class="basketSuccess" role="status"><h2>${portfolioDemo ? "Демозаявка сохранена" : "С вами скоро свяжутся"}</h2><p>${portfolioDemo ? "Она доступна в кабинете менеджера этого браузера. Чтобы обратиться в салон, отправьте подборку по почте." : "Менеджер получил подборку и уточнит детали по указанному номеру."}</p>${portfolioDemo ? '<a class="primary" href="mailto:'+mail+'?subject='+encodeURIComponent("Подборка материалов")+'&amp;body='+encodeURIComponent(message)+'">Открыть письмо в салон</a>' : ""}<a href="#catalog">Вернуться в каталог</a></div>`);
});
document.querySelector(".bar [data-account]")?.insertAdjacentHTML("beforebegin",`<a href="#basket" class="basketLink" aria-label="Корзина">${bagIcon}<b></b></a>`);
refreshBag();
window.addEventListener("storage", event=>{if(event.key===basketKey){refreshBag();if(location.hash==="#basket" && !dialog.open)render();}});
