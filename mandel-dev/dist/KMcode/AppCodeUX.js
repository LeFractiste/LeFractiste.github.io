import { PromptBuilder, GoalPlanner } from "./KM.js";
import { MiniMCPServer } from "./IAcode.js";
const mcp = new MiniMCPServer();
const builder = new PromptBuilder(mcp);
const planner = new GoalPlanner();
const $ = (id) => {
    const el = document.getElementById(id);
    if (el?.value)
        return el;
    else {
        throw new Error(`Error with HTMLInputElement id:${id}`);
    }
};
function syncSource() {
    mcp.scanner.loadSource("snippet.ts", $("sourceArea").value);
}
$("fileInput").addEventListener("change", async (e) => {
    const input = e.currentTarget;
    const file = input?.files?.[0];
    if (!file)
        return;
    const text = await file.text();
    $("sourceArea").value = text;
    mcp.scanner.loadSource(file.name, text);
});
$("btnScan").addEventListener("click", () => {
    syncSource();
    const sym = $("symbolInput").value;
    const filter = $("filterSelect").value;
    const targetExpr = $("targetExprInput").value;
    const resSym = $("resolveSymInput").value;
    const resMode = $("resolveModeSelect").value;
    const entries = mcp.scanner.query(sym, filter);
    const refs = targetExpr ? mcp.scanner.findReferences(targetExpr) : [];
    const resolved = resSym ? mcp.resolver.resolve(resSym, resMode) : null;
    $("outputArea").value = JSON.stringify({ entries, refs, resolved }, null, 2);
});
$("btnPrompt").addEventListener("click", () => {
    syncSource();
    const goal = $("goalInput").value;
    const goalKind = $("goalKindSelect").value;
    const plan = planner.plan(goal, goalKind);
    const prompt = builder.build({
        channel: "chat",
        goalKind,
        goal: `${goal}\nPlan:\n${plan.join("\n")}`,
        targetExpr: $("targetExprInput").value,
        symbols: [$("symbolInput").value].filter(Boolean),
        resolveSymbols: [$("resolveSymInput").value].filter(Boolean),
        filter: $("filterSelect").value,
        resolveMode: $("resolveModeSelect").value
    });
    $("outputArea").value = prompt;
});
$("btnCopy").addEventListener("click", async () => {
    await navigator.clipboard.writeText($("outputArea").value);
});
//# sourceMappingURL=AppCodeUX.js.map