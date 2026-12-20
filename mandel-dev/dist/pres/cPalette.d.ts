/** palette.ts - V2.2 - Copyright LeFractiste  2026
 * Palette - Core data model for color gradients
 * Handles ColorNodes configuration, serialization, and LUT generation.
 */
import { PaletteConfig, IPalette, ColorRGBA, ITestableGrid, IPersistable, IPresent, PalIndex } from "../fractTypes.js";
export declare class cPalette implements IPalette, IPersistable, ITestableGrid<number, ColorRGBA> {
    private parent;
    config?: PaletteConfig;
    colorBlk: ColorRGBA;
    colorClose: ColorRGBA;
    constructor(parent: IPresent);
    initConfig(presetName: string): void;
    /**
     * Génère une palette arc-en-ciel / bleu-or fluide par défaut
     * Évite l'écran noir si aucun PaletteEditor n'est fourni.
     * @todo 0: récupérer cette palette "Basic" en mode V3=ColorNodes
     */
    private resetPalette;
    /** Algorithme d'interpolation (Linéaire ou Sinusoïdal type Inigo Quilez) vers une LUT RGB */
    reCalcGrid(): void;
    /** Compute the RGBA color for a normalized position t [0..1] */
    calcAt(index: number): ColorRGBA;
    getAt(iter: number): ColorRGBA;
    getIndex(iter: number): PalIndex;
    serialize(): string;
    deserialize(json: string): void;
}
//# sourceMappingURL=cPalette.d.ts.map