# Albatastic Scout · notas

Placa: [sqtactical/Albatastic-Scout](https://github.com/sqtactical/Albatastic-Scout).

```powershell
node tools/build-assets.js <carpeta-con-gerbers-v1.2.1> scout v121
node tools/build-assets.js <carpeta-con-gerbers-v1.3> scout v13
```

## Supuestos y comprobaciones

- **LR1121/LR2021 (v1.3)**: según el netlist, su VCC va al raíl de 5 V.
- Los módulos 3D son modelos simplificados hechos a mano; posiciones y alturas
  contrastadas con el Pick & Place y BOM de EasyEDA (v1.2.1 y v1.3) y el export 3D de la v1.2.1.
  El E28 (U9) mide 20 × 16 mm con los pines hacia un extremo, medido sobre la serigrafía.
- U10 = Mini Buck-Boost (pequeño, pines pasantes); U21 = TPS63020/TPS63802 (grande, SMD),
  que se monta **boca abajo** por un fallo en la huella.
- En la v1.3, U6 es un **LoRa1121F33-2G4** según el BOM (serigrafía: "LR1121/LR2021"). El
  **LoRa2021F33-2G4** comparte pinout (solo cambian los pads de disipación), así que es compatible.
- Pines del Pro Micro: lado largo dentro de la PCB y a ras por abajo (la cara inferior tiene que quedar plana
  por los portapilas); se sueldan por arriba.

Confirmado con el BOM de EasyEDA (v1.2.1): U1 = CN3795, U3 = SD30CRMA, U8 = MT3608,
C1 = tántalo CA45B 100 µF 6,3 V caja B (LCSC C688948), SW2 = SS12D10G5.
