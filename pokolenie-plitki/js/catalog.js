function catalogCount(n, forms = ["модель", "модели", "моделей"]) {
  const end = n % 10;
  return n.toLocaleString("ru") + " " + forms[n%100 >= 11 && n%100 <= 14 ? 2 : end === 1 ? 0 : end >= 2 && end <= 4 ? 1 : 2];
}

function catalogSections(pool, cat, selected="") {
  if(cat==="" || pool.length<2) return null;
  const off=new Set(disabledFilters(cat));
  if(off.has("Подкатегория"))return null;
  const sectionKeys={
    0:["Рисунок","Поверхность"],1:["Рисунок","Поверхность"],2:["Поверхность","Рисунок"],
    3:["Тип","Материал"],4:["Вид обоев","Рисунок"],5:["Вид покрытия","Назначение","Блеск"],
    7:["Вид смеси","Материал"],8:["Тип","Материал"],9:["Профиль","Материал"]
  };
  const get=(p,k)=>off.has(k)||p.hiddenFilters?.includes(k)?"":String(p.attrs?.[k]||"").trim().replace(/\s+/g," ");
  const type=(p,key)=>{
    if(off.has(key)||p.hiddenFilters?.includes(key))return "";
    const custom=get(p,"Подкатегория");
    if(custom)return custom;
    const raw=get(p,"Тип");
    if(key==="Вид обоев"){
      const label=[raw,get(p,"Материал"),p.name].join(" ").toLowerCase();
      const basis=get(p,"Основа");
      if(/винил/.test(label))return "Виниловые";
      if(/бумажн(?:ые|ое|ая)\s*(?:обои|полотно)?/.test(label))return "Бумажные";
      if(/текстильн/.test(label))return "Текстильные";
      if(/флизелинов/.test(label))return "Флизелиновые";
      return raw&&raw.toLowerCase()!=="обои"?raw:({флизелин:"На флизелиновой основе",бумага:"На бумажной основе"})[basis.toLowerCase()]||basis;
    }
    if(key==="Вид покрытия"){
      if(raw)return raw;
      if(p.kind==="paint"&&/фасад|fa[cç]ade/i.test(p.name+" "+p.description))return "Фасадные краски";
      if(p.kind==="paint"&&/эмаль|enamel/i.test(p.name))return "Эмали";
      return ({paint:"Краски",primer:"Грунты",decor:"Декоративные покрытия",lacquer:"Лаки и защита"})[p.kind]||get(p,"Назначение");
    }
    if(key==="Вид смеси"){
      const text=[raw,p.name,p.description].join(" ").toLowerCase();
      if(/клей|glue/.test(text)){
        if(/монтажн/.test(text))return "Монтажный клей";
        if(/обо(?:ев|йн)/.test(text))return "Обойный клей";
        if(/плиточн|плитк/.test(text))return "Плиточный клей";
      }
      return raw||get(p,"Назначение");
    }
    if(key==="Профиль"){
      if(/плинтус/i.test(raw))return "Плинтусы и комплектующие";
      if(/для плитки/i.test(raw))return "Для плитки";
      if(/лестнич/i.test(raw))return "Для лестниц";
      if(/угол защитный/i.test(raw))return "Защитные углы";
      if(/Т-образный/i.test(raw))return "Т-образные";
      if(/внутренний универсальный/i.test(raw))return "Внутренние";
      return raw.replace(/^Профиль ([LП])-образный$/,"$1-образные").replace(/^Профиль вставка$/,"Вставки").replace(/^Полоса$/,"Полосы");
    }
    if(key==="Рисунок"&&["0","1"].includes(cat)){
      const pattern=get(p,key)||get(p,"Эффект");
      if(/^(Камень|Сланец|Кварцит|Песчаник|Метеорит|Чеппо)$/i.test(pattern))return "Камень";
      if(/^(Геометрия|Растительность|Ткань)$/i.test(pattern))return "Орнамент и ткань";
      return pattern;
    }
    return get(p,key);
  };
  let subtitle="";
  for(const key of sectionKeys[cat]||["Тип","Материал","Назначение","Поверхность"]){
    const byProduct=new Map(), totals=new Map();
    for(const p of pool){
      const label=type(p,key)||"Другие";
      byProduct.set(p,label);
      totals.set(label,(totals.get(label)||0)+1);
    }
    if(totals.size<2||totals.size===2&&totals.has("Другие")){
      if(key==="Вид обоев"&&totals.size===1&&!totals.has("Другие"))subtitle=byProduct.get(pool[0]);
      continue;
    }
    const labels=[...totals.keys()].sort((a,b)=>a==="Другие"?1:b==="Другие"?-1:totals.get(b)-totals.get(a)||a.localeCompare(b,"ru"));
    const heading=subtitle?subtitle+" · рисунок":key==="Профиль"?"Тип профиля":key==="Вид смеси"?"По назначению":key;
    return {key:"__section",param:"section",byProduct,totals,labels,heading,selected:totals.has(selected)?[selected]:[]};
  }
  return null;
}

function catalogSectionsHtml(section) {
  if(!section)return "";
  const {labels,heading,selected,totals,byProduct}=section;
  return `<div class="cfSections" role="group" aria-label="${esc(heading)}"><span>${esc(heading)}</span><div>${["",...labels].map(v=>
    `<button type="button" aria-pressed="${(selected[0]||"")===v}" data-section-value="${esc(v)}">${esc(v||"Все")}<small title="Количество артикулов">${(v?totals.get(v):byProduct.size).toLocaleString("ru")}</small></button>`).join("")}</div></div>`;
}

function catalogCompactSections(root) {
  const strip=root.querySelector(".cfSections");
  if(!strip)return;
  const items=[...strip.querySelectorAll("[data-section-value]")];
  const visible=items.filter(el=>!el.hidden);
  const count=visible.length-4;
  let more=strip.querySelector("[data-section-more]");
  if(!more){
    more=document.createElement("button");
    more.dataset.sectionMore="";
    more.type="button";
    more.setAttribute("aria-expanded","false");
    more.onclick=()=>{
      more.setAttribute("aria-expanded",String(more.getAttribute("aria-expanded")!=="true"));
      catalogCompactSections(root);
    };
    strip.querySelector("div").append(more);
  }
  if(count<=0)more.setAttribute("aria-expanded","false");
  const open=more.getAttribute("aria-expanded")==="true";
  const pinned=visible.find(el=>el.getAttribute("aria-pressed")==="true");
  const preview=new Set(visible.slice(0,4));
  if(pinned&&!preview.has(pinned)){
    preview.delete(visible[3]);
    preview.add(pinned);
  }
  for(const el of items)el.classList.toggle("cfFolded",!open&&!preview.has(el));
  more.hidden=count<=0;
  more.textContent=open?"Свернуть":"Ещё "+count;
}

function catalogIndex(pool, cat, params) {
  const off = new Set([...disabledFilters(cat), "Артикул"]);
  if (cat !== "") off.add("Категория");
  const priority = {
    "": ["Категория","Производитель","Страна","Цвет","Формат","Материал","Тип","Поверхность"],
    3: ["Тип","Цвет","Толщина","Формат","Рисунок"],
    4: ["Рисунок","Цвет","Основа","Производитель","Страна"],
    5: ["Производитель","Формат","Блеск","База","Колеровка","Цвет","Расход"],
    7: ["Тип","Формат","Производитель","Материал"],
    8: ["Тип","Формат","Материал","Цвет"],
    9: ["Тип","Материал","Формат","Цвет","Производитель"]
  }[cat] || ["Формат","Поверхность","Цвет","Рисунок","Эффект","Страна","Производитель","Назначение","Толщина"];
  const labels = new Map([
    ["Формат", ({"5":"Фасовка","7":"Фасовка","8":"Размер","9":"Размер"})[cat] || "Формат"],
    ["Цвет", cat === "9" ? "Цвет и отделка" : "Цвет"],
    ["Производитель", ["0","1","2"].includes(cat) ? "Фабрика" : "Производитель"],
    ["Тип", cat === "9" ? "Тип профиля" : "Тип"],
    ["Единица","Единица продажи"]
  ]);
  const options = new Map(), fixed = [], samples = new Map();
  const prices = pool.filter(p=>p.price != null && Number.isFinite(+p.price)).map(p=>+p.price);
  const combine=cat==="0" && !off.has("Эффект") && !off.has("Рисунок");
  if (combine) labels.set("Рисунок","Рисунок и фактура");
  const rows = pool.map(p => {
    const attrs = fields(p), values = new Map();
    if(combine) attrs.Рисунок ||= "";
    for (const key of Object.keys(attrs)) {
      if (off.has(key) || combine && key==="Эффект") continue;
      const raw=filterValues(p,key,attrs);
      if(combine && key==="Рисунок") raw.push(...filterValues(p,"Эффект",attrs));
      const list = [...new Set(raw.filter(v=>v!=null && String(v).trim()).map(v=>{
        const text=String(v).trim().replace(/\s+/g," ");
        return ["Поверхность","Рисунок","Эффект","Материал","Тип"].includes(key)
          ? text[0].toLocaleUpperCase("ru")+text.slice(1) : text;
      }))];
      if (!list.length) continue;
      values.set(key,list);
      if (!options.has(key)) options.set(key,new Map());
      const set = options.get(key);
      for (const v of list) set.set(v,(set.get(v)||0)+1);
    }
    for (const t of tones(p)) if (/^#[0-9a-f]{6}$/i.test(t[1]) && !samples.has(t[2])) samples.set(t[2],t[1]);
    return {p,values};
  });
  const facets = [];
  for (const [key,set] of options) {
    const param = key==="Страна" ? "country" : key==="Производитель" ? "brand" : "f."+key;
    const label = labels.get(key) || key;
    const incoming = params.getAll(param).map(v=>key==="Наличие" && v==="Уточнить"?"По запросу":v);
    if(combine && key==="Рисунок") incoming.push(...params.getAll("f.Эффект"));
    const values = [...set.keys()].sort((a,b)=>a.localeCompare(b,"ru",{numeric:true}));
    if(key==="Наличие")for(const v of incoming){
      if(["В наличии","Обычно в наличии","Нет в наличии","По запросу"].includes(v)&&!values.includes(v))values.push(v);
    }
    if(key==="Наличие" && values.some(v=>v==="В наличии"||v==="Нет в наличии") && !set.has("По запросу"))values.push("По запросу");
    if (values.length===1 && set.get(values[0])===pool.length && !incoming.length) {
      if (["Формат","Материал","Поверхность"].includes(key)) fixed.push(values[0]);
      continue;
    }
    const contextual=cat==="" && !priority.includes(key) && !["Наличие","Образец","Единица"].includes(key);
    const selected = values.filter(v=>incoming.some(x=>x===v || (["Производитель","Поверхность","Рисунок","Тип","Материал"].includes(key) && norm(v)===norm(x))));
    const rank = priority.indexOf(key);
    facets.push({key,label,param,values,selected,contextual,rank:rank===-1?100:rank});
  }
  facets.sort((a,b)=>a.rank-b.rank);
  const min = prices.length ? Math.floor(Math.min(...prices)) : 0;
  const max = prices.length ? Math.ceil(Math.max(...prices)) : 0;
  const units = new Set(pool.map(p=>p.unit));
  const price = !off.has("Цена") && max>min ? {min,max,unit:units.size===1 ? pool[0].unit : ""} : null;
  return {rows,facets,price,fixed,samples};
}

function catalogMatches(rows, filters, low, high, query) {
  const counts = new Map(filters.map(f=>[f.key,new Map()]));
  const active = filters.filter(f=>f.selected.length);
  const result = [], scope={min:Infinity,max:-Infinity,unknown:0,units:new Set()};
  if(rows.lastQuery!==query) {
    rows.matchOrder=query?new Map(ranked(query,rows.map(r=>r.p)).map((p,i)=>[p,i])):null;
    rows.lastQuery=query;
  }
  const matches=rows.matchOrder;
  for (const {p,values} of rows) {
    if (matches && !matches.has(p)) continue;
    let miss = null;
    for (const {key,selected} of active) {
      if (values.get(key)?.some(v=>selected.includes(v))) continue;
      if (miss!==null) { miss=false; break; }
      miss=key;
    }
    if (miss===false) continue;
    if(miss===null) {
      if(p.price==null) scope.unknown++;
      else {
        scope.min=Math.min(scope.min,+p.price);
        scope.max=Math.max(scope.max,+p.price);
        scope.units.add(p.unit);
      }
    }
    if ((low!==null || high!==null) && (p.price==null || low!==null && +p.price<low || high!==null && +p.price>high)) continue;
    if (miss===null) result.push(p);
    for (const [key,totals] of counts) {
      if (miss!==null && key!==miss) continue;
      for (const value of values.get(key)||[]) totals.set(value,(totals.get(value)||0)+1);
    }
  }
  if (matches) result.sort((a,b)=>matches.get(a)-matches.get(b));
  return {result,counts,scope};
}

function catalogPanel(index) {
  const {price,facets,samples} = index;
  const money = price ? `<details class="cfBudget" open>
    <summary><span>Цена, ₽${price.unit ? " / "+esc(price.unit) : ""}</span><small></small></summary>
    <div class="cfPair">${["min","max"].map((id,i)=>`<label><span>${i?"До":"От"}</span><input id="${id}" aria-label="Цена ${i?"до":"от"}, ₽" placeholder="${price[id].toLocaleString("ru")}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div>
    <div class="cfTrack"><i></i>${["min","max"].map((id,i)=>`<input type="range" min="${price.min}" max="${price.max}" step="1" value="${price[id]}" data-bound="${id}" aria-label="${i?"Максимальная":"Минимальная"} цена, ₽">`).join("")}</div>
    <small class="cfPriceNote" hidden></small></details>` : "";
  const markup = facets.map(({key,label,values,selected},i)=>{
    const placeholder = key==="Формат" ? "Найти размер" : key==="Цвет" ? "Найти цвет" : "Найти в списке";
    return `<details class="cfGroup" ${i<3 || selected.length?"open":""}>
      <summary>${esc(label)}<small></small></summary>
      ${values.length>6 ? `<input class="facetSearch" type="search" autocomplete="off" placeholder="${placeholder}" aria-label="Поиск в фильтре ${esc(label)}">` : ""}
      <div class="filterOptions">${values.map(v=>{
        const color = key==="Цвет" && samples.get(v);
        return `<label><input type="checkbox" name="${esc(key)}" value="${esc(v)}" ${selected.includes(v)?"checked":""}>${color?`<i style="background:${color}"></i>`:""}<span>${esc(v)}</span><span class="facetTotal" title="Количество артикулов"></span></label>`;
      }).join("")}</div><p class="cfNoMatch" hidden>Нет подходящих вариантов</p>
    </details>`;
  }).join("");
  return `<div class="filterColumn${money||markup?"":" emptyFilters"}">
      <aside id="facets" aria-label="Фильтры каталога">
        <div class="cfHeading"><b>Фильтры</b><button type="button" data-reset>Сбросить</button><button type="button" data-close-filters aria-label="Закрыть фильтры">×</button></div>
        <div class="cfBody">${money}${markup}</div>
        <div class="cfBottom"><button class="primary" type="button" data-show-results></button></div>
      </aside>
      <dialog class="cfSheet" aria-label="Подбор по параметрам"></dialog>
    </div>`;
}

function catalogPrice(panel, limits, params, schedule) {
  if (!limits) return {read:()=>[null,null], reset(){}};
  const text = ["min","max"].map(id=>panel.querySelector("#"+id));
  const sliders = [...panel.querySelectorAll("[data-bound]")];
  const track = panel.querySelector(".cfTrack");
  let {min,max} = limits;
  const clamp = n=>Math.max(min,Math.min(max,n));
  function read() {
    return text.map(el=>{
      const s=el.value.replace(/\s/g,"").replace(",",".");
      return /^\d+(?:\.\d{0,2})?$/.test(s) && Number.isFinite(+s) ? +s : null;
    });
  }
  function paint() {
    const [a,b]=read(), start=clamp(a??min), end=clamp(b??max);
    const pos = n=>(n-min)*100/(max-min)+"%";
    track.style.setProperty("--lo",pos(Math.min(start,end)));
    track.style.setProperty("--hi",pos(Math.max(start,end)));
    sliders[0].value=start;
    sliders[1].value=end;
    sliders[0].style.zIndex=end===min?1:2;
    sliders[1].style.zIndex=end===min?2:1;
    sliders[0].setAttribute("aria-valuemax",end);
    sliders[1].setAttribute("aria-valuemin",start);
    panel.querySelector(".cfBudget small").textContent=a!==null || b!==null ? "1" : "";
  }
  const format = n=>n===null?"":n.toLocaleString("ru");
  function commit() {
    let [a,b]=read();
    if (a!==null && b!==null && a>b) [a,b]=[b,a];
    text[0].value=format(a);
    text[1].value=format(b);
    paint();
  }
  text.forEach((el,i)=>{
    el.value=params.get(el.id)||"";
    el.oninput=()=>{
      const clean=el.value.replace(/[^\d,.\s]/g,"").replace(".",",").replace(/(,\d{0,2}).*$/,"$1");
      if (el.value!==clean) el.value=clean;
      paint();
      schedule(220);
    };
    el.onchange=()=>{commit();schedule(0)};
    el.onkeydown=e=>{ if(e.key==="Enter") el.blur() };
    sliders[i].oninput=()=>{
      const bound=+sliders[1-i].value;
      const v=i ? Math.max(bound,+sliders[i].value) : Math.min(bound,+sliders[i].value);
      el.value=format(v===(i?max:min)?null:v);
      paint();
      schedule(70);
    };
    sliders[i].onchange=()=>schedule(0);
  });
  commit();
  function adjust(scope) {
    const [low,high]=read();
    const active=low!==null || high!==null;
    const mixed=scope.units.size>1;
    const unit=scope.units.size===1?[...scope.units][0]:limits.unit;
    const note=panel.querySelector(".cfPriceNote");
    const box=panel.querySelector(".cfBudget");
    const from=Math.floor(scope.min),to=Math.ceil(scope.max);
    box.hidden=!active && (from>to || from===to && !scope.unknown);
    box.querySelector("summary span").textContent="Цена, ₽"+(unit?" / "+unit:"");
    note.hidden=!scope.unknown && !mixed;
    note.textContent=[
      mixed?"За единицу товара.":"",
      scope.unknown?(active?"Без указанной цены исключено · ":"Цена по запросу · ")+
        catalogCount(scope.unknown,["артикул","артикула","артикулов"]):""
    ].filter(Boolean).join(" ");
    min=from<to?from:limits.min;
    max=from<to?to:limits.max;
    sliders.forEach((s,i)=>{
      s.min=min;
      s.max=max;
      text[i].placeholder=(i?max:min).toLocaleString("ru");
    });
    paint();
  }
  return {read,commit,adjust,reset(){text.forEach(el=>el.value="");paint()}};
}

let activeCatalog = null;
function toggleFilters(open) {
  activeCatalog?.sheet(open);
}

function catalog(cat,params) {
  const route = "catalog"+(cat?"/"+cat:"");
  const pool = cat==="" ? products : products.filter(p=>inDepartment(p,+cat));
  const index = catalogIndex(pool,cat,params);
  const {facets,fixed,price} = index;
  const section=catalogSections(pool,cat,params.get("section"));
  const matching=section?[...facets,section]:facets;
  if(section)for(const row of index.rows) row.values.set(section.key,[section.byProduct.get(row.p)]);
  const special = ["3","4","5"].includes(cat);
  const options = [["","По умолчанию"],["1","Сначала дешевле"],["-1","Сначала дороже"],["name","По названию"]];
  if (pool.some(p=>p.attrs.Назначение || p.attrs.Тип)) options.push(["purpose","По назначению"]);
  if (pool.some(p=>publicStock(p)>0)) options.push(["stock","Сначала в наличии"]);
  const shortcuts = [["Наличие","В наличии","В наличии"],["Образец","В салоне","Образец в шоуруме"]]
    .filter(([key,v])=>facets.some(f=>f.key===key && f.values.includes(v)));
  const departments = liveStructure().rows.filter(r=>products.some(p=>inDepartment(p,r.id)));
  const tabs = [{id:"",name:"Все"},...departments].map(({id,name})=>
    `<a href="#catalog${id===""?"":"/"+id}" data-dept="${id}" ${String(id)===cat?'aria-current="page"':""}>${esc(name)}</a>`).join("");
  main.innerHTML=page(esc(categories[cat] || "Каталог материалов"),
    `<nav class="cfTabs" aria-label="Разделы каталога">${tabs}</nav>
     ${catalogSectionsHtml(section)}
     <div class="infoHits"></div>
     <div class="layout cfLayout ${special?"finishLayout":""}">
      ${catalogPanel(index)}
      <div class="cfList">
        <div class="row cfTools">
          <div class="cfNumbers" role="status" aria-atomic="true"><b id="count"></b><span></span></div>
          <button type="button" class="primary" data-filters aria-controls="facets" aria-haspopup="dialog" aria-expanded="false">Фильтры</button>
          <select aria-label="Сортировка">${options.map(([v,name])=>`<option value="${v}">${name}</option>`).join("")}</select>
          <button type="button" data-view aria-label="Изменить число карточек в ряду" aria-controls="results"><span aria-hidden="true"></span></button>
        </div>
        <div class="cfFind">
          <label><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/></svg>
          <input type="search" autocomplete="off" id="within" aria-label="Поиск ${cat?"в разделе":"по каталогу"}" placeholder="Название, артикул, цвет или фабрика"></label>
          ${shortcuts.map(([key,v,title])=>`<button type="button" data-fast="${key}" aria-pressed="false">${title}</button>`).join("")}
        </div>
        <div id="applied" aria-label="Выбранные параметры"></div>
        <div id="results"></div>
        <div class="cfJumpSlot"><button type="button" class="cfJump" hidden aria-label="Вернуться к фильтрам"></button></div>
        <p class="cfNote">Цену и наличие уточняйте при заказе.</p>
      </div>
     </div>`);
  const layout = main.querySelector(".cfLayout"), panel = layout.querySelector("#facets"), sheet=layout.querySelector(".cfSheet");
  const show=panel.querySelector("[data-show-results]"), trigger=layout.querySelector("[data-filters]");
  const reset=panel.querySelector("[data-reset]"), results=layout.querySelector("#results");
  const input=layout.querySelector("#within"), sort=layout.querySelector("select"), chips=layout.querySelector("#applied");
  const tabsEl=main.querySelector(".cfTabs"), current=tabsEl.querySelector('[aria-current]');
  const mobile = matchMedia("(max-width:900px)");
  if (!price && !facets.length) trigger.hidden=true;
  const title=main.querySelector("h1");
  if (fixed.length) {
    const note=document.createElement("small");
    note.className="cfFixed";
    note.textContent=fixed.join(" · ");
    title.after(note);
  }
  title.closest("section").classList.add("cfCatalog");
  function alignTab() {
    if(current && tabsEl.isConnected) tabsEl.scrollLeft=Math.max(0,current.offsetLeft-tabsEl.clientWidth/2+current.offsetWidth/2);
  }
  alignTab();
  document.fonts.ready.then(alignTab);
  const tabResize=typeof ResizeObserver==="undefined"?null:new ResizeObserver(alignTab);
  tabResize?.observe(tabsEl);
  input.value=params.get("q")||"";
  if (options.some(([v])=>v===params.get("sort"))) sort.value=params.get("sort");
  if (!CSS.supports("appearance","base-select")) setupSort(sort);
  syncCatalogDensity();
  let timer, lastQuery, lastSelection, lastMatches, lastList, lastSort, position=history.state?.gtPosition;
  try {
    const saved=JSON.parse(sessionStorage.getItem("gtJumpBack"));
    if(saved?.href===location.href) {
      position=saved;
      sessionStorage.removeItem("gtJumpBack");
    }
  }catch{}
  const budget=catalogPrice(panel,price,params,schedule);
  const groups = [...panel.querySelectorAll(".cfGroup")].map((node,i)=>{
    const facet=facets[i], finder=node.querySelector(".facetSearch"), badge=node.querySelector("small");
    const list=node.querySelector(".filterOptions"), none=node.querySelector(".cfNoMatch");
    const items=[...list.querySelectorAll("input")].map(el=>({el,span:el.parentNode.lastElementChild,term:clean(el.value).replaceAll(" ","")}));
    const filter=()=>{
      const term=clean(finder?.value||"").replaceAll(" ","");
      let available=0;
      for(const {el,term:value} of items) {
        const hidden=el.disabled || !value.includes(term);
        if (el.parentNode.hidden!==hidden) el.parentNode.hidden=hidden;
        if(!hidden) available++;
      }
      none.hidden=available>0;
      none.textContent=term?"В списке нет совпадений":"Измените другие параметры";
    };
    if(finder) finder.oninput=()=>{filter();list.scrollTop=0};
    return {facet,node,items,finder,filter,badge,list,none};
  });
  const fast=[...layout.querySelectorAll("[data-fast]")].map((btn,i)=>{
    const {items}=groups.find(g=>g.facet.key===btn.dataset.fast);
    const el=items.find(r=>r.el.value===shortcuts[i][1]).el;
    btn.onclick=()=>{el.checked=!el.checked;refresh()};
    return {btn,el};
  });
  const sectionButtons=[...main.querySelectorAll('.cfSections [data-section-value]')];
  for(const button of sectionButtons)button.onclick=()=>{
    const value=button.dataset.sectionValue;
    section.selected=value?[value]:[];
    refresh();
  };
  function collect() {
    for(const {facet,items} of groups) facet.selected=items.filter(r=>r.el.checked).map(r=>r.el.value);
  }
  function schedule(ms) {
    clearTimeout(timer);
    if(ms) timer=setTimeout(refresh,ms);
    else refresh();
  }
  function highlight(counts) {
    if(section){
      const totals=counts.get(section.key);
      const all=[...totals.values()].reduce((n,x)=>n+x,0);
      for(const button of sectionButtons){
        const value=button.dataset.sectionValue;
        const n=value?(totals.get(value)||0):all;
        const checked=value===(section.selected[0]||"");
        button.setAttribute("aria-pressed",String(checked));
        button.hidden=!!value&&!n&&!checked;
        button.querySelector("small").textContent=n.toLocaleString("ru");
      }
    }
    if(section)catalogCompactSections(main);
    for(const {facet,node,items,filter,badge,list,finder} of groups) {
      const totals=counts.get(facet.key);
      let count=0;
      for(const {el,span} of items) {
        const n=totals.get(el.value)||0;
        if(span.textContent!==String(n)) span.textContent=n;
        const disabled=!n && !el.checked;
        if (disabled!==el.disabled) el.disabled=disabled;
        if(!disabled) count++;
      }
      badge.textContent=facet.selected.length||"";
      if(finder) finder.hidden=count<=6 && !finder.value;
      node.hidden=!facet.selected.length && (!count || facet.contextual && !input.value.trim() && !facets.some(f=>f.key==="Категория" && f.selected.length));
      filter();
      if(list.scrollTop && !node.contains(document.activeElement)) list.scrollTop=0;
    }
    for(const {btn,el} of fast) {
      btn.disabled=el.disabled;
      btn.setAttribute("aria-pressed",String(el.checked));
    }
  }
  function syncUrl(query,low,high) {
    const qs=new URLSearchParams();
    if(query) qs.set("q",query);
    for(const {param,selected} of matching) for(const v of selected) qs.append(param,v);
    if(low!==null) qs.set("min",low);
    if(high!==null) qs.set("max",high);
    if(sort.value) qs.set("sort",sort.value);
    const hash=qs.size ? "#"+route+"?"+qs : document.body.dataset.route===route ? "" : "#"+route;
    if(hash!==location.hash) {
      const state={...history.state};
      delete state.gtPosition;
      history.replaceState(state,"",location.pathname+location.search+hash);
    }
  }
  function syncChips(query,low,high) {
    const entries=[];
    if(section?.selected.length)entries.push([section.selected[0],()=>section.selected=[]]);
    if(query) entries.push([query,()=>input.value=""]);
    if(low!==null || high!==null) {
      entries.push([[low===null?"":"от "+low.toLocaleString("ru"),high===null?"":"до "+high.toLocaleString("ru")].filter(Boolean).join(" ")+" ₽",budget.reset]);
    }
    for(const {facet,items} of groups) for(const {el} of items) if(el.checked){
      const name=["Наличие","Образец","База","Класс износостойкости"].includes(facet.key)?facet.label+" · "+el.value:el.value;
      entries.push([name,()=>el.checked=false]);
    }
    const n=entries.length;
    trigger.textContent=n?"Фильтры · "+n:"Фильтры";
    jump.textContent=trigger.textContent;
    reset.disabled=!n;
    chips.innerHTML=entries.map(([value],i)=>`<button type="button" data-cf-remove="${i}" aria-label="Убрать ${esc(value)}">${esc(value)}<span aria-hidden="true">×</span></button>`).join("")+
      (n>1?'<button type="button" data-clear>Сбросить всё</button>':"");
    chips.onclick=e=>{
      const btn=e.target.closest("[data-cf-remove]");
      if(!btn) return;
      const i=+btn.dataset.cfRemove;
      entries[i][1]();
      refresh();
      (chips.children[i]||chips.lastElementChild||input).focus({preventScroll:true});
    };
  }
  function refresh() {
    clearTimeout(timer);
    if(!layout.isConnected) return;
    collect();
    const [low,high]=budget.read(), query=input.value.trim(), order=sort.value;
    const selection=JSON.stringify([query,low,high,matching.map(f=>f.selected)]);
    if(lastSelection!==selection) {
      lastMatches=catalogMatches(index.rows,matching,low,high,query);
      lastSelection=selection;
      budget.adjust?.(lastMatches.scope);
      highlight(lastMatches.counts);
      syncChips(query,low,high);
    }
    if(query!==lastQuery) {
      search.value=query;
      main.querySelector(".infoHits").innerHTML=cat===""?infoLinks(query):"";
      lastQuery=query;
    }
    if(lastSort!==order) {
      const button=layout.querySelector("#sortText");
      if(button) button.textContent=sort.selectedOptions[0].textContent;
      layout.querySelectorAll(".sortBox button").forEach((el,i)=>el.setAttribute("aria-pressed",i===sort.selectedIndex));
      lastSort=order;
    }
    if(!sheet.open) syncUrl(query,low,high);
    const list=lastMatches.result.slice();
    const colors=facets.find(f=>f.key==="Цвет")?.selected||[];
    if(colors.length) for(const p of list) {
      if(!tones(p).length || colors.includes(currentTone(p)?.[2])) continue;
      const matched=tones(p).findIndex(t=>colors.includes(t[2]));
      if(matched!==-1) rememberTone(p,matched);
    }
    if(order) list.sort((a,b)=>{
      if(order==="stock")return Number(publicStock(b)>0)-Number(publicStock(a)>0);
      if(order==="name")return a.name.localeCompare(b.name,"ru",{numeric:true});
      if(order==="purpose")return (a.attrs.Назначение||a.attrs.Тип||"я").localeCompare(b.attrs.Назначение||b.attrs.Тип||"я","ru");
      if(a.price==null || b.price==null) return Number(a.price==null)-Number(b.price==null);
      return (a.price-b.price)*Number(order);
    });
    else if(!query && cat==="5")list.sort((a,b)=>Number(!!b.supply)-Number(!!a.supply));
    layout.classList.toggle("cfTiles",list.length>0 && list.every(p=>[0,1,2].includes(p.cat)));
    const models=groupedCatalog(list), total=catalogCount(models.length);
    layout.querySelector("#count").textContent=total;
    layout.querySelector(".cfNumbers span").textContent=list.length===models.length?"":catalogCount(list.length,["артикул","артикула","артикулов"]);
    layout.classList.toggle("cfSingle",models.length===1 && [0,1,2,8,9].includes(models[0].cat));
    show.textContent=models.length ? "Показать "+total : "Нет совпадений";
    show.disabled=!models.length;
    activeCatalog.allowed=new Set(list.map(p=>p.id));
    const signature=JSON.stringify([colors,list.map(p=>p.id)]);
    if(signature===lastList) return;
    const returnTop=lastList!==undefined && !mobile.matches && !sheet.open && layout.getBoundingClientRect().top < -200;
    lastList=signature;
    results.innerHTML=models.length?cards(models):`<div class="cfEmpty"><h2>Нет совпадений</h2><p>Снимите один из фильтров или измените запрос.</p><button type="button" class="primary" data-clear>Сбросить фильтры</button>${cat?'<a class="underline" href="#catalog">Весь каталог</a>':""}${formButton("Помочь с подбором")}</div>`;
    for(const tab of results.querySelectorAll(".sceneTabs button")) tab.setAttribute("aria-label",tab.textContent.trim());
    watchProducts();
    if(returnTop) layout.scrollIntoView({block:"start",behavior:"instant"});
  }
  function clear() {
    menuBrand=country=letter="";
    if(section)section.selected=[];
    input.value="";
    budget.reset();
    for(const {items,finder,list} of groups) {
      if(finder) finder.value="";
      list.scrollTop=0;
      for(const {el} of items) el.checked=false;
    }
    lastSelection=null;
    refresh();
    panel.querySelector(".cfBody").scrollTop=0;
  }
  reset.onclick=clear;
  layout.addEventListener("click",e=>{
    if(e.target.closest("[data-clear]")) {clear(); input.focus({preventScroll:true})}
  });
  input.oninput=()=>schedule(160);
  input.onkeydown=e=>{if(e.key==="Enter")refresh()};
  sort.onchange=refresh;
  panel.addEventListener("change",e=>{if(e.target.type==="checkbox") refresh()});
  const jump=layout.querySelector(".cfJump");
  const jumpObserver=typeof IntersectionObserver==="undefined"?null:new IntersectionObserver(([entry])=>{
    jump.hidden=trigger.hidden || entry.boundingClientRect.bottom>=0 || entry.isIntersecting;
  });
  jumpObserver?.observe(layout.querySelector(".cfTools"));
  jump.onclick=()=>toggle(true);
  const column=layout.querySelector(".filterColumn");
  function toggle(open) {
    if(open && !mobile.matches || open===sheet.open) return;
    filterOpen=open;
    trigger.setAttribute("aria-expanded",String(open));
    if(open) {
      sheet.append(panel);
      panel.classList.add("open");
      sheet.showModal();
      panel.querySelector(".cfBody").scrollTop=0;
    } else {
      sheet.close();
      column.prepend(panel);
      panel.classList.remove("open");
      budget.commit?.();
      refresh();
      (jump.hidden?trigger:jump).focus({preventScroll:true});
    }
  }
  sheet.oncancel=e=>{e.preventDefault();toggle(false)};
  panel.querySelector("[data-close-filters]").onclick=()=>toggle(false);
  show.onclick=()=>{
    toggle(false);
    layout.scrollIntoView({block:"start",behavior:"instant"});
    trigger.focus({preventScroll:true});
  };
  const resized=()=>{
    input.placeholder=mobile.matches?"Название или артикул":"Название, артикул, цвет или фабрика";
    if(!mobile.matches && sheet.open) toggle(false);
  };
  resized();
  mobile.addEventListener("change",resized);
  function updateAvailability(){
    let changed=false;
    for(const {p,values} of index.rows){
      const current=values.get("Наличие");
      if(!current || current[0]===availabilityText(p))continue;
      current[0]=availabilityText(p);
      changed=true;
    }
    if(!changed)return;
    const facet=facets.find(f=>f.key==="Наличие");
    lastSelection=null;
    if(facet?.selected.length || sort.value==="stock")refresh();
    else if(facet)highlight(catalogMatches(index.rows,matching,...budget.read(),input.value.trim()).counts);
  }
  document.addEventListener("gt:availability",updateAvailability);
  activeCatalog={sheet:toggle,dispose(){
    document.removeEventListener("gt:availability",updateAvailability);
    jumpObserver?.disconnect();
    tabResize?.disconnect();
    mobile.removeEventListener("change",resized);
    clearTimeout(timer);
    if(sheet.open) sheet.close();
    filterOpen=false;
  }};
  results.addEventListener("click",e=>{
    const a=e.target.closest("a"), tile=a?.closest("article.productTile");
    if(!tile || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button!==0) return;
    const dest=new URL(a.href);
    if(dest.origin!==location.origin) return;
    const pos={href:location.href,index:[...results.querySelectorAll("article.productTile")].indexOf(tile),top:tile.getBoundingClientRect().top};
    history.replaceState({...history.state,gtPosition:pos},"",location.href);
    try {sessionStorage.setItem("gtSelection",JSON.stringify({...pos,to:dest.href}))}catch{}
  },true);
  refresh();
  if(position && position.href===location.href) {
    const more=results.querySelector(".moreProducts");
    let n=12;
    while(more?.isConnected && n<=position.index) {appendProducts(more); n+=12}
    const tile=results.querySelectorAll("article.productTile")[position.index];
    if(tile) requestAnimationFrame(()=>{
      if(tile.isConnected && location.href===position.href) {
        window.scrollBy({top:tile.getBoundingClientRect().top-position.top,behavior:"instant"});
        tile.querySelector("a")?.focus({preventScroll:true});
      }
    });
  }
}

function catalogReturn() {
  const crumb=main.querySelector(".crumb");
  if(!crumb) return;
  try {
    const pos=JSON.parse(sessionStorage.getItem("gtSelection"));
    if(!pos || pos.to!==location.href || new URL(pos.href).origin!==location.origin) return;
    const back=document.createElement("a");
    back.className="cfBack";
    back.href=pos.href;
    back.textContent="К подборке";
    back.onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||history.length<2) return;
      const previous=window.navigation?.entries?.()[window.navigation.currentEntry.index-1]?.url;
      if(previous===pos.href) {e.preventDefault(); history.back()}
      else {try {sessionStorage.setItem("gtJumpBack",JSON.stringify(pos))}catch{}}
    };
    crumb.append(back);
  }catch{}
}
