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

## Creating a new 3D module

Only if it isn't in [`js/models.js`](../js/models.js) already: if another board uses it, reuse its `kind` and `variant`.

**1. Gather the data.** The size of the module's PCB (length, width and total height), the position of each pad, which signal each one carries, and a photo from above. The datasheet is best; otherwise the seller's page, or measure it. Say in the PR where the data comes from.

**2. Choose where it goes:**

| Module | Where | How the board uses it |
|---|---|---|
| Radio | An entry in `RADIO_MODULES` | `kind: 'radio'`; picked by name: `test` must match a line of `text` (or of `label`) |
| Boost or buck-boost | A function in `BOOSTS` | `kind: 'boost', variant: '<name>'` |
| Charger or MPPT | A function and its `if (p.variant === '…')` line in `mppt` | `kind: 'mppt', variant: '<name>'` |
| GPS | A function and its `if` line in `gps` | `kind: 'gps', variant: '<name>'` |
| Anything else | A new method in `MODELS` (indented by two spaces: that is how the checker finds it) | `kind: '<name>'` |

**3. Draw it.** Coordinates are mm, with the origin at the module's centre: `x` to the right, `y` out of the board and `z` downwards in the photo (the opposite of the Gerbers' Y). A simple regulator:

```js
// in BOOSTS · 20 × 10 mm, dimensions from the datasheet
myboost(parent, w, d, p, k, lift, t, pins) {
  const pads = [[-9, -4, 'GND'], [-9, 4, 'BAT'], [9, -4, 'GND'], [9, 4, '5V']]; // [x, z, net]
  const y = lift + t, g = mount(parent, pins, pads); // places and rotates it by pins and nets
  rbox(g, 20, t, 10, 0.3, k.pcb(0x1f4fa6), 0, lift, 0); // PCB
  tinPads(g, k, y, pads);
  inductor(g, k, 0, y, 0, 5, 3, '4R7');
  silk(g, k, 'OUT', 6, y, 0, 3);
},
```

- Always use `mount()` and put the **net on the pads that have one**. The text must be contained in the board's net name (`'BAT'` matches `BAT+`). Without nets, a symmetrical module can end up rotated by 180° without anyone noticing.
- There are helpers for almost everything: `rbox`, `cyl`, `ic`, `smd`, `inductor`, `ecap`, `led`, `ipex`, `usbC`, `jst`, `silk` and the materials in `k`.
- Copy what makes it recognisable: PCB colour, large parts, connectors and silkscreen. You don't need every resistor.
- Don't add GLB files without discussing it first: they are heavy and need a compatible license.

**4. Use it on the board.** Add the part in `VERSIONS`, the option in `form()`, and also in `partsUsed()`, `buildBOM()` and `buildSteps()`. If several boards can use it, its data goes in `RADIOS` or `REGULATORS` in `boards/common.js`.

**5. Check it.** Run `tools/check-boards.mjs` and [the simulator](../CONTRIBUTING.en.md#5-check-and-simulate), and compare the model with the photo. Find the supply pin in both: it is the quickest way to see whether it is rotated or mirrored.
