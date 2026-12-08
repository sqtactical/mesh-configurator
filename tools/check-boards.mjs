// Comprueba que las placas registradas en boards/index.js están bien formadas.
// Uso: node tools/check-boards.mjs              (todas las placas)
//      node tools/check-boards.mjs <id> ...     (sólo esas)
//      node tools/check-boards.mjs --template   (la plantilla boards/_template)
// Sin dependencias: lo ejecuta también la CI en cada PR.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const imp = p => import(pathToFileURL(join(ROOT, p)));

// Las placas se ejecutan en inglés: así cada tr('…') sin traducción queda apuntado en `missing`
process.env.MC_LANG ||= 'en';
const { missing } = await imp('js/i18n.js');
const short = s => (s.length > 70 ? s.slice(0, 67) + '…' : s);
const reportMissing = w => { for (const s of missing) w(`sin traducción al inglés: "${short(s)}"`); missing.clear(); };

const { BOARDS: REGISTERED, COMPARE } = await imp('boards/index.js');

// --template: comprueba la plantilla boards/_template (sin texturas, que no existen)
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
const MODEL_KINDS = new Set([...body.matchAll(/^ {2}(\w+)\s*\(/gm)].map(m => m[1]));

const EXPORTS = ['META', 'BOOL_KEYS', 'PHOTOS', 'VERSIONS', 'normalize', 'form', 'partOverrides', 'buildBOM', 'buildSteps', 'partsUsed'];
const USES = ['fijo', 'portatil', 'bolsillo', 'heltec', 'lata'];
const BANDS = ['sub', 'b24'];
const EXTRAS = ['power', 'gps', 'bme', 'screen'];

// Cada mensaje sale una vez por placa (la configuración del primer caso va entre corchetes)
let errors = 0, warnings = 0, said = new Set();
const once = m => { const k = m.replace(/ \[.*\]$/, ''); if (said.has(k)) return false; said.add(k); return true; };
const err = (b, m) => { if (once(m)) { errors++; console.log(`  ✗ ${m}`); } };
const warn = (b, m) => { if (once(m)) { warnings++; console.log(`  ! ${m}`); } };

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
if (missing.size) { console.log('\nboards/index.js · boards/common.js'); reportMissing(m => warn(null, m)); }
for (const b of BOARDS) {
  if (only.length && !only.includes(b.id)) continue;
  console.log(`\n${b.name} (${b.id})`);
  said = new Set();
  const e = m => err(b, m), w = m => warn(b, m);

  // ---- registro en boards/index.js ----
  if (ids.has(b.id)) e(`id repetido: ${b.id}`); ids.add(b.id);
  if (!/^[a-z0-9]+$/.test(b.id || '')) e('id: sólo minúsculas y números');
  for (const k of ['name', 'desc', 'thumb']) if (!b[k]) e(`falta "${k}" en boards/index.js`);
  if (b.thumb && !exists(b.thumb)) e(`no existe la miniatura ${b.thumb}`);
  if (typeof b.load !== 'function') { e('falta load: () => import(...)'); continue; }
  if (!b.spec) e('falta "spec" (comparativa)');
  else for (const [k, l] of COMPARE) if (!(k in b.spec)) w(`spec sin "${k}" (${l}): se verá "—" en la comparativa`);
  if (!b.fit) e('falta "fit" (asistente)');
  else {
    for (const u of USES) if (typeof b.fit.use?.[u] !== 'number') e(`fit.use.${u} tiene que ser un número 0-3`);
    for (const x of BANDS) if (typeof b.fit.band?.[x] !== 'number') e(`fit.band.${x} tiene que ser un número 0-3`);
    for (const k of Object.keys(b.fit.extra || {})) if (!EXTRAS.includes(k)) e(`fit.extra.${k} no existe (usa ${EXTRAS.join(', ')})`);
    if (![1, 2, 3].includes(b.fit.level)) e('fit.level tiene que ser 1, 2 o 3');
    if ('tested' in b.fit && typeof b.fit.tested !== 'boolean') e('fit.tested tiene que ser true o false');
  }
  if (typeof b.preset !== 'function') e('falta preset: respuestas => parámetros');

  // ---- boards/<id>/board.js ----
  let D;
  try { D = await b.load(); } catch (x) { e(`no se puede cargar board.js: ${x.message}`); continue; }
  for (const k of EXPORTS) if (!(k in D)) e(`board.js no exporta ${k}`);
  if (EXPORTS.some(k => !(k in D))) continue;
  if (D.META.id !== b.id) e(`META.id ("${D.META.id}") no coincide con el id del registro ("${b.id}")`);
  if (!D.META.source?.url) e('META.source.url: enlace al repositorio de la placa');

  try {
    const pre = b.preset?.({ use: 'fijo', band: 'sub', extras: [...EXTRAS], level: 3 }) || {};
    for (const k of Object.keys(pre)) if (!(k in D.normalize({}))) w(`preset rellena "${k}", que no es una opción de la configuración`);
  } catch (x) { e(`preset falla: ${x.message}`); }

  for (const [vid, V] of Object.entries(D.VERSIONS)) {
    for (const suf of ['_top.png', '_bottom.png', '_pins.json']) if (!exists(V.tex + suf)) e(`${vid}: falta ${V.tex}${suf} (genéralo con tools/build-assets.js)`);
    for (const [ref, p] of Object.entries(V.parts)) {
      if (!MODEL_KINDS.has(p.kind)) e(`${vid}/${ref}: kind "${p.kind}" no existe en js/models.js`);
      if (!Array.isArray(p.rect) || p.rect.length !== 4 || p.rect.some(n => typeof n !== 'number')) e(`${vid}/${ref}: rect tiene que ser [x0, y0, x1, y1]`);
      else if (p.rect[0] >= p.rect[2] || p.rect[1] >= p.rect[3]) e(`${vid}/${ref}: rect con x0 ≥ x1 o y0 ≥ y1`);
      if (p.pinsFrom && !V.parts[p.pinsFrom] && !/^\w+$/.test(p.pinsFrom)) e(`${vid}/${ref}: pinsFrom "${p.pinsFrom}" no válido`);
      if (!p.label) w(`${vid}/${ref}: sin label (se ve al pasar el ratón)`);
    }
  }

  // ---- todas las configuraciones alcanzables ----
  let n = 0;
  const seen = new Set();
  for (const ver of Object.keys(D.VERSIONS)) {
    let base;
    try { base = D.normalize({ ver }); } catch (x) { e(`normalize({ ver: "${ver}" }) falla: ${x.message}`); continue; }
    for (const cfg of variants(D, base)) {
      const key = JSON.stringify(cfg); if (seen.has(key)) continue; seen.add(key); n++;
      const V = D.VERSIONS[cfg.ver], where = `[${Object.entries(cfg).map(([k, v]) => `${k}=${v}`).join(' ')}]`;
      if (!V) { e(`normalize deja una versión inexistente ${where}`); continue; }
      for (const k of D.BOOL_KEYS) if (typeof cfg[k] !== 'boolean') e(`${k} está en BOOL_KEYS pero no es true/false ${where}`);
      try {
        for (const r of D.partsUsed(cfg)) if (!V.parts[r]) e(`partsUsed usa "${r}", que no está en VERSIONS.${cfg.ver}.parts ${where}`);
        for (const r of Object.keys(D.partOverrides(cfg))) if (!V.parts[r]) w(`partOverrides toca "${r}", que no está en ${cfg.ver} ${where}`);
        for (const row of D.buildBOM(cfg)) if (!row.name || typeof row.qty !== 'number') e(`fila de BOM sin name/qty ${where}`);
        const steps = D.buildSteps(cfg);
        if (!steps.length) e(`buildSteps no devuelve pasos ${where}`);
        for (const s of steps) {
          if (!s.title || !s.text) e(`paso sin title/text ${where}`);
          for (const r of [...(s.targets || []), ...(s.ghost || []), ...(s.removes || [])]) if (!V.parts[r]) e(`paso "${s.title}" usa "${r}", que no está en ${cfg.ver} ${where}`);
          if (s.photo && !D.PHOTOS[s.photo]) w(`photo "${s.photo}" no está en PHOTOS: esos pasos se ven sin foto`);
        }
      } catch (x) { e(`falla con ${where}: ${x.message}`); }
    }
  }
  reportMissing(w);
  console.log(`  ✓ ${n} configuraciones probadas`);
}

console.log(`\n${errors} errores, ${warnings} avisos`);
process.exit(errors ? 1 : 0);
