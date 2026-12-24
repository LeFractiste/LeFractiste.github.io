// src/fractTypes.ts - V1.2 - copyright LeFractiste 2026
export const APP_DATA = {
    /** // Payload=5: [iter, iterSmooth, zN_re, zN_im, distance/escape angle] */
    PAYLOAD_SIZE: 5,
    /** LUTSIZE - number of colors - lut.length:LUTSIZE*4 */
    LUTSIZE: 64, //256 is nice
    small_diameter: 10,
    handle_diameter: 20,
    cardDefault: {
        cardId: "mandel",
        type: "MANDELBROT",
        width: 400,
        height: 300,
        showControls: true,
        showStatusBar: true
    }
};
//# sourceMappingURL=fractTypes.js.map