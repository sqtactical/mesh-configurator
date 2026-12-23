// Portada: elegir PCB, compararlas o dejar que el asistente recomiende una.
import { BOARDS, COMPARE } from '../boards/index.js';
import { tr, langSwitch } from './i18n.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const link = (b, extra = {}) => '?' + new URLSearchParams({ board: b.id, ...extra });
const cell = v => v === true ? `<span class="yes">${tr('Sí', 'Yes')}</span>` : v === false || v == null ? '<span class="no">—</span>' : esc(v);

// ---------- preguntas del asistente ----------
const QUESTIONS = [
  { key: 'use', title: tr('¿Para qué lo quieres?', 'What do you want it for?'), options: [
    ['fijo', tr('Nodo fijo', 'Fixed node'), tr('En un tejado o una ventana, mejor con panel solar.', 'On a roof or a window, ideally with a solar panel.')],
    ['portatil', tr('Portátil', 'Portable'), tr('Para llevar en la mochila o el coche.', 'To carry in a backpack or the car.')],
    ['bolsillo', tr('Lo más pequeño posible', 'As small as possible'), tr('Que quepa en un bolsillo.', 'Fits in a pocket.')],
    ['heltec', tr('En una caja de Heltec V3', 'In a Heltec V3 case'), tr('Aprovechar cajas impresas ya existentes.', 'Reuse existing printed cases.')],
    ['lata', tr('Dentro de una lata', 'Inside a tin'), tr('Robusto, en una lata de Scho-Ka-Kola.', 'Rugged, inside a Scho-Ka-Kola tin.')],
  ] },
  { key: 'band', title: tr('¿En qué banda?', 'Which band?'), options: [
    ['sub', '433 / 868 MHz', tr('Lo habitual en Meshtastic. Más alcance.', 'The usual Meshtastic choice. Longer range.')],
    ['b24', '2.4 GHz', tr('Red a 2.4 GHz con E28 / LR1121.', '2.4 GHz network with E28 / LR1121.')],
  ] },
  { key: 'extras', multi: true, title: tr('¿Qué extras quieres? (opcional)', 'Which extras do you want? (optional)'), options: [
    ['power', tr('Máxima potencia', 'Maximum power'), tr('Radio de 1 W (E22P).', '1 W radio (E22P).')],
    ['gps', 'GPS', tr('Posición en el mapa.', 'Position on the map.')],
    ['bme', tr('Sensor ambiental', 'Environment sensor'), tr('Temperatura, humedad y presión.', 'Temperature, humidity and pressure.')],
    ['screen', tr('Pantalla', 'Screen'), tr('OLED para ver mensajes.', 'OLED to read messages.')],
  ] },
  { key: 'level', title: tr('¿Qué tal se te da soldar?', 'How good are you at soldering?'), options: [
    [1, tr('Empiezo', 'Beginner'), tr('Mejor pocas piezas y una placa ya testeada.', 'Few parts and an already tested board, please.')],
    [2, tr('Me apaño', 'I get by'), tr('SMD grande y algo de paso fino.', 'Large SMD and some fine pitch.')],
    [3, tr('Con soltura', 'Confident'), tr('Me da igual la dificultad.', 'Difficulty is not a problem.')],
  ] },
];
const EXTRA_NAME = {
  power: tr('radio de 1 W', '1 W radio'), gps: 'GPS', bme: tr('sensor ambiental', 'environment sensor'), screen: tr('pantalla', 'screen'),
};

function score(b, a) {
  const f = b.fit, why = [], cons = [];
  let s = f.use[a.use] * 3;
  if (f.use[a.use] >= 3) why.push(tr('pensada justo para este uso', 'designed exactly for this use'));
  else if (f.use[a.use] === 2) why.push(tr('sirve para este uso', 'works for this use'));
  else if (f.use[a.use] === 0) cons.push(tr('no está pensada para este uso', 'not designed for this use'));
  const band = f.band[a.band];
  if (!band) return { b, s: -99, why, cons: [tr('no admite ', 'no support for ') + (a.band === 'b24' ? '2.4 GHz' : '433/868 MHz')] };
  s += band * 2;
  if (a.band === 'b24' && band < 3) cons.push(tr('2.4 GHz sólo en algunas versiones', '2.4 GHz only on some versions'));
  for (const e of a.extras) {
    if (f.extra[e]) { s += 3; why.push(tr('tiene ', 'has ') + EXTRA_NAME[e]); }
    else { s -= 3; cons.push(tr('sin ', 'no ') + EXTRA_NAME[e]); }
  }
  const gap = f.level - a.level;
  if (gap > 0) { s -= gap * 3; cons.push(gap > 1 ? tr('montaje exigente para empezar', 'demanding build for a beginner') : tr('algo más difícil de montar', 'a bit harder to build')); }
  else if (a.level === 1) why.push(tr('fácil de montar', 'easy to build'));
  if (f.tested) { s += 1; why.push(b.spec.status); }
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
        <div class="by">${tr('por', 'by')} ${esc(b.author.name)}</div>
        <p>${esc(b.desc)}</p>
        <div class="chips"><span>${esc(b.spec.size)}</span><span>${esc(b.spec.status)}</span>${b.spec.b24 ? '<span>2.4 GHz</span>' : ''}${b.spec.solar ? '<span>Solar</span>' : ''}</div>
        <span class="go">${tr('Configurar →', 'Configure →')}</span>
      </div>
    </a>`).join('')}</div>`;
}

function compare() {
  return `<div class="cmp-wrap"><table class="cmp">
    <thead><tr><th></th>${BOARDS.map(b => `<th><a href="${link(b)}">${esc(b.name)}</a></th>`).join('')}</tr></thead>
    <tbody>
      <tr class="thumbs"><td></td>${BOARDS.map(b => `<td><img src="${b.thumb}" alt=""></td>`).join('')}</tr>
      <tr><th>${tr('Autor', 'Author')}</th>${BOARDS.map(b => `<td><a href="${b.author.url}" target="_blank" rel="noopener">${esc(b.author.name)}</a></td>`).join('')}</tr>
      ${COMPARE.map(([k, l]) => `<tr><th>${l}</th>${BOARDS.map(b => `<td>${cell(b.spec[k])}</td>`).join('')}</tr>`).join('')}
      <tr><td></td>${BOARDS.map(b => `<td><a class="btn" href="${link(b)}">${tr('Configurar →', 'Configure →')}</a></td>`).join('')}</tr>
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
      ${qi ? `<button id="wback">${tr('← Atrás', '← Back')}</button>` : ''}
      ${q.multi ? `<button id="wnext" class="primary">${tr('Ver recomendación →', 'See recommendation →')}</button>` : ''}
    </div></div>`;
}

function results() {
  const r = BOARDS.map(b => score(b, answers)).sort((x, y) => y.s - x.s);
  const ok = r.filter(x => x.s > -50);
  const item = (x, i) => `<div class="rec${i === 0 ? ' best' : ''}">
    <img src="${x.b.thumb}" alt="">
    <div>
      ${i === 0 ? `<span class="tag">${tr('Recomendada', 'Recommended')}</span>` : ''}
      <h3>${esc(x.b.name)}</h3>
      <ul>${x.why.map(w => `<li class="pro">${esc(w)}</li>`).join('')}${x.cons.map(w => `<li class="con">${esc(w)}</li>`).join('')}</ul>
      <a class="btn${i === 0 ? ' primary' : ''}" href="${link(x.b, x.b.preset(answers))}">${tr('Configurar con estas opciones →', 'Configure with these options →')}</a>
    </div></div>`;
  const no = r.filter(x => x.s <= -50);
  return `<div class="wiz">
    <h2>${tr('Te recomendamos', 'Our recommendation')}</h2>
    ${ok.slice(0, 3).map(item).join('')}
    ${no.length ? `<p class="hint">${tr('Descartadas', 'Ruled out')}: ${no.map(x => `${esc(x.b.name)} (${esc(x.cons[0])})`).join(', ')}.</p>` : ''}
    <div class="actions"><button id="wback">${tr('← Cambiar respuestas', '← Change answers')}</button><button id="wagain" class="link">${tr('Empezar de nuevo', 'Start over')}</button></div>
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
  document.title = tr('Mesh Configurator · Elige tu PCB', 'Mesh Configurator · Choose your PCB');
  const home = $('#landing');
  home.hidden = false;
  home.innerHTML = `
    <header class="hero">
      <a id="lang-home" class="lang"></a>
      <h1>Mesh Configurator</h1>
      <p>${tr('Elige tu PCB Meshtastic, configúrala, saca el BOM y móntala paso a paso en 3D.',
    'Choose your Meshtastic PCB, configure it, get the BOM and build it step by step in 3D.')}</p>
    </header>
    <nav id="home-tabs"><a href="#placas">${tr('Placas', 'Boards')}</a><a href="#comparar">${tr('Comparativa', 'Comparison')}</a><a href="#asistente">${tr('Ayúdame a elegir', 'Help me choose')}</a></nav>
    <section id="home-body"></section>
    <footer>${tr('Prototipo no oficial. Comprueba la legislación de radio de tu país.', 'Unofficial prototype. Check your country\'s radio regulations.')} ·
      <a href="https://github.com/sqtactical/mesh-configurator" target="_blank" rel="noopener">${tr('Código (AGPL-3.0)', 'Source code (AGPL-3.0)')}</a></footer>`;
  langSwitch($('#lang-home'));
  addEventListener('hashchange', render);
  render();
}
