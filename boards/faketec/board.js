// Placa: FakeTec V3 de gargomoma (https://github.com/gargomoma/fakeTec_pcb), incluida con su permiso.
// Gerber fakeTec_pcb_v3_2024-12-17 (EasyEDA, sin FlyingProbe): pines sacados de los pads y redes de la serigrafía.
import { tr, AE, RADIOS, DIVIDERS, BUY, SAFETY, G, T, radioStep, dividerRows } from '../common.js';

export const META = {
  id: 'faketec',
  name: 'FakeTec V3',
  source: { label: 'gargomoma/fakeTec_pcb', url: 'https://github.com/gargomoma/fakeTec_pcb' },
};
export const BOOL_KEYS = ['socket', 'oled'];
export const PHOTOS = {};

const col = (x, y0, n, pitch = 2.54) => Array.from({ length: n }, (_, i) => [x, +(y0 + i * pitch).toFixed(2)]);
const PM = [-9, 2.63, 9, 36.23];
const PM_PINS = [...col(-7.62, 4.19, 13), ...col(7.62, 4.19, 13)];
// radio: 8 + 8 pads a 2 mm; 3.3V es el tercero empezando por el ANT
const RADIO_PINS = [...col(-8, 37.83, 8, 2), ...col(8, 37.83, 8, 2)].map(([x, y]) => (x < 0 && y === 47.83 ? [x, y, '3V3'] : [x, y]));
const PARTS = {
  U1: { kind: 'radio', rect: [-8.9, 36.6, 8.9, 53.1], h: 2.6, pcb: 0x1d1f22, shield: [0.08, 0.06, 0.92, 0.8], smdPins: true, pins: RADIO_PINS, label: 'HT-RA62 / RA-01SH' },
  U2_SOCKET: { kind: 'femaleHeaders', rect: PM, pinsFrom: 'U2', h: 4.6, label: tr('Tiras hembra de perfil bajo (zócalo)', 'Low-profile female headers (socket)') },
  U2: { kind: 'promicro', rect: PM, rot: 90, direct: true, socketH: 4.9, pins: PM_PINS, label: 'nRF52840 Pro Micro' },
  R1: { kind: 'resistor', rect: [0.98, 18.6, 2.58, 22.55], side: 'B', rot: 90, smdPins: true, pins: [[1.78, 19.17], [1.78, 21.97]], label: tr('R1 · divisor de batería (1004)', 'R1 · battery divider (1004)') },
  R2: { kind: 'resistor', rect: [-2.58, 18.6, -0.98, 22.55], side: 'B', rot: 90, smdPins: true, pins: [[-1.78, 19.17], [-1.78, 21.97]], label: tr('R2 · divisor de batería (1004)', 'R2 · battery divider (1004)') },
  RST: { kind: 'button', rect: [-12.26, 8.71, -9.36, 12.75], rot: 90, smdPins: true, pins: [[-10.81, 8.71], [-10.81, 12.78]], label: 'RST · Reset' },
  BTN: { kind: 'button', rect: [9.26, 8.71, 12.16, 12.75], rot: 90, smdPins: true, pins: [[10.71, 8.68], [10.71, 12.75]], label: tr('BTN · Botón de usuario', 'BTN · User button') },
  OLED1: { kind: 'oled', rect: [-14.73, 19.75, 11.97, 47.05], pins: col(10.67, 29.72, 4), label: 'OLED SSD1306 0.96"' },
};

export const VERSIONS = {
  v3: { name: 'V3', note: tr('V3 (2024-12-17) de gargomoma: pads más grandes, dos pulsadores y acceso al boost de carga.', 'V3 (2024-12-17) by gargomoma: bigger pads, two push buttons and access to the charge boost.'),
    tex: 'boards/faketec/assets/v3', parts: PARTS, radios: ['ra62', 'ra01sh'] },
};

const RADIO = {
  ra62: RADIOS.ra62,
  ra01sh: { name: 'Ai-Thinker Ra-01SH', power: '3V3', link: AE('1005002561194884'), mark: () => ['Ai-Thinker', 'RA-01SH', 'SX1262'],
    desc: tr('SX1262 sin TCXO. Usa el firmware para placas sin TCXO.', 'SX1262 without TCXO. Use the firmware for boards without TCXO.') },
};

export const DEFAULTS = { ver: 'v3', radio: 'ra62', socket: false, oled: false };

export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  cfg.ver = 'v3';
  if (!RADIO[cfg.radio]) cfg.radio = 'ra62';
  return cfg;
}

export function form(cfg) {
  return [
    { key: 'radio', label: 'Radio', type: 'cards', options: VERSIONS.v3.radios.map(k => [k, RADIO[k]]), hint: VERSIONS.v3.note },
    { type: 'checks', items: [
      { key: 'oled', label: tr('Pantalla OLED SSD1306', 'SSD1306 OLED screen') },
      { key: 'socket', label: tr('Pro Micro desmontable (hembras de perfil bajo)', 'Removable Pro Micro (low-profile female headers)') },
    ] },
  ];
}

export function partOverrides(cfg) {
  return { R1: { text: DIVIDERS.r1m.c1 }, R2: { text: DIVIDERS.r1m.c2 }, U1: { text: RADIO[cfg.radio].mark() } };
}

export function buildBOM(cfg) {
  const r = RADIO[cfg.radio];
  const rows = [
    { group: G.base, ref: 'U2', name: 'nRF52840 Pro Micro / SuperMini', qty: 1, link: BUY.promicro,
      note: tr('Pruébalo antes de soldarlo: algunos se venden sin bootloader.', 'Test it before soldering: some are sold without a bootloader.') },
  ];
  if (cfg.socket) rows.push({ group: G.base, ref: 'U2', name: tr('Tiras hembra de perfil bajo 2,54 mm × 13', '2.54 mm low-profile female headers × 13'), qty: 2, link: null,
    note: tr('Opcional: Pro Micro desmontable.', 'Optional: removable Pro Micro.') });
  rows.push(...dividerRows(DIVIDERS.r1m, 'R1, R2'),
    { group: G.base, ref: 'RST, BTN', name: tr('Pulsador SMD 3×4×2 mm (2 pines)', '3×4×2 mm SMD push button (2 pins)'), qty: 2, link: BUY.button, note: tr('Reset y botón de usuario.', 'Reset and user button.') },
    { group: G.radio, ref: 'U1', name: r.name, qty: 1, link: r.link, note: r.desc },
    { group: G.radio, ref: '—', name: T.ant, qty: 1, link: null, note: T.essential },
  );
  if (cfg.oled) rows.push({ group: G.opt, ref: 'OLED1', name: tr('Pantalla OLED SSD1306 I2C 0.96"', '0.96" I2C SSD1306 OLED screen'), qty: 1, link: BUY.oled,
    note: tr('Con cinta aislante debajo.', 'With insulating tape underneath.') });
  rows.push({ group: G.power, ref: '—', name: T.bat1s, qty: 1, link: null, note: tr('A B+ y B−.', 'To B+ and B−.') });
  return rows;
}

export function buildSteps(cfg) {
  const r = RADIO[cfg.radio], d = DIVIDERS.r1m;
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  add({ title: T.before, text: tr('Primero la radio y el Pro Micro; después las resistencias y los pulsadores. Comprueba que el Pro Micro arranca antes de soldarlo.',
    'First the radio and the Pro Micro; then the resistors and buttons. Check that the Pro Micro boots before soldering it.'),
    warn: [SAFETY] });
  add(radioStep(r, 'U1', { photo: undefined }));
  add({ title: 'Pro Micro nRF52840', targets: cfg.socket ? ['U2_SOCKET', 'U2'] : ['U2'],
    text: cfg.socket
      ? tr('Suelda las tiras hembra de perfil bajo a la placa y encaja el Pro Micro con el USB-C hacia el borde inferior.', 'Solder the low-profile female headers to the board and plug in the Pro Micro with the USB-C towards the bottom edge.')
      : tr('Suelda el Pro Micro a la placa con el USB-C hacia el borde inferior.', 'Solder the Pro Micro onto the board with the USB-C towards the bottom edge.'),
    tips: [tr('Para cargar más deprisa puedes unir los pads "boost" de debajo del Pro Micro, antes de montarlo.', 'For faster charging you can bridge the "boost" pads under the Pro Micro, before mounting it.')] });
  add({ title: T.dividerStep, side: 'B', targets: ['R1', 'R2'], text: tr(`Suelda dos resistencias 1206 de ${d.r1} en R1 y R2, por la cara de abajo. También valen dos resistencias pasantes en los agujeros B+, Bat% y B−.`,
    `Solder two ${d.r1} 1206 resistors on R1 and R2, on the bottom side. Two through-hole resistors in the B+, Bat% and B− holes also work.`) });
  add({ title: tr('Pulsadores RST y BTN', 'RST and BTN buttons'), targets: ['RST', 'BTN'], text: tr('Suelda los dos pulsadores SMD: reset y botón de usuario.', 'Solder the two SMD buttons: reset and user button.') });
  if (cfg.oled) add({ title: tr('Pantalla OLED', 'OLED screen'), targets: ['OLED1'],
    text: tr('Conecta la OLED SSD1306 a los 4 agujeros I2C del lateral (GND, 3.3V, SCL, SDA), sobre la placa.', 'Connect the SSD1306 OLED to the 4 I2C holes on the side (GND, 3.3V, SCL, SDA), above the board.'),
    warn: [tr('Comprueba el orden de VCC y GND de tu pantalla y pon cinta aislante debajo para evitar cortos.', 'Check the VCC and GND order of your screen and put insulating tape underneath to avoid shorts.')] });
  add({ title: tr('Antena, firmware y primer encendido', 'Antenna, firmware and first power-on'),
    text: cfg.radio === 'ra62'
      ? tr('Conecta la antena antes de enchufar USB o batería. Flashea la variante "ProMicro DIY" con TCXO (nrf52_promicro_diy_tcxo).', 'Connect the antenna before plugging in USB or the battery. Flash the "ProMicro DIY" variant with TCXO (nrf52_promicro_diy_tcxo).')
      : tr('Conecta la antena antes de enchufar USB o batería. Flashea la variante "ProMicro DIY" sin TCXO (nrf52_promicro_diy_xtal).', 'Connect the antenna before plugging in USB or the battery. Flash the "ProMicro DIY" variant without TCXO (nrf52_promicro_diy_xtal).'),
    warn: [SAFETY] });
  return S;
}

export function partsUsed(cfg) {
  const p = ['U1', 'U2', 'R1', 'R2', 'RST', 'BTN'];
  if (cfg.socket) p.push('U2_SOCKET');
  if (cfg.oled) p.push('OLED1');
  return p;
}
