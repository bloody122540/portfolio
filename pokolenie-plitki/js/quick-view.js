
function openQuickView(p, switching=false) {
  if (!p) return;
  const old=dialog.querySelector('.quickView')
  const oldFrames=old?.querySelector('.frames')
  const frame=oldFrames?Math.round(oldFrames.scrollLeft/oldFrames.clientWidth):0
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
  const title=materialTitle(p);
  const type=p.id==="oak"?"Ламинат":categories[p.cat];
  const specs=Object.entries(fields(p)).filter(([k,v])=>v && !["Категория","Цвет","Производитель"].includes(k));
  const information=document.createElement("div");
  information.className="quickInfo";
  information.innerHTML=`<div class="quickScroll">
    <div class="quickBrand">${esc(p.brand)} · ${esc(type)}${p.attrs.Поверхность?" · "+esc(p.attrs.Поверхность):""}</div>
    <h2 id="quickTitle">${esc(title)}</h2>
    <div class="quickPrice">${esc(money(p))}</div>
    <details class="quickSpecs" ${expanded?"open":""}><summary>Характеристики${chevron}</summary>
      <dl>${specs.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
      <small>На визуализации показан похожий материал. Оттенок и фактуру уточните по образцу в салоне.</small>
    </details></div>
    <div class="quickActions">${whiteNotice(p)}${productPurchase(p,true)}${formButton("Связаться с продавцом",p.id)}
      <div>${sampleButton(p)}<a href="${esc(p.url)}">Открыть карточку</a></div>
    </div>`;
  if(palette){
    palette.querySelector("small")?.remove();
    information.querySelector(".quickScroll").append(palette);
  }
  information.append(information.querySelector("details"))
  wrap.replaceChildren(viewer,information);
  if(switching&&old){
    keepChoice(old,wrap)
    old.replaceWith(wrap)
  }else{
  modal("");
  dialog.querySelector("#content").append(wrap);
  dialog.setAttribute("aria-labelledby","quickTitle");
  }
  if(!switching)dialog.scrollTop=0;
  if(switching){
    const track=viewer.querySelector(".frames");
    track.scrollTo({left:track.clientWidth*frame,behavior:"instant"});
    wrap.querySelector('[data-variant][aria-pressed=true]')?.focus({preventScroll:true});
    
  }
}
