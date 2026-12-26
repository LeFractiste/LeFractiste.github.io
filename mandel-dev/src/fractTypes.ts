// src/fractTypes.ts - V1.2 - copyright LeFractiste 2026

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

// #region Coding

// CardOptions: options for cFract-card (HTML container)
export interface CardOptions {
  cardId: string;
  type?: FractType;
  width?: number;
  height?: number;
  showControls?: boolean; //non implémenté?
  showStatusBar?: boolean; //true
}

export const APP_DATA = {
  /** // Payload=5: [iter, iterSmooth, zN_re, zN_im, distance/escape angle] */
  PAYLOAD_SIZE: 5,
  /** LUTSIZE - number of colors - lut.length:LUTSIZE*4 */
  LUTSIZE: 256, //nice: 256, debug: 32 or 64
  small_diameter: 10,
  handle_diameter: 20,
  cardDefault: {
    cardId: "mandel",
    type: "MANDELBROT",
    width: 400,
    height: 300,
    showControls: true,
    showStatusBar: true
  } as CardOptions,
  configDefault: {
    paletteName: "gold",
    distCorrection: 0.1, //0.05  // to be defined later!
    pixelsClose: 2,
    // frequency: 1.0; // Fréquence globale des ondes de couleur
    cycles: 4,
    phase: 0
  } as PresentConfig
};

// Gestion de version
export interface AppVersionInfo {
  version: string;
  buildDate: string;
  gitTag: string;
  environment: string;
}

// Error levels for code and tests
export type ErrorLevel = "OK" | "WARN" | "ERROR" | "STOP";
// Log levels : ALL, NOTRACE, NOLOG, NOWARN
export type LogLevel = "ALL" | "NOTRACE" | "NOLOG" | "NOWARN";
// ILogger
export interface ILogger {
  set loggerElement(el: HTMLElement | null);
  userInfo(shortMsg: string): void;
  log(consoleMsg: string): void;
}

export interface IDataLogger {
  set dataElement(el: HTMLElement | null);
  data(shortMsg: string): void;
}

// Pour suivi local (Todo / Done) spécifique à la branche courante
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

// #region Bases

/** Point in Complex plane - Limit: JS precision is 32 bits
 */
export interface ComplexPoint {
  re: number;
  im: number;
}
/** Canvas or screen coordinates, y positive down
 * Not always an integer (math.round), nor inBound */
export interface PixelPoint {
  x: number; // integer?
  y: number; // integer?
}

// Classes - Main est le Mandelbrot d'analyse, avec les objets Julia + analyse / palette associés
export type FractType = "MAIN" | "MANDELBROT" | "JULIA";
// Computation mode, handled by cFractCalc
export type CalcMode = "DIRECT" | "DEM"; // todo 2+3: | "Hybrid" | "QuadHybrid" | "BigNumQH";
export type AppInfo = (msg: string) => void;

// #region IParams

/** Defines the shared parameters
 * @todo 2: add width/height and r2max/iterMax
 * */
export interface IAlgoParams {
  //type: string; //inutile: if (Param.JuliaC) {type="JULIA";}
  //typeName: string;
  readonly isJulia: boolean;
  readonly iterMax: number; // make automatic
  r2Max: number;
  readonly juliaC: ComplexPoint; //defined for Julia and MandelMain. Undefined for Mandelbrot set
  // Used for auto recalc
  readonly dirty: boolean; //for asynchroneous recalc
  setJuliaC(juliaC: ComplexPoint): void;
  setDirty(value: boolean): void;
}

export interface IViewportParams {
  readonly center: ComplexPoint; // centre of image
  dia: number; //diameter represented around centre.re //@todo 2: depending on min(W,H)
  size: PixelPoint; //computed window x=width (to right), y=height (to bottom)
  angleDeg?: number; //rotation around re axis //@todo: not implemented
  get aspectRatio(): number; //canvas width/heigth
  get span(): ComplexPoint; // Propriété calculée
  //pixelVector2c?: ComplexPoint; // pix2c(deltax, deltay);
  setCenter(c: ComplexPoint): void;
  pix2c(pix: PixelPoint): ComplexPoint;
  c2pix(c: ComplexPoint): PixelPoint;
  getPixelSize(pix?: PixelPoint): number;
  updateFromQuery(query: QueryParams): void;
}

// QueryParams: data for URL (Mandelbrot only) - subset of IParams
export type QueryParams = {
  typeName: string; //Mandelbrot!
  re: number;
  im: number;
  dia: number;
  //pal?: string; //à faire: nom de palette
};

// Interface d'accès externe aux paramètres
export interface IParams extends IViewportParams, IAlgoParams, PointerEventCallbacks {}

// #region IApp

export interface IApp extends ITestableClass {
  autoTest(): boolean;
  data(msg: string): void;
}

// #region IFract

/** Interface d'accès minimal au moteur cFract (parent)
 * @todo 1: move functions to params !
 */
export interface IFract extends ILogger, ITestableClass {
  // Graphisme
  params: IParams;
  calc: ICalc;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  present: IPresent;
  cDeep: ComplexPoint; // point of interest
  orbit?: ComplexPoint[]; // orbit of that point
  palette?: {
    orbitColor?: string;
    trajectoryColor?: string;
    pointColor?: string;
  };
  initFract(paletteLut: Uint8Array | null | undefined, noEvents?: boolean): void;
  onUpdate(origin: UpdateOrigin): void;
  //updateStatusBar(c: ComplexPoint, px: number, py: number): void;  // moved to T: cTest
  //classConsole(msg: string): void;
  // orbit
}

// #region DATA

/** Interface contract for persistence across application components */
export interface IPersistable {
  serialize(): string; // Exports state as JSON string
  deserialize(json: string): void; // Restores state from JSON string
}

// #region test

// Interface testable, to be implemented by classes
export type TestableFun<In, Out> = (input: In) => Out;

// Ability fora class to send data to console or UX
export interface ITestableClass {
  autoTest(): boolean;
}

// Interface globale pour composant testable (image, calc, wasmBuffer, palette)
export interface ITestableGrid<Index, Out> {
  autoTest?(): boolean;
  getAt(index: Index): Out;
  setAt?(index: Index, value: Out): void;
  // reCalcGrid(): void;
}

// #region Calc

// ICalc: interface de calcul - cFract à un accès plus grand
export interface ICalc extends ITestableGrid<PixelPoint, CalcOut> {
  calcCount: number;
  calcBuffer: Float32Array;
  wasmActive: boolean;
  initEngine(): void;
  calcIter(c: ComplexPoint, IterMax: number): number;
  calcOrbit(c: ComplexPoint, IterMax: number): ComplexPoint[];
  reCalcGrid(): void;
  // getAt, CalcAt()
}

// CalcOut: to read payload data
export interface CalcOut {
  iter: number;
  iterSmooth?: number;
  zN?: ComplexPoint;
  dist: number;
}

// #end region
// #region Analysis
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

// Valeur mémorisée de calcul à définir (intégrer DEM dedans)
/* type ou class IterSmooth : number {
} /**/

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
// #end region
// #region StateMachine

// App: mode à revoir ?
export type AppMode = "PAN_ZOOM" | "ZOONORAMA_EXPLORE" | "EXTERNAL_RAY" | "PALETTE_EDIT";

// Update state machine : origins
export type UpdateOrigin = "PARAMS" | "CALC" | "PALETTE" | "DRAW" | "KO";

//export type ErrorLevel = "OK" | "WARNING" | "ERROR";
//export type LogLevel = "ALL" | "NOTRACE" | "NOLOG" | "NOWARN";

export interface AppState {
  currentMode: AppMode;
  isDirty: boolean; // Nécessite un re-calcul du canvas principal
  overlayDirty: boolean; // Nécessite un re-calcul de l'overlay vectoriel
  selectedPoint?: ComplexPoint;
  lockedPoint?: ComplexPoint;
  deepAnchor?: ComplexPoint; // Point 'S' d'intérêt pour la descente
}

// #region Router
// Router d'Événements & Commandes
export type UserActionType =
  | "NAVIGATE_PAN"
  | "NAVIGATE_ZOOM"
  | "SELECT_POINT"
  | "DRAG_HANDLE"
  | "SWITCH_MODE"
  | "TRIGGER_ANALYSIS";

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
  getPotentialGradient(c: ComplexPoint): { gradRe: number; gradIm: number; dist: number };
  /** 2. Détecte la période locale du motif en S (cycle limite) */
  detectLocalPeriod(
    c: ComplexPoint,
    maxIter: number
  ): { period: number; stability: number };
  /** 3. Trouve le centre exact du minibrot / point fixe de Julia le plus proche via Newton 2D */
  findLocalAttractor(cInit: ComplexPoint, period: number): ComplexPoint;
}

// #region cFract.html

// Links to HTML container
export interface IFractCardIds {
  cardId: string;
  canvasId: string;
  statusId: string;
  resetId: string;
}

// Contains HTML objects of interaction
export interface IFractCard {
  isOk: boolean;
  //type: FractType;
  cardEl: HTMLElement;
  canvasEl: HTMLCanvasElement;
  resetEl: HTMLElement;
  statusEl: HTMLElement;
}

// #region Presentation
// Handles final rendering of cFract - renamed IPresent from IImage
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
  distCorrection: number; // correction to dist from DEM estimator
  pixelsClose: number;
  cycles: number; // Nombre de répétitions de la palette sur l'échelle d'itérations
  phase: number; // Décalage de phase global
  frequency?: number; // Fréquence globale des ondes de couleur - servira à animer ?
}

export type DrawType = "continuous" | "points" | "groupedPoints";
// DrawOverlay: called by parent.render
export interface IDrawOverlay {
  //ctx: CanvasRenderingContext2D;
  drawReticle(pix: PixelPoint): void;
  drawFixedPointsOverlay(fixedPoints: ComplexPoint[]): void;
  drawComplexPath(points: ComplexPoint[], options: IDrawOptions): void;
  /** @todo intégrer à pres et mémoriser canvas et ctx et width */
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

// #region Graph
// Objets Graphiques Interactifs (Handles / Controls)
export type HandleType = "cDeep" | "zoonoramaA" | "zoonoramaB" | "paletteNode";

/** Object for mouse interaction */
export interface InteractiveHandle {
  id: string;
  type: HandleType;
  posPix: PixelPoint;
  posC?: ComplexPoint; // Position dans le plan complexe
  radiusPx: number; // Rayon d'interaction à l'écran
  color: string;
  isDragged: boolean;
  onDrag?: (newC: ComplexPoint) => void;
}

// #region Colors

// ColorRGBA, PaletteControlPoint, IPalette - string "#rrggbb": plus facile!
export interface ColorRGBA {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** Représente un nœud (stop) coloré dans l'éditeur de gradient */
export interface ColorNode {
  id?: string; // used to create the HTMLElement and identify the active ColorNode
  position: number; // Position normalisée sur l'échelle globale [0.0 - 1.0]
  colorHex: string; // Couleur au format hexadécimal (ex: "#ffaa00")
  transitionTo?: "smooth" | "sine180" | "linear" | "sin90" | "cos90" | "step" | "hidden"; /// Contrôle de la transition
}

//#region Palette

export type PalCallback = (lut: Uint8Array) => void;

/* Palette editor */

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
  name: string; // Nom de la palette (ex: "gold", "steel", "fire", "autumn", "blues")
  nodes: ColorNode[]; // Liste des nœuds éditables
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

// Options de palette fractale continue
export interface IPalette extends ITestableGrid<number, ColorRGBA> {
  // lut: parent.lut
  config?: PaletteConfig; // editable
  calcAt(index: number): ColorRGBA;
  initConfig(presetName: string): void;
}

// Control point : moving along a closed line for ColorNode HTMLInputElement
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

//#region editor params V3

/** Paramètres de cartographie pour fusionner smoothIter et DEM en un seul number [0..1] */
export interface MappingScaleConfig {
  maxIterations: number;
  demWeight: number; // Poids de l'estimation de distance pour l'intérieur/relief
  smoothWeight: number; // Poids du smoothIter pour l'extérieur
  colorCycleSpeed: number; // Vitesse de répétition / défilement de la palette
}

/** Réglages globaux de post-traitement GPU (Contraste, Halo, Détails) */
export interface PostProcessingConfig {
  brightness: number; // Luminosité globale
  contrast: number; // Contraste dynamique (étirement d'histogramme)
  gamma: number; // Correction gamma
  glowRadius: number; // Niveau de flou / halo lumineux (Bloom) pour les dentelles
}

/** État visuel global injecté dans le rendu de la fractale */
export interface FractalVisualState {
  palette: PaletteConfig;
  mapping: MappingScaleConfig;
  postProcess: PostProcessingConfig;
}

// #region editor */
export interface IPaletteEditor {
  container: HTMLElement;
  options?: IPalOptions; //incompatible V3 + persist
  lut: Uint8Array; //rename lookUpTable --> palette ?
  onChange: PalCallback | null;
}
