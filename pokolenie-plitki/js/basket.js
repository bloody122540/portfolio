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
  const header = bag.closest("header");
  const modal = button.closest("dialog[open]");
  const buttonBounds = button.getBoundingClientRect();
  const boundsBeforeClose = picture?.getBoundingClientRect();
  if (modal) modal.close();
  header.classList.remove("isRetracted");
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
  return [row.name, row.sku && "арт. " + row.sku, row.tone, areaText(row.qty) + " " + row.unit,row.label,
    row.price == null ? "цена по запросу" : basketMoney(row.price * row.qty)].filter(Boolean).join(" · ");
}
function basketPage() {
  const rows = updateBasketRows(readList(basketKey));
  if (!rows.length) return page("Корзина", '<p>Здесь появятся выбранные материалы.</p><a class="primary" href="#catalog">Открыть каталог</a>');
  const total = rows.reduce((sum,row) => sum + row.qty * (row.price || 0), 0);
  return page("Корзина", `<div class="basketLayout"><div>${rows.map((row,i)=>{
    if(!item(row.id))return `<article class="basketRow"><span></span><div>${esc(row.name)}<small>Снят с продажи</small></div><div class="basketPrice"><button type="button" data-basket-remove="${i}">Удалить</button></div></article>`
    const photo = item(row.id) && tilePhoto(slidesFor(item(row.id))[0]?.src);
    return `<article class="basketRow"><a class="basketThumb" aria-label="Открыть товар" href="#product/${encodeURIComponent(row.id)}">${photo ? '<img'+gtMetal.photoData(item(row.id))+' loading="lazy" decoding="async" alt="" src="'+esc(photo)+'">' : bagIcon}</a><div><a class="basketName" href="#product/${encodeURIComponent(row.id)}">${esc(row.name)}</a><small>${[row.sku && "Арт. "+row.sku,row.tone].filter(Boolean).map(esc).join(" · ")}</small>${stockLabel(item(row.id))}${qtyStep(row.unit,row.asked||row.qty,'data-basket-qty="'+i+'"')}<small>${esc(row.label||'')}</small></div><div class="basketPrice"><b>${row.price == null ? "По запросу" : basketMoney(row.qty*row.price)}</b><button type="button" data-basket-remove="${i}">Удалить</button></div></article>`;
  }).join("")}</div><section class="basketSummary"><h2>Ваша подборка</h2><p>Позиций <b>${rows.length}</b></p><p>Стоимость материалов <b data-basket-total aria-live="polite">${rows.every(r=>r.price==null)?"По запросу":basketMoney(total)}</b></p><small>Заявка без оплаты. Наличие и доставку согласуем по телефону.</small>${rows.some(r=>!item(r.id))?'<p>Удалите снятые с продажи товары для оформления заявки.</p>':'<button class="primary" data-basket-checkout>Оформить заявку</button>'}<a href="#profile" class="dsText">Сохранить как смету</a></section></div>`);
}
document.addEventListener("click", event => {
  const add = event.target.closest("[data-basket-add]");
  const remove = event.target.closest("[data-basket-remove]");
  if (event.target.closest("[data-basket-checkout]")) return demoInfo();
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
  if (remove) render();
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
  field.closest(".qStep").nextElementSibling.textContent = row.label || "";
  article.querySelector(".basketPrice b").textContent = row.price == null ? "По запросу" : basketMoney(row.qty * row.price);
  const total = rows.reduce((sum, r) => sum + r.qty * (r.price || 0), 0);
  document.querySelector("[data-basket-total]").textContent = rows.every(r => r.price == null) ? "По запросу" : basketMoney(total);
});

document.querySelector(".bar [data-account]")?.insertAdjacentHTML("beforebegin",`<a href="#basket" class="basketLink" aria-label="Корзина">${bagIcon}<b></b></a>`);
refreshBag();
window.addEventListener("storage", event=>{if(event.key===basketKey){refreshBag();if(location.hash==="#basket" && !dialog.open)render();}});
