// Geometría básica de un Gerber / Excellon: contorno (lazos cerrados), pads flasheados y taladros. Todo en mm.
const fs = require('fs');
const gerberParser = require('gerber-parser');
const gerberPlotter = require('gerber-plotter');

function plot(file, opts = {}) {
  return new Promise((res, rej) => {
    const objs = [];
    const plotter = gerberPlotter(opts);
    fs.createReadStream(file).pipe(gerberParser()).pipe(plotter)
      .on('data', o => objs.push(o)).on('error', rej)
      .on('end', () => res({ objs, k: plotter.format.units === 'in' ? 25.4 : 1 }));
  });
}

// Bounding box de la forma de una herramienta (coordenadas locales)
function shapeBox(shape) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = (a, b, c, d) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d); };
  for (const s of shape) {
    if (s.type === 'circle') add(s.cx - s.r, s.cy - s.r, s.cx + s.r, s.cy + s.r);
    else if (s.type === 'rect') add(s.cx - s.width / 2, s.cy - s.height / 2, s.cx + s.width / 2, s.cy + s.height / 2);
    else if (s.type === 'ring') add(s.cx - s.r - s.width / 2, s.cy - s.r - s.width / 2, s.cx + s.r + s.width / 2, s.cy + s.r + s.width / 2);
    else if (s.type === 'poly') for (const [x, y] of s.points) add(x, y, x, y);
    else if (s.type === 'clip') { const b = shapeBox(s.shape); add(b[0], b[1], b[2], b[3]); }
  }
  return [x0, y0, x1, y1];
}

// Pads flasheados: [{x, y, w, h}] (centro y tamaño)
async function flashes(file) {
  const { objs, k } = await plot(file);
  const tools = {}, out = [];
  for (const o of objs) {
    if (o.type === 'shape') tools[o.tool] = shapeBox(o.shape);
    else if (o.type === 'pad') {
      const b = tools[o.tool] || [0, 0, 0, 0];
      out.push({ x: (o.x + (b[0] + b[2]) / 2) * k, y: (o.y + (b[1] + b[3]) / 2) * k, w: (b[2] - b[0]) * k, h: (b[3] - b[1]) * k });
    }
  }
  return out;
}

// Contorno: lazos cerrados como listas de puntos [x, y] (arcos discretizados)
async function outline(file) {
  const { objs, k } = await plot(file, { plotAsOutline: 0.05 });
  const segs = [];
  for (const o of objs) {
    if (o.type !== 'stroke' && o.type !== 'fill') continue;
    for (const s of o.path) {
      if (s.type === 'line') segs.push([s.start.slice(0, 2), s.end.slice(0, 2)]);
      else {
        const n = Math.max(4, Math.ceil(Math.abs(s.sweep) / (Math.PI / 24)));
        const a0 = Math.atan2(s.start[1] - s.center[1], s.start[0] - s.center[0]), dir = s.dir === 'ccw' ? 1 : -1;
        const pts = [];
        for (let i = 0; i <= n; i++) {
          const a = a0 + dir * s.sweep * i / n;
          pts.push([s.center[0] + s.radius * Math.cos(a), s.center[1] + s.radius * Math.sin(a)]);
        }
        pts[0] = s.start.slice(0, 2); pts[n] = s.end.slice(0, 2);
        for (let i = 0; i < n; i++) segs.push([pts[i], pts[i + 1]]);
      }
    }
  }
  // encadenar segmentos en lazos
  const tol = 0.06 / k, eq = (a, b) => Math.abs(a[0] - b[0]) < tol && Math.abs(a[1] - b[1]) < tol;
  const left = segs.slice(), loops = [];
  while (left.length) {
    const [a, b] = left.pop();
    const loop = [a, b];
    let grew = true;
    while (grew && !eq(loop[0], loop[loop.length - 1])) {
      grew = false;
      const end = loop[loop.length - 1];
      for (let i = 0; i < left.length; i++) {
        const [p, q] = left[i];
        if (eq(p, end)) { loop.push(q); left.splice(i, 1); grew = true; break; }
        if (eq(q, end)) { loop.push(p); left.splice(i, 1); grew = true; break; }
      }
    }
    if (loop.length > 3 && eq(loop[0], loop[loop.length - 1])) { loop.pop(); loops.push(loop.map(([x, y]) => [x * k, y * k])); }
  }
  const area = l => Math.abs(l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  loops.sort((a, b) => area(b) - area(a));
  return loops;
}

module.exports = { plot, flashes, outline };
