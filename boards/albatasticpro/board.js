// Placa: Albatastic PRO (https://github.com/EmilioAL-Git/PCB-Albatastic-PRO)
// PCB modular "Choose your fighter" para caja Famatel 3072: XIAO o Pro Micro nRF52840, E22/E22P, HT-RA62, RA-01 o E80,
// cuatro cargadores solares, 2 × 18650 con BMS y fusibles, y watchdog ATtiny13A con relé.
// Coordenadas en mm del Gerber de EasyEDA (v1.2 rev B pública), tomadas de sus taladros y pads.
import { tr, RADIOS, BUY, SAFETY, G, T, AE, proMicroSteps, radioStep } from '../common.js';

export const META = {
  id: 'albatasticpro',
  name: 'Albatastic PRO',
  source: { label: 'EmilioAL-Git/PCB-Albatastic-PRO', url: 'https://github.com/EmilioAL-Git/PCB-Albatastic-PRO' },
};
export const BOOL_KEYS = ['wd', 'socket', 'gps', 'ina', 'oled', 'serial', 'cells'];
export const PHOTOS = {};

const PM = [8.44, 22.09, 26.44, 55.69];
const XIAO = [30.34, 34.39, 47.81, 55.39];
const PARTS = {
  // ---- microcontrolador ----
  U5_PINS: { kind: 'maleHeaders', rect: PM, pinsFrom: 'U5', label: T.maleHeaders },
  U5_SPACER: { kind: 'spacer', rot: -90, rect: PM, pinsFrom: 'U5', label: T.spacer },
  U5_SOCKET: { kind: 'femaleHeaders', rot: -90, rect: PM, pinsFrom: 'U5', label: T.socket },
  U5: { kind: 'promicro', rect: PM, rot: -90, pins: [[9.91, 54.1], [9.91, 51.56], [9.91, 49.02], [9.91, 46.48], [9.91, 43.94], [9.91, 41.4], [9.91, 38.86], [9.91, 36.32], [9.91, 33.78], [9.91, 31.24], [9.91, 28.7], [9.91, 26.16], [9.91, 23.62], [25.14, 54.1], [25.15, 51.56], [25.15, 49.02], [25.15, 46.48], [25.15, 43.94], [25.15, 41.4], [25.15, 38.86], [25.15, 36.32], [25.15, 33.78], [25.15, 31.24], [25.15, 28.7], [25.15, 26.16], [25.15, 23.62]], label: 'nRF52840 Pro Micro' },
  XIAO: { kind: 'xiao', rect: XIAO, smdPins: true, pins: [[31.5, 52.32], [31.5, 49.78], [31.5, 47.24], [31.5, 44.7], [31.5, 42.16], [31.49, 39.62], [31.49, 37.08], [46.74, 52.32], [46.73, 49.78], [46.73, 47.24], [46.73, 44.7], [46.73, 42.16], [46.73, 39.62], [46.73, 37.08]], label: 'XIAO nRF52840' },
  // ---- radios ----
  E22: { kind: 'radio', rect: [-37.16, 29.67, 1.31, 53.67], h: 3.9, pcb: 0x1d5e3c, shield: [0.18, 0.08, 0.96, 0.92], smdPins: true, pins: [[-31.74, 53.66], [-29.2, 53.66], [-26.66, 53.66], [-19.06, 53.66], [-16.52, 53.66], [-13.98, 53.66], [-11.44, 53.66], [-8.9, 53.66], [-6.36, 53.66], [-3.82, 53.66], [-1.28, 53.66], [-31.74, 29.66], [-29.2, 29.66], [-26.66, 29.66], [-19.06, 29.66], [-16.52, 29.66], [-13.98, 29.66], [-11.44, 29.66], [-8.9, 29.66], [-6.36, 29.66], [-3.82, 29.66], [-1.28, 29.66]], label: 'E22 / E22P' },
  RA62: { kind: 'radio', rect: [-18.34, 33.87, -0.49, 49.84], h: 2.6, pcb: 0x1d1f22, shield: [0.08, 0.06, 0.92, 0.8], smdPins: true, pins: [[-17.4, 48.92], [-17.4, 46.86], [-17.4, 44.86, '3V3'], [-17.4, 42.86], [-17.4, 40.86], [-17.4, 38.86], [-17.4, 36.86], [-17.4, 34.86], [-1.4, 48.86], [-1.4, 46.86], [-1.4, 44.86], [-1.4, 42.86], [-1.4, 40.86], [-1.4, 38.86], [-1.4, 36.86], [-1.4, 34.86]], label: 'HT-RA62 / RA-01' },
  E80: { kind: 'radio', rect: [-37.84, 29.22, -21.71, 55.09], h: 2.8, pcb: 0x1d5e3c, shield: [0.08, 0.14, 0.92, 0.86], smdPins: true, pins: [[-37.76, 53.79], [-37.76, 52.52], [-37.76, 51.25], [-37.76, 40.03], [-37.76, 38.76], [-37.76, 37.49], [-37.76, 36.22], [-37.76, 34.95], [-37.76, 33.68], [-37.76, 32.41], [-37.76, 31.14], [-21.76, 53.79], [-21.76, 52.52], [-21.76, 51.25], [-21.76, 40.03], [-21.76, 38.76], [-21.76, 37.49], [-21.76, 36.22], [-21.76, 34.95], [-21.76, 33.68], [-21.76, 32.41], [-21.76, 31.14]], label: 'E80 (LR1121)' },
  // ---- selectores (puentes de estaño) ----
  SELE22: { kind: 'sjumper', side: 'B', rect: [-14.06, 19.99, -8.21, 21.94], smdPins: true, pins: [[-13.08, 20.96], [-11.18, 20.96], [-9.28, 20.96]], label: tr('Selector E22 / E22P', 'E22 / E22P selector') },
  SWX1: { kind: 'sjumper', side: 'B', rect: [37.91, 17.22, 41.14, 18.34], smdPins: true, pins: [[38.63, 17.81], [39.64, 17.81], [40.66, 17.81]], label: tr('XIAO SWITCH · I2C / GPS', 'XIAO SWITCH · I2C / GPS') },
  SWX2: { kind: 'sjumper', side: 'B', rect: [37.91, 15.49, 41.14, 16.54], smdPins: true, pins: [[38.63, 16.03], [39.64, 16.03], [40.66, 16.03]], label: tr('XIAO SWITCH · I2C / GPS', 'XIAO SWITCH · I2C / GPS') },
  BYPASS: { kind: 'sjumper', rect: [-31.76, 1.39, -28.91, 2.67], smdPins: true, pins: [[-30.93, 2.03], [-29.8, 2.03]], label: tr('BYPASS (sin watchdog)', 'BYPASS (no watchdog)') },
  INA_BR: { kind: 'jumper', rect: [-3.86, 4.69, 0.34, 5.74], label: tr('Puente Vin− / Vin+ (sin INA219)', 'Vin− / Vin+ link (no INA219)') },
  // ---- resto de componentes ----
  R1: { kind: 'resistor', text: '105', rect: [18.34, 17.22, 23.44, 18.87], smdPins: true, pins: [[19.46, 18.03], [22.45, 18.03]], label: 'R1 · 1 MΩ' },
  R2: { kind: 'resistor', text: '105', rect: [18.34, 14.44, 23.44, 16.09], smdPins: true, pins: [[19.46, 15.24], [22.45, 15.24]], label: 'R2 · 1 MΩ' },
  C100N: { kind: 'bead', rect: [9.64, 14.59, 12.94, 18.72], pins: [[11.3, 17.91], [11.3, 15.37]], label: tr('Condensador 100 nF', '100 nF capacitor') },
  CTANT: { kind: 'cap', rect: [-5.59, 23.74, 0.64, 26.59], smdPins: true, pins: [[-3.94, 25.15], [-0.93, 25.15]], plus: -1, label: tr('Tántalo 100 µF', '100 µF tantalum') },
  COUT: { kind: 'ecapRadial', dia: 10, h: 16, rect: [-26.06, 14.97, -16.09, 24.94], pins: [[-21.08, 17.4], [-21.08, 22.48]], label: tr('OUT · 1000 µF', 'OUT · 1000 µF') },
  CIN: { kind: 'ecapRadial', dia: 10, h: 16, rect: [-15.19, 9.19, -5.14, 19.24], pins: [[-12.7, 14.22], [-7.62, 14.22]], label: tr('IN · 1000 µF', 'IN · 1000 µF') },
  RESET: { kind: 'button', rot: 90, rect: [3.26, 31.99, 6.26, 35.97], smdPins: true, pins: [[4.83, 36.24], [4.83, 31.84]], label: 'RESET' },
  BTN: { kind: 'button', rot: 90, rect: [3.26, 24.79, 6.26, 28.77], smdPins: true, pins: [[4.83, 29], [4.83, 24.6]], label: 'BTN' },
  SW: { kind: 'switch', rot: 90, rect: [-53.06, -34.46, -46.31, -21.86], pins: [[-49.66, -25.65], [-49.66, -28.19], [-49.66, -30.73]], label: tr('Interruptor ON/OFF', 'ON/OFF switch') },
  SERIAL: { kind: 'maleHeaders', rect: [3.56, 47.44, 6.04, 54.72], pins: [[4.83, 53.59], [4.83, 51.05], [4.83, 48.51]], label: 'SERIAL (GND, TX, RX)' },
  OLED: { kind: 'oled', h: 11, rot: 90, rect: [25.24, 4.09, 52.24, 31.77], pins: [[34.99, 30.35], [37.49, 30.35], [39.99, 30.35], [42.49, 30.35]], label: tr('OLED SSD1306 0,96"', 'SSD1306 0.96" OLED') },
  // ---- boost ----
  B_HW085: { kind: 'boost', variant: 'hw085', rot: 90, rect: [-50.81, 9.27, -28.84, 20.37], pins: [[-49.13, 14.51], [-49.13, 11.01], [-31.13, 11.01], [-31.13, 18.51]], label: 'Boost HW-085' },
  B_3A: { kind: 'boost', variant: 'boost3a', rot: 90, rect: [-52.46, 4.99, -27.94, 21.72], smdPins: true, pins: [[-49.15, 18.54, 'BAT'], [-49.15, 8], [-31.13, 18.51], [-31.11, 8]], label: tr('Boost 5 V (opción 2)', '5 V boost (option 2)') },
  B_TPS: { kind: 'boost', variant: 'tps', title: 'TPS63020', lift: 1.5, rect: [-50.96, 0.94, -33.41, 27.49], pins: [[-49.41, 25.98], [-46.87, 25.97], [-37.45, 25.97], [-34.91, 25.97], [-49.41, 2.47], [-46.87, 2.47], [-37.45, 2.47], [-34.91, 2.47]], label: 'Boost TPS63020 / XL63020' },
  // ---- cargadores solares ----
  CH_3791: { kind: 'mppt', variant: 'cn3791', title: 'CN3791', lift: 2.5, rect: [30.19, -17.81, 50.14, 26.97], pins: [[48.4, 4.19], [48.4, 1.65], [48.4, -0.89], [48.4, -3.43]], label: 'CN3791 MPPT' },
  CH_3065: { kind: 'mppt', variant: 'cn3065', title: 'CN3065', lift: 2.5, rect: [31.54, -0.78, 47.29, 12.34], pins: [[32.51, 10.92], [32.51, 8.38], [32.51, 3.3], [32.51, 0.76]], label: 'CN3065' },
  CH_SD05: { kind: 'mppt', variant: 'sd05', title: 'SD05CRMA', lift: 1.6, rect: [36.49, -10.53, 46.54, 8.22], pins: [[37.72, -9.4], [40.26, -9.4], [42.8, -9.4], [45.34, -9.4]], label: 'SD05CRMA' },
  CH_SD30: { kind: 'mppt', variant: 'sd30', title: 'SD30CRMA', lift: 1.6, rect: [30.64, -17.81, 48.79, 26.97], smdPins: true, pins: [[36.64, 24.83], [42.61, 24.83], [36.77, -15.68], [42.61, -15.68]], label: 'SD30CRMA' },
  // ---- sensores ----
  INA: { kind: 'ina219', rect: [-14.44, -14.28, 10.91, 7.92], pins: [[-7.75, -11.57], [-5.21, -11.57], [-2.67, -11.57], [-0.13, -11.57], [2.41, -11.57], [4.95, -11.57]], label: 'INA219' },
  BME: { kind: 'bme', rect: [12.34, -11.06, 24.04, 4.09], pins: [[13.46, 2.92], [13.46, 0.38], [13.46, -2.16], [13.46, -4.7], [13.46, -7.24], [13.46, -9.78]], label: 'BME280 / BME680' },
  AHT: { kind: 'bme', rect: [26.29, -8.36, 36.04, 1.47], pins: [[27.69, 0.38], [27.69, -2.16], [27.69, -4.7], [27.69, -7.24]], label: 'AHT20 + BMP280', turn: true, title: 'AHT20+BMP280', pinText: 'VDD  SDA  GND  SCL' },
  // ---- GPS ----
  QGPS: { kind: 'sot23', rect: [-47.21, 42.94, -43.76, 46.09], smdPins: true, pins: [[-46.47, 45.53], [-46.47, 43.63], [-44.47, 44.58]], label: tr('MOSFET del GPS (SI2312)', 'GPS MOSFET (SI2312)') },
  RGPS: { kind: 'resistor', text: '103', rot: 90, rect: [-50.96, 42.49, -49.16, 46.84], smdPins: true, pins: [[-50.04, 46.18], [-50.04, 43.23]], label: tr('10 kΩ del GPS', 'GPS 10 kΩ') },
  GPSHDR: { kind: 'maleHeaders', rect: [-52.91, 35.29, -40.46, 37.84], pins: [[-51.82, 36.58], [-49.28, 36.58], [-46.74, 36.58], [-44.2, 36.58], [-41.66, 36.58]], label: tr('Conector GPS', 'GPS header') },
  GPS: { kind: 'gps', noHdr: true, rect: [-53.74, 35.60, -39.74, 53.60], pinsFrom: 'GPSHDR', label: tr('Módulo GPS ATGM336H', 'ATGM336H GPS module') },
  // ---- watchdog ----
  U_WD: { kind: 'dip', title: 'ATtiny13A', rect: [-52.46, -18.71, -43.84, -8.96], pins: [[-51.94, -10.03], [-51.94, -12.57], [-51.94, -15.11], [-51.94, -17.65], [-44.32, -10.03], [-44.32, -12.57], [-44.32, -15.11], [-44.32, -17.65]], label: tr('ATtiny13A (watchdog)', 'ATtiny13A (watchdog)') },
  RELAY: { kind: 'relay', rect: [-42.56, -7.68, -32.36, -0.93], pins: [[-41.26, -1.78], [-39.07, -1.78], [-36.87, -1.78], [-33.67, -1.78], [-41.26, -6.86], [-39.07, -6.86], [-36.87, -6.86], [-33.67, -6.86]], label: tr('Relé HFD4/3', 'HFD4/3 relay') },
  DIODE: { kind: 'diode', rot: 90, rect: [-31.16, -6.26, -29.36, -2.13], smdPins: true, pins: [[-30.23, -2.56], [-30.23, -5.83]], label: tr('Diodo 1N4148W', '1N4148W diode') },
  QWD: { kind: 'sot23', rect: [-35.36, -14.21, -31.61, -10.61], smdPins: true, pins: [[-33.53, -11.45], [-34.48, -13.45], [-32.58, -13.45]], label: 'SI2312 (watchdog)' },
  R100: { kind: 'resistor', text: '101', rect: [-41.66, -11.88, -37.16, -10.16], smdPins: true, pins: [[-40.85, -11.05], [-37.89, -11.05]], label: '100 Ω' },
  R10K: { kind: 'resistor', text: '103', rect: [-41.66, -14.73, -37.16, -12.93], smdPins: true, pins: [[-40.85, -13.84], [-37.89, -13.84]], label: '10 kΩ' },
  // ---- energía (cara de abajo y portapilas) ----
  F3: { kind: 'resistor', text: 'F', side: 'B', rot: 90, rect: [-7.01, -49.01, -3.56, -41.81], smdPins: true, pins: [[-5.33, -42.87], [-5.33, -48.07]], label: tr('F3 · fusible', 'F3 · fuse') },
  F4: { kind: 'resistor', text: 'F', side: 'B', rot: 90, rect: [1.46, -49.01, 4.91, -41.81], smdPins: true, pins: [[3.18, -42.87], [3.18, -48.07]], label: tr('F4 · fusible', 'F4 · fuse') },
  BMS: { kind: 'bms', side: 'B', rot: 90, rect: [-17.21, -33.56, 12.79, -28.76], smdPins: true, pins: [[-14.29, -31.04], [-5.39, -31.19], [0.81, -31.19, 'GND'], [9.71, -31.04]], label: 'IC1 · BMS 1S' },
  BT1: { kind: 'holder', rot: 90, rect: [-43.84, -40.61, 41.66, -19.76], pins: [[-41.79, -30.23], [39.51, -30.23]], smdPins: true, label: tr('Portapilas 18650 (1)', '18650 holder (1)') },
  BT2: { kind: 'holder', rot: 90, rect: [-43.84, -62.66, 41.66, -41.81], pins: [[-41.79, -52.2], [39.51, -52.2]], smdPins: true, label: tr('Portapilas 18650 (2)', '18650 holder (2)') },
};

// ---- v1.2 Mini 10 × 10 cm (rev D): una sola 18650, un fusible y hueco para CN3795 ----
const PARTS_M = {
  U5_PINS: { kind: 'maleHeaders', rect: [141.83, 22.47, 159.69, 55.04], pinsFrom: 'U5', label: T.maleHeaders },
  U5_SPACER: { kind: 'spacer', rot: -90, rect: [141.83, 22.47, 159.69, 55.04], pinsFrom: 'U5', label: T.spacer },
  U5_SOCKET: { kind: 'femaleHeaders', rot: -90, rect: [141.83, 22.47, 159.69, 55.04], pinsFrom: 'U5', label: T.socket },
  U5: { kind: 'promicro', rect: [141.83, 22.47, 159.69, 55.04], pins: [[143.13, 54.1], [143.13, 51.56], [143.13, 49.02], [143.13, 46.48], [143.13, 43.94], [143.13, 41.4], [143.13, 38.86], [143.13, 36.32], [143.13, 33.78], [143.13, 31.24], [143.13, 28.7], [143.13, 26.16], [143.13, 23.62], [158.37, 54.1], [158.37, 51.56], [158.37, 49.02], [158.37, 46.48], [158.37, 43.94], [158.37, 41.4], [158.37, 38.86], [158.37, 36.32], [158.37, 33.78], [158.37, 31.24], [158.37, 28.7], [158.37, 26.16], [158.37, 23.62]], label: 'nRF52840 Pro Micro', rot: -90 },
  XIAO: { kind: 'xiao', rect: [163.62, 33.90, 181.40, 54.40], pins: [[164.85, 51.05], [164.85, 48.51], [164.85, 45.97], [164.85, 43.43], [164.85, 40.89], [164.84, 38.35], [164.84, 35.81], [180.09, 51.05], [180.08, 48.51], [180.08, 45.97], [180.08, 43.43], [180.08, 40.89], [180.08, 38.35], [180.08, 35.81]], label: 'XIAO nRF52840', smdPins: true },
  E22: { kind: 'radio', rect: [100.97, 26.97, 139.19, 53.75], pins: [[106.31, 52.39], [108.85, 52.39], [111.39, 52.39], [118.99, 52.39], [121.53, 52.39], [124.07, 52.39], [126.61, 52.39], [129.15, 52.39], [131.69, 52.39], [134.23, 52.39], [136.77, 52.39], [106.31, 28.39], [108.85, 28.39], [111.39, 28.39], [118.99, 28.39], [121.53, 28.39], [124.07, 28.39], [126.61, 28.39], [129.15, 28.39], [131.69, 28.39], [134.23, 28.39], [136.77, 28.39]], label: 'E22 / E22P', h: 3.9, pcb: 0x1d5e3c, shield: [0.18, 0.08, 0.96, 0.92], smdPins: true },
  RA62: { kind: 'radio', rect: [119.90, 30.33, 137.83, 46.25], pins: [[120.9, 45.36], [120.9, 43.31], [120.9, 41.31, '3V3'], [120.9, 39.31], [120.9, 37.31], [120.9, 35.31], [120.9, 33.31], [120.9, 31.31], [136.9, 45.31], [136.9, 43.31], [136.9, 41.31], [136.9, 39.31], [136.9, 37.31], [136.9, 35.31], [136.9, 33.31], [136.9, 31.31]], label: 'HT-RA62 / RA-01', h: 2.6, pcb: 0x1d1f22, shield: [0.08, 0.06, 0.92, 0.8], smdPins: true },
  E80: { kind: 'radio', rect: [100.26, 28.33, 116.33, 54.33], pins: [[100.29, 52.9], [100.29, 51.63], [100.29, 50.36], [100.29, 39.15], [100.29, 37.88], [100.29, 36.61], [100.29, 35.34], [100.29, 34.07], [100.29, 32.8], [100.29, 31.53], [100.29, 30.26], [116.29, 52.9], [116.29, 51.63], [116.29, 50.36], [116.29, 39.15], [116.29, 37.88], [116.29, 36.61], [116.29, 35.34], [116.29, 34.07], [116.29, 32.8], [116.29, 31.53], [116.29, 30.26]], label: 'E80 (LR1121)', h: 2.8, pcb: 0x1d5e3c, shield: [0.08, 0.14, 0.92, 0.86], smdPins: true },
  SELE22: { kind: 'sjumper', rect: [91.97, 20.61, 97.47, 22.04], pins: [[92.84, 21.34], [94.74, 21.34], [96.64, 21.34]], label: tr('Selector E22 / E22P', 'E22 / E22P selector'), side: 'B', smdPins: true },
  SWX1: { kind: 'sjumper', rect: [170.90, 16.11, 174.54, 17.54], pins: [[171.72, 16.8], [172.74, 16.8], [173.76, 16.8]], label: 'XIAO SWITCH · I2C / GPS', side: 'B', smdPins: true },
  SWX2: { kind: 'sjumper', rect: [170.90, 14.33, 174.54, 15.75], pins: [[171.72, 15.02], [172.74, 15.02], [173.76, 15.02]], label: 'XIAO SWITCH · I2C / GPS', side: 'B', smdPins: true },
  XRADIO: { kind: 'sjumper', rect: [170.12, 5.25, 175.54, 6.68], pins: [[170.95, 5.97], [172.85, 5.97], [174.75, 5.97]], label: 'XIAO RADIO · OTHER / E28', side: 'B', smdPins: true },
  BYPASS: { kind: 'sjumper', rect: [106.90, -1.10, 108.62, 1.54], pins: [[107.82, 0.71], [107.82, -0.43]], label: 'BYPASS WATCHDOG', side: 'T', smdPins: true },
  INA_BR: { kind: 'jumper', rect: [129.76, -0.53, 133.97, 0.47], label: tr('Puente Vin− / Vin+ (sin INA219)', 'Vin− / Vin+ link (no INA219)') },
  R1: { kind: 'resistor', rect: [136.04, 18.04, 141.04, 19.61], pins: [[137.06, 18.8], [140.06, 18.8]], label: 'R1 · 1 MΩ', text: '105', smdPins: true },
  R2: { kind: 'resistor', rect: [136.04, 15.25, 141.04, 16.83], pins: [[137.06, 16], [140.06, 16]], label: 'R2 · 1 MΩ', text: '105', smdPins: true },
  C100N: { kind: 'bead', rect: [147.40, 15.25, 150.54, 19.33], pins: [[148.97, 18.54], [148.97, 16]], label: tr('Condensador 100 nF', '100 nF capacitor') },
  CTANT: { kind: 'cap', rect: [132.54, 22.47, 138.69, 25.33], pins: [[134.11, 23.88], [137.11, 23.88]], plus: -1, label: tr('Tántalo 100 µF', '100 µF tantalum'), smdPins: true },
  COUT: { kind: 'ecapRadial', rect: [117.76, 13.11, 127.76, 23.18], pins: [[122.81, 20.7], [122.81, 15.62]], label: tr('OUT · 1000 µF bajo ESR', 'OUT · 1000 µF low ESR'), dia: 10, h: 16 },
  CIN: { kind: 'ecapRadial', rect: [111.04, 2.75, 121.04, 12.83], pins: [[116.08, 5.21], [116.08, 10.29]], label: tr('IN · 1000 µF bajo ESR', 'IN · 1000 µF low ESR'), dia: 10, h: 16 },
  BTN: { kind: 'button', rect: [110.12, -14.53, 115.90, -11.53], pins: [[110.83, -13.08], [115.23, -13.08]], label: 'BTN', smdPins: true },
  RESET: { kind: 'button', rect: [109.97, -19.46, 115.76, -16.46], pins: [[110.7, -18.03], [115.1, -18.03]], label: 'RESET', smdPins: true },
  SW: { kind: 'switch', rect: [84.40, -32.25, 91.12, -19.53], pins: [[87.76, -21.11], [87.76, -25.91], [87.76, -30.71]], label: tr('Interruptor ON/OFF', 'ON/OFF switch'), rot: 90 },
  SERIAL: { kind: 'maleHeaders', rect: [159.54, 13.61, 162.04, 21.18], pins: [[160.78, 19.94], [160.78, 17.4], [160.78, 14.86]], label: 'SERIAL (GND, TX, RX)' },
  OLED: { kind: 'oled', h: 11, rect: [158.33, 3.11, 185.33, 30.83], pins: [[168.08, 29.34], [170.58, 29.34], [173.08, 29.34], [175.58, 29.34]], label: tr('OLED SSD1306 0,96"', 'SSD1306 0.96" OLED'), rot: 90 },
  B_HW085: { kind: 'boost', rect: [86.33, 8.54, 108.26, 19.61], pins: [[88.03, 13.75], [88.03, 10.25], [106.03, 10.25], [106.03, 17.75]], label: 'Boost HW-085', variant: 'hw085', rot: 90 },
  B_3A: { kind: 'boost', rect: [84.69, 4.25, 109.26, 20.97], pins: [[88.01, 17.78, 'BAT'], [88.01, 7.24], [106.05, 17.78], [106.05, 7.24]], label: tr('Boost 5 V (opción 2)', '5 V boost (option 2)'), variant: 'boost3a', rot: 90, smdPins: true },
  B_TPS: { kind: 'boost', rect: [86.19, 0.18, 103.76, 26.68], pins: [[87.75, 25.22], [90.29, 25.21], [99.71, 25.21], [102.25, 25.21], [87.75, 1.71], [90.29, 1.71], [99.71, 1.71], [102.25, 1.71]], label: 'Boost TPS63020 / XL63020', variant: 'tps', title: 'TPS63020', lift: 1.5 },
  CH_3791: { kind: 'mppt', rect: [163.26, -17.67, 182.40, 26.47], pins: [[181.49, 3.17], [181.49, 0.63], [181.49, -1.91], [181.49, -4.45]], label: 'CN3791 MPPT', variant: 'cn3791', title: 'CN3791', lift: 2.5 },
  CH_3065: { kind: 'mppt', rect: [164.62, -1.10, 180.40, 10.83], pins: [[165.61, 9.91], [165.61, 7.37], [165.61, 2.29], [165.61, -0.25]], label: 'CN3065', variant: 'cn3065', title: 'CN3065', lift: 2.5 },
  CH_SD05: { kind: 'mppt', rect: [169.54, -11.67, 179.54, 7.11], pins: [[170.82, -10.41], [173.36, -10.41], [175.9, -10.41], [178.43, -10.41]], label: 'SD05CRMA', variant: 'sd05', title: 'SD05CRMA', lift: 1.6 },
  CH_SD30: { kind: 'mppt', rect: [163.69, -18.46, 181.97, 25.97], pins: [[169.74, 23.81], [175.7, 23.81], [169.86, -16.7], [175.7, -16.7]], label: 'SD30CRMA', variant: 'sd30', title: 'SD30CRMA', lift: 1.6, smdPins: true },
  CH_3795: { kind: 'mppt', rect: [163.26, -16.25, 183.19, 18.90], pins: [[164.34, 17.78, 'BAT'], [164.34, 15.24], [182.12, 17.78], [182.12, 15.24], [164.34, -12.7], [164.34, -15.24], [182.12, -12.7], [182.12, -15.24]], label: 'CN3795 MPPT', variant: 'cn3795', title: 'CN3795', rot: 90, lift: 1.6 },
  INA: { kind: 'ina219', rect: [119.12, -19.53, 144.62, 2.83], pins: [[125.86, -16.79], [128.4, -16.79], [130.94, -16.79], [133.48, -16.79], [136.02, -16.79], [138.56, -16.79]], label: 'INA219' },
  BME: { kind: 'bme', rect: [145.54, -3.82, 157.19, 11.25], pins: [[146.69, 10.03], [146.69, 7.49], [146.69, 4.95], [146.69, 2.41], [146.69, -0.13], [146.69, -2.67]], label: 'BME280 / BME680' },
  AHT: { kind: 'bme', rect: [159.40, -0.75, 169.19, 9.11], pins: [[160.78, 8], [160.78, 5.46], [160.78, 2.92], [160.78, 0.38]], label: 'AHT20 + BMP280', turn: true, title: 'AHT20+BMP280', pinText: 'VDD  SDA  GND  SCL' },
  QGPS: { kind: 'sot23', rect: [90.26, 42.18, 93.83, 45.40], pins: [[91.08, 44.76], [91.08, 42.87], [93.07, 43.82]], label: tr('MOSFET del GPS (SI2312)', 'GPS MOSFET (SI2312)'), smdPins: true },
  RGPS: { kind: 'resistor', rect: [86.62, 41.75, 88.40, 46.18], pins: [[87.5, 45.42], [87.5, 42.46]], label: tr('10 kΩ del GPS', 'GPS 10 kΩ'), text: '103', rot: 90, smdPins: true },
  GPSHDR: { kind: 'maleHeaders', rect: [85.19, 34.54, 97.40, 37.11], pins: [[86.23, 35.81], [88.77, 35.81], [91.31, 35.81], [93.85, 35.81], [96.39, 35.81]], label: tr('Conector GPS', 'GPS header') },
  GPS: { kind: 'gps', noHdr: true, rect: [84.31, 34.83, 98.31, 52.83], pinsFrom: 'GPSHDR', label: tr('Módulo GPS ATGM336H', 'ATGM336H GPS module') },
  U_WD: { kind: 'dip', rect: [84.83, -16.10, 93.40, -6.46], pins: [[85.34, -7.49], [85.34, -10.03], [85.34, -12.57], [85.34, -15.11], [92.96, -7.49], [92.96, -10.03], [92.96, -12.57], [92.96, -15.11]], label: 'ATtiny13A (watchdog)', title: 'ATtiny13A' },
  RELAY: { kind: 'relay', rect: [94.33, -8.32, 104.54, -1.53], pins: [[95.64, -2.41], [97.84, -2.41], [100.04, -2.41], [103.24, -2.41], [95.64, -7.49], [97.84, -7.49], [100.04, -7.49], [103.24, -7.49]], label: tr('Relé HFD4/3', 'HFD4/3 relay') },
  DIODE: { kind: 'diode', rect: [106.90, -6.89, 108.76, -2.75], pins: [[107.82, -3.19], [107.82, -6.46]], label: tr('Diodo 1N4148W', '1N4148W diode'), rot: 90, smdPins: true },
  QWD: { kind: 'sot23', rect: [101.47, -14.10, 105.26, -10.53], pins: [[103.38, -11.32], [102.43, -13.32], [104.33, -13.32]], label: 'SI2312 (watchdog)', smdPins: true },
  R100: { kind: 'resistor', rect: [95.12, -12.53, 99.97, -10.82], pins: [[96.06, -11.68], [99.01, -11.68]], label: '100 Ω', text: '101', smdPins: true },
  R10K: { kind: 'resistor', rect: [95.12, -15.32, 99.97, -13.60], pins: [[96.06, -14.48], [99.01, -14.48]], label: '10 kΩ', text: '103', smdPins: true },
  F3: { kind: 'resistor', rect: [129.90, -36.25, 137.54, -32.82], pins: [[131.13, -34.54], [136.33, -34.54]], label: tr('F3 · fusible 1808', 'F3 · 1808 fuse'), text: 'F', side: 'B', smdPins: true },
  BMS: { kind: 'bms', rect: [119.26, -27.39, 149.26, -23.10], pins: [[122.24, -25.07], [131.14, -25.22], [137.34, -25.22, 'GND'], [146.24, -25.07]], label: 'IC1 · BMS 1S', side: 'B', rot: 90, smdPins: true },
  BT1: { kind: 'holder', rect: [92.40, -43.46, 177.76, -22.75], pins: [[94.48, -33.15], [175.78, -33.15]], label: tr('Portapilas 18650', '18650 holder'), rot: 90, smdPins: true },
};

export const VERSIONS = {
  v12: {
    name: 'V1.2',
    note: tr('V1.2 (rev B pública): probada. Watchdog con relé, BMS y fusibles por la cara de abajo.',
      'V1.2 (public rev B): tested. Relay watchdog, BMS and fuses on the bottom side.'),
    tex: 'boards/albatasticpro/assets/v12',
    parts: PARTS,
    radios: ['e22p', 'e22', 'ra62', 'ra01', 'e80'],
    cells: ['BT1', 'BT2'], fuses: ['F3', 'F4'],
  },
  v12m: {
    name: 'V1.2 Mini 10×10',
    note: tr('Mini de 10 × 10 cm (rev D) con relé: una sola 18650, un fusible y cargador CN3795 opcional.',
      '10 × 10 cm Mini (rev D) with relay: a single 18650, one fuse and an optional CN3795 charger.'),
    tex: 'boards/albatasticpro/assets/v12m',
    parts: PARTS_M,
    radios: ['e22p', 'e22', 'ra62', 'ra01', 'e80'],
    cells: ['BT1'], fuses: ['F3'],
  },
};

const MY_RADIOS = {
  e22p: RADIOS.e22p, e22: RADIOS.e22, ra62: RADIOS.ra62,
  ra01: { name: 'Ai-Thinker Ra-01', power: '3V3', link: AE('1005010556589507'), mark: () => ['Ai-Thinker', 'RA-01', 'SX1278'],
    desc: tr('SX1278, 433 MHz. Modelo antiguo y económico. No lleva conector IPEX.', 'SX1278, 433 MHz. Older, low-cost module. It has no IPEX connector.') },
  e80: RADIOS.e80,
};
const MCUS = {
  xiao: { name: 'XIAO nRF52840', desc: tr('Recomendado. Más fiable. GPS o I²C (sensores y pantalla), pero no los dos a la vez.', 'Recommended. More reliable. GPS or I²C (sensors and screen), but not both at once.') },
  promicro: { name: 'Pro Micro nRF52840', desc: tr('Más económico. Permite GPS, sensores y pantalla a la vez, y el puerto serie.', 'Cheaper. Allows GPS, sensors and screen together, and the serial port.') },
};
const BOOSTS = {
  hw085: { name: 'HW-085', ref: 'B_HW085', link: AE('1005006818054730'), desc: tr('Opción 1. Quita las resistencias A y B para fijar 5 V.', 'Option 1. Remove resistors A and B to set 5 V.') },
  boost3a: { name: tr('Boost 5 V (opción 2)', '5 V boost (option 2)'), ref: 'B_3A', link: AE('1005008051438437'), desc: tr('Módulo elevador a 5 V.', '5 V step-up module.') },
  tps: { name: 'TPS63020 / XL63020', ref: 'B_TPS', link: AE('1005007639555086'), desc: tr('Opción 3, recomendada para E22/E22P.', 'Option 3, recommended for E22/E22P.') },
};
const CHARGERS = {
  none: { name: tr('Sin cargador', 'No charger'), desc: tr('Sólo batería.', 'Battery only.') },
  cn3791: { name: 'CN3791', ref: 'CH_3791', link: AE('4001079800497'), desc: tr('MPPT, paneles de más de 6,5 V.', 'MPPT, panels above 6.5 V.') },
  cn3065: { name: 'CN3065', ref: 'CH_3065', link: AE('1005008860476794'), desc: tr('Paneles pequeños de 5-6 V.', 'Small 5-6 V panels.') },
  sd05: { name: 'SD05CRMA', ref: 'CH_SD05', link: AE('1005010382091100'), desc: tr('Muy compacto, paneles de 5 V.', 'Very compact, 5 V panels.') },
  cn3795: { name: 'CN3795', ref: 'CH_3795', only: 'v12m', link: AE('1005009189097890'), desc: tr('MPPT, entrada de 9 a 18 V, salida ajustable.', 'MPPT, 9-18 V input, adjustable output.') },
  sd30: { name: 'SD30CRMA', ref: 'CH_SD30', link: AE('1005006026796945'), desc: tr('Paneles de hasta 18 V, salida ajustable.', 'Panels up to 18 V, adjustable output.') },
};
const SENSORS = {
  none: tr('Sin sensor', 'No sensor'), bme280: 'BME280', bme680: 'BME680', aht20: 'AHT20 + BMP280',
};

export const DEFAULTS = { ver: 'v12', mcu: 'xiao', radio: 'e22p', boost: 'tps', charger: 'cn3791', sensor: 'none', xbus: 'i2c',
  wd: true, socket: false, gps: false, ina: false, oled: false, serial: false, cells: true };

const usesI2C = cfg => cfg.sensor !== 'none' || cfg.ina || cfg.oled;
const is5V = cfg => MY_RADIOS[cfg.radio].power === '5V';
const isE22 = cfg => cfg.radio === 'e22p' || cfg.radio === 'e22';

export function normalize(c) {
  const cfg = { ...DEFAULTS, ...c };
  if (!VERSIONS[cfg.ver]) cfg.ver = DEFAULTS.ver;
  if (!MY_RADIOS[cfg.radio]) cfg.radio = DEFAULTS.radio;
  if (!MCUS[cfg.mcu]) cfg.mcu = DEFAULTS.mcu;
  if (!BOOSTS[cfg.boost]) cfg.boost = DEFAULTS.boost;
  if (!CHARGERS[cfg.charger] || (CHARGERS[cfg.charger].only && CHARGERS[cfg.charger].only !== cfg.ver)) cfg.charger = DEFAULTS.charger;
  if (!SENSORS[cfg.sensor]) cfg.sensor = DEFAULTS.sensor;
  if (cfg.mcu === 'xiao') {
    // En el XIAO el GPS y el I2C usan los mismos pines: manda el XIAO SWITCH y lo del otro lado se quita
    cfg.xbus = (c.xbus ?? (cfg.gps ? 'gps' : 'i2c')) === 'gps' ? 'gps' : 'i2c';
    cfg.gps = cfg.xbus === 'gps';
    if (cfg.gps) { cfg.sensor = 'none'; cfg.ina = false; cfg.oled = false; }
    cfg.socket = false; cfg.serial = false;
  } else cfg.xbus = cfg.gps && !usesI2C(cfg) ? 'gps' : 'i2c'; // por si después se cambia a XIAO
  return cfg;
}

export function form(cfg) {
  const x = cfg.mcu === 'xiao', noI2C = x && cfg.xbus === 'gps';
  return [
    { key: 'ver', label: T.verField, type: 'seg', options: Object.entries(VERSIONS).map(([k, v]) => [k, v.name]), hint: VERSIONS[cfg.ver].note },
    { key: 'mcu', label: tr('Microcontrolador', 'Microcontroller'), type: 'cards', options: Object.entries(MCUS) },
    { key: 'xbus', label: 'XIAO SWITCH', type: 'seg', options: [['i2c', tr('I²C (sensores y pantalla)', 'I²C (sensors and screen)')], ['gps', 'GPS']], hidden: !x,
      hint: tr('En el XIAO, el GPS y el I²C comparten pines: o uno o el otro. Para tener los dos, elige el Pro Micro.', 'On the XIAO, GPS and I²C share pins: it is one or the other. To have both, choose the Pro Micro.') },
    { key: 'radio', label: 'Radio', type: 'cards', options: Object.entries(MY_RADIOS) },
    { key: 'boost', label: T.regField, type: 'cards', options: Object.entries(BOOSTS), hidden: !is5V(cfg) },
    { key: 'charger', label: tr('Cargador solar', 'Solar charger'), type: 'cards', options: Object.entries(CHARGERS).filter(([, c]) => !c.only || c.only === cfg.ver) },
    { key: 'sensor', label: tr('Sensor ambiental', 'Environment sensor'), type: 'seg', options: Object.entries(SENSORS), hidden: noI2C },
    { type: 'checks', items: [
      { key: 'wd', label: tr('Watchdog ATtiny13A con relé', 'ATtiny13A relay watchdog') },
      ...(x ? [] : [{ key: 'gps', label: 'GPS' }]),
      ...(noI2C ? [] : [{ key: 'ina', label: 'INA219' }, { key: 'oled', label: tr('Pantalla OLED', 'OLED screen') }]),
      ...(x ? [] : [{ key: 'serial', label: tr('Conector serie (UART)', 'Serial (UART) header') }, { key: 'socket', label: T.socketOpt }]),
      { key: 'cells', label: tr('Mostrar las baterías en 3D', 'Show the cells in 3D') },
    ] },
  ];
}

export function partOverrides(cfg) {
  const r = MY_RADIOS[cfg.radio];
  const o = { E22: { text: r.mark('b') }, RA62: { text: r.mark('b') }, E80: { text: r.mark('b') } };
  if (cfg.sensor === 'bme680') o.BME = { title: 'GY-BME680', label: 'BME680' };
  else o.BME = { label: 'BME280' };
  if (cfg.ver === 'v12m') o.XRADIO = { bridge: 'down' };
  o.SELE22 = { bridge: cfg.radio === 'e22p' ? 'up' : 'down' };
  o.SWX1 = o.SWX2 = { bridge: cfg.xbus === 'i2c' ? 'up' : 'down' };
  return o;
}

const radioRef = cfg => (isE22(cfg) ? 'E22' : cfg.radio === 'e80' ? 'E80' : 'RA62');

export function buildBOM(cfg) {
  const r = MY_RADIOS[cfg.radio];
  // ref es lo que pone la serigrafía; parts, las piezas que se resaltan en 3D cuando no se llaman igual
  const row = (group, ref, name, qty = 1, link = null, note = '', parts) => ({ group, ref, name, qty, link, note, parts });
  const rows = [];
  if (cfg.mcu === 'xiao') rows.push(row(G.base, 'XIAO', 'XIAO nRF52840', 1, AE('1005008326858009')));
  else {
    rows.push(row(G.base, 'U5', 'nRF52840 Pro Micro', 1, AE('1005006271881076')),
      row(G.base, 'U5', tr('Tira de pines macho 2,54 mm', '2.54 mm male header strip'), 2, null, T.comesWithPM));
    if (cfg.socket) rows.push(row(G.base, 'U5', tr('Tira de pines hembra 2,54 mm (zócalo)', '2.54 mm female header strip (socket)'), 2));
  }
  rows.push(
    row(G.base, 'R1, R2', tr('Resistencia 1 MΩ (1206 o axial 1/4 W)', '1 MΩ resistor (1206 or 1/4 W axial)'), 2, BUY.res1206, T.dividerNote),
    row(G.base, '100nF', tr('Condensador 100 nF', '100 nF capacitor'), 1, AE('1005007780136646'), tr('Lectura de voltaje.', 'Voltage reading.'), ['C100N']),
    row(G.base, 'RESET, BTN', tr('Pulsador (reset y usuario)', 'Push button (reset and user)'), 2, BUY.button),
    row(G.radio, radioRef(cfg), r.name, 1, r.link, r.desc),
    row(G.radio, '—', T.ant, 1, null, T.essential));
  if (is5V(cfg)) {
    const b = BOOSTS[cfg.boost];
    rows.push(row(G.reg, b.ref, b.name, 1, b.link, tr('Ajustado a 5 V.', 'Set to 5 V.')),
      row(G.reg, 'Tantalum', tr('Tántalo caja B 10 V 100 µF', '100 µF 10 V case B tantalum'), 1, AE('1005002548657852'), T.polarized, ['CTANT']),
      row(G.reg, 'IN, OUT', tr('Electrolítico bajo ESR 1000 µF 16 V (Ø10, paso 5)', '1000 µF 16 V low-ESR electrolytic (Ø10, 5 mm pitch)'), 2, AE('33030332216'), T.polarized, ['CIN', 'COUT']));
  }
  if (cfg.charger !== 'none') {
    const c = CHARGERS[cfg.charger];
    rows.push(row(G.solar, c.ref, c.name, 1, c.link, c.desc), row(G.solar, 'SOLAR', tr('Panel solar', 'Solar panel'), 1, null, c.desc));
  }
  const V = VERSIONS[cfg.ver], n = V.cells.length;
  rows.push(
    row(G.power, V.cells.join(', '), tr('Portapilas 18650 SMD', 'SMD 18650 holder'), n),
    row(G.power, '—', tr('Batería Li-ion 18650', '18650 Li-ion cell'), n, 'https://www.nkon.nl/es/samsung-inr18650-35e-3400mah-8a.html', n > 1 ? tr('En paralelo.', 'In parallel.') : ''),
    row(G.power, 'IC1', 'BMS 1S', 1, AE('1005009337321904'), '', ['BMS']),
    cfg.ver === 'v12m'
      ? row(G.power, 'F3', tr('Fusible SMD 1808', '1808 SMD fuse'), 1, null, 'Littelfuse 0452005.MRL (5 A)')
      : row(G.power, 'F3, F4', tr('Fusible SMD 1-3 A', '1-3 A SMD fuse'), 2, AE('1005002366334753'), tr('Uno por batería.', 'One per cell.')),
    row(G.power, 'ON/OFF', T.onOff, 1, AE('1005005633418066'), '', ['SW']));
  if (cfg.wd) rows.push(
    row(G.opt, 'ATtiny13A', 'ATtiny13A-PU (DIP-8)', 1, AE('1005010090899908'), tr('Hay que programarlo.', 'It must be programmed.'), ['U_WD']),
    row(G.opt, 'HFD4/3', tr('Relé HFD4/3', 'HFD4/3 relay'), 1, null, '', ['RELAY']),
    row(G.opt, 'SI2312A', 'MOSFET SI2312 (SOT-23)', 1, null, '', ['QWD']),
    row(G.opt, '1N4148W', tr('Diodo 1N4148W', '1N4148W diode'), 1, null, '', ['DIODE']),
    row(G.opt, '100R', tr('Resistencia 1206 100 Ω', '1206 resistor 100 Ω'), 1, BUY.res1206, '', ['R100']),
    row(G.opt, '10k', tr('Resistencia 1206 10 kΩ', '1206 resistor 10 kΩ'), 1, BUY.res1206, '', ['R10K']));
  if (cfg.gps) rows.push(
    row(G.gps, 'GPS', tr('Módulo GPS ATGM336H', 'ATGM336H GPS module'), 1, BUY.gps),
    row(G.gps, 'SI2312A', tr('MOSFET SI2312 (SOT-23) del GPS', 'GPS SI2312 MOSFET (SOT-23)'), 1, null, '', ['QGPS']),
    row(G.gps, '10k', tr('Resistencia 1206 10 kΩ del GPS', 'GPS 1206 10 kΩ resistor'), 1, BUY.res1206, '', ['RGPS']));
  if (cfg.sensor === 'bme280') rows.push(row(G.opt, 'BME280', 'BME280', 1, AE('1005008511564094'), '', ['BME']));
  if (cfg.sensor === 'bme680') rows.push(row(G.opt, 'BME680', 'BME680', 1, AE('1005009656538037'), '', ['BME']));
  if (cfg.sensor === 'aht20') rows.push(row(G.opt, 'AHT20', 'AHT20 + BMP280', 1, AE('1005010470729456'), '', ['AHT']));
  if (cfg.ina) rows.push(row(G.opt, 'INA219', 'INA219', 1, AE('1005005835269275'), '', ['INA']));
  if (cfg.oled) rows.push(row(G.opt, 'OLED', tr('Pantalla OLED I²C 0,96" SSD1306', '0.96" SSD1306 I²C OLED'), 1, BUY.oled),
    row(G.opt, 'OLED', tr('Tira hembra de 4 pines 2,54 mm', '4-pin 2.54 mm female header'), 1, null, tr('Para pinchar y quitar la pantalla.', 'To plug and unplug the screen.')));
  if (cfg.serial) rows.push(row(G.opt, 'SERIAL', tr('Tira de 3 pines', '3-pin header')));
  return rows;
}

// Pro Micro: primero los pines al módulo y después todo a la PCB (con zócalo se mantiene el proceso de siempre)
function proMicroFlow(cfg) {
  const usb = tr('hacia el borde superior', 'towards the top edge');
  if (cfg.socket) return proMicroSteps(cfg, { side: 'T', rows: '13 + 13', boardName: 'Albatastic PRO', usb })
    .map(s => ({ warn: [], tips: [], targets: [], ghost: [], removes: [], ...s, photo: undefined }));
  const st = x => ({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...x });
  return [
    st({ title: tr('Pro Micro · soldar los pines al módulo', 'Pro Micro · solder the pins to the module'), targets: ['U5_PINS', 'U5_SPACER', 'U5'],
      text: tr('Mete las dos tiras de pines macho (13 + 13) en el Pro Micro con el lado CORTO hacia arriba, atravesando el módulo, y el separador de plástico negro debajo. Suelda los pines al Pro Micro por la cara de los componentes.',
        'Push the two male header strips (13 + 13) through the Pro Micro with the SHORT side up and the black plastic spacer underneath. Solder the pins to the Pro Micro on its component side.'),
      warn: [tr('Todavía NO lo sueldes a la placa.', 'Do NOT solder it to the board yet.')],
      tips: [tr('Apoya el conjunto sobre una protoboard para que los pines queden rectos.', 'Rest the assembly on a breadboard so the pins stay straight.')] }),
    st({ title: tr('Pro Micro · soldar todo a la PCB', 'Pro Micro · solder it all to the PCB'), targets: ['U5', 'U5_PINS'], removes: ['U5_SPACER'], side: 'B',
      sets: { pinsThrough: true, spacerOff: true, trimmed: true },
      text: tr(`Quita el separador deslizándolo hacia la punta larga. Mete el conjunto en la PCB con el USB-C ${usb} hasta que el Pro Micro quede a ras de la placa y suelda todos los pines por la cara de abajo.`,
        `Slide the spacer off towards the long end. Push the assembly into the PCB with the USB-C ${usb} until the Pro Micro sits flush with the board, and solder every pin from the bottom side.`),
      warn: [T.scratch] }),
    st({ title: tr('Pro Micro · cortar el sobrante', 'Pro Micro · trim the excess'), targets: ['U5_PINS'], side: 'B', noDrop: true,
      sets: { pinsTrimmed: true },
      text: tr('Corta con un alicate de corte las puntas de los pines que sobresalen por la cara de abajo, a ras de la soldadura.', 'Cut the pin tips sticking out of the bottom side flush with the solder using flush cutters.'),
      warn: [tr('Protege los ojos: las puntas salen disparadas.', 'Protect your eyes: the clipped tips fly off.')] }),
  ];
}

export function buildSteps(cfg) {
  const r = MY_RADIOS[cfg.radio];
  const S = [];
  const add = s => S.push({ side: 'T', warn: [], tips: [], targets: [], ghost: [], removes: [], ...s });
  const V = VERSIONS[cfg.ver], fz = V.fuses.join(', '), one = V.cells.length === 1;
  // Norma: primero lo pequeño y lo de la cara de arriba; luego lo alto; la cara de abajo y los portapilas, al final.
  add({ title: T.before, text: tr('Primero lo más pequeño de la cara de arriba (resistencias, SMD, condensadores y botones), luego radio y microcontrolador, después módulos y componentes altos. Al final, la cara de abajo (puentes, fusible y BMS) y los portapilas.',
    'Smallest top-side parts first (resistors, SMD parts, capacitors and buttons), then radio and microcontroller, then modules and tall parts. Last, the bottom side (bridges, fuse and BMS) and the battery holders.'), warn: [SAFETY] });
  add({ title: T.dividerStep, targets: ['R1', 'R2'], text: tr('Suelda las dos resistencias de 1 MΩ.', 'Solder both 1 MΩ resistors.') });
  if (cfg.wd) add({ title: tr('Watchdog · SMD', 'Watchdog · SMD parts'), targets: ['R100', 'R10K', 'QWD', 'DIODE'],
    text: tr('Suelda la resistencia de 100 Ω, la de 10 kΩ, el MOSFET SI2312A y el diodo 1N4148W.', 'Solder the 100 Ω and 10 kΩ resistors, the SI2312A MOSFET and the 1N4148W diode.'),
    warn: [tr('El diodo tiene polaridad: respeta la banda de la serigrafía.', 'The diode is polarised: follow the band on the silkscreen.')] });
  else add({ title: tr('Puente BYPASS', 'BYPASS link'), targets: ['BYPASS'],
    text: tr('Sin watchdog, une con estaño los dos pads de BYPASS.', 'Without the watchdog, bridge the two BYPASS pads with solder.'),
    warn: [tr('Sin este puente (y sin relé) la alimentación queda cortada.', 'Without this link (and without the relay) power is cut off.')] });
  if (cfg.gps) add({ title: tr('GPS · MOSFET y 10 kΩ', 'GPS · MOSFET and 10 kΩ'), targets: ['QGPS', 'RGPS'],
    text: tr('En el recuadro GPS, suelda el SI2312A y la resistencia de 10 kΩ.', 'In the GPS box, solder the SI2312A and the 10 kΩ resistor.') });
  if (is5V(cfg)) add({ title: tr('Tántalo 100 µF', '100 µF tantalum'), targets: ['CTANT'],
    text: tr('Suelda el tántalo en "Tantalum 100uF", junto a la radio.', 'Solder the tantalum on "Tantalum 100uF", next to the radio.'),
    warn: [tr('Es polarizado: la banda (+) va hacia la barra de la serigrafía, a la izquierda. Al revés se quema.', 'It is polarised: the band (+) goes towards the bar on the silkscreen, on the left. It burns if reversed.')] });
  add({ title: tr('Condensador 100 nF', '100 nF capacitor'), targets: ['C100N'], text: tr('Suelda el condensador de 100 nF.', 'Solder the 100 nF capacitor.') });
  add({ title: tr('Botones', 'Buttons'), targets: ['RESET', 'BTN'], text: tr('Suelda los pulsadores RESET y BTN.', 'Solder the RESET and BTN buttons.') });
  if (!cfg.ina) add({ title: tr('Puente sin INA219', 'Link without INA219'), targets: ['INA_BR'],
    text: tr('Sin INA219, une Vin− y Vin+ con un trozo de pata o cable.', 'Without an INA219, link Vin− and Vin+ with a lead offcut or wire.'),
    warn: [tr('Sin este puente la alimentación queda cortada.', 'Without this link power is cut off.')] });
  if (cfg.mcu === 'xiao') add({ title: 'XIAO nRF52840', targets: ['XIAO'],
    text: tr('Suelda el XIAO por sus almenas, con el USB-C hacia el borde superior. Une además RST y BAT+ por debajo del XIAO.',
      'Solder the XIAO by its castellations, USB-C towards the top edge. Also connect RST and BAT+ from underneath the XIAO.'),
    warn: [tr('Sin RST y BAT+ conectados no funciona (ver foto en el README).', 'It will not work without RST and BAT+ connected (see the photo in the README).')] });
  add(radioStep(r, radioRef(cfg), { photo: undefined }));
  if (cfg.gps) add({ title: tr('GPS · tira de pines', 'GPS · pin header'), targets: ['GPSHDR'], text: tr('Suelda la tira de 5 pines del GPS (RX, TX, GND y VCC según la serigrafía).', 'Solder the GPS 5-pin header (RX, TX, GND and VCC as printed).') });
  if (cfg.wd) add({ title: tr('Watchdog · ATtiny13A y relé', 'Watchdog · ATtiny13A and relay'), targets: ['U_WD', 'RELAY'],
    text: tr('Suelda el relé HFD4/3 y el ATtiny13A (mejor en zócalo) con la muesca hacia arriba. OPTION 1 activa el modo de prueba y OPTION 2 el reset preventivo.',
      'Solder the HFD4/3 relay and the ATtiny13A (preferably in a socket), notch up. OPTION 1 enables test mode and OPTION 2 the preventive reset.'),
    tips: [tr('Prográmalo antes: https://github.com/EmilioAL-Git/Albatastic-Watchdog', 'Program it first: https://github.com/EmilioAL-Git/Albatastic-Watchdog')] });
  if (is5V(cfg)) {
    const b = BOOSTS[cfg.boost];
    add({ title: `Boost: ${b.name}`, targets: [b.ref], text: tr(`Suelda el módulo ${b.name} en su huella. ${b.desc}`, `Solder the ${b.name} module on its footprint. ${b.desc}`),
      warn: [tr('Comprueba que da 5 V a la salida antes de conectar la radio a la alimentación.', 'Check it outputs 5 V before powering the radio.')] });
    add({ title: tr('Electrolíticos de 1000 µF', '1000 µF electrolytics'), targets: ['CIN', 'COUT'],
      text: tr('Suelda los dos electrolíticos en IN y OUT.', 'Solder both electrolytics on IN and OUT.'), warn: [tr('Respeta la polaridad (+ en la serigrafía).', 'Mind the polarity (+ on the silkscreen).')] });
  }
  if (cfg.charger !== 'none') {
    const c = CHARGERS[cfg.charger];
    add({ title: tr(`Cargador ${c.name}`, `${c.name} charger`), targets: [c.ref],
      text: tr(`Suelda el módulo ${c.name} en el recuadro Solar Charger y conecta el panel a los pads SOLAR.`, `Solder the ${c.name} module inside the Solar Charger box and connect the panel to the SOLAR pads.`),
      warn: [tr('Comprueba que la tensión de carga es de 4,2 V antes de poner las baterías.', 'Check the charge voltage is 4.2 V before fitting the cells.')] });
  }
  if (cfg.mcu !== 'xiao') S.push(...proMicroFlow(cfg));
  if (cfg.gps) add({ title: tr('Módulo GPS', 'GPS module'), targets: ['GPS'],
    text: tr('Suelda el módulo GPS sobre su tira de pines, con la antena cerámica hacia arriba y los nombres de la serigrafía (RX, TX, GND, VCC) coincidiendo con los del módulo.', 'Solder the GPS module on its header, ceramic antenna up, matching the silkscreen names (RX, TX, GND, VCC) with the module pins.'),
    tips: [cfg.mcu === 'xiao' ? tr('En la app: RX 6, TX 7, Enable 0.', 'In the app: RX 6, TX 7, Enable 0.') : tr('En la app: RX 20, TX 22, Enable 24.', 'In the app: RX 20, TX 22, Enable 24.'),
      tr('Cruza las señales: el TX del GPS va al pad RX y viceversa.', 'Cross the signals: the GPS TX goes to the RX pad and vice versa.')] });
  if (cfg.sensor !== 'none') add({ title: SENSORS[cfg.sensor], targets: [cfg.sensor === 'aht20' ? 'AHT' : 'BME'],
    text: tr('Suelda el sensor en su tira de pines, haciendo coincidir los nombres de la serigrafía.', 'Solder the sensor on its header, matching the silkscreen pin names.') });
  if (cfg.ina) add({ title: 'INA219', targets: ['INA'], text: tr('Suelda el módulo INA219 sobre su tira de 6 pines y sus bornes Vin+ y Vin−.', 'Solder the INA219 module on its 6-pin header and its Vin+ and Vin− holes.') });
  if (cfg.oled) add({ title: tr('Pantalla OLED', 'OLED screen'), targets: ['OLED'], text: tr('Suelda una tira hembra de 4 pines en OLED y pincha encima la pantalla (GND, VCC, SCL, SDA). Queda por encima del cargador.', 'Solder a 4-pin female header on OLED and plug the screen into it (GND, VCC, SCL, SDA). It sits above the charger.'),
    tips: [tr('Así puedes ponerla sólo para configurar o diagnosticar y quitarla después.', 'This way you can fit it just for setup or diagnostics and remove it afterwards.')] });
  if (cfg.serial) add({ title: tr('Conector serie', 'Serial header'), targets: ['SERIAL'], text: tr('Suelda la tira SERIAL (GND, TX, RX). En la app: RX 8, TX 6, 115200, TEXTMSG.', 'Solder the SERIAL header (GND, TX, RX). In the app: RX 8, TX 6, 115200, TEXTMSG.') });
  add({ title: T.onOff, targets: ['SW'], text: tr('Suelda el interruptor ON/OFF.', 'Solder the ON/OFF switch.') });
  // ---- cara de abajo (al final, antes de los portapilas) ----
  if (cfg.ver === 'v12m' && cfg.mcu === 'xiao') add({ title: tr('XIAO RADIO (cara de abajo)', 'XIAO RADIO (bottom side)'), side: 'B', targets: ['XRADIO'],
    text: tr('En XIAO RADIO, une el pad central con el del lado OTHER.', 'On XIAO RADIO, bridge the middle pad to the OTHER side.') });
  if (isE22(cfg)) add({ title: tr(`Selector ${r.name} (cara de abajo)`, `${r.name} selector (bottom side)`), side: 'B', targets: ['SELE22'],
    text: tr(`En SELECTOR E22, une con estaño el pad central con el del lado marcado ${r.name}.`, `On SELECTOR E22, bridge the middle pad to the side marked ${r.name}.`) });
  if (cfg.mcu === 'xiao') add({ title: tr('XIAO SWITCH (cara de abajo)', 'XIAO SWITCH (bottom side)'), side: 'B', targets: ['SWX1', 'SWX2'],
    text: cfg.xbus === 'i2c' ? tr('Puentea los dos selectores de 3 pads hacia el lado I2C.', 'Bridge both 3-pad selectors towards the I2C side.')
      : tr('Puentea los dos selectores de 3 pads hacia el lado GPS.', 'Bridge both 3-pad selectors towards the GPS side.'),
    tips: [tr('El XIAO comparte pines entre GPS e I²C: sólo funciona el lado que puentees. No unas los dos.',
      'The XIAO shares pins between GPS and I²C: only the side you bridge works. Do not bridge both.')] });
  add({ title: tr('Fusible y BMS (cara de abajo)', 'Fuse and BMS (bottom side)'), side: 'B', targets: [...V.fuses, 'BMS'],
    text: tr(`Suelda los fusibles (${fz}) y la BMS (B+, P+, P−, B−).`, `Solder the fuses (${fz}) and the BMS (B+, P+, P−, B−).`) });
  add({ title: tr('Portapilas', 'Battery holders'), targets: V.cells, text: tr('Suelda los portapilas con el + a la izquierda, como marca la serigrafía.', 'Solder the holders with + on the left, as the silkscreen shows.'),
    warn: [one ? tr('Respeta la polaridad.', 'Mind the polarity.') : tr('Respeta la polaridad. Las dos celdas van en paralelo: ponlas con la misma carga.', 'Mind the polarity. The cells are in parallel: fit them at the same charge level.')] });
  add({ title: T.finalCheck, text: tr('Busca cortos con el polímetro y pon las baterías, sin encender todavía.', 'Check for shorts with a multimeter and fit the cells, without powering on yet.'), warn: [SAFETY] });
  add({ title: tr('Conecta la antena', 'Connect the antenna'), targets: [],
    text: tr('Atornilla la antena de la banda de tu radio (con su pigtail) al conector de la radio ANTES de encender. Después enciende y flashea Meshtastic.',
      'Screw the antenna for your radio\'s band (with its pigtail) onto the radio connector BEFORE powering on. Then power on and flash Meshtastic.'),
    warn: [tr('IMPORTANTE: no enciendas NUNCA la placa sin la antena conectada. Transmitir sin antena puede destruir la etapa de potencia de la radio en segundos.',
      'IMPORTANT: NEVER power the board on without the antenna connected. Transmitting without an antenna can destroy the radio power amplifier in seconds.'), SAFETY] });
  return S;
}

export function partsUsed(cfg) {
  const p = [radioRef(cfg), 'R1', 'R2', 'C100N', 'RESET', 'BTN', 'SW', ...VERSIONS[cfg.ver].fuses, 'BMS', ...VERSIONS[cfg.ver].cells];
  if (cfg.ver === 'v12m' && cfg.mcu === 'xiao') p.push('XRADIO');
  if (isE22(cfg)) p.push('SELE22');
  if (cfg.mcu === 'xiao') p.push('XIAO', 'SWX1', 'SWX2'); else p.push('U5', 'U5_PINS', 'U5_SPACER');
  if (cfg.socket) p.push('U5_SOCKET');
  if (is5V(cfg)) p.push(BOOSTS[cfg.boost].ref, 'CTANT', 'CIN', 'COUT');
  if (cfg.charger !== 'none') p.push(CHARGERS[cfg.charger].ref);
  if (cfg.sensor !== 'none') p.push(cfg.sensor === 'aht20' ? 'AHT' : 'BME');
  if (cfg.wd) p.push('U_WD', 'RELAY', 'R100', 'R10K', 'QWD', 'DIODE'); else p.push('BYPASS');
  if (cfg.gps) p.push('QGPS', 'RGPS', 'GPSHDR', 'GPS');
  p.push(cfg.ina ? 'INA' : 'INA_BR');
  if (cfg.oled) p.push('OLED');
  if (cfg.serial) p.push('SERIAL');
  return p;
}
