// Portada: elegir PCB, compararlas o dejar que el asistente recomiende una.
import { BOARDS, COMPARE } from '../boards/index.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const link = (b, extra = {}) => '?' + new URLSearchParams({ board: b.id, ...extra });
const cell = v => v === true ? '<span class="yes">Sí</span>' : v === false || v == null ? '<span class="no">—</span>' : esc(v);

// ---------- preguntas del asistente ----------
const QUESTIONS = [
  { key: 'use', title: '¿Para qué lo quieres?', options: [
    ['fijo', 'Nodo fijo', 'En un tejado o una ventana, mejor con panel solar.'],
    ['portatil', 'Portátil', 'Para llevar en la mochila o el coche.'],
    ['bolsillo', 'Lo más pequeño posible', 'Que quepa en un bolsillo.'],
    ['heltec', 'En una caja de Heltec V3', 'Aprovechar cajas impresas ya existentes.'],
    ['lata', 'Dentro de una lata', 'Robusto, en una lata de Scho-Ka-Kola.'],
  ] },
  { key: 'band', title: '¿En qué banda?', options: [
    ['sub', '433 / 868 MHz', 'Lo habitual en Meshtastic. Más alcance.'],
    ['b24', '2.4 GHz', 'Red a 2.4 GHz con E28 / LR1121.'],
  ] },
  { key: 'extras', multi: true, title: '¿Qué extras quieres? (opcional)', options: [
    ['power', 'Máxima potencia', 'Radio de 1 W (E22P).'],
    ['gps', 'GPS', 'Posición en el mapa.'],
    ['bme', 'Sensor ambiental', 'Temperatura, humedad y presión.'],
    ['screen', 'Pantalla', 'OLED para ver mensajes.'],
  ] },
  { key: 'level', title: '¿Qué tal se te da soldar?', options: [
    [1, 'Empiezo', 'Mejor pocas piezas y una placa ya testeada.'],
    [2, 'Me apaño', 'SMD grande y algo de paso fino.'],
    [3, 'Con soltura', 'Me da igual la dificultad.'],
  ] },
];
const EXTRA_NAME = { power: 'radio de 1 W', gps: 'GPS', bme: 'sensor ambiental', screen: 'pantalla' };

function score(b, a) {
  const f = b.fit, why = [], cons = [];
  let s = f.use[a.use] * 3;
  if (f.use[a.use] >= 3) why.push('pensada justo para este uso');
  else if (f.use[a.use] === 2) why.push('sirve para este uso');
  else if (f.use[a.use] === 0) cons.push('no está pensada para este uso');
  const band = f.band[a.band];
  if (!band) return { b, s: -99, why, cons: [`no admite ${a.band === 'b24' ? '2.4 GHz' : '433/868 MHz'}`] };
  s += band * 2;
  if (a.band === 'b24' && band < 3) cons.push('2.4 GHz sólo en algunas versiones');
  for (const e of a.extras) {
    if (f.extra[e]) { s += 3; why.push(`tiene ${EXTRA_NAME[e]}`); } else { s -= 3; cons.push(`sin ${EXTRA_NAME[e]}`); }
  }
  const gap = f.level - a.level;
  if (gap > 0) { s -= gap * 3; cons.push(gap > 1 ? 'montaje exigente para empezar' : 'algo más difícil de montar'); }
  else if (a.level === 1) why.push('fácil de montar');
  if (/testeada/.test(b.spec.status)) { s += 1; why.push(b.spec.status); }
  else cons.push(b.spec.status);
  return { b, s, why, cons };
}

// ---------- vistas ----------
function cards() {
  return `<div class="bgrid">${BOARDS.map(b => `
    <a class="bcard" href="${link(b)}">
      <div class="thumb"><img src="${b.thumb}" alt="" loading="lazy"></div>
      <div class="bbody">
        <h3>${esc(b.name)}</h3>
        <p>${esc(b.desc)}</p>
        <div class="chips"><span>${esc(b.spec.size)}</span><span>${esc(b.spec.status)}</span>${b.spec.b24 ? '<span>2.4 GHz</span>' : ''}${b.spec.solar ? '<span>Solar</span>' : ''}</div>
        <span class="go">Configurar →</span>
      </div>
    </a>`).join('')}</div>`;
}

function compare() {
  return `<div class="cmp-wrap"><table class="cmp">
    <thead><tr><th></th>${BOARDS.map(b => `<th><a href="${link(b)}">${esc(b.name)}</a></th>`).join('')}</tr></thead>
    <tbody>
      <tr class="thumbs"><td></td>${BOARDS.map(b => `<td><img src="${b.thumb}" alt=""></td>`).join('')}</tr>
      ${COMPARE.map(([k, l]) => `<tr><th>${l}</th>${BOARDS.map(b => `<td>${cell(b.spec[k])}</td>`).join('')}</tr>`).join('')}
      <tr><td></td>${BOARDS.map(b => `<td><a class="btn" href="${link(b)}">Configurar →</a></td>`).join('')}</tr>
    </tbody></table></div>`;
}

const answers = { extras: [] };
let qi = 0;
function wizard() {
  if (qi >= QUESTIONS.length) return results();
  const q = QUESTIONS[qi];
  const sel = v => q.multi ? answers.extras.includes(v) : answers[q.key] === v;
  return `<div class="wiz">
    <div class="wprog">${QUESTIONS.map((_, i) => `<i class="${i < qi ? 'ok' : i === qi ? 'cur' : ''}"></i>`).join('')}</div>
    <h2>${q.title}</h2>
    <div class="cards">${q.options.map(([v, n, d]) => `<button class="card${sel(v) ? ' on' : ''}" data-v="${v}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
    <div class="actions">
      ${qi ? '<button id="wback">← Atrás</button>' : ''}
      ${q.multi ? '<button id="wnext" class="primary">Ver recomendación →</button>' : ''}
    </div></div>`;
}

function results() {
  const r = BOARDS.map(b => score(b, answers)).sort((x, y) => y.s - x.s);
  const ok = r.filter(x => x.s > -50);
  const item = (x, i) => `<div class="rec${i === 0 ? ' best' : ''}">
    <img src="${x.b.thumb}" alt="">
    <div>
      ${i === 0 ? '<span class="tag">Recomendada</span>' : ''}
      <h3>${esc(x.b.name)}</h3>
      <ul>${x.why.map(w => `<li class="pro">${esc(w)}</li>`).join('')}${x.cons.map(w => `<li class="con">${esc(w)}</li>`).join('')}</ul>
      <a class="btn${i === 0 ? ' primary' : ''}" href="${link(x.b, x.b.preset(answers))}">Configurar con estas opciones →</a>
    </div></div>`;
  const no = r.filter(x => x.s <= -50);
  return `<div class="wiz">
    <h2>Te recomendamos</h2>
    ${ok.slice(0, 3).map(item).join('')}
    ${no.length ? `<p class="hint">Descartadas: ${no.map(x => `${esc(x.b.name)} (${esc(x.cons[0])})`).join(', ')}.</p>` : ''}
    <div class="actions"><button id="wback">← Cambiar respuestas</button><button id="wagain" class="link">Empezar de nuevo</button></div>
  </div>`;
}

const VIEWS = { placas: cards, comparar: compare, asistente: wizard };
function render() {
  const v = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'placas';
  document.querySelectorAll('#home-tabs a').forEach(a => a.classList.toggle('on', a.hash === '#' + v));
  $('#home-body').innerHTML = VIEWS[v]();
  if (v !== 'asistente') return;
  $('#home-body').querySelectorAll('.card[data-v]').forEach(c => c.onclick = () => {
    const q = QUESTIONS[qi], val = q.key === 'level' ? +c.dataset.v : c.dataset.v;
    if (q.multi) { const i = answers.extras.indexOf(val); i < 0 ? answers.extras.push(val) : answers.extras.splice(i, 1); }
    else { answers[q.key] = val; qi++; }
    render();
  });
  const on = (id, f) => { const e = $('#' + id); if (e) e.onclick = () => { f(); render(); }; };
  on('wnext', () => qi++);
  on('wback', () => qi--);
  on('wagain', () => { qi = 0; answers.extras = []; delete answers.use; delete answers.band; delete answers.level; });
}

export function renderHome() {
  document.body.classList.add('home');
  document.title = 'Mesh Configurator · Elige tu PCB';
  const home = $('#landing');
  home.hidden = false;
  home.innerHTML = `
    <header class="hero">
      <h1>Mesh Configurator</h1>
      <p>Elige tu PCB Meshtastic, configúrala, saca el BOM y móntala paso a paso en 3D.</p>
    </header>
    <nav id="home-tabs"><a href="#placas">Placas</a><a href="#comparar">Comparativa</a><a href="#asistente">Ayúdame a elegir</a></nav>
    <section id="home-body"></section>
    <footer>Prototipo no oficial. Comprueba la legislación de radio de tu país. ·
      <a href="https://github.com/sqtactical/mesh-configurator" target="_blank" rel="noopener">Código (AGPL-3.0)</a></footer>`;
  addEventListener('hashchange', render);
  render();
}
