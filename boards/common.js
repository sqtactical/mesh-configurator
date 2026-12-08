// Piezas, compras y pasos comunes a varias placas (familia Albatastic, Scho Ka Mesh, FakeTec).
// Cada placa importa lo que necesita; ninguna está obligada a usarlo.

export const AE = id => `https://es.aliexpress.com/item/${id}.html`;

// power: '5V' (raíl de 5 V, boost recomendado), '3V3' (del Pro Micro), 'E28' (QRP o buck-boost a 3.3 V)
export const RADIOS = {
  e22p: { name: 'E22P', power: '5V', bands: true, link: AE('1005010297548005'),
    mark: b => ['EBYTE', b === 'a' ? 'E22P-433M30S' : 'E22P-868M30S', 'SX1262'],
    desc: 'SX1262/SX1268. Máximo alcance y potencia LoRa (433/868/915).' },
  e22: { name: 'E22', power: '5V', bands: true, link: AE('1005009741346732'),
    mark: b => ['EBYTE', b === 'a' ? 'E22-900M30S' : 'E22-170M30S', 'SX1262'],
    desc: 'SX1262/SX1268. Sin filtros integrados, disponible en más bandas.' },
  e80: { name: 'E80', power: '3V3', link: AE('1005009119868850'), mark: () => ['EBYTE', 'E80', 'LR1121'],
    desc: 'LoRa de bajo consumo (433/868 MHz y 2.4 GHz). Sin regulador externo.' },
  e28: { name: 'E28-2G4M27SX', power: 'E28', link: AE('1005010288386483'), mark: () => ['EBYTE', 'E28-2G4M27SX', 'SX1281'],
    desc: 'LoRa 2.4 GHz (+27 dBm). Necesita el firmware modificado de la placa.' },
  ra62: { name: 'HT-RA62', power: '3V3', link: AE('1005008363549136'), mark: () => ['HT-RA62', 'SX1262'],
    desc: 'Ultra-compacto y de bajo consumo, SX1262 (QRP).' },
};
export const is24 = radio => radio === 'e28';

export const BANDS = {
  a: { name: 'E22-400 / E22P-433 / E22-900', net: 'RXEN' },
  b: { name: 'E22P-868 / E22-170', net: '3V3' },
};

export const REGULATORS = {
  none: { name: 'Sin regulador', link: null, desc: 'La radio se alimenta de los 3.3 V del Pro Micro.' },
  direct: { name: 'Directo a batería / 5 V', link: null,
    desc: 'La radio toma la tensión de la batería o de una fuente de 5 V. Con batería el E22 no llega a 1 W.' },
  qrp: { name: 'Modo QRP (sin regulador)', link: null, desc: 'El E28 usa los 3.3 V del Pro Micro. Baja potencia (~24 dBm).' },
  minibb: { name: 'Mini Buck-Boost', adjustable: true, link: AE('1005011637436564'),
    desc: 'Mini módulo: E22 a 5 V o E28 a 3.3 V (potencia completa).' },
  boost3a: { name: 'Boost 5V 3A', link: AE('1005008051438437'), desc: 'Elevador a 5 V para E22/E22P.' },
  hw085: { name: 'MT3608 / HW-085', link: AE('1005007013856492'), desc: 'Mini boost a 5 V para E22/E22P. Ideal en nodos a batería.' },
  tps: { name: 'TPS63020 / TPS63802', adjustable: true, link: AE('1005008099216597'),
    desc: 'Buck-boost: 5 V para E22 o 3.3 V para E28.' },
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

export const SAFETY = 'NUNCA enciendas ni transmitas sin la antena conectada: dañarás el amplificador.';

// Pasos del Pro Micro con tiras de pines (zócalo opcional).
// o.side: cara donde va el Pro Micro ('T' o 'B'); o.under: qué hay en la otra cara (texto);
// o.rows: texto con los pines por fila; o.refs: nombres de las piezas.
export function proMicroSteps(cfg, o) {
  const r = { pins: 'U5_PINS', spacer: 'U5_SPACER', socket: 'U5_SOCKET', pm: 'U5', ...o.refs };
  const side = o.side || 'T';
  const face = side === 'B' ? 'la cara de abajo' : 'la cara de arriba';
  const tag = cfg.socket ? 'Pro Micro (zócalo)' : 'Pro Micro';
  const S = [];
  S.push({ title: `${tag} · colocar pines macho`, side, targets: [r.pins, r.spacer], ghost: [r.pm], photo: 'pins',
    text: `Prepara las tiras de pines macho (${o.rows}). Mételas por ${face} con el lado LARGO dentro de la PCB: el separador de plástico queda fuera y el lado corto hacia arriba. Apoya el Pro Micro encima del lado corto, sin soldar, para que haga de guía y las tiras queden alineadas.`,
    warn: o.underWarn ? [o.underWarn] : [],
    tips: o.tips || [] });
  S.push({ title: `${tag} · soldar los pines a la placa`, side, targets: [r.pins], ghost: [r.pm], noDrop: true, sets: { pinsSoldered: true },
    text: `Suelda las tiras SÓLO a la ${o.boardName} (por ${face}, en el hueco entre la PCB y el separador), NO al Pro Micro todavía. Estaña primero un pin de cada extremo, retira el Pro Micro y suelda el resto.` });
  S.push({ title: `${tag} · quitar el separador`, side, removes: [r.spacer], photo: 'spacer', sets: { spacerOff: true },
    text: 'Quita los separadores de plástico negro haciendo palanca suave por los extremos con pinzas o alicates.', warn: ['Cuidado de no rayar las pistas.'] });
  if (cfg.socket) {
    S.push({ title: 'Zócalo · encajar las tiras hembra', side, targets: [r.socket], photo: 'socket',
      text: 'Coloca las tiras hembra sobre los pines macho y empújalas hasta el fondo. NO las sueldes a la placa: forman el zócalo.',
      warn: ['No cortes los pines macho: son los que entran en el zócalo.'] });
    S.push({ title: 'Zócalo · soldar el Pro Micro sobre las hembras', side, targets: [r.pm], photo: 'socket',
      text: `Con las hembras encajadas, coloca el Pro Micro sobre sus patas con el USB-C ${o.usb}. Suelda todas las patas y corta el sobrante.`,
      warn: ['Poco estaño: si baja por la pata hasta el contacto hembra, el zócalo dejará de encajar.'] });
    S.push({ title: 'Zócalo · comprobar que se desmonta', side, targets: [r.pm, r.socket], noDrop: true, anim: 'unplug',
      text: 'Saca el conjunto Pro Micro + hembras tirando recto (sin balancear) y vuelve a encajarlo. Ya puedes cambiar el Pro Micro sin desoldar.' });
  } else {
    S.push({ title: 'Pro Micro · soldar', side, targets: [r.pm], sets: { trimmed: true }, photo: 'promicro',
      text: `Empuja el Pro Micro por los pines hasta que quede a ras de la placa, con el USB-C ${o.usb}. Suéldalo y corta el sobrante de los pines.` });
  }
  return S;
}

// Paso estándar de soldar una radio de almenas
export function radioStep(r, ref, extra = {}) {
  return { title: `Radio: ${r.name}`, targets: [ref], photo: 'smd',
    text: `Suelda el módulo ${r.name} (${ref}). Puedes usar soldador, placa caliente o aire caliente.`,
    warn: ['Fíjate bien en la orientación y en que quede centrado en los pads antes de aplicar calor.', SAFETY],
    tips: ['Fija dos esquinas opuestas, añade flux y suelda el resto de almenas una a una o por arrastre.'], ...extra };
}

export function dividerRows(d, refs = 'R1, R2') {
  return [
    { group: 'Base', ref: refs.split(', ')[0], name: `Resistencia 1206 ${d.r1}`, qty: 1, link: BUY.res1206, note: 'Divisor de tensión de batería.' },
    { group: 'Base', ref: refs.split(', ')[1], name: `Resistencia 1206 ${d.r2}`, qty: 1, link: BUY.res1206, note: 'Divisor de tensión de batería.' },
  ];
}
