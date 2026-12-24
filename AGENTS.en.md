# Guide for AI agents

**English** · [Español](AGENTS.md)

Workflow for adding or fixing boards and modules with an agent (Claude Code, Codex, Cursor, Copilot…). If you are a person, start with [CONTRIBUTING.en.md](CONTRIBUTING.en.md); there is a [prompt to copy](#prompt-to-copy) at the end of this page.

## What the project is

A static site (ES modules and Three.js from a CDN, no build step) that generates the BOM and the guided 3D assembly of Meshtastic PCBs. People solder by following what it shows: **a misplaced pin or a rotated module can burn a real board**.

## Rules

1. **Don't make data up.** Dimensions, pins, nets, shopping links, author, license and status ("tested") come from the Gerbers, the schematic, the datasheet or the board's README. If something is missing, ask the person and write it down in the PR.
2. **Reuse before creating.** Look at `boards/common.js` and `js/models.js` first. The same module uses the same model on every board.
3. **Change only what is needed.** Don't touch other boards or reformat files. If you change something shared, check every board that uses it.
4. **Texts in both languages:** `tr('español', 'English')`.
5. **Don't tick anything in the PR that you haven't done.** If you can't open a browser, say so and leave the simulation unticked for the person to do.
6. Don't push or open the PR without the person's permission.

## Which files you need

| Task | Read | Change |
|---|---|---|
| New board | `CONTRIBUTING.en.md`, `boards/README.en.md`, `boards/_template/`, `boards/common.js` and the most similar board | `boards/<id>/board.js`, `boards/<id>/assets/` (generated), `boards/index.js`, the boards table in `README.md` and `README.en.md` |
| New version of a board | its `board.js` and its `assets/<ver>_pins.json` | `VERSIONS` in its `board.js`, `assets/`, its entry in `boards/index.js` |
| Fix positions, BOM or steps | its `board.js`, its `_pins.json` (and `NOTES.md` if there is one) | its `board.js` |
| New radio, regulator or module | [Creating a new 3D module](boards/README.en.md#creating-a-new-3d-module) | `js/models.js`, `boards/common.js` if several boards use it, and the `board.js` that mounts it |
| Interface | `js/app.js` (configurator), `js/home.js` (home page), `css/style.css` | those same files |

Don't edit the files in `assets/` by hand: `tools/build-assets.js` generates them.

## Workflow

### 1. Gather the data

Before writing code you need:

- The Gerbers of each version, the repository and its license, and the author's permission.
- The build options and their incompatibilities (what shares pins or space with what).
- The assembly order, what goes on the bottom side and any important warnings.
- A BOM with exact models: "a GPS" or "an MPPT" is not enough, you need to know which one.
- A photo or drawing of every module that is not in `js/models.js` yet.

### 2. Set up the environment

```powershell
cd tools; npm install; cd ..
node tools/build-assets.js <gerbers-folder> <id> <versionId>
```

### 3. Write the board

Copy `boards/_template/board.en.js`, replace every `TODO` and register it in `boards/index.js` starting from `boards/_template/registro.en.js`. Take each `rect` from the pins in `<versionId>_pins.json`, not by eye from the image.

### 4. Is a module missing?

If the module doesn't exist, don't swap in a similar one or leave it generic: follow [Creating a new 3D module](boards/README.en.md#creating-a-new-3d-module).

### 5. Static check

```powershell
node tools/check-boards.mjs <id> --lang=en
node tools/check-boards.mjs --lang=en
```

It must report **0 errors**. Compare the warnings with those on `main`: don't add new ones without explaining them.

### 6. Simulation in the browser

```powershell
python -m http.server 8000
```

Open `http://localhost:8000/?board=<id>&lang=en` and run this in the console:

```js
await (await import('./tools/simulate.js')).run()
```

It goes through the same configurations as the checker, builds the finished board and each version's distinct steps in 3D, and reports:

- Models or steps that fail, and console errors.
- Parts in `partsUsed` that no step places, and the other way round.
- Modules whose pads don't land on the board's, or land on **another net** (rotated or mirrored module).

It takes up to a minute. `run({ all: false })` only tests the open configuration. If you changed `js/models.js` or `boards/common.js`, run it on every board that uses what you changed.

"Orientation not checked" means the nets are missing on the board (KiCad) or in the model: check it by hand, by finding the module's supply pin in the schematic and in the 3D view.

### 7. Visual review

The simulator can't tell whether something looks like the real part. Take screenshots and look at them:

- Overview from the top and the bottom ("Flip board").
- Every assembly step of the main configuration, and the ones that change with each option.
- "Hide modules": the footprints must match the parts.
- Each new module up close, next to its photo.
- Nothing floats, sinks into the PCB or collides with another part.
- The BOM matches the parts you see.
- The home page, the comparison, the wizard and the Spanish version (`&lang=es`).

### 8. Pull request

Fill in the [template](.github/pull_request_template.md): paste the last line of the checker and of the simulator, add screenshots, and list what you couldn't check and the assumptions you made.

## Common mistakes

- **Inverted Y axis.** In `_pins.json` Y grows upwards; in the models, `z = −y`. Forget it and the module comes out mirrored.
- **Module rotated 180°.** With two identical rows of pads it fits just as well backwards. Put the nets (`'GND'`, `'5V'`…) on the model's pads so it orients itself.
- **Floating Pro Micro.** If it is soldered without headers, don't use `U5_PINS` or `U5_SPACER`; if it has a socket, check its height with and without it.
- **Parts missing** from the BOM or `partsUsed` when an option is turned on (MOSFET, resistors, capacitors).
- **Clashing options** (they share pins or space). Resolve them in `normalize()` and explain them in `hint`; don't let people pick something that can't be built.
- **Accidental generic model.** A misspelt `variant`, or a radio whose name doesn't match `RADIO_MODULES`, gives no error: a generic part is drawn.
- **Browser cache.** `http.server` may serve old modules: reload with Ctrl+F5 or disable the cache in the developer tools.

## Prompt to copy

Paste it into your agent, opened on your copy of the repository, and fill in the brackets:

```text
I want to [add my board / add version X / fix…] in this repository (mesh-configurator).

Data:
- Board and author: [name, author and link]
- Repository, Gerbers and license: [URL or local folder]
- Versions and status: [e.g. V1.0 tested, V1.1 untested]
- Radios, regulators, GPS, sensors, screen and power: [exact models and links]
- Incompatibilities: [what can't be fitted at the same time]
- Assembly order and warnings: [steps; what goes on the bottom side]
- Photos: [assembled board and modules]

Read all of AGENTS.en.md and follow its workflow in order:
1. Tell me which files you will change, which modules already exist in js/models.js and which must be created.
2. Ask me for anything missing. Don't make up dimensions, pins, links or the board's status.
3. Make the changes, reusing boards/common.js and the existing models.
4. Run tools/check-boards.mjs and fix every error.
5. Serve the site locally, run tools/simulate.js in the browser and fix every error.
6. Do the visual review with screenshots. Check each module's orientation by its supply pin.
7. Give me .github/pull_request_template.md filled in, with the real output of the checks.
   Leave unticked anything you haven't done and say what is left to review.
Don't push or open the PR until I confirm.
```
