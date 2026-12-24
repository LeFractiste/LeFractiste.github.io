/** // Helpers d'injection HTML/CSS pour cFract
 * The main HTML class is .fract-card holding other elements.
 * fract-card id="type" -  type as FractType, unique !  (limitation if I want to "activate" more than one image)
 * @todo 1: implement data to url
 * @todo 1: link cFractCard to code (change HTML /!\ so far, no access to modified DOM ?)
 * @todo 2: implement read url and create card (objective: image server)
 * @todo 3: implement read image meta data and create card (objective: make an image active) - todo: cImage.saveAsImage
 * @todo 3: allow JuliaSet for url ? */
import { IParams, IFractCard, CardOptions, QueryParams } from "../fractTypes.js";
export declare class cFractCard implements IFractCard {
    isOk: boolean;
    cardEl: HTMLElement;
    canvasEl: HTMLCanvasElement;
    statusEl: HTMLElement;
    resetEl: HTMLElement;
    constructor(cardId: string);
}
export declare function HTML_getCardHTML(options?: CardOptions): string;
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
export declare function HTML_getParamsFromURL(): QueryParams;
export declare function HTML_updateURLfromParams(params: IParams): void;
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
//# sourceMappingURL=cFractHtml.d.ts.map