const icon = (path) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
const arrow = icon("M4 12h16m-7-7 7 7-7 7"),
  chevron = icon("m6 9 6 6 6-6");
const offers=gt.offers.map(([n,t,d,img,c])=>[+n,t,d,img,+c]);
const partners = {
  Florim: "florim.svg",
  Imola: "imolaceramica.svg",
  "La Faenza": "lafaenzaceramica.svg",
  Equipe: "equipe.png",
  Loymina: "loymina.svg",
  "Ceramiche Caesar": "caesar.svg",
  "TAU Cerámica": "tau.svg",
  Erismann: "erismann.svg",
  Baldocer: "baldocer.png",
  Rasch: "rasch.jpg",
  Tubądzin: "tub.svg",
  "Zambaiti Parati": "zambaiti.svg",
  "APE Cerámica": "ape.svg",
};
const reviews = [
  [
    "Артём Я.",
    "Огромное спасибо Антону за помощь в подборе цветовых решений, а так же полную консультацию по всем мелочам!",
  ],
  [
    "Сергей В.",
    "Подобрал по дизайн проекту все необходимые виды керамогранита. Оставался доступен для консультаций после продажи.",
  ],
  [
    "Анна",
    "Персонал вежливый, приятный и ответственный. Знают свое дело, любые вопросы и закупки можно решать дистанционно.",
  ],
  [
    "Владимир С.",
    "Большой выбор хорошей качественной плитки и других товаров позволяющий сделать правильный выбор.",
  ],
  [
    "Елена Елена",
    "Помог подобрать нам плитку в квартиру. И качество плитки шикарное и консультация на высоте!",
  ],
  [
    "Иван К.",
    "Хозяин магазина-очень внимателен, все рассказал и показал. Весь товар пришел вовремя и целый по хорошей цене.",
  ],
];
const questions=gt.faq.filter(([q,a])=>q?.trim()&&a?.trim());
function specials() { if(!offers.length)return "";
  return `<section class="offers" id="offers"><div class="wrap row heading"><h2>Акции</h2></div><div class="rail" role="group" tabindex="0" aria-label="Акции">${offers.map(([n, t, date, img], i) => `<button data-offer="${i}" class="offer"><img loading="lazy" decoding="async" draggable="false" alt="" src="/portfolio/pokolenie-plitki/assets/${esc(img)}.webp"><span><strong>−${n}%</strong><b>${t}</b>${date}</span></button>`).join("")}</div></section>`;
}
function menuDepartments() {
  return liveStructure().rows.filter(row => row.menu && products.some(p => inDepartment(p, row.id)));
}
function materials() {
  const covers = {
    0: "material0-small", 1: "department-1", 2: "department-2",
    3: "material3-small", 4: "material1-small", 5: "material2-small",
    7: "department-7", 8: "department-8", 9: "department-9"
  };
  const rows = menuDepartments();
  if (!rows.length) return "";
  const layout = [0, 1, 2, 9, 8, 5, 4, 3, 7];
  const mosaic = rows.length === layout.length && layout.every(id => rows.some(row => row.id === id));
  const ordered = mosaic ? layout.map(id => rows.find(row => row.id === id)) : rows;
  const panels = ordered.map(({id, name}) => {
    const photo = covers[id] ? "/portfolio/pokolenie-plitki/assets/preview/" + covers[id] + ".webp"
      : tilePhoto(products.find(p => inDepartment(p,id) && p.photos?.length)?.photos[0]);
    const responsive = id === 0 ? ` srcset="${esc(photo)} 768w, ${esc(photo.replace("-small.webp", ".webp"))} 1536w" sizes="(max-width:850px) 94vw, 44vw"` : "";
    const image = photo ? `<img loading="lazy" decoding="async" src="${esc(photo)}"${responsive} alt="">` : "";
    const caption = id === 3 ? '<span class="floorTypes">Ламинат и кварцвинил</span>' : "";
    return `<a href="#catalog/${id}" data-material="${id}">${image}<div class="materialCaption"><h3>${esc(name)}</h3>${caption}</div></a>`;
  });
  return `<section class="wrap" id="materials" aria-labelledby="materialsTitle"><div class="row heading"><h2 id="materialsTitle">Каталог материалов</h2><a class="underline" href="#catalog">Весь каталог</a></div><nav class="panels${mosaic ? " materialMosaic" : ""}" aria-label="Группы материалов">${panels.join("")}</nav></section>`;
}
function ticker(title, inner, type) {
  return `<section class="ticker ${type}"><div class="wrap heading"><h2>${title}</h2></div><div class="window" role="group" tabindex="0" aria-label="${title}"><div class="belt"><div>${inner}</div></div></div></section>`;
}
function logos() {
  return ticker(
    "С кем работаем",
    Object.entries(partners)
      .map(
        ([name, file]) =>
          `<a href="#brand/${encodeURIComponent(name)}"><img loading="lazy" decoding="async" alt="${name}" src="/portfolio/pokolenie-plitki/assets/brands/${file}"></a>`,
      )
      .join(""),
    "logos",
  );
}
function reviewSlide(i) {
  const [name, text] = reviews[i];
  return `<blockquote>${text}</blockquote><div class="signature">${name}<span role="img" aria-label="5 из 5">★★★★★</span><a target="_blank" rel="noopener" href="${mapUrl}reviews/">Яндекс Карты</a></div>`;
}
function testimonials() {
  const first = Math.max(0, reviews.findIndex(([name]) => name === "Анна"));
  return `<section class="voices" aria-label="Отзывы покупателей">
    <h2>Отзывы<br>покупателей</h2>
    <div aria-live="polite" aria-atomic="true" data-slide="${first}">${reviews.map((_,i)=>`<div class="voiceSlide" aria-hidden="${i!==first}" ${i===first?"":"inert"}>${reviewSlide(i)}</div>`).join("")}</div>
    <div class="voiceNav"><button aria-label="Предыдущий отзыв" data-step="-1">${chevron}</button><button aria-label="Следующий отзыв" data-step="1">${chevron}</button></div>
  </section>`;
}
function shiftReview(section, step) {
  const slide = section.querySelector("[data-slide]");
  const i = (+slide.dataset.slide + step + reviews.length) % reviews.length;
  slide.dataset.slide = i;
  [...slide.children].forEach((entry,index)=>{
    entry.inert = index !== i;
    entry.setAttribute("aria-hidden",String(index !== i));
  });
}
document.addEventListener("click", e => {
  const button = e.target.closest(".voices [data-step]");
  if (button) shiftReview(button.closest(".voices"), +button.dataset.step);
  const more = e.target.closest(".moreQuestions");
  if (more) {
    const open = more.getAttribute("aria-expanded") !== "true";
    more.setAttribute("aria-expanded", open);
    more.textContent = open ? "Свернуть" : "Ещё вопросы";
    more.parentElement.querySelectorAll("article.extra").forEach(row => row.hidden = !open);
  }
});
let reviewStart;
document.addEventListener("pointerdown", e => {
  reviewStart = e.target.closest(".voices") && [e.clientX,e.clientY];
});
document.addEventListener("pointerup", e => {
  const section = e.target.closest(".voices");
  if (!section || !reviewStart) return;
  const dx = e.clientX-reviewStart[0];
  if (Math.abs(dx)>Math.max(45,Math.abs(e.clientY-reviewStart[1]))) shiftReview(section,dx<0?1:-1);
  reviewStart = null;
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-question")) {
    const on = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", on);
    b.nextElementSibling.setAttribute("aria-hidden", !on);
  }
  if (b.dataset.offer) {
    saleOpen(+b.dataset.offer);
  }
});
