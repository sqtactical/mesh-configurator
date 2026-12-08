// Registro de placas. Para añadir una: crea boards/<id>/board.js y añádela aquí.
export const BOARDS = [
  {
    id: 'scout',
    name: 'Albatastic Scout',
    desc: 'Nodo Meshtastic solar con nRF52840 Pro Micro y radios intercambiables.',
    load: () => import('./scout/board.js'),
  },
  {
    id: 'compact',
    name: 'Albatastic Compact',
    desc: 'PCB compacta para E22/E22P y Pro Micro, a batería o solar con su hat.',
    load: () => import('./compact/board.js'),
  },
  {
    id: 'micro',
    name: 'Albatastic Micro',
    desc: 'La más pequeña de la familia: E22/E22P y Pro Micro para nodos de bolsillo.',
    load: () => import('./micro/board.js'),
  },
  {
    id: 'schoka',
    name: 'Scho Ka Mesh',
    desc: 'PCB circular para latas de Scho-Ka-Kola, con GPS, BME280 y radios intercambiables.',
    load: () => import('./schoka/board.js'),
  },
  {
    id: 'faketec24',
    name: 'FakeTec 2.4G',
    desc: 'FakeTec con E28 a 2.4 GHz en formato Heltec.',
    load: () => import('./faketec24/board.js'),
  },
];
