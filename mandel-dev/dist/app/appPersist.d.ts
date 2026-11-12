/** Infrastructure class: test for PaletteEditor
 * @todo 1: in work - add params & type */
import { PaletteConfig } from "../fractTypes.js";
export interface VisitorContact {
    name: string;
    email: string;
    favoritePalette: string;
    date: string;
}
export declare class AppPersist {
    private static KEY_CUSTOM_PALETTES;
    static savePalette(config: PaletteConfig): void;
    static loadAllCustom(): Record<string, PaletteConfig>;
}
export declare class PersistenceService {
    private static STORAGE_KEY_PALETTES;
    private static STORAGE_KEY_VISITORS;
    static saveCustomPalette(name: string, config: PaletteConfig): void;
    static getCustomPalettes(): Record<string, PaletteConfig>;
    static registerVisitor(name: string, email: string, paletteName: string): void;
    static exportDataAsJson(): string;
}
//# sourceMappingURL=appPersist.d.ts.map