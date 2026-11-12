/** paletteEditorV3.ts - V2.1 - Copyright LeFractiste 2026
 * V.2.1: spec = interface sympa, intuitive, facile.
 * @spec
 * L'éditeur de palette propose une suite de ColorNodes éditables en bas d'écran.
 * Edition de ColorNodes(position) : exploite HTMLInputElement<Color>, avec 0 <= position < 1, ordonnés.
 * PLug-in: l'éditeur s'injecte dans un HTMLElement (renderUI), et se met à jour, via le setter isDirty=true.
 * Calcul de palette (lut): LUTSIZE=256 couleurs, en interpolation linéaire or sinus.
 * Interaction: le parent est appDev. Idéalement, le parent devrait être cImage.
 * Analyse: interface de couleurs continue.
 *  1. Continue sous zoom. Si calcul direct, les plages de iter sont: 5-100 (départ). 200-400 (standard). 500-1000 / 2000 (deep).
 *  2. Si calcul de distance, DEM va de +/- 2 à 0  (très petit: comparer à la taille pixel  -pixelClose = 3 à 10).
 *  3. Continue auprès de la fractale,  en mode hybride (direct+DEM) - transition: continuous colors - CloseColor = DEM=10 pixels - BlackColor (IterMax)
 *  4. Le calcul de cImage doit être rapide (@todo 2: shader en webGL plus tard).
 *  5. Doit éventuellement permettre d'autres effets. Exemple: modifier closeColor selon l'angle autour du centre du miniBrot ?
 * @todo 0: bug. OnChange n'injecte pas la palette. (redéplacé onChange. Créer branche et recompiler).
 * @todfo 0: bug - l'édition de couleur en RGB incompatible du clavier -une seule touche=out
 * @todo 1: trouver interface couleurs Iter DEM continue. Pas facile à définir ! color=f(iter, DEM(pixelSize, pixelClose), lut(nodes), UX effect).
 * @todo 2: en mode Edit, aller cliquer sur cFract pour éditer un point. Défi: placer les ColorNodes sur un externalRay.
 * @todo 3: à la fin, refactoring pour avoir des morceaux de 150 lignes maxi (src/pres/* : cImage, paletteEditorV3, paletteData, presHelper, presTypes)
 *
 * Effets de bord:
 * @todo 1: ajouter un bouton "mode" pour passer un cFract en mode Edit.
 * @todo 1: passer à un parent pres unique, qui intègre cImage, palette=lut et en mode Edit, un Editor ?
 * @todo 2: ajouter à cFract la possibilité d'injecter lut depuis mandel à Julia.
 * @todo 2: comment passer "T" à tout le code ? (via var T:cTest dans fractTypes ?)
 */
import { DEFAULT_PALETTES } from "../pres/paletteData.js";
import { AppPersist } from "../app/appPersist.js";
/** @todo 2: fichiers: après tests, redécouper le code des fichiers presentation */
/** @todo 1: créer interface IUXclass<parent> new(parent, HTMLElement), init(cb), onChange */
const LUTSIZE = 256;
/** Super editeur de palette ! */
export class PaletteEditorV3 {
    container; //containerEl
    config;
    lut = new Uint8Array(LUTSIZE * 4); //public?
    selectedNodeId = null;
    // Événement personnalisé pour notifier les cFract abonnés
    onChange = null;
    constructor(containerId) {
        const el = document.getElementById(containerId);
        if (!el)
            throw new Error(`Container ${containerId} not found`);
        this.container = el;
        // Charger le défaut (gold)
        this.config = JSON.parse(JSON.stringify(DEFAULT_PALETTES["gold"]));
        this.rebuildLUT;
        this.renderUI(); // gradientUI included
        this.isDirty();
    }
    init(onChange) {
        this.onChange = onChange;
        this.onChange(this.lut); /** @todo: initialiser depuis la mémoire */
    }
    // Update manager - 3 levels out of 4: Lut- onchange - gradient  (not full UI)
    isDirty() {
        this.rebuildLUT(); /** calls onChange - @todo: move to cImage? */
        this.updateGradientVisual();
    }
    serialize() {
        return JSON.stringify(this.config);
    }
    deserialize(json) {
        this.config = JSON.parse(json);
        this.isDirty();
    }
    /** Génère le HTML minimaliste de l'éditeur
     *  @todo 1: édition de colorNode.color par popup sur handle voire un pixel de cFract
     *  @todo 2: si édition, travailler sur palette "User" - sauvegarder = ajouter UserI I=1..3 */
    renderUI() {
        this.container.innerHTML = `
      <!--HTML injected by paletteEditor-->
      <div class="palette-editor-v3" style="font-family: sans-serif; padding: 10px; background: #222; color: #eee; border-radius: 8px;">
        <div style="display: flex; gap: 10px; margin-bottom: 8px; align-items: center;">
          <select id="palPresetSelect" style="padding: 4px; background: #333; color: #fff; border: 1px solid #555;">
            <option value="gold">Gold</option>
            <option value="fire">Fire</option>
          </select>
          <button id="palSaveBtn" style="padding: 4px 8px; cursor: pointer;">Save palette</button>
        </div>
        <!-- Frise interactive des nœuds -->
        <div id="palGradientBar" style="position: relative; height: 32px; background: linear-gradient(to right, #000, #fff); border-radius: 4px; cursor: pointer; border: 1px solid #666;">
          <!-- Liste dynamique de curseurs de noeuds -->
        </div>
        <!-- Contrôles fins du nœud sélectionné ou globaux -->
        <div id="palNodeInspector" style="margin-top: 8px; font-size: 12px; display: flex; gap: 8px; align-items: center;">
          <span>Select a color on the bar</span>
        </div>
      </div>
    `;
        this.bindDOMEvents(); // necessaire: objets recréés !
        this.updateGradientVisual();
    }
    // Build main event callbacks
    bindDOMEvents() {
        const select = this.container.querySelector("#palPresetSelect");
        // Palette selection
        if (select) {
            select.addEventListener("change", e => {
                const val = e.target.value;
                if (DEFAULT_PALETTES[val]) {
                    this.config = JSON.parse(JSON.stringify(DEFAULT_PALETTES[val])); /** @todo 2: refact = déleguer à persist? */
                    this.isDirty(); // LUT+onChange+gradient
                }
            });
        }
        // Save
        const saveBtn = this.container.querySelector("#palSaveBtn");
        if (saveBtn) {
            saveBtn.addEventListener("click", () => {
                AppPersist.savePalette(this.config);
                alert(`Palette "${this.config.name}" successfully saved locally!`); /** @todo 3: new dev = UX langues! */
            });
        }
        /** GradientBar CLICK: add a color node. Removal done from showInspector */
        const bar = this.container.querySelector("#palGradientBar");
        if (bar) {
            bar.addEventListener("click", e => {
                const rect = bar.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const pos = Math.max(0, Math.min(1, clickX / rect.width));
                // Ajouter un nouveau nœud à cette position
                const newNode = {
                    id: "n_" + Date.now(),
                    position: pos,
                    color: "#888888" /** grey: why? */
                };
                this.config.nodes.push(newNode);
                this.config.nodes.sort((a, b) => a.position - b.position);
                this.isDirty(); // LUT+onchange+gradient
            });
        }
    }
    /** Update the gradient bar and draw cursors
     * @todo 1: add the possibility to move left-right the cursor, moving position, keeping color, with isDirty. Delete if dragged up/down. Lock 0+ and 1.
     * @todo 2: add the blackColorNode and closeColor edit option, at 0- position. To comply to interface IPalOptions.
     */
    updateGradientVisual() {
        const bar = this.container.querySelector("#palGradientBar");
        if (!bar)
            return;
        // Clean old cursors
        bar.querySelectorAll(".node-handle").forEach(el => el.remove());
        // Builds the editor nodes
        const sortedNodes = [...this.config.nodes].sort((a, b) => a.position - b.position);
        const cssStops = sortedNodes.map(n => `${n.color} ${n.position * 100}%`).join(", ");
        bar.style.background = `linear-gradient(to right, ${cssStops})`;
        // Poser les poignées tactiles sur la barre
        sortedNodes.forEach(node => {
            const handle = document.createElement("div");
            handle.className = "node-handle";
            /** @todo 1: envoyer cela dans le css */
            handle.style.cssText = `
        position: absolute;
        top: -6px;
        left: calc(${node.position * 100}% - 8px);
        width: 16px;
        height: 44px;
        background: ${node.id === this.selectedNodeId ? "#00ffcc" : "#ffffff"};
        border: 2px solid #000;
        border-radius: 4px;
        cursor: ew-resize;
        touch-action: none;
      `;
            // Gestion du clic/sélection du nœud
            handle.addEventListener("click", e => {
                e.stopPropagation();
                this.selectedNodeId = node.id;
                this.showInspector(node);
                this.updateGradientVisual();
            });
            bar.appendChild(handle);
        });
    }
    showInspector(node) {
        const inspector = this.container.querySelector("#palNodeInspector");
        if (!inspector)
            return;
        inspector.innerHTML = `
      <label>Couleur : <input type="color" id="nodeColorInput" value="${node.color}"></label>
      <button id="nodeDeleteBtn" style="background: #a22; color:#fff; border:none; padding:2px 6px; cursor:pointer;">Delete</button>
    `;
        const colorInput = inspector.querySelector("#nodeColorInput"); //input type=color
        colorInput?.addEventListener("input", e => {
            node.color = e.target.value;
            this.isDirty(); // LUT+onchange+gradient
        });
        const delBtn = inspector.querySelector("#nodeDeleteBtn");
        delBtn?.addEventListener("click", () => {
            if (this.config.nodes.length <= 2) {
                /** @todo 1 : pour les noeuds 0.0 et 1.0, isFrozen=true; */
                alert("A minimum of two nodes is required.");
                return;
            }
            this.config.nodes = this.config.nodes.filter(n => n.id !== node.id);
            this.selectedNodeId = null;
            inspector.innerHTML = `<span>Node deleted</span>`;
            this.isDirty(); // LUT+onchange+gradient
        });
    }
    /** Algorithme d'interpolation (Linéaire ou Sinusoïdal type Inigo Quilez) vers une LUT RGB */
    rebuildLUT() {
        for (let i = 0; i < LUTSIZE; i++) {
            const t = i / (LUTSIZE - 1); // t=position 0..1
            const rgb = this.reCalcGrid(t);
            /** @todo 1: integration cImage - coller aux IPalette, colorRGBA, ou UInt rapide... */
            this.lut[i * 4 + 0] = rgb[0];
            this.lut[i * 4 + 1] = rgb[1];
            this.lut[i * 4 + 2] = rgb[2];
            this.lut[i * 4 + 3] = 255;
        }
        if (this.onChange) {
            this.onChange(this.lut);
        }
    }
    /** Calcule la couleur RVB pour une position normalisée t [0..1] */
    reCalcGrid(t) {
        const nodes = [...this.config.nodes].sort((a, b) => a.position - b.position); /** @todo 0: config doit rester ordonné et gérer sort */
        if (nodes.length === 0)
            return [0, 0, 0];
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
            return this.hexToRgb(left.color);
        }
        // Facteur local d'interpolation entre les deux nœuds
        const localT = (t - left.position) / (right.position - left.position);
        // Interpolation linéaire simple (ou application des ondes sinusoïdales si mode 'sine')
        const c1 = this.hexToRgb(left.color);
        const c2 = this.hexToRgb(right.color);
        const r = Math.round(c1[0] + (c2[0] - c1[0]) * localT);
        const g = Math.round(c1[1] + (c2[1] - c1[1]) * localT);
        const b = Math.round(c1[2] + (c2[2] - c1[2]) * localT);
        /** @todo 1: Implémenter sine aussi */
        return [r, g, b];
    }
    /** Color helper: conversion hex string to rgb @todo 0: colorHandler.ts */
    hexToRgb(hex) {
        let cleanHex = hex.replace("#", "");
        // short colors #111 -> #111111
        if (cleanHex.length === 3) {
            cleanHex = cleanHex
                .split("")
                .map(c => c + c)
                .join("");
        }
        const num = parseInt(cleanHex, 16);
        return [
            (num >> 16) & 255,
            (num >> 8) & 255,
            num & 255
        ]; /** @todo 0: ColorRGBA ou rapide: UInt? */
    }
}
//# sourceMappingURL=paletteEditorV3.js.map