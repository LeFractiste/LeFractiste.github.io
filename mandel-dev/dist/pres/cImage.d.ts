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
import { ColorRGBA, PixelPoint, IImage, ITestableGrid, IParent } from "../fractTypes.js";
export declare class cImage implements IImage, ITestableGrid<PixelPoint, ColorRGBA> {
    parent: IParent;
    width: number;
    height: number;
    buffer: ImageData;
    private lut;
    constructor(parent: IParent);
    /**
     * Génère une palette arc-en-ciel / bleu-or fluide par défaut
     * Évite l'écran noir si aucun PaletteEditor n'est fourni.
     * @todo 0: récupérer cette palette "Basic" en mode V3=ColorNodes
     */
    private initDefaultPalette;
    /**
     * Reçoit une nouvelle LUT de l'extérieur (ex: PaletteEditor)
     */
    updatePalette(lookUpTable: Uint8Array): void;
    getAt(pt: PixelPoint): ColorRGBA;
    /** Projection du buffer Wasm Float32 vers le buffer d'image Canvas (Uint8ClampedArray)
     */
    reCalcGrid(wasmFloatBuffer: Float32Array, iterMax?: number): void;
    /** Rendu de la matrice de distances DEM @deprecated  */
    distToImage(demMatrix: number[][], ctx: CanvasRenderingContext2D): ImageData;
}
//# sourceMappingURL=cImage.d.ts.map