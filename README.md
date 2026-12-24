# Mesh Configurator

[English](README.en.md) · **Español**

Configurador 3D para placas Meshtastic: eliges las opciones de la placa, te da el BOM y te guía en el montaje paso a paso.
Es una página estática (sin servidor) publicada en GitHub Pages, en español e inglés (botón ES/EN arriba a la derecha).

1. **Configurar**: versión de la placa y opciones (radio, reguladores, sensores…). Las combinaciones incompatibles se filtran solas.
2. **BOM**: generado para tu configuración, con exportación a CSV y copia como texto. Si pulsas una fila, se resalta la pieza en 3D.
3. **Montaje**: pasos filtrados según tu configuración. En cada paso la cámara va a la huella, la pieza baja animada y los pads se marcan. El progreso se guarda en el navegador y se avanza con las flechas ← →.

La configuración va en la URL (`?board=scout&ver=v13&radio=…`), así se puede compartir. Añade `&lang=es` o `&lang=en` para forzar el idioma.

## Placas

| Placa | Versiones | Origen |
|---|---|---|
| Albatastic Scout | v1.2.1 (sub-GHz + 2.4G), v1.3 2.4G | [sqtactical/Albatastic-Scout](https://github.com/sqtactical/Albatastic-Scout) |
| Albatastic Compact | V1.2, V1.3.1, V2.2.1 (a batería o con hat solar) | [sqtactical/Albatastic_Node](https://github.com/sqtactical/Albatastic_Node) |
| Albatastic Micro | V1.0, V1.1 | [sqtactical/PCB-Albatastic-micro](https://github.com/sqtactical/PCB-Albatastic-micro) |
| Scho Ka Mesh | V1.0 | [sqtactical/Scho-Ka-Mesh](https://github.com/sqtactical/Scho-Ka-Mesh) |
| FakeTec 2.4G | V2.1 | [sqtactical/FakeTec_2.4G](https://github.com/sqtactical/FakeTec_2.4G) |
| AlbaPipe | V2.2 | [miguelleonmanzano/Albapipe-Meshtastic-Node](https://github.com/miguelleonmanzano/Albapipe-Meshtastic-Node) |
| Albatastic PRO | V1.2, V1.2 Mini 10×10 | [EmilioAL-Git/PCB-Albatastic-PRO](https://github.com/EmilioAL-Git/PCB-Albatastic-PRO) |
| KeiMesh | V0.1 | [valzzu/meshtastic-pcbs](https://github.com/valzzu/meshtastic-pcbs/tree/main/KeiMesh) |

¿Quieres añadir tu placa? Mira [CONTRIBUTING.md](CONTRIBUTING.md): puedes proponerla con un issue o añadirla tú con un pull request partiendo de [la plantilla](boards/_template/board.js).

## Estructura

```
index.html, css/            interfaz
js/main.js                  entrada: portada (sin ?board=) o configurador
js/home.js                  portada: tarjetas de PCBs, comparativa y asistente para elegir
js/app.js                   escena Three.js (desde CDN), formulario, BOM y pasos (común a todas las placas)
js/i18n.js                  idiomas (español / inglés): tr('es', 'en') y textos fijos con data-en
js/models.js                catálogo de modelos 3D simplificados (Pro Micro, radios, MPPT, reguladores…)
boards/index.js             registro de placas, datos de la comparativa y del asistente
boards/common.js            radios, reguladores, divisores, enlaces y pasos compartidos (Pro Micro, radio)
boards/<placa>/board.js     datos de la placa: versiones, huellas, opciones, BOM y pasos
boards/<placa>/assets/      texturas de la PCB y pines (generados desde los Gerbers)
tools/build-assets.js       Gerbers (EasyEDA o KiCad) → texturas PNG + JSON de pines y contorno
tools/gerber-geo.js         lectura de pads, taladros y contorno de los Gerbers
tools/check-boards.mjs      comprueba todas las placas y configuraciones (también en la CI de cada PR)
tools/simulate.js           simula el montaje en el navegador y comprueba los modelos 3D y su orientación
AGENTS.md                   flujo de trabajo y prompt para agentes de IA
```

## Probarlo en local

Hace falta servirlo por HTTP (los módulos ES no cargan desde `file://`):

```powershell
python -m http.server 8000
```

y abrir http://localhost:8000.

## Licencia

[AGPL-3.0](LICENSE). Los diseños de cada placa pertenecen a sus autores y tienen su propia licencia (ver el enlace de cada placa).
