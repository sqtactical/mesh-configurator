// PLANTILLA DEL REGISTRO · copia este objeto al final de la lista BOARDS de boards/index.js
// y rellena los TODO. Este fichero no se carga: es sólo de referencia.
export const ENTRY = {
  id: 'miplaca', // TODO: igual que META.id y que el nombre de la carpeta boards/<id>
  name: 'Mi Placa', // TODO
  desc: 'Una frase sobre para qué sirve la placa.', // TODO: sale en su tarjeta de la portada
  thumb: 'boards/miplaca/assets/v10_top.png', // miniatura de la portada
  load: () => import('./miplaca/board.js'),
  // Comparativa de la portada: texto libre, true / false, o false si no aplica (sale "—")
  spec: {
    size: '50 × 30 mm', shape: 'Rectangular', radios: 'E22P, E22',
    b24: false, power: 'Batería 1S', solar: false, gps: false, sensor: false,
    screen: false, pm: 'Con pines, arriba', level: 'Fácil', status: 'V1.0 sin testear', ideal: 'TODO: para qué es ideal',
  },
  // Asistente "Ayúdame a elegir"
  fit: {
    use: { fijo: 0, portatil: 2, bolsillo: 1, heltec: 0, lata: 0 }, // 0 = no sirve … 3 = pensada para eso
    band: { sub: 3, b24: 0 }, // 0 = no la admite
    extra: { power: true }, // extras que ofrece: power (1 W), gps, bme, screen
    level: 1, // dificultad: 1 fácil, 2 media, 3 para gente con soltura
  },
  // Opciones que se rellenan al pulsar "Configurar con estas opciones".
  // a = { use, band, extras: [...], level }
  preset: a => ({}),
};
