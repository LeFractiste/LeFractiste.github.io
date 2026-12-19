/**
 * cControlPoint.ts - Displays and manages a circular interactive handle
 * moving along a pixel trajectory (movingLine).
 * V0.8 - Copyright LeFractiste 2026
 */
console.trace("loading:", "cControlPoint.ts");
/** Displays and manages a circular interactive handle
 * moving along a pixel trajectory (movingLine). */
export class cControlPoint {
    colorStr;
    diameter = 10;
    movingLine;
    index;
    statusEl;
    drawContext;
    proj; // {re:cos a, im:sin a}
    isHovered = false;
    isSelected = false;
    constructor(ctx2D, node, movingLine = [], initialIndex = 0, statusEl) {
        this.statusEl = statusEl; //unchecked
        this.drawContext = ctx2D;
        this.colorStr = node.colorHex; // Mappé sur la propriété color de ColorNode
        this.movingLine = movingLine;
        this.index = Math.max(0, Math.min(initialIndex, movingLine.length - 1));
        this.proj = { re: 1, im: 0 }; //horizontal
    }
    /** Check if a pixel coordinates are hovering over this control point */
    onHover(pix) {
        if (this.movingLine.length === 0 || !this.movingLine[this.index])
            return;
        const center = this.movingLine[this.index];
        const dx = pix.x - center.x;
        const dy = pix.y - center.y;
        const distSq = dx * dx + dy * dy;
        // Hitbox radius is half the diameter
        const radius = this.diameter / 2;
        this.isHovered = distSq <= radius * radius;
    }
    /** Drag the control point along the trajectory based on pixel delta */
    onDrag(deltaPix) {
        if (this.movingLine.length === 0)
            return;
        // Simple heuristic: shift index along the movingLine based on a projection of drag delta
        const stepShift = Math.round((this.proj.re * deltaPix.x + this.proj.im * deltaPix.y) / 5);
        this.index = Math.max(0, Math.min(this.index + stepShift, this.movingLine.length - 1));
        this.onChange();
    }
    onClick() {
        this.isSelected = !this.isSelected;
    }
    /** Redraw the circular point onto a given canvas 2D rendering context */
    draw() {
        const ctx = this.drawContext;
        if (this.movingLine.length === 0 || !this.movingLine[this.index])
            return;
        const center = this.movingLine[this.index];
        ctx.save();
        ctx.beginPath();
        ctx.arc(center.x, center.y, this.diameter / 2, 0, 2 * Math.PI);
        // Fill with node color
        ctx.fillStyle = this.colorStr;
        ctx.fill();
        // Border styling (highlight if hovered or selected)
        ctx.lineWidth = this.isHovered || this.isSelected ? 3 : 1;
        ctx.strokeStyle = this.isSelected ? "#00ffcc" : "#ffffff";
        ctx.stroke();
        ctx.restore();
    }
    /** Display text info (can target an HTML element associated with containerId) */
    set display(text) {
        if (this.statusEl) {
            this.statusEl.innerText = text;
        }
    }
    onChange() {
        // Overridden or bound by external listeners (e.g. updating the palette or canvas)
    }
}
//# sourceMappingURL=cControlPoint.js.map