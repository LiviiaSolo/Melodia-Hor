// data.js — OBSAH STRÁNKY (náhrada databázy)

const ROOMS = [
  {
    id: "room-standard", slug: "standard", sort_order: 1, is_active: true,
    name_sk: "Štandard izba", name_en: "Standard Room",
    description_sk: "Útulná izba s výhľadom na les, manželskou posteľou a drevenými detailmi.",
    description_en: "A cosy room with forest views, a double bed and warm wooden details.",
    capacity: 2, size_m2: 24, price_per_night: 89, units: 6, image_key: "room-standard",
    amenities_sk: ["Raňajky v cene", "Wi-Fi zadarmo", "Vlastná kúpeľňa", "Smart TV"],
    amenities_en: ["Breakfast included", "Free Wi-Fi", "Private bathroom", "Smart TV"],
  },
  {
    id: "room-superior", slug: "superior", sort_order: 2, is_active: true,
    name_sk: "Superior izba", name_en: "Superior Room",
    description_sk: "Priestrannejšia izba s balkónom a sedacou časťou pre dlhší relax.",
    description_en: "A more spacious room with a balcony and a seating area for longer stays.",
    capacity: 3, size_m2: 32, price_per_night: 119, units: 5, image_key: "room-superior",
    amenities_sk: ["Raňajky v cene", "Balkón s výhľadom", "Wi-Fi zadarmo", "Minibar", "Župany a papuče"],
    amenities_en: ["Breakfast included", "Balcony with a view", "Free Wi-Fi", "Minibar", "Bathrobes & slippers"],
  },
  {
    id: "room-deluxe", slug: "deluxe", sort_order: 3, is_active: true,
    name_sk: "Deluxe izba", name_en: "Deluxe Room",
    description_sk: "Naša najelegantnejšia izba s panoramatickým výhľadom a vstupom do wellness.",
    description_en: "Our most elegant room with a panoramic view and spa access included.",
    capacity: 2, size_m2: 40, price_per_night: 159, units: 3, image_key: "room-deluxe",
    amenities_sk: ["Raňajky v cene", "Vstup do wellness", "Panoramatický výhľad", "Kávovar Nespresso", "Župany a papuče"],
    amenities_en: ["Breakfast included", "Spa access", "Panoramic view", "Nespresso machine", "Bathrobes & slippers"],
  },
  {
    id: "room-family", slug: "family", sort_order: 4, is_active: true,
    name_sk: "Rodinná izba", name_en: "Family Room",
    description_sk: "Dve oddelené spálne a veľký obytný priestor — ideálne pre rodiny s deťmi.",
    description_en: "Two separate bedrooms and a large living area — ideal for families with children.",
    capacity: 5, size_m2: 52, price_per_night: 189, units: 2, image_key: "room-family",
    amenities_sk: ["Raňajky v cene", "Dve spálne", "Detská postieľka na požiadanie", "Wi-Fi zadarmo", "Smart TV"],
    amenities_en: ["Breakfast included", "Two bedrooms", "Baby cot on request", "Free Wi-Fi", "Smart TV"],
  },
];

const PACKAGES = [
  {
    id: "pkg-romantic", slug: "romantic", sort_order: 1, is_active: true, nights: 2,
    name_sk: "Romantický víkend", name_en: "Romantic Weekend",
    description_sk: "2 noci v Deluxe izbe, večera pri sviečkach a fľaša vína na izbu.",
    description_en: "2 nights in a Deluxe room, a candlelit dinner and a bottle of wine in your room.",
    price_from: 389, image_key: "hotel-dusk",
  },
  {
    id: "pkg-wellness", slug: "wellness", sort_order: 2, is_active: true, nights: 2,
    name_sk: "Wellness oddych", name_en: "Wellness Retreat",
    description_sk: "2 noci v Superior izbe, neobmedzený vstup do SPA a jedna masáž na osobu.",
    description_en: "2 nights in a Superior room, unlimited spa access and one massage per person.",
    price_from: 329, image_key: "spa-pool",
  },
  {
    id: "pkg-family", slug: "family", sort_order: 3, is_active: true, nights: 3,
    name_sk: "Rodinná dovolenka", name_en: "Family Holiday",
    description_sk: "3 noci v rodinnej izbe, detské menu a výlet do okolia s prievodcom.",
    description_en: "3 nights in a family room, a children's menu and a guided trip in the area.",
    price_from: 549, image_key: "hiking",
  },
  {
    id: "pkg-ski", slug: "ski", sort_order: 4, is_active: true, nights: 2,
    name_sk: "Lyžiarsky víkend", name_en: "Ski Weekend",
    description_sk: "2 noci v Štandard izbe, skibus k svahu a večerná sauna po lyžovačke.",
    description_en: "2 nights in a Standard room, a ski shuttle to the slopes and an evening sauna.",
    price_from: 249, image_key: "mountains",
  },
];

/* category: starters | soups | mains | pasta | desserts | drinks
   tags: vegetarian | vegan | gluten_free */
const MENU_ITEMS = [
  { id: 1, category: "starters", sort_order: 1, is_available: true, is_hit: false, price: 8.9, portion: "120 g",
    name_sk: "Tatárske hovädzie", name_en: "Beef tartare",
    description_sk: "Pečeňová hovädzia sviečkovica, vaječný žĺtok, kapary a hrianky.",
    description_en: "Hand-cut beef tenderloin, egg yolk, capers and toast.", tags: [] },
  { id: 2, category: "starters", sort_order: 2, is_available: true, is_hit: false, price: 7.5, portion: "150 g",
    name_sk: "Bryndzové pirohy", name_en: "Bryndza pierogi",
    description_sk: "Domáce pirohy s ovčím syrom, opekaná slanina a cibuľka.",
    description_en: "Homemade pierogi with sheep cheese, crispy bacon and spring onion.", tags: [] },
  { id: 3, category: "starters", sort_order: 3, is_available: true, is_hit: false, price: 6.9, portion: "180 g",
    name_sk: "Kozí syr s medom", name_en: "Goat cheese with honey",
    description_sk: "Pečený kozí syr, lesný med, orechy a mix šalátov.",
    description_en: "Baked goat cheese, forest honey, walnuts and mixed leaves.", tags: ["vegetarian", "gluten_free"] },
  { id: 4, category: "soups", sort_order: 1, is_available: true, is_hit: true, price: 5.9, portion: "0,35 l",
    name_sk: "Kapustnica", name_en: "Sauerkraut soup",
    description_sk: "Tradičná kapustnica s údeným mäsom a klobásou, podávaná s chlebom.",
    description_en: "Traditional sauerkraut soup with smoked meat and sausage, served with bread.", tags: [] },
  { id: 5, category: "soups", sort_order: 2, is_available: true, is_hit: false, price: 4.9, portion: "0,35 l",
    name_sk: "Hríbová polievka", name_en: "Wild mushroom soup",
    description_sk: "Krémová polievka zo sušených lesných húb so smotanou.",
    description_en: "Creamy soup of dried forest mushrooms with cream.", tags: ["vegetarian"] },
  { id: 6, category: "mains", sort_order: 1, is_available: true, is_hit: true, price: 22.9, portion: "220 g",
    name_sk: "Jelenie medailónky", name_en: "Venison medallions",
    description_sk: "Medailónky z jeleňa, brusnicová omáčka, zemiakové knedličky a červená kapusta.",
    description_en: "Venison medallions, cranberry sauce, potato dumplings and red cabbage.", tags: [] },
  { id: 7, category: "mains", sort_order: 2, is_available: true, is_hit: false, price: 16.5, portion: "200 g",
    name_sk: "Pstruh na masle", name_en: "Butter-fried trout",
    description_sk: "Pstruh z miestneho chovu, petržlenové zemiaky a citrón.",
    description_en: "Locally farmed trout, parsley potatoes and lemon.", tags: ["gluten_free"] },
  { id: 8, category: "mains", sort_order: 3, is_available: true, is_hit: false, price: 13.9, portion: "350 g",
    name_sk: "Bryndzové halušky", name_en: "Bryndza halušky",
    description_sk: "Národné jedlo — zemiakové halušky s ovčou bryndzou a slaninou.",
    description_en: "The national dish — potato dumplings with sheep cheese and bacon.", tags: [] },
  { id: 9, category: "mains", sort_order: 4, is_available: true, is_hit: false, price: 14.5, portion: "300 g",
    name_sk: "Zeleninové rizoto", name_en: "Vegetable risotto",
    description_sk: "Rizoto so sezónnou zeleninou, parmezánom a čerstvými bylinkami.",
    description_en: "Risotto with seasonal vegetables, parmesan and fresh herbs.", tags: ["vegetarian", "gluten_free"] },
  { id: 10, category: "pasta", sort_order: 1, is_available: true, is_hit: false, price: 11.9, portion: "320 g",
    name_sk: "Špagety Carbonara", name_en: "Spaghetti Carbonara",
    description_sk: "Špagety, pancetta, vajce a pecorino.",
    description_en: "Spaghetti, pancetta, egg and pecorino.", tags: [] },
  { id: 11, category: "pasta", sort_order: 2, is_available: true, is_hit: false, price: 10.9, portion: "30 cm",
    name_sk: "Pizza Margherita", name_en: "Pizza Margherita",
    description_sk: "Paradajková omáčka, mozzarella a čerstvá bazalka.",
    description_en: "Tomato sauce, mozzarella and fresh basil.", tags: ["vegetarian"] },
  { id: 12, category: "desserts", sort_order: 1, is_available: true, is_hit: true, price: 5.9, portion: "180 g",
    name_sk: "Parené buchty s makom", name_en: "Steamed buns with poppy seed",
    description_sk: "Domáce parené buchty, mak, maslo a vanilková omáčka.",
    description_en: "Homemade steamed buns, poppy seed, butter and vanilla sauce.", tags: ["vegetarian"] },
  { id: 13, category: "desserts", sort_order: 2, is_available: true, is_hit: false, price: 6.5, portion: "150 g",
    name_sk: "Čokoládový fondán", name_en: "Chocolate fondant",
    description_sk: "Teplý čokoládový fondán so zmrzlinou a lesným ovocím.",
    description_en: "Warm chocolate fondant with ice cream and forest fruit.", tags: ["vegetarian"] },
  { id: 14, category: "drinks", sort_order: 1, is_available: true, is_hit: false, price: 3.2, portion: "0,2 l",
    name_sk: "Espresso / Cappuccino", name_en: "Espresso / Cappuccino",
    description_sk: "Čerstvo pražená káva z lokálnej pražiarne.",
    description_en: "Freshly roasted coffee from a local roastery.", tags: ["vegetarian", "vegan"] },
  { id: 15, category: "drinks", sort_order: 2, is_available: true, is_hit: false, price: 4.5, portion: "0,3 l",
    name_sk: "Domáca limonáda", name_en: "Homemade lemonade",
    description_sk: "Citrón, bazalka a lesný med, podávané s ľadom.",
    description_en: "Lemon, basil and forest honey, served over ice.", tags: ["vegetarian", "vegan", "gluten_free"] },
  { id: 16, category: "drinks", sort_order: 3, is_available: true, is_hit: false, price: 4.9, portion: "0,2 l",
    name_sk: "Víno z Tokaja", name_en: "Tokaj wine",
    description_sk: "Pohár bieleho vína z tokajskej oblasti.",
    description_en: "A glass of white wine from the Tokaj region.", tags: ["vegetarian", "vegan"] },
];

const REVIEWS = [
  { id: 1, author_name: "Marta K.", rating: 5, is_published: true, created_at: "2026-11-18T10:00:00Z",
    body: "Neskutočný pokoj, čistota a milý personál. Wellness s výhľadom na les je zážitok." },
  { id: 2, author_name: "Peter & Jana", rating: 5, is_published: true, created_at: "2026-11-02T10:00:00Z",
    body: "Romantický víkend prekonal očakávania. Večera pri sviečkach bola vynikajúca." },
  { id: 3, author_name: "Tomáš R.", rating: 4, is_published: true, created_at: "2026-10-21T10:00:00Z",
    body: "Skvelá poloha, výborné raňajky a jelenie medailónky v reštaurácii. Prídeme znova." },
  { id: 4, author_name: "Lucia H.", rating: 5, is_published: true, created_at: "2026-10-05T10:00:00Z",
    body: "S deťmi sme sa cítili ako doma. Rodinná izba je priestranná a personál veľmi ústretový." },
  { id: 5, author_name: "Martin S.", rating: 5, is_published: true, created_at: "2026-09-14T10:00:00Z",
    body: "Ideálne miesto na oddych po turistike. Sauna po celom dni v horách bola dokonalá." },
  { id: 6, author_name: "Eva B.", rating: 4, is_published: true, created_at: "2026-08-30T10:00:00Z",
    body: "Čisté, pokojné a s krásnym výhľadom. Odporúčam rezervovať s predstihom." },
];


/* ---------- Ukladanie z formulárov (demo, bez servera) ----------
   Odoslané rezervácie, správy a recenzie sa uložia iba do prehliadača
   (localStorage). Nikam sa neodosielajú. Pri ostrej verzii stačí
   funkciu saveLocal() nahradiť odoslaním na e-mail / službu formulárov. */
const DEMO_STORE_PREFIX = "melodia-hor-demo:";

function readLocal(name) {
  try {
    return JSON.parse(localStorage.getItem(DEMO_STORE_PREFIX + name)) || [];
  } catch (e) {
    return [];
  }
}

function saveLocal(name, row) {
  try {
    const rows = readLocal(name);
    rows.push({ ...row, created_at: new Date().toISOString() });
    localStorage.setItem(DEMO_STORE_PREFIX + name, JSON.stringify(rows));
  } catch (e) {
    /* úložisko nemusí byť dostupné (súkromný režim) — pre demo to nevadí */
  }
}
