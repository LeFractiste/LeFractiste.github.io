/** presHelper.ts - V0.1 - copyright LeFractiste 2026
 * Helper graphical functions like colors */
import { ColorRGBA } from "../fractTypes.js";
/** class ColorHelper {
  // Hexadecimal string like "#ffcc00" or "#fc0"
  hex: string;
  constructor(colorHex : string) {this.hex = colorHex};
} */
export declare function hexToRGBA(hex: string): ColorRGBA;
export declare function colorRGBAtoHex(c: ColorRGBA): string;
export declare function darken(c: ColorRGBA, correction: number): ColorRGBA;
/** Color helper: conversion hex string to rgb @todo 0: colorHandler.ts */
export declare function hexToRgb(hex: string): [number, number, number];
/** Conversion from hsv to rgb */
export declare function hsvToRgb(h: number, s: number, v: number): ColorRGBA;
/** Snippets
  // Génération de la LUT, interpolation sinusoïdales. Appel séparé du callback.
  generateLut(lut) {
    const N = this.options.size;
    for (let i = 0; i < N; i++) {
      const t = i / N;
      const h =
        360 *
        (0.5 +
          0.5 * Math.sin(2.0 * Math.PI * this.options.cyclesH * t + this.options.phaseH));
      const s = 0.85;
      const v = 0.6 + 0.4 * Math.sin(2.0 * Math.PI * this.options.cyclesV * t);
      const [r, g, b] = hsvToRgb(h, s, v);
      lut[i * 4] = r;
      lut[i * 4 + 1] = g;
      lut[i * 4 + 2] = b;
      lut[i * 4 + 3] = 255;
    } /**/
//# sourceMappingURL=presHelper.d.ts.map