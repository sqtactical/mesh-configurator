// PLANTILLA DEL REGISTRO · copia este objeto al final de la lista BOARDS de boards/index.js
// y rellena los TODO. Este fichero no se carga: es sólo de referencia.
// (English version of this template: registro.en.js)
// Textos: tr('español', 'English'); si no sabes inglés, deja sólo el español.
import { tr } from '../../js/i18n.js';

export const ENTRY = {
  id: 'miplaca', // TODO: igual que META.id y que el nombre de la carpeta boards/<id>
  name: 'Mi Placa', // TODO
  author: { name: 'usuario', url: 'https://github.com/usuario' }, // TODO: quién ha diseñado la PCB
  desc: tr('Una frase sobre para qué sirve la placa.', 'One sentence about what the board is for.'), // TODO: sale en su tarjeta de la portada
  thumb: 'boards/miplaca/assets/v10_top.png', // miniatura de la portada
  load: () => import('./miplaca/board.js'),
  // Comparativa de la portada: texto libre, true / false, o false si no aplica (sale "—")
  spec: {
    size: '50 × 30 mm', shape: tr('Rectangular', 'Rectangular'), radios: 'E22P, E22',
    b24: false, power: tr('Batería 1S', '1S battery'), solar: false, gps: false, sensor: false,
    screen: false, pm: tr('Con pines, arriba', 'On headers, top side'), level: tr('Fácil', 'Easy'),
    status: tr('V1.0 sin testear', 'V1.0 untested'), ideal: tr('TODO: para qué es ideal', 'TODO: what it is best for'),
  },
  // Asistente "Ayúdame a elegir"
  fit: {
    use: { fijo: 0, portatil: 2, bolsillo: 1, heltec: 0, lata: 0 }, // 0 = no sirve … 3 = pensada para eso
    band: { sub: 3, b24: 0 }, // 0 = no la admite
    extra: { power: true }, // extras que ofrece: power (1 W), gps, bme, screen
    level: 1, // dificultad: 1 fácil, 2 media, 3 para gente con soltura
    tested: false, // true cuando alguna versión esté testeada
  },
  // Opciones que se rellenan al pulsar "Configurar con estas opciones".
  // a = { use, band, extras: [...], level }
  preset: a => ({}),
};
