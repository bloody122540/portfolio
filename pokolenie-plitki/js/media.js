const tileCardBase = new URL("../assets/tile-cards/", document.currentScript.src);
const tileCardFiles = new Set("10 11 12 13 14 15 16 17 6 7 8 9 blayout broom bsurface glayout groom gsurface gt-showroom16-004.022.0108.16517 gt-showroom16-004.022.0163.16517 gt-showroom16-004.869.0108.09734 gt-showroom16-004.869.0163.09734 gt-showroom16-004.869.0169.09734 gt-showroom16-017.022.0108.16517 gt-showroom16-017.022.0163.16517 gt-showroom16-017.250.0007.00911 gt-showroom16-017.250.0007.15462 gt-showroom16-017.250.0012.00911 gt-showroom16-017.250.0033.00911 gt-showroom16-017.250.0108.16523 gt-showroom16-017.250.0161.15462 gt-showroom16-017.250.0163.16523 gt-showroom16-017.250.0169.16523 gt-showroom16-017.250.0501.15462 gt-showroom16-033.869.0007.00911 gt-showroom16-033.869.0012.00911 gt-showroom16-033.869.0033.00911 gt-showroom16-052.961.0034.14567 gt-showroom16-052.961.0036.14567 gt-showroom16-052.961.0108.00117 gt-showroom16-052.961.0285.00117 gt-showroom16-120dog001 gt-showroom16-120dog002 gt-showroom16-120dog003 gt-showroom16-120maj001 gt-showroom16-120maj003 gt-showroom16-120maj006 gt-showroom16-120maj007 gt-showroom16-120maj008 gt-showroom16-120maj009 gt-showroom16-12am001gl gt-showroom16-12am003gl gt-showroom16-12dog001 gt-showroom16-12dog002 gt-showroom16-12dog004 gt-showroom16-12dog009 gt-showroom16-12eto001n gt-showroom16-12eto002n gt-showroom16-12eto004n gt-showroom16-12l002gl gt-showroom16-12suv001 gt-showroom16-12suv002 gt-showroom16-12suv004 gt-showroom16-12suv005 gt-showroom16-12trav001 gt-showroom16-12trav002 gt-showroom16-12trav003 gt-showroom16-12trav004 gt-showroom16-170220044475 gt-showroom16-170220044476 gt-showroom16-187862n gt-showroom16-187953-hd17 gt-showroom16-188223-hd17 gt-showroom16-188676 gt-showroom16-188679 gt-showroom16-188681 gt-showroom16-188683 gt-showroom16-188768 gt-showroom16-188769 gt-showroom16-188791 gt-showroom16-188792 gt-showroom16-188793 gt-showroom16-188994-hd17 gt-showroom16-188997-hd17 gt-showroom16-188998 gt-showroom16-189003 gt-showroom16-189004 gt-showroom16-189005 gt-showroom16-189006 gt-showroom16-189007 gt-showroom16-189237 gt-showroom16-29fu99t gt-showroom16-2an5syraodoa gt-showroom16-30maj001 gt-showroom16-30maj007-hd17 gt-showroom16-30maj009-hd17 gt-showroom16-3aealeiibdpa-1024x512 gt-showroom16-3aebcolubdpa gt-showroom16-3aebcoluddpa gt-showroom16-3aebcolupdpa gt-showroom16-3aebiceecdpa gt-showroom16-3aebkretbdaa gt-showroom16-3aebkretddaa gt-showroom16-3aebkretpdaa gt-showroom16-3aebleiibdpa gt-showroom16-3aebleiipdpa gt-showroom16-43cv09r-hd17 gt-showroom16-43cv79r-hd17 gt-showroom16-43hb49r-hd17 gt-showroom16-43hz49r-hd17 gt-showroom16-43hz79r-hd17 gt-showroom16-44gn09r gt-showroom16-44gn79r gt-showroom16-78b138e-hd17 gt-showroom16-78c778e-hd17 gt-showroom16-78cn38p-hd17 gt-showroom16-78jg-27-hd17 gt-showroom16-78jg-77-hd17 gt-showroom16-78mv08e gt-showroom16-78o138e-hd17 gt-showroom16-78t378e-hd17 gt-showroom16-78tj78e-hd17 gt-showroom16-8435592026992-hd17 gt-showroom16-8435592027005-hd17 gt-showroom16-8435592027012-hd17 gt-showroom16-8435592027579-hd17 gt-showroom16-8435592027586-hd17 gt-showroom16-8435592032924-hd17 gt-showroom16-8435592032955-hd17 gt-showroom16-8435592032962-hd17 gt-showroom16-8435592032979-hd17 gt-showroom16-8435592033686-hd17 gt-showroom16-8435592033693-hd17 gt-showroom16-8435592033709-hd17 gt-showroom16-8435592033716-hd17 gt-showroom16-8435592033723-hd17 gt-showroom16-8435592037172-hd17 gt-showroom16-8435592037189-hd17 gt-showroom16-8435592037196-hd17 gt-showroom16-8435592037738-hd17 gt-showroom16-8435592043951-hd17 gt-showroom16-8435592044019-hd17 gt-showroom16-8435592046174-hd17 gt-showroom16-8435592055947-hd17 gt-showroom16-8435592055954-hd17 gt-showroom16-8435592055961-hd17 gt-showroom16-8435592060705-hd17 gt-showroom16-8435592060712-hd17 gt-showroom16-8435592060729-hd17 gt-showroom16-8435592060767-hd17 gt-showroom16-8435592060774-hd17 gt-showroom16-8435592060781-hd17 gt-showroom16-8435592063522-hd17 gt-showroom16-8435592063539-hd17 gt-showroom16-8435592063553-hd17 gt-showroom16-8435592063560-hd17 gt-showroom16-8435592063737-hd17 gt-showroom16-8435592063744-hd17 gt-showroom16-8435592063751-hd17 gt-showroom16-8435592066462-hd17 gt-showroom16-8435592066479-hd17 gt-showroom16-8435592066752-hd17 gt-showroom16-8435592066769-hd17 gt-showroom16-8435592066899-hd17 gt-showroom16-8435592066905-hd17 gt-showroom16-8435592066912-hd17 gt-showroom16-8435592066929-hd17 gt-showroom16-a036980-hd17 gt-showroom16-a038116-hd17 gt-showroom16-a044173-hd17 gt-showroom16-a044175-hd17 gt-showroom16-a045490-hd17 gt-showroom16-a048380-hd17 gt-showroom16-a048381-hd17 gt-showroom16-a048382-hd17 gt-showroom16-a048383-hd17 gt-showroom16-a048384-hd17 gt-showroom16-a048385-hd17 gt-showroom16-a048386-hd17 gt-showroom16-a048387-hd17 gt-showroom16-a048422-hd17 gt-showroom16-a048424-hd17 gt-showroom16-a048590-hd17 gt-showroom16-a048592-hd17 gt-showroom16-a048593-hd17 gt-showroom16-a048595-hd17 gt-showroom16-a048596-hd17 gt-showroom16-a048597-hd17 gt-showroom16-a048598-hd17 gt-showroom16-a048600-hd17 gt-showroom16-a048602-hd17 gt-showroom16-a048653-hd17 gt-showroom16-a048655-hd17 gt-showroom16-a049226-hd17 gt-showroom16-ab3y-hd17 gt-showroom16-ac4c-hd17 gt-showroom16-ac4g-hd17 gt-showroom16-adae-hd17 gt-showroom16-adaf-hd17 gt-showroom16-aez4 gt-showroom16-aez9 gt-showroom16-aeze-hd17 gt-showroom16-aezf-hd17 gt-showroom16-aezg-hd17 gt-showroom16-aezi-hd17 gt-showroom16-aezj-hd17 gt-showroom16-aezk-hd17 gt-showroom16-aezl-hd17 gt-showroom16-afah gt-showroom16-afan gt-showroom16-ag0a-hd17 gt-showroom16-ag34-hd17 gt-showroom16-ag35-hd17 gt-showroom16-ag36-hd17 gt-showroom16-ag37-hd17 gt-showroom16-agi1-hd17 gt-showroom16-agz4-hd17 gt-showroom16-agz5-hd17 gt-showroom16-agz7-hd17 gt-showroom16-agz8-hd17 gt-showroom16-agz9-hd17 gt-showroom16-ahd0-hd17 gt-showroom16-ahd5-hd17 gt-showroom16-ahd6-hd17 gt-showroom16-ahd8-hd17 gt-showroom16-ahd9-hd17 gt-showroom16-aheb-hd17 gt-showroom16-ahed-hd17 gt-showroom16-ahee-hd17 gt-showroom16-ahse-hd17 gt-showroom16-ai4m-hd17 gt-showroom16-ai4n-hd17 gt-showroom16-ai6q-hd17 gt-showroom16-ai6s-hd17 gt-showroom16-ai6t-hd17 gt-showroom16-ai6u-hd17 gt-showroom16-ai6v-hd17 gt-showroom16-ai6w-hd17 gt-showroom16-ai6x-hd17 gt-showroom16-ai6y-hd17 gt-showroom16-aia0-hd17 gt-showroom16-aiao-hd17 gt-showroom16-aiav gt-showroom16-aiax-hd17 gt-showroom16-aifm-hd17 gt-showroom16-aifp-hd17 gt-showroom16-aifw-hd17 gt-showroom16-aifx-hd17 gt-showroom16-aify-hd17 gt-showroom16-aifz-hd17 gt-showroom16-aika-hd17 gt-showroom16-ailf-hd17 gt-showroom16-ailg-hd17 gt-showroom16-ailh-hd17 gt-showroom16-ailx-hd17 gt-showroom16-aizd-hd17 gt-showroom16-aize-hd17 gt-showroom16-aizf-hd17 gt-showroom16-alp001 gt-showroom16-alp003 gt-showroom16-alp006 gt-showroom16-cah4bla7edaa gt-showroom16-cah4bla7ldaa gt-showroom16-cah4bla7qdaa gt-showroom16-cah4bla7udaa gt-showroom16-cah4havsedha gt-showroom16-cah4havsmdha gt-showroom16-cah4havsqdha gt-showroom16-cah4kyndedaa gt-showroom16-cah4kyndldaa gt-showroom16-cah4kyndudaa gt-showroom16-cah4tacrbdaa gt-showroom16-cah4tacrmdaa gt-showroom16-cah4uppsedpa gt-showroom16-cah4uppsedqa gt-showroom16-cah4uppsqdpa gt-showroom16-cah4voleedaa gt-showroom16-cal5voleedaa gt-showroom16-cal5voleudaa gt-showroom16-can5ardecdqa gt-showroom16-can5ardehdpa gt-showroom16-can5ardekdqa gt-showroom16-can5ardemdqa gt-showroom16-can5areidd5a gt-showroom16-can5areipdoa gt-showroom16-can5areiqdoa gt-showroom16-can5ausaddaa gt-showroom16-can5ausaodaa gt-showroom16-can5avigqdpa gt-showroom16-can5avigudpa gt-showroom16-can5ceppddha gt-showroom16-can5cruibdoa gt-showroom16-can5cruicdoa gt-showroom16-can5cruidd5a gt-showroom16-can5damaddoa gt-showroom16-can5detrbdpa gt-showroom16-can5detrcdpa gt-showroom16-can5detredpa gt-showroom16-can5indcbdha gt-showroom16-can5indcddha gt-showroom16-can5indchdha gt-showroom16-can5indcpdha gt-showroom16-can5kyndldaa gt-showroom16-can5kyndndaa gt-showroom16-can5lithbdpa gt-showroom16-can5lithddpa gt-showroom16-can5lithhdpa gt-showroom16-can5lithpdpa gt-showroom16-can5mernldaa gt-showroom16-can5mernmdaa gt-showroom16-can5mil2bdaa gt-showroom16-can5mil2pdaa gt-showroom16-can5mil2qdaa gt-showroom16-can5noroddka gt-showroom16-can5noropdha gt-showroom16-can5oregddpa gt-showroom16-can5oregodpa gt-showroom16-can5oregpdpa gt-showroom16-can5raifcdka gt-showroom16-can5raifpdpa gt-showroom16-can5raifqdpa gt-showroom16-can5rodocdha gt-showroom16-can5roticdqa gt-showroom16-can5rotipdqa gt-showroom16-can5rotiqdqa gt-showroom16-can5sublbdoa gt-showroom16-can5sublcdoa gt-showroom16-can5thuivdaa gt-showroom16-can5tosccdpa gt-showroom16-can5toscodqa gt-showroom16-can5toscqdqa gt-showroom16-cas1baikbpha gt-showroom16-cas1baikcpha gt-showroom16-cas1noroppha gt-showroom16-cas1oriocppa gt-showroom16-cas1oriokppa gt-showroom16-cas1oriopppa gt-showroom16-cas1raifcppa gt-showroom16-cas1raifqpha gt-showroom16-elecort60120 gt-showroom16-eleemer60120 gt-showroom16-eleiron60120 gt-showroom16-elemidn60120 gt-showroom16-eleplat60120 gt-showroom16-inf2651 gt-showroom16-inf2659 gt-showroom16-inf2671 gt-showroom16-inf2675 gt-showroom16-limant60120 gt-showroom16-limsan60120 gt-showroom16-limsil60120 gt-showroom16-limwhi60120 gt-showroom16-pnt267 gt-showroom16-pnt268 gt-showroom16-pnt270 gt-showroom16-res192d gt-showroom16-reshuclo60120 gt-showroom16-reshudes60120 gt-showroom16-reshudun60120 gt-showroom16-reshudus60120 gt-showroom16-reshuice60120 gt-showroom16-reshulan60120 gt-showroom16-reshusno60120 gt-showroom16-rot019 gt-showroom16-rot020-hd17 gt-showroom16-rot021 gt-showroom16-rot100 gt-showroom16-rot264 gt-showroom16-traavo60120 gt-showroom16-traavocan6012 gt-showroom16-trabia60120 gt-showroom16-trabiacan6012 gt-showroom16-tranoc60120 gt-showroom16-vikbei60120 gt-showroom16-vikgre60120 gt-showroom16-vikmud60120 gt-showroom16-vikwhi60120 gt-showroom16-yan5syraddoa gt14-cm126h324a-4 gt14-cm126h324a-5 gt14-ebg126p001a-4 gt14-ebg126p001a-5 gt14-ebg126p007a-4 gt14-ebg126p007a-5 gt14-ef126m082ay-4 gt14-ef126m082ay-5 gt14-ef126m310ay-4 gt14-ef126m310ay-5 gt14-ef126m315ay-4 gt14-ef126m315ay-5 gt14-ef126m322ay-4 gt14-ef126m322ay-5 gt14-ef126m323ay-4 gt14-ef126m323ay-5 gt14-ef126m330ay-4 gt14-ef126m330ay-5 gt14-efg126h508-4 gt14-efg126h508-5 gt14-efm126h221a-4 gt14-efm126h221a-5 gt14-efm126h223a-4 gt14-efm126h223a-5 gt14-efn126h211a-4 gt14-efn126h211a-5 gt14-efn126h212a-4 gt14-efn126h212a-5 gt14-eqs126p630-4 gt14-eqs126p630-5 gt14-eqs126p631-4 gt14-eqs126p631-5 gt14-esm126h311-4 gt14-esm126h311-5 gt14-esm126h315-4 gt14-esm126h315-5 gt14-esm126h611-4 gt14-esm126h611-5 gt14-esm126h611am-4 gt14-esm126h611am-5 gt14-esm126h866-4 gt14-esm126h866-5 gt14-esm126h867-4 gt14-esm126h867-5 gt14-ext126h705-4 gt14-ext126h705-5 gt14-ext126h708-4 gt14-ext126h708-5 gt15-cm126h324a gt15-ebg126p001a gt15-ebg126p007a gt15-ef126m082ay gt15-ef126m310ay gt15-ef126m315ay gt15-ef126m322ay gt15-ef126m323ay gt15-ef126m330ay gt15-efg126h508 gt15-efm126h221a gt15-efm126h223a gt15-efn126h211a gt15-efn126h212a gt15-eqs126p630 gt15-eqs126p631 gt15-esm126h311 gt15-esm126h315 gt15-esm126h611 gt15-esm126h611am gt15-esm126h866 gt15-esm126h867 gt15-ext126h705 gt15-ext126h708 nlayout nroom nsurface wlayout wroom wsurface".split(" "));
function tilePhoto(src) {
  if (!src || !src.endsWith(".webp")) return src;
  const file = src.slice(src.lastIndexOf("/") + 1);
  if (/^\d+\.webp$/.test(file) && !src.includes("/assets/")) return src;
  return tileCardFiles.has(file.slice(0, -5)) ? new URL(file, tileCardBase).href : src;
}
function loadTileFrame(frame) {
  const img = frame?.querySelector("img[data-tile-src]");
  if (!img) return;
  img.loading = "eager";
  img.src = img.dataset.tileSrc;
  delete img.dataset.tileSrc;
}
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
      if (!detail) src = tilePhoto(src);
      const deferred = i > 0 && !!tileStudioClass(p);
      const body =
        (src
          ? `<img ${!i?gtMetal.photoData(p):''} ${surface&&!i?'class="wideTile"':cover?'class="gtPackshot"':''} draggable="false" decoding="async" loading="${detail && !i ? "eager" : "lazy"}" ${deferred ? "data-tile-src" : "src"}="${esc(src)}" ${detail && !i ? 'fetchpriority="high"' : ''} alt="${idea?"Пример сочетания с материалом ":""}${esc(productName(p))}${gtMetal.isProfile(p)&&p.color?', '+esc(p.color):''}${i&&!idea?", фото "+(i+1):""}">`
          : gtMetal.isProfile(p)?'<span class="metalMissing">Фотография уточняется</span>':texture(p)) +
        (idea ? '<small class="idea">Пример сочетания</small>' : "");
      return detail
        ? `<div class="frame">${body}</div>`
        : `<a class="frame" href="${url}" aria-label="Открыть товар ${esc(productName(p))}">${body}</a>`;
    })
    .join("");
  return `<div class="viewer ${tileStudioClass(p)} ${emcSurface?"emcSurface":""} ${surface?"wideSlab":p.cat===1?"verticalSlab":emcSurface&&/^(30|120) × \1 см$/.test(p.attrs.Формат)?"squareSlab":""} ${detail ? "large" : ""}"><div class="frames" role="group" tabindex="0" aria-label="Фото товара">${frames}</div>${showroomFlag(p)}${slides.length > 1 ? `<button class="prev" data-turn="-1" aria-label="Предыдущее фото">${chevron}</button><button class="next" data-turn="1" aria-label="Следующее фото">${chevron}</button><div class="selectors">${slides.map(({ src }, i) => `<button data-index="${i}" aria-label="Фото ${i + 1}" aria-pressed="${!i}">${detail ? (src ? `<img loading="lazy" decoding="async" src="${esc(tilePhoto(src))}" alt="">` : texture(p)) : ""}</button>`).join("")}</div>` : ""}</div>`;
}
const productGlides = new WeakMap();
function markGalleryFrame(view, index) {
  view.querySelectorAll("[data-index]").forEach((button, i) => {
    const pressed = String(i === index);
    if (button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed);
  });
}
function slideProduct(view, index) {
  const track = view.querySelector(".frames");
  const n = track.children.length;
  const target = ((index+n)%n+n)%n;
  loadTileFrame(track.children[target]);
  const left = target * track.clientWidth;
  productGlides.get(track)?.tween.kill();
  const scene = view.classList.contains("roomViewer");
  if (scene) markGalleryFrame(view, target);
  if (reduceMotion.matches) {
    track.scrollLeft = left;
    return;
  }
  track.style.scrollSnapType = "none";
  const finish = () => {
    track.style.scrollSnapType = "";
    productGlides.delete(track);
    if (scene && track.clientWidth) markGalleryFrame(view, Math.round(track.scrollLeft / track.clientWidth));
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
    if (!track.clientWidth) return;
    const position = track.scrollLeft / track.clientWidth;
    const i = Math.round(position);
    if (track.parentElement.classList.contains("tileStudio")) {
      loadTileFrame(track.children[Math.floor(position)]);
      loadTileFrame(track.children[Math.ceil(position)]);
    }
    if (!productGlides.has(track) || !track.parentElement.classList.contains("roomViewer")) {
      markGalleryFrame(track.parentElement, i);
    }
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
