/** inputEditor.ts - V0.9 - CopyRight LeFractiste 2026
 * Implement a plugIn input editor for a number property
 * Usage: create your NumericBinding, call NewEditor, handle it */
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
export declare function NewEditor<T extends object, K extends keyof T>(name: string, controlEl: HTMLElement, binding: NumericBinding<T, K>, onChange?: (newValue: number) => void): BoundEditorHandle;
//# sourceMappingURL=inputEditor.d.ts.map