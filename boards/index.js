// Registro de placas. Para añadir una: crea boards/<id>/board.js y añádela aquí.
// `spec` alimenta la comparativa de la portada y `fit` / `preset` el asistente para elegir.
//   fit.use:   0-3, encaje con cada uso (fijo, portatil, bolsillo, heltec, lata)
//   fit.band:  0-3, encaje con cada banda (sub, b24); 0 = no la admite
//   fit.extra: true si ofrece ese extra (gps, bme, screen, power)
//   fit.level: dificultad de montaje, 1 (fácil) a 3 (para gente con soltura)
//   preset(a): parámetros de configuración que se rellenan según las respuestas
export const BOARDS = [
  {
    id: 'scout',
    name: 'Albatastic Scout',
    desc: 'Nodo Meshtastic solar con nRF52840 Pro Micro y radios intercambiables.',
    thumb: 'boards/scout/assets/v121_top.png',
    load: () => import('./scout/board.js'),
    spec: {
      size: '53 × 89 mm', shape: 'Rectangular', radios: 'E22P, E22, E80, E28, HT-RA62 · v1.3: VG239, LR1121',
      b24: true, power: 'MPPT solar integrado + 2 × 18650', solar: 'Integrado (CN3795 y otros)', gps: false, sensor: 'BME280 opcional',
      screen: false, pm: 'Con pines (THT), arriba', level: 'Media-alta', status: 'v1.2.1 por testear', ideal: 'Nodo fijo solar autónomo',
    },
    fit: { use: { fijo: 3, portatil: 1, bolsillo: 0, heltec: 0, lata: 0 }, band: { sub: 3, b24: 3 }, extra: { bme: true, power: true }, level: 3 },
    preset: a => ({ ...(a.band === 'b24' ? { radio: 'e28' } : {}), ...(a.extras.includes('bme') ? { bme: 1 } : {}) }),
  },
  {
    id: 'compact',
    name: 'Albatastic Compact',
    desc: 'PCB compacta para E22/E22P y Pro Micro, a batería o solar con su hat.',
    thumb: 'boards/compact/assets/v12_top.png',
    load: () => import('./compact/board.js'),
    spec: {
      size: '53 × 30 mm', shape: 'Rectangular', radios: 'E22P, E22, HT-RA62 · V2.2.1: también E80 y E28',
      b24: 'Sólo V2.2.1 (E28)', power: 'Batería 1S directa', solar: 'Con el hat solar (encima o debajo)', gps: false, sensor: false,
      screen: false, pm: 'Con pines por abajo · V2.2.1: soldado sin pines', level: 'Fácil', status: 'V1.2 testeada', ideal: 'Nodo versátil: portátil o fijo con hat',
    },
    fit: { use: { fijo: 2, portatil: 2, bolsillo: 1, heltec: 0, lata: 0 }, band: { sub: 3, b24: 2 }, extra: { power: true }, level: 1 },
    preset: a => ({
      ...(a.band === 'b24' ? { ver: 'v221', radio: 'e28' } : {}),
      ...(a.use === 'fijo' ? { power: 'hat' } : {}),
    }),
  },
  {
    id: 'micro',
    name: 'Albatastic Micro',
    desc: 'La más pequeña de la familia: E22/E22P y Pro Micro para nodos de bolsillo.',
    thumb: 'boards/micro/assets/v10_top.png',
    load: () => import('./micro/board.js'),
    spec: {
      size: '39 × 25 mm', shape: 'Rectangular (tamaño del E22)', radios: 'E22P, E22',
      b24: false, power: 'Batería 1S directa', solar: false, gps: false, sensor: false,
      screen: false, pm: 'Con pines por abajo', level: 'Fácil', status: 'V1.0 testeada', ideal: 'Nodo de bolsillo con 1 W',
    },
    fit: { use: { fijo: 0, portatil: 3, bolsillo: 3, heltec: 0, lata: 0 }, band: { sub: 3, b24: 0 }, extra: { power: true }, level: 1 },
    preset: () => ({}),
  },
  {
    id: 'schoka',
    name: 'Scho Ka Mesh',
    desc: 'PCB circular para latas de Scho-Ka-Kola, con GPS, BME280 y radios intercambiables.',
    thumb: 'boards/schoka/assets/v10_top.png',
    load: () => import('./schoka/board.js'),
    spec: {
      size: 'Ø 85 mm', shape: 'Circular (lata Scho-Ka-Kola)', radios: 'E22P, E22, E80, E28, HT-RA62',
      b24: true, power: 'LiPo plana 1S + BMS', solar: false, gps: 'ATGM336H opcional', sensor: 'BME280 opcional',
      screen: false, pm: 'Con pines, arriba', level: 'Media', status: 'V1.0 sin testear', ideal: 'Nodo portátil robusto dentro de una lata',
    },
    fit: { use: { fijo: 1, portatil: 2, bolsillo: 0, heltec: 0, lata: 3 }, band: { sub: 3, b24: 2 }, extra: { gps: true, bme: true, power: true }, level: 2 },
    preset: a => ({
      ...(a.band === 'b24' ? { radio: 'e28' } : {}),
      ...(a.extras.includes('gps') ? { gps: 1 } : {}),
      ...(a.extras.includes('bme') ? { bme: 1 } : {}),
    }),
  },
  {
    id: 'faketec24',
    name: 'FakeTec 2.4G',
    desc: 'FakeTec con E28 a 2.4 GHz en formato Heltec.',
    thumb: 'boards/faketec24/assets/v21_top.png',
    load: () => import('./faketec24/board.js'),
    spec: {
      size: '25 × 52 mm', shape: 'Formato Heltec V3', radios: 'E28-2G4M27SX',
      b24: true, power: 'LiPo 1S (como un Heltec)', solar: false, gps: false, sensor: false,
      screen: 'OLED SSD1306 opcional', pm: 'Directo o con hembras de perfil bajo', level: 'Media (E28 de paso fino)', status: 'V2.1 por testear', ideal: 'Nodo 2.4 GHz en cajas de Heltec',
    },
    fit: { use: { fijo: 0, portatil: 3, bolsillo: 2, heltec: 3, lata: 0 }, band: { sub: 0, b24: 3 }, extra: { screen: true }, level: 2 },
    preset: a => (a.extras.includes('screen') ? { oled: 1 } : {}),
  },
];

// Filas de la comparativa: [clave de spec, etiqueta]
export const COMPARE = [
  ['ideal', 'Ideal para'], ['size', 'Tamaño'], ['shape', 'Forma'], ['radios', 'Radios'], ['b24', '2.4 GHz'],
  ['power', 'Alimentación'], ['solar', 'Solar'], ['gps', 'GPS'], ['sensor', 'Sensor ambiental'], ['screen', 'Pantalla'],
  ['pm', 'Pro Micro'], ['level', 'Dificultad'], ['status', 'Estado'],
];
