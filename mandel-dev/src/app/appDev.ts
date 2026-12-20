/** App.js - 4.8 dev - copyright LeFractiste 2026
 * Application class
 * V4.8: implementation of a nice palette editor
 * V4.7: refactoring all package code into ts */

/** @todo test analysis - requires a text UI or pop-up or short string output */

// #region Display

/** @deprecadted // Bandeau d'information et statut */
function updateAppStatusBar(msg: string, c: ComplexPoint, px: number, py: number) {
  const appStatus = document.getElementById("appStatus");
  if (appStatus) {
    appStatus.textContent = `${msg} c = ${c.re.toFixed(12)} ${c.im >= 0 ? "+" : ""}${c.im.toFixed(12)}i  |  Px: (${Math.round(px)}, ${Math.round(py)})`;
  }
}

// #region reporting

import { cTest } from "../analysis/cTest.js";
const statusEl = document.getElementById("appStatus");
const dataEl = document.getElementById("debugData");
var T = new cTest(statusEl, dataEl);
// Global debug class

// #region import
T.userInfo("Loading: files");
console.log(`=== App Start ==== ${new Date()}`);
import { ComplexPoint, IApp } from "../fractTypes.js";
import { cFract } from "./cFract.js"; // main Object
import { bindClickEvent } from "./inputRouter.js";
import { PaletteEditor } from "../pres/paletteEditor.js";
// import { analysis_test } from "../analysis/analysis.js"; /** untested */
T.userInfo("Compiling...");
// #region class: AppDev

class AppDev implements IApp {
  mandel: cFract;
  julia: cFract | null = null;
  palette: PaletteEditor | undefined;
  constructor() {
    T.userInfo("Loading...");
    this.mandel = new cFract(
      this,
      "mandelCanvas",
      "MANDELBROT",
      "mandelStatus",
      "btnResetMandel"
    );
    // this.julia = new cFract("juliaCanvas", "JULIA", "juliaStatus", "btnResetJulia");
    // Initialiser l'éditeur de Palette V2/V3 et son callback
    try {
      this.palette = new PaletteEditor("paletteContainer", this.mandel.present.palette);
    } catch (e) {
      T.warn(`Erreur palette: ${e}`, "AppDev");
    }
    // testEventListener(); // @todo 2: vider!
    // Done
    T.userInfo("Loaded");
  }
  data(msg: string): void {
    T.data(msg);
  }
  autoTest(): boolean {
    const result: boolean = this.mandel.autoTest();
    return result;
  }
}

// #region initApp

/** Démarrage de mandel: initialisation
 *  @todo 2: refactorer app+mandel pour que mandel s'injecte ses boutons status et zoomReset, ainsi que Julia ad-hoc */
async function initApp() {
  // Amorce de chaque cFract autonome
  app = new AppDev();
  (window as any).debugApp = app;
  (window as any).debugLut = app.mandel.present.the_lut;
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
  // bouton Test
  bindClickEvent("btnTest", () => {
    const result = app.autoTest();
    const msg = `Logging data: ${result ? "On" : "Off"}`;
    console.log(msg);
    T.userInfo(msg);
  });
}

// #region MAIN

// ---main---
let app: AppDev;
T.userInfo("Mandel: " + T.version(false));
// Ecriture de la version
T.log(T.version(true));
// dès le chargement du DOM
window.addEventListener("DOMContentLoaded", initApp);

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

// #region old_appUX
/**
// --- ÉCOUTEURS D'ÉVÉNEMENTS (INTERACTION UX) ---
function testEventListener() {
  //Areas to activate -@todo 1: move to cFract.html
  // const canvasM = mandel.canvas;
  // const canvasJ = julia.canvas;
  const btnCopy = document.getElementById("btnCopyCsv");
  const btnTest = document.getElementById("btnTest");

  // Button test: lance l'analyse d'orbite complète
  if (btnTest) {
    // inactivé: mandel.sélection du point à faire !
    btnTest.addEventListener("click", () => {
      // const result = analysis_test();
      const result = this.mandel.autoTest();
      const status = document.getElementById("appStatus");
      if (status) {
        status.innerText = result;
        //setTimeout(() => (status.innerText = ""), 3000);
      }
    });
  }
} /**/

// AppConsole: available as global
/**function appConsole(msg: string) {
  const appStatus = document.getElementById("appStatus");
  if (appStatus) {
    appStatus.textContent = `[INFO] ${msg} })`;
  }
} /**/
// #region oldStuff
/** @todo : Button copie csv: lance l'analyse d'orbite complète
  if (btnCopy && false) {
    // inactivé: mandel.sélection du point à faire !
    btnCopy.addEventListener("click", () => {
      const csv = mandel.calc.get_orbit_csv();
      navigator.clipboard.writeText(csv);
      const status = document.getElementById("appStatus");
      if (status) {
        status.innerText = `Orbite copiée !`;
        setTimeout(() => (status.innerText = ""), 3000);
      }
    });
  }

  // mandel: cFract.OnPosition event



  }
  /** LISTBOX INTERFACE CALC MODE
   * @todo 2: implement on html !
  const selectMode = document.getElementById("selectCalcMode");
  if (selectMode) {
    selectMode.addEventListener("change", e => {
      const mode = e.target.value; // 'DIRECT' ou 'DEM'
      mandel.calc.setCalcMode(mode);
      julia.calc.etCalcMode(mode);
      //mandel.render(); //auto
      //julia.render(); //auto
    });
  }
} /*initEventListeners*/

/**
//@todo 1: prendre la version de mandel
//CALCUL ET EXPORTATION D'ORBITE POUR GOOGLE SHEETS
function old_exportOrbitToSheets(c: ComplexPoint): void {
  const maxIter = this.mandel.params.max_iter;
  let zRe = 0.0;
  let zIm = 0.0;
  // Formatage tabulaire (TSV) prêt à copier-coller dans Excel/Google Sheets
  let tsvContent = "n\tz_re\tz_im\t|z|^2\n";
  tsvContent += `0\t0.000000\t0.000000\t0.000000\n`;
  for (let n = 1; n <= maxIter; n++) {
    const nextRe = zRe * zRe - zIm * zIm + c.re;
    const nextIm = 2.0 * zRe * zIm + c.im;
    zRe = nextRe;
    zIm = nextIm;
    const mod2 = zRe * zRe + zIm * zIm;
    tsvContent += `${n}\t${zRe.toFixed(6)}\t${zIm.toFixed(6)}\t${mod2.toFixed(6)}\n`;
    if (mod2 > mandel.params.r2_max) break; // Évasion
  }
  // Copie dans le presse-papier
  navigator.clipboard
    .writeText(tsvContent)
    .then(() => {
      console.log(
        `[Orbites] Données pour c=(${c.re}, ${c.im}) copiées dans le presse-papier !`
      );
      const statusEl = document.getElementById("statusBar");
      if (statusEl) {
        statusEl.textContent += `| [Orbite copiée dans le presse-papier]`;
      }
    })
    .catch(err => {
      console.error("Erreur lors de la copie dans le presse-papier:", err);
    });
} /**/
