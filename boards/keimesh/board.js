// Placa: KeiMesh (https://github.com/valzzu/meshtastic-pcbs/tree/main/KeiMesh)
// "Teléfono" LoRa con teclado T9: Pro Micro nRF52840 por abajo, Elecrow LR1262, OLED 1,3" y teclado con su CH32V003.
// Coordenadas en mm del Gerber de EasyEDA (V0.1).
import { tr, BUY, SAFETY, G, T } from '../common.js';

export const META = {
  id: 'keimesh',
  name: 'KeiMesh',
  source: { label: 'valzzu/meshtastic-pcbs', url: 'https://github.com/valzzu/meshtastic-pcbs/tree/main/KeiMesh' },
};
export const BOOL_KEYS = ['prog'];
export const PHOTOS = {};

const LCSC = c => `https://www.lcsc.com/product-detail/${c}.html`;
const FW = 'https://meshflash.suomenmeshverkot.net';
const ELECROW_LR1262 = 'https://www.elecrow.com/lr1262-long-range-lora-wireless-transceiver-module-ultra-low-power-iot-industrial.html';
const KEYPAD_FW = 'https://github.com/valzzu/KeiMesh-Keypad-Firmware/releases';

// ---- piezas ----
const PM = [-9.69, -30.21, 23.91, -12.21]; // Pro Micro: 13 + 13 pines y 3 en el extremo sin USB
// el separador de plástico de los pines se queda puesto: el Pro Micro va apoyado en él (keep)
const r0402 = (ref, rect, val, rot = 90) => ({ kind: 'resistor', rect, rot, label: `${ref} · ${val}` });
const KEYS = [
  ['SW2', -6.985, -50.8, '.,?!1'], ['SW3', 7.366, -50.673, 'abc2'], ['SW4', 20.574, -50.8, 'def3'],
  ['SW5', -7.112, -65.405, 'ghi4'], ['SW6', 7.366, -65.405, 'jkl5'], ['SW7', 20.574, -65.405, 'mno6'],
  ['SW8', -7.112, -79.502, 'pqrs7'], ['SW9', 7.493, -79.502, 'tuv8'], ['SW10', 20.828, -79.502, 'wxyz9'],
  ['SW11', -7.112, -94.107, 'DEL'], ['SW12', 7.493, -94.107, '_0'], ['SW13', 20.828, -94.107, '#*@+'],
];
const KEY_REFS = KEYS.map(k => k[0]);

const PARTS = {
  // cara de arriba: pasivos y semiconductores
  R1: r0402('R1', [10.16, -11.17, 10.66, -9.91], tr('100 Ω (base del zumbador)', '100 Ω (buzzer gate)')),
  R2: r0402('R2', [11.43, -9.01, 11.93, -7.75], tr('10 kΩ (pull-down del zumbador)', '10 kΩ (buzzer pull-down)')),
  R5: r0402('R5', [18.91, -31.24, 20.2, -30.74], tr('1 kΩ (protección batería)', '1 kΩ (battery protection)'), 0),
  R6: r0402('R6', [13.85, -31.88, 14.35, -30.61], tr('470 Ω (protección batería)', '470 Ω (battery protection)')),
  R17: r0402('R17', [1.26, -34.71, 1.76, -33.44], tr('10 kΩ (pull-up SCL)', '10 kΩ (SCL pull-up)')),
  R18: { kind: 'resistor', rect: [-1.27, -33.14, 0.0, -32.64], rot: 45, label: tr('R18 · 10 kΩ (pull-up SDA)', 'R18 · 10 kΩ (SDA pull-up)') },
  C1: { kind: 'mlcc', rect: [-9.42, -3.67, -8.62, -1.67], rot: 90, label: tr('C1 · 10 µF (radio)', 'C1 · 10 µF (radio)') },
  C5: { kind: 'mlcc', rect: [-8.02, -3.67, -7.22, -1.67], rot: 90, label: tr('C5 · 10 µF (radio)', 'C5 · 10 µF (radio)') },
  C22: { kind: 'mlcc', rect: [18.94, -36.19, 20.43, -35.69], label: tr('C22 · 100 nF (protección batería)', 'C22 · 100 nF (battery protection)') },
  D4: { kind: 'resistor', rect: [6.84, -10.04, 7.64, -8.24], rot: 90, label: tr('D4 · ESD de la antena (BESDU0603-14)', 'D4 · antenna ESD (BESDU0603-14)') },
  // cátodo (primer pin) hacia J1, ánodo hacia Q2
  D1: { kind: 'diode', rect: [12.53, -8.61, 13.63, -5.87], rot: 90, smdPins: true, pins: [[13.081, -6.067], [13.081, -8.411]],
    label: tr('D1 · 1N4148WS (diodo del zumbador)', 'D1 · 1N4148WS (buzzer flyback diode)') },
  Q2: { kind: 'sot23', rect: [11.25, -11.92, 14.15, -9.92], label: tr('Q2 · Si2302 (MOSFET del zumbador)', 'Q2 · Si2302 (buzzer MOSFET)') },
  Q1: { kind: 'sot', rect: [18.69, -35.03, 21.69, -32.03], rot: 90, label: tr('Q1 · HJ8205 (MOSFET doble de la protección)', 'Q1 · HJ8205 (protection dual MOSFET)') },
  U5: { kind: 'sot', rect: [15.84, -32.57, 17.44, -29.67], label: tr('U5 · DW01A (protección de la batería)', 'U5 · DW01A (battery protection)') },
  U1: { kind: 'qfn', rect: [-2.01, -39.73, 0.99, -36.73], dot: [1, 1], label: tr('U1 · CH32V003F4U6 (controlador del teclado)', 'U1 · CH32V003F4U6 (keypad controller)') },
  U8: { kind: 'radio', rect: [-5.627, -11.469, 5.373, -0.469], h: 2.2, pcb: 0x141517, shield: [0.07, 0.07, 0.93, 0.93], ipex: false,
    text: ['ELECROW', 'LR1262', 'SX1262'], label: 'U8 · Elecrow LR1262 (SX1262)' },
  J1: { kind: 'sjumper', rect: [14.6, -3.1, 17.05, -2.35], label: tr('J1 · alimentación del zumbador (BAT / VCC)', 'J1 · buzzer supply (BAT / VCC)') },
  BUZZER1: { kind: 'buzzer', rect: [14.919, -12.259, 22.419, -4.759], label: tr('BUZZER1 · zumbador 2,7 kHz (MLT-7525)', 'BUZZER1 · 2.7 kHz buzzer (MLT-7525)') },
  U4: { kind: 'button', rect: [7.617, -42.421, 10.417, -38.351], rot: 90, label: 'U4 · Reset' },
  U12: { kind: 'wheel', rect: [-11.83, -26.33, -6.71, -15.83], cx: -1.73, label: tr('U12 · rueda de scroll con pulsador (WS-003CB)', 'U12 · scroll wheel with push (WS-003CB)') },
  RF3: { kind: 'smaEdge', rect: [7.04, -4.6, 13.54, 0.86], label: tr('RF3 · SMA hembra de borde', 'RF3 · edge-mount SMA female') },
  ...Object.fromEntries(KEYS.map(([ref, x, y, key]) => [ref, { kind: 'tact6', rect: [x - 4, y - 2.25, x + 4, y + 2.25], label: `${ref} · ${key}` }])),
  // pasantes de arriba
  R3: { kind: 'axial', rect: [13.62, -39.7, 24.98, -38.28], bands: [0x6b3a1e, 0x111111, 0x111111, 0xd9c21a, 0x6b3a1e], label: tr('R3 · 1 MΩ (divisor de batería)', 'R3 · 1 MΩ (battery divider)') },
  R4: { kind: 'axial', rect: [13.75, -43.07, 25.11, -41.65], bands: [0x6b3a1e, 0x1f8a3a, 0x111111, 0xd9c21a, 0x6b3a1e], label: tr('R4 · 1,5 MΩ (divisor de batería)', 'R4 · 1.5 MΩ (battery divider)') },
  U7: { kind: 'oled', size: 1.3, rect: [-10.84, -36.2, 24.56, -2.7], rot: 90, h: 3, pinText: 'SDA SCL VCC GND', label: tr('U7 · OLED SH1106 1,3" I2C', 'U7 · 1.3" I2C SH1106 OLED') },
  // cara de abajo
  JP1: { kind: 'sjumper', rect: [20.43, -10.56, 22.9, -9.76], side: 'B', label: tr('JP1 · PROG del teclado al Pro Micro', 'JP1 · keypad PROG to the Pro Micro') },
  SW1: { kind: 'slideSide', rect: [-12.7, -40.97, -7.8, -31.67], side: 'B', label: tr('SW1 · interruptor de encendido', 'SW1 · power switch') },
  BAT: { kind: 'jstSide', rect: [16.43, -43.1, 22.43, -36.3], side: 'B', label: tr('BAT · conector JST PH 2.0 de la batería', 'BAT · JST PH 2.0 battery connector') },
  PROG: { kind: 'femaleHeaders', rect: [14.2, -9.4, 21.87, -6.86], side: 'B', label: tr('PROG · VCC, PROG, GND del CH32V003', 'PROG · CH32V003 VCC, PROG, GND') },
  U2_PINS: { kind: 'maleHeaders', rect: PM, side: 'B', keep: true, pinsFrom: 'U2', label: T.maleHeaders },
  U2_SPACER: { kind: 'spacer', rect: PM, side: 'B', keep: true, pinsFrom: 'U2', label: T.spacer },
  U2: { kind: 'promicro', rect: PM, side: 'B', keep: true, label: tr('U2 · nRF52840 Pro Micro (cara de abajo)', 'U2 · nRF52840 Pro Micro (bottom side)') },
  BATT: { kind: 'lipo', rect: [-11.7, -99.0, 25.2, -45.0], side: 'B', rot: 90, h: 6,
    leads: { z: [13.68, 11.68], len: 6, y: 1.8 }, // hasta el conector BAT (+ en x = 20.43, − en 18.43)
    label: tr('Batería LiPo 1S (debajo del teclado)', '1S LiPo battery (under the keypad)') },
};

// lo que trae montado el PCBA: el SMD pequeño, el LR1262 y el zumbador. Teclas, reset, rueda, SMA y JP1 se sueldan a mano.
const PCBA = ['R1', 'R2', 'R5', 'R6', 'R17', 'R18', 'C1', 'C5', 'C22', 'D4', 'D1', 'Q2', 'Q1', 'U5', 'U1', 'U8', 'BUZZER1'];
const inPCBA = refs => refs.split(', ').every(r => PCBA.includes(r));

export const VERSIONS = {
  v01: { name: 'V0.1', note: tr('V0.1: montada y probada con el firmware de la placa (el soporte en Meshtastic aún no está integrado).',
    'V0.1: built and tested with the board\'s firmware (Meshtastic support is not merged yet).'),
  tex: 'boards/keimesh/assets/v01', parts: PARTS },
};

export const DEFAULTS = { ver: 'v01', asm: 'pcba', buzz: 'vcc', prog: false };
const ASM = {
  pcba: { name: tr('SMD montado de fábrica (PCBA)', 'SMD factory-assembled (PCBA)'),
    desc: tr('Pide la placa con el BOM y el PnP del repositorio: llega con el LR1262, el CH32V003 y el SMD pequeño. Tú sueldas las teclas, la rueda, el SMA, lo pasante, el Pro Micro y la pantalla.',
      'Order the board with the repository\'s BOM and PnP: it arrives with the LR1262, the CH32V003 and the small SMD parts. You solder the keys, the wheel, the SMA, the through-hole parts, the Pro Micro and the screen.') },
  hand: { name: tr('Todo a mano', 'Everything by hand'),
    desc: tr('Para gente con soltura: QFN de 0,4 mm y el LR1262 con pads debajo. Hace falta aire caliente o placa calefactora.',
      'For confident builders: a 0.4 mm QFN and the LR1262 with pads underneath. Needs hot air or a hot plate.') },
};
const BUZZ = { vcc: tr('VCC (3,3 V)', 'VCC (3.3 V)'), bat: tr('BAT (batería)', 'BAT (battery)') };

export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  cfg.ver = 'v01';
  if (!ASM[cfg.asm]) cfg.asm = 'pcba';
  if (!BUZZ[cfg.buzz]) cfg.buzz = 'vcc';
  return cfg;
}

export function form(cfg) {
  return [
    { key: 'asm', label: tr('Montaje de lo SMD', 'SMD assembly'), type: 'cards', options: Object.entries(ASM), hint: VERSIONS.v01.note },
    { key: 'buzz', label: tr('Alimentación del zumbador (J1)', 'Buzzer supply (J1)'), type: 'seg', options: Object.entries(BUZZ) },
    { type: 'checks', items: [{ key: 'prog', label: tr('Conector PROG para WCH-LinkE (teclado)', 'PROG header for a WCH-LinkE (keypad)') }] },
  ];
}

export function partOverrides(cfg) {
  return {
    J1: { bridgeNet: cfg.buzz === 'bat' ? 'BATOUT+' : 'VCC' },
  };
}

export function buildBOM(cfg) {
  const pcba = cfg.asm === 'pcba';
  const g = (grp, ref) => (pcba && inPCBA(ref) ? tr('PCBA (montado de fábrica)', 'PCBA (factory-fitted)') : grp);
  const KP = tr('Teclado', 'Keypad');
  const row = (grp, ref, name, qty, lcsc, note = '') => ({ group: g(grp, ref), ref, name, qty, link: lcsc ? LCSC(lcsc) : null, note: lcsc ? `LCSC ${lcsc}${note ? ' · ' + note : ''}` : note });
  const rows = [
    { ...row(G.radio, 'U8', 'Elecrow LR1262 (CIL13262L, SX1262)', 1, null, tr('Módulo de Elecrow: pídelo con su PCBA.', 'Elecrow module: order it with their PCBA.')), link: ELECROW_LR1262 },
    row(G.radio, 'RF3', tr('SMA hembra de borde BWSMA-KE-P001', 'BWSMA-KE-P001 edge-mount SMA female'), 1, 'C496550'),
    row(G.radio, 'C1, C5', tr('Condensador 10 µF 0603', '10 µF 0603 capacitor'), 2, 'C19702'),
    row(G.radio, 'D4', tr('ESD bidireccional BESDU0603-14', 'BESDU0603-14 bidirectional ESD'), 1, 'C316058'),
    row(KP, 'U1', 'CH32V003F4U6 (QFN-20)', 1, 'C5299908', tr('Lleva su propio firmware.', 'Runs its own firmware.')),
    row(KP, 'SW2…SW13', tr('Pulsador táctil SMD 6 × 6 × 5 mm (TC-6601)', '6 × 6 × 5 mm SMD tactile switch (TC-6601)'), 12, 'C7528752'),
    row(KP, 'U12', tr('Rueda de scroll con pulsador WS-003CB', 'WS-003CB scroll wheel with push'), 1, 'C46598199'),
    row(KP, 'R17, R18', tr('Resistencia 10 kΩ 0402', '10 kΩ 0402 resistor'), 2, 'C25744', tr('Pull-ups del I2C.', 'I2C pull-ups.')),
    row(G.base, 'U4', tr('Pulsador de reset YZA-009', 'YZA-009 reset button'), 1, 'C49108621'),
    row(G.base, 'BUZZER1', tr('Zumbador SMD 2,7 kHz MLT-7525', 'MLT-7525 2.7 kHz SMD buzzer'), 1, 'C95299'),
    row(G.base, 'Q2', 'MOSFET Si2302CDS (SOT-23)', 1, 'C10488'),
    row(G.base, 'D1', tr('Diodo 1N4148WS (SOD-323)', '1N4148WS diode (SOD-323)'), 1, 'C2128'),
    row(G.base, 'R1', tr('Resistencia 100 Ω 0402', '100 Ω 0402 resistor'), 1, 'C25076'),
    row(G.base, 'R2', tr('Resistencia 10 kΩ 0402', '10 kΩ 0402 resistor'), 1, 'C25744'),
    row(G.power, 'U5', tr('Protección de batería DW01A (SOT-23-6)', 'DW01A battery protection (SOT-23-6)'), 1, 'C351410'),
    row(G.power, 'Q1', tr('MOSFET doble HJ8205 (SOT-23-6)', 'HJ8205 dual MOSFET (SOT-23-6)'), 1, 'C20069150'),
    row(G.power, 'R5', tr('Resistencia 1 kΩ 0402', '1 kΩ 0402 resistor'), 1, 'C11702'),
    row(G.power, 'R6', tr('Resistencia 470 Ω 0402', '470 Ω 0402 resistor'), 1, 'C25117'),
    row(G.power, 'C22', tr('Condensador 100 nF 0402', '100 nF 0402 capacitor'), 1, 'C1525'),
    row(KP, 'JP1', tr('Puente de estaño (o 0 Ω 0603)', 'Solder bridge (or 0 Ω 0603)'), 1, null,
      tr('Une PROG del CH32V003 con el Pro Micro para flashear el teclado sin programador.', 'Connects the CH32V003\'s PROG to the Pro Micro to flash the keypad without a programmer.')),
  ];
  rows.push(
    { group: G.base, ref: 'U2', name: tr('nRF52840 Pro Micro / SuperMini de 13 + 13 pines (con B+ y B−)', '13 + 13 pin nRF52840 Pro Micro / SuperMini (with B+ and B−)'), qty: 1, link: BUY.promicro,
      note: tr('La batería le entra por B+: tiene que ser la versión con B+ y B− junto al USB.', 'The battery feeds it through B+: it must be the version with B+ and B− next to the USB.') },
    { group: G.base, ref: 'U2', name: tr('Tiras de pines macho 2,54 mm (13 + 13 + 3)', '2.54 mm male header strips (13 + 13 + 3)'), qty: 3, link: null,
      note: tr('La de 3 es para los pines del extremo sin USB (la rueda de scroll).', 'The 3-pin one is for the pins at the end away from the USB (the scroll wheel).') },
    { group: G.base, ref: 'U7', name: tr('OLED SH1106 1,3" I2C (128 × 64, 4 pines)', '1.3" I2C SH1106 OLED (128 × 64, 4 pins)'), qty: 1, link: 'https://www.aliexpress.com/item/1005005261231785.html',
      note: tr('El del enlace es el que usa la autora: sus pines son VCC, GND, SCK, SDA y hay que cruzar VCC y GND al montarlo (lo explica el paso de la pantalla). Uno con GND, VCC, SCL, SDA entra recto.',
        'The linked one is what the designer uses: its pins are VCC, GND, SCK, SDA, so VCC and GND have to be crossed when fitting it (the screen step explains how). One with GND, VCC, SCL, SDA fits straight.') },
    { group: G.base, ref: 'R3', name: tr('Resistencia axial 1/4 W 1 MΩ', '1 MΩ 1/4 W axial resistor'), qty: 1, link: null, note: T.dividerNote },
    { group: G.base, ref: 'R4', name: tr('Resistencia axial 1/4 W 1,5 MΩ', '1.5 MΩ 1/4 W axial resistor'), qty: 1, link: null,
      note: tr('El firmware de la placa cuenta con este divisor.', 'The board\'s firmware expects this divider.') },
    { group: G.base, ref: 'SW1', name: tr('Interruptor deslizante lateral SK12D07VG3', 'SK12D07VG3 side slide switch'), qty: 1, link: LCSC('C431547'), note: 'LCSC C431547' },
    { group: G.power, ref: 'BAT', name: tr('Conector JST PH 2.0 de 2 pines, entrada lateral', '2-pin side-entry JST PH 2.0 connector'), qty: 1, link: LCSC('C7499302'), note: 'LCSC C7499302' },
    { group: G.power, ref: '—', name: tr('Batería LiPo 1S con conector JST PH 2.0', '1S LiPo battery with a JST PH 2.0 connector'), qty: 1, link: null,
      note: tr('Plana, de unos 35 × 55 mm: va debajo del teclado, justo por debajo del divisor (R3/R4). Comprueba la polaridad del conector.', 'Flat, about 35 × 55 mm: it goes under the keypad, just below the divider (R3/R4). Check the connector polarity.') },
    { group: G.radio, ref: '—', name: tr('Antena SMA de la banda de tu región (868/915 MHz)', 'SMA antenna for your region\'s band (868/915 MHz)'), qty: 1, link: null, note: T.essential },
  );
  rows.push({ group: G.base, ref: 'J1', name: tr('Puente de estaño', 'Solder bridge'), qty: 1, link: null, note: tr('Elige la alimentación del zumbador.', 'Picks the buzzer supply.') });
  if (cfg.prog) rows.push({ group: KP, ref: 'PROG', name: tr('Tira hembra 2,54 mm de 3 pines', '3-pin 2.54 mm female header'), qty: 1, link: null,
    note: tr('Opcional: para flashear el teclado con un WCH-LinkE.', 'Optional: to flash the keypad with a WCH-LinkE.') });
  return rows;
}

export function buildSteps(cfg) {
  const pcba = cfg.asm === 'pcba';
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  add({ title: T.before,
    text: pcba
      ? tr('Con el PCBA, la placa llega con el LR1262, el CH32V003, el zumbador y el SMD pequeño. Te queda: reset, rueda de scroll, SMA y teclas; los puentes J1 y JP1; el divisor, el interruptor y el conector de batería; el Pro Micro por abajo y, al final, la pantalla, que tapa media cara de arriba.',
        'With the PCBA, the board arrives with the LR1262, the CH32V003, the buzzer and the small SMD parts. What is left: reset, scroll wheel, SMA and keys; the J1 and JP1 bridges; the divider, the switch and the battery connector; the Pro Micro underneath and, last, the screen, which covers half of the top side.')
      : tr('Monta primero todo lo SMD de arriba (de lo más bajo a lo más alto), luego lo pasante, el Pro Micro por abajo y, al final, la pantalla, que tapa media cara de arriba. Para el CH32V003 y el LR1262 hace falta pasta de soldar y aire caliente o placa calefactora.',
        'First fit all the top SMD parts (lowest to tallest), then the through-hole parts, the Pro Micro underneath and, last, the screen, which covers half of the top side. The CH32V003 and the LR1262 need solder paste and hot air or a hot plate.'),
    warn: [tr('Nunca enciendas sin la antena enroscada en el SMA: dañarás la radio.', 'Never power on without the antenna screwed onto the SMA: you will damage the radio.')] });

  if (pcba) {
    add({ title: tr('Revisa el PCBA', 'Check the PCBA'), targets: PCBA, noDrop: true,
      text: tr('Comprueba con lupa que están todas las piezas SMD y que no hay puentes de estaño, sobre todo en el CH32V003 (U1) y alrededor del LR1262 (U8).',
        'Check with a magnifier that every SMD part is there and there are no solder bridges, especially on the CH32V003 (U1) and around the LR1262 (U8).') });
  } else {
    add({ title: tr('Pasivos SMD', 'SMD passives'), targets: ['R1', 'R2', 'R5', 'R6', 'R17', 'R18', 'C1', 'C5', 'C22', 'D4'],
      text: tr('Suelda las resistencias y condensadores 0402/0603: R1 100 Ω, R2 10 kΩ, R5 1 kΩ, R6 470 Ω, R17 y R18 10 kΩ, C1 y C5 10 µF, C22 100 nF, y el ESD D4 junto a la radio (no tiene polaridad).',
        'Solder the 0402/0603 resistors and capacitors: R1 100 Ω, R2 10 kΩ, R5 1 kΩ, R6 470 Ω, R17 and R18 10 kΩ, C1 and C5 10 µF, C22 100 nF, and the D4 ESD next to the radio (it has no polarity).'),
      tips: [tr('R18 va girada 45°.', 'R18 sits at 45°.')] });
    add({ title: tr('Protección de batería (U5 y Q1)', 'Battery protection (U5 and Q1)'), targets: ['U5', 'Q1'],
      text: tr('Suelda el DW01A (U5) y el MOSFET doble HJ8205 (Q1). Los dos son SOT-23-6: el punto del pin 1 tiene que coincidir con el de la serigrafía.',
        'Solder the DW01A (U5) and the HJ8205 dual MOSFET (Q1). Both are SOT-23-6: the pin 1 dot must match the one on the silkscreen.') });
    add({ title: tr('Zumbador y su driver (Q2 y D1)', 'Buzzer and its driver (Q2 and D1)'), targets: ['Q2', 'D1', 'BUZZER1'],
      text: tr('Suelda el MOSFET Si2302 (Q2), el diodo 1N4148WS (D1) con la banda del cátodo hacia arriba (hacia J1) y el zumbador con su + arriba a la izquierda, como la serigrafía.',
        'Solder the Si2302 MOSFET (Q2), the 1N4148WS diode (D1) with its cathode band facing up (towards J1) and the buzzer with its + at the top left, as on the silkscreen.') });
    add({ title: tr('Controlador del teclado (U1)', 'Keypad controller (U1)'), targets: ['U1'],
      text: tr('Suelda el CH32V003F4U6 (QFN-20 de 0,4 mm) con pasta y aire caliente. El punto del pin 1 va en la esquina marcada en la serigrafía.',
        'Solder the CH32V003F4U6 (0.4 mm QFN-20) with paste and hot air. The pin 1 dot goes in the corner marked on the silkscreen.'),
      warn: [tr('Revisa con lupa que no quedan puentes entre pines antes de seguir.', 'Check with a magnifier that there are no bridges between pins before going on.')] });
    add({ title: 'Radio: Elecrow LR1262 (U8)', targets: ['U8'],
      text: tr('El LR1262 tiene pads por debajo (cuatro de masa en el centro): pon pasta en todos, alinéalo y refluye con placa calefactora o aire caliente. Con soldador sólo no llega.',
        'The LR1262 has pads underneath (four ground pads in the middle): put paste on all of them, align it and reflow with a hot plate or hot air. A soldering iron alone will not do.'),
      warn: [SAFETY] });
  }

  add({ title: tr('Reset y rueda de scroll', 'Reset and scroll wheel'), targets: ['U4', 'U12'],
    text: tr('Suelda el pulsador de reset (U4) y la rueda de scroll (U12), que asoma por el borde izquierdo.',
      'Solder the reset button (U4) and the scroll wheel (U12), which sticks out past the left edge.'),
    tips: [tr('La rueda se sujeta por sus pads de masa de las esquinas: deja que quede recta con el borde.', 'The wheel is held by its corner ground pads: keep it square with the edge.')] });
  add({ title: tr('Conector SMA (RF3)', 'SMA connector (RF3)'), targets: ['RF3'],
    text: tr('Encaja el SMA de borde en el canto de arriba: el pin central sobre su pad y las patas de masa pinzando la placa. Suelda las de arriba y las de abajo.',
      'Slide the edge-mount SMA onto the top edge: the centre pin on its pad and the ground legs gripping the board. Solder the top and the bottom legs.') });
  add({ title: tr('Teclado (SW2…SW13)', 'Keypad (SW2…SW13)'), targets: KEY_REFS,
    text: tr('Suelda los 12 pulsadores de 6 × 6 mm. Sujétalos planos mientras sueldas la primera pata para que queden todos a la misma altura.',
      'Solder the 12 6 × 6 mm switches. Hold each one flat while soldering the first leg so they all end up at the same height.') });

  add({ title: tr('Alimentación del zumbador (J1)', 'Buzzer supply (J1)'), targets: ['J1'],
    text: cfg.buzz === 'bat'
      ? tr('Une con estaño el pad central de J1 con el de BAT: el zumbador va directo a la batería y suena algo más fuerte.', 'Bridge J1\'s centre pad to the BAT one with solder: the buzzer runs straight from the battery and is a bit louder.')
      : tr('Une con estaño el pad central de J1 con el de VCC: el zumbador va a los 3,3 V.', 'Bridge J1\'s centre pad to the VCC one with solder: the buzzer runs from 3.3 V.'),
    warn: [tr('Sólo un lado: si unes los tres pads, cortocircuitas la batería con los 3,3 V.', 'One side only: bridging all three pads shorts the battery to 3.3 V.')] });
  add({ title: T.dividerStep, targets: ['R3', 'R4'],
    text: tr('Suelda las resistencias axiales del divisor de batería: 1 MΩ en R3 (arriba) y 1,5 MΩ en R4 (abajo). Corta lo que sobre de las patas por abajo.',
      'Solder the battery divider\'s axial resistors: 1 MΩ on R3 (top) and 1.5 MΩ on R4 (bottom). Trim the excess leg length underneath.'),
    tips: [tr('Bandas de 1 MΩ: marrón, negro, negro, amarillo. Las de 1,5 MΩ: marrón, verde, negro, amarillo.', '1 MΩ bands: brown, black, black, yellow. 1.5 MΩ: brown, green, black, yellow.')] });
  const bottom = ['SW1', 'BAT', 'JP1', ...(cfg.prog ? ['PROG'] : [])];
  add({ title: tr('Cara de abajo: interruptor, batería' + (cfg.prog ? ' y PROG' : ''), 'Bottom side: switch, battery' + (cfg.prog ? ' and PROG' : '')), side: 'B', targets: bottom,
    text: tr('Por la cara de abajo, coloca el interruptor SW1 con la palanca hacia fuera del borde y el conector BAT con la boca hacia el teclado; suéldalos por arriba.',
      'On the bottom side, place SW1 with its lever sticking out past the edge and the BAT connector with its opening facing the keypad; solder them from the top.')
      + (cfg.prog ? tr(' Pon también la tira hembra de 3 pines en PROG (VCC, PROG, GND).', ' Also fit the 3-pin female header on PROG (VCC, PROG, GND).') : '')
      + tr(' Por último, une con estaño los dos pads de JP1.', ' Finally, bridge JP1\'s two pads with solder.'),
    warn: [tr('El + de la batería está en el pin marcado +++. Comprueba el cable de tu batería antes de enchufarla: los JST PH no siguen una norma de colores.',
      'The battery + is on the pin marked +++. Check your battery\'s lead before plugging it in: JST PH connectors do not follow a colour standard.')],
    tips: [tr('JP1 sólo hace falta para flashear el teclado desde la propia KeiMesh.', 'JP1 is only needed to flash the keypad from the KeiMesh itself.')] });
  add({ title: tr('Pro Micro · pines con su separador', 'Pro Micro · headers with their spacer'), side: 'B', targets: ['U2_PINS', 'U2_SPACER'], ghost: ['U2'],
    text: tr('Mete las tiras de pines macho (13 + 13 y una de 3) por la cara de abajo, con el lado CORTO dentro de la KeiMesh y el separador de plástico apoyado en la placa. NO quites el separador: el Pro Micro va apoyado encima.',
      'Insert the male header strips (13 + 13 and a 3-pin one) from the bottom side, with the SHORT side into the KeiMesh and the plastic spacer resting on the board. Do NOT remove the spacer: the Pro Micro sits on top of it.'),
    tips: [
      tr('La tira de 3 va en los tres agujeros del extremo sin USB: son los de la rueda de scroll (giro y pulsación).',
        'The 3-pin strip goes in the three holes at the end away from the USB: they carry the scroll wheel (turn and push).'),
      tr('Pon el Pro Micro encima sin soldar para que las tiras queden alineadas.', 'Rest the Pro Micro on top without soldering so the strips stay aligned.'),
    ] });
  add({ title: tr('Pro Micro · soldar', 'Pro Micro · solder'), side: 'B', targets: ['U2'], sets: { pinsSoldered: true, trimmed: true },
    text: tr('Coloca el Pro Micro sobre los pines, apoyado en el separador y con el USB-C hacia el borde del interruptor. Suelda todos los pines en el Pro Micro y, por la cara de arriba, en la KeiMesh. Corta lo que sobre por los dos lados.',
      'Fit the Pro Micro onto the pins, resting on the spacer, with the USB-C towards the switch edge. Solder every pin on the Pro Micro and, from the top side, on the KeiMesh. Trim the excess on both sides.'),
    warn: [tr('Por arriba, corta los pines a ras: la pantalla va unos 3 mm por encima.', 'On the top side, trim the pins flush: the screen sits about 3 mm above them.')] });
  add({ title: tr('Pantalla OLED 1,3" (U7)', '1.3" OLED screen (U7)'), targets: ['U7'],
    text: tr('Pon cinta Kapton en la parte de atrás de la pantalla, encájala en sus 4 agujeros y suéldala por abajo. Deja que quede paralela a la placa, a unos 3 mm.',
      'Put Kapton tape on the back of the screen, fit it into its 4 holes and solder it from below. Keep it parallel to the board, about 3 mm above it.'),
    warn: [
      tr('La PCB espera SDA, SCL, VCC, GND de izquierda a derecha (vista desde arriba). Muchos módulos de 1,3" traen VCC y GND al revés (VCC, GND, SCK, SDA): mira la serigrafía del tuyo antes de soldar. Soldado al revés, la pantalla recibe la tensión invertida.',
        'The PCB expects SDA, SCL, VCC, GND from left to right (seen from the top). Many 1.3" modules have VCC and GND the other way round (VCC, GND, SCK, SDA): read your module\'s silkscreen before soldering. Fitted that way, the screen gets reversed polarity.'),
    ],
    tips: [
      tr('Si tu módulo tiene VCC y GND al revés (como el del enlace de la lista), crúzalos: dobla esos dos pines del cabezal para que cada uno entre en el agujero del otro y pon un trozo de termorretráctil en uno de ellos para que no se toquen. SDA y SCL van rectos.',
        'If your module has VCC and GND the other way round (like the one linked in the BOM), cross them: bend those two header pins so each one goes into the other\'s hole, and put a piece of heatshrink on one of them so they cannot short. SDA and SCL go straight.'),
      tr('Debajo quedan la radio, el zumbador y la rueda de scroll: la cinta evita cortos con la parte de atrás de la pantalla.',
      'The radio, the buzzer and the scroll wheel sit underneath: the tape prevents shorts with the back of the screen.'),
    ] });
  add({ title: tr('Firmware del teclado', 'Keypad firmware'),
    text: cfg.prog
      ? tr(`Antes que Meshtastic: el CH32V003 lleva su propio firmware (${KEYPAD_FW}). Con un WCH-LinkE en PROG: wlink flash keimesh-keypad.bin.`,
        `Before Meshtastic: the CH32V003 runs its own firmware (${KEYPAD_FW}). With a WCH-LinkE on PROG: wlink flash keimesh-keypad.bin.`)
      : tr(`Antes que Meshtastic: el CH32V003 lleva su propio firmware (${KEYPAD_FW}). Con JP1 puesto, conecta el USB, haz doble toque en reset, copia keimesh-keypad-flasher.uf2 a la unidad USB y pulsa la rueda para flashear el teclado.`,
        `Before Meshtastic: the CH32V003 runs its own firmware (${KEYPAD_FW}). With JP1 fitted, plug in USB, double-tap reset, copy keimesh-keypad-flasher.uf2 onto the USB drive and push the wheel to flash the keypad.`),
    tips: [tr('Más adelante puedes actualizar el teclado igual: tu configuración de Meshtastic se conserva.', 'You can update the keypad the same way later on: your Meshtastic settings are kept.')] });
  add({ title: tr('Antena, Meshtastic y batería', 'Antenna, Meshtastic and battery'), side: 'B', targets: ['BATT'],
    text: tr(`Enrosca la antena primero: Meshtastic puede transmitir nada más arrancar. Flashea Meshtastic para KeiMesh desde ${FW} (o desde la PR del firmware)` + (cfg.prog ? '' : ': doble toque en reset y copia su UF2 a la unidad USB') + '. Luego enchufa la batería en BAT, sujétala debajo del teclado, justo por debajo del divisor (R3/R4), y enciende con SW1.',
      `Screw on the antenna first: Meshtastic can transmit as soon as it boots. Flash Meshtastic for KeiMesh from ${FW} (or from the firmware PR)` + (cfg.prog ? '' : ': double-tap reset and copy its UF2 onto the USB drive') + '. Then plug the battery into BAT, hold it under the keypad just below the divider (R3/R4) and switch on with SW1.'),
    warn: [SAFETY],
    tips: [tr('Escribe como en un móvil antiguo: pulsa la misma tecla otra vez en menos de 1 s para pasar de letra. La rueda mueve y su pulsación selecciona.',
      'Type like on an old phone: press the same key again within 1 s to move to the next letter. The wheel scrolls and pushing it selects.')] });
  return S;
}

export function partsUsed(cfg) {
  const p = [...PCBA, 'U4', 'U12', 'RF3', ...KEY_REFS, 'JP1', 'J1', 'R3', 'R4', 'U7', 'SW1', 'BAT', 'U2', 'U2_PINS', 'U2_SPACER', 'BATT'];
  if (cfg.prog) p.push('PROG');
  return p;
}
