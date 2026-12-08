// Registro de placas. Para añadir una: crea boards/<id>/board.js y añádela aquí.
export const BOARDS = [
  {
    id: 'scout',
    name: 'Albatastic Scout',
    desc: 'Nodo Meshtastic solar con nRF52840 Pro Micro y radios intercambiables.',
    load: () => import('./scout/board.js'),
  },
];
