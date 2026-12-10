// Piezas, compras y pasos comunes a varias placas (familia Albatastic, Scho Ka Mesh, FakeTec).
// Cada placa importa lo que necesita; ninguna está obligada a usarlo.
// Textos: tr('español', 'English') (ver js/i18n.js).
import { tr, lang } from '../js/i18n.js';
export { tr };

export const AE = id => `https://${lang === 'es' ? 'es' : 'www'}.aliexpress.com/item/${id}.html`;

// power: '5V' (raíl de 5 V, boost recomendado), '3V3' (del Pro Micro), 'E28' (QRP o buck-boost a 3.3 V)
export const RADIOS = {
  e22p: { name: 'E22P', power: '5V', bands: true, link: AE('1005010297548005'),
    mark: b => ['EBYTE', b === 'a' ? 'E22P-433M30S' : 'E22P-868M30S', 'SX1262'],
    desc: tr('SX1262/SX1268. Máximo alcance y potencia LoRa (433/868/915).', 'SX1262/SX1268. Maximum LoRa range and power (433/868/915).') },
  e22: { name: 'E22', power: '5V', bands: true, link: AE('1005009741346732'),
    mark: b => ['EBYTE', b === 'a' ? 'E22-900M30S' : 'E22-170M30S', 'SX1262'],
    desc: tr('SX1262/SX1268. Sin filtros integrados, disponible en más bandas.', 'SX1262/SX1268. No built-in filters, available in more bands.') },
  e80: { name: 'E80', power: '3V3', link: AE('1005009119868850'), mark: () => ['EBYTE', 'E80', 'LR1121'],
    desc: tr('LoRa de bajo consumo (433/868 MHz y 2.4 GHz). Sin regulador externo.', 'Low-power LoRa (433/868 MHz and 2.4 GHz). No external regulator.') },
  e28: { name: 'E28-2G4M27SX', power: 'E28', link: AE('1005010288386483'), mark: () => ['EBYTE', 'E28-2G4M27SX', 'SX1281'],
    desc: tr('LoRa 2.4 GHz (+27 dBm). Necesita el firmware modificado de la placa.', '2.4 GHz LoRa (+27 dBm). Needs the board\'s modified firmware.') },
  ra62: { name: 'HT-RA62', power: '3V3', link: AE('1005008363549136'), mark: () => ['HT-RA62', 'SX1262'],
    desc: tr('Ultra-compacto y de bajo consumo, SX1262 (QRP).', 'Ultra-compact and low-power, SX1262 (QRP).') },
};
export const is24 = radio => radio === 'e28';

export const BANDS = {
  a: { name: 'E22-400 / E22P-433 / E22-900', net: 'RXEN' },
  b: { name: 'E22P-868 / E22-170', net: '3V3' },
};

export const REGULATORS = {
  none: { name: tr('Sin regulador', 'No regulator'), link: null,
    desc: tr('La radio se alimenta de los 3.3 V del Pro Micro.', 'The radio runs from the Pro Micro\'s 3.3 V.') },
  direct: { name: tr('Directo a batería / 5 V', 'Direct from battery / 5 V'), link: null,
    desc: tr('La radio toma la tensión de la batería o de una fuente de 5 V. Con batería el E22 no llega a 1 W.',
      'The radio takes the battery voltage or a 5 V supply. On battery the E22 does not reach 1 W.') },
  qrp: { name: tr('Modo QRP (sin regulador)', 'QRP mode (no regulator)'), link: null,
    desc: tr('El E28 usa los 3.3 V del Pro Micro. Baja potencia (~24 dBm).', 'The E28 uses the Pro Micro\'s 3.3 V. Low power (~24 dBm).') },
  minibb: { name: 'Mini Buck-Boost', adjustable: true, link: AE('1005011637436564'),
    desc: tr('Mini módulo: E22 a 5 V o E28 a 3.3 V (potencia completa).', 'Mini module: E22 at 5 V or E28 at 3.3 V (full power).') },
  boost3a: { name: 'Boost 5V 3A', link: AE('1005008051438437'), desc: tr('Elevador a 5 V para E22/E22P.', '5 V step-up for E22/E22P.') },
  hw085: { name: 'MT3608 / HW-085', link: AE('1005007013856492'),
    desc: tr('Mini boost a 5 V para E22/E22P. Ideal en nodos a batería.', 'Mini 5 V boost for E22/E22P. Ideal for battery nodes.') },
  tps: { name: 'TPS63020 / TPS63802', adjustable: true, link: AE('1005008099216597'),
    desc: tr('Buck-boost: 5 V para E22 o 3.3 V para E28.', 'Buck-boost: 5 V for E22 or 3.3 V for E28.') },
};

export const DIVIDERS = {
  r680k: { name: '1 MΩ + 680 kΩ', r1: '1M (1004)', r2: '680K (6803)', c1: '1004', c2: '6803' },
  r1m: { name: '2 × 1 MΩ', r1: '1M (1004)', r2: '1M (1004)', c1: '1004', c2: '1004' },
};

export const BUY = {
  promicro: AE('1005007383375306'),
  res1206: AE('1005002991902748'),
  button: AE('4001125532910'),
  switch: AE('1005006143122311'),
  tant100: AE('1005005601758490'),
  bme: AE('1005002963592665'),
  gps: AE('1005009691244562'),
  bms: AE('1005008217119006'),
  oled: AE('1005005970901119'),
  ant24: AE('1005004598468979'),
};

export const SAFETY = tr('NUNCA enciendas ni transmitas sin la antena conectada: dañarás el amplificador.',
  'NEVER power on or transmit without the antenna connected: you will damage the amplifier.');

// Grupos del BOM
export const G = {
  base: tr('Base', 'Base'), radio: 'Radio', reg: tr('Regulador', 'Regulator'), opt: tr('Opcional', 'Optional'),
  power: tr('Energía', 'Power'), solar: 'Solar', hat: tr('Hat solar', 'Solar hat'), gps: 'GPS',
};

// Filas y textos que se repiten en varias placas
export const T = {
  before: tr('Antes de empezar', 'Before you start'),
  finalCheck: tr('Verificación final', 'Final check'),
  dividerNote: tr('Divisor de tensión de batería.', 'Battery voltage divider.'),
  essential: tr('Imprescindible antes de encender.', 'Required before powering on.'),
  comesWithPM: tr('Suelen venir con el Pro Micro.', 'Usually included with the Pro Micro.'),
  optional: tr('Opcional.', 'Optional.'),
  polarized: tr('Polarizado.', 'Polarized.'),
  resetBtn: tr('Pulsador SMD de reset', 'SMD reset button'),
  onOff: tr('Interruptor ON/OFF', 'ON/OFF switch'),
  bme: tr('Módulo BME280 (4 pines)', 'BME280 module (4 pins)'),
  bmeNote: tr('Temperatura, humedad y presión.', 'Temperature, humidity and pressure.'),
  bmeStep: tr('Sensor BME280', 'BME280 sensor'),
  bat1s: tr('Batería Li-ion / LiPo 1S', '1S Li-ion / LiPo battery'),
  batPads: tr('Al pad 5V (+) y GND (−); y a BAT para medirla.', 'To the 5V (+) and GND (−) pads, and to BAT to measure it.'),
  ant: tr('Antena de la banda de tu radio + pigtail', 'Antenna for your radio\'s band + pigtail'),
  ant24: tr('Antena 2.4 GHz + pigtail', '2.4 GHz antenna + pigtail'),
  socketOpt: tr('Pro Micro desmontable (zócalo)', 'Removable Pro Micro (socket)'),
  dividerField: tr('Divisor de batería', 'Battery divider'),
  verField: tr('Versión de PCB', 'PCB version'),
  bandField: tr('Banda E22/E22P (selector)', 'E22/E22P band (selector)'),
  regField: tr('Regulador para la radio', 'Radio regulator'),
  dividerStep: tr('Resistencias del divisor', 'Divider resistors'),
  resetStep: tr('Botón de reset', 'Reset button'),
  selE22: tr('Selector E22 / E22P', 'E22 / E22P selector'),
  selE28: tr('Selector alimentación E28', 'E28 power selector'),
  maleHeaders: tr('Pines macho del Pro Micro', 'Pro Micro male headers'),
  spacer: tr('Separador de plástico de los pines', 'Plastic header spacer'),
  socket: tr('Tiras hembra (zócalo)', 'Female headers (socket)'),
  tant: tr('Condensador de tántalo 100 µF', '100 µF tantalum capacitor'),
  tantStep: tr('Condensador C1 (tántalo 100 µF)', 'Capacitor C1 (100 µF tantalum)'),
  dividerLabel: tr('divisor batería', 'battery divider'),
  powerMon: tr('Alimentación y monitoreo', 'Power and monitoring'),
  noOneWatt: tr('Con la batería directa el E22 no llega a 1 W.', 'On a direct battery the E22 does not reach 1 W.'),
  e28fw: tr(' El E28 necesita el firmware modificado.', ' The E28 needs the modified firmware.'),
  usbEdge: tr('hacia el borde (como dibuja la serigrafía)', 'towards the edge (as drawn on the silkscreen)'),
  scratch: tr('Cuidado de no rayar las pistas.', 'Be careful not to scratch the traces.'),
  pinTrick: tr('Truco: corta 1 espadín y alinéalo primero con el primer agujero, que es más pequeño y entra ajustado.',
    'Trick: cut off 1 pin and line it up first with the first hole, which is smaller and a tight fit.'),
  e22Above: tr('El E22 ya está soldado arriba: las tiras entran por la cara de abajo.', 'The E22 is already soldered on top: the headers go in from the bottom side.'),
};

// Pasos del Pro Micro con tiras de pines (zócalo opcional).
// o.side: cara donde va el Pro Micro ('T' o 'B'); o.underWarn: aviso sobre la otra cara;
// o.rows: texto con los pines por fila; o.usb: hacia dónde va el USB-C; o.refs: nombres de las piezas.
// ---- GPS cableado a pads (Compact, Micro): MOSFET que corta la masa del GPS + 10 kΩ de pull-down ----
export const GPS_Q = (rect, extra = {}) => ({ kind: 'sot23', rect, side: 'B', label: tr('Q1 · MOSFET de encendido del GPS', 'Q1 · GPS power MOSFET'), ...extra });
export const GPS_R = (rect, extra = {}) => ({ kind: 'resistor', rect, side: 'B', text: '103', label: tr('R3 · 10 kΩ del GPS (103)', 'R3 · GPS 10 kΩ (103)'), ...extra });
export function gpsRows(pads) {
  return [
    { group: G.gps, ref: '—', name: tr('Módulo GPS ATGM336H (u otro UART a 9600)', 'ATGM336H GPS module (or another 9600 baud UART one)'), qty: 1, link: BUY.gps,
      note: tr(`Cableado a los pads ${pads}.`, `Wired to the ${pads} pads.`) },
    { group: G.gps, ref: 'Q1', name: tr('MOSFET canal N SOT-23 (AO3400 o similar)', 'SOT-23 N-channel MOSFET (AO3400 or similar)'), qty: 1, link: null,
      note: tr('Corta la masa del GPS: el firmware lo apaga para ahorrar batería.', 'Switches the GPS ground: the firmware turns it off to save battery.') },
    { group: G.gps, ref: 'R3', name: tr('Resistencia 10 kΩ (103)', '10 kΩ resistor (103)'), qty: 1, link: BUY.res1206,
      note: tr('Mantiene el MOSFET apagado mientras arranca el Pro Micro.', 'Keeps the MOSFET off while the Pro Micro boots.') },
  ];
}
export function gpsSteps(pads) {
  return [
    { title: tr('Encendido del GPS (Q1 y 10 kΩ)', 'GPS power switch (Q1 and 10 kΩ)'), side: 'B', targets: ['Q1', 'R3'],
      text: tr('Por la cara de abajo, suelda el MOSFET Q1 en su huella SOT-23 (sólo encaja de una forma: dos patas a un lado y una al otro) y la resistencia de 10 kΩ (103) a su lado.',
        'On the bottom side, solder the Q1 MOSFET on its SOT-23 footprint (it only fits one way: two legs on one side and one on the other) and the 10 kΩ (103) resistor next to it.'),
      tips: [tr('Sin ellos el GPS no recibe masa: si no vas a usar GPS, déjalos sin poner.', 'Without them the GPS gets no ground: if you are not using a GPS, leave them out.')] },
    { title: tr('Cablear el GPS', 'Wire up the GPS'), side: 'B', targets: [],
      text: tr(`Une el módulo GPS a los pads ${pads} con cables cortos. Cruza las señales: TX del GPS al pad RX y RX del GPS al pad TX.`,
        `Connect the GPS module to the ${pads} pads with short wires. Cross the signals: GPS TX to the RX pad and GPS RX to the TX pad.`),
      tips: [tr('Pega el GPS con la antena cerámica hacia el cielo y lejos de la antena LoRa.', 'Stick the GPS with its ceramic antenna facing the sky and away from the LoRa antenna.')] },
  ];
}

export function proMicroSteps(cfg, o) {
  const r = { pins: 'U5_PINS', spacer: 'U5_SPACER', socket: 'U5_SOCKET', pm: 'U5', ...o.refs };
  const side = o.side || 'T';
  const face = side === 'B' ? tr('la cara de abajo', 'the bottom side') : tr('la cara de arriba', 'the top side');
  const tag = cfg.socket ? tr('Pro Micro (zócalo)', 'Pro Micro (socket)') : 'Pro Micro';
  const S = [];
  S.push({ title: tr(`${tag} · colocar pines macho`, `${tag} · place the male headers`), side, targets: [r.pins, r.spacer], ghost: [r.pm], photo: 'pins',
    text: tr(`Prepara las tiras de pines macho (${o.rows}). Mételas por ${face} con el lado LARGO dentro de la PCB: el separador de plástico queda fuera y el lado corto hacia arriba. Apoya el Pro Micro encima del lado corto, sin soldar, para que haga de guía y las tiras queden alineadas.`,
      `Get the male header strips ready (${o.rows}). Insert them from ${face} with the LONG side into the PCB: the plastic spacer stays outside and the short side points up. Rest the Pro Micro on the short side, without soldering, so it acts as a guide and keeps the strips aligned.`),
    warn: o.underWarn ? [o.underWarn] : [],
    tips: o.tips || [] });
  S.push({ title: tr(`${tag} · soldar los pines a la placa`, `${tag} · solder the headers to the board`), side, targets: [r.pins], ghost: [r.pm], noDrop: true, sets: { pinsSoldered: true },
    text: tr(`Suelda las tiras SÓLO a la ${o.boardName} (por ${face}, en el hueco entre la PCB y el separador), NO al Pro Micro todavía. Estaña primero un pin de cada extremo, retira el Pro Micro y suelda el resto.`,
      `Solder the strips ONLY to the ${o.boardName} (from ${face}, in the gap between the PCB and the spacer), NOT to the Pro Micro yet. Tack one pin at each end first, remove the Pro Micro and solder the rest.`) });
  S.push({ title: tr(`${tag} · quitar el separador`, `${tag} · remove the spacer`), side, removes: [r.spacer], photo: 'spacer', sets: { spacerOff: true },
    text: tr('Quita los separadores de plástico negro haciendo palanca suave por los extremos con pinzas o alicates.', 'Remove the black plastic spacers by gently prying at the ends with tweezers or pliers.'),
    warn: [T.scratch] });
  if (cfg.socket) {
    S.push({ title: tr('Zócalo · encajar las tiras hembra', 'Socket · fit the female headers'), side, targets: [r.socket], photo: 'socket',
      text: tr('Coloca las tiras hembra sobre los pines macho y empújalas hasta el fondo. NO las sueldes a la placa: forman el zócalo.',
        'Place the female strips over the male pins and push them all the way down. Do NOT solder them to the board: they form the socket.'),
      warn: [tr('No cortes los pines macho: son los que entran en el zócalo.', 'Do not trim the male pins: they are what plugs into the socket.')] });
    S.push({ title: tr('Zócalo · soldar el Pro Micro sobre las hembras', 'Socket · solder the Pro Micro onto the female headers'), side, targets: [r.pm], photo: 'socket',
      text: tr(`Con las hembras encajadas, coloca el Pro Micro sobre sus patas con el USB-C ${o.usb}. Suelda todas las patas y corta el sobrante.`,
        `With the female headers in place, set the Pro Micro on their legs with the USB-C ${o.usb}. Solder every leg and trim the excess.`),
      warn: [tr('Poco estaño: si baja por la pata hasta el contacto hembra, el zócalo dejará de encajar.', 'Use little solder: if it runs down the leg into the female contact, the socket will no longer fit.')] });
    S.push({ title: tr('Zócalo · comprobar que se desmonta', 'Socket · check that it comes apart'), side, targets: [r.pm, r.socket], noDrop: true, anim: 'unplug',
      text: tr('Saca el conjunto Pro Micro + hembras tirando recto (sin balancear) y vuelve a encajarlo. Ya puedes cambiar el Pro Micro sin desoldar.',
        'Pull the Pro Micro + female header assembly straight out (no rocking) and plug it back in. You can now swap the Pro Micro without desoldering.') });
  } else {
    S.push({ title: tr('Pro Micro · soldar', 'Pro Micro · solder'), side, targets: [r.pm], sets: { trimmed: true }, photo: 'promicro',
      text: tr(`Empuja el Pro Micro por los pines hasta que quede a ras de la placa, con el USB-C ${o.usb}. Suéldalo y corta el sobrante de los pines.`,
        `Push the Pro Micro down the pins until it sits flush with the board, with the USB-C ${o.usb}. Solder it and trim the excess pin length.`) });
  }
  return S;
}

// Paso estándar de soldar una radio de almenas
export function radioStep(r, ref, extra = {}) {
  return { title: `Radio: ${r.name}`, targets: [ref], photo: 'smd',
    text: tr(`Suelda el módulo ${r.name} (${ref}). Puedes usar soldador, placa caliente o aire caliente.`,
      `Solder the ${r.name} module (${ref}). You can use a soldering iron, a hot plate or hot air.`),
    warn: [tr('Fíjate bien en la orientación y en que quede centrado en los pads antes de aplicar calor.', 'Check the orientation carefully and make sure it is centred on the pads before applying heat.'), SAFETY],
    tips: [tr('Fija dos esquinas opuestas, añade flux y suelda el resto de almenas una a una o por arrastre.', 'Tack two opposite corners, add flux and solder the remaining castellations one by one or by drag soldering.')], ...extra };
}

export function dividerRows(d, refs = 'R1, R2') {
  return [
    { group: G.base, ref: refs.split(', ')[0], name: tr(`Resistencia 1206 ${d.r1}`, `1206 resistor ${d.r1}`), qty: 1, link: BUY.res1206, note: T.dividerNote },
    { group: G.base, ref: refs.split(', ')[1], name: tr(`Resistencia 1206 ${d.r2}`, `1206 resistor ${d.r2}`), qty: 1, link: BUY.res1206, note: T.dividerNote },
  ];
}
