// Genera las texturas de la PCB y el JSON de geometría a partir de los Gerbers (EasyEDA o KiCad).
// Uso: node tools/build-assets.js <carpetaGerbers> <placa> <idVersion>
//   ej: node tools/build-assets.js ./gerbers/v1.2.1 scout v121   ->  boards/scout/assets/v121_*
// Requiere: npm i gerber-to-svg gerber-parser gerber-plotter whats-that-gerber @resvg/resvg-js
//
// <id>_pins.json contiene:
//   board:   caja del contorno en mm (x0, y0, w, h)
//   outline: lazos del contorno en mm (el primero es el exterior; el resto, ventanas)
//   pins:    pines por componente (sólo con FlyingProbeTesting.json de EasyEDA)
//   holes:   taladros [x, y, d]  ·  pads: { T: [[x, y, w, h]...], B: [...] } (si no hay FlyingProbe)
const fs = require('fs');
const path = require('path');
const g2s = require('gerber-to-svg');
const wtg = require('whats-that-gerber');
const { Resvg } = require('@resvg/resvg-js');
const geo = require('./gerber-geo');

const [, , dir, board, id] = process.argv;
if (!dir || !board || !id) { console.error('uso: node build-assets.js <dirGerbers> <placa> <idVersion>'); process.exit(1); }
const OUT = path.join(__dirname, '..', 'boards', board, 'assets');
fs.mkdirSync(OUT, { recursive: true });

const COLORS = { mask: '#1d5631', cu: '#2b7044', pad: '#d9b95a', silk: '#f4f4f0', drill: '#141414' };

// Identificación de capas
const files = fs.readdirSync(dir).filter(f => !/\.(txt|json|gbrjob|zip|rar)$/i.test(f));
const types = wtg(files);
const isDrill = f => /\.(drl|xln|txt)$/i.test(f) || /drl\.gbr$/i.test(f) || types[f].type === 'drill';
const pick = (type, side) => files.find(f => !isDrill(f) && types[f].type === type && types[f].side === side);
const L = {
  outline: files.find(f => types[f].type === 'outline'),
  drills: files.filter(isDrill),
  top: [pick('copper', 'top'), pick('soldermask', 'top'), pick('silkscreen', 'top')],
  bottom: [pick('copper', 'bottom'), pick('soldermask', 'bottom'), pick('silkscreen', 'bottom')],
};
for (const k of ['outline']) if (!L[k]) { console.error('falta la capa', k); process.exit(1); }

function layer(file) {
  return new Promise((res, rej) => {
    if (!file) return res(null);
    const conv = g2s(fs.createReadStream(path.join(dir, file)), {}, (err, svg) => {
      if (err) return rej(err);
      res({ svg, vb: conv.viewBox, units: conv.units });
    });
  });
}

// Inserta un SVG de capa dentro del marco común (el del contorno).
function nest(l, o, color) {
  if (!l) return '';
  const [x, y, w, h] = l.vb;
  if (!w || !h) return '';
  const Y0 = o[1] + (o[1] + o[3]) - y - h;
  const inner = l.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<g style="color:${color}"><svg x="${x}" y="${Y0}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="visible">${inner}</svg></g>`;
}

const r2 = v => Math.round(v * 100) / 100;

(async () => {
  const loops = await geo.outline(path.join(dir, L.outline));
  if (!loops.length) throw new Error('el contorno no forma un lazo cerrado');
  const xs = loops[0].map(p => p[0]), ys = loops[0].map(p => p[1]);
  const bx = { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  // gerber-to-svg trabaja en milésimas de la unidad del fichero
  const probe = await layer(L.outline);
  const S = probe.units === 'in' ? 1000 / 25.4 : 1000;
  const o = [bx.x0 * S, bx.y0 * S, (bx.x1 - bx.x0) * S, (bx.y1 - bx.y0) * S];
  const flipY = gy => 2 * o[1] + o[3] - gy * S;
  const d = loops.map(l => 'M' + l.map(([x, y]) => `${(x * S).toFixed(1)} ${flipY(y).toFixed(1)}`).join('L') + 'Z').join('');
  const shape = `<path fill-rule="evenodd" d="${d}"/>`;

  const drills = await Promise.all(L.drills.map(layer));
  for (const side of ['top', 'bottom']) {
    const [cu, sm, ss] = await Promise.all(L[side].map(layer));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${o.join(' ')}" width="${o[2]}" height="${o[3]}">
<defs><clipPath id="b" clip-rule="evenodd">${shape}</clipPath></defs>
<g clip-path="url(#b)">
<g fill="${COLORS.mask}">${shape}</g>
${nest(cu, o, COLORS.cu)}
${nest(sm, o, COLORS.pad)}
${drills.map(dl => nest(dl, o, COLORS.drill)).join('\n')}
${nest(ss, o, COLORS.silk)}
</g></svg>`;
    // 1400 px de ancho; en placas muy largas se limita el alto a 6144 px (memoria de la GPU en móviles)
    const fitTo = 1400 * o[3] / o[2] > 6144 ? { mode: 'height', value: 6144 } : { mode: 'width', value: 1400 };
    const png = new Resvg(svg, { fitTo, background: 'rgba(0,0,0,0)' }).render().asPng();
    fs.writeFileSync(path.join(OUT, `${id}_${side}.png`), png);
  }

  const out = {
    board: { x0: r2(bx.x0), y0: r2(bx.y0), w: r2(bx.x1 - bx.x0), h: r2(bx.y1 - bx.y0) },
    outline: loops.map(l => l.map(([x, y]) => [r2(x), r2(y)])),
    pins: {},
  };

  const fp = path.join(dir, 'FlyingProbeTesting.json');
  if (fs.existsSync(fp)) {
    // Pines por componente (mm, origen Gerber) desde el JSON de test de sonda volante de EasyEDA.
    const j = JSON.parse(fs.readFileSync(fp, 'utf8'));
    const mil = 0.0254;
    for (const p of j.pins.rows) {
      const comp = p[1].replace(/_[^_]+$/, '');
      if (/^PAD\d+$/.test(comp)) continue;
      (out.pins[comp] ||= []).push({ x: +(p[2] * mil).toFixed(3), y: +(p[3] * mil).toFixed(3), side: p[4], th: p[11] > 0, net: p[6] });
    }
    // los pines pasantes aparecen una vez por cara: nos quedamos con uno
    for (const c in out.pins) {
      const seen = new Set();
      out.pins[c] = out.pins[c].filter(p => { const k = p.x + ',' + p.y; if (seen.has(k)) return false; seen.add(k); return true; });
    }
  } else {
    // Sin datos de componentes (KiCad): taladros y pads sueltos; la placa los asigna por rectángulo.
    const holes = [];
    for (const f of L.drills) for (const h of await geo.flashes(path.join(dir, f))) holes.push([r2(h.x), r2(h.y), r2(Math.max(h.w, h.h))]);
    out.holes = holes;
    out.pads = {};
    for (const [k, f] of [['T', L.top[0]], ['B', L.bottom[0]]]) {
      const pads = f ? await geo.flashes(path.join(dir, f)) : [];
      // fuera los pads de vía (coinciden con un taladro pequeño)
      out.pads[k] = pads.filter(p => !holes.some(h => Math.hypot(h[0] - p.x, h[1] - p.y) < 0.05 && h[2] < 0.6))
        .map(p => [r2(p.x), r2(p.y), r2(p.w), r2(p.h)]);
    }
  }
  fs.writeFileSync(path.join(OUT, `${id}_pins.json`), JSON.stringify(out));
  console.log(id, 'ok', out.board, 'lazos', loops.length, out.holes ? `taladros ${out.holes.length} pads ${out.pads.T.length}/${out.pads.B.length}` : `componentes ${Object.keys(out.pins).length}`);
})().catch(e => { console.error(e); process.exit(1); });
