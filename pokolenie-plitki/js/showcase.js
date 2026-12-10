const icon = (path) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
const arrow = icon("M4 12h16m-7-7 7 7-7 7"),
  chevron = icon("m6 9 6 6 6-6");
const offers = [
  [20, "Керамогранит Florim", "до 31 декабря", "material0", 0],
  [10, "Обои для дома", "до 30 января", "material1", 4],
  [15, "Интерьерные краски", "до 15 января", "material2", 5],
  [12, "Напольные покрытия", "до 30 января", "material3", 3],
  [18, "Плитка Equipe", "до 25 декабря", "room1", 2],
];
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
const questions = [
  [
    "Можно подобрать все материалы для одного проекта?",
    "Да. Пришлите план, размеры помещений и примеры интерьеров. Менеджер поможет сочетать керамогранит, напольные покрытия, обои и краску.",
  ],
  [
    "Как узнать, есть ли образец в салоне?",
    "В каталоге откройте фильтр Образец и выберите В салоне. Перед поездкой уточните у менеджера нужный оттенок и формат.",
  ],
  [
    "Как найти плитку по артикулу?",
    "Введите код в строку поиска наверху. Если артикула нет в каталоге, отправьте его менеджеру через форму обратной связи.",
  ],
  [
    "Можно заказать материал по дизайн-проекту?",
    "Оставьте заявку и укажите, какие позиции нужны. Менеджер свяжется с вами и подскажет, куда передать спецификацию.",
  ],
  [
    "Сколько стоит доставка по Москве и области?",
    "Стоимость зависит от адреса, объёма и веса заказа. Для расчёта сообщите менеджеру адрес, этаж и нужна ли разгрузка.",
  ],
  [
    "Как оформить заказ?",
    "Откройте карточку товара и нажмите Уточнить у менеджера. Укажите контакты и нужное количество. Менеджер согласует наличие, цену, оплату и доставку.",
  ],
];
function specials() {
  return `<section class="offers"><div class="wrap row heading"><h2>Акции</h2></div><div class="rail" tabindex="0" aria-label="Акции">${offers.map(([n, t, date, img], i) => `<button data-offer="${i}" class="offer"><img loading="lazy" decoding="async" draggable="false" alt="" src="assets/${img}.webp"><span><strong>−${n}%</strong><b>${t}</b>${date}</span></button>`).join("")}</div></section>`;
}
function materials() {
  return `<section class="wrap"><div class="row heading"><h2>Каталог материалов</h2><a class="underline" href="#catalog">Весь каталог</a></div><div class="panels">${[0, 4, 5, 3].map((c, i) => `<a href="#catalog/${c}"><img loading="lazy" decoding="async" src="assets/material${i}.webp" alt="">${c === 3 ? '<span class="floorTypes">Ламинат и кварцвинил</span>' : ""}<h3>${categories[c]}</h3></a>`).join("")}</div><div class="other">${[1, 2, 6, 7, 8, 9].map((i) => link("catalog/" + i, categories[i])).join("")}</div></section>`;
}
function ticker(title, inner, type) {
  return `<section class="ticker ${type}"><div class="wrap heading"><h2>${title}</h2></div><div class="window" tabindex="0" aria-label="${title}"><div class="belt"><div>${inner}</div></div></div></section>`;
}
function logos() {
  return ticker(
    "С кем работаем",
    Object.entries(partners)
      .map(
        ([name, file]) =>
          `<a href="#brand/${encodeURIComponent(name)}"><img loading="lazy" decoding="async" alt="${name}" src="assets/brands/${file}"></a>`,
      )
      .join(""),
    "logos",
  );
}
function reviewSlide(i) {
  const [name, text] = reviews[i];
  return `<blockquote>${text}</blockquote><div class="signature">${name}<span aria-label="5 из 5">★★★★★</span><a target="_blank" rel="noopener" href="${mapUrl}reviews/">Яндекс Карты</a></div>`;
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
    let [n, t, date, img, cat] = offers[b.dataset.offer];
    modal(
      `<h2>${t}</h2><p>Скидка ${n}% ${date} на выбранные позиции.</p><p>Пример акции для макета. Условия пока не утверждены.</p><a class="primary" href="#catalog/${cat}">Смотреть товары</a>`,
    );
  }
});
