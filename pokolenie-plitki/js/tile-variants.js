
function tileFamily(p) {
  if (p.xrGroup) return "X-ROCK";
  if (p.local) return "";
  if (p.brand === "Equipe" && p.name.startsWith("Artisan ")) return "Artisan";
  if (p.brand === "Florim")
    return (
      ["Ardoise", "I Classici"].find((n) => p.name.startsWith(n + " ")) || ""
    );
  return "";
}
function productFamilyKey(p){
 const common=[p.cat,p.brand]
 if(p.family?.trim()&&gtMetal.isProfile(p))return JSON.stringify(['profile',p.brand.trim().toLowerCase(),p.family.trim()])
 if(p.family?.trim())return JSON.stringify(['wp',p.family.trim()])
 const family=tileFamily(p)
 if(!family)return ''
 return JSON.stringify([...common,'catalog',family,p.xrGroup,p.attrs.Формат,p.attrs.Поверхность])
}
const variantIndex=new Map()
function compatibleTiles(p){
 const key=productFamilyKey(p)
 if(!key)return []
 if(!variantIndex.size){
  for(const entry of products){
   const id=productFamilyKey(entry)
   if(!id)continue
   if(!variantIndex.has(id))variantIndex.set(id,[])
   variantIndex.get(id).push(entry)
  }
 }
 return variantIndex.get(key)||[]
}
function groupedCatalog(list){
 const seen=new Set()
 return list.filter(p=>{
  const key=productFamilyKey(p)
  if(!key)return true
  if(seen.has(key))return false
  seen.add(key)
  return true
 })
}
function catalogVariants(p,detail) {
  const all=compatibleTiles(p);
  return detail || !activeCatalog?.allowed?.has(p.id) ? all : all.filter(v=>activeCatalog.allowed.has(v.id));
}
function variantPicker(p,detail){
 const siblings=catalogVariants(p,detail)
 if(gtMetal.isProfile(p))return decorPicker(p,siblings.length?siblings:[p],detail)
 if(siblings.length<2)return ''
 if(p.kind==='moulding')return decorPicker(p,siblings)
 const pack=p.supply&&p.kind!=='tile'
 const name=v=>[pack?(v.base?'База '+v.base:''):v.color||v.name,v.attrs.Формат].filter(Boolean).join(' · ')
 const labels=siblings.map(name)
 const items=siblings.map((v,i)=>{
  const photo=pack?"":v.photos?.[0]||(/^\d+$/.test(v.pic)?'/portfolio/pokolenie-plitki/assets/chip'+v.pic+'.webp':'')
  const label=labels.indexOf(labels[i])===labels.lastIndexOf(labels[i])?labels[i]:labels[i]+' · '+(v.attrs.Артикул||v.name)
  return `<button type="button" aria-pressed="${v===p}" data-variant="${esc(v.id)}" aria-label="${esc(label)}">${photo?'<img loading="lazy" src="'+esc(tilePhoto(photo))+'" width="30" height="30" alt="">':''}<span>${esc(label)}</span></button>`
 }).join('')
 const title=pack?(p.base?'База и фасовка':'Фасовка'):'Варианты модели'
 return '<div class="tonePicker gtChoice"><div>'+title+'</div><div class="gtOptions" role="group" aria-label="'+title+'">'+items+'</div></div>'
}
function tileFinish(p, detail) {
  const group = catalogVariants(p,detail),
    family = tileFamily(p),
    label = family === "I Classici" ? "Рисунок" : "Оттенок";
  const name = (v) => v.xrTone || v.name.slice(family.length + 1);
  const buttons = p.family ? '' : group
    .map(
      (v) =>
        '<button data-variant="' +
        esc(v.id) +
        '" aria-label="' +
        esc(name(v) + " · " + v.color) +
        '" title="' +
        esc(name(v) + " · " + v.attrs.Артикул) +
        '" aria-pressed="' +
        (v.id === p.id) +
        '" style="--chip:url(' + (v.xrGroup ? '/portfolio/pokolenie-plitki/assets/'+v.pic.replace('xrock/','xrock/thumb/')+'.webp' : '/portfolio/pokolenie-plitki/assets/chip'+v.pic+'.webp') + ')"></button>',
    )
    .join("");
  const picker = p.family ? variantPicker(p) :
    group.length > 1
      ? '<div class="tonePicker"><div aria-live="polite">' +
        label +
        " <strong>" +
        esc(name(p)) +
        '</strong></div><div class="toneRow" role="group" aria-label="' +
        label +
        '">' +
        buttons +
        "</div></div>"
      : "";
  if(p.xrGroup||p.photos?.length||!/^\d+$/.test(p.pic)) return `<div class="finishPreview tilePreview" data-tile="${esc(p.id)}">${productViewer(p,detail)}${picker}</div>`;
  const format = p.attrs.Формат.split(" × ").map(parseFloat);
  const size = Math.max(16, Math.min(65, format[1] * 0.37));
  const glaze = [
    "abc3c4",
    "d19d94",
    "426554",
    "a39e97",
    "455871",
    "883535",
    "dfcfb6",
    "98652d",
    "3f3933",
    "f0ebe4",
  ][Number(p.pic) - 8];
  const style =
    "--glaze:#" +
    (glaze || "ffffff") +
    ";" +
    "--tile:url(/portfolio/pokolenie-plitki/assets/surface" +
    p.pic +
    ".webp);--slab:" +
    size +
    "% " +
    (size * format[0]) / format[1] +
    "%";
  return (
    '<div class="finishPreview tilePreview" data-tile="' +
    esc(p.id) +
    '" style="' +
    style +
    '">' +
    roomViewer(p, detail) +
    picker +
    (detail
      ? '<p class="tileNote">Раскладка и оттенок в интерьере показаны для примера.</p>'
      : "") +
    "</div>"
  );
}
function moreTilePhotos(p) {
  if (p.xrGroup || !tileFamily(p)) return "";
  const shots = slidesFor(p).slice(1);
  return shots.length
    ? '<details class="otherScenes"><summary>Другие примеры интерьеров</summary><div>' +
        shots
          .map(
            (s) =>
              '<img loading="lazy" src="' +
              esc(tilePhoto(s.src)) +
              '" alt="Пример сочетания материалов">',
          )
          .join("") +
        "</div></details>"
    : "";
}
const pendingFinishes=new WeakMap();
document.addEventListener("click", async (e) => {
  const button = e.target.closest("[data-variant]");
  if (!button) return;
  const p = item(button.dataset.variant),
    wrap = button.closest(".tilePreview"),
    previous = item(wrap.dataset.tile);
  pendingFinishes.delete(wrap);
  if (!p || p===previous || !compatibleTiles(previous).includes(p)) return;
  const src=p.photos?.[0];
  if(src && src!==previous.photos?.[0]){
    const image=new Image();
    pendingFinishes.set(wrap,image);
    image.src=wrap.closest(".productTile") ? tilePhoto(src) : src;
    try{await image.decode()}catch{}
    if(!wrap.isConnected||pendingFinishes.get(wrap)!==image)return;
    pendingFinishes.delete(wrap);
  }
  if (wrap.closest(".quickView")) return openQuickView(p, true);
  const tile = wrap.closest(".productTile");
  const oldTrack = wrap.querySelector(".frames");
  const oldFrame = oldTrack.children[Math.round(oldTrack.scrollLeft / oldTrack.clientWidth)];
  const stripLeft=wrap.querySelector('.metalStrip')?.scrollLeft;
  const cover = !reduceMotion.matches && oldFrame && !button.matches('.metalChoice') ? oldFrame.cloneNode(true) : null;
  if(cover&&oldFrame.querySelector('.metalRender')){
    const canvas=cover.querySelector('.metalRender')
    canvas.getContext('2d').drawImage(oldFrame.querySelector('.metalRender'),0,0)
  }
  const idx=Math.round(oldTrack.scrollLeft/oldTrack.clientWidth) || 0
  const prior=tile||wrap.closest(".detail")
  let next,retained=false;
  function replaceCard(fresh){
    const preview=fresh.querySelector(".tilePreview")
    if(preview&&wrap===prior.firstElementChild&&preview===fresh.firstElementChild&&gtMetal.select(wrap,preview,button,p)){
      retained=true
      const old=document.createElement("div")
      while(wrap.nextSibling)old.append(wrap.nextSibling)
      preview.remove()
      prior.append(...fresh.childNodes)
      keepChoice(old,prior)
      button.focus({preventScroll:true})
      return prior
    }
    prior.replaceWith(fresh)
    return fresh
  }
  if (tile) {
    const t = document.createElement("template");
    t.innerHTML = card(p);
    next = t.content.firstElementChild;
    next=replaceCard(next);
    const modalForm = next.closest("#content")?.querySelector("[data-form]");
    if (modalForm) modalForm.dataset.form = p.id;
  } else {
    history.replaceState(null,"",p.url)
    if(!location.hash)document.body.dataset.route="product/"+p.id
    main.dataset.destination="product/"+p.id
    const temp=document.createElement('template')
    temp.innerHTML=product(p)
    next=temp.content.querySelector('.detail')
    if(prior.querySelector('.productSpecs')?.open)next.querySelector('.productSpecs').open=true
    next=replaceCard(next)
    for(const selector of ['.otherScenes','.relatedMaterials']){
      const old=main.querySelector(selector),fresh=temp.content.querySelector(selector)
      if(old&&fresh)old.replaceWith(fresh)
      else if(old)old.remove()
      else if(fresh)next.after(fresh)
    }
    applySEO("product",p.id,"")
    gtPage("product/"+p.id,"")
    watchProducts()
  }
  if(retained)return
  keepChoice(prior,next)
  const strip=next.querySelector('.metalStrip')
  if(strip&&stripLeft!=null){strip.scrollLeft=stripLeft;gtMetal.restore(null,next)}
  if(prior.querySelector('.gtShade[open]')&&next.querySelector('.gtShade'))next.querySelector('.gtShade').open=true
  const track = next.querySelector(".frames"),
    active = next.querySelector("[data-variant][aria-pressed=true]");
  loadTileFrame(track.children[Math.min(idx,track.children.length-1)]);
  track.scrollTo({ left: track.clientWidth * Math.min(idx,track.children.length-1), behavior: "instant" });
  if (cover) {
    const overlay = document.createElement("div");
    overlay.className = "finishFade";
    overlay.inert = true;
    overlay.setAttribute("aria-hidden","true");
    overlay.style.cssText = wrap.style.cssText;
    overlay.style.height = track.offsetHeight+"px";
    overlay.style.width = track.offsetWidth+"px";
    overlay.style.aspectRatio = "auto";
    cover.style.width="100%";
    cover.style.height="100%";
    overlay.append(cover);
    track.parentElement.append(overlay);
    const image = track.children[Math.min(idx,track.children.length-1)]?.querySelector("img");
    const fade = () => {
      if (!overlay.isConnected) return;
      const animation = overlay.animate([{opacity:1},{opacity:0}], {
        duration:190,easing:"cubic-bezier(.32,0,.18,1)",fill:"both"
      });
      animation.onfinish = animation.oncancel = () => overlay.remove();
    };
    if (image) {
      image.loading = "eager";
      Promise.race([image.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,750))]).then(fade);
    } else fade();
  }
  active?.focus({ preventScroll: true });

});

function decorPicker(p,list,detail=false){
 const size=p.attrs.Формат
 const sizes=[...new Set(list.map(v=>v.attrs.Формат))].sort((a,b)=>String(a||'').localeCompare(b,'ru',{numeric:true}))
 const bySize=sizes.map(s=>list.find(v=>v.attrs.Формат===s&&v.color===p.color)||list.find(v=>v.attrs.Формат===s))
 const options=(label,items,describe)=>items.length<2?'':`<label>${label}<select data-decor="${label}" aria-label="${label}">${items.map(v=>`<option value="${esc(v.id)}" ${p===v?'selected':''}>${esc(describe(v))}</option>`).join('')}</select></label>`
 const colors=list.filter(v=>v.attrs.Формат===size)
 const name=v=>v.color&&colors.filter(x=>x.color===v.color).length===1?v.color:[v.color,v.attrs.Артикул].filter(Boolean).join(' · ')
 return `<div class="tonePicker decorPicker">${options('Размер',bySize,v=>v.attrs.Формат)}${gtMetal.isProfile(p)?gtMetal.picker(p,colors,name,detail):options('Вариант',colors,name)}<button type="button" hidden data-variant="${esc(p.id)}" aria-label="Выбрать вариант"></button></div>`
}
document.addEventListener('change',e=>{
 const control=e.target.closest('select[data-decor]')
 if(!control)return
 const btn=control.closest('.decorPicker').querySelector('[data-variant][hidden]')
 btn.dataset.variant=control.value
 btn.click()
 const root=dialog.open?dialog:main
 const wrap=[...root.querySelectorAll('[data-tile]')].find(x=>x.dataset.tile===control.value)
 wrap?.querySelector('[data-decor="'+control.dataset.decor+'"]')?.focus({preventScroll:true})
})
