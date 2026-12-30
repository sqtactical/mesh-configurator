<div align="center">

[🇪🇸 Español](README.md) · **🇬🇧 English**

# 🧩 Mesh Configurator

**Configure your Meshtastic board, get the shopping list and build it step by step in 3D.**<br>
It runs in your browser, in English and Spanish, with nothing to install.

![Boards](https://img.shields.io/badge/boards-11-2ea043)
![CI](https://github.com/sqtactical/mesh-configurator/actions/workflows/check-boards.yml/badge.svg?branch=main)
![License](https://img.shields.io/badge/code-AGPL--3.0-1f6feb)

### [🚀 Open the configurator](https://sqtactical.github.io/mesh-configurator/?lang=en)

<a href="https://sqtactical.github.io/mesh-configurator/?board=scout&lang=en"><img src="docs/cfg-en.png" alt="The configurator with the Albatastic Scout: options on the left and the assembled board in 3D on the right" width="100%"></a>

[What it does](#-what-it-does) · [Boards](#-boards) · [Add yours](#-add-your-board) · [Development](#-development) · [License](#-license)

</div>

## ✨ What it does

1. **Configure.** Pick the version, radio, regulator, sensors and extras. Combinations that can't be built are ruled out automatically.
2. **BOM.** Get the parts list for your configuration, with links to buy them. You can copy it or export it to CSV, and clicking a row highlights the part in 3D.
3. **Assembly.** It guides you part by part: the camera moves into place and the pads are highlighted. It saves your progress, and you move with the ← → keys.

<img src="docs/montaje-en.png" alt="A step of the guided build: the E22P radio dropping onto its pads, with a warning about the antenna" width="100%">

**Not sure which board to choose?** There is a [comparison](https://sqtactical.github.io/mesh-configurator/?lang=en#comparar) and a [quiz](https://sqtactical.github.io/mesh-configurator/?lang=en#asistente) that recommends one in four questions.

**Want to share your configuration?** Copy the browser address: it carries all your options. Add `&lang=en` or `&lang=es` to set the language.

> [!NOTE]
> The 3D models are simplified. Before soldering, check each module against your board's silkscreen and its author's documentation.

## 📋 Boards

| Board | Good for | Versions | Author and repository |
|---|---|---|---|
| **[Albatastic Scout](https://sqtactical.github.io/mesh-configurator/?board=scout&lang=en)** | Solar node with swappable radios | v1.2.1 (sub-GHz and 2.4 GHz), 2.4G v1.3 | [sqtactical](https://github.com/sqtactical/Albatastic-Scout) |
| **[Albatastic Compact](https://sqtactical.github.io/mesh-configurator/?board=compact&lang=en)** | Versatile node, on battery or with a solar hat | V1.2, V1.3.1, V2.2.1 | [sqtactical](https://github.com/sqtactical/Albatastic_Node) |
| **[Albatastic Micro](https://sqtactical.github.io/mesh-configurator/?board=micro&lang=en)** | 1 W pocket node | V1.0, V1.1 | [sqtactical](https://github.com/sqtactical/PCB-Albatastic-micro) |
| **[Scho Ka Mesh](https://sqtactical.github.io/mesh-configurator/?board=schoka&lang=en)** | Inside a Scho-Ka-Kola tin | V1.0 | [sqtactical](https://github.com/sqtactical/Scho-Ka-Mesh) |
| **[FakeTec 2.4G](https://sqtactical.github.io/mesh-configurator/?board=faketec24&lang=en)** | 2.4 GHz node, Heltec V3 size | V2.1 | [sqtactical](https://github.com/sqtactical/FakeTec_2.4G) |
| **[FakeTec 5.8G](https://sqtactical.github.io/mesh-configurator/?board=faketec58&lang=en)** | Experimental: 5.8 GHz FSK, no firmware yet | V1.0 | [sqtactical](https://github.com/sqtactical/FakeTec_5.8G) |
| **[AlbaPipe](https://sqtactical.github.io/mesh-configurator/?board=albapipe&lang=en)** | Solar node in a PVC tube | V2.2 | [miguelleonmanzano](https://github.com/miguelleonmanzano/Albapipe-Meshtastic-Node) |
| **[Albatastic PRO](https://sqtactical.github.io/mesh-configurator/?board=albatasticpro&lang=en)** | Highly configurable solar station | V1.2, V1.2 Mini 10×10 | [EmilioAL-Git](https://github.com/EmilioAL-Git/PCB-Albatastic-PRO) |
| **[KeiMesh](https://sqtactical.github.io/mesh-configurator/?board=keimesh&lang=en)** | Pocket messaging with a T9 keypad | V0.1 | [valzzu](https://github.com/valzzu/meshtastic-pcbs/tree/main/KeiMesh) |
| **[FakeTec V3](https://sqtactical.github.io/mesh-configurator/?board=faketec&lang=en)** | The original FakeTec, Heltec V3 size | V3 | [gargomoma](https://github.com/gargomoma/fakeTec_pcb) |
| **[xiaoWa](https://sqtactical.github.io/mesh-configurator/?board=xiaowa&lang=en)** | Narrow 1 W node, for a tube or hidden | 2025-11-04 | [gargomoma](https://github.com/gargomoma/xiaoWa_pcb) |

Whether each version is tested is shown on its card in the configurator. Looking for more 2.4 GHz boards? See [this list](https://github.com/sqtactical/2.4GHz_PCBs/blob/main/README.en.md).

## ➕ Add your board

- **Suggest it:** [open an issue](https://github.com/sqtactical/mesh-configurator/issues/new/choose) with the new board form. The more data and photos, the sooner it can be added.
- **Add it yourself:** follow [CONTRIBUTING.en.md](CONTRIBUTING.en.md) and start from [the template](boards/_template/board.en.js).
- **With an AI agent:** [AGENTS.en.md](AGENTS.en.md) has the workflow and a prompt to copy.

Spotted a mistake on a board? [Tell us](https://github.com/sqtactical/mesh-configurator/issues/new/choose): a wrong pin can burn a real node. Issues and pull requests in English are welcome.

## 💻 Development

It is a static page, with ES modules and Three.js from a CDN, and there is nothing to build. Serve it over HTTP and open http://localhost:8000:

```powershell
python -m http.server 8000
```

Before proposing a change, run the checker, which also runs on every pull request:

```powershell
node tools/check-boards.mjs
```

The simulator, `tools/simulate.js`, assembles the boards in the browser and checks the 3D models and their orientation. [AGENTS.en.md](AGENTS.en.md) explains how to use it.

<details>
<summary><b>Project structure</b></summary>
<br>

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

</details>

## 📜 License

The code is under [AGPL-3.0](LICENSE). Each board's design belongs to its author and has its own terms: see its repository.

---

<sub>Unofficial project, not affiliated with Meshtastic or the module manufacturers. Provided without any warranty. Complying with your country's radio regulations is your responsibility.</sub>
