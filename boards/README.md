# Añadir una placa

1. **Exporta de EasyEDA** cada versión de la placa: el ZIP de Gerbers (incluye `FlyingProbeTesting.json`), y si puedes el Pick & Place y el BOM para contrastar posiciones y referencias.
2. **Genera las texturas y los pines**:

   ```powershell
   npm i gerber-to-svg @resvg/resvg-js
   node tools/build-assets.js <carpeta-con-gerbers> <placa> <idVersion>
   ```

   Crea `boards/<placa>/assets/<idVersion>_top.png`, `_bottom.png` y `_pins.json`.
3. **Escribe `boards/<placa>/board.js`** (puedes partir de `scout/board.js`).
4. **Regístrala** en `boards/index.js`.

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
| `buildBOM(cfg)` | Filas `{ group, ref, name, qty, link, note }` |
| `buildSteps(cfg)` | Pasos de montaje (ver abajo) |

**Pieza** (`parts`): `{ kind, rect: [x0, y0, x1, y1], label, side?: 'B', pinsFrom?, lift?, h?, … }`.
`kind` es un modelo de `js/models.js`; el resto de campos dependen del modelo. Las coordenadas son mm en el sistema de los Gerbers, centradas en los pines de la huella.

**Paso**: `{ title, text, targets?, ghost?, removes?, sets?, side?, noDrop?, anim?, warn?, tips?, photo? }`.
`targets` se colocan (animadas), `ghost` se ven transparentes como guía, `removes` desaparecen, `sets` activa flags que leen los modelos (p. ej. `trimmed`), `side: 'B'` gira la vista a la cara inferior.
