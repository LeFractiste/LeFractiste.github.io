/** palette.ts - V2.2 - Copyright LeFractiste  2026
 * Palette - Core data model for color gradients
 * Handles ColorNodes configuration, serialization, and LUT generation.
 */
//console.debug("loading:", "cPalette.ts");
import { APP_DATA } from "../fractTypes.js";
import { hexToRGBA } from "./presHelper.js";
import { PALETTE_DATA } from "../configData.js";
const LUTSIZE = APP_DATA.LUTSIZE;
// #region Class
export class cPalette {
    parent;
    config;
    colorBlk; // used by cPresent.CalcAt, copied from config
    colorClose;
    // lut: use parent.lut !
    constructor(parent) {
        //console.debug("new cPalette " + parent.the_lut[0]);
        this.parent = parent;
        // First try: defaultdata
        this.resetPalette();
        this.config = undefined;
        this.colorBlk = hexToRGBA("#000");
        this.colorClose = hexToRGBA("#fc0");
    }
    // #region initConfig
    // Loads an editable palette
    initConfig(presetName) {
        if (presetName === "default") {
            // Computed palette - not editable !
            this.resetPalette();
        }
        else {
            // Editable palette
            const defaultData = PALETTE_DATA[presetName] || PALETTE_DATA["gold"];
            // create a copy
            this.deserialize(JSON.stringify(defaultData));
            // color conversion
            this.reCalcGrid();
            //console.debug("initConfig  " + this.parent.the_lut[0]);
        }
    }
    // #region initDefaultPalette
    /**
     * Génère une palette arc-en-ciel / bleu-or fluide par défaut
     * Évite l'écran noir si aucun PaletteEditor n'est fourni.
     * @todo 0: récupérer cette palette "Basic" en mode V3=ColorNodes
     */
    resetPalette() {
        const lut = this.parent.the_lut;
        if (lut.length !== LUTSIZE * 4)
            debugger;
        for (let i = 0; i < LUTSIZE; i++) {
            const t = i / LUTSIZE;
            const idx = i * 4;
            // Dégradé sinusoidal classique (Bleu -> Cyan -> Or -> Rouge)
            lut[idx] = Math.floor(127.5 * (1 + Math.sin(2 * Math.PI * t))); // R
            lut[idx + 1] = Math.floor(127.5 * (1 + Math.sin(2 * Math.PI * t + 2))); // G
            lut[idx + 2] = Math.floor(127.5 * (1 + Math.sin(2 * Math.PI * t + 4))); // B
            lut[idx + 3] = 255; // Alpha
        }
        //console.debug("reset Palette:  " + this.parent.the_lut[0]);
    }
    // #region reCalcGrid
    /** Algorithme d'interpolation (Linéaire ou Sinusoïdal type Inigo Quilez) vers une LUT RGB */
    reCalcGrid() {
        if (!this.config) {
            console.warn("reCalcGrid: config undefined");
            return;
        }
        const lut = this.parent.the_lut;
        // color conversion
        this.colorBlk = hexToRGBA(this.config.colorIn);
        this.colorClose = hexToRGBA(this.config.colorNear);
        // recompute the lut based on config (origin: init or from editor)
        for (let i = 0; i < LUTSIZE; i++) {
            const rgb = this.calcAt(i);
            /** @todo 1: integration cImage - coller aux IPalette, colorRGBA, ou UInt rapide... */
            lut[i * 4 + 0] = rgb.r;
            lut[i * 4 + 1] = rgb.g;
            lut[i * 4 + 2] = rgb.b;
            lut[i * 4 + 3] = 255;
        }
        /** @todo 0: update */
        //console.debug("cPalette recalcGrid: " + this.parent.the_lut[0]);
    }
    // #region calcAt
    /** Compute the RGBA color for a normalized position t [0..1] */
    calcAt(index) {
        if (!this.config)
            return this.getAt(index);
        const t = (index % LUTSIZE) / (LUTSIZE - 1); // t=position 0..1
        const nodes = [...this.config.nodes].sort((a, b) => a.position - b.position); /** @todo 0: config doit rester ordonné et gérer sort */
        if (nodes.length < 2)
            throw new Error("Palette: error");
        // Trouver les deux nœuds encadrant t
        let left = nodes[0];
        let right = nodes[nodes.length - 1];
        for (let i = 0; i < nodes.length - 1; i++) {
            if (t >= nodes[i].position && t <= nodes[i + 1].position) {
                left = nodes[i];
                right = nodes[i + 1];
                break;
            }
        }
        if (left === right || right.position === left.position) {
            return hexToRGBA(left.colorHex);
        }
        // Facteur local d'interpolation entre les deux nœuds
        const theta = (t - left.position) / (right.position - left.position);
        // Interpolation linéaire simple (ou application des ondes sinusoïdales si mode 'sine')
        const c1 = hexToRGBA(left.colorHex);
        const c2 = hexToRGBA(right.colorHex);
        const r = Math.round(c1.r + (c2.r - c1.r) * theta);
        const g = Math.round(c1.g + (c2.g - c1.g) * theta);
        const b = Math.round(c1.b + (c2.b - c1.b) * theta);
        /** @todo 1: Implémenter sine aussi */
        return { r: r, g: g, b: b, a: 255 };
    }
    // #region getAt
    // Read the lut data
    getAt(iter) {
        const lut = this.parent.the_lut;
        const indexCol = 4 * (iter % LUTSIZE);
        return {
            r: lut[indexCol + 0],
            g: lut[indexCol + 1],
            b: lut[indexCol + 2],
            a: lut[indexCol + 3]
        };
    }
    // Computes PalIndex data based on iter
    getIndex(iter) {
        const indexCol = iter % LUTSIZE;
        const thetaGlobal = indexCol / LUTSIZE;
        const thetaLocal = 0;
        const leftNodeLocal = 0;
        const rightNodePosition = 0;
        return { thetaGlobal, thetaLocal, leftNodeLocal, rightNodePosition };
    }
    // #region serialize
    // Creates the json string - doesn't save config.
    serialize() {
        return JSON.stringify(this.config);
    }
    // Creates config from json
    deserialize(json) {
        this.config = JSON.parse(json);
    }
}
//# sourceMappingURL=cPalette.js.map