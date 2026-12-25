// src/fractTypes.ts - V1.2 - copyright LeFractiste 2026
export const APP_DATA = {
    /** // Payload=5: [iter, iterSmooth, zN_re, zN_im, distance/escape angle] */
    PAYLOAD_SIZE: 5,
    /** LUTSIZE - number of colors - lut.length:LUTSIZE*4 */
    LUTSIZE: 256, //nice: 256, debug: 32 or 64
    small_diameter: 10,
    handle_diameter: 20,
    cardDefault: {
        cardId: "mandel",
        type: "MANDELBROT",
        width: 400,
        height: 300,
        showControls: true,
        showStatusBar: true
    },
    configDefault: {
        paletteName: "gold",
        distCorrection: 0.1, //0.05  // to be defined later!
        pixelsClose: 2,
        // frequency: 1.0; // Fréquence globale des ondes de couleur
        cycles: 4,
        phase: 0
    }
};
//# sourceMappingURL=fractTypes.js.map