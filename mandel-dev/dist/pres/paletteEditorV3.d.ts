import { IPaletteEditor, PalCallback } from "../fractTypes.js";
/** @todo 2: fichiers: après tests, redécouper le code des fichiers presentation */
/** @todo 1: créer interface IUXclass<parent> new(parent, HTMLElement), init(cb), onChange */
/** Super editeur de palette ! */
export declare class PaletteEditorV3 implements IPaletteEditor {
    container: HTMLElement;
    private config;
    lut: Uint8Array;
    private selectedNodeId;
    private _isDirty;
    onChange: PalCallback | null;
    constructor(containerId: string);
    init(onChange: PalCallback): void;
    get isDirty(): boolean;
    set isDirty(value: boolean);
    /** Génère le HTML minimaliste de l'éditeur
     *  @todo 1: édition de colorNode.color par popup sur handle voire un pixel de cFract
     *  @todo 2: si édition, travailler sur palette "User" - sauvegarder = ajouter UserI I=1..3 */
    private renderUI;
    private bindDOMEvents;
    /** Update the gradient bar and draw cursors */
    private updateGradientVisual;
    private showInspector;
    /** Algorithme d'interpolation (Linéaire ou Sinusoïdal type Inigo Quilez) vers une LUT 256 RGB */
    rebuildLUT(): void;
    /** Calcule la couleur RVB pour une position normalisée t [0..1] */
    private evaluatePalette;
    /** Color helper: conversion hex string to rgb @todo 0: colorHandler.ts */
    private hexToRgb;
}
//# sourceMappingURL=paletteEditorV3.d.ts.map