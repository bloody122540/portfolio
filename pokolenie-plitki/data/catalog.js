const categories = [
  "Керамогранит",
  "Крупный формат",
  "Керамическая плитка",
  "Напольные покрытия",
  "Обои",
  "Краска",
  "Мозаика",
  "Смеси и клей",
  "Лепнина и молдинги",
  "Профили",
];
const factories = {
  Италия: ["Ceramiche Caesar", "Florim", "Imola", "La Faenza"],
  Испания: ["APE Cerámica", "Baldocer", "Equipe", "KTL", "TAU Cerámica"],
  Китай: ["Creatile", "NT Ceramic"],
  Польша: ["Tubądzin"],
  Россия: [],
};
const brands = [
  ...Object.values(factories).flat(),
  "A.S. Création",
  "Erismann",
  "Loymina",
  "Milassa",
  "Rasch",
  "Wall Up",
  "Zambaiti Parati",
  "Charmant",
  "Milq",
  "Swiss Lake",
].sort();
const rooms = [
  [
    "Гостиная",
    "Камень и орех",
    [
      [7, 55, 33],
      [2, 76, 94],
    ],
  ],
  [
    "Ванная",
    "Бордовая керамика",
    [
      [13, 71, 41],
      [3, 63, 94],
    ],
  ],
  [
    "Столовая",
    "Дуб и олива",
    [
      ["paint", 56, 29],
      ["oak", 69, 94],
    ],
  ],
];
const products = [];
function add(
  id,
  name,
  cat,
  brand,
  country,
  color,
  price,
  attrs,
  pic = id,
  unit = "м²",
  source = "",
) {
  products.push({
    id: String(id),
    name,
    cat,
    brand,
    country,
    color,
    price,
    attrs,
    pic: String(pic),
    unit,
    source,
    sample: products.length % 3 !== 1,
  });
}
const stones = [
  "Blanc",
  "Ivoire",
  "Ecru",
  "Gris",
  "Noir",
  "Plombe",
  "Statuario",
  "Calacatta Gold",
];
stones.forEach((name, i) =>
  add(
    i,
    (i < 6 ? "Ardoise " : "I Classici ") + name,
    0,
    "Florim",
    "Италия",
    [
      "Белый",
      "Кремовый",
      "Бежевый",
      "Серый",
      "Чёрный",
      "Серый",
      "Белый",
      "Белый",
    ][i],
    5900 + i * 350,
    {
      Артикул: [738711, 738712, 738713, 738714, 738716, 738715, 746592, 750714][
        i
      ],
      Формат: "60 × 120 см",
      Поверхность: i < 6 ? "Матовая" : "Глянцевая",
      Рисунок: i < 6 ? "Камень" : "Мрамор",
      ...(i < 6 ? { Скольжение: "R10" } : {}),
    },
    i,
    "м²",
    "Luxury.pdf#page=" + [13, 13, 14, 14, 15, 15, 73, 73][i],
  ),
);
for (const [id, pic, sku, size] of [
  ["xl", 2, 745921, "120 × 240 см"],
  ["large", 3, 745926, "120 × 120 см"],
])
  add(
    id,
    "Ardoise " + stones[pic],
    1,
    "Florim",
    "Италия",
    products[pic].color,
    9800,
    { Артикул: sku, Формат: size, Поверхность: "Матовая", Скольжение: "R10" },
    pic,
    "м²",
    "Luxury.pdf#page=14",
  );
[
  "Aqua",
  "Rose Mallow",
  "Moss Green",
  "Alabaster",
  "Colonial Blue",
  "Burgundy",
  "Ochre",
  "Gold",
  "Graphite",
  "White",
].forEach((n, i) =>
  add(
    8 + i,
    "Artisan " + n,
    2,
    "Equipe",
    "Испания",
    [
      "Голубой",
      "Розовый",
      "Зелёный",
      "Серый",
      "Синий",
      "Бордовый",
      "Бежевый",
      "Золотой",
      "Чёрный",
      "Белый",
    ][i],
    8400 + i * 100,
    {
      Артикул: [
        24458, 24456, 24461, 24459, 24460, 24457, 24455, 24463, 24462, 24454,
      ][i],
      Формат: "13,2 × 13,2 см",
      Назначение: "Стены",
      Поверхность: "Глазурованная",
    },
    8 + i,
    "м²",
    "Equipe.pdf#page=16",
  ),
);
add(
  "oak",
  "Impressive · ламинат под дуб",
  3,
  "Quick-Step",
  "",
  "Дуб",
  3890,
  { Тип: "Ламинат", Толщина: "8 мм", Формат: "138 × 19 см", Замок: "Uniclic" },
  "oak",
  "м²",
  "Quick.pdf",
);
add(
  "paint",
  "Матовая интерьерная краска",
  5,
  "Swiss Lake",
  "",
  "Зелёный",
  5600,
  { Назначение: "Стены", Блеск: "Матовая", Объём: "2,5 л" },
  "#817d54",
  "банка",
);
// Второй демонстрационный товар для сравнения отделок.
add(
  "paint-satin",
  "Сатиновая интерьерная краска",
  5, "Swiss Lake", "", "Синий", 6100,
  { Назначение: "Стены", Блеск: "Сатиновая", Объём: "2,5 л" },
  "#365568", "банка",
);
// Авторские демонстрационные рисунки, без привязки к фабричным артикулам.
for (const [id, name, pattern, color, hex, price] of [
  ["olive", "Оливковая роща", "Ботаника", "Зелёный", "#869077", 6900],
  ["arc", "Арки", "Геометрия", "Синий", "#657988", 7400],
  ["stripe", "Ритм", "Полоска", "Розовый", "#be938a", 5200],
]) {
  add(id, name, 4, "Демо", "", color, price,
    { Основа: "Флизелин", Рисунок: pattern, Ширина: "1,06 м", Длина: "10 м" },
    hex, "рулон");
}
add(
  "linen",
  "Льняное полотно",
  4,
  "Loymina",
  "",
  "Бежевый",
  7800,
  { Основа: "Флизелин", Рисунок: "Однотонный" },
  "linen",
  "рулон",
);
const item = (id) => products.find((p) => p.id === String(id));
// Другие форматы той же фактуры имеют собственные артикулы.
[0, 1, 2, 3, 5, 4].forEach((pic, index) => {
  const base = item(pic);
  for (const [suffix, sku, size, finish, rating] of [
    ["40", 738717 + index, "40 × 80 см", "Матовая", "R10"],
    ["80", 738644 + index, "80 × 80 см", "Матовая", "R10"],
    [
      "grip",
      [738723, 738725, 738726, 738727, 738728, 738729][index],
      "40 × 80 см",
      "Рельефная Grip",
      "R11",
    ],
  ])
    add(
      "stone" + pic + suffix,
      base.name,
      0,
      base.brand,
      base.country,
      base.color,
      base.price,
      {
        Артикул: sku,
        Формат: size,
        Поверхность: finish,
        Рисунок: "Камень",
        Скольжение: rating,
      },
      pic,
      "м²",
      base.source,
    );
});

// Демонстрационная позиция до получения прайса на кварцвинил.
add(
  "vinyl",
  "Кварцвинил под камень",
  3,
  "Образец для подбора",
  "",
  "Бежевый",
  3290,
  { Тип: "Кварцвинил", Рисунок: "Камень" },
  "vinylSample",
);
 
// Imola, фирменный каталог X-ROCK, страницы 30–41.
// Знак % в коде заменяется буквой оттенка из спецификации.
{
  const variants = [
    ["12%","60 × 120","Керамогранит"],["60%","60 × 60","Керамогранит"],
    ["36%","30 × 60","Керамогранит"],["36MS%","30 × 60","Микс форматов"],
    ["MK.X-ROCK %","30 × 30","Мозаика"],["MK.X-ROCK 30%","30 × 30","Мозаика 30"],
    ["RB12%","60 × 120","Уличный RB"],["RB60%","60 × 60","Уличный RB"],["RB36%","30 × 60","Уличный RB"],
    ["12% AS","60 × 120","Уличный AS"],["60% AS","60 × 60","Уличный AS"],
    ["BT60%","6 × 60","Плинтус"],["G120%","120 × 32,5","Ступень"],
    ["SB60% AS","60 × 60","Бордюр"],["GR336% AS","33 × 60","Ступень"],["GR120% AS","33 × 120","Ступень"],
    ["S 60% AS","30 × 60","Ступень с полосами"],["AZ60% AS","20 × 60","Подступенок"],["AZ120%AS","20 × 120","Подступенок"],
    ["TOP60%AS","30 × 60","Капельник"],["BP60% AS","30 × 60","Борт бассейна"],
    ["GP60% AS","20 × 60","Решётка бассейна"],["L 60% AS","30 × 60 × 5","Угловой элемент"]
  ];
  for (const [pattern,size,type] of variants) {
    for (const [code,tone,color] of [["B","Beige","Бежевый"],["W","White","Белый"],["G","Grey","Серый"],["N","Black","Чёрный"]]) {
      const sku=(pattern.startsWith("MK.")?"":"X-ROCK ")+pattern.replace("%",code);
      const mosaic=pattern.startsWith("MK."), outdoor=pattern.includes("AS")||pattern.startsWith("RB");
      const piece=variants.findIndex(v=>v[0]===pattern)>=11;
      const base="assets/xrock/"+code.toLowerCase();
      const room=outdoor&&code==="B"?"assets/xrock/outdoor.webp":base+"room.webp";
      products.push({
        id:sku.toLowerCase().replace(/[^a-z0-9]+/g,"-"),brand:"Imola",country:"Италия",
        name:"X-ROCK "+tone+" · "+type+" "+size,cat:mosaic?6:0,color,price:null,
        unit:piece?"шт.":"м²",sample:false,stock:null,source:"imola-x-rock.pdf",
        pic:"xrock/"+code.toLowerCase()+"surface",xrGroup:pattern,xrTone:tone,
        photos:[base+(pattern==="MK.X-ROCK 30%"?"mosaic":"surface")+".webp",base+"layout.webp",room],
        description:"Коллекция Imola X-ROCK воспроизводит рельеф натурального камня. Керамогранит окрашен в массе. На фото показаны оттенок и пример интерьера коллекции. "+(piece||mosaic?"Форму элемента уточните по схеме в каталоге фабрики.":""),
        attrs:{Артикул:sku,Коллекция:"X-ROCK",Тип:type,Формат:size+" см",Толщина:pattern.includes("AS")?"20 мм":"10 мм",Рисунок:"Камень",
          Назначение:outdoor?"Для улицы":"Для интерьера",...(!piece?{Скольжение:outdoor?"R11":"R9",Край:"Ректифицированный"}:{})}
      });
    }
  }
}
