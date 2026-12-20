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
import { cPalette } from "../pres/cPalette.js";
import { ColorRGBA, PixelPoint, IPresent, PresentConfig, ITestableGrid, IFract } from "../fractTypes.js";
export declare class cPresent implements IPresent, ITestableGrid<PixelPoint, ColorRGBA> {
    parent: IFract;
    width: number;
    height: number;
    imageBuffer: ImageData;
    palette: cPalette;
    config: PresentConfig;
    the_lut: Uint8Array;
    private pixelsBlkDist;
    private pixelsCloseDist;
    constructor(parent: IFract);
    initPalette(paletteName?: string): void;
    /**
     * Reçoit une nouvelle LUT de l'extérieur (ex: PaletteEditor)
     */
    updatePalette(lookUpTable: Uint8Array): void;
    getAt(pt: PixelPoint): ColorRGBA;
    /** Projection du buffer Wasm Float32 vers le buffer d'image Canvas (Uint8ClampedArray)
     */
    reCalcGrid(wasmFloatBuffer: Float32Array, iterMax?: number): void;
    calcAt(iter: number, dist: number, iterMax?: number): ColorRGBA;
    /** Rendu de la matrice de distances DEM @deprecated  */
    distToImage(demMatrix: number[][], ctx: CanvasRenderingContext2D): ImageData;
}
//# sourceMappingURL=cPresent.d.ts.map