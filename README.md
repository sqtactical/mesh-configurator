<div align="center">

**🇪🇸 Español** · [🇬🇧 English](README.en.md)

# 🧩 Mesh Configurator

**Configura tu placa Meshtastic, saca la lista de la compra y móntala paso a paso en 3D.**<br>
Funciona en el navegador, en español e inglés, sin instalar nada.

![Placas](https://img.shields.io/badge/placas-11-2ea043)
![CI](https://github.com/sqtactical/mesh-configurator/actions/workflows/check-boards.yml/badge.svg?branch=main)
![Licencia](https://img.shields.io/badge/c%C3%B3digo-AGPL--3.0-1f6feb)

### [🚀 Abrir el configurador](https://sqtactical.github.io/mesh-configurator/)

<a href="https://sqtactical.github.io/mesh-configurator/?board=scout"><img src="docs/cfg-es.png" alt="El configurador con la Albatastic Scout: opciones a la izquierda y la placa montada en 3D a la derecha" width="100%"></a>

[Qué hace](#-qué-hace) · [Placas](#-placas) · [Añade la tuya](#-añade-tu-placa) · [Desarrollo](#-desarrollo) · [Licencia](#-licencia)

</div>

## ✨ Qué hace

1. **Configurar.** Eliges versión, radio, regulador, sensores y extras. Las combinaciones que no se pueden montar se descartan solas.
2. **BOM.** Te da la lista de piezas de tu configuración, con enlaces de compra. Puedes copiarla o exportarla a CSV, y al pulsar una fila se resalta la pieza en 3D.
3. **Montaje.** Te guía pieza a pieza: la cámara va a su sitio y se marcan los pads. Guarda tu progreso y avanzas con las flechas ← →.

<img src="docs/montaje-es.png" alt="Un paso del montaje guiado: la radio E22P cae sobre sus pads, con un aviso sobre la antena" width="100%">

**¿No sabes qué placa elegir?** Tienes una [comparativa](https://sqtactical.github.io/mesh-configurator/#comparar) y un [asistente](https://sqtactical.github.io/mesh-configurator/#asistente) que te recomienda una en cuatro preguntas.

**¿Quieres compartir tu configuración?** Copia la dirección del navegador: lleva todas tus opciones. Con `&lang=es` o `&lang=en` fijas el idioma.

> [!NOTE]
> Los modelos 3D están simplificados. Antes de soldar, comprueba cada módulo con la serigrafía de tu placa y con la documentación de su autor.

## 📋 Placas

| Placa | Para qué | Versiones | Autor y repositorio |
|---|---|---|---|
| **[Albatastic Scout](https://sqtactical.github.io/mesh-configurator/?board=scout)** | Nodo solar con radios intercambiables | v1.2.1 (sub-GHz y 2,4 GHz), 2.4G v1.3 | [sqtactical](https://github.com/sqtactical/Albatastic-Scout) |
| **[Albatastic Compact](https://sqtactical.github.io/mesh-configurator/?board=compact)** | Nodo versátil, a batería o con hat solar | V1.2, V1.3.1, V2.2.1 | [sqtactical](https://github.com/sqtactical/Albatastic_Node) |
| **[Albatastic Micro](https://sqtactical.github.io/mesh-configurator/?board=micro)** | Nodo de bolsillo de 1 W | V1.0, V1.1 | [sqtactical](https://github.com/sqtactical/PCB-Albatastic-micro) |
| **[Scho Ka Mesh](https://sqtactical.github.io/mesh-configurator/?board=schoka)** | Dentro de una lata de Scho-Ka-Kola | V1.0 | [sqtactical](https://github.com/sqtactical/Scho-Ka-Mesh) |
| **[FakeTec 2.4G](https://sqtactical.github.io/mesh-configurator/?board=faketec24)** | Nodo de 2,4 GHz tamaño Heltec V3 | V2.1 | [sqtactical](https://github.com/sqtactical/FakeTec_2.4G) |
| **[FakeTec 5.8G](https://sqtactical.github.io/mesh-configurator/?board=faketec58)** | Experimental: FSK a 5,8 GHz, aún sin firmware | V1.0 | [sqtactical](https://github.com/sqtactical/FakeTec_5.8G) |
| **[AlbaPipe](https://sqtactical.github.io/mesh-configurator/?board=albapipe)** | Nodo solar en un tubo de PVC | V2.2 | [miguelleonmanzano](https://github.com/miguelleonmanzano/Albapipe-Meshtastic-Node) |
| **[Albatastic PRO](https://sqtactical.github.io/mesh-configurator/?board=albatasticpro)** | Estación solar muy configurable | V1.2, V1.2 Mini 10×10 | [EmilioAL-Git](https://github.com/EmilioAL-Git/PCB-Albatastic-PRO) |
| **[KeiMesh](https://sqtactical.github.io/mesh-configurator/?board=keimesh)** | Mensajería de bolsillo con teclado T9 | V0.1 | [valzzu](https://github.com/valzzu/meshtastic-pcbs/tree/main/KeiMesh) |
| **[FakeTec V3](https://sqtactical.github.io/mesh-configurator/?board=faketec)** | La FakeTec original, tamaño Heltec V3 | V3 | [gargomoma](https://github.com/gargomoma/fakeTec_pcb) |
| **[xiaoWa](https://sqtactical.github.io/mesh-configurator/?board=xiaowa)** | Nodo de 1 W estrecho, para tubo o escondido | 2025-11-04 | [gargomoma](https://github.com/gargomoma/xiaoWa_pcb) |

El estado de cada versión, testeada o no, sale en su ficha del configurador. ¿Buscas más placas de 2,4 GHz? Mira [este recopilatorio](https://github.com/sqtactical/2.4GHz_PCBs).

## ➕ Añade tu placa

- **Proponerla:** [abre una issue](https://github.com/sqtactical/mesh-configurator/issues/new/choose) con el formulario de placa nueva. Cuantos más datos y fotos, antes se podrá añadir.
- **Añadirla tú:** sigue [CONTRIBUTING.md](CONTRIBUTING.md) y parte de [la plantilla](boards/_template/board.js).
- **Con un agente de IA:** [AGENTS.md](AGENTS.md) tiene el flujo de trabajo y un prompt para copiar.

¿Has visto un fallo en una placa? [Avísanos](https://github.com/sqtactical/mesh-configurator/issues/new/choose): un pin mal puesto puede quemar un nodo real.

## 💻 Desarrollo

Es una página estática, con módulos ES y Three.js desde CDN, y no hay que compilar nada. Sírvela por HTTP y abre http://localhost:8000:

```powershell
python -m http.server 8000
```

Antes de proponer un cambio, pasa el comprobador, que también se ejecuta en cada pull request:

```powershell
node tools/check-boards.mjs
```

El simulador, `tools/simulate.js`, monta las placas en el navegador y revisa los modelos 3D y su orientación. En [AGENTS.md](AGENTS.md) se explica cómo usarlo.

<details>
<summary><b>Estructura del proyecto</b></summary>
<br>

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

</details>

## 📜 Licencia

El código está bajo [AGPL-3.0](LICENSE). El diseño de cada placa es de su autor y tiene sus propias condiciones: míralas en su repositorio.

---

<sub>Proyecto no oficial, sin relación con Meshtastic ni con los fabricantes de los módulos. Se ofrece sin ninguna garantía. Cumplir la normativa de radio de tu país es responsabilidad tuya.</sub>
