// appPersist.ts - V0.5 - copyright LeFractiste 2026
/** Infrastructure class: test for PaletteEditor
 * @todo 1: in work - add params & type */

import { PaletteConfig } from "../fractTypes.js";

export interface VisitorContact {
  name: string;
  email: string;
  favoritePalette: string;
  date: string;
}

export class AppPersist {
  private static KEY_CUSTOM_PALETTES = "fract_v4_custom_palettes";

  public static savePalette(config: PaletteConfig): void {
    const all = AppPersist.loadAllCustom();
    all[config.name] = config;
    localStorage.setItem(this.KEY_CUSTOM_PALETTES, JSON.stringify(all));
  }

  public static loadAllCustom(): Record<string, PaletteConfig> {
    const raw = localStorage.getItem(this.KEY_CUSTOM_PALETTES);
    return raw ? JSON.parse(raw) : {};
  }
}

export class PersistenceService {
  private static STORAGE_KEY_PALETTES = "fract_custom_palettes";
  private static STORAGE_KEY_VISITORS = "fract_visitors_log";

  // Sauvegarder une palette custom
  public static saveCustomPalette(name: string, config: PaletteConfig): void {
    const saved = this.getCustomPalettes();
    saved[name] = config;
    localStorage.setItem(this.STORAGE_KEY_PALETTES, JSON.stringify(saved));
  }

  public static getCustomPalettes(): Record<string, PaletteConfig> {
    const raw = localStorage.getItem(this.STORAGE_KEY_PALETTES);
    return raw ? JSON.parse(raw) : {};
  }

  // Enregistrer un visiteur (famille, amis, curieux)
  public static registerVisitor(name: string, email: string, paletteName: string): void {
    const visitors: VisitorContact[] = JSON.parse(
      localStorage.getItem(this.STORAGE_KEY_VISITORS) || "[]"
    );
    visitors.push({
      name,
      email,
      favoritePalette: paletteName,
      date: new Date().toISOString()
    });
    localStorage.setItem(this.STORAGE_KEY_VISITORS, JSON.stringify(visitors));
  }

  // Export global sous forme de fichier texte/JSON (très pratique pour toi)
  public static exportDataAsJson(): string {
    const data = {
      palettes: this.getCustomPalettes(),
      visitors: localStorage.getItem(this.STORAGE_KEY_VISITORS)
    };
    return JSON.stringify(data, null, 2);
  }
}
