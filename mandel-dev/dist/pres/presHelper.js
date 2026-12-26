/** presHelper.ts - V0.1 - copyright LeFractiste 2026
 * Helper graphical functions like colors */
/** class ColorHelper {
  // Hexadecimal string like "#ffcc00" or "#fc0"
  hex: string;
  constructor(colorHex : string) {this.hex = colorHex};
} */
export function hexToRGBA(hex) {
    let cleanHex = hex.replace("#", "");
    if (cleanHex.length === 3) {
        cleanHex = cleanHex
            .split("")
            .map(c => c + c)
            .join("");
    }
    const num = parseInt(cleanHex, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255, a: 255 };
}
function byteToHex(value) {
    const clamped = Math.max(0, Math.min(255, Math.round(value)));
    return clamped.toString(16).padStart(2, "0");
}
export function colorRGBAtoHex(c) {
    const r = byteToHex(c.r);
    const g = byteToHex(c.g);
    const b = byteToHex(c.b);
    const alpha = Math.max(0, Math.min(255, Math.round(c.a)));
    if (alpha === 255) {
        return `#${r}${g}${b}`;
    }
    return `#${r}${g}${b}${byteToHex(alpha)}`;
}
export function darken(c, correction) {
    if (correction > 0) {
        //darken
        const m = 1 / correction;
        return { r: c.r * m, g: c.g * m, b: c.b * m, a: c.a };
    }
    else if (correction < 0) {
        //lighten
        const m = -1 / correction;
        return {
            r: 255 - (255 - c.r) * m,
            g: 255 - (255 - c.g) * m,
            b: 255 - (255 - c.b) * m,
            a: c.a
        };
    }
    else
        return c;
}
/** Color helper: conversion hex string to rgb @todo 0: colorHandler.ts */
export function hexToRgb(hex) {
    let cleanHex = hex.replace("#", "");
    // short colors #111 -> #111111
    if (cleanHex.length === 3) {
        cleanHex = cleanHex
            .split("")
            .map(c => c + c)
            .join("");
    }
    const num = parseInt(cleanHex, 16);
    return [
        (num >> 16) & 255,
        (num >> 8) & 255,
        num & 255
    ]; /** @todo 0: ColorRGBA ou rapide: UInt? */
}
/** Conversion from hsv to rgb */
export function hsvToRgb(h, s, v) {
    let c = v * s;
    let x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    let m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) {
        r = c;
        g = x;
    }
    else if (h < 120) {
        r = x;
        g = c;
    }
    else if (h < 180) {
        g = c;
        b = x;
    }
    else if (h < 240) {
        g = x;
        b = c;
    }
    else if (h < 300) {
        r = x;
        b = c;
    }
    else {
        r = c;
        b = x;
    }
    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255),
        a: 255
    };
}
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
/*
  // VRAIE MÉTHODE : Échantillonne la LUT à partir d'une valeur t dans [0, 1[
  getColorFromNormalized(t) {
    // Clamping entre 0.0 et 0.9999
    const clampedT = Math.max(0, Math.min(0.9999, t));
    const idx = Math.floor(clampedT * this.options.size) * 4;
    return {
      r: this.lut[idx],
      g: this.lut[idx + 1],
      b: this.lut[idx + 2]
    };
  }

  // VRAIE MÉTHODE : Interroge la LUT selon le nombre d'itérations
  getColor(iter: number, maxIter = 500) {
    // Intérieur du bulbe M : NOIR
    if (iter >= maxIter) {
      return { r: 0, g: 0, b: 0 };
    }
    // Extérieur : normalisation sur la taille de la LUT
    const t = (iter % maxIter) / maxIter;
    return this.getColorFromNormalized(t);
  }  /**/
//# sourceMappingURL=presHelper.js.map