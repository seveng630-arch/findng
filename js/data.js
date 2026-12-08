/* ==========================================================================
   PLANTRESTAURANT — Data Layer
   Sanur, Bali. Every string in this file is editorial English.
   ========================================================================== */

const SITE = {
  name: 'PLANTRESTAURANT',
  sublabel: 'PROTOTYPE',
  city: 'Sanur, Bali',
  address: 'Jl. Danau Tamblingan No. 128',
  addressLine2: 'Coastal Forest Sanctuary, Sanur',
  addressLine3: 'Denpasar Selatan, Bali 80228',
  hours: 'Open daily · 17:00 – 23:00 WITA',
  phone: '+62 812 3900 4477',
  whatsapp: '6281239004477',
  email: 'concierge@plantrestaurant.com',
  coordinates: '8°41′24.6″ S · 115°15′47.3″ E',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Jl.+Danau+Tamblingan+No.+128,+Sanur,+Denpasar+Selatan,+Bali+80228',
  pairing: [
    { id: 'none', label: 'No pairing', note: 'À la carte service', idr: 0, usd: 0 },
    { id: 'botanical', label: 'Botanical pairing', note: 'Four non-alcoholic infusions', idr: 385000, usd: 25 },
    { id: 'sommelier', label: 'Sommelier pairing', note: 'Five cellar pours, guided', idr: 650000, usd: 42 }
  ]
};

const SERVICE_RATE = 0.1;

/* ---------------------------------------------------------------- Assets --
   Filenames are used exactly as they sit on disk: the folder prefix is
   concatenated into the file name with no separator.
   -------------------------------------------------------------------------- */

const ASSETS = {
  hero: 'assets/hero/assetsherohero-sanur-forest.jpg',
  brochure: 'assets/brochure/plantrestaurant-menu-book.jpg',
  chef: 'assets/experience/assetsexperiencehead-chef.jpg',
  privateDining: 'assets/experience/assetsexperienceprivate-dining.jpg',
  triptych: [
    'assets/sanctuary/assetssanctuarytriptych-banyan.jpg',
    'assets/sanctuary/assetssanctuarytriptych-chef.jpg',
    'assets/sanctuary/assetssanctuarytriptych-lotus.jpg'
  ],
  tables: {
    banyan: 'assets/sanctuary/assetssanctuarytable-banyan.jpg',
    lotus: 'assets/sanctuary/assetssanctuarytable-lotus.jpg',
    pavilion: 'assets/sanctuary/assetssanctuarytable-pavilion.jpg',
    terrace: 'assets/sanctuary/assetssanctuarytable-terrace.jpg'
  }
};

/* ------------------------------------------------------------- Categories */

const CATEGORIES = [
  { id: 'appetizers', index: '01', label: 'Appetizers', note: 'Small plates to open the evening' },
  { id: 'seafood', index: '02', label: 'Coastal Seafood', note: 'Landed at Sanur before dawn' },
  { id: 'earth', index: '03', label: 'Earth and Flame', note: 'Cooked over coconut charcoal' },
  { id: 'desserts', index: '04', label: 'Desserts', note: 'Cacao, mango, pandan' },
  { id: 'drinks', index: '05', label: 'Artisanal Drinks', note: 'Poured without pretence' },
  { id: 'botanical', index: '06', label: 'Botanical Tasting', note: 'The garden, held to the fire' }
];

/* ------------------------------------------------------------------ Menu --
   Twenty-one plates. Prices are held in both currencies; tags drive the
   dietary filters above the list.
   -------------------------------------------------------------------------- */

const MENU = [
  {
    id: 1, category: 'appetizers', title: 'Charcoal-Kissed Jimbaran Prawns',
    desc: 'Tiger prawns over coconut charcoal, lime leaf butter, sea salt flake.',
    kcal: 310, macros: { protein: 34, carbs: 9, fat: 15 },
    allergens: ['Shellfish', 'Dairy'], tags: ['SIGNATURE', 'GLUTEN-FREE'], micro: 'Wood-Fired',
    idr: 185000, usd: 12, img: 'assets/menu/assetsmenuappetizer-1.jpg'
  },
  {
    id: 2, category: 'appetizers', title: 'Sanur Heritage Spice Satay',
    desc: 'Hand-minced beef satay, torch ginger, palm sugar glaze, peanut praline.',
    kcal: 420, macros: { protein: 28, carbs: 24, fat: 24 },
    allergens: ['Peanuts', 'Soy'], tags: ['SIGNATURE'], micro: 'Village Recipe',
    idr: 165000, usd: 11, img: 'assets/menu/assetsmenuappetizer-2.jpg'
  },
  {
    id: 3, category: 'appetizers', title: 'Smoked Forest Mushroom & Dashi Broth',
    desc: 'Bedugul mushrooms, kombu dashi, charred spring onion oil.',
    kcal: 195, macros: { protein: 9, carbs: 14, fat: 10 },
    allergens: ['Soy'], tags: ['PLANT-BASED', 'GLUTEN-FREE'], micro: 'Smoked',
    idr: 145000, usd: 10, img: 'assets/menu/assetsmenuappetizer-3.jpg'
  },
  {
    id: 4, category: 'appetizers', title: 'Aged Wagyu & Kintamani Truffle Carpaccio',
    desc: 'Twenty-one-day wagyu, volcanic truffle, cured egg yolk, rice crisps.',
    kcal: 360, macros: { protein: 26, carbs: 4, fat: 27 },
    allergens: ['Dairy', 'Egg'], tags: ['SIGNATURE', 'GLUTEN-FREE'], micro: 'Raw',
    idr: 245000, usd: 16, img: 'assets/menu/assetsmenuappetizer-4.jpg'
  },
  {
    id: 5, category: 'seafood', title: 'Wood-Fired Lombok Lobster Tail',
    desc: 'Lobster brushed with lemongrass ghee, burnt lime, sea purslane.',
    kcal: 480, macros: { protein: 42, carbs: 12, fat: 28 },
    allergens: ['Shellfish', 'Dairy'], tags: ['SIGNATURE', 'GLUTEN-FREE'], micro: 'Wood-Fired',
    idr: 460000, usd: 30, img: 'assets/menu/assetsmenuseafood-1.jpg'
  },
  {
    id: 6, category: 'seafood', title: 'Pan-Seared Barramundi & Turmeric Emulsion',
    desc: 'Line-caught barramundi, turmeric beurre blanc, pickled torch ginger.',
    kcal: 510, macros: { protein: 38, carbs: 18, fat: 31 },
    allergens: ['Fish', 'Dairy'], tags: ['GLUTEN-FREE'], micro: 'Line-Caught',
    idr: 295000, usd: 19, img: 'assets/menu/assetsmenuseafood-2.jpg'
  },
  {
    id: 7, category: 'seafood', title: 'Seared Scallops & Coral Tuile',
    desc: 'Diver scallops, saffron coral tuile, cauliflower cream, caviar.',
    kcal: 390, macros: { protein: 30, carbs: 16, fat: 21 },
    allergens: ['Shellfish', 'Fish', 'Dairy'], tags: ['SIGNATURE', 'GLUTEN-FREE'], micro: 'Seared',
    idr: 275000, usd: 18, img: 'assets/menu/assetsmenuseafood-3.jpg'
  },
  {
    id: 8, category: 'earth', title: '28-Day Dry-Aged Tenderloin & Saffron Jus',
    desc: 'Grass-fed tenderloin, saffron bone jus, smoked garlic, marrow crumb.',
    kcal: 680, macros: { protein: 52, carbs: 14, fat: 46 },
    allergens: ['Dairy'], tags: ['SIGNATURE', 'GLUTEN-FREE'], micro: 'Dry-Aged',
    idr: 520000, usd: 34, img: 'assets/menu/assetsmenumeat-1.jpg'
  },
  {
    id: 9, category: 'earth', title: 'Crispy Heritage Duck Confit',
    desc: 'Forty-hour duck leg, tamarind lacquer, banana blossom, crackling.',
    kcal: 740, macros: { protein: 44, carbs: 22, fat: 54 },
    allergens: ['Soy'], tags: ['GLUTEN-FREE'], micro: 'Forty Hours',
    idr: 315000, usd: 21, img: 'assets/menu/assetsmenumeat-2.jpg'
  },
  {
    id: 10, category: 'earth', title: 'Herb-Crusted Rack of Lamb',
    desc: 'Herb-crusted lamb rack, black garlic purée, charred baby leek.',
    kcal: 650, macros: { protein: 48, carbs: 16, fat: 44 },
    allergens: ['Dairy'], tags: ['GLUTEN-FREE'], micro: 'Ember-Roasted',
    idr: 440000, usd: 29, img: 'assets/menu/assetsmenumeat-3.jpg'
  },
  {
    id: 11, category: 'earth', title: 'Stuffed Free-Range Poultry Roulade',
    desc: 'Free-range chicken, lemongrass farce, young coconut, ginger jus.',
    kcal: 540, macros: { protein: 46, carbs: 20, fat: 30 },
    allergens: ['Dairy'], tags: ['GLUTEN-FREE'], micro: 'Rolled',
    idr: 265000, usd: 17, img: 'assets/menu/assetsmenumeat-4.jpg'
  },
  {
    id: 12, category: 'desserts', title: 'Tabanan 72% Dark Chocolate Sphere',
    desc: 'Single-origin cacao shell, palm sugar caramel, sea salt, hot ganache.',
    kcal: 490, macros: { protein: 8, carbs: 52, fat: 29 },
    allergens: ['Dairy', 'Egg', 'Gluten'], tags: ['SIGNATURE'], micro: 'Single Origin',
    idr: 155000, usd: 10, img: 'assets/menu/assetsmenudessert-1.jpg'
  },
  {
    id: 13, category: 'desserts', title: 'Caramelized Honey Mango Rose Tartlet',
    desc: 'Honey mango, rose cream, almond frangipane, lime zest.',
    kcal: 380, macros: { protein: 5, carbs: 48, fat: 19 },
    allergens: ['Gluten', 'Dairy', 'Nuts', 'Egg'], tags: [], micro: 'Honey Mango',
    idr: 140000, usd: 9, img: 'assets/menu/assetsmenudessert-2.jpg'
  },
  {
    id: 14, category: 'desserts', title: 'Pandan & Young Coconut Gelato',
    desc: 'Pandan leaf, young coconut, toasted rice, coconut tuile.',
    kcal: 320, macros: { protein: 4, carbs: 38, fat: 17 },
    allergens: ['Nuts'], tags: ['PLANT-BASED'], micro: 'Churned Daily',
    idr: 125000, usd: 8, img: 'assets/menu/assetsmenudessert-3.jpg'
  },
  {
    id: 15, category: 'drinks', title: 'Rosella & Blood Orange Coupe',
    desc: 'Hibiscus rosella, blood orange, sparkling water, orange blossom.',
    kcal: 115, macros: { protein: 0, carbs: 14, fat: 0 },
    allergens: [], tags: ['PLANT-BASED', 'GLUTEN-FREE'], micro: 'Bright',
    idr: 110000, usd: 7, img: 'assets/menu/assetsmenudrink-1.jpg'
  },
  {
    id: 16, category: 'drinks', title: 'Kecombrang & Pomelo Highball',
    desc: 'Torch ginger flower, pomelo, ginger beer, kaffir lime.',
    kcal: 95, macros: { protein: 0, carbs: 11, fat: 0 },
    allergens: [], tags: ['PLANT-BASED', 'GLUTEN-FREE'], micro: 'Effervescent',
    idr: 105000, usd: 7, img: 'assets/menu/assetsmenudrink-2.jpg'
  },
  {
    id: 17, category: 'drinks', title: 'Cellar Reserve & Botanical Infusion Pour',
    desc: 'Cellar reserve spirit, forest botanicals, citrus oil, still water.',
    kcal: 125, macros: { protein: 0, carbs: 9, fat: 0 },
    allergens: [], tags: ['GLUTEN-FREE'], micro: 'Cellar',
    idr: 160000, usd: 11, img: 'assets/menu/assetsmenudrink-3.jpg'
  },
  {
    id: 18, category: 'drinks', title: 'Smoked Cinnamon & Palm Sugar Old Fashioned',
    desc: 'Smoked cinnamon, palm sugar, aged bitters, orange coin.',
    kcal: 165, macros: { protein: 0, carbs: 12, fat: 0 },
    allergens: [], tags: ['GLUTEN-FREE'], micro: 'Smoked',
    idr: 175000, usd: 12, img: 'assets/menu/assetsmenudrink-4.jpg'
  },
  {
    id: 19, category: 'botanical', title: 'Ember-Roasted Celeriac & Black Garlic',
    desc: 'Whole celeriac roasted in embers, black garlic cream, hazelnut.',
    kcal: 280, macros: { protein: 7, carbs: 33, fat: 13 },
    allergens: ['Nuts'], tags: ['PLANT-BASED', 'GLUTEN-FREE'], micro: 'Ember-Roasted',
    idr: 195000, usd: 13, img: 'assets/menu/assetsmenuvegan-1.jpg'
  },
  {
    id: 20, category: 'botanical', title: 'Charred Heirloom Leek & Sorrel Velouté',
    desc: 'Charred heirloom leek, sorrel velouté, potato ash, chive oil.',
    kcal: 240, macros: { protein: 6, carbs: 26, fat: 13 },
    allergens: ['Dairy'], tags: ['PLANT-BASED', 'GLUTEN-FREE'], micro: 'Charred',
    idr: 175000, usd: 12, img: 'assets/menu/assetsmenuseafood-4.jpg'
  },
  {
    id: 21, category: 'botanical', title: 'Wild Fern & Smoked Tempeh Mille-Feuille',
    desc: 'Wild fern, smoked tempeh, cassava crisp, coconut cream.',
    kcal: 350, macros: { protein: 18, carbs: 30, fat: 18 },
    allergens: ['Soy'], tags: ['PLANT-BASED', 'GLUTEN-FREE'], micro: 'Smoked',
    idr: 210000, usd: 14, img: 'assets/menu/assetsmenuvegan-2.jpg'
  }
];

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'SIGNATURE', label: 'Signature' },
  { id: 'PLANT-BASED', label: 'Plant-Based' },
  { id: 'GLUTEN-FREE', label: 'Gluten-Free' },
  { id: 'light', label: 'Under 450 kcal' }
];

/* ----------------------------------------------------- Sanctuary Zones -- */

const ZONES = [
  {
    id: 'banyan', name: 'Banyan Roots Canopy',
    img: 'assets/sanctuary/assetssanctuarytable-banyan.jpg',
    capacity: '2 – 6 guests', seats: 6, remaining: 4,
    atmosphere: 'Beneath a ninety-year banyan whose aerial roots fall into the table light. The quiet of the sanctuary gathered above you.',
    detail: 'Low candlelight · Deep canopy · Closest to the kitchen pass'
  },
  {
    id: 'lotus', name: 'Lotus Pond Edge',
    img: 'assets/sanctuary/assetssanctuarytable-lotus.jpg',
    capacity: '2 – 4 guests', seats: 4, remaining: 3,
    atmosphere: 'Set at the water line, where the pond holds the last of the evening sky and the lilies close as the first course arrives.',
    detail: 'Water edge · Most intimate · Twilight reflections'
  },
  {
    id: 'pavilion', name: 'Open Teak Pavilion',
    img: 'assets/sanctuary/assetssanctuarytable-pavilion.jpg',
    capacity: '4 – 10 guests', seats: 10, remaining: 2,
    atmosphere: 'An open teak pavilion with hand-carved beams, made for long tables, longer conversations, and a fire that stays lit until the last pour.',
    detail: 'Long table · Open air · Wood fire'
  },
  {
    id: 'terrace', name: 'Jungle Garden Terrace',
    img: 'assets/sanctuary/assetssanctuarytable-terrace.jpg',
    capacity: '2 – 8 guests', seats: 8, remaining: 5,
    atmosphere: 'The garden terrace steps down toward the coastal treeline, so that the whole evening sits half a metre above the fern floor.',
    detail: 'Garden tier · Breeze from the coast · Fern-level seating'
  }
];

const SEATINGS = [
  { id: 'sunset', time: '17:30', label: 'Sunset', remaining: 6 },
  { id: 'dusk', time: '19:00', label: 'Dusk', remaining: 4 },
  { id: 'nocturne', time: '20:30', label: 'Nocturne', remaining: 3 }
];

/* ---------------------------------------------------------------- Guests */

const DIETARY_TAGS = [
  'No Allergies', 'Nut-Free', 'Gluten-Free', 'Vegetarian', 'Celebration', 'Anniversary'
];

const REVIEWS = [
  {
    name: 'Eleanor Whitcombe', origin: 'London, United Kingdom', date: 'Visited 14 November',
    text: 'We were seated under the banyan and lost all sense of the hour. The duck confit arrived under a lacquer so dark it looked like glass. Nothing about the room asks for your attention, and that is precisely why it holds it.'
  },
  {
    name: 'Matthias Reinhardt', origin: 'Zürich, Switzerland', date: 'Visited 2 November',
    text: 'A kitchen with real discipline. The tasting sequence reads like a book — each plate a paragraph, each pour a footnote. The sommelier knew every grower by name.'
  },
  {
    name: 'Aiko Tanabe', origin: 'Kyoto, Japan', date: 'Visited 26 October',
    text: 'The lotus pond table at 19:00 is the quietest place I have eaten in Bali. Restraint, in the food and in the service, is very difficult and here it looks effortless.'
  },
  {
    name: 'Camille Ferrand', origin: 'Paris, France', date: 'Visited 9 October',
    text: 'One expects theatre from a garden restaurant in Sanur. What arrives instead is exactness: the scallops at the precise temperature, the sorrel velouté sharp enough to wake you.'
  }
];

const POLICIES = [
  {
    title: 'Dress Code',
    body: 'Resort elegant or smart casual. We ask only that you leave the beach footwear at the door; a light linen layer is welcome in the garden after dark.',
    meta: 'No beachwear at the table'
  },
  {
    title: 'Reservation & Cancellation',
    body: 'Complimentary changes up to 24 hours before seating. Parties above eight guests are held with a card and confirmed by our concierge line.',
    meta: '24 hours notice'
  },
  {
    title: 'Arrival & Valet',
    body: 'Complimentary private valet at the sanctuary entrance on Jl. Danau Tamblingan. Kindly arrive fifteen minutes before your seating to be walked to the table.',
    meta: 'Valet from 17:00'
  }
];

const PROVENANCE = [
  { origin: 'Sanur Coastal Waters', produce: 'Barramundi, diver scallops, sea purslane', distance: '1.2 km' },
  { origin: 'Kintamani Volcanic Highlands', produce: 'Black garlic, heirloom leek, wild fern', distance: '62 km' },
  { origin: 'Tabanan Organic Cacao', produce: '72% single-origin chocolate, palm sugar', distance: '34 km' }
];
