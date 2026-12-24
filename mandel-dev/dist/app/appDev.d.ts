/** App.js - 4.8 dev - copyright LeFractiste 2026
 * Application class: lancer via
  // window.addEventListener("DOMContentLoaded", initApp); // main
  // window.addEventListener("DOMContentLoaded", AppSrv);  // image sur base de l'url query
  * V4.9: ajout AppSrv
  * V4.8: implementation of a nice palette editor
  * V4.7: refactoring all package code into ts */
/** @todo test analysis - requires a text UI or pop-up or short string output */
export declare function imgSrv(containerId?: string): Promise<void>;
/** Application 1: démarrage de mandel (et Julia, et paletteEditor)
 *  @todo 2: refactorer app+mandel pour que mandel s'injecte ses boutons status et zoomReset, ainsi que Julia ad-hoc */
export declare function initApp(): Promise<void>;
/** @todo 1: // Prochaine procédure d'initialisation */
/**
  // Au chargement complet de la page (ou dans ton point d'entrée appDev.ts)
  document.addEventListener("DOMContentLoaded", () => {
    // 1. On récupère TOUTES les div possédant la classe .cFract
    const cardElements = document.querySelectorAll<HTMLElement>(".cFract");

    // 2. On les parcourt et on instancie une classe par élément
    const activeCards: cFractCard[] = [];
    cardElements.forEach((el) => {
      const card = new cFractCard(el);
      if (card.isOk) {
        activeCards.push(card);
      }
    });

    console.log(`[App] ${activeCards.length} cartes fractales initialisées et prêtes.`);
  });

*/
//# sourceMappingURL=appDev.d.ts.map