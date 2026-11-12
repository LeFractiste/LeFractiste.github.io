/* paletteEditorV3.ts - V2.1 - Copyright LeFractiste 2026 */
import { DEFAULT_PALETTES } from "../pres/paletteData.js";
import { AppPersist } from "../app/appPersist.js";
/** @todo 2: fichiers: après tests, redécouper le code des fichiers presentation */
/** @todo 1: créer interface IUXclass<parent> new(parent, HTMLElement), init(cb), onChange */
/** Super editeur de palette ! */
export class PaletteEditorV3 {
    container; //private
    config;
    lut = new Uint8Array(256 * 4); //private
    selectedNodeId = null;
    _isDirty;
    // Événement personnalisé pour notifier les cFract abonnés
    onChange = null;
    constructor(containerId) {
        const el = document.getElementById(containerId);
        if (!el)
            throw new Error(`Container ${containerId} not found`);
        this.container = el;
        // Charger le défaut (gold)
        this.config = JSON.parse(JSON.stringify(DEFAULT_PALETTES["gold"]));
        this.renderUI();
        this.rebuildLUT();
        this._isDirty = true;
    }
    init(onChange) {
        this.onChange = onChange;
    }
    // Update manager
    get isDirty() {
        return this._isDirty;
    }
    set isDirty(value) {
        this._isDirty = value;
        if (value) {
            this.renderUI();
            this.rebuildLUT();
            if (this.onChange) {
                this.onChange(this.lut);
                this._isDirty = false;
            }
        }
    }
    /** Génère le HTML minimaliste de l'éditeur
     *  @todo 1: édition de colorNode.color par popup sur handle voire un pixel de cFract
     *  @todo 2: si édition, travailler sur palette "User" - sauvegarder = ajouter UserI I=1..3 */
    renderUI() {
        this.container.innerHTML = `
      <div class="palette-editor-v3" style="font-family: sans-serif; padding: 10px; background: #222; color: #eee; border-radius: 8px;">
        <div style="display: flex; gap: 10px; margin-bottom: 8px; align-items: center;">
          <select id="palPresetSelect" style="padding: 4px; background: #333; color: #fff; border: 1px solid #555;">
            <option value="gold">Gold (Défaut)</option>
            <option value="fire">Fire</option>
          </select>
          <button id="palSaveBtn" style="padding: 4px 8px; cursor: pointer;">Sauvegarder</button>
        </div>
        
        <!-- Frise interactive des nœuds -->
        <div id="palGradientBar" style="position: relative; height: 32px; background: linear-gradient(to right, #000, #fff); border-radius: 4px; cursor: pointer; border: 1px solid #666;">
          <!-- Les curseurs de nœuds seront injectés ici dynamiquement -->
        </div>

        <!-- Contrôles fins du nœud sélectionné ou globaux -->
        <div id="palNodeInspector" style="margin-top: 8px; font-size: 12px; display: flex; gap: 8px; align-items: center;">
          <span>Sélectionne un curseur sur la barre</span>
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
                    this.isDirty = true;
                }
            });
        }
        // Save
        const saveBtn = this.container.querySelector("#palSaveBtn");
        if (saveBtn) {
            saveBtn.addEventListener("click", () => {
                AppPersist.savePalette(this.config);
                alert(`Palette "${this.config.name}" sauvegardée localement !`); /** @todo 3: new dev = UX langues! */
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
                    color: "#888888"
                };
                this.config.nodes.push(newNode);
                this.config.nodes.sort((a, b) => a.position - b.position);
                this.rebuildLUT();
                this.updateGradientVisual();
            });
        }
    }
    /** Update the gradient bar and draw cursors */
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
      <button id="nodeDeleteBtn" style="background: #a22; color:#fff; border:none; padding:2px 6px; cursor:pointer;">Supprimer</button>
    `;
        const colorInput = inspector.querySelector("#nodeColorInput"); //input type=color
        colorInput?.addEventListener("input", e => {
            node.color = e.target.value;
            this.isDirty = true;
        });
        const delBtn = inspector.querySelector("#nodeDeleteBtn");
        delBtn?.addEventListener("click", () => {
            if (this.config.nodes.length <= 2) {
                /** @todo 1 : pour les noeuds 0.0 et 1.0, isFrozen=true; */
                alert("Il faut au moins 2 nœuds dans la palette.");
                return;
            }
            this.config.nodes = this.config.nodes.filter(n => n.id !== node.id);
            this.selectedNodeId = null;
            inspector.innerHTML = `<span>Nœud supprimé</span>`;
            this.isDirty = true;
        });
    }
    /** Algorithme d'interpolation (Linéaire ou Sinusoïdal type Inigo Quilez) vers une LUT 256 RGB */
    rebuildLUT() {
        const size = 256; /** @todo 2: 256 couleurs si on les utilise bien = toutes = perte du caractère zoomable? */
        for (let i = 0; i < size; i++) {
            const t = i / (size - 1); // t=position 0..1
            const rgb = this.evaluatePalette(t);
            /** @todo 1: integration cImage - coller aux IPalette, colorRGBA, ou UInt rapide... */
            this.lut[i * 4 + 0] = rgb[0];
            this.lut[i * 4 + 1] = rgb[1];
            this.lut[i * 4 + 2] = rgb[2];
            this.lut[i * 4 + 3] = 255;
        }
    }
    /** Calcule la couleur RVB pour une position normalisée t [0..1] */
    evaluatePalette(t) {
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