// Comprehensive German & English color lexicon, natural-language color intent
// parser, and WCAG-AA-guarded custom palette generator for the Living Surface.
// Pure ES module with zero DOM dependencies.

function entry(hex, label, ambiguous = false) {
  return Object.freeze(ambiguous ? { hex, label, ambiguous: true } : { hex, label });
}

// 220+ German & English color names (with umlaut + ASCII variants).
// Deliberately excludes bare "ton" (audio collision) and "iris" (eye anatomy collision).
export const COLOR_LEXICON = Object.freeze({
  // ── Blau / Blue / Cyan / Teal ─────────────────────────────────────────────
  blau: entry('#2563EB', 'Blau'),
  blue: entry('#2563EB', 'Blau'),
  hellblau: entry('#60A5FA', 'Hellblau'),
  lightblue: entry('#60A5FA', 'Hellblau'),
  dunkelblau: entry('#1E3A8A', 'Dunkelblau'),
  darkblue: entry('#1E3A8A', 'Dunkelblau'),
  tiefblau: entry('#172554', 'Tiefblau'),
  deepblue: entry('#172554', 'Tiefblau'),
  'königsblau': entry('#1D4ED8', 'Königsblau'),
  koenigsblau: entry('#1D4ED8', 'Königsblau'),
  royalblue: entry('#1D4ED8', 'Königsblau'),
  himmelblau: entry('#38BDF8', 'Himmelblau'),
  skyblue: entry('#38BDF8', 'Himmelblau'),
  eisblau: entry('#7DD3FC', 'Eisblau'),
  iceblue: entry('#7DD3FC', 'Eisblau'),
  babyblau: entry('#93C5FD', 'Babyblau'),
  babyblue: entry('#93C5FD', 'Babyblau'),
  marineblau: entry('#1E3A5F', 'Marineblau'),
  marine: entry('#1E3A5F', 'Marineblau', true),
  navy: entry('#172554', 'Navy'),
  navyblau: entry('#172554', 'Navyblau'),
  mitternachtsblau: entry('#0F172A', 'Mitternachtsblau'),
  midnightblue: entry('#0F172A', 'Mitternachtsblau'),
  nachtblau: entry('#0F172A', 'Nachtblau'),
  'preußischblau': entry('#1B365D', 'Preußischblau'),
  preussischblau: entry('#1B365D', 'Preußischblau'),
  ultramarin: entry('#1E40AF', 'Ultramarin'),
  ultramarine: entry('#1E40AF', 'Ultramarin'),
  kobaltblau: entry('#0047AB', 'Kobaltblau'),
  kobalt: entry('#0047AB', 'Kobalt'),
  cobalt: entry('#0047AB', 'Kobalt'),
  azur: entry('#0284C7', 'Azur'),
  azurblau: entry('#0284C7', 'Azurblau'),
  azure: entry('#0284C7', 'Azur'),
  kornblumenblau: entry('#3B82F6', 'Kornblumenblau'),
  cornflowerblue: entry('#6495ED', 'Kornblumenblau'),
  stahlblau: entry('#4682B4', 'Stahlblau'),
  steelblue: entry('#4682B4', 'Stahlblau'),
  taubenblau: entry('#64748B', 'Taubenblau'),
  rauchblau: entry('#5B7083', 'Rauchblau'),
  petrol: entry('#0E7490', 'Petrol'),
  petrolblau: entry('#0E7490', 'Petrolblau'),
  cyan: entry('#06B6D4', 'Cyan'),
  zyan: entry('#06B6D4', 'Zyan'),
  aqua: entry('#22D3EE', 'Aqua'),
  aquamarin: entry('#5EEAD4', 'Aquamarin'),
  aquamarine: entry('#5EEAD4', 'Aquamarin'),
  'türkis': entry('#14B8A6', 'Türkis'),
  tuerkis: entry('#14B8A6', 'Türkis'),
  turquoise: entry('#14B8A6', 'Türkis'),
  teal: entry('#0F766E', 'Teal'),
  indigo: entry('#4338CA', 'Indigo'),
  denim: entry('#2B547E', 'Denim', true),
  jeansblau: entry('#2B547E', 'Jeansblau'),
  saphir: entry('#0F52BA', 'Saphir', true),
  saphirblau: entry('#0F52BA', 'Saphirblau'),
  sapphire: entry('#0F52BA', 'Saphir', true),
  gletscherblau: entry('#7EC8E3', 'Gletscherblau'),
  meerblau: entry('#0369A1', 'Meerblau'),
  ozeanblau: entry('#0284C7', 'Ozeanblau'),
  wasserblau: entry('#38BDF8', 'Wasserblau'),
  enzianblau: entry('#1D4ED8', 'Enzianblau'),
  blaugrau: entry('#64748B', 'Blaugrau'),
  schieferblau: entry('#475569', 'Schieferblau'),
  slateblue: entry('#475569', 'Schieferblau'),
  periwinkle: entry('#818CF8', 'Immergrünblau'),
  dodgerblue: entry('#1E90FF', 'Dodgerblau'),

  // ── Rot / Rosa / Pink ─────────────────────────────────────────────────────
  rot: entry('#DC2626', 'Rot'),
  red: entry('#DC2626', 'Rot'),
  hellrot: entry('#F87171', 'Hellrot'),
  dunkelrot: entry('#991B1B', 'Dunkelrot'),
  darkred: entry('#991B1B', 'Dunkelrot'),
  tiefrot: entry('#7F1D1D', 'Tiefrot'),
  blutrot: entry('#881337', 'Blutrot'),
  feuerrot: entry('#EF4444', 'Feuerrot'),
  knallrot: entry('#E11D48', 'Knallrot'),
  signalrot: entry('#DC2626', 'Signalrot'),
  kirschrot: entry('#BE123C', 'Kirschrot'),
  cherry: entry('#BE123C', 'Kirschrot', true),
  erdbeerrot: entry('#E11D48', 'Erdbeerrot'),
  himbeerrot: entry('#BE185D', 'Himbeerrot'),
  himbeere: entry('#BE185D', 'Himbeere', true),
  raspberry: entry('#BE185D', 'Himbeere', true),
  karmin: entry('#9F1239', 'Karmin'),
  karminrot: entry('#9F1239', 'Karminrot'),
  carmine: entry('#9F1239', 'Karmin'),
  karmesin: entry('#B91C1C', 'Karmesin'),
  karmesinrot: entry('#B91C1C', 'Karmesinrot'),
  crimson: entry('#DC143C', 'Crimson'),
  scharlach: entry('#E02424', 'Scharlach'),
  scharlachrot: entry('#E02424', 'Scharlachrot'),
  scarlet: entry('#E02424', 'Scharlach'),
  rubin: entry('#9B111E', 'Rubin', true),
  rubinrot: entry('#9B111E', 'Rubinrot'),
  ruby: entry('#9B111E', 'Rubin', true),
  weinrot: entry('#722F37', 'Weinrot'),
  bordeaux: entry('#6B1D2F', 'Bordeaux'),
  burgund: entry('#722F37', 'Burgund'),
  burgundy: entry('#722F37', 'Burgund'),
  maroon: entry('#6B1D2F', 'Maroon'),
  kastanienrot: entry('#8B261D', 'Kastanienrot'),
  ziegelrot: entry('#B4442E', 'Ziegelrot'),
  terrakotta: entry('#C85A32', 'Terrakotta'),
  terracotta: entry('#C85A32', 'Terrakotta'),
  rostrot: entry('#B45309', 'Rostrot'),
  rost: entry('#B45309', 'Rost', true),
  rust: entry('#B45309', 'Rost', true),
  kupferrot: entry('#B85D3B', 'Kupferrot'),
  zinnober: entry('#E34234', 'Zinnober'),
  zinnoberrot: entry('#E34234', 'Zinnoberrot'),
  vermilion: entry('#E34234', 'Zinnober'),
  tomatenrot: entry('#EF4444', 'Tomatenrot'),
  tomato: entry('#FF6347', 'Tomatenrot', true),
  koralle: entry('#FB7185', 'Koralle', true),
  korallenrot: entry('#F43F5E', 'Korallenrot'),
  coral: entry('#FB7185', 'Koralle', true),
  lachs: entry('#FA8072', 'Lachs', true),
  lachsrot: entry('#FA8072', 'Lachsrot'),
  lachsrosa: entry('#FCA5A5', 'Lachsrosa'),
  salmon: entry('#FA8072', 'Lachs', true),
  rosa: entry('#F472B6', 'Rosa'),
  altrosa: entry('#D48C9E', 'Altrosa'),
  hellrosa: entry('#FBCFE8', 'Hellrosa'),
  zartrosa: entry('#F9A8D4', 'Zartrosa'),
  babyrosa: entry('#F9A8D4', 'Babyrosa'),
  blush: entry('#F4A4B8', 'Blush'),
  'rosé': entry('#F472B6', 'Rosé'),
  rose: entry('#F472B6', 'Rosé', true),
  pink: entry('#EC4899', 'Pink'),
  hotpink: entry('#FF1493', 'Hotpink'),
  neonpink: entry('#FF2A85', 'Neonpink'),
  knallpink: entry('#EC4899', 'Knallpink'),
  magenta: entry('#D946EF', 'Magenta'),
  fuchsia: entry('#D946EF', 'Fuchsia'),
  fuchsie: entry('#D946EF', 'Fuchsie'),
  brombeere: entry('#701A75', 'Brombeere', true),
  brombeer: entry('#701A75', 'Brombeer', true),
  beere: entry('#9D174D', 'Beere', true),
  berry: entry('#9D174D', 'Beere', true),
  flamingo: entry('#F472B6', 'Flamingo', true),
  kaugummipink: entry('#F472B6', 'Kaugummipink'),
  bubblegum: entry('#F472B6', 'Bubblegum'),

  // ── Grün / Green ──────────────────────────────────────────────────────────
  'grün': entry('#16A34A', 'Grün'),
  gruen: entry('#16A34A', 'Grün'),
  green: entry('#16A34A', 'Grün'),
  'hellgrün': entry('#86EFAC', 'Hellgrün'),
  hellgruen: entry('#86EFAC', 'Hellgrün'),
  lightgreen: entry('#86EFAC', 'Hellgrün'),
  'dunkelgrün': entry('#14532D', 'Dunkelgrün'),
  dunkelgruen: entry('#14532D', 'Dunkelgrün'),
  darkgreen: entry('#14532D', 'Dunkelgrün'),
  'tiefgrün': entry('#064E3B', 'Tiefgrün'),
  tiefgruen: entry('#064E3B', 'Tiefgrün'),
  'tannengrün': entry('#14532D', 'Tannengrün'),
  tannengruen: entry('#14532D', 'Tannengrün'),
  'waldgrün': entry('#166534', 'Waldgrün'),
  waldgruen: entry('#166534', 'Waldgrün'),
  forestgreen: entry('#166534', 'Waldgrün'),
  'forstgrün': entry('#166534', 'Forstgrün'),
  forstgruen: entry('#166534', 'Forstgrün'),
  'moosgrün': entry('#4D7C0F', 'Moosgrün'),
  moosgruen: entry('#4D7C0F', 'Moosgrün'),
  'smaragdgrün': entry('#059669', 'Smaragdgrün'),
  smaragdgruen: entry('#059669', 'Smaragdgrün'),
  smaragd: entry('#059669', 'Smaragd'),
  emerald: entry('#059669', 'Smaragd'),
  jade: entry('#10B981', 'Jade', true),
  'jadegrün': entry('#10B981', 'Jadegrün'),
  jadegruen: entry('#10B981', 'Jadegrün'),
  mint: entry('#34D399', 'Mint', true),
  'mintgrün': entry('#34D399', 'Mintgrün'),
  mintgruen: entry('#34D399', 'Mintgrün'),
  minze: entry('#34D399', 'Minze', true),
  'minzgrün': entry('#34D399', 'Minzgrün'),
  minzgruen: entry('#34D399', 'Minzgrün'),
  salbei: entry('#7C9A82', 'Salbei', true),
  'salbeigrün': entry('#7C9A82', 'Salbeigrün'),
  salbeigruen: entry('#7C9A82', 'Salbeigrün'),
  sage: entry('#7C9A82', 'Salbei', true),
  pistazie: entry('#93C572', 'Pistazie', true),
  'pistaziengrün': entry('#93C572', 'Pistaziengrün'),
  pistaziengruen: entry('#93C572', 'Pistaziengrün'),
  pistachio: entry('#93C572', 'Pistazie', true),
  limette: entry('#84CC16', 'Limette', true),
  'limettengrün': entry('#84CC16', 'Limettengrün'),
  limettengruen: entry('#84CC16', 'Limettengrün'),
  lime: entry('#84CC16', 'Limette', true),
  'apfelgrün': entry('#65A30D', 'Apfelgrün'),
  apfelgruen: entry('#65A30D', 'Apfelgrün'),
  'grasgrün': entry('#22C55E', 'Grasgrün'),
  grasgruen: entry('#22C55E', 'Grasgrün'),
  'giftgrün': entry('#4ADE80', 'Giftgrün'),
  giftgruen: entry('#4ADE80', 'Giftgrün'),
  'neongrün': entry('#22C55E', 'Neongrün'),
  neongruen: entry('#22C55E', 'Neongrün'),
  'maigrün': entry('#4ADE80', 'Maigrün'),
  maigruen: entry('#4ADE80', 'Maigrün'),
  'frühlingsgrün': entry('#34D399', 'Frühlingsgrün'),
  fruehlingsgruen: entry('#34D399', 'Frühlingsgrün'),
  springgreen: entry('#34D399', 'Frühlingsgrün'),
  oliv: entry('#6B7D3B', 'Oliv', true),
  'olivgrün': entry('#6B7D3B', 'Olivgrün'),
  olivgruen: entry('#6B7D3B', 'Olivgrün'),
  olive: entry('#6B7D3B', 'Oliv', true),
  khaki: entry('#A3966A', 'Khaki'),
  kaki: entry('#A3966A', 'Khaki'),
  'seegrün': entry('#2E8B57', 'Seegrün'),
  seegruen: entry('#2E8B57', 'Seegrün'),
  seagreen: entry('#2E8B57', 'Seegrün'),
  'meergrün': entry('#20B2AA', 'Meergrün'),
  meergruen: entry('#20B2AA', 'Meergrün'),
  'blaugrün': entry('#0D9488', 'Blaugrün'),
  blaugruen: entry('#0D9488', 'Blaugrün'),
  'türkisgrün': entry('#14B8A6', 'Türkisgrün'),
  tuerkisgruen: entry('#14B8A6', 'Türkisgrün'),
  patina: entry('#4D9E8A', 'Patina'),
  'grünspan': entry('#43B3AE', 'Grünspan'),
  gruenspan: entry('#43B3AE', 'Grünspan'),
  seladon: entry('#7FA998', 'Seladon'),
  celadon: entry('#7FA998', 'Seladon'),
  chartreuse: entry('#84CC16', 'Chartreuse'),
  avocado: entry('#568203', 'Avocado', true),
  eukalyptus: entry('#5F8D7D', 'Eukalyptus'),
  eucalyptus: entry('#5F8D7D', 'Eukalyptus'),
  'fichtengrün': entry('#1B4D3E', 'Fichtengrün'),
  fichtengruen: entry('#1B4D3E', 'Fichtengrün'),
  'flaschengrün': entry('#0F4C3A', 'Flaschengrün'),
  flaschengruen: entry('#0F4C3A', 'Flaschengrün'),
  'jägergrün': entry('#355E3B', 'Jägergrün'),
  jaegergruen: entry('#355E3B', 'Jägergrün'),
  kiwi: entry('#8EE53F', 'Kiwi', true),
  matcha: entry('#74A12E', 'Matcha', true),
  kellygreen: entry('#16A34A', 'Kellygrün'),
  huntergreen: entry('#355E3B', 'Jägergrün'),

  // ── Gelb / Yellow / Orange ────────────────────────────────────────────────
  gelb: entry('#EAB308', 'Gelb'),
  yellow: entry('#EAB308', 'Gelb'),
  hellgelb: entry('#FEF08A', 'Hellgelb'),
  lightyellow: entry('#FEF08A', 'Hellgelb'),
  dunkelgelb: entry('#CA8A04', 'Dunkelgelb'),
  sonnengelb: entry('#FACC15', 'Sonnengelb'),
  zitronengelb: entry('#FDE047', 'Zitronengelb'),
  zitrone: entry('#FDE047', 'Zitrone', true),
  lemon: entry('#FDE047', 'Zitrone', true),
  kanariengelb: entry('#FACC15', 'Kanariengelb'),
  bananengelb: entry('#FDE047', 'Bananengelb'),
  buttergelb: entry('#FDE68A', 'Buttergelb'),
  vanille: entry('#F3E5AB', 'Vanille', true),
  vanillegelb: entry('#F3E5AB', 'Vanillegelb'),
  vanilla: entry('#F3E5AB', 'Vanille', true),
  gold: entry('#D97706', 'Gold', true),
  goldgelb: entry('#F59E0B', 'Goldgelb'),
  golden: entry('#D97706', 'Golden', true),
  honig: entry('#D97706', 'Honig', true),
  honiggelb: entry('#F59E0B', 'Honiggelb'),
  honey: entry('#D97706', 'Honig', true),
  bernstein: entry('#D97706', 'Bernstein', true),
  amber: entry('#D97706', 'Bernstein', true),
  safran: entry('#F4C430', 'Safran', true),
  saffron: entry('#F4C430', 'Safran', true),
  ocker: entry('#C68B2C', 'Ocker'),
  ochre: entry('#C68B2C', 'Ocker'),
  senf: entry('#CA8A04', 'Senf', true),
  senfgelb: entry('#CA8A04', 'Senfgelb'),
  mustard: entry('#CA8A04', 'Senfgelb', true),
  kurkuma: entry('#EAB308', 'Kurkuma', true),
  curry: entry('#D97706', 'Curry', true),
  maisgelb: entry('#FACC15', 'Maisgelb'),
  strohgelb: entry('#E9D8A6', 'Strohgelb'),
  champagner: entry('#F7E7CE', 'Champagner', true),
  champagne: entry('#F7E7CE', 'Champagner', true),
  neongelb: entry('#E5FF00', 'Neongelb'),
  orange: entry('#F97316', 'Orange'),
  hellorange: entry('#FDBA74', 'Hellorange'),
  dunkelorange: entry('#C2410C', 'Dunkelorange'),
  darkorange: entry('#C2410C', 'Dunkelorange'),
  blutorange: entry('#EA580C', 'Blutorange'),
  mandarine: entry('#FB923C', 'Mandarine', true),
  tangerine: entry('#FB923C', 'Mandarine', true),
  aprikose: entry('#FDBA74', 'Aprikose', true),
  apricot: entry('#FDBA74', 'Aprikose', true),
  pfirsich: entry('#FDBA74', 'Pfirsich', true),
  peach: entry('#FDBA74', 'Pfirsich', true),
  mango: entry('#F59E0B', 'Mango', true),
  papaya: entry('#FB923C', 'Papaya', true),
  'kürbis': entry('#EA580C', 'Kürbis', true),
  kuerbis: entry('#EA580C', 'Kürbis', true),
  'kürbisorange': entry('#EA580C', 'Kürbisorange'),
  kuerbisorange: entry('#EA580C', 'Kürbisorange'),
  pumpkin: entry('#EA580C', 'Kürbis', true),
  karotte: entry('#EA580C', 'Karotte', true),
  kupferorange: entry('#D97706', 'Kupferorange'),
  neonorange: entry('#FF5F1F', 'Neonorange'),
  korallenorange: entry('#FB7185', 'Korallenorange'),

  // ── Violett / Lila / Purple ───────────────────────────────────────────────
  lila: entry('#9333EA', 'Lila'),
  violett: entry('#7C3AED', 'Violett'),
  violet: entry('#7C3AED', 'Violett'),
  purple: entry('#9333EA', 'Lila'),
  purpur: entry('#7E22CE', 'Purpur'),
  helllila: entry('#C4B5FD', 'Helllila'),
  dunkellila: entry('#581C87', 'Dunkellila'),
  tiefviolett: entry('#4C1D95', 'Tiefviolett'),
  flieder: entry('#C084FC', 'Flieder', true),
  lilac: entry('#C084FC', 'Flieder'),
  lavendel: entry('#A78BFA', 'Lavendel'),
  lavender: entry('#A78BFA', 'Lavendel'),
  malve: entry('#B784A7', 'Malve'),
  mauve: entry('#B784A7', 'Mauve'),
  orchidee: entry('#C084FC', 'Orchidee', true),
  orchid: entry('#C084FC', 'Orchidee', true),
  amethyst: entry('#9966CC', 'Amethyst', true),
  pflaume: entry('#6D28D9', 'Pflaume', true),
  pflaumenlila: entry('#6D28D9', 'Pflaumenlila'),
  plum: entry('#6D28D9', 'Pflaume', true),
  aubergine: entry('#4A1942', 'Aubergine', true),
  eggplant: entry('#4A1942', 'Aubergine', true),
  blauviolett: entry('#6366F1', 'Blauviolett'),
  blueviolet: entry('#6366F1', 'Blauviolett'),
  rotviolett: entry('#A21CAF', 'Rotviolett'),
  heide: entry('#B084CC', 'Heide', true),
  erikaviolett: entry('#A855F7', 'Erikaviolett'),
  veilchen: entry('#7C3AED', 'Veilchen', true),
  veilchenblau: entry('#6D28D9', 'Veilchenblau'),
  traube: entry('#6B21A8', 'Traube', true),
  grape: entry('#6B21A8', 'Traube', true),
  distel: entry('#D8B4FE', 'Distel', true),
  thistle: entry('#D8B4FE', 'Distel', true),

  // ── Braun / Erde / Metall / Brown / Earth ─────────────────────────────────
  braun: entry('#8B5A2B', 'Braun'),
  brown: entry('#8B5A2B', 'Braun'),
  hellbraun: entry('#B8895A', 'Hellbraun'),
  dunkelbraun: entry('#4A2C18', 'Dunkelbraun'),
  schokoladenbraun: entry('#5C3317', 'Schokoladenbraun'),
  schokolade: entry('#5C3317', 'Schokolade', true),
  chocolate: entry('#5C3317', 'Schokolade', true),
  kaffee: entry('#5A3825', 'Kaffee', true),
  kaffeebraun: entry('#5A3825', 'Kaffeebraun'),
  coffee: entry('#5A3825', 'Kaffee', true),
  espresso: entry('#3C2415', 'Espresso', true),
  mokka: entry('#6F4E37', 'Mokka', true),
  mocha: entry('#6F4E37', 'Mokka', true),
  karamell: entry('#C68B59', 'Karamell', true),
  caramel: entry('#C68B59', 'Karamell', true),
  zimt: entry('#9E5B32', 'Zimt', true),
  zimtbraun: entry('#9E5B32', 'Zimtbraun'),
  cinnamon: entry('#9E5B32', 'Zimt', true),
  kastanie: entry('#7C3F23', 'Kastanie', true),
  kastanienbraun: entry('#7C3F23', 'Kastanienbraun'),
  chestnut: entry('#7C3F23', 'Kastanie'),
  haselnuss: entry('#9C6B3F', 'Haselnuss', true),
  walnuss: entry('#6E472B', 'Walnuss', true),
  mahagoni: entry('#6E261B', 'Mahagoni', true),
  mahogany: entry('#6E261B', 'Mahagoni', true),
  cognac: entry('#9F5428', 'Cognac', true),
  rehbraun: entry('#A47551', 'Rehbraun'),
  sand: entry('#D6C096', 'Sand', true),
  sandfarben: entry('#D6C096', 'Sandfarben'),
  sandbraun: entry('#C2A378', 'Sandbraun'),
  beige: entry('#D9CBB5', 'Beige'),
  taupe: entry('#8B7D70', 'Taupe'),
  sienna: entry('#A0522D', 'Sienna'),
  siena: entry('#A0522D', 'Siena'),
  umbra: entry('#635147', 'Umbra'),
  umber: entry('#635147', 'Umbra'),
  lehm: entry('#A67B5B', 'Lehm', true),
  'töpferton': entry('#B08D72', 'Töpferton'),
  toepferton: entry('#B08D72', 'Töpferton'),
  kupfer: entry('#B87333', 'Kupfer', true),
  copper: entry('#B87333', 'Kupfer', true),
  bronze: entry('#9C6B30', 'Bronze', true),
  messing: entry('#B59449', 'Messing', true),
  brass: entry('#B59449', 'Messing', true),
  sepia: entry('#704214', 'Sepia'),
  nussbraun: entry('#7A5230', 'Nussbraun'),
  nougat: entry('#9B7653', 'Nougat', true),
  toffee: entry('#B67642', 'Toffee', true),
  camel: entry('#C19A6B', 'Camel', true),
  kamelbraun: entry('#C19A6B', 'Kamelbraun'),

  // ── Schwarz / Grau / Weiß / Neutral ───────────────────────────────────────
  schwarz: entry('#111317', 'Schwarz'),
  black: entry('#111317', 'Schwarz'),
  tiefschwarz: entry('#08090B', 'Tiefschwarz'),
  pechschwarz: entry('#0A0B0D', 'Pechschwarz'),
  kohlschwarz: entry('#141619', 'Kohlschwarz'),
  obsidian: entry('#0F1318', 'Obsidian', true),
  onyx: entry('#181A1D', 'Onyx', true),
  ebony: entry('#1C1B18', 'Ebenholz'),
  ebenholz: entry('#1C1B18', 'Ebenholz'),
  anthrazit: entry('#2E343B', 'Anthrazit'),
  anthracite: entry('#2E343B', 'Anthrazit'),
  graphit: entry('#383E45', 'Graphit'),
  graphite: entry('#383E45', 'Graphit'),
  schiefer: entry('#475569', 'Schiefer', true),
  schiefergrau: entry('#475569', 'Schiefergrau'),
  slate: entry('#475569', 'Schiefer', true),
  steingrau: entry('#6B7280', 'Steingrau'),
  grau: entry('#6B7280', 'Grau'),
  grey: entry('#6B7280', 'Grau'),
  gray: entry('#6B7280', 'Grau'),
  hellgrau: entry('#D1D5DB', 'Hellgrau'),
  lightgrey: entry('#D1D5DB', 'Hellgrau'),
  lightgray: entry('#D1D5DB', 'Hellgrau'),
  dunkelgrau: entry('#374151', 'Dunkelgrau'),
  darkgrey: entry('#374151', 'Dunkelgrau'),
  darkgray: entry('#374151', 'Dunkelgrau'),
  mittelgrau: entry('#9CA3AF', 'Mittelgrau'),
  silbergrau: entry('#B8C0CC', 'Silbergrau'),
  silber: entry('#CBD5E1', 'Silber', true),
  silver: entry('#CBD5E1', 'Silber', true),
  platin: entry('#D6DCE5', 'Platin', true),
  platinum: entry('#D6DCE5', 'Platin', true),
  ash: entry('#9CA3AF', 'Aschgrau', true),
  aschgrau: entry('#9CA3AF', 'Aschgrau'),
  taubengrau: entry('#8A95A5', 'Taubengrau'),
  mausgrau: entry('#7D8287', 'Mausgrau'),
  betongrau: entry('#94999E', 'Betongrau'),
  nebelgrau: entry('#CBD5E1', 'Nebelgrau'),
  'weiß': entry('#F8FAFC', 'Weiß'),
  weiss: entry('#F8FAFC', 'Weiß'),
  white: entry('#F8FAFC', 'Weiß'),
  'reinweiß': entry('#FFFFFF', 'Reinweiß'),
  reinweiss: entry('#FFFFFF', 'Reinweiß'),
  'schneeweiß': entry('#FAFAFF', 'Schneeweiß'),
  schneeweiss: entry('#FAFAFF', 'Schneeweiß'),
  elfenbein: entry('#F5F2E8', 'Elfenbein'),
  ivory: entry('#F5F2E8', 'Elfenbein'),
  creme: entry('#F4EBD9', 'Creme', true),
  'cremeweiß': entry('#F6F1E4', 'Cremeweiß'),
  cremeweiss: entry('#F6F1E4', 'Cremeweiß'),
  cream: entry('#F4EBD9', 'Creme', true),
  'perlweiß': entry('#F3F4F6', 'Perlweiß'),
  perlweiss: entry('#F3F4F6', 'Perlweiß'),
  pearl: entry('#F3F4F6', 'Perlweiß', true),
  alabaster: entry('#F2F0EB', 'Alabaster'),
  eierschale: entry('#F2ECE1', 'Eierschale'),
  eggshell: entry('#F2ECE1', 'Eierschale'),
  kreide: entry('#F0EFEA', 'Kreide', true),
  leinen: entry('#EFECE4', 'Leinen', true),
  linen: entry('#EFECE4', 'Leinen', true),
  'naturweiß': entry('#F4F1EA', 'Naturweiß'),
  naturweiss: entry('#F4F1EA', 'Naturweiß'),
  offwhite: entry('#F5F5F0', 'Offwhite'),
  'milchweiß': entry('#F7F8FA', 'Milchweiß'),
  milchweiss: entry('#F7F8FA', 'Milchweiß'),
  'wollweiß': entry('#F3EFE6', 'Wollweiß'),
  wollweiss: entry('#F3EFE6', 'Wollweiß'),
});

export const COLOR_COUNT = Object.keys(COLOR_LEXICON).length;

const MODIFIER_SPECS = Object.freeze({
  hell: { kind: 'light', label: 'Hell' },
  light: { kind: 'light', label: 'Hell' },
  licht: { kind: 'light', label: 'Licht' },
  eis: { kind: 'ice', label: 'Eis' },
  ice: { kind: 'ice', label: 'Eis' },
  dunkel: { kind: 'dark', label: 'Dunkel' },
  dark: { kind: 'dark', label: 'Dunkel' },
  nacht: { kind: 'deep', label: 'Nacht' },
  tief: { kind: 'deep', label: 'Tief' },
  deep: { kind: 'deep', label: 'Tief' },
  pastell: { kind: 'pastel', label: 'Pastell' },
  pastellig: { kind: 'pastel', label: 'Pastell' },
  pastel: { kind: 'pastel', label: 'Pastell' },
  zart: { kind: 'pastel', label: 'Zart' },
  soft: { kind: 'pastel', label: 'Zart' },
  blass: { kind: 'pale', label: 'Blass' },
  pale: { kind: 'pale', label: 'Blass' },
  neon: { kind: 'neon', label: 'Neon' },
  knall: { kind: 'neon', label: 'Knall' },
  knallig: { kind: 'neon', label: 'Knall' },
  bright: { kind: 'vivid', label: 'Leuchtend' },
  'kräftig': { kind: 'vivid', label: 'Kräftig' },
  kraeftig: { kind: 'vivid', label: 'Kräftig' },
  satt: { kind: 'vivid', label: 'Satt' },
  matt: { kind: 'muted', label: 'Matt' },
  muted: { kind: 'muted', label: 'Matt' },
  rauch: { kind: 'muted', label: 'Rauch' },
  alt: { kind: 'muted', label: 'Alt' },
});

const MODIFIER_PREFIXES = Object.freeze(
  Object.keys(MODIFIER_SPECS).sort((a, b) => b.length - a.length),
);

const UMLAUT_STEM_ALIASES = Object.freeze({
  'bläu': 'blau',
  blaeu: 'blau',
  'röt': 'rot',
  roet: 'rot',
  'grün': 'grün',
  gruen: 'grün',
  gelb: 'gelb',
  'bräun': 'braun',
  braeun: 'braun',
  'schwärz': 'schwarz',
  schwaerz: 'schwarz',
  'weiß': 'weiß',
  weiss: 'weiß',
  'gräu': 'grau',
  graeu: 'grau',
  goldig: 'gold',
});

const AUDIO_PHRASE_RE = /(?<![\p{L}\p{N}_])(ton\s+(?:an|aus)|ohne\s+ton|mit\s+ton|kein\s+ton)(?![\p{L}\p{N}_])/giu;
const APPEARANCE_CUE_RE = /(?<![\p{L}\p{N}_])(mach\w*|werd\w*|wird|färb\w*|faerb\w*|farb\w*|hintergrund\w*|oberfläche\w*|oberflaeche\w*|fläche\w*|flaeche\w*|design\w*|look|theme|stil|stimmung|modus|licht|töne|toene|lieber|mehr|etwas|bisschen|wechsel\w*|änder\w*|aender\w*|stell\w*|zeige?\w*|kannst|hätte|haette|gern\w*|bitte|sei|bleib\w*|jetzt|turn|make|be|set|color\w*|colour\w*|background|paint|tint|shift)(?![\p{L}\p{N}_])/iu;
const EXPLICIT_COLOR_CUE_RE = /(?<![\p{L}\p{N}_])(farb\w*|hintergrund\w*|oberfläche\w*|oberflaeche\w*|mach\w*|färb\w*|faerb\w*|werd\w*|theme|look|design|stil|stimmung|modus|color\w*|colour\w*|background|paint|tint|turn|make|set|change)(?![\p{L}\p{N}_])/iu;
const FILLER_TOKEN_RE = /^(bitte|mal|gern|gerne|please|etwas|bisschen|mehr|lieber|jetzt|vielleicht|eher|so|wie|und|mit|oder|in|auf|ins|als|noch|ganz|einfach|einen|eine|ein|der|die|das|den|dem|des|dich|dir|du|es|and|with|or|to|into|be|more|a|the)$/u;

// ── Color Space & WCAG Helpers ──────────────────────────────────────────────

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function parseHex(hex) {
  const s = String(hex ?? '').trim();
  const m6 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(s);
  if (m6) return [parseInt(m6[1], 16), parseInt(m6[2], 16), parseInt(m6[3], 16)];
  const m3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(s);
  if (m3) {
    return [
      parseInt(m3[1] + m3[1], 16),
      parseInt(m3[2] + m3[2], 16),
      parseInt(m3[3] + m3[3], 16),
    ];
  }
  return null;
}

export function toHex(rgb) {
  return `#${rgb.map((c) => clamp(Math.round(c), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

export function mixRgb(a, b, t) {
  const k = clamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

export function rgbToHsl([r, g, b]) {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: (h * 60) % 360, s, l };
}

export function hslToRgb(h, s, l) {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 1);
  const ln = clamp(l, 0, 1);
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return [v, v, v];
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue2rgb = (t) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  return [
    Math.round(hue2rgb(hn / 360 + 1 / 3) * 255),
    Math.round(hue2rgb(hn / 360) * 255),
    Math.round(hue2rgb(hn / 360 - 1 / 3) * 255),
  ];
}

export function relLuminance([r, g, b]) {
  const ch = [r, g, b].map((c) => {
    const s = clamp(c, 0, 255) / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export function contrastRatio(rgbA, rgbB) {
  const a = Array.isArray(rgbA) ? rgbA : parseHex(rgbA);
  const b = Array.isArray(rgbB) ? rgbB : parseHex(rgbB);
  if (!a || !b) return 1;
  const la = relLuminance(a);
  const lb = relLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

function enforceContrastRgb(fgRgb, bgStops, targetInk, minRatio) {
  let rgb = [...fgRgb];
  const minRatioNow = () => Math.min(...bgStops.map((bg) => contrastRatio(rgb, bg)));
  for (let i = 0; i < 16 && minRatioNow() < minRatio; i += 1) {
    rgb = mixRgb(rgb, targetInk, 0.24);
  }
  return rgb;
}

// ── Modifier & Inflection Resolution ────────────────────────────────────────

function applyColorModifier(hex, modifierKind) {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  const { h, s, l } = rgbToHsl(rgb);
  switch (modifierKind) {
    case 'light':
      return toHex(hslToRgb(h, clamp(s * 0.92, 0, 1), clamp(Math.max(l + 0.22, 0.66), 0.58, 0.88)));
    case 'ice':
      return toHex(hslToRgb(h, clamp(Math.max(s * 0.85, 0.25), 0, 0.9), clamp(Math.max(l + 0.28, 0.76), 0.7, 0.9)));
    case 'dark':
      return toHex(hslToRgb(h, clamp(s * 1.04, 0, 1), clamp(Math.min(l * 0.52, 0.22), 0.06, 0.24)));
    case 'deep':
      return toHex(hslToRgb(h, clamp(s * 1.08, 0, 1), clamp(Math.min(l * 0.42, 0.16), 0.05, 0.18)));
    case 'pastel':
      return toHex(hslToRgb(h, clamp(Math.min(Math.max(s * 0.68, 0.28), 0.65), 0, 0.72), clamp(Math.max(l + 0.24, 0.76), 0.72, 0.88)));
    case 'pale':
      return toHex(hslToRgb(h, clamp(s * 0.45, 0, 0.5), clamp(Math.max(l + 0.26, 0.8), 0.75, 0.92)));
    case 'neon':
      return toHex(hslToRgb(h, clamp(Math.max(s, 0.92), 0, 1), clamp(l, 0.46, 0.6)));
    case 'vivid':
      return toHex(hslToRgb(h, clamp(Math.max(s * 1.15, 0.8), 0, 1), clamp(l, 0.42, 0.58)));
    case 'muted':
      return toHex(hslToRgb(h, clamp(s * 0.52, 0, 0.65), clamp(l, 0.34, 0.68)));
    default:
      return hex;
  }
}

function lookupInflectedBase(rawWord) {
  const w = String(rawWord ?? '').toLowerCase();
  if (!w) return null;
  if (Object.hasOwn(COLOR_LEXICON, w)) return { key: w, ...COLOR_LEXICON[w] };

  // Strip common German adjective/inflection endings.
  const candidates = [];
  if (w.endsWith('lich') || w.endsWith('liche') || w.endsWith('licher') || w.endsWith('liches') || w.endsWith('lichen')) {
    const stem = w.replace(/lich(?:e[rsn]?)?$/u, '');
    if (UMLAUT_STEM_ALIASES[stem]) {
      candidates.push(UMLAUT_STEM_ALIASES[stem]);
    } else if (stem.length >= 3) {
      candidates.push(stem);
    }
  }
  if (w.endsWith('ig')) {
    const stem = w.slice(0, -2);
    if (UMLAUT_STEM_ALIASES[w]) candidates.push(UMLAUT_STEM_ALIASES[w]);
    candidates.push(stem);
  }
  // e.g. orangene -> orange, türkise -> türkis, violette -> violett, blauer -> blau
  for (const suffix of ['ene', 'ener', 'enes', 'enen', 'er', 'es', 'en', 'e']) {
    if (w.endsWith(suffix) && w.length - suffix.length >= 3) {
      const stripped = w.slice(0, -suffix.length);
      candidates.push(stripped);
      // orangen + e -> orang -> restore 'e'
      candidates.push(`${stripped}e`);
    }
  }

  for (const c of candidates) {
    if (Object.hasOwn(COLOR_LEXICON, c)) {
      return { key: c, ...COLOR_LEXICON[c] };
    }
  }
  return null;
}

function lookupModifier(rawWord) {
  const w = String(rawWord ?? '').toLowerCase();
  if (Object.hasOwn(MODIFIER_SPECS, w)) return MODIFIER_SPECS[w];
  for (const suffix of ['er', 'es', 'en', 'e']) {
    if (w.endsWith(suffix) && w.length - suffix.length >= 3) {
      const base = w.slice(0, -suffix.length);
      if (Object.hasOwn(MODIFIER_SPECS, base)) return MODIFIER_SPECS[base];
    }
  }
  return null;
}

function resolveCompoundToken(token) {
  const lower = token.toLowerCase();
  const direct = lookupInflectedBase(lower);
  if (direct) return direct;

  // Hyphenated or glued modifier + color (e.g. "hell-blau", "dunkeltürkis", "pastell-grün")
  for (const prefix of MODIFIER_PREFIXES) {
    const mod = MODIFIER_SPECS[prefix];
    const hyphenPrefix = `${prefix}-`;
    if (lower.startsWith(hyphenPrefix) && lower.length > hyphenPrefix.length + 2) {
      const base = lookupInflectedBase(lower.slice(hyphenPrefix.length));
      if (base) {
        return {
          key: `${prefix}-${base.key}`,
          hex: applyColorModifier(base.hex, mod.kind),
          label: `${mod.label}${base.label.toLowerCase()}`,
          ambiguous: false,
          modifierKind: mod.kind,
        };
      }
    }
    if (lower.startsWith(prefix) && lower.length > prefix.length + 2) {
      const base = lookupInflectedBase(lower.slice(prefix.length));
      if (base) {
        return {
          key: `${prefix}${base.key}`,
          hex: applyColorModifier(base.hex, mod.kind),
          label: `${mod.label}${base.label.toLowerCase()}`,
          ambiguous: false,
          modifierKind: mod.kind,
        };
      }
    }
  }
  return null;
}

export function deriveHarmonicSecondary(primaryHex) {
  const rgb = parseHex(primaryHex) ?? [37, 99, 235];
  const { h, s, l } = rgbToHsl(rgb);
  if (s < 0.12) {
    // Neutral / achromatic: subtle cool slate accent
    const targetL = l < 0.28 ? clamp(l + 0.18, 0.2, 0.42) : clamp(l - 0.18, 0.25, 0.65);
    return toHex(hslToRgb(215, 0.16, targetL));
  }
  const shiftedHue = (h + 28) % 360;
  const shiftedL = l < 0.26 ? clamp(l + 0.12, 0.16, 0.4) : clamp(l - 0.08, 0.24, 0.72);
  return toHex(hslToRgb(shiftedHue, clamp(s * 0.92, 0.22, 0.96), shiftedL));
}

function intensityForModifier(modifierKind, primaryHex) {
  if (modifierKind === 'neon' || modifierKind === 'vivid') return 0.94;
  if (modifierKind === 'pastel' || modifierKind === 'pale') return 0.56;
  if (modifierKind === 'muted') return 0.52;
  const rgb = parseHex(primaryHex);
  if (rgb) {
    const { s, l } = rgbToHsl(rgb);
    if (l <= 0.24) return 0.78;
    if (s >= 0.85) return 0.82;
  }
  return 0.72;
}

/**
 * Parse a natural-language color request (German or English).
 * Returns null if no actionable color intent is detected.
 */
export function parseColorIntent(utterance) {
  const raw = String(utterance ?? '').trim();
  if (!raw) return null;

  // Strip explicit audio-control phrases so they never collide with color matching.
  const sanitized = raw.replace(AUDIO_PHRASE_RE, ' ').trim();
  if (!sanitized) return null;

  const rawTokens = sanitized.match(/#[0-9a-f]{3,6}|[\p{L}\p{N}_-]+/giu) ?? [];
  if (!rawTokens.length) return null;

  const matches = [];
  const consumedIndices = new Set();

  for (let i = 0; i < rawTokens.length; i += 1) {
    const tok = rawTokens[i];

    // 1. Hex code (#RRGGBB or #RGB)
    if (/^#(?:[0-9a-f]{6}|[0-9a-f]{3})$/i.test(tok)) {
      const rgb = parseHex(tok);
      if (rgb) {
        const hex = toHex(rgb);
        matches.push({ word: tok, hex, label: hex, ambiguous: false, modifierKind: null });
        consumedIndices.add(i);
      }
      continue;
    }

    // 2. Check separate-word modifier + color (e.g., "dunkel blau", "pastell grün", "light lavender")
    const mod = lookupModifier(tok);
    if (mod && i + 1 < rawTokens.length) {
      const nextTok = rawTokens[i + 1];
      const nextColor = resolveCompoundToken(nextTok);
      if (nextColor) {
        const modifiedHex = applyColorModifier(nextColor.hex, mod.kind);
        matches.push({
          word: `${tok} ${nextTok}`,
          hex: modifiedHex,
          label: `${mod.label}${nextColor.label.toLowerCase()}`,
          ambiguous: false,
          modifierKind: mod.kind,
        });
        consumedIndices.add(i);
        consumedIndices.add(i + 1);
        i += 1;
        continue;
      }
    }

    // 3. Direct or compound-prefixed token
    const resolved = resolveCompoundToken(tok);
    if (resolved) {
      matches.push({
        word: tok,
        hex: resolved.hex,
        label: resolved.label,
        ambiguous: Boolean(resolved.ambiguous),
        modifierKind: resolved.modifierKind ?? null,
      });
      consumedIndices.add(i);
      continue;
    }

    // 4. Hyphenated two-color pair like "rot-schwarz" or "blau-gold"
    if (tok.includes('-')) {
      const parts = tok.split('-').filter(Boolean);
      if (parts.length === 2) {
        const left = resolveCompoundToken(parts[0]);
        const right = resolveCompoundToken(parts[1]);
        if (left && right) {
          matches.push({ word: parts[0], hex: left.hex, label: left.label, ambiguous: Boolean(left.ambiguous), modifierKind: left.modifierKind ?? null });
          matches.push({ word: parts[1], hex: right.hex, label: right.label, ambiguous: Boolean(right.ambiguous), modifierKind: right.modifierKind ?? null });
          consumedIndices.add(i);
        }
      }
    }
  }

  if (!matches.length) return null;

  // False-positive gating:
  // - Pure color words / hex codes need either short phrasing (<= 4 words) OR an appearance cue.
  // - Ambiguous everyday nouns ("kaffee", "gold", "lachs", "schokolade") need either an
  //   explicit color/surface cue OR only color + filler tokens (e.g. "lachs", "pistazie bitte").
  const nonColorTokens = rawTokens.filter((_, idx) => !consumedIndices.has(idx));
  const hasAnyAmbiguous = matches.every((m) => m.ambiguous);
  const onlyColorAndFillers = nonColorTokens.every((t) => FILLER_TOKEN_RE.test(t.toLowerCase()));
  const hasExplicitColorCue = EXPLICIT_COLOR_CUE_RE.test(sanitized)
    || /(?:^|\s)(?:in|auf|zu|zum|zur)\s+(?:#[0-9a-f]{3,6}|[\p{L}-]+)/iu.test(sanitized) && onlyColorAndFillers;

  if (hasAnyAmbiguous) {
    if (!onlyColorAndFillers && !EXPLICIT_COLOR_CUE_RE.test(sanitized)) {
      return null;
    }
  } else {
    const hasAppearanceCue = APPEARANCE_CUE_RE.test(sanitized);
    if (rawTokens.length > 4 && !hasAppearanceCue && !hasExplicitColorCue) {
      return null;
    }
  }

  const primary = matches[0];
  const secondary = matches[1] ?? null;
  const primaryHex = primary.hex;
  const secondaryHex = secondary ? secondary.hex : deriveHarmonicSecondary(primaryHex);
  const visualIntensity = intensityForModifier(primary.modifierKind, primaryHex);
  const summary = secondary
    ? `Farben: ${primary.label} & ${secondary.label}`
    : `Farbe: ${primary.label}`;

  return {
    primaryHex,
    secondaryHex,
    visualIntensity,
    summary,
    matched: secondary ? [primary, secondary] : [primary],
  };
}

export function hasColorIntent(utterance) {
  return Boolean(parseColorIntent(utterance));
}

// ── WCAG-AA-Guarded Custom Palette Generator ────────────────────────────────

/**
 * Derive a complete, luminous or deep-dark Living Surface palette from any
 * primary and secondary hex colors, guaranteeing WCAG AA contrast on both
 * gradient stops (--bg-start and --bg-end).
 */
export function deriveCustomColorPalette(
  primaryHex,
  secondaryHex,
  { visualIntensity = 0.72, contrast = 0.58 } = {},
) {
  const primaryRgb = parseHex(primaryHex) ?? [37, 99, 235];
  const secondaryRgb = parseHex(secondaryHex) ?? parseHex(deriveHarmonicSecondary(primaryHex)) ?? primaryRgb;
  const hsl = rgbToHsl(primaryRgb);
  const secHsl = rgbToHsl(secondaryRgb);

  const intensity = clamp(Number.isFinite(Number(visualIntensity)) ? Number(visualIntensity) : 0.72, 0.1, 1);
  const contrastLevel = clamp(Number.isFinite(Number(contrast)) ? Number(contrast) : 0.58, 0, 1);
  const contrastDelta = contrastLevel - 0.5;

  // Dark colors (black, anthracite, navy, dark blue, dark green, bordeaux, deep violet, espresso)
  const isDark = hsl.l <= 0.3 || (hsl.l <= 0.36 && relLuminance(primaryRgb) <= 0.085);
  const isNearWhite = !isDark && hsl.l >= 0.9 && hsl.s < 0.18;

  let bgStart;
  let bgEnd;
  let auraA;
  let auraB;
  let auraC;
  let textBase;
  let mutedBase;
  let promptBase;
  let accentBase;
  let focusBase;
  let lineRgb;
  let targetInk;

  if (isDark) {
    const bgSat = hsl.s < 0.1 ? hsl.s : clamp(hsl.s * 0.78, 0.22, 0.72);
    const secSat = secHsl.s < 0.1 ? secHsl.s : clamp(secHsl.s * 0.72, 0.18, 0.68);
    const startL = clamp(0.1 + hsl.l * 0.22, 0.06, 0.17);
    const endL = clamp(startL - 0.04, 0.04, 0.12);

    bgStart = hslToRgb(hsl.h, bgSat, startL);
    bgEnd = mixRgb(hslToRgb(hsl.h, bgSat, endL), hslToRgb(secHsl.h, secSat, endL), 0.35);

    const glowL = clamp(hsl.l + 0.36, 0.42, 0.68);
    auraA = hslToRgb(hsl.h, clamp(hsl.s * 0.9, 0.12, 0.88), glowL);
    auraB = hslToRgb(secHsl.h, clamp(secHsl.s * 0.85, 0.12, 0.85), clamp(secHsl.l + 0.32, 0.4, 0.66));
    auraC = hslToRgb((hsl.h + 26) % 360, clamp(hsl.s * 0.78, 0.1, 0.76), clamp(glowL + 0.08, 0.48, 0.74));

    targetInk = [246, 248, 252];
    const lightTint = hslToRgb(hsl.h, clamp(hsl.s * 0.24, 0, 0.24), 0.92);
    textBase = mixRgb(targetInk, lightTint, 0.22);
    mutedBase = mixRgb([196, 204, 216], lightTint, 0.28);
    promptBase = mixRgb([214, 222, 234], auraA, 0.28);
    accentBase = hslToRgb(hsl.h, clamp(Math.max(hsl.s, 0.35), 0.15, 0.92), 0.68);
    focusBase = hslToRgb(secHsl.h, clamp(Math.max(secHsl.s, 0.35), 0.15, 0.92), 0.72);
    lineRgb = mixRgb([226, 232, 240], auraA, 0.22);
  } else if (isNearWhite) {
    bgStart = mixRgb([255, 255, 255], primaryRgb, 0.82);
    bgEnd = mixRgb([238, 240, 244], secondaryRgb, 0.18);

    auraA = mixRgb([228, 232, 238], primaryRgb, 0.35);
    auraB = mixRgb([220, 226, 234], secondaryRgb, 0.35);
    auraC = mixRgb([236, 238, 242], primaryRgb, 0.2);

    targetInk = [17, 19, 23];
    textBase = [28, 31, 36];
    mutedBase = [86, 92, 102];
    promptBase = [58, 64, 74];
    accentBase = [65, 75, 92];
    focusBase = [42, 52, 68];
    lineRgb = [68, 74, 84];
  } else {
    // Lift low-luminance midtones just enough so both gradient stops stay light-canvas WCAG-safe.
    const canvasPrimary = hsl.l < 0.56
      ? hslToRgb(hsl.h, clamp(hsl.s * 0.92, 0.1, 0.92), clamp(hsl.l + 0.18, 0.52, 0.78))
      : primaryRgb;
    const canvasSecondary = secHsl.l < 0.52
      ? hslToRgb(secHsl.h, clamp(secHsl.s * 0.88, 0.1, 0.88), clamp(secHsl.l + 0.18, 0.48, 0.76))
      : secondaryRgb;

    const startMix = clamp(0.32 + intensity * 0.26, 0.28, 0.6);
    const endMix = clamp(0.42 + intensity * 0.3, 0.36, 0.72);

    bgStart = mixRgb([252, 252, 254], canvasPrimary, startMix);
    bgEnd = mixRgb([244, 245, 248], mixRgb(canvasPrimary, canvasSecondary, 0.32), endMix);

    // Guarantee bright canvas luminance >= 0.32 so deep ink easily clears WCAG AA on both stops.
    for (let i = 0; i < 6 && (relLuminance(bgStart) < 0.36 || relLuminance(bgEnd) < 0.32); i += 1) {
      bgStart = mixRgb(bgStart, [252, 252, 254], 0.18);
      bgEnd = mixRgb(bgEnd, [246, 247, 250], 0.18);
    }

    auraA = primaryRgb;
    auraB = secondaryRgb;
    auraC = hslToRgb((hsl.h + 28) % 360, clamp(hsl.s * 0.9, 0.18, 0.95), clamp(hsl.l, 0.48, 0.72));

    targetInk = [16, 18, 22];
    const deepHueInk = hslToRgb(hsl.h, clamp(hsl.s * 0.42, 0, 0.42), 0.14);
    textBase = mixRgb(deepHueInk, targetInk, clamp(0.35 + Math.max(0, contrastDelta) * 0.5, 0.2, 0.85));
    mutedBase = mixRgb(hslToRgb(hsl.h, clamp(hsl.s * 0.34, 0, 0.34), 0.31), targetInk, Math.max(0, contrastDelta) * 0.35);
    promptBase = mixRgb(hslToRgb(hsl.h, clamp(hsl.s * 0.55, 0, 0.55), 0.26), targetInk, Math.max(0, contrastDelta) * 0.3);
    accentBase = hsl.l > 0.58
      ? hslToRgb(hsl.h, clamp(Math.max(hsl.s, 0.45), 0.15, 0.92), 0.38)
      : primaryRgb;
    focusBase = secHsl.l > 0.55
      ? hslToRgb(secHsl.h, clamp(Math.max(secHsl.s, 0.45), 0.15, 0.92), 0.34)
      : secondaryRgb;
    lineRgb = hslToRgb(hsl.h, clamp(hsl.s * 0.35, 0, 0.35), 0.26);
  }

  const stops = [bgStart, bgEnd];
  const textRgb = enforceContrastRgb(textBase, stops, targetInk, 5.2);
  const mutedRgb = enforceContrastRgb(mutedBase, stops, targetInk, 4.6);
  const promptRgb = enforceContrastRgb(promptBase, stops, targetInk, 4.6);
  const accentRgb = enforceContrastRgb(accentBase, stops, targetInk, 3.2);
  const focusRgb = enforceContrastRgb(focusBase, stops, targetInk, 3.2);

  // Baseline amber iris sits around ~28 deg; wrap delta cleanly into [-180, 180].
  let irisHue = Math.round(hsl.h - 28);
  if (irisHue > 180) irisHue -= 360;
  if (irisHue < -180) irisHue += 360;
  if (hsl.s < 0.12) irisHue = 0;

  const irisSat = hsl.s < 0.12
    ? Number(clamp(0.35 + hsl.l * 0.2, 0.35, 0.55).toFixed(3))
    : Number(clamp(0.95 + hsl.s * 0.45, 0.9, 1.45).toFixed(3));
  const irisBright = isDark ? 1.06 : isNearWhite ? 0.98 : 1.02;

  return {
    bgStart,
    bgEnd,
    textRgb,
    mutedRgb,
    promptRgb,
    accentRgb,
    focusRgb,
    lineRgb,
    auraA,
    auraB,
    auraC,
    irisHue,
    irisSat,
    irisBright,
    isDark,
  };
}
