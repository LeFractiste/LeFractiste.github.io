// appPersist.ts - V0.5 - copyright LeFractiste 2026
/** Infrastructure class: test for PaletteEditor
 * @todo 1: in work - add params & type */
export class AppPersist {
    static KEY_CUSTOM_PALETTES = "fract_v4_custom_palettes";
    static savePalette(config) {
        const all = AppPersist.loadAllCustom();
        all[config.name] = config;
        localStorage.setItem(this.KEY_CUSTOM_PALETTES, JSON.stringify(all));
    }
    static loadAllCustom() {
        const raw = localStorage.getItem(this.KEY_CUSTOM_PALETTES);
        return raw ? JSON.parse(raw) : {};
    }
}
export class PersistenceService {
    static STORAGE_KEY_PALETTES = "fract_custom_palettes";
    static STORAGE_KEY_VISITORS = "fract_visitors_log";
    // Sauvegarder une palette custom
    static saveCustomPalette(name, config) {
        const saved = this.getCustomPalettes();
        saved[name] = config;
        localStorage.setItem(this.STORAGE_KEY_PALETTES, JSON.stringify(saved));
    }
    static getCustomPalettes() {
        const raw = localStorage.getItem(this.STORAGE_KEY_PALETTES);
        return raw ? JSON.parse(raw) : {};
    }
    // Enregistrer un visiteur (famille, amis, curieux)
    static registerVisitor(name, email, paletteName) {
        const visitors = JSON.parse(localStorage.getItem(this.STORAGE_KEY_VISITORS) || "[]");
        visitors.push({
            name,
            email,
            favoritePalette: paletteName,
            date: new Date().toISOString()
        });
        localStorage.setItem(this.STORAGE_KEY_VISITORS, JSON.stringify(visitors));
    }
    // Export global sous forme de fichier texte/JSON (très pratique pour toi)
    static exportDataAsJson() {
        const data = {
            palettes: this.getCustomPalettes(),
            visitors: localStorage.getItem(this.STORAGE_KEY_VISITORS)
        };
        return JSON.stringify(data, null, 2);
    }
}
//# sourceMappingURL=appPersist.js.map