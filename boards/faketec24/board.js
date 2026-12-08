// Placa: FakeTec 2.4G (https://github.com/sqtactical/FakeTec_2.4G)
// Formato Heltec V3 con E28-2G4M27SX. Coordenadas en mm del Gerber de EasyEDA.
import { RADIOS, REGULATORS, DIVIDERS, BUY, SAFETY, radioStep, dividerRows } from '../common.js';

export const META = {
  id: 'faketec24',
  name: 'FakeTec 2.4G',
  source: { label: 'sqtactical/FakeTec_2.4G', url: 'https://github.com/sqtactical/FakeTec_2.4G' },
};
export const BOOL_KEYS = ['socket', 'oled'];
export const PHOTOS = {};

const PM = [94.63, -139.48, 112.63, -105.88];
const PARTS = {
  U8: { kind: 'radio', rect: [95.63, -105.92, 111.63, -85.92], rot: -90, h: 2.8, pcb: 0x1d5e3c, shield: [0.3, 0.06, 0.97, 0.94], ipex: [-7.5, 0], label: 'U8 · E28-2G4M27SX' },
  U2_SOCKET: { kind: 'femaleHeaders', rect: PM, pinsFrom: 'U2', label: 'Tiras hembra de perfil bajo (zócalo)' },
  U2: { kind: 'promicro', rect: PM, rot: 90, label: 'U2 · nRF52840 Pro Micro' },
  U10: { kind: 'boost', variant: 'minibb', title: 'BUCK-BOOST', rect: [101.79, -126.38, 109.29, -116.18], side: 'B', lift: 1.5, label: 'U10 · Mini Buck-Boost' },
  SWAlimentacion1: { kind: 'sjumper', rect: [99.12, -122.2, 100.52, -118.1], side: 'B', label: 'Selector alimentación E28' },
  R1: { kind: 'resistor', rect: [101.05, -94.61, 102.65, -91.06], side: 'B', rot: 90, pinsFrom: '1004', label: 'Divisor batería (1004)' },
  R2: { kind: 'resistor', rect: [104.61, -94.61, 106.21, -91.06], side: 'B', rot: 90, pinsFrom: '6803', label: 'Divisor batería (6803)' },
  RST: { kind: 'button', rect: [91.51, -131.79, 94.41, -127.79], rot: 90, label: 'RST · Reset' },
  USR: { kind: 'button', rect: [112.85, -131.79, 115.75, -127.79], rot: 90, label: 'USR · Botón de usuario' },
  OLED1: { kind: 'oled', rect: [89.7, -124.39, 116.4, -97.09], label: 'OLED SSD1306 0.96"' },
};

export const VERSIONS = {
  v21: { name: 'V2.1', note: 'V2.1: serigrafía mejorada y pistas de alimentación más gruesas. Pendiente de testear.', tex: 'boards/faketec24/assets/v21', parts: PARTS, radios: ['e28'] },
};

export const DEFAULTS = { ver: 'v21', radio: 'e28', reg: 'minibb', div: 'r1m', socket: false, oled: true };
const REGS = ['minibb', 'qrp'];

export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  cfg.ver = 'v21'; cfg.radio = 'e28';
  if (!REGS.includes(cfg.reg)) cfg.reg = 'minibb';
  if (!DIVIDERS[cfg.div]) cfg.div = 'r1m';
  return cfg;
}

export function form(cfg) {
  return [
    { key: 'reg', label: 'Alimentación del E28', type: 'cards', options: REGS.map(k => [k, REGULATORS[k]]) },
    { key: 'div', label: 'Divisor de batería', type: 'seg', options: Object.entries(DIVIDERS).map(([k, d]) => [k, d.name]) },
    { type: 'checks', items: [
      { key: 'oled', label: 'Pantalla OLED SSD1306' },
      { key: 'socket', label: 'Pro Micro desmontable (hembras de perfil bajo)' },
    ] },
  ];
}

export function partOverrides(cfg) {
  const d = DIVIDERS[cfg.div];
  return {
    R1: { text: d.c1 }, R2: { text: d.c2 },
    U8: { text: RADIOS.e28.mark() },
    SWAlimentacion1: { bridgeNet: cfg.reg === 'qrp' ? '3.3V' : 'BB_OUT' },
  };
}

export function buildBOM(cfg) {
  const r = RADIOS.e28, d = DIVIDERS[cfg.div];
  const rows = [
    { group: 'Base', ref: 'U2', name: 'nRF52840 Pro Micro / SuperMini', qty: 1, link: BUY.promicro, note: 'Comprueba que el bootloader es compatible antes de soldarlo.' },
  ];
  if (cfg.socket) rows.push({ group: 'Base', ref: 'U2', name: 'Tiras hembra de perfil bajo 2,54 mm × 12', qty: 2, link: null, note: 'Opcional: Pro Micro desmontable.' });
  rows.push(...dividerRows(d, 'R1, R2'),
    { group: 'Base', ref: 'RST, USR', name: 'Pulsador SMD 3×4×2 mm (2 pines)', qty: 2, link: BUY.button, note: 'Reset y botón de usuario.' },
    { group: 'Radio', ref: 'U8', name: r.name, qty: 1, link: r.link, note: r.desc },
    { group: 'Radio', ref: '—', name: 'Antena 2.4 GHz + pigtail IPEX', qty: 1, link: BUY.ant24, note: 'Tiene que ser de 2.4 GHz, no de sub-GHz.' },
  );
  if (cfg.reg === 'minibb') rows.push({ group: 'Regulador', ref: 'U10', name: REGULATORS.minibb.name, qty: 1, link: REGULATORS.minibb.link, note: 'Para el E28 a potencia completa (+27 dBm).' });
  if (cfg.oled) rows.push({ group: 'Opcional', ref: 'OLED1', name: 'Pantalla OLED SSD1306 I2C 0.96"', qty: 1, link: BUY.oled, note: 'Con cinta Kapton debajo.' });
  rows.push({ group: 'Energía', ref: '—', name: 'Batería LiPo 1S con conector', qty: 1, link: null, note: 'Como en un Heltec V3.' });
  return rows;
}

export function buildSteps(cfg) {
  const d = DIVIDERS[cfg.div];
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  add({ title: 'Antes de empezar', text: 'Monta por altura de componente: lo más bajo primero. El E28 sobresale un poco de la placa: algunas cajas de Heltec/FakeTec necesitan un pequeño retoque.',
    warn: ['Nunca enciendas sin una antena de 2.4 GHz conectada al E28.'] });
  add(radioStep(RADIOS.e28, 'U8', {
    tips: [
      'Método A (recomendado): pasta de soldar en los pads, alinea el módulo y refluye en placa caliente.',
      'Método B: fija dos esquinas opuestas, mucho flux y arrastre con punta de cuchilla (KU). Limpia con alcohol isopropílico.',
      'Método C: pad a pad con punta fina, precalentando la placa a 80-90 ºC. Ten malla desoldadora a mano.',
    ] }));
  if (cfg.reg === 'minibb') add({ title: 'Mini Buck-Boost (U10)', side: 'B', targets: ['U10'], text: 'Suelda el mini buck-boost en su huella. Lleva el E28 a potencia completa (+27 dBm).',
    warn: ['Ajústalo y mide 3.3 V a la salida antes de cerrar el selector.'] });
  add({ title: 'Pro Micro nRF52840 (U2)', targets: cfg.socket ? ['U2_SOCKET', 'U2'] : ['U2'],
    text: cfg.socket ? 'Suelda las tiras hembra de perfil bajo a la placa y encaja el Pro Micro con el USB-C hacia el borde inferior.' : 'Suelda el Pro Micro directamente a la placa con el USB-C hacia el borde inferior.',
    tips: ['Si va directo, puedes usar los pines que trae o soldar por los agujeros castellados.'] });
  add({ title: 'Resistencias del divisor', side: 'B', targets: ['R1', 'R2'], text: `Suelda ${d.r1} en el pad 1004 y ${d.r2} en el 6803 (1206).` });
  add({ title: 'Pulsadores RST y USR', targets: ['RST', 'USR'], text: 'Suelda los dos pulsadores SMD: reset y botón de usuario.' });
  add({ title: 'Selector de alimentación del E28', side: 'B', targets: ['SWAlimentacion1'],
    text: cfg.reg === 'qrp' ? 'Une el pad central con el lado ProMicro: el E28 tira del regulador del Pro Micro (~24 dBm).' : 'Une el pad central con el lado Buck-boost: el E28 a potencia completa.' });
  if (cfg.oled) add({ title: 'Pantalla OLED', targets: ['OLED1'], text: 'Suelda la OLED SSD1306 por sus 4 pines (SDA, SCL, VCC, GND), encima del Pro Micro.',
    warn: ['Pon cinta Kapton o aislante bajo la pantalla para que sus pines no hagan contacto con el Pro Micro.'] });
  add({ title: 'Antena y primer encendido', text: 'Conecta el pigtail IPEX y la antena de 2.4 GHz antes de enchufar USB o batería. Flashea la variante de firmware de este repositorio.',
    warn: [SAFETY] });
  return S;
}

export function partsUsed(cfg) {
  const p = ['U8', 'U2', 'R1', 'R2', 'RST', 'USR', 'SWAlimentacion1'];
  if (cfg.socket) p.push('U2_SOCKET');
  if (cfg.reg === 'minibb') p.push('U10');
  if (cfg.oled) p.push('OLED1');
  return p;
}
