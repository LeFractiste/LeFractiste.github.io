import { MiniMCPServer, ResolveMode, ScanFilter } from "./IAcode.js";
import { GoalCase, GoalKind, PROMPT_TEMPLATES } from "./KMdata.js";
export interface PromptRequest {
    channel: "chat" | "api";
    templateId?: keyof typeof PROMPT_TEMPLATES;
    goalKind?: GoalKind;
    goal: string;
    targetExpr?: string;
    symbols?: string[];
    resolveSymbols?: string[];
    filter?: ScanFilter;
    resolveMode?: ResolveMode;
}
export declare class PromptBuilder {
    private mcp;
    constructor(mcp: MiniMCPServer);
    /**
     * Builds a ready-to-paste chat prompt or a structured API payload string,
     * actually using scanned entries, reference impacts, and resolved symbols.
     */
    build(req: PromptRequest): string;
}
export declare class GoalPlanner {
    getCase(kind: GoalKind): GoalCase;
    listCases(): GoalCase[];
    plan(goal: string, kind?: GoalKind): string[];
}
//# sourceMappingURL=KM.d.ts.map