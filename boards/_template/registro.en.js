// REGISTRY TEMPLATE · copy this object to the end of the BOARDS list in boards/index.js
// and fill in the TODOs. This file is not loaded: it is for reference only.
// (Spanish version of this template: registro.js)
// Texts: tr('Spanish', 'English'); if you don't speak Spanish, put the English text in both.
import { tr } from '../../js/i18n.js';

export const ENTRY = {
  id: 'myboard', // TODO: same as META.id and the folder name boards/<id>
  name: 'My Board', // TODO
  author: { name: 'user', url: 'https://github.com/user' }, // TODO: who designed the PCB
  desc: tr('Una frase sobre para qué sirve la placa.', 'One sentence about what the board is for.'), // TODO: shown on its home-page card
  thumb: 'boards/myboard/assets/v10_top.png', // home-page thumbnail
  load: () => import('./myboard/board.js'),
  // Home-page comparison: free text, true / false, or false if it does not apply (shows "—")
  spec: {
    size: '50 × 30 mm', shape: tr('Rectangular', 'Rectangular'), radios: 'E22P, E22',
    b24: false, power: tr('Batería 1S', '1S battery'), solar: false, gps: false, sensor: false,
    screen: false, pm: tr('Con pines, arriba', 'On headers, top side'), level: tr('Fácil', 'Easy'),
    status: tr('V1.0 sin testear', 'V1.0 untested'), ideal: tr('TODO: para qué es ideal', 'TODO: what it is best for'),
  },
  // "Help me choose" wizard
  fit: {
    use: { fijo: 0, portatil: 2, bolsillo: 1, heltec: 0, lata: 0 }, // fixed, portable, pocket, Heltec case, tin · 0 = not suitable … 3 = designed for it
    band: { sub: 3, b24: 0 }, // 0 = not supported
    extra: { power: true }, // extras it offers: power (1 W), gps, bme, screen
    level: 1, // difficulty: 1 easy, 2 medium, 3 for confident builders
    tested: false, // true once some version is tested
  },
  // Options filled in when pressing "Configure with these options".
  // a = { use, band, extras: [...], level }
  preset: a => ({}),
};
