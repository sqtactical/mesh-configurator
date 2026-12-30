// Placa: FakeTec 5.8G (https://github.com/sqtactical/FakeTec_5.8G)
// Formato Heltec V3 con Vollgo VG6244S580X0M1-IPEX. Coordenadas en mm del Gerber de EasyEDA.
import { tr, AE, REGULATORS, DIVIDERS, BUY, G, T, radioStep, dividerRows } from '../common.js';

export const META = {
  id: 'faketec58',
  name: 'FakeTec 5.8G',
  source: { label: 'sqtactical/FakeTec_5.8G', url: 'https://github.com/sqtactical/FakeTec_5.8G' },
};
export const BOOL_KEYS = ['gps', 'socket', 'oled'];
export const PHOTOS = {};

const PM = [94.63, -139.48, 112.63, -105.88];
const PARTS = {
  M1: { kind: 'radio', rect: [95.28, -105.7, 111.98, -83.7], h: 2.4, smdPins: true, label: 'VG6244S580X0M1-IPEX' },
  U2_SOCKET: { kind: 'femaleHeaders', rect: PM, pinsFrom: 'U2', h: 4.6, label: tr('Tiras hembra de perfil bajo (zócalo)', 'Low-profile female headers (socket)') },
  U2: { kind: 'promicro', rect: PM, rot: 90, direct: true, socketH: 4.9, label: 'nRF52840 Pro Micro' },
  U8: { kind: 'boost', variant: 'hw085', title: 'BOOST 5V', rect: [97.75, -125.7, 108.75, -103.9], side: 'B', lift: 0, smdPins: true, label: 'U8 · Boost HW-085' },
  R1: { kind: 'resistor', rect: [101.05, -94.61, 102.65, -91.06], side: 'B', rot: 90, pinsFrom: '1004', label: tr('Divisor batería (1004)', 'Battery divider (1004)') },
  R2: { kind: 'resistor', rect: [104.61, -94.61, 106.21, -91.06], side: 'B', rot: 90, pinsFrom: '6803', label: tr('Divisor batería (6803)', 'Battery divider (6803)') },
  Q2: { kind: 'sot23', rect: [101.62, -101.78, 104.62, -98.88], side: 'B', label: tr('Q2 · MOSFET de encendido del GPS', 'Q2 · GPS power MOSFET') },
  U4: { kind: 'resistor', rect: [99.28, -101.98, 100.88, -98.43], side: 'B', rot: 90, text: '103', label: tr('U4 · 10 kΩ del GPS (103)', 'U4 · GPS 10 kΩ (103)') },
  RESET: { kind: 'button', rect: [91.51, -131.79, 94.41, -127.79], rot: 90, label: 'RST · Reset' },
  BUTTON: { kind: 'button', rect: [112.85, -131.79, 115.75, -127.79], rot: 90, label: tr('USR · Botón de usuario', 'USR · User button') },
  OLED1: { kind: 'oled', rect: [89.7, -124.39, 116.4, -97.09], label: 'OLED SSD1306 0.96"' },
};

export const VERSIONS = {
  v10: { name: 'V1.0', note: tr('V1.0: experimental. Nadie la ha montado todavía y aún no hay firmware para su radio.', 'V1.0: experimental. Nobody has built it yet and there is no firmware for its radio.'),
    tex: 'boards/faketec58/assets/v10', parts: PARTS, radios: ['vg6244', 'vg6244ant'] },
};

const RADIO = {
  vg6244: { name: 'Vollgo VG6244S580X0M1-IPEX', ipex: true, link: 'https://www.lcsc.com/product-detail/C7465093.html', mark: 'VG6244S580X0M1-IPEX',
    desc: tr('A5133, FSK a 5,8 GHz. Antena externa por IPEX.', 'A5133, 5.8 GHz FSK. External antenna over IPEX.') },
  vg6244ant: { name: 'Vollgo VG6244S580X0M1', ipex: false, link: 'https://www.lcsc.com/product-detail/C3097706.html', mark: 'VG6244S580X0M1',
    desc: tr('A5133, FSK a 5,8 GHz. Con las antenas impresas en el módulo.', 'A5133, 5.8 GHz FSK. With the antennas printed on the module.') },
};const NO_FW = tr('Aún no hay firmware para esta placa: Meshtastic y Reticulum no admiten su radio.', 'There is no firmware for this board yet: Meshtastic and Reticulum do not support its radio.');

export const DEFAULTS = { ver: 'v10', radio: 'vg6244', gps: false, socket: false, oled: false };

export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c, ver: 'v10' };
  if (!RADIO[cfg.radio]) cfg.radio = 'vg6244';
  return cfg;
}

export function form() {
  return [
    { key: 'radio', label: 'Radio', type: 'cards', options: VERSIONS.v10.radios.map(k => [k, RADIO[k]]) },
    { type: 'checks', items: [
      { key: 'oled', label: tr('Pantalla OLED SSD1306', 'SSD1306 OLED screen') },
      { key: 'gps', label: tr('GPS (con MOSFET de encendido y 10 kΩ)', 'GPS (with power MOSFET and 10 kΩ)') },
      { key: 'socket', label: tr('Pro Micro desmontable (hembras de perfil bajo)', 'Removable Pro Micro (low-profile female headers)') },
    ], hint: `${VERSIONS.v10.note} ${NO_FW}` },
  ];
}

export function partOverrides(cfg) {
  const r = RADIO[cfg.radio];
  return { R1: { text: DIVIDERS.r680k.c1 }, R2: { text: DIVIDERS.r680k.c2 }, M1: { text: [r.mark], label: r.mark } };
}

export function buildBOM(cfg) {
  const r = RADIO[cfg.radio];
  const rows = [
    { group: G.base, ref: 'U2', name: 'nRF52840 Pro Micro / SuperMini', qty: 1, link: AE('1005009116054547'),
      note: tr('Comprueba que arranca antes de soldarlo.', 'Check that it boots before soldering it.') },
  ];
  if (cfg.socket) rows.push({ group: G.base, ref: 'U2', name: tr('Tiras hembra de perfil bajo 2,54 mm × 13', '2.54 mm low-profile female headers × 13'), qty: 2, link: null,
    note: tr('Opcional: Pro Micro desmontable.', 'Optional: removable Pro Micro.') });
  rows.push(...dividerRows(DIVIDERS.r680k, 'R1, R2'),
    { group: G.base, ref: 'RST, USR', name: tr('Pulsador SMD 3×4×2 mm (2 pines)', '3×4×2 mm SMD push button (2 pins)'), qty: 2, link: BUY.button, note: tr('Reset y botón de usuario.', 'Reset and user button.') },
    { group: G.radio, ref: 'M1', name: r.name, qty: 1, link: r.link, note: r.desc },
    ...(r.ipex ? [{ group: G.radio, ref: '—', name: tr('Antena 5,8 GHz + pigtail IPEX', '5.8 GHz antenna + IPEX pigtail'), qty: 1, link: null,
      note: tr('Imprescindible. Una de 2,4 GHz o sub-GHz no sirve.', 'Essential. A 2.4 GHz or sub-GHz one will not do.') }] : []),
    { group: G.reg, ref: 'U8', name: 'Boost HW-085 (MT3608)', qty: 1, link: REGULATORS.hw085.link,
      note: tr('Tiene que dar 5 V: la radio admite de 4,5 a 5,2 V.', 'It must output 5 V: the radio takes 4.5 to 5.2 V.') },
  );
  if (cfg.oled) rows.push({ group: G.opt, ref: 'OLED1', name: tr('Pantalla OLED SSD1306 I2C 0.96"', '0.96" I2C SSD1306 OLED screen'), qty: 1, link: BUY.oled,
    note: tr('Con cinta Kapton debajo.', 'With Kapton tape underneath.') });
  if (cfg.gps) rows.push(
    { group: G.gps, ref: '—', name: tr('Módulo GPS UART', 'UART GPS module'), qty: 1, link: null,
      note: tr('Recibe la tensión de la batería: comprueba que el tuyo la admite.', 'It gets the battery voltage: check that yours accepts it.') },
    { group: G.gps, ref: 'Q2', name: tr('MOSFET SI2312 (canal N, SOT-23)', 'SI2312 MOSFET (N-channel, SOT-23)'), qty: 1, link: AE('1005004676217612'),
      note: tr('Permite al firmware apagar el GPS.', 'Lets the firmware turn the GPS off.') },
    { group: G.gps, ref: 'U4', name: tr('Resistencia 1206 10 kΩ (103)', '1206 10 kΩ resistor (103)'), qty: 1, link: BUY.res1206,
      note: tr('Mantiene el MOSFET apagado mientras arranca el Pro Micro.', 'Keeps the MOSFET off while the Pro Micro boots.') });
  rows.push({ group: G.power, ref: '—', name: T.bat1s, qty: 1, link: null, note: tr('A B+ y B−. El boost pide unos 0,7 A a máxima potencia (estimado).', 'To B+ and B−. The boost draws about 0.7 A at full power (estimate).') });
  return rows;
}

export function buildSteps(cfg) {
  const d = DIVIDERS.r680k, r = RADIO[cfg.radio];
  const antenna = r.ipex
    ? tr('Nunca enciendas sin la antena de 5,8 GHz conectada: puedes quemar la radio.', 'Never power on without the 5.8 GHz antenna connected: you can destroy the radio.')
    : tr('No tapes la antena impresa con metal ni con la batería: se pierde casi todo el alcance.', 'Do not cover the printed antenna with metal or the battery: you lose almost all the range.');
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  add({ title: T.before, text: tr('Antes de soldar el boost, conéctalo a la batería y mide su salida: tiene que dar 5 V. Si es ajustable, ajústalo ahora. Nadie ha montado aún esta placa: comprueba cada paso con el multímetro.',
    'Before soldering the boost, connect it to the battery and measure its output: it must give 5 V. If it is adjustable, set it now. Nobody has built this board yet: check each step with a multimeter.'),
    warn: [NO_FW, antenna] });
  add(radioStep(r, 'M1', { photo: undefined,
    text: tr('Suelda el módulo por la cara de arriba, con el extremo de la antena sobresaliendo de la placa, lejos del Pro Micro. Su pin VCC cae en el pad marcado VIN.',
      'Solder the module on the top side, with the antenna end sticking out past the board, away from the Pro Micro. Its VCC pin lands on the pad marked VIN.'),
    warn: [tr('Fíjate bien en la orientación y en que quede centrado en los pads antes de aplicar calor.', 'Check the orientation carefully and make sure it is centred on the pads before applying heat.'), antenna],
    tips: [
      tr('Placa caliente (recomendado): pasta en los pads, alinea el módulo y calienta mientras la cara de abajo está vacía.', 'Hot plate (recommended): paste on the pads, align the module and heat while the bottom side is still empty.'),
      tr('Pad a pad: fija dos esquinas opuestas, mucho flux y suelda el resto; ayuda precalentar a 80-90 °C.', 'Pad by pad: tack two opposite corners, plenty of flux and solder the rest; preheating to 80-90 °C helps.'),
      tr('Es sensible a la estática: no toques los pads con las manos.', 'It is static sensitive: do not touch the pads with bare hands.'),
    ] }));
  add({ title: 'Pro Micro nRF52840', targets: cfg.socket ? ['U2_SOCKET', 'U2'] : ['U2'],
    text: cfg.socket
      ? tr('Suelda las tiras hembra de perfil bajo a la placa y encaja el Pro Micro con el USB-C hacia el borde inferior.', 'Solder the low-profile female headers to the board and plug in the Pro Micro with the USB-C towards the bottom edge.')
      : tr('Suelda el Pro Micro a la placa con el USB-C hacia el borde inferior.', 'Solder the Pro Micro onto the board with the USB-C towards the bottom edge.') });
  add({ title: T.dividerStep, side: 'B', targets: ['R1', 'R2'], text: tr(`Suelda ${d.r1} en el pad 1004 y ${d.r2} en el 6803 (1206), por la cara de abajo.`, `Solder ${d.r1} on the 1004 pad and ${d.r2} on the 6803 one (1206), on the bottom side.`) });
  if (cfg.gps) add({ title: tr('Encendido del GPS (Q2 y 10 kΩ)', 'GPS power switch (Q2 and 10 kΩ)'), side: 'B', targets: ['Q2', 'U4'],
    text: tr('En la zona marcada GPS, suelda el MOSFET Q2 y su resistencia de 10 kΩ (103).', 'In the area marked GPS, solder the Q2 MOSFET and its 10 kΩ (103) resistor.') });
  add({ title: 'Boost HW-085 (U8)', side: 'B', targets: ['U8'],
    text: tr('Suelda el boost ya probado: IN+ e IN− en los dos pads más cercanos al USB (IN+ es B+), OUT+ y OUT− en los dos más cercanos a la radio (OUT+ es VIN).',
      'Solder the boost you have already tested: IN+ and IN− on the two pads nearest the USB (IN+ is B+), OUT+ and OUT− on the two nearest the radio (OUT+ is VIN).'),
    warn: [tr('Comprueba que su entrada y su salida coinciden con los pads antes de aplicar estaño.', 'Check that its input and output match the pads before applying solder.')] });
  add({ title: tr('Pulsadores RST y USR', 'RST and USR buttons'), targets: ['RESET', 'BUTTON'], text: tr('Suelda los dos pulsadores por la cara de arriba: reset y botón de usuario.', 'Solder the two buttons on the top side: reset and user button.') });
  if (cfg.oled) add({ title: tr('Pantalla OLED', 'OLED screen'), targets: ['OLED1'],
    text: tr('Suelda la OLED SSD1306 por sus 4 pines (GND, 3.3V, SCL, SDA), encima del Pro Micro.', 'Solder the SSD1306 OLED by its 4 pins (GND, 3.3V, SCL, SDA), above the Pro Micro.'),
    warn: [tr('Algunas pantallas llevan GND y VCC cambiados: compruébalo. Pon cinta Kapton o aislante debajo.', 'Some screens have GND and VCC swapped: check it. Put Kapton or insulating tape underneath.')] });
  if (cfg.gps) add({ title: tr('Cablear el GPS', 'Wire up the GPS'), side: 'B',
    text: tr('El negativo del GPS va al pad junto al MOSFET y el positivo al pad grande BAT+. Los datos van a los agujeros GPS TX y GPS RX.',
      'The GPS negative goes to the pad next to the MOSFET and its positive to the large BAT+ pad. Data goes to the GPS TX and GPS RX holes.'),
    warn: [tr('El GPS recibe la tensión de la batería (hasta 4,2 V): comprueba que la admite.', 'The GPS gets the battery voltage (up to 4.2 V): check that it accepts it.')] });
  add({ title: T.finalCheck,
    text: tr(`Comprueba que no hay cortos entre GND y B+, 3.3V o VIN. ${r.ipex ? 'Conecta la antena de 5,8 GHz, después' : 'Conecta'} la batería (positivo a B+, negativo a B−) y mide 5 V en el pad VIN.`,
      `Check that there are no shorts between GND and B+, 3.3V or VIN. ${r.ipex ? 'Connect the 5.8 GHz antenna, then' : 'Connect'} the battery (positive to B+, negative to B−) and measure 5 V on the VIN pad.`),
    warn: [antenna, NO_FW] });
  return S;
}

export function partsUsed(cfg) {
  const p = ['M1', 'U2', 'R1', 'R2', 'U8', 'RESET', 'BUTTON'];
  if (cfg.socket) p.push('U2_SOCKET');
  if (cfg.gps) p.push('Q2', 'U4');
  if (cfg.oled) p.push('OLED1');
  return p;
}
