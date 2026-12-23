// Comprueba que las placas registradas en boards/index.js están bien formadas.
// Checks that the boards registered in boards/index.js are well formed.
// Uso / usage:
//   node tools/check-boards.mjs              (todas las placas / all boards)
//   node tools/check-boards.mjs <id> ...     (sólo esas / only those)
//   node tools/check-boards.mjs --template   (las plantillas de boards/_template / the templates)
//   --lang=es | --lang=en                    (idioma de los mensajes; por defecto el del sistema /
//                                             message language; defaults to the system's)
// Sin dependencias: lo ejecuta también la CI en cada PR. / No dependencies: CI runs it on every PR.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const imp = p => import(pathToFileURL(join(ROOT, p)));

// Idioma de los mensajes del checker (no el de las placas)
const argLang = process.argv.find(a => a.startsWith('--lang='))?.slice(7);
const sysLang = process.env.LC_ALL || process.env.LC_MESSAGES || process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale;
const ES = argLang ? argLang === 'es' : /^es\b/i.test(sysLang || '');
const m = (es, en) => (ES ? es : en);

// Las placas se ejecutan en inglés: así cada tr('…') sin traducción queda apuntado en `missing`
process.env.MC_LANG = 'en';
const { missing } = await imp('js/i18n.js');
const short = s => (s.length > 70 ? s.slice(0, 67) + '…' : s);
const reportMissing = w => {
  for (const s of missing) w(m(`sin traducción al inglés: "${short(s)}"`, `missing English translation: "${short(s)}"`));
  missing.clear();
};

const { BOARDS: REGISTERED, COMPARE } = await imp('boards/index.js');

// --template: comprueba las plantillas de boards/_template (sin texturas, que no existen)
const TEMPLATE = process.argv.includes('--template');
// (las dos versiones: español y board.en.js / registro.en.js en inglés)
const tpl = async (reg, board, tag) => {
  const e = (await imp(`boards/_template/${reg}`)).ENTRY;
  return { ...e, name: `${e.name} (${tag})`, load: () => imp(`boards/_template/${board}`) };
};
const BOARDS = TEMPLATE
  ? [await tpl('registro.js', 'board.js', 'es'), await tpl('registro.en.js', 'board.en.js', 'en')]
  : REGISTERED;
const exists = p => TEMPLATE || existsSync(join(ROOT, p));

// modelos 3D disponibles: claves de `export const MODELS = { ... }` en js/models.js
const src = readFileSync(join(ROOT, 'js/models.js'), 'utf8');
const body = src.slice(src.indexOf('export const MODELS'));
const MODEL_KINDS = new Set([...body.matchAll(/^ {2}(\w+)\s*\(/gm)].map(x => x[1]));

const EXPORTS = ['META', 'BOOL_KEYS', 'PHOTOS', 'VERSIONS', 'normalize', 'form', 'partOverrides', 'buildBOM', 'buildSteps', 'partsUsed'];
const USES = ['fijo', 'portatil', 'bolsillo', 'heltec', 'lata'];
const BANDS = ['sub', 'b24'];
const EXTRAS = ['power', 'gps', 'bme', 'screen'];

// Cada mensaje sale una vez por placa (la configuración del primer caso va entre corchetes)
let errors = 0, warnings = 0, said = new Set();
const once = msg => { const k = msg.replace(/ \[.*\]$/, ''); if (said.has(k)) return false; said.add(k); return true; };
const err = msg => { if (once(msg)) { errors++; console.log(`  ✗ ${msg}`); } };
const warn = msg => { if (once(msg)) { warnings++; console.log(`  ! ${msg}`); } };

// Todas las configuraciones que se pueden alcanzar cambiando una opción cada vez
function variants(D, base) {
  const out = [base];
  for (const f of D.form(base)) {
    if (f.type === 'checks') for (const it of f.items) out.push(D.normalize({ ...base, [it.key]: !base[it.key] }));
    else for (const [v] of f.options || []) out.push(D.normalize({ ...base, [f.key]: v }));
  }
  return out;
}

const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
const ids = new Set();
if (missing.size) { console.log('\nboards/index.js · boards/common.js'); reportMissing(warn); }
for (const b of BOARDS) {
  if (only.length && !only.includes(b.id)) continue;
  console.log(`\n${b.name} (${b.id})`);
  said = new Set();
  const e = err, w = warn;

  // ---- registro en boards/index.js ----
  if (ids.has(b.id)) e(m(`id repetido: ${b.id}`, `duplicate id: ${b.id}`)); ids.add(b.id);
  if (!/^[a-z0-9]+$/.test(b.id || '')) e(m('id: sólo minúsculas y números', 'id: lowercase letters and digits only'));
  for (const k of ['name', 'desc', 'thumb']) if (!b[k]) e(m(`falta "${k}" en boards/index.js`, `"${k}" is missing in boards/index.js`));
  if (!b.author?.name || !/^https:\/\//.test(b.author?.url || '')) e(m('author: { name, url } con el autor de la PCB y su enlace (https)', 'author: { name, url } with the PCB\'s author and their link (https)'));
  if (b.thumb && !exists(b.thumb)) e(m(`no existe la miniatura ${b.thumb}`, `thumbnail ${b.thumb} does not exist`));
  if (typeof b.load !== 'function') { e(m('falta load: () => import(...)', 'load: () => import(...) is missing')); continue; }
  if (!b.spec) e(m('falta "spec" (comparativa)', '"spec" is missing (comparison)'));
  else for (const [k, l] of COMPARE) if (!(k in b.spec)) w(m(`spec sin "${k}" (${l}): se verá "—" en la comparativa`, `spec has no "${k}" (${l}): the comparison will show "—"`));
  if (!b.fit) e(m('falta "fit" (asistente)', '"fit" is missing (wizard)'));
  else {
    for (const u of USES) if (typeof b.fit.use?.[u] !== 'number') e(m(`fit.use.${u} tiene que ser un número 0-3`, `fit.use.${u} must be a number 0-3`));
    for (const x of BANDS) if (typeof b.fit.band?.[x] !== 'number') e(m(`fit.band.${x} tiene que ser un número 0-3`, `fit.band.${x} must be a number 0-3`));
    for (const k of Object.keys(b.fit.extra || {})) if (!EXTRAS.includes(k)) e(m(`fit.extra.${k} no existe (usa ${EXTRAS.join(', ')})`, `fit.extra.${k} does not exist (use ${EXTRAS.join(', ')})`));
    if (![1, 2, 3].includes(b.fit.level)) e(m('fit.level tiene que ser 1, 2 o 3', 'fit.level must be 1, 2 or 3'));
    if ('tested' in b.fit && typeof b.fit.tested !== 'boolean') e(m('fit.tested tiene que ser true o false', 'fit.tested must be true or false'));
  }
  if (typeof b.preset !== 'function') e(m('falta preset: respuestas => parámetros', 'preset is missing: answers => parameters'));

  // ---- boards/<id>/board.js ----
  let D;
  try { D = await b.load(); } catch (x) { e(m(`no se puede cargar board.js: ${x.message}`, `cannot load board.js: ${x.message}`)); continue; }
  for (const k of EXPORTS) if (!(k in D)) e(m(`board.js no exporta ${k}`, `board.js does not export ${k}`));
  if (EXPORTS.some(k => !(k in D))) continue;
  if (D.META.id !== b.id) e(m(`META.id ("${D.META.id}") no coincide con el id del registro ("${b.id}")`, `META.id ("${D.META.id}") does not match the registry id ("${b.id}")`));
  if (!D.META.source?.url) e(m('META.source.url: enlace al repositorio de la placa', 'META.source.url: link to the board\'s repository'));

  try {
    const pre = b.preset?.({ use: 'fijo', band: 'sub', extras: [...EXTRAS], level: 3 }) || {};
    for (const k of Object.keys(pre)) if (!(k in D.normalize({}))) w(m(`preset rellena "${k}", que no es una opción de la configuración`, `preset fills in "${k}", which is not a configuration option`));
  } catch (x) { e(m(`preset falla: ${x.message}`, `preset fails: ${x.message}`)); }

  for (const [vid, V] of Object.entries(D.VERSIONS)) {
    for (const suf of ['_top.png', '_bottom.png', '_pins.json']) if (!exists(V.tex + suf)) e(m(`${vid}: falta ${V.tex}${suf} (genéralo con tools/build-assets.js)`, `${vid}: ${V.tex}${suf} is missing (generate it with tools/build-assets.js)`));
    for (const [ref, p] of Object.entries(V.parts)) {
      if (!MODEL_KINDS.has(p.kind)) e(m(`${vid}/${ref}: kind "${p.kind}" no existe en js/models.js`, `${vid}/${ref}: kind "${p.kind}" does not exist in js/models.js`));
      if (!Array.isArray(p.rect) || p.rect.length !== 4 || p.rect.some(n => typeof n !== 'number')) e(m(`${vid}/${ref}: rect tiene que ser [x0, y0, x1, y1]`, `${vid}/${ref}: rect must be [x0, y0, x1, y1]`));
      else if (p.rect[0] >= p.rect[2] || p.rect[1] >= p.rect[3]) e(m(`${vid}/${ref}: rect con x0 ≥ x1 o y0 ≥ y1`, `${vid}/${ref}: rect has x0 ≥ x1 or y0 ≥ y1`));
      if (p.pinsFrom && !V.parts[p.pinsFrom] && !/^\w+$/.test(p.pinsFrom)) e(m(`${vid}/${ref}: pinsFrom "${p.pinsFrom}" no válido`, `${vid}/${ref}: invalid pinsFrom "${p.pinsFrom}"`));
      if (!p.label) w(m(`${vid}/${ref}: sin label (se ve al pasar el ratón)`, `${vid}/${ref}: no label (shown on mouse hover)`));
    }
  }

  // ---- todas las configuraciones alcanzables ----
  let n = 0;
  const seen = new Set();
  for (const ver of Object.keys(D.VERSIONS)) {
    let base;
    try { base = D.normalize({ ver }); } catch (x) { e(m(`normalize({ ver: "${ver}" }) falla: ${x.message}`, `normalize({ ver: "${ver}" }) fails: ${x.message}`)); continue; }
    for (const cfg of variants(D, base)) {
      const key = JSON.stringify(cfg); if (seen.has(key)) continue; seen.add(key); n++;
      const V = D.VERSIONS[cfg.ver], where = `[${Object.entries(cfg).map(([k, v]) => `${k}=${v}`).join(' ')}]`;
      if (!V) { e(m(`normalize deja una versión inexistente ${where}`, `normalize leaves a version that does not exist ${where}`)); continue; }
      for (const k of D.BOOL_KEYS) if (typeof cfg[k] !== 'boolean') e(m(`${k} está en BOOL_KEYS pero no es true/false ${where}`, `${k} is in BOOL_KEYS but is not true/false ${where}`));
      try {
        for (const r of D.partsUsed(cfg)) if (!V.parts[r]) e(m(`partsUsed usa "${r}", que no está en VERSIONS.${cfg.ver}.parts ${where}`, `partsUsed uses "${r}", which is not in VERSIONS.${cfg.ver}.parts ${where}`));
        for (const r of Object.keys(D.partOverrides(cfg))) if (!V.parts[r]) w(m(`partOverrides toca "${r}", que no está en ${cfg.ver} ${where}`, `partOverrides touches "${r}", which is not in ${cfg.ver} ${where}`));
        for (const row of D.buildBOM(cfg)) if (!row.name || typeof row.qty !== 'number') e(m(`fila de BOM sin name/qty ${where}`, `BOM row without name/qty ${where}`));
        const steps = D.buildSteps(cfg);
        if (!steps.length) e(m(`buildSteps no devuelve pasos ${where}`, `buildSteps returns no steps ${where}`));
        for (const s of steps) {
          if (!s.title || !s.text) e(m(`paso sin title/text ${where}`, `step without title/text ${where}`));
          for (const r of [...(s.targets || []), ...(s.ghost || []), ...(s.removes || [])]) if (!V.parts[r]) e(m(`paso "${s.title}" usa "${r}", que no está en ${cfg.ver} ${where}`, `step "${s.title}" uses "${r}", which is not in ${cfg.ver} ${where}`));
          if (s.photo && !D.PHOTOS[s.photo]) w(m(`photo "${s.photo}" no está en PHOTOS: esos pasos se ven sin foto`, `photo "${s.photo}" is not in PHOTOS: those steps show no photo`));
        }
      } catch (x) { e(m(`falla con ${where}: ${x.message}`, `fails with ${where}: ${x.message}`)); }
    }
  }
  reportMissing(w);
  console.log(m(`  ✓ ${n} configuraciones probadas`, `  ✓ ${n} configurations tested`));
}

console.log('\n' + m(`${errors} errores, ${warnings} avisos`, `${errors} errors, ${warnings} warnings`));
process.exit(errors ? 1 : 0);
