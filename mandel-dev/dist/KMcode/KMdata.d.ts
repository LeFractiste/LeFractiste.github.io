export type GoalKind = "create_feature" | "heavy_refactor" | "add_feature" | "multi_file_edit" | "document" | "present_topic";
export interface GoalCase {
    id: GoalKind;
    label: string;
    strategySummary: string;
    defaultFilter: "all" | "interface" | "comment" | "called" | "props" | "members";
    defaultResolveMode: "none" | "function" | "comment";
    steps: string[];
}
export interface PromptTemplate {
    id: string;
    channel: "chat" | "api";
    systemRule: string;
    userHeader: string;
}
export declare const CODING_RULES: string[];
export declare const GOAL_CASES: Record<GoalKind, GoalCase>;
export declare const PROMPT_TEMPLATES: Record<string, PromptTemplate>;
//# sourceMappingURL=KMdata.d.ts.map