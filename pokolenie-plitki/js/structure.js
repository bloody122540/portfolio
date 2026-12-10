let publishedStructure, structureDraft, activeGroup = 0;
function liveStructure() {
  return publishedStructure || {
    revision:0, global:[],
    rows:categories.map((name,id)=>({id,name,menu:true,unit:defaultUnits[id],attrs:categoryDefaults[id],off:[]}))
  };
}
function applyStructure(config) {
  if (!config?.rows.length) return;
  publishedStructure=config;
  for (const r of config.rows) {
    categories[r.id]=r.name;
    categoryDefaults[r.id]=r.attrs;
    defaultUnits[r.id]=r.unit;
  }
  savedCatalogs.clear();
  document.querySelectorAll('.salonLinks a[href^="#catalog/"]').forEach(a=>{
    a.textContent=categories[Number(a.hash.split('/')[1])];
  });
}
function disabledFilters(cat) {
  const config=liveStructure();
  return cat==="" ? config.global : config.rows.find(r=>r.id===Number(cat))?.off || [];
}
function structureEditor() {
  structureDraft ??= structuredClone(liveStructure());
  return '<div class="structure">'+structureBody()+'</div>';
}
function structureBody() {
  const {rows,global}=structureDraft;
  const r=rows.find(x=>x.id===activeGroup);
  const off=r?r.off:global;
  const pool=products.filter(p=>!r||inDepartment(p,r.id));
  const keys=[...new Set(["Цена",...(r?[]:["Категория"]),"Производитель","Страна","Цвет","Наличие","Образец","Единица",
    ...(r?r.attrs:rows.flatMap(x=>x.attrs)),...pool.flatMap(p=>Object.keys(p.attrs||{}))])].filter(k=>k!=="Артикул");
  const pick=x=>`<button data-group-id="${x.id}" aria-pressed="${activeGroup===x.id}"><span>${esc(x.name)}</span><small>${x.menu?"":"Вне меню"}</small></button>`;
  return `<div class="stHead"><h2>Структура каталога</h2><button class="primary" data-st="add">Добавить категорию</button></div>
    <div class="stGrid"><div class="stList"><input type="search" placeholder="Найти категорию" aria-label="Найти категорию" data-find-group>
    <button data-group-id="-1" aria-pressed="${!r}">Весь каталог</button>${rows.map(pick).join("")}</div>
    <div class="stPanel">${r?`<div class="stFields"><label>Название категории<input data-prop="name" maxlength="60" value="${esc(r.name)}"></label>
    <label>Единица продажи<input data-prop="unit" maxlength="24" value="${esc(r.unit)}"></label></div>
    <label class="stSwitch"><input type="checkbox" data-prop="menu" ${r.menu?"checked":""}>Показывать в выпадающем меню</label>
    <small>Если выключить, категория останется в каталоге и поиске.</small>
    <div class="stOrder">Порядок в меню <button data-st="up" ${rows[0]===r?"disabled":""}>Выше</button><button data-st="down" ${rows.at(-1)===r?"disabled":""}>Ниже</button></div>
    <label>Характеристики новых карточек<input data-prop="attrs" value="${esc(r.attrs.join(", "))}" placeholder="Например, ширина, толщина, материал"></label>
    <small>Разделяйте названия запятыми. Существующие карточки сохранят свои данные.</small>`:"<h3>Весь каталог</h3><p>Эти настройки действуют при просмотре всех материалов вместе.</p>"}
    <div class="stHead"><h3>Фильтры</h3><button data-st="all">Включить все</button><button data-st="none">Выключить все</button></div>
    <small>На сайте появятся фильтры с заполненными значениями. Страна и производитель также управляют выбором в меню категории.</small>
    <div class="stFilters">${keys.map(k=>`<label class="stSwitch"><input type="checkbox" data-filter-key="${esc(k)}" ${off.includes(k)?"":"checked"}>${esc(k)}</label>`).join("")}</div>
    ${r&&r.id<liveStructure().rows.length?`<a href="#edit?cat=${r.id}">Добавить товар в категорию</a>`:""}
    </div><div class="stPreview"><h3>Меню каталога</h3><small>Предпросмотр порядка</small><div data-preview>${rows.filter(x=>x.menu).map(pick).join("")}</div></div></div>
    <div class="stActions"><output role="status"></output><button data-st="reset">Отменить изменения</button><button class="primary" data-st="save">Сохранить на сайте</button></div>`;
}
function refreshStructurePreview(root) {
  root.querySelector("[data-preview]").replaceChildren(...structureDraft.rows.filter(r=>r.menu).map(r=>{
    const el=document.createElement("button");
    el.dataset.groupId=r.id;
    el.textContent=r.name||"Без названия";
    el.setAttribute("aria-pressed",r.id===activeGroup);
    return el;
  }));
}
function paintStructure(root,message="") {
  root.innerHTML=structureBody();
  refreshStructurePreview(root);
  root.querySelector("output").textContent=message;
}
document.addEventListener("input",e=>{
  const t=e.target,root=t.closest(".structure");
  if(!root)return;
  const r=structureDraft.rows.find(x=>x.id===activeGroup);
  if(t.matches("[data-find-group]")){
    root.querySelectorAll(".stList [data-group-id]").forEach(b=>b.hidden=!norm(b.textContent).includes(norm(t.value)));
    return;
  }
  const key=t.dataset.prop;
  if(key){
    r[key]=key==="menu"?t.checked:key==="attrs"?t.value.split(",").map(x=>x.trim()).filter(Boolean):t.value;
    const b=root.querySelector('.stList [data-group-id="'+r.id+'"]');
    b.firstElementChild.textContent=r.name||"Без названия";
    b.lastElementChild.textContent=r.menu?"":"Вне меню";
    refreshStructurePreview(root);
  }
  if(t.hasAttribute("data-filter-key")){
    const off=r?r.off:structureDraft.global,k=t.dataset.filterKey;
    if(t.checked && off.includes(k))off.splice(off.indexOf(k),1);
    if(!t.checked&&!off.includes(k))off.push(k);
  }
  root.querySelector("output").textContent="Есть несохранённые изменения";
});
document.addEventListener("change",e=>{
  if(!e.target.matches('.structure [data-prop="attrs"]')) return;
  const temp=document.createElement("template");
  temp.innerHTML=structureBody();
  e.target.closest(".structure").querySelector(".stFilters").replaceWith(temp.content.querySelector(".stFilters"));
});
document.addEventListener("click",async e=>{
  const b=e.target.closest(".structure button");
  if(!b)return;
  const root=b.closest(".structure"),rows=structureDraft.rows,action=b.dataset.st;
  if(b.dataset.groupId!==undefined)activeGroup=Number(b.dataset.groupId);
  if(action==="add"){
    activeGroup=rows.length;
    rows.push({id:activeGroup,name:"",unit:"шт.",menu:true,attrs:[],off:[]});
  }
  if(action==="up"||action==="down"){
    const i=rows.findIndex(x=>x.id===activeGroup),j=i+(action==="up"?-1:1);
    if(rows[j])[rows[i],rows[j]]=[rows[j],rows[i]];
  }
  if(action==="all"||action==="none"){
    root.querySelectorAll("[data-filter-key]").forEach(t=>{if(t.checked!==(action==="all"))t.click()});
    return;
  }
  if(action==="reset"){structureDraft=structuredClone(liveStructure());activeGroup=0}
  if(action==="save"){
    root.inert=true;
    try{
      const data=await requestOffice("structure",structureDraft);
      applyStructure(data);
      structureDraft=structuredClone(data);
      paintStructure(root,"Изменения сохранены");
    }catch(error){root.querySelector("output").textContent=error.message}
    finally{root.inert=false}
    return;
  }
  paintStructure(root,JSON.stringify(structureDraft)===JSON.stringify(liveStructure())?"":"Есть несохранённые изменения");
  if(action==="add")root.querySelector('[data-prop="name"]').focus();
});

