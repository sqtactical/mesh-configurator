# Mesh Configurator

Configurador 3D para placas Meshtastic: eliges las opciones de la placa, te da el BOM y te guía en el montaje paso a paso.
Es una página estática (sin servidor) publicada en GitHub Pages.

1. **Configurar**: versión de la placa y opciones (radio, reguladores, sensores…). Las combinaciones incompatibles se filtran solas.
2. **BOM**: generado para tu configuración, con exportación a CSV y copia como texto. Si pulsas una fila, se resalta la pieza en 3D.
3. **Montaje**: pasos filtrados según tu configuración. En cada paso la cámara va a la huella, la pieza baja animada y los pads se marcan. El progreso se guarda en el navegador y se avanza con las flechas ← →.

La configuración va en la URL (`?board=scout&ver=v13&radio=…`), así se puede compartir.

## Placas

| Placa | Versiones | Origen |
|---|---|---|
| Albatastic Scout | v1.2.1 (sub-GHz + 2.4G), v1.3 2.4G | [sqtactical/Albatastic-Scout](https://github.com/sqtactical/Albatastic-Scout) |

Para añadir otra placa, mira [boards/README.md](boards/README.md).

## Estructura

```
index.html, css/            interfaz
js/app.js                   escena Three.js (desde CDN), formulario, BOM y pasos (común a todas las placas)
js/models.js                catálogo de modelos 3D simplificados (Pro Micro, radios, MPPT, reguladores…)
boards/index.js             registro de placas
boards/<placa>/board.js     datos de la placa: versiones, huellas, opciones, BOM y pasos
boards/<placa>/assets/      texturas de la PCB y pines (generados desde los Gerbers)
tools/build-assets.js       Gerbers → texturas PNG + JSON de pines
```

## Probarlo en local

Hace falta servirlo por HTTP (los módulos ES no cargan desde `file://`):

```powershell
python -m http.server 8000
```

y abrir http://localhost:8000.

## Licencia

[AGPL-3.0](LICENSE). Los diseños de cada placa pertenecen a sus autores y tienen su propia licencia (ver el enlace de cada placa).
