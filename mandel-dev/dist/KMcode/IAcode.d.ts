/** Analyseur de code
 * @todo: traiter les import (15 lignes)
 * @todo traiter les références pointées cPalette.config par exemple */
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
export declare class CodeScanner {
    private files;
    loadSource(filePath: string, content: string): void;
    getAllEntries(): CodeEntry[];
    /**
     * Queries symbols or file paths (e.g. "/pers/", "cPalette", "PaletteEditorV3")
     * and applies a lightweight structural filter.
     */
    query(symbolOrPath: string, filter?: ScanFilter): CodeEntry[];
    findReferences(targetExpr: string): TargetReference[];
}
/** Analyse le code pour trouver des symboles
 * @todo 1: géer les expressions pointées cPalette.config
 */
export declare class SymbolResolver {
    private scanner;
    constructor(scanner: CodeScanner);
    /**
     * Resolves a symbol according to ResolveMode:
     * - "none": omits symbol payload to keep context compact.
     * - "function": returns the matched symbol source/definition.
     * - "comment": returns only its attached comment if present, or null otherwise.
     */
    resolve(symbolName: string, mode: ResolveMode): string | null;
}
export type MCPToolName = "scan" | "resolve" | "impact";
export declare class MiniMCPServer {
    readonly scanner: CodeScanner;
    readonly resolver: SymbolResolver;
    constructor();
    callTool(name: MCPToolName, payload: Record<string, unknown>): unknown;
}
//# sourceMappingURL=IAcode.d.ts.map