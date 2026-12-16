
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
    <div class="quickPrice">${esc(money(p))}</div>${stockLabel(p)}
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
    const choice=old.querySelector('.metalChoice[data-variant="'+CSS.escape(String(p.id))+'"]')
    if(choice&&gtMetal.select(old,wrap,choice,p)){
      keepChoice(old,wrap)
      const palette=old.querySelector('.tonePicker')
      if(palette)wrap.querySelector('.tonePicker')?.replaceWith(palette)
      old.querySelector('.quickInfo').replaceWith(wrap.querySelector('.quickInfo'))
      choice.focus({preventScroll:true})
      return
    }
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

function openHeroPreview(p, pin) {
  if (!p) return;
  const attrs = p.attrs || {};
  const name = p.name.split(" · ")[0];
  const series = attrs.Коллекция || name.match(/^(I Classici|Artisan) /)?.[1] || "";
  const title = series && name.startsWith(series + " ") ? name.slice(series.length + 1) : name;
  const type = attrs.Тип || categories[p.cat];
  const finish = attrs.Поверхность === "Глянцевая" ? "Глянец" : attrs.Поверхность;
  const detail = [type, finish].filter(Boolean).join(" · ");
  const sample = p.photos?.[0] || slidesFor(p)[0]?.src;
  const photo = sample ? `<img src="${esc(sample)}" alt="${esc([p.brand,p.name].join(" "))}">` : texture(p);
  modal(`<article class="heroPreview" aria-labelledby="materialName">
    <div class="materialOrigin">${esc(p.brand)}${series ? `<span>/</span>${esc(series)}` : ""}</div>
    <div class="materialImage${p.kind === "paint" ? " isPack" : ""}">${photo}</div>
    <h2 id="materialName">${esc(title)}</h2>
    <div class="materialDetail">${esc(detail)}${attrs.Формат ? `<br>${esc(attrs.Формат)}` : ""}</div>
    <strong class="materialCost">${esc(money(p))}</strong>${stockLabel(p)}
    <a class="materialLink" href="${esc(p.url)}">Смотреть в каталоге</a>
  </article><span class="materialAnchor" aria-hidden="true" hidden></span>`);
  dialog.setAttribute("aria-labelledby","materialName");
  const anchor = dialog.querySelector(".materialAnchor");
  const img = dialog.querySelector(".materialImage img");
  function orient() {
    if (img && !p.supply && img.naturalHeight > img.naturalWidth * 1.25)
      img.classList.add("landscapeSample");
  }
  if (img?.complete) orient();
  else img?.addEventListener("load", orient, {once:true});
  function position() {
    if (!pin.isConnected || !dialog.open || !anchor.isConnected) return;
    const rect = pin.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const w = document.documentElement.clientWidth, h = window.innerHeight;
    const width = dialog.offsetWidth, height = dialog.offsetHeight;
    const gap = Math.min(20, w * .035);
    const stack = w < 720 && h > w;
    const y = stack ? pin.closest(".hero").getBoundingClientRect().top + Number(pin.dataset.materialY) : rect.top + rect.height / 2;
    const right = x < w * .59 && w - x > width + gap + 36;
    const inset = Math.max(gap, Math.min(w * .075, (right ? w - x : x) - width - 58));
    const left = stack ? (w - width) / 2 : right ? w - width - inset : inset;
    const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
    const top = stack ? (y > h * .62 ? gap : h - height - gap) :
      clamp(h * .46 - height / 2, gap, h - height - gap);
    dialog.style.setProperty("--card-x", left + "px");
    dialog.style.setProperty("--card-y", top + "px");
    const dx = x - left, dy = y - top;
    const tx = clamp(dx, 0, width), ty = clamp(dy, 0, height);
    const endX = tx !== dx ? tx : clamp(tx, 24, width - 24);
    const endY = tx === dx ? ty : clamp(ty, 24, height - 24);
    const length = Math.hypot(endX - dx, endY - dy);
    anchor.hidden = length < 33 || x < 12 || y < 12 || y > h - 12;
    anchor.style.left = dx + "px";
    anchor.style.top = dy + "px";
    anchor.style.setProperty("--reach", length + "px");
    anchor.style.setProperty("--bearing", Math.atan2(endY - dy, endX - dx) + "rad");
  }
  position();
  const observer = new ResizeObserver(position);
  observer.observe(dialog);
  window.addEventListener("resize", position);
  dialog.addEventListener("close", () => {
    observer.disconnect();
    window.removeEventListener("resize", position);
    dialog.style.removeProperty("--card-x");
    dialog.style.removeProperty("--card-y");
    scheduleHero();
  }, {once:true});
}
