// Sin ?board= se muestra la portada (elegir PCB); con él, el configurador.
import { translateStatic, langSwitch } from './i18n.js';

translateStatic();
langSwitch(document.querySelector('#lang'));
if (new URLSearchParams(location.search).has('board')) await import('./app.js');
else (await import('./home.js')).renderHome();
