// app/cFractHtml.ts - Copyright LeFractiste 2026
// Exports: htmlFractContainer, htmlSetupOptions, setupFractalCanvas, parseHashParams, todo_paramstoURL

/** // Helpers d'injection HTML/CSS pour cFract
 * The main HTML class is .fract-card holding other elements.
 * fract-card id="type" -  type as FractType, unique !  (limitation if I want to "activate" more than one image)
 * @todo 1: implement data to url
 * @todo 1: link cFractCard to code (change HTML /!\ so far, no access to modified DOM ?)
 * @todo 2: implement read url and create card (objective: image server)
 * @todo 3: implement read image meta data and create card (objective: make an image active) - todo: cImage.saveAsImage
 * @todo 3: allow JuliaSet for url ? */

import {
  FractType,
  IParams,
  IFractCard,
  IFractCardIds,
  CardOptions,
  QueryParams,
  APP_DATA
} from "../fractTypes.js";
//import { cFractParams } from "../calc/cFractParams"; //utile ?

// #region cFractCard

// Returns pointeurs to the CSS-HTML .cFract-card class
export class cFractCard implements IFractCard {
  isOk: boolean = false;
  //type!: FractType; // ! to shut-up the compiler: a block try can fail to set a value
  cardEl!: HTMLElement;
  canvasEl!: HTMLCanvasElement;
  statusEl!: HTMLElement;
  resetEl!: HTMLElement;
  constructor(cardId: string) {
    try {
      const card = document.getElementById(cardId);
      if (!card) throw new Error(`Element #${cardId} not found`);
      const fType: string = card.dataset.type!.toUpperCase();
      //this.type = (fType as FractType) || "MANDELBROT";
      this.cardEl = card;
      this.canvasEl = card.querySelector(".cfract-canvas") as HTMLCanvasElement;
      this.statusEl = card.querySelector(".cfract-status") as HTMLElement;
      this.resetEl = card.querySelector(".cfract-reset") as HTMLElement;
      // Vérification globale que tous les enfants existent bien
      if (!this.canvasEl || !this.statusEl || !this.resetEl) {
        throw new Error(`Missing elements in #${cardId}`);
      }
      this.isOk = true;
    } catch (e: any) {
      console.error(`[cFractCard(${cardId}) Erreur]`, e.message);
    }
  }
}

// #region helpers

// builds HTML code for cFract-card
export function HTML_getCardHTML(options: CardOptions = APP_DATA.cardDefault): string {
  const { cardId = "mandel", width = 800, height = 600, showStatusBar = true } = options;
  const type = (cardId.toUpperCase() as FractType) || "MANDELBROT";
  const canvasId = `${cardId}-canvas`;
  const statusId = `${cardId}-statusBar`;
  const resetId = `${cardId}-resetBtn`;
  return `
      <!-- Generated html, cFract-card V1 -->
      <div class="cfract-card" id="${cardId}" data-type=${type as string}>
      <h3>
        <span>Plan de Mandelbrot</span>
         <button class="cfract-reset" id="${resetId}" style="font-size: 11px">Reset Zoom</button>
      </h3>
      <div class="cfract-canvas-wrapper">
        <canvas class="cfract-canvas" id="${canvasId}" width="${width}" height="${height}"></canvas>
      </div>
      ${showStatusBar ? `<div class="cfract-status" id="${statusId}">Initialisation...</div>` : ""}
    </div>
  `;
}

/** Initialise le div html avec canvas, boutons, statusBar,...
 *: bouton ZoomReset serait ajouté par le constructeur de cFract ?  (ici canvas minimum) 
export function setupFractalCanvas(options: CardOptions): IFractCard {
  const { containerId, width = 800, height = 600, showStatusBar = true } = options;
  const ftype: FractType = (containerId as FractType) || "MANDELBROT";
  const container = document.getElementById(containerId);
  if (!container) throw new Error(`[htmlHelper] Conteneur #${containerId} introuvable`);
  // Nettoyage et injection de la structure HTML
  const canvasId = `${containerId}-canvas`;
  const statusId = `${containerId}-statusBar`;
  // todo: verifier qui contient quoi + impact de la modification si cFract existe !
  container.innerHTML = `
    <div class="cfract-card">
      <div class="cfract-canvas-wrapper">
        <canvas class="cfract-canvas" id="${canvasId}" width="${width}" height="${height}"></canvas>
      </div>
      ${showStatusBar ? `<div class="cfract-status" id="${statusId}">Initialisation...</div>` : ""}
    </div>
  `;
  // Test et préparation de la prochaine interface
  const canvasEl = container.querySelector(".cfract-canvas") as HTMLCanvasElement;
  const statusEl = container.querySelector(".cfract-status") as HTMLElement;
  const resetEl = container.querySelector(".cfract-reset") as HTMLElement;
  const isOk = !(!canvasEl || !statusEl || !resetEl);
  return {
    isOk: isOk,
    type: ftype,
    cardEl: container,
    canvasEl: canvasEl,
    statusEl: statusEl,
    resetEl: resetEl
  };
} */

// Lit les paramètres dans l'url, et modifie params (en direct)
export function HTML_getParamsFromURL(): QueryParams {
  const hash = window.location.hash.substring(1);
  const paramsData = new URLSearchParams(hash);
  const re: number = parseFloat(paramsData.get("re") || "-0.75") as number; //centreRe
  const im: number = parseFloat(paramsData.get("im") || "0.0") as number; //centreIm
  const dia: number = parseFloat(paramsData.get("dia") || "2.25") as number; //dia
  return { typeName: "MANDELBROT", re, im, dia };
}

// todo 2: Updates URL with (some) params
export function HTML_updateURLfromParams(params: IParams): void {
  const urlData = new URLSearchParams();
  urlData.set("re", `${params.center.re}`);
  urlData.set("im", `${params.center.im}`);
  urlData.set("dia", `${params.dia.toExponential(4)}`);
  const newUrl = `${window.location.origin}${window.location.pathname}?${urlData.toString()}`;
  window.history.replaceState(null, "", newUrl);
}

/** HTML snippets
 * // UI setters
    palette.HTML = `
      <div style="background: #222; padding: 10px; border-radius: 6px; font-family: sans-serif; font-size: 12px; color: #fff;">
          <canvas id="palettePreview" width="256" height="5" style="width: 100%; border: 1px solid #555; border-radius: 3px;"></canvas>
          <div style="display: flex; gap: 10px; margin-top: 8px;">
              <label>Cycles H: <input type="range" id="palCyclesH" min="0" max="10" step="0.1" value="1"></label>
              <label>Phase: <input type="range" id="palPhaseH" min="0" max="6.28" step="0.1" value="0"></label>
          </div>
      </div>
        `;
   // Readers
    get.canvas = (document.getElementById("palettePreview") as HTMLCanvasElement) || null;
    get.Ctx = this.previewCanvas?.getContext("2d");
    HTMLInput.bind = document.getElementById(inputId: HTLMInputElement)?.addEventListener("input", e => {
      const targetEl = e.target as HTMLInputElement;
      this.option = parseFloat(targetEl.value);
    });
 */
