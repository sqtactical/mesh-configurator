<!--
¡Gracias por contribuir! Borra la sección que no aplique. Guía: CONTRIBUTING.md
Thanks for contributing! Delete the section that does not apply. Guide: CONTRIBUTING.en.md
Puedes escribir en español o en inglés · You can write in Spanish or English
-->

## Tipo de cambio · Type of change

- [ ] Placa nueva · New board
- [ ] Nueva versión de una placa que ya está · New version of an existing board
- [ ] Corrección de una placa (posiciones, BOM, pasos…) · Board fix (positions, BOM, steps…)
- [ ] Cambio en el configurador (3D, interfaz, modelos…) · Configurator change (3D, interface, models…)

## Placa nueva o versión nueva · New board or new version

**Placa · Board:** <!-- nombre · name -->
**Repositorio de la PCB (Gerbers y licencia) · PCB repository (Gerbers and license):** <!-- URL -->
**Versiones incluidas · Included versions:** <!-- p. ej. · e.g. V1.0, V1.1 -->
**¿Está testeada? · Is it tested?** <!-- sí / en pruebas / sin testear · yes / being tested / untested -->

- [ ] La placa es mía o tengo permiso de su autor, y su licencia lo permite · The board is mine or I have its author's permission, and its license allows it
- [ ] `boards/<id>/board.js` creado a partir de · created from `boards/_template/board.js`
- [ ] Texturas y pines generados con · Textures and pins generated with `node tools/build-assets.js` (`boards/<id>/assets/`)
- [ ] Registrada en · Registered in `boards/index.js` (`thumb`, `spec`, `fit`, `preset`)
- [ ] `node tools/check-boards.mjs <id>` pasa sin errores · passes with no errors
- [ ] Textos con traducción al inglés en `tr('es', 'en')`, o lo indico aquí · Texts translated in `tr('es', 'en')`, or I say so here
- [ ] La he abierto en local (`python -m http.server`) y he revisado · I opened it locally and checked:
  - [ ] Las piezas caen sobre sus huellas, en la cara y con la orientación correctas · Parts land on their footprints, on the right side and in the right orientation
  - [ ] Todos los pasos de montaje, con las opciones principales · All assembly steps, with the main options
  - [ ] El BOM · The BOM
  - [ ] La portada, la comparativa y el asistente · The home page, comparison and wizard

**Capturas · Screenshots:** <!-- una del 3D y otra de algún paso · one of the 3D view and one of a step -->

## Otros cambios · Other changes

**Qué cambia y por qué · What changes and why:**

- [ ] `node tools/check-boards.mjs` pasa sin errores · passes with no errors
- [ ] Probado en local con varias placas · Tested locally with several boards
