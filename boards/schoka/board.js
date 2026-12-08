// Placa: Scho Ka Mesh (https://github.com/sqtactical/Scho-Ka-Mesh)
// PCB circular (Ø85 mm) para latas de Scho-Ka-Kola. Coordenadas en mm del Gerber de EasyEDA.
import { RADIOS, BANDS, REGULATORS, DIVIDERS, BUY, SAFETY, proMicroSteps, radioStep, dividerRows } from '../common.js';

export const META = {
  id: 'schoka',
  name: 'Scho Ka Mesh',
  source: { label: 'sqtactical/Scho-Ka-Mesh', url: 'https://github.com/sqtactical/Scho-Ka-Mesh' },
};
export const BOOL_KEYS = ['socket', 'gps', 'bme', 'tant'];
export const PHOTOS = {};

const PM = [16.85, 42.69, 50.45, 60.69];
const PARTS = {
  U6: { kind: 'radio', rect: [15.53, 91.06, 54.12, 115.35], h: 3.9, pcb: 0x1d5e3c, shield: [0.01, 0.06, 0.96, 0.94], label: 'U6 · E22 / E22P' },
  U7: { kind: 'radio', rect: [38.61, 89.49, 54.61, 115.49], h: 3.2, pcb: 0x1d5e3c, shield: [0.1, 0.05, 0.91, 0.95], label: 'U7 · E80' },
  U9: { kind: 'radio', rect: [16.46, 95.1, 36.6, 111.2], h: 2.8, pcb: 0x1d5e3c, shield: [0.3, 0.06, 0.97, 0.94], ipex: [-7.5, 0], label: 'U9 · E28-2G4M27SX' },
  U4: { kind: 'radio', rect: [26.6, 103.0, 43.7, 119.4], h: 2.6, pcb: 0x1d1f22, shield: [0.06, 0.06, 0.94, 0.8], ipex: [6.5, 6.3], label: 'U4 · HT-RA62' },
  U5_PINS: { kind: 'maleHeaders', rect: PM, pinsFrom: 'U5', label: 'Pines macho 2×13' },
  U5_SPACER: { kind: 'spacer', rect: PM, pinsFrom: 'U5', label: 'Separador de plástico de los pines' },
  U5_SOCKET: { kind: 'femaleHeaders', rect: PM, pinsFrom: 'U5', label: 'Tiras hembra 2×13 (zócalo)' },
  U5: { kind: 'promicro', rect: PM, label: 'U5 · nRF52840 Pro Micro' },
  C1: { kind: 'cap', rect: [12.59, 109.02, 14.59, 112.22], rot: 90, label: 'C1 · tántalo 100 µF' },
  R1: { kind: 'resistor', rect: [53.43, 46.91, 55.03, 50.11], rot: 90, label: 'R1 · divisor batería (1004)' },
  R2: { kind: 'resistor', rect: [53.38, 51.79, 54.98, 54.99], rot: 90, label: 'R2 · divisor batería (6803)' },
  SW1: { kind: 'button', rect: [32.67, 37.16, 36.67, 40.06], label: 'SW1 · Reset' },
  SW2: { kind: 'switch', rect: [-1.09, 92.79, 11.51, 99.49], label: 'SW2 · ON/OFF' },
  GPS1: { kind: 'gps', rect: [12.63, 65.97, 25.68, 82.06], label: 'GPS1 · ATGM336H' },
  Q1: { kind: 'sot', n: 4, rect: [7.9, 79.0, 11.4, 82.0], label: 'Q1 · MOSFET de encendido del GPS' },
  R3: { kind: 'resistor', rect: [9.23, 73.59, 10.83, 76.79], rot: 90, pinsFrom: '103', label: 'Resistencia 10 kΩ (103) del GPS' },
  U20: { kind: 'bme', rect: [30.9, 67.8, 41.8, 81.3], rot: 90, label: 'U20 · BME280' },
  U8: { kind: 'boost', variant: 'hw085', title: 'MT3608', rect: [52.95, 74.6, 74.05, 86.2], rot: 90, lift: 0, label: 'U8 · MT3608 (HW-085)' },
  U18: { kind: 'boost', variant: 'boost3a', title: '5V 3A BOOST', rect: [52.95, 71.88, 74.05, 85.48], rot: 90, lift: 1.5, label: 'U18 · Boost 5V 3A' },
  U10: { kind: 'boost', variant: 'minibb', title: 'BUCK-BOOST', rect: [59.49, 75.04, 66.99, 85.24], lift: 1.5, label: 'U10 · Mini Buck-Boost' },
  U21: { kind: 'boost', variant: 'tps', title: 'TPS63802', rect: [59.68, 65.06, 71.68, 92.26], lift: 1.3, label: 'U21 · TPS63020 / TPS63802' },
  JP2: { kind: 'sjumper', rect: [61.4, 95.0, 63.8, 96.3], label: 'JP2 · Buck-boost = 5V' },
  SWAlimentacion1: { kind: 'sjumper', rect: [58.4, 100.4, 62.5, 101.8], label: 'Selector alimentación E28' },
  SWE22P1: { kind: 'sjumper', rect: [57.8, 108.15, 61.85, 109.55], label: 'Selector E22 / E22P' },
  BAT: { kind: 'lipo', rect: [9.67, 61.11, 59.67, 95.11], side: 'B', h: 5, label: 'Batería LiPo plana 1S + BMS' },
};

export const VERSIONS = {
  v10: { name: 'V1.0', note: 'V1.0: versión inicial, sin testear todavía.', tex: 'boards/schoka/assets/v10', parts: PARTS, radios: ['e22p', 'e22', 'e80', 'e28', 'ra62'] },
};

const REF = { e22p: 'U6', e22: 'U6', e80: 'U7', e28: 'U9', ra62: 'U4' };
const REGS = {
  '5V': ['minibb', 'boost3a', 'hw085', 'tps'],
  E28: ['qrp', 'minibb', 'tps'],
  '3V3': ['none'],
};
const REG_PART = { minibb: 'U10', boost3a: 'U18', hw085: 'U8', tps: 'U21' };

export const DEFAULTS = { ver: 'v10', radio: 'e22p', band: 'b', reg: 'minibb', div: 'r680k', socket: false, gps: true, bme: false, tant: true };
export const regulatorsFor = cfg => REGS[RADIOS[cfg.radio].power];

export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  if (!VERSIONS[cfg.ver]) cfg.ver = DEFAULTS.ver;
  if (!VERSIONS[cfg.ver].radios.includes(cfg.radio)) cfg.radio = 'e22p';
  if (!regulatorsFor(cfg).includes(cfg.reg)) cfg.reg = regulatorsFor(cfg)[0];
  if (!BANDS[cfg.band]) cfg.band = 'b';
  if (!DIVIDERS[cfg.div]) cfg.div = 'r680k';
  return cfg;
}
const needs5V = cfg => RADIOS[cfg.radio].power === '5V';

export function form(cfg) {
  return [
    { key: 'radio', label: 'Radio', type: 'cards', options: VERSIONS[cfg.ver].radios.map(k => [k, RADIOS[k]]) },
    { key: 'band', label: 'Banda E22/E22P (selector)', type: 'seg', options: Object.entries(BANDS).map(([k, b]) => [k, b.name]), hidden: !RADIOS[cfg.radio].bands },
    { key: 'reg', label: 'Regulador para la radio', type: 'cards', options: regulatorsFor(cfg).map(k => [k, REGULATORS[k]]), hidden: regulatorsFor(cfg).length < 2 },
    { key: 'div', label: 'Divisor de batería', type: 'seg', options: Object.entries(DIVIDERS).map(([k, d]) => [k, d.name]) },
    { type: 'checks', items: [
      { key: 'gps', label: 'GPS ATGM336H' },
      { key: 'bme', label: 'Sensor BME280' },
      { key: 'socket', label: 'Pro Micro desmontable (zócalo)' },
      ...(needs5V(cfg) ? [{ key: 'tant', label: 'Condensador de tántalo 100 µF' }] : []),
    ] },
  ];
}

export function partOverrides(cfg) {
  const d = DIVIDERS[cfg.div];
  return {
    R1: { text: d.c1 }, R2: { text: d.c2 }, R3: { text: '103' },
    [REF[cfg.radio]]: { text: RADIOS[cfg.radio].mark(cfg.band) },
    SWE22P1: { bridgeNet: BANDS[cfg.band].net },
    SWAlimentacion1: { bridgeNet: cfg.reg === 'qrp' ? '3V3' : 'BB_OUT' },
  };
}

export function buildBOM(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div], reg = REGULATORS[cfg.reg];
  const rows = [
    { group: 'Base', ref: 'U5', name: 'nRF52840 Pro Micro / SuperMini', qty: 1, link: BUY.promicro, note: '' },
    { group: 'Base', ref: 'U5', name: 'Tira de pines macho 2,54 mm × 13', qty: 2, link: null, note: 'Suelen venir con el Pro Micro.' },
  ];
  if (cfg.socket) rows.push({ group: 'Base', ref: 'U5', name: 'Tira de pines hembra 2,54 mm × 13', qty: 2, link: null, note: 'Zócalo desmontable. Suma altura dentro de la lata.' });
  rows.push(...dividerRows(d),
    { group: 'Base', ref: 'SW1', name: 'Pulsador SMD de reset', qty: 1, link: BUY.button, note: '' },
    { group: 'Base', ref: 'SW2', name: 'Interruptor ON/OFF', qty: 1, link: BUY.switch, note: '' },
    { group: 'Energía', ref: '—', name: 'Batería LiPo plana 1S (pouch)', qty: 1, link: null, note: 'Va en el fondo de la lata, bajo la placa. A los pads B+ / B−.' },
    { group: 'Energía', ref: '—', name: 'BMS 1S', qty: 1, link: BUY.bms, note: 'Protección de sobrecarga y sobredescarga (si la batería no la lleva).' },
  );
  if (cfg.gps) rows.push(
    { group: 'GPS', ref: 'GPS1', name: 'Módulo GPS ATGM336H', qty: 1, link: BUY.gps, note: 'Saca también su antena fuera de la lata.' },
    { group: 'GPS', ref: 'Q1', name: 'MOSFET SOT-23 (encendido del GPS)', qty: 1, link: null, note: 'El de la huella Q1.' },
    { group: 'GPS', ref: 'R3', name: 'Resistencia 10 kΩ (103)', qty: 1, link: BUY.res1206, note: '' },
  );
  if (cfg.bme) rows.push({ group: 'Opcional', ref: 'U20', name: 'Módulo BME280 (4 pines)', qty: 1, link: BUY.bme, note: 'Temperatura, humedad y presión.' });
  rows.push(
    { group: 'Radio', ref: REF[cfg.radio], name: r.name + (r.bands ? ` (${BANDS[cfg.band].name})` : ''), qty: 1, link: r.link, note: r.desc },
    { group: 'Radio', ref: '—', name: 'Pigtail U.FL/IPEX a SMA + antena', qty: 1, link: cfg.radio === 'e28' ? BUY.ant24 : null, note: 'Obligatorio: la lata metálica es una jaula de Faraday.' },
  );
  if (REG_PART[cfg.reg]) rows.push({ group: 'Regulador', ref: REG_PART[cfg.reg], name: reg.name, qty: 1, link: reg.link, note: reg.desc });
  if (needs5V(cfg) && cfg.tant) rows.push({ group: 'Regulador', ref: 'C1', name: 'Condensador tántalo 100 µF, caja B', qty: 1, link: BUY.tant100, note: 'Polarizado.' });
  return rows;
}

export function buildSteps(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div], reg = REGULATORS[cfg.reg];
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  add({ title: 'Antes de empezar', text: 'Montaje de lo más bajo a lo más alto. La cara de abajo tiene que quedar plana: ahí va la batería, en el fondo de la lata.',
    warn: ['La lata es metálica: saca la antena por un pigtail U.FL a SMA. Nunca transmitas sin antena.'] });
  add({ title: 'Resistencias del divisor (R1, R2)', targets: ['R1', 'R2'], photo: 'smd', text: `Suelda ${d.r1} en el pad 1004 y ${d.r2} en el 6803 (1206).` });
  add({ title: 'Botón de reset (SW1)', targets: ['SW1'], text: 'Suelda el pulsador de reset en el borde de la placa.' });
  if (cfg.gps) add({ title: 'Encendido del GPS (Q1 y 10 kΩ)', targets: ['Q1', 'R3'], text: 'Suelda el MOSFET Q1 y la resistencia de 10 kΩ (103) junto a la huella del GPS.' });
  if (needs5V(cfg) && cfg.tant) add({ title: 'Condensador C1 (tántalo 100 µF)', targets: ['C1'], text: 'Suelda C1 (100uF en la serigrafía) junto a la radio.',
    warn: ['Es polarizado: la banda (+) va al pad de 5 V (el marcado en 3D).'] });

  // regulador y selectores
  if (cfg.reg === 'qrp') add({ title: 'Selector E28 → ProMicro (QRP)', targets: ['SWAlimentacion1'], text: 'Une el pad central del "E28 switch" con el lado ProMicro. El E28 irá a 3.3 V desde el Pro Micro.' });
  else if (REG_PART[cfg.reg]) {
    const out = needs5V(cfg) ? '5 V' : '3.3 V';
    add({ title: `Regulador: ${reg.name}`, targets: [REG_PART[cfg.reg]], text: `Suelda el ${reg.name} en su huella (${REG_PART[cfg.reg]}).` + (reg.adjustable ? ` Ajústalo a ${out}.` : ''),
      warn: reg.adjustable ? [`Mide ${out} a la salida ANTES de soldar la radio.`] : [] });
    if (needs5V(cfg) && reg.adjustable) add({ title: 'JP2 · Buck-boost = 5V', targets: ['JP2'], text: 'Cierra JP2 para llevar la salida del buck-boost al raíl de 5 V del E22.' });
    if (cfg.radio === 'e28') add({ title: 'Selector E28 → Buck-boost', targets: ['SWAlimentacion1'], text: 'Une el pad central del "E28 switch" con el lado Buck-boost.',
      warn: ['No cierres JP2 con el E28: el buck-boost debe dar 3.3 V.'] });
  }
  add(radioStep(r, REF[cfg.radio]));
  if (r.bands) add({ title: 'Selector E22 / E22P', targets: ['SWE22P1'], text: `En el "E22 switch", une el pad central con el lado de ${BANDS[cfg.band].name}.` });

  S.push(...proMicroSteps(cfg, {
    side: 'T', rows: '2 × 13', boardName: 'Scho Ka', usb: 'hacia el borde (como dibuja la serigrafía)',
    underWarn: 'Las puntas no pueden asomar por abajo: ahí va la batería.',
  }).map(s => ({ warn: [], tips: [], targets: [], ghost: [], removes: [], ...s })));

  if (cfg.gps) add({ title: 'GPS ATGM336H', targets: ['GPS1'], text: 'Suelda el módulo GPS por sus 5 pines (3V3, GND, TX, RX, EN).', tips: ['Si la antena del GPS es externa, sácala también fuera de la lata.'] });
  if (cfg.bme) add({ title: 'Sensor BME280', targets: ['U20'], text: 'Suelda el BME280 por sus 4 pines (VIN, GND, SCL, SDA).' });
  add({ title: 'Interruptor ON/OFF (SW2)', targets: ['SW2'], text: 'Suelda el interruptor general en el borde. Que las patas no sobresalgan por abajo.' });
  add({ title: 'Batería y BMS', side: 'B', targets: ['BAT'], text: 'Suelda los cables de la batería (con su BMS) a B+ y B− y colócala plana bajo la placa, en el fondo de la lata.',
    warn: ['Comprueba la polaridad antes de soldar.', 'Aísla la batería del fondo metálico de la lata.'] });
  add({ title: 'Antena y primer encendido', text: 'Monta el pasamuros SMA en la lata, conecta el pigtail a la radio y enciende con SW2.' + (cfg.radio === 'e28' ? ' El E28 necesita el firmware modificado.' : ''),
    warn: [SAFETY] });
  return S;
}

export function partsUsed(cfg) {
  const p = ['U5', 'U5_PINS', 'U5_SPACER', 'R1', 'R2', 'SW1', 'SW2', 'BAT', REF[cfg.radio]];
  if (cfg.socket) p.push('U5_SOCKET');
  if (cfg.gps) p.push('GPS1', 'Q1', 'R3');
  if (cfg.bme) p.push('U20');
  if (needs5V(cfg) && cfg.tant) p.push('C1');
  if (REG_PART[cfg.reg]) p.push(REG_PART[cfg.reg]);
  if (needs5V(cfg) && REGULATORS[cfg.reg].adjustable) p.push('JP2');
  if (cfg.radio === 'e28') p.push('SWAlimentacion1');
  if (RADIOS[cfg.radio].bands) p.push('SWE22P1');
  return p;
}
