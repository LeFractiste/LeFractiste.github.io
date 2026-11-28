/** Analyseur de code
 * @todo: traiter les import (15 lignes)
 * @todo traiter les références pointées cPalette.config par exemple */

// mportation des objets TypeScript: galère!
// 1. Importe uniquement les types et le namespace `ts` (effacé à la compilation, zéro import dans le .js)
import type * as ts from "typescript";

// 2. Déclare que la variable globale `ts` fournie par <script src="./node_modules/.../typescript.js"> possède ce type
declare global {
  const ts: typeof import("typescript");
}

// #region interfaces

export type ScanFilter = "all" | "interface" | "comment" | "called" | "props" | "members";
export type ResolveMode = "none" | "function" | "comment";

export interface CodeEntry {
  kind: "class" | "interface" | "function" | "property";
  name: string;
  filePath: string;
  text: string;
  comment?: string;
  called: string[];
  members: string[];
}

export interface TargetReference {
  filePath: string;
  line: number;
  snippet: string;
}

// #functions

/**
 * Extracts leading comments attached to an AST node (JSDoc or line/block comments).
 */
function extractLeadingComment(
  node: ts.Node,
  sourceFile: ts.SourceFile
): string | undefined {
  const fullText = sourceFile.getFullText();
  const ranges = ts.getLeadingCommentRanges(fullText, node.pos);
  if (!ranges || ranges.length === 0) return undefined;
  return ranges.map(r => fullText.slice(r.pos, r.end).trim()).join("\n");
}

/**
 * Collects identifier names referenced inside a subtree for lightweight impact scanning.
 */
function collectCalledIdentifiers(root: ts.Node): string[] {
  const names = new Set<string>();
  const visit = (n: ts.Node) => {
    if (ts.isCallExpression(n)) {
      names.add(n.expression.getText());
    } else if (ts.isPropertyAccessExpression(n)) {
      names.add(n.getText());
    } else if (ts.isIdentifier(n)) {
      names.add(n.text);
    }
    ts.forEachChild(n, visit);
  };
  ts.forEachChild(root, visit);
  return Array.from(names);
}

// #region CodeScanner

export class CodeScanner {
  private files = new Map<string, ts.SourceFile>();

  public loadSource(filePath: string, content: string): void {
    const sf = ts.createSourceFile(filePath, content, ts.ScriptTarget.ES2022, true);
    this.files.set(filePath, sf);
  }

  // #region .getAllQueries

  public getAllEntries(): CodeEntry[] {
    const results: CodeEntry[] = [];
    for (const [filePath, sf] of this.files.entries()) {
      const visit = (node: ts.Node) => {
        if (ts.isClassDeclaration(node) && node.name) {
          const members = node.members
            .map(m => (m.name ? m.name.getText(sf) : undefined))
            .filter((x): x is string => Boolean(x));
          results.push({
            kind: "class",
            name: node.name.text,
            filePath,
            text: node.getText(sf),
            comment: extractLeadingComment(node, sf),
            called: collectCalledIdentifiers(node),
            members
          });
        } else if (ts.isInterfaceDeclaration(node)) {
          const members = node.members
            .map(m => (m.name ? m.name.getText(sf) : undefined))
            .filter((x): x is string => Boolean(x));
          results.push({
            kind: "interface",
            name: node.name.text,
            filePath,
            text: node.getText(sf),
            comment: extractLeadingComment(node, sf),
            called: [],
            members
          });
        } else if (ts.isFunctionDeclaration(node) && node.name) {
          results.push({
            kind: "function",
            name: node.name.text,
            filePath,
            text: node.getText(sf),
            comment: extractLeadingComment(node, sf),
            called: collectCalledIdentifiers(node),
            members: []
          });
        }
        ts.forEachChild(node, visit);
      };
      ts.forEachChild(sf, visit);
    }
    return results;
  }

  // #region .query

  /**
   * Queries symbols or file paths (e.g. "/pers/", "cPalette", "PaletteEditorV3")
   * and applies a lightweight structural filter.
   */
  public query(symbolOrPath: string, filter: ScanFilter = "all"): CodeEntry[] {
    const needle = symbolOrPath.trim();
    const matched = this.getAllEntries().filter(entry => {
      if (!needle || needle === "*") return true;
      return (
        entry.filePath.includes(needle) ||
        entry.name === needle ||
        entry.name.toLowerCase().includes(needle.toLowerCase()) ||
        entry.text.includes(needle)
      );
    });

    return matched.map(entry => {
      switch (filter) {
        case "interface":
          // Keep class/interface definitions and member signatures; trim full bodies when large
          return {
            ...entry,
            text:
              entry.kind === "interface"
                ? entry.text
                : `${entry.kind} ${entry.name} { members: [${entry.members.join(", ")}] }`
          };
        case "comment":
          return {
            ...entry,
            text: entry.comment ?? `/* No comment found for ${entry.name} */`
          };
        case "called":
          return {
            ...entry,
            text: `Called in ${entry.name}: ${entry.called.join(", ")}`
          };
        case "props": {
          const propLines = entry.text
            .split("\n")
            .map(l => l.trim())
            .filter(
              l =>
                /^\w+\??\s*:/.test(l) || /^(public|private|protected|readonly)\s+/.test(l)
            );
          return {
            ...entry,
            text: propLines.length > 0 ? propLines.join("\n") : entry.members.join(", ")
          };
        }
        case "members":
          return {
            ...entry,
            text: `${entry.name} members: ${entry.members.join(", ")}`
          };
        case "all":
        default:
          return entry;
      }
    });
  }

  // #region .findReferences

  public findReferences(targetExpr: string): TargetReference[] {
    const expr = targetExpr.trim();
    if (!expr) return [];

    const refs: TargetReference[] = [];
    for (const [filePath, sf] of this.files.entries()) {
      const lines = sf.getFullText().split(/\r?\n/);
      lines.forEach((lineText, idx) => {
        if (lineText.includes(expr)) {
          refs.push({
            filePath,
            line: idx + 1,
            snippet: lineText.trim()
          });
        }
      });
    }
    return refs;
  }
}

// #region SymbolResolver

/** Analyse le code pour trouver des symboles
 * @todo 1: géer les expressions pointées cPalette.config
 */
export class SymbolResolver {
  constructor(private scanner: CodeScanner) {}

  /**
   * Resolves a symbol according to ResolveMode:
   * - "none": omits symbol payload to keep context compact.
   * - "function": returns the matched symbol source/definition.
   * - "comment": returns only its attached comment if present, or null otherwise.
   */
  public resolve(symbolName: string, mode: ResolveMode): string | null {
    if (mode === "none") return null;

    const entries = this.scanner.query(symbolName, "all");
    const exactOrFirst = entries.find(e => e.name === symbolName) ?? entries[0];
    if (!exactOrFirst) return null;

    if (mode === "comment") {
      return exactOrFirst.comment ?? null;
    }

    return exactOrFirst.text;
  }
}

export type MCPToolName = "scan" | "resolve" | "impact";

export class MiniMCPServer {
  public readonly scanner: CodeScanner;
  public readonly resolver: SymbolResolver;

  constructor() {
    this.scanner = new CodeScanner();
    this.resolver = new SymbolResolver(this.scanner);
  }

  public callTool(name: MCPToolName, payload: Record<string, unknown>): unknown {
    if (name === "scan") {
      const target = String(payload.target ?? "");
      const filter = (payload.filter as ScanFilter | undefined) ?? "all";
      return this.scanner.query(target, filter);
    }

    if (name === "resolve") {
      const symbol = String(payload.symbol ?? "");
      const mode = (payload.mode as ResolveMode | undefined) ?? "function";
      return this.resolver.resolve(symbol, mode);
    }

    if (name === "impact") {
      const expr = String(payload.targetExpr ?? "");
      return this.scanner.findReferences(expr);
    }

    return null;
  }
}
