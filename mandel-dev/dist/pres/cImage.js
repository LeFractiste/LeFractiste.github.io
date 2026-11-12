/** cImage.ts - V1.1 - Copyright LeFractiste 2026
 * V1.0: Gestionnaire de buffer d'image et de LUT (LookUp Table) autonome
 * @todo V2.0: passer à classe Presentation, qui intègre:
 * cImage: Gestionnaire d'image, agnostique du contenu - reçoit ses buffers de Wasm et palette.
 * fractDraw(IDrawoptions, IParams): objet pour tracer les mires, orbites, etc (@todo: transparent, superposé au canvas).
 * palette(IPalOptions): lut de 1024 valeurs. @todo: passer à une série de colorNodes V3.
 * paletteEditor: plugIn class, pour l'édition de palette.
 * @todo: Nous avions getPixelColor pour calculer un point - utile ?
 * @todo: doit-on avoir 1024 couleurs, ou 256 couleurs (bitmap sur un octet)
 */
const PAYLOAD_SIZE = 5; // [iter, smooth_iter, z_re, z_im, distance/escape angle]
const LUTSIZE = 1024;
export class cImage {
    parent;
    width;
    height;
    buffer;
    // colors LookUp Table
    lut;
    constructor(parent) {
        this.parent = parent;
        this.width = parent.canvas.width;
        this.height = parent.canvas.height;
        this.buffer = new ImageData(this.width, this.height);
        // LUT de LUTSIZE couleurs x 4 canaux (RGBA) = beaucoup d'octets
        this.lut = new Uint8Array(LUTSIZE * 4);
        // Génération automatique d'une palette par défaut
        this.initDefaultPalette();
    }
    /**
     * Génère une palette arc-en-ciel / bleu-or fluide par défaut
     * Évite l'écran noir si aucun PaletteEditor n'est fourni.
     * @todo 0: récupérer cette palette "Basic" en mode V3=ColorNodes
     */
    initDefaultPalette() {
        for (let i = 0; i < LUTSIZE; i++) {
            const t = i / LUTSIZE;
            const idx = i * 4;
            // Dégradé sinusoidal classique (Bleu -> Cyan -> Or -> Rouge)
            this.lut[idx] = Math.floor(127.5 * (1 + Math.sin(2 * Math.PI * t))); // R
            this.lut[idx + 1] = Math.floor(127.5 * (1 + Math.sin(2 * Math.PI * t + 2))); // G
            this.lut[idx + 2] = Math.floor(127.5 * (1 + Math.sin(2 * Math.PI * t + 4))); // B
            this.lut[idx + 3] = 255; // Alpha
        }
    }
    /**
     * Reçoit une nouvelle LUT de l'extérieur (ex: PaletteEditor)
     */
    updatePalette(lookUpTable) {
        if (!lookUpTable)
            return;
        if (lookUpTable.length === LUTSIZE * 4) {
            this.lut = lookUpTable;
        }
        else {
            // Sécurité si la taille reçue diffère
            this.lut.set(lookUpTable); /** @todo 0: que fait Int8Array.set ? 256-->1024 : la doc dit injecte 1/4. Le code semble injecter 4 fois. */
            this.parent.onUpdate("PALETTE");
        }
    }
    // Reads a point of image.buffer as ColorRGBA
    getAt(pt) {
        const inBounds = pt.x >= 0 && pt.x <= this.width && pt.y >= 0 && pt.y <= this.height;
        if (!inBounds)
            return { r: 0, g: 0, b: 0, a: 128 }; //error
        const pixels = this.buffer.data;
        const index = 4 * (Math.floor(pt.x) + this.width * Math.floor(pt.y));
        const rgba = {
            r: pixels[index],
            g: pixels[index + 1],
            b: pixels[index + 2],
            a: pixels[index + 3]
        };
        return rgba;
    }
    /** Projection du buffer Wasm Float32 vers le buffer d'image Canvas (Uint8ClampedArray)
     */
    reCalcGrid(wasmFloatBuffer, iterMax = this.parent.params.iterMax) {
        const pixels = this.buffer.data;
        const lutSize = this.lut.length / 4;
        for (let i = 0; i < this.width * this.height; i++) {
            const payloadIdx = i * PAYLOAD_SIZE;
            const iter = wasmFloatBuffer[payloadIdx];
            const index = i * 4;
            if (iter >= iterMax) {
                // Intérieur de l'ensemble : NOIR OPAQUE
                pixels[index] = 0;
                pixels[index + 1] = 0;
                pixels[index + 2] = 0;
                pixels[index + 3] = 255;
            }
            else {
                // Extérieur : Mappage sur la LUT via le modulo
                const lutIdx = Math.floor(iter % lutSize) * 4;
                pixels[index] = this.lut[lutIdx];
                pixels[index + 1] = this.lut[lutIdx + 1];
                pixels[index + 2] = this.lut[lutIdx + 2];
                pixels[index + 3] = 255;
            }
        } // no onUpdate !
    }
    /** Rendu de la matrice de distances DEM @deprecated  */
    distToImage(demMatrix, ctx) {
        const H = demMatrix.length;
        const W = demMatrix[0].length;
        const imgData = ctx.createImageData(W, H);
        const data = imgData.data;
        for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
                const dist = demMatrix[y][x];
                const pixelIdx = (y * W + x) * 4;
                if (dist === 0.0) {
                    data[pixelIdx] = 0;
                    data[pixelIdx + 1] = 0;
                    data[pixelIdx + 2] = 0;
                    data[pixelIdx + 3] = 255;
                }
                else {
                    // Normalisation logarithmique pour le rendu de la distance
                    const val = Math.sin(Math.log(dist) * 2.0);
                    const intensity = Math.floor((val + 1.0) * 127.5);
                    data[pixelIdx] = intensity;
                    data[pixelIdx + 1] = Math.floor(intensity * 0.8);
                    data[pixelIdx + 2] = 255 - intensity;
                    data[pixelIdx + 3] = 255;
                }
            }
        }
        return imgData;
    }
}
//# sourceMappingURL=cImage.js.map