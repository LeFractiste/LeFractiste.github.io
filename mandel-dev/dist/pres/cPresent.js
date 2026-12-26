/** cImage.ts - V1.1 - Copyright LeFractiste 2026
 * * @spec: interface de couleurs continue.
 *  1. Continue sous zoom. Si calcul direct, les plages de iter sont: 5-100 (départ). 200-400 (standard). 500-1000 / 2000 (deep).
 *  2. Si calcul de distance, DEM va de +/- 2 à 0  (très petit: comparer à la taille pixel  -pixelClose = 3 à 10).
 *  3. Continue auprès de la fractale,  en mode hybride (direct+DEM) - transition: continuous colors - CloseColor = DEM=10 pixels - BlackColor (IterMax)
 *  4. Le calcul de cImage doit être rapide (@todo 2: shader en webGL plus tard).
 *  5. Doit éventuellement permettre d'autres effets. Exemple: modifier closeColor selon l'angle autour du centre du miniBrot ?
 * V1.0: Gestionnaire de buffer d'image et de LUT (LookUp Table) autonome
 * @todo V2.0: passer à classe Presentation, qui intègre:
 * cImage: Gestionnaire d'image, agnostique du contenu - reçoit ses buffers de Wasm et palette.
 * fractDraw(IDrawoptions, IParams): objet pour tracer les mires, orbites, etc (@todo: transparent, superposé au canvas).
 * palette(IPalOptions): lut de 1024 valeurs. @todo: passer à une série de colorNodes V3.
 * paletteEditor: plugIn class, pour l'édition de palette.
 * @todo: Nous avions getPixelColor pour calculer un point - utile ?
 * @todo: doit-on avoir 1024 couleurs, ou 256 couleurs (bitmap sur un octet)
 */
// #region import
//console.debug("loading:", "cPres.ts");
import { cPalette } from "../pres/cPalette.js";
import { darken } from "../pres/presHelper.js";
import { APP_DATA } from "../fractTypes.js";
const LUTSIZE = APP_DATA.LUTSIZE;
const PAYLOAD_SIZE = APP_DATA.PAYLOAD_SIZE;
// #region - class cPresent
// cPresent: cFract display manager class
export class cPresent {
    parent;
    width;
    height;
    imageBuffer;
    palette;
    config;
    // colors LookUp Table
    the_lut;
    pixelsBlkDist; //for calcAt: to extend colorBlk
    pixelsCloseDist; //for calcAt: limit for colorClose
    constructor(parent) {
        //console.debug("new cPresent");
        this.parent = parent;
        this.width = parent.canvas.width;
        this.height = parent.canvas.height;
        this.imageBuffer = new ImageData(this.width, this.height);
        this.config = APP_DATA.configDefault;
        this.config.paletteName = "default"; //for debug
        // LUT de LUTSIZE couleurs x 4 canaux (RGBA)
        this.the_lut = new Uint8Array(LUTSIZE * 4);
        // Initialize la LUT
        this.palette = new cPalette(this);
        this.pixelsBlkDist = this.parent.params.getPixelSize() * this.config.distCorrection;
        this.pixelsCloseDist = this.config.pixelsClose * this.pixelsBlkDist;
    }
    // #region initPalette
    // Initialisation complémentaire, par une palette pré-enregistrée
    initPalette(paletteName = APP_DATA.configDefault.paletteName) {
        //console.debug("cPresent.initPalette  " + this.the_lut[0]);
        this.config.paletteName = paletteName;
        this.palette.initConfig(paletteName);
    }
    // #region updatePalette
    /**
     * Reçoit une nouvelle LUT de l'extérieur (ex: PaletteEditor)
     */
    updatePalette(lookUpTable) {
        //console.debug("updataPalette");
        if (!lookUpTable)
            return;
        if (lookUpTable.length === LUTSIZE * 4) {
            this.the_lut = lookUpTable;
        }
        else {
            // Sécurité si la taille reçue diffère
            console.warn("updatePalette: Incorrect lut size");
            this.the_lut.set(lookUpTable); /** @todo 0: que fait Int8Array.set ? 256-->1024 : la doc dit injecte 1/4. Le code semble injecter 4 fois. */
            // rendering
            this.parent.onUpdate("PALETTE"); // in return, parent calls reCalcGrid
        }
    }
    // #region getAt
    // Reads a point of image.buffer as ColorRGBA
    getAt(pt) {
        const inBounds = pt.x >= 0 && pt.x < this.width && pt.y >= 0 && pt.y < this.height; // < is correct!
        if (!inBounds)
            return { r: 0, g: 0, b: 0, a: 128 }; //error
        const pixels = this.imageBuffer.data;
        const index = 4 * (Math.floor(pt.x) + this.width * Math.floor(pt.y));
        const rgba = {
            r: pixels[index],
            g: pixels[index + 1],
            b: pixels[index + 2],
            a: pixels[index + 3]
        };
        return rgba;
    }
    // #region RecalcGrid
    /** Projection du buffer Wasm Float32 vers le buffer d'image Canvas (Uint8ClampedArray)
     */
    reCalcGrid(wasmFloatBuffer, iterMax = this.parent.params.iterMax) {
        //console.debug("cPresent.reCalcGrid");
        const pixels = this.imageBuffer.data;
        this.pixelsBlkDist = this.parent.params.getPixelSize();
        this.pixelsCloseDist = this.config.pixelsClose * this.pixelsBlkDist;
        for (let pixIndex = 0; pixIndex < this.width * this.height; pixIndex++) {
            const payloadIdx = pixIndex * PAYLOAD_SIZE;
            const iter = wasmFloatBuffer[payloadIdx];
            const pixDist = wasmFloatBuffer[payloadIdx + 4];
            const color = this.calcAt(iter, pixDist, iterMax); // send dist later ! one variable !
            const index = pixIndex * 4;
            pixels[index] = color.r;
            pixels[index + 1] = color.g;
            pixels[index + 2] = color.b;
            pixels[index + 3] = color.a;
        }
    }
    // #region CalcAt
    // Color related to a given fractal iteration
    calcAt(iter, dist, iterMax = this.parent.params.iterMax) {
        // interior
        if (iter >= iterMax)
            // Intérieur de l'ensemble : NOIR OPAQUE
            return this.palette.colorBlk;
        // Extérieur : Mappage sur la LUT via le modulo
        const lutIdx = Math.floor(iter % LUTSIZE) * 4;
        const color = {
            r: this.the_lut[lutIdx],
            g: this.the_lut[lutIdx + 1],
            b: this.the_lut[lutIdx + 2],
            a: 255
        };
        // close
        if (dist < this.pixelsCloseDist)
            if (dist <= this.pixelsBlkDist)
                // darken
                return darken(color, 1.5);
            else
                return darken(color, -1.5); /** @todo redo this test ! */
        return color;
    } // no onUpdate !
    // #region  distToImage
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
//# sourceMappingURL=cPresent.js.map