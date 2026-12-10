// Category shortcuts use the same server records as the full structure editor.
(() => {
  function createPanel() {
    modal(`<form class="deptDialog" id="newDepartment">
      <h2>Новая категория</h2>
      <label>Название<input name="title" required maxlength="60" placeholder="Например, Стеновые панели" autofocus></label>
      <label>Единица продажи<input name="unit" required maxlength="24" list="deptUnits" value="шт."></label>
      <datalist id="deptUnits"><option>шт.</option><option>м²</option><option>пог. м</option><option>упаковка</option><option>рулон</option><option>л</option></datalist>
      <label>Характеристики через запятую<input name="attrs" placeholder="Материал, Толщина, Ширина"></label>
      <small>Эти поля появятся в новых карточках. Фильтры можно изменить в настройках категории.</small>
      <label class="deptCheck"><input name="menu" type="checkbox" checked>Показывать в меню каталога</label>
      <output role="status"></output><button class="primary">Создать и добавить товары</button>
    </form>`);
  }

  function picker(id) {
    modal(`<form class="deptDialog" id="pickDepartmentGoods" data-target="${id}">
      <h2>${esc(categories[id])}</h2>
      <label>Выбрать товары<input type="search" placeholder="Название, фабрика, артикул или ID" autofocus></label>
      <div class="deptPickTools"><button type="button" data-mark>Выбрать найденные</button><button type="button" data-clear>Снять выбор</button></div>
      <div class="deptPickList"></div>
      <label class="deptCheck"><input type="checkbox" name="move">Перенести из основной категории</label>
      <small data-explain></small><output role="status"></output>
      <button class="primary" type="submit"></button>
    </form>`);
    const form=dialog.querySelector("#pickDepartmentGoods");
    const list=form.querySelector(".deptPickList");
    const options=products.filter(p=>!inDepartment(p,id));
    list.innerHTML=options.map(p=>`<label class="deptCheck"><input type="checkbox" name="ids" value="${esc(p.id)}"><span>${esc(p.name)}<small>${esc(categories[p.cat])} · ${esc(p.brand)} · ${esc(p.attrs.Артикул||p.id)}</small></span></label>`).join("")+'<p>Нет подходящих товаров</p>';
    const boxes=[...list.querySelectorAll("input")];
    const keys=options.map(p=>norm([p.name,p.brand,p.id,p.attrs.Артикул,categories[p.cat]].join(" ")));
    function update(){
      const count=boxes.filter(b=>b.checked).length,move=form.elements.move.checked;
      const submit=form.querySelector('[type=submit]');
      submit.disabled=!count;
      submit.textContent=(move?"Перенести":"Добавить")+" · "+count;
      form.querySelector("[data-explain]").textContent=move?"Основная категория выбранных товаров изменится.":"Карточки останутся в прежних категориях. Цена и остаток будут общими.";
      list.lastElementChild.hidden=boxes.some(b=>!b.parentElement.hidden);
    }
    form.oninput=update;
    form.querySelector('[type=search]').oninput=e=>{
      const words=norm(e.target.value.trim()).split(/\s+/);
      boxes.forEach((b,i)=>b.parentElement.hidden=!words.every(w=>keys[i].includes(w)));
    };
    form.querySelector("[data-mark]").onclick=()=>{boxes.forEach(b=>{if(!b.parentElement.hidden)b.checked=true});update()};
    form.querySelector("[data-clear]").onclick=()=>{boxes.forEach(b=>b.checked=false);update()};
    update();
  }

  document.addEventListener("click",e=>{
    if(!allowed("goods"))return;
    const b=e.target.closest("[data-new-dept],[data-pick-goods],[data-unlink]");
    if(!b)return;
    if(b.hasAttribute("data-new-dept"))return createPanel();
    if(b.hasAttribute("data-pick-goods"))return picker(+b.dataset.pickGoods);
    const p=item(b.dataset.unlink);
    modal(`<form class="deptDialog" id="unlinkGoods" data-id="${esc(p.id)}" data-target="${selectedDepartment()}"><h2>Убрать из категории?</h2><p>${esc(p.name)} останется в основной категории ${esc(categories[p.cat])}. Карточка и остатки сохранятся.</p><output role="status"></output><button class="primary">Убрать из этой категории</button></form>`);
  });

  document.addEventListener("submit",async e=>{
    const f=e.target;
    if(!f.matches(".deptDialog"))return;
    e.preventDefault();
    if(f.inert||!allowed("goods"))return;
    const data=new FormData(f);
    f.inert=true;
    try{
      if(f.id==="newDepartment"){
        const current=liveStructure();
        if(structureDraft && JSON.stringify(current)!==JSON.stringify(structureDraft))
          throw Error("Сначала сохраните или отмените изменения во вкладке Категории и фильтры.");
        const id=current.rows.length;
        const row={id,name:data.get("title").trim(),unit:data.get("unit").trim(),menu:data.has("menu"),off:[],
          attrs:data.get("attrs").split(",").map(x=>x.trim()).filter(Boolean)};
        if(!row.name||!row.unit)throw Error("Введите название и единицу продажи");
        const saved=await requestOffice("structure",{...current,rows:[...current.rows,row]});
        applyStructure(saved);
        structureDraft=null;
        activeGroup=id;
        dialog.close();
        location.hash="manager?cat="+id;
        return;
      }
      const id=+f.dataset.target;
      const rows=f.id==="unlinkGoods"
        ? [{id:f.dataset.id,extraCats:item(f.dataset.id).extraCats.filter(i=>i!==id)}]
        : data.getAll("ids").map(key=>data.has("move")?{id:key,cat:id}:{id:key,extraCats:[...(item(key).extraCats||[]),id]});
      if(!rows.length)throw Error("Выберите товары");
      (await requestOffice("save",{rows})).forEach(mergeProduct);
      stockFilters.delete(id);
      savedCatalogs.clear();
      dialog.close();
      render();
    }catch(error){f.querySelector("output").textContent=error.message}
    finally{f.inert=false}
  });
})();
