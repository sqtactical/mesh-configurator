<!--
¡Gracias por contribuir! Borra las secciones que no apliquen y escribe en español o en inglés.
Marca sólo lo que hayas hecho. Si algo no lo has podido comprobar, déjalo sin marcar y dilo: no impide enviar el PR.
Guía: https://github.com/sqtactical/mesh-configurator/blob/main/CONTRIBUTING.md

Thanks for contributing! Delete the sections that don't apply and write in Spanish or English.
Only tick what you have done. If you couldn't check something, leave it unticked and say so: you can still submit the PR.
Guide: https://github.com/sqtactical/mesh-configurator/blob/main/CONTRIBUTING.en.md

¿Usas un agente de IA? Dale esto · Using an AI agent? Give it this:

  Lee AGENTS.md y sigue su flujo de trabajo en orden: qué ficheros tocar, módulos que faltan, comprobador,
  simulación en el navegador y revisión visual. Pregúntame los datos que falten, no los inventes. Después rellena
  .github/pull_request_template.md con la salida real y deja sin marcar lo que no hayas hecho.

  Read AGENTS.en.md and follow its workflow in order: which files to change, missing modules, checker, browser
  simulation and visual review. Ask me for missing data, don't make it up. Then fill in
  .github/pull_request_template.md with the real output and leave unticked anything you haven't done.
-->

## Resumen · Summary

<!-- Qué cambia y por qué · What changes and why -->

- [ ] Placa nueva · New board
- [ ] Nueva versión de una placa que ya está · New version of an existing board
- [ ] Corrección de una placa (posiciones, BOM, pasos…) · Board fix (positions, BOM, steps…)
- [ ] Módulo 3D nuevo o mejorado · New or improved 3D module
- [ ] Cambio en el configurador (interfaz, herramientas, guías…) · Configurator change (interface, tools, guides…)

## Placa nueva o versión nueva · New board or new version

- **Placa y autor · Board and author:**
- **Repositorio de la PCB (Gerbers y licencia) · PCB repository (Gerbers and license):**
- **Versiones y estado · Versions and status:** <!-- p. ej. V1.0 testeada, V1.1 sin testear · e.g. V1.0 tested, V1.1 untested -->
- **Opciones que no se pueden montar juntas · Options that can't be fitted together:**

<!-- -->

- [ ] La placa es mía o tengo permiso de su autor, y su licencia lo permite · The board is mine or I have its author's permission, and its license allows it
- [ ] Texturas y pines generados con · Textures and pins generated with `tools/build-assets.js`
- [ ] Registrada en · Registered in `boards/index.js`, y añadida a la tabla de · and added to the table in `README.md` / `README.en.md`
- [ ] El BOM lleva los modelos exactos y sus enlaces · The BOM has the exact models and their links
- [ ] Textos en los dos idiomas con `tr('es', 'en')`, o digo cuáles faltan · Texts in both languages with `tr('es', 'en')`, or I say which are missing

## Módulos 3D · 3D modules

<!--
Antes de crear uno, mira si ya está en js/models.js. Cómo crearlo:
https://github.com/sqtactical/mesh-configurator/blob/main/boards/README.md#crear-un-módulo-3d-nuevo
Check js/models.js before creating one. How to create it:
https://github.com/sqtactical/mesh-configurator/blob/main/boards/README.en.md#creating-a-new-3d-module
-->

- [ ] No hacen falta módulos nuevos: uso los que ya hay · No new modules needed: I use the existing ones
- [ ] Añado o cambio estos · I add or change these:

| Módulo exacto · Exact module | `kind` / `variant` | Medidas y pines sacados de · Dimensions and pins taken from |
|---|---|---|
| | | |

- [ ] Los pads llevan sus redes (`GND`, `5V`…) y el pin de alimentación cae en su sitio · The pads carry their nets (`GND`, `5V`…) and the supply pin lands where it should
- [ ] Lo he comparado con una foto del módulo real · I compared it with a photo of the real module
- [ ] He simulado las demás placas que lo usan · I simulated the other boards that use it

**Falta un módulo y no sé hacerlo · A module is missing and I can't make it:** <!-- cuál, con enlace, foto y medidas · which one, with link, photo and dimensions -->

## Comprobaciones · Checks

- [ ] `node tools/check-boards.mjs` → 0 errores · errors
- [ ] Simulado en local · Simulated locally: `await (await import('./tools/simulate.js')).run()` → 0 errores · errors

<!-- Pega la última línea de cada uno, y los avisos nuevos · Paste the last line of each one, and any new warnings -->

```text
check-boards:
simulate:
```

Revisado a ojo en el navegador · Checked by eye in the browser:

- [ ] Las piezas caen sobre sus huellas, en la cara y con la orientación correctas · Parts land on their footprints, on the right side and in the right orientation
- [ ] Nada flota, se hunde ni choca · Nothing floats, sinks or collides
- [ ] Todos los pasos de montaje, con las opciones principales · All assembly steps, with the main options
- [ ] El BOM coincide con lo que se monta · The BOM matches what is fitted
- [ ] La portada, la comparativa y el asistente · The home page, comparison and wizard
- [ ] No he podido simularlo · I couldn't simulate it <!-- di por qué · say why -->

**Configuraciones revisadas · Configurations reviewed:** <!-- enlaces o parámetros · links or parameters: ?board=…&ver=…&radio=… -->

**Capturas · Screenshots:** <!-- por arriba, por abajo, un paso y cada módulo nuevo · top, bottom, a step and each new module -->

## Uso de IA · AI use

- [ ] No · No
- [ ] Sí, y he revisado yo el resultado · Yes, and I reviewed the result myself <!-- qué agente · which agent -->

## Pendiente o sin comprobar · Pending or unchecked

<!-- Dudas, suposiciones y lo que haya que mirar con la placa real · Doubts, assumptions and anything to check on the real board -->
