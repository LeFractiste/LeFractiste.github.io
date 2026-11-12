/** // Helpers d'injection HTML/CSS pour cFract
 * The main HTML class is .fract-card holding other elements.
 * fract-card id="type" -  type as FractType, unique !  (limitation if I want to "activate" more than one image)
 * @todo 1: implement data to url
 * @todo 1: link cFractCard to code (change HTML /!\ so far, no access to modified DOM ?)
 * @todo 2: implement read url and create card (objective: image server)
 * @todo 3: implement read image meta data and create card (objective: make an image active) - todo: cImage.saveAsImage
 * @todo 3: allow JuliaSet for url ? */
import { FractType, IParams } from "../fractTypes.js";
export interface IFractCardIds {
    cardId: string;
    canvasId: string;
    statusId: string;
    resetId: string;
}
export interface IFractCard {
    isOk: boolean;
    type: FractType;
    cardEl: HTMLElement;
    canvasEl: HTMLCanvasElement;
    resetEl: HTMLElement;
    statusEl: HTMLElement;
}
export interface IHTMLSetupOptions {
    containerId: string;
    width?: number;
    height?: number;
    showControls?: boolean;
    showStatusBar?: boolean;
}
export type HTMLSearchOptions = {
    typeName: string;
    re: number;
    im: number;
    dia: number;
};
/** Initialise le div html avec canvas, boutons, statusBar,...
 * @todo: bouton ZoomReset serait ajouté par le constructeur de cFract ?  (ici canvas minimum) */
export declare function setupFractalCanvas(options: IHTMLSetupOptions): IFractCard;
export declare function getParamsFromURL(): URLSearchParams;
export declare function updateURLfromParams(params: IParams): void;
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