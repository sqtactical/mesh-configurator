// Idiomas de la página. El texto se escribe en español y su traducción al lado:
//   tr('Suelda el módulo', 'Solder the module')
// Si falta la traducción se muestra el español (y tools/check-boards.mjs lo avisa).
// En index.html los textos fijos llevan la traducción en el atributo data-en.
export const LANGS = { es: 'ES', en: 'EN' };
const KEY = 'mc:lang';

// ?lang=en|es (se recuerda), lo elegido antes, o el idioma del navegador.
// MC_LANG fija el idioma al ejecutar las placas en Node (tools/check-boards.mjs).
function detect() {
  const env = globalThis.process?.env?.MC_LANG;
  if (LANGS[env]) return env;
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (LANGS[q]) { localStorage.setItem(KEY, q); return q; }
    const s = localStorage.getItem(KEY);
    if (LANGS[s]) return s;
  } catch { /* sin location/localStorage */ }
  return /^es\b/i.test(globalThis.navigator?.language || '') ? 'es' : 'en';
}

export const lang = detect();
export const missing = new Set(); // textos sin traducir que se han usado

export function tr(es, en) {
  if (lang === 'es') return es;
  if (en == null) { missing.add(es); return es; }
  return en;
}

// Textos fijos de index.html: <span data-en="Board">Placa</span>
export function translateStatic(root = document) {
  document.documentElement.lang = lang;
  if (lang === 'es') return;
  root.querySelectorAll('[data-en]').forEach(el => { el.textContent = el.dataset.en; });
}

// Enlace para cambiar de idioma (recarga la página con el otro)
export function langSwitch(el) {
  const other = lang === 'es' ? 'en' : 'es';
  el.textContent = LANGS[other];
  el.title = other === 'en' ? 'English' : 'Español';
  el.href = '#';
  el.onclick = e => {
    e.preventDefault();
    try { localStorage.setItem(KEY, other); } catch { /* */ }
    const u = new URL(location.href);
    u.searchParams.set('lang', other);
    location.href = u;
  };
}
