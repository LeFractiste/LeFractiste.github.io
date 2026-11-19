/** inputEditor.ts - V0.9 - CopyRight LeFractiste 2026
 * Implement a plugIn input editor for a number property
 * Usage: create your NumericBinding, call NewEditor, handle it */

{
  const node = {
    position: 0.5,
    cycles: 5
  };
  const inspectorEl = document.getElementById("controlInspector")!;
  // Exemple 1 : position d'un nœud (0..1 => 0..100%)
  const posEditor = NewEditor(
    "Position",
    inspectorEl,
    { target: node, prop: "position", min: 0, max: 1, stepPercent: 1 },
    () => {
      console.log(node);
    }
  );
}

/** Define the linear variation range of a property */
export interface NumericBinding<T extends object, K extends keyof T> {
  target: T;
  prop: K;
  /** Real value corresponding to 0% (default: 0) */
  min?: number;
  /** Real value corresponding to 100% (default: 1) */
  max?: number;
  /** Step in percentage (0..100), default: 1 */
  stepPercent?: number;
  /** Use "input" for live updates or "change" on commit (default: "input") */
  event?: "input" | "change";
}

/** Handler for the editor */
export interface BoundEditorHandle {
  /** Syncs UI from target[prop] if changed externally */
  syncFromTarget: () => void;
  /** Removes listeners and cleans container */
  destroy: () => void;
}

/**
 * Injects a 0..100% numeric control into controlEl and binds it to target[prop].
 */
export function NewEditor<T extends object, K extends keyof T>(
  name: string,
  controlEl: HTMLElement,
  binding: NumericBinding<T, K>,
  onChange?: (newValue: number) => void
): BoundEditorHandle {
  const minVal = binding.min ?? 0;
  const maxVal = binding.max ?? 1;
  const stepPct = binding.stepPercent ?? 1;
  const evName = binding.event ?? "input";

  const clampPct = (pct: number) => Math.max(0, Math.min(100, pct));

  const valueToPct = (val: number): number => {
    if (maxVal === minVal) return 0;
    return clampPct(((val - minVal) / (maxVal - minVal)) * 100);
  };

  const pctToValue = (pct: number): number => {
    return minVal + (clampPct(pct) / 100) * (maxVal - minVal);
  };

  const initialRaw = Number(binding.target[binding.prop]);
  const initialPct = valueToPct(Number.isFinite(initialRaw) ? initialRaw : minVal);

  const safeId = `ed_${name.replace(/[^a-zA-Z0-9_-]/g, "_")}`;

  controlEl.innerHTML = `
    <label for="${safeId}" style="display:flex; align-items:center; gap:8px; font-size:12px;">
      <span>${name}</span>
      <input
        id="${safeId}"
        name="${name}"
        type="range"
        min="0"
        max="100"
        step="${stepPct}"
        value="${initialPct}"
      />
      <span data-role="pct">${Math.round(initialPct)}%</span>
    </label>
  `;

  const inputEl = controlEl.querySelector("input") as HTMLInputElement;
  const pctLabel = controlEl.querySelector('[data-role="pct"]') as HTMLSpanElement;

  const handleEvent = () => {
    const pct = clampPct(parseFloat(inputEl.value));
    const realVal = pctToValue(pct);

    pctLabel.textContent = `${Math.round(pct)}%`;
    (binding.target[binding.prop] as number) = realVal;

    onChange?.(realVal);
  };

  inputEl.addEventListener(evName, handleEvent);

  const syncFromTarget = () => {
    const current = Number(binding.target[binding.prop]);
    if (!Number.isFinite(current)) return;
    const pct = valueToPct(current);
    inputEl.value = String(pct);
    pctLabel.textContent = `${Math.round(pct)}%`;
  };

  const destroy = () => {
    inputEl.removeEventListener(evName, handleEvent);
    controlEl.innerHTML = "";
  };

  return { syncFromTarget, destroy };
}
