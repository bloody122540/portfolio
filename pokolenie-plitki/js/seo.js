
const siteName = "Поколение плитки";
const categorySlugs = [
  "porcelain",
  "large-format",
  "tiles",
  "flooring",
  "wallpaper",
  "paint",
  "mosaic",
  "adhesives",
  "mouldings",
  "profiles",
];
const categoryTerms = [
  [
    "керамогранит купить в Москве",
    "керамогранит под камень",
    "керамогранит под мрамор",
    "итальянский керамогранит 60х120",
    "матовый керамогранит для пола",
  ],
  [
    "крупноформатный керамогранит",
    "широкоформатная плитка",
    "керамогранит 120х240",
    "керамогранит 120х120",
  ],
  [
    "керамическая плитка в Москве",
    "плитка для ванной",
    "плитка на фартук кухни",
    "испанская настенная плитка",
  ],
  [
    "напольные покрытия в Москве",
    "ламинат под дуб",
    "кварцвинил под камень",
    "образцы напольных покрытий",
  ],
  [
    "дизайнерские обои в Москве",
    "флизелиновые обои",
    "обои для спальни",
    "образцы обоев",
  ],
  [
    "интерьерная краска для стен",
    "подбор цвета краски",
    "краска для квартиры Москва",
  ],
  ["мозаика для ванной", "мозаика для кухни"],
  ["клей для керамогранита", "эпоксидная затирка", "клей для обоев"],
  ["лепнина для стен", "декоративные молдинги"],
  ["профили для плитки", "профили для отделки"],
];
const sectionInfo = {
  home: [
    "index",
    "Салон плитки и отделочных материалов в Москве",
    "Подберите керамогранит, плитку, обои, краску и напольные покрытия в одном месте. Сравните фактуры в шоуруме у метро Корниловская.",
    [
      "салон плитки Москва",
      "магазин отделочных материалов Москва",
      "комплектация интерьера",
      "заказ плитки с доставкой по Москве",
      "оплата отделочных материалов",
      "Поколение плитки",
    ],
  ],
  catalog: [
    "catalog",
    "Каталог отделочных материалов",
    "Подберите отделку по производителю, стране, цвету и формату. В каталоге можно найти артикул и посмотреть примеры сочетаний в интерьере.",
    [
      "каталог отделочных материалов",
      "поиск плитки по артикулу",
      "подбор материалов по цвету",
    ],
  ],
  salon: [
    "contacts",
    "Контакты и маршрут до шоурума на Калужском шоссе",
    "Москва, Калужское шоссе, 2с1. Вход 5, павильон Г16. Карта, маршрут, телефон и запись в салон рядом с метро Корниловская.",
    [
      "Поколение плитки контакты",
      "магазин плитки Корниловская",
      "плитка Калужское шоссе 2",
      "шоурум плитки Москва",
    ],
  ],
  brands: [
    "brands",
    "Фабрики плитки и бренды отделочных материалов",
    "Алфавитный список производителей плитки, обоев и красок. Откройте страницу бренда, чтобы посмотреть материалы и запросить подбор.",
    [
      "производители керамогранита",
      "фабрики плитки Италии и Испании",
      "бренды отделочных материалов",
    ],
  ],
  work: [
    "interiors",
    "Материалы в интерьере",
    "Примеры сочетаний керамогранита, краски и напольных покрытий для гостиной, ванной и столовой.",
    ["плитка в интерьере", "сочетания отделочных материалов"],
  ],
  questions: [
    "faq",
    "Вопросы о подборе плитки и заказе",
    "Как найти артикул, посмотреть образцы, подобрать отделку по проекту и уточнить условия доставки по Москве и области.",
    ["как подобрать плитку", "где посмотреть образцы плитки"],
  ],
  about: [
    "about",
    "О салоне Поколение плитки",
    "Подбор отделочных материалов для частных покупателей, дизайнеров и строителей в Москве и области.",
    ["Поколение плитки Москва", "комплектация по дизайн проекту"],
  ],
  sale: [
    "offers",
    "Акции на отделочные материалы",
    "Специальные предложения салона на плитку, обои, краски и напольные покрытия. Условия уточняйте у менеджера.",
    ["акции на плитку", "скидки на отделочные материалы"],
  ],
};
function slug(s) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
function metadata(route, id = "") {
  if (route === "catalog" && id !== "" && categories[id])
    return [
      categorySlugs[id],
      (id === "1" ? "Крупноформатный керамогранит" : categories[id]) +
        " в Москве",
      categories[id] +
        ". Подберите материал по проекту, уточните характеристики, цену и наличие образца в московском салоне.",
      categoryTerms[id],
    ];
  if (route === "brand")
    return [
      "brand-" + slug(id),
      id + " в Москве",
      "Материалы " +
        id +
        " в салоне Поколение плитки. Посмотрите доступные позиции или отправьте запрос на подбор по артикулу.",
      [id + " купить Москва", id + " каталог", id + " образцы"],
    ];
  if (route === "product" && item(id)) {
    const p = item(id),
      sku = p.attrs.Артикул || "",
      format = p.attrs.Формат || "",
      name = [p.brand, p.name, format, sku].filter(Boolean).join(" ");
    return [
      "product-" + slug(String(sku || id)),
      name,
      [categories[p.cat], name, p.color, p.attrs.Поверхность]
        .filter(Boolean)
        .join(", ") +
        ". Характеристики и примеры в интерьере. Уточните наличие в салоне Москвы.",
      [
        name,
        p.brand + " " + p.name + " купить",
        sku ? String(sku) : p.name + " Москва",
      ],
    ];
  }
  if (route === "room" && rooms[id])
    return [
      "interior-" + id,
      rooms[id][1] + " в интерьере",
      rooms[id][0] +
        ". Посмотрите сочетание фактур и подберите похожие материалы в каталоге.",
      [rooms[id][0] + " отделка", rooms[id][1] + " сочетания"],
    ];
  return (
    sectionInfo[route] || [
      "",
      document.querySelector("main h1")?.textContent || siteName,
      "Информация салона отделочных материалов в Москве.",
      [],
    ]
  );
}
function applySEO(route, id, query) {
  const target=gt.pages[route+(id!==""?"/"+encodeURIComponent(id):"")];
  const [file, title, description] = target ? ["",target.title,target.desc] : metadata(route, id);
  document.title = title + (title.includes(siteName) ? "" : " | " + siteName);
  $("meta[name=description]").content = description;
  if (!main.querySelector("h1")) {
    const h = main.querySelector("h2");
    if (h) {
      let a = document.createElement("h1");
      a.textContent = h.textContent;
      h.replaceWith(a);
    }
  }
  const h = main.querySelector("h1");
  if (route === "catalog" && id === "1")
    h.textContent = "Крупноформатный керамогранит";
  if (route === "product" && h && item(id))
    h.textContent = productName(item(id));
  const store = {
    "@type": "Store",
    name: siteName,
    telephone: gt.tel,
    email: mail,
    address: {
      "@type": "PostalAddress",
      addressCountry: "RU",
      addressLocality: "Москва",
      streetAddress: gt.address,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: showroom.lat,
      longitude: showroom.lon,
    },
    hasMap: mapUrl,
  };
  const graph = [store];
  if(target&&route!=="home")graph.push({"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Главная",item:gt.pages.home.url},{"@type":"ListItem",position:2,name:target.title,item:target.url}]});
  if (route === "product" && item(id)?.attrs.Артикул && !target?.noindex) {
    const p = item(id);
    graph.push({
      "@type": "Product",
      name: title,
      description,
      sku: String(p.attrs.Артикул),
      url:p.url,
      ...(p.photos?.length?{image:p.photos}:p.pic&&/^[0-9]+$/.test(p.pic)?{image:new URL("/portfolio/pokolenie-plitki/assets/surface"+p.pic+".webp",location.origin).href}:{}),
      brand: { "@type": "Brand", name: p.brand },
      color: p.color,
    });
  }
  if (route === "questions" && questions.length) {
    const decoder = document.createElement("textarea");
    const plain = value => {
      decoder.innerHTML = value;
      return decoder.value;
    };
    graph.push({
      "@type": "FAQPage",
      mainEntity: questions.map(([name, text]) => ({
        "@type": "Question",
        name: plain(name),
        acceptedAnswer: { "@type": "Answer", text: plain(text) },
      })),
    });
  }
  let script = $("#structured");
  if (!script) {
    script = document.createElement("script");
    script.id = "structured";
    script.type = "application/ld+json";
    document.head.append(script);
  }
  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replaceAll("<", "\\u003c");
  for (const [key, value] of Object.entries({
    "og:title": document.title,
    "og:description": description,
    "og:locale": "ru_RU",
    "og:type": "website",
  })) {
    let m = document.querySelector('meta[property="' + key + '"]');
    if (!m) {
      m = document.createElement("meta");
      m.setAttribute("property", key);
      document.head.append(m);
    }
    m.content = value;
  }
}
