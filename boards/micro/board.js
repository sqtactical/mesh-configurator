// Placa: Albatastic Micro (https://github.com/sqtactical/PCB-Albatastic-micro)
// Coordenadas en mm del Gerber de KiCad. El E22 ocupa toda la cara de arriba; el Pro Micro va por abajo.
import { RADIOS, BANDS, DIVIDERS, BUY, SAFETY, proMicroSteps, radioStep, dividerRows } from '../common.js';

export const META = {
  id: 'micro',
  name: 'Albatastic Micro',
  source: { label: 'sqtactical/PCB-Albatastic-micro', url: 'https://github.com/sqtactical/PCB-Albatastic-micro' },
};
export const BOOL_KEYS = ['socket', 'tlv', 'reset'];
export const PHOTOS = {};

const row = (x0, y, n, pitch = 2.54) => Array.from({ length: n }, (_, i) => [+(x0 + i * pitch).toFixed(2), y]);
const PM = [130.68, -111.1, 164.28, -93.01];
const PARTS = {
  U1: { kind: 'radio', rect: [126.38, -114.76, 164.88, -90.76], h: 3.9, pcb: 0x1d5e3c, shield: [0.01, 0.06, 0.96, 0.94], label: 'E22 / E22P' },
  U5_PINS: { kind: 'maleHeaders', rect: PM, side: 'B', pinsFrom: 'U5', label: 'Pines macho del Pro Micro' },
  U5_SPACER: { kind: 'spacer', rect: PM, side: 'B', pinsFrom: 'U5', label: 'Separador de plástico de los pines' },
  U5_SOCKET: { kind: 'femaleHeaders', rect: PM, side: 'B', pinsFrom: 'U5', label: 'Tiras hembra (zócalo)' },
  U5: { kind: 'promicro', rect: PM, side: 'B', rot: 180, label: 'nRF52840 Pro Micro (cara de abajo)',
    pins: [...row(132.24, -94.39, 13), ...row(134.76, -109.72, 9)] },
  R1: { kind: 'resistor', rect: [126.7, -96.6, 128.3, -93.4], side: 'B', rot: 90, label: 'Divisor batería (1004)' },
  R2: { kind: 'resistor', rect: [126.7, -101.6, 128.3, -98.4], side: 'B', rot: 90, label: 'Divisor batería (6803)' },
  TLV: { kind: 'sot', rect: [146.6, -93.2, 150.6, -90.2], side: 'B', label: 'TLV840 · supervisor de tensión' },
  SW1: { kind: 'button', rect: [152.25, -92.95, 156.25, -90.05], side: 'B', label: 'RST · Reset' },
  SWE22P1: { kind: 'sjumper', rect: [126.85, -113.0, 128.15, -110.0], side: 'B', smdPins: true,
    pins: [[127.5, -110.55], [127.5, -111.5], [127.5, -112.45]], label: 'Selector E22 / E22P' },
};

export const VERSIONS = {
  v11: { name: 'V1.1', note: 'V1.1: añade plano de GND continuo para mejorar RF y ruido. En fase de testeo.', tex: 'boards/micro/assets/v11', parts: PARTS, radios: ['e22p', 'e22'] },
  v10: { name: 'V1.0 (estable)', note: 'V1.0: estable y testeada con éxito.', tex: 'boards/micro/assets/v10', parts: PARTS, radios: ['e22p', 'e22'] },
};

export const DEFAULTS = { ver: 'v11', radio: 'e22p', band: 'b', div: 'r680k', socket: false, tlv: true, reset: true };

export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  if (!VERSIONS[cfg.ver]) cfg.ver = DEFAULTS.ver;
  if (!VERSIONS[cfg.ver].radios.includes(cfg.radio)) cfg.radio = 'e22p';
  if (!BANDS[cfg.band]) cfg.band = 'b';
  if (!DIVIDERS[cfg.div]) cfg.div = 'r680k';
  return cfg;
}

export function form(cfg) {
  const V = VERSIONS[cfg.ver];
  return [
    { key: 'ver', label: 'Versión de PCB', type: 'seg', options: Object.entries(VERSIONS).map(([k, v]) => [k, v.name]), hint: V.note },
    { key: 'radio', label: 'Radio', type: 'cards', options: V.radios.map(k => [k, RADIOS[k]]) },
    { key: 'band', label: 'Banda E22/E22P (selector)', type: 'seg', options: Object.entries(BANDS).map(([k, b]) => [k, b.name]) },
    { key: 'div', label: 'Divisor de batería', type: 'seg', options: Object.entries(DIVIDERS).map(([k, d]) => [k, d.name]) },
    { type: 'checks', items: [
      { key: 'socket', label: 'Pro Micro desmontable (zócalo)' },
      { key: 'tlv', label: 'Supervisor de tensión TLV840' },
      { key: 'reset', label: 'Botón de reset' },
    ] },
  ];
}

export function partOverrides(cfg) {
  const d = DIVIDERS[cfg.div];
  // serigrafía: "E22P" arriba, "E22 / E22P-433" abajo
  return { R1: { text: d.c1 }, R2: { text: d.c2 }, U1: { text: RADIOS[cfg.radio].mark(cfg.band) }, SWE22P1: { bridge: cfg.band === 'a' ? 'up' : 'down' } };
}

export function buildBOM(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div];
  const rows = [
    { group: 'Base', ref: 'U5', name: 'nRF52840 Pro Micro / SuperMini', qty: 1, link: BUY.promicro, note: '' },
    { group: 'Base', ref: 'U5', name: 'Tiras de pines macho 2,54 mm (13 + 9)', qty: 2, link: null, note: 'Suelen venir con el Pro Micro.' },
  ];
  if (cfg.socket) rows.push({ group: 'Base', ref: 'U5', name: 'Tiras de pines hembra 2,54 mm (zócalo)', qty: 2, link: null, note: 'Opcional: Pro Micro desmontable. Suma altura.' });
  rows.push(...dividerRows(d, 'R1, R2'));
  if (cfg.tlv) rows.push({ group: 'Base', ref: 'TLV', name: 'Supervisor de tensión TLV840 (SOT-23-5)', qty: 1, link: null, note: 'Opcional: reinicio limpio si cae la tensión.' });
  if (cfg.reset) rows.push({ group: 'Base', ref: 'SW1', name: 'Pulsador SMD de reset', qty: 1, link: BUY.button, note: 'Opcional.' });
  rows.push(
    { group: 'Radio', ref: 'U1', name: `${r.name} (${BANDS[cfg.band].name})`, qty: 1, link: r.link, note: r.desc },
    { group: 'Radio', ref: '—', name: 'Antena de la banda de tu radio + pigtail', qty: 1, link: null, note: 'Imprescindible antes de encender.' },
    { group: 'Energía', ref: '—', name: 'Batería Li-ion / LiPo 1S', qty: 1, link: null, note: 'Al pad 5V (+) y GND (−); y a BAT para medirla.' },
  );
  return rows;
}

export function buildSteps(cfg) {
  const r = RADIOS[cfg.radio], d = DIVIDERS[cfg.div];
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  add({ title: 'Antes de empezar', text: 'La Micro sigue el orden de la Compact: primero el E22 arriba, luego el selector y el Pro Micro por abajo.',
    warn: ['Conecta SIEMPRE la antena antes de encender: transmitir sin antena destruye el amplificador del E22.'] });
  add(radioStep(r, 'U1'));
  add({ title: 'Selector E22 / E22P', side: 'B', targets: ['SWE22P1'],
    text: `Por la cara de abajo, une con un punto de estaño el pad central con el de ${cfg.band === 'a' ? 'abajo ("E22 / E22P-433")' : 'arriba ("E22P")'}.` });
  S.push(...proMicroSteps(cfg, {
    side: 'B', rows: '13 + 9', boardName: 'Albatastic', usb: 'hacia el borde derecho (flecha USBC de la serigrafía)',
    underWarn: 'El E22 ya está soldado arriba: las tiras entran por la cara de abajo.',
    tips: ['Truco: corta 1 espadín y alinéalo primero con el primer agujero, que es más pequeño y entra ajustado.'],
  }).map(s => ({ warn: [], tips: [], targets: [], ghost: [], removes: [], ...s })));
  add({ title: 'Pasivos de la cara de abajo', side: 'B', targets: ['R1', 'R2', ...(cfg.tlv ? ['TLV'] : []), ...(cfg.reset ? ['SW1'] : [])],
    text: `Suelda el divisor (${d.r1} en el pad 1004 y ${d.r2} en el 6803)` + (cfg.tlv ? ', el supervisor TLV840' : '') + (cfg.reset ? ' y el botón de reset' : '') + '.' });
  add({ title: 'Alimentación y monitoreo', side: 'B',
    text: 'Batería directa o 5 V regulados: positivo al pad 5V y negativo a GND. Para medir la batería, su positivo va al pad BAT. Si alimentas todo con la batería, suelda el pequeño jumper previsto para ello.',
    warn: ['Con la batería directa el E22 no llega a 1 W.'] });
  add({ title: 'Verificación final', text: 'Conecta la antena, enciende el nodo y comprueba que el firmware arranca y lee la batería.', warn: [SAFETY] });
  return S;
}

export function partsUsed(cfg) {
  const p = ['U1', 'U5', 'U5_PINS', 'U5_SPACER', 'R1', 'R2', 'SWE22P1'];
  if (cfg.socket) p.push('U5_SOCKET');
  if (cfg.tlv) p.push('TLV');
  if (cfg.reset) p.push('SW1');
  return p;
}
