# Mesh Configurator

**English** · [Español](README.md)

3D configurator for Meshtastic boards: pick the board options, get the BOM and follow a step-by-step guided assembly.
It is a static page (no server) published on GitHub Pages, available in English and Spanish (ES/EN button at the top right).

1. **Configure**: board version and options (radio, regulators, sensors…). Incompatible combinations are filtered out automatically.
2. **BOM**: generated for your configuration, with CSV export and copy as text. Clicking a row highlights the part in 3D.
3. **Assembly**: steps filtered for your configuration. At each step the camera moves to the footprint, the part drops into place and the pads are highlighted. Progress is saved in the browser, and you can move through the steps with the ← → arrow keys.

The configuration lives in the URL (`?board=scout&ver=v13&radio=…`), so it can be shared. Add `&lang=en` or `&lang=es` to force a language.

## Boards

| Board | Versions | Source |
|---|---|---|
| Albatastic Scout | v1.2.1 (sub-GHz + 2.4G), v1.3 2.4G | [sqtactical/Albatastic-Scout](https://github.com/sqtactical/Albatastic-Scout) |
| Albatastic Compact | V1.2, V1.3.1, V2.2.1 (battery or solar hat) | [sqtactical/Albatastic_Node](https://github.com/sqtactical/Albatastic_Node) |
| Albatastic Micro | V1.0, V1.1 | [sqtactical/PCB-Albatastic-micro](https://github.com/sqtactical/PCB-Albatastic-micro) |
| Scho Ka Mesh | V1.0 | [sqtactical/Scho-Ka-Mesh](https://github.com/sqtactical/Scho-Ka-Mesh) |
| FakeTec 2.4G | V2.1 | [sqtactical/FakeTec_2.4G](https://github.com/sqtactical/FakeTec_2.4G) |
| AlbaPipe | V2.2 | [miguelleonmanzano/Albapipe-Meshtastic-Node](https://github.com/miguelleonmanzano/Albapipe-Meshtastic-Node) |
| Albatastic PRO | V1.2, V1.2 Mini 10×10 | [EmilioAL-Git/PCB-Albatastic-PRO](https://github.com/EmilioAL-Git/PCB-Albatastic-PRO) |
| KeiMesh | V0.1 | [valzzu/meshtastic-pcbs](https://github.com/valzzu/meshtastic-pcbs/tree/main/KeiMesh) |

Want to add your board? See [CONTRIBUTING.en.md](CONTRIBUTING.en.md): you can suggest it in an issue or add it yourself with a pull request based on [the template](boards/_template/board.en.js). Issues and pull requests in English are welcome too.

## Structure

```
index.html, css/            user interface
js/main.js                  entry point: home page (no ?board=) or configurator
js/home.js                  home page: PCB cards, comparison and "help me choose" wizard
js/app.js                   Three.js scene (from a CDN), form, BOM and steps (shared by all boards)
js/i18n.js                  languages (Spanish / English): tr('es', 'en') and static texts with data-en
js/models.js                catalogue of simplified 3D models (Pro Micro, radios, MPPT, regulators…)
boards/index.js             board registry, comparison and wizard data
boards/common.js            shared radios, regulators, dividers, links and steps (Pro Micro, radio)
boards/<board>/board.js     board data: versions, footprints, options, BOM and steps
boards/<board>/assets/      PCB textures and pins (generated from the Gerbers)
tools/build-assets.js       Gerbers (EasyEDA or KiCad) → PNG textures + JSON with pins and outline
tools/gerber-geo.js         reads pads, drill holes and outline from the Gerbers
tools/check-boards.mjs      checks every board and configuration (also run by CI on each PR)
tools/simulate.js           simulates the assembly in the browser and checks the 3D models and their orientation
AGENTS.en.md                workflow and prompt for AI agents
```

## Running it locally

It has to be served over HTTP (ES modules do not load from `file://`):

```powershell
python -m http.server 8000
```

then open http://localhost:8000.

## License

[AGPL-3.0](LICENSE). Each board's design belongs to its authors and has its own license (see each board's link).
