// Placa: FakeTec 2.4G (https://github.com/sqtactical/FakeTec_2.4G)
// Formato Heltec V3 con E28-2G4M27SX. Coordenadas en mm del Gerber de EasyEDA.
import { tr, RADIOS, REGULATORS, DIVIDERS, BUY, SAFETY, G, T, radioStep, dividerRows } from '../common.js';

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
  U2_SOCKET: { kind: 'femaleHeaders', rect: PM, pinsFrom: 'U2', h: 4.6, label: tr('Tiras hembra de perfil bajo (zócalo)', 'Low-profile female headers (socket)') },
  U2: { kind: 'promicro', rect: PM, rot: 90, direct: true, socketH: 4.9, label: 'U2 · nRF52840 Pro Micro' },
  U10: { kind: 'boost', variant: 'minibb', title: 'BUCK-BOOST', rect: [101.79, -126.38, 109.29, -116.18], side: 'B', lift: 1.5, label: 'U10 · Mini Buck-Boost' },
  SWAlimentacion1: { kind: 'sjumper', rect: [99.12, -122.2, 100.52, -118.1], side: 'B', label: T.selE28 },
  R1: { kind: 'resistor', rect: [101.05, -94.61, 102.65, -91.06], side: 'B', rot: 90, pinsFrom: '1004', label: tr('Divisor batería (1004)', 'Battery divider (1004)') },
  R2: { kind: 'resistor', rect: [104.61, -94.61, 106.21, -91.06], side: 'B', rot: 90, pinsFrom: '6803', label: tr('Divisor batería (6803)', 'Battery divider (6803)') },
  RST: { kind: 'button', rect: [91.51, -131.79, 94.41, -127.79], rot: 90, label: 'RST · Reset' },
  USR: { kind: 'button', rect: [112.85, -131.79, 115.75, -127.79], rot: 90, label: tr('USR · Botón de usuario', 'USR · User button') },
  OLED1: { kind: 'oled', rect: [89.7, -124.39, 116.4, -97.09], label: 'OLED SSD1306 0.96"' },
};

export const VERSIONS = {
  v21: { name: 'V2.1', note: tr('V2.1: serigrafía mejorada y pistas de alimentación más gruesas. Pendiente de testear.', 'V2.1: improved silkscreen and thicker power traces. Not tested yet.'),
    tex: 'boards/faketec24/assets/v21', parts: PARTS, radios: ['e28'] },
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
    { key: 'reg', label: tr('Alimentación del E28', 'E28 power'), type: 'cards', options: REGS.map(k => [k, REGULATORS[k]]) },
    { key: 'div', label: T.dividerField, type: 'seg', options: Object.entries(DIVIDERS).map(([k, d]) => [k, d.name]) },
    { type: 'checks', items: [
      { key: 'oled', label: tr('Pantalla OLED SSD1306', 'SSD1306 OLED screen') },
      { key: 'socket', label: tr('Pro Micro desmontable (hembras de perfil bajo)', 'Removable Pro Micro (low-profile female headers)') },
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
    { group: G.base, ref: 'U2', name: 'nRF52840 Pro Micro / SuperMini', qty: 1, link: BUY.promicro,
      note: tr('Comprueba que el bootloader es compatible antes de soldarlo.', 'Check that the bootloader is compatible before soldering it.') },
  ];
  if (cfg.socket) rows.push({ group: G.base, ref: 'U2', name: tr('Tiras hembra de perfil bajo 2,54 mm × 12', '2.54 mm low-profile female headers × 12'), qty: 2, link: null,
    note: tr('Opcional: Pro Micro desmontable.', 'Optional: removable Pro Micro.') });
  rows.push(...dividerRows(d, 'R1, R2'),
    { group: G.base, ref: 'RST, USR', name: tr('Pulsador SMD 3×4×2 mm (2 pines)', '3×4×2 mm SMD push button (2 pins)'), qty: 2, link: BUY.button, note: tr('Reset y botón de usuario.', 'Reset and user button.') },
    { group: G.radio, ref: 'U8', name: r.name, qty: 1, link: r.link, note: r.desc },
    { group: G.radio, ref: '—', name: tr('Antena 2.4 GHz + pigtail IPEX', '2.4 GHz antenna + IPEX pigtail'), qty: 1, link: BUY.ant24,
      note: tr('Tiene que ser de 2.4 GHz, no de sub-GHz.', 'It must be a 2.4 GHz antenna, not a sub-GHz one.') },
  );
  if (cfg.reg === 'minibb') rows.push({ group: G.reg, ref: 'U10', name: REGULATORS.minibb.name, qty: 1, link: REGULATORS.minibb.link,
    note: tr('Para el E28 a potencia completa (+27 dBm).', 'For the E28 at full power (+27 dBm).') });
  if (cfg.oled) rows.push({ group: G.opt, ref: 'OLED1', name: tr('Pantalla OLED SSD1306 I2C 0.96"', '0.96" I2C SSD1306 OLED screen'), qty: 1, link: BUY.oled,
    note: tr('Con cinta Kapton debajo.', 'With Kapton tape underneath.') });
  rows.push({ group: G.power, ref: '—', name: tr('Batería LiPo 1S con conector', '1S LiPo battery with connector'), qty: 1, link: null, note: tr('Como en un Heltec V3.', 'Same as on a Heltec V3.') });
  return rows;
}

export function buildSteps(cfg) {
  const d = DIVIDERS[cfg.div];
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  add({ title: T.before, text: tr('Monta por altura de componente: lo más bajo primero. El E28 sobresale un poco de la placa: algunas cajas de Heltec/FakeTec necesitan un pequeño retoque.',
    'Build by component height: lowest first. The E28 sticks out slightly past the board: some Heltec/FakeTec cases need a small tweak.'),
    warn: [tr('Nunca enciendas sin una antena de 2.4 GHz conectada al E28.', 'Never power on without a 2.4 GHz antenna connected to the E28.')] });
  add(radioStep(RADIOS.e28, 'U8', {
    tips: [
      tr('Método A (recomendado): pasta de soldar en los pads, alinea el módulo y refluye en placa caliente.', 'Method A (recommended): solder paste on the pads, align the module and reflow on a hot plate.'),
      tr('Método B: fija dos esquinas opuestas, mucho flux y arrastre con punta de cuchilla (KU). Limpia con alcohol isopropílico.', 'Method B: tack two opposite corners, plenty of flux and drag solder with a knife (KU) tip. Clean with isopropyl alcohol.'),
      tr('Método C: pad a pad con punta fina, precalentando la placa a 80-90 ºC. Ten malla desoldadora a mano.', 'Method C: pad by pad with a fine tip, preheating the board to 80-90 °C. Keep desoldering braid at hand.'),
    ] }));
  if (cfg.reg === 'minibb') add({ title: 'Mini Buck-Boost (U10)', side: 'B', targets: ['U10'],
    text: tr('Suelda el mini buck-boost en su huella. Lleva el E28 a potencia completa (+27 dBm).', 'Solder the mini buck-boost on its footprint. It runs the E28 at full power (+27 dBm).'),
    warn: [tr('Ajústalo y mide 3.3 V a la salida antes de cerrar el selector.', 'Adjust it and measure 3.3 V at the output before closing the selector.')] });
  add({ title: 'Pro Micro nRF52840 (U2)', targets: cfg.socket ? ['U2_SOCKET', 'U2'] : ['U2'],
    text: cfg.socket
      ? tr('Suelda las tiras hembra de perfil bajo a la placa y encaja el Pro Micro con el USB-C hacia el borde inferior.', 'Solder the low-profile female headers to the board and plug in the Pro Micro with the USB-C towards the bottom edge.')
      : tr('Suelda el Pro Micro directamente a la placa con el USB-C hacia el borde inferior.', 'Solder the Pro Micro straight onto the board with the USB-C towards the bottom edge.'),
    tips: [tr('Si va directo, puedes usar los pines que trae o soldar por los agujeros castellados.', 'If it goes on directly, you can use the pins it comes with or solder through the castellated holes.')] });
  add({ title: T.dividerStep, side: 'B', targets: ['R1', 'R2'], text: tr(`Suelda ${d.r1} en el pad 1004 y ${d.r2} en el 6803 (1206).`, `Solder ${d.r1} on the 1004 pad and ${d.r2} on the 6803 one (1206).`) });
  add({ title: tr('Pulsadores RST y USR', 'RST and USR buttons'), targets: ['RST', 'USR'], text: tr('Suelda los dos pulsadores SMD: reset y botón de usuario.', 'Solder the two SMD buttons: reset and user button.') });
  add({ title: tr('Selector de alimentación del E28', 'E28 power selector'), side: 'B', targets: ['SWAlimentacion1'],
    text: cfg.reg === 'qrp'
      ? tr('Une el pad central con el lado ProMicro: el E28 tira del regulador del Pro Micro (~24 dBm).', 'Bridge the centre pad to the ProMicro side: the E28 runs from the Pro Micro\'s regulator (~24 dBm).')
      : tr('Une el pad central con el lado Buck-boost: el E28 a potencia completa.', 'Bridge the centre pad to the Buck-boost side: the E28 at full power.') });
  if (cfg.oled) add({ title: tr('Pantalla OLED', 'OLED screen'), targets: ['OLED1'],
    text: tr('Suelda la OLED SSD1306 por sus 4 pines (SDA, SCL, VCC, GND), encima del Pro Micro.', 'Solder the SSD1306 OLED by its 4 pins (SDA, SCL, VCC, GND), above the Pro Micro.'),
    warn: [tr('Pon cinta Kapton o aislante bajo la pantalla para que sus pines no hagan contacto con el Pro Micro.', 'Put Kapton or insulating tape under the screen so its pins do not touch the Pro Micro.')] });
  add({ title: tr('Antena y primer encendido', 'Antenna and first power-on'),
    text: tr('Conecta el pigtail IPEX y la antena de 2.4 GHz antes de enchufar USB o batería. Flashea la variante de firmware de este repositorio.',
      'Connect the IPEX pigtail and the 2.4 GHz antenna before plugging in USB or the battery. Flash the firmware variant from this repository.'),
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
