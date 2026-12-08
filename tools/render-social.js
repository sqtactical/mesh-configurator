// Genera social/preview.png (1280×640) a partir de social/preview.svg.
// Uso: node tools/render-social.js   (requiere: npm i @resvg/resvg-js)
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const dir = path.join(__dirname, '..', 'social');
const svg = fs.readFileSync(path.join(dir, 'preview.svg'), 'utf8');
const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1280 }, font: { loadSystemFonts: true, defaultFontFamily: 'Segoe UI' } }).render().asPng();
fs.writeFileSync(path.join(dir, 'preview.png'), png);
console.log('social/preview.png', png.length, 'bytes');
