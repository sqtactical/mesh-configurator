// Entrada: sin ?board= se muestra la portada para elegir PCB; con ella, el configurador.
if (new URLSearchParams(location.search).has('board')) await import('./app.js');
else (await import('./home.js')).renderHome();
