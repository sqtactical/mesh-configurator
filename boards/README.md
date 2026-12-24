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
