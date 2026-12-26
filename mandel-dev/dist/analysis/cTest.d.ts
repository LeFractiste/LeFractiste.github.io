import { ITestableClass, ILogger, IDataLogger } from "../fractTypes.js";
export declare class SimpleLogger implements ILogger {
    private statusEl;
    constructor(el: HTMLElement | null);
    set loggerElement(el: HTMLElement | null);
    userInfo(shortMsg: string): void;
    log(consoleMsg: string): void;
}
export declare class cTest extends SimpleLogger implements IDataLogger, ITestableClass {
    traceIsOn: boolean;
    private dataEl;
    private errorLevel;
    private secret;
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