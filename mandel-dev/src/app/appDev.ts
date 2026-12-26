/** App.js - 4.8 dev - copyright LeFractiste 2026
 * Application class: lancer via 
  // window.addEventListener("DOMContentLoaded", initApp); // main
  // window.addEventListener("DOMContentLoaded", AppSrv);  // image sur base de l'url query
  * V4.9: ajout AppSrv
  * V4.8: implementation of a nice palette editor
  * V4.7: refactoring all package code into ts */
/** @todo test analysis - requires a text UI or pop-up or short string output */

// #region Display

/** @deprecated // Bandeau d'information et statut */
function updateAppStatusBar(msg: string, c: ComplexPoint, px: number, py: number) {
  const appStatus = document.getElementById("appStatus");
  if (appStatus) {
    appStatus.textContent = `${msg} c = ${c.re.toFixed(12)} ${c.im >= 0 ? "+" : ""}${c.im.toFixed(12)}i  |  Px: (${Math.round(px)}, ${Math.round(py)})`;
  }
}

// #region Main

import { cTest } from "../analysis/cTest.js";
const statusEl = document.getElementById("appStatus");
if (!statusEl) console.warn("appDev: missing appStatus");
const dataEl = document.getElementById("debugData");
if (!dataEl) console.warn("appDev: missing debugData");
let app: AppDev;
var T = new cTest(statusEl, dataEl);
// Ecriture de la version
T.log(T.version(true));

T.userInfo("Mandel: " + T.version(false));

// Global debug class

// #region import
T.userInfo("Loading: files");
console.log(`=== App Start ==== ${new Date()}`);
import { ComplexPoint, IApp, CardOptions, QueryParams, IParams } from "../fractTypes.js";
import { cFract } from "./cFract.js"; // main Object
import { t_analysis } from "../analysis/analysis.js";
import {
  HTML_getCardHTML,
  cFractCard,
  HTML_updateURLfromParams,
  HTML_getParamsFromURL
} from "../app/cFractHtml.js";
import { bindClickEvent } from "./inputRouter.js";
import { PaletteEditor } from "../pres/paletteEditor.js";
// import { analysis_test } from "../analysis/analysis.js"; /** untested */
T.userInfo("Compiling...");
// #region class: AppDev

// Application specific to mandel-V5.html
class AppDev implements IApp {
  mandel: cFract;
  julia: cFract | null = null;
  palette: PaletteEditor | undefined;
  constructor() {
    this.mandel = new cFract(
      this.data,
      "mandel-canvas",
      "MANDELBROT",
      "mandel-statusBar",
      "mandel-btnReset"
    );
    // this.julia = new cFract("juliaCanvas", "JULIA", "juliaStatus", "btnResetJulia");
    // Initialiser l'éditeur de Palette V2/V3 et son callback
    try {
      this.palette = new PaletteEditor("paletteContainer", this.mandel.present.palette);
    } catch (e) {
      T.warn(`Erreur palette: ${e}`, "PaletteEditor");
    }
    // testEventListener(); // @todo 2: vider!
    // Done
    T.userInfo("Done");
  }
  data(msg: string): void {
    T.data(msg);
  }
  autoTest(): boolean {
    const result: boolean = this.mandel.autoTest();
    return result;
  }
}

// Fonction génératrice d'image et analyse pour pages/analysis.html
export async function imgSrv(containerId: string = "main"): Promise<void> {
  const appContainer: HTMLElement | null = document.getElementById(containerId);
  T.userInfo("Step 1: HTML setup");
  if (!appContainer) return;
  const cardOptions: CardOptions = {
    cardId: "mandel",
    type: "MANDELBROT",
    width: 400,
    height: 300,
    showControls: true,
    showStatusBar: true
  };
  const cardHTML: string = HTML_getCardHTML(cardOptions);
  appContainer.innerHTML = cardHTML;
  T.userInfo("Step 2: Check HTML");
  const cardEl: HTMLElement = appContainer.querySelector(".cfract-card") as HTMLElement;
  if (!cardEl) throw new Error("imgSrv: card error");
  const canvasEl: HTMLCanvasElement = cardEl.querySelector(
    ".cfract-canvas"
  ) as HTMLCanvasElement;
  if (!canvasEl) throw new Error("imgSvr: canvas error");
  const statusEl: HTMLElement = cardEl.querySelector(".cfract-status") as HTMLElement;
  if (!statusEl) throw new Error("imgSvr: status error");
  const resetEl: HTMLElement = cardEl.querySelector(".cfract-reset") as HTMLElement;
  if (!resetEl) throw new Error("imgSvr: resetBtn error");
  T.userInfo("Step 3: Launch cFract HTML");
  const mandel: cFract = new cFract(
    T.userInfo,
    canvasEl.id,
    cardOptions.type,
    statusEl.id,
    resetEl.id
  );
  T.userInfo("Step 4: Query url and computes");
  const queryParams: QueryParams = HTML_getParamsFromURL();
  mandel.params.updateFromQuery(queryParams);
  await mandel.initFract(null, false, false); // no events, no calc
  T.userInfo("Step 5: Updates url in case");
  HTML_updateURLfromParams(mandel.params);
  T.userInfo("Step 6: Computes !");
  mandel.onUpdate("PARAMS");
  T.userInfo("Step 7: Writes analysis");
  mandel.userInfo(t_analysis(mandel.params.center));
  T.userInfo("Mandel: " + T.version(false));
  (window as any).debugFract = mandel;
}

// #region initApp

/** Application 1: démarrage de mandel (et Julia, et paletteEditor)
 *  @todo 2: refactorer app+mandel pour que mandel s'injecte ses boutons status et zoomReset, ainsi que Julia ad-hoc */
export async function initApp(): Promise<void> {
  // Amorce de chaque cFract autonome
  app = new AppDev();
  // Attache des variables à debugger
  (window as any).debugApp = app;
  // Démarre les fractales  -calcule et affiche-
  await app.mandel.initFract();
  if (app.julia) {
    await app.julia.initFract();
    app.mandel.lockedJulia = app.julia;
  }
  // Start palette callback
  if (app.palette) {
    app.palette.initCallback(lut => {
      if (!app) return;
      app.mandel.present.updatePalette(lut);
      if (app.julia) {
        app.julia.present.updatePalette(lut);
      }
      T.userInfo(`[Edit] Palette update | calc=${app.mandel.calc.calcCount}`);
    });
  }
  T.userInfo("Ready for zoom !");
  T.data("Mandel: " + T.version(false));

  // bouton Test
  bindClickEvent("btnTest", () => {
    const result = app.autoTest();
    const msg = `Logging data: ${result ? "On" : "Off"}`;
    //console.debug(msg);
    T.userInfo(msg);
  });
}

// #region old_stuff

/** @todo 1: // Prochaine procédure d'initialisation */
/**
  // Au chargement complet de la page (ou dans ton point d'entrée appDev.ts)
  document.addEventListener("DOMContentLoaded", () => {
    // 1. On récupère TOUTES les div possédant la classe .cFract
    const cardElements = document.querySelectorAll<HTMLElement>(".cFract");

    // 2. On les parcourt et on instancie une classe par élément
    const activeCards: cFractCard[] = [];
    cardElements.forEach((el) => {
      const card = new cFractCard(el);
      if (card.isOk) {
        activeCards.push(card);
      }
    });

    console.log(`[App] ${activeCards.length} cartes fractales initialisées et prêtes.`);
  });

*/
