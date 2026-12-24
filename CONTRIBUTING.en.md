# Adding your board

**English** · [Español](CONTRIBUTING.md)

Do you have a Meshtastic PCB and want it in the configurator? There are two ways:

- **No coding:** open an issue with the [Suggest a board](https://github.com/sqtactical/mesh-configurator/issues/new?template=new-board.yml) template. It asks for the repository with the Gerbers, the options and the assembly order.
- **Yourself, with a pull request:** follow this guide. All you need is Node.js and a text editor.

Requirements for either one:

- The board is yours, or its author agrees.
- The Gerbers are published under a license that allows using them.

## 1. Set up

1. Fork this repository and clone it.
2. Install the tools (Node.js 22 or later):

   ```powershell
   cd tools
   npm install
   cd ..
   ```

3. Start the site locally and open it at `http://localhost:8000`:

   ```powershell
   python -m http.server 8000
   ```

## 2. Generate the textures and pins from the Gerbers

Pick an `id` for your board: lowercase letters and digits, no spaces (for example `myboard`). For each PCB version:

```powershell
node tools/build-assets.js <folder-with-the-gerbers> <id> <versionId>
```

For example, `node tools/build-assets.js ./gerbers/v1.0 myboard v10` creates in `boards/myboard/assets/`:

- `v10_top.png` and `v10_bottom.png`: both sides of the PCB.
- `v10_pins.json`: the board outline and the position of the pins and pads.

Where the pins come from:

- **EasyEDA:** the Gerber ZIP includes `FlyingProbeTesting.json`. With it, the JSON lists each component's pins by reference (`U1`, `R2`…) along with their net. This is the easiest case.
- **KiCad:** there is no component data. Pins are taken from the drill holes and pads that fall inside each part's rectangle. If needed, you can give them by hand with `pins: [[x, y], …]`.

## 3. Write `boards/<id>/board.js`

Copy [`boards/_template/board.en.js`](boards/_template/board.en.js) (the template with English comments) to `boards/<id>/board.js` and fill in the `TODO`s. For inspiration, look at the existing boards:

| Board | Shows… |
|---|---|
| `boards/micro` | The simplest: one version, Pro Micro on the bottom side and hand-written pins (KiCad) |
| `boards/faketec24` | A single radio, an optional module on top (OLED) and rotated parts |
| `boards/schoka` | Lots of options: radios, regulators, GPS, sensor and a battery underneath |
| `boards/compact` | Several versions, and a hat stacked on standoffs (above or below) |
| `boards/scout` | The most complete one, with photos in the steps |

Everything shared between boards is in [`boards/common.js`](boards/common.js). Use it before reinventing it:

- `RADIOS`, `REGULATORS`, `BANDS`, `DIVIDERS` and the shopping links (`BUY`).
- `proMicroSteps()` (headers, spacer, socket…), `radioStep()` and `dividerRows()`.

### Placing the parts

Each part is `{ kind, rect: [x0, y0, x1, y1], label, … }`, in mm and in your Gerbers' coordinate system.

- **`rect`:** the footprint's box, centred on its pins. To get it:
  - Look up the reference in `<versionId>_pins.json` (EasyEDA) and use the minimum and maximum of its pins, plus half a pad.
  - Or take it from the Pick & Place file.
- **`kind`:** the 3D model. They live in [`js/models.js`](js/models.js), among others:
  - Electronics: `promicro`, `radio`, `resistor`, `diode`, `cap`, `button`, `switch`, `sot`, `mlcc`, `bead`, `ecapRadial`, `dip`, `sma`, `smaEdge`, `terminal`, `xiao`, `relay`, `tact6`, `wheel`, `buzzer`, `qfn`, `axial`, `slideSide`, `jstSide`.
  - Modules: `boost`, `mppt`, `bme`, `gps`, `oled`, `ina219`.
  - Assembly: `sjumper` (solder jumper), `maleHeaders`, `femaleHeaders`, `spacer`.
  - Power: `lipo`, `holder`.
  - If you need a new one, add it there.
- **`side: 'B'`:** the part goes on the bottom side.
- **`rot`:** rotation in degrees (90, 180, −90).
- **`pinsFrom`:** use the pins of another part or of another reference in the JSON.
- **`elev`** and **`flip`:** for parts on a board stacked above or below (see the Compact's hat).

Check how it looks locally as you go. Hovering over a part shows its `label`. "Hide modules" lets you see the footprints underneath.

### Assembly steps

`buildSteps(cfg)` returns the steps in order, from the lowest parts to the tallest. Each step has a `title` and `text`, and optionally:

| Field | What it does |
|---|---|
| `targets` | Parts that are placed, with an animation |
| `ghost` | Parts shown transparent as a guide |
| `removes` | Parts that disappear (for example, the header spacer) |
| `side` | `'T'` top, `'B'` bottom, `'S'` almost side-on (to see heights) |
| `warn` and `tips` | Warnings and tips |
| `photo` | Key into `PHOTOS` with a real photo of the step |

### Spanish and English texts

The site is in Spanish and English (ES/EN button at the top right). Every text the user sees is written in Spanish with its English translation next to it:

```js
text: tr('Suelda R1 y R2.', 'Solder R1 and R2.'),
```

If you don't speak Spanish, write the same English text in both (`tr('Solder R1 and R2.', 'Solder R1 and R2.')`) and mention it in the pull request: we'll translate it. If you only write the Spanish (`tr('Suelda R1 y R2.')`), the English version shows it in Spanish and the checker warns that the translation is missing, without blocking the PR. `boards/common.js` provides `T` (texts that repeat: "Before you start", "Battery divider"…) and `G` (BOM groups), already translated.

## 4. Register it in `boards/index.js`

Copy the object from [`boards/_template/registro.en.js`](boards/_template/registro.en.js) to the end of the `BOARDS` list and fill it in:

- **`author`:** who designed the PCB, with their link. Shown on the home page and in the board's header.
- **`thumb`:** the home-page thumbnail (usually `<versionId>_top.png`).
- **`spec`:** its data in the comparison table.
- **`fit`:** how it scores in the "Help me choose" wizard (use, band, extras and difficulty).
- **`preset`:** the options that are filled in when arriving from the wizard.

## 5. Check it and open the pull request

```powershell
node tools/check-boards.mjs <id>
```

The checker goes through every configuration that can be picked and reports (in your system's language, or force it with `--lang=en`):

- Parts that don't exist and unknown 3D models.
- Missing textures.
- Steps that fail or use parts that aren't there.
- Incomplete home-page data.
- Texts without an English translation.

Errors (✗) must be fixed; review the warnings (!). It also runs automatically on every pull request.

Before submitting, open your board locally and go through all the steps with the main options. Then open the pull request and fill in the template's checklist (it is bilingual), with screenshots of the 3D view.

## Other contributions

Fixes to a board's positions, steps or BOM, new 3D models, interface improvements… Everything is welcome. If it's a bug, open an issue with the [Bug](https://github.com/sqtactical/mesh-configurator/issues/new?template=bug.yml) template and include the link to the configuration.

By contributing you agree that your code is published under the project's license ([AGPL-3.0](LICENSE)). Each PCB's design remains its authors', under its own license.
