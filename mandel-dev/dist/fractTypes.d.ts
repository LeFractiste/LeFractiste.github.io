/** Helper pour cFract & assistance LLM : définit les interfaces de l'application.
 * @todo 1: trop gros déjà ! (analyser si on peut rétrocéder les sous-interfaces aux fichiers des sous-classes)
 * @todo 2: supprimer les accès perturbants (pour la console, pour le recalcul...)
 * @todo 2: définir les interfaces associées au code Rust et aux calculs distribués partout, y compris les outputs (distance/potential -> palette)
 * V1.1: homogène et global / complet  / appliqué - et bouge !
 * intégré params.isJulia à la place de typeName
 * intégré ITestable
 * V1.0: homogène et global
 * Accès des sous-classes via IParent et IParams. Eviter les accès profonds !
 */
export interface CardOptions {
    cardId: string;
    type?: FractType;
    width?: number;
    height?: number;
    showControls?: boolean;
    showStatusBar?: boolean;
}
export declare const APP_DATA: {
    /** // Payload=5: [iter, iterSmooth, zN_re, zN_im, distance/escape angle] */
    PAYLOAD_SIZE: number;
    /** LUTSIZE - number of colors - lut.length:LUTSIZE*4 */
    LUTSIZE: number;
    small_diameter: number;
    handle_diameter: number;
    cardDefault: CardOptions;
    configDefault: PresentConfig;
};
export interface AppVersionInfo {
    version: string;
    buildDate: string;
    gitTag: string;
    environment: string;
}
export type ErrorLevel = "OK" | "WARN" | "ERROR" | "STOP";
export type LogLevel = "ALL" | "NOTRACE" | "NOLOG" | "NOWARN";
export interface ILogger {
    set loggerElement(el: HTMLElement | null);
    userInfo(shortMsg: string): void;
    log(consoleMsg: string): void;
}
export interface IDataLogger {
    set dataElement(el: HTMLElement | null);
    data(shortMsg: string): void;
}
export interface ITaskTrack {
    id: string;
    type: "TODO" | "WIP" | "DONE";
    description: string;
    file?: string;
}
export interface IVersionHistory {
    version: string;
    objective: string;
    done: string;
}
/** Point in Complex plane - Limit: JS precision is 32 bits
 */
export interface ComplexPoint {
    re: number;
    im: number;
}
/** Canvas or screen coordinates, y positive down
 * Not always an integer (math.round), nor inBound */
export interface PixelPoint {
    x: number;
    y: number;
}
export type FractType = "MAIN" | "MANDELBROT" | "JULIA";
export type CalcMode = "DIRECT" | "DEM";
export type AppInfo = (msg: string) => void;
/** Defines the shared parameters
 * @todo 2: add width/height and r2max/iterMax
 * */
export interface IAlgoParams {
    readonly isJulia: boolean;
    readonly iterMax: number;
    r2Max: number;
    readonly juliaC: ComplexPoint;
    readonly dirty: boolean;
    setJuliaC(juliaC: ComplexPoint): void;
    setDirty(value: boolean): void;
}
export interface IViewportParams {
    readonly center: ComplexPoint;
    dia: number;
    size: PixelPoint;
    angleDeg?: number;
    get aspectRatio(): number;
    get span(): ComplexPoint;
    setCenter(c: ComplexPoint): void;
    pix2c(pix: PixelPoint): ComplexPoint;
    c2pix(c: ComplexPoint): PixelPoint;
    getPixelSize(pix?: PixelPoint): number;
    updateFromQuery(query: QueryParams): void;
}
export type QueryParams = {
    typeName: string;
    re: number;
    im: number;
    dia: number;
};
export interface IParams extends IViewportParams, IAlgoParams, PointerEventCallbacks {
}
export interface IApp extends ITestableClass {
    autoTest(): boolean;
    data(msg: string): void;
}
/** Interface d'accès minimal au moteur cFract (parent)
 * @todo 1: move functions to params !
 */
export interface IFract extends ILogger, ITestableClass {
    params: IParams;
    calc: ICalc;
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    present: IPresent;
    cDeep: ComplexPoint;
    orbit?: ComplexPoint[];
    palette?: {
        orbitColor?: string;
        trajectoryColor?: string;
        pointColor?: string;
    };
    initFract(paletteLut: Uint8Array | null | undefined, noEvents?: boolean): void;
    onUpdate(origin: UpdateOrigin): void;
}
/** Interface contract for persistence across application components */
export interface IPersistable {
    serialize(): string;
    deserialize(json: string): void;
}
export type TestableFun<In, Out> = (input: In) => Out;
export interface ITestableClass {
    autoTest(): boolean;
}
export interface ITestableGrid<Index, Out> {
    autoTest?(): boolean;
    getAt(index: Index): Out;
    setAt?(index: Index, value: Out): void;
}
export interface ICalc extends ITestableGrid<PixelPoint, CalcOut> {
    calcCount: number;
    calcBuffer: Float32Array;
    wasmActive: boolean;
    initEngine(): void;
    calcIter(c: ComplexPoint, IterMax: number): number;
    calcOrbit(c: ComplexPoint, IterMax: number): ComplexPoint[];
    reCalcGrid(): void;
}
export interface CalcOut {
    iter: number;
    iterSmooth?: number;
    zN?: ComplexPoint;
    dist: number;
}
/** Types de trajectoires/collections pour adapter le mode de dessin */
export type TrajectoryType = "extRay" | "orbit" | "minibrots";
/** Interface générique pour le déplacement et le rendu d'une trajectoire */
export interface Trajectory {
    current: ComplexPoint;
    type: TrajectoryType;
    points?: ComplexPoint[];
    parent?: IFract;
    moveAlong?(stepSize: number, field: (p: ComplexPoint) => ComplexPoint): ComplexPoint;
    draw?(options?: IDrawOptions): void;
}
/** Calcul d'external ray */
export interface ExternalRayConfig {
    angle: number;
    maxIter: number;
    bailout: number;
}
/** Analyse de point */
export interface PointAnalysisResult {
    cDeep: ComplexPoint;
    escaped: boolean;
    iterations: number;
    period: number;
    demDistance?: number;
    externalAngle?: number;
    lambda?: number;
    scaleFactor?: number;
    angleAntenna?: number;
}
export type AppMode = "PAN_ZOOM" | "ZOONORAMA_EXPLORE" | "EXTERNAL_RAY" | "PALETTE_EDIT";
export type UpdateOrigin = "PARAMS" | "CALC" | "PALETTE" | "DRAW" | "KO";
export interface AppState {
    currentMode: AppMode;
    isDirty: boolean;
    overlayDirty: boolean;
    selectedPoint?: ComplexPoint;
    lockedPoint?: ComplexPoint;
    deepAnchor?: ComplexPoint;
}
export type UserActionType = "NAVIGATE_PAN" | "NAVIGATE_ZOOM" | "SELECT_POINT" | "DRAG_HANDLE" | "SWITCH_MODE" | "TRIGGER_ANALYSIS";
export interface UserCommand {
    type: UserActionType;
    payload?: any;
}
/** Contrat du Gestionnaire d'Événements : EventRouterCallBacks
 * todo 2: rendre cohérent - tout en pix, avec pC optionnel ou non fourni, à calculer par le callback ?)
 * todo 2: ajouter la rotation: roller+right click / two fingers rotation / angles entiers à ajouter à URL
 */
export interface PointerEventCallbacks {
    onHover?: (pPx: PixelPoint) => void;
    onClick?: (pPx: PixelPoint) => void;
    onZoom?: (centerPx: PixelPoint, factor: number) => void;
    onDrag?: (deltaPx: PixelPoint) => void;
    onRotate?: (centerPx: PixelPoint, angle: number) => void;
    onReset?: () => void;
}
/** Contrat du Gestionnaire d'Événements / InputRouter */
export interface IPointerRouter {
    canvasEl: HTMLCanvasElement;
    bindDOMEvents: (cb: PointerEventCallbacks, resetBtn: HTMLElement) => void;
}
/** reserved */
export interface IIHandlesRouter extends IPointerRouter {
    handles: InteractiveHandle[];
    activeMode: AppMode;
    registerHandle: (handle: InteractiveHandle) => void;
    dispatch: (command: UserCommand) => void;
}
/** Contrat de perception pour l'Agent d' Exploration
 * @todo 2: définir des types pour les sorties ? */
export interface IAgentVision {
    /** 1. Mesure le potentiel/gradient local pour détecter le centre du filament */
    getPotentialGradient(c: ComplexPoint): {
        gradRe: number;
        gradIm: number;
        dist: number;
    };
    /** 2. Détecte la période locale du motif en S (cycle limite) */
    detectLocalPeriod(c: ComplexPoint, maxIter: number): {
        period: number;
        stability: number;
    };
    /** 3. Trouve le centre exact du minibrot / point fixe de Julia le plus proche via Newton 2D */
    findLocalAttractor(cInit: ComplexPoint, period: number): ComplexPoint;
}
export interface IFractCardIds {
    cardId: string;
    canvasId: string;
    statusId: string;
    resetId: string;
}
export interface IFractCard {
    isOk: boolean;
    cardEl: HTMLElement;
    canvasEl: HTMLCanvasElement;
    resetEl: HTMLElement;
    statusEl: HTMLElement;
}
export interface IPresent {
    width: number;
    height: number;
    imageBuffer: ImageData;
    the_lut: Uint8Array;
    palette: IPalette;
    config: PresentConfig;
    initPalette(paletteName?: string): void;
    updatePalette(lookUpTable: Uint8Array): void;
    reCalcGrid(wasmFloatBuffer: Float32Array, maxIter?: number): void;
    calcAt(iter: number, pixDist: number, iterMax: number): ColorRGBA;
    getAt(pix: PixelPoint): ColorRGBA;
}
export interface PresentConfig {
    paletteName: string;
    distCorrection: number;
    pixelsClose: number;
    cycles: number;
    phase: number;
    frequency?: number;
}
export type DrawType = "continuous" | "points" | "groupedPoints";
export interface IDrawOverlay {
    drawReticle(pix: PixelPoint): void;
    drawFixedPointsOverlay(fixedPoints: ComplexPoint[]): void;
    drawComplexPath(points: ComplexPoint[], options: IDrawOptions): void;
}
/** Options de dessin optionnelles qui surchargent celles du parent */
export interface IDrawOptions {
    lineColor: string;
    lineWidth: number;
    showPoints: boolean;
    fillStyle?: string;
    pointSize?: number;
    pointColor?: string;
}
export type HandleType = "cDeep" | "zoonoramaA" | "zoonoramaB" | "paletteNode";
/** Object for mouse interaction */
export interface InteractiveHandle {
    id: string;
    type: HandleType;
    posPix: PixelPoint;
    posC?: ComplexPoint;
    radiusPx: number;
    color: string;
    isDragged: boolean;
    onDrag?: (newC: ComplexPoint) => void;
}
export interface ColorRGBA {
    r: number;
    g: number;
    b: number;
    a: number;
}
/** Représente un nœud (stop) coloré dans l'éditeur de gradient */
export interface ColorNode {
    id?: string;
    position: number;
    colorHex: string;
    transitionTo?: "smooth" | "sine180" | "linear" | "sin90" | "cos90" | "step" | "hidden";
}
export type PalCallback = (lut: Uint8Array) => void;
/** @deprecated Options de palette continue */
export interface IPalOptions {
    cyclesH: number;
    cyclesS: number;
    cyclesV: number;
    phaseH: number;
    offsetV: number;
    size: number;
}
/** Configuration complète de la palette (Hybride Nœuds + Sinusoïdes style Inigo Quilez) */
export interface PaletteConfig {
    name: string;
    nodes: ColorNode[];
    colorIn: string;
    colorNear: string;
}
/** Helper de calcul de palette  */
export interface PalIndex {
    thetaGlobal: number;
    thetaLocal: number;
    leftNodeLocal: number;
    rightNodePosition: number;
}
export interface IPalette extends ITestableGrid<number, ColorRGBA> {
    config?: PaletteConfig;
    calcAt(index: number): ColorRGBA;
    initConfig(presetName: string): void;
}
export interface IControlPoint extends PointerEventCallbacks {
    colorStr: string;
    diameter: number;
    movingLine: PixelPoint[];
    index: number;
    onDrag: (deltaPix: PixelPoint) => void;
    onClick: () => void;
    draw(): void;
    set display(text: string);
}
/** Paramètres de cartographie pour fusionner smoothIter et DEM en un seul number [0..1] */
export interface MappingScaleConfig {
    maxIterations: number;
    demWeight: number;
    smoothWeight: number;
    colorCycleSpeed: number;
}
/** Réglages globaux de post-traitement GPU (Contraste, Halo, Détails) */
export interface PostProcessingConfig {
    brightness: number;
    contrast: number;
    gamma: number;
    glowRadius: number;
}
/** État visuel global injecté dans le rendu de la fractale */
export interface FractalVisualState {
    palette: PaletteConfig;
    mapping: MappingScaleConfig;
    postProcess: PostProcessingConfig;
}
export interface IPaletteEditor {
    container: HTMLElement;
    options?: IPalOptions;
    lut: Uint8Array;
    onChange: PalCallback | null;
}
//# sourceMappingURL=fractTypes.d.ts.map