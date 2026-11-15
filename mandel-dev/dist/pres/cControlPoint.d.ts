/**
 * cControlPoint.ts - Displays and manages a circular interactive handle
 * moving along a pixel trajectory (movingLine).
 * V0.8 - Copyright LeFractiste 2026
 */
import { PixelPoint, IControlPoint, ColorNode } from "../fractTypes.js";
/** Displays and manages a circular interactive handle
 * moving along a pixel trajectory (movingLine). */
export declare class cControlPoint implements IControlPoint {
    colorStr: string;
    diameter: number;
    movingLine: PixelPoint[];
    index: number;
    private statusEl;
    private drawContext;
    private proj;
    private isHovered;
    private isSelected;
    constructor(ctx2D: CanvasRenderingContext2D, node: ColorNode, movingLine: PixelPoint[] | undefined, initialIndex: number | undefined, statusEl: HTMLElement);
    /** Check if a pixel coordinates are hovering over this control point */
    onHover(pix: PixelPoint): void;
    /** Drag the control point along the trajectory based on pixel delta */
    onDrag(deltaPix: PixelPoint): void;
    onClick(): void;
    /** Redraw the circular point onto a given canvas 2D rendering context */
    draw(): void;
    /** Display text info (can target an HTML element associated with containerId) */
    set display(text: string);
    onChange(): void;
}
//# sourceMappingURL=cControlPoint.d.ts.map