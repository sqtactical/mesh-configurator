// Genera las texturas de la PCB y el JSON de pines a partir de los Gerbers de EasyEDA.
// Uso: node tools/build-assets.js <carpetaGerbers> <placa> <idVersion>
//   ej: node tools/build-assets.js ./gerbers/v1.2.1 scout v121   ->  boards/scout/assets/v121_*
// Requiere: npm i gerber-to-svg @resvg/resvg-js
const fs = require('fs');
const path = require('path');
const g2s = require('gerber-to-svg');
const { Resvg } = require('@resvg/resvg-js');

const [, , dir, board, id] = process.argv;
if (!dir || !board || !id) { console.error('uso: node build-assets.js <dirGerbers> <placa> <idVersion>'); process.exit(1); }
const OUT = path.join(__dirname, '..', 'boards', board, 'assets');
fs.mkdirSync(OUT, { recursive: true });

const COLORS = { mask: '#1d5631', cu: '#2b7044', pad: '#d9b95a', silk: '#f4f4f0', drill: '#141414' };

function layer(file) {
  return new Promise((res, rej) => {
    const conv = g2s(fs.createReadStream(path.join(dir, file)), {}, (err, svg) => {
      if (err) return rej(err);
      res({ svg, vb: conv.viewBox });
    });
  });
}

// Inserta un SVG de capa dentro del marco común (el del contorno).
function nest(l, o, color) {
  const [x, y, w, h] = l.vb;
  if (!w || !h) return '';
  const Y0 = o[1] + (o[1] + o[3]) - y - h;
  const inner = l.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<g style="color:${color}"><svg x="${x}" y="${Y0}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="visible">${inner}</svg></g>`;
}

(async () => {
  const outline = await layer('Gerber_BoardOutlineLayer.GKO');
  const o = outline.vb; // en micras
  const r = 5000; // radio de esquina ~5 mm
  const shape = `<rect x="${o[0]}" y="${o[1]}" width="${o[2]}" height="${o[3]}" rx="${r}" ry="${r}"/>`;
  const drills = [await layer('Drill_PTH_Through.DRL'), await layer('Drill_PTH_Through_Via.DRL')];
  for (const side of ['top', 'bottom']) {
    const P = side === 'top'
      ? ['Gerber_TopLayer.GTL', 'Gerber_TopSolderMaskLayer.GTS', 'Gerber_TopSilkscreenLayer.GTO']
      : ['Gerber_BottomLayer.GBL', 'Gerber_BottomSolderMaskLayer.GBS', 'Gerber_BottomSilkscreenLayer.GBO'];
    const [cu, sm, ss] = await Promise.all(P.map(layer));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${o.join(' ')}" width="${o[2]}" height="${o[3]}">
<defs><clipPath id="b">${shape}</clipPath></defs>
<g clip-path="url(#b)">
<g fill="${COLORS.mask}">${shape}</g>
${nest(cu, o, COLORS.cu)}
${nest(sm, o, COLORS.pad)}
${drills.map(d => nest(d, o, COLORS.drill)).join('\n')}
${nest(ss, o, COLORS.silk)}
</g></svg>`;
    const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 }, background: 'rgba(0,0,0,0)' }).render().asPng();
    fs.writeFileSync(path.join(OUT, `${id}_${side}.png`), png);
  }

  // Pines por componente (mm, origen Gerber) desde el JSON de test de sonda volante.
  const j = JSON.parse(fs.readFileSync(path.join(dir, 'FlyingProbeTesting.json'), 'utf8'));
  const mil = 0.0254;
  const pins = {};
  for (const p of j.pins.rows) {
    const comp = p[1].replace(/_[^_]+$/, '');
    if (/^PAD\d+$/.test(comp)) continue;
    (pins[comp] ||= []).push({ x: +(p[2] * mil).toFixed(3), y: +(p[3] * mil).toFixed(3), side: p[4], th: p[11] > 0, net: p[6] });
  }
  // los pines pasantes aparecen una vez por cara: nos quedamos con uno
  for (const c in pins) {
    const seen = new Set();
    pins[c] = pins[c].filter(p => { const k = p.x + ',' + p.y; if (seen.has(k)) return false; seen.add(k); return true; });
  }
  const board = { x0: o[0] / 1000, y0: o[1] / 1000, w: o[2] / 1000, h: o[3] / 1000 };
  fs.writeFileSync(path.join(OUT, `${id}_pins.json`), JSON.stringify({ board, pins }));
  console.log(id, 'ok', board);
})().catch(e => { console.error(e); process.exit(1); });
