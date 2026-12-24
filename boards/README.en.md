# Adding a board

**English** · [Español](README.md)

> Step-by-step contribution guide: [CONTRIBUTING.en.md](../CONTRIBUTING.en.md). Template: [`_template/board.en.js`](_template/board.en.js). This file is the technical reference.

1. **Export the Gerbers** for each version of the board.
   - EasyEDA: the ZIP includes `FlyingProbeTesting.json`, with each component's pins and their net.
   - KiCad: there is no component data; pins come from the drill holes and pads (`holes` and `pads` in the JSON), or you give them by hand with `pins: [[x, y], …]` on the part.
2. **Generate the textures and pins**:

   ```powershell
   cd tools; npm install; cd ..
   node tools/build-assets.js <folder-with-gerbers> <board> <versionId>
   ```

   It creates `boards/<board>/assets/<versionId>_top.png`, `_bottom.png` and `_pins.json` (with the board's real outline).
3. **Write `boards/<board>/board.js`** (you can start from `scout/board.js` or `compact/board.js`; shared code is in `boards/common.js`).
4. **Register it** in `boards/index.js`, with `author` (PCB author), `thumb` (thumbnail), `spec` (comparison rows), `fit` and `preset` (the "help me choose" wizard). Each field is explained there.

## What `board.js` must export

| Export | What it is |
|---|---|
| `META` | `{ id, name, source: { label, url } }` |
| `BOOL_KEYS` | Configuration keys that are yes/no (travel as 0/1 in the URL) |
| `VERSIONS` | `{ <versionId>: { name, note, tex: 'boards/<board>/assets/<versionId>', parts: { <REF>: part } } }` |
| `PHOTOS` | Photos used by the steps (`photo: 'key'`) |
| `normalize(cfg)` | Fills in default values and fixes impossible combinations |
| `form(cfg)` | Form fields: `{ key, label, type: 'seg' \| 'cards', options: [[value, label \| { name, desc }]], hint?, hidden? }` or `{ type: 'checks', items: [{ key, label }] }` |
| `partsUsed(cfg)` | References of the parts that are fitted with this configuration |
| `partOverrides(cfg)` | Per-part changes that depend on the configuration (silkscreen text, solder bridges…) |
| `buildBOM(cfg)` | Rows `{ group, ref, name, qty, link, note, parts }`. `parts` (optional): parts highlighted in 3D when `ref` does not match their key |
| `buildSteps(cfg)` | Assembly steps (see below) |

**Part** (`parts`): `{ kind, rect: [x0, y0, x1, y1], label, side?: 'B', rot?, elev?, flip?, pins?, smdPins?, pinsFrom?, lift?, h?, … }`.
`rot` rotates the part (degrees), `elev` raises it above the top side (parts on a hat), `flip` hangs it downwards from that height and `pins` gives the pins by hand.
`kind` is a model from `js/models.js`; the other fields depend on the model. Coordinates are mm in the Gerbers' system, centred on the footprint's pins.

**Step**: `{ title, text, targets?, ghost?, removes?, sets?, side?, noDrop?, anim?, warn?, tips?, photo? }`.
`targets` are placed (animated), `ghost` are shown transparent as a guide, `removes` disappear, `sets` turns on flags that the models read (e.g. `trimmed`), `side: 'B'` turns the view to the bottom side and `side: 'S'` puts it almost side-on (to see heights).

**Texts**: everything the user sees (`label`, `name`, `desc`, `note`, `title`, `text`, `warn`, `tips`…) is written as `tr('Spanish', 'English')`, imported from `boards/common.js`. A missing English translation falls back to the Spanish text and `tools/check-boards.mjs` warns about it.
