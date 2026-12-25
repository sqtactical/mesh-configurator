# Añadir tu placa

[English](CONTRIBUTING.en.md) · **Español**

¿Tienes una PCB Meshtastic y quieres que salga en el configurador? Hay dos caminos:

- **Sin programar:** abre un issue con la plantilla [Proponer una placa](https://github.com/sqtactical/mesh-configurator/issues/new?template=nueva-placa.yml). Pide el repositorio con los Gerbers, los módulos exactos, las incompatibilidades y el orden de montaje.
- **Tú mismo, con un pull request:** sigue esta guía. Sólo hace falta Node.js, Python y un editor de texto. Si usas un agente de IA, dale el [prompt de AGENTS.md](AGENTS.md#prompt-para-copiar): explica qué ficheros necesita y cómo comprobar el resultado.

Requisitos para cualquiera de los dos:

- Que la placa sea tuya o que su autor esté de acuerdo.
- Que los Gerbers estén publicados con una licencia que permita usarlos.

## 1. Prepara el entorno

1. Haz un fork de este repositorio y clónalo.
2. Instala las herramientas (Node.js 22 o superior):

   ```powershell
   cd tools
   npm install
   cd ..
   ```

3. Arranca la web en local y ábrela en `http://localhost:8000`:

   ```powershell
   python -m http.server 8000
   ```

## 2. Genera las texturas y los pines desde los Gerbers

Elige un `id` para tu placa: minúsculas y números, sin espacios (por ejemplo `miplaca`). Por cada versión de la PCB:

```powershell
node tools/build-assets.js <carpeta-con-los-gerbers> <id> <idVersion>
```

Por ejemplo, `node tools/build-assets.js ./gerbers/v1.0 miplaca v10` crea en `boards/miplaca/assets/`:

- `v10_top.png` y `v10_bottom.png`: las dos caras de la PCB.
- `v10_pins.json`: el contorno de la placa y la posición de los pines y pads.

De dónde salen los pines:

- **EasyEDA:** el ZIP de Gerbers trae `FlyingProbeTesting.json`. Con él, el JSON tiene los pines de cada componente por su referencia (`U1`, `R2`…) y su red. Es lo más cómodo.
- **KiCad:** no trae datos de componentes. Los pines se sacan de los taladros y pads que caen dentro del rectángulo de cada pieza. Si hace falta, puedes darlos a mano con `pins: [[x, y], …]`.

## 3. Escribe `boards/<id>/board.js`

Copia [`boards/_template/board.js`](boards/_template/board.js) a `boards/<id>/board.js` y rellena los `TODO`. Para inspirarte, mira las placas que ya hay:

| Placa | Para ver… |
|---|---|
| `boards/micro` | La más sencilla: una versión, Pro Micro por la cara de abajo y pines dados a mano (KiCad) |
| `boards/faketec24` | Una sola radio, un módulo opcional encima (OLED) y piezas giradas |
| `boards/schoka` | Muchas opciones: radios, reguladores, GPS, sensor y batería por abajo |
| `boards/compact` | Varias versiones, un hat apilado con separadores (encima o debajo) |
| `boards/scout` | La más completa, con fotos en los pasos |

Lo que es común a todas está en [`boards/common.js`](boards/common.js). Úsalo antes de reinventarlo:

- `RADIOS`, `REGULATORS`, `BANDS`, `DIVIDERS` y los enlaces de compra (`BUY`).
- `proMicroSteps()` (pines, separador, zócalo…), `radioStep()` y `dividerRows()`.

### Cómo colocar las piezas

Cada pieza es `{ kind, rect: [x0, y0, x1, y1], label, … }`, en mm y en el sistema de coordenadas de tus Gerbers.

- **`rect`:** la caja de la huella, centrada sobre sus pines. Para sacarla:
  - Busca la referencia en `<idVersion>_pins.json` (EasyEDA) y usa el mínimo y el máximo de sus pines, más medio pad.
  - O tómala del Pick & Place.
- **`kind`:** el modelo 3D. Están en [`js/models.js`](js/models.js), entre otros:
  - Electrónica: `promicro`, `radio`, `resistor`, `diode`, `cap`, `button`, `switch`, `sot`, `mlcc`, `bead`, `ecapRadial`, `dip`, `sma`, `smaEdge`, `terminal`, `xiao`, `relay`, `tact6`, `wheel`, `buzzer`, `qfn`, `axial`, `slideSide`, `jstSide`.
  - Módulos: `boost`, `mppt`, `bme`, `gps`, `oled`, `ina219`.
  - Montaje: `sjumper` (puente de soldadura), `maleHeaders`, `femaleHeaders`, `spacer`.
  - Alimentación: `lipo`, `holder`.
  - Si necesitas uno nuevo, sigue [Crear un módulo 3D nuevo](boards/README.md#crear-un-módulo-3d-nuevo).
- **`side: 'B'`:** la pieza va por la cara de abajo.
- **`rot`:** giro en grados (90, 180, −90).
- **`pinsFrom`:** usa los pines de otra pieza o de otra referencia del JSON.
- **`elev`** y **`flip`:** para piezas de una placa apilada encima o debajo (mira el hat de la Compact).

Ve comprobando en local cómo queda. Al pasar el ratón por una pieza sale su `label`. Con «Ocultar módulos» se ven las huellas debajo.

### Pasos de montaje

`buildSteps(cfg)` devuelve los pasos en orden, de lo más bajo a lo más alto. Cada paso lleva `title` y `text`, y opcionalmente:

| Campo | Qué hace |
|---|---|
| `targets` | Piezas que se colocan, con animación |
| `ghost` | Piezas que se ven transparentes como guía |
| `removes` | Piezas que desaparecen (por ejemplo, el separador de los pines) |
| `side` | `'T'` arriba, `'B'` abajo, `'S'` casi de lado (para ver alturas) |
| `warn` y `tips` | Avisos y consejos |
| `photo` | Clave de `PHOTOS` con una foto real del paso |

### Textos en español e inglés

La web está en español y en inglés (botón ES/EN arriba a la derecha). Cada texto que ve el usuario va con su traducción al lado:

```js
text: tr('Suelda R1 y R2.', 'Solder R1 and R2.'),
```

Si no te ves con el inglés, escribe sólo el español (`tr('Suelda R1 y R2.')`): se mostrará en español también en la versión inglesa y el checker avisará de que falta la traducción, sin que eso bloquee el PR. En `boards/common.js` tienes `T` (textos que se repiten: «Antes de empezar», «Divisor de batería»…) y `G` (grupos del BOM), ya traducidos.

## 4. Regístrala en `boards/index.js`

Copia el objeto de [`boards/_template/registro.js`](boards/_template/registro.js) al final de la lista `BOARDS` y rellénalo:

- **`author`:** quién ha diseñado la PCB, con su enlace. Sale en la portada y en la cabecera de la placa.
- **`thumb`:** la miniatura de la portada (normalmente `<idVersion>_top.png`).
- **`spec`:** sus datos en la tabla comparativa.
- **`fit`:** cómo puntúa en el asistente «Ayúdame a elegir» (uso, banda, extras y dificultad).
- **`preset`:** las opciones que se rellenan al llegar desde el asistente.

## 5. Comprueba y simula

```powershell
node tools/check-boards.mjs <id>
```

El comprobador recorre todas las configuraciones que se pueden elegir y avisa (en el idioma de tu sistema, o fuérzalo con `--lang=es`) de:

- Piezas que no existen y modelos 3D desconocidos.
- Texturas que faltan.
- Pasos que fallan o que usan piezas que no están.
- Datos de la portada incompletos.
- Textos sin traducción al inglés.

Los errores (✗) hay que arreglarlos; los avisos (!) revísalos. Se ejecuta también automáticamente en cada pull request.

Después simula el montaje: abre `http://localhost:8000/?board=<id>`, abre la consola del navegador (F12) y ejecuta:

```js
await (await import('./tools/simulate.js')).run()
```

Construye en 3D todas esas configuraciones y sus pasos, y avisa si algún modelo falla, si una pieza no se coloca en ningún paso o si los pads de un módulo caen donde no toca (módulo girado o en espejo). Tarda hasta un minuto.

El simulador no ve si algo queda feo, flota o no se parece a la pieza real: repasa tú todos los pasos con las opciones principales, por las dos caras.

## 6. Abre el pull request

Al abrirlo sale la plantilla. Borra lo que no aplique, pega el resultado del comprobador y del simulador, y añade capturas del 3D. Si algo no lo has podido comprobar, déjalo sin marcar y dilo: no impide enviarlo.

## Otras contribuciones

Correcciones de posiciones, pasos o BOM de una placa, modelos 3D nuevos, mejoras de la interfaz… Todo es bienvenido. Si es un error, abre un issue con la plantilla [Error](https://github.com/sqtactical/mesh-configurator/issues/new?template=error.yml) e incluye el enlace de la configuración.

Al contribuir aceptas que tu código se publique con la licencia del proyecto ([AGPL-3.0](LICENSE)). Los diseños de cada PCB siguen siendo de sus autores, con su propia licencia.
