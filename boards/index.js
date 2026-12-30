// Registro de placas. Para añadir una: crea boards/<id>/board.js y añádela aquí.
// `author` es quien ha diseñado la PCB: sale en su tarjeta de la portada y en la cabecera de la placa.
// `spec` alimenta la comparativa de la portada y `fit` / `preset` el asistente para elegir.
//   fit.use:    0-3, encaje con cada uso (fijo, portatil, bolsillo, heltec, lata)
//   fit.band:   0-3, encaje con cada banda (sub, b24); 0 = no la admite
//   fit.extra:  true si ofrece ese extra (gps, bme, screen, power)
//   fit.level:  dificultad de montaje, 1 (fácil) a 3 (para gente con soltura)
//   fit.tested: true si alguna versión está testeada (suma en el asistente)
//   preset(a):  parámetros de configuración que se rellenan según las respuestas
// Los textos van en español con su traducción al inglés: tr('español', 'English').
import { tr } from '../js/i18n.js';

export const BOARDS = [
  {
    id: 'scout',
    name: 'Albatastic Scout',
    author: { name: 'sqtactical', url: 'https://github.com/sqtactical' },
    desc: tr('Nodo Meshtastic solar con nRF52840 Pro Micro y radios intercambiables.', 'Solar Meshtastic node with an nRF52840 Pro Micro and swappable radios.'),
    thumb: 'boards/scout/assets/v121_top.png',
    load: () => import('./scout/board.js'),
    spec: {
      size: '53 × 89 mm', shape: tr('Rectangular', 'Rectangular'), radios: 'E22P, E22, E80, E28, HT-RA62 · v1.3: VG239, LR1121',
      b24: true, power: tr('MPPT solar integrado + 2 × 18650', 'Built-in solar MPPT + 2 × 18650'), solar: tr('Integrado (CN3795 y otros)', 'Built in (CN3795 and others)'),
      gps: false, sensor: tr('BME280 opcional', 'Optional BME280'), screen: false, pm: tr('Con pines (THT), arriba', 'On headers (THT), top side'),
      level: tr('Media-alta', 'Medium-high'), status: tr('v1.2 testeada · v1.2.1 por testear', 'v1.2 tested · v1.2.1 untested'), ideal: tr('Nodo fijo solar autónomo', 'Autonomous solar fixed node'),
    },
    fit: { use: { fijo: 3, portatil: 1, bolsillo: 0, heltec: 0, lata: 0 }, band: { sub: 3, b24: 3 }, extra: { bme: true, power: true }, level: 3, tested: true },
    preset: a => ({ ...(a.band === 'b24' ? { radio: 'e28' } : {}), ...(a.extras.includes('bme') ? { bme: 1 } : {}) }),
  },
  {
    id: 'compact',
    name: 'Albatastic Compact',
    author: { name: 'sqtactical', url: 'https://github.com/sqtactical' },
    desc: tr('PCB compacta para E22/E22P y Pro Micro, a batería o solar con su hat.', 'Compact PCB for E22/E22P and Pro Micro, on battery or solar with its hat.'),
    thumb: 'boards/compact/assets/v12_top.png',
    load: () => import('./compact/board.js'),
    spec: {
      size: '53 × 30 mm', shape: tr('Rectangular', 'Rectangular'), radios: tr('E22P, E22, HT-RA62 · V2.2.1: también E80 y E28', 'E22P, E22, HT-RA62 · V2.2.1: also E80 and E28'),
      b24: tr('Sólo V2.2.1 (E28)', 'V2.2.1 only (E28)'), power: tr('Batería 1S directa', 'Direct 1S battery'),
      solar: tr('Con el hat solar (encima o debajo)', 'With the solar hat (above or below)'), gps: tr('Opcional, cableado a pads', 'Optional, wired to pads'), sensor: false, screen: false,
      pm: tr('Con pines por abajo · V2.2.1: soldado sin pines', 'On headers, bottom side · V2.2.1: soldered without headers'),
      level: tr('Fácil', 'Easy'), status: tr('V1.2 testeada', 'V1.2 tested'), ideal: tr('Nodo versátil: portátil o fijo con hat', 'Versatile node: portable, or fixed with the hat'),
    },
    fit: { use: { fijo: 2, portatil: 2, bolsillo: 1, heltec: 0, lata: 0 }, band: { sub: 3, b24: 2 }, extra: { gps: true, power: true }, level: 1, tested: true },
    preset: a => ({
      ...(a.band === 'b24' ? { ver: 'v221', radio: 'e28' } : {}),
      ...(a.use === 'fijo' ? { power: 'hat' } : {}),
      ...(a.extras.includes('gps') ? { gps: 1 } : {}),
    }),
  },
  {
    id: 'micro',
    name: 'Albatastic Micro',
    author: { name: 'sqtactical', url: 'https://github.com/sqtactical' },
    desc: tr('La más pequeña de la familia: E22/E22P y Pro Micro para nodos de bolsillo.', 'The smallest of the family: E22/E22P and Pro Micro for pocket nodes.'),
    thumb: 'boards/micro/assets/v10_top.png',
    load: () => import('./micro/board.js'),
    spec: {
      size: '39 × 25 mm', shape: tr('Rectangular (tamaño del E22)', 'Rectangular (E22 size)'), radios: 'E22P, E22',
      b24: false, power: tr('Batería 1S directa', 'Direct 1S battery'), solar: false, gps: tr('V1.1: opcional, cableado a pads', 'V1.1: optional, wired to pads'), sensor: false,
      screen: false, pm: tr('Con pines por abajo', 'On headers, bottom side'), level: tr('Fácil', 'Easy'),
      status: tr('V1.0 testeada', 'V1.0 tested'), ideal: tr('Nodo de bolsillo con 1 W', 'Pocket node with 1 W'),
    },
    fit: { use: { fijo: 0, portatil: 3, bolsillo: 3, heltec: 0, lata: 0 }, band: { sub: 3, b24: 0 }, extra: { gps: true, power: true }, level: 1, tested: true },
    preset: a => (a.extras.includes('gps') ? { ver: 'v11', gps: 1 } : {}),
  },
  {
    id: 'schoka',
    name: 'Scho Ka Mesh',
    author: { name: 'sqtactical', url: 'https://github.com/sqtactical' },
    desc: tr('PCB circular para latas de Scho-Ka-Kola, con GPS, BME280 y radios intercambiables.', 'Round PCB for Scho-Ka-Kola tins, with GPS, BME280 and swappable radios.'),
    thumb: 'boards/schoka/assets/v10_top.png',
    load: () => import('./schoka/board.js'),
    spec: {
      size: 'Ø 85 mm', shape: tr('Circular (lata Scho-Ka-Kola)', 'Round (Scho-Ka-Kola tin)'), radios: 'E22P, E22, E80, E28, HT-RA62',
      b24: true, power: tr('LiPo plana 1S + BMS', 'Flat 1S LiPo + BMS'), solar: false, gps: tr('ATGM336H opcional', 'Optional ATGM336H'),
      sensor: tr('BME280 opcional', 'Optional BME280'), screen: false, pm: tr('Con pines, arriba', 'On headers, top side'),
      level: tr('Media', 'Medium'), status: tr('V1.0 sin testear', 'V1.0 untested'), ideal: tr('Nodo portátil robusto dentro de una lata', 'Rugged portable node inside a tin'),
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
    author: { name: 'sqtactical', url: 'https://github.com/sqtactical' },
    desc: tr('FakeTec con E28 a 2.4 GHz en formato Heltec.', 'FakeTec with a 2.4 GHz E28 in the Heltec form factor.'),
    thumb: 'boards/faketec24/assets/v21_top.png',
    load: () => import('./faketec24/board.js'),
    spec: {
      size: '25 × 52 mm', shape: tr('Formato Heltec V3', 'Heltec V3 form factor'), radios: 'E28-2G4M27SX',
      b24: true, power: tr('LiPo 1S (como un Heltec)', '1S LiPo (like a Heltec)'), solar: false, gps: false, sensor: false,
      screen: tr('OLED SSD1306 opcional', 'Optional SSD1306 OLED'), pm: tr('Directo o con hembras de perfil bajo', 'Direct or on low-profile female headers'),
      level: tr('Media (E28 de paso fino)', 'Medium (fine-pitch E28)'), status: tr('V2.1 por testear', 'V2.1 untested'), ideal: tr('Nodo 2.4 GHz en cajas de Heltec', '2.4 GHz node in Heltec cases'),
    },
    fit: { use: { fijo: 0, portatil: 3, bolsillo: 2, heltec: 3, lata: 0 }, band: { sub: 0, b24: 3 }, extra: { screen: true }, level: 2 },
    preset: a => (a.extras.includes('screen') ? { oled: 1 } : {}),
  },
  {
    id: 'faketec58',
    name: 'FakeTec 5.8G',
    author: { name: 'sqtactical', url: 'https://github.com/sqtactical' },
    desc: tr('Experimental: FakeTec con radio FSK de 5,8 GHz. Aún sin firmware.', 'Experimental: FakeTec with a 5.8 GHz FSK radio. No firmware yet.'),
    thumb: 'boards/faketec58/assets/v10_top.png',
    load: () => import('./faketec58/board.js'),
    spec: {
      size: '25 × 52 mm', shape: tr('Formato Heltec V3', 'Heltec V3 form factor'), radios: 'VG6244S580X0M1(-IPEX)',
      b24: false, power: tr('LiPo 1S con boost a 5 V', '1S LiPo with 5 V boost'), solar: false, gps: tr('Opcional', 'Optional'), sensor: false,
      screen: tr('OLED SSD1306 opcional', 'Optional SSD1306 OLED'), pm: tr('Directo o con hembras de perfil bajo', 'Direct or on low-profile female headers'),
      level: tr('Avanzada (experimental, sin firmware)', 'Advanced (experimental, no firmware)'), status: tr('V1.0 sin testear', 'V1.0 untested'), ideal: tr('Desarrollar el firmware a 5,8 GHz', 'Developing 5.8 GHz firmware'),
    },
    // sin firmware: el asistente no la puntúa por uso ni banda, para no recomendarla como nodo
    fit: { use: { fijo: 0, portatil: 0, bolsillo: 0, heltec: 0, lata: 0 }, band: { sub: 0, b24: 0 }, extra: {}, level: 3 },
    preset: a => (a.extras.includes('screen') ? { oled: 1 } : {}),
  },
  {
    id: 'albapipe',
    name: 'AlbaPipe',
    author: { name: 'miguelleonmanzano', url: 'https://github.com/miguelleonmanzano' },
    desc: tr('Nodo solar alargado para tubo PVC Ø50: E22/E22P, GPS con boost propio, watchdog y 1S3P de 18650.', 'Long solar node for a Ø50 PVC tube: E22/E22P, GPS with its own boost, watchdog and a 1S3P 18650 pack.'),
    thumb: 'boards/albapipe/assets/v22_top.png',
    load: () => import('./albapipe/board.js'),
    spec: {
      size: '40 × 303 mm', shape: tr('Alargada (tubo PVC Ø50)', 'Elongated (Ø50 PVC tube)'), radios: 'E22P, E22 (868 MHz)',
      b24: false, power: tr('Hasta 3 × 18650 (1S3P) con BMS 1S', 'Up to 3 × 18650 (1S3P) with 1S BMS'), solar: tr('Integrado (CN3791 MPPT)', 'Built in (CN3791 MPPT)'),
      gps: tr('GY-NEO6MV2 opcional, con boost propio', 'Optional GY-NEO6MV2, with its own boost'), sensor: tr('BME280 e INA219 opcionales', 'Optional BME280 and INA219'), screen: false,
      pm: tr('Con pines o zócalo, arriba', 'On headers or socket, top side'), level: tr('Alta', 'High'), status: tr('V2 testada', 'V2 tested'),
      ideal: tr('Nodo fijo solar autónomo en tubo estanco', 'Autonomous solar fixed node in a sealed tube'),
    },
    fit: { use: { fijo: 3, portatil: 0, bolsillo: 0, heltec: 0, lata: 0 }, band: { sub: 3, b24: 0 }, extra: { gps: true, bme: true, power: true }, level: 3, tested: true },
    preset: a => ({ ...(a.extras.includes('gps') ? { gps: 1 } : {}), ...(a.extras.includes('bme') ? { bme: 1 } : {}) }),
  },
  {
    id: 'albatasticpro',
    name: 'Albatastic PRO',
    author: { name: 'EmilioAL-Git (@Sremylio)', url: 'https://github.com/EmilioAL-Git' },
    desc: tr('Nodo modular "Choose your fighter" para caja Famatel 3072: XIAO o Pro Micro, varias radios, carga solar, 2 × 18650 y watchdog. CC BY-NC 4.0.',
      'Modular "choose your fighter" node for the Famatel 3072 box: XIAO or Pro Micro, several radios, solar charging, 2 × 18650 and watchdog. CC BY-NC 4.0.'),
    thumb: 'boards/albatasticpro/assets/v12_top.png',
    load: () => import('./albatasticpro/board.js'),
    spec: {
      size: tr('105 × 120 mm · Mini: 100 × 100 mm', '105 × 120 mm · Mini: 100 × 100 mm'), shape: tr('Rectangular (caja Famatel 3072)', 'Rectangular (Famatel 3072 box)'), radios: 'E22P, E22, HT-RA62, RA-01, E80',
      b24: tr('Con E80', 'With E80'), power: tr('2 × 18650 (Mini: 1) con BMS y fusibles', '2 × 18650 (Mini: 1) with BMS and fuses'),
      solar: tr('CN3791, CN3065, SD05CRMA o SD30CRMA · Mini: también CN3795', 'CN3791, CN3065, SD05CRMA or SD30CRMA · Mini: also CN3795'), gps: tr('Opcional (con XIAO, sin I²C)', 'Optional (no I²C with the XIAO)'),
      sensor: tr('BME280/680, AHT20 e INA219 opcionales', 'Optional BME280/680, AHT20 and INA219'), screen: tr('OLED SSD1306 opcional', 'Optional SSD1306 OLED'),
      pm: tr('XIAO plano o Pro Micro con pines', 'Flat XIAO or Pro Micro on headers'), level: tr('Media-alta', 'Medium-high'), status: tr('V1.2 testeada', 'V1.2 tested'),
      ideal: tr('Nodo fijo solar muy configurable', 'Highly configurable solar fixed node'),
    },
    fit: { use: { fijo: 3, portatil: 0, bolsillo: 0, heltec: 0, lata: 0 }, band: { sub: 3, b24: 1 }, extra: { gps: true, bme: true, screen: true, power: true }, level: 3, tested: true },
    preset: a => ({
      ...(a.band === 'b24' ? { radio: 'e80' } : {}),
      ...(a.extras.includes('gps') ? { gps: 1 } : {}),
      // GPS + I2C a la vez sólo con el Pro Micro
      ...(a.extras.includes('gps') && (a.extras.includes('bme') || a.extras.includes('screen')) ? { mcu: 'promicro' } : {}),
      ...(a.extras.includes('bme') ? { sensor: 'bme280' } : {}),
      ...(a.extras.includes('screen') ? { oled: 1 } : {}),
    }),
  },
  {
    id: 'keimesh',
    name: 'KeiMesh',
    author: { name: 'valzzu', url: 'https://github.com/valzzu' },
    desc: tr('"Teléfono" LoRa con teclado T9 multitap, OLED de 1,3" y rueda de scroll: lee y escribe mensajes sin móvil.',
      'LoRa "phone" with a multi-tap T9 keypad, a 1.3" OLED and a scroll wheel: read and write messages without a phone.'),
    thumb: 'boards/keimesh/assets/v01_top.png',
    load: () => import('./keimesh/board.js'),
    spec: {
      size: '39 × 101 mm', shape: tr('Alargada (teléfono T9)', 'Elongated (T9 phone)'), radios: 'Elecrow LR1262 (SX1262)',
      b24: false, power: tr('LiPo 1S con protección (DW01A)', '1S LiPo with protection (DW01A)'), solar: false, gps: false, sensor: false,
      screen: tr('OLED SH1106 1,3" + teclado T9', '1.3" SH1106 OLED + T9 keypad'), pm: tr('Con pines, abajo', 'On headers, bottom side'),
      level: tr('Media con PCBA · alta a mano', 'Medium with PCBA · high by hand'), status: tr('V0.1 testeada', 'V0.1 tested'),
      ideal: tr('Mensajería de bolsillo sin móvil', 'Pocket messaging without a phone'),
    },
    fit: { use: { fijo: 0, portatil: 3, bolsillo: 2, heltec: 0, lata: 0 }, band: { sub: 3, b24: 0 }, extra: { screen: true }, level: 2, tested: true },
    preset: () => ({}),
  },
  {
    id: 'faketec',
    name: 'FakeTec V3',
    author: { name: 'gargomoma', url: 'https://github.com/gargomoma' },
    desc: tr('La FakeTec original: nodo nRF52 barato con formato Heltec y HT-RA62 o RA-01SH.', 'The original FakeTec: a low-cost nRF52 node in the Heltec form factor with an HT-RA62 or RA-01SH.'),
    thumb: 'boards/faketec/assets/v3_top.png',
    load: () => import('./faketec/board.js'),
    spec: {
      size: '25 × 52 mm', shape: tr('Formato Heltec V3', 'Heltec V3 form factor'), radios: 'HT-RA62, RA-01SH',
      b24: false, power: tr('LiPo 1S (como un Heltec)', '1S LiPo (like a Heltec)'), solar: false, gps: false, sensor: false,
      screen: tr('OLED SSD1306 opcional', 'Optional SSD1306 OLED'), pm: tr('Directo o con hembras de perfil bajo', 'Direct or on low-profile female headers'),
      level: tr('Fácil', 'Easy'), status: tr('V3 (recomendada por su autor)', 'V3 (recommended by its author)'), ideal: tr('Nodo económico en cajas de Heltec', 'Low-cost node in Heltec cases'),
    },
    fit: { use: { fijo: 0, portatil: 3, bolsillo: 2, heltec: 3, lata: 0 }, band: { sub: 3, b24: 0 }, extra: { screen: true }, level: 1 },
    preset: a => (a.extras.includes('screen') ? { oled: 1 } : {}),
  },
  {
    id: 'xiaowa',
    name: 'xiaoWa',
    author: { name: 'gargomoma', url: 'https://github.com/gargomoma' },
    desc: tr('Nodo de 1 W muy estrecho, pensado para tubo de 32 mm o nodos ocultos.', 'A very narrow 1 W node, meant for 32 mm tube or hidden nodes.'),
    thumb: 'boards/xiaowa/assets/v1104_top.png',
    load: () => import('./xiaowa/board.js'),
    spec: {
      size: tr('25 × 60 mm (E80: 25 × 54)', '25 × 60 mm (E80: 25 × 54)'), shape: tr('Alargada y estrecha', 'Long and narrow'), radios: 'E22P, E22, E80',
      b24: tr('Con E80', 'With E80'), power: tr('Batería 1S + boost HW-085', '1S battery + HW-085 boost'), solar: tr('SD05CRMA opcional', 'Optional SD05CRMA'),
      gps: tr('Opcional, con MOSFET', 'Optional, with MOSFET'), sensor: false, screen: tr('OLED SSD1306 opcional', 'Optional SSD1306 OLED'),
      pm: tr('Directo, arriba', 'Direct, top side'), level: tr('Media', 'Medium'), status: tr('2025-11-04 testeada', '2025-11-04 tested'),
      ideal: tr('Nodo de 1 W escondido o en tubo', 'Hidden or in-tube 1 W node'),
    },
    fit: { use: { fijo: 2, portatil: 2, bolsillo: 2, heltec: 1, lata: 0 }, band: { sub: 3, b24: 1 }, extra: { gps: true, screen: true, power: true }, level: 2, tested: true },
    preset: a => ({
      ...(a.band === 'b24' ? { radio: 'e80' } : {}),
      ...(a.extras.includes('gps') ? { gps: 1 } : {}),
      ...(a.extras.includes('screen') ? { oled: 1 } : {}),
    }),
  },
];

// Filas de la comparativa: [clave de spec, etiqueta]
export const COMPARE = [
  ['ideal', tr('Ideal para', 'Best for')], ['size', tr('Tamaño', 'Size')], ['shape', tr('Forma', 'Shape')], ['radios', tr('Radios', 'Radios')],
  ['b24', '2.4 GHz'], ['power', tr('Alimentación', 'Power')], ['solar', 'Solar'], ['gps', 'GPS'],
  ['sensor', tr('Sensor ambiental', 'Environment sensor')], ['screen', tr('Pantalla', 'Screen')], ['pm', 'Pro Micro'],
  ['level', tr('Dificultad', 'Difficulty')], ['status', tr('Estado', 'Status')],
];
