
const aliases = {
  neexy:"некси нэкси декор",
  "hi wood":"хайвуд хай вуд hiwood",
  florim: "флорим итальянская итальянский",
  equipe: "экипе эквип испанская испанский",
  loymina: "лоймина",
  "quick-step": "квик степ квикстеп",
  "swiss lake": "свисс лейк свислейк",
};
const uses = [
  "плитка пол стены ванная ванна ванную кухня кухни кафель",
  "плитка большие плиты слэб",
  "кафель ванная кухня фартук настенная ванную кухни",
  "пол покрытие гостиная напольное",
  "обои стены спальня",
  "краска покрасить стены",
  "мозаика",
  "затирка клей",
  "молдинг",
  "профиль",
];
const clean = (s) =>
  norm(s)
    .replace(/(\d)\s*[xх×*]\s*(?=\d)/g, "$1x")
    .replace(/[^a-zа-я0-9]+/g, " ")
    .trim();
const stem = (w) =>
  w.length > 4
    ? w.replace(
        /(иями|ами|ого|ому|ыми|ая|ый|ий|ое|ую|ые|ом|ов|ой|ах|у|а|и|е)$/,
        "",
      )
    : w;
function words(text) {
  return clean(text)
    .split(" ")
    .filter(
      (w) =>
        w &&
        !/^(для|на|в|под|с|и|по|мне|нужна|нужен|хочу|купить|найти|есть|ли|покажи|какая|какой|из|как|где|цвета|цвет|артикул|фабрика|пожалуйста|надо|нужно|хотел|бы|могу|что|то|ищу|покажите|посоветуйте|какую|хорошую|красивую|вас|у|стоит|сколько)$/.test(
          w,
        ),
    )
    .map(stem);
}
const information = [
  [
    "home/buyers",
    "Покупателям",
    "заказ оплата наличные безнал доставка условия скидки возврат продавец",
  ],
  [
    "salon",
    "Контакты и шоурум",
    "адрес салон магазин находится телефон почта позвонить приехать москва режим часы отзывы карта образцы",
  ],

  ["sale", "Акции", "скидки распродажа предложения"],
  ["brands", "Фабрики", "бренды производители заводы"],
  [
    "questions",
    "Частые вопросы",
    "помощь вопрос заказ консультация доставка оплата стоимость",
  ],
  ["work", "Интерьеры", "идеи проекты фото работы"],
];
const wordCache=new Map(),fuzzyCache=new Map()
function tokensOf(value){
 if(!wordCache.has(value)){
  if(wordCache.size>3500)wordCache.clear()
  wordCache.set(value,words(value))
 }
 return wordCache.get(value)
}
function closestWord(term,tokens){
 if(!fuzzyCache.has(term)){
  if(fuzzyCache.size>=6)fuzzyCache.delete(fuzzyCache.keys().next().value)
  fuzzyCache.set(term,new Map())
 }
 const scores=fuzzyCache.get(term)
 const fresh=tokens.filter(t=>!scores.has(t))
 if(fresh.length){
  for(const t of fresh)scores.set(t,0)
  for(const hit of new Fuse(fresh,{threshold:term.length<6?.26:.34,ignoreLocation:true,includeScore:true}).search(term))scores.set(hit.item,2-hit.score)
 }
 return tokens.reduce((best,t)=>Math.max(best,scores.get(t)||0),0)
}
function score(query, text) {
  const from = "qwertyuiop[]asdfghjkl;'zxcvbnm,.",
    to = "йцукенгшщзхъфывапролджэячсмитьбю";
  const switchLayout = (a, b) =>
    Array.from(norm(query), (c) => (a.includes(c) ? b[a.indexOf(c)] : c)).join(
      "",
    );
  const exact = tokenScore(query, text);
  if (exact) return exact;
  return (
    Math.max(
      tokenScore(switchLayout(from, to), text),
      tokenScore(switchLayout(to, from), text),
    ) * 0.8
  );
}
function tokenScore(query, text) {
  const terms = tokensOf(query),
    tokens = tokensOf(text);
  if (!terms.length) return 0;
  let total = 0;
  for (const term of terms) {
    if (tokens.includes(term)) {
      total += 4;
      continue;
    }
    if (tokens.some((t) => t.startsWith(term))) {
      total += 3;
      continue;
    }
    if (term.length < 4 || /\d/.test(term)) return 0;
    const weight=closestWord(term,tokens)
    if(!weight)return 0
    total+=weight
  }
  return total;
}
function sizeHints(value) {
  const format=String(value||"").replaceAll(",",".");
  const pair=format.match(/^(\d+(?:\.\d+)?)\s*[xх×*]\s*(\d+(?:\.\d+)?)\s*(см|мм)$/i);
  if(!pair) return "";
  const [,a,b,unit]=pair;
  const scale=unit==="см"?10:1;
  return [1,10].map(by=>Math.round(a*scale*100/by)/100+"x"+Math.round(b*scale*100/by)/100+" "+(by===1?"мм":"см")).join(" ");
}
function searchSku(v) {
  return norm(v||"").replace(/[\s._‑–—-]+/g,"");
}
const catalogSearchText=new WeakMap();
function productScore(p, q, strict=false) {
  if (!q.trim()) return 1;
  const sku=searchSku(p.attrs.Артикул), term=searchSku(q);
  if(sku && term===sku) return 120;
  if(norm(p.id)===norm(q.trim())) return 100;
  if(term.length>=3 && /\d/.test(term) && sku.startsWith(term)) return 85;
  let text=catalogSearchText.get(p);
  if(!text) {
  const hints = [
    tones(p)
      .map((t) => t[0] + " " + t[2])
      .join(" "),
    p.attrs.Рисунок === "Мрамор" ? "прожилки белый мрамор мраморная" : "",
    p.color === "Бежевый" ? "бежевая песочный светлый" : "",
    p.cat === 3 && p.id === "vinyl" ? "кварц винил пвх spc" : "",
    String(p.attrs.Формат||"").replaceAll(" ", ""),
    sizeHints(p.attrs.Формат),
  ];
  text=[
      p.id,
      p.name,
      p.brand,
      aliases[norm(p.brand)],
      p.color,
      p.country,
      categories[p.cat],
      uses[p.cat],
      p.description,
      ...Object.values(p.attrs),
      ...hints,
    ].join(" ");
    catalogSearchText.set(p,text);
  }
  if(!strict) return score(q,text);
  const tokens=tokensOf(text), terms=tokensOf(q);
  if(!terms.length) return 0;
  let points=0;
  for(const term of terms) {
    if(tokens.includes(term)) points+=4;
    else if(tokens.some(t=>t.startsWith(term))) points+=3;
    else return 0;
  }
  return points;
}
function ranked(q, source=products) {
  if(!q.trim()) return source.slice();
  const sku=searchSku(q);
  if(sku && /\d/.test(sku)) {
    const exact=source.filter(p=>searchSku(p.attrs.Артикул)===sku);
    if(exact.length) return exact;
  }
  const key=norm(q.trim());
  const exactField=source.filter(p=>[p.brand,p.country].some(v=>v && norm(v)===key));
  if(exactField.length) return exactField;
  const scan=strict=>source.map(p=>({p,n:productScore(p,q,strict)})).filter(x=>x.n);
  const hits=scan(true);
  return (hits.length ? hits : scan(false))
    .sort((a, b) => b.n - a.n)
    .map((x) => x.p);
}
function infoLinks(q) {
  if (!q.trim()) return "";
  return (
    information
      .filter(
        ([, title, keys]) =>
          score(q, title + " " + keys) || clean(title).includes(clean(q)),
      )
      .map(([path, title]) => link(path, title))
      .join("") +
    brands
      .filter((b) => score(q, b + " " + (aliases[norm(b)] || "")))
      .slice(0, 4)
      .map(brandLink)
      .join("")
  );
}
function suggest() {
  toggleMenu(false);
  const q = search.value.trim(),
    box = $("#suggest");
  box.hidden = !q;
  if (!q) return;
  const found = ranked(q),
    links = infoLinks(q);
  box.innerHTML =
    links +
    groupedCatalog(found)
      .slice(0, 5)
      .map(
        (p) =>
          `<a class="suggestion" href="#product/${p.id}">${texture(p)}<span>${esc(p.brand)} · ${esc(p.name)}<small>${esc(p.attrs.Артикул || "")}　${esc(p.attrs.Формат || "")}</small></span></a>`,
      )
      .join("") +
    (found.length
      ? link(
          "catalog?" + new URLSearchParams({ q }),
          "Все результаты · " + catalogCount(groupedCatalog(found).length),
        )
      : links
        ? ""
        : "Попробуйте указать цвет, материал или артикул");
}
search.onkeydown = (e) => {
  if (e.key === "ArrowDown" && !$("#suggest").hidden) {
    e.preventDefault();
    $("#suggest a")?.focus();
  }
};
$("#suggest").onkeydown = (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    (e.key === "ArrowDown"
      ? e.target.nextElementSibling
      : e.target.previousElementSibling || search
    )?.focus();
  }
};

