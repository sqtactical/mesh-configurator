# Guía para agentes de IA

[English](AGENTS.en.md) · **Español**

Flujo de trabajo para añadir o corregir placas y módulos con un agente (Claude Code, Codex, Cursor, Copilot…). Si eres una persona, empieza por [CONTRIBUTING.md](CONTRIBUTING.md); al final de esta página tienes un [prompt para copiar](#prompt-para-copiar).

## Qué es el proyecto

Web estática (módulos ES y Three.js desde CDN, sin compilación) que genera el BOM y el montaje guiado en 3D de PCBs Meshtastic. La gente suelda siguiendo lo que sale aquí: **un pin mal puesto o un módulo girado puede quemar una placa real**.

## Reglas

1. **No inventes datos.** Medidas, pines, redes, enlaces de compra, autor, licencia y estado («testeada») salen de los Gerbers, el esquema, la hoja de datos o el README de la placa. Si falta algo, pregúntaselo a la persona y déjalo escrito en el PR.
2. **Reutiliza antes de crear.** Mira primero `boards/common.js` y `js/models.js`. El mismo módulo usa el mismo modelo en todas las placas.
3. **Cambia sólo lo necesario.** No toques otras placas ni reformatees ficheros. Si cambias algo común, comprueba todas las placas que lo usan.
4. **Textos en los dos idiomas:** `tr('español', 'English')`.
5. **No marques en el PR nada que no hayas hecho.** Si no puedes abrir un navegador, dilo y deja la simulación sin marcar para que la haga la persona.
6. No hagas push ni abras el PR sin permiso de la persona.

## Qué ficheros necesitas

| Tarea | Lee | Modifica |
|---|---|---|
| Placa nueva | `CONTRIBUTING.md`, `boards/README.md`, `boards/_template/`, `boards/common.js` y la placa más parecida | `boards/<id>/board.js`, `boards/<id>/assets/` (generado), `boards/index.js`, tabla de placas de `README.md` y `README.en.md` |
| Versión nueva de una placa | su `board.js` y su `assets/<ver>_pins.json` | `VERSIONS` en su `board.js`, `assets/`, su ficha en `boards/index.js` |
| Corregir posiciones, BOM o pasos | su `board.js`, su `_pins.json` (y `NOTES.md` si existe) | su `board.js` |
| Radio, regulador o módulo nuevo | [Crear un módulo 3D nuevo](boards/README.md#crear-un-módulo-3d-nuevo) | `js/models.js`, `boards/common.js` si lo usan varias placas, y el `board.js` que lo monta |
| Interfaz | `js/app.js` (configurador), `js/home.js` (portada), `css/style.css` | esos mismos |

No edites a mano los ficheros de `assets/`: se generan con `tools/build-assets.js`.

## Flujo de trabajo

### 1. Reúne los datos

Antes de escribir código necesitas:

- Gerbers de cada versión, repositorio y licencia, y permiso del autor.
- Opciones de montaje y sus incompatibilidades (qué comparte pines o espacio con qué).
- Orden de montaje, qué va por la cara de abajo y avisos importantes.
- BOM con modelos exactos: no basta «un GPS» o «un MPPT», hay que saber cuál.
- Foto o plano de cada módulo que no esté ya en `js/models.js`.

### 2. Prepara el entorno

```powershell
cd tools; npm install; cd ..
node tools/build-assets.js <carpeta-gerbers> <id> <idVersion>
```

### 3. Escribe la placa

Copia `boards/_template/board.js`, sustituye todos los `TODO` y regístrala en `boards/index.js` a partir de `boards/_template/registro.js`. Saca cada `rect` de los pines de `<idVersion>_pins.json`, no a ojo sobre la imagen.

### 4. ¿Falta algún módulo?

Si el módulo no existe, no lo sustituyas por uno parecido ni lo dejes genérico: sigue [Crear un módulo 3D nuevo](boards/README.md#crear-un-módulo-3d-nuevo).

### 5. Comprobación estática

```powershell
node tools/check-boards.mjs <id>
node tools/check-boards.mjs
```

Tiene que dar **0 errores**. Compara los avisos con los de `main`: no añadas nuevos sin explicarlos.

### 6. Simulación en el navegador

```powershell
python -m http.server 8000
```

Abre `http://localhost:8000/?board=<id>` y ejecuta en la consola:

```js
await (await import('./tools/simulate.js')).run()
```

Recorre las mismas configuraciones que el comprobador, construye en 3D la placa terminada y los pasos distintos de cada versión, y avisa de:

- Modelos o pasos que fallan, y errores en la consola.
- Piezas de `partsUsed` que ningún paso coloca, y al revés.
- Módulos cuyos pads no caen sobre los de la placa, o caen sobre **otra red** (módulo girado o en espejo).

Tarda hasta un minuto. Con `run({ all: false })` sólo prueba la configuración abierta. Si has tocado `js/models.js` o `boards/common.js`, ejecútalo en todas las placas que usen lo que has cambiado.

«Orientación sin comprobar» quiere decir que faltan las redes en la placa (KiCad) o en el modelo: compruébala a mano, localizando el pin de alimentación del módulo en el esquema y en el 3D.

### 7. Revisión visual

El simulador no sabe si algo se parece a la pieza real. Haz capturas y míralas:

- Vista general por arriba y por abajo («Girar placa»).
- Todos los pasos de montaje de la configuración principal, y los que cambian con cada opción.
- «Ocultar módulos»: las huellas tienen que coincidir con las piezas.
- Cada módulo nuevo de cerca, al lado de su foto.
- Nada flota, se hunde en la PCB ni choca con otra pieza.
- El BOM coincide con las piezas que se ven.
- La portada, la comparativa, el asistente y la versión en inglés (`&lang=en`).

### 8. Pull request

Rellena la [plantilla](.github/pull_request_template.md): pega la última línea del comprobador y del simulador, añade capturas y enumera lo que no has podido comprobar y las suposiciones que has hecho.

## Errores frecuentes

- **Eje Y invertido.** En `_pins.json` la Y crece hacia arriba; en los modelos, `z = −y`. Si lo olvidas, el módulo sale en espejo.
- **Módulo girado 180°.** Con dos filas de pads iguales encaja igual de bien del revés. Pon las redes (`'GND'`, `'5V'`…) en los pads del modelo para que se oriente solo.
- **Pro Micro flotando.** Si va soldado sin pines, no uses `U5_PINS` ni `U5_SPACER`; si lleva zócalo, revisa la altura con y sin él.
- **Piezas que faltan** en el BOM o en `partsUsed` al activar una opción (MOSFET, resistencias, condensadores).
- **Opciones que chocan** (comparten pines o espacio). Se resuelven en `normalize()` y se explican en `hint`; no se deja elegir algo que no se puede montar.
- **Modelo genérico sin querer.** Un `variant` mal escrito, o una radio cuyo nombre no casa con `RADIO_MODULES`, no da error: sale una pieza genérica.
- **Caché del navegador.** `http.server` puede servir módulos antiguos: recarga con Ctrl+F5 o desactiva la caché en las herramientas de desarrollo.

## Prompt para copiar

Pégalo en tu agente, abierto en tu copia del repositorio, y rellena los corchetes:

```text
Quiero [añadir mi placa / añadir la versión X / corregir…] en este repositorio (mesh-configurator).

Datos:
- Placa y autor: [nombre, autor y enlace]
- Repositorio, Gerbers y licencia: [URL o carpeta local]
- Versiones y estado: [p. ej. V1.0 testeada, V1.1 sin testear]
- Radios, reguladores, GPS, sensores, pantalla y alimentación: [modelos exactos y enlaces]
- Incompatibilidades: [qué no se puede montar a la vez]
- Orden de montaje y avisos: [pasos; qué va por abajo]
- Fotos: [placa montada y módulos]

Lee AGENTS.md entero y sigue su flujo de trabajo en orden:
1. Dime qué ficheros vas a tocar, qué módulos ya existen en js/models.js y cuáles hay que crear.
2. Pregúntame lo que falte. No inventes medidas, pines, enlaces ni el estado de la placa.
3. Haz los cambios reutilizando boards/common.js y los modelos que ya hay.
4. Ejecuta tools/check-boards.mjs y arregla todos los errores.
5. Sirve la web en local, ejecuta tools/simulate.js en el navegador y arregla todos los errores.
6. Haz la revisión visual con capturas. Comprueba la orientación de cada módulo por su pin de alimentación.
7. Dame rellena la plantilla .github/pull_request_template.md, con la salida real de las comprobaciones.
   Deja sin marcar lo que no hayas hecho y di qué falta por revisar.
No hagas push ni abras el PR hasta que te lo confirme.
```
