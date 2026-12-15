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
const products=gt.goods; const item=id=>products.find(p=>p.id===String(id));
gt.originals.forEach((v,i)=>{const r=rooms[i];if(v.title)r[1]=v.title;if(v.type)r[0]=v.type;if(v.photo)r[3]=v.photo;if(v.points.length)r[2]=v.points});rooms.push(...gt.scenes);for(const r of rooms)r[2]=r[2].filter(([key])=>item(key));
