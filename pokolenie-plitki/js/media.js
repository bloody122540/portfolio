
const scenesByFinish = {
  0: ["marble", "hall"],
  1: ["hall", "bed"],
  2: ["scene2", "hall"],
  3: ["scene3", "room1"],
  4: ["scene4", "class9"],
  5: ["scene3", "class9"],
  6: ["marble", "room0"],
  7: ["room0", "marble", "class7", "class9"],
  8: ["eq8", "room1"],
  9: ["eq9", "bed"],
  10: ["eq10", "green"],
  11: ["eq11", "marble"],
  12: ["eq12", "room1"],
  13: ["eq13", "room1"],
  14: ["eq14", "hall"],
  15: ["eq15", "hall"],
  16: ["class9", "room1"],
  17: ["eq17", "marble"],
  oak: ["material3", "room2"],
  vinylSample: ["vinyl", "hall"],
  linen: ["bed", "room2"],
  "#817d54": ["room2", "bed"],
};
function slidesFor(p) {
  if(p.brand==='Imola'&&p.attrs.Формат==='60 × 120 см'&&p.photos?.[1]?.endsWith('layout.webp')){
    const [sample,layout,...rest]=p.photos
    return [layout,sample,...rest].map(src=>({src}))
  }
  if (p.photos?.length) return p.photos.map((src,i) => ({ src, cover:p.supply && p.kind!=="tile" && i===0 }));
  const pic = p.pic,
    src =
      pic === "linen" || pic.startsWith("#") ? "" : "/portfolio/pokolenie-plitki/assets/" + pic + ".webp";
  return [
    { src },
    ...(scenesByFinish[pic] || []).map((name) => ({
      src: "/portfolio/pokolenie-plitki/assets/" + name + ".webp",
      idea: true,
    })),
  ];
}
function productViewer(p, detail = false) {
  const slides = slidesFor(p),
    url = "#product/" + p.id;
  const surface=p.attrs?.Формат==='60 × 120 см'&&p.cat===0
  const frames = slides
    .map(({ src, idea, cover }, i) => {
      if(!detail && /^assets\/xrock\/[a-z]+\.webp$/.test(src)) src=src.replace("/xrock/","/xrock/thumb/");
      const body =
        (src
          ? `<img ${surface&&!i?'class="wideTile"':cover?'class="gtPackshot"':''} draggable="false" decoding="async" loading="${detail && !i ? "eager" : "lazy"}" src="${src}" alt="${idea?"Пример сочетания с материалом ":""}${esc(productName(p))}${i&&!idea?", фото "+(i+1):""}">`
          : texture(p)) +
        (idea ? '<small class="idea">Пример сочетания</small>' : "");
      return detail
        ? `<div class="frame">${body}</div>`
        : `<a class="frame" href="${url}" aria-label="Открыть товар ${esc(productName(p))}">${body}</a>`;
    })
    .join("");
  return `<div class="viewer ${surface?"wideSlab":""} ${detail ? "large" : ""}"><div class="frames" role="group" tabindex="0" aria-label="Фото товара">${frames}</div>${!detail && p.sample ? '<span class="badge">Образец в салоне</span>' : ""}${slides.length > 1 ? `<button class="prev" data-turn="-1" aria-label="Предыдущее фото">${chevron}</button><button class="next" data-turn="1" aria-label="Следующее фото">${chevron}</button><div class="selectors">${slides.map(({ src }, i) => `<button data-index="${i}" aria-label="Фото ${i + 1}" aria-pressed="${!i}">${detail ? (src ? `<img src="${src}" alt="">` : texture(p)) : ""}</button>`).join("")}</div>` : ""}</div>`;
}
const productGlides = new WeakMap();
function slideProduct(view, index) {
  const track = view.querySelector(".frames");
  const n = track.children.length;
  const target = ((index+n)%n+n)%n;
  const left = target * track.clientWidth;
  productGlides.get(track)?.tween.kill();
  if (reduceMotion.matches) {
    track.scrollLeft = left;
    return;
  }
  track.style.scrollSnapType = "none";
  const finish = () => {
    track.style.scrollSnapType = "";
    productGlides.delete(track);
  };
  const tween = gsap.to(track,{
    scrollLeft:left, duration:.56, ease:"power2.inOut",
    onComplete:finish, onInterrupt:finish
  });
  productGlides.set(track,{target,tween});
}
document.addEventListener("pointerdown", e=>{
  const track=e.target.closest(".frames");
  if(track) productGlides.get(track)?.tween.kill();
},true);
document.addEventListener(
  "scroll",
  (e) => {
    const track = e.target;
    if (!track.matches?.(".frames")) return;
    let i = Math.round(track.scrollLeft / track.clientWidth);
    track.parentElement
      .querySelectorAll("[data-index]")
      .forEach((b, j) => b.setAttribute("aria-pressed", j === i));
    track.parentElement.classList.toggle("later", i > 0);
  },
  true,
);
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-turn],[data-index]");
  if (!b) return;
  const v = b.closest(".viewer"),
    t = v.querySelector(".frames");
  slideProduct(
    v,
    b.dataset.index !== undefined
      ? +b.dataset.index
      : (productGlides.get(t)?.target ?? Math.round(t.scrollLeft / t.clientWidth)) + Number(b.dataset.turn),
  );
});
