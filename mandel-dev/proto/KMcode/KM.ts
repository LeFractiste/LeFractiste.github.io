import { CodeEntry, MiniMCPServer, ResolveMode, ScanFilter } from "./IAcode.js";
import {
  CODING_RULES,
  GOAL_CASES,
  GoalCase,
  GoalKind,
  PROMPT_TEMPLATES
} from "./KMdata.js";

// #region interfaces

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

// #region PromptBuilder

export class PromptBuilder {
  constructor(private mcp: MiniMCPServer) {}

  /**
   * Builds a ready-to-paste chat prompt or a structured API payload string,
   * actually using scanned entries, reference impacts, and resolved symbols.
   */
  public build(req: PromptRequest): string {
    const goalCase: GoalCase | undefined = req.goalKind
      ? GOAL_CASES[req.goalKind]
      : undefined;
    const defaultTplId = req.channel === "api" ? "apiAgentStep" : "chatImpactEdit";
    const tpl =
      PROMPT_TEMPLATES[req.templateId ?? defaultTplId] ?? PROMPT_TEMPLATES.chatImpactEdit;

    const filter: ScanFilter = req.filter ?? goalCase?.defaultFilter ?? "all";
    const mode: ResolveMode =
      req.resolveMode ?? goalCase?.defaultResolveMode ?? "function";

    const entries: CodeEntry[] = (req.symbols ?? []).flatMap(s =>
      this.mcp.scanner.query(s, filter)
    );
    const refs = req.targetExpr ? this.mcp.scanner.findReferences(req.targetExpr) : [];
    const resolvedItems = (req.resolveSymbols ?? [])
      .map(sym => ({ sym, val: this.mcp.resolver.resolve(sym, mode) }))
      .filter((item): item is { sym: string; val: string } => item.val !== null);

    const refsBlock =
      refs.length > 0
        ? refs.map(r => `- ${r.filePath}:${r.line} -> ${r.snippet}`).join("\n")
        : "- Aucune occurrence trouvée";

    const entriesBlock =
      entries.length > 0
        ? entries
            .map(
              e =>
                `### [${e.kind}] ${e.name} (${e.filePath})\n\`\`\`ts\n${e.text}\n\`\`\``
            )
            .join("\n\n")
        : "_Aucun extrait de code sélectionné._";

    const resolvedBlock =
      resolvedItems.length > 0
        ? resolvedItems
            .map(r => `### Résolution (${mode}) : ${r.sym}\n\`\`\`ts\n${r.val}\n\`\`\``)
            .join("\n\n")
        : "";

    const rulesBlock = CODING_RULES.map(r => `- ${r}`).join("\n");
    const planBlock = goalCase
      ? `Stratégie (${goalCase.label}) : ${goalCase.strategySummary}\nÉtapes : ${goalCase.steps.join(" -> ")}`
      : "";

    // #region builder...return api

    if (req.channel === "api") {
      return JSON.stringify(
        {
          system: `${tpl.systemRule}\nRules:\n${rulesBlock}`,
          user: {
            header: tpl.userHeader,
            goal: req.goal,
            strategy: planBlock,
            references: refs,
            entries: entries.map(e => ({
              kind: e.kind,
              name: e.name,
              filePath: e.filePath,
              text: e.text
            })),
            resolved: resolvedItems
          }
        },
        null,
        2
      );
    }

    // #region builder...return chat

    return [
      `## Règle système`,
      tpl.systemRule,
      `## Règles de codage`,
      rulesBlock,
      planBlock ? `## Cadrage\n${planBlock}` : "",
      `## ${tpl.userHeader}`,
      req.goal,
      `## Impact détecté (${req.targetExpr ?? "cible non spécifiée"})`,
      refsBlock,
      `## Extraits scannés`,
      entriesBlock,
      resolvedBlock ? `## Symboles résolus\n${resolvedBlock}` : ""
    ]
      .filter(Boolean)
      .join("\n\n");
  }
}

// #region GoalPlanner

export class GoalPlanner {
  public getCase(kind: GoalKind): GoalCase {
    return GOAL_CASES[kind];
  }

  public listCases(): GoalCase[] {
    return Object.values(GOAL_CASES);
  }

  public plan(goal: string, kind: GoalKind = "add_feature"): string[] {
    const base = GOAL_CASES[kind];
    return [`Objectif : ${goal}`, ...base.steps.map((s, i) => `${i + 1}. ${s}`)];
  }
}
