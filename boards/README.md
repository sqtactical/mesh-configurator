# Añadir una placa

[English](README.en.md) · **Español**

> Guía paso a paso para contribuir: [CONTRIBUTING.md](../CONTRIBUTING.md). Plantilla: [`_template/`](_template/). Este fichero es la referencia técnica.

1. **Exporta los Gerbers** de cada versión de la placa.
   - EasyEDA: el ZIP incluye `FlyingProbeTesting.json`, con los pines de cada componente y su red.
   - KiCad: no trae datos de componentes; los pines salen de los taladros y pads (`holes` y `pads` en el JSON), o los pones a mano con `pins: [[x, y], …]` en la pieza.
2. **Genera las texturas y los pines**:

   ```powershell
   cd tools; npm install; cd ..
   node tools/build-assets.js <carpeta-con-gerbers> <placa> <idVersion>
   ```

   Crea `boards/<placa>/assets/<idVersion>_top.png`, `_bottom.png` y `_pins.json` (con el contorno real de la placa).
3. **Escribe `boards/<placa>/board.js`** (puedes partir de `scout/board.js` o `compact/board.js`; lo común está en `boards/common.js`).
4. **Regístrala** en `boards/index.js`, con `author` (autor de la PCB), `thumb` (miniatura), `spec` (filas de la comparativa), `fit` y `preset` (asistente para elegir). Ahí está explicado cada campo.

## Qué tiene que exportar `board.js`

| Export | Qué es |
|---|---|
| `META` | `{ id, name, source: { label, url } }` |
| `BOOL_KEYS` | Claves de la configuración que son sí/no (van como 0/1 en la URL) |
| `VERSIONS` | `{ <idVersion>: { name, note, tex: 'boards/<placa>/assets/<idVersion>', parts: { <REF>: pieza } } }` |
| `PHOTOS` | Fotos que usan los pasos (`photo: 'clave'`) |
| `normalize(cfg)` | Rellena valores por defecto y corrige combinaciones imposibles |
| `form(cfg)` | Campos del formulario: `{ key, label, type: 'seg' \| 'cards', options: [[valor, etiqueta \| { name, desc }]], hint?, hidden? }` o `{ type: 'checks', items: [{ key, label }] }` |
| `partsUsed(cfg)` | Referencias de las piezas que se montan con esta configuración |
| `partOverrides(cfg)` | Cambios en piezas según la configuración (texto serigrafiado, puentes…) |
| `buildBOM(cfg)` | Filas `{ group, ref, name, qty, link, note, parts }`. `parts` (opcional): piezas que se resaltan en 3D si `ref` no coincide con su clave |
| `buildSteps(cfg)` | Pasos de montaje (ver abajo) |

**Pieza** (`parts`): `{ kind, rect: [x0, y0, x1, y1], label, side?: 'B', rot?, elev?, flip?, pins?, smdPins?, pinsFrom?, lift?, h?, … }`.
`rot` gira la pieza (grados), `elev` la sube sobre la cara de arriba (piezas de un hat), `flip` la cuelga hacia abajo desde esa altura y `pins` da los pines a mano.
`kind` es un modelo de `js/models.js`; el resto de campos dependen del modelo. Las coordenadas son mm en el sistema de los Gerbers, centradas en los pines de la huella.

**Paso**: `{ title, text, targets?, ghost?, removes?, sets?, side?, noDrop?, anim?, warn?, tips?, photo? }`.
`targets` se colocan (animadas), `ghost` se ven transparentes como guía, `removes` desaparecen, `sets` activa flags que leen los modelos (p. ej. `trimmed`), `side: 'B'` gira la vista a la cara inferior y `side: 'S'` la pone casi de lado (para ver alturas).

**Textos**: todo lo que ve el usuario (`label`, `name`, `desc`, `note`, `title`, `text`, `warn`, `tips`…) va como `tr('español', 'English')`, importado de `boards/common.js`. Si falta la traducción se muestra el español y `tools/check-boards.mjs` lo avisa.

## Crear un módulo 3D nuevo

Sólo si no está ya en [`js/models.js`](../js/models.js): si otra placa lo usa, reutiliza su `kind` y su `variant`.

**1. Reúne los datos.** Medidas de la PCB del módulo (largo, ancho y alto total), posición de cada pad, qué señal lleva cada uno, y una foto por arriba. Lo mejor es la hoja de datos; si no la hay, la página del vendedor o medirlo. Di en el PR de dónde salen.

**2. Elige dónde va:**

| Módulo | Dónde | Cómo se usa en la placa |
|---|---|---|
| Radio | Una entrada en `RADIO_MODULES` | `kind: 'radio'`; se elige por el nombre: `test` tiene que casar con una línea de `text` (o de `label`) |
| Boost o buck-boost | Una función en `BOOSTS` | `kind: 'boost', variant: '<nombre>'` |
| Cargador o MPPT | Una función y su línea `if (p.variant === '…')` en `mppt` | `kind: 'mppt', variant: '<nombre>'` |
| GPS | Una función y su línea `if` en `gps` | `kind: 'gps', variant: '<nombre>'` |
| Otra cosa | Un método nuevo en `MODELS` (con dos espacios de sangría: así lo encuentra el comprobador) | `kind: '<nombre>'` |

**3. Dibújalo.** Las coordenadas son mm, con el origen en el centro del módulo: `x` a la derecha, `y` hacia fuera de la placa y `z` hacia abajo en la foto (al revés que la Y de los Gerbers). Un regulador sencillo:

```js
// en BOOSTS · 20 × 10 mm, medidas de la hoja de datos
miboost(parent, w, d, p, k, lift, t, pins) {
  const pads = [[-9, -4, 'GND'], [-9, 4, 'BAT'], [9, -4, 'GND'], [9, 4, '5V']]; // [x, z, red]
  const y = lift + t, g = mount(parent, pins, pads); // lo coloca y lo gira según pines y redes
  rbox(g, 20, t, 10, 0.3, k.pcb(0x1f4fa6), 0, lift, 0); // PCB
  tinPads(g, k, y, pads);
  inductor(g, k, 0, y, 0, 5, 3, '4R7');
  silk(g, k, 'OUT', 6, y, 0, 3);
},
```

- Usa siempre `mount()` y pon la **red en los pads que la tengan**. El texto tiene que estar contenido en el nombre de la red de la placa (`'BAT'` casa con `BAT+`). Sin redes, un módulo simétrico puede quedar girado 180° sin que se note.
- Ya hay ayudas para casi todo: `rbox`, `cyl`, `ic`, `smd`, `inductor`, `ecap`, `led`, `ipex`, `usbC`, `jst`, `silk` y los materiales de `k`.
- Copia lo que permite reconocerlo: color de la PCB, piezas grandes, conectores y serigrafía. No hace falta cada resistencia.
- No añadas ficheros GLB sin hablarlo antes: pesan y necesitan una licencia compatible.

**4. Úsalo en la placa.** Añade la pieza en `VERSIONS`, la opción en `form()`, y también en `partsUsed()`, `buildBOM()` y `buildSteps()`. Si sirve para varias placas, sus datos van en `RADIOS` o `REGULATORS` de `boards/common.js`.

**5. Compruébalo.** Pasa `tools/check-boards.mjs` y [el simulador](../CONTRIBUTING.md#5-comprueba-y-simula), y compara el modelo con la foto. Localiza el pin de alimentación en los dos sitios: es la forma más rápida de ver si está girado o en espejo.
