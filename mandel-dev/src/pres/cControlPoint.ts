/**
 * cControlPoint.ts - Displays and manages a circular interactive handle
 * moving along a pixel trajectory (movingLine).
 * V0.8 - Copyright LeFractiste 2026
 */

console.trace("loading:", "cControlPoint.ts");

import { PixelPoint, IControlPoint, ColorNode, ComplexPoint } from "../fractTypes.js";

/** Displays and manages a circular interactive handle
 * moving along a pixel trajectory (movingLine). */
export class cControlPoint implements IControlPoint {
  public colorStr: string;
  public diameter: number = 10;
  public movingLine: PixelPoint[];
  public index: number;
  private statusEl: HTMLElement;
  private drawContext: CanvasRenderingContext2D;
  private proj: ComplexPoint; // {re:cos a, im:sin a}
  private isHovered: boolean = false;
  private isSelected: boolean = false;

  constructor(
    ctx2D: CanvasRenderingContext2D,
    node: ColorNode,
    movingLine: PixelPoint[] = [],
    initialIndex: number = 0,
    statusEl: HTMLElement
  ) {
    this.statusEl = statusEl; //unchecked
    this.drawContext = ctx2D;
    this.colorStr = node.colorHex; // Mappé sur la propriété color de ColorNode
    this.movingLine = movingLine;
    this.index = Math.max(0, Math.min(initialIndex, movingLine.length - 1));
    this.proj = { re: 1, im: 0 }; //horizontal
  }

  /** Check if a pixel coordinates are hovering over this control point */
  public onHover(pix: PixelPoint): void {
    if (this.movingLine.length === 0 || !this.movingLine[this.index]) return;
    const center = this.movingLine[this.index];
    const dx = pix.x - center.x;
    const dy = pix.y - center.y;
    const distSq = dx * dx + dy * dy;

    // Hitbox radius is half the diameter
    const radius = this.diameter / 2;
    this.isHovered = distSq <= radius * radius;
  }

  /** Drag the control point along the trajectory based on pixel delta */
  public onDrag(deltaPix: PixelPoint): void {
    if (this.movingLine.length === 0) return;

    // Simple heuristic: shift index along the movingLine based on a projection of drag delta
    const stepShift = Math.round(
      (this.proj.re * deltaPix.x + this.proj.im * deltaPix.y) / 5
    );
    this.index = Math.max(
      0,
      Math.min(this.index + stepShift, this.movingLine.length - 1)
    );
    this.onChange();
  }

  public onClick(): void {
    this.isSelected = !this.isSelected;
  }

  /** Redraw the circular point onto a given canvas 2D rendering context */
  public draw(): void {
    const ctx: CanvasRenderingContext2D = this.drawContext;
    if (this.movingLine.length === 0 || !this.movingLine[this.index]) return;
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
  public set display(text: string) {
    if (this.statusEl) {
      this.statusEl.innerText = text;
    }
  }

  public onChange(): void {
    // Overridden or bound by external listeners (e.g. updating the palette or canvas)
  }
}
