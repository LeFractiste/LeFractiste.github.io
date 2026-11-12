export const DEFAULT_PALETTES = {
    gold: {
        name: "gold",
        interpolation: "sine",
        frequency: 1.0,
        phase: 0.0,
        cycles: 2.0,
        nodes: [
            { id: "n1", position: 0.0, color: "#000000" },
            { id: "n2", position: 0.4, color: "#805000" },
            { id: "n3", position: 0.7, color: "#ffcc00" },
            { id: "n4", position: 1.0, color: "#ffffff" }
        ]
    },
    fire: {
        name: "fire",
        interpolation: "sine",
        frequency: 1.2,
        phase: 0.3,
        cycles: 3.0,
        nodes: [
            { id: "f1", position: 0.0, color: "#000000" },
            { id: "f2", position: 0.3, color: "#ff0000" },
            { id: "f3", position: 0.7, color: "#ffaa00" },
            { id: "f4", position: 1.0, color: "#ffff00" }
        ]
    }
    // Tu pourras ajouter steel, autumn, blues facilement ici
};
//# sourceMappingURL=paletteData.js.map