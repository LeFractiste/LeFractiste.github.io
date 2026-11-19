/** inputEditor.ts - V0.9 - CopyRight LeFractiste 2026
 * Implement a plugIn input editor for a number property
 * Usage: create your NumericBinding, call NewEditor, handle it */
{
    const node = {
        position: 0.5,
        cycles: 5
    };
    const inspectorEl = document.getElementById("controlInspector");
    // Exemple 1 : position d'un nœud (0..1 => 0..100%)
    const posEditor = NewEditor("Position", inspectorEl, { target: node, prop: "position", min: 0, max: 1, stepPercent: 1 }, () => {
        console.log(node);
    });
}
/**
 * Injects a 0..100% numeric control into controlEl and binds it to target[prop].
 */
export function NewEditor(name, controlEl, binding, onChange) {
    const minVal = binding.min ?? 0;
    const maxVal = binding.max ?? 1;
    const stepPct = binding.stepPercent ?? 1;
    const evName = binding.event ?? "input";
    const clampPct = (pct) => Math.max(0, Math.min(100, pct));
    const valueToPct = (val) => {
        if (maxVal === minVal)
            return 0;
        return clampPct(((val - minVal) / (maxVal - minVal)) * 100);
    };
    const pctToValue = (pct) => {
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
    const inputEl = controlEl.querySelector("input");
    const pctLabel = controlEl.querySelector('[data-role="pct"]');
    const handleEvent = () => {
        const pct = clampPct(parseFloat(inputEl.value));
        const realVal = pctToValue(pct);
        pctLabel.textContent = `${Math.round(pct)}%`;
        binding.target[binding.prop] = realVal;
        onChange?.(realVal);
    };
    inputEl.addEventListener(evName, handleEvent);
    const syncFromTarget = () => {
        const current = Number(binding.target[binding.prop]);
        if (!Number.isFinite(current))
            return;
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
//# sourceMappingURL=inputEditor.js.map