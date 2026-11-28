// Analysis files
import { GoalKind } from "./KMdata";
import { PromptBuilder, GoalPlanner } from "./KM.js";
import { MiniMCPServer, ScanFilter, ResolveMode } from "./IAcode.js";

const mcp = new MiniMCPServer();
const builder = new PromptBuilder(mcp);
const planner = new GoalPlanner();

const $ = (id: string): HTMLInputElement => {
  const el = document.getElementById(id) as HTMLInputElement;
  if (el?.value) return el;
  else {
    throw new Error(`Error with HTMLInputElement id:${id}`);
  }
};

function syncSource() {
  mcp.scanner.loadSource("snippet.ts", $("sourceArea").value);
}

$("fileInput").addEventListener("change", async (e: Event) => {
  const input = e.currentTarget as HTMLInputElement | null;
  const file = input?.files?.[0];
  if (!file) return;
  const text = await file.text();
  $("sourceArea").value = text;
  mcp.scanner.loadSource(file.name, text);
});

$("btnScan").addEventListener("click", () => {
  syncSource();
  const sym = $("symbolInput").value;
  const filter = $("filterSelect").value as ScanFilter;
  const targetExpr = $("targetExprInput").value;
  const resSym = $("resolveSymInput").value;
  const resMode = $("resolveModeSelect").value as ResolveMode;

  const entries = mcp.scanner.query(sym, filter);
  const refs = targetExpr ? mcp.scanner.findReferences(targetExpr) : [];
  const resolved = resSym ? mcp.resolver.resolve(resSym, resMode) : null;

  $("outputArea").value = JSON.stringify({ entries, refs, resolved }, null, 2);
});

$("btnPrompt").addEventListener("click", () => {
  syncSource();
  const goal = $("goalInput").value;
  const goalKind = $("goalKindSelect").value as GoalKind;
  const plan = planner.plan(goal, goalKind);

  const prompt = builder.build({
    channel: "chat",
    goalKind,
    goal: `${goal}\nPlan:\n${plan.join("\n")}`,
    targetExpr: $("targetExprInput").value,
    symbols: [$("symbolInput").value].filter(Boolean),
    resolveSymbols: [$("resolveSymInput").value].filter(Boolean),
    filter: $("filterSelect").value as ScanFilter,
    resolveMode: $("resolveModeSelect").value as ResolveMode
  });

  $("outputArea").value = prompt;
});

$("btnCopy").addEventListener("click", async () => {
  await navigator.clipboard.writeText($("outputArea").value);
});
