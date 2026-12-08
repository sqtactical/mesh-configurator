<!-- ¡Gracias por contribuir! Borra la sección que no aplique. Guía: CONTRIBUTING.md -->

## Tipo de cambio

- [ ] Placa nueva
- [ ] Nueva versión de una placa que ya está
- [ ] Corrección de una placa (posiciones, BOM, pasos…)
- [ ] Cambio en el configurador (3D, interfaz, modelos…)

## Placa nueva o versión nueva

**Placa:** <!-- nombre -->
**Repositorio de la PCB (Gerbers y licencia):** <!-- URL -->
**Versiones incluidas:** <!-- p. ej. V1.0, V1.1 -->
**¿Está testeada?** <!-- sí / en pruebas / sin testear -->

- [ ] La placa es mía o tengo permiso de su autor para añadirla, y su licencia lo permite
- [ ] `boards/<id>/board.js` creado a partir de `boards/_template/board.js`
- [ ] Texturas y pines generados con `node tools/build-assets.js` (están en `boards/<id>/assets/`)
- [ ] Registrada en `boards/index.js` con `thumb`, `spec`, `fit` y `preset`
- [ ] `node tools/check-boards.mjs <id>` pasa sin errores
- [ ] La he abierto en local (`python -m http.server`) y he revisado:
  - [ ] Las piezas caen sobre sus huellas, en la cara y con la orientación correctas
  - [ ] Todos los pasos de montaje, con las opciones principales
  - [ ] El BOM
  - [ ] Que sale bien en la portada, en la comparativa y en el asistente

**Capturas:** <!-- arrastra aquí una captura del 3D y otra de algún paso -->

## Otros cambios

**Qué cambia y por qué:**

- [ ] `node tools/check-boards.mjs` pasa sin errores
- [ ] Probado en local con varias placas
