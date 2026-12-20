import { ITestableClass, ILogger, IDataLogger } from "../fractTypes.js";
export declare class SimpleLogger implements ILogger {
    private statusEl;
    constructor(el: HTMLElement | null);
    set loggerElement(el: HTMLElement | null);
    userInfo(shortMsg: string): void;
    log(consoleMsg: string): void;
}
/** Lightweight VBA-inspired Trace/Debug helper V0.2 - shared instance is "T"
 * @todo 1: trace sert à passer la stack d'appel, ainsi par défaut, erreur sait quelle est la source (en VBA). En js, on peut faire mieux peut-être?
 * @todo 1: Il faut tout passer par T.log pour avoir la possibilité de balancer l'info sur console ou un fichier
 */
export declare class cTest extends SimpleLogger implements IDataLogger, ITestableClass {
    traceIsOn: boolean;
    private _dataEl;
    private errorLevel;
    constructor(statusEl: HTMLElement | null, dataEl: HTMLElement | null);
    set dataElement(el: HTMLElement | null);
    assert(condition: boolean, msg?: string, source?: string): void;
    eq(received: any, expected: any, msg?: string, source?: string): boolean;
    reset(): void;
    warn(msg: string, source?: string): void;
    error(msg: string, source?: string): void;
    userAbort(msg: string, source?: string): void;
    data(msg: string): void;
    autoTest(): boolean;
    version(full?: boolean): string;
    logVersion(): void;
}
//# sourceMappingURL=cTest.d.ts.map