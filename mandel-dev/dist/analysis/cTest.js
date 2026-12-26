// infrastructure & test module - copyright LeFractiste 2026
import { APP_VERSION } from "../app/version.js";
// Report the userInfo to statusEl (in constructor), has autoTest and can have testMode
export class SimpleLogger {
    statusEl;
    constructor(el) {
        if (el)
            this.statusEl = el;
        else
            this.statusEl = null;
    }
    set loggerElement(el) {
        if (el)
            this.statusEl = el;
        else
            this.statusEl = null;
    }
    userInfo(shortMsg) {
        if (this.statusEl)
            this.statusEl.innerText = shortMsg;
        else
            console.log(`[UserInfo] ${shortMsg}`);
    }
    log(consoleMsg) {
        console.log(consoleMsg);
    }
}
/** Lightweight VBA-inspired Trace/Debug helper V0.2 - shared instance is "T"
 * @todo 1: trace sert à passer la stack d'appel, ainsi par défaut, erreur sait quelle est la source (en VBA). En js, on peut faire mieux peut-être?
 * @todo 1: Il faut tout passer par T.log pour avoir la possibilité de balancer l'info sur console ou un fichier
 */
let count = 0;
export class cTest extends SimpleLogger {
    //public fileCopy : boolean = false;  //@todo: implement
    traceIsOn = false;
    dataEl = null;
    errorLevel;
    secret;
    // Build a module specific cTest - usage: private T = new cTest(moduleName);
    constructor(statusEl, dataEl) {
        super(statusEl);
        if (dataEl)
            this.dataEl = dataEl;
        this.secret = `Tag-${Math.ceil(Math.random() * 10000)}-${count++}`;
        this.errorLevel = "OK";
    }
    set dataElement(el) {
        this.dataEl = el;
    }
    assert(condition, msg = "(false)", source = "") {
        if (!condition)
            throw this.error(`[ASSERT] ${msg}`, source);
    }
    eq(received, expected, msg = "assertEq", source = "") {
        const pass = JSON.stringify(received) === JSON.stringify(expected);
        if (!pass)
            this.warn(`${msg} | Received: ${received} [NEQ] Expected: ${expected}`, source);
        return pass;
    }
    reset() {
        this.errorLevel = "OK";
    }
    warn(msg, source = "") {
        this.errorLevel = "WARN";
        console.warn(`* [WARN][${source}] ${msg}`);
    }
    error(msg, source = "") {
        this.errorLevel = "ERROR";
        console.error(`**[ERROR][${source}] ${msg}`);
    }
    userAbort(msg, source = "") {
        this.errorLevel = "STOP";
        alert(`[ABORT] ${source} ${msg}`);
        throw new Error(msg);
    }
    data(msg) {
        if (this.dataEl)
            this.dataEl.innerText = msg;
        else
            super.log(`[Data] ${msg}`);
    }
    // Identifie
    autoTest() {
        const msg = `Mandel v${this.version(false)} - Status=${this.errorLevel}`;
        this.userInfo(msg);
        //setTimeout(() => (status.innerText = ""), 3000);
        const result = this.errorLevel === "OK";
        return result;
    }
    // Retourne la version
    version(full = false) {
        return full
            ? `Mandel-Dev v${APP_VERSION.version} | Build: ${APP_VERSION.buildDate} | Git: ${APP_VERSION.gitTag}`
            : APP_VERSION.version;
    }
    logVersion() {
        console.log(`%c ${this.version(true)}`, "color: #0088ff; font-weight: bold; font-size: 12px;");
    }
} /*testClass*/
//# sourceMappingURL=cTest.js.map