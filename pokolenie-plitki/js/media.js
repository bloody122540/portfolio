function showroomFlag(p){return p.sample ? '<span class="gtShowroomFlag"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8l3 3 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Образец в шоуруме</span>' : ""}
function tileStudioClass(p) {
  if (p.kind !== "tile" && ![0, 1, 2].includes(p.cat)) return "";
  return /графит|черн|чёрн|темн|тёмн|антрацит/i.test(p.color || "") ? "tileStudio paleStone" : "tileStudio";
}
{
  const tonesByPhoto = new Map();
  let sampler;
  function backdropFor(image) {
    const url = image.currentSrc || image.src;
    if (tonesByPhoto.has(url)) return tonesByPhoto.get(url);
    try {
      if (!sampler) {
        const sample = document.createElement("canvas");
        sample.width = sample.height = 12;
        sampler = sample.getContext("2d", { willReadFrequently: true });
      }
      sampler.clearRect(0, 0, 12, 12);
      sampler.drawImage(image, 0, 0, 12, 12);
      const pixels = sampler.getImageData(0, 0, 12, 12).data;
      let sum = 0, count = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] < 128) continue;
        sum += .2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2];
        count++;
      }
      if (!count) return;
      const light = sum / count;
      const tone = light >= 212 ? "graphite" : light >= 154 ? "slate" : "porcelain";
      if (tonesByPhoto.size >= 300) tonesByPhoto.clear();
      tonesByPhoto.set(url, tone);
      return tone;
    } catch {
      sampler = null;
    }
  }
  document.addEventListener("load", ({ target }) => {
    if (!(target instanceof HTMLImageElement) || !target.matches(".tileStudio > .frames > .frame > img")) return;
    const frame = target.parentElement;
    const viewer = frame.parentElement.parentElement;
    const first = frame === frame.parentElement.firstElementChild;
    const ratio = target.naturalWidth / target.naturalHeight;
    if (!first && (!viewer.classList.contains("wideSlab") || Math.abs(Math.max(ratio, 1 / ratio) - 2) >= .08)) return;
    frame.classList.add("slabFace");
    const slot = Array.from(frame.parentElement.children).indexOf(frame);
    const button = viewer.querySelector('[data-index="' + slot + '"]');
    button?.classList.add("slabThumb");
    if (!first) {
      if (button?.getAttribute("aria-pressed") === "true") viewer.classList.add("showingSlab");
      return;
    }
    const tone = backdropFor(target);
    if (tone) viewer.dataset.stone = frame.dataset.stone = tone;
  }, true);
}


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
  if(gtMetal.isProfile(p)&&!p.photos?.length)return [{src:''}];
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
  const emcSurface=p.photos?.[0]?.includes('/gt-showroom16-')
  const surface=p.attrs?.Формат==='60 × 120 см'&&p.cat===0
  const frames = slides
    .map(({ src, idea, cover }, i) => {
      if(!detail && /^assets\/xrock\/[a-z]+\.webp$/.test(src)) src=src.replace("/xrock/","/xrock/thumb/");
      const body =
        (src
          ? `<img ${!i?gtMetal.photoData(p):''} ${surface&&!i?'class="wideTile"':cover?'class="gtPackshot"':''} draggable="false" decoding="async" loading="${detail && !i ? "eager" : "lazy"}" src="${src}" alt="${idea?"Пример сочетания с материалом ":""}${esc(productName(p))}${gtMetal.isProfile(p)&&p.color?', '+esc(p.color):''}${i&&!idea?", фото "+(i+1):""}">`
          : gtMetal.isProfile(p)?'<span class="metalMissing">Фотография уточняется</span>':texture(p)) +
        (idea ? '<small class="idea">Пример сочетания</small>' : "");
      return detail
        ? `<div class="frame">${body}</div>`
        : `<a class="frame" href="${url}" aria-label="Открыть товар ${esc(productName(p))}">${body}</a>`;
    })
    .join("");
  return `<div class="viewer ${tileStudioClass(p)} ${emcSurface?"emcSurface":""} ${surface?"wideSlab":p.cat===1?"verticalSlab":emcSurface&&/^(30|120) × \1 см$/.test(p.attrs.Формат)?"squareSlab":""} ${detail ? "large" : ""}"><div class="frames" role="group" tabindex="0" aria-label="Фото товара">${frames}</div>${showroomFlag(p)}${slides.length > 1 ? `<button class="prev" data-turn="-1" aria-label="Предыдущее фото">${chevron}</button><button class="next" data-turn="1" aria-label="Следующее фото">${chevron}</button><div class="selectors">${slides.map(({ src }, i) => `<button data-index="${i}" aria-label="Фото ${i + 1}" aria-pressed="${!i}">${detail ? (src ? `<img src="${src}" alt="">` : texture(p)) : ""}</button>`).join("")}</div>` : ""}</div>`;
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
    if (track.parentElement.classList.contains("tileStudio")) track.parentElement.classList.toggle("showingSlab", i > 0 && !!track.children[i]?.classList.contains("slabFace"));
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
