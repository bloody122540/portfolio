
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
    const meta=area?.querySelector(".gtItemMeta")
    if(meta)meta.textContent=[area.matches(".detail")&&p.country,materialInfo(p)].filter(Boolean).join(" · ")
    area
      ?.querySelectorAll("[data-color-label]")
      .forEach((n) => (n.textContent = active[2]));
  });
}
function previewFinish(p, detail = false) {
  if(p.family&&!tileFamily(p))return `<div class="finishPreview tilePreview" data-tile="${esc(p.id)}">${productViewer(p,detail)}${variantPicker(p)}</div>`;
  if(!p.xrGroup && p.photos?.length&&!tileFamily(p))return productViewer(p,detail);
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
  return canSample(p)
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

const shadeMemory=new Map()
const fanCache=new Map()
function canSample(p){
 return p?.cat===5&&(!p.supply||p.tint&&['paint','decor'].includes(p.kind))
}
function shadeKey(p){return 'gt-shade:'+JSON.stringify([p.brand,p.family||p.id])}
function shadeSystems(p){
 if(p.brand==='Arcobaleno')return ['RAL','NCS','Arcobaleno']
 return ['MILQ','Swiss Lake'].includes(p.brand)?['RAL','NCS','Swiss Lake','Nuance','Другая']:['RAL','NCS']
}
function shadeState(p){
 const key=shadeKey(p)
 if(!shadeMemory.has(key)){
  let value
  try{value=JSON.parse(sessionStorage.getItem(key))}catch{}
  if(!shadeSystems(p).includes(value?.system))value={system:'RAL'}
  shadeMemory.set(key,{system:value?.system,code:typeof value?.code==='string'?value.code.slice(0,50):'',hex:/^[a-f0-9]{6}$/i.test(value?.hex)?value.hex:''})
 }
 return shadeMemory.get(key)
}
function shadeLabel(p){
 if(!p.tint)return ''
 const {system,code}=shadeState(p)
 const name=code.trim().replace(/\s+/g,' ')
 return !name?'':system==='Другая'||name.toLowerCase().startsWith(system.toLowerCase())?name:system+' '+name
}
function shadePanel(p){
 if(!p.tint)return ''
 const val=shadeState(p)
 return `<details class="gtShade" data-shade="${esc(p.id)}"><summary>Оттенок <span>${esc(shadeLabel(p)||'Выбрать или ввести код')}</span></summary>
 <div class="gtShadeBody"><label>Палитра<select aria-label="Палитра" data-system>${shadeSystems(p).map(n=>'<option '+(val.system===n?'selected':'')+'>'+n+'</option>').join('')}</select></label>
 <label>Код оттенка<input type="text" data-code maxlength="50" autocomplete="off" value="${esc(val.code)}" placeholder="Например, 9010"></label>
 <a class="gtReference" target="_blank" rel="noopener noreferrer" hidden></a>
 <div class="gtFan" hidden><input type="search" data-find-shade placeholder="Поиск по названию или коду" aria-label="Найти оттенок"><div class="gtSwatches"></div><button type="button" data-shades-next>Ещё оттенки</button></div>
 <small>Цвет на экране может отличаться от выкраса. Возможность и стоимость колеровки подтвердит менеджер.</small></div></details>`
}
function saveShade(el,p,next){
 const value=shadeState(p)
 Object.assign(value,next)
 try{sessionStorage.setItem(shadeKey(p),JSON.stringify(value))}catch{}
 for(const panel of document.querySelectorAll('[data-shade]')){
  const entry=item(panel.dataset.shade)
  if(!entry||shadeKey(entry)!==shadeKey(p))continue
  const label=panel.querySelector('summary span')
  label.textContent=shadeLabel(p)||'Выбрать или ввести код'
  panel.querySelector('[data-code]').value=value.code
  panel.querySelector('[data-system]').value=value.system
  if(panel!==el){panel.revision=(panel.revision||0)+1;panel.querySelector('.gtFan').hidden=true;if(panel.open)renderFan(panel)}
 }
}
async function renderFan(panel,limit=24){
 const sys=panel.querySelector('[data-system]').value
 const box=panel.querySelector('.gtFan'),grid=box.querySelector('.gtSwatches'),more=box.querySelector('[data-shades-next]')
 const slug={'Swiss Lake':'fan',Nuance:'nuance'}[sys]
 const ref=panel.querySelector('.gtReference')
 const paint=item(panel.dataset.shade)
 const chart=paint?.docs?.['Палитра цветов']||paint?.chart
 const href={Arcobaleno:chart||'https://arcodecor.ru/catalog',RAL:'https://www.ral-farben.de/en/all-ral-colours',NCS:'https://ncscolour.com/en-int/collections/colour-samples'}[sys]
 ref.hidden=!href
 if(href){ref.href=href;ref.textContent=sys==='Arcobaleno'&&!chart?'Открыть каталог Arcobaleno в новой вкладке':'Открыть палитру '+sys+' в новой вкладке'}
 box.hidden=!slug
 const rev=panel.revision=(panel.revision||0)+1
 panel.querySelector('[data-code]').placeholder={RAL:'Например, 9010',NCS:'S 0502-Y','Swiss Lake':'SL-0001',Nuance:'NC10-0001',Arcobaleno:'Код по вееру Arcobaleno'}[sys]||'Введите код'
 if(!slug)return
 if(!fanCache.has(slug))fanCache.set(slug,fetch('/portfolio/pokolenie-plitki/'+slug+'.json?v=dec14b').then(r=>{if(!r.ok)throw Error();return r.json()}))
 more.hidden=true
 grid.replaceChildren()
 try{
  const entries=await fanCache.get(slug)
  if(panel.revision!==rev||!panel.isConnected)return
  const query=box.querySelector('[data-find-shade]').value.toLowerCase().trim()
  const results=entries.filter(([code,name])=>!query||(code+' '+name).toLowerCase().includes(query))
  grid.innerHTML=results.slice(0,limit).map(([code,name,hex])=>`<button type="button" data-shade-code="${esc(code.toUpperCase())}" data-hex="${hex}" title="${esc(name)}" aria-label="${esc(code+' '+name)}"><i style="background:#${hex}"></i>${esc(code.toUpperCase())}</button>`).join('')
  if(!results.length)grid.textContent='Совпадений нет. Можно ввести код вручную.'
  more.hidden=limit>=results.length
  more.dataset.shadesNext=limit+24
 }catch{
  if(panel.revision!==rev)return
  fanCache.delete(slug)
  grid.textContent='Палитра недоступна. Введите код вручную.'
 }
}
document.addEventListener('toggle',e=>{
 if(e.target.matches?.('[data-shade]')&&e.target.open)renderFan(e.target)
},true)
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-shade] [data-system]'))return
 const el=e.target.closest('[data-shade]')
 saveShade(el,item(el.dataset.shade),{system:e.target.value,code:'',hex:''})
 el.querySelector('[data-find-shade]').value=''
 renderFan(el)
})
document.addEventListener('input',e=>{
 const el=e.target.closest('[data-shade]')
 if(!el)return
 if(e.target.matches('[data-code]'))saveShade(el,item(el.dataset.shade),{code:e.target.value,hex:''})
 if(e.target.matches('[data-find-shade]'))renderFan(el)
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-shade-code],[data-shades-next]')
 if(!b)return
 const panel=b.closest('[data-shade]')
 if(b.hasAttribute('data-shades-next'))return renderFan(panel,+b.dataset.shadesNext)
 saveShade(panel,item(panel.dataset.shade),{code:b.dataset.shadeCode,hex:b.dataset.hex})
 panel.open=false
 panel.querySelector('summary').focus({preventScroll:true})
})
