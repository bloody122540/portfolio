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

  const bag = document.querySelector(".basketLink");
  const card = button.closest(".productTile,.detail,.quickView");
  const picture = card?.querySelector(".frames, .viewer, .finishPreview");
  const photo = picture?.querySelector("img");
  if (!bag) return;
  const header = bag.closest("header");
  const modal = button.closest("dialog[open]");
  const buttonBounds = button.getBoundingClientRect();
  const boundsBeforeClose = picture?.getBoundingClientRect();
  if (modal) modal.close();
  header.classList.remove("isRetracted");
  header.classList.add("basketUpdated");
  clearTimeout(flyBasketSample.timeout);
  flyBasketSample.timeout = setTimeout(() => header.classList.remove("basketUpdated"), 1600);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) return;
  const iconBounds = bag.querySelector("svg").getBoundingClientRect();
  const headerTop = header.getBoundingClientRect().top;
  const target = {left:iconBounds.left, top:iconBounds.top - Math.min(0, headerTop),
    width:iconBounds.width, height:iconBounds.height};
  target.bottom = target.top + target.height;
  const bounds = boundsBeforeClose;
  const source = bounds && bounds.top + bounds.height / 2 > 0 &&
    bounds.top + bounds.height / 2 < innerHeight ? bounds : buttonBounds;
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
  const image = swatch?.querySelector("img")?.currentSrc || photo?.currentSrc || tilePhoto(slidesFor(product)[0]?.src);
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
  return [row.name, row.sku && "арт. " + row.sku, row.tone, row.label || areaText(row.qty) + " " + row.unit,
    row.price == null ? "цена по запросу" : basketMoney(row.price * row.qty)].filter(Boolean).join(" · ");
}
function quantityHint(row) {
  return row.label === areaText(row.asked || row.qty) + " " + row.unit ? "" : row.label || "";
}
function basketPage() {
  const rows = updateBasketRows(readList(basketKey));
  if (!rows.length) return page("Корзина", '<p>Здесь появятся выбранные материалы.</p><a class="primary" href="#catalog">Открыть каталог</a>');
  const blocked = rows.some(row => !item(row.id));
  return page("Корзина", `<div class="basketLayout"><div class="basketItems">
    ${!blocked && rows.length>1 ? '<button type="button" class="basketJump" aria-controls="basketForm">Перейти к заявке ↓</button>' : ""}${rows.map((row,i)=>{
    if(!item(row.id))return `<article class="basketRow"><span></span><div>${esc(row.name)}<small>Снят с продажи</small></div><div class="basketPrice"><button type="button" data-basket-remove="${i}" aria-label="Удалить ${esc(row.name)}">Удалить</button></div></article>`
    const photo = item(row.id) && tilePhoto(slidesFor(item(row.id))[0]?.src);
    return `<article class="basketRow"><a class="basketThumb" aria-label="Открыть товар ${esc(row.name)}" href="#product/${encodeURIComponent(row.id)}">${photo ? '<img'+gtMetal.photoData(item(row.id))+' loading="lazy" decoding="async" alt="" src="'+esc(photo)+'">' : bagIcon}</a><div><a class="basketName" href="#product/${encodeURIComponent(row.id)}">${esc(row.name)}</a><small>${[row.sku && "Арт. "+row.sku,row.tone].filter(Boolean).map(esc).join(" · ")}</small>${stockLabel(item(row.id))}${qtyStep(row.unit,row.asked||row.qty,'data-basket-qty="'+i+'"')}<small>${esc(quantityHint(row))}</small></div><div class="basketPrice"><b>${row.price == null ? "По запросу" : basketMoney(row.qty*row.price)}</b><button type="button" data-basket-remove="${i}" aria-label="Удалить ${esc(row.name)}">Удалить</button></div></article>`;
  }).join("")}</div><section class="basketSummary" aria-labelledby="basketHeading">
    <h2 id="basketHeading">Ваша заявка</h2>
    <div class="basketTotals" aria-live="polite">${basketTotals(rows)}</div>
    ${blocked ? "<p>Удалите снятые с продажи товары, чтобы продолжить.</p>" : checkoutForm()}

  </section></div>`);
}
function basketTotals(rows) {
  const known = rows.filter(r => r.price != null);
  const partial = known.length > 0 && known.length < rows.length;
  const total = known.reduce((sum,r) => sum + r.price*r.qty,0);
  const price = known.length ? (partial ? "от " : "") + basketMoney(total) : "По запросу";
  return `<div><span>Позиций · ${rows.length}</span><strong data-basket-total>${price}</strong></div>
    ${partial ? "<small>В сумму включены только позиции с указанной ценой.</small>" : ""}
`;
}
function syncBasketTotal(rows) {
  document.querySelector(".basketTotals").innerHTML = basketTotals(rows);
}
function checkoutForm() {

  return `<form id="basketForm" method="post" aria-label="Заявка на материалы">
    <small class="basketDemo">Демоверсия. Используйте тестовые данные. Контакты не сохраняются и не отправляются.</small>
    <label>Имя<input name="name" autocomplete="off" maxlength="120" placeholder="Как к вам обращаться" required></label>
    <label>Телефон<input name="phone" type="tel" autocomplete="off" maxlength="24" placeholder="+7 (___) ___-__-__" required></label>
    <details><summary>Добавить почту или комментарий</summary>
      <label>Электронная почта<input type="email" name="email" maxlength="254" autocomplete="off"></label>
      <label>Комментарий<textarea name="comment" rows="2" maxlength="800" placeholder="Когда удобно позвонить?"></textarea></label>
    </details>
    <label class="basketConsent"><input type="checkbox" name="consent" required><span>Соглашаюсь на <a href="#consent" target="_blank" rel="noopener">обработку персональных данных</a></span></label>
    <output role="alert"></output>
    <button class="primary" type="submit" data-basket-checkout>Проверить заявку</button>
  </form>`;
}
document.addEventListener("click", event => {
  if (event.target.closest(".basketJump")) {
    const form = document.getElementById("basketForm");
    form.elements.namedItem("name").focus({preventScroll:true});
    form.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
    return;
  }
  const add = event.target.closest("[data-basket-add]");
  const remove = event.target.closest("[data-basket-remove]");
  if (!add && !remove) return;
  const rows = readList(basketKey);
  if (remove) rows.splice(Number(remove.dataset.basketRemove),1);
  if (add) {
    const p = item(add.dataset.basketAdd);
    if (!p) return;
    const tone = currentToneSafe(p) || p.color || "";

    const box=add.closest('.qCalc')
    const value=box?refreshQty(box):tileResult(p,tileInfo(p).units[0],1)
    if(!value)return
    const old=rows.find(row=>row.id===p.id&&row.tone===tone&&row.unit===value.unit)
    const n=old&&value.unit==='м²'&&value.piece&&old.pieces?+((old.pieces+value.pieces)*value.piece).toFixed(8):+(((old?.qty||0)+value.qty).toFixed(8))
    if(n>99999)return
    if(old)Object.assign(old,tileResult(p,value.unit,n))
    else rows.push({id:p.id,name:productName(p),sku:p.attrs?.Артикул||p.id,tone,...value})
  }
  localStorage.setItem(basketKey,JSON.stringify(rows));
  refreshBag();
  if (remove) {
    const form = document.getElementById("basketForm");
    if (!rows.length || !form) return render();
    remove.closest(".basketRow").remove();
    if (rows.length === 1) document.querySelector(".basketJump")?.remove();
    document.querySelectorAll(".basketRow").forEach((el,i) => {
      el.querySelector("[data-basket-remove]").dataset.basketRemove = i;
      el.querySelector("[data-basket-qty]").dataset.basketQty = i;
    });
    syncBasketTotal(rows);
    const names = document.querySelectorAll(".basketName");
    names[Math.min(+remove.dataset.basketRemove, names.length - 1)]?.focus({preventScroll:true});
  }
  if (add) { flyBasketSample(add, item(add.dataset.basketAdd)); add.textContent = "Добавлено ✓"; setTimeout(()=>{add.innerHTML=bagIcon+"В корзину"},1100); }
});
document.addEventListener("change", event => {
  const field = event.target.closest("[data-basket-qty]");
  if (!field) return;
  const rows = readList(basketKey), row = rows[Number(field.dataset.basketQty)];
  if (!row) return render();
  const n=readQty(field,row.unit)
  if(!n||!item(row.id)){field.value=areaText(row.asked||row.qty);return}
  Object.assign(row,tileResult(item(row.id),row.unit,n))
  localStorage.setItem(basketKey,JSON.stringify(rows));
  const article = field.closest(".basketRow");
  field.value = areaText(row.asked || row.qty);
  field.closest(".qStep").nextElementSibling.textContent = quantityHint(row);
  article.querySelector(".basketPrice b").textContent = row.price == null ? "По запросу" : basketMoney(row.qty * row.price);
  syncBasketTotal(rows);
});

document.addEventListener("input", e => {
  if (e.target.form?.id === "basketForm") e.target.form.querySelector("output").textContent = "";
});
document.addEventListener("invalid", e => {
  if (e.target.closest("#basketForm details")) e.target.closest("details").open = true;
},true);
document.addEventListener("submit", async event => {
  const form = event.target;
  if (form.id !== "basketForm") return;
  event.preventDefault();
  const submit = form.querySelector("[type=submit]");
  if (submit.disabled || !form.reportValidity()) return;
  const output = form.querySelector("output");
  const field = form.elements;
  output.textContent = "";
  const name = field.namedItem("name").value.trim();
  const phone = field.namedItem("phone").value.trim();

  if (!name) {
    output.textContent = "Укажите имя.";
    field.namedItem("name").focus();
    return;
  }
  if (!/^\+?[\d\s()\-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g,""))) {
    output.textContent = "Проверьте номер телефона. Введите от 7 до 15 цифр.";
    field.namedItem("phone").focus();
    return;
  }
  const rows = updateBasketRows(readList(basketKey));
  if (!rows.length || rows.some(r => !item(r.id) || !tileInfo(item(r.id)).units.includes(r.unit) || !Number.isFinite(r.qty) || r.qty <= 0 || r.qty > 99999)) {
    output.textContent = "Проверьте товары и количество в корзине.";
    return;
  }
  modal(`<div class="basketSuccess" role="status"><h2>Проверка пройдена</h2><p>В демоверсии заявка не отправляется. Товары остались в корзине.</p><button class="primary" type="button" data-basket-back>Вернуться в корзину</button></div>`);
  dialog.querySelector("[data-basket-back]").onclick = () => dialog.close();
  form.reset();
});
document.querySelector(".bar [data-account]")?.insertAdjacentHTML("beforebegin",`<a href="#basket" class="basketLink" aria-label="Корзина">${bagIcon}<b></b></a>`);
refreshBag();
window.addEventListener("storage", event=>{if(event.key===basketKey){refreshBag();if(main.dataset.destination==="basket/" && !dialog.open)render();}});
