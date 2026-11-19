import { ComplexPoint, PixelPoint, IParent, CalcMode, ICalc, CalcOut } from "../fractTypes.js";
/** cFractCalc: Expose compute algorithms and Wasm bridge */
export declare class cFractCalc implements ICalc {
    private parent;
    private options;
    private isBusy;
    autoCalc: boolean;
    calcCount: number;
    mode: CalcMode;
    private wasmEngine;
    private wasmMemory;
    private _calcBuffer;
    constructor(parent: IParent);
    initEngine(): Promise<void>;
    get wasmActive(): boolean;
    get calcBuffer(): Float32Array;
    get RustCalcMode(): number;
    /** Try set calcMode, return true if changed */
    trySetCalcMode(mode: CalcMode): boolean;
    /** Calcul d'orbite z(n+1):= z^2 + c
     * @todo 2: déléguer iter au Wasm */
    calcIter(z0: ComplexPoint, maxIter?: number): number;
    getAt(pt: PixelPoint): CalcOut;
    reCalcGrid(): void;
    /** Fallback du calcul : lent...
     * pas optimisé pour mandel ou julia, ni zx*zx, pas de DEM (trySetCalcMode=DIRECT)
     */
    private calcFull_Direct_FallBack;
    computeWasmPayload(): void;
    /** Calcul d'orbite z(n+1):= z^2 + c
     * @todo: déléguer au Wasm
     * // return this.wasmEngine.compute_orbit_array(
          z0.re, z0.im, c.re, c.im, maxIter); */
    calcOrbit(z0: ComplexPoint, maxIter?: number): ComplexPoint[];
}
//# sourceMappingURL=cFractCalc.d.ts.map