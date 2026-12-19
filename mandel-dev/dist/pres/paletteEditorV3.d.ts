/** paletteEditorV3.ts - V2.1 - Copyright LeFractiste 2026
 * V.2.1: spec = interface sympa, intuitive, facile.
 * @spec
 * L'éditeur de palette propose une suite de ColorNodes éditables en bas d'écran.
 * Edition de ColorNodes(position) : exploite HTMLInputElement<Color>, avec 0 <= position < 1, ordonnés.
 * PLug-in: l'éditeur s'injecte dans un HTMLElement (renderUI), et se met à jour, via le setter isDirty=true.
 * Calcul de palette (lut): LUTSIZE=256 couleurs, en interpolation linéaire or sinus.
 * Interaction: le parent est appDev. Idéalement, le parent devrait être cImage.
 * @todo 0: bug. OnChange n'injecte pas la palette. (redéplacé onChange. Créer branche et recompiler).
 * @todfo 0: bug - l'édition de couleur en RGB incompatible du clavier -une seule touche=out
 * @todo 1: trouver interface couleurs Iter DEM continue. Pas facile à définir ! color=f(iter, DEM(pixelSize, pixelClose), lut(nodes), UX effect).
 * @todo 2: en mode Edit, aller cliquer sur cFract pour éditer un point. Défi: placer les ColorNodes sur un externalRay.
 * @todo 3: à la fin, refactoring pour avoir des morceaux de 150 lignes maxi (src/pres/* : cImage, paletteEditorV3, paletteData, presHelper, presTypes)
 *
 * Effets de bord:
 * @todo 1: ajouter un bouton "mode" pour passer un cFract en mode Edit.
 * @todo 1: passer à un parent pres unique, qui intègre cImage, palette=lut et en mode Edit, un Editor ?
 * @todo 2: ajouter à cFract la possibilité d'injecter lut depuis mandel à Julia.
 * @todo 2: comment passer "T" à tout le code ? (via var T:cTest dans fractTypes ?)
 */
import { cPalette } from "../pres/cPalette.js";
import { IPaletteEditor, PalCallback, IPersistable } from "../fractTypes.js";
/** Super editeur de palette ! */
export declare class PaletteEditorV3 implements IPaletteEditor, IPersistable {
    container: HTMLElement;
    private palette;
    lut: Uint8Array;
    private selectedNodeId;
    onChange: PalCallback | null;
    constructor(containerId: string, palette: cPalette);
    initCallback(onChange: PalCallback): void;
    private isDirty;
    /** @deprecated use palette.serialize*/
    serialize(): string;
    /** @deprecated */
    deserialize(json: string): void;
    /** Génère le HTML minimaliste de l'éditeur
     *  @todo 1: édition de colorNode.color par popup sur handle voire un pixel de cFract
     *  @todo 2: si édition, travailler sur palette "User" - sauvegarder = ajouter UserI I=1..3 */
    private renderUI;
    private bindDOMEvents;
    /** Update the gradient bar and draw cursors
     * @todo 1: add the possibility to move left-right the cursor, moving position, keeping color, with isDirty. Delete if dragged up/down. Lock 0+ and 1.
     * @todo 2: add the blackColorNode and closeColor edit option, at 0- position. To comply to interface IPalOptions.
     */
    private updateGradientVisual;
    private showInspector;
    /** Algorithme d'interpolation (Linéaire ou Sinusoïdal type Inigo Quilez) vers une LUT RGB */
    rebuildLUT(): void;
    /** Calcule la palette couleur RVB pour une position normalisée t [0..1] */
    reCalcGrid(t: number): [number, number, number];
}
//# sourceMappingURL=paletteEditorV3.d.ts.map