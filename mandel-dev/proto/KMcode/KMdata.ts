// #region interfaces

export type GoalKind =
  | "create_feature"
  | "heavy_refactor"
  | "add_feature"
  | "multi_file_edit"
  | "document"
  | "present_topic";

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

// #region coding rules
export const CODING_RULES: string[] = [
  "Preserve existing tested interfaces and signatures unless explicitly asked to change them.",
  "Prefer surgical edits or diff/clone proposals over overwriting verified code.",
  "Allow initial coarse/large modules during exploration so they can be split cleanly afterward.",
  "Comment subtle functions clearly (invariants, coordinate spaces, non-obvious edge cases).",
  "Map human-readable hex strings (e.g. #ffcc00) cleanly to ColorRGBA for interpolation."
];

export const GOAL_CASES: Record<GoalKind, GoalCase> = {
  create_feature: {
    id: "create_feature",
    label: "Création fonctionnalité",
    strategySummary: "Isolate new module/function contract first, then wire into caller.",
    defaultFilter: "all",
    defaultResolveMode: "function",
    steps: [
      "Define public types/signatures and data flow",
      "Implement standalone function or module",
      "Wire entry point and inspect diff"
    ]
  },
  heavy_refactor: {
    id: "heavy_refactor",
    label: "Refactoring lourd",
    strategySummary:
      "Map impacted references first, isolate changes via clone/diff, preserve contracts.",
    defaultFilter: "all",
    defaultResolveMode: "function",
    steps: [
      "List all references and impacted interfaces",
      "Extract pure helpers or vN+1 clone without clobbering vN",
      "Verify behavior and diff before replacing existing code"
    ]
  },
  add_feature: {
    id: "add_feature",
    label: "Ajout fonctionnalité",
    strategySummary:
      "Inspect target class/config members and add minimal non-breaking extensions.",
    defaultFilter: "props",
    defaultResolveMode: "comment",
    steps: [
      "Inspect target properties, types, and existing callers",
      "Add new property/option and binder/handler cleanly",
      "Check edge cases and minimal diff"
    ]
  },
  multi_file_edit: {
    id: "multi_file_edit",
    label: "Modification multi-fichiers",
    strategySummary:
      "Coordinate shared types/contracts before touching individual modules.",
    defaultFilter: "interface",
    defaultResolveMode: "function",
    steps: [
      "Check shared interfaces/types across touched files",
      "Apply surgical edits file by file in dependency order",
      "Review full diff across all modified files"
    ]
  },
  document: {
    id: "document",
    label: "Documenter",
    strategySummary:
      "Extract signatures and subtle logic to produce accurate comments/docs.",
    defaultFilter: "comment",
    defaultResolveMode: "function",
    steps: [
      "Inspect symbol signatures, parameters, and subtle branches",
      "Draft concise comments or doc blocks matching existing style",
      "Verify comments match actual code behavior"
    ]
  },
  present_topic: {
    id: "present_topic",
    label: "Présenter X",
    strategySummary:
      "Synthesize structure, key symbols, and trade-offs without altering code.",
    defaultFilter: "all",
    defaultResolveMode: "comment",
    steps: [
      "Gather relevant classes, interfaces, and call relations",
      "Structure clear overview, trade-offs, and concrete examples",
      "Keep scope focused on the requested explanation"
    ]
  }
};

export const PROMPT_TEMPLATES: Record<string, PromptTemplate> = {
  chatImpactEdit: {
    id: "chatImpactEdit",
    channel: "chat",
    systemRule:
      "You are a surgical TypeScript collaborator. Keep verified interfaces intact, avoid full-file rewrites, and propose clear targeted edits or diffs.",
    userHeader: "Contexte et demande d'évolution :"
  },
  apiAgentStep: {
    id: "apiAgentStep",
    channel: "api",
    systemRule:
      "Execute strictly one scoped step using the provided symbol context and coding rules. Return structured, minimal changes.",
    userHeader: "Payload d'étape :"
  }
};
