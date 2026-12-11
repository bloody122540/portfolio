// Reuse the catalogue gallery and palette so the selected finish follows the buyer.
function openQuickView(p, switching=false) {
  if (!p) return;
  const expanded=dialog.querySelector(".quickSpecs")?.open && switching;
  const template=document.createElement("template");
  template.innerHTML=previewFinish(p,true);
  let wrap=template.content.firstElementChild;
  if(wrap.matches(".viewer")){
    const shell=document.createElement("div");
    shell.className="finishPreview";
    shell.append(wrap);
    wrap=shell;
  }
  wrap.classList.add("quickView");
  const viewer=wrap.querySelector(".viewer");
  const palette=wrap.querySelector(".tonePicker");
  viewer.classList.remove("large");
  viewer.querySelector(".selectors")?.classList.remove("sceneTabs");
  viewer.querySelectorAll("[data-index]").forEach((button,i)=>{
    button.setAttribute("aria-label",button.textContent.trim() || "Фото "+(i+1));
    button.replaceChildren();
  });
  const title=p.name.split(" · ")[0];
  const type=p.id==="oak"?"Ламинат":categories[p.cat];
  const specs=Object.entries(fields(p)).filter(([k,v])=>v && !["Категория","Цвет","Производитель"].includes(k));
  const information=document.createElement("div");
  information.className="quickInfo";
  information.innerHTML=`<div class="quickScroll" tabindex="0" aria-label="Информация о материале">
    <div class="quickBrand">${esc(p.brand)} · ${esc(type)}</div>
    <h2 id="quickTitle">${esc(title)}</h2>
    <div class="quickPrice">${esc(money(p))}</div>
    <details class="quickSpecs" ${expanded?"open":""}><summary>Характеристики${chevron}</summary>
      <dl>${specs.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
      <small>На визуализации показан похожий материал. Оттенок и фактуру уточните по образцу в салоне.</small>
    </details></div>
    <div class="quickActions">${addToBasketButton(p)}${formButton("Связаться с продавцом",p.id)}
      <div>${sampleButton(p)}<a href="#product/${encodeURIComponent(p.id)}">Открыть карточку</a></div>
    </div>`;
  if(palette){
    palette.querySelector("small")?.remove();
    const label=palette.querySelector("[aria-live]");
    if(label)label.firstChild.textContent="";
    information.querySelector("details").before(palette);
  }
  wrap.replaceChildren(viewer,information);
  modal("");
  dialog.querySelector("#content").append(wrap);
  dialog.setAttribute("aria-labelledby","quickTitle");
  if(switching){
    const track=viewer.querySelector(".frames");
    track.scrollLeft=track.scrollWidth;
    wrap.querySelector('[data-variant][aria-pressed=true]')?.focus({preventScroll:true});
    if(!reduceMotion.matches)viewer.animate([{opacity:.55},{opacity:1}],{duration:380,easing:"ease-out"});
  }
}
